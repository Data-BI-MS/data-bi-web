const host = 'qa-consent-20261228.data-bi-web.pages.dev';
const reply = (data,status=200) => Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function onRequest({request,env}) {
 const url = new URL(request.url);
 if(url.hostname!==host || url.protocol!=='https:') return reply({ok:false},403);
 const key=env.TURNSTILE_SITE_KEY, secret=env.TURNSTILE_SECRET_KEY;
 if(!key || !secret || /^[123]x0{10}/.test(key) || /^[123]x0{10}/.test(secret)) return reply({ok:false,code:'CONFIG'},503);
 if(request.method==='GET') return reply({siteKey:key});
 if(request.method!=='POST'||request.headers.get('Origin')!==url.origin) return reply({ok:false},403);
 if(request.headers.get('Content-Type')!=='application/json'||Number(request.headers.get('Content-Length'))>2200) return reply({ok:false},400);
 const data=await request.json().catch(()=>null);
 if(!data || Object.keys(data).length!==1 || typeof data.token!=='string'||!data.token||data.token.length>2048) return reply({ok:false,code:'TOKEN'},400);
 try {
 const response=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret,response:data.token})});
 const v=await response.json();
 if(!response.ok||v.success!==true) return reply({ok:false,code:'SITEVERIFY'},403);
 if(v.hostname!==host || v.action!=='contact') return reply({ok:false,code:'DOMINIO-ACCION'},403);
 return reply({ok:true});
 } catch {return reply({ok:false,code:'CONEXION'},502)}
}
