// Bikarkeppnir: bikar í hverju landi (einn leikur) og þrjár Evrópukeppnir (riðlar + tveggja leikja einvígi).
(function(G){
'use strict';
const S=()=>G.S,is=()=>G.lang==='is';
const CUPNAME={eng:'FA Cup',esp:'Copa del Rey',ger:'DFB-Pokal',fra:'Coupe de France',ita:'Coppa Italia',nor:'NM i fotball',swe:'Svenska Cupen',den:'Pokalturneringen',isl:'Mjólkurbikarinn'};
const EURO=[
 {id:'ucl',is:'Meistaradeild Evrópu',en:'Champions League',wd:2,alloc:{eng:5,esp:5,ger:5,ita:5,fra:5,den:2,nor:2,swe:2,isl:1},prize:[2.8e6,1.6e6]},
 {id:'uel',is:'Evrópudeildin',en:'Europa League',wd:4,alloc:{eng:4,esp:4,ger:4,ita:4,fra:4,den:3,nor:3,swe:4,isl:2},prize:[9e5,6e5]},
 {id:'uecl',is:'Sambandsdeildin',en:'Conference League',wd:4,alloc:{eng:3,esp:3,ger:3,ita:3,fra:3,den:5,nor:5,swe:4,isl:3},prize:[4e5,3e5]}
];
G.cupName=c=>c.nm?(is()?c.nm[0]:c.nm[1]):c.kind==='euro'?(is()?EURO.find(e=>e.id===c.eid).is:EURO.find(e=>e.id===c.eid).en):c.name;
// „í undanúrslitum“, „í úrslitaleik“, „í 2. umferð“
const thgf=n=>n.toLowerCase().replace(/úrslit\b/,'úrslitum').replace(/leikur\b/,'leik');
G.roundName=(c,ri)=>{const r=c.rounds[ri];if(r&&r.lab)return is()?r.lab[0]:r.lab[1];if(r&&r.type==='group')return (is()?G.pair('Riðlakeppni','Group stage'):G.pair('Group stage','Riðlakeppni'));const left=r&&r.left?r.left:c.size>>ri;if(left===2)return (is()?G.pair('Úrslitaleikur','Final'):G.pair('Final','Úrslitaleikur'));if(left===4)return (is()?G.pair('Undanúrslit','Semi-finals'):G.pair('Semi-finals','Undanúrslit'));if(left===8)return (is()?G.pair('8-liða úrslit','Quarter-finals'):G.pair('Quarter-finals','8-liða úrslit'));if(left===16)return (is()?G.pair('16-liða úrslit','Round of 16'):G.pair('Round of 16','16-liða úrslit'));
 if(c.pre&&ri===0)return (is()?G.pair('Forkeppni','Preliminary round'):G.pair('Preliminary round','Forkeppni'));return (is()?G.pair(`${ri+1-(c.pre?1:0)}. umferð`,`Round ${ri+1-(c.pre?1:0)}`):G.pair(`Round ${ri+1-(c.pre?1:0)}`,`${ri+1-(c.pre?1:0)}. umferð`))};

function leagueBusy(id,d){const s=S(),c=s.clubs[id],lg=G.leagueOf(c);return lg&&lg.fixtures.some(f=>f.d===d&&(f.h===id||f.a===id))}
function cupBusy(id,d,skip){for(const c of S().cups||[])for(const r of c.rounds)for(const t of r.ties||[])if(t!==skip&&t.d===d&&(t.h===id||t.a===id))return true;return false}
const busy0=(id,d,skip)=>leagueBusy(id,d)||cupBusy(id,d,skip);
// lið spilar helst ekki tvo daga í röð (dagurinn á undan og eftir teljast uppteknir); finnist enginn slíkur dagur innan viku gildir gamla reglan (bara ekki sama dag)
const near=(id,d)=>busy0(id,d-1)||busy0(id,d)||busy0(id,d+1);
const freeDay=(h,a,d0)=>{for(let d=d0;d<=d0+6;d++)if(!near(h,d)&&!near(a,d))return d;let d=d0,k=0;while((busy0(h,d)||busy0(a,d))&&k<6){d++;k++}return d};
const busy=busy0;
function weekdayOn(d,wd){return d+((wd-G.weekday(d)+7)%7)}
function roundDates(start,end,n,wd){const out=[];for(let i=0;i<n;i++){let d=Math.round(start+(end-start)*(n===1?1:i/(n-1)));d=weekdayOn(d,wd);while(out.includes(d)||(G.inBreak&&G.inBreak(d)))d+=7;out.push(d)}return out}

function makeComp(o){ // o: {kind,country,name,eid,clubs,start,end,wd}
 const s=S(),n=o.clubs.length;let N=1;while(N*2<=n)N*=2;
 const pre=n>N?n-N:0,rounds=Math.log2(N)+(pre?1:0);
 const c={id:G.uid(),kind:o.kind,country:o.country||null,name:o.name||'',eid:o.eid||null,size:pre?N*2:N,pre:!!pre,entrants:o.clubs.slice(),alive:o.clubs.slice(),
  rounds:roundDates(o.start,o.end,rounds,o.wd).map(d=>({d,ties:null})),ri:0,done:false,winner:null,season:G.ymd(o.start)[0]};
 // forkeppni: lökustu liðin (neðstu deildir) spila, hin sitja hjá
 if(pre){const sorted=o.clubs.slice().sort((a,b)=>s.clubs[b].tier-s.clubs[a].tier||s.clubs[a].str-s.clubs[b].str);c.preTeams=sorted.slice(0,pre*2)}
 return c;
}
function makeEuro(o){ // o:{eid,clubs,y,groups}
 const y=o.y,wd=o.wd,D=(yy,m,d)=>weekdayOn(G.day(yy,m,d),wd);
 const rounds=[];
 // undankeppni: meistarar minni deilda þurfa að komast í gegnum tveggja leikja einvígi í ágúst
 if(o.groups&&o.qual&&o.qual.length>=2)rounds.push({type:'qual',lab:['Undankeppni','Qualifying round'],dates:[D(y,8,5),D(y,8,12)]});
 if(o.groups)rounds.push({type:'group',dates:[[9,16],[9,30],[10,21],[11,4],[11,25],[12,9]].map(([m,d])=>D(y,m,d))});
 const k=o.groups?y+1:y;
 rounds.push({type:'ko2',left:16,dates:[D(k,2,17),D(k,3,10)]},{type:'ko2',left:8,dates:[D(k,4,7),D(k,4,14)]},{type:'ko2',left:4,dates:[D(k,4,28),D(k,5,5)]},{type:'ko1',left:2,dates:[D(k,5,26)]});
 for(const r of rounds){r.d=r.dates[0];r.ties=null}
 return {id:G.uid(),kind:'euro',eid:o.eid,country:null,name:'',size:o.groups?32:16,pre:false,entrants:o.clubs.slice(),alive:o.clubs.slice(),rounds,ri:0,done:false,winner:null,season:y,qTeams:o.groups&&o.qual&&o.qual.length>=2?o.qual.slice():null};
}
function place(c,h,a,d0){return freeDay(h,a,d0)}
function drawGroups(c,r){
 const s=S(),sorted=c.alive.slice().sort((a,b)=>s.clubs[b].str-s.clubs[a].str),pots=[0,1,2,3].map(i=>G.shuffle(sorted.slice(i*8,i*8+8)));
 // landavernd: lið úr sama landi lenda ekki saman í riðli (reynt að raða, annars eins og áður)
 const groups=Array.from({length:8},()=>[]),cc=id=>s.clubs[id].country;
 for(const pot of pots){const order=G.shuffle(pot.slice()),slot=new Array(8).fill(null);
  const fit=(i)=>{if(i===order.length)return true;const id=order[i];for(const g of G.shuffle([0,1,2,3,4,5,6,7])){if(slot[g]!=null||groups[g].some(x=>cc(x)===cc(id)))continue;slot[g]=id;if(fit(i+1))return true;slot[g]=null}return false};
  if(!fit(0)){slot.fill(null);order.forEach((id,g)=>slot[g]=id)}slot.forEach((id,g)=>groups[g].push(id))}
 r.groups=groups.map(clubs=>({clubs}));r.ties=[];
 const MD=[[0,1,2,3],[0,2,1,3],[3,0,1,2],[1,0,3,2],[2,0,3,1],[0,3,2,1]];
 r.groups.forEach((gr,gi)=>MD.forEach((m,md)=>{for(const [x,y] of [[m[0],m[1]],[m[2],m[3]]]){const h=gr.clubs[x],a=gr.clubs[y];r.ties.push({d:place(c,h,a,r.dates[md]),h,a,hg:null,ag:null,cup:c.id,ri:c.ri,g:gi,md})}}));
}
function drawKO(c,r){
 const s=S();let pairs=[];
 if(c.qual){const W=c.qual.map(q=>q[0]),R=G.shuffle(c.qual.map(q=>q[1]));for(let i=0;i<W.length;i++){let j=i;pairs.push([R[(i+1)%R.length],W[i]])}c.qual=null}
 else{const pool=G.shuffle(c.alive.slice());for(let i=0;i+1<pool.length;i+=2)pairs.push([pool[i],pool[i+1]])}
 r.ties=[];
 pairs.forEach(([x,y],k)=>{
  if(r.type==='ko1'){r.ties.push({d:place(c,x,y,r.dates[0]),h:x,a:y,hg:null,ag:null,cup:c.id,ri:c.ri,neutral:true})}
  else{r.ties.push({d:place(c,x,y,r.dates[0]),h:x,a:y,hg:null,ag:null,cup:c.id,ri:c.ri,leg:1,pair:k});r.ties.push({d:place(c,y,x,r.dates[1]),h:y,a:x,hg:null,ag:null,cup:c.id,ri:c.ri,leg:2,pair:k})}
 });
}
G.groupTable=(c,r,gi)=>{
 const rows=r.groups[gi].clubs.map(id=>({id,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}));const by=Object.fromEntries(rows.map(x=>[x.id,x]));
 for(const t of r.ties)if(t.g===gi&&t.hg!==null){const H=by[t.h],A=by[t.a];H.p++;A.p++;H.gf+=t.hg;H.ga+=t.ag;A.gf+=t.ag;A.ga+=t.hg;if(t.hg>t.ag){H.w++;A.l++;H.pts+=3}else if(t.hg<t.ag){A.w++;H.l++;A.pts+=3}else{H.d++;A.d++;H.pts++;A.pts++}}
 return rows.sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf);
};
function draw(c){
 {const r0=c.rounds[c.ri];if(r0.type==='qual'){const pool=G.shuffle(c.qTeams.slice());r0.ties=[];for(let i=0,k=0;i+1<pool.length;i+=2,k++){const x=pool[i],y=pool[i+1];r0.ties.push({d:place(c,x,y,r0.dates[0]),h:x,a:y,hg:null,ag:null,cup:c.id,ri:c.ri,leg:1,pair:k},{d:place(c,y,x,r0.dates[1]),h:y,a:x,hg:null,ag:null,cup:c.id,ri:c.ri,leg:2,pair:k})}notifyDraw(c,r0);return}
  if(r0.type==='group'){if(S().day<r0.dates[0]-21)return; // dregið í riðla eftir undankeppnina (í lok ágúst)
   drawGroups(c,r0);notifyDraw(c,r0);return}if(r0.type==='ko2'||r0.type==='ko1'){drawKO(c,r0);notifyDraw(c,r0);return}}
 const s=S(),r=c.rounds[c.ri];let pool;
 if(c.ri===0&&c.pre)pool=G.shuffle(c.preTeams.slice());else pool=G.shuffle(c.alive.slice());
 const ties=[];
 for(let i=0;i+1<pool.length;i+=2){let h=pool[i],a=pool[i+1];
  const final=c.size>>c.ri===2;
  if(c.kind==='cup'&&!final&&s.clubs[a].tier>s.clubs[h].tier)[h,a]=[a,h]; // neðri deildar lið fær heimaleik
  let d=freeDay(h,a,r.d);
  ties.push({d,h,a,hg:null,ag:null,cup:c.id,ri:c.ri,neutral:final});
 }
 r.ties=ties;notifyDraw(c,r);
}
function notifyDraw(c,r){
 const s=S(),u=s.user,mine=r.ties.find(t=>t.h===u||t.a===u);if(!mine||G._quietCups)return;
 let body;if(r.type==='group'){const g=r.groups[mine.g];body=(is()?'Riðill ':'Group ')+'ABCDEFGH'[mine.g]+': '+g.clubs.map(id=>s.clubs[id].name).join(', ')}
 else body=`${G.roundName(c,c.ri)}: ${s.clubs[mine.h].name} – ${s.clubs[mine.a].name} · ${G.fmtDate(mine.d,{weekday:'long',day:'numeric',month:'long'})}${mine.leg?((is()?G.pair(' (fyrri leikur)',' (first leg)'):G.pair(' (first leg)',' (fyrri leikur)'))):''}`;
 G.inbox({type:'news',title:((is()?G.pair('Dregið: ','Draw: '):G.pair('Draw: ','Dregið: ')))+G.cupName(c),body});
}
function penWinner(t){const s=S(),sh=G.clubStrength(t.h),sa=G.clubStrength(t.a);const pH=G.clamp(.5+(sh-sa)*.01,.3,.7);
 const hw=G.rand()<pH;let a=G.ri(3,5),b=G.ri(2,a-1);if(G.rand()<.35){a=G.ri(5,8);b=a-1}t.pen=hw?[a,b]:[b,a];return hw?t.h:t.a}
// Evrópufé: fullt fyrir stóru deildirnar, minna fyrir félög í litlum deildum (annars sprakk hagkerfið þar, KR úr €0,9 m. í €15 m. á ári)
function euroMul(id){const c=S().clubs[id],e=G.tierEconomy(c.country,c.tier),r=G.tierEconomy('fra',0);return G.clamp(Math.sqrt(e.tv/r.tv),.22,1)}
function prize(c,t,winnerId){
 const s=S();
 if(c.kind==='euro'){const e=EURO.find(x=>x.id===c.eid);for(const id of [t.h,t.a]){const amt=Math.round((e.prize[0]+(id===winnerId?e.prize[1]:0))*euroMul(id));s.clubs[id].bal+=amt;if(id===s.user)s.clubs[id].tbud+=Math.round(amt*.3)}}
 else{const eco=G.tierEconomy(c.country,0),amt=Math.round(eco.prize*.004*(c.ri+1));s.clubs[winnerId].bal+=amt}
}
G.cupResult=(t,hg,ag)=>{
 const s=S(),c=(s.cups||[]).find(x=>x.id===t.cup);if(!c)return;
 t.hg=hg;t.ag=ag;
 if(t.g!=null||t.leg===1){if(c.kind==='euro'){const e=EURO.find(x=>x.id===c.eid);for(const id of [t.h,t.a]){const amt=Math.round((e.prize[0]*.4+((id===t.h&&hg>ag)||(id===t.a&&ag>hg)?e.prize[1]*.4:0))*euroMul(id));s.clubs[id].bal+=amt;if(id===s.user)s.clubs[id].tbud+=Math.round(amt*.3)}}return}
 let w;
 if(t.leg===2){const r=c.rounds[t.ri],l1=r.ties.find(x=>x.pair===t.pair&&x.leg===1),aH=t.hg+(l1?l1.ag:0),aA=t.ag+(l1?l1.hg:0);t.agg=[aH,aA];w=aH>aA?t.h:aA>aH?t.a:shootOut(c,t)}
 else w=hg>ag?t.h:ag>hg?t.a:shootOut(c,t);
 if(w==null){t.pend=1;return} // vítakeppni notandans bíður (pens.js); úrslitin koma í G.cupSettle
 settle(c,t,w)
};
// vítakeppni: pens.js getur tekið leik notandans að sér, annars ræður teningurinn strax eins og áður
const shootOut=(c,t)=>G.penHold&&G.penHold(c,t)?null:penWinner(t);
G.cupSettle=(t,w)=>{const c=(S().cups||[]).find(x=>x.id===t.cup);if(!c||!t.pend)return;delete t.pend;settle(c,t,w)};
function settle(c,t,w){
 const s=S();t.w=w;
 c.alive=c.alive.filter(id=>id===w||(id!==t.h&&id!==t.a));
 prize(c,t,w);
 if((t.h===s.user||t.a===s.user)&&!G._quietCups){
  if(t.pen)G.inbox({type:'news',title:(is()?G.pair('Vítaspyrnukeppni','Penalty shoot-out'):G.pair('Penalty shoot-out','Vítaspyrnukeppni')),body:((is()?G.pair(`${s.clubs[w].name} vann vítaspyrnukeppnina ${Math.max(...t.pen)}–${Math.min(...t.pen)}.`,`${s.clubs[w].name} won the shoot-out ${Math.max(...t.pen)}–${Math.min(...t.pen)}.`):G.pair(`${s.clubs[w].name} won the shoot-out ${Math.max(...t.pen)}–${Math.min(...t.pen)}.`,`${s.clubs[w].name} vann vítaspyrnukeppnina ${Math.max(...t.pen)}–${Math.min(...t.pen)}.`)))});
  if(w===s.user&&c.po==='grp'&&t.ri===0)G.inbox({type:'news',important:true,title:is()?G.pair('Sæti í 4. deild tryggt!','Promotion secured!'):G.pair('Promotion secured!','Sæti í 4. deild tryggt!'),body:is()?G.pair('Þið leikið í 4. deild á næsta tímabili. Úrslitaleikurinn er um bikarinn og montréttinn.','You will play in the 4. deild next season. The final is for the trophy and the bragging rights.'):G.pair('You will play in the 4. deild next season. The final is for the trophy and the bragging rights.','Þið leikið í 4. deild á næsta tímabili. Úrslitaleikurinn er um bikarinn og montréttinn.')});
  if(w!==s.user&&!(c.kind==='playoff'&&t.ri===c.rounds.length-1))G.inbox({type:'news',title:c.kind==='playoff'?((is()?G.pair('Úr leik í umspilinu','Out of the play-offs'):G.pair('Out of the play-offs','Úr leik í umspilinu'))):((is()?G.pair('Úr leik: ','Knocked out of the '):G.pair('Knocked out of the ','Úr leik: ')))+G.cupName(c),body:(is()?G.pair(`${s.clubs[w].name} sló ykkur út í ${thgf(G.roundName(c,t.ri))}.`,`${s.clubs[w].name} knocked you out in the ${G.roundName(c,t.ri).toLowerCase()}.`):G.pair(`${s.clubs[w].name} knocked you out in the ${G.roundName(c,t.ri).toLowerCase()}.`,`${s.clubs[w].name} sló ykkur út í ${thgf(G.roundName(c,t.ri))}.`))});
 }
}
function advance(c){
 const s=S(),r=c.rounds[c.ri];if(!r.ties||r.ties.some(t=>t.hg===null||t.pend))return;
 if(c.kind==='friendly'){if(c.ri>=c.rounds.length-1)c.done=true;else c.ri++;return} // æfingaleikir (friendly.js): engin umferð á eftir, enginn sigurvegari
 if(r.type==='group'){c.qual=r.groups.map((g,gi)=>G.groupTable(c,r,gi).slice(0,2).map(x=>x.id));c.alive=c.qual.flat();
  const u=s.user;if(r.groups.some(g=>g.clubs.includes(u))&&!G._quietCups)G.inbox({type:'news',title:G.cupName(c),body:c.alive.includes(u)?((is()?G.pair('Þið eruð komin áfram úr riðlinum!','You are through from the group!'):G.pair('You are through from the group!','Þið eruð komin áfram úr riðlinum!'))):((is()?G.pair('Þið eruð úr leik eftir riðlakeppnina.','You are out after the group stage.'):G.pair('You are out after the group stage.','Þið eruð úr leik eftir riðlakeppnina.')))})}
 if(r.type==='qual'){ // tapliðin fara í Evrópudeildina; fyllt upp í 32 lið með sterkustu liðunum þaðan
  const losers=r.ties.filter(t=>t.leg===2).map(t=>t.w===t.h?t.a:t.h),uel=(s.cups||[]).find(x=>x.kind==='euro'&&x.eid==='uel'&&x.season===c.season&&!x.done);
  if(uel){for(const id of losers){if(!uel.alive.includes(id)){uel.alive.push(id);uel.entrants.push(id)}}
   while(c.alive.length<32){const pick=uel.alive.filter(id=>!losers.includes(id)&&id!==s.user).sort((a,b)=>s.clubs[b].str-s.clubs[a].str)[0];if(pick==null)break;uel.alive=uel.alive.filter(x=>x!==pick);uel.entrants=uel.entrants.filter(x=>x!==pick);c.alive.push(pick);c.entrants.push(pick)}
   while(uel.alive.length>32){const drop=uel.alive.filter(id=>id!==s.user).sort((a,b)=>s.clubs[a].str-s.clubs[b].str)[0];uel.alive=uel.alive.filter(x=>x!==drop);uel.entrants=uel.entrants.filter(x=>x!==drop)}}
  if(losers.includes(s.user)&&uel&&!G._quietCups)G.inbox({type:'news',important:true,title:(is()?G.pair('Áfram í Evrópudeildinni','Into the Europa League'):G.pair('Into the Europa League','Áfram í Evrópudeildinni')),body:(is()?G.pair('Þið komust ekki í gegnum undankeppni Meistaradeildarinnar en spilið í riðlakeppni Evrópudeildarinnar.','You did not get through Champions League qualifying, but you will play in the Europa League group stage.'):G.pair('You did not get through Champions League qualifying, but you will play in the Europa League group stage.','Þið komust ekki í gegnum undankeppni Meistaradeildarinnar en spilið í riðlakeppni Evrópudeildarinnar.'))});
 }
 if(c.ri===c.rounds.length-1){c.done=true;c.winner=c.alive[0];const wc=s.clubs[c.winner];
  s.news.unshift({day:s.day,text:c.kind==='playoff'?((is()?G.pair(`${wc.name} vann ${G.cupName(c).toLowerCase()}`,`${wc.name} win the ${G.cupName(c)}`):G.pair(`${wc.name} win the ${G.cupName(c)}`,`${wc.name} vann ${G.cupName(c).toLowerCase()}`))):((is()?G.pair(`${wc.name} vann ${G.cupName(c)}`,`${wc.name} win the ${G.cupName(c)}`):G.pair(`${wc.name} win the ${G.cupName(c)}`,`${wc.name} vann ${G.cupName(c)}`)))});
  if(c.po==='grp'){if(c.rounds[c.ri].ties.some(t=>t.h===s.user||t.a===s.user)&&!G._quietCups){const v=c.winner===s.user;if(v){s.manager.trophies.push('5. deild '+c.season);if(G.achTrophy)G.achTrophy(c)}
   G.inbox({type:'news',important:true,title:v?(is()?G.pair('5. deildarmeistarar!','5. deild champions!'):G.pair('5. deild champions!','5. deildarmeistarar!')):(is()?G.pair('Tap í úrslitaleiknum','Defeat in the final'):G.pair('Defeat in the final','Tap í úrslitaleiknum')),body:v?(is()?G.pair('Bikarinn er kominn í hús og liðið upp um deild. Formaðurinn vill fá að sofa með bikarinn í nótt.','The trophy is home and the team is up. The chairman has asked to sleep with it tonight.'):G.pair('The trophy is home and the team is up. The chairman has asked to sleep with it tonight.','Bikarinn er kominn í hús og liðið upp um deild. Formaðurinn vill fá að sofa með bikarinn í nótt.')):(is()?G.pair(`${wc.name} tók bikarinn, en þið farið samt upp um deild.`,`${wc.name} took the trophy, but you still go up.`):G.pair(`${wc.name} took the trophy, but you still go up.`,`${wc.name} tók bikarinn, en þið farið samt upp um deild.`))})}}
  else if(c.kind==='playoff'&&c.rounds[c.ri].ties.some(t=>t.h===s.user||t.a===s.user)&&!G._quietCups)G.inbox({type:'news',important:true,title:c.winner===s.user?((is()?G.pair('Umspilið unnið!','Play-off won!'):G.pair('Play-off won!','Umspilið unnið!'))):((is()?G.pair('Tap í umspilinu','Play-off defeat'):G.pair('Play-off defeat','Tap í umspilinu'))),body:c.winner===s.user?((is()?G.pair('Leikmennirnir fagna inni í klefa, einhver hefur fundið kampavín og stjórnarformaðurinn grætur.','The players are celebrating in the dressing room, somebody has found champagne and the chairman is in tears.'):G.pair('The players are celebrating in the dressing room, somebody has found champagne and the chairman is in tears.','Leikmennirnir fagna inni í klefa, einhver hefur fundið kampavín og stjórnarformaðurinn grætur.'))):((is()?G.pair(`${wc.name} hafði betur. Undirbúningstímabilið verður langt og þungt.`,`${wc.name} came out on top. It will be a long pre-season.`):G.pair(`${wc.name} came out on top. It will be a long pre-season.`,`${wc.name} hafði betur. Undirbúningstímabilið verður langt og þungt.`)))});
  if(c.winner===s.user&&c.kind!=='playoff'){if(G.achTrophy)G.achTrophy(c);const t=G.cupName(c)+' '+(c.kind==='euro'||!c.country?c.season+'/'+String(c.season+1).slice(2):G.seasonLabel(c.country,c.season));s.manager.trophies.push(t);s.manager.rep=G.clamp(s.manager.rep+(c.kind==='euro'?(c.eid==='ucl'?12:c.eid==='uel'?7:4):3),1,99);wc.conf=Math.min(100,(wc.conf||50)+(c.kind==='euro'?25:12));
   G.inbox({type:'board',important:true,title:(is()?G.pair(`MEISTARAR! ${G.cupName(c)}`,`CHAMPIONS! ${G.cupName(c)}`):G.pair(`CHAMPIONS! ${G.cupName(c)}`,`MEISTARAR! ${G.cupName(c)}`)),body:(is()?G.pair('Bikarinn er ykkar! Stjórnin og stuðningsmennirnir eru í skýjunum.','The trophy is yours! The board and the fans are over the moon.'):G.pair('The trophy is yours! The board and the fans are over the moon.','Bikarinn er ykkar! Stjórnin og stuðningsmennirnir eru í skýjunum.'))});
   if(G.mediaEvent)G.mediaEvent((is()?G.pair(`${wc.name} vinnur ${G.cupName(c)}!`,`${wc.name} win the ${G.cupName(c)}!`):G.pair(`${wc.name} win the ${G.cupName(c)}!`,`${wc.name} vinnur ${G.cupName(c)}!`)),(is()?G.pair('Ótrúlegur dagur fyrir félagið. Bjössi Blástur segist hafa spáð þessu allan tímann.','An incredible day for the club. Bjössi Blástur says he predicted it all along.'):G.pair('An incredible day for the club. Bjössi Blástur says he predicted it all along.','Ótrúlegur dagur fyrir félagið. Bjössi Blástur segist hafa spáð þessu allan tímann.')))}
  return}
 c.ri++;draw(c);
}
// Umspil um sæti í efstu deild (sjá PO_RULES í career.js)
G.makePlayoff=(country,kind,teams,day0,lgs)=>{
 const s=S();s.cups=s.cups||[];const id=G.uid(),L=lgs[0].name;
 const tie=(h,a,d,leg,pair)=>({d,h,a,hg:null,ag:null,cup:id,ri:0,leg,pair});
 let rounds;
 if(kind==='promo'){const [a,b,c2,d4]=teams;
  rounds=[{type:'ko2',left:4,dates:[day0,day0+4],d:day0,lab:['Undanúrslit umspils','Play-off semi-finals'],ties:[tie(d4,a,day0,1,0),tie(a,d4,day0+4,2,0),tie(c2,b,day0,1,1),tie(b,c2,day0+4,2,1)]},
   {type:'ko1',left:2,dates:[day0+9],d:day0+9,lab:['Úrslitaleikur umspils','Play-off final'],ties:null}]}
 else if(kind==='grp'){const [a,b,c2,d4]=teams; // 5. deild: stök undanúrslit á heimavelli sigurvegara riðlanna, úrslitaleikur á hlutlausum velli
  rounds=[{type:'ko1',left:4,dates:[day0],d:day0,lab:['Undanúrslit','Semi-finals'],ties:[tie(a,b,day0),tie(c2,d4,day0)]},{type:'ko1',left:2,dates:[day0+7],d:day0+7,lab:['Úrslitaleikur','Final'],ties:null}]}
 else{const [upper,lower]=teams;
  rounds=[{type:'ko2',left:2,dates:[day0,day0+4],d:day0,lab:['Umspil um sæti','Relegation play-off'],ties:[tie(lower,upper,day0,1,0),tie(upper,lower,day0+4,2,0)]}]}
 const c={id,kind:'playoff',country,name:'',nm:kind==='grp'?['Úrslitakeppni 5. deildar','5. deild play-offs']:[`Umspil um sæti í ${L}`,`${L} play-off`],eid:null,size:teams.length,pre:false,entrants:teams.slice(),alive:teams.slice(),rounds,ri:0,done:false,winner:null,season:G.ymd(day0)[0],po:kind};
 s.cups.push(c);
 const u=s.user;if(teams.includes(u)&&!G._quietCups&&kind==='grp'){const m=rounds[0].ties.find(t=>t.h===u||t.a===u),nh=s.clubs[m.h].name,na=s.clubs[m.a].name,dd=()=>G.fmtDate(m.d,{weekday:'long',day:'numeric',month:'long'}),I=`${nh} – ${na}, ${dd()}. Sigurvegarinn fer upp í 4. deild og leikur til úrslita um 5. deildina.`,E=`${nh} v ${na}, ${dd()}. The winner goes up to the 4. deild and plays the final of the 5. deild.`;
  G.inbox({type:'news',important:true,title:is()?G.pair('Úrslitakeppnin framundan!','Play-offs ahead!'):G.pair('Play-offs ahead!','Úrslitakeppnin framundan!'),body:is()?G.pair(I,E):G.pair(E,I)})}
 else if(teams.includes(u)&&!G._quietCups){const mine=rounds[0].ties.find(t=>t.h===u||t.a===u);
  G.inbox({type:'news',important:true,title:(is()?G.pair('Umspil framundan!','Play-offs ahead!'):G.pair('Play-offs ahead!','Umspil framundan!')),body:((is()?G.pair(`Tímabilinu er ekki lokið: ${G.cupName(c)}. ${G.roundName(c,0)}: ${s.clubs[mine.h].name} – ${s.clubs[mine.a].name}, ${G.fmtDate(mine.d,{weekday:'long',day:'numeric',month:'long'})} (fyrri leikur).`,`The season is not over: ${G.cupName(c)}. ${G.roundName(c,0)}: ${s.clubs[mine.h].name} v ${s.clubs[mine.a].name}, ${G.fmtDate(mine.d,{weekday:'long',day:'numeric',month:'long'})} (first leg).`):G.pair(`The season is not over: ${G.cupName(c)}. ${G.roundName(c,0)}: ${s.clubs[mine.h].name} v ${s.clubs[mine.a].name}, ${G.fmtDate(mine.d,{weekday:'long',day:'numeric',month:'long'})} (first leg).`,`Tímabilinu er ekki lokið: ${G.cupName(c)}. ${G.roundName(c,0)}: ${s.clubs[mine.h].name} – ${s.clubs[mine.a].name}, ${G.fmtDate(mine.d,{weekday:'long',day:'numeric',month:'long'})} (fyrri leikur).`)))})}
 return c;
};
// dagleg keyrsla: tölvuleikir í bikurum dagsins
G.cupsDay=day=>{
 const s=S();if(!s.cups||s.net)return;
 for(const c of s.cups){if(c.done)continue;const r=c.rounds[c.ri];if(r&&!r.ties&&r.type==='group'&&day>=r.dates[0]-21)draw(c);if(!r||!r.ties)continue;
  for(const t of r.ties){if(t.d!==day||t.hg!==null)continue;if(t.h===s.user||t.a===s.user)continue;if(c.kind==='friendly'){t.hg=t.ag=0;continue} // stjórinn er farinn: leiknum aflýst
   const [hg,ag]=G.quickResult(t.h,t.a);G.cupResult(t,hg,ag);G.creditGoals(t.h,hg,ag);G.creditGoals(t.a,ag,hg)}
  advance(c)}
};
G.cupAfterUser=()=>{for(const c of S().cups||[])if(!c.done)advance(c)};
// næsti bikarleikur notandans
G.cupFixtures=(clubId,fromDay)=>{const out=[];for(const c of S().cups||[]){if(c.done)continue;for(const r of c.rounds)for(const t of r.ties||[])if(t.hg===null&&(t.h===clubId||t.a===clubId)&&t.d>=fromDay)out.push(t)}return out};
G.cupOf=t=>(S().cups||[]).find(c=>c.id===t.cup);

// ---- stofnun ----
function domestic(country,startDay,endDay){
 const s=S(),ids=s.leagues.filter(l=>l.country===country).flatMap(l=>l.clubs);
 return makeComp({kind:'cup',country,name:CUPNAME[country]||'Cup',clubs:ids,start:startDay,end:endDay,wd:3});
}
// raunveruleg Evrópulið tímabilið 2025/26 (deildarkeppnin); notað fyrsta árið svo upphafsstaðan sé rétt
const REAL_EURO={
 ucl:{eng:['Liverpool','Arsenal','Manchester City','Chelsea','Newcastle United','Tottenham Hotspur'],esp:['Barcelona','Real Madrid','Atlético Madrid','Athletic Club','Villarreal'],ger:['Bayern München','Bayer Leverkusen','Eintracht Frankfurt','Borussia Dortmund'],ita:['Napoli','Inter','Atalanta','Juventus'],fra:['Paris Saint-Germain','Marseille','Monaco'],den:['FC København'],nor:['Bodø/Glimt']},
 uel:{eng:['Aston Villa','Nottingham Forest'],esp:['Real Betis','Celta Vigo'],ger:['VfB Stuttgart','SC Freiburg'],ita:['Roma','Bologna'],fra:['Lille','Lyon','Nice'],den:['FC Midtjylland'],nor:['Brann'],swe:['Malmö FF']},
 uecl:{eng:['Crystal Palace'],esp:['Rayo Vallecano'],ger:['Mainz 05'],ita:['Fiorentina'],fra:['Strasbourg'],isl:['Breiðablik']}};
const REAL_FULL=['eng','esp','ger','ita','fra'];
function euroEntrants(){
 const s=S(),taken=new Set(),out={};
 if(!s.euroReal&&!s.hist&&s.day<G.day(2026,7,1)){s.euroReal=true;const byName=new Map(s.clubs.map(c=>[c.name,c.id]));
  for(const e of EURO)for(const [cc,names] of Object.entries(REAL_EURO[e.id]))for(const n of names){const id=byName.get(n);if(id!=null)taken.add(id)}
  for(const e of EURO){out[e.id]=[];for(const [cc,n] of Object.entries(e.alloc)){const real=(REAL_EURO[e.id][cc]||[]).map(x=>byName.get(x)).filter(x=>x!=null);out[e.id].push(...real);
   if(REAL_FULL.includes(cc)&&real.length>=n)continue;const lg=s.leagues.find(l=>l.country===cc&&l.tier===0);if(!lg)continue;
   const rows=G.standings(lg),list=(rows.some(r=>r.p>3)?rows.map(r=>r.id):lg.clubs.slice().sort((a,b)=>s.clubs[b].str-s.clubs[a].str)).filter(id=>!taken.has(id)).slice(0,Math.max(0,n-real.length));list.forEach(id=>taken.add(id));out[e.id].push(...list)}}
  return out}
 const order=lg=>{const rows=G.standings(lg);const played=rows.some(r=>r.p>3);return lg.lastTable?lg.lastTable.slice():played?rows.map(r=>r.id):lg.clubs.slice().sort((a,b)=>s.clubs[b].str-s.clubs[a].str)};
 for(const e of EURO){out[e.id]=[];for(const [cc,n] of Object.entries(e.alloc)){const lg=s.leagues.find(l=>l.country===cc&&l.tier===0);if(!lg)continue;
  const list=order(lg).filter(id=>!taken.has(id)).slice(0,n);list.forEach(id=>taken.add(id));out[e.id].push(...list)}}
 return out;
}
function euroComps(y,groups){
 const ent=euroEntrants();const comps=[],s=S();
 // Meistaradeildin: lið úr minni deildum (Norðurlöndin) fara í undankeppni; ef fjöldinn stendur á stöku kemur sterkasta Norðurlandaliðið úr Evrópudeildinni inn
 let qual=null;
 if(groups){qual=ent.ucl.filter(id=>!REAL_FULL.includes(s.clubs[id].country));
  if(qual.length%2){const extra=ent.uel.filter(id=>!REAL_FULL.includes(s.clubs[id].country)).sort((a,b)=>s.clubs[b].str-s.clubs[a].str)[0];if(extra!=null){ent.uel=ent.uel.filter(x=>x!==extra);ent.ucl.push(extra);qual.push(extra)}else qual.pop()}}
 if(groups){const used=new Set(Object.values(ent).flat());for(const e of EURO){if(e.id==='ucl')continue;while(ent[e.id].length<32){
   const c2=s.leagues.filter(l=>l.tier===0).flatMap(l=>l.clubs).filter(id=>!used.has(id)).sort((a,b)=>s.clubs[b].str-s.clubs[a].str)[0];if(c2==null)break;used.add(c2);ent[e.id].push(c2)}}}
 for(const e of EURO){let clubs=ent[e.id];const size=groups?32:16;if(size<clubs.length&&!(groups&&e.id==='ucl')){clubs=clubs.slice().sort((a,b)=>s.clubs[b].str-s.clubs[a].str).slice(0,size)}
  comps.push(makeEuro({eid:e.id,clubs,y,groups,wd:e.wd,qual:e.id==='ucl'?qual:null}))}
 return comps;
}
function catchUp(c){ // umferðir sem eru þegar liðnar (við upphaf leiks)
 const s=S();
 while(!c.done){const r=c.rounds[c.ri];if(!r.ties)draw(c);if(r.d>=s.day)break;
  for(const t of r.ties){if(t.hg!==null)continue;let [hg,ag]=G.quickResult(t.h,t.a);if(t.h===s.user&&hg<=ag)hg=ag+1;if(t.a===s.user&&ag<=hg)ag=hg+1;G.cupResult(t,hg,ag)}
  advance(c)}
}
G.cupsInit=()=>{
 const s=S();if(s.net||s.cups)return;s.cups=[];
 const y=G.ymd(s.day)[0];
 for(const cc of new Set(s.leagues.map(l=>l.country))){const lg=s.leagues.find(l=>l.country===cc&&l.tier===0);const {start,end}=G.seasonDates(cc,lg.season);s.cups.push(domestic(cc,start+20,end-10))}
 // Evrópa: útsláttarhlutinn sem er eftir af tímabilinu (16 lið, feb–maí)
 s.cups.push(...euroComps(y,G.ymd(s.day)[1]>=6)); // byrji leikurinn að hausti: heil keppni með riðlum
 G._quietCups=G._catchup=true;try{for(const c of s.cups)catchUp(c)}finally{G._quietCups=G._catchup=false}
};
// nýtt tímabil í landi: nýr bikar
G.cupsNewSeason=(country,startYear)=>{
 const s=S();if(s.net||!s.cups)return;s.cups=s.cups.filter(c=>!((c.kind==='cup'||c.kind==='playoff')&&c.country===country&&c.done));
 const {start,end}=G.seasonDates(country,startYear);const c=domestic(country,start+20,end-10);s.cups.push(c);draw(c);
};
// aukabikar (t.d. deildabikarinn í áskorunum, sjá scenarios.js); quiet: engin skilaboð um dráttinn
G.addCup=(o,quiet)=>{const s=S();if(s.net||!s.cups)return null;const c=makeComp({kind:'cup',...o});if(o.nm)c.nm=o.nm;if(o.lc)c.lc=1;s.cups.push(c);
 const q=G._quietCups;G._quietCups=quiet||q;try{draw(c)}finally{G._quietCups=q}return c};
// Evrópukeppnir hefjast 1. ágúst ár hvert
G.cupsEuroSeason=()=>{
 const s=S();if(s.net||!s.cups)return;const y=G.ymd(s.day)[0];
 // danskur ferill hefst í júlí: keppnir haustsins eru þá þegar til (cupsInit). Tvöfalt sett ruglaði riðladráttinn og felldi leikinn í lok ágúst
 if(s.cups.some(c=>c.kind==='euro'&&c.season===y&&c.rounds.some(r=>r.type==='group')))return;
 s.cups=s.cups.filter(c=>!(c.kind==='euro'&&c.done));
 const comps=euroComps(y,true);s.cups.push(...comps);for(const c of comps)draw(c);
 const u=s.user,mine=comps.find(c=>c.entrants.includes(u));
 if(mine)G.inbox({type:'board',important:true,title:(is()?G.pair(`Evrópusæti: ${G.cupName(mine)}!`,`You are in the ${G.cupName(mine)}!`):G.pair(`You are in the ${G.cupName(mine)}!`,`Evrópusæti: ${G.cupName(mine)}!`)),body:(is()?G.pair('Evrópuævintýrið hefst í september.','The European adventure starts in September.'):G.pair('The European adventure starts in September.','Evrópuævintýrið hefst í september.'))});
};
})(globalThis.G);
