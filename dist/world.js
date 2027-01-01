// Heimurinn: leikmenn, félög, deildir, leikjaplan, staða og vistun.
(function(G){
'use strict';
const A=['pac','pas','dri','sho','def','gk','sta']; // hraði, sendingar, knatttækni, skot, vörn, markvarsla, úthald
G.ATTRS=A;
const W={GK:{gk:.72,pas:.08,pac:.05,sta:.05,def:.1},DF:{def:.42,pac:.18,pas:.15,sta:.15,dri:.05,sho:.05},MF:{pas:.32,dri:.2,sta:.14,def:.14,sho:.1,pac:.1},FW:{sho:.36,dri:.2,pac:.24,pas:.1,sta:.1}};
G.WEIGHTS=W;
G.caOf=(p,pos=p.pos)=>{const w=W[G.POS_GROUP[pos]];let s=0;for(const k in w)s+=w[k]*p.a[k];return Math.round(s*5)};
G.ratingIn=(p,pos)=>Math.round(G.caOf(p,pos)*G.posFit(p,pos)*(1-.25*(1-(p.cond??100)/100)));

// Snið eftir stöðu: frávik frá grunninum (getu/5). Miðverðir verjast og skalla en skjóta illa, kantmenn eru fljótir og leiknir,
// framherjar skora en tækla ekki. Vegna meðaltalið er núll, svo sniðið breytir aldrei heildareinkunninni, aðeins úr hverju hún er gerð.
const PROF={GK:{gk:.3,pas:-.6,pac:-1.2,sta:-1.3,def:-.8,dri:-6,sho:-9.5},
 DC:{def:2.6,pac:-1.2,pas:-2.2,sta:-1.2,dri:-3.6,sho:-6.5},DL:{def:.6,pac:1.4,pas:-1,sta:1.2,dri:-1,sho:-4.8},
 DM:{pas:.6,dri:-.8,sta:1,def:2.2,sho:-3,pac:-1.6},MC:{pas:1.6,dri:.3,sta:.8,def:-1,sho:-1.6,pac:-1.2},
 AM:{pas:1.6,dri:2,sta:-.8,def:-5,sho:.6,pac:0},ML:{pas:-.2,dri:1.9,sta:0,def:-4.6,sho:-.4,pac:2.4},
 ST:{sho:1.9,dri:-.4,pac:.7,pas:-2.6,sta:-1.4,def:-7}};
PROF.DR=PROF.DL;PROF.MR=PROF.ML;
for(const k of ['GK','DC','DL','DM','MC','AM','ML','ST']){const w=W[G.POS_GROUP[k]],P=PROF[k];let m=0;for(const q in w)m+=w[q]*(P[q]||0);for(const q in P)P[q]-=m}
G.PROF=PROF;
function makeAttrs(target,pos){
 const g=G.POS_GROUP[pos],w=W[g],base=target/5,P=PROF[pos],sc=base/15.3,a={};
 for(const k of A){const v=k==='gk'&&g!=='GK'?G.ri(1,4):base+P[k]*sc+G.gauss(0,1.5);a[k]=G.clamp(Math.round(v),1,20)}
 // juster svo vegin geta passi
 for(let i=0;i<6;i++){const ca=G.caOf({a},pos),d=Math.round((target-ca)/5);if(!d)break;for(const k in w)a[k]=G.clamp(a[k]+Math.sign(d),1,20)}
 return a
}
let pid=1;
// raunverulegir leikmenn fá alltaf sömu getu og eiginleika, sama hvenær nýr leikur er byrjaður
// (slembitölurnar fyrir hvern leikmann eru dregnar af nafni hans og félagi; restin af heiminum er áfram slembin)
// Fræið fylgir upphaflega nafninu svo einkunnir breytist ekki þótt nafn sé leiðrétt.
let OLDN=null;const seedName=n=>{if(!OLDN){OLDN={};for(const k in G.ISL_NOFN||{})OLDN[G.ISL_NOFN[k]]=k.split('|')[0]}return OLDN[n]||n};
function fixedRng(key,fn){let h=2166136261;for(let i=0;i<key.length;i++){h^=key.charCodeAt(i);h=Math.imul(h,16777619)>>>0}
 const keep=G.rngState();G.seedRng(h%2147483645+1);try{return fn()}finally{G.seedRng(keep)}}
// Leikmenn undir 18 ára eru sprækir: hraðinn er aldrei undir meðallagi þeirra sjálfra, heildareinkunnin helst sú sama
const ungur=p=>{if(p.age<18&&p.pos!=='GK'&&G.tune){const ca=G.caOf(p),m=Math.min(18,Math.round(ca/5)+1);if(p.a.pac<m){const o={...p.a};p.a.pac=m;const w=G.WEIGHTS[G.POS_GROUP[p.pos]];
  for(let i=0;i<20&&G.caOf(p)>ca;i++){let b=null;for(const k in w)if(k!=='pac'&&k!=='gk'&&p.a[k]>2&&(!b||p.a[k]>p.a[b]))b=k;if(!b)break;p.a[b]--}
  for(let i=0;i<20&&G.caOf(p)<ca;i++){let b=null;for(const k in w)if(k!=='pac'&&k!=='gk'&&p.a[k]<20&&(!b||w[k]<w[b]))b=k;if(!b)break;p.a[b]++}
  if(G.caOf(p)!==ca)p.a=o}}return p};
G.newPlayer=(country,pos,target,age,clubId)=>{
 const c=G.country(country),a=makeAttrs(target,pos);
 const p={id:pid++,n:G.pick(c.first.split(' '))+' '+G.pick(c.last.split(' ')),nat:country,pos,pos2:null,age,a,
  pot:0,c:clubId,cond:100,morale:70,inj:0,ban:0,ce:0,wage:0,listed:false,st:{apps:0,g:0,as:0,rt:0}};
 const g=G.POS_GROUP[pos];
 if(g!=='GK'&&G.chance(.35)){p.pos2=G.pick({DC:['DR','DL','DM'],DL:['DC','ML'],DR:['DC','MR'],DM:['MC','DC','MC/DC'],MC:['DM','AM','DM/AM'],AM:['MC','ML','MR','ST'],ML:['MR','AM','DL','MR/ST'],MR:['ML','AM','DR','ML/ST'],ST:['AM','ML','MR','AM/MR']}[pos])}
 if(G.tune)G.tune(p,target); // getan verður nákvæmlega sú sem beðið var um (ratings.js)
 const ca=G.caOf(p);
 p.pot=G.potFor?G.potFor(p,ca):G.clamp(Math.round(ca+Math.max(0,G.gauss(age<=19?18:age<=21?12:age<=24?6:1,5))),ca,99);
 return p
};
G.ca=p=>G.caOf(p);
G.value=(p,league,noContract)=>{
 const ca=G.caOf(p),c=G.country(p.nat),S=G.S;
 const lg=league||(p.c>=0&&S?G.leagueOf(S.clubs[p.c]):null);
 const lf=lg?G.country(lg.country).strength*[1,.8,.62,.5,.42,.36][lg.tier]:c.strength*.7;
 let v=150e3*Math.exp(.13*(Math.min(ca,85)-40))*(1+Math.max(0,ca-85)*.24)*lf;
 v*=p.age<=19?1.25+(p.pot-ca)*.04:p.age<=22?1.15+(p.pot-ca)*.025:p.age<=27?1:p.age<=29?.82:p.age<=31?.58:p.age<=33?.34:.18;
 if(S&&p.c>=0&&!noContract){const yrs=(p.ce-S.day)/365;v*=yrs<.5?.5:yrs<1?.72:yrs<2?.9:1}
 v=Math.max(10e3,v);
 const r=v<1e5?5e3:v<1e6?25e3:v<1e7?1e5:5e5;return Math.round(v/r)*r
};
G.fairWage=(p,clubRep=50,club)=>{
 const v=G.value(p),lg=club?G.leagueOf(club):p.c>=0&&G.S?G.leagueOf(G.S.clubs[p.c]):null,wf=lg&&lg.wf||1;
 // laun ráðast af markaðsvirði, en reyndir góðir leikmenn (lágt markaðsvirði vegna aldurs) fá samt laun eftir getu
 const raw=(300+Math.max(v*.0017,150000*Math.exp((G.caOf(p)-86)/8.5)))*(.75+clubRep/200)*wf;
 // lág laun (áhugamenn í neðri deildum) í 10 evru skrefum svo ekki fái allir sömu lágmarkslaun
 return raw<1000?Math.max(10,Math.round(raw/10)*10):Math.round(raw/50)*50
};
// launastig deildar þannig að laun séu um 60% af tekjum
// hlutfallsleg laun eftir löndum (íslensk félög greiða mun minna en tekjurnar einar segja til um)
const WAGE_C={isl:.6};
G.calibrateWages=lg=>{
 const eco=G.tierEconomy(lg.country,lg.tier),target=eco.tv*1.7*.6/52/22*(WAGE_C[lg.country]||1);lg.wf=1;
 const raw=G.avg(lg.clubs.flatMap(id=>G.squad(id).map(p=>G.fairWage(p,G.S.clubs[id].rep))));
 lg.wf=G.clamp(target/raw,.05,3)
};

// ---- Félög ----
const COLORS=[['#be123c','#ffffff'],['#1d4ed8','#ffffff'],['#15803d','#ffffff'],['#facc15','#1c1917'],['#0f172a','#facc15'],['#f97316','#0f172a'],['#7c3aed','#ffffff'],['#0891b2','#ffffff'],['#e2e8f0','#0f172a'],['#991b1b','#facc15'],['#166534','#facc15'],['#1e3a8a','#e2e8f0'],['#be185d','#ffffff'],['#334155','#f8fafc'],['#a16207','#0f172a'],['#0f766e','#f8fafc']];
function clubName(c,used){
 for(let i=0;i<200;i++){
  const town=G.pick(c.place)+G.pick(c.suffix),type=G.pick(c.type),
   n=c.id==='isl'?town:c.id==='eng'?town[0].toUpperCase()+town.slice(1)+' '+type:(G.chance(.5)?type+' '+town:town+' '+type);
  const name=n.trim().replace(/\s+/g,' ');if(!used.has(name)){used.add(name);return name}
 }
 return c.name+' '+used.size
}
function shortName(n){const w=n.replace(/^(FC|CF|CD|UD|SD|AC|AS|US|SV|VfB|TSV|SC|Real|Club|Stade|Racing|Olympique|Sporting|Deportivo|Atlético|Atletico|Virtus|Calcio|Juventina|Eintracht|Borussia|Union)\s+/,'').replace(/\s+(FC|CF|Town|City|United|Athletic|Rovers|Wanderers|Albion|County|Club|SC|AC)$/,'');return w.replace(/[^A-Za-zÀ-ÿÞÐÆÖþðæö]/g,'').slice(0,3).toUpperCase()}

G.buildLeague=(country,tier,clubsOut,players,used)=>{
 const c=G.country(country),hy=G._hy,ht=hy&&G.sagaTiers?G.sagaTiers(country,hy[country]):null,t=(ht||c.tiers)[tier],ids=[],ix=tier;if(t.tier!=null)tier=t.tier;const eco=G.tierEconomy(country,tier); // ix: númer í deildalista landsins; tier: þrepið (riðlar deila þrepi) · hy: söguleg byrjun (saga.js), land → tímabil
 for(let i=0;i<t.teams;i++){
  const fx0=t.clubs&&t.clubs[i];let strength=eco.caMean+Math.round((t.teams/2-i)/t.teams*12)+(fx0?fixedRng('club|'+fx0[0],()=>G.ri(-2,2)):G.ri(-2,2));
  // á Íslandi eru neðri deildirnar hálfatvinnu- og áhugamannadeildir: skýrara bil niður á við frá Bestu deildinni
  if(country==='isl'&&tier>0)strength-=[0,6,11,14,16,17][tier]||17;
  if(t.f&&t.f[i]!=null)strength=G.sagaStr(country,tier,t.f[i]); // söguleg byrjun: raunverulegur styrkur félagsins það ár
  // tilbúin lið í neðri deildum erlendis: miðað við raunverulega getu deildanna fyrir ofan
  if(G.GEN_MEAN&&G.GEN_MEAN[country+tier]!=null)strength+=G.GEN_MEAN[country+tier]-eco.caMean;
  const fx=t.clubs&&t.clubs[i],name=fx?fx[0]:clubName(c,used),id=clubsOut.length,col=fx?[fx[2],fx[3]]:G.pick(COLORS);if(fx)used.add?.(name);
  const rep=G.clamp(Math.round((strength-30)*1.4),5,99);
  const club={id,name,short:fx?fx[1]:shortName(name),country,tier,rep,str:strength,col,alt:G.pick(COLORS.filter(x=>x!==col)),
   bal:Math.round(eco.tv*G.rf(.15,.45)),tbud:0,wbud:0,cap:Math.round(eco.stadium*G.rf(.6,1.3)/100)*100,
   fac:G.clamp(Math.round(strength/20)-1,1,5),youth:G.clamp(Math.round(strength/20)-1+G.ri(-1,1),1,5),formation:G.pick(['4-4-2','4-3-3','4-2-3-1','4-4-2','4-3-3','3-5-2']),style:0,lineup:null};
  if(t.grp)club.grp=t.grp;clubsOut.push(club);ids.push(id);
  const plan=['GK','GK','DC','DC','DC','DC','DL','DL','DR','DR','DM','DM','MC','MC','MC','ML','MR','AM','AM','ST','ST','ST'];if(country===G._userCountry)plan.push('GK','MC');
  // Raunverulegur leikmannahópur ef hann er til (íslensku liðin): raunveruleg nöfn, stöður og aldur; getan er áætluð
  // Raunverulegir hópar í efstu deildum erlendis (FotMob, des. 2026): getan er reiknuð fyrir fram út frá markaðsvirði og aldri
  // söguleg byrjun: hópur þess árs ef hann er til, annars skáldaðir leikmenn (aldrei hópar dagsins í dag)
  const real2=hy?(ht&&G.sagaSquad?G.sagaSquad(country,tier,name,hy[country],strength):null):fx&&G.REAL_SQUADS2&&G.REAL_SQUADS2[country+'|'+ix+'|'+name];
  if(real2){
   for(const row of real2.split('|')){
    const [n,pos,pos2,ag,nat,ca,ef]=row.split(';');const age=+ag,oth=nat.startsWith('oth');
    const p=fixedRng(seedName(n)+'|'+name,()=>G.newPlayer(oth?country:nat,pos,hy?+ca:G.realCa?G.realCa(n,age,pos,+ca,country,name):G.clamp(Math.round(+ca+G.gauss(0,1)),20,95),age,id));p.n=n;p.real=1;p.pos2=pos2||null;if(oth){p.nat='oth';p.natName=nat.slice(4)}if(hy){const c1=G.caOf(p);if(+ef>0)p.pot=Math.max(c1,+ef);else if(+ef<0)p.pot=Math.max(c1,p.pot,-ef)}else if(G.realPot)G.realPot(p);
    players.push(ungur(p))
   }
   // litlir hópar (menn sem heimildir vantar um): fylltir með skálduðum uppöldum leikmönnum svo alltaf séu tveir markverðir og nóg á bekknum
   {const own=players.filter(p=>p.c===id),lo=Math.min(...own.map(p=>G.caOf(p)));let g=2-own.filter(p=>p.pos==='GK').length,m=20-own.length;const F=['DC','MC','ST','DR','DL'];
    while(g>0||m>0){const pos=g>0?'GK':F[m%5];g--;m--;players.push(G.newPlayer(country,pos,hy?G.clamp(Math.round(strength-1.5+G.gauss(0,2)),20,91):G.clamp(lo+(pos==='GK'&&!own.some(p=>p.pos==='GK')?8:3),20,60),G.ri(18,23),id))}}
   continue
  }
  const real=!hy&&fx&&G.REAL_SQUADS&&G.REAL_SQUADS[name];
  if(real){
   let gks=0;
   // frammistöðubónus úr raunverulegri tölfræði; leikmenn án tölfræði eru að jafnaði varamenn
   for(const [n,pos,pos2,age,nat,bonus] of real){
    const gkPen=pos==='GK'&&!bonus?(gks++>0?6:2):0;
    const oth=nat.startsWith('oth'),off=(strength-eco.caMean)*.7;
    const p=fixedRng(seedName(n)+'|'+name,()=>G.newPlayer(oth?country:nat,pos,G.clamp(Math.round(eco.caMean+off-1+bonus*1.45+G.gauss(0,2)-(bonus?0:age<21?4:age<23?2:age>33?3:0)-gkPen),20,91),age,id));p.n=n;p.real=1;p.pos2=pos2||null;if(oth){p.nat='oth';p.natName=nat.slice(4)}if(G.realPot)G.realPot(p);
    players.push(ungur(p))
   }
   continue
  }
  for(const pos of plan){
   const age=G.clamp(Math.round(G.gauss(26,4.2)),17,36),spread=G.gauss(0,5)-(pos==='GK'&&plan.indexOf(pos)>0?4:0);
   const p=G.newPlayer(G.chance(c.id==='isl'?.9:.8)?country:G.pick(G.COUNTRIES).id,pos,G.clamp(Math.round(strength+spread-(age<21?6:age>32?3:0)),20,91),age,id);
   players.push(p)
  }
 }
 return {id:country+tier+(t.grp||''),country,tier,...(t.grp?{grp:t.grp}:{}),name:t.name,clubs:ids,season:0,fixtures:[],table:{}}
};
G.leagueOf=club=>G.S.leagues.find(l=>l.country===club.country&&l.tier===club.tier&&(!l.grp||l.grp===club.grp));
G.squad=clubId=>{const S=G.S;if(!S._sq||S._sqv!==S._ver){S._sq=new Map();for(const p of S.players){if(!S._sq.has(p.c))S._sq.set(p.c,[]);S._sq.get(p.c).push(p)}S._sqv=S._ver}return (S._sq.get(clubId)||[]).filter(p=>p.c===clubId)};
G.touch=()=>{G.S._ver=(G.S._ver||0)+1};
// fullur styrkur: meiddir, menn í banni og þeir sem eru með landsliðum telja með (væntingar stjórnar, orðspor, kaup tölvuliða)
G.clubFull=clubId=>{const sq=G.squad(clubId).map(p=>G.caOf(p)).sort((a,b)=>b-a);return G.avg(sq.slice(0,11))||40};
// styrkur ellefu manna liðs eins og hann nýtist á vellinum: hver í sinni stöðu, og markvörður og framherjar vega þyngst (mælt í leikvélinni)
const LW={GK:1.9,DF:.75,MF:.9,FW:1.75};
G.clubXI=clubId=>{const c=G.S.clubs[clubId],sh=G.FORMATIONS[c.formation]||G.FORMATIONS['4-4-2'],sq=G.squad(clubId),used=new Set();let s=0,w=0;
 for(const [pos] of sh){let b=null,br=-1;for(const p of sq){if(used.has(p.id))continue;const r=G.ratingIn({...p,cond:100},pos);if(r>br){br=r;b=p}}if(!b)continue;used.add(b.id);const k=LW[G.POS_GROUP[pos]]||1;s+=br*k;w+=k}
 return w?s/w:40};
G.clubStrength=clubId=>{const sq=G.squad(clubId).filter(p=>!p.inj&&!p.ban&&!(p.intl>G.S.day)).map(p=>G.caOf(p)).sort((a,b)=>b-a);return G.avg(sq.slice(0,11))||40};

// ---- Leikjaplan ----
G.seasonDates=(country,startYear)=>{const s=G.country(country).season;return {start:G.day(startYear,...s.start),end:G.day(startYear+(s.cross?1:0),...s.end)}};
G.seasonLabel=(country,y)=>G.country(country).season.cross?y+'/'+String(y+1).slice(2):String(y);
// Deildinni skipt í tvennt eftir hefðbundnar umferðir (Besta deildin og danska Superligaen)
const SPLIT={isl:{top:6,double:false,days:42,since:2022},den:{top:6,double:true,days:77,since:2016}}; // since: fyrsta tímabilið með skiptingu (söguleg tímabil)
G.SPLIT=SPLIT;
function rrRounds(ids,double){const arr=[...ids];if(arr.length%2)arr.push(-1);const m=arr.length,out=[];
 for(let r=0;r<m-1;r++){const g=[];for(let i=0;i<m/2;i++){const a=arr[i],b=arr[m-1-i];if(a<0||b<0)continue;g.push(r%2?[b,a]:[a,b])}out.push(g);arr.splice(1,0,arr.pop())}
 return double?out.concat(out.map(g=>g.map(([a,b])=>[b,a]))):out}
G.leagueSplit=lg=>{
 const sp=lg.tier===0&&SPLIT[lg.country];if(!sp||lg.split||G.S.net||lg.season<sp.since)return false;
 const last=Math.max(...lg.fixtures.map(f=>f.d)),r0=Math.max(...lg.fixtures.map(f=>f.r));
 // eldri vistanir: dagskráin var ekki stytt fyrir skiptinguna, svo henni er sleppt það tímabilið
 if(last>G.seasonDates(lg.country,lg.season).end-sp.days+10){lg.split={top:[],bot:[],none:1};return false}
 const rows=G.standings(lg),top=rows.slice(0,sp.top).map(r=>r.id),bot=rows.slice(sp.top).map(r=>r.id);
 // heimaleikir: liðin sem enduðu ofar fá oftar heimaleik
 const R1=rrRounds(top,sp.double).map(g=>g.map(([a,b])=>sp.double||top.indexOf(a)<top.indexOf(b)?[a,b]:[b,a]));
 const R2=rrRounds(bot,sp.double).map(g=>g.map(([a,b])=>sp.double||bot.indexOf(a)<bot.indexOf(b)?[a,b]:[b,a]));
 let d=last+7;
 for(let k=0;k<R1.length;k++){while(G.inBreak&&G.inBreak(d))d+=7;for(const [h,a] of R1[k].concat(R2[k]||[]))lg.fixtures.push({d,r:r0+k+1,h,a,hg:null,ag:null});d+=7}
 lg.split={top,bot};
 const u=G.S.user;if(lg.clubs.includes(u))G.inbox({type:'news',important:true,title:G.t('The league splits in two'),body:G.t(top.includes(u)?'{club} are in the top six and play for the title. Points carry over; {n} matches left.':'{club} are in the bottom six and fight to stay up. Points carry over; {n} matches left.',{club:G.S.clubs[u].name,n:R1.length})});
 return true;
};
G.makeFixtures=(league,startYear)=>{
 league.split=null;
 const ids=G.shuffle([...league.clubs]),n=ids.length,rounds=[];
 const arr=[...ids];if(n%2)arr.push(-1);
 const m=arr.length;
 for(let r=0;r<m-1;r++){
  const games=[];
  for(let i=0;i<m/2;i++){const a=arr[i],b=arr[m-1-i];if(a<0||b<0)continue;games.push(r%2?[b,a]:[a,b])}
  rounds.push(games);arr.splice(1,0,arr.pop())
 }
 const second=rounds.map(g=>g.map(([a,b])=>[b,a])),all=[...rounds,...G.shuffle(second)];
 const {start,end:end0}=G.seasonDates(league.country,startYear),end=end0-(league.tier===0&&SPLIT[league.country]&&startYear>=SPLIT[league.country].since?SPLIT[league.country].days:0),span=end-start,step=span/(all.length-1);
 // landsleikjahlé tekin frá: umferðum dreift á lausa daga
 let nb=0;if(G.inBreak)for(let d=start;d<=end;d++)if(G.inBreak(d))nb++;const stepF=(span-nb)/(all.length-1);
 const posOf=r=>{let k=Math.round(r*stepF),d=start;if(!G.inBreak)return start+Math.round(r*step);while(true){if(!G.inBreak(d)){if(k<=0)return d;k--}d++}};
 const used=new Set();
 league.fixtures=[];league.season=startYear;league.table={};
 for(const id of league.clubs)league.table[id]={p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0,form:''};
 all.forEach((games,r)=>{
  let d=posOf(r);
  // laugardagur ef bil er nóg, annars þriðjudagur
  const wd=G.weekday(d),toSat=(6-wd+7)%7,toTue=(2-wd+7)%7;
  d+=step>=6?(toSat<=3?toSat:toSat-7):(toTue<=3?toTue:toSat);
  const brk=d=>G.inBreak&&G.inBreak(d);let g=0;while(brk(d)&&g++<12)d++; // ekki í landsleikjahléi
  while(used.has(d)||brk(d))d+=used.has(d)&&!brk(d+3)&&!used.has(d+3)?3:1;used.add(d);
  for(const [h,a] of games)league.fixtures.push({d,r:r+1,h,a,hg:null,ag:null})
 });
 // fyrsta tímabilið: jafn margar umferðir búnar við upphaf leiks og í raunverulegu töflunni (stundum þarf miðvikuumferð um jólin)
 const RT=league.tier===0&&G.REAL_TABLES&&G.REAL_TABLES[league.country];
 if(RT&&RT[0]){const need=Math.max(...RT.map(r=>r[1]+r[2]+r[3])),jan=G.day(2026,1,1);
  for(let g=0;g<3;g++){const rd=[...new Set(league.fixtures.map(f=>f.d))].sort((a,b)=>a-b),before=rd.filter(d=>d<jan);if(before.length>=need||!before.length||before.length===rd.length)break;
   const last=before[before.length-1],nx=rd[before.length],nd=Math.min(jan-1,last+Math.max(2,Math.ceil((jan-last)/2)));if(nd<=last)break;for(const f of league.fixtures)if(f.d===nx)f.d=nd}}
 league.fixtures.sort((x,y)=>x.d-y.d)
};

// ---- Fljótleg hermun fyrir leiki sem notandinn horfir ekki á ----
function poisson(l){let L=Math.exp(-l),k=0,p=1;do{k++;p*=G.rand()}while(p>L);return k-1}
G.quickResult=(h,a)=>{
 // kvarðað við leikvélina (2.73): heimavöllur um +0,35 mörk í leik (var +0,7), fleiri mörk á Íslandi eins og í vélinni og í raun
 // 4.06: mjög mikill munur (yfir 12) telur minna umfram það, eins og í leikvélinni; annars komu 8–0 leikir á færibandi í Evrópu og bikar
 const d0=G.clubStrength(h)-G.clubStrength(a),d=Math.abs(d0)>12?Math.sign(d0)*(12+(Math.abs(d0)-12)*.35):d0,c=G.S&&G.S.clubs[h],is=c&&c.country==='isl',k=is?1.08:1,sl=is?.052:.06;
 return [poisson(1.575*k*Math.exp(sl*d)),poisson(1.225*k*Math.exp(-sl*d))]
};
// Tölfræði leikmanna í leikjum sem eru reiknaðir fljótt: líklegt byrjunarlið (bestu menn með smá skiptingu),
// mörk og stoðsendingar eftir stöðu og getu, og einkunn eftir frammistöðu og úrslitum (svo verðlaun dreifist sanngjarnt)
G.creditGoals=(clubId,goals,conc)=>{
 const all=G.squad(clubId).filter(p=>!p.inj&&!p.ban&&!(p.intl>G.S.day));if(!all.length)return;
 const sc=p=>G.caOf(p)+G.rf(0,7);
 const gk=all.filter(p=>p.pos==='GK').map(p=>[p,sc(p)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])[0];
 const xi=(gk?[gk]:[]).concat(all.filter(p=>p.pos!=='GK').map(p=>[p,sc(p)]).sort((a,b)=>b[1]-a[1]).slice(0,10).map(x=>x[0]));
 const out=xi.filter(p=>p.pos!=='GK');if(!out.length)return;
 const g={},as={};
 for(let i=0;i<goals;i++){
  const w=out.map(p=>(G.POS_GROUP[p.pos]==='FW'?5:p.pos==='AM'?3:G.POS_GROUP[p.pos]==='MF'?1.6:.5)*p.a.sho*(G.caOf(p)/50)**2);
  let r=G.rand()*G.sum(w),k=0;while(k<out.length-1&&r>w[k])r-=w[k++];const sc1=out[k];g[sc1.id]=(g[sc1.id]||0)+1;sc1.st.g++;
  if(G.rand()<.72){const o2=out.filter(p=>p!==sc1),w2=o2.map(p=>p.a.pas*(G.POS_GROUP[p.pos]==='DF'?.5:1));if(o2.length){let r2=G.rand()*G.sum(w2),k2=0;while(k2<o2.length-1&&r2>w2[k2])r2-=w2[k2++];const a=o2[k2];as[a.id]=(as[a.id]||0)+1;a.st.as=(a.st.as||0)+1}}
 }
 const avgCa=G.avg(xi.map(p=>G.caOf(p))),res=conc==null?0:goals>conc?.3:goals<conc?-.25:0;
 for(const p of xi){
  const grp=G.POS_GROUP[p.pos];
  let r=6.8+G.rf(-.55,.55)+(G.caOf(p)-avgCa)*.03+res+(g[p.id]||0)*.85+(as[p.id]||0)*.5;
  if(conc!=null&&(grp==='GK'||grp==='DF'))r+=conc===0?.4:-Math.min(3,conc)*.12;
  p.st.apps++;p.st.rt+=G.clamp(Math.round(r*10)/10,4.5,9.6);
  // tölvulið meiðast líka og þreytast (sama tíðni og í leikvélinni)
  if(G.S.user!==clubId&&!G._catchup){if(G.rand()<.008&&G.makeInjury)G.makeInjury(p);else p.cond=Math.min(p.cond??100,G.ri(70,88))}
 }
};
G.applyResult=(league,f,hg,ag)=>{
 f.hg=hg;f.ag=ag;const H=league.table[f.h],Aw=league.table[f.a];
 H.p++;Aw.p++;H.gf+=hg;H.ga+=ag;Aw.gf+=ag;Aw.ga+=hg;
 if(hg>ag){H.w++;Aw.l++;H.pts+=3;H.form=(H.form+'W').slice(-5);Aw.form=(Aw.form+'L').slice(-5)}
 else if(hg<ag){Aw.w++;H.l++;Aw.pts+=3;H.form=(H.form+'L').slice(-5);Aw.form=(Aw.form+'W').slice(-5)}
 else{H.d++;Aw.d++;H.pts++;Aw.pts++;H.form=(H.form+'D').slice(-5);Aw.form=(Aw.form+'D').slice(-5)}
};
G.standings=league=>{const sp=league.split&&!league.split.none?league.split:null,g=id=>sp?(sp.top.includes(id)?0:1):0;return league.clubs.map(id=>({id,...league.table[id]})).sort((x,y)=>g(x.id)-g(y.id)||y.pts-x.pts||(y.gf-y.ga)-(x.gf-x.ga)||y.gf-x.gf||G.S.clubs[x.id].name.localeCompare(G.S.clubs[y.id].name))};

// ---- Samningar og fjárhagsáætlun ----
G.setContract=(p,years,wage,day)=>{p.ce=(day??G.S.day)+Math.round(years*365);p.wage=wage};
G.clubWages=clubId=>G.sum(G.squad(clubId).map(p=>p.wage));

// Úrslit fyrri hluta tímabilsins valin svo staðan nálgist raunverulega stöðu um áramótin 2025/26
// (sigrar/jafntefli/töp og mörk skalað að fjölda leikja í leiknum; hverjum leik úthlutað gráðugt)
function realPlan(lg,past,rows){
 const S=G.S,byName={};for(const id of lg.clubs)byName[S.clubs[id].name]=id;
 const pg={};for(const f of past){pg[f.h]=(pg[f.h]||0)+1;pg[f.a]=(pg[f.a]||0)+1}
 const T={};
 for(const [name,w,d,l,gf,ga] of rows){const id=byName[name];if(id==null)continue;const n=pg[id]||0,P=w+d+l,k=n/P;
  let W=Math.round(w*k),D=Math.round(d*k),L=n-W-D;if(L<0){D+=L;L=0}if(D<0){W+=D;D=0}
  T[id]={W,D,L,gf:gf*k,ga:ga*k,cw:0,cd:0,cl:0,cgf:0,cga:0,n}}
 if(Object.keys(T).length<lg.clubs.length*.8)return null;
 // 1) úrslit (sigur/jafntefli/tap) valin svo hvert lið fái nákvæmlega réttan fjölda: gráðugt og svo staðbundin leit
 const fx=past.slice().sort((a,b)=>a.d-b.d).filter(f=>T[f.h]&&T[f.a]),oc=new Array(fx.length).fill(1);
 const C={};for(const id in T)C[id]=[0,0,0];
 const add=(k,o,v)=>{const f=fx[k];if(o===0){C[f.h][0]+=v;C[f.a][2]+=v}else if(o===2){C[f.h][2]+=v;C[f.a][0]+=v}else{C[f.h][1]+=v;C[f.a][1]+=v}};
 const err=id=>{const t=T[id],c=C[id];return Math.abs(c[0]-t.W)+Math.abs(c[1]-t.D)+Math.abs(c[2]-t.L)};
 for(let k=0;k<fx.length;k++){const h=T[fx[k].h],a=T[fx[k].a],ch=C[fx[k].h],ca=C[fx[k].a];
  const sc=[(h.W-ch[0])+(a.L-ca[2]),(h.D-ch[1])+(a.D-ca[1]),(h.L-ch[2])+(a.W-ca[0])].map(v=>v+G.rand()*.3);oc[k]=sc.indexOf(Math.max(...sc));add(k,oc[k],1)}
 for(let it=0;it<fx.length*60;it++){const k=Math.floor(G.rand()*fx.length),f=fx[k],o=oc[k],n=Math.floor(G.rand()*3);if(n===o)continue;
  const before=err(f.h)+err(f.a);add(k,o,-1);add(k,n,1);const after=err(f.h)+err(f.a);
  if(after<=before)oc[k]=n;else{add(k,n,-1);add(k,o,1)}}
 // 2) markatala í tímaröð í átt að raunverulegum mörkum
 const out=new Map();
 for(const f of past)if(!T[f.h]||!T[f.a])out.set(f,G.quickResult(f.h,f.a));
 fx.forEach((f,k)=>{const h=T[f.h],a=T[f.a],o=oc[k];
  const left=t=>Math.max(1,t.n-(t.cw+t.cd+t.cl));
  const rh=Math.max(0,(h.gf-h.cgf)/left(h)+(a.ga-a.cga)/left(a))/2,ra=Math.max(0,(a.gf-a.cgf)/left(a)+(h.ga-h.cga)/left(h))/2;
  let hg=Math.round(rh+G.rf(-.4,.4)),ag=Math.round(ra+G.rf(-.4,.4));hg=Math.max(0,Math.min(6,hg));ag=Math.max(0,Math.min(6,ag));
  if(o===0){if(hg<=ag)hg=ag+1}else if(o===2){if(ag<=hg)ag=hg+1}else{const m=Math.round((hg+ag)/2);hg=ag=m}
  if(o===0){h.cw++;a.cl++}else if(o===2){h.cl++;a.cw++}else{h.cd++;a.cd++}
  h.cgf+=hg;h.cga+=ag;a.cgf+=ag;a.cga+=hg;out.set(f,[hg,ag])});
 return out
}
// Tölvulið velja leikkerfi sem hentar hópnum (gráðug pörun bestu manna í stöður)
G.bestFormation=(club,hrein)=>{
 const sq=G.squad(club.id).filter(p=>!p.inj&&!p.ban);if(sq.length<11)return club.formation;
 let best=club.formation,bv=-1;const sc={};
 for(const f of ['4-4-2','4-3-3','4-2-3-1','3-5-2','4-1-4-1','5-3-2']){const sh=G.FORMATIONS[f];if(!sh)continue;
  const used=new Set();let sum=0;
  for(const [pos] of sh){let bp=null,br=-1;for(const p of sq){if(used.has(p.id))continue;const r=G.ratingIn({...p,cond:100},pos);if(r>br){br=r;bp=p}}if(bp){used.add(bp.id);sum+=br}}
  sc[f]=sum;if(sum>bv){bv=sum;best=f}}
 // núverandi kerfi haldið ef það er nær jafngott (fjölbreytni milli liða); þitt lið byrjar í því sem hentar hópnum best
 return !hrein&&sc[club.formation]!=null&&sc[club.formation]>=bv*.985?club.formation:best
};
G.setBudgets=club=>{
 const eco=G.tierEconomy(club.country,club.tier),wages=G.clubWages(club.id);
 // launasvigrúm: grunnur eftir tekjum; félög í góðum málum fá svigrúm ofan á núverandi laun, skuldsett félög ekki
 const base=eco.tv/52*.62*(.8+club.rep/250)*(WAGE_C[club.country]||1)*1.1,rich=club.bal>eco.tv*.4,head=club.bal<0?1.0:rich?1.22:1.1;
 // félag sem á mikið fé getur borgað hærri laun (hluti af sjóðnum dreifist á árið)
 club.wbud=Math.round(Math.max(wages*head,base*(rich?1.15:1),club.bal>0?wages+club.bal*.1/52:0)/100)*100;
 const old=Math.min(club.bal*.55,Math.max(eco.tv*(.2+club.rep/250),club.bal*.25));
 // kaupgeta miðast líka við verðmæti hópsins, svo stór félög (t.d. í ensku deildinni) geti keypt leikmenn á markaðsverði
 const sv=G.squad(club.id).reduce((a,p)=>a+G.value(p),0),byValue=sv*(.07+club.rep/900)*bigLg(club);
 club.tbud=Math.max(0,Math.round(Math.min(Math.max(old,byValue),club.bal*.85)/1e4)*1e4) // aldrei meira en félagið á
};
// upphafsstaða: félög eiga nóg í sjóði fyrir kaupgetunni sem hópurinn þeirra gefur
const bigLg=club=>Math.max(0,(G.country(club.country).strength-.5)/.5)**1.5*(club.tier?.55:1); // stóru deildirnar eiga mest
G.seedFunds=club=>{const sv=G.squad(club.id).reduce((a,p)=>a+G.value(p),0),need=sv*(.07+club.rep/900)*bigLg(club)/.8;if(club.bal<need)club.bal=Math.round(need*G.rf(1,1.15))};

// ---- Nýr leikur ----
// United aðeins veikari (gengið hrundi 2026/27), Villa sterkara (3. sæti um áramótin 2025/26), Fylkir aðeins betri
const CLUB_ADJ={'Manchester United':-1.5,'Aston Villa':2.5,'Fylkir':3,'Everton':-1}; // Everton: jafn sterkt miðað við deildina og fyrir ratings.js
G.newGame=({country,tier,clubIndex,manager,seed,preview,year})=>{
 G.seedRng(seed||(Date.now()%2147483647));pid=1;
 G._userCountry=country;
 // leikurinn hefst rétt fyrir raunverulega byrjun deildarinnar sem notandinn velur (ágúst 2025 í Englandi, apríl 2026 á Íslandi…)
 // söguleg byrjun: year er byrjunarár tímabilsins í landi notandans; dy færir öll ártöl heimsins aftur um jafn mörg ár
 const uc=G.country(country),y0=uc.season.cross?2025:2026,dy=year&&year<y0?year-y0:0,hist=dy<0;
 G._ep=hist?G.EP_HIST:0;G._hy=null;if(hist){G._hy={};for(const c of G.COUNTRIES){const e=G.seasonDates(c.id,2025+dy).end;G._hy[c.id]=e>G.seasonDates(country,year).start-12?2025+dy:2026+dy}}
 const day0=G.seasonDates(country,y0+dy).start-12;
 const S={v:2,seed0:G.rngState(),day:day0,clubs:[],players:[],leagues:[],inbox:[],bids:[],news:[],history:[],
  manager:{name:manager||'You',rep:Math.round(20+tier*-5+18),club:-1,joined:0,sacked:false,trophies:[],seasons:[]},
  user:-1,nextMsg:1,shop:{},settings:{},wfix:1,prof294:1,isl290:1,isl300:1};
 if(hist)S.ep=G.EP_HIST;if(hist)S.hist={y:year,cc:country,e:country==='isl'?.6:1}; // nýr heimur er þegar á nýjasta sniði: engar leiðréttingar við fyrstu hleðslu
 if(G.randomAvatar)S.manager.avatar=G.randomAvatar(seed||Date.now());
 G.S=S;G._ep=null;const used=new Set();
 for(const c of G.COUNTRIES){
  const nt=(hist&&G.sagaTiers&&G.sagaTiers(c.id,G._hy[c.id])||c.tiers).length,tiers=c.id===country?Array.from({length:nt},(x,i)=>i):[0,1].slice(0,nt);
  for(const t of tiers)S.leagues.push(G.buildLeague(c.id,t,S.clubs,S.players,used))
 }
 // handstilltur styrkur nokkurra hópa (meðaltal getu breytist um u.þ.b. CLUB_ADJ stig)
 if(!hist)for(const c of S.clubs){const d=CLUB_ADJ[c.name];if(!d)continue;for(const p of S.players)if(p.c===c.id){const ca=G.caOf(p),nc=Math.min(95,ca+d);if(G.tune){G.tune(p,nc);p.pot=G.clamp(Math.round(p.pot+d),G.caOf(p),97)}else for(const k of A)p.a[k]=G.clamp(Math.round((p.a[k]+d/5)*10)/10,1,20)}}
 // styrkur, orðspor, fjárhagur og völlur fylgja raunverulegum styrk hópsins
 for(const lg of S.leagues){
  const eco=G.tierEconomy(lg.country,lg.tier),cl=lg.clubs.map(id=>S.clubs[id]);
  for(const c of cl){c.str=Math.round(G.clubStrength(c.id));c.rep=G.clamp(Math.round((c.str-30)*1.4),5,99)}
  cl.sort((a,b)=>b.str-a.str).forEach((c,r)=>{const q=cl.length>1?r/(cl.length-1):0;
   c.bal=Math.round(eco.tv*(.55-.4*q)*G.rf(.85,1.15));c.cap=Math.round(eco.stadium*(1.35-.7*q)*G.rf(.9,1.1)/100)*100;
   c.fac=G.clamp(Math.round(4.5-3*q),1,5);c.youth=G.clamp(Math.round(4-2.5*q+G.rf(-.6,.6)),1,5)});
 }
 // samningar og laun
 for(const lg of S.leagues)G.calibrateWages(lg);
 for(const p of S.players){const club=S.clubs[p.c];G.setContract(p,G.ri(1,4)+G.rf(0,.9),G.fairWage(p,club.rep),G.day(2025+dy,7,1)+G.ri(-400,0))}
 for(const lg of S.leagues){const eco=G.tierEconomy(lg.country,lg.tier),home=lg.clubs.length-1;for(const id of lg.clubs){const c=S.clubs[id],
  net=eco.tv*(1+.12+Math.pow(c.rep/100,3)*1.4-.3*(.8+c.rep/250))+c.cap*G.clamp(.45+c.rep/250,.25,1)*eco.ticket*home-G.clubWages(id)*52;
  c.com=+(-net*(net<0?.9:.5)/52/eco.tv).toFixed(5)}} // 90% af halla og 50% af hagnaði jafnast út; laun sem þú bætir við síðar greiðir þú sjálf(ur)
 for(const club of S.clubs){G.seedFunds(club);G.setBudgets(club);club.formation=G.bestFormation(club);club.roles=null}
 // tímabil og liðnir leikir
 for(const lg of S.leagues){
  // tímabil hverrar deildar sem er í gangi (eða hefst næst) á upphafsdegi
  const startYear=G.seasonDates(lg.country,2025+dy).end>S.day?2025+dy:2026+dy;
  G.makeFixtures(lg,startYear);
  G._catchup=true;const past=lg.fixtures.filter(f=>f.d<S.day),real=S.day===G.day(2026,1,1)&&lg.tier===0&&G.REAL_TABLES&&G.REAL_TABLES[lg.country];
  const plan=real?realPlan(lg,past,real):null;
  for(const f of past){const [hg,ag]=plan?plan.get(f):G.quickResult(f.h,f.a);G.applyResult(lg,f,hg,ag);G.creditGoals(f.h,hg,ag);G.creditGoals(f.a,ag,hg)}G._catchup=false;
 }
 const lg=S.leagues.filter(l=>l.country===country)[tier];
 S.user=lg.clubs[clubIndex??0];
 // samningar sem væru þegar útrunnir við upphaf leiks eru framlengdir (annars hyrfu leikmenn daginn eftir)
 for(const p of S.players)if(p.c>=0&&!p.loan&&p.ce<=S.day+10)p.ce=S.day+Math.round((G.rand()<.5?1:2)*365*(.6+G.rand()*.5));
 S.manager.club=S.user;S.manager.joined=S.day;if(G.markJoin)G.markJoin(S.clubs[S.user]);
 S.manager.rep=G.clamp(Math.round(S.clubs[S.user].rep*.55),8,60);
 const me=S.clubs[S.user];me.lineup=null;
 G.autoLineup(me);
 G.boardSetup(me);
 G.inbox({type:'welcome',title:G.t('Welcome to {club}',{club:me.name}),body:G.t('The board expects: {target}. Your transfer budget is {tb} and your wage budget is {wb} per week.',{target:G.t(me.target),tb:G.money(me.tbud),wb:G.money(me.wbud)})});
 if(G.cupsInit&&!preview)G.cupsInit();
 if(!preview)G.save();return S
};
// Bætir deildum við heim sem er í gangi (5. deild í eldri ferlum): sömu reikningar og í newGame. yrs: hve mörg ár eru liðin frá hópunum 2026
G.addLeagues=(country,ixs,yrs)=>{
 const S=G.S,n0=S.clubs.length,had=new Set(S.players.filter(p=>p.real).map(p=>p.n)),uc=G._userCountry;G._userCountry=country;G._hy=null;
 const used=new Set(S.clubs.map(c=>c.name)),news=ixs.map(i=>G.buildLeague(country,i,S.clubs,S.players,used));G._userCountry=uc;S.leagues.push(...news);
 S.players=S.players.filter(p=>p.c<n0||!had.has(p.n)); // menn sem eru þegar í leiknum annars staðar koma ekki aftur
 for(const p of S.players)if(p.c>=n0&&yrs>0)p.age=Math.min(40,p.age+(p.real?yrs:0));
 for(const lg of news){const eco=G.tierEconomy(country,lg.tier),cl=lg.clubs.map(id=>S.clubs[id]);
  for(const c of cl){c.str=Math.round(G.clubStrength(c.id));c.rep=G.clamp(Math.round((c.str-30)*1.4),5,99)}
  cl.sort((a,b)=>b.str-a.str).forEach((c,r)=>{const q=r/Math.max(1,cl.length-1);c.bal=Math.round(eco.tv*(.55-.4*q));c.cap=Math.round(eco.stadium*(1.35-.7*q)/100)*100;c.fac=G.clamp(Math.round(4.5-3*q),1,5);c.youth=G.clamp(Math.round(4-2.5*q),1,5)});
  G.calibrateWages(lg);for(const p of S.players)if(lg.clubs.includes(p.c))G.setContract(p,G.ri(1,4)+G.rf(0,.9),G.fairWage(p,S.clubs[p.c].rep),S.day);
  for(const c of cl){const net=eco.tv*(1+.12+Math.pow(c.rep/100,3)*1.4-.3*(.8+c.rep/250))+c.cap*G.clamp(.45+c.rep/250,.25,1)*eco.ticket*(cl.length-1)-G.clubWages(c.id)*52;c.com=+(-net*(net<0?.9:.5)/52/eco.tv).toFixed(5);G.seedFunds(c);c.formation=G.bestFormation(c);c.roles=null}
  if(S.lvl0)S.lvl0[lg.id]=+G.avg(lg.clubs.map(id=>G.clubStrength(id))).toFixed(1)}
 G.touch&&G.touch();return news
};
// Leikmenn undir 18 ára komu í hópana í útgáfum 4.12 (16 og 17 ára) og 4.13 (14 og 15 ára). Ferlar sem voru byrjaðir áður fá þá hér, einu sinni hver og aðeins á fyrstu
// tveimur árunum. Sömu reikningar og í buildLeague, svo þeir fá nákvæmlega sömu getu og í nýjum ferli.
G.ungirInn=()=>{
 const S=G.S;if(!S||S.ung>=2||!S.players||!S.clubs)return 0;const hi=S.ung?16:18;S.ung=2; // sá sem fékk 4.12 fær aðeins þá sem komu í 4.13
 const yr=G.ymd(S.day)[0]-2026;if(S.net||S.mom||S.hist||!(S.user>=0)||yr>1)return 0;
 const R={};for(const k in G.REAL_SQUADS2||{}){const [cc,,n]=k.split('|');for(const r of G.REAL_SQUADS2[k].split('|')){const x=r.split(';');if(+x[3]<hi)(R[cc+'|'+n]=R[cc+'|'+n]||[]).push([x[0],x[1],x[2],+x[3],x[4],+x[5]])}}
 const T0=G.country('isl').tiers[0],e0=G.tierEconomy('isl',0);
 for(const k in G.REAL_SQUADS||{})for(const [m,pos,pos2,age,nat,b] of G.REAL_SQUADS[k])if(age<hi)(R['isl|'+k]=R['isl|'+k]||[]).push([m,pos,pos2,age,nat,null,b]);
 const had=new Set(S.players.map(p=>p.n)),inn=[];let n=0;
 for(const c of S.clubs)for(const [m,pos,pos2,age,nat,ca,b] of R[c.country+'|'+c.name]||[]){if(had.has(m))continue;had.add(m);
  const oth=nat.startsWith('oth'),i=(T0.clubs||[]).findIndex(x=>x[0]===c.name),str=ca==null?Math.round((T0.teams/2-i)/T0.teams*12)+fixedRng('club|'+c.name,()=>G.ri(-2,2)):0;
  const p=fixedRng(seedName(m)+'|'+c.name,()=>G.newPlayer(oth?c.country:nat,pos,ca==null?G.clamp(Math.round(e0.caMean+str*.7-1+b*1.45+G.gauss(0,2)-(b?0:4)),20,91):G.realCa?G.realCa(m,age,pos,ca,c.country,c.name):ca,age,c.id));p.age=age+Math.max(0,yr);
  p.n=m;p.real=1;p.pos2=pos2||null;if(oth){p.nat='oth';p.natName=nat.slice(4)}if(G.realPot)G.realPot(p);
  S.players.push(ungur(p));G.touch();G.setContract(p,2+fixedRng(m,()=>G.rf(0,1.5)),G.fairWage(p,c.rep,c),S.day);n++;if(c.id===S.user)inn.push(p)}
 if(inn.length)G.inbox({type:'youth',title:G.lang==='is'?G.pair('Ungir leikmenn bætast í hópinn','Young players join the squad'):G.pair('Young players join the squad','Ungir leikmenn bætast í hópinn'),
  body:(l=>G.lang==='is'?G.pair('Nú eru leikmenn undir 18 ára líka í leiknum. Inn hjá þér koma: '+l+'.','The game now includes players under 18. Joining you: '+l+'.'):G.pair('The game now includes players under 18. Joining you: '+l+'.','Nú eru leikmenn undir 18 ára líka í leiknum. Inn hjá þér koma: '+l+'.'))(inn.map(p=>`${p.n} (${p.pos}, ${p.age})`).join(', '))});
 return n
};
// Lítill heimur fyrir Vinadeild: aðeins ein deild (sama aðferð og í venjulegum leik)
G.makeMiniWorld=({country,tier,seed})=>{
 const keep={pid,rng:G.rngState(),uc:G._userCountry,S:G.S};
 try{return mini(country,tier,seed)}finally{pid=keep.pid;G.seedRng(keep.rng);G._userCountry=keep.uc;G.S=keep.S}
};
function mini(country,tier,seed){
 G.seedRng(seed);pid=1;G._userCountry=country;G._hy=null;G._ep=0;
 const S={v:2,net:true,seed0:seed,day:G.day(2026,4,1),clubs:[],players:[],leagues:[],inbox:[],bids:[],news:[],history:[],media:[],
  manager:{name:'',rep:30,club:-1,joined:0,sacked:false,trophies:[],seasons:[]},user:-1,nextMsg:1,shop:{},settings:{}};
 G.S=S;G._ep=null;const used=new Set(),lg=G.buildLeague(country,tier,S.clubs,S.players,used);S.leagues.push(lg);
 const eco=G.tierEconomy(country,tier),cl=lg.clubs.map(id=>S.clubs[id]);
 for(const c of cl){c.str=Math.round(G.clubStrength(c.id));c.rep=G.clamp(Math.round((c.str-30)*1.4),5,99)}
 G.calibrateWages(lg);
 for(const p of S.players){const club=S.clubs[p.c];G.setContract(p,G.ri(1,4),G.fairWage(p,club.rep),G.day(2026,1,1))}
 for(const c of cl){G.setBudgets(c);c.lineup=null;G.autoLineup(c)}
 G.makeFixtures(lg,2026);
 return S
}
// Væntingar stjórnar: miðast við styrk hópsins miðað við hin liðin í deildinni,
// og ef tímabilið er hafið líka við stöðuna í töflunni.
G.boardTarget=club=>{
 const lg=G.leagueOf(club),n=lg.clubs.length,rows=G.standings(lg),rank=rows.findIndex(r=>r.id===club.id)+1,played=(lg.table[club.id]||{}).p||0;
 const xs=new Map(lg.clubs.map(id=>[id,G.clubXI(id)])),rod=[...lg.clubs].sort((a,b)=>xs.get(b)-xs.get(a)).indexOf(club.id)+1;
 // í jafnri deild ræður heppnin miklu: stjórnin krefst ekki titils þegar fimm lið eru nær jafn góð. Aldrei harðara en styrkleikaröðin sjálf
 const zk=.072*Math.sqrt((n-1)*2),mjukt=1+lg.clubs.reduce((q,id)=>id===club.id?q:q+1/(1+Math.exp(zk*(xs.get(club.id)-xs.get(id)))),0),pre=Math.max(rod,Math.round((rod+mjukt)/2));
 const expect=played>=4?Math.max(1,Math.round(pre*.6+rank*.4)):pre;
 const top='Promotion or a top finish';
 // markmiðið passar við væntingar: topp þrír aðeins fyrir lið sem búist er við að endi þar, annars topp sex (Evrópusæti)
 const target=expect<=1?'Win the league':club.tier>0&&expect<=Math.max(2,Math.round(n*.25))?top:expect<=3?'Finish in the top three':expect<=Math.max(4,Math.round(n*.3))?'Finish in the top six':expect<=Math.ceil(n/2)?'Finish in the top half':expect<=n-3?'Finish mid-table':club.grp?'Do not finish bottom':'Avoid relegation';
 return {expect,target,pre}
};
G.boardSetup=club=>{const b=G.boardTarget(club);club.expect=b.expect;club.target=b.target;club.conf=60};

// ---- Uppstilling ----
// Ungverska aðferðin: hámarkar samanlagða getu byrjunarliðsins með hverjum leikmanni í réttri stöðu
function assign(cost){ // cost[n][m], n<=m, lágmarkar
 const n=cost.length,m=cost[0].length,INF=1e18,u=Array(n+1).fill(0),v=Array(m+1).fill(0),p=Array(m+1).fill(0),way=Array(m+1).fill(0);
 for(let i=1;i<=n;i++){p[0]=i;let j0=0;const minv=Array(m+1).fill(INF),used=Array(m+1).fill(false);
  do{used[j0]=true;const i0=p[j0];let delta=INF,j1=0;
   for(let j=1;j<=m;j++)if(!used[j]){const cur=cost[i0-1][j-1]-u[i0]-v[j];if(cur<minv[j]){minv[j]=cur;way[j]=j0}if(minv[j]<delta){delta=minv[j];j1=j}}
   for(let j=0;j<=m;j++)if(used[j]){u[p[j]]+=delta;v[j]-=delta}else minv[j]-=delta;j0=j1}while(p[j0]!==0);
  do{const j1=way[j0];p[j0]=p[j1];j0=j1}while(j0)}
 const res=Array(n).fill(-1);for(let j=1;j<=m;j++)if(p[j])res[p[j]-1]=j-1;return res
}
G.autoLineup=club=>{
 const shape=G.shapeOf(club),pool=G.squad(club.id).filter(p=>!p.inj&&!p.ban&&!(p.intl>G.S.day));
 const val=(p,pos)=>G.ratingIn(p,pos)+(p.cond<70?-6:0)-(pos==='GK'&&p.pos!=='GK'?40:0)-(pos!=='GK'&&p.pos==='GK'?40:0);
 let chosen=Array(shape.length).fill(null);
 if(pool.length){
  const pl=pool.slice(),n=shape.length;while(pl.length<n)pl.push(null);
  const cost=shape.map(([pos])=>pl.map(p=>p?-val(p,pos):1000));
  const res=assign(cost);chosen=res.map(j=>pl[j]?pl[j].id:null)
 }
 const used=new Set(chosen.filter(Boolean)),rest=pool.filter(p=>!used.has(p.id)).sort((a,b)=>G.caOf(b)-G.caOf(a));
 // varamenn: einn markmaður, svo bestu menn úr hverri línu, svo bestu þar á eftir
 const bench=[],take=p=>{if(p&&!bench.includes(p.id)&&bench.length<7)bench.push(p.id)};
 take(rest.find(p=>p.pos==='GK'));for(const g of ['DF','MF','FW'])take(rest.find(p=>G.POS_GROUP[p.pos]===g&&!bench.includes(p.id)));
 for(const p of rest)if(p.pos!=='GK'||!bench.some(id=>G.S.players.find(x=>x.id===id).pos==='GK'))take(p);
 club.lineup={xi:chosen,bench};
 // of fáir heilir (landsleikir, meiðsli): fyllt upp með þeim sem næst koma svo aldrei vanti mann í liðið
 if(chosen.some(x=>x==null))G.fillLineup(club);
 return club.lineup
};
// Fyllir aðeins í tómar eða ógildar stöður og heldur vali notandans
G.fillLineup=club=>{
 const l=club.lineup;if(!l||!l.xi||l.xi.length!==G.shapeOf(club).length)return G.autoLineup(club);
 const ok=id=>{const p=G.S.players.find(x=>x.id===id);return p&&p.c===club.id&&!p.inj&&!p.ban&&!(p.intl>G.S.day)};
 const shape=G.shapeOf(club);l.xi=l.xi.map(id=>ok(id)?id:null);l.bench=(l.bench||[]).filter(ok).filter(id=>!l.xi.includes(id));
 for(let i=0;i<shape.length;i++)if(!l.xi[i]){let pool=G.squad(club.id).filter(p=>!p.inj&&!p.ban&&!(p.intl>G.S.day)&&!l.xi.includes(p.id));if(!pool.length)pool=G.squad(club.id).filter(p=>!l.xi.includes(p.id)&&!p.ban);if(!pool.length)pool=G.squad(club.id).filter(p=>!l.xi.includes(p.id));let best=null,bv=-1;for(const p of pool){const v=G.ratingIn(p,shape[i][0])-(shape[i][0]==='GK'&&p.pos!=='GK'?40:0)-(shape[i][0]!=='GK'&&p.pos==='GK'?40:0);if(v>bv){bv=v;best=p}}if(best){l.xi[i]=best.id;l.bench=l.bench.filter(x=>x!==best.id)}}
 // varamannabekkurinn fylltur upp í 7 (markmaður fyrst ef enginn er)
 {const rest=G.squad(club.id).filter(p=>ok(p.id)&&!l.xi.includes(p.id)&&!l.bench.includes(p.id)).sort((a,b)=>G.caOf(b)-G.caOf(a));
  const hasGk=l.bench.some(id=>{const p=G.S.players.find(x=>x.id===id);return p&&p.pos==='GK'});if(!hasGk){const g=rest.find(p=>p.pos==='GK');if(g&&l.bench.length<7)l.bench.push(g.id)}
  for(const p of rest){if(l.bench.length>=7)break;if(!l.bench.includes(p.id)&&p.pos!=='GK')l.bench.push(p.id)}}
 return l
};
G.validLineup=club=>{
 const l=club.lineup;if(!l||!l.xi||l.xi.length!==11)return false;
 const ids=new Set();for(const id of l.xi){const p=G.S.players.find(x=>x.id===id);if(!p||p.c!==club.id||p.inj||p.ban||ids.has(id))return false;ids.add(id)}
 return true
};

// ---- Pósthólf ----
const dd=x=>typeof x==='string'?x.replace(/(þ|m|M|k)\.\./g,'$1.'):x; // „€276 þ..“ → „€276 þ.“
G.inbox=msg=>{const S=G.S,ot=G.otherLang(msg.title),ob=G.otherLang(msg.body);msg={...msg,l:G.lang,title:G.isFix(dd(msg.title)),body:G.isFix(dd(msg.body))};if(ot||ob){msg.o={};if(ot)msg.o.title=dd(ot);if(ob)msg.o.body=dd(ob)}S.inbox.unshift({id:S.nextMsg++,day:S.day,read:false,...msg});if(S.inbox.length>120)S.inbox.length=120};

// ---- Vistun ----
const KEY='vs2save';
// Þjöppuð vistun: sjálfgefin gildi leikmanna sleppt, eiginleikar sem fylki og leikjaplan sem fylki (um 40% minna)
const PDEF={pos2:null,ld:0,cond:100,morale:70,inj:0,ban:0,listed:false};
const FK=['d','r','h','a','hg','ag'];
function packP(p){const o={};for(const k in p){const v=p[k];if(k==='_new'||v===undefined||(k in PDEF&&v===PDEF[k])||(k==='intl'&&!v)||(k==='injName'&&!p.inj))continue;
 if(k==='a'){o.a=A.map(x=>v[x]);continue}if(k==='st'&&!v.apps&&!v.g&&!v.as&&!v.rt)continue;o[k]=v}return o}
function unpackP(o){if(Array.isArray(o.a)){const a={};A.forEach((x,i)=>a[x]=o.a[i]);o.a=a}for(const k in PDEF)if(!(k in o))o[k]=PDEF[k];if(!o.st)o.st={apps:0,g:0,as:0,rt:0};return o}
const packF=f=>{for(const k in f)if(!FK.includes(k))return f;return FK.map(k=>f[k])};
const unpackF=f=>Array.isArray(f)?{d:f[0],r:f[1],h:f[2],a:f[3],hg:f[4],ag:f[5]}:f;
function packS(){const {_sq,_sqv,...rest}=G.S;return {...rest,pk:1,players:rest.players.map(packP),leagues:rest.leagues.map(l=>({...l,fixtures:l.fixtures.map(packF)}))}}
function unpackS(S){if(S.pk){S.players=S.players.map(unpackP);for(const l of S.leagues)l.fixtures=l.fixtures.map(unpackF);delete S.pk}return migrate(S)}
// eldri vistanir: lægri laun á Íslandi (launin voru um tvöfalt of há miðað við tekjur íslenskra félaga)
// eldri vistanir: raunverulegar stöður, full nöfn og þjóðerni í íslensku deildunum (2.90). Getan breytist ekki, bara staðan og eiginleikar sem henni fylgja.
// eldri vistanir: eiginleikar færðir að nýju sniði eftir stöðu (2.94). Hver leikmaður færist um muninn á gamla og nýja sniðinu,
// svo sérkenni hans og framfarir haldast, og heildareinkunnin er stillt aftur á nákvæmlega sömu tölu og áður.
function profFix(){const S=G.S;if(S.prof294||S.net)return;S.prof294=1;try{
 for(const p of S.players){const P=PROF[p.pos],g=G.POS_GROUP[p.pos],w=W[g];if(!P||!w||!p.a)continue;const ca=G.caOf(p),base=ca/5,sc=base/15.3,f=k=>k==='gk'?1:(w[k]||0)>.15?1.05:w[k]?.9:.75;
  let m=0;for(const k in w)m+=w[k]*f(k);
  for(const k of A){if(k==='gk'&&g!=='GK')continue;p.a[k]=G.clamp(Math.round(p.a[k]+P[k]*sc-base*(f(k)-(w[k]?m:1))),1,20)}
  if(G.tune)G.tune(p,ca)}
 G.touch();const u=S.clubs[S.user];if(u&&G.inbox&&!S.mom){const T=(a,b)=>G.lang==='is'?G.pair(a,b):G.pair(b,a);
  G.inbox({type:'staff',title:T('Eiginleikar leikmanna endurmetnir','Player attributes reassessed'),
   body:T('Við fórum yfir eiginleika allra leikmanna í deildunum. Miðverðir skjóta nú eins og miðverðir, framherjar tækla eins og framherjar og kantmenn eru fljótari en þeir sem elta þá. Heildareinkunnir eru óbreyttar, en kíktu á hverjir taka föstu leikatriðin. Þar gæti miðvörður verið að blekkja okkur.',
    'We went through the attributes of every player in the leagues. Centre-backs now shoot like centre-backs, strikers tackle like strikers, and wingers are quicker than the people chasing them. Overall ratings are unchanged, but have a look at who takes your set pieces. A centre-back may have been fooling us.')})}
 }catch(e){console.warn('profFix',e)}}
// íslensku leikmannaskrárnar eftir nafni: nafn → [[staða, aukastöður, þjóðerni, félag], …] (nafnar eiga fleiri en eina færslu)
function islRoster(){const R=new Map(),add=(c,n,pos,pos2,nat)=>{(R.get(n)||R.set(n,[]).get(n)).push([pos,pos2||null,nat,c])};
 for(const k in G.REAL_SQUADS2||{})if(k.startsWith('isl|'))for(const r of G.REAL_SQUADS2[k].split('|')){const [n,pos,pos2,,nat]=r.split(';');add(k.split('|').pop(),n,pos,pos2,nat)}
 for(const c in G.REAL_SQUADS||{})for(const [n,pos,pos2,,nat] of G.REAL_SQUADS[c])add(c,n,pos,pos2,nat);
 return R}
// 3.00: leiðréttingin frá 2.90 fór eftir nafni einu saman og hljóp líka við fyrstu hleðslu á nýjum ferlum. Tveir nafnar víxluðust:
// framherji fékk stöðu nafna síns og annar var endurnefndur og gerður að markverði. Hér fá þeir sína stöðu aftur. Getan breytist ekki.
function islFix2(){const S=G.S,T=(a,b)=>G.lang==='is'?G.pair(a,b):G.pair(b,a);if(S.isl300||S.net)return;S.isl300=1;try{
 const R=islRoster(),NF=G.ISL_NOFN||{},seen=[];let n=0;
 const set=(p,name,t)=>{if(p.n===name&&p.pos===t[0])return;p.n=name;
  if(p.pos!==t[0]){const ca=G.caOf(p),q=fixedRng(name+'|300',()=>G.newPlayer('isl',t[0],ca,p.age,p.c));p.a=q.a;p.pos=t[0];if(G.tune)G.tune(p,ca);p.pot=Math.max(p.pot,G.caOf(p))}
  p.pos2=t[1];n++;if(p.c===S.user)seen.push(p.n)};
 for(const [name,list] of R)for(const t of list){const cl=S.clubs.find(c=>c.country==='isl'&&c.name===t[3]);if(!cl)continue;
  // (1) nafnið í skrá félagsins var ranglega lengt í nafn annars manns
  const to=NF[name];if(to&&to!==name&&!(R.get(to)||[]).some(e=>e[3]===cl.name)){const p=S.players.find(x=>x.real&&x.c===cl.id&&x.n===to);if(p&&!S.players.some(x=>x.real&&x.c===cl.id&&x.n===name))set(p,name,t)}
  // (2) nafnar með ólíkar stöður: hvor fær stöðuna úr skrá síns félags
  if(list.length>1&&list.some(e=>e[0]!==t[0])){const p=S.players.find(x=>x.real&&x.c===cl.id&&x.n===name);if(p)set(p,name,t)}}
 if(n)G.touch();const u=S.clubs[S.user];
 if(seen.length&&u){G.autoLineup(u);G.inbox({type:'staff',title:T('Staða leikmanns leiðrétt','Player position corrected'),
  body:T(`${seen.join(', ')}: staðan hafði víxlast við nafna hans í annarri deild og er nú rétt. Heildareinkunnin er óbreytt. Ég stillti liðinu upp á nýtt, en kíktu á Leikkerfi.`,
   `${seen.join(', ')}: his position had been mixed up with a namesake in another division and is now right. The overall rating is unchanged. I picked a new line-up, but have a look at Tactics.`)})}
 }catch(e){console.warn('islFix2',e)}}
function islFix(){const S=G.S,T=(a,b)=>G.lang==='is'?G.pair(a,b):G.pair(b,a);if(S.isl290||S.net)return;S.isl290=1;try{
 const R=islRoster(),NF=G.ISL_NOFN||{};
 let mine=0;const seen=[];
 // nafnar: skrá félagsins sjálfs ræður. Sá sem heitir þegar því nafni sem stendur í skrá félagsins hans er ekki endurnefndur (3.00)
 for(const p of S.players){if(!p.real)continue;const cl=p.c>=0?S.clubs[p.c]:null,at=n=>(R.get(n)||[]).find(e=>cl&&e[3]===cl.name),own=at(p.n),nn=own?p.n:NF[p.n]||cl&&NF[p.n+'|'+cl.name]||p.n,l=R.get(nn)||[],t=own||at(nn)||l[l.length-1];if(!t||!(p.nat==='isl'||p.nat==='oth'||cl&&cl.country==='isl'))continue;
  p.n=nn;const oth=t[2].startsWith('oth');p.nat=oth?'oth':t[2];if(oth){if(t[2].length>4)p.natName=t[2].slice(4)}else delete p.natName;
  if(p.pos!==t[0]){const ca=G.caOf(p),q=fixedRng(nn+'|290',()=>G.newPlayer('isl',t[0],ca,p.age,p.c));p.a=q.a;p.pos=t[0];if(G.tune)G.tune(p,ca);p.pot=Math.max(p.pot,G.caOf(p));if(p.c===S.user){mine++;seen.push(p.n)}}
  p.pos2=t[1]}
 for(const c of S.clubs)if(c.country==='isl'){const sq=S.players.filter(p=>p.c===c.id);if(sq.length&&!sq.some(p=>p.pos==='GK')){const p=G.newPlayer('isl','GK',G.clamp(Math.round(sq.reduce((a,x)=>a+G.caOf(x),0)/sq.length),20,60),G.ri(19,24),c.id);p.wage=Math.min(...sq.map(x=>x.wage));p.ce=S.day+500;S.players.push(p)}}
 G.touch();const u=S.clubs[S.user];
 if(mine&&u){G.autoLineup(u);G.inbox({type:'staff',title:T('Stöður leikmanna leiðréttar','Player positions corrected'),
  body:T(`Stöður í íslensku deildunum voru yfirfarnar og leiðréttar. Hjá okkur breyttist staðan hjá ${mine===1?'einum leikmanni':mine+' leikmönnum'} (${seen.slice(0,4).join(', ')}${seen.length>4?' og fleirum':''}). Ég stillti liðinu upp á nýtt, en kíktu endilega á Leikkerfi og breyttu því sem þú vilt.`,
   `Positions in the Icelandic leagues have been reviewed and corrected. At our club ${mine} changed (${seen.slice(0,4).join(', ')}${seen.length>4?' and more':''}). I picked a new line-up, but have a look at Tactics and change whatever you like.`)})}
 }catch(e){console.warn('islFix',e)}}
function migrate(S){for(const p of S.players)if(p.n.endsWith(' De'))p.n+='\u00a0Luca'; // gömul villa: „De Luca“ klofnaði
 if(!S.wfix){S.wfix=1;for(const p of S.players){const c=p.c>=0?S.clubs[p.c]:null;if(c&&c.country==='isl')p.wage=Math.max(50,Math.round(p.wage*.6/50)*50)}
 for(const l of S.leagues)if(l.country==='isl')l.wf=(l.wf||1)*.6;for(const c of S.clubs)if(c.country==='isl'){c.wbud=Math.round(c.wbud*.66/100)*100}}return S}
G.packSave=()=>JSON.stringify({S:packS(),pid,rng:G.rngState()});
G.save=()=>{if(G.S&&G.S.net){G.netSave&&G.netSave();return}try{localStorage.setItem(KEY,G.packSave())}catch(e){console.warn('save failed',e);if(!G._saveWarned&&G.toast){G._saveWarned=true;G.toast(G.t('Could not save in this browser (storage full). Use Saves to keep a copy.'))}}};
G.load=()=>{try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(!d||!d.S||d.S.v!==2)return false;G.S=unpackS(d.S);pid=d.pid;G.seedRng(d.rng);G.touch();profFix();islFix();islFix2();return true}catch(e){console.warn('load failed',e);return false}};
G.saveData=()=>G.packSave();
G.loadData=str=>{const d=JSON.parse(str);if(!d||!d.S||d.S.v!==2||d.S.net)throw new Error('bad');G.S=unpackS(d.S);pid=d.pid;G.seedRng(d.rng);G.touch();profFix();islFix();islFix2();return true};
G.clearSave=()=>{try{localStorage.removeItem(KEY)}catch{}};
G.nextPid=()=>pid++;
})(globalThis.G=globalThis.G||{});
