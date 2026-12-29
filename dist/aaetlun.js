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
const fullMsg=()=>T(`Allar áætlanir eru í notkun (${G.planMax()}). Betri aðstoðarþjálfari ræður við fleiri.`,`All plan slots are in use (${G.planMax()}). A better assistant can run more.`);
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
 G.touch&&G.touch();
 if(G.inbox)G.inbox({type:'staff',title:B(`${p.n} hefur lært nýja stöðu: ${pos}`,`${p.n} has learned a new position: ${pos}`),
  body:B(`${p.n} getur nú spilað ${pos} nánast eins vel og aðalstöðuna sína (${p.pos}). Aðstoðarþjálfarinn tekur allan heiðurinn. Keilurnar fá engan.`,
   `${p.n} can now play ${pos} almost as well as his main position (${p.pos}). Your assistant is taking all the credit. The cones get none.`)})}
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
 else if(full)st=`<div class="small mut">${esc(fullMsg())}</div>`;
 else st=`<div class="small mut">${T('Smelltu á stöðu til að kenna honum hana. Því skyldari sem hún er hans eigin stöðu, því fljótari er hann að læra.','Click a position to teach it to him. The closer it is to his own, the faster he learns.')}</div>`;
 const fb=(k,l,dis,why)=>`<button class="small${(pl.f||'')===k?' pri':''}" aria-pressed="${(pl.f||'')===k}" data-act="plan:f:${p.id}:${k||'-'}" ${dis?'disabled':''} ${why?`title="${esc(why)}"`:''}>${esc(l)}</button>`;
 return `<div class="plan"><div class="row sp"><h3>${T('Áætlun','Development plan')}</h3><span class="small mut">${T(`Áætlanir í gangi: ${n} af ${mx}`,`Plans running: ${n} of ${mx}`)}</span></div>
 <div class="planIn"><div><div class="k">${T('Stöðuþekking','Position familiarity')}</div><div class="plGrid" role="group" aria-label="${T('Stöðuþekking','Position familiarity')}">${GRID.map(r=>r.map(cell).join('')).join('')}</div><div class="small mut plKey">${T('100 er aðalstaðan','100 is his main position')}</div></div>
 <div class="plSide">${st}
 <div class="k" style="margin-top:10px">${T('Eigin æfingaáhersla','Individual training focus')}</div>
 <div class="row plFoc">${fb('',T('Fylgir liðinu','Follows the team'),false)}${Object.keys(FOC).map(k=>{const ok=focusWorks(p,k);return fb(k,T(...FOC[k]),!ok||(full&&!pl.f),ok?'':T('Skiptir engu máli í hans stöðu','Makes no difference in his position'))}).join('')}</div>
 <div class="small mut">${T('Ræður hvert framfarirnar fara, ekki hve miklar þær eru.','Decides where his progress goes, not how much of it there is.')}</div></div></div></div>`};
// spjald á æfingasíðunni
G.planCard=()=>{
 if(!on())return '';const s=S(),sq=G.squad(s.user).filter(p=>!p.loan&&has(p)),mx=G.planMax();
 const row=p=>{const pl=p.plan,pr=Math.floor(pl.pr||0);return `<tr class="click" data-act="player:${p.id}"><td><span class="pos ${G.POS_GROUP[p.pos]}">${p.pos}</span></td><td><b>${esc(p.n)}</b></td><td class="n">${p.age}</td><td>${pl.f?esc(T(...FOC[pl.f])):`<span class="mut">${T('Fylgir liðinu','Follows the team')}</span>`}</td><td>${pl.pos?`<b>${pl.pos}</b> · ${pr}% · ${T(`um ${G.planEta(p)} mán.`,`about ${G.planEta(p)} mo.`)}`:'<span class="mut">–</span>'}</td></tr>`};
 return `<div class="card"><div class="row sp"><h2>${T('Áætlanir leikmanna','Player plans')}</h2><span class="small mut">${sq.length} ${T('af','of')} ${mx}</span></div>
 <div class="small mut">${T(`Opnaðu leikmann til að gefa honum eigin æfingaáherslu eða kenna honum nýja stöðu. Aðstoðarþjálfarinn ræður við ${mx} áætlanir í einu; betri aðstoðarþjálfari ræður við fleiri.`,`Open a player to give him his own training focus or teach him a new position. Your assistant can run ${mx} plans at once; a better assistant can run more.`)}</div>
 ${sq.length?`<div class="scroll"><table style="margin-top:8px"><tr><th>${G.t('Pos')}</th><th>${G.t('Name')}</th><th class="n">${G.t('Age')}</th><th>${T('Áhersla','Focus')}</th><th>${T('Ný staða','New position')}</th></tr>${sq.map(row).join('')}</table></div>`:''}</div>`};
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const [a,k,id,v]=el.dataset.act.split(':');if(a!=='plan')return;
 const r=G.planSet(+id,k,v==='-'?'':v);if(r.msg&&G.toast)G.toast(r.msg);if(r.ok){G.save&&G.save();if(G.UI&&G.UI.view==='training')G.render()}G.openPlayer(+id)});
})(globalThis.G=globalThis.G||{});
