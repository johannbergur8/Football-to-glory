// stada.js — „Röng staða?“: leikmaður sem er skráður í vitlausa stöðu er leiðréttur af þeim sem spilar.
// Heildareinkunnin helst nákvæmlega eins; gamla staðan verður fyrsta aukastaðan og eiginleikarnir færast yfir í snið nýju stöðunnar.
// Aðeins raunverulegir leikmenn í eigin liði (hinir eru búnir til og eru alltaf rétt skráðir), einu sinni hver, og alltaf hægt að taka til baka.
// Leiðréttingin fer því aðeins til höfundarins að ýtt sé á takkann sem segir það (abending.js, nafnlaust).
(function(G){
'use strict';
const S=()=>G.S,T=(a,b)=>G.lang==='is'?a:b,A=['pac','pas','dri','sho','def','gk','sta'];
const on=()=>{const s=S();return !!(s&&!s.net&&!s.mom&&s.user>=0)};
const get=id=>S().players.find(p=>p.id===id);
G.stadaMa=p=>!!(on()&&p&&p.real&&p.pos!=='GK'&&p.c===S().user);
const arr=a=>A.map(k=>a[k]);
const breyta=(p,np)=>{
 if(!p||!p.real||p.pos==='GK'||p.pOrg||np===p.pos||np==='GK'||!G.POS_GROUP[np])return false;
 const ca=G.caOf(p),P0=G.PROF[p.pos],P1=G.PROF[np],w=G.WEIGHTS[G.POS_GROUP[np]],sc=ca/5/15.3,o=arr(p.a),a={};if(!P0||!P1)return false;
 for(const k of A)a[k]=k==='gk'?p.a[k]:G.clamp(Math.round(p.a[k]+((P1[k]||0)-(P0[k]||0))*sc),1,20);
 // jafnað upp á tölu: einn eiginleiki í einu, sá sem kemst næst réttri heildareinkunn
 const raw=()=>{let s=0;for(const k in w)s+=w[k]*a[k];return s*5};
 for(let i=0;i<60&&Math.round(raw())!==ca;i++){const d=ca-raw(),s=Math.sign(d);let b=null,bv=1e9;for(const k in w){if(k==='gk'||a[k]+s<1||a[k]+s>20)continue;const v=Math.abs(d-s*w[k]*5)+(i%3)*.3*(k==='sta'?1:0);if(v<bv){bv=v;b=k}}if(!b)break;a[b]+=s}
 const old=p.pos,l=[old,...G.pos2s(p).filter(q=>q!==np&&q!==old)].slice(0,4);
 p.pOrg={p:old,q:p.pos2||null,a:o,n:arr(a)};p.a=a;p.pos=np;p.pos2=l.join('/');
 if(p.plan&&p.plan.pos&&(p.plan.pos===np||l.includes(p.plan.pos))){delete p.plan.pos;p.plan.pr=0}
 return true};
G.stadaRett=(p,np)=>G.stadaMa(p)&&breyta(p,np);
// Leiðréttingar sem spilarar hafa sent inn: [nafn, skráð staða áður, rétt staða]. Nýjar heimar fá þær úr leikmannalistunum (rosters*.js),
// en eldri ferlar hér, einu sinni hver. Hafi spilarinn breytt stöðunni sjálfur er ekkert snert. Bætist alltaf aftast í listann.
const LEID=[['Hilmar Símonarson','DR','MC'],['Jakob Auðun Sindrason','ML','DC'],['Friðrik Örn Ásgeirsson','DL','DC'],['Jón Frímann Kjartansson','DC','DL'],['Alex Helgi Óskarsson','DC','DR'],['Elis Beck Kristófersson','DC','MR']];
G.stadaListi=()=>{const s=S();if(!s||s.net||s.mom||!s.players)return 0;let n=0;for(const [nafn,ur,i] of LEID.slice(s.leid||0)){const l=s.players.filter(p=>p.real&&p.n===nafn&&p.pos===ur&&!p.pOrg);if(l.length===1&&!s.hist&&breyta(l[0],i)){delete l[0].pOrg;n++}}s.leid=LEID.length;return n};
{const n0=G.newGame,l0=G.load;if(n0)G.newGame=o=>{const r=n0(o),s=r||G.S;if(s){s.leid=LEID.length;s.ung=2}return r};if(l0)G.load=()=>{const r=l0();if(r)try{G.ungirInn&&G.ungirInn();G.stadaListi()}catch(e){console.warn('stöður',e)}return r}}
G.stadaBaka=p=>{const o=p&&p.pOrg;if(!o||!G.stadaMa(p))return false;const ca=G.caOf(p),n=p.a;p.a={};A.forEach((k,i)=>p.a[k]=G.clamp(o.a[i]+(n[k]-o.n[i]),1,20));p.pos=o.p;p.pos2=o.q;delete p.pOrg;if(G.caOf(p)!==ca&&G.tune)G.tune(p,ca);return true};
if(typeof document==='undefined')return;
const esc=s=>G.esc(String(s??'')),GRID=[[null,'ST',null],[null,'AM',null],['ML','MC','MR'],[null,'DM',null],['DL','DC','DR']];
// lítill takki við stöðuna á leikmannaspjaldinu
G.stadaTakki=p=>!G.stadaMa(p)?'':`<button type="button" class="stdT" data-act="stada:opna:${p.id}">${p.pOrg?T('Staða leiðrétt','Position corrected'):T('Röng staða?','Wrong position?')}</button>`;
let val=null;
const senda=()=>!!(G.abendingSenda&&G.teljaStadur&&G.teljaStadur());
function opna(id){const p=get(id);if(!G.stadaMa(p))return;const nafn=esc(p.n),lo=k=>esc(G.posName(k).toLowerCase());
 if(p.pOrg){G.modal(`<div class="row sp"><h2>${T('Staða leiðrétt','Position corrected')}</h2><button data-act="close" aria-label="${T('Loka','Close')}">✕</button></div><p>${T(`${nafn} var skráður sem ${lo(p.pOrg.p)} (${p.pOrg.p}). Þú breyttir því í ${lo(p.pos)} (${p.pos}).`,`${nafn} was listed as a ${lo(p.pOrg.p)} (${p.pOrg.p}). You changed that to ${lo(p.pos)} (${p.pos}).`)}</p><div class="row"><button data-act="stada:baka:${p.id}">${T('Taka til baka','Undo')}</button><span style="flex:1"></span><button class="pri" data-act="player:${p.id}">${T('Í lagi','OK')}</button></div>`);return}
 const cell=q=>!q?'<span></span>':q===p.pos?`<span class="plPos nu" title="${T('Skráð staða','Listed position')}"><b>${q}</b></span>`:`<button type="button" class="plPos${val===q?' main':''}" aria-pressed="${val===q}" title="${esc(G.posName(q))}" data-act="stada:velja:${p.id}:${q}"><b>${q}</b></button>`;
 const h=(`<div class="row sp"><h2>${T('Röng staða?','Wrong position?')}</h2><button data-act="close" aria-label="${T('Loka','Close')}">✕</button></div>
 <p>${T(`Hvar spilar ${nafn} í raun og veru? Hann er skráður sem ${lo(p.pos)}.`,`Where does ${nafn} really play? He is listed as a ${lo(p.pos)}.`)}</p>
 <div class="plGrid stdG" role="group" aria-label="${T('Veldu stöðu','Choose a position')}">${GRID.map(r=>r.map(cell).join('')).join('')}</div>
 <p class="small mut">${val?T(`Hann verður ${lo(val)} með sömu einkunn, ${G.caOf(p)}. ${p.pos} verður aukastaða. Þú getur alltaf tekið þetta til baka.`,`He becomes a ${lo(val)} with the same rating, ${G.caOf(p)}. ${p.pos} becomes an extra position. You can always undo this.`):T('Einkunnin helst óbreytt. Ef þú vilt kenna honum nýja stöðu notar þú „Sérstök æfing“ á spjaldinu.','His rating stays the same. To teach him a new position, use “Individual training” on his card.')}</p>
 <div class="row stdR"><button class="pri" data-act="stada:rett:${p.id}" ${val?'':'disabled'}>${T('Leiðrétta','Correct it')}</button>${senda()?`<button data-act="stada:rett:${p.id}:s" ${val?'':'disabled'}>${T('Leiðrétta og láta höfundinn vita','Correct it and tell the developer')}</button>`:''}</div>${senda()?`<p class="small mut">${T('Þá er hægt að laga þetta hjá öllum. Aðeins nafn leikmannsins, félagið, staðan og útgáfa leiksins eru send, nafnlaust. Svarið birtist hér í leiknum.','Then it can be fixed for everyone. Only the player’s name, club, position and the game version are sent, anonymously. The reply shows up here in the game.')}</p>`:''}`);
 // sami gluggi þegar staða er valin, svo hann blikki ekki
 const k=document.querySelector('#modal .card');if(k&&k.querySelector('.stdG'))k.innerHTML=h;else G.modal(h)}
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el||el.disabled)return;const [a,k,id,v]=el.dataset.act.split(':');if(a!=='stada')return;const p=get(+id);if(!p)return;
 if(k==='opna'){val=null;opna(p.id)}
 else if(k==='velja'){val=v;opna(p.id);const b=document.querySelector(`#modal [data-act="stada:velja:${p.id}:${v}"]`);if(b)b.focus()}
 else if(k==='baka'){if(G.stadaBaka(p)){G.save&&G.save();G.render();G.toast(T(`${p.n} er aftur skráður sem ${p.pos}.`,`${p.n} is listed as ${p.pos} again.`))}G.openPlayer(p.id)}
 else if(k==='rett'){const old=p.pos,np=val;if(!np||!G.stadaRett(p,np))return;val=null;G.save&&G.save();G.render();G.openPlayer(p.id);G.toast(T(`${p.n} er nú skráður sem ${G.posName(np).toLowerCase()} (${np}).`,`${p.n} is now listed as a ${G.posName(np).toLowerCase()} (${np}).`));
  if(v==='s'){const s=S(),c=s.clubs[p.c];G.abendingSenda(`Röng staða: ${p.n} (${c.name}${s.hist?', tímavél '+s.hist.y:''}) ${old} → ${np}`,'leiðrétting á stöðu').then(r=>{if(r)G.toast(T('Takk! Leiðréttingin er komin til höfundarins.','Thank you! The correction has been sent.'));else G.toast(T('Breytingin gildir hjá þér, en ekki tókst að senda hana núna.','The change is saved for you, but it could not be sent right now.'))})}}});
// ábending á leikkerfissíðunni þegar raunverulegur leikmaður missir mikið á því að spila utan sinnar stöðu
G.stadaTip=(shape,xi)=>{if(!on())return '';const l=xi.map((p,i)=>p&&G.stadaMa(p)&&!p.pOrg&&!(p.plan&&p.plan.pos===shape[i][0])?{p,pos:shape[i][0],d:G.caOf(p)-Math.round(G.caOf(p,shape[i][0])*G.posFit(p,shape[i][0]))}:null).filter(x=>x&&x.d>=6).sort((a,b)=>b.d-a.d).slice(0,2);
 return l.map(({p,pos,d})=>`<div class="stdTip small"><span>${T(`${esc(G.sn(p.n))} er skráður sem ${p.pos} og missir ${d} í stöðunni ${pos}.`,`${esc(G.sn(p.n))} is listed as ${p.pos} and loses ${d} at ${pos}.`)}</span><button type="button" class="stdT" data-act="stada:opna:${p.id}">${T('Röng staða?','Wrong position?')}</button></div>`).join('')};
})(globalThis.G=globalThis.G||{});
