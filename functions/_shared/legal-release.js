// Release metadata lives in Cloudflare settings, never in public Git history.
export const LEGAL_VERSION = '2026-12-28-v1';
export const isProductionHost = host => host === 'data-bi.app' || host === 'www.data-bi.app';
const safe = (value, limit) => typeof value === 'string' && value.trim().length > 0 && value.length <= limit ? value.trim() : '';
export function readLegalContact(env) {
  try {
    const details = JSON.parse(env.LEGAL_CONTACT || '{}');
    return {address:safe(details.address,240),phone:safe(details.phone,40)};
  } catch { return {address:'',phone:''}; }
}
export function readLegalRelease(env, host, now = new Date()) {
  const contact = readLegalContact(env);
  const date = safe(env.LEGAL_EFFECTIVE_DATE,10);
  const parsed = new Date(date+'T00:00:00-05:00');
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0,10) === date && parsed <= now;
  return {ready: isProductionHost(host) && env.LEGAL_READY === LEGAL_VERSION && valid && Boolean(contact.address && contact.phone), date, ...contact};
}
