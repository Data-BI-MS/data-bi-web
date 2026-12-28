import {readLegalContact,readLegalRelease} from './_shared/legal-release.js';
export {readLegalContact};
const legal = /^\/(?:terminos|privacidad|cookies)(?:\.html|\/)?$/;
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const path = url.pathname;
  const result = await context.next();
  if (!legal.test(path) || !result.headers.get('Content-Type')?.includes('text/html')) return result;
  const {ready,date,address,phone} = readLegalRelease(context.env,url.hostname);
  const headers = new Headers(result.headers);
  headers.set('Cache-Control','no-store');
  headers.set('X-Robots-Tag','noindex, noarchive, nosnippet');
  headers.set('X-Content-Type-Options','nosniff');
  headers.set('Referrer-Policy','strict-origin-when-cross-origin');
  headers.set('X-Frame-Options','DENY');
  headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');
  headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
  const response = new Response(result.body,{status:result.status,statusText:result.statusText,headers});
  const rewriter = new HTMLRewriter();
  if (ready && address) rewriter.on('[data-legal-address]',{element(e){e.setInnerContent(address);}});
  if (ready && phone) rewriter.on('[data-legal-phone]',{element(e){e.setInnerContent(phone);}});
  if (ready) {
    rewriter.on('[data-legal-effective]',{element(e){e.setInnerContent('Vigente desde '+date);}});
    rewriter.on('[data-legal-preview]',{element(e){e.remove();}});
  }
  return rewriter.transform(response);
}
