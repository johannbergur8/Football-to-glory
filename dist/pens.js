// pens.js — Vítakeppnin: þú velur fimm skyttur og röðina, svo er hver spyrna sýnd með stuttri þögn á undan.
// Flæðið:
//  1) cups.js kallar á G.penHold þegar bikarleikur notandans endar jafn. Þá verður til s.pens (með föstu fræi) og viðureignin bíður (t.pend).
//  2) Þegar röðin er staðfest er ÖLL keppnin reiknuð í einu og vistuð (s.pens.log). Sýningin les bara listann,
//     svo endurhleðsla breytir engu. Fjöldi sýndra spyrna (shown) er líka vistaður.
//  3) G.cupSettle skráir sigurvegarann, dregur í næstu umferð o.s.frv.
// Sömu reglur gilda um bæði lið: skot, úthald (ástand eftir leikinn) og mórall. Markverðir og styrkur félaga skipta ekki máli.
// Ef dagurinn líður án þess að keppnin sé kláruð (t.d. í prófunum) klárast hún sjálf með sjálfgefinni röð.
(function(G){
'use strict';
if(!G)return;
const S=()=>G.S,is=()=>G.lang==='is',L=o=>o?(is()?G.pair(o.is,o.en):G.pair(o.en,o.is)):'',esc=s=>G.esc(String(s??''));
const T=(a,b)=>is()?G.pair(a,b):G.pair(b,a);
const DOM=typeof document!=='undefined';
const pend=()=>{const s=S();return s&&!s.net&&s.user>=0&&s.pens||null};
let anim=null,pick=null,pickKey=''; // aðeins sýningin; allt sem skiptir máli er í s.pens
const P=id=>S().players.find(p=>p.id===id);
const cupOf=pn=>(S().cups||[]).find(c=>c.id===pn.cup);
const tieOf=pn=>{const c=cupOf(pn),r=c&&c.rounds[pn.ri];return r&&(r.ties||[]).find(t=>t.pend&&t.h===pn.h&&t.a===pn.a)};
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// ---------- Líkur ----------
// skot (1–20), úthald (ástand 0–100) og mórall (0–100). Dæmigerð skytta er um 75%.
// skotgetan fer eftir stöðu (world.js, PROF), svo aðeins markverðir fá frádrátt: þeir æfa ekki víti
const PP={GK:-.08,ST:.01};
const base=p=>.7+(PP[p.pos]||0)+((p.a.sho||8)-10)*.015+((p.cond??100)-75)*.0018+((p.morale??70)-70)*.0018;
const odds=p=>G.clamp(base(p),.42,.93);
// spyrna sem getur ráðið úrslitum: þá telur mórallinn meira
const oddsHot=p=>G.clamp(base(p)-.02+((p.morale??70)-75)*.003,.4,.93);
G.penOdds=(p,hot)=>hot?oddsHot(p):odds(p);

// sjálfgefin röð: fimm öruggustu, og af þeim fer sá með besta móralinn síðastur (þá er pressan mest). Hinir koma á eftir í bráðabana.
function autoOrder(ids){
 const pl=ids.map(P).filter(Boolean).sort((a,b)=>odds(b)-odds(a)||a.id-b.id),five=pl.slice(0,5),rest=pl.slice(5);
 if(five.length>2){const cool=five.slice(1).sort((a,b)=>(b.morale??70)-(a.morale??70)||odds(b)-odds(a))[0];five.splice(five.indexOf(cool),1);five.push(cool)}
 return five.concat(rest).map(p=>p.id)
}
G.penAutoOrder=autoOrder;

// ---------- Úrslitin ----------
const decided=(sc,n)=>{ // hvor vann, eða -1
 if(n[0]<=5&&n[1]<=5){for(const i of [0,1])if(sc[i]>sc[1-i]+5-n[1-i])return i;return -1}
 return n[0]===n[1]&&sc[0]!==sc[1]?(sc[0]>sc[1]?0:1):-1};
// log: [lið, leikmaður, útkoma, x, y, átt markvarðar]; útkoma: g mark, s varið, w fram hjá, o yfir, p stöng
function simulate(pn){
 const R=rng(pn.seed),first=R()<.5?0:1,sc=[0,0],n=[0,0],log=[];
 for(let k=0;k<400;k++){
  const side=k%2?1-first:first,ord=pn.order[side],id=ord[n[side]%ord.length],p=P(id);
  const nn=[...n];nn[side]++;const hit=[...sc];hit[side]++;
  const hot=decided(sc,nn)>=0||decided(hit,nn)>=0;
  const r=R(),q=R(),u=R(),v=R(),w=R(); // alltaf fimm tölur á spyrnu, svo hver spyrna hefur sitt fasta kast óháð röðinni
  const ok=r<(p?(hot?oddsHot(p):odds(p)):.7),dir=u<.5?-1:1;let kind,x,y,kd;
  if(ok){kind='g';x=v<.12?320+dir*12:320+dir*(62+v*72);y=v<.12?150:200-w*72;kd=v<.12?dir:q<.62?-dir:dir}
  else if(q<.62){kind='s';x=320+dir*(34+v*74);y=198-w*62;kd=dir}
  else if(q<.78){kind='w';x=320+dir*(172+v*22);y=204-w*70;kd=v<.5?dir:-dir}
  else if(q<.92){kind='o';x=320+dir*(20+v*110);y=96-w*22;kd=w<.5?dir:-dir}
  else{kind='p';x=320+dir*150;y=200-w*66;kd=v<.5?dir:-dir}
  n[side]++;if(ok)sc[side]++;
  log.push([side,id,kind,Math.round(x),Math.round(y),kd]);
  const win=decided(sc,n);if(win>=0)return {log,score:sc,win}
 }
 // eftir 400 spyrnur ræður hlutkesti (á ekki að geta gerst)
 const wn=R()<.5?0:1;sc[wn]++;return {log,score:sc,win:wn}
}
function lock(pn,mine){
 if(pn.log)return;
 pn.order=pn.el.map(autoOrder);
 if(mine&&mine.length===5){const rest=pn.order[pn.u].filter(id=>!mine.includes(id));pn.order[pn.u]=mine.concat(rest)}
 const r=simulate(pn);pn.log=r.log;pn.score=r.score;pn.win=r.win;pn.shown=0
}
// skráir úrslitin í keppnina og hreinsar s.pens
function settle(watched){
 const s=S(),pn=s&&s.pens;if(!pn)return;
 lock(pn);if(G.MOM)G.MOM.miss=pn.log.filter(k=>k[0]===pn.u&&k[2]!=='g').length;const t=tieOf(pn);delete s.pens;pick=null;stopAnim();
 if(!t)return;
 t.pen=pn.score;const w=pn.win===0?t.h:t.a,from=s.nextMsg;
 G.cupSettle(t,w);
 const lm=s.lastMatch;if(lm&&lm.home===t.h&&lm.away===t.a){delete lm.f.pend;lm.f.pen=t.pen;lm.f.w=w;if(t.agg)lm.f.agg=t.agg;lm.pk=pn.log.map(k=>[k[0],k[1],k[2]]);if(pn.final)lm.pkF=1}
 if(watched)for(const m of s.inbox)if(m.id>=from&&m.type==='news'&&!m.important)m.read=true; // þú varst að horfa á þetta
 G.cupAfterUser&&G.cupAfterUser()
}
G.penFinish=()=>settle(false);
G.penHold=(c,t)=>{
 const s=S();if(!s||s.net||G._quietCups||(t.h!==s.user&&t.a!==s.user)||!G._penM)return false;
 if(s.pens)settle(false);
 const m=G._penM,el=[0,1].map(k=>{const on=m.p.filter(o=>o.t===k&&!o.off),fit=on.filter(o=>!o.injured);return (fit.length>=5?fit:on).map(o=>o.pl.id)});
 if(el.some(e=>!e.length))return false;
 let h=(s.seed0||987654321)^Math.imul(t.d+3,2654435761)^Math.imul(t.h+11,40503)^Math.imul(t.a+17,9973);h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;
 s.pens={cup:c.id,ri:t.ri,h:t.h,a:t.a,u:t.h===s.user?0:1,seed:h>>>0||1,el,final:t.ri===c.rounds.length-1?1:0,shown:0};
 return true
};
const baseFinish=G.finishUserMatch;
if(baseFinish)G.finishUserMatch=(f,m)=>{G._penM=m&&m.p?m:null;try{return baseFinish(f,m)}finally{G._penM=null}};
const baseTick=G.dayTick;
if(baseTick)G.dayTick=()=>{if(S()&&S().pens)settle(false);return baseTick()};
if(!DOM)return;

// ---------- Textar ----------
// Á undan spyrnu: aðeins skáldað fólk og hlutir, aldrei skyttan sjálf. min = fyrsta spyrnan sem línan passar við.
const HUSH=[
 {is:'Aðstoðarþjálfarinn réttir upp hönd. Hann er ekki á skýrslu. Hann veit það.',en:'Your assistant raises his hand. He is not on the team sheet. He knows.'},
 {is:'Vallarstjórinn horfir ekki á boltann. Hann horfir á grasið undir honum.',en:'The groundsman is not watching the ball. He is watching the grass underneath it.'},
 {is:'Þögn. Einhver opnar nestisbox í röð F og sér strax eftir því.',en:'Silence. Somebody opens a lunch box in row F and regrets it at once.'},
 {is:'Geiri Gjallarhorn hvíslar. Það heyrist samt í næsta sveitarfélagi.',en:'Geiri Gjallarhorn is whispering. They can still hear him in the next town.'},
 {is:'Siggi Súpa er hættur að tala. Það hefur aldrei gerst áður.',en:'Siggi Súpa has stopped talking. This has never happened before.'},
 {is:'Stjórnarformaðurinn er farinn fram á gang. Hann ætlar að lesa um þetta á morgun.',en:'The chairman has gone out to the corridor. He will read about it tomorrow.'},
 {is:'Pylsusalinn slekkur á grillinu af virðingu við augnablikið.',en:'The hot dog man turns off the grill out of respect for the moment.'},
 {is:'Gerða búningastjóri heldur niðri í sér andanum. Hún byrjaði fyrir þremur spyrnum.',en:'Gerða the kit manager is holding her breath. She started three kicks ago.',min:4},
 {is:'Fjórði dómarinn lyftir skiltinu. Það stendur ekkert á því.',en:'The fourth official raises his board. There is nothing on it.'},
 {is:'Lukkudýrið snýr baki í völlinn. Hausinn snýr enn fram.',en:'The mascot turns its back on the pitch. The head still faces forward.'},
 {is:'Boltastrákurinn er sá eini sem er rólegur. Hann fer í stærðfræðipróf í fyrramálið og veit hvað pressa er.',en:'The ball boy is the only calm one here. He has a maths test in the morning and knows what pressure is.'},
 {is:'Rútubílstjórinn er búinn að ræsa vélina. Hann segir að það sé bara út af miðstöðinni.',en:'The bus driver has started the engine. He says it is only for the heating.',min:5},
 {is:'Sjúkraþjálfarinn nuddar öxlina á sjálfum sér.',en:'The physio is massaging his own shoulder.',min:3},
 {is:'Hópur í stúkunni heldur í hendurnar á ókunnugum. Einn þeirra er eftirlitsdómarinn.',en:'People in the stand are holding hands with strangers. One of them is the match delegate.',min:6}
];
const DONE={
 win:[{is:'Stjórnarformaðurinn kemur aftur inn af ganginum og segist hafa séð þetta allt.',en:'The chairman comes back in from the corridor and says he saw the whole thing.'},
  {is:'Aðstoðarþjálfarinn faðmar alla í seilingarfjarlægð, þar á meðal hornfánann.',en:'Your assistant hugs everyone within reach, including the corner flag.'}],
 loss:[{is:'Enginn segir neitt í rútunni. Bílstjórinn keyrir fram hjá ísbúðinni og snýr svo við.',en:'Nobody says a word on the bus. The driver passes the ice cream shop, then turns around.'},
  {is:'Vallarstjórinn slekkur ljósin eitt af öðru. Vítapunkturinn fær að loga lengst.',en:'The groundsman turns off the lights one by one. The penalty spot gets to stay lit the longest.'}]
};
// um skyttuna sjálfa: aðeins hvað gerðist, enginn dómur (gildir um raunverulega og skáldaða)
const RES={g:n=>T(`Mark! ${n} skorar.`,`Goal! ${n} scores.`),s:n=>T(`Varið! ${n} skorar ekki.`,`Saved! ${n} does not score.`),w:n=>T(`Fram hjá! ${n} skorar ekki.`,`Wide! ${n} does not score.`),
 o:n=>T(`Yfir! ${n} skorar ekki.`,`Over! ${n} does not score.`),p:n=>T(`Stöngin út! ${n} skorar ekki.`,`Off the post! ${n} does not score.`)};
const hushFor=(pn,i)=>{const R=rng(pn.seed^0x51ed27),q=HUSH.map((x,j)=>[R(),j]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),used=[];
 for(let k=0;k<=i;k++){const j=q.find(z=>!used.includes(z)&&k+1>=(HUSH[z].min||1))??q[k%q.length];used.push(j)}
 return L(HUSH[used[i]])};

// ---------- Teikning ----------
const rgb=h=>{h=String(h||'#888888').replace('#','');if(h.length===3)h=[...h].map(x=>x+x).join('');const n=parseInt(h,16)||0;return [n>>16&255,n>>8&255,n&255]};
const dist=(a,b)=>{const x=rgb(a),y=rgb(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])};
function kits(pn){const s=S(),H=s.clubs[pn.h],A=s.clubs[pn.a],h=[H.col[0],H.col[1]];
 const opt=[[A.col[0],A.col[1]],[A.col[1],A.col[0]],A.alt&&[A.alt[0],A.alt[1]],['#f1f5f9','#0f172a']].filter(Boolean);
 return [h,opt.find(o=>dist(o[0],h[0])>110)||opt[opt.length-1]]}
const GKC=['#e8b23a','#4fb0c6','#c56ad0'];
const gkCol=(k)=>GKC.find(c=>k.every(x=>dist(x[0],c)>110))||GKC[0];
const DARK='#20302a';
// skuggamyndir í búningi: engin andlit, sama lag fyrir alla
const keeperSvg=c=>`<g id="pkGk"><path d="M-7 -4L-9 -36M7 -4L9 -36" stroke="${DARK}" stroke-width="7" stroke-linecap="round"/><path d="M-12 -44H12L11 -30H-11Z" fill="#101a16"/><path d="M-13 -72Q0 -77 13 -72L12 -42H-12Z" fill="${c}"/><g id="pkArms" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"><path d="M-12 -68L-25 -52"/><path d="M12 -68L25 -52"/></g><g id="pkGloves" fill="#f3f4f1"><circle cx="-27" cy="-49" r="5"/><circle cx="27" cy="-49" r="5"/></g><circle cx="0" cy="-84" r="8.5" fill="${DARK}"/></g>`;
const takerSvg=k=>`<g id="pkTk"><ellipse cx="0" cy="2" rx="30" ry="6" fill="#000" opacity=".28"/><g id="pkLegs" stroke="${DARK}" stroke-width="13" stroke-linecap="round"><path id="pkL1" d="M-9 -58L-12 -6"/><path id="pkL2" d="M9 -58L12 -6"/></g><path d="M-20 -76H20L21 -48H3L0 -58L-3 -48H-21Z" fill="${k[1]}"/><path d="M-22 -122Q0 -131 22 -122L20 -72H-20Z" fill="${k[0]}"/><path d="M-20 -117L-31 -84M20 -117L31 -84" stroke="${k[0]}" stroke-width="12" stroke-linecap="round"/><path d="M-31 -84L-32 -70M31 -84L32 -70" stroke="${DARK}" stroke-width="8" stroke-linecap="round"/><path d="M-14 -88H14" stroke="${k[1]}" stroke-width="4" opacity=".8"/><circle cx="0" cy="-139" r="13" fill="${DARK}"/></g>`;
const GX0=170,GX1=470,GY0=112,GY1=215;
function netPath(cx,cy,amp){ // möskvar sem bunga út þar sem boltinn lendir
 const d=[],b=(x,y)=>{if(!amp)return [x,y];const dx=x-cx,dy=y-cy,f=Math.exp(-(dx*dx+dy*dy)/900)*amp;return [x+dx*.18*f,y-9*f]};
 const line=pts=>d.push('M'+pts.map(p=>{const q=b(...p);return q[0].toFixed(1)+' '+q[1].toFixed(1)}).join('L'));
 for(let i=0;i<=20;i++){const x=GX0+14+(GX1-GX0-28)*i/20,pt=[];for(let j=0;j<=8;j++)pt.push([x,GY0+9+(GY1-GY0-15)*j/8]);line(pt)}
 for(let j=0;j<=8;j++){const y=GY0+9+(GY1-GY0-15)*j/8,pt=[];for(let i=0;i<=20;i++)pt.push([GX0+14+(GX1-GX0-28)*i/20,y]);line(pt)}
 return d.join('')}
let crowdKey='',crowdSvg='';
function crowd(k){const key=k.map(x=>x[0]).join();if(key===crowdKey)return crowdSvg;crowdKey=key;
 const R=rng(77),o=[];for(let r=0;r<6;r++)for(let x=(r%2)*7;x<640;x+=14){const c=R()<.4?(x<320?k[0][0]:k[1][0]):['#33473f','#2a3b34','#3d5249'][Math.floor(R()*3)];o.push(`<circle cx="${(x+R()*4).toFixed(1)}" cy="${(22+r*12+R()*3).toFixed(1)}" r="5" fill="${c}" opacity="${(.35+r*.06).toFixed(2)}"/>`)}
 return crowdSvg=o.join('')}
function scene(pn,i){
 const k=kits(pn),kc=pn.log[Math.min(Math.max(i,0),pn.log.length-1)],me=pn.log&&kc?kc[0]:pn.u;
 return `<svg id="pkSvg" viewBox="0 0 640 400" role="img" aria-label="${T('Markið séð frá vítapunktinum','The goal seen from the penalty spot')}" preserveAspectRatio="xMidYMax slice">
 <defs><linearGradient id="pkSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07150f"/><stop offset="1" stop-color="#12291f"/></linearGradient><linearGradient id="pkGr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f6b42"/><stop offset="1" stop-color="#2f8a56"/></linearGradient><radialGradient id="pkLt" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#eaf7ef" stop-opacity=".2"/><stop offset="1" stop-color="#eaf7ef" stop-opacity="0"/></radialGradient></defs>
 <rect width="640" height="400" fill="url(#pkSky)"/>${crowd(k)}
 <rect y="96" width="640" height="104" fill="#0d1f18"/>
 <rect y="172" width="640" height="30" fill="#16342a"/><g font-family="BSD,Barlow,sans-serif" font-weight="800" font-size="17" fill="#cfe3d8" opacity=".5" text-anchor="middle"><text x="84" y="193">${T('PYLSUR','HOT DOGS')}</text><text x="560" y="193">${T('KAFFI','COFFEE')}</text></g>
 <rect y="200" width="640" height="200" fill="url(#pkGr)"/>
 <g fill="#000" opacity=".07"><path d="M0 222H640V250H0Z"/><path d="M0 288H640V336H0Z"/></g>
 <g stroke="#f0f5f1" stroke-width="2.5" fill="none" opacity=".75"><path d="M0 215H640"/><path d="M112 215L70 262H570L528 215"/><path d="M-40 384H680"/></g>
 <ellipse cx="320" cy="338" rx="9" ry="3.4" fill="#f0f5f1" opacity=".9"/>
 <path d="M${GX0} ${GY1}V${GY0}H${GX1}V${GY1}L${GX1-14} ${GY1-6}V${GY0+9}H${GX0+14}V${GY1-6}Z" fill="#dfe9e2" opacity=".08"/>
 <path id="pkNet" d="${netPath(0,0,0)}" fill="none" stroke="#e8f0ea" stroke-width=".8" opacity=".42"/>
 <path d="M${GX0} ${GY1+1}V${GY0}H${GX1}V${GY1+1}" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
 <rect width="640" height="400" fill="url(#pkLt)"/>
 <ellipse id="pkKs" cx="320" cy="217" rx="26" ry="4" fill="#000" opacity=".28"/>${keeperSvg(gkCol(k))}
 <ellipse id="pkBs" cx="320" cy="338" rx="11" ry="3.5" fill="#000" opacity=".3"/>
 <g id="pkBall"><circle r="11" fill="#fff"/><path d="M0 -5L4.8 -1.5L3 4H-3L-4.8 -1.5Z" fill="#1c2b25"/><path d="M0 -5V-11M4.8 -1.5L10.4 -3.4M3 4L6.4 8.9M-3 4L-6.4 8.9M-4.8 -1.5L-10.4 -3.4" stroke="#1c2b25" stroke-width="1.6"/></g>
 ${takerSvg(k[me])}</svg>`
}
const ease=x=>1-(1-x)*(1-x),lerp=(a,b,t)=>a+(b-a)*t,cl=x=>G.clamp(x,0,1);
// tímalína einnar spyrnu (ms): þögn, tilhlaup, flug, eftirspil
const TL={hush:1700,run:520,fly:430,post:900};
// teiknar stöðuna við tíma ms; ms=null: beðið eftir spyrnu, Infinity: spyrnan búin
function pose(kick,ms){
 const q=id=>document.getElementById(id),gk=q('pkGk'),tk=q('pkTk'),ball=q('pkBall'),bs=q('pkBs'),ks=q('pkKs'),net=q('pkNet');if(!gk||!tk||!ball)return;
 const idle=ms==null,m=idle?0:ms,run=cl((m-TL.hush)/TL.run),fly=cl((m-TL.hush-TL.run)/TL.fly),aft=cl((m-TL.hush-TL.run-TL.fly)/TL.post);
 // skyttan
 const tx=lerp(232,296,run),ty=lerp(396,364,run),sc=lerp(1.02,.94,run),st=run>0&&run<1?Math.sin(run*Math.PI*3)*15:0,kickLeg=fly>0?26*(1-aft):0;
 tk.setAttribute('transform',`translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${sc.toFixed(3)})`);
 q('pkL1').setAttribute('d',`M-9 -58L${(-12+st).toFixed(1)} -6`);q('pkL2').setAttribute('d',`M9 -58L${(12-st+kickLeg).toFixed(1)} ${(-6-kickLeg*.55).toFixed(1)}`);
 const [,,kind,X,Y,kd]=kick||[0,0,'g',320,150,1];
 // boltinn
 let bx=320,by=332,r=1;
 if(fly>0){const e=fly;bx=lerp(320,X,e);by=lerp(332,Y,e)-Math.sin(e*Math.PI)*10;r=lerp(1,.5,ease(e));
  if(fly===1){const a=ease(aft);
   if(kind==='g'){by=lerp(Y,206,a*a);bx=X+(X>320?-1:1)*5*a}
   else if(kind==='s'){bx=X+kd*62*a;by=lerp(Y,226,a*a);r=lerp(.5,.6,a)}
   else if(kind==='p'){bx=X+(X>320?1:-1)*74*a;by=lerp(Y,232,a*a);r=lerp(.5,.6,a)}
   else{bx=X+(X>320?1:-1)*16*a;by=kind==='o'?Y-16*a:lerp(Y,206,a);r=lerp(.5,.4,a)}}}
 ball.setAttribute('transform',`translate(${bx.toFixed(1)} ${by.toFixed(1)}) scale(${r.toFixed(3)}) rotate(${(fly*320*(X>320?1:-1)).toFixed(0)})`);
 ball.setAttribute('opacity',kind==='o'&&aft>.6?(1-(aft-.6)*2.5).toFixed(2):'1');
 bs.setAttribute('cx',bx.toFixed(1));bs.setAttribute('cy',(fly>0?lerp(338,219,fly):338).toFixed(1));bs.setAttribute('rx',(11*r).toFixed(1));bs.setAttribute('opacity',(.3*(fly>0?.6:1)).toFixed(2));
 // markvörðurinn: fætur á línunni, hendur í átt að boltanum
 const dv=ease(cl((m-TL.hush-TL.run-40)/(TL.fly-40)));let gx=320,ang=0;
 if(dv>0){const tyy=kind==='s'?Y:G.clamp(Y+14,140,200),reach=98,full=Math.acos(G.clamp((GY1-tyy)/reach,-.2,.97))*180/Math.PI,
   txx=kind==='s'?X:320+kd*(Math.sign(X-320)===kd?Math.max(20,Math.min(120,Math.abs(X-320)-38)):92);
  ang=kd*full*dv;gx=lerp(320,txx-kd*Math.sin(full*Math.PI/180)*reach,dv)}
 else if(!idle&&m<TL.hush+TL.run&&!calm())gx=320+Math.sin(m/260)*5; // vaggar rólega
 gk.setAttribute('transform',`translate(${gx.toFixed(1)} ${GY1+2}) rotate(${ang.toFixed(1)})`);
 const up=dv,h1=[lerp(-25,-9,up),lerp(-52,-92,up)],h2=[lerp(25,9,up),lerp(-52,-92,up)];
 q('pkArms').innerHTML=`<path d="M-12 -68L${h1[0].toFixed(1)} ${h1[1].toFixed(1)}"/><path d="M12 -68L${h2[0].toFixed(1)} ${h2[1].toFixed(1)}"/>`;
 q('pkGloves').innerHTML=`<circle cx="${(h1[0]*1.05).toFixed(1)}" cy="${(h1[1]-3).toFixed(1)}" r="5"/><circle cx="${(h2[0]*1.05).toFixed(1)}" cy="${(h2[1]-3).toFixed(1)}" r="5"/>`;
 ks.setAttribute('cx',(gx+ang*.5).toFixed(1));ks.setAttribute('rx',(26+Math.abs(ang)*.25).toFixed(1));
 // netið bungar út einu sinni og sest aftur
 net.setAttribute('d',netPath(X,Y,kind==='g'&&fly===1?Math.sin(Math.min(1,aft*1.15+.12)*Math.PI)*1.5:0));
}
const calm=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}};

// ---------- Sýningin ----------
let naest=0;
function stopAnim(){if(anim){cancelAnimationFrame(anim.raf);clearTimeout(anim.tm);anim=null}}
function kick(){
 const pn=pend();if(!pn||!pn.log||anim||pn.shown>=pn.log.length)return;
 const i=pn.shown;pn.shown++;G.save(); // vistað áður en spyrnan sést
 anim={i,ph:0};draw(true);
 const k=pn.log[i],end=()=>{stopAnim();draw(true);clearTimeout(naest);if(pn.shown<pn.log.length)naest=setTimeout(()=>{if(pend()===pn&&!anim&&G.UI.view==='pens'&&!document.hidden)kick()},1500)}; // næsta spyrna kemur sjálf, takkinn flýtir
 const hit=()=>{if(!anim)return;const mine=k[0]===pn.u;if(G.sfx&&G.sfx.on)try{k[2]==='g'?G.sfx.swell(mine?.5:.16,mine?3:1.8,mine?940:760):G.sfx.swell(mine?.14:.34,1.8,640)}catch(e){}caption(esc(res(pn,i)),good(pn,k));dots(pn,i+1)};
 if(calm()){pose(k,null);anim.tm=setTimeout(()=>{hit();pose(k,Infinity);anim&&(anim.tm=setTimeout(end,500))},1200);return}
 const t0=performance.now(),tHit=TL.hush+TL.run+TL.fly;
 const step=now=>{if(!anim)return;const ms=now-t0;pose(k,ms);if(!anim.hit&&ms>=tHit){anim.hit=1;hit()}if(ms>=tHit+TL.post){end();return}anim.raf=requestAnimationFrame(step)};
 anim.raf=requestAnimationFrame(step)
}
const res=(pn,i)=>{const k=pn.log[i],p=P(k[1]);return RES[k[2]](p?p.n:'')};
const good=(pn,k)=>(k[2]==='g')===(k[0]===pn.u)?'g':'n'; // grænt = gott fyrir þig, rautt = slæmt
const caption=(txt,cls)=>{const el=document.getElementById('pkCap');if(el){el.className='pkCap '+(cls||'');el.innerHTML=txt}};
const tally=(pn,n)=>{const sc=[0,0];for(const k of pn.log.slice(0,n))if(k[2]==='g')sc[k[0]]++;return sc};
// fyllt doppa = mark, hringur með striki = klúður (litur er ekki eina merkið)
function dotsHtml(log,side,n,min=5){const mine=log.slice(0,n).filter(k=>k[0]===side),o=mine.map(k=>`<i class="${k[2]==='g'?'g':'n'}" role="img" aria-label="${k[2]==='g'?T('mark','goal'):T('klúður','miss')}"></i>`);while(o.length<min)o.push('<i></i>');return o.join('')}
function boardHtml(pn,n){const s=S(),sc=pn.log?tally(pn,n):[0,0];
 return [pn.h,pn.a].map((id,k)=>`<div class="pkTeam${k===pn.u?' me':''}">${G.crest(s.clubs[id],26)}<b>${esc(s.clubs[id].name)}</b><span class="pkDots">${dotsHtml(pn.log||[],k,n)}</span><strong>${sc[k]}</strong></div>`).join('')}
const dots=(pn,n)=>{const el=document.getElementById('pkBoard');if(el)el.innerHTML=boardHtml(pn,n)};
const morale=p=>{const m=p.morale??70;return m>75?T('góður','Good'):m<45?T('slæmur','Poor'):T('í lagi','OK')};
function chooseHtml(pn){
 const key=pn.cup+':'+pn.ri;if(!pick||pickKey!==key){pickKey=key;pick=autoOrder(pn.el[pn.u]).slice(0,5)}
 const list=pn.el[pn.u].map(P).filter(Boolean),need=Math.min(5,list.length);pick=pick.filter(id=>list.some(p=>p.id===id));
 const rows=[...pick.map(P),...list.filter(p=>!pick.includes(p.id)).sort((a,b)=>odds(b)-odds(a))];
 const row=p=>{const i=pick.indexOf(p.id),on=i>=0;return `<li class="${on?'on':''}"><button class="pkP" data-act="pk:t:${p.id}" aria-pressed="${on}"><span class="no">${on?i+1:''}</span><span class="nm"><b>${esc(p.n)}</b> <span class="pos ${G.POS_GROUP[p.pos]}">${p.pos}</span><small>${T('Skot','Shot')} ${Math.round(p.a.sho)} · ${T('úthald','energy')} ${Math.round(p.cond??100)}% · ${T('mórall','morale')} ${esc(morale(p).toLowerCase())}</small></span><span class="od" title="${T('Líkur á marki','Chance of scoring')}">${Math.round(odds(p)*100)}%</span></button><button class="pkUp" data-act="pk:u:${p.id}" aria-label="${T('Færa framar','Move earlier')}: ${esc(p.n)}" ${i>0?'':'disabled'}>▲</button></li>`};
 const full=pick.length===need;
 return `<div class="card pkPick"><h2>${T('Hverjir taka spyrnurnar?','Who takes the kicks?')}</h2>
 <p class="small mut">${T('Smelltu til að velja eða taka út. Talan er röðin. Skot, leikstaða, úthald og mórall ráða líkunum, og mórallinn telur mest í spyrnu sem getur ráðið úrslitum. Sömu reglur gilda um hitt liðið.','Tap to add or remove. The number is the order. Shooting, position, energy and morale decide the odds, and morale counts most on a kick that can settle it. The other team plays by the same rules.')}</p>
 <ol class="pkList">${rows.map(row).join('')}</ol>
 <div class="row pkAct"><button data-act="pk:auto">${T('Sjálfgefin röð','Default order')}</button><span style="flex:1"></span><button data-act="pk:quick" ${full?'':'disabled'}>${T('Fljót úrslit','Quick result')}</button><button class="pri pkMain" data-act="pk:go" ${full?'':'disabled'}>${mainLbl(pn)}</button></div></div>`
}
G.pensView=()=>{
 const pn=pend();if(!pn){G.UI.view='home';return ''}
 const s=S(),c=cupOf(pn),t=tieOf(pn);if(!c||!t){delete s.pens;return ''}
 const comp=`${esc(G.cupName(c))} · ${esc(G.roundName(c,pn.ri))}`,score=`${t.hg}–${t.ag}${t.agg?` (${G.t('agg.')} ${t.agg[0]}–${t.agg[1]})`:''}`;
 const head=`<div class="row sp"><div><div class="k">${comp}</div><h1>${T('Vítakeppni','Penalty shoot-out')}</h1></div><span class="chip">${T('Leikurinn fór','The match ended')} ${score}</span></div>`;
 if(!pn.log)return `<div class="pk"><div class="card">${head}<div id="pkBoard" class="pkBoard">${boardHtml(pn,0)}</div></div>${chooseHtml(pn)}</div>`;
 const vis=anim?pn.shown-1:pn.shown,over=!anim&&pn.shown>=pn.log.length,won=pn.win===pn.u;
 const next=pn.log[Math.min(anim?anim.i:pn.shown,pn.log.length-1)],np=P(next[1]);let cap,cls='';
 if(over){cls=won?'g':'n';cap=`<b>${won?(pn.final&&c.kind!=='playoff'?T('Bikarinn er ykkar!','The cup is yours!'):T('Þið vinnið vítakeppnina!','You win the shoot-out!')):T('Tap í vítakeppni.','Beaten on penalties.')}</b> ${esc(L(DONE[won?'win':'loss'][pn.seed%2]))}`}
 else if(anim)cap=`<i>${esc(hushFor(pn,anim.i))}</i>`;
 else cap=pn.shown?esc(res(pn,pn.shown-1)):T('Allt er tilbúið. Allir nema þú virðast vita hvar þeir eiga að standa.','Everything is ready. Everyone but you seems to know where to stand.');
 if(!over&&!anim&&pn.shown)cls=good(pn,pn.log[pn.shown-1]);
 const who=over?'':`<div class="pkNext"><span class="k">${anim?T('Á punktinum','On the spot'):T('Næstur','Next')}</span> <b>${np?esc(np.n):''}</b> <span class="small mut">${esc(s.clubs[next[0]?pn.a:pn.h].name)}</span></div>`;
 return `<div class="pk"><div class="card">${head}<div id="pkBoard" class="pkBoard">${boardHtml(pn,vis)}</div>
 <div class="pkStage">${scene(pn,anim?anim.i:over?pn.log.length-1:pn.shown)}</div>
 <div id="pkCap" class="pkCap ${cls}" aria-live="polite">${cap}</div>
 <div class="row pkAct">${who}<span style="flex:1"></span>${over?'':`<button data-act="pk:quick">${T('Fljót úrslit','Quick result')}</button>`}<button class="pri pkMain" data-act="pk:next">${mainLbl(pn)}</button></div></div></div>`
};
const lack=pn=>Math.max(0,Math.min(5,pn.el[pn.u].length)-(pick?pick.length:0));
const mainLbl=pn=>!pn.log?(lack(pn)?T(`Veldu ${lack(pn)} í viðbót`,`Pick ${lack(pn)} more`):T('Hefja keppnina','Start the shoot-out')):anim?T('Flýta','Speed up'):pn.shown>=pn.log.length?T('Áfram','Continue')+' →':T('Sjá spyrnu','Watch the kick');
function draw(keep){const f=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('.pkMain')?1:0,y=window.scrollY;G.render();if(keep)window.scrollTo(0,y);if(f){const b=document.querySelector('.pkMain');b&&b.focus({preventScroll:true})}}
function act(a,x){
 clearTimeout(naest);
 const pn=pend();if(!pn)return;
 if(a==='t'&&!pn.log){const id=+x,i=pick.indexOf(id);if(i>=0)pick.splice(i,1);else if(pick.length<5)pick.push(id);else{G.toast(T('Fimm eru komnir. Taktu einn út fyrst.','You have five already. Take one out first.'));return}draw(true);return}
 if(a==='u'&&!pn.log){const i=pick.indexOf(+x);if(i>0){[pick[i-1],pick[i]]=[pick[i],pick[i-1]];draw(true)}return}
 if(a==='auto'&&!pn.log){pick=null;draw(true);return}
 if(a==='go'&&!pn.log){if(!pick||pick.length<Math.min(5,pn.el[pn.u].length))return;lock(pn,pick);G.save();G.render();window.scrollTo(0,0);return}
 if(a==='quick'){stopAnim();lock(pn,pick);pn.shown=pn.log.length;G.save();G.render();window.scrollTo(0,0);return}
 if(a==='next'){if(!pn.log)return act('go');
  if(anim){stopAnim();draw(true);return}
  if(pn.shown<pn.log.length){kick();return}
  settle(true);G.UI.view='post';G.save();G.render();window.scrollTo(0,0)}
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const [a,x,y]=el.dataset.act.split(':');if(a==='pk')act(x,y)});

// ---------- Krókar í viðmótið ----------
const OUT=['settings','saves'];
const baseRender=G.render;let dis=false;
G.render=(...a)=>{
 const pn=pend();
 if(pn){if(!OUT.includes(G.UI.view))G.UI.view='pens'}else if(G.UI&&G.UI.view==='pens')G.UI.view='home';
 const r=baseRender(...a);
 if(pend()){const b=document.getElementById('continue');if(b){const v=G.UI.view==='pens';b.textContent=v?mainLbl(pn):T('Vítakeppni','Shoot-out')+' →';const d=v&&!pn.log&&lack(pn)>0;if(d||dis)b.disabled=d;dis=d}
  if(G.UI.view==='pens'&&pn.log){const over=pn.shown>=pn.log.length;if(anim)pose(pn.log[anim.i],calm()?null:0);else if(over)pose(pn.log[pn.log.length-1],Infinity);else pose(null,null)}}
 else if(dis){dis=false;const b=document.getElementById('continue');if(b)b.disabled=false}
 return r};
const baseCont=G.onContinue;
G.onContinue=()=>{if(pend()){G.closeModal&&G.closeModal();if(G.UI.view!=='pens'){G.UI.view='pens';G.render();return}act('next');return}
 return baseCont()};
const baseUnread=G.nextUnread;
if(baseUnread)G.nextUnread=()=>pend()?false:baseUnread();
// eftir leik: fyrirsögn og spyrnurnar
const basePost=G.postmatch;
if(basePost)G.postmatch=()=>{const h=basePost(),s=S(),r=s&&s.lastMatch;if(!h||!r||!r.pk||!r.f||!r.f.pen)return h;
 const u=r.home===s.user?0:1,won=r.f.pen[u]>r.f.pen[1-u],sc=[0,1].map(k=>{const g=r.pk.filter(x=>x[0]===k&&x[2]==='g').map(x=>P(x[1])).filter(Boolean).map(p=>esc(p.n));return g.length?g.join(', '):'—'});
 const card=`<div class="ftCard pkPost"><h3>${T('Vítakeppnin','The shoot-out')}</h3>${[r.home,r.away].map((id,k)=>`<div><div class="pkTeam${k===u?' me':''}">${G.crest(s.clubs[id],22)}<b>${esc(s.clubs[id].name)}</b><span class="pkDots">${dotsHtml(r.pk,k,r.pk.length,1)}</span><strong>${r.f.pen[k]}</strong></div><div class="small mut">${T('Skoruðu','Scored')}: ${sc[k]}</div></div>`).join('')}</div>`;
 const x=h.replace(/<p class="ftHead">[\s\S]*?<\/p>/,()=>`<p class="ftHead">${won?r.pkF?T('Úrslitaleikurinn vannst í vítakeppni.','The final, won on penalties.'):T('Áfram eftir vítakeppni.','Through on penalties.'):T('Vítapunkturinn var ekki með ykkur í dag.','The penalty spot was not on your side today.')}</p>`);
 const mk='<div class="ftGrid">',i=x.indexOf(mk);return i>=0?x.slice(0,i)+card+x.slice(i):x+card};

if(!document.getElementById('pkcss')){const st=document.createElement('style');st.id='pkcss';st.textContent=`
.pk{display:flex;flex-direction:column;gap:16px;max-width:900px;width:100%;margin:0 auto}
.pkBoard{display:flex;flex-direction:column;gap:6px}
.pkTeam{display:flex;align-items:center;gap:10px;min-width:0}.pkTeam b{flex:0 1 210px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.pkTeam.me b{font-weight:800}
.pkTeam strong{margin-left:auto;font:900 30px/1 var(--disp);min-width:26px;text-align:right}
.pkDots{display:flex;flex-wrap:wrap;gap:6px}.pkDots i{width:17px;height:17px;border-radius:50%;border:2px dashed var(--line);display:block;position:relative}
.pkDots i.g{background:var(--acc);border:2px solid var(--acc)}.pkDots i.n{border:2px solid var(--red)}.pkDots i.n:after{content:"";position:absolute;left:1.5px;right:1.5px;top:5.5px;height:2px;background:var(--red);transform:rotate(-45deg)}
.pkStage{border-radius:14px;overflow:hidden;background:#0c281f;aspect-ratio:16/9}.pkStage svg{display:block;width:100%;height:100%}
.pkCap{min-height:52px;display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;font-size:18px;font-weight:600;padding:8px 14px;border-radius:12px;background:var(--soft);border-left:4px solid var(--line)}
.pkCap.g{border-left-color:var(--acc)}.pkCap.n{border-left-color:var(--red)}.pkCap i{font-weight:500}
.pkNext{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}.pkNext b{font-size:18px}
.pkList{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-flow:column;grid-template-rows:repeat(6,auto);gap:6px 12px}
.pkList li{display:flex;gap:6px;align-items:stretch}.pkP{flex:1;display:flex;align-items:center;gap:10px;text-align:left;padding:7px 10px;border:1px solid transparent}
.pkList li.on .pkP{border-color:var(--acc);background:var(--accs)}.pkP .no{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;border:2px dashed var(--line);font:900 18px/1 var(--disp)}
.pkList li.on .no{background:var(--acc);border:0;color:#fff}.pkP .nm{flex:1;min-width:0}.pkP .nm b{font-weight:700}.pkP small{display:block;font-weight:500;color:var(--mut);font-size:12.5px}
.pkP .od{font:800 21px/1 var(--disp)}.pkUp{padding:0 11px;color:var(--mut)}.pkUp:disabled{visibility:hidden}
body[data-view=pens] #continue:disabled{opacity:1;background:var(--panel);color:var(--mut);border:1px solid var(--line);box-shadow:none}
.pkPost{margin:0 0 16px;gap:10px}.pkPost .small{margin:3px 0 0 32px}
:root.dark .pkList li.on .no,:root.dark .pkDots i.g{color:#0c281f}
@media (max-width:760px){.pkList{grid-template-columns:minmax(0,1fr);grid-auto-flow:row;grid-template-rows:none}.pkMain,.pkNext .k{display:none}.pkStage{margin:0 -16px;border-radius:0;aspect-ratio:4/3}.pkCap{font-size:16.5px;min-height:66px}.pkTeam b{flex-basis:118px}.pkDots{gap:4px}.pkDots i{width:15px;height:15px}.pkDots i.n:after{top:4.5px}}
`;document.head.appendChild(st)}
})(typeof globalThis!=='undefined'?globalThis.G:undefined);
