// teljari.js — Nafnlaus talning á opinberu síðunni: leikurinn opnaður, ferill eða áskorun hafin, leikur spilaður.
// Sendir aðeins heiti atviksins og fjögur já/nei-merki: fyrsta sinn í dag, þessa viku, þennan mánuð og yfirleitt í þessum vafra.
// Ekkert auðkenni er búið til eða sent og engar vafrakökur notaðar. Vafrinn man aðeins hvaða dag hvert atvik var síðast talið.
// Virkt eingöngu á GitHub-síðunni. Vafrar sem biðja um að vera ekki raktir eru ekki taldir, né þeir sem slökkva í stillingum.
// Þjónninn og það sem hann geymir er í server/teljari/ í kóðasafninu.
(function(G){
'use strict';
if(typeof document==='undefined'||!G)return;
const SLOD='https://hlidarlinan-teljari.johannbergur8.workers.dev/t',K='ahl_talning',AF='ahl_talning_af',OPID='ahl_opid';
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v);return localStorage.getItem(k)===v}catch(e){return false}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const stadur=()=>{try{return /(^|\.)github\.io$/i.test(location.hostname)}catch(e){return false}};
const fridur=()=>{try{return navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1'}catch(e){return false}};
const vel=()=>{try{return navigator.webdriver===true||/bot|crawl|spider|slurp|headless|lighthouse|pagespeed|prerender/i.test(navigator.userAgent||'')}catch(e){return true}};
const slokkt=()=>ls.get(AF)==='1';
const virkt=()=>stadur()&&!vel()&&!fridur()&&!slokkt();
// dagar í UTC, sem er íslenskur tími; vikan byrjar á mánudegi
const dagur=()=>new Date().toISOString().slice(0,10);
const manud=s=>{const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return d.toISOString().slice(0,10)};
const RD=/^\d{4}-\d\d-\d\d$/;
const lesa=()=>{try{const o=JSON.parse(ls.get(K)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(e){return {}}};
const iGangi=new Set();
function telja(ev){
 try{
  if(!virkt()||iGangi.has(ev)||typeof fetch!=='function')return;
  const s=lesa(),dag=dagur(),fyrr=RD.test(s[ev]||'')?s[ev]:null;
  // geti vafrinn ekki munað neitt vitum við ekki hvort hann hefur verið talinn áður: þá telst aðeins fjöldinn
  const man=ls.set(K+'_p','1');ls.del(K+'_p');
  const b=man?{e:ev,d:fyrr!==dag?1:0,v:!fyrr||manud(fyrr)!==manud(dag)?1:0,m:!fyrr||fyrr.slice(0,7)!==dag.slice(0,7)?1:0,n:fyrr?0:1}:{e:ev,d:0,v:0,m:0,n:0};
  iGangi.add(ev);
  fetch(SLOD,{method:'POST',body:JSON.stringify(b),keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'})
   .then(r=>{if(r.ok&&man){const n=lesa();n[ev]=dag;ls.set(K,JSON.stringify(n))}})
   .catch(()=>{}).finally(()=>iGangi.delete(ev));
 }catch(e){}
}
G.telja=telja;

// Ein heimsókn fyrir hvern flipa: endurhleðsla í sama flipa telst ekki aftur
function opna(){
 if(!virkt())return;
 try{if(sessionStorage.getItem(OPID)==='1')return;sessionStorage.setItem(OPID,'1')}catch(e){}
 telja('open')
}
let buid=false;
const reyna=()=>{if(buid||document.visibilityState!=='visible')return;buid=true;setTimeout(opna,1500)};
if(document.readyState==='complete')reyna();else window.addEventListener('load',reyna,{once:true});
document.addEventListener('visibilitychange',reyna);

// Leikur spilaður: yst utan um allar viðbætur við G.finishUserMatch, svo æfingaleikir og áskoranir teljist líka
{const b=G.finishUserMatch;if(b)G.finishUserMatch=(f,m)=>{const r=b(f,m);telja('match');return r}}

// Rofinn í stillingum (aðeins sýndur þar sem talið er)
const T=(a,b)=>G.lang==='is'?a:b;
G.teljaKort=()=>{
 if(!stadur())return '';
 const fr=fridur();
 return `<div class="card"><h2>${T('Nafnlaus talning','Anonymous counting')}</h2>
 <label class="small"><input type="checkbox" ${slokkt()||fr?'':'checked'} ${fr?'disabled':''} onchange="G.teljaRofi(this.checked)"> ${T('Telja mig með','Count me in')}</label>
 <div class="small mut">${fr?T('Vafrinn þinn biður um að vera ekki rakinn, svo þú telst ekki með.','Your browser asks not to be tracked, so you are not counted.'):T('Leikurinn telur hve margir opna hann, hefja feril og spila leik. Engin nöfn, auðkenni eða vafrakökur. Vafrinn man aðeins hvaða dag hann var síðast talinn.','The game counts how many people open it, start a career and play a match. No names, identifiers or cookies. Your browser only remembers which day it was last counted.')}</div></div>`
};
G.teljaRofi=on=>{if(on)ls.del(AF);else ls.set(AF,'1')};
})(globalThis.G=globalThis.G||{});
