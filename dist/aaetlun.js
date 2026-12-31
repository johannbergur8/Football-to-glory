// aaetlun.js — Áætlun fyrir hvern leikmann í þínu liði.
//  1) Eigin áhersla: hann æfir annað en liðið (sókn, vörn, sendingar, þol og hraði). Ræður hvert framfarirnar fara, ekki hve miklar þær eru.
//  2) Ný staða: hann lærir aukastöðu. Framvindan (0–100) hækkar um hver mánaðamót; hraðinn fer eftir skyldleika staðanna, aldri, æfingaálagi,
//     aðstoðarþjálfara og hvort hann spilar stöðuna í leikjum. Stöðuþekkingin hækkar jafnt á meðan og við 100 bætist staðan við aukastöðurnar (pos2).
//  Aðstoðarþjálfarinn ræður við 2 + stig áætlanir í einu. Aðalstaða, eiginleikar og heildareinkunn breytast aldrei við þetta,
//  og stöðuþekking leikmanns án áætlunar er nákvæmlega sú sama og áður. Tölvuliðin nota þetta ekki.
//  p.plan={f: áhersla, pos: staða í námi, pr: framvinda 0–100, g: leikir í stöðunni frá síðustu mánaðamótum}
(function(G){
'use strict';
if(!G||!G.posFit)return;
const S=()=>G.S,is=()=>G.lang==='is',T=(a,b)=>is()?a:b,B=(a,b)=>is()?G.pair(a,b):G.pair(b,a),esc=s=>G.esc(String(s??''));
const me=()=>{const s=S();return s&&s.user>=0?s.clubs[s.user]:null};
const on=()=>{const s=S();return !!(s&&!s.net&&!s.mom&&s.user>=0&&me())};
const GRID=[[null,'ST',null],[null,'AM',null],['ML','MC','MR'],[null,'DM',null],['DL','DC','DR']];
const FOC={att:['Sókn','Attacking'],def:['Vörn','Defending'],pas:['Sendingar','Passing'],fitness:['Þol og hraði','Stamina and pace']};
const MAX2=4; // mest fjórar aukastöður
// ---- stöðuþekking: á meðan hann lærir stöðu hækkar hún jafnt frá því sem hún var upp í það sem aukastaðan gefur ----
const basePF=G.posFit;
const goal=p=>.96-.01*Math.min(G.pos2s(p).length,3);
G.posFit=(p,pos)=>{const f=basePF(p,pos),pl=p.plan;if(!pl||pl.pos!==pos||!(pl.pr>0))return f;const g=goal(p);return f>=g?f:f+(g-f)*Math.min(1,pl.pr/100)};
const mine=p=>{const s=S();return !!(p&&s&&p.c===s.user&&!p.loan)};
const has=p=>!!(p.plan&&(p.plan.f||p.plan.pos));
const canLearn=(p,pos)=>p.pos!=='GK'&&pos!=='GK'&&pos!==p.pos&&!!G.POS_GROUP[pos]&&!G.pos2s(p).includes(pos)&&G.pos2s(p).length<MAX2;
const focusWorks=(p,k)=>{const w=G.WEIGHTS[G.POS_GROUP[p.pos]]||{};return (G.TRAIN_FOCUS[k]||[]).some(a=>w[a])};
G.planMax=()=>2+((G.staff?G.staff().assistant:1)||1);
G.planCount=()=>{const s=S();return s&&s.user>=0?G.squad(s.user).filter(p=>!p.loan&&has(p)).length:0};
const months=f=>f>=.9?3:f>=.85?5:f>=.8?7:10;
// framvinda á mánuði; g = leikir (45 mín. eða meira) í stöðunni frá síðustu mánaðamótum, allt að +40%
function speed(p,g){const c=me(),it=((c&&c.training)||{}).int||'norm';
 return 100/months(basePF(p,p.plan.pos))*(p.age<=21?1.25:p.age<=26?1:p.age<=30?.8:.6)*(it==='hard'?1.15:it==='light'?.85:1)*(G.staffMul?G.staffMul('assistant'):1)*(1+Math.min(g||0,4)*.1)}
G.planEta=(p,pos)=>{const pl=p.plan&&p.plan.pos?p.plan:null;if(pos&&(!pl||pl.pos!==pos)){const q={...p,plan:{pos,pr:0}};return Math.max(1,Math.ceil(100/speed(q,0)))}return pl?Math.max(1,Math.ceil((100-(pl.pr||0))/speed(p,0))):0};
const fullMsg=()=>T(`Öll ${G.planMax()} plássin eru í notkun. Losaðu eitt fyrst undir Æfingar.`,`All ${G.planMax()} slots are in use. Free one first under Training.`);
// kind: 'f' (áhersla) eða 'pos' (ný staða); val tómt = hætta
G.planSet=(pid,kind,val)=>{
 const s=S(),p=s&&s.players.find(x=>x.id===pid);if(!on()||!mine(p)||p.pos==='GK')return {ok:false};
 const pl=p.plan||{},had=has(p);
 if(kind==='f'){
  if(!val)delete pl.f;
  else{if(!FOC[val]||!focusWorks(p,val))return {ok:false};if(!had&&G.planCount()>=G.planMax())return {ok:false,msg:fullMsg()};pl.f=val}}
 else if(kind==='pos'){
  if(!val){delete pl.pos;delete pl.pr;delete pl.g}
  else{if(!canLearn(p,val)||pl.pos)return {ok:false};if(!had&&G.planCount()>=G.planMax())return {ok:false,msg:fullMsg()};pl.pos=val;pl.pr=0;pl.g=0}}
 else return {ok:false};
 if(pl.f||pl.pos)p.plan=pl;else delete p.plan;
 return {ok:true}};
function learn(p){
 const pl=p.plan,pos=pl.pos;
 if(!G.pos2s(p).includes(pos))p.pos2=p.pos2?p.pos2+'/'+pos:pos;
 delete pl.pos;delete pl.pr;delete pl.g;if(!pl.f)delete p.plan;
 G.touch&&G.touch();const eft=has(p)?['\n\nHann heldur eigin æfingaáherslu og notar plássið áfram þar til þú ýtir á „Hætta“ undir Æfingar.','\n\nHe keeps his own training focus and uses the slot until you press “Stop” under Training.']:['\n\nPlássið er laust. Veldu næsta mann undir Æfingar.','\n\nThe slot is free. Pick the next player under Training.'];
 if(G.inbox)G.inbox({type:'staff',title:B(`${p.n} hefur lært nýja stöðu: ${pos}`,`${p.n} has learned a new position: ${pos}`),
  body:B(`${p.n} getur nú spilað ${pos} nánast eins vel og aðalstöðuna sína (${p.pos}). Aðstoðarþjálfarinn tekur allan heiðurinn. Keilurnar fá engan.${eft[0]}`,
   `${p.n} can now play ${pos} almost as well as his main position (${p.pos}). Your assistant is taking all the credit. The cones get none.${eft[1]}`)})}
// um hver mánaðamót (kallað úr monthly() í career.js)
G.planMonth=()=>{
 const s=S();if(!s||s.user<0||s.net)return;
 for(const p of s.players)if(p.plan&&p.c!==s.user&&!(p.loan&&p.loan.from===s.user))delete p.plan; // seldur eða farinn
 for(const p of G.squad(s.user)){const pl=p.plan;if(!pl||!pl.pos||p.loan)continue;
  if(!canLearn(p,pl.pos)){delete pl.pos;delete pl.pr;delete pl.g;if(!pl.f)delete p.plan;continue}
  if(p.inj>=25){pl.g=0;continue} // meiddur nær allan mánuðinn: ekkert lærist
  pl.pr=Math.min(100,Math.round(((pl.pr||0)+speed(p,pl.g))*10)/10);pl.g=0;
  if(pl.pr>=100)learn(p)}};
// leikir í stöðunni sem hann er að læra flýta fyrir
const baseFin=G.finishUserMatch;
if(baseFin)G.finishUserMatch=(f,m)=>{
 try{const s=S();if(m&&m.p&&s&&!s.net&&!s.mom)for(const o of m.p){const p=o.pl,pl=p&&p.plan;if(pl&&pl.pos&&p.c===s.user&&o.pos===pl.pos&&o.mins>=45)pl.g=(pl.g||0)+1}}catch(e){console.warn('aaetlun',e)}
 return baseFin(f,m)};
// ---- viðmót ----
if(typeof document==='undefined')return;
const tier=v=>v>=93?4:v>=85?3:v>=75?2:1;
const pct=v=>Math.round(v*100);
G.planHtml=p=>{
 if(!on()||!mine(p)||p.pos==='GK')return '';
 const pl=p.plan||{},n=G.planCount(),mx=G.planMax(),full=!has(p)&&n>=mx,p2=G.pos2s(p),room=p2.length<MAX2;
 const cell=q=>{if(!q)return '<span></span>';const v=pct(G.posFit(p,q)),main=q===p.pos,known=p2.includes(q),cur=pl.pos===q;
  const lab=`<b>${q}</b><span>${v}</span>`;
  if(main)return `<span class="plPos main" title="${T('Aðalstaða','Main position')}">${lab}</span>`;
  if(known)return `<span class="plPos known" data-t="${tier(v)}" title="${T('Aukastaða','Extra position')}">${lab}</span>`;
  if(cur)return `<span class="plPos cur" data-t="${tier(v)}" title="${T('Er að læra hana','Learning it')}">${lab}</span>`;
  const can=!pl.pos&&!full&&room;
  return `<button class="plPos" data-t="${tier(v)}" ${can?`data-act="plan:pos:${p.id}:${q}" title="${T(`Kenna honum ${q}: um ${G.planEta(p,q)} mán.`,`Teach him ${q}: about ${G.planEta(p,q)} months`)}"`:'disabled'}>${lab}</button>`};
 let st;
 if(pl.pos){const eta=G.planEta(p),pr=Math.floor(pl.pr||0);
  st=`<div><b>${T('Lærir','Learning')} ${pl.pos}</b> · ${pr}% · ${T(`um ${eta} mán. eftir`,`about ${eta} ${eta===1?'month':'months'} left`)}</div><div class="meter"><i style="width:${pr}%"></i></div>
  <div class="small mut">${T('Spilaðu honum þar í leikjum til að flýta fyrir.','Play him there in matches to speed it up.')}${pl.g?' '+T(`Leikir í stöðunni í þessum mánuði: ${pl.g}.`,`Matches there this month: ${pl.g}.`):''}</div>
  <button class="small" data-act="plan:pos:${p.id}:-" style="margin-top:6px">${T('Hætta að kenna (framvindan tapast)','Stop teaching (progress is lost)')}</button>`}
 else if(!room)st=`<div class="small mut">${T('Hann kann þegar fjórar aukastöður. Meira kemst ekki fyrir.','He already knows four extra positions. There is no room for more.')}</div>`;
 else if(full)st=`<div class="plFull"><p><b>${T(`Öll ${mx} plássin eru í notkun.`,`All ${mx} slots are in use.`)}</b> ${T('Ýttu á „Hætta“ hjá einum til að losa pláss fyrir hann.','Press “Stop” on one of them to make room for him.')}</p><ul class="plL">${iGangi().map(q=>`<li><span class="plN"><b>${esc(q.n)}</b><small>${lysing(q)}</small></span>${haetta(q,p.id)}</li>`).join('')}</ul></div>`;
 else st=`<div class="small mut">${T('Smelltu á stöðu til að kenna honum hana. Því skyldari sem hún er hans eigin stöðu, því fljótari er hann að læra.','Click a position to teach it to him. The closer it is to his own, the faster he learns.')}</div>`;
 const fb=(k,l,dis,why)=>`<button class="small${(pl.f||'')===k?' pri':''}" aria-pressed="${(pl.f||'')===k}" data-act="plan:f:${p.id}:${k||'-'}" ${dis?'disabled':''} ${why?`title="${esc(why)}"`:''}>${esc(l)}</button>`;
 return `<div class="plan"><div class="row sp"><h3>${T('Sérstök æfing','Individual training')}</h3><span class="small mut">${T(`${n} af ${mx} plássum í notkun`,`${n} of ${mx} slots in use`)}</span></div>
 <div class="planIn"><div><div class="k">${T('Stöðuþekking','Position familiarity')}</div><div class="plGrid" role="group" aria-label="${T('Stöðuþekking','Position familiarity')}">${GRID.map(r=>r.map(cell).join('')).join('')}</div><div class="small mut plKey">${T('100 er aðalstaðan','100 is his main position')}</div></div>
 <div class="plSide">${st}
 <div class="k" style="margin-top:10px">${T('Eigin æfingaáhersla','Individual training focus')}</div>
 <div class="row plFoc">${fb('',T('Fylgir liðinu','Follows the team'),false)}${Object.keys(FOC).map(k=>{const ok=focusWorks(p,k);return fb(k,T(...FOC[k]),!ok||(full&&!pl.f),ok?'':T('Skiptir engu máli í hans stöðu','Makes no difference in his position'))}).join('')}</div>
 <div class="small mut">${T('Ræður hvert framfarirnar fara, ekki hve miklar þær eru.','Decides where his progress goes, not how much of it there is.')}</div></div></div></div>`};
// ---- hvað er í gangi hjá leikmanni, í einni línu ----
const lysing=p=>{const pl=p.plan||{},o=[];if(pl.pos)o.push(`${T('lærir','learning')} <b>${pl.pos}</b> (${Math.floor(pl.pr||0)}%, ${T(`um ${G.planEta(p)} mán. eftir`,`about ${G.planEta(p)} ${G.planEta(p)===1?'month':'months'} left`)})`);if(pl.f)o.push(`${T('áhersla á','focus on')} ${esc(T(...FOC[pl.f]).toLowerCase())}`);const x=o.join(', ');return x[0].toUpperCase()+x.slice(1)};
// „Hætta“ losar plássið. Tapist framvinda þarf að ýta tvisvar.
let stad=null; // {id} leikmaður sem beðið er staðfestingar hjá
const haetta=(p,aftur)=>{const pr=Math.floor((p.plan&&p.plan.pos&&p.plan.pr)||0),sp=stad===p.id&&pr>0;return `<button type="button" class="small${sp?' plVar':''}" data-act="plan:stop:${p.id}:${aftur||''}">${sp?T(`${pr}% tapast. Hætta samt?`,`${pr}% is lost. Stop anyway?`):T('Hætta','Stop')}</button>`};
const iGangi=()=>G.squad(S().user).filter(p=>!p.loan&&has(p));
// spjald á æfingasíðunni: öll plássin sjást, líka þau lausu
G.planCard=()=>{
 if(!on())return '';const sq=iGangi(),mx=G.planMax(),laus=Math.max(0,mx-sq.length);
 return `<div class="card plK" id="plK"><div class="row sp"><h2>${T('Sérstakar æfingar','Individual training')}</h2><span class="small mut">${T(`${sq.length} af ${mx} plássum í notkun`,`${sq.length} of ${mx} slots in use`)}</span></div>
 <div class="small mut">${T('Hver leikmaður hér æfir eitthvað sérstakt: nýja stöðu eða eigin áherslu.','Every player here trains something of his own: a new position or his own focus.')}</div>
 <ul class="plL">${sq.map(p=>`<li><span class="pos ${G.POS_GROUP[p.pos]}">${p.pos}</span><span class="plN"><b>${esc(p.n)}</b><small>${lysing(p)}</small></span><span class="plB"><button type="button" class="small" data-act="plan:opna:${p.id}">${T('Breyta','Change')}</button>${haetta(p)}</span></li>`).join('')}${Array.from({length:laus},()=>`<li class="laus"><span class="plN">${T('Laust pláss','Free slot')}</span><button type="button" class="small pri" data-act="plan:velja:0">${T('Velja leikmann','Pick a player')}</button></li>`).join('')}</ul>
 ${laus?'':`<p class="small mut">${T('Öll plássin eru í notkun. Ýttu á „Hætta“ hjá einum til að byrja með annan. Betri aðstoðarþjálfari ræður við fleiri.','All slots are in use. Press “Stop” on one player to start with another. A better assistant can handle more.')}</p>`}</div>`};
// listi til að velja næsta mann: ungir með svigrúm fyrst
function velja(){
 const l=G.squad(S().user).filter(p=>!p.loan&&!has(p)&&p.pos!=='GK').sort((a,b)=>a.age-b.age||G.caOf(b)-G.caOf(a));
 G.modal(`<div class="row sp"><h2>${T('Hver á að æfa sérstaklega?','Who gets individual training?')}</h2><button data-act="close" aria-label="${T('Loka','Close')}">✕</button></div><p class="small mut">${T('Ungir leikmenn eru fljótastir að læra. Veldu mann og svo hvað hann á að æfa.','Young players learn fastest. Pick a player, then choose what he should train.')}</p>
 <div class="plV">${l.map(p=>`<button type="button" data-act="plan:opna:${p.id}"><span class="pos ${G.POS_GROUP[p.pos]}">${p.pos}</span><span class="plN"><b>${esc(p.n)}</b><small>${p.age} ${T('ára','yrs')}${p.pos2?` · ${T('kann líka','also knows')} ${G.pos2s(p).join(', ')}`:''}</small></span><b class="n">${G.caOf(p)}</b></button>`).join('')||`<p class="mut">${T('Enginn útileikmaður er laus.','No outfield player is available.')}</p>`}</div>`)}
const ad=()=>setTimeout(()=>{const e=document.querySelector('#modal .plan');if(e){e.scrollIntoView({block:'start'});e.classList.add('ny')}},30);
// takki efst á leikmannaspjaldinu, við hliðina á „Röng staða?“
G.planTakki=p=>on()&&mine(p)&&p.pos!=='GK'?`<button type="button" class="stdT" data-act="plan:fara:${p.id}">${has(p)?T('Á sérstakri æfingu','In individual training'):T('Sérstök æfing','Individual training')}</button>`:'';
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const [a,k,id,v]=el.dataset.act.split(':');if(a!=='plan')return;
 if(k!=='stop')stad=null;
 if(k==='velja'){velja();return}if(k==='fara'){ad();return}if(k==='opna'){G.openPlayer(+id);ad();return}
 if(k==='stop'){const p=S().players.find(x=>x.id===+id);if(!p||!mine(p)||!has(p))return;if(p.plan.pos&&Math.floor(p.plan.pr||0)>0&&stad!==p.id)stad=p.id;else{stad=null;delete p.plan;G.save&&G.save();G.toast&&G.toast(T(`${p.n} æfir nú með liðinu. Plássið er laust.`,`${p.n} trains with the team again. The slot is free.`))}
  if(G.UI&&G.UI.view==='training')G.render();if(v){G.openPlayer(+v);ad()}return}
 const r=G.planSet(+id,k,v==='-'?'':v);if(r.msg&&G.toast)G.toast(r.msg);if(r.ok){G.save&&G.save();if(G.UI&&G.UI.view==='training')G.render()}G.openPlayer(+id)});
})(globalThis.G=globalThis.G||{});
