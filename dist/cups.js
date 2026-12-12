// Bikarkeppnir: bikar í hverju landi og þrjár Evrópukeppnir (útsláttur, einn leikur, vítaspyrnukeppni ef jafnt).
(function(G){
'use strict';
const S=()=>G.S,is=()=>G.lang==='is';
const CUPNAME={eng:'FA Cup',esp:'Copa del Rey',ger:'DFB-Pokal',fra:'Coupe de France',ita:'Coppa Italia',nor:'NM i fotball',swe:'Svenska Cupen',den:'Pokalturneringen',isl:'Mjólkurbikarinn'};
const EURO=[
 {id:'ucl',is:'Meistaradeild Evrópu',en:'Champions League',wd:2,alloc:{eng:5,esp:5,ger:5,ita:5,fra:5,den:2,nor:2,swe:2,isl:1},prize:[2.8e6,1.6e6]},
 {id:'uel',is:'Evrópudeildin',en:'Europa League',wd:4,alloc:{eng:4,esp:4,ger:4,ita:4,fra:4,den:3,nor:3,swe:4,isl:2},prize:[9e5,6e5]},
 {id:'uecl',is:'Sambandsdeildin',en:'Conference League',wd:4,alloc:{eng:3,esp:3,ger:3,ita:3,fra:3,den:5,nor:5,swe:4,isl:3},prize:[4e5,3e5]}
];
G.cupName=c=>c.kind==='euro'?(is()?EURO.find(e=>e.id===c.eid).is:EURO.find(e=>e.id===c.eid).en):c.name;
G.roundName=(c,ri)=>{const left=c.size>>ri;if(left===2)return is()?'Úrslitaleikur':'Final';if(left===4)return is()?'Undanúrslit':'Semi-finals';if(left===8)return is()?'8-liða úrslit':'Quarter-finals';if(left===16)return is()?'16-liða úrslit':'Round of 16';
 if(c.pre&&ri===0)return is()?'Forkeppni':'Preliminary round';return is()?`${ri+1-(c.pre?1:0)}. umferð`:`Round ${ri+1-(c.pre?1:0)}`};

function leagueBusy(id,d){const s=S(),c=s.clubs[id],lg=G.leagueOf(c);return lg&&lg.fixtures.some(f=>f.d===d&&(f.h===id||f.a===id))}
function cupBusy(id,d,skip){for(const c of S().cups||[])for(const r of c.rounds)for(const t of r.ties||[])if(t!==skip&&t.d===d&&(t.h===id||t.a===id))return true;return false}
const busy=(id,d,skip)=>leagueBusy(id,d)||cupBusy(id,d,skip);
function weekdayOn(d,wd){return d+((wd-G.weekday(d)+7)%7)}
function roundDates(start,end,n,wd){const out=[];for(let i=0;i<n;i++){let d=Math.round(start+(end-start)*(n===1?1:i/(n-1)));d=weekdayOn(d,wd);while(out.includes(d))d+=7;out.push(d)}return out}

function makeComp(o){ // o: {kind,country,name,eid,clubs,start,end,wd}
 const s=S(),n=o.clubs.length;let N=1;while(N*2<=n)N*=2;
 const pre=n>N?n-N:0,rounds=Math.log2(N)+(pre?1:0);
 const c={id:G.uid(),kind:o.kind,country:o.country||null,name:o.name||'',eid:o.eid||null,size:pre?N*2:N,pre:!!pre,entrants:o.clubs.slice(),alive:o.clubs.slice(),
  rounds:roundDates(o.start,o.end,rounds,o.wd).map(d=>({d,ties:null})),ri:0,done:false,winner:null,season:G.ymd(o.start)[0]};
 // forkeppni: lökustu liðin (neðstu deildir) spila, hin sitja hjá
 if(pre){const sorted=o.clubs.slice().sort((a,b)=>s.clubs[b].tier-s.clubs[a].tier||s.clubs[a].str-s.clubs[b].str);c.preTeams=sorted.slice(0,pre*2)}
 return c;
}
function draw(c){
 const s=S(),r=c.rounds[c.ri];let pool;
 if(c.ri===0&&c.pre)pool=G.shuffle(c.preTeams.slice());else pool=G.shuffle(c.alive.slice());
 const ties=[];
 for(let i=0;i+1<pool.length;i+=2){let h=pool[i],a=pool[i+1];
  const final=c.size>>c.ri===2;
  if(c.kind==='cup'&&!final&&s.clubs[a].tier>s.clubs[h].tier)[h,a]=[a,h]; // neðri deildar lið fær heimaleik
  let d=r.d;let k=0;while((busy(h,d)||busy(a,d))&&k<6){d++;k++}
  ties.push({d,h,a,hg:null,ag:null,cup:c.id,ri:c.ri,neutral:final});
 }
 r.ties=ties;
 const u=s.user;const mine=ties.find(t=>t.h===u||t.a===u);
 if(mine&&!G._quietCups)G.inbox({type:'news',title:(is()?'Dregið í ':'Draw: ')+G.cupName(c),body:`${G.roundName(c,c.ri)}: ${s.clubs[mine.h].name} – ${s.clubs[mine.a].name} · ${G.fmtDate(mine.d,{weekday:'long',day:'numeric',month:'long'})}`});
}
function penWinner(t){const s=S(),sh=G.clubStrength(t.h),sa=G.clubStrength(t.a);const pH=G.clamp(.5+(sh-sa)*.01,.3,.7);
 const hw=G.rand()<pH;let a=G.ri(3,5),b=G.ri(2,a-1);if(G.rand()<.35){a=G.ri(5,8);b=a-1}t.pen=hw?[a,b]:[b,a];return hw?t.h:t.a}
function prize(c,t,winnerId){
 const s=S();
 if(c.kind==='euro'){const e=EURO.find(x=>x.id===c.eid);for(const id of [t.h,t.a]){const amt=e.prize[0]+(id===winnerId?e.prize[1]:0);s.clubs[id].bal+=amt;if(id===s.user)s.clubs[id].tbud+=Math.round(amt*.3)}}
 else{const eco=G.tierEconomy(c.country,0),amt=Math.round(eco.prize*.004*(c.ri+1));s.clubs[winnerId].bal+=amt}
}
G.cupResult=(t,hg,ag)=>{
 const s=S(),c=(s.cups||[]).find(x=>x.id===t.cup);if(!c)return;
 t.hg=hg;t.ag=ag;const w=hg>ag?t.h:ag>hg?t.a:penWinner(t);t.w=w;
 c.alive=c.alive.filter(id=>id===w||(id!==t.h&&id!==t.a));
 prize(c,t,w);
 if((t.h===s.user||t.a===s.user)&&!G._quietCups){
  if(t.pen)G.inbox({type:'news',title:is()?'Vítaspyrnukeppni':'Penalty shoot-out',body:(is()?`${s.clubs[w].name} vann vítaspyrnukeppnina ${Math.max(...t.pen)}–${Math.min(...t.pen)}.`:`${s.clubs[w].name} won the shoot-out ${Math.max(...t.pen)}–${Math.min(...t.pen)}.`)});
  if(w!==s.user)G.inbox({type:'news',title:(is()?'Úr leik í ':'Knocked out of the ')+G.cupName(c),body:is()?`${s.clubs[w].name} sló ykkur út í ${G.roundName(c,t.ri).toLowerCase()}.`:`${s.clubs[w].name} knocked you out in the ${G.roundName(c,t.ri).toLowerCase()}.`});
 }
};
function advance(c){
 const s=S(),r=c.rounds[c.ri];if(!r.ties||r.ties.some(t=>t.hg===null))return;
 if(c.ri===c.rounds.length-1){c.done=true;c.winner=c.alive[0];const wc=s.clubs[c.winner];
  s.news.unshift({day:s.day,text:(is()?`${wc.name} vann ${G.cupName(c)}`:`${wc.name} win the ${G.cupName(c)}`)});
  if(c.winner===s.user){const t=G.cupName(c)+' '+c.season;s.manager.trophies.push(t);s.manager.rep=G.clamp(s.manager.rep+(c.kind==='euro'?(c.eid==='ucl'?12:c.eid==='uel'?7:4):3),1,99);wc.conf=Math.min(100,(wc.conf||50)+(c.kind==='euro'?25:12));
   G.inbox({type:'board',important:true,title:is()?`MEISTARAR! ${G.cupName(c)}`:`CHAMPIONS! ${G.cupName(c)}`,body:is()?'Bikarinn er ykkar! Stjórnin og stuðningsmennirnir eru í skýjunum.':'The trophy is yours! The board and the fans are over the moon.'});
   if(G.mediaEvent)G.mediaEvent(is()?`${wc.name} vinnur ${G.cupName(c)}!`:`${wc.name} win the ${G.cupName(c)}!`,is()?'Ótrúlegur dagur fyrir félagið. Bjössi Blástur segist hafa spáð þessu allan tímann.':'An incredible day for the club. Bjössi Blástur says he predicted it all along.')}
  return}
 c.ri++;draw(c);
}
// dagleg keyrsla: tölvuleikir í bikurum dagsins
G.cupsDay=day=>{
 const s=S();if(!s.cups||s.net)return;
 for(const c of s.cups){if(c.done)continue;const r=c.rounds[c.ri];if(!r||!r.ties)continue;
  for(const t of r.ties){if(t.d!==day||t.hg!==null)continue;if(t.h===s.user||t.a===s.user)continue;
   const [hg,ag]=G.quickResult(t.h,t.a);G.cupResult(t,hg,ag);G.creditGoals(t.h,hg);G.creditGoals(t.a,ag)}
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
function euroEntrants(){
 const s=S(),taken=new Set(),out={};
 const order=lg=>{const rows=G.standings(lg);const played=rows.some(r=>r.p>3);return lg.lastTable&&!played?lg.lastTable.slice():played?rows.map(r=>r.id):lg.clubs.slice().sort((a,b)=>s.clubs[b].str-s.clubs[a].str)};
 for(const e of EURO){out[e.id]=[];for(const [cc,n] of Object.entries(e.alloc)){const lg=s.leagues.find(l=>l.country===cc&&l.tier===0);if(!lg)continue;
  const list=order(lg).filter(id=>!taken.has(id)).slice(0,n);list.forEach(id=>taken.add(id));out[e.id].push(...list)}}
 return out;
}
function euroComps(startDay,endDay,size){
 const ent=euroEntrants();const comps=[];
 for(const e of EURO){let clubs=ent[e.id];if(size<clubs.length){const s=S();clubs=clubs.slice().sort((a,b)=>s.clubs[b].str-s.clubs[a].str).slice(0,size)}
  comps.push(makeComp({kind:'euro',eid:e.id,clubs,start:startDay,end:endDay,wd:e.wd}))}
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
 s.cups.push(...euroComps(Math.max(s.day+30,G.day(y,2,17)),G.day(y,5,27),16));
 G._quietCups=true;try{for(const c of s.cups)catchUp(c)}finally{G._quietCups=false}
};
// nýtt tímabil í landi: nýr bikar
G.cupsNewSeason=(country,startYear)=>{
 const s=S();if(s.net||!s.cups)return;s.cups=s.cups.filter(c=>!(c.kind==='cup'&&c.country===country&&c.done));
 const {start,end}=G.seasonDates(country,startYear);const c=domestic(country,start+20,end-10);s.cups.push(c);draw(c);
};
// Evrópukeppnir hefjast 1. ágúst ár hvert
G.cupsEuroSeason=()=>{
 const s=S();if(s.net||!s.cups)return;const y=G.ymd(s.day)[0];
 s.cups=s.cups.filter(c=>!(c.kind==='euro'&&c.done));
 const comps=euroComps(G.day(y,9,16),G.day(y+1,5,26),32);s.cups.push(...comps);for(const c of comps)draw(c);
 const u=s.user,mine=comps.find(c=>c.entrants.includes(u));
 if(mine)G.inbox({type:'board',important:true,title:is()?`Þið eruð í ${G.cupName(mine)}!`:`You are in the ${G.cupName(mine)}!`,body:is()?'Evrópuævintýrið hefst í september.':'The European adventure starts in September.'});
};
})(globalThis.G);
