// Legal contacts are runtime settings, never committed to public Git history.
const legal = /^\/(?:terminos|privacidad)(?:\.html|\/)?$/;
const safe = (value, limit) => typeof value === 'string' && value.trim().length > 0 && value.length <= limit ? value.trim() : '';
export function readLegalContact(env) {
  try {
    const details = JSON.parse(env.LEGAL_CONTACT || '{}');
    return {address: safe(details.address, 240), phone: safe(details.phone, 40), nit: safe(details.nit, 40)};
  } catch { return {address:'',phone:'',nit:''}; }
}
export async function onRequest(context) {
  const path = new URL(context.request.url).pathname;
  const result = await context.next();
  if (!legal.test(path) || !result.headers.get('Content-Type')?.includes('text/html')) return result;
  const {address,phone,nit} = readLegalContact(context.env);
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
  if (address) rewriter.on('[data-legal-address]',{element(e){e.setInnerContent(address);}});
  if (phone) rewriter.on('[data-legal-phone]',{element(e){e.setInnerContent(phone);}});
  if (nit) rewriter.on('[data-legal-nit]',{element(e){e.setInnerContent('NIT: '+nit+'.');}});
  return rewriter.transform(response);
}
