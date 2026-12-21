import { readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = new URL('../public/', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const html = read('index.html');
const css = read('style.css');
const js = read('demo.js');
const capture = (str, pattern) => [...str.matchAll(pattern)].map(m => m[1]);

execFileSync(process.execPath, ['--check', fileURLToPath(new URL('demo.js', root))], {stdio:'inherit'});
const ids = capture(html, /\bid\s*=\s*["']([^"']+)["']/gi);
const targets = new Set(ids);
assert.equal(ids.length, targets.size, 'Hay ID duplicados en el HTML');
for (const id of capture(js, /\bbyId\(['"]([^'"]+)['"]\)/g)) {
  assert(targets.has(id), 'Falta el elemento #' + id + ' usado por demo.js');
}
const refs = new Set([
  ...capture(html, /\b(?:src|href)\s*=\s*["']([^"']+)["']/gi),
  ...capture(css, /url\(\s*["']?([^"')\s]+)["']?\s*\)/gi),
  ...capture(js, /["'](assets\/[^"']+)["']/g)
]);
for (const ref of refs) {
  if (ref.startsWith('#')) {
    assert(targets.has(ref.slice(1)), 'Enlace sin destino ' + ref);
    continue;
  }
  if (/^([a-z][\w+.-]*:|\/\/)/i.test(ref)) continue;
  const url = new URL(ref.replace(/^\//, ''), root);
  assert(url.href.startsWith(root.href), 'Ruta fuera de public/ ' + ref);
  assert(statSync(url, {throwIfNoEntry:false})?.isFile(), 'Recurso ausente ' + ref);
}
console.log('OK · Sintaxis de demo.js, ' + ids.length + ' identificadores y ' + refs.size + ' referencias revisadas.');
