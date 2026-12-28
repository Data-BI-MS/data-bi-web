import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const js=readFileSync(new URL('../public/demo.js',import.meta.url),'utf8');
const formCode=js.slice(js.indexOf("const interest = byId('interest');"));
const fields=new Map();
function byId(id){
  if(!fields.has(id)) fields.set(id,{
    value:'',checked:false,dataset:{},validity:{valid:true},
    addEventListener(type,fn){this[type]=fn},setCustomValidity(msg){this.validity.valid=!msg},
    reportValidity(){return true},setAttribute(){},removeAttribute(){},
    reset(){terms.checked=privacy.checked=false}
  });
  return fields.get(id);
}
let widget,posts=0;
const form=byId('contact-form'),terms=byId('contact-terms'),privacy=byId('contact-privacy'),
  submit=byId('contact-submit'),status=byId('mail-status'),retry=byId('contact-retry');
const turnstile={render(el,opts){widget=opts;return 0},getResponse(){return 'test'},remove(){}};
const fetch=async(url,opts)=>{
  if(opts.method==='POST') posts++;
  return {ok:true,json:async()=>({siteKey:'test',ok:true})};
};
runInNewContext(formCode,{byId,location:{hostname:'data-bi.app'},document:{querySelectorAll:()=>[]},
  window:{turnstile},fetch,AbortSignal,FormData:class extends Map{constructor(){super()}}});
assert(submit.disabled);
terms.checked=true;terms.change();assert.match(status.textContent,/tratamiento/);
privacy.checked=true;privacy.change();assert.equal(status.dataset.state,'loading');
await new Promise(setImmediate);
widget['before-interactive-callback']();assert.equal(status.dataset.state,'challenge');
widget['error-callback']();assert(submit.disabled && !retry.hidden);
retry.click();await new Promise(setImmediate);
widget.callback();assert.match(status.textContent,/nombre/);
const name=byId('contact-name'),email=byId('contact-email');
name.value='Prueba';name.input();assert.match(status.textContent,/correo/);
email.value='prueba@example.com';email.input();assert(!submit.disabled);
widget['expired-callback']();assert(submit.disabled);
retry.click();await new Promise(setImmediate);widget.callback();
terms.checked=false;terms.change();assert(submit.disabled);assert.match(status.textContent,/términos/);
terms.checked=true;terms.change();await new Promise(setImmediate);widget.callback();
assert(!submit.disabled);
await form.submit({preventDefault(){}});
assert.equal(posts,1);assert.equal(status.dataset.state,'success');assert(submit.disabled);
console.log('OK · Formulario sin cookies: requisitos, carga, desafío, error, reintento, vencimiento y envío simulado.');
