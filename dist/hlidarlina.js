// hlidarlina.js — Röddin á hliðarlínunni: ræða fyrir leik, í hálfleik og eftir leik, köll inn á völlinn og stúkan.
// Hver leikmaður tekur tóni á sinn hátt (fast eftir leikmanni, svo það má læra á hópinn) og samhengið ræður líka:
// staðan, mínútan, gengið og hvort þið eruð sigurstranglegri. Áhrifin eru lítil, um 1% í nokkrar mínútur eða einn
// hálfleik, og geta snúist gegn þér. Vélin fær aðeins margfaldara á einstaka leikmenn (o.mxL), sem enginn annar hefur.
// Raunverulegir leikmenn fá aðeins örvar og tölur úr leiknum: engin ummæli eru lögð þeim í munn.
(function(G){
'use strict';
if(!G||typeof document==='undefined')return;
const S=()=>G.S,is=()=>G.lang==='is',T=(a,b)=>is()?a:b,esc=s=>G.esc(String(s??'')),$=s=>document.querySelector(s),cl=(v,a,b)=>Math.min(b,Math.max(a,v));
// föst slembitala: sama staða gefur sömu niðurstöðu
const hs=(a,b)=>{let h=Math.imul((a|0)^0x9e3779b9,2654435761)^Math.imul((b|0)+0x7f4a7c15,40503);h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;h=Math.imul(h,3266489917);h^=h>>>16;return (h>>>0)/4294967296};
const TONES=['enc','dem','calm'];
const LBL={enc:['Hvetja','Encourage'],dem:['Reka á eftir','Demand more'],calm:['Róa','Calm things down']};
const lbl=k=>T(LBL[k][0],LBL[k][1]);
const AMP=.012; // mesta breyting á einn leikmann af einni ræðu eða einu kalli
const pick=(a,n)=>a[Math.floor(hs(n,a.length*31+7)*a.length)%a.length];
const L=o=>T(o[0],o[1]);

// ---- upplag: hversu vel hver tónn fer í leikmanninn, −1..1 ----
const aff=(p,k)=>hs(p.id*7+3,TONES.indexOf(k)+11)*2-1;
// svar eins leikmanns: >0 tekur vel, <0 illa. base er samhengið og er eins fyrir alla
function svar(p,k,base,salt){
 const age=p.age||25,mo=p.morale??60;
 const a=aff(p,k)+(age<=21?(k==='enc'?.25:k==='dem'?-.15:0):age>=31?(k==='calm'?.2:k==='enc'?-.1:0):0)+(mo<45?(k==='dem'?-.25:k==='enc'?.15:0):0);
 return cl(base*1.1+a*.75+(hs(p.id,salt)-.5)*.5+(G.profAdj?G.profAdj('kle')*.02:0),-1.4,1.4)} // klefinn: þjálfaraprófíllinn (profill.js) færir svörin örlítið
const UP=.35;
function skra(p,k,v){if(Math.abs(v)<UP)return;const o=p.tk||(p.tk={}),a=o[k]||(o[k]=[0,0]);a[v>0?0:1]++}
// örvalína: þeir sem tóku best og verst í þetta (mest þrír og tveir)
function orvar(list){
 const up=list.filter(x=>x.v>=UP).sort((a,b)=>b.v-a.v).slice(0,3),dn=list.filter(x=>x.v<=-UP).sort((a,b)=>a.v-b.v).slice(0,2);
 return {up,dn,html:(up.length?`<span class="tkUp">▲ ${up.map(x=>esc(G.sn(x.p.n))).join(', ')}</span>`:'')+(dn.length?` <span class="tkDn">▼ ${dn.map(x=>esc(G.sn(x.p.n))).join(', ')}</span>`:''),
  txt:(up.length?'▲ '+up.map(x=>G.sn(x.p.n)).join(', '):'')+(up.length&&dn.length?' · ':'')+(dn.length?'▼ '+dn.map(x=>G.sn(x.p.n)).join(', '):'')}}
// margfaldari á leikmann í leik fram að tímanum until (sekúndur í leiknum)
function mx(m,o,mul,until){(o.mxL||(o.mxL=[])).push([mul,until]);m._mx=1;let x=1;for(const e of o.mxL)if(e[1]>m.t)x*=e[0];o.mx=cl(x,.94,1.06)}
G.talkAff=aff; // fyrir prófanir

// ================= Ræðan fyrir leik =================
const PRE={
 good:[['Klefinn hlustar. Einhver byrjar að klappa og hættir svo, vandræðalega.','The dressing room listens. Someone starts clapping, then stops, awkwardly.'],['Þetta hitti. Menn reima skóna af meiri krafti en áður.','That landed. Boots are being laced with real purpose.'],['Góð ræða. Vallarstjórinn, sem átti leið hjá, er líka tilbúinn í leikinn.','Good speech. The groundsman, who was passing, is ready for the match too.']],
 mixed:[['Sumir kinka kolli. Aðrir reima skóna af óvenju mikilli einbeitingu.','Some nod. Others lace their boots with unusual concentration.'],['Helmingurinn hlustaði. Hinn helmingurinn var að leita að legghlífunum.','Half of them listened. The other half were looking for their shin pads.']],
 bad:[['Þetta fór ekki eins og á æfingunni fyrir framan spegilinn.','That did not go the way it did in front of the mirror.'],['Löng þögn. Svo spyr einhver hvort það sé til teip.','A long silence. Then someone asks if there is any tape.']]};
function preCtx(f){
 const s=S(),u=s.user,me=s.clubs[u],opp=s.clubs[f.h===u?f.a:f.h],home=f.h===u&&!f.neutral;
 const d=(G.clubStrength(u)-G.clubStrength(opp.id))/6+(home?.32:f.neutral?0:-.32),fav=d>.55?1:d<-.55?-1:0;
 const lg=G.leagueOf(me),row=lg&&lg.table&&lg.table[u],fm=(row&&row.form||'').slice(-3),bad=(fm.match(/L/g)||[]).length>=2,good=(fm.match(/W/g)||[]).length>=2;
 const sq=G.squad(u),mor=sq.length?sq.reduce((a,p)=>a+(p.morale??60),0)/sq.length:60;
 return {fav,bad,good,big:!!f.cup,home,mor}}
function preBase(k,c){
 if(k==='enc')return c.fav<0?.5:c.bad?.4:c.fav>0&&c.home?-.2:.15;
 if(k==='dem')return c.fav>0?.45:c.good?.3:c.fav<0?-.35:c.bad&&c.mor<50?-.4:0;
 return c.big?.5:!c.home?.2:c.bad?-.25:.05}
const HINT={enc:['Klapp á bakið. Gott þegar á brattann er að sækja.','A pat on the back. Good when the odds are against you.'],dem:['Kröfur. Gott þegar þið eigið að vinna.','Demands. Good when you ought to win.'],calm:['Ró. Gott í stórum leikjum og á útivelli.','Calm. Good in big matches and away from home.']};
function xiOf(c){const s=S();return c.lineup.xi.map(id=>s.players.find(p=>p.id===id)).filter(Boolean)}
function preTalk(k){
 const s=S(),f=G.todayUserFixture();if(!f||f.tk||!TONES.includes(k))return;
 const c=preCtx(f),base=preBase(k,c),list=xiOf(s.clubs[s.user]).map(p=>({p,v:svar(p,k,base,(f.d||1)*13+7)}));
 const v={};for(const x of list){v[x.p.id]=Math.round(x.v*100)/100;skra(x.p,k,x.v)}
 const mean=list.length?list.reduce((a,x)=>a+x.v,0)/list.length:0,kind=mean>.3?'good':mean<-.2?'bad':'mixed';
 const tx=pick(PRE[kind],(f.d||1)*5+k.length);
 f.tk={k,v,is:tx[0],en:tx[1],a:orvar(list).txt};
 G.save();G.render()}
G.talkCard=f=>{
 const s=S();if(!f||!s||s.net||(f.h!==s.user&&f.a!==s.user))return '';
 const k=f.tk;
 return `<div class="pmTalk"><h3>${T('Ræðan fyrir leik','Pre-match talk')}</h3>${k?`<p class="hbSaid">${esc(is()?k.is:k.en)}</p>${k.a?`<div class="small tkLine">${esc(lbl(k.k))}: ${esc(k.a)}</div>`:''}`
  :`<div class="hbBtns tkBtns">${TONES.map(t=>`<button data-act="pmtalk:${t}"><b>${esc(lbl(t))}</b><small>${esc(L(HINT[t]))}</small></button>`).join('')}</div><div class="small mut">${T('Valfrjálst. Hver leikmaður tekur tóninum á sinn hátt og áhrifin endast fram að hálfleik.','Optional. Every player takes the tone in his own way, and the effect lasts until half-time.')}</div>`}</div>`};
// þegar leikurinn verður til: svörin úr ræðunni gilda í fyrri hálfleik
G.talkApply=(m,f,u)=>{if(!f||!f.tk||!f.tk.v)return;for(const o of m.p){if(o.t!==u)continue;const v=f.tk.v[o.pl.id];if(v!=null)mx(m,o,1+cl(v,-1,1)*AMP,45*60)}};

// ================= Hálfleikur: viðbrögð hvers leikmanns ofan á ræðuna sem fyrir er =================
// kallað úr matchui.js þegar hálfleiksræðan hefur verið haldin; T er áhrifin á liðið í heild
G.talkHalf=(live,k0,Tm)=>{
 const m=live.m,u=live.uT,k={encourage:'enc',demand:'dem',calm:'calm'}[k0];if(!k)return '';
 const base=Tm>0?.4:Tm<0?-.4:0,list=m.team(u).map(o=>({o,p:o.pl,v:svar(o.pl,k,base,(live.f.d||1)*17+3)}));
 for(const x of list){mx(m,x.o,1+cl(x.v,-1,1)*AMP*.8,1e9);skra(x.p,k,x.v)}
 return orvar(list).txt};

// ================= Köll inn á völlinn og stúkan =================
const KALL={
 enc:[['Þú klappar saman höndum og kallar hvatningu inn á völlinn.','You clap your hands and shout encouragement onto the pitch.'],['Þú kallar að þetta sé alveg að koma. Það hefur verið alveg að koma síðan í mars.','You shout that it is coming. It has been coming since March.'],['Þú lyftir þumli svo hátt að hann sést úr stúkunni.','You raise a thumb so high it can be seen from the stand.']],
 dem:[['Þú öskrar að menn eigi að hlaupa. Mávur á ljósastaurnum tekur það til sín.','You scream at them to run. A seagull on the floodlight takes it personally.'],['Þú bendir á úrið, á völlinn og svo aftur á úrið. Skilaboðin eru óljós en hávær.','You point at your watch, at the pitch and then at your watch again. The message is unclear but loud.'],['Þú kallar svo hátt að varamennirnir rétta úr sér.','You shout so loudly that the substitutes sit up straight.']],
 calm:[['Þú réttir út lófana og biður um ró. Fjórði dómarinn róast líka.','You hold out your palms and ask for calm. The fourth official calms down too.'],['Þú segir mönnum að anda. Bekkurinn andar með.','You tell them to breathe. The bench breathes along.'],['Þú hvíslar. Enginn heyrir það, en það lítur yfirvegað út.','You whisper. Nobody hears it, but it looks composed.']]};
const KHINT={enc:['þegar þið eruð undir.','when you are behind.'],dem:['þegar vantar mark seint.','when you need a late goal.'],calm:['til að verja forystu.','to protect a lead.']};
const KBAD={enc:['Gott eftir mark á móti og þegar þið eruð undir.','Good after conceding and when you are behind.'],dem:['Gott þegar vantar mark seint. Slæmt þegar þið eruð með góða forystu.','Good when you need a late goal. Bad when you have a comfortable lead.'],calm:['Gott til að verja forystu. Slæmt þegar þið eruð undir.','Good for protecting a lead. Bad when you are behind.']};
const KSH={enc:['Hvetja','Encourage'],dem:['Reka á eftir','Demand'],calm:['Róa','Calm']};
const STUKA=[
 {k:'lo',s:['Klappa','Applaud'],l:['Klappa stúkuna upp','Applaud the stand'],r:['lítil áhætta','low risk'],p:.8,up:.006,dn:0},
 {k:'mid',s:['Hávaði','Noise'],l:['Heimta meiri hávaða','Demand more noise'],r:['meiri áhætta','more risk'],p:.6,up:.012,dn:-.005},
 {k:'hi',s:['Söngur','Singing'],l:['Stjórna söngnum','Conduct the singing'],r:['mikil áhætta','high risk'],p:.42,up:.02,dn:-.014}];
const STX={
 lo:{ok:[['Þú klappar upp í stúkuna og stúkan klappar til baka. Kurteis samskipti.','You applaud the stand and the stand applauds back. A polite exchange.']],no:[['Stúkan sér þig ekki. Hún er að horfa á leikinn.','The stand does not see you. It is watching the match.']]},
 mid:{ok:[['Þú veifar höndunum og hávaðinn tvöfaldast. Liðið finnur fyrir því.','You wave your arms and the noise doubles. The team can feel it.']],no:[['Þú veifar. Einn maður veifar til baka. Hann heldur að þú þekkir hann.','You wave. One man waves back. He thinks you know him.']]},
 hi:{ok:[['Þú stjórnar söngnum eins og kórstjóri á aðventu. Öll stúkan er með.','You conduct the singing like a choirmaster in December. The whole stand joins in.']],no:[['Þú byrjar sönginn og enginn tekur undir. Leikmennirnir þykjast ekki þekkja þig.','You start the song and nobody joins in. The players pretend not to know you.']]}};
const GRP={all:['Allir','Everyone'],DF:['Vörnin','Defence'],MF:['Miðjan','Midfield'],FW:['Sóknin','Attack']};
const COOL=5*60,MAXK=8,KLEN=8*60;
function st(live){return live.rodd||(live.rodd={to:'all',n:0,next:0,cn:[0,0],cnext:0,msg:'',cmsg:''})}
function feed(live,cls,txt){const m=live.m,min=Math.min(m.half===1?45:120,Math.floor(m.t/60)+1);live.feed.unshift(`<li class="${cls}"><b class="fm">${min}′</b><span class="fx">${esc(txt)}</span></li>`);const el=$('#lFeed');if(el)el.innerHTML=live.feed.join('')}
function kallBase(k,m,u,n){
 const d=m.score[u]-m.score[1-u],min=m.t/60,lastAgainst=m.events.slice().reverse().find(e=>e.type==='goal'&&e.t===1-u),rec=lastAgainst&&min-lastAgainst.min<=5;
 let b=k==='enc'?(rec?.5:d<0?.3:.1):k==='dem'?(d<=0&&min>=60?.5:d<0?.35:d>=2?-.5:d===1&&min>=75?-.3:0):(d>0&&min>=70?.55:d>0?.25:d<0?-.45:0);
 return b-Math.max(0,n-3)*.25}
function kalla(k){
 const live=G.liveMatch&&G.liveMatch();if(!live||!TONES.includes(k))return;const m=live.m,u=live.uT,t=st(live);
 if(m.over||(live.mgrCards||0)>=2||t.n>=MAXK||m.t<t.next)return;
 let who=m.team(u).filter(o=>o.pos!=='GK'||t.to==='all');
 if(t.to==='DF'||t.to==='MF'||t.to==='FW')who=who.filter(o=>G.POS_GROUP[o.pos]===t.to);
 else if(t.to!=='all'){who=m.team(u).filter(o=>String(o.pl.id)===String(t.to))}
 if(!who.length){t.to='all';who=m.team(u)}
 const one=who.length===1,base=kallBase(k,m,u,t.n),salt=Math.floor(m.t)+t.n*31;
 const list=who.map(o=>({o,p:o.pl,v:svar(o.pl,k,base,salt)}));
 for(const x of list){mx(m,x.o,1+cl(x.v,-1,1)*AMP*(one?1.5:1),m.t+KLEN);skra(x.p,k,x.v)}
 t.n++;t.next=m.t+COOL;
 const a=orvar(list),line=L(pick(KALL[k],salt));
 t.msg=a.txt||T('Enginn virðist hafa heyrt neitt.','Nobody seems to have heard a thing.');
 feed(live,'fun mgr',line+(a.txt?' '+a.txt:''));
 live.flash={text:lbl(k),sub:one?G.sn(who[0].pl.n):L(GRP[t.to]||GRP.all),col:live.kits&&live.kits[u]?live.kits[u].main:'#1F8A57',until:performance.now()+1900};
 live.kallT=performance.now()+2600;live.kallP='shout';
 if(G.sfx&&G.sfx.swell)try{G.sfx.swell(a.up.length>a.dn.length?.12:.05,1.2,800)}catch(e){}
 draw(live)}
function stuka(i){
 const live=G.liveMatch&&G.liveMatch();if(!live)return;const m=live.m,u=live.uT,t=st(live),o=STUKA[i],h=m.half>=2?1:0;if(!o||m.over||t.cn[h]>=2||m.t<t.cnext)return;
 const s=S(),f=live.f,home=f.h===s.user&&!f.neutral,d=m.score[u]-m.score[1-u],fans=(s.ev&&s.ev.fans)||55;
 const p=cl(o.p+(home?.1:-.15)+(d>=0?.08:d<=-2?-.18:-.05)+(fans-55)/250-(t.cn[0]+t.cn[1])*.07,.08,.95),ok=hs(Math.floor(m.t)+i*97,(f.d||1)*3+f.h)<p;
 t.cn[h]++;t.cnext=m.t+4*60;
 const mul=1+(ok?o.up:o.dn)*(home?1:.6);if(mul!==1)for(const q of m.team(u))mx(m,q,mul,m.t+6*60);
 const tx=L(pick(STX[o.k][ok?'ok':'no'],Math.floor(m.t)+i));t.cmsg=tx;
 feed(live,'fun mgr',tx);
 live.flash={text:ok?T('Stúkan tekur undir','The stand joins in'):T('Stúkan tekur ekki undir','The stand is not having it'),sub:L(o.l),col:ok?'#1F8A57':'#6b7280',until:performance.now()+2100};
 live.kallT=performance.now()+3200;live.kallP='clap';
 if(G.sfx)try{if(ok){if(o.k==='hi'&&home&&G.sfx.chant)G.sfx.chant(Math.floor(m.t)%5,.42);else if(G.sfx.applause)G.sfx.applause(o.k==='lo'?.3:.5,o.k==='lo'?2.2:3.4);if(o.k!=='lo'&&G.sfx.swell)G.sfx.swell(.3,2.6,880)}else if(o.k==='hi'&&G.sfx.boo)G.sfx.boo(1.8);else if(o.k==='mid'&&G.sfx.ooh)G.sfx.ooh(1,.35)}catch(e){}
 draw(live)}
function minLeft(sec){return Math.max(1,Math.ceil(sec/60))}
function html(live){
 const m=live.m,u=live.uT,t=st(live),off=(live.mgrCards||0)>=2,over=m.over,wait=m.t<t.next,dis=over||off||wait||t.n>=MAXK;
 const tm=m.team(u),h=m.half>=2?1:0,cwait=m.t<t.cnext,cdis=over||cwait||t.cn[h]>=2;
 const info=over?T('Leiknum er lokið.','The match is over.'):off?T('Þú situr uppi í stúku. Köllin ná ekki inn á völlinn.','You are sitting in the stand. Your shouts do not reach the pitch.'):t.n>=MAXK?T('Röddin er búin í dag.','Your voice is gone for today.'):wait?T(`Næsta kall eftir um ${minLeft(t.next-m.t)} mín.`,`Next shout in about ${minLeft(t.next-m.t)} min.`):T(`${MAXK-t.n} köll eftir. Áhrifin endast í um átta mínútur.`,`${MAXK-t.n} shouts left. The effect lasts about eight minutes.`);
 const cinfo=over?'':t.cn[h]>=2?T('Stúkan er búin að fá nóg af bendingum í þessum hálfleik.','The stand has had enough pointing for this half.'):cwait?T(`Gefðu stúkunni um ${minLeft(t.cnext-m.t)} mín.`,`Give the stand about ${minLeft(t.cnext-m.t)} min.`):T('Tvær tilraunir í hvorum hálfleik. Gengur betur á heimavelli og þegar vel gengur.','Two tries per half. Works better at home and when things are going well.');
 return `<div class="tl"><div class="tlTo"><span class="k">${T('Kalla til','Shout to')}</span><div class="tog" role="group" aria-label="${T('Kalla til','Shout to')}">${Object.keys(GRP).map(g=>`<button data-tl="to:${g}" aria-pressed="${t.to===g}">${esc(L(GRP[g]))}</button>`).join('')}</div>
  <select id="tlOne" aria-label="${T('Einn leikmaður','One player')}"><option value="">${T('Einn leikmaður…','One player…')}</option>${tm.map(o=>`<option value="${o.pl.id}" ${String(t.to)===String(o.pl.id)?'selected':''}>${esc(o.pos)} ${esc(G.sn(o.pl.n))}</option>`).join('')}</select></div>
  <div class="hbBtns tlBtns tl3">${TONES.map(k=>`<button data-tl="go:${k}" title="${esc(lbl(k)+'. '+L(KBAD[k]))}" ${dis?'disabled':''}><b>${esc(L(KSH[k]))}</b></button>`).join('')}</div>
  <ul class="tlHints small mut">${TONES.map(k=>`<li><b>${esc(L(KSH[k]))}:</b> ${T('gott','good')} ${esc(L(KHINT[k]))}</li>`).join('')}</ul>
  <div class="small mut" id="tlInfo">${esc(info)}</div>${t.msg?`<div class="small tkLine">${esc(t.msg)}</div>`:''}
  <h4 class="mvH">${T('Stúkan','The stand')}</h4>
  <div class="hbBtns tlBtns tl3">${STUKA.map((o,i)=>`<button data-tl="st:${i}" title="${esc(L(o.l))}" aria-label="${esc(L(o.l)+', '+L(o.r))}" ${cdis?'disabled':''}><b>${esc(L(o.s))}</b><small>${esc(L(o.r))}</small></button>`).join('')}</div>
  <div class="small mut">${esc(cinfo)}</div>${t.cmsg?`<div class="small tkLine">${esc(t.cmsg)}</div>`:''}</div>`}
function draw(live){const el=$('#lTouch');if(!el)return;const key=[live.m.over?1:0,live.mgrCards||0,st(live).to,st(live).n,st(live).cn.join(),Math.ceil(Math.max(0,st(live).next-live.m.t)/60),Math.ceil(Math.max(0,st(live).cnext-live.m.t)/60),live.m.half,live.m.team(live.uT).map(o=>o.pl.id).join(),G.lang].join('|');
 if(el.dataset.k===key)return;if(el.contains(document.activeElement)&&document.activeElement.tagName==='SELECT')return;el.dataset.k=key;el.innerHTML=html(live)}
G.touchHud=live=>{try{draw(live)}catch(e){console.error(e)}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-tl]');if(!b)return;const live=G.liveMatch&&G.liveMatch();if(!live)return;const [a,x]=b.dataset.tl.split(':');
 if(a==='to'){st(live).to=x;draw(live)}else if(a==='go')kalla(x);else if(a==='st')stuka(+x)});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='tlOne'){const live=G.liveMatch&&G.liveMatch();if(!live)return;st(live).to=e.target.value||'all';e.target.blur();draw(live)}});

// ================= Eftir leik =================
const POST={praise:['Hrósa hópnum','Praise the group'],crit:['Segja hvað vantaði','Say what was missing'],none:['Segja ekkert og fara í rútuna','Say nothing and get on the bus']};
const PTX={
 praise:{W:[['Hrósið fer vel í hópinn. Tónlistin í klefanum hækkar um tvö þrep.','The praise goes down well. The dressing-room music goes up two notches.']],L:[['Hrós eftir tap hljómar holt. Sumir þiggja það samt.','Praise after a defeat rings hollow. Some take it anyway.']],D:[['Menn taka hrósinu, með fyrirvara.','They accept the praise, with reservations.']]},
 crit:{W:[['Gagnrýni eftir sigur. Klefinn þagnar og einhver slekkur á tónlistinni.','Criticism after a win. The room goes quiet and someone turns the music off.']],L:[['Þú segir það sem þurfti að segja. Sumir horfa í gólfið, aðrir kinka kolli.','You say what needed saying. Some stare at the floor, others nod.']],D:[['Þú ferð yfir það sem vantaði. Taflan á veggnum fær líka sinn skerf.','You go through what was missing. The board on the wall gets its share too.']]},
 none:{W:[['Þú segir ekkert. Það er líka ræða.','You say nothing. That is a speech too.']],L:[['Þú segir ekkert og ferð í rútuna. Rútan segir heldur ekkert.','You say nothing and get on the bus. The bus says nothing either.']],D:[['Þú segir ekkert. Stigið talar fyrir sig, lágt.','You say nothing. The point speaks for itself, quietly.']]}};
function postTalk(k){
 const s=S(),r=s.lastMatch;if(!r||r.said||!POST[k])return;const u=r.home===s.user?0:1,gf=r.score[u],ga=r.score[1-u],res=gf>ga?'W':gf<ga?'L':'D';
 const list=[];
 if(k!=='none')for(const x of r.ratings[u]||[]){const p=s.players.find(q=>q.id===x.id);if(!p||p.c!==s.user)continue;
  const tone=k==='praise'?'enc':'dem',low=x.r<6.3,base=k==='praise'?(res==='W'?.55:res==='D'?.2:low?-.35:.05):(res==='L'?(low?.3:-.1):res==='D'?(low?.1:-.25):(low?0:-.5));
  const v=svar(p,tone,base,(r.f&&r.f.d||1)*19+5);list.push({p,v});skra(p,tone,v);
  if(Math.abs(v)>=UP)p.morale=cl((p.morale??60)+(v>0?2:-2)+(Math.abs(v)>.9?(v>0?1:-1):0),0,100)}
 const tx=PTX[k][res][0],a=orvar(list);
 r.said={k,is:tx[0],en:tx[1],a:a.txt};
 G.save();G.render()}
G.postTalkHtml=r=>{
 const s=S();if(!r||!s||s.net)return '';
 const d=r.said;
 return `<div class="ftCard ftTalk"><div class="k">${T('Í klefanum eftir leik','In the dressing room afterwards')}</div>${d?`<p class="hbSaid">${esc(is()?d.is:d.en)}</p>${d.a?`<div class="small tkLine">${esc(d.a)}</div>`:''}`
  :`<div class="hbBtns tkBtns">${Object.keys(POST).map(k=>`<button data-act="posttalk:${k}"><b>${esc(L(POST[k]))}</b></button>`).join('')}</div><div class="small mut">${T('Hefur áhrif á líðan þeirra sem spiluðu.','Affects the mood of those who played.')}</div>`}</div>`};
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const a=el.dataset.act;if(a.startsWith('pmtalk:'))preTalk(a.slice(7));else if(a.startsWith('posttalk:'))postTalk(a.slice(9))});

// ================= Á leikmannaspjaldinu: hvernig hann hefur tekið ræðum og köllum í þessum ferli =================
G.talkLog=p=>{const o=p&&p.tk;if(!o)return '';const parts=TONES.filter(k=>o[k]&&(o[k][0]||o[k][1])).map(k=>`${esc(lbl(k))} <span class="tkUp">▲ ${o[k][0]}</span> <span class="tkDn">▼ ${o[k][1]}</span>`);
 return parts.length?`<div class="small tkLog"><span class="mut">${T('Viðbrögð við ræðum og köllum','Reactions to talks and shouts')}:</span> ${parts.join(' · ')}</div>`:''};
})(globalThis.G=globalThis.G||{});
