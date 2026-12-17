// Cloudflare Pages Function: POST /api/notify
// Sends a Web Push notification to the crew of a shared trip when something worth waking a phone
// for has happened: an unplanned stop, a departure time, or a new person joining.
//
// The caller sends only {code, kind, id} plus their Firebase ID token. The notification text is
// built here from what is actually stored in Firestore, and the list of subscriptions is read with
// the caller's own token, so Firestore rules decide whether they are in the trip.
//
// Needs one secret in Cloudflare Pages: VAPID_PRIVATE_KEY.

export const VAPID_PUBLIC_KEY = 'BBW_BXTCW_IePA6VqdEm4EYBWwziZtyss7eRga4fjC4bX6NZiTtEvXBTzkoeFD4_W2bvH1m5UKu_H9Tvm2SA5oo';
const VAPID_SUBJECT = 'https://rideledger.pages.dev';
const DOCS = 'https://firestore.googleapis.com/v1/projects/chot-cung-biker-65/databases/(default)/documents';
const FRESH_MS = 10 * 60 * 1000;
const MAX_TARGETS = 45; // Workers free plan allows 50 subrequests per invocation
const PUSH_HOSTS = /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/;

const enc = new TextEncoder();
const b64u = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const concat = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let i = 0;
  for (const p of parts) { out.set(p, i); i += p.length; }
  return out;
};

async function hkdf(salt, ikm, info, bytes) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({name: 'HKDF', hash: 'SHA-256', salt, info}, key, bytes * 8));
}

// RFC 8291 message encryption, aes128gcm content coding, single record.
export async function encryptPayload(text, p256dh, auth) {
  const uaPublic = unb64u(p256dh);
  const uaKey = await crypto.subtle.importKey('raw', uaPublic, {name: 'ECDH', namedCurve: 'P-256'}, false, []);
  const local = await crypto.subtle.generateKey({name: 'ECDH', namedCurve: 'P-256'}, true, ['deriveBits']);
  const asPublic = new Uint8Array(await crypto.subtle.exportKey('raw', local.publicKey));
  const secret = new Uint8Array(await crypto.subtle.deriveBits({name: 'ECDH', public: uaKey}, local.privateKey, 256));
  const ikm = await hkdf(unb64u(auth), secret, concat(enc.encode('WebPush: info\0'), uaPublic, asPublic), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const aes = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const cipher = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv: nonce}, aes, concat(enc.encode(text), new Uint8Array([2]))));
  return concat(salt, new Uint8Array([0, 0, 16, 0, asPublic.length]), asPublic, cipher);
}

export async function vapidHeader(endpoint, privateD) {
  const pub = unb64u(VAPID_PUBLIC_KEY);
  const key = await crypto.subtle.importKey('jwk',
    {kty: 'EC', crv: 'P-256', d: privateD, x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65))},
    {name: 'ECDSA', namedCurve: 'P-256'}, false, ['sign']);
  const part = o => b64u(enc.encode(JSON.stringify(o)));
  const body = part({typ: 'JWT', alg: 'ES256'}) + '.' + part({aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 3600, sub: VAPID_SUBJECT});
  const sig = await crypto.subtle.sign({name: 'ECDSA', hash: 'SHA-256'}, key, enc.encode(body));
  return `vapid t=${body}.${b64u(sig)}, k=${VAPID_PUBLIC_KEY}`;
}

const str = (doc, k) => doc.fields?.[k]?.stringValue || '';
const num = (doc, k) => Number(doc.fields?.[k]?.integerValue ?? doc.fields?.[k]?.doubleValue ?? 0);
const fresh = ms => Math.abs(Date.now() - ms) < FRESH_MS;

// Returns {en: {title, body}, vi: {title, body}} or null when the event is not a real, recent one.
function buildMessage(kind, id, doc, tripName, uid) {
  if (kind === 'adhoc') {
    if (!doc.fields?.adhoc?.booleanValue || !fresh(Date.parse(doc.createTime))) return null;
    const what = str(doc, 'title') + (str(doc, 'time') ? ' · ' + str(doc, 'time') : '');
    const by = str(doc, 'by');
    return {
      en: {title: '🚧 Unplanned stop · ' + tripName, body: what + (by ? ' · ' + by : '')},
      vi: {title: '🚧 Điểm phát sinh · ' + tripName, body: what + (by ? ' · ' + by : '')}
    };
  }
  if (kind === 'depart') {
    if (!fresh(num(doc, 'notifyAt')) || !str(doc, 'start')) return null;
    return {
      en: {title: '⏰ Departure time · ' + tripName, body: `Day ${id}: rolling out at ${str(doc, 'start')}`},
      vi: {title: '⏰ Giờ xuất phát · ' + tripName, body: `Ngày ${id}: xuất phát lúc ${str(doc, 'start')}`}
    };
  }
  if (kind === 'join') {
    if (id !== uid || !fresh(Date.parse(doc.createTime))) return null;
    return {
      en: {title: '👋 ' + tripName, body: str(doc, 'name') + ' joined the trip'},
      vi: {title: '👋 ' + tripName, body: str(doc, 'name') + ' đã tham gia hành trình'}
    };
  }
  return null;
}

const COLLECTION = {adhoc: 'stops', depart: 'days', join: 'access'};
const reply = (status, data) => new Response(JSON.stringify(data), {status, headers: {'content-type': 'application/json', 'cache-control': 'no-store'}});

export async function onRequestPost({request, env}) {
  if (!env.VAPID_PRIVATE_KEY) return reply(503, {error: 'push is not configured'});
  const token = (request.headers.get('authorization') || '').replace(/^Bearer /, '');
  let input, uid;
  try {
    input = await request.json();
    uid = JSON.parse(new TextDecoder().decode(unb64u(token.split('.')[1]))).user_id;
  } catch { return reply(400, {error: 'bad request'}); }
  const {code, kind, id} = input || {};
  if (!uid || typeof code !== 'string' || !/^[A-Z2-9]{6,12}$/.test(code)
      || !Object.hasOwn(COLLECTION, kind) || typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(id)) {
    return reply(400, {error: 'bad request'});
  }

  const headers = {authorization: 'Bearer ' + token};
  const base = `${DOCS}/trips/${code}`;
  // This read is the authorisation check: Firestore verifies the token and the rules require trip access.
  const [subsRes, tripRes, docRes] = await Promise.all([
    fetch(`${base}/push?pageSize=100`, {headers}),
    fetch(base, {headers}),
    fetch(`${base}/${COLLECTION[kind]}/${id}`, {headers})
  ]);
  if (!subsRes.ok) return reply(403, {error: 'not allowed'});
  if (!tripRes.ok || !docRes.ok) return reply(404, {error: 'not found'});

  const msg = buildMessage(kind, id, await docRes.json(), str(await tripRes.json(), 'name'), uid);
  if (!msg) return reply(409, {error: 'nothing recent to announce'});

  const seen = new Set();
  const targets = ((await subsRes.json()).documents || []).filter(d => {
    if (d.name.split('/').pop() === uid) return false;
    const endpoint = str(d, 'endpoint');
    if (seen.has(endpoint)) return false;
    seen.add(endpoint);
    try { const u = new URL(endpoint); return u.protocol === 'https:' && !u.port && PUSH_HOSTS.test(u.hostname); } catch { return false; }
  }).slice(0, MAX_TARGETS);

  const results = await Promise.allSettled(targets.map(async d => {
    const endpoint = str(d, 'endpoint');
    const text = JSON.stringify({...msg[str(d, 'lang') === 'en' ? 'en' : 'vi'], tag: `${code}-${kind}-${id}`, url: '/?c=' + code});
    const res = await fetch(endpoint, {
      method: 'POST',
      redirect: 'manual',
      headers: {
        authorization: await vapidHeader(endpoint, env.VAPID_PRIVATE_KEY.trim()),
        'content-encoding': 'aes128gcm',
        'content-type': 'application/octet-stream',
        ttl: '43200',
        urgency: 'high'
      },
      body: await encryptPayload(text, str(d, 'p256dh'), str(d, 'auth'))
    });
    if (!res.ok) throw new Error(String(res.status));
  }));
  return reply(200, {sent: results.filter(r => r.status === 'fulfilled').length, total: targets.length});
}
