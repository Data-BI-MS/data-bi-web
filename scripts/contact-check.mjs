import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {onRequest} from '../functions/api/contact.js';
const read = name => readFileSync(new URL('../public/'+name,import.meta.url),'utf8');
const html=read('index.html');
assert.match(html,/href="mailto:malcom@data-bi.app"/);
assert.doesNotMatch(html+read('demo.js')+read('cookies.html')+read('privacidad.html'),/turnstile|api\/contact|contact-form|CONSENT_AUDIT/i);
for(const method of ['GET','POST']) assert.equal((await onRequest({request:{method}})).status,410);
console.log('OK: correo directo y recepción web deshabilitada');
