// Cloudflare Pages Function. Never include secrets or customer data in logs.
const TO = 'malcom@data-bi.app';
import {LEGAL_VERSION,isProductionHost,readLegalRelease} from '../_shared/legal-release.js';
const TERMS_STATEMENT = 'He leído y acepto los Términos y condiciones de uso del sitio.';
const PRIVACY_STATEMENT = 'He leído la Política de privacidad y autorizo el tratamiento de mis datos para responder a esta solicitud, gestionar el contacto y verificar que no sea automatizado.';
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
const configured = (env,host) => Boolean(env.CONTACT_EMAIL_TOKEN && env.CONTACT_ACCOUNT_ID && env.TURNSTILE_SECRET_KEY && env.TURNSTILE_SITE_KEY && env.CONSENT_AUDIT && readLegalRelease(env,host).ready);
const allowedHost = isProductionHost;
const field = (object,key,max) => typeof object[key] === 'string' && object[key].length <= max ? object[key].trim() : null;

export function onRequestGet({env,request}) {
 const host = new URL(request.url).hostname;
 if (!allowedHost(host)) return fail(403,'Solicitud no autorizada.');
 return configured(env,host) ? json({siteKey:env.TURNSTILE_SITE_KEY}) : fail(503,'El envío directo todavía no está configurado.');
}
export async function onRequestPost({request,env}) {
 const url = new URL(request.url);
 if (!allowedHost(url.hostname) || request.headers.get('Origin') !== url.origin)
  return fail(403,'Solicitud no autorizada.');
 if (!configured(env,url.hostname)) return fail(503,'El servicio de contacto no está disponible. Escríbanos directamente.');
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
 if (data.website || !name || company === null || email === null || phone === null || challenge === null || !interests.has(interest) || (data.termsAccepted !== true || data.privacyAccepted !== true || data.termsVersion !== LEGAL_VERSION || data.privacyVersion !== LEGAL_VERSION) ||
  (!email && !phone) || (email && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) ||
  (phone && (!/^[+\d\s().-]+$/.test(phone) || phone.replace(/\D/g,'').length < 7)) || !token)
  return fail(400,'Revise los datos obligatorios y el medio de contacto.');
 try {
  const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({secret:env.TURNSTILE_SECRET_KEY,response:token})
  });
  const verification = await verify.json();
  if (!verify.ok || !verification.success || verification.action !== 'contact' || verification.hostname !== url.hostname)
   return fail(403,'No fue posible verificar su solicitud. Intente nuevamente.');
  const acceptanceId = crypto.randomUUID();
  const acceptedAt = new Date().toISOString();
  // Record each verified acceptance before sending the commercial message.
  // No IP, user-agent, company, free text, or duplicated contact channel.
  try {
   const stored = await env.CONSENT_AUDIT.prepare(`INSERT INTO consent_audit
    (id,accepted_at_utc,contact_name,contact_channel,contact_value,source_host,source_form,method,terms_accepted,privacy_accepted,terms_version,privacy_version,terms_statement,privacy_statement)
    VALUES (?,?,?,?,?,?,?,?,1,1,?,?,?,?)`)
    .bind(acceptanceId,acceptedAt,name,email ? 'email' : 'phone',email || phone,url.hostname,'contact','two_unchecked_checkboxes',LEGAL_VERSION,LEGAL_VERSION,TERMS_STATEMENT,PRIVACY_STATEMENT).run();
   if (!stored.success) throw Error("audit write failed");
  } catch { return fail(503,'No fue posible registrar las autorizaciones. Intente nuevamente.'); }
  const message = [
   'Nueva solicitud comercial recibida desde la página DATA BI.',
   'Nombre: '+name,'Empresa: '+(company || 'No indicada'),'Correo: '+(email || 'No indicado'),'Teléfono: '+(phone || 'No indicado'),
   'Interés: '+interests.get(interest),'Necesidad empresarial:\n'+(challenge || 'No indicada'),
   'Registro de aceptación: '+acceptanceId,'Términos y privacidad: aceptados · Versión '+LEGAL_VERSION,'Origen: '+url.hostname,'Fecha (UTC): '+acceptedAt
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
  return json({ok:true,acceptanceId});
 } catch { return fail(502,'No fue posible confirmar el envío. Intente nuevamente o escríbanos directamente.'); }
}
