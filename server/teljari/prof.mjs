// Prófar teljaraþjóninn í staðbundnu Workers-umhverfi (miniflare) með staðbundnum D1-grunni.
import { Miniflare } from 'miniflare';
import { readFileSync } from 'node:fs';

const SRC = process.argv[2] || new URL('.', import.meta.url).pathname.replace(/\/$/, '');
const UPPRUNI = 'https://johannbergur8.github.io';
const LYKILL = 'prufulykill-0123456789';
const smida = (bindings) =>
  new Miniflare({
    modules: [
      { type: 'ESModule', path: 'worker.js', contents: readFileSync(SRC + '/worker.js', 'utf8') },
      { type: 'Text', path: 'sida.html', contents: readFileSync(SRC + '/sida.html', 'utf8') },
    ],
    compatibilityDate: '2026-07-30',
    d1Databases: { DB: 'prufa-teljari' },
    bindings,
  });

const mf = smida({ LYKILL });
const db = await mf.getD1Database('DB');
const SKEMA = readFileSync(SRC + '/schema.sql', 'utf8').replace(/--.*$/gm, '').split(';').map((x) => x.trim()).filter(Boolean);
for (const q of SKEMA) await db.prepare(q).run();

let ok = 0, fall = 0;
const athuga = (heiti, skilyrdi, auka = '') => {
  if (skilyrdi) ok++;
  else { fall++; console.log('FALL:', heiti, auka); }
};
const senda = (body, o = {}) =>
  mf.dispatchFetch('http://teljari.test/t', { method: o.method || 'POST', headers: { ...(o.origin === null ? {} : { Origin: o.origin || UPPRUNI }), 'Content-Type': 'text/plain;charset=UTF-8', ...(o.ip === null ? {} : { 'CF-Connecting-IP': o.ip || '192.0.2.1' }), 'User-Agent': o.ua || 'Vafri/1' }, body: o.method === 'GET' || o.method === 'OPTIONS' ? undefined : typeof body === 'string' ? body : JSON.stringify(body) });
const rod = async (atvik) => (await db.prepare('SELECT * FROM teljari WHERE atvik = ?1').bind(atvik).first()) || null;
const dagur = new Date().toISOString().slice(0, 10);

// --- hverjir mega senda ---
let r = await senda({ e: 'open', n: 1 }, { origin: null });
athuga('enginn uppruni → 403', r.status === 403, r.status);
r = await senda({ e: 'open', n: 1 }, { origin: 'https://annad.example' });
athuga('rangur uppruni → 403', r.status === 403, r.status);
r = await senda({ e: 'open', n: 1 }, { origin: 'https://johannbergur8.github.io.evil.example' });
athuga('líkur uppruni → 403', r.status === 403, r.status);
athuga('ekkert skráð enn', (await rod('open')) === null);
r = await senda(null, { method: 'OPTIONS' });
athuga('OPTIONS → 204', r.status === 204, r.status);
athuga('OPTIONS leyfir POST', r.headers.get('Access-Control-Allow-Methods') === 'POST' && r.headers.get('Access-Control-Allow-Origin') === UPPRUNI);
r = await senda(null, { method: 'GET' });
athuga('GET /t → 405', r.status === 405, r.status);

// --- þrepin í leiknum eru leyfð ---
for (const e of ['hattur', 'horfa', 'm15', 'half', 'horfd', 'aftur', 'd3']) {
  r = await senda({ e });
  athuga(e + ' → 204', r.status === 204, r.status);
  athuga(e + ' skráð', ((await rod(e)) || {}).fjoldi === 1);
}
await db.prepare('DELETE FROM teljari').run();
await db.prepare('DELETE FROM gestir').run();

// --- ógild gögn ---
r = await senda('ekki json');
athuga('ekki JSON → 400', r.status === 400, r.status);
r = await senda({ e: 'annad', n: 1 });
athuga('óþekkt atvik → 400', r.status === 400, r.status);
r = await senda('"open"');
athuga('strengur → 400', r.status === 400, r.status);
r = await senda('null');
athuga('null → 400', r.status === 400, r.status);
r = await senda({ e: 'open', x: 'a'.repeat(400) });
athuga('of stór beiðni → 400', r.status === 400, r.status);
athuga('ógild gögn skrá ekkert', (await rod('open')) === null);

// --- talning ---
r = await senda({ e: 'open' });
athuga('gild beiðni → 204', r.status === 204, r.status);
athuga('CORS á svari', r.headers.get('Access-Control-Allow-Origin') === UPPRUNI && r.headers.get('Vary') === 'Origin');
const er = (x, f, d) => x && x.dagur === dagur && x.fjoldi === f && x.dags === d;
let x = await rod('open');
athuga('fyrsta heimsókn', er(x, 1, 1), JSON.stringify(x));
await senda({ e: 'open' });
x = await rod('open');
athuga('sami gestur aftur: aðeins fjöldi', er(x, 2, 1), JSON.stringify(x));
await senda({ e: 'open' }, { ip: '192.0.2.2' });
x = await rod('open');
athuga('önnur IP-tala: nýr gestur', er(x, 3, 2), JSON.stringify(x));
await senda({ e: 'open' }, { ua: 'Vafri/2' });
x = await rod('open');
athuga('annar vafri á sama neti: nýr gestur', er(x, 4, 3), JSON.stringify(x));
await senda({ e: 'open', d: 1, v: 1, m: 1, n: 1 });
x = await rod('open');
athuga('merki úr eldri útgáfu leiksins eru hunsuð', er(x, 5, 3) && x.viku === 0 && x.nyir === 0, JSON.stringify(x));
await senda({ e: 'open' }, { ip: '192.0.2.2' });
x = await rod('open');
athuga('gestur númer tvö aftur: aðeins fjöldi', er(x, 6, 3), JSON.stringify(x));
await senda({ e: 'career' });
await senda({ e: 'match' });
await senda({ e: 'match' });
athuga('ferill talinn sér', er(await rod('career'), 1, 1));
athuga('leikir taldir sér', er(await rod('match'), 2, 1));

// --- hvað er geymt ---
let gest = (await db.prepare('SELECT * FROM gestir').all()).results;
athuga('hökk: 32 stafir og ekkert annað', gest.length === 5 && gest.every((g) => /^[0-9a-f]{32}$/.test(g.hakk) && Object.keys(g).join() === 'dagur,atvik,hakk'), JSON.stringify(gest));
athuga('hvorki IP-tala né vafri í grunninum', !/192\.0\.2|Vafri/.test(JSON.stringify(gest) + JSON.stringify((await db.prepare('SELECT * FROM teljari').all()).results)));
const salt1 = (await db.prepare('SELECT * FROM salt').all()).results;
athuga('eitt salt fyrir daginn', salt1.length === 1 && /^[0-9a-f]{64}$/.test(salt1[0].salt));

// --- miðnætti: gögn gærdagsins hverfa, samtölur standa ---
await db.prepare("INSERT INTO gestir VALUES ('2026-01-01','open','aa')").run();
await db.prepare("INSERT INTO salt VALUES ('2026-01-01','bb')").run();
const wk = await mf.getWorker();
await wk.scheduled({ cron: '5 0 * * *' });
gest = (await db.prepare('SELECT * FROM gestir').all()).results;
athuga('tímasett keyrsla eyðir eldri hökkum og salti', gest.length === 5 && !gest.some((g) => g.dagur === '2026-01-01') && (await db.prepare('SELECT * FROM salt').all()).results.length === 1);
await db.batch([db.prepare("UPDATE gestir SET dagur='2026-01-01'"), db.prepare("UPDATE salt SET dagur='2026-01-01'")]);
await senda({ e: 'open' });
gest = (await db.prepare('SELECT * FROM gestir').all()).results;
const salt2 = (await db.prepare('SELECT * FROM salt').all()).results;
athuga('fyrsta heimsókn nýs dags eyðir líka og býr til nýtt salt', gest.length === 1 && salt2.length === 1 && salt2[0].dagur === dagur && salt2[0].salt !== salt1[0].salt);
x = await rod('open');
athuga('samtölur standa eftir hreinsun', er(x, 7, 4), JSON.stringify(x));

// --- margar beiðnir í einu: ekkert má tapast ---
await db.batch([db.prepare('DELETE FROM salt'), db.prepare('DELETE FROM gestir')]);
await Promise.all(Array.from({ length: 60 }, (_, i) => senda({ e: 'match' }, { ip: '198.51.100.' + (i % 30) })));
x = await rod('match');
athuga('60 samtímis beiðnir frá 30 gestum', er(x, 62, 31), JSON.stringify(x));
const dalkar = (await db.prepare("SELECT name FROM pragma_table_info('teljari')").all()).results.map((c) => c.name).join();
athuga('aðeins talnadálkar í töflunni', dalkar === 'dagur,atvik,fjoldi,dags,viku,manadar,nyir', dalkar);

// --- tölurnar: aðeins með lykli ---
const tolur = (h) => mf.dispatchFetch('http://teljari.test/tolur', { headers: h || {} });
r = await tolur();
athuga('enginn lykill → 401', r.status === 401, r.status);
athuga('401 gefur engar tölur', !/fjoldi/.test(await r.text()));
r = await tolur({ Authorization: 'Bearer rangt' });
athuga('rangur lykill → 401', r.status === 401, r.status);
r = await tolur({ Authorization: 'Bearer ' + LYKILL + 'x' });
athuga('næstum réttur lykill → 401', r.status === 401, r.status);
r = await tolur({ Authorization: LYKILL });
athuga('lykill án Bearer → 401', r.status === 401, r.status);
r = await mf.dispatchFetch('http://teljari.test/tolur?lykill=' + LYKILL);
athuga('lykill í slóð dugar ekki → 401', r.status === 401, r.status);
r = await tolur({ Authorization: 'Bearer ' + LYKILL });
athuga('réttur lykill → 200', r.status === 200, r.status);
athuga('ekki geymt í skyndiminni', r.headers.get('Cache-Control') === 'no-store');
athuga('ekkert CORS á tölunum', r.headers.get('Access-Control-Allow-Origin') === null);
const g = await r.json();
athuga('þrjár raðir í dag', g.dagar.length === 3 && g.dagar.every((d) => d.dagur === dagur), JSON.stringify(g.dagar));
const alls = Object.fromEntries(g.alls.map((a) => [a.atvik, a]));
athuga('samtölur', alls.open.fjoldi === 7 && alls.open.dags === 4 && alls.match.fjoldi === 62 && alls.career.dags === 1 && alls.open.fyrst === dagur, JSON.stringify(g.alls));
athuga('tími fylgir', /^\d{4}-\d\d-\d\dT/.test(g.nu));
r = await mf.dispatchFetch('http://teljari.test/tolur', { method: 'POST', headers: { Authorization: 'Bearer ' + LYKILL } });
athuga('POST /tolur → 405', r.status === 405, r.status);

// gamlar raðir (eldri en 400 daga) koma ekki í dagalistanum en teljast í samtölum
await db.prepare("INSERT INTO teljari VALUES ('2024-01-05','open',9,7,6,5,4)").run();
r = await tolur({ Authorization: 'Bearer ' + LYKILL });
const g2 = await r.json();
athuga('gamall dagur ekki í dagalista', !g2.dagar.some((d) => d.dagur === '2024-01-05'));
const a2 = Object.fromEntries(g2.alls.map((a) => [a.atvik, a]));
athuga('gamall dagur í samtölum', a2.open.fjoldi === 16 && a2.open.dags === 11 && a2.open.fyrst === '2024-01-05', JSON.stringify(g2.alls));

// --- síðan ---
r = await mf.dispatchFetch('http://teljari.test/');
const html = await r.text();
const csp = r.headers.get('Content-Security-Policy') || '';
const nonce = (/script-src 'nonce-([0-9a-f]+)'/.exec(csp) || [])[1];
athuga('síðan → 200 HTML', r.status === 200 && /text\/html/.test(r.headers.get('Content-Type')));
athuga('nonce í CSP og í síðunni', !!nonce && html.includes('<script nonce="' + nonce + '">') && html.includes('<style nonce="' + nonce + '">') && !html.includes('__NONCE__'), csp);
athuga("CSP lokar öllu öðru", csp.includes("default-src 'none'") && csp.includes("connect-src 'self'") && csp.includes("frame-ancestors 'none'") && !csp.includes('unsafe'));
athuga('síðan geymir engar tölur né lykil', !html.includes(LYKILL) && !/"fjoldi":/.test(html));
athuga('ekki skráð af leitarvélum', /noindex/.test(r.headers.get('X-Robots-Tag') || '') && r.headers.get('Cache-Control') === 'no-store' && r.headers.get('Referrer-Policy') === 'no-referrer');
const r2 = await mf.dispatchFetch('http://teljari.test/');
athuga('nýtt nonce í hvert sinn', !(r2.headers.get('Content-Security-Policy') || '').includes(nonce));
await r2.text();
r = await mf.dispatchFetch('http://teljari.test/', { method: 'HEAD' });
athuga('HEAD / → 200 án efnis', r.status === 200 && (await r.text()) === '');
r = await mf.dispatchFetch('http://teljari.test/', { method: 'POST', body: 'x' });
athuga('POST / → 405', r.status === 405, r.status);
r = await mf.dispatchFetch('http://teljari.test/robots.txt');
athuga('robots.txt lokar', r.status === 200 && /Disallow: \//.test(await r.text()));
r = await mf.dispatchFetch('http://teljari.test/eitthvad');
athuga('óþekkt slóð → 404', r.status === 404, r.status);
await r.text();
// --- ábendingar ---
const ab = (body, o = {}) => mf.dispatchFetch('http://teljari.test/a', { method: o.method || 'POST', headers: { ...(o.origin === null ? {} : { Origin: o.origin || UPPRUNI }), 'CF-Connecting-IP': o.ip || '198.51.100.7', 'User-Agent': 'Vafri/9' }, body: o.method === 'OPTIONS' || o.method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body) });
const allarAb = async () => (await db.prepare('SELECT * FROM abendingar ORDER BY id').all()).results;
r = await ab({ t: 'halló' }, { origin: 'https://annad.example' });
athuga('ábending frá rangri síðu → 403', r.status === 403, r.status);
r = await ab(null, { method: 'OPTIONS' });
athuga('ábending OPTIONS → 204', r.status === 204, r.status);
r = await ab(null, { method: 'GET' });
athuga('GET /a → 405', r.status === 405, r.status);
for (const [h, b] of [['tóm', { t: '   ' }], ['of stutt', { t: 'a' }], ['ekki texti', { t: 5 }], ['ekki JSON', 'x{'], ['of stór', { t: 'á'.repeat(9000) }]]) {
  r = await ab(b);
  athuga('ábending ' + h + ' → 400', r.status === 400, r.status);
}
athuga('ógildar ábendingar skrá ekkert', (await allarAb()).length === 0);
r = await ab({ t: '  <img src=x onerror=alert(1)>\r\n\n\n\nVantar 6. deild\u202e\u0007 ', v: '3.30', u: 'Sími, Safari', s: 'home', x: 'TypeError: x', aukalegt: 'nei' });
athuga('ábending → 204 með CORS', r.status === 204 && r.headers.get('Access-Control-Allow-Origin') === UPPRUNI, r.status);
let A = await allarAb();
athuga('ábending vistuð hreinsuð', A.length === 1 && A[0].texti === '<img src=x onerror=alert(1)>\n\nVantar 6. deild' && A[0].utgafa === '3.30' && A[0].taeki === 'Sími, Safari' && A[0].skjar === 'home' && A[0].villa === 'TypeError: x' && A[0].lokid === 0, JSON.stringify(A));
athuga('hvorki IP né hakk fylgir ábendingu', Object.keys(A[0]).join() === 'id,timi,texti,utgafa,taeki,skjar,villa,lokid,kodi,svar,svarad,lesid' && !JSON.stringify(A).includes('198.51.100'));
r = await ab({ t: 'æ'.repeat(1500) });
A = await allarAb();
athuga('langur texti styttur í 1000', r.status === 204 && A[1].texti.length === 1000 && A[1].utgafa === '');
for (let i = 0; i < 3; i++) await ab({ t: 'númer ' + i });
r = await ab({ t: 'sú sjötta' });
athuga('sjötta ábending gestsins sama dag → 429', r.status === 429 && (await allarAb()).length === 5, r.status);
r = await ab({ t: 'Röng staða: A (B) ML → DC', s: 'leiðrétting á stöðu' });
athuga('leiðrétting á stöðu hefur sitt eigið hámark', r.status === 204, r.status);
for (let i = 2; i <= 30; i++) { const q = await ab({ t: 'Röng staða: ' + i, s: 'leiðrétting á stöðu' }); if (q.status !== 204) athuga('leiðrétting ' + i, false, q.status); }
r = await ab({ t: 'Röng staða: 31', s: 'leiðrétting á stöðu' });
athuga('31. leiðréttingin sama dag → 429', r.status === 429, r.status);
await db.prepare("DELETE FROM abendingar WHERE texti LIKE 'Röng staða%'").run();
r = await ab({ t: 'annar gestur' }, { ip: '198.51.100.8' });
athuga('annar gestur kemst að', r.status === 204);
athuga('ábendingar telja ekki sem heimsóknir', (await rod('abending1')) === null);
const br = (b, lyk = LYKILL, m = 'POST') => mf.dispatchFetch('http://teljari.test/abending', { method: m, headers: { ...(lyk ? { Authorization: 'Bearer ' + lyk } : {}) }, body: m === 'GET' ? undefined : JSON.stringify(b) });
r = await br({ id: 1, a: 'eyda' }, null);
athuga('breyta án lykils → 401', r.status === 401, r.status); await r.text();
r = await br({ id: 1, a: 'eyda' }, 'rangt');
athuga('breyta með röngum lykli → 401', r.status === 401 && (await allarAb()).length === 6, r.status); await r.text();
r = await br(null, LYKILL, 'GET');
athuga('GET /abending → 405', r.status === 405, r.status); await r.text();
for (const b of [{ id: '1', a: 'eyda' }, { id: 1, a: 'toString' }, { id: 1.5, a: 'lokid' }, {}]) { r = await br(b); athuga('ógild breyting → 400 ' + JSON.stringify(b), r.status === 400, r.status); await r.text(); }
r = await br({ id: 1, a: 'lokid' });
athuga('merkja lokið', r.status === 200 && (await allarAb())[0].lokid === 1); await r.text();
let G2 = await (await mf.dispatchFetch('http://teljari.test/tolur', { headers: { Authorization: 'Bearer ' + LYKILL } })).json();
athuga('/tolur skilar ábendingum, opnum fyrst', G2.abendingar.length === 6 && G2.abendingar[0].id === 6 && G2.abendingar[5].id === 1 && Array.isArray(G2.dagar));
r = await br({ id: 1, a: 'opna' });
athuga('opna aftur', r.status === 200 && (await allarAb())[0].lokid === 0); await r.text();
r = await br({ id: 1, a: 'eyda' });
athuga('eyða', r.status === 200 && (await allarAb()).length === 5); await r.text();
r = await br({ id: 1, a: 'eyda' });
athuga('eyða aftur → 404', r.status === 404); await r.text();
// --- svar til baka ---
{
  const K = 'ab'.repeat(16), K2 = 'cd'.repeat(16);
  const sp = (k, o = {}) => mf.dispatchFetch('http://teljari.test/svor', { method: o.method || 'POST', headers: { Origin: o.origin || UPPRUNI }, body: o.method === 'GET' ? undefined : JSON.stringify({ k }) });
  r = await ab({ t: 'með númeri', k: K }, { ip: '198.51.100.20' });
  await ab({ t: 'ógilt númer', k: "x' OR 1=1" }, { ip: '198.51.100.20' });
  let B = await allarAb();
  const m = B.find((x) => x.texti === 'með númeri'), o = B.find((x) => x.texti === 'ógilt númer');
  athuga('númer vistað, ógilt númer ekki', m.kodi === K && o.kodi === '');
  r = await sp([K]);
  athuga('ekkert svar enn', r.status === 200 && (await r.json()).length === 0);
  r = await br({ id: m.id, a: 'svara', t: 'Takk! ' + '<b>komið</b>' }, 'rangt');
  athuga('svara með röngum lykli → 401', r.status === 401, r.status); await r.text();
  r = await br({ id: m.id, a: 'svara', t: '   ' });
  athuga('tómt svar → 400', r.status === 400, r.status); await r.text();
  r = await br({ id: o.id, a: 'svara', t: 'Takk' });
  athuga('ekki hægt að svara án númers → 404', r.status === 404, r.status); await r.text();
  r = await br({ id: m.id, a: 'svara', t: 'Takk! <b>komið</b>' });
  B = await allarAb();
  athuga('svar vistað og lokið', r.status === 200 && B.find((x) => x.id === m.id).svar === 'Takk! <b>komið</b>' && B.find((x) => x.id === m.id).lokid === 1 && B.find((x) => x.id === m.id).lesid === 0); await r.text();
  r = await sp([K2]);
  athuga('annað númer fær ekkert', (await r.json()).length === 0);
  r = await sp([K2, K]);
  const S = await r.json();
  athuga('svarið skilar sér með CORS', S.length === 1 && S[0].k === K && S[0].s === 'Takk! <b>komið</b>' && r.headers.get('Access-Control-Allow-Origin') === UPPRUNI, JSON.stringify(S));
  athuga('merkt séð', (await allarAb()).find((x) => x.id === m.id).lesid === 1);
  r = await sp([K], { origin: 'https://annad.example' });
  athuga('svör frá rangri síðu → 403', r.status === 403, r.status); await r.text();
  r = await sp(['rugl']);
  athuga('ógild númer → 400', r.status === 400, r.status); await r.text();
  r = await sp([K], { method: 'GET' });
  athuga('GET /svor → 405', r.status === 405, r.status); await r.text();
  const G3 = await (await mf.dispatchFetch('http://teljari.test/tolur', { headers: { Authorization: 'Bearer ' + LYKILL } })).json();
  const g = G3.abendingar.find((x) => x.id === m.id);
  athuga('/tolur segir hvort hægt sé að svara en sýnir ekki númerið', g.haegt === 1 && g.lesid === 1 && !JSON.stringify(G3).includes(K));
  await br({ id: m.id, a: 'eyda' }); await br({ id: o.id, a: 'eyda' });
}
await db.prepare("UPDATE abendingar SET timi = '2025-01-01T00:00:00.000Z' WHERE id = 2").run();
{ const w = await mf.getWorker(); await w.scheduled({ cron: '5 0 * * *' }); }
athuga('ársgamlar ábendingar hverfa', (await allarAb()).length === 4 && !(await allarAb()).some((x) => x.id === 2));

await mf.dispose();

// --- án lykils í þjóninum, og með eigin lista yfir leyfðar síður ---
const mf2 = smida({ UPPRUNI: 'https://leikur.example, https://annar.example' });
r = await mf2.dispatchFetch('http://teljari.test/t', { method: 'OPTIONS', headers: { Origin: 'https://annar.example' } });
athuga('UPPRUNI úr stillingum leyfir', r.status === 204 && r.headers.get('Access-Control-Allow-Origin') === 'https://annar.example', r.status);
r = await mf2.dispatchFetch('http://teljari.test/t', { method: 'OPTIONS', headers: { Origin: UPPRUNI } });
athuga('UPPRUNI úr stillingum tekur við af sjálfgefnu', r.status === 403, r.status);
r = await mf2.dispatchFetch('http://teljari.test/tolur', { headers: { Authorization: 'Bearer hvad-sem-er' } });
athuga('lykil vantar í þjóninn → 503', r.status === 503, r.status);
await r.text();
// taflan er ekki til í þessum grunni: villan má ekki leka út
const db2 = await mf2.getD1Database('DB');
await db2.prepare('DROP TABLE IF EXISTS teljari').run();
r = await mf2.dispatchFetch('http://teljari.test/t', { method: 'POST', headers: { Origin: 'https://leikur.example' }, body: JSON.stringify({ e: 'open' }) });
const villa = await r.text();
athuga('gagnagrunnsvilla → 500 án smáatriða', r.status === 500 && villa === 'Villa', r.status + ' ' + villa);
await mf2.dispose();

console.log(fall ? `FALL: ${fall} af ${ok + fall}` : `Allt stóðst: ${ok} athuganir`);
process.exit(fall ? 1 : 0);
