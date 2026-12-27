import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const code = readFileSync(new URL('../public/cookie-notice.js',import.meta.url),'utf8');
function setup(initial='', pathname='/') {
  const ids=['cookie-notice','cookie-save','cookie-without-save','cookie-settings'];
  const events={}, elements=Object.fromEntries(ids.map(id=>[id,{hidden:true,addEventListener:(event,fn)=>events[id]=fn,focus:()=>{}}]));
  let cookie=initial; const writes=[];
  const document={getElementById:id=>elements[id], get cookie(){return cookie},set cookie(value){writes.push(value);cookie=value.includes('Max-Age=0')?'':value.split(';')[0]}};
  runInNewContext(code,{document,location:{protocol:'https:',pathname},Date,Number,decodeURIComponent,encodeURIComponent});
  return {notice:elements['cookie-notice'],click:id=>events[id](),writes,readCookie:()=>cookie};
}
const first=setup();
assert.equal(first.notice.hidden,false);
assert.equal(first.writes.length,0);
first.click('cookie-without-save');
assert.equal(first.notice.hidden,true);
assert.equal(first.readCookie(),'');
first.click('cookie-settings');
assert.equal(first.notice.hidden,false);
first.click('cookie-save');
assert.equal(first.notice.hidden,true);
assert.match(first.writes.at(-1),/Max-Age=31536000; Path=\/; SameSite=Lax; Secure/);
const reload=setup(first.readCookie());
assert.equal(reload.notice.hidden,true);
assert.equal(reload.writes.length,0);
reload.click('cookie-settings');reload.click('cookie-without-save');
assert.equal(reload.readCookie(),'');
assert.equal(setup('dbi_cookie_notice='+encodeURIComponent('old|necessary|'+new Date().toISOString())).notice.hidden,false);
for (const path of ['/cookies','/cookies.html','/cookies/']) {
  const policy=setup('',path);
  assert.equal(policy.notice.hidden,true);
  assert.equal(policy.writes.length,0);
  policy.click('cookie-settings');
  assert.equal(policy.notice.hidden,false);
}
console.log('OK · Aviso, guardar preferencia, rechazo, persistencia, revocación, versión y lectura de la política sin interrupciones.');
