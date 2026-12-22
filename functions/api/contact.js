// Cloudflare Pages Function. Never include secrets or customer data in logs.
const TO = 'malcom@data-bi.app';
const FROM = 'solicitudes@contact.data-bi.app';
const interests = new Map([
 ['Definir por dónde empezar', 'Definir por dónde empezar'],
 ['ERP + Knowledge', 'App Base'],
 ['ERP + Power BI', 'App + Power BI'],
 ['Solución a la medida', 'Solución a la medida']
]);
const json = (data, status = 200) => new Response(JSON.stringify(data), {
 status, headers: {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
});
const fail = (status, message) => json({ok:false,message},status);
const configured = env => Boolean(env.CONTACT_EMAIL_TOKEN && env.CONTACT_ACCOUNT_ID && env.TURNSTILE_SECRET_KEY && env.TURNSTILE_SITE_KEY);
const allowedHost = host => host === 'data-bi.app' || host === 'www.data-bi.app' || host === 'data-bi-web.pages.dev' || host.endsWith('.data-bi-web.pages.dev');
const field = (object,key,max) => typeof object[key] === 'string' && object[key].length <= max ? object[key].trim() : null;

export function onRequestGet({env}) {
 return configured(env) ? json({siteKey:env.TURNSTILE_SITE_KEY}) : fail(503,'El envío directo todavía no está configurado.');
}
export async function onRequestPost({request,env}) {
 const url = new URL(request.url);
 if (!allowedHost(url.hostname) || request.headers.get('Origin') !== url.origin)
  return fail(403,'Solicitud no autorizada.');
 if (!configured(env)) return fail(503,'El servicio de contacto no está disponible. Escríbanos directamente.');
 if (!request.headers.get('Content-Type')?.startsWith('application/json'))
  return fail(415,'Formato de solicitud no válido.');
 if (Number(request.headers.get('Content-Length')) > 12000) return fail(413,'Solicitud demasiado extensa.');
 let data;
 try {
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > 12000) return fail(413,'Solicitud demasiado extensa.');
  data = JSON.parse(raw);
 } catch { return fail(400,'Solicitud no válida.'); }
 if (!data || typeof data !== 'object' || Array.isArray(data)) return fail(400,'Solicitud no válida.');
 const name = field(data,'name',100), company = field(data,'company',120), email = field(data,'email',150),
  phone = field(data,'phone',30), interest = field(data,'interest',100), challenge = field(data,'challenge',1500),
  token = field(data,'token',2048);
 if (data.website || !name || !company || email === null || phone === null || challenge === null || !interests.has(interest) || data.consent !== true ||
  (!email && !phone) || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
  (phone && (!/^[+\d\s().-]+$/.test(phone) || phone.replace(/\D/g,'').length < 7)) || !token)
  return fail(400,'Revise los datos obligatorios y el medio de contacto.');
 try {
  const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({secret:env.TURNSTILE_SECRET_KEY,response:token,remoteip:request.headers.get('CF-Connecting-IP') || undefined})
  });
  const verification = await verify.json();
  if (!verify.ok || !verification.success || verification.action !== 'contact' || verification.hostname !== url.hostname)
   return fail(403,'No fue posible verificar su solicitud. Intente nuevamente.');
  const message = [
   'Nueva solicitud comercial recibida desde la página DATA BI.',
   'Nombre: '+name,'Empresa: '+company,'Correo: '+(email || 'No indicado'),'Teléfono: '+(phone || 'No indicado'),
   'Interés: '+interests.get(interest),'Necesidad empresarial:\n'+(challenge || 'No indicada'),
   'Autorización para contacto: Sí','Origen: '+url.hostname,'Fecha (UTC): '+new Date().toISOString()
  ].join('\n\n');
  const response = await fetch('https://api.cloudflare.com/client/v4/accounts/'+encodeURIComponent(env.CONTACT_ACCOUNT_ID)+'/email/sending/send', {
    method:'POST',headers:{Authorization:'Bearer '+env.CONTACT_EMAIL_TOKEN,'Content-Type':'application/json'},
    body:JSON.stringify({from:FROM,to:TO,subject:'DATA BI | Nueva solicitud comercial',text:message,...(email ? {reply_to:email} : {})})
  });
  const result = await response.json();
  const outcome = result.result;
  if (!response.ok || !result.success || !outcome ||
      ![...(outcome.delivered || []),...(outcome.queued || [])].includes(TO))
   return fail(502,'No fue posible confirmar el envío. Intente nuevamente o escríbanos directamente.');
  return json({ok:true});
 } catch { return fail(502,'No fue posible confirmar el envío. Intente nuevamente o escríbanos directamente.'); }
}
