// No request body is read. The only contact channel is email.
export function onRequest() {
  return new Response(null, {status:410, headers:{'Cache-Control':'no-store'}});
}
