// framhald.js — Leikur í gangi er geymdur jafnóðum, svo hægt sé að halda áfram þar sem frá var horfið ef síðan lokast
// (innbyggðir vafrar í Facebook henda síðunni oft um leið og skipt er um app).
// Vélin er hreinn gagnahlutur: hann er skrifaður niður með tilvísunum í leikmenn og félög (sem eru í vistuninni sjálfri) og stöðu slembigjafans.
// Leikurinn heldur því áfram nákvæmlega eins og hann hefði gert. Aðeins síðasti leikur er geymdur og honum er eytt við lokaflautið.
(function(G){
'use strict';
const LY='ahl_leikur',SLEPPA=new Set(['X','listeners','step','_evHooked']);
// það af skjánum sem þarf til að halda áfram; allt annað (teikning, hljóð, upptaka) verður til að nýju
const LIVE=['momentum','feed','talk','talkA','mgrCards','lastArgue','halfBreak','injPause','brl','rodd','hvf','ut','nm','tab','taldi','sidT'];
const utg=()=>{try{const x=document.querySelector('script[src*="engine.js"]');return x?(x.src.split('?v=')[1]||''):''}catch(e){return ''}};

function skrifa(rot,S){
 const P=new Map(S.players.map(p=>[p,p.id])),C=new Map(S.clubs.map(c=>[c,c.id])),nr=new Map(),ut=[];
 const v=x=>{
  if(x===undefined)return {u:1};if(typeof x==='number')return Number.isFinite(x)?x:{n:String(x)};if(typeof x==='function')return x.d?{f:v(x.d)}:{u:1};if(x===null||typeof x!=='object')return x;
  if(P.has(x))return {p:P.get(x)};if(C.has(x))return {c:C.get(x)};if(x===S||typeof Node!=='undefined'&&x instanceof Node)return {u:1};
  let i=nr.get(x);if(i==null){i=ut.length;nr.set(x,i);ut.push(null);ut[i]=Array.isArray(x)?x.map(v):{o:Object.keys(x).filter(k=>typeof x[k]!=='function'||x[k].d).map(k=>[k,v(x[k])])}}
  return {r:i}};
 return {rot:v(rot),hlutir:ut}}
function lesa(g,S){
 const P=new Map(S.players.map(p=>[p.id,p])),C=new Map(S.clubs.map(c=>[c.id,c])),til=g.hlutir.map(h=>Array.isArray(h)?[]:{});let vantar=false;
 const v=x=>{if(x===null||typeof x!=='object')return x;if('r' in x)return til[x.r];if('p' in x){const p=P.get(x.p);if(!p)vantar=true;return p}if('c' in x){const c=C.get(x.c);if(!c)vantar=true;return c}if('n' in x)return Number(x.n);if('f' in x)return {lysing:v(x.f)};return undefined};
 g.hlutir.forEach((h,i)=>{if(Array.isArray(h))for(const x of h)til[i].push(v(x));else for(const [k,x] of h.o)til[i][k]=v(x)});
 const r=v(g.rot);return vantar?null:r}
G._framhald={skrifa,lesa};
if(typeof localStorage==='undefined')return;

const ma=()=>{const s=G.S;return !!(s&&!s.net&&!s.mom&&s.user>=0&&s.inMatch)};
// Aðeins þegar vélin er ekki komin lengra en það sem sést: þá er ekkert gefið upp og ekkert tapast
G.leikGeyma=(live,strax)=>{
 try{
  if(!ma()||!live||live.done||live.skp||live.m.over||live.phase==='ff'&&!live.halfBreak&&!strax)return false;
  const s=G.S,m={},l={};for(const k of Object.keys(live.m))if(!SLEPPA.has(k)&&(typeof live.m[k]!=='function'||live.m[k].d))m[k]=live.m[k];for(const k of LIVE)if(live[k]!==undefined)l[k]=live[k];
  localStorage.setItem(LY,JSON.stringify({v:utg(),l:s.inMatch,f0:s.seed0||0,rng:G.rngState(),k:live.fr.length-1,g:skrifa({m,l,q:live.q},s)}));return true
 }catch(e){G.leikEyda();return false}};
G.leikEyda=()=>{try{localStorage.removeItem(LY)}catch(e){}};
// Skilar {m,l,q,rng,k} fyrir leikinn sem er skráður í vistunina, eða null
G.leikSaekja=()=>{
 try{
  if(!ma())return null;const d=JSON.parse(localStorage.getItem(LY)||'null'),s=G.S,i=s.inMatch;
  if(!d||d.v!==utg()||d.f0!==(s.seed0||0)||d.l.day!==i.day||d.l.h!==i.h||d.l.a!==i.a)return null;
  const r=lesa(d.g,s);return r&&r.m&&r.m.p&&r.m.p.length>=22?{...r,rng:d.rng,k:d.k}:null
 }catch(e){return null}};
// síðan falin eða henni lokað: leikurinn skrifaður strax
const fela=()=>{const live=G.liveMatch&&G.liveMatch();if(!live||!ma())return;G.leikGeyma(live)};
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')fela()});
if(typeof window!=='undefined')window.addEventListener('pagehide',fela);
})(globalThis.G=globalThis.G||{});
