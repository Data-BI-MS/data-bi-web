// Server-side only. Never take a recipient, sender, or subject from a browser.
const sender = 'admin@data-bi.app';
const recipient = 'malcom@data-bi.app';
export const gmailConfigured = env => Boolean(env.GMAIL_CLIENT_ID && env.GMAIL_CLIENT_SECRET && env.GMAIL_REFRESH_TOKEN);

function encode(text) {
  return btoa(String.fromCharCode(...new TextEncoder().encode(text)));
}
export const validReplyTo = value => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value);
export async function sendContact(env, message, replyTo) {
  if (!gmailConfigured(env)) return false;
  // Disallow address lists, MIME encoded words, line breaks and header delimiters.
  if (replyTo && !validReplyTo(replyTo)) return false;
  const mime = [
    'From: DATA BI <'+sender+'>',
    'To: '+recipient,
    ...(replyTo ? ['Reply-To: '+replyTo] : []),
    'Date: '+new Date().toUTCString(),
    'Subject: DATA BI | Nueva solicitud comercial',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    encode(message.replace(/\r?\n/g,'\r\n')).match(/.{1,76}/g).join('\r\n')
  ].join('\r\n');
  const auth = await fetch('https://oauth2.googleapis.com/token', {
    method:'POST',redirect:'error',
    body:new URLSearchParams({client_id:env.GMAIL_CLIENT_ID,client_secret:env.GMAIL_CLIENT_SECRET,
      refresh_token:env.GMAIL_REFRESH_TOKEN,grant_type:'refresh_token'})
  });
  if (!auth.ok) return false;
  const {access_token} = await auth.json();
  if (!access_token || typeof access_token !== 'string') return false;
  const raw = encode(mime).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method:'POST',redirect:'error',headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json'},
    body:JSON.stringify({raw})
  });
  if (!response.ok) return false;
  const result=await response.json();
  return typeof result.id==='string' && result.id.length>0;
}
