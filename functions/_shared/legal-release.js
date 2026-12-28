// Release metadata lives in Cloudflare settings, never in public Git history.
export const LEGAL_VERSION = '2026-12-28-correo';
export const isProductionHost = host => host === 'data-bi.app' || host === 'www.data-bi.app';
const safe = (value, limit) => typeof value === 'string' && value.trim().length > 0 && value.length <= limit ? value.trim() : '';
export function readLegalContact(env) {
  try {
    const details = JSON.parse(env.LEGAL_CONTACT || '{}');
    return {address:safe(details.address,240),phone:safe(details.phone,40)};
  } catch { return {address:'',phone:''}; }
}
export function readLegalRelease(env, host) {
  const contact = readLegalContact(env);
  return {ready: isProductionHost(host) && Boolean(contact.address && contact.phone), date: '2026-12-28', ...contact};
}
