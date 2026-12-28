const result=document.querySelector('#result'), start=document.querySelector('#start');
let done=false;
function fail(code){
 if(done)return;
 done=true;
 result.textContent='Error de verificación · '+code;
 result.className='error';
 start.hidden=false;start.textContent='Reintentar';start.onclick=()=>location.reload();
}
async function verify(token){
 if(done)return;
 result.textContent='Validando en el servidor…';
 try{
 const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token})});
 const data=await response.json();
 if(!response.ok||data.ok!==true)return fail(data.code||'SERVIDOR');
 done=true;result.className='ok';result.textContent='Prueba superada. Turnstile y el servidor confirmaron la verificación.';
 }catch{fail('CONEXION')}
}
(async()=>{
 const response=await fetch('/api/contact',{cache:'no-store'});
 const config=await response.json();
 if(!response.ok||!config.siteKey)return fail('CONFIG');
 result.textContent='';start.hidden=false;
 start.onclick=()=>{
 start.hidden=true;result.textContent='Verificando el navegador…';
 const script=document.createElement('script');
 script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
 script.onerror=()=>fail('CARGA');
 script.onload=()=>{try{window.turnstile.ready(()=>{try{window.turnstile.render('#widget',{sitekey:config.siteKey,action:'contact',theme:'dark',size:'flexible',retry:'never',callback:verify,'error-callback':code=>{fail(code);return true},'expired-callback':()=>fail('EXPIRADO')})}catch{fail('WIDGET')}})}catch{fail('CARGA')}};
 document.head.append(script);
 };
})().catch(()=>fail('CONFIG'));
