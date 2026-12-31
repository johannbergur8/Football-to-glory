// Ferillinn: dagatalið, Continue-takkinn, fjármál, þróun leikmanna, stjórn, orðspor og atvinnutilboð.
(function(G){
'use strict';
const S=()=>G.S;
const me=()=>S().user>=0?S().clubs[S().user]:null;

// ---- Leikir notandans ----
G.userFixture=(fromDay=S().day)=>{
 const s=S();if(s.user<0)return null;const lg=G.leagueOf(me());
 let f=lg.fixtures.find(f=>f.hg===null&&(f.h===s.user||f.a===s.user)&&f.d>=fromDay)||null;
 if(G.cupFixtures)for(const t of G.cupFixtures(s.user,fromDay))if(!f||t.d<f.d)f=t;
 return f
};
G.todayUserFixture=()=>{const f=G.userFixture();return f&&f.d===S().day?f:null};

// ---- Einn dagur ----
function simulateDay(){
 const s=S(),day=s.day;
 for(const lg of s.leagues){
  for(const f of lg.fixtures){
   // líka leikir sem lentu í fortíðinni: danska deildin skiptist í tvennt um miðjan mars og í ferlum sem hefjast síðar (Svíþjóð, Ísland)
   // var fyrsta umferðin eftir skiptingu aldrei leikin, svo deildin festist á 2025/26 út ferilinn
   if(f.d>day||f.hg!==null)continue;
   if(f.h===s.user||f.a===s.user)continue;
   const [hg,ag]=G.quickResult(f.h,f.a);G.applyResult(lg,f,hg,ag);G.creditGoals(f.h,hg,ag);G.creditGoals(f.a,ag,hg);
   for(const id of [f.h,f.a])G.matchIncome(s.clubs[id],id===f.h)
  }
 }
 if(G.cupsDay)G.cupsDay(day)
}
G.matchIncome=(club,home)=>{
 if(!home)return 0;const eco=G.tierEconomy(club.country,club.tier),lg=G.leagueOf(club);
 const row=lg.table[club.id]||{},form=(row.form||'').split('').reduce((a,c)=>a+(c==='W'?.03:c==='L'?-.03:0),0);
 let fill=G.clamp(.45+club.rep/250+form+G.rf(-.05,.05),.25,1),att=Math.round(club.cap*fill);if(club._attOverride){att=club._attOverride;delete club._attOverride}
 const inc=Math.round(att*eco.ticket);club.bal+=inc;club._lastGate={att,inc};return inc
};
// ---- Áskoranir vikunnar: smá markmið með verðlaunum í leiknum (traust stjórnar og mórall, aldrei raunverulegt fé) ----
const CH={win:['Win a match this week',{morale:1}],clean:['Keep a clean sheet',{morale:1}],score3:['Score 3 or more goals in a match',{morale:1}],youth:['Give a player aged 21 or under at least 45 minutes',{morale:1}],unbeaten:['Do not lose this week',{morale:1}],comeback:['Win or draw after going behind',{morale:2}]};
function newChallenges(){const s=S(),c=me();if(!c)return;const lg=G.leagueOf(c);
 const has=(s.cups||[]).some(x=>x.rounds.some(r=>(r.ties||[]).some(t=>(t.h===s.user||t.a===s.user)&&!t.fr&&t.d>=s.day&&t.d<s.day+7)))||(lg&&lg.fixtures.some(f=>(f.h===s.user||f.a===s.user)&&f.d>=s.day&&f.d<s.day+7));
 if(!has){s.challenges=null;return}
 const lm=s.lastMatch,ut=lm?(lm.home===s.user?0:1):0,easyY=lm&&(lm.ratings[ut]||[]).some(r=>{const p=s.players.find(q=>q.id===r.id);return p&&p.age<=21&&(r.mins||0)>=45});
 const keys=G.shuffle(Object.keys(CH).filter(k=>!(k==='youth'&&easyY))).slice(0,3);s.challenges={start:s.day,list:keys.map(k=>({k,done:false}))}}
G.challengeText=k=>G.t(CH[k][0]);
G.checkChallenges=(f,m,uT)=>{const s=S(),ch=s.challenges;if(!ch)return;const gf=m.score[uT],ga=m.score[1-uT],c=me();
 const ev=m.events||[],first=ev.find(e=>e.type==='goal'),behind=first&&first.t!==uT;
 const ok={win:gf>ga,clean:ga===0,score3:gf>=3,youth:m.p.some(o=>o.t===uT&&o.pl.age<=21&&(o.mins||0)>=45),unbeaten:gf>=ga,comeback:behind&&gf>=ga};
 for(const x of ch.list){if(x.done||x.k==='unbeaten'||!ok[x.k])continue;x.done=true;const rw=CH[x.k][1];
  if(rw.conf)c.conf=Math.min(100,(c.conf||50)+rw.conf);if(rw.morale)for(const p of G.squad(s.user))p.morale=Math.min(100,(p.morale||70)+rw.morale);
  if(!s.chNew||s.chNew.d!==s.day)s.chNew={d:s.day,k:[]};s.chNew.k.push(x.k)}
 if(gf<ga){const u=ch.list.find(x=>x.k==='unbeaten');if(u)u.failed=true}};
function endChallenges(){const s=S(),ch=s.challenges,c=me();if(!ch||!c)return;const u=ch.list.find(x=>x.k==='unbeaten'&&!x.failed&&!x.done);
 if(u){u.done=true;for(const p of G.squad(s.user))p.morale=Math.min(100,(p.morale||70)+1)}}
function weekly(){
 endChallenges();newChallenges();
 const s=S();
 for(const club of s.clubs){
  const eco=G.tierEconomy(club.country,club.tier),wages=G.clubWages(club.id);
  const tv=Math.round(eco.tv/52),spons=Math.round(eco.tv/52*(.12+Math.pow(club.rep/100,3)*1.4));
  // rekstrarkostnaður (starfsfólk, ferðir, völlur) svo félög safni ekki endalaust fé
  const ops=Math.round(eco.tv*.3/52*(.8+club.rep/250));
  // com: hlutfall af sjónvarpstekjum sem er ákveðið í upphafi ferils (G.newGame): vörusala stórliða (+) eða yfirbygging smáliða (−)
  const com=Math.round((club.com||0)*eco.tv);
  club.bal+=tv+spons+com-wages-ops;
  // tölvulið nota umframfé (aðstaða, laun, unglingastarf) í stað þess að safna því
  if(club.id!==s.user){const cap=eco.tv*.9;if(club.bal>cap)club.bal-=Math.round((club.bal-cap)*.035)}
  if(club.id===s.user){club.fin=club.fin||[];club.fin.unshift({day:s.day,tv,spons:spons+Math.max(0,com),wages,ops:ops+Math.max(0,-com),gate:club._weekGate||0,bal:Math.round(club.bal)});club._weekGate=0;if(club.fin.length>26)club.fin.length=26}
 }
 // ástand leikmanna og meiðsli; liðsandinn leitar hægt aftur í eðlilegt horf
 // staða í deildinni fyrir viku (sýnt sem ▲▼ í töflunni)
 {const ul=me()&&G.leagueOf(me());if(ul){const prev={};G.standings(ul).forEach((r,i)=>prev[r.id]=i+1);ul.rankPrev=prev}}
 for(const p of s.players){if(p.inj>0)p.inj=Math.max(0,p.inj-7);if(p.c===s.user&&p.morale!=null&&!(p.sulk>s.day))p.morale=Math.round(p.morale+(70-p.morale)*.25)}
}
// Öryggisnet: ef hópur notandans verður of fámennur koma strákar upp úr 2. flokki
function minSquad(){
 const s=S(),c=me();if(!c)return;const sq=G.squad(c.id);if(sq.length>=16&&sq.filter(p=>p.pos==='GK').length>=2)return;
 const add=[];let n=sq.length,gk=sq.filter(p=>p.pos==='GK').length;
 while(n<16||gk<2){const pos=gk<2?'GK':G.pick(['DC','DC','DL','DR','DM','MC','MC','ML','MR','AM','ST','ST']);
  const p=G.newPlayer(c.country,pos,G.clamp(Math.round(c.str-14+G.gauss(0,4)),18,80),G.ri(17,19),c.id);
  p.pot=G.clamp(Math.round(G.caOf(p)+8+c.youth*3+Math.abs(G.gauss(0,5))),G.caOf(p)+3,95);
  G.setContract(p,2,Math.max(50,Math.round(G.fairWage(p,c.rep,c)*.4/50)*50));s.players.push(p);add.push(p);n++;if(pos==='GK')gk++}
 G.touch();
 G.inbox({type:'youth',important:true,auto:1,title:G.t('Youth players promoted'),body:G.t('The squad was too small, so the youth coach has promoted: {list}. Sign more players when the window opens.',{list:add.map(p=>p.n+' ('+p.pos+', '+p.age+')').join(', ')})})
}
function daily(){
 minSquad();
 // gamlar fréttir og afrek úreldast: merkt lesin eftir tvær vikur svo bilstöngin festist ekki í gömlu efni
 {const s=S();for(const m of s.inbox)if(!m.read&&!m.action&&(m.type==='press'||m.type==='news'||m.type==='gossip')&&s.day-m.day>14)m.read=true}
 // æfingameiðsli hjá öðrum félögum (notandinn fær sín hér fyrir neðan með skilaboðum)
 {const s=S();if(!s.net)for(const p of s.players)if(p.c>=0&&p.c!==s.user&&!p.inj&&G.rand()<.0004)G.makeInjury(p)}
 {const s=S(),c=s.clubs[s.user];if(c)for(const p of G.squad(c.id)){if(p.inj)continue;
  if(G.rand()<.0004){G.makeInjury(p);G.inbox({type:'injury',title:G.t('{player} is injured',{player:p.n})+': '+G.injName(p),body:G.t('Picked up in training. He will be out for about {days} days.',{days:p.inj})})}
  else if(!p.real&&G.rand()<.0006){const it=G.makeInjury(p,true);G.inbox({type:'injury',pic:it.pic,title:G.t('Strange injury: {player}',{player:p.n}),body:G.injName(p)+'. '+G.t('He will be out for about {days} days.',{days:p.inj})});if(G.media)G.media({kind:'gossip',pic:it.pic,outlet:'Slúðurhornið',author:'Tóti Tvisvar',role:(G.lang==='is'?G.pair('slúðurpenni','gossip columnist'):G.pair('gossip columnist','slúðurpenni')),title:G.t('Strange injury: {player}',{player:p.n}),body:G.injName(p)+'.'})}}}

 const s=S();
 for(const p of s.players){
  if(p.ld)p.ld=p.ld<.06?0:Math.round(p.ld*90)/100;
  if(p.cond<100)p.cond=Math.min(100,Math.round((p.cond+(p.c===s.user&&s.user>=0?G.recover(p,{light:9,hard:5}[(s.clubs[s.user].training||{}).int]||7):10))*10)/10);
  if(p.inj>0&&p.c===s.user&&p.inj<=1){p.inj=0;p.injName=null;G.inbox({type:'news',title:G.t('{player} is fit again',{player:p.n}),body:''})}
 }
}
const hardKnock=(p,it)=>{if(it==='hard'&&!p.inj&&G.rand()<.02){G.makeInjury(p);G.inbox({type:'injury',title:G.t('{player} is injured',{player:p.n})+': '+G.injName(p),body:G.t('Hard training takes its toll. He will be out for about {days} days.',{days:p.inj})})}};
// Þróun leikmanna einu sinni í mánuði
function monthly(){
 const s=S();
 for(const p of s.players){
  const club=p.c>=0?s.clubs[p.c]:null,fac=club?club.fac:1,ca=G.caOf(p);
  if(G.growMonth){ // þróunin sjálf er í ratings.js; hér eru aðeins æfingar notandans
   let focus=null,mul=null;
   if(club&&p.c===s.user){const tr=club.training||{},it=tr.int||'norm',fo=tr.focus||'bal';p.caPrev=ca;focus=TRAIN_FOCUS[(p.plan&&p.plan.f)||fo]||null; // eigin áhersla leikmannsins (aaetlun.js) gengur fyrir áherslu liðsins
    mul={up:(it==='hard'?1.2:it==='light'?.85:1)*(fo==='youth'?(p.age<=21?1.3:.9):1),dn:(fo==='fitness'?.75:1)*(it==='hard'&&p.age>30?1.1:1)};hardKnock(p,it)}
   G.growMonth(p,club,focus,mul);continue}
  let delta=0;
  // ungir vaxa hægt og jafnt í átt að getunni (um 4-8 stig á ári), eldri dala smám saman
  if(p.age<=23)delta=Math.max(0,p.pot-ca)*(.013+fac*.003)*(p.c>=0?[1,.82,.68,.55,.45,.4][s.clubs[p.c].tier]||.4:.6)*(p.c===s.user?(p.st.apps>0?1.15:.8):1)*(p.c===s.user&&G.staffMul?G.staffMul('assistant'):1);
  else if(p.age<=27)delta=G.rf(-.4,.42);
  else if(p.age<=30)delta=G.rf(-.55,.3);
  else if(p.age<=32)delta=G.rf(-.8,.15);
  else delta=G.rf(-1.2,0);
  delta+=G.gauss(0,.4);
  // æfingar hjá liði notandans: áhersla og álag
  let focusK=null;
  if(club&&p.c===s.user){const tr=club.training||{};const it=tr.int||'norm',fo=tr.focus||'bal';
   if(delta>0)delta*=(it==='hard'?1.2:it==='light'?.85:1)*(fo==='youth'?(p.age<=21?1.3:.9):1);
   else delta*=(fo==='fitness'?.75:1)*(it==='hard'&&p.age>30?1.1:1);
   focusK=TRAIN_FOCUS[(p.plan&&p.plan.f)||fo]||null;p.caPrev=ca;
   hardKnock(p,it)}
  if(Math.abs(delta)>=.5)nudge(p,Math.round(delta),focusK)
 }
 // stjórnin metur stöðuna og endurskoðar fjárhagsáætlun (lækkar aldrei launaþakið niður fyrir núverandi laun)
 if(G.planMonth)G.planMonth(); // nýjar stöður í námi (aaetlun.js)
 const c=me();if(c){G.boardReview(false);const w=c.wbud,tb=c.tbud;G.setBudgets(c);c.wbud=Math.max(c.wbud,Math.min(w,G.clubWages(c.id)*1.05));G.applyUserBudget&&G.applyUserBudget(c)}
}
const TRAIN_FOCUS={att:['sho','dri'],def:['def'],pas:['pas'],fitness:['sta','pac']};G.TRAIN_FOCUS=TRAIN_FOCUS;
function nudge(p,steps,focusK){
 const w=G.WEIGHTS[G.POS_GROUP[p.pos]],keys=Object.keys(w).sort((a,b)=>w[b]-w[a]);
 for(let i=0;i<Math.abs(steps);i++){
  const k=steps>0&&focusK&&p.pos!=='GK'&&G.chance(.6)?G.pick(focusK):steps<0&&p.age>29&&G.chance(.5)?'pac':keys[Math.min(keys.length-1,Math.floor(G.rand()*G.rand()*keys.length))];
  p.a[k]=G.clamp(p.a[k]+Math.sign(steps)*(G.chance(.5)?1:0)+Math.sign(steps)*0,1,20);
  if(G.chance(.5))p.a[k]=G.clamp(p.a[k]+Math.sign(steps),1,20)
 }
}
// Unglingar koma upp einu sinni á ári
function makeYouth(club,n){const s=S(),list=[];
 for(let i=0;i<n;i++){
  const pos=G.pick(['GK','DC','DL','DR','DM','MC','ML','MR','AM','ST','ST','MC']);
  const p=G.newPlayer(club.country,pos,G.clamp(Math.round(club.str-22+G.gauss(0,4)),18,70),G.ri(16,17),club.id);
  p.pot=G.youthPot?G.youthPot(p,club):G.clamp(Math.round(G.caOf(p)+8+club.youth*2+Math.abs(G.gauss(0,5))+(G.rand()<.04?G.ri(8,18):0)),G.caOf(p)+5,97);
  G.setContract(p,3,Math.max(50,Math.round(G.fairWage(p,club.rep,club)*.5/50)*50));list.push(p)}
 return list}
// stjörnumat unglings miðað við getustig félagsins (1–5)
G.youthStars=(p,club)=>G.clamp(Math.round((p.pot-(club.str-10))/6)+1,1,5);
const starStr=n=>'★'.repeat(n)+'☆'.repeat(5-n);
// viku fyrir unglingadaginn: unglingaþjálfarinn segir hvernig árgangurinn lítur út
function youthPreview(){const s=S(),c=me();if(!c)return;
 const list=makeYouth(c,G.ri(1,3)+(c.youth>=4?1:0));s.youthNext={season:c.id,list};
 const best=Math.max(...list.map(p=>G.youthStars(p,c))),gem=list.some(p=>p.pot>=c.str+12);
 const q=best>=4?G.t('a strong year'):best>=3?G.t('a decent year'):G.t('a weak year');
 G.inbox({type:'youth',title:G.t('Youth day next week'),body:G.t('Your youth coach: "It looks like {q}. Ready to join the squad: {n}."',{q,n:list.length})+(gem?' '+G.t('"And one of them could be something really special."'):'')})}
function youthIntake(){
 const s=S();
 for(const club of s.clubs){
  let list;
  if(club.id===s.user&&s.youthNext&&s.youthNext.season===club.id){list=s.youthNext.list;s.youthNext=null}else list=makeYouth(club,G.ri(1,club.id===s.user?3:2));
  for(const p of list)s.players.push(p);
  if(club.id===s.user){const gem=list.find(p=>p.pot>=club.str+12);
   G.inbox({type:'youth',important:true,title:gem?G.t('A gem in the youth intake: {player}!',{player:gem.n}):G.t('Youth intake'),
    body:list.map(p=>`${p.n} (${p.pos}, ${p.age}) ${starStr(G.youthStars(p,club))}`).join('\n')+'\n'+G.t('Stars show their potential compared with your squad. Give them minutes and training to grow.')});
   if(gem&&G.media)G.media({kind:'news',pic:'press',outlet:(G.lang==='is'?G.pair('Hliðarlínan','The Touchline'):G.pair('The Touchline','Hliðarlínan')),author:(G.lang==='is'?G.pair('Fréttastofa','Newsdesk'):G.pair('Newsdesk','Fréttastofa')),role:'',title:(G.lang==='is'?G.pair(`Mikið efni hjá ${club.name}`,`Big talent at ${club.name}`):G.pair(`Big talent at ${club.name}`,`Mikið efni hjá ${club.name}`)),body:(G.lang==='is'?G.pair(`${gem.n}, ${gem.age} ára, er sagður eitt mesta efni sem komið hefur upp hjá ${club.name} í langan tíma.`,`${gem.n}, ${gem.age}, is said to be one of the biggest talents to come through at ${club.name} in years.`):G.pair(`${gem.n}, ${gem.age}, is said to be one of the biggest talents to come through at ${club.name} in years.`,`${gem.n}, ${gem.age} ára, er sagður eitt mesta efni sem komið hefur upp hjá ${club.name} í langan tíma.`))})}
 }
 G.touch()
}

// ---- Tímabilaskipti ----
function seasonRollover(lg){
 const s=S(),c=G.country(lg.country),rows=G.standings(lg),n=rows.length;
 const eco=G.tierEconomy(lg.country,lg.tier);
 rows.forEach((r,i)=>{const club=s.clubs[r.id];club.bal+=Math.round(eco.prize*(1-i/n)*.6);if(r.id===s.user)G.endOfSeason(club,i+1,n,lg)});
 lg.lastTable=rows.map(r=>r.id);
 lg.champion=rows[0].id;
 lg.done=true
}
// Upp- og niðurfærsla eins og í alvörunni: umspil í flestum löndum (sjá PO_RULES)
// promo: liðin í sætum p[0]..p[1] í næstefstu deild leika umspil um eitt laust sæti (undanúrslit heima og heiman, úrslitaleikur á hlutlausum velli)
// releg: lið í efstu deild rétt fyrir ofan fallsætin mætir liðinu í sæti d+1 í næstefstu deild heima og heiman
const PO_RULES={eng:{d:2,kind:'promo',p:[3,6]},esp:{d:2,kind:'promo',p:[3,6]},ita:{d:2,kind:'promo',p:[3,6]},ger:{d:2,kind:'releg'},fra:{d:2,kind:'releg'},nor:{d:2,kind:'releg'},swe:{d:2,kind:'releg'},isl:{d:1,kind:'promo',p:[2,5],down:2,since:2023}};
G.PO_RULES=PO_RULES;
// söguleg tímabil: umspilsreglan gildir aðeins frá og með árinu sem hún var tekin upp (áður fóru tvö lið beint upp)
const poRule=(cc,season)=>{const r=PO_RULES[cc];return r&&r.since&&season<r.since?null:r};
// litir í töflu: up, po (umspil upp), rpo (umspil um að halda sæti), down
G.leagueZones=lg=>{
 const s=S(),lgs=s.leagues.filter(l=>l.country===lg.country).sort((a,b)=>a.tier-b.tier),n=lg.clubs.length,z=Array(n).fill('');
 const def=Math.max(2,Math.round(lgs[0].clubs.length/8)),rule=poRule(lg.country,lg.season);
 const upper=lgs.find(l=>l.tier===lg.tier-1),lower=lgs.find(l=>l.tier===lg.tier+1);
 if(upper){const r=lg.tier===1?rule:null;if(r){for(let i=0;i<r.d;i++)z[i]='up';if(r.kind==='promo')for(let i=r.p[0]-1;i<r.p[1];i++)z[i]='po';else z[r.d]='po'}else for(let i=0;i<def;i++)z[i]='up'}
 if(lower){const r=lg.tier===0?rule:null;if(r){
   if(r.kind==='promo'){const k=r.down||r.d+1;for(let i=n-k;i<n;i++)z[i]='down'}else{for(let i=n-r.d;i<n;i++)z[i]='down';z[n-r.d-1]='rpo'}}
  else for(let i=n-def;i<n;i++)z[i]='down'}
 if(lg.grp&&upper)z[0]=z[1]='po'; // riðlar: tvö efstu úr hvorum riðli í úrslitakeppni
 if(lg.tier===0&&!z[0])z[0]='champ';
 return z;
};
function promotions(country){
 const s=S(),lgs=s.leagues.filter(l=>l.country===country).sort((a,b)=>a.tier-b.tier),grp=lgs.filter(l=>l.grp),main=lgs.filter(l=>!l.grp); // grp: riðlar neðstu deildar (5. deild)
 if(!lgs.every(l=>l.done))return;
 const season=lgs[0].season,rule=lgs.length>1&&!s.net?poRule(country,season):null;
 s.po=s.po||{};let po=s.po[country];
 if(!po||po.season!==season){
  // verðlaun reiknuð áður en lið færast milli deilda
  if(G.seasonAwards)G.seasonAwards(lgs);
  if(s.review&&!s.review.seen&&s.awards&&s.awards[0]&&s.awards[0].season===s.review.season)s.review.awards=s.awards[0];
  po=s.po[country]={season};let bid=0;
  if(rule&&G.makePlayoff){
   const top=lgs[0].lastTable,low=lgs[1].lastTable;
   const teams=rule.kind==='promo'?low.slice(rule.p[0]-1,rule.p[1]):[top[top.length-rule.d-1],low[rule.d]];
   const c=G.makePlayoff(country,rule.kind,teams,s.day+2,lgs);po.cup=c.id;po.teams=teams;bid=1}
  // úrslitakeppni 5. deildar: undanúrslit á heimavelli sigurvegara riðlanna, svo úrslitaleikur. Bæði liðin í úrslitaleiknum fara upp.
  if(grp.length===2&&G.makePlayoff&&!s.net){const [a,b]=grp.map(l=>l.lastTable),c=G.makePlayoff(country,'grp',[a[0],b[1],b[0],a[1]],s.day+3,[main[main.length-1],grp[0]]);po.cup5=c.id;po.fin5=[a[0],b[0]];bid=1}
  if(bid)return
 }else if(po.cup||po.cup5){const g=id=>id?(s.cups||[]).find(x=>x.id===id):null,c=g(po.cup),d=g(po.cup5);if(c&&!c.done||d&&!d.done)return;
  if(po.cup){po.winner=c?c.winner:null;po.cup=null}if(po.cup5){const f=d&&d.rounds[1].ties&&d.rounds[1].ties[0];if(f){po.fin5=[f.h,f.a];if(d.winner===f.a)po.fin5.reverse()}po.cup5=null}}
 else if(po.moved)return;
 po.moved=true;
 for(let t=0;t<main.length-1;t++){
  const def=Math.max(2,Math.round(lgs[0].clubs.length/8));
  let up=lgs[t+1].lastTable.slice(0,def),down=lgs[t].lastTable.slice(-def);
  if(t===0&&rule){const top=lgs[0].lastTable,low=lgs[1].lastTable;
   if(rule.kind==='promo'){up=low.slice(0,rule.d).concat(po.winner!=null?[po.winner]:[low[rule.d]]);down=top.slice(-(rule.down||rule.d+1))}
   else{up=low.slice(0,rule.d);down=top.slice(-rule.d);const pu=top[top.length-rule.d-1],pl=low[rule.d];if(po.winner===pl){up.push(pl);down.unshift(pu)}}
   // jafnvægi: jafn mörg upp og niður
   while(up.length>down.length)down.unshift(top[top.length-down.length-1]);while(down.length>up.length)up.push(low.find(id=>!up.includes(id)))}
  lgs[t].clubs=lgs[t].clubs.filter(id=>!down.includes(id)).concat(up);
  lgs[t+1].clubs=lgs[t+1].clubs.filter(id=>!up.includes(id)).concat(down);
  for(const id of up){s.clubs[id].tier=t;if(id===s.user){s._promo=true;if(s.review)s.review.move='up'}if(id===s.user)G.inbox({type:'news',title:G.t('Promoted!'),body:G.t('{club} will play in {league} next season.',{club:s.clubs[id].name,league:lgs[t].name})})}
  for(const id of down){s.clubs[id].tier=t+1;if(id===s.user&&s.review)s.review.move='down';if(id===s.user)G.inbox({type:'news',title:G.t('Relegated'),body:G.t('{club} will play in {league} next season.',{club:s.clubs[id].name,league:lgs[t+1].name})})}
 }
 // 4. og 5. deild: tvö lið upp og tvö niður, og svo er dregið í riðlana að nýju eftir styrkleika
 if(grp.length===2){const L=main[main.length-1],up=(po.fin5||grp.map(l=>l.lastTable[0])).slice(),down=L.lastTable.slice(-up.length),u=s.user;
  L.clubs=L.clubs.filter(id=>!down.includes(id)).concat(up);
  for(const id of up){const c=s.clubs[id];c.tier=L.tier;delete c.grp;if(id===u){s._promo=true;if(s.review)s.review.move='up';G.inbox({type:'news',title:G.t('Promoted!'),body:G.t('{club} will play in {league} next season.',{club:c.name,league:L.name})})}}
  const pot=grp.flatMap(l=>l.clubs).filter(id=>!up.includes(id)).concat(down).sort((a,b)=>G.clubFull(b)-G.clubFull(a));grp.forEach(l=>l.clubs=[]);
  for(let i=0;i<pot.length;i+=2){const f=G.rand()<.5?0:1;[pot[i],pot[i+1]].forEach((id,k)=>{if(id==null)return;const l=grp[k?1-f:f],c=s.clubs[id];l.clubs.push(id);c.tier=l.tier;c.grp=l.grp})}
  if(down.includes(u)){if(s.review)s.review.move='down';G.inbox({type:'news',title:G.t('Relegated'),body:G.t('{club} will play in {league} next season.',{club:s.clubs[u].name,league:grp.find(l=>l.clubs.includes(u)).name})})}
  const mg=grp.find(l=>l.clubs.includes(u));if(mg){const o=mg.clubs.filter(id=>id!==u).map(id=>s.clubs[id].name).join(', ');G.inbox({type:'news',title:G.lang==='is'?G.pair('Dregið í riðla','Group draw'):G.pair('Group draw','Dregið í riðla'),body:G.lang==='is'?G.pair(`${mg.name}. Með ykkur í riðli: ${o}.`,`${mg.name}. In your group: ${o}.`):G.pair(`${mg.name}. In your group: ${o}.`,`${mg.name}. Með ykkur í riðli: ${o}.`)})}
 }
 // eldri ferlar á Íslandi: 5. deild bætist við fyrir neðan þá fjórðu þegar nýtt tímabil hefst
 else if(country==='isl'&&main.length===5&&!s.hist&&!s.net&&s.user>=0&&s.clubs[s.user].country==='isl'&&G.addLeagues){
  const n=G.addLeagues('isl',[5,6],G.ymd(s.day)[0]+1-2026);lgs.push(...n);
  G.inbox({type:'news',important:true,title:G.lang==='is'?G.pair('5. deild er komin í leikinn','The fifth division joins the game'):G.pair('The fifth division joins the game','5. deild er komin í leikinn'),body:G.lang==='is'?G.pair('Sextán lið leika í tveimur riðlum fyrir neðan 4. deildina. Tvö neðstu liðin í 4. deild falla nú þangað.','Sixteen clubs play in two groups below the 4. deild. The bottom two in the 4. deild now go down to it.'):G.pair('Sixteen clubs play in two groups below the 4. deild. The bottom two in the 4. deild now go down to it.','Sextán lið leika í tveimur riðlum fyrir neðan 4. deildina. Tvö neðstu liðin í 4. deild falla nú þangað.')})}
 if(lgs.some(l=>l.clubs.includes(s.user))&&G.achSeason){G.achSeason(s._promo?1:null)}delete s._promo;
 const startYear=G.ymd(s.day)[0]+(G.country(country).season.cross?0:1);
 for(const lg of lgs){
  lg.done=false;
  for(const id of lg.clubs){const club=s.clubs[id];club.str=Math.round(G.clubFull(id));club.rep=G.clamp(Math.round(club.rep*.85+(club.str-30)*1.4*.15),3,99)}
  G.calibrateWages(lg);G.makeFixtures(lg,startYear);if(G.sagaSeason)G.sagaSeason(lg,startYear);
  for(const id of lg.clubs)if(id!==s.user){const c=s.clubs[id];const f=G.bestFormation(c);if(f!==c.formation){c.formation=f;c.roles=null;c.lineup=null}}
 }
 if(G.cupsNewSeason)G.cupsNewSeason(country,startYear);
 for(const id of lgs.flatMap(l=>l.clubs)){const club=s.clubs[id];club.budExtra=0;G.setBudgets(club);if(id===s.user&&G.applyUserBudget)G.applyUserBudget(club);if(id===s.user){const kalt=club.warned||(club.conf??50)<25;G.boardSetup(club);if(kalt){club.conf=45;if(s.cfLog&&s.cfLog[0]){s.cfL=45;s.cfLog[0]={d:s.day,v:0,is:'Nýtt tímabil, en stjórnin man eftir því síðasta',en:'New season, but the board remembers the last one'}}}club.warned=false;const b=G.t('The board expects: {target}. Transfer budget {tb}, wage budget {wb} per week.',{target:G.t(club.target),tb:G.money(club.tbud),wb:G.money(club.wbud)}),ki='\n\nÞú heldur starfinu, en naumlega. Atkvæðin féllu 4–3 og Hallvarður taldi tvisvar. Traustið byrjar lægra en venjulega.',ke='\n\nYou keep your job, but only just. The vote was 4–3 and Hallvarður counted twice. You start with less trust than usual.';G.inbox({type:'board',title:G.t('New season: {season}',{season:G.seasonLabel(country,startYear)}),body:!kalt?b:b+(G.lang==='is'?ki:ke)})}}
 // ferilskrá: leikmenn sem hafa verið hjá þér fá tímabilið skráð (aðrir ekki, til að halda vistuninni lítilli)
 const lab=G.seasonLabel(country,lgs[0].season-(G.country(country).season.cross?1:1));
 for(const p of s.players)if(p.c>=0&&lgs.some(l=>l.clubs.includes(p.c))){
  if(p.c>=0&&(p.c===s.user||p.hx)&&p.st&&p.st.apps>0){p.hx=(p.hx||[]).concat([[lab,s.clubs[p.c].name,p.st.apps,p.st.g,p.st.as,+(p.st.rt/p.st.apps).toFixed(2)]]).slice(-8)}
  p.st={apps:0,g:0,as:0,rt:0}}
}
G.endOfSeason=(club,rank,n,lg)=>{
 const s=S(),m=s.manager,exp=club.expect||Math.ceil(n/2);
 const diff=exp-rank,lvl=club.rep/50,repDiff=(G.vowBase?G.vowBase(club,lg,exp):exp)-rank; // orðsporið miðast við mat stjórnarinnar sjálfrar, ekki loforð stjórans (markmid.js)
 m.rep=G.clamp(Math.round(m.rep+repDiff*1.6*lvl+(rank===1?6*lvl+3:0)),1,99);
 m.seasons.unshift({club:club.name,league:lg.name,season:G.seasonLabel(lg.country,lg.season),rank,of:n});
 if(rank===1)m.trophies.push(lg.name+' '+G.seasonLabel(lg.country,lg.season));
 club.conf=G.clamp(club.conf+diff*6+(rank===1?20:0),0,100);
 G.inbox({type:'board',title:G.t('Season over: {rank} place',{rank:G.ord(rank)}),body:G.t('The board expected place {exp}. Your reputation is now {rep}/100.',{exp,rep:m.rep})+(()=>{const z=(G.leagueZones(lg)||[])[rank-1];return z==='up'?' '+G.t('The team is promoted!'):z==='po'?' '+G.t('The team goes into the promotion play-offs.'):z==='down'?' '+G.t('The team is relegated.'):z==='rpo'?' '+G.t('The team must play a relegation play-off.'):''})()});
 // samantekt tímabilsins sem birtist sem sér skjár áður en haldið er áfram (bikar, lokastaða, verðlaun, mat stjórnar)
 const season=G.seasonLabel(lg.country,lg.season),rows=G.standings(lg).map(r=>({id:r.id,pts:r.pts,p:r.p,gd:r.gf-r.ga}));
 s.review={season,league:lg.name,lid:lg.id,club:club.id,rank,of:n,exp,rep:m.rep,rows,
  trophies:m.trophies.filter(x=>x.endsWith(season)||x.includes(String(lg.season))),day:s.day,seen:false,zone:(G.leagueZones(lg)||[])[rank-1]||''}
};

// ---- Stjórnin ----
G.markJoin=club=>{const s=S(),m=s.manager,lg=G.leagueOf(club);if(!lg)return;const rows=G.standings(lg);m.joinSeason=lg.season;m.joinLg=lg.id;m.joinRank=rows.some(r=>r.p>0)?rows.findIndex(r=>r.id===club.id)+1:0};
G.boardReview=(afterMatch,result)=>{
 const s=S(),club=me();if(!club)return;
 const lg=G.leagueOf(club),rows=G.standings(lg),rank=rows.findIndex(r=>r.id===club.id)+1,row=lg.table[club.id];
 if(afterMatch){club.conf=G.clamp(club.conf+(result>0?2.5:result<0?-2.2:0)*(result<0&&rank>Math.max(club.expect,(s.manager.joinSeason===lg.season&&s.manager.joinRank)||0)+3?1.25:1),0,100);return}
 // sá sem tekur við á miðju tímabili er metinn út frá stöðunni þegar hann tók við, ekki væntingum sem voru þegar brostnar
 const mg=s.manager;let exp=club.expect;if(mg.joinRank&&mg.joinSeason===lg.season&&mg.joinLg===lg.id)exp=Math.max(exp,mg.joinRank);
 // traustið leitar hægt í miðju og síðustu fimm leikir telja (slæm hrina aðeins ef liðið er neðar en vænst var): gott haust dugar ekki fram á vor
 if(row.p>=6){const pt=[...(row.form||'')].reduce((a,x)=>a+(x==='W'?3:x==='D'?1:0),0);club.conf=G.clamp(club.conf+(55-club.conf)*.12+((row.form||'').length>=5?(pt<=3&&rank>exp?-5:pt>=12?2:0):0),0,100)}
 if(row.p>=6){const gap=rank-exp;club.conf=G.clamp(club.conf-Math.max(0,gap-2)*1.6+Math.max(0,-gap)*1.5,0,100)}
 // nýr þjálfari fær tíma: að jafnaði a.m.k. hálft tímabil nema allt sé í rúst
 const games=(lg.clubs.length-1)*2,inCharge=s.day-s.manager.joined;
 // enginn er rekinn án viðvörunar: hún kemur a.m.k. einu mati (mánuði) áður, líka þegar traustið hrynur á lokadegi tímabilsins
 const rek=(club.conf<12&&row.p>=Math.ceil(games*.45)&&inCharge>150)||(club.conf<4&&inCharge>120&&row.p>=8);
 if(rek&&club.warned)G.sack();
 else if((rek||club.conf<25)&&!club.warned){club.warned=true;G.inbox({type:'board',important:true,title:G.t('The board is unhappy'),body:G.t('Results must improve quickly or you will lose your job.')})}
 if(club.conf>40)club.warned=false
};
G.sack=()=>{
 const s=S(),club=me();
 if(G.mediaEvent)G.mediaEvent((G.lang==='is'?G.pair(`${club.name} rekur ${s.manager.name||'þjálfarann'}`,`${club.name} sack ${s.manager.name||'their manager'}`):G.pair(`${club.name} sack ${s.manager.name||'their manager'}`,`${club.name} rekur ${s.manager.name||'þjálfarann'}`)),(G.lang==='is'?G.pair('„Þetta lá í loftinu. Úrslitin voru einfaldlega ekki nógu góð.“','"It was coming. The results simply were not good enough."'):G.pair('"It was coming. The results simply were not good enough."','„Þetta lá í loftinu. Úrslitin voru einfaldlega ekki nógu góð.“')));
 G.inbox({type:'board',title:G.t('You have been sacked'),body:G.t('{club} have decided to end your contract. Look for a new job in the Jobs section.',{club:club.name}),important:true});
 s.manager.rep=Math.max(1,s.manager.rep-6);s.manager.sacked=true;s.manager.seasons.unshift({club:club.name,sacked:true,season:G.fmtDate(s.day,{year:'numeric'})});
 club.vacant=false;s.user=-1;s.manager.club=-1;
 // uppsagnarbréfið er opnað fyrst, ekki eldra mál gamla félagsins
 if(G.UI){const b=s.inbox.find(x=>x.day===s.day&&x.type==='board'&&x.important);G.UI.msg=b?b.id:null}
};

// ---- Störf ----
function vacancies(){
 const s=S();
 // tölvulið reka þjálfara ef illa gengur
 for(const lg of s.leagues){
  const rows=G.standings(lg);if(!rows.length||rows[0].p<8)continue;
  for(const r of rows.slice(-3)){const club=s.clubs[r.id];if(r.id!==s.user&&!club.vacant&&G.rand()<.012){club.vacant=s.day;s.news.unshift({day:s.day,text:G.t('{club} have sacked their manager.',{club:club.name})})}}
 }
 for(const club of s.clubs)if(club.vacant&&s.day-club.vacant>40){club.vacant=false;if(s.manager.applied)delete s.manager.applied[club.id]} // næst þegar starfið losnar má sækja um aftur
 // atvinnutilboð
 const m=s.manager,cur=me();
 // atvinnulaus stjóri á ekki að bíða heilan vetur: ef ekkert starf við hæfi er laust losnar eitt hjá litlu félagi
 if(!cur&&!(m.offers||[]).length&&!s.clubs.some(c=>c.vacant&&c.rep<=m.rep+10&&!(m.applied||{})[c.id])&&G.rand()<.5){
  const pool=s.clubs.filter(c=>!c.vacant&&c.rep<=Math.max(m.rep+8,8)).sort((a,b)=>b.rep-a.rep).slice(0,8),club=pool.length?G.pick(pool):null;
  if(club){club.vacant=s.day;if(m.applied)delete m.applied[club.id];s.news.unshift({day:s.day,text:G.t('{club} have sacked their manager.',{club:club.name})})}}
 // í starfi: önnur félög hafa bara samband ef þú hefur sannað þig (tími í starfi og góður árangur)
 if(cur){
  if(s.day-(m.joined??s.day)<150)return;
  const lg=G.leagueOf(cur),rows=G.standings(lg),pos=rows.findIndex(r=>r.id===cur.id),played=rows[pos]?.p||0;
  const doingWell=(played>=10&&pos<Math.ceil(rows.length*.3))||cur.conf>=75||(m.trophies||[]).length>(m.trophiesAtJoin||0);
  if(!doingWell)return;
 }
 const fits=s.clubs.filter(c=>c.vacant&&c.id!==s.user&&c.rep<=m.rep+14&&c.rep>=m.rep-22&&(!cur||c.rep>cur.rep+3)&&!(m.offers||[]).some(o=>o.club===c.id));
 for(const club of fits){
  const pChance=(m.club<0?.12:.03)*(club.rep<=m.rep+4?1.5:1);
  if(G.rand()<pChance){
   m.offers=m.offers||[];const o={id:G.uid(),club:club.id,day:s.day,until:s.day+14};m.offers.push(o);
   G.inbox({type:'job',offer:o.id,title:G.t('Job offer from {club}',{club:club.name}),body:G.t('{club} ({league}) want you as their new manager.',{club:club.name,league:G.leagueOf(club).name}),action:'job',important:true})
  }
 }
}
G.applyForJob=clubId=>{
 const s=S(),m=s.manager,club=s.clubs[clubId];
 if(!club.vacant)return {ok:false,msg:'This job is no longer available.'};
 m.applied=m.applied||{};if(m.applied[clubId])return {ok:false,msg:'You have already applied.'};m.applied[clubId]=s.day;
 const p=G.clamp(.6-(club.rep-m.rep)/30,0,.9);
 if(G.rand()<p){const o={id:G.uid(),club:clubId,day:s.day,until:s.day+14};m.offers=m.offers||[];m.offers.push(o);G.inbox({type:'job',offer:o.id,title:G.t('Job offer from {club}',{club:club.name}),body:G.t('{club} were impressed by your application.',{club:club.name}),action:'job',important:true});return {ok:true,msg:G.t('{club} have offered you the job!',{club:club.name})}}
 return {ok:true,msg:G.t('{club} chose not to interview you.',{club:club.name})}
};
G.acceptJob=offerId=>{
 const s=S(),m=s.manager,o=(m.offers||[]).find(x=>x.id===offerId);if(!o||s.day>o.until)return {ok:false,msg:'This offer has expired.'};
 const club=s.clubs[o.club];
 if(G.mediaEvent)G.mediaEvent((G.lang==='is'?G.pair(`${m.name||'Nýr þjálfari'} tekur við ${club.name}`,`${m.name||'New manager'} takes charge of ${club.name}`):G.pair(`${m.name||'New manager'} takes charge of ${club.name}`,`${m.name||'Nýr þjálfari'} tekur við ${club.name}`)),(G.lang==='is'?G.pair('„Spennandi ráðning. Nú sjáum við hvort hann ræður við stærra svið.“','"An exciting appointment. Now we find out if he can handle a bigger stage."'):G.pair('"An exciting appointment. Now we find out if he can handle a bigger stage."','„Spennandi ráðning. Nú sjáum við hvort hann ræður við stærra svið.“')));
 if(m.club>=0){m.seasons.unshift({club:s.clubs[m.club].name,left:true,season:G.fmtDate(s.day,{year:'numeric'})})}
 s.user=club.id;m.club=club.id;m.joined=s.day;G.markJoin&&G.markJoin(club);m.trophiesAtJoin=(m.trophies||[]).length;m.sacked=false;club.vacant=false;m.offers=[];
 club.formation=G.bestFormation(club,true);club.roles=null; // nýja liðið fer í kerfið sem hentar hópnum
 G.setBudgets(club);G.boardSetup(club);G.autoLineup(club);
 for(const b of s.bids)if(['pending','countered','accepted'].includes(b.status))b.status='withdrawn';s.talks=[];
 G.inbox({type:'welcome',title:G.t('Welcome to {club}',{club:club.name}),body:G.t('The board expects: {target}. Your transfer budget is {tb} and your wage budget is {wb} per week.',{target:G.t(club.target),tb:G.money(club.tbud),wb:G.money(club.wbud)})});
 return {ok:true,msg:G.t('You are the new manager of {club}.',{club:club.name})}
};

// ---- Dagatal: einn dagur áfram ----
G.dayTick=()=>{
 const s=S();
 if(!s.cups&&!s.net&&G.cupsInit)G.cupsInit();
 if(!s.achMeta&&!s.net&&G.achSeason)G.achSeason(null);
 simulateDay();
 s.day++;
 const [y,mo,d]=G.ymd(s.day),wd=G.weekday(s.day);
 daily();
 if(G.mediaDaily)G.mediaDaily();
 if(wd===1)weekly();
 if(d===1)monthly();
 if(mo===7&&d===1){for(const p of s.players){p.age++;if(G.yearPot)G.yearPot(p)}G.expireContracts(true);G.refillSquads()}
 if(mo===1&&d===2){G.expireContracts();G.refillSquads()} // samningar sem renna út um áramót (Norðurlönd)
 if(mo===3&&d===8)youthPreview();
 if(mo===3&&d===15)youthIntake();
 if(mo===8&&d===1&&G.cupsEuroSeason)G.cupsEuroSeason();
 // gluggar opnast og lokast
 if(s.user>=0){const c=me().country,w=G.windowAt(c,s.day),wy=G.windowAt(c,s.day-1);
  if(w&&!wy)G.inbox({type:'window',w:'o',title:G.t('The transfer window is open'),body:G.t('You can buy and sell players until {date}.',{date:G.fmtDate(w.cl,{day:'numeric',month:'long'})})});
  if(!w&&wy)G.inbox({type:'window',w:'c',title:G.t('The transfer window has closed'),body:(b=>G.lang==='is'?G.pair(b[0],b[1]):G.pair(b[1],b[0]))([['Dagbjört hefur slökkt á faxtækinu, breitt yfir það teppi og beðið um hljóð. Hópurinn er eins og hann er fram að næsta glugga.','Dagbjört has switched off the fax machine, put a blanket over it and asked for silence. The squad is what it is until the next window.'],['Síminn hringir ekki lengur. Dagbjört segir að þetta sé besti dagur ársins. Hópurinn er eins og hann er fram að næsta glugga.','The phone has stopped ringing. Dagbjört says this is the best day of the year. The squad is what it is until the next window.'],['Umboðsmennirnir eru farnir aftur í holurnar sínar. Hópurinn er eins og hann er fram að næsta glugga.','The agents have gone back to their burrows. The squad is what it is until the next window.']][Math.floor(G.rand()*3)])})}
 // samningar að renna út hjá notandanum
 if(s.user>=0&&d===1&&!(G.samAuto&&G.samAuto())){const ut=G.squad(s.user).filter(p=>p.ce-s.day<186&&p.ce-s.day>153||p.ce-s.day<75&&p.ce-s.day>45).sort((a,b)=>G.caOf(b)-G.caOf(a));
   // fleiri en einn: eitt bréf með lista í stað bréfs fyrir hvern
   if(ut.length>1)G.inbox({type:'contract',pids:ut.map(p=>p.id),title:G.t('{n} contracts expire soon',{n:ut.length}),body:G.t('Offer them new contracts or they can leave on a free transfer. The assistant can also take care of it.'),action:'renews'});
   else for(const p of ut)G.inbox({type:'contract',pid:p.id,title:G.t('{player}\'s contract expires soon',{player:p.n}),body:G.t('Offer him a new contract or he can leave on a free transfer.'),action:'renew'})}
 // tímabil búin
 for(const lg of s.leagues){if(!lg.done&&lg.fixtures.length&&lg.fixtures.every(f=>f.hg!==null)&&s.day>Math.max(...lg.fixtures.map(f=>f.d))){if(G.leagueSplit&&G.leagueSplit(lg))continue;seasonRollover(lg)}}
 for(const c of new Set(s.leagues.map(l=>l.country)))promotions(c);
 G.marketDay();if(G.squadRelDay)G.squadRelDay();if(G.staffDay)G.staffDay();if(G.intlDay)G.intlDay();if(G.loansDay)G.loansDay();
 if(wd===3)vacancies();
 if(s.manager.offers)s.manager.offers=s.manager.offers.filter(o=>o.until>=s.day);
 if(s.news.length>80)s.news.length=80
};
// Continue: áfram þar til eitthvað þarfnast athygli
G.continueGame=()=>{
 const s=S();let n=0;const startInbox=s.inbox.length?s.inbox[0].id:0;
 if(s.review&&!s.review.seen)return {stop:'review'};
 if(G.todayUserFixture())return {stop:'match'};
 while(n<120){
  G.dayTick();n++;
  if(s.review&&!s.review.seen)return {stop:'review',days:n};
  if(G.todayUserFixture())return {stop:'match',days:n};
  const fresh=s.inbox.filter(m=>m.id>startInbox&&!m.read);
  if(fresh.some(G.brefStopp||(m=>m.important)))return {stop:'inbox',days:n};
  if(s.user<0&&n>=7)return {stop:'week',days:n}
 }
 return {stop:'limit',days:n}
};

// ---- Eftir leik notandans ----
// ---- Meiðsli: tegundir með raunhæfum tíma ----
const INJ=[
 {en:'Hamstring strain',is:'Tognun aftan í læri',d:[10,28],w:20},{en:'Ankle sprain',is:'Tognaður ökkli',d:[7,21],w:16},
 {en:'Calf strain',is:'Tognun í kálfa',d:[7,21],w:10},{en:'Groin strain',is:'Nárameiðsli',d:[10,30],w:10},
 {en:'Knee bruise',is:'Mar á hné',d:[4,10],w:12},{en:'Dead leg',is:'Lærahögg',d:[3,8],w:10},
 {en:'Concussion',is:'Heilahristingur',d:[7,14],w:5},{en:'Broken nose',is:'Nefbrot',d:[5,14],w:3},
 {en:'Broken toe',is:'Tábrot',d:[14,35],w:4},{en:'Shoulder dislocation',is:'Axlarliður úr lið',d:[21,42],w:3},
 {en:'Knee ligament damage',is:'Liðbandsmeiðsli í hné',d:[42,90],w:3},{en:'Torn cruciate ligament',is:'Slitið krossband',d:[180,270],w:1},
 {en:'Broken leg',is:'Fótbrot',d:[90,150],w:1}
];
// Furðuleg meiðsli utan vallar (aðeins skáldaðir leikmenn)
const ODD=[
 {en:'Fell off an electric scooter on the way to training',is:'Datt af rafskútu á leiðinni á æfingu',d:[5,18],pic:'scooter'},
 {en:'Burned his hand at a barbecue',is:'Brenndi sig á hendi við grillið',d:[3,8],pic:'bbq'},
 {en:'Slipped in the shower after a gym session',is:'Rann í sturtunni eftir lyftingaæfingu',d:[4,12],pic:'shower'},
 {en:'Sprained an ankle dancing at karaoke',is:'Tognaði á ökkla við að dansa á karókí',d:[7,16],pic:'karaoke'},
 {en:'Pulled a back muscle carrying a sofa for his sister',is:'Tognaði í baki við að bera sófa fyrir systur sína',d:[6,14],pic:'sofa'},
 {en:'Got bitten by the neighbour\'s dog',is:'Hundur nágrannans beit hann',d:[3,7],pic:'dog'},
 {en:'Hurt his neck celebrating a goal in a video game',is:'Meiddist í hálsi við að fagna marki í tölvuleik',d:[2,6],pic:'game'},
 {en:'Twisted his knee getting out of a hot tub',is:'Sneri sig á hné við að stíga upp úr heita pottinum',d:[7,20],pic:'hottub'},
 {en:'Stubbed his toe on the team bus',is:'Rak tána í sætisfót í liðsrútunni',d:[2,5],pic:'bus'},
 {en:'Strained a muscle at a trampoline park with his kids',is:'Tognaði á trampólíngarði með krökkunum',d:[5,12],pic:'trampoline'}
];
G.makeInjury=(p,odd)=>{
 let it;if(odd)it=G.pick(ODD);else{let r=G.rand()*G.sum(INJ.map(x=>x.w));it=INJ.find(x=>(r-=x.w)<0)||INJ[0]}
 p.inj=G.ri(it.d[0],it.d[1]);p.injName={en:it.en,is:it.is};return it
};
G.injName=p=>p.injName?(G.lang==='is'?G.pair(p.injName.is,p.injName.en):G.pair(p.injName.en,p.injName.is)):'';

G.finishUserMatch=(f,m)=>{
 const s=S(),lg=G.leagueOf(me()),[hg,ag]=m.score;
 if(f.cup){G.cupResult(f,hg,ag);G.cupAfterUser()}else G.applyResult(lg,f,hg,ag);
 const uT=f.h===s.user?0:1,res=uT===0?hg-ag:ag-hg;
 if(m&&m.p)G.checkChallenges(f,m,uT);
 if(f.pcDig&&res<0){const c=me();for(const p of G.squad(s.user))p.morale=Math.max(0,(p.morale||70)-6);c.conf=Math.max(0,(c.conf||50)-2);
  {const V=[['Your words came back to bite you','After the digs at the press conference, the loss hits harder. Morale and board trust drop.'],['The press have a field day','The papers print your pre-match quotes next to the final score. The dressing room is quiet and the board is not amused.'],['Big talk, small result','Your confident words before kick-off are now a meme. The players are sheepish and the chairman sighs.'],['Eating your words','A fan sends you a cake shaped like your press-conference quote. Morale and board trust drop.']],k=G.pickNew?G.pickNew(V):V[G.ri(0,V.length-1)];
  G.inbox({type:'news',title:G.t(k[0]),body:(()=>{const q=f.pcSaid,b=G.t(k[1]);if(!q)return b;const o=G.lang==='is'?k[1]:(G.dict[k[1]]||k[1]),sc=uT?ag+'–'+hg:hg+'–'+ag;return G.lang==='is'?G.pair(`${q.is} ${sc}.\n\n${b}`,`${q.en} ${sc}.\n\n${o}`):G.pair(`${q.en} ${sc}.\n\n${b}`,`${q.is} ${sc}.\n\n${o}`)})()})}}
 // tölfræði leikmanna
 for(const o of m.p){
  const p=o.pl;if(o.mins<1)continue;
  p.st.apps++;p.st.g+=o.g;p.st.as+=o.as;p.st.rt+=m.rate(o);
  p.cond=Math.round(G.clamp(o.e,30,100));p.ld=(p.ld||0)+Math.min(1,o.mins/90);
  if(o.injured){G.makeInjury(p);if(p.c===s.user)G.inbox({type:'injury',title:G.t('{player} is injured',{player:p.n})+': '+G.injName(p),body:G.t('He will be out for about {days} days.',{days:p.inj})})}
  if(o.sentOff){p.ban=o.yc>=2?1:G.ri(1,3);if(p.c===s.user)G.inbox({type:'news',title:G.t('{player} is suspended',{player:p.n}),body:G.t('Red card: banned for {n} match(es).',{n:G.lang==='is'?p.ban+(p.ban===1?' leik':' leiki'):p.ban}).replace('1 match(es)','1 match').replace('match(es)','matches')})}
  if(p.c===s.user)p.morale=G.clamp(p.morale+(res>0?4:res<0?-3:0)+(m.rate(o)>7.2?2:m.rate(o)<6?-2:0),0,100)
 }
 // bönn telja niður hjá þeim sem spiluðu ekki
 for(const p of G.squad(s.user))if(p.ban>0&&!m.p.some(o=>o.pl===p)){p.ban--;if(!p.ban)p.disc=0}
 for(const id of [f.h,f.a]){const other=id===s.user?null:id;if(other!==null)for(const p of G.squad(other))if(p.ban>0)p.ban--}
 const inc=G.matchIncome(s.clubs[f.h],true);if(f.h===s.user)me()._weekGate=(me()._weekGate||0)+inc;
 // orðspor þjálfara
 const lvl=me().rep/50,opp=s.clubs[uT?f.h:f.a],upset=(opp.str-me().str)/10;
 s.manager.rep=G.clamp(s.manager.rep+(res>0?.25+Math.max(0,upset)*.3:res<0?-.2:0)*lvl,1,99);
 G.boardReview(true,res);
 if(G.mediaAfterMatch){G.mediaAfterMatch(f,m);G.bribeAfterMatch(m)}if(G.funnyAfterMatch)G.funnyAfterMatch(f,m);if(G.rivalAfterMatch)G.rivalAfterMatch(f,m);if(G.achAfterMatch)G.achAfterMatch(f,m);
 s.lastMatch={f:{...f},score:[hg,ag],stats:m.st,events:m.events.filter(e=>['goal','card','sub','injury'].includes(e.type)).map(e=>({...e})),ratings:[m.ratings(0),m.ratings(1)],home:f.h,away:f.a,xg:[m.st[0].xg,m.st[1].xg],shots:m.events.filter(e=>e.type==='shot').map(e=>[e.min,e.t,Math.round((e.xg||0)*1000)/1000])};
 G.autoLineupIfNeeded();G.save()
};
G.autoLineupIfNeeded=()=>{const c=me();if(!c)return;if(c.autoXI){G.autoLineup(c);return}if(!G.validLineup(c))G.fillLineup(c)};
// ---- Leikjaálag: því fleiri leikir á tveimur vikum, því hægar jafna menn sig (ld = leikir undanfarið, dofnar um 10% á dag)
G.recover=(p,base)=>base*(1-.5*G.clamp(((p.ld||0)-1.2)/1.6,0,1))*(p.age>=32?.85:1);
G.clubGames=(club,from)=>{const s=S(),lg=G.leagueOf(club),mine=x=>x.h===club.id||x.a===club.id;
 return [...(lg?lg.fixtures:[]),...(s.cups||[]).flatMap(c=>(c.rounds||[]).flatMap(r=>r.ties||[])),...(s.cups||[]).flatMap(c=>c.fixtures||[])].filter(x=>x&&x.hg!=null&&x.d>=from&&x.d<s.day&&mine(x)).map(x=>x.d).sort((a,b)=>a-b)};
// mótherjinn er jafn þreyttur og leikjaplan hans segir til um: sömu reglur og hjá þér
G.prepareOpponent=club=>{
 if(!S().net){const days=G.clubGames(club,S().day-16);if(days.length&&club.lineup){const v={cond:100,ld:0,age:26};let d=days[0];
  const go=n=>{for(let i=0;i<n;i++){v.ld*=.9;v.cond=Math.min(100,v.cond+G.recover(v,7))}};
  for(const x of days){go(x-d);d=x;v.cond-=19;v.ld+=.92}go(S().day-d);
  for(const id of club.lineup.xi){const p=id&&S().players.find(q=>q.id===id);if(p&&p.pos!=='GK'){p.cond=Math.min(p.cond??100,Math.round(v.cond));p.ld=Math.max(p.ld||0,v.ld)}}}}
 G.autoLineup(club)};
})(globalThis.G=globalThis.G||{});
