// Á hliðarlínunni – nafnlaus teljari (Cloudflare Worker + D1).
//
// POST /t      Leikurinn sendir eitt atvik: síðan opnuð, ferill eða áskorun hafin, leikur spilaður.
//              Með fylgja fjögur já/nei-merki: fyrsta sinn í dag, þessa viku, þennan mánuð og yfirleitt
//              í þessum vafra. Þjónninn leggur þau saman í eina röð á dag fyrir hvert atvik.
// GET  /tolur  Tölurnar sem JSON. Þarf lykil (Authorization: Bearer …).
// GET  /       Einkasíðan sem sýnir tölurnar. Hún sækir /tolur með lyklinum.
//
// Hér er ekkert geymt sem bendir á einstakling: engin auðkenni, engar IP-tölur, engar vafrakökur.
// Beiðnaskráning Cloudflare (invocation logs) er höfð af svo að IP-tölur lendi ekki í skrám.

import SIDA from './sida.html';

// Síður sem mega senda talningu. Breytan UPPRUNI (kommuaðskilin) í stillingum þjónsins tekur við af þessu ef hún er til.
const SJALFGEFINN_UPPRUNI = 'https://johannbergur8.github.io';
const leyfdir = (env) => new Set(String(env.UPPRUNI || SJALFGEFINN_UPPRUNI).split(',').map((s) => s.trim()).filter(Boolean));
const ATVIK = new Set(['open', 'career', 'match']);
const HAMARK_BODY = 200; // bæti; raunveruleg beiðni er um 40

const SKRA_SQL =
  'INSERT INTO teljari (dagur, atvik, fjoldi, dags, viku, manadar, nyir) VALUES (?1, ?2, 1, ?3, ?4, ?5, ?6) ' +
  'ON CONFLICT (dagur, atvik) DO UPDATE SET fjoldi = fjoldi + 1, dags = dags + excluded.dags, viku = viku + excluded.viku, ' +
  'manadar = manadar + excluded.manadar, nyir = nyir + excluded.nyir';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname === '/t') return await skra(request, env);
      if (url.pathname === '/tolur') return await tolur(request, env);
      if (url.pathname === '/') return sida(request);
      if (url.pathname === '/robots.txt') {
        return new Response('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
      return new Response('Fannst ekki', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    } catch (e) {
      console.error(JSON.stringify({ message: 'villa', path: url.pathname, error: e instanceof Error ? e.message : String(e) }));
      return new Response('Villa', { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  },
};

const eitt = (x) => (x === 1 || x === true ? 1 : 0);

async function skra(request, env) {
  const uppruni = request.headers.get('Origin') || '';
  if (!leyfdir(env).has(uppruni)) return new Response(null, { status: 403 });
  const cors = { 'Access-Control-Allow-Origin': uppruni, Vary: 'Origin' };
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { ...cors, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' },
    });
  }
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { ...cors, Allow: 'POST, OPTIONS' } });

  const texti = await lesa(request, HAMARK_BODY);
  let b = null;
  if (texti !== null) {
    try {
      b = JSON.parse(texti);
    } catch {
      b = null;
    }
  }
  if (!b || typeof b !== 'object' || !ATVIK.has(b.e)) return new Response(null, { status: 400, headers: cors });

  // „í fyrsta sinn yfirleitt“ þýðir líka fyrsta sinn í mánuðinum, vikunni og í dag
  const nyr = eitt(b.n);
  const viku = nyr || eitt(b.v);
  const manadar = nyr || eitt(b.m);
  const dags = viku || manadar || eitt(b.d);
  const dagur = new Date().toISOString().slice(0, 10); // UTC, sem er líka íslenskur tími

  await env.DB.prepare(SKRA_SQL).bind(dagur, b.e, dags, viku, manadar, nyr).run();
  return new Response(null, { status: 204, headers: cors });
}

// Les beiðnina í bútum og hættir um leið og hún fer yfir hámarkið
async function lesa(request, hamark) {
  if (!request.body) return null;
  const lesari = request.body.getReader();
  const butar = [];
  let alls = 0;
  for (;;) {
    const { done, value } = await lesari.read();
    if (done) break;
    alls += value.byteLength;
    if (alls > hamark) {
      await lesari.cancel();
      return null;
    }
    butar.push(value);
  }
  const allt = new Uint8Array(alls);
  let p = 0;
  for (const butur of butar) {
    allt.set(butur, p);
    p += butur.byteLength;
  }
  return new TextDecoder().decode(allt);
}

const json = (gogn, status = 200, auka = {}) =>
  new Response(JSON.stringify(gogn), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...auka },
  });

// Samanburður sem tekur alltaf jafnlangan tíma, svo svartíminn segi ekkert um lykilinn
async function eins(gefid, rett) {
  const kodi = new TextEncoder();
  const [a, b] = await Promise.all([crypto.subtle.digest('SHA-256', kodi.encode(gefid)), crypto.subtle.digest('SHA-256', kodi.encode(rett))]);
  return crypto.subtle.timingSafeEqual(a, b);
}

async function tolur(request, env) {
  if (request.method !== 'GET') return json({ villa: 'Aðeins GET' }, 405, { Allow: 'GET' });
  if (!env.LYKILL) return json({ villa: 'Lykil vantar í þjóninn' }, 503);
  const m = /^Bearer (.+)$/.exec(request.headers.get('Authorization') || '');
  if (!m || !(await eins(m[1], env.LYKILL))) return json({ villa: 'Rangur lykill' }, 401, { 'WWW-Authenticate': 'Bearer' });

  const fra = new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10);
  const [dagar, alls] = await env.DB.batch([
    env.DB.prepare('SELECT dagur, atvik, fjoldi, dags, viku, manadar, nyir FROM teljari WHERE dagur >= ?1 ORDER BY dagur, atvik').bind(fra),
    env.DB.prepare('SELECT atvik, SUM(fjoldi) AS fjoldi, SUM(nyir) AS nyir, MIN(dagur) AS fyrst FROM teljari GROUP BY atvik'),
  ]);
  return json({ nu: new Date().toISOString(), dagar: dagar.results, alls: alls.results });
}

function sida(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  const nonce = crypto.randomUUID().replaceAll('-', '');
  const csp = [
    "default-src 'none'",
    "script-src 'nonce-" + nonce + "'",
    "style-src 'nonce-" + nonce + "'",
    "connect-src 'self'",
    'img-src data:',
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join('; ');
  return new Response(request.method === 'HEAD' ? null : SIDA.replaceAll('__NONCE__', nonce), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': csp,
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}
