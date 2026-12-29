// Á hliðarlínunni – nafnlaus teljari (Cloudflare Worker + D1).
//
// POST /t      Leikurinn sendir eitt atvik: síðan opnuð, ferill eða áskorun hafin, leikur spilaður. Ekkert annað fylgir.
// GET  /tolur  Tölurnar sem JSON. Þarf lykil (Authorization: Bearer …).
// GET  /       Einkasíðan sem sýnir tölurnar. Hún sækir /tolur með lyklinum.
//
// Ekkert er geymt í vafra gestsins. Til að telja hvern gest einu sinni á dag býr þjónninn til hakk úr IP-tölu, tegund vafra
// og slembisalti dagsins. IP-talan sjálf er aldrei geymd. Hökkunum og saltinu er eytt eftir miðnætti, og án saltsins er ekki
// hægt að tengja gest á milli daga. Eftir standa aðeins samtölur dagsins.
// Beiðnaskráning Cloudflare (invocation logs) er höfð af svo að IP-tölur lendi ekki í skrám.

import SIDA from './sida.html';

// Síður sem mega senda talningu. Breytan UPPRUNI (kommuaðskilin) í stillingum þjónsins tekur við af þessu ef hún er til.
const SJALFGEFINN_UPPRUNI = 'https://johannbergur8.github.io';
const leyfdir = (env) => new Set(String(env.UPPRUNI || SJALFGEFINN_UPPRUNI).split(',').map((s) => s.trim()).filter(Boolean));
const ATVIK = new Set(['open', 'career', 'match']);
const HAMARK_BODY = 200; // bæti; raunveruleg beiðni er um 40

const SKRA_SQL =
  'INSERT INTO teljari (dagur, atvik, fjoldi, dags) VALUES (?1, ?2, 1, ?3) ' +
  'ON CONFLICT (dagur, atvik) DO UPDATE SET fjoldi = fjoldi + 1, dags = dags + excluded.dags';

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
  // Rétt eftir miðnætti: hökkum og salti gærdagsins eytt, líka þótt enginn hafi komið
  async scheduled(event, env) {
    await hreinsa(env, idag());
  },
};

const idag = () => new Date().toISOString().slice(0, 10); // UTC, sem er líka íslenskur tími
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const hreinsa = (env, dagur) =>
  env.DB.batch([env.DB.prepare('DELETE FROM gestir WHERE dagur < ?1').bind(dagur), env.DB.prepare('DELETE FROM salt WHERE dagur < ?1').bind(dagur)]);

// Salt dagsins er búið til við fyrstu beiðni dagsins; samtímis beiðnir enda allar með sama saltið
async function saltDagsins(env, dagur) {
  const til = await env.DB.prepare('SELECT salt FROM salt WHERE dagur = ?1').bind(dagur).first();
  if (til) return til.salt;
  await hreinsa(env, dagur);
  const nytt = hex(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.prepare('INSERT OR IGNORE INTO salt (dagur, salt) VALUES (?1, ?2)').bind(dagur, nytt).run();
  return (await env.DB.prepare('SELECT salt FROM salt WHERE dagur = ?1').bind(dagur).first()).salt;
}

// 1 ef þetta er fyrsta skipti gestsins í dag fyrir þetta atvik, annars 0
async function nyrIdag(request, env, dagur, atvik) {
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) return 0;
  const salt = await saltDagsins(env, dagur);
  const gogn = new TextEncoder().encode(salt + '|' + ip + '|' + (request.headers.get('User-Agent') || ''));
  const hakk = hex(await crypto.subtle.digest('SHA-256', gogn)).slice(0, 32);
  const r = await env.DB.prepare('INSERT OR IGNORE INTO gestir (dagur, atvik, hakk) VALUES (?1, ?2, ?3)').bind(dagur, atvik, hakk).run();
  return r.meta.changes > 0 ? 1 : 0;
}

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

  const dagur = idag();
  const dags = await nyrIdag(request, env, dagur, b.e);
  await env.DB.prepare(SKRA_SQL).bind(dagur, b.e, dags).run();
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
    env.DB.prepare('SELECT dagur, atvik, fjoldi, dags FROM teljari WHERE dagur >= ?1 ORDER BY dagur, atvik').bind(fra),
    env.DB.prepare('SELECT atvik, SUM(fjoldi) AS fjoldi, SUM(dags) AS dags, MIN(dagur) AS fyrst FROM teljari GROUP BY atvik'),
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
