// Leikdagur: fyrir leik, leikurinn í beinni (heill hermir) og samantekt.
(function(G){
'use strict';
const t=G.t,esc=G.esc,$=s=>document.querySelector(s),S=()=>G.S;
const {W:PW,H:PH,DT}=G.PITCH,M=4;
// Hraði: margfeldi af rauntíma. Í „Allur leikurinn“ er spilað hraðar en atvik eru sýnd hægt.
const SPEEDS=[['Slow',0],['Normal',1],['Fast',2],['Very fast',3]];
const RATE={full:[3,6,10,16],key:[1,1.6,2.5,4],mid:[1,1.6,2.5,4],high:[1,1.6,2.5,4]};
const RATE3={full:[1.5,4,8,14],key:[1,1.25,2.1,3.5],mid:[1,1.25,2.1,3.5],high:[1,1.25,2.1,3.5]};
const rateOf=()=>(is3d?RATE3:RATE)[view==='full'?'full':view][speed];
// 4.08: „Mörk og færi“ er sjálfgefið. „Öll atvik“ sýndu um 40 búta í leik (tæpar fjórar mínútur) og margir nýir gestir gáfust upp á fyrsta leik
const VIEWS=[['high','Highlights only'],['mid','Goals and chances'],['key','Key moments'],['full','Full match']];
const FF=240; // hraðspólun milli atvika (leiksekúndur á sekúndu)
const TAIL=Math.round(3.8/DT); // hve lengi leikurinn heldur áfram eftir atvik áður en spólað er (rammar)
let speed=+(()=>{try{return localStorage.vs2spd}catch{}})();if(!(speed>=0&&speed<=3))speed=1;
let view=(()=>{try{return localStorage.vs2view}catch{}})()||'mid';
let is3d=(()=>{try{const v=localStorage.vs2three;return v==null?!!(G.sjalfgefid3d&&G.sjalfgefid3d()):v==='1'}catch{}})()||false;if(!RATE[view])view='mid';
// hvaða atvik teljast með í hverjum ham
function qualifies(e,mode){
 if(mode==='full')return false;
 if(e.type==='goal'||e.type==='penalty'||e.type==='stimpingar'||(e.type==='card'&&e.card==='red'))return true;
 if(e.type==='shot')return mode==='key'||e.xg>=(mode==='mid'?.08:.2);
 // flottustu brellurnar fá að sjást í lykilaugnablikum í 3D, mest þrjár í leik
 if((mode==='key'||mode==='mid')&&e.type==='skill'&&e.tr){if(e._q==null)e._q=!!(is3d&&G.TR3&&G.TR3.fancy(e.tr)&&e.nx>56&&live&&(live.brl||0)<3&&(live.brl=(live.brl||0)+1));return e._q}
 if(mode==='key')return e.type==='card'||e.type==='motmaeli'||e.type==='injury'||e.type==='corner';
 return false
}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const cdist=(a,b)=>{const x=hex(a),y=hex(b);return x.reduce((s,v,i)=>s+(v-y[i])**2,0)};
function kitsFor(home,away){
 const st=c=>G.kitStyle?G.kitStyle(c):{pat:'plain',collar:0};
 const h={main:home.col[0],trim:home.col[1],...st(home)},a={main:away.col[0],trim:away.col[1],...st(away)};
 // liturinn eins og hann sést úr fjarlægð: röndóttar og tvískiptar treyjur blandast. Svarthvítar rendur gegn svarthvítum helmingum renna saman, þótt aðallitirnir séu ólíkir
 const sh=k=>({stripes:.5,hoops:.5,halves:.5,sash:.2,pinstripes:.15})[k.pat]||0,eff=k=>'#'+hex(k.main).map((v,i)=>Math.round(v*(1-sh(k))+hex(k.trim)[i]*sh(k)).toString(16).padStart(2,'0')).join('');
 const sep=(x,y)=>sh(x)<.4||cdist(y.main,x.main)>=9000&&cdist(y.main,x.trim)>=9000,ok=k=>{try{return cdist(h.main,k.main)>=22000&&cdist(eff(h),eff(k))>=13000&&sep(h,k)&&sep(k,h)}catch(e){return cdist(h.main,k.main)>=22000}};
 const P=(main,trim)=>({main,trim,pat:'plain',collar:st(away).collar}),ik=G.kitOf&&G.kitOf(away);
 return [h,[a,ik?{...ik.a,collar:st(away).collar}:P(away.alt[0],away.alt[1]),...(ik&&ik.b?[{...ik.b,collar:st(away).collar}]:[]),P('#f8fafc','#0f172a'),P('#0f172a','#f8fafc'),P('#facc15','#0f172a'),P('#ea580c','#ffffff'),P('#0ea5e9','#ffffff')].find(ok)||(cdist(h.main,a.main)>=22000?a:P('#f8fafc','#0f172a'))]
}
// markverðir: hvor í sínum lit og ekki gulur (sami litur og gula spjaldið)
// símar byrja í tvívídd; sá sem hefur ekki valið sjálfur fær þrívíddina boðna á vellinum
const syna3d=()=>{try{if(is3d||localStorage.vs2three!=null||!matchMedia('(pointer:coarse)').matches)return false;const g=document.createElement('canvas').getContext('webgl2');if(!g)return false;const l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext();return true}catch(e){return false}};
const gkCol=(kits)=>{const pool=['#22d3ee','#f97316','#111827','#a3e635','#e879f9','#facc15'],out=[];for(const k of kits){const c=pool.find(c=>kits.every(q=>cdist(q.main,c)>15000)&&!out.includes(c))||pool[out.length];out.push(c)}return out};

// ---- Fyrir leik ----
function pressCard(f){
 if(!G.pressFor)return '';if(f.pc)return `<div class="small mut" style="margin:8px 0">${t('Press conference done.')}</div>`;const pc=G.pressFor(f);if(!pc){const n=G.pressNone?G.pressNone(f):'';return n?`<div class="small mut pcNone" style="margin:10px 0">${esc(n)}</div>`:''}
 const B=(k,d)=>`<button data-act="pc:${k}">${esc(pc.lb?pc.lb[k][G.lang==='is'?'is':'en']:t(d))}</button>`;
 return `<div class="card" style="box-shadow:none;background:var(--soft);margin:10px 0"><div class="k">${t('Press conference')}${pc.rival?' · '+t('Derby'):''}${pc.by?' · '+esc(pc.by)+', '+(G.lang==='is'?'Hliðarlínan':'The Touchline'):''}</div><p style="margin:6px 0 10px">${esc(pc.q)}</p><div class="row">${B('dig','Fire back')}${B('praise','Praise them')}${B('calm','Keep it calm')}</div></div>`
}
// ---- Þreyttir menn í byrjunarliðinu ----
const eff=(p,pos)=>G.ratingIn(p,pos)*(.62+.38*(p.cond??100)/100); // sama formúla og vélin notar
const tired=c=>{const sh=G.shapeOf(c);return c.lineup.xi.map((id,i)=>({p:S().players.find(x=>x.id===id),pos:sh[i][0],i})).filter(x=>x.p&&x.pos!=='GK'&&(x.p.cond??100)<90)};
const freshFor=(c,x,taken)=>G.squad(c.id).filter(p=>!c.lineup.xi.includes(p.id)&&!taken.has(p.id)&&!p.inj&&!p.ban&&!(p.intl>S().day)&&p.pos!=='GK'&&(p.cond??100)>=95).map(p=>[p,eff(p,x.pos)]).sort((a,b)=>b[1]-a[1])[0];
const restPlan=c=>{const tk=new Set(),out=[];for(const x of tired(c).sort((a,b)=>a.p.cond-b.p.cond)){const f=freshFor(c,x,tk);if(f&&f[1]>=eff(x.p,x.pos)-2.5){tk.add(f[0].id);out.push({...x,n:f[0]})}}return out};
function tiredHtml(c){
 const L=tired(c);if(!L.length)return '';const isl=G.lang==='is',pl=restPlan(c),nm=L.slice().sort((a,b)=>a.p.cond-b.p.cond).slice(0,4).map(x=>`${esc(G.sn(x.p.n))} ${Math.round(x.p.cond)}%`).join(', ')+(L.length>4?'…':'');
 return `<div class="banner warn pmTired"><span>${isl?`${L.length===1?'Einn í byrjunarliðinu er':L.length+' í byrjunarliðinu eru'} ekki búnir að jafna sig: ${nm}.`.replace('Einn í byrjunarliðinu er ekki búnir','Einn í byrjunarliðinu er ekki búinn'):`${L.length===1?'One starter has':L.length+' starters have'} not recovered: ${nm}.`} ${pl.length?(isl?`Ferskir menn sem eru næstum jafn góðir: ${pl.map(x=>esc(G.sn(x.n.n))).join(', ')}.`:`Fresh players who are nearly as good: ${pl.map(x=>esc(G.sn(x.n.n))).join(', ')}.`):(isl?'Enginn á bekknum er nógu góður til að leysa þá af.':'Nobody on the bench is good enough to replace them.')}</span>${pl.length?` <button class="small" data-act="mrest">${isl?'Hvíla þreytta':'Rest them'}</button>`:''}</div>`}
G.restTired=()=>{const c=S().clubs[S().user],pl=restPlan(c),L=c.lineup;for(const x of pl){L.xi[x.i]=x.n.id;const b=L.bench.indexOf(x.n.id);if(b>=0)L.bench[b]=x.p.id;else if(L.bench.length<7)L.bench.push(x.p.id)}return pl};
G.prematch=()=>{
 const s=S(),f=G.todayUserFixture();if(!f){G.UI.view='home';return ''}
 if(live&&live.f===f){setTimeout(G.returnToMatch);return ''}
 const H=s.clubs[f.h],A=s.clubs[f.a],mine=s.clubs[s.user],opp=f.h===s.user?A:H;
 G.prepareOpponent(opp);G.autoLineupIfNeeded();
 if(is3d&&G.R3)setTimeout(()=>G.R3.load(),50); // 3D og leikmannalíkön hlaðin á meðan þú lest fyrir leik
 // er betra lið í boði? (t.d. leikmaður kominn úr meiðslum sem situr enn utan hóps)
 const xiSum=c=>{const sh=G.shapeOf(c);return G.sum(c.lineup.xi.map((id,i)=>{const p=s.players.find(x=>x.id===id);return p?G.ratingIn(p,sh[i][0]):0}))};
 let better=0;if(!mine.autoXI){const keep=JSON.parse(JSON.stringify(mine.lineup)),cur=xiSum(mine);G.autoLineup(mine);better=xiSum(mine)-cur;mine.lineup=keep}
 const list=c=>c.lineup.xi.map((id,i)=>{const p=s.players.find(x=>x.id===id);if(!p)return `<tr><td><span class="pos">${G.shapeOf(c)[i][0]}</span></td><td class="mut">—</td><td></td></tr>`;return `<tr><td><span class="pos ${G.POS_GROUP[G.shapeOf(c)[i][0]]}">${G.shapeOf(c)[i][0]}</span></td><td>${esc(p.n)}</td><td class="n">${G.ratingIn(p,G.shapeOf(c)[i][0])}</td></tr>`}).join('');
 const lg=G.leagueOf(mine),pos=id=>{const l=G.leagueOf(s.clubs[id]);return l?G.standings(l).findIndex(r=>r.id===id)+1:''};
 // staðreyndir fyrir leik: gengi, stuðlar, lykilmenn og fjarverandi
 const formOf=id=>{const l=G.leagueOf(s.clubs[id]);const r=l&&l.table[id];return (r&&r.form||'').slice(-5)};
 const pill=ch=>`<span class="fpill ${ch}">${t(ch==='W'?'W':ch==='L'?'L':'D')}</span>`;
 const sH=G.clubStrength(H.id),sA=G.clubStrength(A.id),dd=(sH-sA)/6+(f.neutral?0:.32);
 const pD=G.clamp(.29-Math.abs(dd)*.045,.14,.3),pH=(1-pD)/(1+Math.exp(-dd*1.1)),pA=1-pD-pH,nrm=1,odd=x=>(1/(x/nrm)*.93).toFixed(2).replace('.',G.lang==='is'?',':'.');
 const key=c=>{const ps=c.lineup.xi.map(id=>s.players.find(x=>x.id===id)).filter(Boolean);return ps.sort((a,b)=>((b.st&&b.st.apps>2?b.st.rt/b.st.apps:6.5)*8+G.caOf(b))-((a.st&&a.st.apps>2?a.st.rt/a.st.apps:6.5)*8+G.caOf(a)))[0]};
 const keyTxt=c=>{const p=key(c);if(!p)return '';const st=p.st||{};return `<b>${esc(p.n)}</b> <span class="small mut">${p.pos}${st.apps?' · '+st.g+' '+G.goalsW(st.g)+' · '+G.dec(st.rt/st.apps,2):''}</span>`};
 const out=c=>G.squad(c.id).filter(p=>p.inj||p.ban||(p.intl>s.day)).sort((a,b)=>G.caOf(b)-G.caOf(a)).slice(0,4).map(p=>`${esc(G.sn(p.n))} <span class="small mut">(${p.inj?t('injured'):p.ban?t('suspended'):t('national team')})</span>`).join(', ')||`<span class="mut">${t('None')}</span>`;
 const meet=[...(G.leagueOf(H)?G.leagueOf(H).fixtures:[]),...(s.cups||[]).flatMap(c=>c.rounds.flatMap(r=>r.ties||[]))].filter(x=>x.hg!=null&&((x.h===H.id&&x.a===A.id)||(x.h===A.id&&x.a===H.id))).slice(-3);
 const wx=G.weatherFor?G.weatherFor(f,H.country):null;
 const info=`${f.cup?esc(G.cupName(G.cupOf(f)))+' · '+esc(G.roundName(G.cupOf(f),f.ri)):esc(lg.name)+' · '+t('Round {n}',{n:f.r})}${G.groundOf&&!f.neutral&&(v=>v?' · '+esc(v.n)+(v.st?', '+esc(v.st):''):'')(G.groundOf(s.clubs[f.h]))||''}${G.attendanceFor?' · '+t('Expected crowd')+': ~'+(Math.round(G.attendanceFor(f).att/100)*100).toLocaleString('de-DE'):''}`;
 const facts=`<div class="pmFacts">
  <div class="pmF"><span class="k">${t('Form')}</span><div class="row sp"><span>${esc(H.name)}</span><span>${[...formOf(H.id)].map(pill).join('')||'—'}</span></div><div class="row sp"><span>${esc(A.name)}</span><span>${[...formOf(A.id)].map(pill).join('')||'—'}</span></div></div>
  <div class="pmF"><span class="k">${t('Odds')} · ${t('Valli\'s Betting Shed')}</span><div class="odds"><div><small>1</small><b>${odd(pH)}</b></div><div><small>X</small><b>${odd(pD)}</b></div><div><small>2</small><b>${odd(pA)}</b></div></div><div class="small mut">${pH>pA+.12?t('{club} are favourites.',{club:H.name}):pA>pH+.12?t('{club} are favourites.',{club:A.name}):t('Too close to call.')}</div></div>
  <div class="pmF"><span class="k">${t('Key players')}</span><div>${keyTxt(H)}</div><div>${keyTxt(A)}</div></div>
  <div class="pmF"><span class="k">${t('Missing')}</span><div class="small">${esc(H.name)}: ${out(H)}</div><div class="small">${esc(A.name)}: ${out(A)}</div>${meet.length?`<div class="small mut" style="margin-top:4px">${t('Earlier this season')}: ${meet.map(x=>esc(s.clubs[x.h].name.split(' ')[0])+' '+x.hg+'–'+x.ag+' '+esc(s.clubs[x.a].name.split(' ')[0])).join(', ')}</div>`:''}</div>
 </div>`;
 const acts=`<div class="row pmActs"><button data-act="nav:tactics">${t('Change tactics')}</button><span style="flex:1"></span><button data-act="mquick">${t('Quick result')}</button>${G.hljTakki?G.hljTakki('pmHlj'):''}<span class="pmWatchIn">${t('Watch in')} <span class="tog" role="group" aria-label="${t('Broadcast camera')}"><button data-act="m3d:0" aria-pressed="${!is3d}">2D</button><button data-act="m3d:1" aria-pressed="${is3d}">3D</button></span></span><button class="pri pmWatch" data-act="mwatch">${t('Watch the match')}</button></div>`;
 return `<div class="card pm"><div class="k">${G.fmtDate(s.day,{weekday:'long',day:'numeric',month:'long'})} · ${info}</div>
 ${G.nextBoardHtml?G.nextBoardHtml(f):''}
 ${(()=>{const [kh,ka]=kitsFor(H,A),vc=c=>cdist(c,G.theme==='light'||!document.documentElement.classList.contains('dark')?'#ffffff':'#0C281F')<9000?'#94a3b8':c,pc=x=>Math.round(x*100);
  return `<div class="pmProb" aria-label="${t('Win probability')}"><div class="lbl"><span><b>${pc(pH)}%</b>${esc(H.name)}</span><span><b>${pc(pD)}%</b>${t('Draw')}</span><span><b>${pc(pA)}%</b>${esc(A.name)}</span></div><div class="bar3"><i style="width:${pc(pH)}%;background:${vc(kh.main)}"></i><i style="width:${pc(pD)}%;background:var(--mut);opacity:.5"></i><i style="width:${pc(pA)}%;background:${vc(ka.main)}"></i></div></div>`})()}
 ${acts}
 ${facts}
 ${tiredHtml(mine)}${better>=12?`<div class="banner warn">${t('Your assistant thinks a stronger team is available (+{n} rating points). Press Best XI or tick "Assistant picks the team" under Tactics.',{n:Math.round(better)})} <button class="small" data-act="bestxi">${t('Best XI')}</button></div>`:''}
 <div class="grid g2"><div><h3>${esc(H.name)} · ${H.formation} <span class="small mut">${t('Strength')} ${Math.round(sH)}</span></h3><table>${list(H)}</table></div><div><h3>${esc(A.name)} · ${A.formation} <span class="small mut">${t('Strength')} ${Math.round(sA)}</span></h3><table>${list(A)}</table></div></div>
 ${pressCard(f)}${G.talkCard?G.talkCard(f):''}${acts}</div>`
};

// ---- Í beinni ----
let live=null;
// Hver leikur fær fast slembifræ út frá leiknum sjálfum: sama uppstilling gefur sömu úrslit,
// svo það þýðir ekkert að fara út og byrja aftur til að fá betri úrslit.
function matchSeed(f){const s=S();let h=(s.seed0||987654321)^Math.imul((f.d??0)+1,2654435761)^Math.imul(f.h+7,40503)^Math.imul(f.a+13,9973);return (h>>>0)||1}
function newMatch(f){
 const s=S(),H=s.clubs[f.h],A=s.clubs[f.a];G.autoLineupIfNeeded();
 const keep=G.rngState();G.seedRng(matchSeed(f));
 const wx=G.weatherFor?G.weatherFor(f,H.country):null,att=G.attendanceFor?G.attendanceFor(f):null;
 const m=new G.Match(H,A,{user:f.h===s.user?0:1,wx:G.weatherFx?G.weatherFx(wx):null,neutral:!!f.neutral});m.wxInfo=wx;m.att=att;if(s.mom&&G.MOM)G.MOM.apply(m,G.SCEN.def(s.mom.id));if(att)H._attOverride=att.raw??att.att;if(f.pcBoost)m.boost[f.h===s.user?0:1]*=f.pcBoost;if(f.pcOpp)m.boost[f.h===s.user?1:0]*=f.pcOpp;if(G.talkApply)G.talkApply(m,f,f.h===s.user?0:1);m._keep=keep;try{m.fun=G.funnyPlan?G.funnyPlan(f,m):null}catch(e){m.fun=null}return m
}
// nafnlaus talning: hve langt er horft (hvert þrep mest einu sinni í hverjum leik)
function telur(k){const d=live.taldi||(live.taldi={});if(d[k])return;d[k]=1;if(G.telja)G.telja(k)}
// „Mörk og færi“: líði sjö mínútur án þess að neitt sjáist er næsta skot eða horn sýnt líka, svo hálfleikur hverfi aldrei allur í hraðspólun
const rolegt=e=>view==='mid'&&e.t-(live.sidT||0)>420&&(e.type==='shot'||e.type==='corner');
function hlusta(m){
 m.on(e=>{const k=live.fr.length,kq=k+(e.type==='stimpingar'||e.type==='motmaeli'?6:e.eftir?7:0);live.q.push({e,k:kq});if(G.M3)G.M3.ev(live,e,kq);if(e.type==='card'&&e.card==='red')(live.ut||(live.ut={}))[m.p.findIndex(o=>o.pl.id===e.by)]=kq;if(e.type==='penalty'){live.penAt=k;live.penUntil=k+Math.round(18/DT)}if(qualifies(e,view)||rolegt(e)){live.sidT=e.t;live.hit=live.hit<0?k:Math.min(live.hit,k)}});
}
function startMatch(watch){
 const s=S(),f=G.todayUserFixture();if(!f)return;try{localStorage.vs2last=watch?'w':'q'}catch(e){}
 if(live&&live.f===f){G.returnToMatch();return}
 if(G.telja)G.telja('start');
 const H=s.clubs[f.h],A=s.clubs[f.a];
 const m=newMatch(f);
 if(!watch){m.autoUser=true;m.simulate();finish(f,m);return}
 try{m.assist=localStorage.vs2assist!=='0'}catch(e){m.assist=true}
 // leikurinn er hafinn: ef síðan lokast eða endurhleðst klárast hann sjálfkrafa með sömu úrslitum
 s.inMatch={day:f.d,h:f.h,a:f.a};G.save();
 G.UI.view='match';G.render();
 const kits=kitsFor(H,A);if(G.merki){kits[0].bdg=G.merki(H,96);kits[1].bdg=G.merki(A,96)}
 live={m,f,kits,gk:gkCol(kits),last:performance.now(),paused:false,feed:[],flash:null,momentum:Array(19).fill(0),uT:f.h===s.user?0:1,
  fr:[],pos:0,q:[],phase:view==='full'?'play':'ff',clipEnd:0,floor:0,hit:-1};
 record();
 hlusta(m);
 $('#main').innerHTML=liveHtml(H,A);
 if(G.commentary){G.commentaryReset&&G.commentaryReset();const mf=G.MOM&&G.MOM.feed?G.MOM.feed(m):null;if(mf){live.feed.unshift(feedLi('card kick',mf.min+'′ '+mf.head,mf.txt));const el=$('#lFeed');if(el)el.innerHTML=live.feed.join('')}const c0=mf?null:G.commentary('kickoff',{});if(c0){live.feed.unshift(feedLi('card kick','1′ '+t('Kick-off'),c0));const el=$('#lFeed');if(el)el.innerHTML=live.feed.join('')}}
 if(G.Mood)G.Mood.start(live,f);
 bindLive();resize();requestAnimationFrame(loop);if(is3d&&G.R3)G.R3.load();telur('horfa');if(is3d)telur('d3');
 if(G.sfx)G.sfx.start(m.att?m.att.fill:.6);live.t00=performance.now();
 {const b=$('#lSnd');if(b){b.onclick=()=>G.hljSkipta?G.hljSkipta():G.sfx.toggle();if(G.hljSyna)G.hljSyna()}}
}
function liveInfo(){const m=live.m,w=m.wxInfo,a=m.att,v=G.groundOf&&!live.f.neutral?G.groundOf(S().clubs[live.f.h]):null;return [v?v.n:'',w?G.weatherText(w):'',a?t('Crowd')+': '+a.att.toLocaleString('de-DE'):''].filter(Boolean).join(' · ')}
// Sjónvarpslegur skorborði, völlurinn sem „svið“ (hálfleikur/skiptingar/lykilaugnablik birtast yfir honum í tölvu),
// stjórnstika sem sést alltaf og flipar fyrir atvik, tölfræði og liðið.
const ICO={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
 snd:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
 skip:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v14l9-7zM14 5v14l9-7z"/></svg>',
 big:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v2H6v5H4zM13 4h7v7h-2V6h-5zM4 13h2v5h5v2H4zM18 13h2v7h-7v-2h5z"/></svg>',
 whistle:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="14" r="6"/><path d="M12 9h10v4h-7"/></svg>',
 sub:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v12H4l5 5 5-5h-3V4zM17 20V8h3l-5-5-5 5h3v12z" transform="scale(.9) translate(1.3 1.3)"/></svg>'};
const tvName=c=>esc(c.short||c.name.replace(/[^A-Za-zÀ-ÿÁÐÉÍÓÚÝÞÆÖáðéíóúýþæö]/g,'').slice(0,3).toUpperCase());
function liveHtml(H,A){
 const k=live&&live.kits||kitsFor(H,A),dk=document.documentElement.classList.contains('dark'),col=c=>cdist(c,dk?'#123629':'#ffffff')<(dk?9000:6000)?'#94a3b8':c;
 return `<div class="mv${live&&live.paused?' isPaused':''}" id="mvRoot" style="--ka:${col(k[0].main)};--kb:${col(k[1].main)}"><div class="mvMain">
 <div class="mvScreen">
 <div class="tvBar" role="group" aria-label="${t('Score')}">
  <div class="tvT">${G.crest(H,26)}<b class="tvFull">${esc(H.name)}</b><b class="tvAb">${tvName(H)}</b></div>
  <div class="tvSc" id="lScore">0 – 0</div>
  <div class="tvT tvA"><b class="tvFull">${esc(A.name)}</b><b class="tvAb">${tvName(A)}</b>${G.crest(A,26)}</div>
  <div class="tvClk"><span class="mvClock live" id="lClock">0′</span></div>
 </div>
 <div class="tvSub"><small id="lgA"></small><span class="tvInfo">${esc(liveInfo())}</span><small id="lgB"></small></div>
 <div class="mvStage"><div class="mvPitch"><canvas id="lPitch" aria-label="${t('Live match')}"></canvas>${syna3d()?`<button type="button" id="l3dT" class="mv3dT">${G.lang==='is'?'Sjá leikinn í 3D':'Watch in 3D'}</button>`:''}<div class="camZ" id="lCamZ" ${is3d?'':'hidden'}><button type="button" data-cz="1" aria-label="${t('Move the camera closer')}" title="${t('Move the camera closer')}">+</button><button type="button" data-cz="-1" aria-label="${t('Move the camera further away')}" title="${t('Move the camera further away')}">−</button></div></div><div class="card mvSubs" id="lSubs" hidden></div></div>
 </div>
 <div class="mvCtl" role="toolbar" aria-label="${t('Match controls')}">
  <div class="mvGrp"><button id="lPause" class="mvPlay">${t('Pause')}</button>
  <div class="tog mvSeg" role="group" aria-label="${t('Broadcast camera')}"><button id="l2d" aria-pressed="${!is3d}">2D</button><button id="l3d" aria-pressed="${is3d}" title="${t('Broadcast camera')}">3D</button></div>
  <button id="lSnd" class="mvIco" aria-pressed="${G.sfx&&G.sfx.on}" title="${t('Sound')}" aria-label="${t('Sound')}">${ICO.snd}<span class="mvLbl">${t('Sound')}</span></button></div>
  <div class="tog mvSpd" role="group" aria-label="${t('Match speed')}">${SPEEDS.map(([n,v])=>`<button data-sp="${v}" aria-pressed="${v===speed}" title="${t(n)}"><span class="spL">${t(n)}</span><span class="spS">${'›'.repeat(v+1)}</span></button>`).join('')}</div>
  <label class="mvSel"><span>${t('View')}</span><select id="lView" aria-label="${t('View')}">${VIEWS.map(([k,n])=>`<option value="${k}" ${k===view?'selected':''}>${t(n)}</option>`).join('')}</select></label>
  <label class="mvSel"><span>${t('Mentality')}</span><select id="lStyle" aria-label="${t('Mentality')}"><option value="-1">${t('Defensive')}</option><option value="0">${t('Balanced')}</option><option value="1">${t('Attacking')}</option></select></label>
  <button id="lSubBtn" class="mvIco">${ICO.sub}<span class="mvLbl">${t('Substitutions')}</span></button>
  <button id="lRef" class="mvIco" title="${t('Argue with the referee')}">${ICO.whistle}<span class="mvLbl">${t('Argue with the referee')}</span></button>
  <span class="mvFlex"></span><button id="lBig" class="mvIco" aria-pressed="false">${ICO.big}<span class="mvLbl"></span></button><button id="lSkip" class="mvIco ghost" title="${t('Skip to result')}">${ICO.skip}<span class="mvLbl">${t('Skip to result')}</span></button>
 </div></div>
 <aside class="mvSide">
  <div class="card mvMini" id="lMini"></div>
  <div class="card mvLive" id="lLive" hidden></div>
  <div class="mvTabs" role="tablist">${[['ev','Events'],['st','Statistics'],['pl','Team'],['tl','Shouts']].map(([k,n],i)=>`<button role="tab" data-mt="${k}" aria-selected="${(live&&live.tab||'ev')===k}">${t(n)}</button>`).join('')}</div>
  <div class="card mvPane" data-pane="ev"><ul class="feed" id="lFeed"></ul></div>
  <div class="card mvPane" data-pane="st"><div id="lStats"></div><h4 class="mvH">${t('Match momentum')}</h4><canvas id="lMom" height="64" style="width:100%;height:64px"></canvas></div>
  <div class="card mvPane" data-pane="pl"><div id="lRatings"></div><button class="pri mvSubGo" data-msub="1">${ICO.sub} ${t('Make a substitution')}</button></div>
  <div class="card mvPane" data-pane="tl"><div id="lTouch"></div></div>
 </aside></div>`
}
function setTab(k){if(live)live.tab=k;document.querySelectorAll('[data-mt]').forEach(b=>b.setAttribute('aria-selected',b.dataset.mt===k));document.querySelectorAll('.mvPane').forEach(p=>p.classList.toggle('on',p.dataset.pane===k));if(live)live._h=0;if(k==='tl'&&live&&G.touchHud)G.touchHud(live)}
// ein lína í atvikalistanum: mínúta sem merki til vinstri, texti og lýsing
function feedLi(cls,txt,com){const mm=/^(\d+(?:\+\d+)?′)\s+(?:·\s*)?([\s\S]*)$/.exec(txt);return `<li class="${cls}"><b class="fm">${mm?esc(mm[1]):''}</b><span class="fx">${esc(mm?mm[2]:txt)}</span>${com?`<i class="com">${esc(com)}</i>`:''}</li>`}
function pauseLive(){if(!live||live.paused)return;live.paused=true;const pb=$('#lPause');if(pb)pb.textContent=t('Resume');subsPanel()}
function bindLive(){
 const m=live.m;
 $('#lPause').onclick=()=>{if(live.paused)resumeLive();else pauseLive()};
 $('#lPause').textContent=live.paused?t('Resume'):t('Pause');
 const set3d=v=>{if(v===is3d)return;is3d=v;if(v)telur('d3');if(is3d&&G.R3)G.R3.load();if(!is3d&&live.r3){live.r3.dispose();live.r3=null}try{localStorage.vs2three=is3d?'1':'0'}catch{}$('#l3d').setAttribute('aria-pressed',is3d);$('#l2d').setAttribute('aria-pressed',!is3d);live.cam=null;const z=$('#lCamZ');if(z)z.hidden=!is3d};
 const cz=$('#lCamZ');if(cz){const mark=r=>{for(const b of cz.querySelectorAll('button'))b.disabled=+b.dataset.cz>0?r.max:r.min};mark(G.M3.zoomBy(0));cz.onclick=e=>{const b=e.target.closest('[data-cz]');if(!b)return;e.stopPropagation();mark(G.M3.zoomBy(+b.dataset.cz))}}
 $('#l3d').onclick=()=>set3d(true);$('#l2d').onclick=()=>set3d(false);{const b=$('#l3dT');if(b)b.onclick=()=>{b.remove();set3d(true)}}
 for(const b of document.querySelectorAll('[data-mt]'))b.onclick=()=>setTab(b.dataset.mt);setTab(live.tab||'ev');
 const sb=()=>{pauseLive();const el=$('#lSubs');if(el&&!el.hidden&&el.scrollIntoView&&innerWidth<=980)el.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
 $('#lRatings').onclick=e=>{const r=e.target.closest('[data-psub]');if(!r||!live)return;G.subsSelect(live,+r.dataset.psub);if(live.paused)subsPanel();else sb()};
 $('#lSubBtn').onclick=sb;for(const b of document.querySelectorAll('[data-msub]'))b.onclick=sb;
 $('#lView').onchange=e=>{view=e.target.value;try{localStorage.vs2view=view}catch{}live.hit=-1;if(view==='full')live.phase='play';else if(live.phase==='play')live.phase='ff'};
 document.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{speed=+b.dataset.sp;try{localStorage.vs2spd=speed}catch{}document.querySelectorAll('[data-sp]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
 $('#lStyle').value=String(m.style[live.uT]);$('#lStyle').onchange=e=>{m.style[live.uT]=+e.target.value};
 {const b=$('#lBig');if(b&&G.Mood){const u=v=>{const on=G.Mood.big(v);b.setAttribute('aria-pressed',on);b.querySelector('.mvLbl').textContent=on?t('Smaller picture'):t('Big picture');b.title=b.textContent;resize()};u();b.onclick=()=>u(b.getAttribute('aria-pressed')!=='true')}}
 $('#lRef').onclick=argueRef;if(live.mgrCards>=2){$('#lRef').disabled=true;$('#lStyle').disabled=true}
 $('#lSkip').onclick=()=>{m.autoUser=true;live.skp=1;if(live.celeb&&live.celeb.rifr)live.celeb=null;while(!m.over)simStep();live.pos=live.fr.length-1;live.phase='play'};
}
// rifrildi við dómarann
const REF_LINES={
 nothing:[['The referee turns his back on you.','Dómarinn snýr baki í þig.'],['The fourth official nods politely and ignores everything.','Fjórði dómarinn kinkar kolli kurteislega og hunsar allt.'],['The referee points at his ears: he cannot hear you over the crowd.','Dómarinn bendir á eyrun: hann heyrir ekki í þér fyrir öskrunum.']],
 fire:[['The players saw that. They look fired up.','Leikmennirnir sáu þetta. Þeir eru komnir í gírinn.'],['The crowd roars behind you. Your team lifts.','Stúkan öskrar með þér og liðið rís upp.']],
 even:[['The referee seems a little softer on your players now.','Dómarinn virðist aðeins mildari við þína menn núna.']],
 backfire:[['The referee is annoyed. Every 50-50 call seems to go against you now.','Dómarinn er pirraður. Nú virðast öll vafaatriði falla gegn ykkur.'],['Your players look distracted by all the shouting.','Leikmennirnir virðast truflaðir af öllum hávaðanum.']],
 yellow:[['The referee walks over and shows YOU a yellow card.','Dómarinn gengur að þér og gefur ÞÉR gult spjald.'],['Yellow card for the manager! The fourth official had enough.','Gult spjald á stjórann! Fjórði dómarinn fékk nóg.']],
 red:[['RED CARD! You are sent to the stands. Your assistant takes over.','RAUTT SPJALD! Þú ert sendur upp í stúku og aðstoðarþjálfarinn tekur við.']]
};
// hálfleiksræða: áhrifin fara eftir stöðunni og hvernig skilaboðin falla í hópinn
const TALK_LBL={encourage:'Encourage',demand:'Demand more',calm:'Keep calm'};
function teamTalk(k){const m=live.m,u=live.uT;if(live.talk)return;const d=m.score[u]-m.score[1-u],v=Math.sin(((live.f.d||7)+(live.f.h||0)*3)*91.7+d*13+k.length*7)*43758.5,r=v-Math.floor(v);
 const sq=G.squad(S().user),mor=sq.length?sq.reduce((a,p)=>a+(p.morale||60),0)/sq.length:60,r2=(r*7.31)%1;
 const T={encourage:d<0?(mor<45&&r2<.5?[0,0]:[.015,.01]):d===0?(r2<.25?[0,0]:[.01,.01]):[.005,.005],demand:d<0?(r<(mor>=65?.65:.45)?[.025,.025]:[-.01,-.01]):d===0?(r<.5?[.012,.012]:[-.005,-.005]):[-.01,-.01],calm:d>0?(r2<.25?[-.006,-.006]:[.015,.015]):d===0?[.005,.005]:[-.005,-.005]}[k][0];
 m.boost[u]*=1+T;const good=T>0;live.talkA=G.talkHalf?G.talkHalf(live,k,T):'';
 live.talk=T===0?t('The players nod politely. Hard to tell if anyone was listening.'):k==='calm'&&!good&&d>0?t('Maybe too calm. The players look like they are already in the shower.'):good?(T>=.015?t('The players respond well. They look sharper.'):t('The message gets through.')):t('That did not land well. Some players look frustrated.')}
function argueRef(){
 const m=live.m,u=live.uT,s=S(),now=live.fr.length?live.fr[Math.floor(live.pos)].t:0;
 if(live.mgrCards>=2)return;if(live.lastArgue!=null&&now-live.lastArgue<600){G.toast(t('Give it a few minutes before you go again.'));return}
 live.lastArgue=now;
 // fast slembitala út frá leiknum og mínútunni (sama staða = sama niðurstaða), og rifrildi getur líka snúist gegn þér
 const hs=x=>{const v=Math.sin(x*12.9898+(m.seed||live.seed||7)*78.233)*43758.5453;return v-Math.floor(v)},r=hs(now+1),pick=a=>{const x=a[Math.floor(hs(now+2)*a.length)];return G.lang==='is'?x[1]:x[0]};
 const yellowP=.2+(live.mgrCards?.12:0);let kind;
 if(r<yellowP)kind=live.mgrCards?'red':'yellow';else if(r<yellowP+.2)kind='fire';else if(r<yellowP+.3)kind='even';else if(r<yellowP+.5)kind='backfire';else kind='nothing';
 const min=Math.floor(now/60)+1;let msg=pick(REF_LINES[kind]);
 if(kind==='fire'){m.boost[u]*=1.025;if(G.sfx)G.sfx.swell(.3,2.2,850)}
 if(kind==='even'){m.boost[u]*=1.01}
 if(kind==='backfire'){m.boost[u]*=.985}
 if(kind==='yellow'){live.mgrCards=1;m.boost[u]*=.99;const club=s.clubs[s.user];club.bal-=Math.round(G.tierEconomy(club.country,club.tier).ticket*120);if(G.sfx)G.sfx.swell(.2,1.6,700)}
 if(kind==='red'){live.mgrCards=2;if(G.sfx)G.sfx.swell(.35,2.5,700);m.boost[u]*=.985;const b=$('#lRef');if(b)b.disabled=true;const st=$('#lStyle');if(st)st.disabled=true;
  const club=s.clubs[s.user];club.bal-=Math.round(G.tierEconomy(club.country,club.tier).ticket*400);club.conf=Math.max(0,(club.conf||50)-3);s.mgrSentOff=(s.mgrSentOff||0)+1;if(G.achUnlock)G.achUnlock('sentoff');
  if(G.media)G.media({kind:'news',pic:'press',outlet:G.lang==='is'?'Hliðarlínan':'The Touchline',author:G.lang==='is'?'Fréttastofa':'Newsdesk',role:'',title:G.lang==='is'?'Stjórinn rekinn upp í stúku':'Manager sent to the stands',body:G.lang==='is'?`${s.manager.name||'Stjórinn'} missti stjórn á skapi sínu og var rekinn upp í stúku. Hann á yfir höfði sér sekt.`:`${s.manager.name||'The manager'} lost his temper and was sent to the stands. A fine is expected.`})}
 if(kind==='yellow'||kind==='red'){live.flash={text:kind==='red'?t('Red card'):t('Yellow card'),sub:G.lang==='is'?'Á stjórann!':'For the manager!',col:kind==='red'?'#dc2626':'#eab308',until:performance.now()+1800}}
 live.feed.unshift(feedLi(kind==='red'?'red mgr':kind==='yellow'?'card mgr':'fun mgr',min+'′ '+msg));const el=$('#lFeed');if(el)el.innerHTML=live.feed.join('');
 G.toast(msg);
}
function resumeLive(){const hl=live.halfBreak;live.paused=false;live.halfBreak=false;live.injPause=false;if(hl&&G.leikGeyma)G.leikGeyma(live,true);if(live.aftur){live.aftur=0;if(G.sfx)G.sfx.start(live.m.att?live.m.att.fill:.6)}live.last=performance.now();const pb=$('#lPause');if(pb)pb.textContent=t('Pause');if(live.radad){live.radad=0;live.feed.unshift(feedLi('card',(Math.min(live.m.half===1?45:90,Math.floor(live.m.t/60)+1))+'′ '+(G.lang==='is'?'Þú breyttir uppstillingunni.':'You changed the line-up.')));const el=$('#lFeed');if(el)el.innerHTML=live.feed.join('')}subsPanel()}
const TALK_SUB={encourage:['A pat on the back','Klapp á bakið'],demand:['The hairdryer (risky)','Hárþurrkan (áhætta)'],calm:['Calm and collected','Rólegt og yfirvegað']};
function subsPanel(){
 const el=$('#lSubs'),m=live.m,u=live.uT,root=$('#mvRoot');
 if(root)root.classList.toggle('isPaused',!!live.paused);
 if(!el)return;
 if(!live.paused){el.hidden=true;el.innerHTML='';el.classList.remove('hb');return}
 const on=m.team(u),bench=m['bench'+u];
 el.hidden=false;el.classList.toggle('hb',!!live.halfBreak);
 const isl=G.lang==='is',sc=m.score;
 const hb=live.halfBreak?(()=>{const L=G.matchAnalysis(m.st,m.events,u,m.score,null,m.style[u],true);
  return `<div class="hbHead"><div><div class="k">${t('Half time')} · ${isl?'Búningsklefinn':'The dressing room'}</div><div class="hbSc">${sc[0]} – ${sc[1]}</div><div class="small mut">${t('Make changes, then start the second half.')}</div></div><button class="pri" id="lHalfGo">${t('Start second half')} →</button></div>
  <div class="hbGrid"><div class="hbCoach"><b class="small">${t('Assistant manager')}</b><ul>${L.map(l=>`<li class="${l.startsWith('→')?'tip':''}">${esc(l.replace(/^→\s*/,''))}</li>`).join('')}</ul></div>
  <div class="hbTalk"><b class="small">${t('Team talk')}</b>${live.talk?`<p class="hbSaid">${esc(live.talk)}</p>${live.talkA?`<div class="small tkLine">${esc(live.talkA)}</div>`:''}`:`<div class="hbBtns">${['encourage','demand','calm'].map(k=>`<button data-talk="${k}"><b>${t(TALK_LBL[k])}</b><small>${esc(TALK_SUB[k][isl?1:0])}</small></button>`).join('')}</div>`}</div></div>`})():
  `<div class="row sp mvSubHead"><b>${live.injPause?t('Injury: make a substitution'):live.aftur?t('The match waited for you'):t('Paused')}</b><button class="pri" data-resume="1">${ICO.play} ${t('Resume')}</button></div>`;
 el.innerHTML=hb+G.subsBox(live,!!live.halfBreak); // völlur, bekkur og röð skiptinga: subs.js
 const sa=$('#subAssist');if(sa)sa.onchange=()=>{m.assist=sa.checked;if(sa.checked)m.userSubbed=false;try{localStorage.vs2assist=sa.checked?'1':'0'}catch(e){}};
 const hg=$('#lHalfGo');if(hg)hg.onclick=()=>resumeLive();
 for(const b of el.querySelectorAll('[data-resume]'))b.onclick=()=>resumeLive();
 for(const b of el.querySelectorAll('[data-talk]'))b.onclick=()=>{teamTalk(b.dataset.talk);subsPanel()};
 G.subsBind(live,el,!!live.halfBreak,subsPanel,resumeLive);
}
// eftir fagnið: klippt á þjálfarann þinn, glaðan eða ekki
const LOW={
 glad:[{is:'hleypur hraðar en báðir kantmennirnir',en:'runs faster than both wingers'},{is:'lætur eins og þetta hafi verið æft',en:'acts as if they practised this'},{is:'reynir að faðma fjórða dómarann',en:'tries to hug the fourth official'},{is:'man ekki hvað leikkerfið heitir, en það virkar',en:'cannot remember the name of the formation, but it works'},{is:'segir bekknum að setjast. Enginn hlýðir',en:'tells the bench to sit down. Nobody listens'},{is:'heldur andlitinu, næstum því',en:'keeps a straight face, almost'},{is:'þakkar grasinu persónulega',en:'thanks the grass in person'},{is:'missti kaffið og er alveg sama',en:'dropped the coffee and does not care'},{is:'teiknar þetta upp á eftir og segir að það hafi verið planið',en:'will draw this up later and say it was the plan'}],
 sad:[{is:'skoðar skóna sína vandlega',en:'is studying those shoes very carefully'},{is:'telur upp að tíu og er á fjórum',en:'is counting to ten and has reached four'},{is:'spyr hvað klukkan sé. Hún er það sem hún er',en:'asks for the time. The time is what it is'},{is:'lætur eins og þetta sé hluti af planinu',en:'pretends this is part of the plan'},{is:'skrifar í bókina. Það er teikning af húsi',en:'writes in the notebook. It is a drawing of a house'},{is:'horfir á varamennina. Þeir horfa á loftið',en:'looks at the substitutes. They look at the ceiling'},{is:'spyr hvort það sé til kaffi',en:'asks if there is any coffee'},{is:'vill fá að sjá þetta aftur. Nei annars',en:'would like to see that again. On second thoughts, no'}],
 hug:[{is:'stendur inni á vellinum og ætlar ekki út af',en:'is on the pitch and has no plans to leave'},{is:'fékk faðmlag, og svitann með',en:'got a hug, and the sweat that came with it'},{is:'er hluti af byrjunarliðinu í smástund',en:'is part of the starting eleven for a moment'},{is:'heldur að þetta telji sem stoðsending',en:'thinks this counts as an assist'}],
 won:[{is:'þrjú stig og engin spurning um aðferðina',en:'three points and no questions about the method'},{is:'ætlar að segja að þetta hafi verið planið allan tímann',en:'will say this was the plan all along'},{is:'tekur í höndina á öllum, líka vallarstjóranum',en:'shakes hands with everyone, the groundsman included'},{is:'brosir. Það gerist ekki oft',en:'is smiling. It does not happen often'},{is:'hugsar þegar um næsta leik. Eða kvöldmat',en:'is already thinking about the next match. Or dinner'}],
 lost:[{is:'þarf að tala við dómarann. Dómarinn er farinn',en:'needs a word with the referee. The referee has left'},{is:'skoðar grasið eins og það skuldi pening',en:'looks at the grass as if it owes money'},{is:'ætlar ekki að lesa blöðin á morgun',en:'will not be reading the papers tomorrow'},{is:'segir að frammistaðan hafi verið góð. Enginn spurði',en:'says the performance was good. Nobody asked'},{is:'fer beint í rútuna',en:'is heading straight for the bus'}],
 drew:[{is:'veit ekki hvort þetta var unnið stig eða tvö töpuð',en:'cannot tell if that was a point won or two lost'},{is:'yppir öxlum fyrir hönd alls liðsins',en:'shrugs on behalf of the whole team'},{is:'tekur stigið og spyr ekki fleiri spurninga',en:'takes the point and asks no further questions'},{is:'hefði viljað tíu mínútur í viðbót. Eða tíu færri',en:'wanted ten more minutes. Or ten fewer'}],
 miss:[{is:'fagnaði aðeins of snemma',en:'celebrated slightly too early'},{is:'hefði skorað úr þessu, að eigin sögn',en:'would have scored that, apparently'},{is:'grípur um höfuðið, sem er enn á sínum stað',en:'checks that the head is still in place'},{is:'sagði eitthvað sem við þýðum ekki',en:'said something we are not going to translate'}]};
let lowI=0;const lowPick=k=>{const a=LOW[k];return a[(lowI++*5+live.fr.length)%a.length]};
function coachCut(t2,drama){if(!is3d||!live.r3||!live.r3.bench||live.phase==='ff'||speed>=2||matchMedia('(prefers-reduced-motion: reduce)').matches)return {};
 const mine=t2===live.uT,d=speed?(drama?6000:4700):drama?6600:5100;live.low=lowPick(mine?'glad':'sad');return {cut:d/1000,dur:d+(speed?1500:2400)}}
// upphafsatriðið: keppni, liðin og sæti þeirra, eins og í sjónvarpsútsendingu
function introCard(c,cv){const I=live.intro,n=performance.now(),a=G.clamp((n-I.t0-700)/450,0,1)*G.clamp((I.t0+I.dur-n)/350,0,1),e=a*a*(3-2*a);if(e<=0)return;
 const s=S(),f=live.f,H=s.clubs[f.h],A=s.clubs[f.a],W=cv.width,Hh=cv.height,u=Math.max(11,W/62);let comp='',sub=['',''];
 try{if(f.cup){const cu=G.cupOf(f);comp=G.cupName(cu)+(G.roundName?' · '+G.roundName(cu,f.ri):'')}else{const lg=G.leagueOf(H);comp=lg.name+' · '+t('Round {n}',{n:f.r});const tb=G.standings(lg);if(tb.some(r=>r.p>0))sub=[H,A].map(k=>{const i=tb.findIndex(r=>r.id===k.id),r=tb[i];return i>=0?(G.lang==='is'?(i+1)+'. sæti · '+r.pts+' stig':'Position '+(i+1)+' · '+r.pts+' pts'):''})}}catch(err){}
 try{const sl=!f.neutral&&!s.mom&&G.slagurOf&&G.slagurOf(f.h,f.a);if(sl)comp=sl[G.lang==='is'?0:1]+' · '+comp}catch(err){}
 const F1='900 '+Math.round(u*2.5)+'px BSD,"Barlow Condensed",sans-serif',F2='600 '+Math.round(u*1.02)+'px Barlow,sans-serif';c.save();c.font=F1;const nm=[H.name,A.name],wN=Math.max(c.measureText(nm[0]).width,c.measureText(nm[1]).width),w1=(c.font=F2,Math.max(wN,c.measureText(sub[0]).width,c.measureText(sub[1]).width)),half=Math.min(W*.4,w1+u*3.2),gap=u*3.4,bw=half*2+gap,bh=u*5.6,x0=W/2-bw/2,y0=Hh-bh-u*3.4;
 c.beginPath();c.rect(W/2-bw/2*e,y0-u*2.2,bw*e,bh+u*2.4);c.clip();
 c.fillStyle='rgba(8,20,15,.92)';c.fillRect(x0,y0,bw,bh);c.fillStyle='#EDF2EC';c.fillRect(W/2-gap/2,y0,gap,bh);
 c.fillStyle=live.kits[0].main;c.fillRect(x0,y0,u*.5,bh);c.fillStyle=live.kits[1].main;c.fillRect(x0+bw-u*.5,y0,u*.5,bh);
 c.textBaseline='middle';c.font=F1;c.fillStyle='#EDF2EC';c.textAlign='right';c.fillText(nm[0],W/2-gap/2-u*1.1,y0+bh*(sub[0]?.4:.5),half-u*2.4);c.textAlign='left';c.fillText(nm[1],W/2+gap/2+u*1.1,y0+bh*(sub[1]?.4:.5),half-u*2.4);
 c.fillStyle='#0b1a14';c.textAlign='center';c.font='900 '+Math.round(u*1.5)+'px BSD,"Barlow Condensed",sans-serif';c.fillText(G.lang==='is'?'gegn':'v',W/2,y0+bh/2);
 c.font=F2;c.fillStyle='#A9BDB2';c.textAlign='right';if(sub[0])c.fillText(sub[0],W/2-gap/2-u*1.1,y0+bh*.78);c.textAlign='left';if(sub[1])c.fillText(sub[1],W/2+gap/2+u*1.1,y0+bh*.78);
 c.fillStyle='rgba(8,20,15,.92)';c.font=F2;const cw=c.measureText(comp).width+u*2;c.fillRect(W/2-cw/2,y0-u*1.9,cw,u*1.9);c.fillStyle='#EDF2EC';c.textAlign='center';c.fillText(comp,W/2,y0-u*.92);c.restore();
 if(!G.coarse()){c.save();c.globalAlpha=e*.85;c.font='600 '+Math.round(u*.85)+'px Barlow,sans-serif';c.fillStyle='#EDF2EC';c.textAlign='right';c.textBaseline='middle';c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=6;c.fillText(t('Space to skip'),W-u*1.2,Hh-u*1.3);c.restore()}}
// leikslok: klippt á þjálfarann þinn eftir lokaflautið
function finScene(now){if(!is3d||!live.r3||!live.r3.bench||live.phase==='ff'||live.replay||live.celeb||matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
 const sc=live.m.score,d=sc[live.uT]-sc[1-live.uT];live.fin={t0:now,res:Math.sign(d),low:lowPick(d>0?'won':d<0?'lost':'drew')};live.lowT=0;live.snap=true;return true}
// nafnborði neðst á skjánum þegar þjálfarinn er í mynd
function lowerThird(c,cv){const m=live.cam3&&live.cam3.mode;if(m!=='coach'||live.replay){live.lowT=0;return}const n=performance.now();if(!live.lowT){live.lowT=n;if(live.fin)live.low=live.fin.low;else if(!live.celeb)live.low=lowPick('miss');else if(live.celeb.team===live.uT&&live.celeb.C&&live.celeb.C.kind==='bench')live.low=lowPick('hug')}
 const a=G.clamp((n-live.lowT-260)/380,0,1),e=a*a*(3-2*a);if(!e||!live.low)return;const W=cv.width,H=cv.height,u=Math.max(11,W/60),nm=S().manager.name||t('Manager'),tx=G.lang==='is'?live.low.is:live.low.en,h=u*4.3,y=H-h-u*1.7;
 c.save();c.textBaseline='middle';c.textAlign='left';c.font='900 '+Math.round(u*1.75)+'px BSD,"Barlow Condensed",sans-serif';const w1=c.measureText(nm).width;c.font='600 '+Math.round(u*1.08)+'px Barlow,sans-serif';const w=Math.min(W*.86,Math.max(w1,c.measureText(tx).width)+u*2.6);
 c.beginPath();c.rect(u*1.5,y,w*e+u*.5,h);c.clip();c.fillStyle='rgba(8,20,15,.9)';c.fillRect(u*1.5,y,w,h);c.fillStyle=live.kits[live.uT].main;c.fillRect(u*1.5,y,u*.45,h);
 c.fillStyle='#EDF2EC';c.font='900 '+Math.round(u*1.75)+'px BSD,"Barlow Condensed",sans-serif';c.fillText(nm,u*2.7,y+h*.33,w-u*1.6);c.fillStyle='#C5D3CB';c.font='600 '+Math.round(u*1.08)+'px Barlow,sans-serif';c.fillText(tx,u*2.7,y+h*.74,w-u*1.6);c.restore();
 if(live.fin&&e>.5){const sc=live.m.score,lb=t('Full time')+' · '+sc[0]+'–'+sc[1];c.save();c.globalAlpha=(e-.5)*2;c.font='700 '+Math.round(u*1.0)+'px Barlow,sans-serif';const lw=c.measureText(lb).width+u*1.6;c.fillStyle='#EDF2EC';c.fillRect(u*1.5,y-u*1.9,lw,u*1.9);c.fillStyle='#0b1a14';c.textAlign='left';c.textBaseline='middle';c.fillText(lb,u*2.3,y-u*.92);c.restore()}}
// flaut dómarans og viðbrögð stúkunnar við brotum og spjöldum (ekki þegar spólað er)
function sfxEvent(e){const sx=G.sfx;if(!sx||!sx.on||!live||live.phase==='ff')return;const now=performance.now();
 if(e.type==='foul'||e.type==='offside'||e.type==='penalty'){if(now-(live.whT||0)>1500){live.whT=now;sx.whistle(1,e.type!=='penalty')}}
 else if(e.type==='card'){const home=e.t===0,red=e.card==='red';setTimeout(()=>{if(!live)return;if(home)sx.boo(red?2.6:1.2);else sx.swell(red?.4:.14,red?3:1.7,860)},450)}}
// útlit þjálfaranna á hliðarlínunni: þú, og skáldaður þjálfari mótherjanna
function benchOpt(H,A){const s=S(),m=s.manager;if(!G.randomAvatar)return null;const own=m.avatar||(m.avatar=G.randomAvatar(m.name)),av=c=>c.id===s.user?own:G.randomAvatar('þjálfari|'+c.name),b=live.m;
 return {u:live.uT,av:[av(H),av(A)],real:[0,1].map(k=>b.p.some(o=>o.t===k&&o.pl.real))}}
// í síma: spjaldið (hálfleikur, meiðsli) birtist undir vellinum, svo skrunað er þangað ef neðar er verið á síðunni
function upp(){const r=$('#mvRoot');if(!r||innerWidth>980||r.getBoundingClientRect().top>-40)return;r.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
function onEvent(e){
 const m=live.m,name=id=>{const p=S().players.find(x=>x.id===id);return p?p.n:''},club=t2=>S().clubs[t2===0?live.f.h:live.f.a].name;
 let txt='',cls='';
 const TECH={bicycle:t('bicycle kick'),volley:t('volley'),header:t('header'),chip:t('chip'),solo:t('solo goal'),own:t('own goal')};
 if(e.type==='goal'){txt=`${e.min}′ ${t('GOAL!')}${e.pen?' ('+t('penalty')+')':e.tech&&TECH[e.tech]?' ('+TECH[e.tech]+')':''} ${name(e.by)}${e.assist?' ('+t('assist')+' '+name(e.assist)+')':''} · ${club(e.t)}`;cls='goal';live.flash={text:e.tech==='bicycle'?t('Bicycle kick!'):t('GOAL!'),sub:name(e.by)+' · '+club(e.t),col:live.kits[e.t].main,until:performance.now()+2200};
  // dramatík: jöfnunar- eða sigurmark á lokamínútunum fær stærri senu
  const sc=e.score||live.m.score,mine=sc[e.t],their=sc[1-e.t],late=e.min>=80,eq=mine===their,ahead=mine===their+1;
  const drama=late&&(eq||ahead)?(eq?t('Equaliser!'):t('In front!')):null;
  if(drama){live.flash={text:drama,sub:t('{min}th minute',{min:e.min})+' · '+name(e.by),col:live.kits[e.t].main,until:performance.now()+3800};live.drama={text:drama,until:performance.now()+9000}}
  const kk=e.k??Math.floor(live.pos);
  // hraðastillingin ræður því hve mikið er sýnt eftir mark: á „Hægt“ öll senan og tvær endursýningar, á „Venjulegt“ styttri sena og ein endursýning
  // (tvær eftir dramatískt mark), og á meiri hraða stutt fagn og engin eða ein snögg endursýning. Þá spólast leikurinn fyrr áfram.
  const sp=speed,lab={label:t('Replay'),sub:name(e.by)+(e.pen?' ('+t('penalty')+')':'')},d3=is3d&&G.M3&&live.r3;
  let reps=null;if(live.phase!=='ff'){
   if(d3){const R=(simTo(kk+8),G.M3.replays(live,kk,e.by,!!drama))||[],fine=e.tech==='bicycle'||e.tech==='volley'||e.tech==='chip'||e.tech==='solo';
    reps=(sp===0||drama&&sp<=1?R:sp>=3&&!drama?[]:R.length?[{...R[fine?1:0],rate:R[fine?1:0].rate*(sp>=2?1.3:1.12)}]:[]).map(r=>({...r,...lab}))}
   else reps=sp>=3&&!drama?null:{gx:(e.t===0)!==((live.fr[kk]||{}).h===2)?PW:0,from:Math.max(0,kk-Math.round((sp===0?(drama?7:5.5):drama?4.6:3.4)/DT)),to:kk+Math.round(.7/DT),rate:(drama?.38:.56)*(sp===0?.78:sp>=2?1.3:1),...lab}}
  live.celeb={team:e.t,by:e.by,t0:performance.now(),vid:d3&&!matchMedia('(prefers-reduced-motion: reduce)').matches?sp>=3?.5:.9:0,dur:d3?[drama?6600:5100,drama?6000:4700,drama?5100:3800,drama?3900:2700][sp]:[drama?4300:3000,drama?3600:2600,2200,1700][sp],hold:true,drama:!!drama,
   ...coachCut(e.t,!!drama),rep:reps};
  if(live.skp){live.celeb=live.flash=live.drama=null}
  if(G.sfx){const home=e.t===0;G.sfx.swell(home?(drama?.75:.55):.2,home?(drama?6:4):2.6,home?950:860,home?0:.55);
   if(home){G.sfx.swell(drama?.4:.3,drama?5:3.4,380);if(live.phase!=='ff'){const mo=live.mood;if(mo)mo.clap=performance.now()+17000;setTimeout(()=>{if(live&&live.m===m&&G.sfx.on)G.sfx.claps(drama?.6:.45)},drama?4200:2700)}}
   else{setTimeout(()=>G.sfx.ooh&&G.sfx.ooh(1,.5),350);if(live.phase!=='ff'&&G.sfx.applause)G.sfx.applause(.2,3.2,.55)}}}
 else if(e.type==='card'){txt=`${e.min}′ ${e.card==='red'?t('Red card'):t('Yellow card')} · ${name(e.by)} · ${club(e.t)}`;cls=e.card==='red'?'red':'card';if(e.card==='red'&&e.t===live.uT&&!live.skp&&(m.radad||!(m.assist&&!m.userSubbed)))setTimeout(()=>{if(live&&live.m===m)G.toast(G.lang==='is'?'Manni færri! Undir „Skiptingar“ geturðu fært menn á milli staða.':'A man down! Under “Substitutions” you can move players to other positions.')},1500);if(e.card==='red')live.flash={text:t('Red card'),sub:name(e.by),col:'#dc2626',until:performance.now()+1500};if(G.sfx&&e.t===0)G.sfx.boo(e.card==='red'?2.6:1.6)}
 else if(e.type==='save'){txt=e.pen?`${e.min}′ ${t('Penalty saved by')} ${name(e.by)}!`:`${e.min}′ ${t('Save by')} ${name(e.by)}`;if(G.sfx){G.sfx.swell(.16,1.3,620);if(G.sfx.applause&&live.phase!=='ff'&&(e.pen||e.xg>.2))G.sfx.applause(e.pen?.4:.22,e.pen?3:2,e.t===1?0:.55)}}
 else if(e.type==='miss'){txt=e.pen?`${e.min}′ ${t('Penalty missed!')} · ${name(e.by)}`:`${e.min}′ ${t('Shot wide')} · ${name(e.by)}`;if(e.pen)cls='card'}
 else if(e.type==='injury'){txt=`${e.min}′ ${t('Injury')} · ${name(e.by)}`;cls='red';if(e.t===live.uT){live.paused=true;live.injPause=true;$('#lPause').textContent=t('Resume');subsPanel();upp();G.toast(t('{player} is injured. Make a substitution.',{player:name(e.by)}))}}
 else if(e.type==='faert'){const mn=G.posName(e.pos).toLowerCase();txt=`${e.min}′ ${G.lang==='is'?e.pos==='GK'?`${name(e.by)} fer í markið`:`${name(e.by)} færir sig og fyllir í skarðið sem ${mn}`:e.pos==='GK'?`${name(e.by)} goes in goal`:`${name(e.by)} drops in to fill the gap as ${mn}`} · ${club(e.t)}`;cls='card';
  if(e.t===live.uT&&!live.skp)setTimeout(()=>{if(live&&live.m===m)G.toast(G.lang==='is'?`${G.sn(name(e.by))} ${e.pos==='GK'?'fór í markið':'fyllti í skarðið'}. Þú getur breytt þessu undir „Skiptingar“.`:`${G.sn(name(e.by))} ${e.pos==='GK'?'went in goal':'filled the gap'}. You can change this under “Substitutions”.`)},1500)}
 else if(e.type==='sub'){txt=`${e.min}′ ${t('Substitution')} · ${club(e.t)}: ${t('on')} ${name(e.in)}, ${t('off')} ${name(e.out)}`;if(G.sfx&&G.sfx.applause&&live.phase!=='ff')G.sfx.applause(e.t===0?.2:.1,2.2,e.t===0?0:.55)}
 else if(e.type==='penalty'){txt=`${e.min}′ ${t('Penalty!')} · ${club(e.t)}`;cls='card';live.flash={text:t('Penalty!'),sub:club(e.t),col:'#eab308',until:performance.now()+1800};live.penFocus={x:e.t?11:PW-11,y:PH/2,k:e.k??Math.floor(live.pos)};if(G.sfx)G.sfx.swell(.22,2.2,700)}
 else if(e.type==='half'){if(G.sfx){G.sfx.whistle(2);if(G.sfx.applause)G.sfx.applause(.28,3.5);if(live.m.score[0]<live.m.score[1])setTimeout(()=>G.sfx.boo(2.4),900)}txt=t('Half time');cls='card';if(!live.skp){live.paused=true;live.halfBreak=true;const pb=$('#lPause');if(pb)pb.textContent=t('Resume');subsPanel();upp()}}
 else if(e.type==='corner'){txt=`${e.min}′ ${t('Corner')} · ${club(e.t)}`}
 else if(e.type==='end'){txt=t('Full time');cls='card';if(G.sfx){G.sfx.whistle(3);const [a,b]=live.m.score,sx=G.sfx,mo=live.mood;if(mo)mo.clap=performance.now()+60000;const lm=live.m;setTimeout(()=>{if(!live||live.m!==lm)return;if(a<b){sx.boo(b-a>1?3:1.8);if(sx.applause){sx.applause(.14,3.5);sx.applause(.3,4.5,.55)}}else{sx.swell(a>b?.45:.15,3.4);if(sx.applause)sx.applause(a>b?.45:.25,5)}},1300);}}
 if(e.type==='shot')live.momentum[Math.min(18,Math.floor(e.min/5))]+=(e.t?-1:1)*(e.xg*10+1);
 if(e.type==='shot'&&e.pen&&live.phase!=='ff'){live.slow={until:(e.k||live.pos)+Math.round(2.4/DT),rate:.35};setTimeout(()=>{if(live)live.penFocus=null},2500)}
 let lys='';
 if(e.type==='foul'&&e.ljot){txt=`${e.min}′ ${G.lang==='is'?(e.sk?'Ljót':'Hörð')+' tækling. Dómarinn þarf ekki að hugsa sig um.':(e.sk?'Ugly':'Hard')+' tackle. The referee does not need to think about it.'}`;cls='card'}
 if((e.type==='stimpingar'||e.type==='motmaeli')&&G.hitiTexti){const q=G.hitiTexti(e,live.phase==='ff'||live.skp);txt=`${e.min}′ ${q.t}`;cls='card hiti';lys=q.com;if(live.phase!=='ff'&&!live.skp&&!live.celeb&&!live.replay&&!live.gag)G.hitiByrja(live,e,speed)}
 if(e.type==='offside'){txt=`${e.min}′ ${t('Offside')} · ${name(e.by)}`}
 sfxEvent(e);
 const T3=G.TR3,lq=is3d&&live.r3&&live.phase!=='ff'&&speed<=1;
 if(e.type==='trick'&&T3&&e.ok&&T3.fancy(e.tr)&&lq&&!live.slow&&!matchMedia('(prefers-reduced-motion: reduce)').matches)live.slow={until:e.k+Math.round((e.d+.8)/DT),rate:.6};
 if(e.type==='skill'){const n=T3&&T3.NM[e.tr],il=G.lang==='is';if(n&&n.q){const nm=il?n.is:n.en,q=n.q[Math.floor(Math.random()*n.q.length)][il?0:1];txt=`${e.min}′ ${nm} ${name(e.by)}`;cls='skill';
   if(live.phase!=='ff'&&!live.flash&&!live.celeb)live.flash={text:nm,sub:name(e.by)+' · '+q,col:e.t===live.uT?'#16a34a':'#eab308',top:1,until:performance.now()+3000};if(G.sfx&&live.phase!=='ff'){G.sfx.swell(e.t===0?.24:.14,2,1050,e.t===0?0:.5);if(G.sfx.applause)G.sfx.applause(.22,2,e.t===0?0:.55)}}
  else if(!e.tr||e.nx>66)txt=`${e.min}′ ${t('Skill')} · ${name(e.by)} ${t('goes past a defender')}`}
 if(e.type==='bicycle'){txt=`${e.min}′ ${t('Bicycle kick!')} · ${name(e.by)}`;cls='card'}
 if(e.type==='volley'){txt=`${e.min}′ ${t('Volley')} · ${name(e.by)}`}
 if(!txt)return;
 // lýsandinn skýtur inn línu öðru hvoru
 let com=lys;if(!lys&&G.commentary&&!(e.type==='foul')&&!e.eftir){const v={player:name(e.by),club:club(e.t),min:e.min};
  const k=e.type==='goal'?(live.drama&&live.drama.until>performance.now()?'late':e.tech==='bicycle'?'bicycleGoal':e.tech==='chip'?'chipGoal':e.tech==='solo'?'soloGoal':'goal'):e.type==='card'?(e.card==='red'?'red':'yellow'):e.type==='miss'?(e.pen?'penmiss':'miss'):e.type==='skill'&&T3&&T3.NM[e.tr]&&T3.NM[e.tr].q?'skill_'+e.tr:e.type;
  if(!(live.phase==='ff'&&!['goal','late','red','penalty','penmiss','half','end'].includes(k)))com=G.commentary(k,v)}
 live.feed.unshift(feedLi(cls+' ev-'+e.type+(e.t!=null?' t'+e.t:''),txt,com));if(live.feed.length>60)live.feed.length=60;
 const el=$('#lFeed');if(el)el.innerHTML=live.feed.join('')
}
// ---- Teikning ----
let S8=8,dpr=1;
function resize(){const c=$('#lPitch');if(!c)return;dpr=Math.min(2,devicePixelRatio||1);const w=c.parentElement.clientWidth||800;c.width=Math.round(w*dpr);c.height=Math.round(w*(PH+M*2)/(PW+M*2)*dpr);c.style.height=w*(PH+M*2)/(PW+M*2)+'px';S8=c.width/(PW+M*2)}
addEventListener('resize',()=>{if(live)resize()});
const X=x=>(x+M)*S8,Y=y=>(y+M)*S8;
function drawPitch(c){
 c.fillStyle='#2f6e3f';c.fillRect(0,0,c.canvas.width,c.canvas.height);
 for(let i=0;i<14;i++){c.fillStyle=i%2?'#3f8a4f':'#47965a';c.fillRect(X(i*PW/14),Y(0),PW/14*S8+1,PH*S8)}
 c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=Math.max(1,.13*S8);c.strokeRect(X(0),Y(0),PW*S8,PH*S8);
 c.beginPath();c.moveTo(X(52.5),Y(0));c.lineTo(X(52.5),Y(PH));c.stroke();c.beginPath();c.arc(X(52.5),Y(34),9.15*S8,0,7);c.stroke();
 for(const s of [0,1]){const gx=s?PW:0,d=s?-1:1;
  c.strokeRect(X(s?PW-16.5:0),Y(34-20.16),16.5*S8,40.32*S8);c.strokeRect(X(s?PW-5.5:0),Y(34-9.16),5.5*S8,18.32*S8);
  c.beginPath();c.arc(X(gx+d*11),Y(34),9.15*S8,s?Math.PI-.93:-.93,s?Math.PI+.93:.93);c.stroke();
  c.fillStyle='rgba(255,255,255,.2)';c.fillRect(X(s?PW:-2),Y(34-3.66),2*S8,7.32*S8);c.strokeStyle='#fff';c.lineWidth=Math.max(1.5,.25*S8);c.strokeRect(X(s?PW:-2),Y(34-3.66),2*S8,7.32*S8);c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=Math.max(1,.13*S8)}
}
function draw(alpha){
 const cv=$('#lPitch');if(!cv)return;const c=cv.getContext('2d'),m=live.m,zm=!is3d&&live.celeb&&live.celeb.rifr&&!live.replay&&live.phase!=='ff'&&G.hitiZum?G.hitiZum(live,cv.width,cv.height,X,Y):null;if(zm){c.save();c.setTransform(zm.z,0,0,zm.z,zm.x,zm.y)}try{drawPitch(c)}finally{if(zm)c.restore()}
 // Á meðan spólað er á milli atvika stendur myndin kyrr (síðasta sýnda augnablik) og róleg skjámynd birtist yfir.
 // Áður hoppuðu leikmenn og myndavélin í hverjum ramma, sem var óþægilegt og gat verið varasamt fyrir fólk með flogaveiki.
 const ff=live.phase==='ff'&&!live.gag&&!live.intro;if(cv.dataset.ph!==live.phase)cv.dataset.ph=live.phase;const st2=live.replay?'rep':live.celeb&&live.celeb.hold?'celeb':live.penFocus?'pen':live.slow?'slow':'';if(cv.dataset.st!==st2)cv.dataset.st=st2;
 if(ff){if(!live.ffFrame){live.ffFrame=live.fr[Math.floor(live.ffK??live.pos)]||live.fr[live.fr.length-1];live.ffT0=performance.now();live.ffPos=live.pos;live.snap=true}}
 else if(live.ffFrame){live.ffFrame=null;live.snap=true;live.ffOut=performance.now()}
 const P0=live.intro?0:live.replay?live.replay.pos:live.pos,k0=Math.floor(P0),A=ff?live.ffFrame:live.fr[k0],B=ff?A:(live.fr[Math.min(live.fr.length-1,k0+1)]||A),al=ff?0:P0-k0;if(!A)return;
 const jump=Math.abs(B.t-A.t)>1,lerp=(a,b)=>jump?a:a+(b-a)*al;
 const list=[];for(let i=0;i<A.n;i++){if(A.f[i]&1){const q=utAf(i,P0,A);if(q)list.push(q);continue}list.push({o:m.p[i],x:lerp(A.P[i*2],B.P[i*2]??A.P[i*2]),y:lerp(A.P[i*2+1],B.P[i*2+1]??A.P[i*2+1]),yc:A.f[i]&2})}
 if(!is3d&&!ff&&!jump&&G.M3&&G.M3.smooth)try{G.M3.smooth(live,P0,list)}catch(e){} // sami mjúki ferill og í þrívíddinni
 if(live.celeb&&live.celeb.rifr&&!(is3d&&live.r3)&&!ff&&!live.replay&&G.hitiSena){list.forEach(it=>it.i=m_idx(it.o));G.hitiSena(live,list,(performance.now()-live.celeb.t0)/1000+.001);if(!is3d)G.hiti2(live,list)}
 if(zm){c.save();c.setTransform(zm.z,0,0,zm.z,zm.x,zm.y)}
 list.sort((a,b)=>a.y-b.y);
 const own=A.own>=0?m.p[A.own]:null;live.dpos=ff?(live.ffPos??live.pos):P0;
 if(is3d){draw3d(c,cv,list,own,{x:lerp(A.b[0],B.b[0]),y:lerp(A.b[1],B.b[1]),z:lerp(A.b[2],B.b[2])},(live.gag&&live.gagFocus)||(live.celeb&&live.celeb.rifr&&live.celeb.C?{x:live.celeb.C.spot[0],y:live.celeb.C.spot[1]}:null)||(!live.replay&&live.penFocus)||null);c.globalAlpha=1;overlays(c,cv,ff);return}
 for(const {o,x,y,yc} of list){
  const kit=live.kits[o.t],gk=o.pos==='GK',r=1.5*S8,X0=X(x),Y0=Y(y);
  c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(X0+.35*S8,Y0+.5*S8,r,r*.75,0,0,7);c.fill();
  const cel=live.celeb&&live.celeb.team===o.t,jump=cel?Math.abs(Math.sin(performance.now()/120))*.6*S8:0;
  if(gk||!G.shirt2D){c.fillStyle=gk?live.gk[o.t]:kit.main;c.beginPath();c.arc(X0,Y0-jump,r,0,7);c.fill()}else G.shirt2D(c,X0,Y0-jump,r,kit);c.beginPath();c.arc(X0,Y0-jump,r,0,7);c.lineWidth=Math.max(1,.28*S8);c.strokeStyle=gk?'#fff':kit.trim;c.stroke();
  if(o===own){c.lineWidth=Math.max(1.5,.22*S8);c.strokeStyle='#fff';c.beginPath();c.arc(X0,Y0,r+.5*S8,0,7);c.stroke()}
  if(yc){c.fillStyle='#facc15';c.fillRect(X0+r*.6,Y0-r*1.3,.7*S8,1*S8)}
  {const nc=cdist(gk?live.gk[o.t]:kit.main,'#ffffff')>60000?'#fff':'#0f172a';c.font='700 '+Math.round(1.35*S8)+'px Barlow,sans-serif';c.textAlign='center';c.textBaseline='middle';
  const num=String(m_num(o));if(!gk&&kit.pat&&kit.pat!=='plain'){c.lineWidth=Math.max(1,.3*S8);c.strokeStyle=nc==='#fff'?'#0f172a':'#fff';c.strokeText(num,X0,Y0+.05*S8-jump)}c.fillStyle=nc;c.fillText(num,X0,Y0+.05*S8-jump)}
  if(o===own){const nm=G.sn(o.pl.n);c.font='700 '+Math.round(1.25*S8)+'px Barlow,sans-serif';const w=c.measureText(nm).width+.9*S8;c.fillStyle='rgba(15,23,42,.82)';c.beginPath();c.roundRect(X0-w/2,Y0-3.3*S8,w,1.8*S8,.5*S8);c.fill();c.fillStyle='#fff';c.fillText(nm,X0,Y0-2.4*S8)}
 }
 const b={z:lerp(A.b[2],B.b[2])},bx=X(lerp(A.b[0],B.b[0])),by=Y(lerp(A.b[1],B.b[1])),lift=b.z*S8*.6;
 c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(bx+.2*S8,by+.3*S8,.55*S8,.4*S8,0,0,7);c.fill();
 c.fillStyle='#fff';c.beginPath();c.arc(bx,by-lift,.62*S8+b.z*.05*S8,0,7);c.fill();c.strokeStyle='#0f172a';c.lineWidth=Math.max(.6,.1*S8);c.stroke();
 if(live.celeb&&live.celeb.rifr&&!ff&&!live.replay&&G.hitiTeikn2)G.hitiTeikn2(c,live,X,Y,S8);if(zm)c.restore();live.zm=zm;
 overlays(c,cv,ff);
}
// punktur á „Skiptingar“ þegar aðstoðarþjálfarinn er með ráð (radgjof.js); skoðað á nokkurra mínútna fresti í leiktíma
function radTick(){const m=live.m;if(live.skp||m.over||live.phase==='ff'||!G.subsRad||m.t-(live.radT??-1e9)<150)return;live.radT=m.t;const r=G.subsRad(live),b=$('#lSubBtn');if(!b)return;b.classList.toggle('rad',!!r);b.title=r?t('Assistant')+': '+r.af+' '+r.hvad:''}
function funTick(now){
 const m=live.m;if(live.gag&&now>live.gag.t0+live.gag.dur)live.gag=null;
 if(live.gag||!m.fun||!G.funnyDraw)return;const F=live.fr[Math.floor(live.pos)];if(!F)return;
 const mn=Math.floor(F.t/60)+1,x=m.fun.find(z=>!z.shown&&z.min<=mn);if(!x)return;
 x.shown=1;live.gag={...x,t0:now,dur:G.funnyDur(x.a)};
 live.feed.unshift(feedLi('fun',x.min+'′ '+G.funnyText(x)));const el=$('#lFeed');if(el)el.innerHTML=live.feed.join('')
}
function drawGag(c,cv){
 const g=live.gag;if(!g)return;const now=performance.now(),p=(now-g.t0)/g.dur;
 const F=live.fr[Math.floor(live.pos)],ball=F?{x:F.b[0],y:F.b[1]}:null;
 const W=cv.width,H=cv.height;
 const P=is3d&&live.P3?(x,y)=>{const q=live.P3(x,y,0);return q?{x:q[0],y:q[1],s:q[2]*.55}:null}:(x,y)=>({x:X(x),y:Y(y),s:S8*1.5});
 const o={P,d3:is3d,cs:is3d?W/110:S8,W,H,p,now,gag:g,kits:live.kits,ball};try{G.funnyDraw(c,o)}catch(e){console.warn(e)}live.gagFocus=o.focus||null;
}
function overlays(c,cv,ff){
c.globalAlpha=1;if(G.drawWeather&&live.m.wxInfo)G.drawWeather(c,cv.width,cv.height,live.m.wxInfo,performance.now(),is3d&&live.r3?'r3':is3d);drawGag(c,cv);if(live.celeb&&live.celeb.rifr&&!ff&&!live.replay&&G.hitiTeikn){const z=live.zm;G.hitiTeikn(c,live,is3d&&live.P3?live.P3:(x,y,h)=>{const u=X(x),v=Y(y)-(h+4.4)*S8;return z?[u*z.z+z.x,v*z.z+z.y,S8*z.z*3]:[u,v,S8*3]},Math.max(9,cv.width/62),is3d&&live.P3?1:2.9)}if(is3d&&live.r3)lowerThird(c,cv);if(live.intro)introCard(c,cv);
 // róleg skjámynd í hraðspólun: dökknar mjúklega (engin blikk), klukka og mjó lína sem sýnir hvar í leiknum spólunin er
 const nowT=performance.now();
 if(ff&&!live.m.over&&!live.paused){const W=cv.width,H=cv.height,a=Math.min(1,(nowT-(live.ffT0||nowT))/350);
  c.fillStyle=`rgba(8,20,15,${(.58*a).toFixed(3)})`;c.fillRect(0,0,W,H);
  const L=live.fr[live.fr.length-1],u=Math.max(10,W/64);c.globalAlpha=a;c.fillStyle='#EDF2EC';c.textAlign='center';c.textBaseline='middle';
  c.font='800 '+Math.round(u*1.7)+'px BSD,"Barlow Condensed",sans-serif';c.fillText(t('Fast-forwarding to the next highlight'),W/2,H/2-u*1.3);
  c.font='900 '+Math.round(u*2.6)+'px BSD,"Barlow Condensed",sans-serif';c.fillText(L?clockText(L):'',W/2,H/2+u*1.2);
  const bw=Math.min(W*.5,u*26),bx=W/2-bw/2,by=H/2+u*3.1,pr=L?G.clamp((L.h===1?L.t:L.t)/(95*60),0,1):0;
  c.fillStyle='rgba(237,242,236,.18)';c.fillRect(bx,by,bw,Math.max(2,u*.22));c.fillStyle='#EDF2EC';c.fillRect(bx,by,bw*pr,Math.max(2,u*.22));c.globalAlpha=1}
 else if(live.ffOut&&nowT-live.ffOut<300){c.fillStyle=`rgba(8,20,15,${(.58*(1-(nowT-live.ffOut)/300)).toFixed(3)})`;c.fillRect(0,0,cv.width,cv.height)}
 if(live.replay){const W=cv.width,H=cv.height,r=live.replay,a=Math.min(1,(nowT-r.t0)/450),bh=H*.1*a,u=Math.max(10,W/70);
  c.fillStyle='#050d0a';c.fillRect(0,0,W,bh);c.fillRect(0,H-bh,W,bh);
  c.globalAlpha=a;c.fillStyle='#EDF2EC';c.textAlign='left';c.textBaseline='middle';c.font='800 '+Math.round(u*1.35)+'px BSD,"Barlow Condensed",sans-serif';c.fillText(r.label,u*1.2,bh/2);
  c.textAlign='right';c.font='600 '+Math.round(u*.95)+'px Barlow,sans-serif';c.fillText(r.sub+(G.coarse()?'':'  ·  '+t('Space to skip')),W-u*1.2,H-bh/2);c.globalAlpha=1}
 else if(live.repOut&&nowT-live.repOut<400){const W=cv.width,H=cv.height,bh=H*.1*(1-(nowT-live.repOut)/400);c.fillStyle='#050d0a';c.fillRect(0,0,W,bh);c.fillRect(0,H-bh,W,bh)}
 // borðinn er neðst til vinstri eins og í sjónvarpi svo hann skyggi ekki á fagnið
 const fl=live.flash;if(fl&&performance.now()<fl.until){if(G.Mood)G.Mood.lower(c,cv.width,cv.height,fl,performance.now());else{const h=8.5*S8,y=Math.round(cv.height*.025);c.globalAlpha=.9;c.fillStyle=fl.col;c.fillRect(0,y,cv.width,h);c.globalAlpha=1;c.fillStyle=cdist(fl.col,'#ffffff')<60000?'#0f172a':'#fff';c.textAlign='center';c.font='800 '+Math.round(4*S8)+'px BSD,Barlow,sans-serif';c.fillText(fl.text,X(52.5),y+h*.5);c.font='600 '+Math.round(1.5*S8)+'px Barlow,sans-serif';c.fillText(fl.sub||'',X(52.5),y+h*.84)}}
 // í tölvu liggur spjald (hálfleikur, skiptingar, lykilaugnablik) yfir vellinum: þá er völlurinn bara dekktur
 const ovl=live.paused&&innerWidth>980&&(document.getElementById('evKM')||(document.getElementById('lSubs')&&!document.getElementById('lSubs').hidden));
 if(ovl){c.fillStyle='rgba(5,12,9,.42)';c.fillRect(0,0,cv.width,cv.height)}
 else if(live.paused){const W=cv.width,H=cv.height,u=Math.max(12*dpr,W/70),title=live.halfBreak?t('Half time'):live.injPause?t('Injury: make a substitution below'):live.m._km&&live.m._km.state==='open'?t('Key moment'):live.aftur?t('The match waited for you'):t('Paused'),sub=(G.coarse()?t('Tap Resume to continue'):t('Press space or Resume to continue'));c.font='800 '+Math.round(u*1.5)+'px Barlow,sans-serif';const w=Math.max(c.measureText(title).width,u*22)+u*3;c.fillStyle='rgba(15,23,42,.82)';c.beginPath();c.roundRect(W/2-w/2,H/2-u*2.6,w,u*5.2,u);c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(title,W/2,H/2-u*.9);c.font='600 '+Math.round(u)+'px Barlow,sans-serif';c.fillStyle='#cbd5e1';c.fillText(sub,W/2,H/2+u*1.2)}
}

// ---- 3D: sjónvarpsmyndavél við hliðarlínuna sem eltir boltann ----
const SKIN=['#f1c9a5','#e0ac69','#c68642','#8d5524','#f5d0b5'];
const CROWD=(()=>{const a=[];let r=7;for(let i=0;i<3400;i++){r=(r*16807)%2147483647;const u=r/2147483647;r=(r*16807)%2147483647;const v=r/2147483647;r=(r*16807)%2147483647;a.push([u,v,r%5])}return a})();
function draw3d(c,cv,list,own,ball,focus){
 const W=cv.width,H=cv.height;
 if(G.R3&&G.R3.ok()&&!live.r3fail){
  const kA=live.kits,hsN=c=>[...c.name].reduce((a,ch)=>a*31+ch.charCodeAt(0)>>>0,7);
  if(!live.r3){const s=S(),Hc=s.clubs[live.f.h],Ac=s.clubs[live.f.a];live.r3=G.R3.create(cv.parentElement,{wx:live.m.wxInfo,cap:Hc.cap,lay:!live.f.neutral&&G.groundOf?G.groundOf(Hc):null,standLv:(s=>s&&s.stand||0)(s.office&&s.office.lv&&s.office.lv[Hc.id]),fill:live.m.att?live.m.att.fill:.7,home:[kA[0].main,kA[0].trim],away:[kA[1].main,kA[1].trim],gk:live.gk,name:Hc.name,sp:[hsN(Hc)%7,(hsN(Ac)%7+(hsN(Ac)%7===hsN(Hc)%7?1:0))%7],country:Hc.country,bench:benchOpt(Hc,Ac),seed:(live.f.h*31+live.f.a*7+live.f.d)%2147483646+1});if(!live.r3)live.r3fail=true;live.r3n=0;if(live.r3&&!live.f.neutral&&G.groundOf){const v=G.groundOf(Hc);live.stor=v&&v.stor?G.storRadius?G.storRadius(v.stor):105:0}live.snap=true;if(live.r3&&!live.introDone){live.introDone=true;if((live.phase==='play'?live.pos<60:!live.floor)&&!live.m.over&&!matchMedia('(prefers-reduced-motion: reduce)').matches)live.intro={t0:performance.now(),dur:5600,len:5600};if(G.sfx&&G.sfx.intro&&!live.kick0)G.sfx.intro(5.6)}}
  // í hraðspólun stendur síðasta myndin kyrr: ekkert er teiknað aftur og hermirinn fær allan tímann
  if(live.r3&&live.phase==='ff'&&!live.gag&&!live.intro&&live.r3n>0&&!live.replay){c.clearRect(0,0,W,H);live.r3.resize(W,H);if(live.r3w===W+'x'+H)return}
  if(live.r3){c.clearRect(0,0,W,H);live.r3.resize(W,H);live.r3w=W+'x'+H;live.r3n++;const holdT=live.celeb&&live.celeb.hold?(performance.now()-live.celeb.t0)/1000+.001:0,rt=live.replay?0:rateOf();
   live.r3.render({L:live,pos:live.dpos,list,kits:live.kits,gk:live.gk,focus,num:m_num,snap:live.snap,hold:holdT,idle:holdT>0||!!live.gag||!!live.fin||!!live.intro,fast:rt>2.2?2:0,rate:live.intro?1:rt,exc:live.intro?[.75,.5]:live.exc,pen:!live.replay&&live.penAt!=null&&live.pos>=live.penAt&&live.pos<live.penUntil});live.snap=false;live.P3=live.r3.project;
   if(own&&!live.replay&&!holdT&&live.cam3&&live.cam3.mode==='main'){const q=live.r3.project(list.find(i=>i.o===own)?.x??ball.x,list.find(i=>i.o===own)?.y??ball.y,2.3);if(q){const nm=G.sn(own.pl.n),fs=Math.max(11,Math.min(16,q[2]*.5));c.font='700 '+Math.round(fs*dpr)+'px Barlow,sans-serif';const w=c.measureText(nm).width+10*dpr;c.fillStyle='rgba(15,23,42,.8)';c.beginPath();c.roundRect(q[0]-w/2,q[1]-fs*1.6*dpr,w,fs*1.4*dpr,4*dpr);c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(nm,q[0],q[1]-fs*.9*dpr)}}
   return}
 }
 // Eins og aðalmyndavél í sjónvarpsútsendingu: föst hátt uppi í aðalstúkunni við miðlínu,
 // snýst (pan/tilt) til að fylgja boltanum og þysjar aðeins inn þegar leikurinn er á öðrum vallarhelmingi.
 if(!live.cam||live.snap){live.cam={x:ball.x,y:ball.y,zoom:1};live.snap=false}
 const cam=live.cam,fo=focus||ball;cam.x+=(G.clamp(fo.x,6,PW-6)-cam.x)*.045;cam.y+=(G.clamp(fo.y,8,PH-8)-cam.y)*.03;
 const CX=PW/2,CY=PH+34,CZ=22;
 const tx=cam.x,ty=34+(cam.y-34)*.55,tz=0;
 let fx=tx-CX,fy=ty-CY,fz=tz-CZ;const fl=Math.hypot(fx,fy,fz);fx/=fl;fy/=fl;fz/=fl;
 // hægri = f × upp(0,0,1), upp = hægri × f   (y-ás vallarins vísar frá myndavélinni, svo snúum hægri við)
 let rx=fy,ry=-fx,rz=0;const rl=Math.hypot(rx,ry);rx/=rl;ry/=rl;rx=-rx;ry=-ry;
 const ux=-(ry*fz-rz*fy),uy=-(rz*fx-rx*fz),uz=-(rx*fy-ry*fx);
 const want=1+Math.min(.35,Math.abs(cam.x-CX)/PW*.7);cam.zoom+=(want-cam.zoom)*.03;
 const F=W*fl/44*cam.zoom;
 const P=(x,y,z=0)=>{const vx=x-CX,vy=y-CY,vz=z-CZ,Z=vx*fx+vy*fy+vz*fz;if(Z<.5)return null;const Xc=vx*rx+vy*ry+vz*rz,Yc=vx*ux+vy*uy+vz*uz;return [W/2+Xc*F/Z,H*.5-Yc*F/Z,F/Z]};live.P3=P;
 // himinn og stúka
 const wxi=live.m.wxInfo,sky=c.createLinearGradient(0,0,0,H*.4);
 if(!wxi||wxi.night){sky.addColorStop(0,'#0b1220');sky.addColorStop(1,'#1e293b')}else if(wxi.kind==='clear'){sky.addColorStop(0,'#5b9bd5');sky.addColorStop(1,'#b9d7ef')}else{sky.addColorStop(0,'#64748b');sky.addColorStop(1,'#a3aebd')}
 c.fillStyle=sky;c.fillRect(0,0,W,H);
 const st=[P(-70,-4,0),P(175,-4,0),P(175,-30,16),P(-70,-30,16)];
 if(st.every(Boolean)){c.fillStyle='#1f2937';c.beginPath();st.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.fill();
  const cols=['#e5e7eb','#94a3b8','#475569','#cbd5e1',live.kits[0].main];const fill=live.m.att?live.m.att.fill:.7;for(const [u,v,k,hh] of CROWD){if((hh??((u*9301+v*49297)%1))>fill)continue;const q=P(-70+u*245,-5-v*24,1+v*14);if(q){c.fillStyle=cols[k];c.fillRect(q[0],q[1],Math.max(1,q[2]*.22),Math.max(1,q[2]*.28))}}}
 // gras með röndum
 const quad=(x0,y0,x1,y1,col)=>{const q=[P(x0,y0),P(x1,y0),P(x1,y1),P(x0,y1)];if(!q.every(Boolean))return;c.fillStyle=col;c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill()};
 quad(-8,-4,113,PH+8,'#2f7a3a');
 for(let i=0;i<14;i++)quad(i*PW/14,0,(i+1)*PW/14,PH,i%2?'#38884a':'#2f7d41');
 // línur
 c.strokeStyle='rgba(255,255,255,.88)';c.lineCap='round';
 const line=pts=>{c.lineWidth=Math.max(1,(P(52.5,34)[2])*.12);c.beginPath();let f=true;for(const [x,y,z=0] of pts){const q=P(x,y,z);if(!q){f=true;continue}f?c.moveTo(q[0],q[1]):c.lineTo(q[0],q[1]);f=false}c.stroke()};
 const seg=(x0,y0,x1,y1,n=12)=>Array.from({length:n+1},(_,i)=>[x0+(x1-x0)*i/n,y0+(y1-y0)*i/n]);
 line([...seg(0,0,PW,0),...seg(PW,0,PW,PH,4),...seg(PW,PH,0,PH),...seg(0,PH,0,0,4)]);line(seg(PW/2,0,PW/2,PH,6));
 line(Array.from({length:41},(_,i)=>[PW/2+9.15*Math.cos(i/40*Math.PI*2),PH/2+9.15*Math.sin(i/40*Math.PI*2)]));
 for(const s0 of [0,1]){const d=s0?-1:1,x0=s0?PW:0;line([[x0,PH/2-20.16],[x0+d*16.5,PH/2-20.16],...seg(x0+d*16.5,PH/2-20.16,x0+d*16.5,PH/2+20.16,4),[x0,PH/2+20.16]]);line([[x0,PH/2-9.16],[x0+d*5.5,PH/2-9.16],[x0+d*5.5,PH/2+9.16],[x0,PH/2+9.16]]);
  line(Array.from({length:15},(_,i)=>{const an=-.93+i/14*1.86;return [x0+d*(11+9.15*Math.cos(an)),PH/2+9.15*Math.sin(an)]}).filter(([x])=>Math.abs(x-x0)>16.5))}
 // mörk (aftari fyrst)
 const goal=x0=>{const d=x0?1:-1,y1=PH/2-3.66,y2=PH/2+3.66;c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;
  for(let i=0;i<=8;i++){const y=y1+(y2-y1)*i/8;const q1=P(x0+d*2,y,0),q2=P(x0+d*2,y,2.44),q3=P(x0,y,2.44);if(q1&&q2&&q3){c.beginPath();c.moveTo(q1[0],q1[1]);c.lineTo(q2[0],q2[1]);c.lineTo(q3[0],q3[1]);c.stroke()}}
  for(let i=0;i<=4;i++){const z=2.44*i/4;const q1=P(x0+d*2,y1,z),q2=P(x0+d*2,y2,z);if(q1&&q2){c.beginPath();c.moveTo(q1[0],q1[1]);c.lineTo(q2[0],q2[1]);c.stroke()}}
  c.strokeStyle='#fff';c.lineWidth=Math.max(2,(P(x0,PH/2)||[0,0,8])[2]*.12);const pts=[P(x0,y1,0),P(x0,y1,2.44),P(x0,y2,2.44),P(x0,y2,0)];if(pts.every(Boolean)){c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()}};
 goal(0);goal(PW);
 // leikmenn og bolti, raðað eftir fjarlægð
 const items=list.map(p=>({...p,d:p.y}));items.push({ball:1,x:ball.x,y:ball.y,d:ball.y});items.sort((p,q)=>p.d-q.d);
 const tnow=live.pos*DT;
 for(const it of items){
  if(it.ball){const sh=P(it.x,it.y,0),q=P(it.x,it.y,.11+ball.z);if(!q||!sh)continue;const r=Math.max(2.5,q[2]*.2);
   c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(sh[0],sh[1],r*1.1,r*.45,0,0,7);c.fill();
   c.fillStyle='#fff';c.beginPath();c.arc(q[0],q[1]-r*.2,r,0,7);c.fill();c.strokeStyle='#1e293b';c.lineWidth=Math.max(.6,r*.18);c.stroke();continue}
  const {o,x,y}=it,q=P(x,y,0);if(!q)continue;const s1=q[2],gk=o.pos==='GK',kit=live.kits[o.t],shirt=gk?live.gk[o.t]:kit.main;
  const idx=m_idx(o),cel=live.celeb&&live.celeb.team===o.t,scorer=cel&&o.pl.id===live.celeb.by,run=Math.sin(tnow*9+idx)*.22,sx=q[0],sy0=q[1],sy=sy0-(cel?Math.abs(Math.sin(performance.now()/(scorer?110:160)+idx))*s1*(scorer?.55:.25):0);
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(sx+s1*.15,sy0,s1*.42,s1*.14,0,0,7);c.fill();
  {const up=cel,ar=up?-.62*s1:0,sw=up?Math.sin(performance.now()/90+idx)*.15*s1:run*s1*.5;c.strokeStyle=SKIN[idx%5];c.lineWidth=Math.max(1.2,s1*.11);c.lineCap='round';c.beginPath();c.moveTo(sx-s1*.26,sy-s1*1.45);c.lineTo(sx-s1*.48,sy-s1*1.02+ar+sw);c.moveTo(sx+s1*.26,sy-s1*1.45);c.lineTo(sx+s1*.48,sy-s1*1.02+ar-sw);c.stroke()}
  c.strokeStyle='#111827';c.lineWidth=Math.max(1.5,s1*.16);c.lineCap='round';
  c.beginPath();c.moveTo(sx-s1*.1,sy-s1*.9);c.lineTo(sx-s1*.1+run*s1,sy);c.moveTo(sx+s1*.1,sy-s1*.9);c.lineTo(sx+s1*.1-run*s1,sy);c.stroke();
  c.fillStyle=gk?'#111827':kit.trim;c.beginPath();c.roundRect(sx-s1*.24,sy-s1*1.02,s1*.48,s1*.3,s1*.06);c.fill();
  if(gk||!G.shirt3D){c.fillStyle=shirt;c.beginPath();c.roundRect(sx-s1*.27,sy-s1*1.55,s1*.54,s1*.58,s1*.12);c.fill()}else G.shirt3D(c,sx-s1*.27,sy-s1*1.55,s1*.54,s1*.58,kit,s1*.12);
  c.beginPath();c.roundRect(sx-s1*.27,sy-s1*1.55,s1*.54,s1*.58,s1*.12);c.strokeStyle=gk?'#fff':kit.trim;c.lineWidth=Math.max(.8,s1*.05);c.stroke();
  c.fillStyle=SKIN[idx%5];c.beginPath();c.arc(sx,sy-s1*1.72,s1*.15,0,7);c.fill();
  if(s1>9){const nc=cdist(shirt,'#ffffff')>60000?'#fff':'#0f172a';c.font='800 '+Math.round(s1*.3)+'px Barlow,sans-serif';c.textAlign='center';c.textBaseline='middle';if(!gk&&kit.pat&&kit.pat!=='plain'){c.lineWidth=Math.max(1,s1*.06);c.strokeStyle=nc==='#fff'?'#0f172a':'#fff';c.strokeText(String(m_num(o)),sx,sy-s1*1.27)}c.fillStyle=nc;c.fillText(String(m_num(o)),sx,sy-s1*1.27)}
  if(o===own){const nm=G.sn(o.pl.n);const fs=Math.max(11,Math.min(18,s1*.4));c.font='700 '+Math.round(fs*dpr)+'px Barlow,sans-serif';const w=c.measureText(nm).width+10*dpr;c.fillStyle='rgba(15,23,42,.82)';c.beginPath();c.roundRect(sx-w/2,sy-s1*2.1-fs*1.6*dpr,w,fs*1.4*dpr,4*dpr);c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(nm,sx,sy-s1*2.1-fs*.9*dpr)}
 }
}
function m_idx(o){return live.m.p.indexOf(o)}
function m_num(o){return live.m.p.filter(z=>z.t===o.t).indexOf(o)%11+1}
function hud(){
 const m=live.m,F=live.fr[Math.floor(live.pos)]||live.fr[0];
 radTick();if(F.t>=900)telur('m15');if(F.h===2)telur('half');
 if(G.touchHud&&live.tab==='tl')G.touchHud(live);
 const st=(F&&F.st&&!(m.over&&live.pos>=live.fr.length-1.01))?F.st:m.st,tot=st[0].poss+st[1].poss||1,pos=Math.round(st[0].poss/tot*100);
 $('#lScore').textContent=F.sc.join(' – ');$('#lClock').textContent=clockText(live.halfBreak&&F.h===2?{t:2700,h:1}:F);
 const ev=m.events.filter(e=>e.type==='goal'&&e.k<=live.pos);const gl=t0=>ev.filter(e=>e.t===t0).map(e=>{live.nm=live.nm||{};if(e.by!=null&&!(e.by in live.nm)){const p=S().players.find(x=>x.id===e.by);live.nm[e.by]=p?G.sn(p.n):''}const n=e.by!=null?live.nm[e.by]:'';return (n?n+' ':'')+e.min+'′'+(e.pen?' ('+t('pen.')+')':'')}).join(', ');$('#lgA').textContent=gl(0);$('#lgB').textContent=gl(1);
 const kA=live.kits[0].main,kB=live.kits[1].main,vis=c=>cdist(c,'#ffffff')<12000?'#94a3b8':c;
 const rows=[['Possession',pos+'%',(100-pos)+'%',pos,100-pos],['Shots',st[0].shots,st[1].shots],['On target',st[0].ot,st[1].ot],['xG',G.dec(st[0].xg,2),G.dec(st[1].xg,2)],['Corners',st[0].corners,st[1].corners],['Fouls',st[0].fouls,st[1].fouls],['Yellow cards',st[0].yel,st[1].yel],['Red cards',st[0].red,st[1].red]];
 {const mi=$('#lMini');if(mi){const r3=[['Shots',st[0].shots+' ('+st[0].ot+')',st[1].shots+' ('+st[1].ot+')'],['xG',G.dec(st[0].xg,2),G.dec(st[1].xg,2)]];
  mi.innerHTML=`<div class="mmPos"><b>${pos}%</b><span>${t('Possession')}</span><b>${100-pos}%</b></div><div class="mmBar"><i style="width:${pos}%;background:${vis(kA)}"></i><i style="width:${100-pos}%;background:${vis(kB)}"></i></div><div class="mmRow">${r3.map(([n,a,b])=>`<div><b>${a}</b><span>${t(n)}</span><b>${b}</b></div>`).join('')}</div>`}}
 if(live.tab&&live.tab!=='st'&&live._hs&&performance.now()-live._hs<2000){}else{live._hs=performance.now();
 $('#lStats').innerHTML=rows.map(([n,a,b,x=+a,y=+b])=>{const T=(+x)+(+y)||1;return `<div class="mstat"><div><b>${a}</b><span>${t(n)}</span><b>${b}</b></div><div class="mbar"><i style="width:${x/T*100}%;background:${vis(kA)}"></i><i style="width:${y/T*100}%;background:${vis(kB)}"></i></div></div>`}).join('')}
 const mc=$('#lMom');if(mc&&mc.clientWidth){const w=mc.clientWidth||260;mc.width=w*dpr;mc.height=64*dpr;const g=mc.getContext('2d');g.scale(dpr,dpr);const mx=Math.max(3,...live.momentum.map(Math.abs)),bw=w/19;g.fillStyle='#8884';g.fillRect(0,32,w,1);live.momentum.forEach((v,i)=>{if(!v)return;const h=Math.abs(v)/mx*30;g.fillStyle=v>0?vis(kA):vis(kB);g.fillRect(i*bw+2,v>0?32-h:33,bw-4,h)});g.fillStyle='#16a34a';g.fillRect(Math.min(w-2,m.t/5400*w),0,2,64)}
 const u=live.uT;$('#lRatings').innerHTML=`<table>${m.p.filter(o=>o.t===u&&(o.mins>0||!o.off)).map(o=>`<tr${o.off?'':` class="click" data-psub="${m.p.indexOf(o)}" title="${t('Make a substitution')}"`}><td class="small">${o.pos}</td><td class="small">${esc(G.sn(o.pl.n))}${o.g?' ('+o.g+')':''}${o.off&&!o.sentOff?' ↓':''}${o.sentOff?' ('+t('red')+')':''}</td><td style="width:70px"><div class="bar"><i style="width:${o.e}%;background:${o.e>70?'var(--acc)':o.e>50?'var(--amb)':'var(--red)'}"></i></div></td><td class="n"><span class="rt ${m.rate(o)>=7.5?'hi':m.rate(o)<6?'lo':''}" data-t="${G.mrTier?G.mrTier(m.rate(o)):3}">${G.dec(m.rate(o),1)}</span></td></tr>`).join('')}</table>`
}
function clockText(F){const half=F.h===1?45:90,mn=Math.floor(F.t/60)+1;return mn>half?half+'+'+(mn-half)+'′':mn+'′'}
// liðin skipta um vallarhelming í hálfleik: vélin heldur sömu stefnu, en það sem sést er speglað í seinni hálfleik
// sá sem fær rautt spjald hverfur ekki á staðnum: hann stendur fyrst hjá dómaranum og gengur svo niðurlútur af velli
function utAf(i,p,A){const k=live.ut&&live.ut[i];if(k==null||p<k-8)return null;const o=live.m.p[i];if(!o||!o.sentOff)return null;const x0=A.P[i*2],y0=A.P[i*2+1],bid=k+18,t=(p-bid)*DT,hx=52.5+(o.t?5:-5),hy=-2.4,d=Math.hypot(hx-x0,hy-y0),v=2.5,dur=d/v;if(t>dur||p-k>240||(live.fr[k]&&live.fr[k].h!==A.h))return null;const u=t<=0?0:G.clamp(t/dur,0,1);return {o,x:x0+(hx-x0)*u,y:y0+(hy-y0)*u,yc:0,ut:1,sad:t>-1?1:0,calm:1}}
function record(){const m=live.m,n=m.p.length,P=new Float32Array(n*2),f=new Uint8Array(n),mir=m.half===2;m.p.forEach((o,i)=>{P[i*2]=mir?PW-o.x:o.x;P[i*2+1]=mir?PH-o.y:o.y;f[i]=(o.off?1:0)|(o.yc&&!o.sentOff?2:0)});
 // tölfræðin í hverjum ramma: uppfærð fimmta hvern ramma og strax við skot eða mark (annars sýndi fagnið gamlar tölur)
 const sk=m.st[0].shots+m.st[1].shots+100*(m.score[0]+m.score[1])+1e4*(m.st[0].ot+m.st[1].ot);
 if(!live.stS||live.fr.length%5===0||sk!==live.stK){live.stK=sk;live.stS=m.st.map(o=>({...o}))}
 // sá sem tekur útspark/aukaspyrnu/horn leggur boltann niður rétt áður en hann tekur spyrnuna
 if(m.spTaker&&m.pauseFor>1.4&&m.pauseFor<2.4&&m.spKind&&m.spKind!=='throw'&&live.placed!==m.spTaker){live.placed=m.spTaker;live.q.push({e:{type:'place',by:m.spTaker.pl.id,t:m.spTaker.t},k:live.fr.length})}
 if(!(m.pauseFor>0))live.placed=null;
 live.fr.push({t:m.t,h:m.half,n,P,f,dead:m.pauseFor>1.5?1:0,b:mir?[PW-m.ball.x,PH-m.ball.y,m.ball.z]:[m.ball.x,m.ball.y,m.ball.z],own:m.ball.state==='owned'?m.ball.owner:-1,sc:[...m.score],st:live.stS});
 if(G.M3)try{G.M3.rec(live)}catch(err){console.error('M3',err)}
 if(m.fun&&view!=='full')for(const x of m.fun)if(!x.hl&&m.t>=(x.min-1)*60){x.hl=1;const k=live.fr.length-1;live.hit=live.hit<0?k:Math.min(live.hit,k)}
 const old=live.fr.length-600;if(old>0&&live.fr[old])live.fr[old]=null}
function simStep(){if(live.m.over)return false;live.m.step();record();return true}
function simTo(k){while(live.fr.length-1<k&&simStep()){}}
function process(){
 const m=live.m;
 while(live.q.length&&live.q[0].k<=live.pos){if(live.celeb&&live.celeb.rifr&&live.phase!=='ff')break;const {e,k}=live.q.shift();e.k=k;const quiet=live.phase==='ff';onEvent(e);if(quiet&&live.flash&&e.type!=='goal')live.flash=null}
}
// klippir yfir dauðan bolta þar til rétt áður en spyrnan er tekin
function skipDead(){if(live.q.some(q=>q.e.type==='stimpingar'||q.e.type==='motmaeli'||q.e.eftir))return;let j=Math.floor(live.pos)+1;const lim=j+430;while(j<lim&&!live.m.over){simTo(j+1);const f=live.fr[j];if(!f||f.bs!=='dead'||f.h!==live.fr[Math.floor(live.pos)].h)break;j++}
 const to=j-Math.round(2.1/DT);if(to>live.pos+7){live.pos=to;live.snap=true;live.cutAt=j}}
function loop(now){
 if(!live)return;
 const m=live.m,dt=G.clamp((now-live.last)/1000,0,.1);live.last=now; // tími rammans getur verið á undan smellinum: aldrei aftur á bak
 
 if(live.away||!$('#lPitch')){live.away=true;requestAnimationFrame(loop);return}
 const last=()=>live.fr.length-1;
 if(live.celeb&&now>live.celeb.t0+live.celeb.dur){let r=live.celeb.rep;live.celeb=null;live.snap=true;if(Array.isArray(r)){live.reps=r.slice(1);r=r[0]}if(r&&live.fr[r.from]&&!live.paused)live.replay={...r,pos:r.from,t0:now}}
 if(live.intro&&now>live.intro.t0+live.intro.dur){live.intro=null;live.snap=true;live.ffFrame=null}
 // upphafsflautið: strax í 2D, en eftir upphafsatriðið í 3D
 if(!live.kick0&&!live.intro&&now>live.t00+(is3d?900:250)){live.kick0=1;if(G.sfx&&G.sfx.kickoff)G.sfx.kickoff()}
 // vélin sleppir vítapunktinum alltaf, líka þótt spólað hafi verið yfir spyrnuna
 if(live.penFocus&&live.pos>live.penFocus.k+16/DT)live.penFocus=null;
 if(is3d&&live.r3&&!live.replay&&!live.celeb&&!live.paused&&!live.gag&&live.phase!=='ff'&&speed<=1&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const r=G.M3.saveRep(live);if(r){const g=m.p[r.by];live.replay={...r,pos:r.from,t0:now,label:t('Replay'),sub:g?G.sn(g.pl.n):''};live.snap=true}
  else{const q=G.M3.trickRep(live);if(q){const g=m.p[q.trk.i],n=G.TR3.NM[q.trk.kind];live.replay={...q,pos:q.from,t0:now,label:t('Replay'),sub:n[G.lang==='is'?'is':'en'].replace('!','')+(g?' · '+G.sn(g.pl.n):'')};live.flash=null;live.snap=true}}}
 if(live.replay&&!live.paused){const r=live.replay,prev=r.pos;r.pos+=dt*r.rate/DT;
  if(r.pos>=r.to||!live.fr[Math.floor(r.pos)]){const n=live.reps&&live.reps.shift();live.snap=true;if(n&&live.fr[n.from])live.replay={...n,pos:n.from,t0:now-1000};else{live.replay=null;live.repOut=now;if(live.reps&&live.phase==='clip'&&live.hit<0)live.clipEnd=Math.min(live.clipEnd,live.pos+1);live.reps=null}}}
 if(!live.paused&&!live.gag&&!live.intro&&!(live.celeb&&live.celeb.hold)&&!live.replay){
  const slow=live.slow&&live.pos<live.slow.until?live.slow.rate:1;if(live.slow&&live.pos>=live.slow.until)live.slow=null;
  // dauður bolti (beðið eftir hornspyrnu, aukaspyrnu, útsparki): spólað hratt yfir biðina
  const deadF=live.fr[Math.floor(live.pos)],R3=is3d&&!!live.r3&&!!G.M3,inPen=live.penUntil&&live.pos<live.penUntil,dead=deadF&&(R3?deadF.d3:deadF.dead)&&!inPen?4:1;
  // í 3D er klippt yfir langa bið (eins og í sjónvarpi) í stað þess að spóla hratt
  if(R3&&dead>1&&live.phase!=='ff')skipDead();const full3=R3&&view==='full',LA=R3?G.M3.LOOK+(full3?6:0):G.M3?9:1;
  // „Allur leikurinn“ í 3D: spilað hratt, en hægt mjúklega niður í rauntíma þegar skot eða flott brella er að koma
  let rate=rateOf();if(full3&&speed<3){for(const {e,k} of live.q){const a=e.type==='shot'?[13,8]:e.type==='trick'&&e.ok&&G.TR3&&G.TR3.fancy(e.tr)?[6,Math.round((e.d+1.1)/DT)]:null;if(a&&k-live.pos<a[0])live.near=Math.max(live.near||0,k+a[1])}
   const near=live.pos<live.near||inPen,to=near?Math.min(rate,speed<=1?1.25:2.2):rate;live.vr=live.vr==null?to:live.vr+(to-live.vr)*(1-Math.exp(-dt*(near?9:3)));rate=live.vr}
  if(live.phase==='play'){if(G.leikGeyma&&now-(live.gmT||0)>9000){live.gmT=now;G.leikGeyma(live)}live.pos+=dt*rate*slow*dead/DT;simTo(Math.ceil(live.pos)+LA);live.pos=Math.min(live.pos,last())}
  else if(live.phase==='ff'){
   // myndin stendur kyrr á meðan, svo hermt er eins hratt og tölvan leyfir (~14 ms á ramma);
   // skjámyndin er þó sýnd í minnst 0,7 sek svo ekki verði hratt flökt milli dökks og ljóss
   if(live.ffHit==null){const t0=performance.now();live.hit=-1;while(performance.now()-t0<14&&live.hit<0&&simStep())if(m.half===2&&!live.hf){live.hf=1;break} // hlé strax í hálfleik: breytingar þar gilda frá fyrstu mínútu seinni hálfleiks
    if(live.hit>=0){live.ffHit=live.hit;live.hit=-1}}
   if(live.ffHit!=null&&now-(live.ffT0||0)>=700){live.hit=live.ffHit;live.ffHit=null}
   if(live.hit>=0){
    const lead=Math.round((view==='high'?8:6)/DT);
    live.phase='clip';live.pos=Math.max(live.floor,live.hit-lead);live.clipEnd=Math.max(live.hit+TAIL,live.penUntil||0);live.hit=-1;
    // byrji myndskeiðið á dauðum bolta er klippt strax að spyrnunni (annars sæist einn stakur rammi áður)
    const f0=live.fr[Math.floor(live.pos)];if(R3&&f0&&f0.d3&&!(live.penUntil&&live.pos<live.penUntil))skipDead()
   }else live.pos=live.ffHit!=null?Math.max(live.floor,Math.min(last(),live.ffHit-Math.round(9/DT))):last()
  }else{ // clip
   live.pos+=dt*rateOf()*slow*dead/DT;simTo(Math.ceil(live.pos)+LA);
   if(live.hit>=0){live.clipEnd=Math.max(live.clipEnd,live.hit+TAIL,live.penUntil||0);live.hit=-1}
   live.pos=Math.min(live.pos,last());
   if(live.pos>=live.clipEnd||m.over&&live.pos>=last()){live.floor=Math.ceil(live.pos);if(G.leikGeyma)G.leikGeyma(live);live.phase=view==='full'?'play':'ff'}
  }
 }
 process();
 if(live.halfBreak&&!live.hfG){live.hfG=1;if(G.leikGeyma)G.leikGeyma(live)}
 if(live._pz!==!!live.paused){live._pz=!!live.paused;const r=$('#mvRoot');if(r)r.classList.toggle('isPaused',live._pz)}
 funTick(now);
 if(G.Mood)G.Mood.tick(live,now,dt,{rate:rateOf()});
 draw();
 if(!live._h||now-live._h>300){hud();live._h=now}
 if(m.over&&live.pos>=last()-.01){process();hud();const f=live.f;if(!live.done){live.done=true;const go=()=>{if(live&&live.m===m&&!live.finGone){live.finGone=true;telur('horfd');finish(f,m)}};live.finGo=go;setTimeout(go,finScene(now)?4600:1800)}}
 requestAnimationFrame(loop)
}
G.matchSkip=()=>{if(!live)return false;if(live.intro){live.intro.dur=0;return true}if(live.fin&&live.finGo&&!live.finGone){live.finGo();return true}if(live.replay){live.replay=null;live.reps=null;live.snap=true;live.repOut=performance.now();return true}if(live.celeb&&live.celeb.hold){live.celeb.dur=0;return true}return false};
function finish(f,m){if(live&&live.r3){try{live.r3.dispose()}catch(e){}}live=null;if(G.leikEyda)G.leikEyda();if(G.sfx)G.sfx.end(1.2);if(m._keep!=null)G.seedRng((m._keep^0x5bd1e995)>>>0||1);delete S().inMatch;G.finishUserMatch(f,m);G.UI.view='post';G.render();window.scrollTo(0,0)}

{const D={"Match controls":"Stjórn leiksins","Make a substitution":"Gera skiptingu","Score":"Staðan","Injury: make a substitution":"Meiðsli: gerðu skiptingu","Your players":"Þínir leikmenn","Win probability":"Sigurlíkur","Draw":"Jafntefli","Watch in":"Horfa í","More":"Meira","Shouts":"Köll","Team":"Liðið"};if(G.dict)for(const k in D)if(!(k in G.dict))G.dict[k]=D[k]}
// ---- Leikgreining aðstoðarþjálfarans: af hverju fór leikurinn svona, og ein tillaga ----
G.matchAnalysis=(st,ev,u,score,ratings,style,half)=>{const o=1-u,gf=score[u],ga=score[o],L=[],x=st.map(z=>z.xg||0),f2=v=>v.toFixed(1).replace('.',G.lang==='is'?',':'.');
 const conc=ev.filter(e=>e.type==='goal'&&e.t===o),spC=conc.filter(e=>e.sp).length,hdC=conc.filter(e=>e.tech==='header').length,tot=st[0].poss+st[1].poss||1,poss=Math.round(st[u].poss/tot*100);
 const xg=t('xG {a}–{b}',{a:f2(x[u]),b:f2(x[o])});
 if(half)L.push(gf>ga?t('We lead, and {xg}.',{xg}):gf<ga?t('We are behind, {xg}.',{xg}):t('All square at the break, {xg}.',{xg}));
 else if(gf>ga)L.push(x[u]<x[o]-.4?t('We won, but we were lucky: they created more ({xg}).',{xg}):t('A deserved win ({xg}).',{xg}));
 else if(gf<ga)L.push(x[u]>x[o]+.4?t('Unlucky: we created more ({xg}) but did not take our chances.',{xg}):t('They were the better side ({xg}).',{xg}));
 else L.push(Math.abs(x[u]-x[o])<.4?t('A fair draw ({xg}).',{xg}):x[u]>x[o]?t('We should have won this ({xg}).',{xg}):t('A point we can be happy with ({xg}).',{xg}));
 if(st[o].shots>=Math.max(6,st[u].shots*1.6))L.push(t('They got too much space: {a} shots against our {b}.',{a:st[o].shots,b:st[u].shots}));
 if(spC)L.push(t('{n} of the goals we conceded came from set pieces.',{n:spC}));
 if(st[u].shots>=10&&st[u].ot<=Math.round(st[u].shots*.28))L.push(t('Poor finishing: only {a} of {b} shots on target.',{a:st[u].ot,b:st[u].shots}));
 if(ratings){const low=ratings[u].filter(r=>r.mins>=45).sort((a,b)=>a.r-b.r)[0];if(low&&low.r<6)L.push(t('{name} had a difficult day ({r}).',{name:G.sn(low.name),r:f2(low.r)}))}
 let tip;
 if(style>0&&ga>=(half?2:3))tip=t('Try Balanced: going all out left us open at the back.');
 else if(st[o].shots>=Math.max(6,st[u].shots*1.6))tip=t('Tighten the midfield: a defensive midfielder, or 4-4-2 / 5-3-2.');
 else if(poss<40&&st[u].shots<(half?4:8))tip=t('We could not keep the ball. More players in midfield would help.');
 else if(spC>=2||hdC>=2)tip=t('We need stronger players in the air at the back.');
 else if(gf<=ga&&x[u]>x[o])tip=t('Keep doing the same things: the goals will come.');
 else if(gf>ga)tip=t('Keep the same setup.');
 if(tip)L.push('→ '+tip);
 return L};
// ---- Eftir leik: saga leiksins (stór úrslit, mörk, maður leiksins, xG-ferill, tölfræði, einkunnir) ----
{const D={"Win":"Sigur","Draw":"Jafntefli","Loss":"Tap","Half-time {a}–{b}":"Hálfleikur {a}–{b}","How the match went":"Gangur leiksins","Expected goals (xG) over the match. Dots are goals.":"Vænt mörk (xG) yfir leikinn. Punktarnir eru mörk.","Your best player":"Bestur í þínu liði","goal":"mark","goals":"mörk","assist":"stoðsending","assists":"stoðsendingar","Fireworks!":"Flugeldasýning!","The comeback! Nobody left at half-time.":"Endurkoman! Enginn fór heim í hálfleik.","Winner at the death.":"Sigurmark á elleftu stundu.","Goalless. Extra cake for the goalkeepers.":"Markalaust. Markverðirnir fá aukaköku.","This one stays out of the autobiography.":"Þessi fer ekki í ævisöguna.","The ball just would not go in.":"Boltinn vildi bara ekki inn.","Snatched a point at the end.":"Stigi bjargað í blálokin.","Three points in the bag.":"Þrjú stig í hús.","Points shared.":"Stigunum deilt.","A loss. Onwards.":"Tap. Áfram gakk.","A clean sheet and three points.":"Hreint mark og þrjú stig.","Your team":"Þitt lið","min":"mín."};if(G.dict)for(const k in D)if(!(k in G.dict))G.dict[k]=D[k]}
G.postmatch=()=>{
 const s=S(),r=s.lastMatch;if(!r)return '';
 const H=s.clubs[r.home],A=s.clubs[r.away],u=r.home===s.user?0:1,o=1-u,name=id=>{const p=s.players.find(x=>x.id===id);return p?p.n:''},last=n=>esc(G.sn(n));
 const f2=v=>v.toFixed(2).replace('.',G.lang==='is'?',':'.'),f1=v=>v.toFixed(1).replace('.',G.lang==='is'?',':'.');
 const goals=r.events.filter(e=>e.type==='goal'),reds=r.events.filter(e=>e.type==='card'&&e.card==='red');
 const all=[...r.ratings[0].map(x=>({...x,tm:0})),...r.ratings[1].map(x=>({...x,tm:1}))].sort((a,b)=>b.r-a.r),motm=all[0],myBest=all.find(x=>x.tm===u);
 const st=r.stats,tot=st[0].poss+st[1].poss||1,gf=r.score[u],ga=r.score[o],res=gf>ga?'W':gf<ga?'L':'D';
 const ht=[0,1].map(k=>goals.filter(e=>e.t===k&&e.min<=45).length);
 let kits;try{kits=kitsFor(H,A)}catch(e){kits=[{main:H.col[0]},{main:A.col[0]}]}
 const kc=kits.map(k=>/^#[0-9a-f]{6}$/i.test(k.main)?k.main:'#888888');
 // litir sem sjást á báðum þemum: of ljós litur fær dekkri útgáfu í ljósu, of dökkur ljósari í dökku
 const L=c=>G.lum?G.lum(c):.5,cL=c=>L(c)>.62?'#7b8a83':c,cD=c=>L(c)<.04?'#9fb3a8':c;
 // fyrirsögn sem segir sögu leiksins (stutt og létt)
 const myG=goals.filter(e=>e.t===u),thG=goals.filter(e=>e.t===o);
 let behind=false;{let a=0,b=0;for(const e of goals.slice().sort((x,y)=>x.min-y.min)){if(e.t===u)a++;else b++;if(b>a)behind=true}}
 const decider=res==='W'?myG.slice().sort((x,y)=>x.min-y.min)[ga]:null,xu=st[u].xg||0,xo=st[o].xg||0;
 const frT=(a,b)=>G.lang==='is'?G.pair(a,b):G.pair(b,a),head=r.f&&r.f.fr?(res==='W'?frT('Sigur í æfingaleik. Hann telur ekki, en hann skaðar ekki.','A win in a friendly. It does not count, but it does no harm.'):res==='D'?frT('Jafntefli í æfingaleik. Enginn man þetta í maí.','A draw in a friendly. Nobody will remember this in May.'):frT('Tap í æfingaleik. Til þess eru þeir.','A defeat in a friendly. That is what they are for.')):res==='W'?(behind?t('The comeback! Nobody left at half-time.'):gf-ga>=3?t('Fireworks!'):decider&&decider.min>=85?t('Winner at the death.'):ga===0?t('A clean sheet and three points.'):(r.f&&r.f.cup?t('Through to the next round.'):t('Three points in the bag.')))
  :res==='D'?(gf===0?t('Goalless. Extra cake for the goalkeepers.'):myG.some(e=>e.min>=85)&&!thG.some(e=>e.min>=85)?t('Snatched a point at the end.'):t('Points shared.'))
  :(ga-gf>=3?t('This one stays out of the autobiography.'):xu>xo+.4?t('The ball just would not go in.'):t('A loss. Onwards.'));
 G._ftHead=head;
 const comp=(()=>{try{const f=r.f;if(f.cup){const c=G.cupOf(f);return esc(G.cupName(c))+(G.roundName?' · '+esc(G.roundName(c,f.ri)):'')}const lg=G.leagueOf(s.clubs[s.user]);return esc(lg.name)+(f.r?' · '+t('Round')+' '+f.r:'')}catch(e){return ''}})();
 const evList=k=>{const L=[...goals.filter(e=>e.t===k).map(e=>({m:e.min,h:`<i class="ic g" aria-hidden="true"></i><span>${last(name(e.by))}${e.pen?' ('+t('pen.')+')':''}${e.own?' ('+t('o.g.')+')':''}</span><em>${e.min}′</em>`})),...reds.filter(e=>e.t===k).map(e=>({m:e.min,h:`<i class="ic r" aria-hidden="true"></i><span>${last(name(e.by))}</span><em>${e.min}′</em>`}))].sort((a,b)=>a.m-b.m);return L.length?`<ul>${L.map(x=>`<li>${x.h}</li>`).join('')}</ul>`:''};
 const tm=(c,k)=>`<div class="ftTm">${G.crest(c,72)}<b>${esc(c.name)}</b>${k===u?`<span class="you">${t('Your team')}</span>`:''}</div>`;
 const hero=`<section class="ftHero" style="--hc:${kc[0]};--ac:${kc[1]}" aria-label="${t('Full time')}">
  <div class="ftTop"><span class="ftTag">${t('Full time')}</span><span class="ftComp">${comp}</span><span class="ftRes ${res}">${t(res==='W'?'Win':res==='D'?'Draw':'Loss')}${res==='D'&&r.f&&r.f.pen?' · '+t('Penalties')+' '+r.f.pen[u]+'–'+r.f.pen[o]+' ('+(r.f.w===s.user?t('Win'):t('Loss'))+')':''}</span></div>
  <div class="ftBoard">${tm(H,0)}<div class="ftMid"><div class="ftSc"><span>${r.score[0]}</span><i>–</i><span>${r.score[1]}</span></div><div class="ftHt">${t('Half-time {a}–{b}',{a:ht[0],b:ht[1]})}</div></div>${tm(A,1)}</div>
  <div class="ftEv"><div>${evList(0)}</div><div class="away">${evList(1)}</div></div>
  <p class="ftHead">${esc(head)}</p></section>`;
 // xG-ferill: uppsafnað xG hvors liðs, stigar á mínútu, punktur við hvert mark
 const chart=(()=>{const sh=r.shots;if(!sh||!sh.length)return '';
  const end=Math.max(90,...sh.map(x=>x[0]),...goals.map(e=>e.min)),W=(typeof innerWidth==='number'&&innerWidth<600)?380:640,Hh=(typeof innerWidth==='number'&&innerWidth<600)?200:190,pl=30,pr=66,pt=14,pb=24;
  const raw=[0,1].map(k=>sh.filter(x=>x[1]===k).reduce((a,x)=>a+x[2],0)),sc=[0,1].map(k=>raw[k]>0?(st[k].xg||raw[k])/raw[k]:1);
  const ser=[0,1].map(k=>{let c=0;const P=[[0,0]];for(const x of sh.filter(x=>x[1]===k).sort((a,b)=>a[0]-b[0])){P.push([x[0],c]);c+=x[2]*sc[k];P.push([x[0],c])}P.push([end,c]);return P});
  const ymax=Math.max(.5,...ser.map(P=>P[P.length-1][1])),step=ymax>2.5?1:.5,top=Math.ceil(ymax/step)*step;
  const X=m=>pl+m/end*(W-pl-pr),Y=v=>pt+(1-v/top)*(Hh-pt-pb);
  const at=(k,m)=>{const P=ser[k];let v=0;for(const p of P)if(p[0]<=m)v=p[1];return v};
  const grid=[];for(let v=0;v<=top+1e-9;v+=step)grid.push(`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl-6}" y="${Y(v)}" class="ax" text-anchor="end" dominant-baseline="middle">${v%1?f1(v):v}</text>`);
  const xt=[0,45,90].map(m=>`<text x="${X(m)}" y="${Hh-6}" class="ax" text-anchor="middle">${m}′</text>`).join('');
  const lines=[0,1].map(k=>`<polyline class="xl s${k}" points="${ser[k].map(p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join(' ')}"/>`).join('');
  // nafnamerki við enda línanna (ýtt í sundur ef þau skarast)
  let ly=[0,1].map(k=>Y(ser[k][ser[k].length-1][1]));if(Math.abs(ly[0]-ly[1])<33){const m=Math.max(pt+22,Math.min(Hh-pb-22,(ly[0]+ly[1])/2)),d=ly[0]<=ly[1]?-1:1;ly=[m+d*16.5,m-d*16.5]}
  const lab=[0,1].map(k=>`<g class="lab"><circle cx="${W-pr+8}" cy="${ly[k]}" r="4" class="s${k}f"/><text x="${W-pr+16}" y="${ly[k]-5}" dominant-baseline="middle">${esc([H,A][k].short||'')}</text><text x="${W-pr+16}" y="${ly[k]+8}" class="v" dominant-baseline="middle">${f2(ser[k][ser[k].length-1][1])}</text></g>`).join('');
  const gm=goals.map(e=>{const k=e.t,x=X(e.min),y=Y(at(k,e.min));return `<g class="gm"><circle cx="${x}" cy="${y}" r="6.5" class="s${k}f"/><title>${e.min}′ ${esc(name(e.by))}${e.own?' ('+t('o.g.')+')':''}</title></g>`}).join('');
  return `<div class="ftCard ftChart" style="--ca:${cL(kc[0])};--cb:${cL(kc[1])};--caD:${cD(kc[0])};--cbD:${cD(kc[1])}"><div class="row sp"><h3>${t('How the match went')}</h3><span class="small mut">xG ${f2(st[0].xg)} – ${f2(st[1].xg)}</span></div>
   <svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${t('Expected goals (xG) over the match. Dots are goals.')} ${esc(H.name)} ${f2(st[0].xg)}, ${esc(A.name)} ${f2(st[1].xg)}"><g class="gr">${grid.join('')}<line x1="${X(45)}" x2="${X(45)}" y1="${pt}" y2="${Hh-pb}" class="ht"/></g>${xt}${lines}${gm}${lab}</svg>
   <div class="small mut">${t('Expected goals (xG) over the match. Dots are goals.')}</div></div>`})();
 // maður leiksins
 const mStat=x=>[x.g?x.g+' '+(x.g>1?t('goals'):t('goal')):'',x.as?x.as+' '+(x.as>1?t('assists'):t('assist')):'',x.mins+' '+t('min')].filter(Boolean).join(' · ');
 const motmC=motm?`<div class="ftCard ftMotm"><div class="k">★ ${t('Player of the match')}</div><div class="row" style="flex-wrap:nowrap;gap:14px">${G.crest(motm.tm?A:H,44)}<div style="flex:1"><b class="nm">${esc(motm.name)}</b><div class="small mut">${esc(motm.pos)} · ${mStat(motm)}</div></div><span class="rt big" data-t="${G.mrTier(motm.r)}">${f1(motm.r)}</span></div>
  ${myBest&&myBest!==motm?`<div class="row sp small" style="border-top:1px solid var(--line);padding-top:10px"><span class="mut">${t('Your best player')}</span><span><b>${esc(myBest.name)}</b> <span class="rt" data-t="${G.mrTier(myBest.r)}">${f1(myBest.r)}</span></span></div>`:''}
  ${r.f&&r.f.cup?'':`<div class="small mut">${t('Provisional: {rank} in {league} (other games still to play)',{rank:G.ord(G.standings(G.leagueOf(s.clubs[s.user])).findIndex(x=>x.id===s.user)+1),league:esc(G.leagueOf(s.clubs[s.user]).name)})}</div>`}</div>`:'';
 const coach=(()=>{const L=G.matchAnalysis(r.stats,r.events,u,r.score,r.ratings,s.clubs[s.user].style||0,false),tip=L.filter(l=>l.startsWith('→ ')),rest=L.filter(l=>!l.startsWith('→ '));return `<div class="ftCard ftCoach"><div class="k">${t('Assistant manager')}</div><ul>${rest.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>${tip.map(l=>`<div class="tip">${esc(l.slice(2))}</div>`).join('')}</div>`})();
 // tölfræði sem stikur í litum liðanna
 const rowsS=[['Possession',Math.round(st[0].poss/tot*100),Math.round(st[1].poss/tot*100),'%'],['Shots',st[0].shots,st[1].shots],['On target',st[0].ot,st[1].ot],['xG',st[0].xg,st[1].xg,'x'],['Passes',st[0].passes,st[1].passes],['Pass accuracy',Math.round(st[0].passOk/Math.max(1,st[0].passes)*100),Math.round(st[1].passOk/Math.max(1,st[1].passes)*100),'%'],['Corners',st[0].corners,st[1].corners],['Fouls',st[0].fouls,st[1].fouls],['Yellow cards',st[0].yel,st[1].yel],['Red cards',st[0].red,st[1].red]];
 const fmt=(v,k)=>k==='x'?f2(v):k==='%'?v+'%':v;
 const stats=`<div class="ftCard"><h3>${t('Statistics')}</h3><div class="ftStats" style="--ca:${cL(kc[0])};--cb:${cL(kc[1])};--caD:${cD(kc[0])};--cbD:${cD(kc[1])}">${rowsS.map(([n,a,b,k])=>{const T=(+a)+(+b);return `<div class="fs"><b class="${a>b?'lead':''}">${fmt(a,k)}</b><span>${t(n)}</span><b class="${b>a?'lead':''}">${fmt(b,k)}</b><div class="fb"><i class="a" style="width:${T?a/T*100:0}%"></i><i class="b" style="width:${T?b/T*100:0}%"></i></div></div>`}).join('')}</div></div>`;
 const grp=p=>G.POS_GROUP&&G.POS_GROUP[p]||'';
 const rat=(list,c)=>`<div class="ftCard"><div class="row" style="gap:10px">${G.crest(c,28)}<h3>${esc(c.name)}</h3></div><table class="ftRat">${list.map(x=>`<tr class="${motm&&x.id===motm.id?'motm':''}"><td><span class="pos ${grp(x.pos)}">${x.pos}</span></td><td><span class="nm">${esc(x.name)}</span>${motm&&x.id===motm.id?' <span class="star" title="'+t('Player of the match')+'">★</span>':''}${x.g?` <span class="gi">${'<i class="ic g"></i>'.repeat(Math.min(4,x.g))}</span>`:''}${x.as?` <span class="small mut">+${x.as}A</span>`:''}</td><td class="n small mut">${x.mins}′</td><td class="n"><span class="rt" data-t="${G.mrTier(x.r)}">${f1(x.r)}</span></td></tr>`).join('')}</table></div>`;
 return `<div class="ft">${hero}<div class="ftGrid">${chart}<div class="ftSide">${motmC}${coach}</div></div><div class="ftGrid c">${stats}${rat(r.ratings[0],H)}${rat(r.ratings[1],A)}</div>
 ${G.postTalkHtml&&!(r.f&&r.f.fr)&&!s.mom?G.postTalkHtml(r):''}
 <div class="row ftEnd">${G.shareCard?`<button data-act="share">${G.lang==='is'?'Deila úrslitunum':'Share the result'}</button>`:''}<span style="flex:1"></span><button class="pri ftGo" data-act="nav:home">${t('Continue')} →</button></div></div>`
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const a=el.dataset.act;if(a==='mrest'){const n=G.restTired().length;G.toast(G.lang==='is'?(n===1?'Einn ferskur maður kominn inn.':n+' ferskir menn komnir inn.'):n+' fresh legs in.');G.save();G.render();return}if(a==='mwatch')startMatch(true);if(a==='mquick')startMatch(false);if(a.startsWith('m3d:')){is3d=a==='m3d:1';try{localStorage.vs2three=is3d?'1':'0'}catch{}if(is3d&&G.R3)G.R3.load();document.querySelectorAll('[data-act^="m3d:"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.act===a))}if(a.startsWith('pc:')){const f=G.todayUserFixture();if(f){const said=G.pressAnswer(f,a.slice(3));if(said)G.toast(said);G.save();G.render()}}});
// Ef farið er af leikskjánum heldur leikurinn sér í hléi og hægt er að fara aftur inn
G.liveMatch=()=>live&&!live.done?live:null;
G.returnToMatch=()=>{if(live&&live.r3){try{live.r3.dispose()}catch(e){}live.r3=null}
 if(!live)return;const s=S(),H=s.clubs[live.f.h],A=s.clubs[live.f.a];
 G.UI.view='match';G.render();
 $('#main').innerHTML=liveHtml(H,A);bindLive();resize();
 const el=$('#lFeed');if(el)el.innerHTML=live.feed.join('');
 live.away=false;live.last=performance.now();hud();subsPanel()
};
// Leikur sem var í gangi þegar síðan lokaðist: haldið áfram þar sem frá var horfið (framhald.js), í hléi þar til spilarinn ýtir á takkann
G.haldaAfram=()=>{
 const s=S(),d=G.leikSaekja&&G.leikSaekja();if(!d)return false;
 const f=G.todayUserFixture();if(!f||f.h!==s.inMatch.h||f.a!==s.inMatch.a)return false;
 const rng=G.rngState();
 try{
  const H=s.clubs[f.h],A=s.clubs[f.a],m=newMatch(f);for(const k of Object.keys(d.m))m[k]=d.m[k];if(m.afterPause)m.afterPause=m.framhald(m.afterPause.lysing);
  G.UI.view='match';G.render();
  const kits=kitsFor(H,A);if(G.merki){kits[0].bdg=G.merki(H,96);kits[1].bdg=G.merki(A,96)}
  const hl=!!d.l.halfBreak,fr=[];fr.length=d.k; // rammarnir halda númerum sínum, svo mörk og atvik vísa áfram á rétta staði
  live={m,f,kits,gk:gkCol(kits),last:performance.now(),flash:null,uT:f.h===s.user?0:1,momentum:Array(19).fill(0),feed:[],...d.l,
   fr,pos:d.k,q:d.q||[],phase:view==='full'?'play':'clip',clipEnd:d.k,hit:-1,paused:true,aftur:1,hf:m.half===2?1:0,hfG:hl?1:0,kick0:1,introDone:true};
  live.floor=d.k;record(); // engir rammar eru til fyrir þennan, svo aldrei er spólað aftur fyrir hann
  hlusta(m);G.seedRng(d.rng);
  $('#main').innerHTML=liveHtml(H,A);if(G.commentaryReset)G.commentaryReset();
  const el=$('#lFeed');if(el)el.innerHTML=live.feed.join('');if(G.Mood)G.Mood.start(live,f);
  bindLive();resize();live.t00=performance.now();hud();subsPanel();{const b=$('#lSnd');if(b){b.onclick=()=>G.hljSkipta?G.hljSkipta():G.sfx.toggle();if(G.hljSyna)G.hljSyna()}}
  requestAnimationFrame(loop);if(is3d&&G.R3)G.R3.load();telur('aftur');window.scrollTo(0,0);
  // vafrinn man hvar síðan stóð og skrunar þangað eftir endurhleðslu: völlurinn á að sjást
  try{history.scrollRestoration='manual'}catch(e){}setTimeout(()=>{if(live&&live.aftur)window.scrollTo(0,0)},120);addEventListener('load',()=>setTimeout(()=>{if(live&&live.aftur)window.scrollTo(0,0)},60),{once:true});
  return true
 }catch(e){console.error(e);live=null;G.seedRng(rng);G.leikEyda();return false}
};
// Annars er leikurinn kláraður strax (sömu úrslit og ef horft væri án breytinga)
G.resolvePendingMatch=()=>{
 const s=S();if(!s||!s.inMatch)return false;
 const f=G.todayUserFixture();if(!f||f.h!==s.inMatch.h||f.a!==s.inMatch.a){delete s.inMatch;return false}
 const m=newMatch(f);m.autoUser=true;m.simulate();finish(f,m);G.toast(t('Your match was completed automatically because you left it.'));return true
};

})(globalThis.G=globalThis.G||{});
