// trust.js — Af hverju breyttist traust stjórnar? Dagbók yfir breytingar með skýringu, sýnd þegar smellt er á mælinn.
// Breytir engu í leiknum sjálfum: ber bara saman traustið fyrir og eftir hvert atvik.
(function(G){
'use strict';
if(!G||!G.boardReview)return;
const S=()=>G.S,is=()=>G.lang==='is',tx=o=>is()?o.is:o.en,me=()=>{const s=S();return s&&s.user>=0?s.clubs[s.user]:null};
const MISC={is:'Ákvarðanir og viðburðir hjá félaginu',en:'Decisions and events at the club'};
const mark=l=>{const s=S(),c=me();if(!c||s.net)return;
 if(s.cfC!==c.id||s.cfL==null){s.cfC=c.id;s.cfL=c.conf;s.cfLog=[];return}
 const d=c.conf-s.cfL;if(Math.abs(d)>=.35){(s.cfLog=s.cfLog||[]).push({d:s.day,v:Math.round(d*10)/10,is:l.is,en:l.en});if(s.cfLog.length>24)s.cfLog.splice(0,s.cfLog.length-24);s.cfL=c.conf}};
const wrap=(k,pre,post)=>{const b=G[k];if(!b)return;G[k]=function(...a){try{pre&&mark(typeof pre==='function'?pre(...a):pre)}catch(e){}const c0=post&&typeof post==='function'?post(...a):post;const r=b.apply(this,a);try{c0&&mark(typeof c0==='function'?c0(r):c0)}catch(e){}return r}};
let cur=null;
wrap('boardReview',()=>cur?{is:'Ummæli þín fyrir leikinn',en:'Your words before the match'}:MISC,(after,res)=>()=>{
 const s=S(),c=me();if(!c)return MISC;
 if(after){const f=cur&&cur.f,m=cur&&cur.m;if(!f)return res>0?{is:'Sigur',en:'Win'}:{is:'Tap',en:'Defeat'};
  const u=f.h===s.user?0:1,opp=s.clubs[u?f.h:f.a].name,sc=m.score[u]+'–'+m.score[1-u];
  return res>0?{is:`Sigur gegn ${opp}, ${sc}`,en:`Win against ${opp}, ${sc}`}:{is:`Tap gegn ${opp}, ${sc}`,en:`Defeat against ${opp}, ${sc}`}}
 const lg=G.leagueOf(c),rk=G.standings(lg).findIndex(r=>r.id===c.id)+1,ex=c.expect,w=(c.conf-s.cfL),form=(lg.table[c.id].form||'').slice(-5),pt=[...form].reduce((a,x)=>a+(x==='W'?3:x==='D'?1:0),0);
 if(rk<ex&&w>0)return {is:`Vikulegt mat: ${rk}. sæti, betra en stjórnin bjóst við (${ex}.)`,en:`Weekly review: position ${rk}, better than the board expected (${ex})`};
 if(rk>ex+2&&w<0)return {is:`Vikulegt mat: ${rk}. sæti, stjórnin vildi ${ex}. sæti`,en:`Weekly review: position ${rk}, the board wanted ${ex}`};
 if(w<0&&form.length>=5&&pt<=3)return {is:`Vikulegt mat: ${pt} stig í síðustu fimm leikjum`,en:`Weekly review: ${pt} points from the last five games`};
 if(w>0&&form.length>=5&&pt>=12)return {is:`Vikulegt mat: ${pt} stig í síðustu fimm leikjum`,en:`Weekly review: ${pt} points from the last five games`};
 return w<0?{is:'Vikulegt mat: hrifningin dvínar ef ekkert nýtt gerist',en:'Weekly review: enthusiasm fades when nothing new happens'}:{is:'Vikulegt mat: stjórnin er að róast',en:'Weekly review: the board is calming down'}});
wrap('rivalAfterMatch',MISC,f=>()=>{const s=S(),opp=s.clubs[f.h===s.user?f.a:f.h].name;return {is:`Grannaslagur gegn ${opp}`,en:`Derby against ${opp}`}});
{const b=G.finishUserMatch;if(b)G.finishUserMatch=(f,m)=>{mark(MISC);cur={f,m};try{return b(f,m)}finally{cur=null;try{mark({is:'Eftir leikinn: bikar, stúka og fjölmiðlar',en:'After the match: cups, crowd and media'})}catch(e){}}}}
// svör við bréfum: skýringin er fyrirsögn bréfsins
for(const k of ['evAnswer','f2Answer','officeAnswer'])wrap(k,MISC,id=>{const m=(S().inbox||[]).find(q=>q.evid===id),t=m&&m.title,o=m&&m.o&&m.o.title;return t?{is:`Svar þitt: ${m.l==='en'?o||t:t}`,en:`Your answer: ${m.l==='en'?t:o||t}`}:MISC});
wrap('officeSign',MISC,{is:'Styrktarsamningur',en:'Sponsor deal'});
wrap('endOfSeason',MISC,(c,rank,n)=>{const e=c&&c.expect;return {is:`Tímabilið gert upp: ${rank}. sæti, væntingar ${e}. sæti`,en:`Season verdict: position ${rank}, expected ${e}`}});
{const b=G.boardSetup;if(b)G.boardSetup=c=>{const r=b(c),s=S();if(s&&c.id===s.user){s.cfC=c.id;s.cfL=c.conf;s.cfLog=[{d:s.day,v:0,is:'Nýtt tímabil, hreint borð',en:'New season, clean slate'}]}return r}}
{const b=G.dayTick;if(b)G.dayTick=(...a)=>{const r=b(...a);try{mark(MISC)}catch(e){}return r}}
// samanlögð breyting síðustu 14 daga, undir mælinum
G.trustDelta=()=>{const s=S(),c=me();if(!c||s.cfC!==c.id)return 0;return Math.round((s.cfLog||[]).filter(x=>s.day-x.d<=14).reduce((a,x)=>a+x.v,0))};
G.trustHtml=()=>{const s=S(),c=me();if(!c)return '';mark(MISC);const L=(s.cfC===c.id&&s.cfLog||[]).slice().reverse(),E=G.esc,cf=Math.round(c.conf);
 const lim=cf>=75?{is:'Stjórnin er í skýjunum. Þú gætir beðið um meira kaupfé núna.',en:'The board is delighted. This would be a good time to ask for more money.'}:cf>=40?{is:'Þú ert öruggur í starfi eins og er.',en:'Your job is safe for now.'}:cf>=25?{is:'Stjórnin er orðin óróleg. Undir 25 kemur formleg viðvörun.',en:'The board is getting nervous. Below 25 you get a formal warning.'}:{is:'Þú ert í hættu. Nokkrir sigrar í röð laga mest.',en:'You are in danger. A run of wins helps the most.'};
 return `<div class="row sp"><h2>${is()?'Traust stjórnar':'Board trust'} <span class="mut">${cf}/100</span></h2><button data-act="close" aria-label="${is()?'Loka':'Close'}">✕</button></div><p class="small">${E(tx(lim))} ${is()?`Markmiðið er ${c.expect}. sæti eða betra.`:`The target is position ${c.expect} or better.`}</p>
 ${L.length?`<table class="cfT">${L.slice(0,14).map(x=>`<tr><td class="small mut">${G.fmtDate(x.d,{day:'numeric',month:'short'})}</td><td>${E(G.isFix(tx(x)))}</td><td class="n"><b class="${x.v>0?'up':x.v<0?'dn':''}">${x.v>0?'+':x.v<0?'−':''}${x.v?G.dec(Math.abs(x.v),1):'·'}</b></td></tr>`).join('')}</table>`:`<div class="empty">${is()?'Ekkert hefur breyst enn.':'Nothing has changed yet.'}</div>`}`};
if(typeof document!=='undefined')document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="trust"]');if(b&&G.modal)G.modal(G.trustHtml())});
})(globalThis.G);
