// Leikvél: allur leikurinn er hermdur, 5 sinnum á sekúndu í leiktíma.
// Leikmenn hreyfa sig, boltinn er sendur, rakinn, unninn og skotið á mark eftir eiginleikum leikmanna.
(function(G){
'use strict';
const PW=105,PH=68,DT=.2,GOAL_W=7.32;
const dist=(a,b,c,d)=>Math.sqrt((a-c)*(a-c)+(b-d)*(b-d));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const R=()=>G.rand();
// Stillingar sem voru kvarðaðar með þúsundum herma leikja (sjá tests/engine.cjs)
const K={passSpeed:19,dribbleSpeed:.78,tackleRate:.13,foulRate:.088,shootBias:1.28,saveBase:.62,interceptR:1.95,controlErr:.11,decision:[3.6,6.4],xgScale:.88,onT:.163};
G.ENGINE=K;

// stillingar leikvélarinnar (2.63): kvarðaðar við raunverulega tölfræði; G.EXP má yfirskrifa í prófunum
// 2.77: dfx = Vörn/Sókn kosta (dfD varnarstyrkur í Vörn, dfPr pressa aðeins innan dfPr m frá eigin marki, dfB dýpri lína,
//  dfP/dfR/dfS minni framsókn, færri hlaup og skot, dfC fleiri hreinsanir, dfF fleiri brot, dfQ þéttur teigur: skot á Vörn eru síðri;
//  atP/atS/atR: Sókn sækir meira, bakverðir fram), og = sjálfsmörk eftir fyrirgjöf, lsK = langskot skora sjaldnar (raun ~3–4% nýting)
// Mórall liðs. Þinn hópur: meðaltal leikmanna. Tölvulið: sama upphaf, en fylgir síðustu fimm deildarleikjum (56–86), svo þau komist líka á flug eða í lægð.
G.clubMorale=c=>{const sq=G.squad(c.id),mo=sq.length?G.avg(sq.map(p=>p.morale??70)):70;if(!G.S||c.id===G.S.user||G.S.net)return mo;
 try{const lg=G.leagueOf(c),f=lg&&lg.table[c.id]&&lg.table[c.id].form||'';if(f.length<3)return mo;const pt=[...f].reduce((a,x)=>a+(x==='W'?3:x==='D'?1:0),0)/f.length;return mo+G.clamp((pt-1.35)*10,-14,16)}catch(e){return mo}};
// 2.78: skotblokkir á leið boltans (blkR m frá leið, blkP líkur, blkFk í veggnum, blkOG í eigið net, blkC í horn), missC skot framhjá sem gefur horn,
//  ld2/ld3/ldB: lið sem er 2 / 3+ mörkum yfir slakar á og hitt lætur vaða (sama regla fyrir bæði lið),
//  2.94: gmk = dekkun (sá næsti tekur manninn; talan er hve mikið nálægð við markið vegur), wfi = kantframherjar koma inn í teiginn (0–1),
//  mcr = líkur á að miðjumaður mæti seint í teiginn, amr = hlaup framliggjandi miðjumanns
//  sep: bil milli manna. prD: hve langt frá boltamanni sá sem pressar stendur (m), sepR/sepK: samherjar sem eru nær en sepR færa sig í sundur,
//  shoot/fin skotvilji og nýting, cmpT þjöppun getumunar í efstu deildum, gcT hvenær veikara liðið berst meira, lgF deildarbragur [skotvilji, nýting]
// stillingar leikvélarinnar (2.63): kvarðaðar við raunverulega tölfræði; G.EXP má yfirskrifa í prófunum
// 2.77: dfx = Vörn/Sókn kosta (dfD varnarstyrkur í Vörn, dfPr pressa aðeins innan dfPr m frá eigin marki, dfB dýpri lína,
//  dfP/dfR/dfS minni framsókn, færri hlaup og skot, dfC fleiri hreinsanir, dfF fleiri brot, dfQ þéttur teigur: skot á Vörn eru síðri;
//  atP/atS/atR: Sókn sækir meira, bakverðir fram), og = sjálfsmörk eftir fyrirgjöf, lsK = langskot skora sjaldnar (raun ~3–4% nýting)
const EXD={xgA:.95,xgD:6.5,prog:.06,aerial:1,crossDef:4,hdrK:3.5,volley:.12,bike:.025,home:.027,boxFoul:1.15,gs:1,xgfix:.55,added:1,fkwall:1,wfb:.52,dfx:1,dfD:1.05,dfP:-.003,dfR:.75,dfS:.05,dfB:.05,dfPr:62,atP:.008,atS:.1,atR:1.5,og:.07,dfC:.25,dfF:1.15,lsK:.8,dfQ:.9,
 blkR:.9,blkP:.42,blkFk:.15,blkOG:.003,blkC:.25,missC:.27,shoot:1.55,thr:.068,fin:.72,runs:1.3,offN:.55,hdrMul:.95,cmpT:.95,sep:1,gmk:.25,wfi:.8,mcr:.012,amr:1.2,prD:1.45,sepR:7,sepK:.55,ld2:.72,ld3:.6,ldB:1.1,gcT:.05,lgF:{eng:[1.1,1.12],ger:[1.14,1.18],esp:[.98,.96],isl:[.86,.85]},
 // 3.60: mv = hreyfing og pressa eins og í alvöru leik (sjá movePlayers): menn ganga og skokka í stað þess að standa og taka á rás, dekkun er laus úti á velli
 //  og þétt við teiginn, sá sem pressar heldur stundum bara aftur af, og boltinn gengur hraðar. mv:0 er eldri hreyfing (fyrir samanburð í prófunum).
 mv:1,tkR:.55,gp0:1.3,gpL:20,prT:.5,t1:.13,t2:.46,dgA:36,dgK:2.8,dgB:60,ahd:4,dbl:26,rdP:.22,icP:.5,lsh:.36,cry:1.5,drS:.4,drM:0,ln:.42,cnR:2.9,ce:.6,pe:.82,cnK:2.6,acA:6.5,acB:3,gkM:.87,gkS:2.1,dfM:18.3,dfX:.08,fw1:.985,fw2:.94,
 // 3.90: nm = hreyfingar bornar saman við opin rakningargögn úr alvöru leikjum (5 staðsetningar á sekúndu á hvern mann, sjá maelir.cjs):
 //  phT hve lengi (s) liðið er að skipta á milli sóknar og varnar, tauB hve seint liðið eltir boltann, tauT hve seint maður breytir um stefnu, hyP/hyM tregða í pressu og dekkun (m),
 //  cD/oD/sD og cA/oA/sA lengd hópsins, grunnstaða og hve mikið hann fylgir boltanum (vörn og sókn), wA breidd í sókn, w0/w1 hve snöggt menn leita í stöðu (úti á velli / við eigin teig), wT aukalega fyrst eftir að boltinn skiptir um lið, acN mesta hröðun í rólegri hreyfingu, wP pressan, cw hraði með bolta
 nm:1,phT:2,phD:1.2,tauB:.9,tauT:1.2,hyP:2,hyM:5,cD:.5,oD:-.01,sD:.5,cA:.66,oA:.03,sA:.48,wA:1.08,w0:.58,w1:1.4,wT:.25,tvK:.6,acN:2.3,acP:5,jk:.55,wP:2.6,cw:1,cwA:12,rc:.7,
 // 3.93: trk = brellur (maður á mann): trR tíðni, trW líkur á að hún takist hjá jöfnum mönnum, trD vægi knattrekni á móti vörn
 trk:1,trR:.02,trW:.66,trD:.035};G.EXD=EXD;
function xgAt(x,y,t){ // líkur á marki úr stöðu (x,y) fyrir lið t
 const gx=t?0:PW,d=dist(x,y,gx,PH/2),ang=Math.abs(Math.atan2(GOAL_W/2,Math.max(.5,Math.abs(gx-x)))*2)/Math.PI;
 const E=G.EXP||EXD;return Math.min(.75,((E.xgA??.85)*Math.exp(-d/(E.xgD??7.2))+.12*ang)*K.xgScale)
}
G.xgAt=xgAt;

class Match{
 constructor(home,away,opts={}){
  // allir reitir skilgreindir strax í sömu röð: hluturinn fær eitt snið og vélin í vafranum þarf ekki að endurþýða hröðustu föllin
  this._a1=this._a2=this._bal=this._dir=this._few=this._fk=this._gsT=this._mk=this._mt=this._nk=this._nr=this._on=this._ot=this._pen=this._pi=this._pt=this._ptT=this._spT=this._spTeam=this._st0=this._tc=this._tcv=this._tech=this._w=this._wb=this.afterPause=this.pauseFor=this.spKind=this.spTaker=this.autoUser=this.userSubbed=this.assist=this._mx=this.momD=undefined;
  this.X=G.EXP||EXD;this.clubs=[home,away];this.t=0;this.half=1;this._ph=[.5,.5];this._tr=null;this._sb={x:PW/2,y:PH/2};this.over=false;this.events=[];this.listeners=[];
  this.score=[0,0];this.shA=[1,1];this.st=[0,1].map(()=>({poss:0,shots:0,ot:0,xg:0,corners:0,fouls:0,yel:0,red:0,passes:0,passOk:0,tackles:0,saves:0,offsides:0}));
  this.style=[home.style||0,away.style||0];this.wx=opts.wx||{pass:1,shot:0,slip:0};
  // heimavöllur og liðsandi (meðaltal móráls) gefa smá forskot
  this.boost=[home,away].map((c,t)=>{const mo=G.clubMorale(c);return 1+(t===0&&!opts.neutral?((G.EXP||EXD).home??.012):0)+G.clamp((mo-70)/1700,-.018,.018)});this.subs=[0,0];this.maxSubs=G.eraSubs?G.eraSubs():5;this.user=opts.user??-1;this.home=0;
  // kvörðun leikkerfa: smá leiðrétting svo ekkert kerfi sé almennt miklu betra eða verra (mælt 70+ leikir gegn 4-4-2)
  {const FA=(G.EXP||EXD).FA||{'4-3-3':1.022,'5-3-2':1.04,'3-5-2':1.034,'4-5-1':.975};[home,away].forEach((c,t)=>{this.boost[t]*=FA[c.formation]||1})}
  this.p=[];
  [home,away].forEach((club,t)=>{
   const lineup=club.lineup&&G.validLineup(club)?club.lineup:(G.fillLineup?G.fillLineup(club):G.autoLineup(club)),shape=G.shapeOf(club);
   lineup.xi.forEach((id,i)=>{const pl=G.S.players.find(p=>p.id===id);if(pl)this.addPlayer(pl,t,shape[i])});
   this['bench'+t]=lineup.bench.map(id=>G.S.players.find(p=>p.id===id)).filter(p=>p&&!p.inj&&!p.ban&&!(p.intl>G.S.day))
  });
  // Stór getumunur (t.d. íslenskt lið gegn ensku úrvalsdeildarliði): veikara liðið berst meira og munurinn minnkar aðeins,
  // svo óvænt úrslit eru möguleg en sjaldgæf. Innan deildar hefur þetta nær engin áhrif.
  this.lvAvg=G.avg(this.p.map(o=>(o.pl.a.pac+o.pl.a.pas+o.pl.a.dri+o.pl.a.sho+o.pl.a.def+o.pl.a.sta)/6));this.lvMul=Math.max(1,16.5/this.lvAvg);
  // í veikari deildum er hlutfallslegur getumunur stærri (11 á móti 12 er meira en 17 á móti 18), sem gaf allt of stór úrslit (9-0):
  // munurinn er þjappaður saman svo úrslitin verði eins og í raunverulegum minni deildum
  this.lvCmp=Math.min(Math.pow(1/this.lvMul,.85),this.X.cmpT);
  const lvl=[0,1].map(t=>G.avg(this.p.filter(o=>o.t===t).map(o=>(o.pl.a.pac+o.pl.a.pas+o.pl.a.dri+o.pl.a.sho+o.pl.a.def+o.pl.a.sta)/6)));
  // 3.20: hjálpin miðast við muninn eins og hann er eftir þjöppun. Áður var hún reiknuð af óþjöppuðum mun og sneri úrslitunum við í neðri deildum.
  const wk=lvl[0]<lvl[1]?0:1,ca=[0,1].map(t=>G.avg(this.p.filter(o=>o.t===t).map(o=>G.caOf?G.caOf(o.pl):50))),caG=ca[1-wk]-ca[wk],far=Math.abs((home.str||0)-(away.str||0))>15||home.country!==away.country&&caG>12,cq=far?1:this.lvCmp/this.X.cmpT,gap=(lvl[1-wk]/Math.max(1,lvl[wk])-1)*(this.X.gapOld?1:cq);
  const gT=this.X.gapOld?Math.min(.06,this.X.gcT/this.lvCmp):this.X.gcT/this.X.cmpT;if(gap>gT)this.boost[wk]*=1+(gap-gT)*(opts.gapClose??.82);
  // 4.06: meistari Íslands vinnur Manchester United ekki í þriðja hverjum leik. Þegar munurinn er mjög mikill er hann látinn standa.
  if(far&&caG>10){const f=Math.min(.034,(caG-10)*.0019);this.boost[wk]*=1-f;this.boost[1-wk]*=1+f}
  if(far)this.lvCmp=1; // leikir milli getustiga (t.d. KR gegn Inter) halda fullum mun
  // deildarbragur (2.78): [skotvilji, nýting]. Þýska deildin er opnari, sú spænska varfærnari; bæði lið fá sama stuðul
  this.lgF=home.country&&home.country===away.country&&!opts.neutral&&(this.X.lgF||{})[home.country]||[1,1];
  this.ball={x:PW/2,y:PH/2,z:0,vx:0,vy:0,vz:0,owner:-1,state:'dead',from:-1,lastTouch:-1,target:null,passer:-1,shotBy:-1};
  this.kickoff(0)
 }
 addPlayer(pl,t,slot,idx){
  const u=undefined,o={pl,t,pos:slot[0],bx:slot[1],by:slot[2],fwd:G.POS_GROUP[slot[0]]==='FW'||slot[1]>=.58&&/^(ML|MR|AM)$/.test(slot[0]),x:0,y:0,vx:0,vy:0,e:Math.max(55,pl.cond??100),dec:0,run:null,yc:0,off:false,rating:6.5,touches:0,trk:0,trT:0,trs:0,air:0,dr2:u,g:0,as:0,sh:0,tk:0,pc:0,pa:0,sv:0,mins:0,in:this.t,
   // allir reitir skilgreindir strax svo hlutirnir fái sömu lögun (hraðari vél)
   sp:u,ic:u,sd:u,drib:u,stun:u,beat:u,solo:u,lost:u,bt:u,int:u,_pr:false,hand:u,mk:u,mk0:u,gx:u,gy:u,pD:0,ax:0,ay:0,mx:u,mxL:u,sx:0,sy:0,xg:u,lastPasser:u,lastPassT:u,injured:u,sentOff:u,subbedOff:u,_fp:u,_fv:1,rad:u};
  o.x=this.homeX(o);o.y=o.by*PH;
  if(idx===undefined)this.p.push(o);else this.p[idx]=o;
  return o
 }
 // eiginleiki með þreytu og stöðuaðlögun
 // getustig leiksins er jafnað að viðmiðinu (16.5) svo lægri deildir fái jafn mörg færi og mörk; munur milli liða helst
 at(o,k){if(o._fp!==o.pos){o._fp=o.pos;o._fv=G.posFit(o.pl,o.pos)}const fit=k==='gk'?1:o._fv;
  // leikstíll kostar: sókn opnar vörnina (varnarmenn í færri tölu og úr stöðu), vörn þéttir hana
  const st=this.style[o.t],X=this.X;let sm=k==="def"?(st>0?(X.att?.96:.94):st<0?(X.dfx?X.dfD:X.att?1.05:1.09):1):1;
  // jafnvægi liðsins: of margir sóknarmenn og enginn til að verjast miðjuna = opin vörn
  if(k==='def'){const c=this._bal||(this._bal=[{t:-99,v:1},{t:-99,v:1}]),b=c[o.t];
   if(this.t-b.t>20){b.t=this.t;let att=0,hold=0;for(const q of this.p)if(q.t===o.t&&!q.off){att+=q.pos==='ST'||q.pos==='AM'?1:q.pos==='ML'||q.pos==='MR'?.5:0;hold+=q.pos==='DM'?1:q.pos==='MC'?.6:0}
    b.v=G.clamp(1-Math.max(0,att-3.2)*.09-Math.max(0,1-hold)*.08,.72,1)}
   sm*=b.v}
  // manni færri: hver og einn þarf að dekka meira og er síðri í öllu (3.77; áður fengu níu menn færri mörk á sig en tíu)
  const fc=this._few||(this._few=[{t:-99,v:1},{t:-99,v:1}]),fb=fc[o.t];if(this.t-fb.t>5){fb.t=this.t;let d=0;for(const q of this.p)if(!q.off)d+=q.t===o.t?-1:1;fb.v=d<=0?1:d===1?X.fw1:d===2?X.fw2:X.fw2*.92}sm*=fb.v;
  const raw=o.pl.a[k],av=this.lvAvg||raw,val=this.lvCmp&&this.lvCmp<1?av+(raw-av)*this.lvCmp:raw;
  return val*sm*(this.shA[o.t]<1&&(k==='pas'||k==='dri'||k==='sho')?this.shA[o.t]:1)*(o.injured?.8:1)*(this.lvMul||1)*(.62+.38*o.e/100)*(k==='gk'||k==='sta'?1:.75+.25*fit)*this.boost[o.t]*(o.mx||1)}
 homeX(o){const x=o.bx*PW;return o.t?PW-x:x}
 dirOf(t){return t?-1:1}
 nx(o,x=o.x){return o.t?PW-x:x} // x séð frá liði o (0 eigið mark .. 105 mark mótherja)
 on(f){this.listeners.push(f)}
 emit(type,data={}){const e={type,min:this.minute(),t:this.t,...data};this.events.push(e);for(const f of this.listeners)f(e);return e}
 minute(){return Math.min(this.half===1?45:90,Math.floor(this.t/60)+1)}
 team(t){const v=this.p.length*100+this.offN;if(!this._tc||this._tcv!==v){this._tc=[0,1].map(k=>this.p.filter(o=>o.t===k&&!o.off));this._tcv=v;
  // manni færri: færri sendingarleiðir og lengra á milli manna, svo sóknin dofnar (vörnin finnur fyrir auða svæðinu af sjálfri sér). Gildir eins fyrir bæði lið
  for(const k of [0,1])this.shA[k]=1-Math.max(0,11-this._tc[k].length)*((G.EXP||EXD).shA??.08)}return this._tc[t]}
 // talið einu sinni á hverju skrefi (_ot er núllstillt þegar maður fer út af)
 get offN(){if(this._ot===this.t)return this._on;let n=0;const p=this.p;for(let i=0;i<p.length;i++)if(p[i].off)n++;this._ot=this.t;return this._on=n}
 koTaker(t){const tm=this.team(t),f=tm.filter(o=>G.POS_GROUP[o.pos]==='FW'||o.pos==='AM').sort((a,b)=>Math.abs(a.by-.5)-Math.abs(b.by-.5));return f[0]||tm[tm.length-1]}
 kickoff(t){
  for(const o of this.p){o.x=this.homeX(o);o.y=o.by*PH;if(this.nx(o)>PW/2-1)o.x=o.t?PW/2+1:PW/2-1;o.vx=o.vy=0;o.run=null}
  const k=this.koTaker(t);k.x=PW/2-this.dirOf(t)*.5;k.y=PH/2;
  this.giveBall(k,.6)
 }
 // markvörður með boltann í höndunum: enginn má tækla hann og mótherjarnir bakka á meðan hann leitar að samherja
 keep(gk,t){this.giveBall(gk,t);gk.hand=this.t+9}
 giveBall(o,delay=0){const b=this.ball;b.offs=null;if(this._dir&&this._dir[0]!==o)this._dir=null;b.owner=this.p.indexOf(o);b.state='owned';b.x=o.x+this.dirOf(o.t)*.6;b.y=o.y;b.z=0;b.vx=b.vy=b.vz=0;b.lastTouch=o.t;o.dec=delay||(this.X.mvT??1?this.think(o):G.rf(...K.decision));o.touches++;o.drib=null;o.dr2=null;o.hand=0}
 // hve lengi hann er með boltann áður en hann ákveður sig: stundum í fyrstu snertingu, oftast eftir eina eða tvær, stundum lítur hann upp og bíður
 think(o){this._pi=null;const X=this.X,r=R();if(o.pos==='GK')return G.rf(2.2,4.6);const df=G.POS_GROUP[o.pos]==='DF'?1.15:1;return r<X.t1?G.rf(.4,.9):r<X.t1+X.t2?G.rf(1.3,2.8)*df:G.rf(2.8,5.2)*df}
 owner(){return this.ball.owner>=0&&this.ball.state!=="dead"?this.p[this.ball.owner]:null}
 opp(t){return this.team(1-t)}
 nearestOpp(o,x=o.x,y=o.y){let best=null,d=1e9;for(const q of this.opp(o.t)){const k=dist(q.x,q.y,x,y);if(k<d){d=k;best=q}}return [best,d]}

 // ---- Eitt skref ----
 step(){
  if(this.over)return;
  this.t+=DT;
  // ræður og köll (hlidarlina.js): tímabundnir margfaldarar á einstaka leikmenn; enginn hefur þá nema þeim sé bætt við
  if(this._mx)for(const o of this.p)if(o.mxL){let x=1;for(const e of o.mxL)if(e[1]>this.t)x*=e[0];o.mx=x<.94?.94:x>1.06?1.06:x}
  if((G.EXP||EXD).gs&&!(this._gsT>this.t)){this._gsT=this.t+30;this._st0=this._st0||[...this.style];for(const t of [0,1]){if(t===this.user&&!this.autoUser)continue;const df=this.score[t]-this.score[1-t],mn=this.t/60;let s=this._st0[t];if(df<0&&mn>(df<-1?55:65))s=1;else if(df===1&&mn>78)s=-1;else if(df>=2&&mn>60)s=Math.min(s,0);this.style[t]=s}}
  if(this.half===1&&this.t>=45*60+this.added1){this.half=2;this.t=45*60;this.emit('half');this.pauseFor=0;this.afterPause=null;this.spTaker=null;for(const o of this.p)o.sp=null;this.kickoff(1);return}
  if(this.half===2&&this.t>=90*60+this.added2){this.end();return}
  const own=this.owner();if(own)this.st[own.t].poss+=DT;
  this.moveBall();
  if(this.X.trk)this.trick();
  this.decide();
  this.movePlayers();
  this.duels();
  const as=this.assist&&!this.userSubbed;if(this.user!==1||this.autoUser||as)this.aiSubs(1);if(this.user!==0||this.autoUser||as)this.aiSubs(0);
  if(this.st[0].red+this.st[1].red&&this.ball.state==='dead'){this.rodun(0);this.rodun(1)}
 }
 get added1(){return this._a1??(this._a1=G.ri(0,3)*60)}
 get added2(){if(this._a2!=null)return this._a2;if(!(G.EXP||EXD).added)return this._a2=G.ri(2,6)*60;if(this.t<88*60)return 600;const ev=this.events.filter(e=>e.t>45*60&&(e.type==='goal'||e.type==='sub'||e.type==='card'||e.type==='injury'||e.type==='penalty')).length;return this._a2=G.clamp(Math.round(2+ev*.45+G.rf(-.5,1.5)),3,10)*60}

 moveBall(){
  const b=this.ball;
  if(b.state==='owned'){const o=this.owner();const d=this.dirOf(o.t),sp=Math.hypot(o.vx,o.vy);b.x=clamp(o.x+(sp>.5?o.vx/sp:d)*.7,.18,PW-.18);b.y=clamp(o.y+(sp>.5?o.vy/sp:0)*.7,.18,PH-.18);b.z=0;return}
  if(b.state==='dead')return;
  b.px=b.x;b.py=b.y;
  // jarðbolti hægir á sér á leiðinni: hraðastur þegar hann fer af fætinum, hægastur þegar tekið er við honum
  if(b.state==='pass'&&b.gr&&b.target){const g=b.gr,u=Math.min(1,(this.t-g.t)/g.T),s=u*(1.3-.3*u);b.x=g.x+(b.target.x-g.x)*s;b.y=g.y+(b.target.y-g.y)*s}
  else{b.x+=b.vx*DT;b.y+=b.vy*DT}b.z=Math.max(0,b.z+b.vz*DT);b.vz-=9.8*DT;
  if(b.z<=0){b.vz=0;if(b.state==='loose'){b.vx*=.82;b.vy*=.82}}
  if(b.state==='pass'||b.state==='cross')this.flightCheck();
  else if(b.state==='shot')this.shotCheck();
  else if(b.state==='loose')this.looseCheck();
  // út af
  if(b.state!=='dead'&&b.state!=='shot'){
   if(b.y<0||b.y>PH)this.outSide();
   else if(b.x<0||b.x>PW)this.outEnd(b.x<0?0:1)
  }
 }
 flightCheck(){
  const X0=this.X,b=this.ball,from=this.p[b.passer];
  // hleri: mótherjar nálægt bolta á lágu flugi
  if(b.z<1.8){
   for(const q of this.opp(b.lastTouch)){
    const d=dist(q.x,q.y,b.x,b.y);
    if(d<K.interceptR){
     const pr=(.06+this.at(q,'def')/20*.16)*(b.state==='cross'?.7:1);
     if(R()<(q.ic?X0.icP:pr)){this.st[q.t].tackles++;q.tk++;q.int=(q.int||0)+1;if(from)from.lost=(from.lost||0)+1;this.emit('interception',{by:q.pl.id,t:q.t});this.giveBall(q);return}
    }
   }
  }
  const tgt=b.target;if(!tgt)return;
  if(this.t>=b.arrive){b.x=tgt.x;b.y=tgt.y;b.z=Math.min(b.z,1.5);
   // næsti leikmaður reynir að taka við
   let best=null,bd=1e9;for(const o of this.p){if(o.off)continue;const d=dist(o.x,o.y,b.x,b.y);if(d<bd){bd=d;best=o}}
   let mate=null,md=1e9,foe=null,fd=1e9;for(const o of this.p){if(o.off)continue;const d=dist(o.x,o.y,b.x,b.y);if(o.t===b.lastTouch){if(d<md){md=d;mate=o}}else if(d<fd){fd=d;foe=o}}
   const CD=(G.EXP||EXD).crossDef&&b.state==='cross';
   if(mate&&foe&&md<3&&fd<(CD?6:X0.mv?X0.cnR:4.2)){
    const a=this.at(mate,'dri')*.5+this.at(mate,'pac')*.3+(b.z>.8?this.at(mate,'sho')*.2:0)+G.gauss(0,3)-md*1.5;
    const d=this.at(foe,'def')*.85+G.gauss(0,3)-fd*(CD?1:X0.mv?X0.cnK:1.5)+(b.z>.8?1.5:0)+(CD?(G.EXP||EXD).crossDef:0);
    best=d>a?foe:mate;bd=d>a?fd:md
   }
   if(best&&bd<2.6&&b.z<2.2){
    const rec=best,pres=this.nearestOpp(rec)[1];
    if(rec.t===b.lastTouch){
     if(b.offs&&b.offs.includes(rec))return this.offsideCall(rec); // stóð fyrir innan þegar sendingin var slegin
     const fail=K.controlErr*(X0.mv?X0.ce:1)*(1.25-this.at(rec,'dri')/20)*(pres<2?1.6:pres<4?1.25:1)*(b.state==='cross'?1.8:1);
     if(R()<fail){b.state='loose';b.vx*=.4;b.vy*=.4;return}
     this.st[rec.t].passOk++;if(from)from.pc++;rec.lastPasser=b.passer;rec.lastPassT=this.t;
     if(b.state==='cross')return this.header(rec);
     this.giveBall(rec)
    }else{this.giveBall(rec);if(from)from.lost=(from.lost||0)+1}
   }else b.state='loose'
  }
 }
 looseCheck(){
  const b=this.ball;if(b.z>1.6)return;
  let best=null,bd=1e9;for(const o of this.p){if(o.off)continue;const d=dist(o.x,o.y,b.x,b.y)-this.at(o,'pac')*.03;if(d<bd){bd=d;best=o}}
  if(best&&bd<1.1){if(b.offs&&best.t===b.lastTouch&&b.offs.includes(best))return this.offsideCall(best);this.giveBall(best)}
 }
 // ---- Brellur ----
 // Flinkur maður andspænis einum varnarmanni hægir á sér, gerir brellu og sprettur framhjá ef hún tekst; annars er boltinn tekinn af honum.
 // Tegundin ræður aðeins útliti og erfiðleika: bolur (líkamsgabb), skaeri, drag (boltinn dreginn til baka), elastico, klobbi, ruletta, hael (hælsending á sjálfan sig), sombrero, regnbogi.
 trick(){const X=this.X,b=this.ball,o=this.owner();let T=this._tr;
  if(T){if(b.state!=='owned'||o!==T.o||T.q.off||this.pauseFor>0){this._tr=null;T.o.trk=T.q.trk=0;this.emit('trickx',{by:T.o.pl.id,t:T.o.t});return}
   // þriðji maður kemur að: hann þarf að flýta sér
   if(this.t<T.te)return;this._tr=null;T.o.trk=T.q.trk=0;const q=T.q;
   if(T.ok){o.bt=(o.bt||0)+1;q.stun=q.trs=this.t+1.15;o.trs=this.t+.6;o.beat=this.t+1.7;o.dec=1.1;o.solo=this.t;const L=5.5;o.dr2={x:clamp(q.x+T.hy*T.s*1.7+T.hx*L,1,PW-1),y:clamp(q.y-T.hx*T.s*1.7+T.hy*L,1.5,PH-1.5)};o.drib={x:clamp(q.x+T.hy*T.s*1.75+T.hx*.2,.6,PW-.6),y:clamp(q.y-T.hx*T.s*1.75+T.hy*.2,.6,PH-.6)};this.emit('skill',{by:o.pl.id,t:o.t,on:q.pl.id,tr:T.k,nx:this.nx(o)});o.air=this.t+(T.k==='sombrero'?1.25:T.k==='regnbogi'?1.45:T.k==='klobbi'?.7:.3)}
   else{q.tk++;this.st[q.t].tackles++;o.lost=(o.lost||0)+1;if(R()<K.foulRate*2)return this.foul(q,o);
    if(R()<.65)this.giveBall(q,.4);else{b.state='loose';b.owner=-1;b.vx=T.hx*G.rf(-5,2);b.vy=G.rf(-5,5);b.lastTouch=q.t}this.emit('tackle',{by:q.pl.id,t:q.t})}
   return}
  if(!o||b.pen||this._pen||o.pos==='GK'||o.trT>this.t||o.beat>this.t||o.stun>this.t||this.nx(o)<32||o.hand>this.t)return;
  const dr=this.at(o,'dri');if(dr<11.5)return;const g=G.POS_GROUP[o.pos],pw=g==='DF'?.2:o.pos==='DM'?.35:o.pos==='MC'?.65:1;
  if(R()>DT*X.trR*pw*(this.nx(o)>64?2.6:this.nx(o)<50?.45:1)*Math.pow(clamp((dr-11.5)/7,0,1.25),2))return;
  // andspænis einum varnarmanni, og enginn annar kominn í hann
  const d=this.dirOf(o.t);let q=null,qd=2.9,n=0;for(const z of this.opp(o.t)){if(z.pos==='GK')continue;const k=dist(z.x,z.y,o.x,o.y);if(k<2.6)n++;if(k<qd){qd=k;q=z}}
  if(!q||qd<1.15||n>1||q.stun>this.t)return;const hx=(q.x-o.x)/qd,hy=(q.y-o.y)/qd;if(hx*d<.3)return;
  // framhjá þeim megin sem plássið er, helst í átt að markinu
  const room=s=>{const x=q.x+hy*s*2.4+hx*2,y=q.y-hx*s*2.4+hy*2;if(y<1.5||y>PH-1.5||x<1||x>PW-1)return -9;let m=9;for(const z of this.opp(o.t))if(z!==q)m=Math.min(m,dist(z.x,z.y,x,y));return m-Math.abs(y-PH/2)*(this.nx(o)>75?.12:.03)},a=room(1),c=room(-1);if(Math.max(a,c)<1.6)return;const s=a>c?1:-1;
  const st=1-.55*clamp((dr-14)/4,0,1),W=[['bolur',3*st,0,.6],['skaeri',2.6*st,.02,1.05],['drag',1.6*st,.01,.75]];if(dr>=14)W.push(['klobbi',1.7,.1,.55]);if(dr>=15.7)W.push(['elastico',1.7,.05,.6],['ruletta',1.3,.06,.8]);if(dr>=17)W.push(['hael',.7,.07,.55],['sombrero',.7,.1,.5]);if(dr>=18.2)W.push(['regnbogi',.35,.24,.7]);
  let w=0;for(const z of W)w+=z[1];let r=R()*w,k=W[0];for(const z of W){r-=z[1];if(r<=0){k=z;break}}
  const ok=R()<clamp(X.trW+(dr-this.at(q,'def'))*X.trD-k[2],.2,.9);
  this._tr={o,q,k:k[0],s,ok,hx,hy,t0:this.t,te:this.t+k[3]};o.trT=this.t+16;o.trk=1;q.trk=2;o.drib=null;o.dec=2;this.emit('trick',{by:o.pl.id,on:q.pl.id,t:o.t,tr:k[0],s,ok,d:k[3]})
 }
 // ---- Ákvarðanir þess sem er með boltann ----
 decide(){
  const o=this.owner();if(!o||this._tr&&this._tr.o===o||o.air>this.t)return;
  const [presser,pd]=this.nearestOpp(o);
  o.dec-=DT*(pd<3?1.5:1)*(this.nx(o)>78?2.5:1);
  if(o.dec>0)return;
  o.dec=G.rf(...K.decision)*(1.25-this.at(o,'pas')/40);
  const t=o.t,d=this.dirOf(t),nx=this.nx(o),style=this.style[t];
  // hreinsun undir pressu í eigin vítateig/varnarþriðjungi
  const dfv=(G.EXP||EXD).dfx&&style<0;
  if(nx<(dfv?36:30)&&pd<(dfv?3:2.2)&&G.POS_GROUP[o.pos]==='DF'&&R()<.45-this.at(o,'pas')/60+(dfv?(G.EXP||EXD).dfC:0)){
   const b=this.ball;b.state='loose';b.owner=-1;b.lastTouch=t;const ang=G.rf(-.7,.7);b.vx=d*Math.cos(ang)*G.rf(20,28);b.vy=Math.sin(ang)*G.rf(20,28)+(o.y<PH/2?-4:4);b.vz=G.rf(5,9);
   this.emit('clear',{by:o.pl.id,t});o.dec=G.rf(...K.decision);return
  }
  // skot?
  if(nx>70&&o.pos!=='GK'){
   const xg=xgAt(o.x,o.y,t)*(pd<1.5?.6:pd<3?.8:1);
   const X=G.EXP||EXD,want=xg*(1.1+(X.att?style*.12:X.dfx?(style>0?X.atS*style:style*X.dfS):Math.max(0,style)*.05))*K.shootBias*((G.EXP||EXD).shoot??1)*(.7+this.at(o,'sho')/40)*this.lgF[0]*(X.mv?this.sight(o):1);
   if(want>((G.EXP||EXD).thr??.08)||(xg>.03&&R()<want*2))return this.shoot(o,xg)
  }
  // fyrirgjöf af kanti
  if(nx>78&&(o.y<14||o.y>PH-14)&&R()<.55){
   const targets=this.team(t).filter(q=>q!==o&&this.nx(q)>82&&Math.abs(q.y-PH/2)<12&&!this.seesOff(q));
   if(targets.length)return this.pass(o,G.pick(targets),true)
  }
  // sendingakostir
  let best=null,bs=-1e9;
  for(const q of this.team(t)){
   if(q===o)continue;
   const dd=dist(o.x,o.y,q.x,q.y);if(dd<4||dd>(o.pos==='GK'?50:36))continue;
   const lead=q.run?3:1.2,tx=q.x+q.vx*lead*.5,ty=q.y+q.vy*lead*.5;
   const prog=(this.nx(q,tx)-nx);
   const [,space]=this.nearestOpp(q,tx,ty);
   const risk=this.laneRisk(o,tx,ty);
   const offside=this.behind(q,tx)||this.seesOff(q);
   let sc=prog*(((G.EXP||EXD).prog??.03)+style*((G.EXP||EXD).att?.007:(G.EXP||EXD).dfx?(style>0?(G.EXP||EXD).atP:(G.EXP||EXD).dfP):.003))+Math.min(space,8)*.13-risk*2.6-dd*.01-(dd>28?(dd-28)*.06:0)+(q.run?.35:0)+(q.fwd&&this.nx(q)>78?.2:0);
   if(offside)sc-=3;if(q.pos==='GK')sc-=nx<30?.5:3;
   sc+=G.gauss(0,.55*(1.3-this.at(o,'pas')/20));
   if(sc>bs){bs=sc;best=q}
  }
  // rekja áfram ef pláss
  const ahead=this.spaceAhead(o);
  const dribScore=(ahead>8?(this.X.mv?this.X.drS:.9):ahead>5?(this.X.mv?this.X.drM:.25):-.8)+this.at(o,'dri')/20*.6+(nx>60?.2:0)-(o.pos==='GK'||G.POS_GROUP[o.pos]==='DF'&&nx<40?.8:0)+G.gauss(0,.4);
  const holdScore=.15+(pd>5?.35:0)+G.gauss(0,.3);
  if(best&&bs>dribScore&&bs>holdScore)return this.pass(o,best,false);
  if(holdScore>dribScore&&holdScore>(best?bs:-9)){const vs=Math.sqrt(o.vx*o.vx+o.vy*o.vy);if(this.X.nm&&vs>1){const L=G.rf(2.5,5),a=G.rf(-.6,.6),c=Math.cos(a),n=Math.sin(a),ux=o.vx/vs,uy=o.vy/vs;o.drib={x:G.clamp(o.x+(ux*c-uy*n)*L,2,PW-2),y:G.clamp(o.y+(ux*n+uy*c)*L,3,PH-3)}}else o.drib={x:o.x+d*G.rf(-1,3),y:G.clamp(o.y+G.rf(-5,5),3,PH-3)};o.dec=G.rf(.8,1.6);return}
  o.dr2=null;o.drib={x:o.x+d*G.rf(5,10),y:G.clamp(o.y+G.rf(-4,4)+(PH/2-o.y)*(nx>70?.25:0),3,PH-3)};
  o.dec=G.rf(1.4,2.6)
 }
 laneRisk(o,tx,ty){
  let r=0;const L=dist(o.x,o.y,tx,ty)||1;
  for(const q of this.opp(o.t)){
   const u=((q.x-o.x)*(tx-o.x)+(q.y-o.y)*(ty-o.y))/(L*L);if(u<.05||u>1.05)continue;
   const px=o.x+u*(tx-o.x),py=o.y+u*(ty-o.y),d=dist(q.x,q.y,px,py);
   if(d<3.5)r+=(3.5-d)/3.5*(.6+this.at(q,'def')/40)
  }
  return r
 }
 spaceAhead(o){const d=this.dirOf(o.t);let m=20;for(const q of this.opp(o.t)){const dx=(q.x-o.x)*d;if(dx>0&&dx<20&&Math.abs(q.y-o.y)<6)m=Math.min(m,dist(q.x,q.y,o.x,o.y))}return m}
 // rangstaða: staða mannsins þegar boltinn er sleginn. Hann er réttstæður á eigin vallarhelmingi, aftan við boltann og jafn næstaftasta mótherja (30 cm í vafa).
 // Skilar metrum inn fyrir línuna (neikvætt: réttstæður).
 offMargin(q){
  const nx=this.nx(q);if(nx<=PW/2||nx<=this.nx(q,this.ball.x))return -99;
  let a=-1e9,b=-1e9;for(const o of this.opp(q.t)){const v=q.t?PW-o.x:o.x;if(v>a){b=a;a=v}else if(v>b)b=v}
  return nx-(b>-1e9?b:PW)-.3
 }
 offside(q){return this.offMargin(q)>0}
 // sending sem lendir fyrir innan varnarlínuna: áhættan sem sendandinn metur (óbreytt mat, svo leikurinn spilast eins og áður)
 behind(q,tx){
  const nx=this.nx(q,tx);if(nx<PW/2)return false;
  const ballN=this.nx(q,this.ball.x);if(nx<=ballN)return false;
  let a=-1e9,b=-1e9;for(const o of this.opp(q.t)){const v=q.t?PW-o.x:o.x;if(v>a){b=a;a=v}else if(v>b)b=v}
  return nx>(b>-1e9?b:PW)+.3
 }
 // sendandinn sér ekki línuna upp á sentimetra: tæp rangstaða fer stundum framhjá honum (og þá er flaggað)
 seesOff(q){const m=this.offMargin(q);return m>0&&m+G.gauss(0,this.X.offN??1)>0}
 // allir samherjar sem standa fyrir innan á þessu augnabliki
 offsNow(o){let a=null;for(const z of this.team(o.t))if(z!==o&&z.pos!=='GK'&&this.offside(z))(a||(a=[])).push(z);return a}
 offsideCall(q){this.ball.offs=null;this.st[q.t].offsides++;this.emit('offside',{t:q.t,by:q.pl.id});const [rq]=this.nearestOpp(q);return this.setPiece(rq,q.x,q.y,'free')}
 pass(o,q,cross){
  const b=this.ball,d=this.dirOf(o.t),lead=q.run?2.5:1;
  let tx=q.x+q.vx*lead*.45,ty=q.y+q.vy*lead*.45;
  // rangstaða er dæmd eftir stöðu manna á þessu augnabliki (líka í fyrirgjöfum), en ekki beint úr horni, markspyrnu eða innkasti.
  // Sá sem sent er á fær flaggið strax; aðrir sem stóðu fyrir innan fá það ef þeir taka við boltanum.
  const dir=this._dir&&this._dir[0]===o&&this.t-this._dir[1]<4;this._dir=null;const offs=dir?null:this.offsNow(o);
  if(offs&&offs.includes(q))return this.offsideCall(q);
  const L=dist(o.x,o.y,tx,ty),err=L*(.235-this.at(o,'pas')*.0085)*(cross?1.4:1)*(L>30?1.3:1)*this.wx.pass*(this.X.mv?this.X.pe:1);
  tx+=G.gauss(0,err);ty+=G.gauss(0,err);
  const sp=this.X.mv&&!cross&&L<=30?clamp(8.5+L*.45,10.5,17.5):K.passSpeed*(cross?1.05:L>30?1.15:.9),T=L/sp;
  b.state=cross?'cross':'pass';b.owner=-1;b.passer=this.p.indexOf(o);b.lastTouch=o.t;b.target={x:tx,y:ty};b.arrive=this.t+T;b.offs=offs;
  b.gr=this.X.mv&&!cross&&L<=32?{x:b.x,y:b.y,t:this.t,T}:null;b.vx=(tx-b.x)/T;b.vy=(ty-b.y)/T;b.vz=cross||L>32?Math.min(12,4.9*T):0;b.z=0;
  if(this.X.mv&&!cross&&L<32)this.read(o,q,T);
  this.st[o.t].passes++;o.pa++;o.drib=null;this.emit('pass',{by:o.pl.id,t:o.t,cross:!!cross,long:L>28})
 }
 shoot(o,xg){
  const b=this.ball,t=o.t,gx=t?0:PW;
  b.x=clamp(b.x,.4,PW-.4);b.y=clamp(b.y,.2,PH-.2); // skot alveg við endalínu: annars er boltinn kominn yfir línuna og flýgur í öfuga átt, út í buskann
  this.st[t].shots++;o.sh++;
  // 3.74: góður varnarmaður nálægt skotmanni spillir færinu, slakur bjargar engu (miðað við meðalmann, svo markafjöldinn helst)
  {const X=this.X;if(X.dfX&&!this.ball.pen&&!this._pen){const [q,d]=this.nearestOpp(o);if(q&&d<4)xg*=G.clamp(1-(this.at(q,'def')-X.dfM)*X.dfX*(d<2?1:.6),.55,1.5)}}
  const _xgAdd=v=>{this.st[t].xg+=v;o.xg=(o.xg||0)+v};
  const onT=G.clamp(.2+this.at(o,'sho')/20*.3-(this.nearestOpp(o)[1]<2?.08:0)-this.wx.shot+(this.ball.pen||this._pen?.45:0),.12,.85);
  let tech=this._tech||null;this._tech=null;
  // vippa: markvörðurinn kominn út úr markinu og skotið af löngu færi
  if(!tech&&!this._pen){const gk=this.opp(t).find(q=>q.pos==='GK'),dg=gk?Math.abs(gk.x-gx):0,ds=Math.abs(o.x-gx);if(gk&&dg>5&&ds>14&&ds<34&&R()<.45){tech='chip';xg=Math.min(.45,xg*1.6)}}
  // einleikur: skotið strax eftir að hafa farið framhjá varnarmanni
  if(!tech&&o.solo&&this.t-o.solo<4)tech='solo';
  const sd=Math.hypot(gx-o.x,PH/2-o.y),lsK=(G.EXP||EXD).lsK??1,dl=this.score[t]-this.score[1-t],lf=(this._pen?1:this.lgF[1]*(dl>=3?this.X.ld3:dl===2?this.X.ld2:dl<=-2?this.X.ldB:1))*(this._pen||this._fk||tech==='chip'?1:sd>16?Math.max(lsK,1-(sd-16)*(1-lsK)/8):1)*((G.EXP||EXD).dfx&&this.style[1-t]<0&&!this._pen?(G.EXP||EXD).dfQ:1);
  {const sq=this.at(o,'sho')/20,oT=G.clamp(onT+(tech==='chip'?.05:tech==='bicycle'?-.05:0),0,1),pg=G.clamp(xg/K.onT*this.X.fin*(1+(sq-.5)*.5)*(tech==='header'?((G.EXP||EXD).hdrMul??.62):tech==='volley'?((G.EXP||EXD).volMul??.85):1)*(1+this.wx.slip)*lf,.02,.9);_xgAdd((G.EXP||EXD).xgfix?oT*pg*(G.EXP||EXD).xgfix:xg*1.3)}
  const on=R()<onT+(tech==='chip'?.05:tech==='bicycle'?-.05:0),ty=on?PH/2+G.rf(-GOAL_W/2+.3,GOAL_W/2-.3):PH/2+(R()<.5?-1:1)*G.rf(GOAL_W/2+.5,9);
  b.bt=[];b.defl=null;b.px=b.x;b.py=b.y;b.pen=!!this._pen;this._pen=false;b.fk=!!this._fk;this._fk=false;b.lf=lf;b.state='shot';b.owner=-1;b.shotBy=this.p.indexOf(o);b.lastTouch=t;b.offs=b.pen?null:this.offsNow(o);b.onTarget=on;b.xg=xg;b.target={x:gx,y:ty};b.tech=tech;
  const L=dist(b.x,b.y,gx,ty),sp=24+this.at(o,'sho')*.4;
  b.vx=(gx-b.x)/L*sp;b.vy=(ty-b.y)/L*sp;b.vz=tech==='chip'?G.rf(7,9):on?G.rf(0,3):G.rf(1,5);if(tech==='chip'){b.vx*=.72;b.vy*=.72}
  this.emit('shot',{by:o.pl.id,t,xg,on,pen:b.pen,tech})
 }
 shotCheck(){
  const b=this.ball,t=b.lastTouch,gx=t?0:PW,shooter=this.p[b.shotBy];
  // blokk frá varnarmanni. 2.78: boltinn fer 5–7 m á skrefi, svo fjarlægðin er mæld frá leið boltans á skrefinu (ekki endapunktinum).
  // Hver varnarmaður fær eitt tækifæri á hvert skot. Í alvöru eru ~25–30% skota blokkuð.
  if(!b.pen&&!b.defl&&b.z<2.3){const X=this.X;for(const q of this.opp(t)){
   if(q.pos==='GK'||q.stun>this.t||b.bt.includes(q))continue;
   const x0=b.px,y0=b.py,ux=b.x-x0,uy=b.y-y0,u=clamp(((q.x-x0)*ux+(q.y-y0)*uy)/(ux*ux+uy*uy||1),0,1),hx=x0+u*ux,hy=y0+u*uy,d=dist(q.x,q.y,hx,hy);
   if(d>X.blkR)continue;b.bt.push(q);
   if(R()>(b.fk?X.blkFk:X.blkP)*(1-d/X.blkR*.5)*(.85+this.at(q,'def')/60))continue;
   q.tk++;b.x=hx;b.y=hy;
   // sjaldan breytir boltinn um stefnu af varnarmanninum og heldur áfram í eigið net
   if(R()<X.blkOG){const L=dist(hx,hy,gx,PH/2)||1,sp=Math.sqrt(b.vx*b.vx+b.vy*b.vy);b.vx=(gx-hx)/L*sp;b.vy=(PH/2+G.rf(-3,3)-hy)/L*sp;b.defl=q;break}
   this.emit('block',{by:q.pl.id,t:q.t});
   if(R()<X.blkC)return this.corner(t);
   b.state='loose';b.lastTouch=q.t;b.vx*=-.3;b.vy=b.vy*.3+G.rf(-3,3);return}}
  if(b.x<-6||b.x>PW+6||b.y<-20||b.y>PH+20){b.onTarget=false;b.defl=null} // öryggisnet: boltinn er löngu farinn af vellinum
  else if((t===0&&b.x<PW-.2)||(t===1&&b.x>.2))return;
  // við marklínu
  if(b.defl){const q=b.defl;b.defl=null;b.tech='own';this.emit('block',{by:q.pl.id,t:q.t});return this.goal(t,null,q)}
  if(b.onTarget){
   this.st[t].ot++;
   const gk=this.opp(t).find(q=>q.pos==='GK');
   const gkq=gk?this.at(gk,'gk')/20:.3,shq=shooter?this.at(shooter,'sho')/20:.5;
   const pGoal=G.clamp(b.xg/K.onT*this.X.fin*(1+(shq-.5)*.5-(this.X.gkM-.5)*.9-(gkq-this.X.gkM)*this.X.gkS)*(1+this.wx.slip)*(b.tech==='header'?((G.EXP||EXD).hdrMul??.62):b.tech==='volley'?((G.EXP||EXD).volMul??.85):1)*(b.lf??1),.02,.9);
   const scored=R()<pGoal;
   if(scored)return this.goal(t,shooter);
   this.st[1-t].saves++;if(gk)gk.sv++;
   this.emit('save',{by:gk?.pl.id,t:1-t,shooter:shooter?.pl.id,pen:b.pen});
   const rr=R();if(rr<.4&&gk){this.keep(gk,G.rf(3,4.2));return}
   if(rr<.72)return this.corner(t);
   b.state='loose';b.x=gx+(t?2:-2);b.vx=-this.dirOf(t)*G.rf(4,9);b.vy=G.rf(-6,6);b.vz=1;return
  }
  this.emit('miss',{by:shooter?.pl.id,t,pen:this.ball.pen});
  if(R()<(this.X.missC))return this.corner(t);
  this.goalKick(1-t)
 }
 header(o){
  const [q,d]=this.nearestOpp(o),t=o.t,AE=(G.EXP||EXD).aerial;
  // markvörðurinn grípur fyrirgjafir sem koma inn í markteiginn
  if(AE){const gk=this.opp(t).find(z=>z.pos==='GK');if(gk&&this.nx(o)>PW-7&&Math.abs(o.y-PH/2)<11&&R()<.2+this.at(gk,'gk')/20*.25){this.emit('clear',{by:gk.pl.id,t:gk.t,claim:true});this.keep(gk,G.rf(2.2,3.2));return}}
  // skallaeinvígi: sá sem er dekkaður þarf að vinna varnarmanninn í loftinu
  const win=this.at(o,'sho')*.35+this.at(o,'pac')*.15-(AE?(d<4.5?this.at(q,'def')*.62*Math.min(1,(4.5-d)/2.2):0):(d<2.6?this.at(q,'def')*.62:0))+G.gauss(0,3.5)-((G.EXP||EXD).hdrK??1.5);
  if(win>.5){
   // fyrirgjöf í hæð: skalli, viðstöðulaust skot eða (sjaldan) hjólhestaspyrna fyrir framan markið
   const near=this.nx(o)>88,r=R(),fw=G.POS_GROUP[o.pos]==='FW'||o.pos==='AM';
   if(near&&fw&&r<((G.EXP||EXD).bike??.07)){const xg=Math.min(.32,xgAt(o.x,o.y,t)*.6);this._tech='bicycle';this.shoot(o,xg);this.emit('bicycle',{by:o.pl.id,t});return}
   if(r<((G.EXP||EXD).volley??.3)){const xg=Math.min(.35,xgAt(o.x,o.y,t)*.75);this._tech='volley';this.shoot(o,xg);this.emit('volley',{by:o.pl.id,t});return}
   const xg=Math.min(.17,xgAt(o.x,o.y,t)*.38);this._tech='header';this.shoot(o,xg);this.emit('header',{by:o.pl.id,t});return}
  // sjálfsmark: varnarmaður sem skallar frá rétt fyrir framan markið stýrir boltanum stundum í eigið net (um 3% marka í alvöru)
  if(q&&this.nx(o)>PW-11&&Math.abs(o.y-PH/2)<9&&R()<((G.EXP||EXD).og??0)){this.ball.pen=false;this.ball.tech='own';return this.goal(t,null,q)}
  this.emit('clear',{by:q?.pl.id,t:1-t});if(R()<.58)return this.corner(t);
  this.ball.state='loose';this.ball.vx=this.dirOf(t)*-G.rf(6,14);this.ball.vy=G.rf(-6,6);this.ball.vz=3;this.ball.lastTouch=q?q.t:1-t
 }
 goal(t,scorer,ownBy){
  this.score[t]++;
  const pass=scorer&&scorer.lastPasser>=0&&this.t-scorer.lastPassT<12?this.p[scorer.lastPasser]:null;
  if(scorer)scorer.g++;if(pass&&pass.t===t&&pass!==scorer)pass.as++;
  this.emit('goal',{t,by:ownBy?ownBy.pl.id:scorer?.pl.id,own:!!ownBy,assist:pass&&pass.t===t&&pass!==scorer?pass.pl.id:null,score:[...this.score],pen:!!this.ball.pen,tech:this.ball.tech||null,sp:!this.ball.pen&&this._spTeam===t&&(this.spKind==='corner'||this.spKind==='free')&&this.t-(this._spT??-99)<25?this.spKind:null});
  this.ball.state='dead';this.pauseFor=G.rf(45,70);this.spTaker=null;
  for(const o of this.p){if(o.off)continue;let x=this.homeX(o);if(this.nx(o,x)>PW/2-1)x=o.t?PW/2+1:PW/2-1;o.sp={x,y:o.by*PH}}
  {const k=this.koTaker(1-t);if(k)k.sp={x:PW/2-this.dirOf(1-t)*.5,y:PH/2}} // sá sem hefur leik gengur sjálfur að miðjunni
  this.afterPause=this.framhald({k:'midja',t:1-t})
 }
 // Það sem gerist þegar hléinu lýkur. Lýsingin (.d) fylgir fallinu svo hægt sé að geyma leik í gangi (framhald.js)
 framhald(d){
  const f=d.k==='midja'?()=>this.kickoff(d.t):d.k==='viti'?()=>{const {pk,px,s}=d;pk.x=px-s*.6;pk.y=PH/2;this.giveBall(pk,0);this.ball.x=px;this.ball.y=PH/2;this._pen=true;this.shoot(pk,.76)}:()=>{const {x,y,kind}=d;let o=d.o;if(o.off&&this.spTaker&&!this.spTaker.off)o=this.spTaker;o.x=x-this.dirOf(o.t)*.6;o.y=y;this.giveBall(o,kind==='corner'?.2:.5);if(kind==='corner'||kind==='goalkick'||kind==='throw')this._dir=[o,this.t];
   if(kind==='corner'){const targets=this.team(o.t).filter(q=>q!==o&&this.nx(q)>85);if(targets.length)this.pass(o,G.pick(targets),true)}
   if(kind==='free'&&this.nx(o)>72&&xgAt(x,y,o.t)>.02&&R()<.45){this._fk=true;this.shoot(o,xgAt(x,y,o.t)*((G.EXP||EXD).fkwall?.75:.6))}
  };
  f.d=d;return f}
 outSide(){
  const b=this.ball,t=1-b.lastTouch;b.y=G.clamp(b.y,0,PH);
  let best=null,d=1e9;for(const o of this.team(t)){if(o.pos==='GK')continue;const k=dist(o.x,o.y,b.x,b.y);if(k<d){d=k;best=o}}
  this.setPiece(best,b.x,b.y<1?.5:PH-.5,'throw')
 }
 outEnd(side){ // side 0: vinstri marklína (mark liðs 0)
  const b=this.ball,defender=side===0?0:1;
  if(b.lastTouch===defender)this.corner(1-defender);else this.goalKick(defender)
 }
 corner(t){
  this.st[t].corners++;this.emit('corner',{t});
  const gx=t?0:PW,cy=R()<.5?.5:PH-.5;
  const taker=this.team(t).filter(o=>o.pos!=='GK').sort((a,b)=>b.pl.a.pas-a.pl.a.pas)[0];
  // leikmenn inn í teig
  for(const o of this.p){if(o.off)continue;if(o.t===t&&o!==taker&&(G.POS_GROUP[o.pos]!=='DF'||o.pos==='DC')&&o.pos!=='GK'){o.sp={x:gx-this.dirOf(t)*G.rf(6,14),y:PH/2+G.rf(-9,9)}}else if(o.t!==t&&o.pos!=='GK'){o.sp={x:gx-this.dirOf(t)*G.rf(3,12),y:PH/2+G.rf(-10,10)}}}
  let up=null;if(this.X.sep){const d=this.dirOf(t),bx=this.team(t).filter(o=>o.sp&&o!==taker&&o.pos!=='GK').sort((a,b)=>this.at(a,'def')+this.at(a,'sho')-this.at(b,'def')-this.at(b,'sho'));
   bx.slice(0,Math.max(0,Math.min(2,bx.length-5))).forEach((o,i)=>{o.sp={x:gx-d*G.rf(18,21.5),y:PH/2+(i?-1:1)*G.rf(4,9)}});
   up=this.team(1-t).filter(o=>G.POS_GROUP[o.pos]==='FW').sort((a,b)=>this.at(b,'pac')-this.at(a,'pac'))[0]||null;if(up)up.sp={x:gx-d*G.rf(36,44),y:PH/2+G.rf(-9,9)}}
  if((G.EXP||EXD).mark){const att=this.team(t).filter(o=>o.sp&&o!==taker),def=this.team(1-t).filter(o=>o.pos!=='GK'&&o!==up).sort((a,b)=>b.pl.a.def-a.pl.a.def),used=new Set();
   for(const a of att){let best=null,bd=1e9;for(const q of def){if(used.has(q))continue;const k=dist(q.x,q.y,a.sp.x,a.sp.y);if(k<bd){bd=k;best=q}}if(!best)break;used.add(best);best.sp={x:a.sp.x+this.dirOf(t)*G.rf(.6,1.4),y:a.sp.y+G.rf(-.8,.8)}}
   let k=0;for(const q of def)if(!used.has(q)){q.sp={x:gx-this.dirOf(t)*G.rf(2,6),y:PH/2+(k++%2?1:-1)*G.rf(1,6)}}}
  this.setPiece(taker,gx-this.dirOf(t)*.5,cy,'corner')
 }
 goalKick(t){
  const gk=this.team(t).find(o=>o.pos==='GK')||this.team(t)[0],gx=t?PW-5.5:5.5;
  for(const o of this.p){if(o.off||o===gk)continue;o.sp={x:this.homeX(o)+(o.t===t?0:this.dirOf(o.t)*8),y:o.by*PH}}
  this.setPiece(gk,gx,PH/2+G.rf(-6,6),'goalkick')
 }
 setPiece(o,x,y,kind){
  const b=this.ball;b.state="dead";b.owner=-1;b.vx=b.vy=b.vz=0;b.z=0;b.x=x;b.y=y;
  // raunhæfur tími þar til boltinn fer aftur í leik (boltinn er úr leik um þriðjung leiktímans í alvöru)
  this.pauseFor=kind==='free'?(this.nx(o,x)>70?G.rf(20,32):G.rf(10,18)):kind==='corner'?G.rf(18,28):kind==='goalkick'?G.rf(12,20):kind==='throw'?G.rf(6,12):2;
  this.spTaker=o;this.spKind=kind;this._w=0;this._spT=this.t;this._spTeam=o.t;o.sp={x:x-this.dirOf(o.t)*.6,y:y};
  // aukaspyrna nálægt marki: varnarveggur 9,15 m frá boltanum, hinir raða sér í teiginn
  if(kind==='free'){const d=this.dirOf(o.t),gx=d>0?PW:0,dist=Math.hypot(gx-x,PH/2-y);
   if(dist<36){const ux=(gx-x)/dist,uy=(PH/2-y)/dist,cx=x+ux*9.15,cy=y+uy*9.15,n=dist<22?5:dist<29?4:3;
    const opp=this.p.filter(q=>!q.off&&q.t!==o.t&&q.pos!=='GK').sort((a,b)=>Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy)),wall=opp.slice(0,n);
    wall.forEach((q,i)=>{const k=(i-(n-1)/2)*.62;q.sp={x:cx-uy*k,y:cy+ux*k,w:1}});
    for(const q of opp.slice(n))q.sp={x:gx-d*G.rf(4,13),y:PH/2+G.rf(-11,11)};
    let ln=1e9;for(const q of opp.slice(n))ln=Math.min(ln,Math.abs(gx-q.sp.x));ln=Math.max(ln<1e9?ln:6,Math.abs(gx-x)<16?0:5.5)+.7; // varnarlínan (fjarlægð frá endalínu)
    for(const q of this.team(o.t))if(q!==o&&q.pos!=='GK'&&(G.POS_GROUP[q.pos]!=='DF'||q.pos==='DC'))q.sp={x:gx-d*Math.max(ln,G.rf(7,16)),y:PH/2+G.rf(-10,10)}}}
  if(this.X.sep&&(kind==='corner'||kind==='free'))this.spread(o);
  this.afterPause=this.framhald({k:'spyrna',o,x,y,kind})
 }
 // uppstilling í föstum leikatriðum: enginn stendur ofan í öðrum (samherjar 1,8 m, mótherjar 0,95 m). Veggurinn og spyrnumaðurinn standa kyrrir.
 spread(tk){
  const A=this.p.filter(o=>!o.off&&o.sp&&o.pos!=='GK');
  for(let k=0;k<10;k++){let hit=false;for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],c=A[j];if(a.sp.w&&c.sp.w)continue;
    const m=a.t===c.t?1.8:.95,ex=c.sp.x-a.sp.x,ey=c.sp.y-a.sp.y,e=Math.sqrt(ex*ex+ey*ey);if(e>=m)continue;hit=true;
    const ux=e>.01?ex/e:0,uy=e>.01?ey/e:1,g=(m-e)*1.02,fa=a===tk||a.sp.w,fc=c===tk||c.sp.w,w=fa?0:fc?1:.5;a.sp.x-=ux*g*w;a.sp.y-=uy*g*w;c.sp.x+=ux*g*(1-w);c.sp.y+=uy*g*(1-w)}if(!hit)break}
  for(const o of A)if(o!==tk&&!o.sp.w){o.sp.x=clamp(o.sp.x,.8,PW-.8);o.sp.y=clamp(o.sp.y,1,PH-1)}
 }
 // ---- Návígi: tæklingar og brot ----
 duels(){
  const o=this.owner();if(!o||o.hand>this.t||o.air>this.t||o.trs>this.t)return;const T=this._tr;
  for(const q of this.opp(o.t)){
   if(q.trs>this.t||T&&T.o===o&&T.q===q)continue;
   const d=dist(q.x,q.y,o.x,o.y);if(d>1.7)continue;
   if(R()>(this.X.mv?this.X.tkR:K.tackleRate)*DT*(.5+this.at(q,'def')/30))continue;
   q.tk++;this.st[q.t].tackles++;
   const inB=this.nx(o)>PW-16.5&&Math.abs(o.y-PH/2)<20.16,foul=R()<K.foulRate*(1.3-this.at(q,'def')/30)*(inB?((G.EXP||EXD).boxFoul??1):1)*((G.EXP||EXD).dfx&&this.style[q.t]<0?(G.EXP||EXD).dfF:1);
   if(foul)return this.foul(q,o);
   const win=this.at(q,'def')*1.15-this.at(o,'dri')+G.gauss(0,4.5)+(o.pos==='GK'?-6:0);
   if(win>0){o.lost=(o.lost||0)+1;if(this.nx(q)<18&&R()<.32){this.emit('tackle',{by:q.pl.id,t:q.t});return this.corner(o.t)}const edge=Math.min(o.y,PH-o.y);if(edge<16&&R()<.65){this.emit('tackle',{by:q.pl.id,t:q.t});const b=this.ball;b.lastTouch=q.t;b.y=o.y<PH/2?-.5:PH+.5;b.x=o.x;return this.outSide()}
    if(R()<.6)this.giveBall(q,.4);else{const b=this.ball;b.state='loose';b.owner=-1;b.vx=G.rf(-5,5);b.vy=G.rf(-5,5);b.lastTouch=q.t}
    this.emit('tackle',{by:q.pl.id,t:q.t});return}
   else{o.bt=(o.bt||0)+1;o.beat=this.t+1.4;o.dec=Math.min(o.dec,.3);q.stun=this.t+1;if(this.nx(o)>60&&o.pos!=='GK'){o.solo=this.t;if(this.nx(o)>72&&R()<.35)this.emit('skill',{by:o.pl.id,t:o.t,on:q.pl.id})}}
  }
 }
 foul(q,o){
  const t=o.t;this.st[q.t].fouls++;
  let card=null;
  if(R()<(q.yc?.07:.18)){q.yc++;card=q.yc>=2?'red':'yellow';this.st[q.t][card==='red'?'red':'yel']++;if(card==='red'){q.off=true;q.sentOff=true;this._ot=-1}}
  if(R()<.004&&!q.sentOff){card='red';q.off=true;q.sentOff=true;this._ot=-1;this.st[q.t].red++}
  this.emit('foul',{by:q.pl.id,t:q.t,on:o.pl.id,card});
  if(card)this.emit('card',{by:q.pl.id,t:q.t,card});
  if(R()<.0035*(this.at(q,'def')<10?2:1)){o.injured=true;this.emit('injury',{by:o.pl.id,t})}
  const inBox=this.nx(o)>PW-16.5&&Math.abs(o.y-PH/2)<20.16;
  if(inBox){const pk=this.team(t).filter(z=>z.pos!=='GK').sort((a,b)=>b.pl.a.sho-a.pl.a.sho)[0];this.emit('penalty',{t});const px=t?11:PW-11,d=this.dirOf(t);
   // allir taka sér stöðu eins og í alvöru víti: bolti á punktinum, skyttan fyrir aftan, markvörður á línunni, aðrir utan teigs
   this.ball.state='dead';this.ball.x=px;this.ball.y=PH/2;this.ball.z=0;
   const edge=t?16.5:PW-16.5,gx=t?.6:PW-.6;let k=0;
   for(const z of this.p){if(z.off)continue;
    if(z===pk)z.sp={x:px-d*2.2,y:PH/2+.8};
    else if(z.pos==='GK')z.sp=z.t===t?null:{x:gx,y:PH/2};
    else{const side=k++%2?1:-1,row=Math.floor(k/2);z.sp={x:edge-d*(1+((k*7)%5)*.9),y:PH/2+side*(9+row*2.6)}}}
   this.pauseFor=G.rf(9,12);this.afterPause=this.framhald({k:'viti',pk,px,s:d});return}
  this.setPiece(o,o.x,o.y,'free')
 }
 // ---- Hreyfing leikmanna ----
 movePlayers(){
  const X=this.X,POS=G.POS_GROUP,b=this.ball,own=this.owner(),pt=own?own.t:b.state==='pass'||b.state==='cross'||b.state==='shot'?b.lastTouch:-1;
  if(this.pauseFor>0){this.pauseFor-=DT;
   // leikurinn bíður eftir þeim sem tekur spyrnuna eða innkastið (mest 9 s) svo hann hoppi ekki á staðinn
   if(this.pauseFor<=0&&X.wait!==0){const o=this.spTaker;if(o&&!o.off&&o.sp&&b.state==='dead'&&this._w<45&&dist(o.x,o.y,o.sp.x,o.sp.y)>1.2){this._w++;this.pauseFor=DT}}
   if(this.pauseFor<=0){const f=this.afterPause;this.afterPause=null;for(const o of this.p)o.sp=null;f&&f()}}
  const bnx=[b.x,PW-b.x];if(pt>=0&&pt!==this._pt){this._pt=pt;this._ptT=this.t}
  // liðið skiptir ekki um gír á augabragði: ph fer frá 0 (vörn) til 1 (sókn) á phT sekúndum, og laus bolti breytir engu um það hver er í sókn
  const nm=X.nm,ptE=nm&&pt<0?this._pt:pt,ph=this._ph,sb=this._sb;
  if(nm){for(const t of [0,1]){const k=DT/(ptE===t?X.phT:X.phD),e=(ptE===t?1:0)-ph[t];ph[t]+=e>k?k:e<-k?-k:e}
   const fl=(b.state==='pass'||b.state==='cross')&&b.target,g=Math.min(1,DT/X.tauB);sb.x+=((fl?b.target.x:b.x)-sb.x)*g;sb.y+=((fl?b.target.y:b.y)-sb.y)*g}
  const offLine=[0,1].map(t=>{let a=-1e9,c=-1e9;for(const q of this.opp(t)){const v=t?PW-q.x:q.x;if(v>a){c=a;a=v}else if(v>c)c=v}return Math.max(PW/2,c,t?PW-b.x:b.x)});
  const DFX=X.dfx,pressers=[0,1].map(t=>{if(pt===t||pt<0&&b.state!=='loose'||own&&own.hand>this.t)return [];if(DFX&&this.style[t]<0&&b.state!=='loose'&&(t?PW-b.x:b.x)>X.dfPr)return [];
   // sá sem stígur út í boltamanninn er sá sem er best staddur markmegin við hann, ekki endilega sá næsti; nálægt markinu lokar annar með
   let px=b.x,py=b.y,k=b.state==='loose'?2:1;if(X.mv&&own){const gx=t?PW:0,L=dist(b.x,b.y,gx,PH/2)||1,s=Math.min(X.ahd,L*.25);px+=(gx-b.x)/L*s+own.vx*.35;py+=(PH/2-b.y)/L*s+own.vy*.35;if(L<X.dbl)k=2}
   else if(X.mv&&b.state==='pass'&&b.target){px=b.target.x;py=b.target.y} // sendingin er á leiðinni: lokað á þann sem tekur við
   const hy=nm?X.hyP:0;let o1=null,o2=null,d1=1e9,d2=1e9;for(const o of this.team(t)){if(o.pos==='GK')continue;const e=dist(o.x,o.y,px,py)-(o._pr?hy:0);if(e<d1){d2=d1;o2=o1;d1=e;o1=o}else if(e<d2){d2=e;o2=o}}return k>1&&o2?[o1,o2]:o1?[o1]:[]});
  for(const o of this.p)o._pr=false;for(const l of pressers)for(const o of l)o._pr=true;
  const taken=X.sep?[[],[]]:null,open=X.sep&&!(this.pauseFor>0)&&b.state!=='dead';
  if(open&&(!this._nr||(this._nk=(this._nk+1)%3)===0)){ // pör: hverjir eru nálægt hverjum. Reiknað þriðja hvert skref (0,6 s) til að spara tíma
   this._nk=0;const P=this.p,N=this._nr=[];for(const o of P)o.sx=o.sy=0;
   for(let i=0;i<P.length;i++){const o=P[i];if(o.off)continue;for(let j=i+1;j<P.length;j++){const q=P[j];if(q.off)continue;const ex=o.x-q.x;if(ex>7||ex<-7)continue;const ey=o.y-q.y;if(ey>7||ey<-7)continue;
    if(ex<3&&ex>-3&&ey<3&&ey>-3)N.push(o,q);
    if(o.t!==q.t||o.pos==='GK'||q.pos==='GK')continue;
    const R0=o.t===pt?X.sepR:X.sepR*.6,e2=ex*ex+ey*ey;if(e2>=R0*R0)continue;const e=Math.sqrt(e2)||.01,k=(R0-e)/e,ny=e<.02?(o.by>=q.by?1:-1):0;o.sx+=ex*k;o.sy+=ey*k+ny;q.sx-=ex*k;q.sy-=ey*k+ny}}}
  // dekkun: sá sem er næstur tekur manninn, og þeir sem eru næstir markinu ganga fyrir. Raðað upp á nýtt á 0,6 s fresti.
  if(X.gmk&&ptE>=0&&(this._mt!==ptE||(this._mk=(this._mk+1)%(nm?5:3))===0)){this._mt=ptE;this._mk=0;const t=1-ptE,ownG=t?PW:0,Q=[],st=this.style[t],bx=(nm?t?PW-sb.x:sb.x:bnx[t])/PW;for(const o of this.p){o.mk0=o.mk;o.mk=null}
   for(const o of this.team(t)){if(o.pos==='GK'||POS[o.pos]==='FW'||o._pr)continue;const db=(o.pos==='ML'||o.pos==='MR'||X.wfbAM&&o.pos==='AM')&&o.bx>(X.wfb??.58)?.47:o.bx,stp=DFX&&st<0?X.dfB*st:st*.02;
    let zx=clamp((nm?db*X.cD+X.oD+stp+bx*X.sD:db*.62+.03+stp+bx*.32)*PW,1,PW-1);if(t)zx=PW-zx;const zy=o.by*PH+((nm?sb.y:b.y)-o.by*PH)*.32,md=POS[o.pos]==='DF'?16:11;
    for(const q of this.team(ptE)){if(q.pos==='GK')continue;const gd=Math.abs(q.x-ownG);if(gd>=62)continue;const k=dist(q.x,q.y,zx,zy)-(nm&&o.mk0===q?X.hyM:0);if(k<md)Q.push([k+gd*X.gmk,o,q])}}
   Q.sort((a,c)=>a[0]-c[0]);const u=new Set();for(const [,o,q] of Q){if(o.mk||u.has(q))continue;o.mk=q;u.add(q)}}
  // sá sem á að taka við sendingunni
  let rcv=null;if((b.state==='pass'||b.state==='cross')&&b.target){const ps=this.p[b.passer];let nd=1e9;for(const z of this.team(b.lastTouch)){if(z===ps)continue;const ex=z.x-b.target.x,ey=z.y-b.target.y,k=ex*ex+ey*ey;if(k<nd){nd=k;rcv=z}}}
  for(const o of this.p){
   if(o.off)continue;
   const t=o.t,d=this.dirOf(t),poss=ptE===t,bx=(nm?t?PW-sb.x:sb.x:bnx[t])/PW,st=this.style[t];
   const dbx=(o.pos==='ML'||o.pos==='MR'||X.wfbAM&&o.pos==='AM')&&o.bx>(X.wfb??.58)?.47:o.bx; // framliggjandi kantmenn (4-3-3) falla aftur án bolta eins og kantmenn í öðrum kerfum
   const stp=DFX?(st<0?(poss?.035:X.dfB):st>0?(poss?.03:.02):0)*st:st*.015,fb=DFX&&st>0&&poss&&(o.pos==='DL'||o.pos==='DR')?.05:0;
   let tx=(poss?o.bx*.8+.1+stp+fb+bx*.26:dbx*.62+.03+stp+bx*.32)*PW,ty=o.by*PH+(b.y-o.by*PH)*(poss?.18:.32);
   if(nm&&o.pos!=='GK'){const f=ph[t],sd=DFX?(st<0?X.dfB:st>0?.02:0)*st:st*.015,sa=DFX?(st<0?.035:st>0?.03:0)*st:st*.015,hy=o.by*PH,ay=PH/2+(hy-PH/2)*X.wA,Dx=dbx*X.cD+X.oD+sd+bx*X.sD,Ax=o.bx*X.cA+X.oA+sa+fb+bx*X.sA,Dy=hy+(sb.y-hy)*.32,Ay=ay+(sb.y-ay)*.18;tx=(Dx+(Ax-Dx)*f)*PW;ty=Dy+(Ay-Dy)*f}
   if(poss&&!o.run&&o.pos!=='GK'){const line=offLine[t]-(nm?1.1:.6);if(tx>line)tx=line}
   if(o.pos==='GK'){if(nm){const ux=bx*PW,D=Math.sqrt(ux*ux+(sb.y-PH/2)*(sb.y-PH/2));tx=ux<10?1.7:ux<25?1.7+(ux-10)*.17:ux<45?4.25+(ux-25)*.22:8.65+(ux-45)*.28;const o1=(sb.y-PH/2)*(D<14?.3:.15),c1=D<14?3.1:2.3;ty=PH/2+(o1>c1?c1:o1<-c1?-c1:o1)}else{tx=Math.min(15,2+bx*15);ty=PH/2+(b.y-PH/2)*.3}}
   tx=clamp(tx,1,PW-1);if(t)tx=PW-tx;
   // svæðisdekkun: varnarmenn fylgja næsta sóknarmanni í sínu svæði, alltaf nær eigin marki
   if(!poss&&ptE>=0&&o.pos!=='GK'&&!o._pr&&(POS[o.pos]!=='FW')){
    const ownG=t?PW:0;let mk=null,md=POS[o.pos]==='DF'?16:11;
    if(X.gmk)mk=o.mk&&!o.mk.off?o.mk:null;else for(const q of this.team(1-t)){if(q.pos==='GK'||taken&&taken[t].includes(q))continue;const k=dist(q.x,q.y,tx,ty);if(k<md&&Math.abs(q.x-ownG)<62){md=k;mk=q}}
    // fjarlægð frá manninum fer eftir því hvar hann er: þétt við teiginn, laust úti á velli (og svæðið togar á móti)
    if(mk){if(taken)taken[t].push(mk);const gx=ownG,gy=PH/2,L=dist(mk.x,mk.y,gx,gy)||1,gap=(X.mvG??1)?clamp(X.gp0+(L-X.gpL)/5.5,X.gp0,7):clamp(1.6+(L-16)/12,1.6,4.2),w=(X.mvG??1)?(L<24?.95:L<30?.8:L<42?.55:.3):L<24?.92:L<40?.75:.6;
     const mx=mk.x+(gx-mk.x)/L*gap,my=mk.y+(gy-mk.y)/L*gap;tx=tx*(1-w)+mx*w;ty=ty*(1-w)+my*w}
   }
   // hlaup inn fyrir
   // vængbakverðir í þriggja hafsenta kerfi sækja upp kantinn eins og kantmenn
   const wb=(o.pos==='DL'||o.pos==='DR')&&(this._wb??=[0,1].map(k=>this.team(k).filter(z=>z.pos==='DC').length>=3))[t];
   // kantframherjar (4-3-3, 4-2-3-1) koma inn í teiginn þegar sótt er, sérstaklega á fjærstöng, og miðjumenn mæta seint í teiginn
   const wf=X.wfi&&(o.pos==='ML'||o.pos==='MR')&&o.bx>=.5,late=X.mcr&&(o.pos==='MC')&&o.bx>=.46&&bnx[t]>72;
   if(wf&&poss&&own!==o&&!o.run&&bnx[t]>64){const far=(b.y-PH/2)*(o.by-.5)<0;ty+=(PH/2+(o.by<.5?-1:1)*(far?7:15)-ty)*X.wfi*(far?.75:.35)}
   if(poss&&own&&own!==o&&(POS[o.pos]==='FW'||o.pos==='AM'||late||(o.pos==='ML'||o.pos==='MR'||wb)&&this.style[t]>=0)){
    if(!o.run&&this.nx(own)>40&&R()<(wb?.02:late?X.mcr:o.pos==='AM'?.03*(X.amr??1):.03)*(X.runs??1)*(X.att?1+.5*this.style[t]:DFX?(this.style[t]<0?X.dfR:this.style[t]>0?X.atR:1):1)){const line=offLine[t],wide=o.pos==='ML'||o.pos==='MR'||wb;o.run={x:t?PW-Math.min(PW-6,line+G.rf(3,10)):Math.min(PW-6,line+G.rf(3,10)),y:wide?wf&&R()<X.wfi?PH/2+(o.by<.5?-1:1)*G.rf(3,14):(o.by<.5?G.rf(4,12):PH-G.rf(4,12)):clamp(o.y+G.rf(-10,10),8,PH-8),until:this.t+G.rf(2.5,5)}}
    if(o.run){if(this.t>o.run.until)o.run=null;else{tx=o.run.x;ty=o.run.y}}
   }else o.run=null;
   if(o===own){if(o.drib){tx=o.drib.x;ty=o.drib.y}else if(nm&&o.pos!=='GK'&&!(b.pen||this._pen)){const c=this.carry(o,d,bnx[t]);tx=c.x;ty=c.y}else{tx=o.x+d*(X.mv&&o.pos!=='GK'&&bnx[t]<78&&!(b.pen||this._pen)&&this.spaceAhead(o)>6?X.cry:.5);ty=o.y}} // óáreittur rekur hann boltann rólega fram á meðan hann leitar að samherja
   const tr=this._tr;if(tr&&o===tr.o){const e=dist(o.x,o.y,tr.q.x,tr.q.y);tx=o.x+tr.hx*(e>1.5?1.1:e<1.2?-.4:.25);ty=o.y+tr.hy*(e>1.5?1.1:e<1.2?-.4:.25)}
   if(o._pr){const ox=own?own.x:b.x,oy=own?own.y:b.y;if(X.sep&&own){const gx=t?PW:0,L=dist(ox,oy,gx,PH/2)||1,pD=o.pD=((X.mvP??1)?this.press(t,bnx[t],own):X.prD)+(X.mv&&pressers[t][1]===o?2.2:0),vv=X.mv?.3:0;tx=ox+own.vx*vv+(gx-ox)/L*pD;ty=oy+own.vy*vv+(PH/2-oy)/L*pD}else if(X.mv&&b.state==='pass'&&b.target){const gx=t?PW:0,L=dist(b.target.x,b.target.y,gx,PH/2)||1,pD=L<34?1.4:2.6;tx=b.target.x+(gx-b.target.x)/L*pD;ty=b.target.y+(PH/2-b.target.y)/L*pD}else{tx=ox-d*.8;ty=oy}}
   if(o.ic){if(b.state!=='pass'||this.t>o.ic.u)o.ic=null;else{tx=o.ic.x;ty=o.ic.y}}
   if(o===rcv){tx=b.target.x;ty=b.target.y}
   if(b.state==='loose'&&o._pr){tx=b.x;ty=b.y}
   if(this.pauseFor>0&&b.state==='dead'){if(o.sp){tx=o.sp.x;ty=o.sp.y}else if(o.pos!=='GK'){ty=o.by*PH+(b.y-o.by*PH)*.25}}
   // samherjar í opnum leik standa ekki hver ofan í öðrum: færa sig í sundur nema þeir séu að taka við bolta, pressa eða hlaupa inn fyrir
   if(open&&(o.sx||o.sy)&&o!==own&&!o.run&&!o._pr&&tx!==(b.target&&b.target.x)){tx=clamp(tx+o.sx*X.sepK,1,PW-1);ty=clamp(ty+o.sy*X.sepK,1.5,PH-1.5)}
   // hver og einn breytir um stefnu í sveig: staðurinn sem hann stefnir á færist mjúklega nema mikið liggi á
   let tvx=0,tvy=0;const hot=o===own||o._pr||o===rcv||o.ic||o.run||!open;
   if(nm){if(hot||o.gx==null){o.gx=tx;o.gy=ty}else{const g=Math.min(1,DT/(o.pos==='GK'||!poss&&bnx[t]<26?.35:X.tauT)),ex=(tx-o.gx)*g,ey=(ty-o.gy)*g;o.gx+=ex;o.gy+=ey;tvx=ex/DT;tvy=ey/DT;tx=o.gx;ty=o.gy}}
   // hreyfa
   if(tr&&o===tr.q){tx=tr.o.x+tr.hx*1.45;ty=tr.o.y+tr.hy*1.45;o.gx=tx;o.gy=ty}
   if(o.stun>this.t){tx=o.x;ty=o.y}
   const mv=(X.mvS??1)&&!(o.stun>this.t),live=!(this.pauseFor>0)&&b.state!=='dead';
   // enginn stendur eins og stytta: menn færa sig til í kringum sinn stað, þeir sem eiga boltann meira (bjóða sig)
   if(!X.z1&&mv&&live&&o!==own&&o.pos!=='GK'&&!o.run&&!o._pr&&!(b.target&&tx===b.target.x)){const i=o.sd??(o.sd=R()*6.283),a=nm?poss?2.4:bnx[t]<30?.6:1.4:poss?2.8:bnx[t]<30?.8:2,w1=.48+i*.028;tx=clamp(tx+a*Math.sin(this.t*w1+i),1,PW-1);ty=clamp(ty+a*Math.cos(this.t*w1*.77+i*2.3),1.5,PH-1.5);
    if(poss&&POS[o.pos]!=='DF'){const ln=offLine[t]-(nm?1.1:.6),v=t?PW-tx:tx;if(v>ln)tx=t?PW-ln:ln}}
   const dx=tx-o.x,dy=ty-o.y,dd=Math.sqrt(dx*dx+dy*dy),max=(4.6+this.at(o,'pac')*.2)*(o===own?K.dribbleSpeed:1)*(o.pos==='GK'?.8:1);
   const soft=nm&&mv&&open&&!(o.stun>this.t)&&(!hot||o._pr&&!o.run&&!o.ic&&o!==rcv&&(own||b.state==='pass')),want=soft?0:mv?this.pace(o,own,dd,max,o._pr,poss,bnx[t],live,tx):dd>8?max:dd>1.5?max*.65:dd*1.2,vx=dd>.05?dx/dd*want:0,vy=dd>.05?dy/dd*want:0;
   if(soft){
    // mjúk hreyfing án þess að skjóta yfir markið: ferðin vex og dvínar eins og hjá alvöru manni, og hann fylgir staðnum þegar hann færist
    const pr=o._pr,dg=bnx[t],nr=dg<22?1:dg>60?0:(60-dg)/38,k=!poss&&o.mk&&!o.mk.off?o.mk:null,
     w=pr?own&&o.pD>4?1.1:X.wP:o.pos==='GK'?(dg<30?2:.9):poss?X.w0+(this.t-(this._ptT??-99)<4?X.wT:0):X.w0+(X.w1-X.w0)*nr+(this.t-(this._ptT??-99)<4?X.wT:0)+(k&&(k.run||k===own)?.7:0)+(!poss&&(t?PW-o.x:o.x)>dg+1?X.rc:0);
    if(pr){tvx=own?own.vx:0;tvy=own?own.vy:0}else{tvx*=X.tvK;tvy*=X.tvK}
    let ax=(w*w*dx-2*w*(o.vx-tvx))*DT/(1+w*DT),ay=(w*w*dy-2*w*(o.vy-tvy))*DT/(1+w*DT);const l=Math.sqrt(ax*ax+ay*ay),am=(pr||o.pos==='GK'?X.acP:X.acN+(X.acA-X.acN)*(poss?0:nr*.6))*DT;if(l>am){ax*=am/l;ay*=am/l}if(!pr){ax=o.ax+(ax-o.ax)*X.jk;ay=o.ay+(ay-o.ay)*X.jk}o.ax=ax;o.ay=ay;o.vx+=ax;o.vy+=ay;
    const cap=pr||o.pos==='GK'||!poss&&dg<30||k&&k.run?max:Math.min(max,6.6),v=Math.sqrt(o.vx*o.vx+o.vy*o.vy);if(v>cap){o.vx*=cap/v;o.vy*=cap/v}}
   else if(mv){o.ax=o.ay=0; // hröðun er takmörkuð, svo menn beygja í sveig og þurfa nokkur skref til að ná ferð
    let ax=(vx-o.vx)*Math.min(1,DT*3.4),ay=(vy-o.vy)*Math.min(1,DT*3.4);const l=Math.sqrt(ax*ax+ay*ay),am=(want>5||o===own||o._pr||!poss&&bnx[t]<X.dgA?X.acA:X.acB)*DT;if(l>am){ax*=am/l;ay*=am/l}o.vx+=ax;o.vy+=ay}
   else{o.vx+=(vx-o.vx)*Math.min(1,DT*3.2);o.vy+=(vy-o.vy)*Math.min(1,DT*3.2)}
   if(o===own&&!(o.beat>this.t)){ // varnarmaður fyrir framan stöðvar framgang
    for(const q of this.opp(t)){const rx=(q.x-o.x)*d,ry=q.y-o.y;if(rx>0&&rx<1.8&&Math.abs(ry)<1.4){if(o.vx*d>.4)o.vx=.4*d;o.dec=Math.min(o.dec,2.8);break}}
   }
   o.x=clamp(o.x+o.vx*DT,-1,PW+1);o.y=clamp(o.y+o.vy*DT,-1,PH+1);
   // sá sem er með boltann eða er að taka við honum fer ekki út fyrir línuna með hann
   if(live&&(o===own||o===rcv)){const e=.32;if(o.x<e||o.x>PW-e){o.x=clamp(o.x,e,PW-e);if((o.x<PW/2)===(o.vx<0))o.vx*=.2}if(o.y<e||o.y>PH-e){o.y=clamp(o.y,e,PH-e);if((o.y<PH/2)===(o.vy<0))o.vy*=.2}}
   if(o===own&&o.drib&&dist(o.x,o.y,o.drib.x,o.drib.y)<1){o.drib=o.dr2;o.dr2=null}
   const sp=Math.sqrt(o.vx*o.vx+o.vy*o.vy);o.e=Math.max(20,o.e-DT*(.0035+.0016*sp*sp/16)*(1.55-this.at(o,'sta')/20)*100/100);
   o.mins+=DT/60
  }
  // enginn stendur ofan í öðrum: lágmarksbil milli líkama. Sá sem er með boltann haggast ekki.
  if(open){const N=this._nr;for(let i=0;i<N.length;i+=2){const o=N[i],q=N[i+1];if(o.off||q.off)continue;{const ex=q.x-o.x;if(ex>1.3||ex<-1.3)continue;const ey=q.y-o.y;if(ey>1.3||ey<-1.3)continue;
   const m=o.t===q.t?1.3:1.05,e=Math.sqrt(ex*ex+ey*ey);if(e>=m)continue;const ux=e>.01?ex/e:0,uy=e>.01?ey/e:1,g=(m-e)*.6,a=o===own?0:q===own?1:.5;o.x-=ux*g*a;o.y-=uy*g*a;q.x+=ux*g*(1-a);q.y+=uy*g*(1-a)}}}
 }
 // með boltann á meðan hann leitar að samherja: hann rekur hann áfram, burt frá næsta manni, og beygir í sveig í stað þess að standa kyrr yfir honum
 carry(o,d,nx){const X=this.X,[q,qd]=this.nearestOpp(o),sp=Math.sqrt(o.vx*o.vx+o.vy*o.vy);const ah=this.spaceAhead(o),fr=ah>X.cwA?1:ah<5?-.15:(ah-5)/(X.cwA-5);let ux=d*(nx>86?.3:1)*fr,uy=nx>66?(PH/2-o.y)/PH*1.2:0;if(fr<.6&&nx<80)uy+=(o.sd>3.14?1:-1)*(.6-fr);
  if(sp>.6){const k=Math.min(1.5,sp*.55);ux+=o.vx/sp*k;uy+=o.vy/sp*k}if(q&&qd<7){const k=(7-qd)/7*1.5;ux+=(o.x-q.x)/(qd||1)*k;uy+=(o.y-q.y)/(qd||1)*k}
  if(o.y<5)uy+=(5-o.y)*.3;else if(o.y>PH-5)uy-=(o.y-PH+5)*.3;if(o.t?o.x>PW-4:o.x<4)ux+=d;if(nx>PW-4)ux-=d*1.5;
  const l=Math.sqrt(ux*ux+uy*uy)||1,v=(qd<2?1.5:qd<4?2.3:G.POS_GROUP[o.pos]==='DF'&&nx<45?2.4:fr>.6?3.4:2.6)*X.cw;return {x:o.x+ux/l*v/1.2,y:o.y+uy/l*v/1.2}}
 // sér hann markið? Hver varnarmaður sem stendur í skotlínunni dregur úr löngun til að skjóta, og langskot þurfa pláss
 sight(o){const X=this.X,gx=o.t?0:PW,ux=gx-o.x,uy=PH/2-o.y,L=Math.sqrt(ux*ux+uy*uy)||1;let f=L>19?X.lsh:1;
  for(const q of this.opp(o.t)){if(q.pos==='GK')continue;const u=((q.x-o.x)*ux+(q.y-o.y)*uy)/L;if(u<.4||u>12)continue;const d=Math.abs((q.x-o.x)*uy-(q.y-o.y)*ux)/L;if(d<1.6)f*=X.ln}return f}
 // mótherji sem les sendinguna stígur inn í leið hennar ef hann nær þangað á undan boltanum
 read(o,q,T){const b=this.ball,ux=b.target.x-b.x,uy=b.target.y-b.y,L2=ux*ux+uy*uy||1;let best=null,bv=0;
  for(const z of this.opp(o.t)){if(z.pos==='GK'||z.stun>this.t)continue;const u=((z.x-b.x)*ux+(z.y-b.y)*uy)/L2;if(u<.2||u>1.02)continue;const x=b.x+u*ux,y=b.y+u*uy,d=dist(z.x,z.y,x,y),v=(u*T-.25)*5.6+1.3-d;if(v>bv){bv=v;best={z,x,y,u}}}
  if(best&&R()<this.X.rdP*(.6+this.at(best.z,'def')/40))best.z.ic={x:best.x,y:best.y,u:this.t+best.u*T+.25}}
 // hve nálægt boltamanni sá sem pressar fer. Við eigin teig fer hann alveg í hann; framar ræðst það af stíl liðsins og aðstæðum,
 // og oft heldur hann bara aftur af honum. Ein ákvörðun fyrir hvern mann sem fær boltann.
 press(t,dg,own){const X=this.X;let c=this._pi;if(!c||c.o!==own||c.t!==t){const st=this.style[t],hi=st>0?92:st<0?58:74;
   c=this._pi={o:own,t,d:R()<X.prT*(st>0?1.25:st<0?.8:1)*(dg>hi?.25:1)?X.prD:dg>hi?G.rf(5,8.5):G.rf(2.6,5)}}
  if(dg<24)return X.prD;return dg<36?Math.min(c.d,X.prD+(dg-24)*.2):c.d}
 // hve hratt hann fer að staðnum sínum: á fullu aðeins þegar þess þarf, annars gengið eða skokkað
 pace(o,own,dd,max,pr,poss,dg,live,tx){const b=this.ball,X=this.X;
  const gml=dd>8?max:dd>1.5?max*.65:dd*1.2;if(X.z2&&!live||X.z3&&o===own||X.z4&&live&&o!==own&&!poss||X.z5&&live&&o!==own&&poss||X.z6&&pr)return gml;
  if(!live){if(o.sp){const T=Math.max(.8,(this.pauseFor-1.2)*.8);return Math.min(max,dd*1.2,Math.max(1.5,dd/T))}return Math.min(max*.7,dd*.9,1.4+dd*.16)}
  if(o===own){if(!o.drib)return dd*1.2;const f=this.nearestOpp(o)[1]>7&&this.nx(o)<60?.78:1;return Math.min(max*f,dd*1.4+(o.beat>this.t?3.4:0))}
  if(b.state==='loose'&&pr||o.run)return Math.min(max,dd*1.6+1);
  if(b.target&&tx===b.target.x&&poss){const T=Math.max(.25,b.arrive-this.t);return Math.min(max,dd*2.4,dd/T*1.15+.6)}
  if(o.ic)return max;
  if(pr)return Math.min(max,dd*1.9+(own?Math.hypot(own.vx,own.vy)*.6:0));
  if(o.pos==='GK')return Math.min(max,dd*1.1);
  // boltinn skipti um lið fyrir stuttu: þeir sem eru úr stöðu hlaupa heim, hinir taka á rás fram
  const tr=this.t-(this._ptT??-99)<5;
  // vörnin: fylgir sínum manni þegar hann tekur hlaup og er fljótari í stöðu eftir því sem boltinn er nær markinu
  if(!poss){const k=o.mk&&!o.mk.off?o.mk:null;if(k&&(k.run||k===own))return Math.min(max,dd*2.2);
   const nr=dist(o.x,o.y,b.x,b.y)<24||k&&dg<26;if(dg<X.dgA)return Math.min(max,dd*(nr?X.dgK:1.3),nr?max:dd>9?6:4.4);if(dg<X.dgB)return Math.min(max,dd*1.05+.1,dd>12?6.4:dd>7?5.2:3.8)}
  return Math.min(max,dd*.95+.1,dd*(tr?.48:.32)+.9,dd>16?5.6:dd>10?(tr?5.4:4.2):tr?4.1:2.8)}
 // ---- Skiptingar ----
 aiSubs(t){
  if(this.subs[t]>=this.maxSubs||this.t<55*60||this.ball.state!=='dead')return;
  const tired=this.team(t).filter(o=>(o.e<62||o.injured||o.yc)&&o.pos!=='GK').sort((a,b)=>(b.injured-a.injured)||a.e-b.e)[0];
  if(tired&&(tired.injured||R()<.035))return this.sub(t,tired,null);
  // eftir 70. mínútu: ferskir fætur ef færri en 3 skiptingar
  if(this.t>70*60&&this.subs[t]<Math.min(3,this.maxSubs)&&R()<.025){const o=this.team(t).filter(o=>o.pos!=='GK').sort((a,b)=>a.e-b.e)[0];if(o)this.sub(t,o,null)}
 }
 // 4.09: leikmaður færður í aðra stöðu í miðjum leik. s=[staða, x, y] eins og í leikkerfunum
 faera(o,s){o.pos=s[0];o.bx=s[1];o.by=s[2];o.fwd=G.POS_GROUP[s[0]]==='FW'||s[1]>=.58&&/^(ML|MR|AM)$/.test(s[0]);o.run=null;o.mk=o.mk0=undefined;if(this._bal)this._bal[o.t].t=-99}
 // Raðað upp á nýtt eftir rautt spjald, eins hjá báðum liðum. Fari markvörður út af kemur varamarkvörður inn, annars fer útileikmaður í markið.
 // Fari varnarmaður út af fyllir sá í skarðið sem kostar liðið minnst. Hafi spilarinn raðað sjálfur er engu breytt nema markið standi autt.
 rodun(t){
  const mine=t===this.user&&!this.autoUser,self=mine&&(this.radad||!(this.assist&&!this.userSubbed));
  for(const x of this.p){if(x.t!==t||!x.sentOff||x.rad)continue;x.rad=true;
   const on=this.team(t),slot=[x.pos,x.bx,x.by],v=(o,pos)=>G.caOf(o.pl,pos)*G.posFit(o.pl,pos);
   if(x.pos==='GK'){if(on.some(o=>o.pos==='GK'))continue;
    const g=this['bench'+t].filter(p=>p.pos==='GK')[0],fr=o=>(o.pos==='ST'?0:o.pos==='AM'?6:o.pos==='ML'||o.pos==='MR'?10:20)+v(o,o.pos)*.3,out=on.slice().sort((a,b)=>fr(a)-fr(b))[0];let n=null;
    if(g&&out&&this.sub(t,out,g))n=this.p[this.p.length-1];else n=on.slice().sort((a,b)=>b.pl.a.gk-a.pl.a.gk||v(a,a.pos)-v(b,b.pos))[0];
    if(n){this.faera(n,slot);n.sp={x:t?PW-1.5:1.5,y:PH/2};this.emit('faert',{t,by:n.pl.id,pos:'GK',rautt:1})}continue}
   if(self||!/^D/.test(x.pos))continue;
   const nS=on.filter(o=>o.pos==='ST').length,nA=on.filter(o=>o.pos==='AM').length;let b=null;
   for(const o of on){if(o.pos==='GK'||/^D/.test(o.pos))continue;const d=v(o,x.pos)-v(o,o.pos)*.5+(o.pos==='ST'?nS>1?9:-6:o.pos==='AM'?5:o.pos==='MC'?3:0);if(!b||d>b.d)b={o,d}}
   if(b){this.faera(b.o,slot);this.emit('faert',{t,by:b.o.pl.id,pos:x.pos,rautt:1})}}}
 sub(t,outO,inPl){
  const bench=this['bench'+t];if(this.subs[t]>=this.maxSubs||!bench.length)return false;
  const inP=inPl||bench.slice().sort((a,b)=>G.ratingIn(b,outO.pos)-G.ratingIn(a,outO.pos))[0];
  const idx=this.p.indexOf(outO);if(idx<0)return false;
  bench.splice(bench.indexOf(inP),1);this.subs[t]++;
  outO.off=true;outO.subbedOff=true;this._ot=-1;
  const n=this.addPlayer(inP,t,[outO.pos,outO.bx,outO.by]);n.x=outO.x;n.y=outO.y;if(outO.sp)n.sp={...outO.sp};if(this.spTaker===outO)this.spTaker=n;
  if(this.ball.owner===idx){this.ball.owner=this.p.indexOf(n)}
  this.emit('sub',{t,out:outO.pl.id,in:inP.id});return true
 }

 rate(o){
  const conc=this.score[1-o.t],res=this.score[o.t]-conc,g=G.POS_GROUP[o.pos];
  let r=6.2+o.g*.9+o.as*.55+Math.min(.45,o.sh*.07)+G.clamp((o.pc-o.pa*.78)*.03,-.5,.5)+Math.min(.6,o.tk*.06)+Math.min(.4,(o.bt||0)*.04)-Math.min(.4,(o.lost||0)*.03);
  if(o.pos==='GK')r+=o.sv*.16-conc*.28+(conc===0&&o.mins>60?.35:0)+.12;
  else if(g==='DF')r+=(conc===0&&o.mins>60?.45:0)-conc*.1+Math.min(.2,(o.tk||0)*.03);
  r+=(this.over?(res>0?.3:res<0?-.25:0):0)-(o.sentOff?1.5:o.yc?.2:0);
  return G.clamp(Math.round(r*10)/10,3,10)
 }
 end(){
  this.over=true;this.ball.state='dead';
  const [a,b]=this.score;
  this.emit('end',{score:[a,b]})
 }
 simulate(){while(!this.over){this.step();if(this.pauseFor>0&&this.ball.state==='dead'){}}return this}
 ratings(t){return this.p.filter(o=>o.t===t&&o.mins>1).map(o=>({id:o.pl.id,name:o.pl.n,pos:o.pos,r:this.rate(o),g:o.g,as:o.as,mins:Math.round(o.mins)}))}
}
G.Match=Match;
G.PITCH={W:PW,H:PH,DT};
})(globalThis.G=globalThis.G||{});
