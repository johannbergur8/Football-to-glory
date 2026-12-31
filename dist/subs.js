// subs.js — Skiptingar í leik: völlur með þínum ellefu, bekkurinn til hliðar og röð skiptinga sem þú staðfestir í einu.
// Smellt er á leikmann (eða hann dreginn), svo á varamann. Skiptingar taka ekki gildi fyrr en þær eru staðfestar.
// Leikmenn má líka færa á milli staða (4.09): smellt á leikmann og svo á annan leikmann (þeir skipta um stöðu) eða á lausa stöðu. Það kostar ekkert og gildir strax.
// matchui.js (subsPanel) teiknar rammann í kring og kallar á G.subsBox / G.subsBind.
(function(G){
'use strict';
const is=()=>G.lang==='is',T=(a,b)=>is()?a:b,esc=s=>G.esc(String(s??''));
let Q=null; // {m, sel (index í m.p) , pick (id varamanns), q:[{o,p}]}
const st=m=>{if(!Q||Q.m!==m)Q={m,sel:null,pick:null,q:[],msg:''};return Q};
const last=n=>G.sn(n).replace(/^(.{13}).+/,'$1…');
const grp=p=>G.POS_GROUP&&G.POS_GROUP[p]||'';
const eCol=e=>e>=75?'var(--good,#3CC48A)':e>=55?'#e8b23a':'#e5484d';
const now=o=>Math.round(G.caOf(o.pl,o.pos)*G.posFit(o.pl,o.pos)*(.72+.28*Math.min(1,o.e/85))); // hversu góður er hann núna, þreyttur
const nuna=(o,pos)=>Math.round(G.caOf(o.pl,pos)*G.posFit(o.pl,pos)*(.72+.28*Math.min(1,o.e/85)));
const fit=(p,pos)=>G.ratingIn(p,pos);
// ---- lausar stöður: skarð eftir rautt spjald fyrst, svo ein laus af hverri gerð sem er ekki ofan í öðrum leikmanni ----
const SP=[['DL',.22,.12],['DC',.18,.5],['DR',.22,.88],['DM',.34,.5],['ML',.46,.12],['MC',.44,.5],['MR',.46,.88],['AM',.57,.5],['ST',.69,.5]],YS=[.5,.35,.65,.22,.78];
const frjalsar=(m,u,so)=>{
 const on=alive(m,u),near=(x,y,l)=>l.some(o=>Math.hypot((o.bx-x)*1.35,o.by-y)<.165),out=[];
 if(!on.some(o=>o.pos==='GK'))return [{s:['GK',.03,.5],r:1}];
 for(const x of m.p)if(x.t===u&&x.sentOff&&x.pos!=='GK'&&!near(x.bx,x.by,on.filter(o=>o!==so))&&!out.some(g=>g.s[0]===x.pos))out.push({s:[x.pos,x.bx,x.by],r:1});
 for(const [p,x,y] of SP){if(so&&so.pos===p||out.some(g=>g.s[0]===p))continue;const mid=!/[LR]$/.test(p),all=[...on.filter(o=>o!==so),...out.map(g=>({bx:g.s[1],by:g.s[2]}))];const v=(mid?YS:[y]).find(v=>!near(x,v,all));if(v!=null)out.push({s:[p,x,v]})}
 return out};
// miðjumenn, miðverðir og framherjar dreifast jafnt um línuna sína þegar fjölgar eða fækkar í henni
const LIN={1:[.5],2:[.38,.62],3:[.27,.5,.73],4:[.17,.39,.61,.83],5:[.12,.31,.5,.69,.88]};
const jafna=(m,u,pos)=>{if(!/^(DC|DM|MC|AM|ST)$/.test(pos))return;const l=alive(m,u).filter(o=>o.pos===pos).sort((a,b)=>a.by-b.by),v=LIN[l.length];if(v)l.forEach((o,i)=>{o.by=v[i]})};
const nafn=o=>G.sn(o.pl.n);
function faera(live,o,g){const m=live.m,u=live.uT,s=st(m),fra=o.pos;m.faera(o,g.s);if(g.s[0]!=='GK'){jafna(m,u,fra);jafna(m,u,g.s[0])}s.q=s.q.filter(x=>x.o!==o);buid(live,T(`${nafn(o)} fer í stöðuna ${g.s[0]}.`,`${nafn(o)} moves to ${g.s[0]}.`))}
function vixla(live,a,b){const m=live.m,A=[a.pos,a.bx,a.by],B=[b.pos,b.bx,b.by];m.faera(a,B);m.faera(b,A);buid(live,T(`${nafn(a)} og ${nafn(b)} skipta um stöðu.`,`${nafn(a)} and ${nafn(b)} swap positions.`))}
// aðstoðarþjálfarinn sér áfram um skiptingar en breytir ekki uppstillingu sem þú hefur valið sjálfur
function buid(live,msg){const s=st(live.m);live.m.radad=true;live.radad=1;s.sel=null;s.pick=null;s.msg=msg;if(G.leikGeyma)G.leikGeyma(live,true)}
const alive=(m,u)=>m.team(u).filter(o=>!o.sentOff&&!o.off);
// tillaga aðstoðarþjálfarans: meiddur fyrst, annars þreyttur maður þar sem bekkurinn er betri núna
function tip(m,u,q){
 const bench=m['bench'+u].filter(p=>!q.some(x=>x.p===p)),outs=alive(m,u).filter(o=>!q.some(x=>x.o===o)&&(o.pos!=='GK'||o.injured));let b=null;
 for(const o of outs)for(const p of bench){if((p.pos==='GK')!==(o.pos==='GK'))continue;const d=fit(p,o.pos)-now(o)+(o.injured?60:0)+(o.e<60?(60-o.e)*.25:0);if(!b||d>b.d)b={o,p,d}}
 return b&&(b.o.injured||b.d>=3)?b:null}
const eDot=e=>`<span class="sbE"><i style="width:${Math.max(4,Math.round(e))}%;background:${eCol(e)}"></i></span>`;

G.subsBox=(live,hb)=>{
 const m=live.m,u=live.uT,s=st(m),left=(m.maxSubs||5)-m.subs[u],on=alive(m,u),bench=m['bench'+u];
 s.q=s.q.filter(x=>on.includes(x.o)&&bench.includes(x.p)).slice(0,left);
 if(s.sel!=null&&!on.includes(m.p[s.sel]))s.sel=null;if(s.pick!=null&&!bench.some(p=>p.id===s.pick))s.pick=null;
 const inj=on.find(o=>o.injured&&!s.q.some(x=>x.o===o));if(inj&&live.injPause&&s.sel==null&&s.pick==null)s.sel=m.p.indexOf(inj);
 const so=s.sel!=null?m.p[s.sel]:null,sp=s.pick!=null?bench.find(p=>p.id===s.pick):null,full=s.q.length>=left;
 const xm=Math.max(.68,...on.map(o=>o.bx)),x0=.03,xs=xm-x0,ym=on.map(o=>o.by),y0=Math.min(.12,...ym),ys=Math.max(.88,...ym)-y0,PX=x=>(9.5+(x-x0)/xs*81).toFixed(1),PY=y=>(12+(y-y0)/ys*72).toFixed(1);
 const toks=on.map(o=>{const i=m.p.indexOf(o),qd=s.q.find(x=>x.o===o),r=now(o),d=sp&&!qd?fit(sp,o.pos)-r:null;
  return `<button class="sbT${so===o?' sel':''}${qd?' qd':''}${o.injured?' inj':''}" style="left:${PX(o.bx)}%;top:${PY(o.by)}%" data-sbo="${i}" ${qd?'':'draggable="true"'} title="${esc(o.pl.n)} · ${o.pos} · ${T('orka','energy')} ${Math.round(o.e)}%" aria-pressed="${so===o}">
   <span class="c" style="--e:${Math.round(o.e)}%;--ec:${eCol(o.e)}"><b>${qd?fit(qd.p,o.pos):r}</b></span>${d!=null?`<em class="${d>=0?'up':'dn'}">${d>0?'+':''}${d}</em>`:''}<span class="nm">${qd?`<s>${esc(last(o.pl.n))}</s> ${esc(last(qd.p.n))}`:`<i>${o.pos}</i>${esc(last(o.pl.n))}`}</span><u>${o.pos}</u>${o.yc?`<span class="yk" title="${T('Á gulu spjaldi','Booked')}"></span>`:''}</button>`}).join('');
 const spots=frjalsar(m,u,so&&so.pos!=='GK'?so:null);
 const auka=spots.map((g,i)=>`<button class="sbG${g.r?' r':''}" style="left:${PX(g.s[1])}%;top:${PY(g.s[2])}%" data-sbg="${i}" title="${esc(G.posName(g.s[0]))}" aria-label="${T('Færa í stöðuna','Move to')} ${esc(G.posName(g.s[0]))}"><b>${g.s[0]}</b>${so&&so.pos!=='GK'?`<i>${nuna(so,g.s[0])}</i>`:''}</button>`).join('');
 const skard=!spots.length||!spots[0].r?'':spots[0].s[0];
 const free=bench.filter(p=>!s.q.some(x=>x.p===p)).sort((a,b)=>so?fit(b,so.pos)-fit(a,so.pos):0),best=so&&free[0];
 const rows=free.map(p=>{const v=so?fit(p,so.pos):G.caOf(p),d=so?v-now(so):null;
  return `<button class="sbB${sp===p?' sel':''}${best===p&&d>0?' best':''}" data-sbi="${p.id}" draggable="true" ${full&&!sp?'disabled':''} aria-pressed="${sp===p}"><span class="pos ${grp(p.pos)}">${p.pos}</span><span class="n"><b>${esc(p.n)}</b><small>${p.pos2?`<i title="${T('Getur líka spilað','Can also play')}">${G.pos2s(p).join(' ')}</i> · `:''}${p.age} ${T('ára','yrs')}${so&&G.posFit(p,so.pos)<.9?' · '+T('ekki hans staða','not his position'):''}</small></span><span class="v">${v}</span>${d!=null?`<em class="${d>=0?'up':'dn'}">${d>0?'+':''}${d}</em>`:''}</button>`}).join('');
 const tp=!full&&!so&&!sp&&tip(m,u,s.q);
 const sagt=s.msg;s.msg='';
 const msg=sagt&&!so&&!sp?sagt:skard==='GK'&&!so?T('Enginn er í markinu! Smelltu á leikmann og svo á GK, eða settu varamarkvörðinn inn á.','Nobody is in goal! Click a player and then GK, or bring on the reserve goalkeeper.'):left<=0&&!so?T('Skiptingarnar eru búnar, en þú getur fært menn á milli staða.','All substitutions are used, but you can still move players around.'):full&&!so?T('Ekki er hægt að gera fleiri skiptingar.','No more substitutions available.'):so?so.pos==='GK'?T(`Hver kemur inn fyrir ${G.nm?G.nm(so.pl.n,'þf'):so.pl.n}?`,`Who comes on for ${so.pl.n}?`):T('Veldu varamann í staðinn, eða smelltu á lausa stöðu eða annan leikmann á vellinum til að færa hann.','Pick a substitute, or click a free position or another player on the pitch to move him.'):sp?T(`Fyrir hvern kemur ${sp.n} inn? Talan sýnir muninn.`,`Who does ${sp.n} replace? The number shows the difference.`):skard?T(`Skarð er í stöðunni ${skard}. Smelltu á leikmann og svo á stöðuna til að færa hann þangað.`,`There is a gap at ${skard}. Click a player and then the position to move him there.`):T('Smelltu á leikmann til að skipta honum út eða færa hann í aðra stöðu. Einnig má draga.','Click a player to replace him or move him to another position. You can also drag.');
 return `<div class="sbx${hb?' hb':''}"><div class="row sp sbHead"><h3>${T('Skiptingar og stöður','Changes and positions')} <span class="pips" title="${m.subs[u]}/${m.maxSubs||5}">${Array.from({length:m.maxSubs||5},(_,i)=>`<i class="${i<m.subs[u]?'used':i<m.subs[u]+s.q.length?'plan':''}"></i>`).join('')}</span></h3><span class="small ${so||sp?'':'mut'}" aria-live="polite">${esc(msg)}</span></div>
 <div class="sbGrid"><div class="sbPitch${so&&so.pos!=='GK'?' velja':''}" role="group" aria-label="${T('Þínir menn á vellinum','Your players on the pitch')}">${auka}${toks}</div>
 <div class="sbBench" role="group" aria-label="${T('Bekkurinn','The bench')}">${rows||`<div class="empty small">${T('Bekkurinn er tómur.','The bench is empty.')}</div>`}</div></div>
 ${tp?`<button class="sbTip" data-sbtip="1"><b>${G.t('Assistant')}:</b> ${esc(tp.o.pl.n)} <span class="mut">${Math.round(tp.o.e)}%</span> <span aria-hidden="true">→</span> ${esc(tp.p.n)} <span class="mut">${tp.p.pos} ${fit(tp.p,tp.o.pos)}</span><span class="sbUse">${T('Nota tillögu','Use this')}</span></button>`:''}
 <div class="row sp sbFoot"><div class="sbQ">${s.q.map((x,i)=>`<span class="sbC">${esc(last(x.o.pl.n))} <span aria-hidden="true">→</span> <b>${esc(last(x.p.n))}</b><button data-sbx="${i}" aria-label="${T('Hætta við','Cancel')}">×</button></span>`).join('')}</div>
 ${s.q.length?`<button class="pri" data-sbgo="1">${s.q.length===1?T('Gera skiptingu','Make the substitution'):T(`Gera ${s.q.length} skiptingar`,`Make ${s.q.length} substitutions`)}${hb?'':' '+T('og halda áfram','and resume')}</button>`:''}</div>
 <label class="small autoxi"><input type="checkbox" id="subAssist" ${m.assist&&!m.userSubbed?'checked':''}> ${G.t('Assistant handles substitutions')}</label></div>`};

G.subsBind=(live,el,hb,redraw,resume)=>{
 const m=live.m,u=live.uT,s=st(m),bench=()=>m['bench'+u];
 const add=(o,p)=>{if(!o||!p||s.q.length>=(m.maxSubs||5)-m.subs[u])return;s.q=s.q.filter(x=>x.o!==o&&x.p!==p);s.q.push({o,p});s.sel=null;s.pick=null;s.msg='';redraw()};
 const pickO=i=>{const o=m.p[i],k=s.q.findIndex(x=>x.o===o);if(k>=0){s.q.splice(k,1);redraw();return}
  if(s.pick!=null){add(o,bench().find(p=>p.id===s.pick));return}s.msg='';const a=s.sel!=null&&s.sel!==i?m.p[s.sel]:null;
  // tveir útileikmenn: þeir skipta um stöðu. Markvörðurinn verður alltaf í markinu.
  if(a&&a.pos!=='GK'&&o.pos!=='GK'){vixla(live,a,o);redraw();return}s.sel=s.sel===i?null:i;redraw()};
 const pickG=(i,o)=>{const a=o||(s.sel!=null?m.p[s.sel]:null);if(!a||a.pos==='GK'){s.msg=T('Veldu fyrst leikmanninn sem á að fara þangað.','First pick the player who should go there.');redraw();return}const g=frjalsar(m,u,a)[i];if(g)faera(live,a,g);redraw()};
 for(const b of el.querySelectorAll('[data-sbg]'))b.onclick=()=>pickG(+b.dataset.sbg);
 const pickI=id=>{if(s.sel!=null){add(m.p[s.sel],bench().find(p=>p.id===id));return}s.pick=s.pick===id?null:id;redraw()};
 for(const b of el.querySelectorAll('[data-sbo]'))b.onclick=()=>pickO(+b.dataset.sbo);
 for(const b of el.querySelectorAll('[data-sbi]'))b.onclick=()=>pickI(+b.dataset.sbi);
 for(const b of el.querySelectorAll('[data-sbx]'))b.onclick=()=>{s.q.splice(+b.dataset.sbx,1);redraw()};
 const tb=el.querySelector('[data-sbtip]');if(tb)tb.onclick=()=>{const t=tip(m,u,s.q);if(t)add(t.o,t.p)};
 // draga: varamaður á leikmann eða leikmaður á varamann
 for(const b of el.querySelectorAll('[draggable=true]')){
  b.ondragstart=e=>{e.stopPropagation();e.dataTransfer.setData('text/plain',b.dataset.sbo!=null?'sbo:'+b.dataset.sbo:'sbi:'+b.dataset.sbi);e.dataTransfer.effectAllowed='move';b.classList.add('dragging');const pt=el.querySelector('.sbPitch'),o=b.dataset.sbo!=null?m.p[+b.dataset.sbo]:null;if(pt&&o&&o.pos!=='GK'&&s.sel==null)setTimeout(()=>pt.classList.add('velja'),0)};
  b.ondragend=()=>{b.classList.remove('dragging');const pt=el.querySelector('.sbPitch');if(pt&&s.sel==null)pt.classList.remove('velja')}}
 for(const b of el.querySelectorAll('[data-sbo],[data-sbi],[data-sbg]')){
  b.ondragover=e=>{e.preventDefault();e.stopPropagation();b.classList.add('over')};b.ondragleave=()=>b.classList.remove('over');
  b.ondrop=e=>{e.preventDefault();e.stopPropagation();b.classList.remove('over');const [k,v]=e.dataTransfer.getData('text/plain').split(':');
   if(k==='sbi'&&b.dataset.sbo!=null)add(m.p[+b.dataset.sbo],bench().find(p=>p.id===+v));else if(k==='sbo'&&b.dataset.sbi!=null)add(m.p[+v],bench().find(p=>p.id===+b.dataset.sbi));
   else if(k==='sbo'&&b.dataset.sbg!=null){const g=frjalsar(m,u,s.sel!=null&&m.p[s.sel].pos!=='GK'?m.p[s.sel]:null)[+b.dataset.sbg],a=m.p[+v];if(g&&a&&a.pos!=='GK'){faera(live,a,g);redraw()}}
   else if(k==='sbo'&&b.dataset.sbo!=null&&v!==b.dataset.sbo){const a=m.p[+v],o=m.p[+b.dataset.sbo];if(a.pos!=='GK'&&o.pos!=='GK'){s.sel=null;vixla(live,a,o);redraw()}}}}
 const go=el.querySelector('[data-sbgo]');if(go)go.onclick=()=>{let n=0;for(const x of s.q.slice())if(m.sub(u,x.o,x.p)){n++;if(x.p.pos==='GK'&&!alive(m,u).some(o=>o.pos==='GK')){const k=m.p[m.p.length-1];m.faera(k,['GK',.03,.5]);m.radad=true}}
  if(n){m.userSubbed=true;G.toast(n===1?G.t('Substitution made.'):T(`${n} skiptingar gerðar.`,`${n} substitutions made.`))}s.q=[];s.sel=s.pick=null;s.msg='';if(hb)redraw();else resume()};
};
// valinn leikmaður úr listanum „Þínir leikmenn“
G.subsSelect=(live,i)=>{const s=st(live.m);s.pick=null;s.msg='';s.sel=i};
if(typeof document!=='undefined'){const c=document.createElement('style');c.textContent=`
.sbx{display:flex;flex-direction:column;gap:10px}.sbHead{gap:12px;align-items:center}.sbHead h3{margin:0;display:flex;align-items:center;gap:10px}
.pips i.plan{background:#e8b23a;border-color:transparent}
.sbGrid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(250px,1fr);gap:12px;align-items:stretch}
.sbPitch{position:relative;min-height:330px;border-radius:12px;overflow:hidden;background:linear-gradient(90deg,#2f6a3c 0 12.5%,#2a6036 12.5% 25%,#2f6a3c 25% 37.5%,#2a6036 37.5% 50%,#2f6a3c 50% 62.5%,#2a6036 62.5% 75%,#2f6a3c 75% 87.5%,#2a6036 87.5%);box-shadow:inset 0 0 0 2px #ffffff40}
.sbPitch:before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 50% 50%,transparent 0 46px,#ffffff40 46px 48px,transparent 48px),linear-gradient(90deg,transparent calc(50% - 1px),#ffffff40 calc(50% - 1px) calc(50% + 1px),transparent calc(50% + 1px))}
.sbx.hb .sbPitch{min-height:300px}
@media (min-width:981px){.mvSubs.hb .hbHead{padding:4px 0;position:sticky;top:-12px;z-index:3;background:var(--panel)}.mvSubs.hb .hbHead>div{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}.mvSubs.hb .hbSc{font-size:30px;order:-1}
.mvSubs.hb .hbGrid{grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:10px}.mvSubs.hb .hbBtns{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.mvSubs.hb .hbBtns button{padding:7px 10px;min-height:0;text-align:left}.mvSubs.hb .hbCoach,.mvSubs.hb .hbTalk{padding:9px 12px}.mvSubs.hb .hbCoach ul{margin:4px 0 0}.mvSubs.hb{gap:8px!important;padding-block:12px}
.mvSubs.hb .sbB{min-height:35px;padding:2px 8px}.mvSubs.hb .sbB .n small{display:none}.mvSubs.hb .sbGrid{gap:10px}.sbx.hb{gap:7px}}
.sbT{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:2px;background:none!important;box-shadow:none!important;border:0;padding:2px;min-height:0;width:104px;cursor:pointer;color:#fff}
.sbG{position:absolute;transform:translate(-50%,-50%);display:none;flex-direction:column;align-items:center;justify-content:center;width:44px;height:44px;min-height:0;padding:0;border-radius:50%;border:2px dashed #ffffffb0;background:#0b171266;color:#fff;box-shadow:none;cursor:pointer;line-height:1.05}
.velja .sbG,.sbG.r{display:flex}.sbG b{font:800 13px/1 var(--disp);letter-spacing:.02em}.sbG i{font-style:normal;font-size:12px;font-weight:700;opacity:.92}.sbG.r{border-color:#ff8d8f;background:#7a1f22cc}.sbG:hover,.sbG.over{background:#ffd84d;color:#0f1f18;border-style:solid;border-color:#ffd84d}
.sbT{z-index:1}.sbT u{display:none}.sbT .yk{position:absolute;top:24px;left:calc(50% + 13px);width:9px;height:13px;border-radius:2px;background:#facc15;box-shadow:0 0 0 1px #0b1712}.sbT .c{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--ec) var(--e),#0006 0);transition:transform .15s}
.sbT .c b{width:32px;height:32px;border-radius:50%;background:#f4f7f3;color:#0f1f18;display:grid;place-items:center;font:800 16px/1 var(--disp)}
.sbT .nm{font-size:12px;font-weight:700;line-height:1.25;background:#0b1712cc;border-radius:5px;padding:1px 6px;white-space:nowrap;max-width:132px;overflow:hidden;text-overflow:ellipsis}
.sbT .nm s{opacity:.6;font-weight:500}.sbT .nm i{font-style:normal;font-weight:600;opacity:.65;margin-right:4px}.sbT>em{position:absolute;top:-3px;left:calc(50% + 12px);z-index:1;line-height:1.5}
.sbT:hover .c{transform:scale(1.1)}.sbT.sel .c,.sbT.over .c{transform:scale(1.18);box-shadow:0 0 0 3px #ffd84d}.sbT.sel .nm{background:#ffd84d;color:#0f1f18}
.sbT.qd .c b{background:#ffd84d}.sbT.inj .c b{background:#e5484d;color:#fff}
.sbT em,.sbB em{font-style:normal;font-weight:800;font-size:12px;border-radius:5px;padding:0 6px}.sbT em.up,.sbB em.up{background:#1d7a50;color:#fff}.sbT em.dn,.sbB em.dn{background:#8f2f33;color:#fff}
.sbBench{display:flex;flex-direction:column;gap:4px;min-width:0}
.sbB{display:grid;grid-template-columns:38px minmax(0,1fr) auto 40px;align-items:center;gap:8px;text-align:left;padding:5px 8px;min-height:42px;border-radius:9px;cursor:pointer;border:2px solid transparent}
.sbB .n{display:flex;flex-direction:column;line-height:1.2;min-width:0}.sbB .n b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sbB .n small{color:var(--mut);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sbB .v{font:800 19px/1 var(--disp)}.sbB em{justify-self:end}.sbB.sel,.sbB.over{border-color:#ffd84d}.sbB.best{border-color:#1d7a50}
.sbB .pos{justify-self:start}
.sbTip{display:flex;align-items:center;gap:7px;text-align:left;flex-wrap:wrap;padding:8px 12px;border-radius:10px;border:1px dashed var(--line);background:transparent;cursor:pointer}.sbUse{margin-left:auto;font-weight:700;text-decoration:underline;text-underline-offset:3px}
.sbFoot{gap:10px;min-height:0}.sbQ{display:flex;gap:6px;flex-wrap:wrap}.sbC{display:inline-flex;align-items:center;gap:6px;background:#ffd84d;color:#0f1f18;border-radius:8px;padding:3px 4px 3px 10px;font-size:14px}.sbC button{background:#0002;color:inherit;border:0;min-height:0;width:24px;height:24px;padding:0;border-radius:6px;font-size:16px;line-height:1}
@media (max-width:760px){.sbGrid{grid-template-columns:minmax(0,1fr)}.sbT{width:64px}.sbT .nm{max-width:72px;font-size:11px}.sbT .c{width:34px;height:34px}.sbT .c b{width:27px;height:27px;font-size:14px}}
@media (max-width:480px){.sbPitch,.sbx.hb .sbPitch{min-height:400px}.sbT u{display:block;position:absolute;top:-3px;right:calc(50% + 9px);font:800 11px/1.35 var(--disp);letter-spacing:.02em;text-decoration:none;background:#0b1712cc;border-radius:4px;padding:0 4px}}
@media (prefers-reduced-motion:reduce){.sbT .c{transition:none}}`;document.head.append(c)}
})(globalThis.G);
// Örlítil hreyfing í smelli er ekki dráttur: ef sleppt er innan 10 px frá byrjun er það talið venjulegur smellur (bæði skiptingar og Leikkerfi).
if(typeof document!=='undefined'){let D=null;
 const near=e=>D&&D.el&&Math.hypot(e.clientX-D.x,e.clientY-D.y)<10,asClick=e=>{const el=D.el;D=null;e.preventDefault();e.stopImmediatePropagation();el.classList.remove('dragging');for(const o of document.querySelectorAll('.over'))o.classList.remove('over');el.click()};
 document.addEventListener('dragstart',e=>{const el=e.target.closest&&e.target.closest('[draggable=true]');D=el?{el,x:e.clientX,y:e.clientY}:null},true);
 document.addEventListener('drop',e=>{if(near(e))asClick(e)},true);
 document.addEventListener('dragend',e=>{if(near(e)&&document.contains(D.el))asClick(e);D=null},true)}
