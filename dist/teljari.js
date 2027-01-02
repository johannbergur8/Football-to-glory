// teljari.js — Nafnlaus talning: hve margir opna leikinn, hefja feril eða áskorun (þar af með „Spila strax“), byrja á leik og klára leik,
// klára heilt tímabil og deila leiknum.
// Þrepin í leiknum (horfa, m15, half, horfd, aftur, d3, hattur) eru send mest einu sinni í hverri heimsókn.
// Aðeins heiti atviksins er sent og ekkert er geymt í vafranum (nema gestur slökkvi sjálfur á talningunni; þá man vafrinn það val).
// Virkt eingöngu á GitHub-síðunni. Vafrar sem biðja um að vera ekki raktir eru ekki taldir, né þeir sem slökkva í stillingum.
// Þjónninn telur gesti dagsins og eyðir því sem til þess þarf eftir miðnætti: sjá server/teljari/ í kóðasafninu.
(function(G){
'use strict';
if(typeof document==='undefined'||!G)return;
const SLOD='https://hlidarlinan-teljari.johannbergur8.workers.dev/t',AF='ahl_talning_af';
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v);return localStorage.getItem(k)===v}catch(e){return false}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const stadur=()=>{try{return /(^|\.)github\.io$|^ahlidarlinunni\.pages\.dev$/i.test(location.hostname)}catch(e){return false}};
G.teljaStadur=stadur;
const fridur=()=>{try{return navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1'}catch(e){return false}};
const vel=()=>{try{return navigator.webdriver===true||/bot|crawl|spider|slurp|headless|lighthouse|pagespeed|prerender/i.test(navigator.userAgent||'')}catch(e){return true}};
const slokkt=()=>ls.get(AF)==='1';
const virkt=()=>stadur()&&!vel()&&!fridur()&&!slokkt();
const iGangi=new Set(),EINU=new Set(['horfa','m15','half','horfd','aftur','d3','hattur']),sent=new Set();
function telja(ev){
 try{
  if(!virkt()||iGangi.has(ev)||sent.has(ev)||typeof fetch!=='function')return;
  if(EINU.has(ev))sent.add(ev);
  iGangi.add(ev);
  fetch(SLOD,{method:'POST',body:JSON.stringify({e:ev}),keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{}).finally(()=>iGangi.delete(ev));
 }catch(e){}
}
G.telja=telja;

// eldri útgáfa (2.99–3.10) geymdi dagsetningu í vafranum: henni er eytt
if(stadur()){ls.del('ahl_talning');try{sessionStorage.removeItem('ahl_opid')}catch(e){}}
let buid=false;
const reyna=()=>{if(buid||document.visibilityState!=='visible')return;buid=true;setTimeout(()=>telja('open'),1500)};
if(document.readyState==='complete')reyna();else window.addEventListener('load',reyna,{once:true});
document.addEventListener('visibilitychange',reyna);

// Leikur spilaður: yst utan um allar viðbætur við G.finishUserMatch, svo æfingaleikir og áskoranir teljist líka
{const b=G.finishUserMatch;if(b)G.finishUserMatch=(f,m)=>{const r=b(f,m);telja('match');return r}}
{const b=G.endOfSeason;if(b)G.endOfSeason=(...a)=>{const r=b(...a);telja('timabil');return r}}

// Rofinn í stillingum (aðeins sýndur þar sem talið er)
const T=(a,b)=>G.lang==='is'?a:b;
G.teljaKort=()=>{
 if(!stadur())return '';
 const fr=fridur();
 return `<div class="card"><h2>${T('Nafnlaus talning','Anonymous counting')}</h2>
 <label class="small"><input type="checkbox" ${slokkt()||fr?'':'checked'} ${fr?'disabled':''} onchange="G.teljaRofi(this.checked)"> ${T('Telja mig með','Count me in')}</label>
 <div class="small mut">${fr?T('Vafrinn þinn biður um að vera ekki rakinn, svo þú telst ekki með.','Your browser asks not to be tracked, so you are not counted.'):T('Leikurinn telur hve margir opna hann, hefja feril, byrja á leik, horfa fram að hálfleik, klára leik eða tímabil og deila leiknum. Ekkert er geymt í vafranum þínum og IP-tala er aldrei skráð. Þjónninn þekkir sama gest innan dagsins með dulkóðuðu merki sem er eytt eftir miðnætti.','The game counts how many people open it, start a career, begin a match, watch until half-time, finish a match or a season and share the game. Nothing is stored in your browser and your IP address is never recorded. The server recognises the same visitor within a day using a scrambled marker that is deleted after midnight.')}</div></div>`
};
// línan á byrjunarskjánum
G.teljaLina=()=>stadur()&&!fridur()?`<p class="nsTel">${slokkt()?T('Talning heimsókna er slökkt hjá þér.','Visit counting is off for you.'):T('Við teljum heimsóknir nafnlaust. Ekkert er geymt í vafranum þínum.','We count visits anonymously. Nothing is stored in your browser.')} <button type="button" onclick="G.teljaRofi(${slokkt()});G.startScreen()">${slokkt()?T('Kveikja','Turn on'):T('Slökkva','Turn off')}</button></p>`:'';
G.teljaRofi=on=>{if(on)ls.del(AF);else ls.set(AF,'1')};
})(globalThis.G=globalThis.G||{});
