// Á hliðarlínunni – nafnlaus teljari (Cloudflare Worker + D1).
//
// POST /t      Leikurinn sendir eitt atvik: síðan opnuð, ferill hafinn, leikur hafinn, hálfleikur og svo framvegis. Ekkert annað fylgir.
// POST /a      Ábending sem spilari skrifar og sendir sjálfur úr leiknum. Mest fimm á dag frá sama gesti.
// POST /svor   Leikurinn spyr hvort svar sé komið við ábendingum sem voru sendar úr þessum vafra (slembinúmer þeirra fylgja).
// GET  /tolur  Tölurnar og ábendingarnar sem JSON. Þarf lykil (Authorization: Bearer …).
// POST /abending  Svara ábendingu, merkja hana lokna, opna hana aftur eða eyða. Þarf lykil.
// GET  /       Einkasíðan sem sýnir tölurnar. Hún sækir /tolur með lyklinum.
//
// Ekkert er geymt í vafra gestsins. Til að telja hvern gest einu sinni á dag býr þjónninn til hakk úr IP-tölu, tegund vafra
// og slembisalti dagsins. IP-talan sjálf er aldrei geymd. Hökkunum og saltinu er eytt eftir miðnætti, og án saltsins er ekki
// hægt að tengja gest á milli daga. Eftir standa aðeins samtölur dagsins.
// Ábendingar geymast þar til eigandinn eyðir þeim, þó aldrei lengur en í ár. Með þeim fylgir hvorki IP-tala né hakk.
// Beiðnaskráning Cloudflare (invocation logs) er höfð af svo að IP-tölur lendi ekki í skrám.

import SIDA from './sida.html';

// Síður sem mega senda talningu. Breytan UPPRUNI (kommuaðskilin) í stillingum þjónsins tekur við af þessu ef hún er til.
const SJALFGEFINN_UPPRUNI = 'https://johannbergur8.github.io';
const leyfdir = (env) => new Set(String(env.UPPRUNI || SJALFGEFINN_UPPRUNI).split(',').map((s) => s.trim()).filter(Boolean));
const ATVIK = new Set(['open', 'career', 'strax', 'start', 'match', 'hattur', 'horfa', 'm15', 'half', 'horfd', 'aftur', 'd3', 'timabil', 'deilt']);
const HAMARK_BODY = 200; // bæti; raunveruleg beiðni er um 40
const HAMARK_ABENDING = 8000; // bæti; textinn sjálfur er mest 1000 stafir
const HAMARK_SVAR = 3000; // bæti; svarið er mest 500 stafir
const KODI = /^[0-9a-f]{32}$/;
const A_DAG_GESTUR = 5;
const A_DAG_STODUR = 30; // leiðréttingar á stöðum leikmanna: sumir fara yfir allt liðið sitt
const STADA = 'leiðrétting á stöðu';
const A_DAG_ALLS = 400;

const SKRA_SQL =
  'INSERT INTO teljari (dagur, atvik, fjoldi, dags) VALUES (?1, ?2, 1, ?3) ' +
  'ON CONFLICT (dagur, atvik) DO UPDATE SET fjoldi = fjoldi + 1, dags = dags + excluded.dags';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname === '/t') return await skra(request, env);
      if (url.pathname === '/a') return await abending(request, env);
      if (url.pathname === '/svor') return await svor(request, env);
      if (url.pathname === '/tolur') return await tolur(request, env);
      if (url.pathname === '/abending') return await breyta(request, env);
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
    await env.DB.prepare('DELETE FROM abendingar WHERE timi < ?1').bind(new Date(Date.now() - 365 * 864e5).toISOString()).run();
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

// Hakk gestsins í dag, eða null ef IP-tölu vantar
async function hakkGests(request, env, dagur) {
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) return null;
  const salt = await saltDagsins(env, dagur);
  const gogn = new TextEncoder().encode(salt + '|' + ip + '|' + (request.headers.get('User-Agent') || ''));
  return hex(await crypto.subtle.digest('SHA-256', gogn)).slice(0, 32);
}

// 1 ef þetta er fyrsta skipti gestsins í dag fyrir þetta atvik, annars 0
async function nyrIdag(request, env, dagur, atvik) {
  const hakk = await hakkGests(request, env, dagur);
  if (!hakk) return 0;
  const r = await env.DB.prepare('INSERT OR IGNORE INTO gestir (dagur, atvik, hakk) VALUES (?1, ?2, ?3)').bind(dagur, atvik, hakk).run();
  return r.meta.changes > 0 ? 1 : 0;
}

// Sameiginlegt fyrir allt sem leikurinn sendir: aðeins leyfðar síður, aðeins POST. Skilar svari ef beiðnin fer ekki lengra.
function hlid(request, env) {
  const uppruni = request.headers.get('Origin') || '';
  if (!leyfdir(env).has(uppruni)) return { svar: new Response(null, { status: 403 }) };
  const cors = { 'Access-Control-Allow-Origin': uppruni, Vary: 'Origin' };
  if (request.method === 'OPTIONS') {
    return {
      svar: new Response(null, {
        status: 204,
        headers: { ...cors, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' },
      }),
    };
  }
  if (request.method !== 'POST') return { svar: new Response(null, { status: 405, headers: { ...cors, Allow: 'POST, OPTIONS' } }) };
  return { cors };
}

// Hluturinn í beiðninni, eða null ef hún er of stór eða ekki JSON-hlutur
async function lesaHlut(request, hamark) {
  const texti = await lesa(request, hamark);
  if (texti === null) return null;
  try {
    const b = JSON.parse(texti);
    return b && typeof b === 'object' ? b : null;
  } catch {
    return null;
  }
}

// Hreinn texti: engir stýristafir nema línuskil, og aldrei lengri en hámarkið
const hreinn = (x, hamark) =>
  typeof x === 'string'
    ? x
        .replace(/\r\n?/g, '\n')
        .replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
        .slice(0, hamark)
    : '';

async function abending(request, env) {
  const { svar, cors } = hlid(request, env);
  if (svar) return svar;
  const b = await lesaHlut(request, HAMARK_ABENDING);
  const texti = b ? hreinn(b.t, 1000) : '';
  if (texti.length < 3) return new Response(null, { status: 400, headers: cors });

  const dagur = idag();
  const hakk = await hakkGests(request, env, dagur);
  if (!hakk) return new Response(null, { status: 400, headers: cors });
  const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM abendingar WHERE timi >= ?1').bind(dagur).first();
  if (n >= A_DAG_ALLS) return new Response(null, { status: 429, headers: cors });
  // eitt sæti fyrir hverja ábendingu gestsins í dag; ef þau eru öll tekin er komið nóg
  const stada = b.s === STADA;
  let laust = false;
  for (let i = 1; i <= (stada ? A_DAG_STODUR : A_DAG_GESTUR) && !laust; i++) {
    const r = await env.DB.prepare('INSERT OR IGNORE INTO gestir (dagur, atvik, hakk) VALUES (?1, ?2, ?3)').bind(dagur, (stada ? 'stada' : 'abending') + i, hakk).run();
    laust = r.meta.changes > 0;
  }
  if (!laust) return new Response(null, { status: 429, headers: cors });

  const kodi = typeof b.k === 'string' && KODI.test(b.k) ? b.k : '';
  await env.DB.prepare('INSERT INTO abendingar (timi, texti, utgafa, taeki, skjar, villa, kodi) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)')
    .bind(new Date().toISOString(), texti, hreinn(b.v, 12), hreinn(b.u, 60), hreinn(b.s, 40), hreinn(b.x, 300), kodi)
    .run();
  return new Response(null, { status: 204, headers: cors });
}

// Svör við ábendingum sem bera þessi slembinúmer. Aðeins sá sem sendi ábendinguna á númerið.
async function svor(request, env) {
  const { svar, cors } = hlid(request, env);
  if (svar) return svar;
  const b = await lesaHlut(request, 2000);
  const kodar = b && Array.isArray(b.k) ? [...new Set(b.k.filter((x) => typeof x === 'string' && KODI.test(x)))].slice(0, 30) : [];
  if (!kodar.length) return new Response(null, { status: 400, headers: cors });
  const spurn = kodar.map((_, i) => '?' + (i + 1)).join(', ');
  const { results } = await env.DB.prepare("SELECT kodi AS k, svar AS s FROM abendingar WHERE svar <> '' AND kodi IN (" + spurn + ')').bind(...kodar).all();
  if (results.length) {
    const merki = results.map((_, i) => '?' + (i + 1)).join(', ');
    await env.DB.prepare('UPDATE abendingar SET lesid = 1 WHERE lesid = 0 AND kodi IN (' + merki + ')').bind(...results.map((x) => x.k)).run();
  }
  return json(results, 200, cors);
}

async function skra(request, env) {
  const { svar, cors } = hlid(request, env);
  if (svar) return svar;
  const b = await lesaHlut(request, HAMARK_BODY);
  if (!b || !ATVIK.has(b.e)) return new Response(null, { status: 400, headers: cors });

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

// null ef lykillinn er réttur, annars svarið sem á að senda
async function laest(request, env) {
  if (!env.LYKILL) return json({ villa: 'Lykil vantar í þjóninn' }, 503);
  const m = /^Bearer (.+)$/.exec(request.headers.get('Authorization') || '');
  if (!m || !(await eins(m[1], env.LYKILL))) return json({ villa: 'Rangur lykill' }, 401, { 'WWW-Authenticate': 'Bearer' });
  return null;
}

const ADGERD = {
  lokid: 'UPDATE abendingar SET lokid = 1 WHERE id = ?1',
  opna: 'UPDATE abendingar SET lokid = 0 WHERE id = ?1',
  eyda: 'DELETE FROM abendingar WHERE id = ?1',
};

async function breyta(request, env) {
  if (request.method !== 'POST') return json({ villa: 'Aðeins POST' }, 405, { Allow: 'POST' });
  const nei = await laest(request, env);
  if (nei) return nei;
  const b = await lesaHlut(request, HAMARK_SVAR);
  if (b && b.a === 'svara' && Number.isSafeInteger(b.id)) {
    const texti = hreinn(b.t, 500);
    if (!texti) return json({ villa: 'Svarið er tómt' }, 400);
    const r = await env.DB.prepare("UPDATE abendingar SET svar = ?2, svarad = ?3, lesid = 0, lokid = 1 WHERE id = ?1 AND kodi <> ''").bind(b.id, texti, new Date().toISOString()).run();
    return r.meta.changes > 0 ? json({ ok: true }) : json({ villa: 'Ekki hægt að svara þessari' }, 404);
  }
  if (!b || !Number.isSafeInteger(b.id) || !Object.hasOwn(ADGERD, b.a)) return json({ villa: 'Ógild beiðni' }, 400);
  const r = await env.DB.prepare(ADGERD[b.a]).bind(b.id).run();
  return r.meta.changes > 0 ? json({ ok: true }) : json({ villa: 'Fannst ekki' }, 404);
}

async function tolur(request, env) {
  if (request.method !== 'GET') return json({ villa: 'Aðeins GET' }, 405, { Allow: 'GET' });
  const nei = await laest(request, env);
  if (nei) return nei;

  const fra = new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10);
  const [dagar, alls, abendingar] = await env.DB.batch([
    env.DB.prepare('SELECT dagur, atvik, fjoldi, dags FROM teljari WHERE dagur >= ?1 ORDER BY dagur, atvik').bind(fra),
    env.DB.prepare('SELECT atvik, SUM(fjoldi) AS fjoldi, SUM(dags) AS dags, MIN(dagur) AS fyrst FROM teljari GROUP BY atvik'),
    env.DB.prepare("SELECT id, timi, texti, utgafa, taeki, skjar, villa, lokid, kodi <> '' AS haegt, svar, svarad, lesid FROM abendingar ORDER BY lokid, id DESC LIMIT 300"),
  ]);
  return json({ nu: new Date().toISOString(), dagar: dagar.results, alls: alls.results, abendingar: abendingar.results });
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
