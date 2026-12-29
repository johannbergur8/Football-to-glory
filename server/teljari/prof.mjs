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
await db.prepare(readFileSync(SRC + '/schema.sql', 'utf8')).run();

let ok = 0, fall = 0;
const athuga = (heiti, skilyrdi, auka = '') => {
  if (skilyrdi) ok++;
  else { fall++; console.log('FALL:', heiti, auka); }
};
const senda = (body, o = {}) =>
  mf.dispatchFetch('http://teljari.test/t', { method: o.method || 'POST', headers: { ...(o.origin === null ? {} : { Origin: o.origin || UPPRUNI }), 'Content-Type': 'text/plain;charset=UTF-8' }, body: o.method === 'GET' || o.method === 'OPTIONS' ? undefined : typeof body === 'string' ? body : JSON.stringify(body) });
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
r = await senda({ e: 'open', d: 1, v: 1, m: 1, n: 1 });
athuga('gild beiðni → 204', r.status === 204, r.status);
athuga('CORS á svari', r.headers.get('Access-Control-Allow-Origin') === UPPRUNI && r.headers.get('Vary') === 'Origin');
let x = await rod('open');
athuga('fyrsta heimsókn', x && x.dagur === dagur && x.fjoldi === 1 && x.dags === 1 && x.viku === 1 && x.manadar === 1 && x.nyir === 1, JSON.stringify(x));
await senda({ e: 'open', d: 0, v: 0, m: 0, n: 0 });
x = await rod('open');
athuga('sama vafri aftur sama dag', x.fjoldi === 2 && x.dags === 1 && x.viku === 1 && x.manadar === 1 && x.nyir === 1, JSON.stringify(x));
await senda({ e: 'open', d: 1, v: 0, m: 0, n: 0 });
x = await rod('open');
athuga('nýr dagur í sömu viku', x.fjoldi === 3 && x.dags === 2 && x.viku === 1 && x.manadar === 1 && x.nyir === 1, JSON.stringify(x));
await senda({ e: 'open', d: 1, v: 0, m: 1, n: 0 });
x = await rod('open');
athuga('nýr mánuður í sömu viku', x.fjoldi === 4 && x.dags === 3 && x.viku === 1 && x.manadar === 2 && x.nyir === 1, JSON.stringify(x));
await senda({ e: 'open', n: 1 });
x = await rod('open');
athuga('nýr vafri felur í sér dag, viku og mánuð', x.fjoldi === 5 && x.dags === 4 && x.viku === 2 && x.manadar === 3 && x.nyir === 2, JSON.stringify(x));
await senda({ e: 'open', v: 1 });
x = await rod('open');
athuga('ný vika felur í sér nýjan dag', x.fjoldi === 6 && x.dags === 5 && x.viku === 3 && x.manadar === 3 && x.nyir === 2, JSON.stringify(x));
await senda({ e: 'open', d: '1', v: 2, m: 'já', n: [1] });
x = await rod('open');
athuga('aðeins 1 og true gilda sem merki', x.fjoldi === 7 && x.dags === 5 && x.viku === 3 && x.manadar === 3 && x.nyir === 2, JSON.stringify(x));
await senda({ e: 'open' });
x = await rod('open');
athuga('engin merki: aðeins fjöldi', x.fjoldi === 8 && x.dags === 5, JSON.stringify(x));
await senda({ e: 'career', d: true, v: true, m: true, n: true });
await senda({ e: 'match', d: 1, v: 1, m: 1, n: 1 });
await senda({ e: 'match' });
x = await rod('career');
athuga('ferill', x.fjoldi === 1 && x.nyir === 1, JSON.stringify(x));
x = await rod('match');
athuga('leikir', x.fjoldi === 2 && x.dags === 1 && x.nyir === 1, JSON.stringify(x));

// --- margar beiðnir í einu: ekkert má tapast ---
await Promise.all(Array.from({ length: 60 }, (_, i) => senda({ e: 'match', d: i % 2 })));
x = await rod('match');
athuga('60 samtímis beiðnir', x.fjoldi === 62 && x.dags === 31, JSON.stringify(x));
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
athuga('samtölur', alls.open.fjoldi === 8 && alls.open.nyir === 2 && alls.match.fjoldi === 62 && alls.career.nyir === 1 && alls.open.fyrst === dagur, JSON.stringify(g.alls));
athuga('tími fylgir', /^\d{4}-\d\d-\d\dT/.test(g.nu));
r = await mf.dispatchFetch('http://teljari.test/tolur', { method: 'POST', headers: { Authorization: 'Bearer ' + LYKILL } });
athuga('POST /tolur → 405', r.status === 405, r.status);

// gamlar raðir (eldri en 400 daga) koma ekki í dagalistanum en teljast í samtölum
await db.prepare("INSERT INTO teljari VALUES ('2024-01-05','open',9,7,6,5,4)").run();
r = await tolur({ Authorization: 'Bearer ' + LYKILL });
const g2 = await r.json();
athuga('gamall dagur ekki í dagalista', !g2.dagar.some((d) => d.dagur === '2024-01-05'));
const a2 = Object.fromEntries(g2.alls.map((a) => [a.atvik, a]));
athuga('gamall dagur í samtölum', a2.open.fjoldi === 17 && a2.open.nyir === 6 && a2.open.fyrst === '2024-01-05', JSON.stringify(g2.alls));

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
