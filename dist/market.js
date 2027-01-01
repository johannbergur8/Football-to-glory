// Leikmannamarkaður: gluggar, tilboð, svör félaga, samningaviðræður og félagaskipti milli tölvuliða.
(function(G){
'use strict';
const S=()=>G.S;
// ---- Gluggar ----
G.windowAt=(country,day)=>{
 const [y]=G.ymd(day),c=G.country(country);
 for(const yy of [y-1,y])for(const w of c.windows){const o=G.day(yy,...w.open);let cl=G.day(yy,...w.close);if(cl<o)cl=G.day(yy+1,...w.close);if(day>=o&&day<=cl)return {...w,o,cl}}
 return null
};
G.nextWindow=(country,day)=>{
 const [y]=G.ymd(day),c=G.country(country),list=[];
 for(const yy of [y,y+1])for(const w of c.windows){const o=G.day(yy,...w.open);let cl=G.day(yy,...w.close);if(cl<o)cl=G.day(yy+1,...w.close);if(o>day)list.push({...w,o,cl})}
 return list.sort((a,b)=>a.o-b.o)[0]
};
G.userWindow=()=>S().user<0?null:G.windowAt(S().clubs[S().user].country,S().day);

// ---- Hvað vill félag fá fyrir leikmann ----
G.squadRank=p=>{const sq=G.squad(p.c).map(x=>[x.id,G.caOf(x)]).sort((a,b)=>b[1]-a[1]);return sq.findIndex(x=>x[0]===p.id)+1};
G.asking=(p,buyer)=>{
 // miðað við virði án samningsafsláttar (annars mátti kaupa ódýrt og selja strax dýrt eftir nýjan samning)
 const v=G.value(p,null,true),rank=G.squadRank(p),seller=S().clubs[p.c];
 let f=rank<=3?1.75:rank<=11?1.35:rank<=16?1.1:.95;
 if(p.age>=31)f*=.88;if(p.listed)f*=.85;
 const yrs=(p.ce-S().day)/365;f*=yrs<.5?.62:yrs<1?.8:yrs<2?.92:1;
 if(buyer&&seller&&buyer.country===seller.country&&buyer.tier===seller.tier)f*=1.12;
 return Math.round(v*f/1e4)*1e4||1e4
};
// Yngri en 16 ára skipta ekki um félag: hvorki keyptir, seldir, lánaðir né látnir fara
G.ofUngur=p=>p.age<16;
G.ungtSvar=p=>G.lang==='is'?G.pair(`${p.n} er yngri en 16 ára og skiptir ekki um félag.`,`${p.n} is under 16 and cannot change clubs.`):G.pair(`${p.n} is under 16 and cannot change clubs.`,`${p.n} er yngri en 16 ára og skiptir ekki um félag.`);
G.notForSale=(p,buyer)=>{if(G.ofUngur(p))return true;const seller=S().clubs[p.c];return G.squadRank(p)<=2&&seller.rep>buyer.rep+8&&!p.listed};

// ---- Hvað vill leikmaðurinn í laun og hvort hann vill koma ----
G.ROLES=[['Star',1.25],['Key',1.1],['Regular',1],['Rotation',.85],['Backup',.72],['Prospect',.6]];
G.expectedRole=(p,club)=>{
 const rank=G.squad(club.id).filter(x=>x.id!==p.id).map(x=>G.caOf(x)).filter(c=>c>G.caOf(p)).length+1;
 return rank<=2?'Star':rank<=6?'Key':rank<=11?'Regular':rank<=16?'Rotation':p.age<=20?'Prospect':'Backup'
};
G.interest=(p,club)=>{ // 0 vill alls ekki .. 1 mjög spenntur
 const cur=p.c>=0?S().clubs[p.c]:null,repGap=club.rep-(cur?cur.rep:Math.max(5,G.caOf(p)-30));
 // góðir leikmenn vilja ekki fara í mun veikari deild/lið (eldri leikmenn eru aðeins sveigjanlegri)
 const drop=Math.max(0,G.caOf(p)-club.str-8)/28*(p.age>=32?.6:1);
 return G.clamp(.55+repGap/40-drop,0,1)
};
// markaðslaun: það sem lið á getustigi leikmannsins myndi borga honum (í deild sem passar við getuna)
G.marketWage=p=>{const ca=G.caOf(p),s=S();let best=null,bd=1e9;
 for(const lg of s.leagues){const e=G.tierEconomy(lg.country,lg.tier),d=Math.abs(e.caMean+6-ca);if(d<bd){bd=d;best=lg}}
 const v=G.value(p),rep=G.clamp(Math.round((ca-30)*1.4),5,99),wf=best&&best.wf||1;return (300+Math.max(v*.0017,150000*Math.exp((ca-86)/8.5)))*(.75+rep/200)*wf};
G.launaR=x=>x<1000?Math.max(10,Math.round(x/10)*10):Math.round(x/50)*50;
G.wageDemand=(p,club)=>{
 const base=G.fairWage(p,club.rep),i=G.interest(p,club),cur=p.c>=0?p.wage:0;
 // leikmaður sem fer niður um deild vill samt fá nálægt því sem hann fengi annars staðar
 const mk=G.caOf(p)>club.str+6?G.marketWage(p)*(.8+.2*(1-i)):0;
 return G.launaR(Math.max(base*(1.35-.5*i),cur*1.08,mk))
};

// ---- Tilboð notandans ----
G.makeBid=(playerId,fee)=>{
 const s=S(),p=s.players.find(x=>x.id===playerId),me=s.clubs[s.user];
 if(!p||p.c===s.user)return {ok:false,msg:'Invalid player'};
 if(p.c<0)return G.startTalks(p,0);
 if(G.ofUngur(p))return {ok:false,msg:G.ungtSvar(p)};
 if(!G.userWindow())return {ok:false,msg:'The transfer window is closed.'};
 if(fee>me.tbud)return {ok:false,msg:'That is more than your transfer budget.'};
 if(G.interest(p,me)<.12)return {ok:false,msg:G.t('{player} is not interested in joining {club}.',{player:p.n,club:me.name})};
 if(s.bids.some(b=>b.pid===p.id&&b.buyer===s.user&&['pending','countered','talks'].includes(b.status)))return {ok:false,msg:'You already have an active offer for this player.'};
 const b={id:G.uid(),pid:p.id,buyer:s.user,seller:p.c,fee,status:'pending',day:s.day,due:s.day+G.ri(1,3),dir:'out'};
 s.bids.push(b);return {ok:true,msg:'Offer sent. You will get an answer within a few days.',bid:b}
};
function acceptBid(b,p,seller){const st=G.startTalks(p,b.fee);
 if(!st.ok){b.status='collapsed';G.inbox({type:'bid',bid:b.id,title:G.t('{player} does not want to join',{player:p.n}),body:G.t('{club} accepted your offer, but {player} is not interested in joining. The deal is off.',{club:seller.name,player:p.n})});return false}
 b.status='accepted';b.contract=st.talks;return true}
function respondToUserBid(b){
 const s=S(),p=s.players.find(x=>x.id===b.pid),me=s.clubs[s.user],seller=s.clubs[b.seller];
 if(!p||p.c!==b.seller){b.status='withdrawn';return}
 const ask=G.asking(p,me);
 if(G.notForSale(p,me)&&b.fee<ask*1.6){b.status='rejected';G.inbox({type:'bid',bid:b.id,title:G.t('{club} reject your offer for {player}',{club:seller.name,player:p.n}),body:G.t('{player} is not for sale. He is one of their most important players.',{player:p.n})});return}
 if(b.fee>=ask){if(!acceptBid(b,p,seller))return;G.inbox({type:'bid',bid:b.id,title:G.t('{club} accept your offer for {player}',{club:seller.name,player:p.n}),body:G.t('Agree personal terms with {player} to complete the transfer.',{player:p.n}),action:'talks'});return}
 if(b.fee>=ask*.72){b.status='countered';b.counter=ask;G.inbox({type:'bid',bid:b.id,title:G.t('{club} want more for {player}',{club:seller.name,player:p.n}),body:G.t('They would accept {fee}.',{fee:G.money(ask)}),action:'counter'});return}
 b.status='rejected';G.inbox({type:'bid',bid:b.id,title:G.t('{club} reject your offer for {player}',{club:seller.name,player:p.n}),body:G.t('The offer was far below their valuation.')+' '+G.t('They value him at around {lo}–{hi}.',{lo:G.money(Math.round(ask*.9/1e4)*1e4),hi:G.money(Math.round(ask*1.1/1e4)*1e4)})})
}
G.rebid=(bidId,fee)=>{
 const s=S(),b=s.bids.find(x=>x.id===bidId);if(!b||b.status!=='countered')return {ok:false,msg:'This offer is closed.'};
 const p=s.players.find(x=>x.id===b.pid),me=s.clubs[s.user],seller=s.clubs[b.seller];
 if(!p||p.c!==b.seller){b.status='withdrawn';return {ok:false,msg:'This offer is closed.'}}
 if(!G.userWindow())return {ok:false,msg:'The transfer window is closed.'};
 if(fee>me.tbud)return {ok:false,msg:'That is more than your transfer budget.'};
 b.min=b.min??Math.round(b.counter*G.rf(.86,.96));b.rounds=(b.rounds||0)+1;b.log=b.log||[];
 const you=G.t('You offered {fee}.',{fee:G.money(fee)});
 if(fee>=b.min){b.fee=fee;if(!acceptBid(b,p,seller))return {ok:true,done:true,msg:G.t('{club} accepted your offer, but {player} is not interested in joining. The deal is off.',{club:seller.name,player:p.n})};const him=G.t('{club}: "Deal. You can now talk to the player."',{club:seller.name});b.log.push({you,him});
  G.inbox({type:'bid',bid:b.id,title:G.t('{club} accept your offer for {player}',{club:seller.name,player:p.n}),body:G.t('Agree personal terms with {player} to complete the transfer.',{player:p.n}),action:'talks'});return {ok:true,done:true,accepted:true,msg:him}}
 if(b.rounds>=4||fee<b.counter*.6){b.status='rejected';const him=G.t('{club} have ended the talks.',{club:seller.name});b.log.push({you,him});return {ok:true,done:true,msg:him}}
 const gap=b.counter-fee,give=fee>=b.min*.9?G.rf(.35,.55):G.rf(.1,.25);
 b.counter=Math.max(b.min,Math.round((b.counter-gap*give)/1e4)*1e4);
 const him=G.t('{club}: "Not enough. We would accept {fee}."',{club:seller.name,fee:G.money(b.counter)})+(b.rounds>=3?' '+G.t('(last chance)'):'');
 b.log.push({you,him});return {ok:true,msg:him}
};
G.acceptCounter=bidId=>{const b=S().bids.find(x=>x.id===bidId);if(!b||b.status!=='countered')return {ok:false};if(b.counter>S().clubs[S().user].tbud)return {ok:false,msg:'That is more than your transfer budget.'};b.fee=b.counter;b.status='pending';b.due=S().day+1;return {ok:true,msg:'Offer sent.'}};

// ---- Samningaviðræður (kaup, frjáls leikmaður eða framlenging) ----
G.startTalks=(p,fee,renew=false)=>{
 const s=S(),me=s.clubs[s.user];
 const i=G.interest(p,me);
 if(!renew&&i<.12)return {ok:false,msg:G.t('{player} is not interested in joining {club}.',{player:p.n,club:me.name})};
 const talks={id:G.uid(),pid:p.id,fee,renew,demand:G.wageDemand(p,me)*(renew?(.9+(70-p.morale)/200):1),years:p.age>=31?1:p.age>=28?2:3,role:G.expectedRole(p,me),rounds:0,status:'open'};
 // framlenging: enginn biður um launalækkun nema hann sé kominn á aldur, og rúmlega þrítugur maður tvöfaldar ekki launin sín
 if(renew&&p.wage>0){const a=p.age;talks.demand=G.clamp(talks.demand,p.wage*(a<=23?1.08:a<=28?1.04:a<=31?1:a<=33?.92:.85),Math.max(60,p.wage*(a>=31?1.25:1.9)))}
 talks.demand=G.launaR(talks.demand);
 talks.min=Math.round(talks.demand*G.rf(.84,.95));talks.log=[];
 s.talks=s.talks||[];s.talks=s.talks.filter(t=>t.pid!==p.id);s.talks.push(talks);
 return {ok:true,talks,msg:G.t('{player} is open to talks.',{player:p.n})}
};
G.offerContract=(talksId,wage,years,role)=>{
 const s=S(),tk=(s.talks||[]).find(t=>t.id===talksId);if(!tk||tk.status!=='open')return {ok:false,msg:'These talks are over.'};
 const p=s.players.find(x=>x.id===tk.pid),me=s.clubs[s.user];
 if(tk.min==null){tk.min=Math.round(tk.demand*.9);tk.log=[]}
 const R=Object.fromEntries(G.ROLES),roleF=R[role]/R[tk.role];
 const scale=Math.min(1.25,Math.max(.8,1/roleF))*(p.age>=30?(years>=2?.95:1.05):(years>=4?1.03:1));
 const ask=G.launaR(tk.demand*scale),floor=Math.min(ask,G.launaR(tk.min*scale));
 if(!tk.renew&&p.c>=0&&p.c!==s.user&&!G.userWindow()){tk.status='failed';const b0=s.bids.find(x=>x.pid===p.id&&x.buyer===s.user&&x.status==='accepted');if(b0)b0.status='collapsed';return {ok:false,done:true,msg:G.t('The transfer window is closed. The deal is off.')}}
 const projected=G.clubWages(s.user)+wage-(tk.renew?p.wage:0);
 if(projected>me.wbud*1.0001&&!tk.renew)return {ok:false,msg:G.t('This would take you over your wage budget ({wb}/week).',{wb:G.money(me.wbud)})};
 tk.rounds++;
 const you=G.t('You offered {wage} per week ({years} years, {role}).',{wage:G.money(wage),years,role:G.t(role)});
 if(wage>=floor){
  tk.status='done';
  if(tk.renew){G.setContract(p,years,wage);p.morale=Math.min(100,p.morale+8);G.inbox({type:'news',title:G.t('{player} signs a new contract',{player:p.n}),body:G.t('{years} years at {wage} per week.',{years,wage:G.money(wage)})});return {ok:true,done:true,msg:G.t('{player} has signed a new contract.',{player:p.n})}}
  G.completeTransfer(p,s.user,tk.fee,wage,years);
  const b=s.bids.find(x=>x.pid===p.id&&x.buyer===s.user&&x.status==='accepted');if(b)b.status='done';
  return {ok:true,done:true,msg:G.t('{player} has signed for {club}!',{player:p.n,club:me.name})}
 }
 if(tk.rounds>=5||wage<floor*.55){
  tk.status='failed';const b=s.bids.find(x=>x.pid===p.id&&x.buyer===s.user&&x.status==='accepted');if(b)b.status='collapsed';
  tk.log.push({you,him:G.t('{player} has ended the talks.',{player:p.n})});
  return {ok:false,done:true,msg:G.t('{player} has ended the talks.',{player:p.n})}
 }
 // hann gefur eftir og færir sig nær tilboðinu þínu, en aldrei niður fyrir lágmarkið sitt
 const gap=ask-wage,close=wage>=floor*.85,give=close?G.rf(.35,.55):G.rf(.1,.25);
 const nextAsk=Math.max(floor,G.launaR(ask-gap*give));
 tk.demand=nextAsk/scale;
 const him=(close?G.t('{player} is close to agreeing. He can accept {wage} per week.',{player:p.n,wage:G.money(nextAsk)})
  :G.t('{player} thinks the offer is too low. He could come down to {wage} per week.',{player:p.n,wage:G.money(nextAsk)}))+(tk.rounds>=4?' '+G.t('(last chance)'):'');
 tk.log.push({you,him});
 return {ok:false,msg:him,ask:nextAsk}
};

G.completeTransfer=(p,toId,fee,wage,years)=>{
 const s=S(),from=p.c>=0?s.clubs[p.c]:null,to=s.clubs[toId];
 if(G.mediaUnveil&&toId===s.user){G.mediaUnveil(p,to,fee)}
 else if(G.mediaEvent&&p.c===s.user&&fee>0){const buy=false,low=fee<G.value(p)*.92;G.mediaEvent(buy?((G.lang==='is'?G.pair(`${to.name} kaupa ${p.n}`,`${to.name} sign ${p.n}`):G.pair(`${to.name} sign ${p.n}`,`${to.name} kaupa ${p.n}`))):((G.lang==='is'?G.pair(`${p.n} seldur til ${to.name}`,`${p.n} sold to ${to.name}`):G.pair(`${p.n} sold to ${to.name}`,`${p.n} seldur til ${to.name}`))),G.lang==='is'?(buy?(fee>0?`Kaupverðið er sagt vera ${G.money(fee)}. „Spennandi leikmaður, en verðið er hátt,“ segir sérfræðingurinn.`:'„Frítt? Þetta gæti orðið kaup ársins.“'):`„${G.money(fee)} fyrir ${G.nm(p.n,'þf')}? ${low?'Var formaðurinn með lokuð augun þegar hann skrifaði undir?':'Það er gott verð fyrir félagið.'}“`):(buy?(fee>0?`The fee is said to be ${G.money(fee)}. "Exciting player, but that is a big fee."`:'"A free transfer? Could be the signing of the year."'):`"${G.money(fee)} for ${p.n}? ${low?'Did the chairman sign it with his eyes closed?':'That is good business.'}"`),null,'signing')}
 if(from){from.bal+=fee;from.tbud+=Math.round(fee*.5);if(from.lineup){from.lineup.xi=from.lineup.xi.map(x=>x===p.id?null:x);from.lineup.bench=from.lineup.bench.filter(x=>x!==p.id)}}
 to.bal-=fee;to.tbud=Math.max(0,to.tbud-fee);p.boughtFee=fee;p.boughtDay=s.day;
 p.c=toId;p.listed=false;G.touch();G.setContract(p,years,wage);p.morale=Math.min(100,(p.morale||70)+10);p.st={apps:0,g:0,as:0,rt:0};
 const msg={day:s.day,pid:p.id,name:p.n,from:from?from.id:-1,to:toId,fee};s.history.unshift(msg);if(s.history.length>400)s.history=s.history.filter((h,i)=>i<300||h.to===s.user||h.from===s.user).slice(0,600); // þín eigin félagaskipti týnast ekki í hafinu
 if(toId===s.user||(from&&from.id===s.user)){
  G.inbox({type:'news',title:G.t('{player} joins {club}',{player:p.n,club:to.name}),body:(from?G.t('From {club}',{club:from.name})+' · ':'')+(fee?G.t('Fee {fee}',{fee:G.money(fee)}):G.t('Free transfer'))});
  if(from&&from.id===s.user&&s.clubs[s.user].lineup)G.fillLineup(s.clubs[s.user])
 }
};

// ---- Tilboð tölvuliða í leikmenn notandans ----
function aiBidsForUser(){
 const s=S(),me=s.clubs[s.user];
 if(!G.userWindow())return;
 const mine=G.squad(s.user);
 if(s.lastInBid!=null&&s.day-s.lastInBid<6)return; // í mesta lagi um eitt tilboð á viku
 for(const p of mine){
  if(G.ofUngur(p))continue;
  const v=G.value(p),interestRate=(p.listed?.025:.0009)*(G.caOf(p)>me.str?1.6:1)*(p.nfs?.15:1);
  if(G.rand()>interestRate)continue;
  if(p.loan||s.bids.some(b=>b.pid===p.id&&b.dir==='in'&&['pending','countered'].includes(b.status)))continue;
  const buyers=s.clubs.filter(c=>c.id!==s.user&&c.tbud>=v*.7&&c.rep>=me.rep-12&&c.str<=G.caOf(p)+6);
  if(!buyers.length)continue;
  // nýkeyptur leikmaður: önnur félög vita hvað hann kostaði og bjóða ekki mikið meira fyrstu sex mánuðina
  const cap=p.boughtDay!=null&&s.day-p.boughtDay<183?Math.max(1e4,(p.boughtFee||0)*1.1):Infinity;
  const buyer=G.pick(buyers),fee=Math.round(Math.min(buyer.tbud,v*G.rf(.72,1.12),cap)/1e4)*1e4;
  const b={id:G.uid(),pid:p.id,buyer:buyer.id,seller:s.user,fee,max:Math.round(Math.min(buyer.tbud,v*G.rf(1.05,1.45),cap*1.05)/1e4)*1e4,status:'pending',day:s.day,due:s.day+5,dir:'in'};
  s.bids.push(b);s.lastInBid=s.day;p.suitor=buyer.id;p.suitorDay=s.day;
  G.inbox({type:'offer',bid:b.id,title:G.t('{club} make an offer for {player}',{club:buyer.name,player:p.n}),body:G.t('They offer {fee}. His market value is {value}.',{fee:G.money(fee),value:G.money(v)}),action:'incoming'})
 }
}
G.answerIncoming=(bidId,answer,ask)=>{
 const s=S(),b=s.bids.find(x=>x.id===bidId);if(!b||b.dir!=='in'||!['pending','countered'].includes(b.status))return {ok:false,msg:'This offer is no longer open.'};
 const p=s.players.find(x=>x.id===b.pid),buyer=s.clubs[b.buyer];
 if(!p||p.c!==s.user){b.status='withdrawn';return {ok:false,msg:'This offer is no longer open.'}}
 if(!b.star&&!G.windowAt(s.clubs[s.user].country,s.day))return {ok:false,msg:'The transfer window is closed.'}; // b.star: glugginn hjá kaupandanum ræður (ambition.js)
 if(answer==='reject'){b.status='rejected';const keen=G.interest(p,buyer)>.7;p.morale=Math.max(0,p.morale-(keen?8:3));if(keen&&G.playerReaction&&G.rand()<.6)G.playerReaction(p,'reject');return {ok:true,msg:G.t('You rejected the offer from {club}.',{club:buyer.name})}}
 if(answer==='counter'){
  b.log=b.log||[];b.rounds=(b.rounds||0)+1;const you=G.t('You asked for {fee}.',{fee:G.money(ask)});
  if(ask<=b.max){b.fee=ask;b.status='agreed';b.log.push({you,him:G.t('{club}: "Agreed."',{club:buyer.name})})}
  else if(ask<=b.max*1.35&&b.rounds<4){
   const raise=Math.round((b.fee+(b.max-b.fee)*G.rf(.45,.8))/1e4)*1e4;b.fee=Math.max(b.fee,Math.min(b.max,raise));b.status='pending';b.due=s.day+14;
   const him=G.t('{club}: "That is too much. We can offer {fee}."',{club:buyer.name,fee:G.money(b.fee)});b.log.push({you,him});return {ok:true,open:true,msg:him}
  }else{b.status='rejected';const him=G.t('{club} will not pay that much and have walked away.',{club:buyer.name});b.log.push({you,him});return {ok:true,msg:him}}
 }
 if(answer==='accept'||b.status==='agreed'){
  if(G.interest(p,buyer)<.25){b.status='collapsed';return {ok:true,msg:G.t('{player} did not want to join {club}.',{player:p.n,club:buyer.name})}}
  G.completeTransfer(p,buyer.id,b.fee,G.fairWage(p,buyer.rep),p.age>=30?2:G.ri(3,5));b.status='done';
  return {ok:true,msg:G.t('{player} has been sold to {club} for {fee}.',{player:p.n,club:buyer.name,fee:G.money(b.fee)})}
 }
 return {ok:false}
};

// ---- Félagaskipti milli tölvuliða og samningalausir ----
function aiTransfers(){
 const s=S(),pool=s.players;
 for(const lg of s.leagues){
  if(!G.windowAt(lg.country,s.day))continue;
  for(let tries=0;tries<2;tries++){
   if(G.rand()>.5)continue;
   const buyer=s.clubs[G.pick(lg.clubs)];if(buyer.id===s.user||buyer.bal<0)continue;
   const sq=G.squad(buyer.id);if(sq.length>=27)continue;
   const groups=['GK','DF','MF','FW'],need=groups.map(g=>[g,G.avg(sq.filter(p=>G.POS_GROUP[p.pos]===g).map(p=>G.caOf(p)).sort((a,b)=>b-a).slice(0,g==='GK'?1:3))]).sort((a,b)=>a[1]-b[1])[0];
   let best=null,bv=-1e9;
   for(let k=0;k<400;k++){
    const p=pool[Math.floor(G.rand()*pool.length)];
    if(p.loan||p.c===buyer.id||p.c===s.user||G.POS_GROUP[p.pos]!==need[0]||p.age>31||!reachable(p,buyer))continue;
    const ca=G.caOf(p);if(ca<need[1]-1||ca>need[1]+10)continue;
    const fee=p.c<0?0:G.asking(p,buyer)*.85;if(fee>buyer.tbud)continue;
    if(p.c>=0&&(G.notForSale(p,buyer)||G.interest(p,buyer)<.35))continue;
    const sc=ca-need[1]-fee/Math.max(1,buyer.tbud)*4+(30-p.age)*.1+(p.age<=22?Math.min(6,(p.pot-ca)*.2):0);if(sc>bv){bv=sc;best=[p,fee]}
   }
   if(best){const [p,fee]=best;G.completeTransfer(p,buyer.id,Math.round(fee/1e4)*1e4,G.fairWage(p,buyer.rep,buyer),G.ri(2,4));
    s.news.unshift({day:s.day,text:G.t('{player} joins {club}',{player:p.n,club:buyer.name})+(fee?' · '+G.money(fee):'')})}
  }
 }
}
// Samningar renna út: tölvulið framlengja oftast, aðrir fara á frjálsa sölu
G.expireContracts=(summer)=>{
 const s=S(),farnir=[],haettir=[];
 for(const p of s.players){
  if(p.c<0||p.loan||p.ce>s.day||G.sumarLand&&G.sumarLand(s.clubs[p.c])===!!summer)continue; // á miðju tímabili rennur enginn samningur út
  if(G.ofUngur(p)){G.setContract(p,2,G.fairWage(p,s.clubs[p.c].rep));continue}
  if(p.c===s.user){farnir.push(p);p.c=-1;p.wage=0;G.touch();continue}
  const rk=G.squadRank(p),keep=rk<=18&&p.age<34&&G.rand()<(rk<=5?.93:.75); // félög missa bestu mennina sína sjaldan frítt
  if(keep)G.setContract(p,G.ri(1,3),G.fairWage(p,s.clubs[p.c].rep));else{p.c=-1;p.wage=0;G.touch()}
 }
 // tölvulið grisja of stóra hópa á sumrin (annars stækka hóparnir endalaust með unglingum)
 for(const c of s.clubs){if(c.id===s.user||(G.sumarLand?G.sumarLand(c)===!!summer:!summer))continue;const sq=G.squad(c.id).filter(p=>!p.loan);if(sq.length<=27)continue;
  const gk=sq.filter(p=>p.pos==='GK').length;
  const cut=sq.map(p=>[p,G.caOf(p)-(p.age<=21?Math.max(0,p.pot-G.caOf(p))*.4:0)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]).filter(p=>!G.ofUngur(p)&&!(p.pos==='GK'&&gk<=3)).slice(0,sq.length-26);
  for(const p of cut){p.c=-1;p.wage=0;if(c.lineup){c.lineup.xi=c.lineup.xi.map(x=>x===p.id?null:x);c.lineup.bench=c.lineup.bench.filter(x=>x!==p.id)}}G.touch()}
 // gamlir leikmenn leggja skóna á hilluna
 for(const p of s.players){
  const lok=p.c>=0&&(G.sumarLand?G.sumarLand(s.clubs[p.c])!==!!summer:!!summer);
  if(lok&&p.age>=35&&G.rand()<(p.age-34)*.25||p.c<0&&p.age>=33&&G.rand()<.4){
   p.retired=true;if(s.user>=0&&p.c===s.user)haettir.push(p)
  }
 }
 // eitt bréf um alla sem fara, ekki eitt á mann
 if(farnir.length||haettir.length){const nf=A=>A.map(p=>`${p.n} (${p.pos}, ${p.age})`).join(', '),n=farnir.length+haettir.length,is=G.lang==='is',one=farnir[0]||haettir[0];
  if(n===1)G.inbox({type:'news',pid:one.id,title:G.t(farnir.length?'{player} has left the club':'{player} retires',{player:one.n}),body:G.t(farnir.length?'His contract expired.':'He has decided to end his career.')});
  else{const I=`${farnir.length?'Samningar runnu út: '+nf(farnir)+'.':''}${farnir.length&&haettir.length?'\n\n':''}${haettir.length?'Lögðu skóna á hilluna: '+nf(haettir)+'.':''}`,E=`${farnir.length?'Contracts expired: '+nf(farnir)+'.':''}${farnir.length&&haettir.length?'\n\n':''}${haettir.length?'Retired: '+nf(haettir)+'.':''}`,ti=n%10===1&&n!==11?`${n} leikmaður farinn frá félaginu`:`${n} leikmenn farnir frá félaginu`,te=`${n} players have left the club`;G.inbox({type:'news',important:true,title:is?G.pair(ti,te):G.pair(te,ti),body:is?G.pair(I,E):G.pair(E,I)})}}
 // samningslausir sem enginn vill
 for(const p of s.players)if(p.c<0&&!p.retired&&!(p.real&&p.age<20)&&G.rand()<(p.real?.12:p.age>=29?.45:.25))p.retired=true;
 s.players=s.players.filter(p=>!p.retired);G.touch()
};
// Fylla upp í hópa tölvuliða
G.refillSquads=()=>{
 const s=S();
 for(const club of s.clubs){
  if(club.id===s.user)continue;
  const sq=G.squad(club.id);
  const gks=sq.filter(p=>p.pos==='GK').length;
  let n=sq.length;
  while(n<22||(gks<2&&n<30)){
   const pos=gks<2&&!sq.some(p=>p._new&&p.pos==='GK')?'GK':G.pick(['DC','DL','DR','MC','DM','ML','MR','AM','ST','DC','MC','ST']);
   const free=s.players.filter(p=>p.c<0&&p.pos===pos&&G.caOf(p)<=club.str+1&&G.caOf(p)>=club.str-12&&reachable(p,club)).sort((a,b)=>G.caOf(b)-G.caOf(a))[0];
   const p=free||Object.assign(G.newPlayer(club.country,pos,G.clamp(Math.round(club.str-8+G.gauss(0,4)),20,90),G.ri(18,30),club.id),{_new:true});
   if(!free)p.pot=Math.min(p.pot,Math.max(G.caOf(p),Math.round(club.str+G.gauss(0,4))));
   if(!free)s.players.push(p);p.c=club.id;G.touch();G.setContract(p,G.ri(1,3),G.fairWage(p,club.rep));
   n++;if(pos==='GK'&&gks<2)break
  }
 }
};

// Neðri deildir (3. efsta og neðar) fá aðeins leikmenn úr sama landi; útlendingar fara ekki í áhugamannadeildir
const reachable=(p,c)=>c.tier<=1||p.nat===c.country||(p.c>=0&&G.S.clubs[p.c].country===c.country);
G.reachable=reachable;
// Sterkir samningslausir leikmenn finna sér félag (má semja við þá utan glugga)
function aiFreeAgents(){
 const s=S();if(G.weekday(s.day)!==3)return;
 const fa=s.players.filter(p=>p.c<0&&!p.retired&&p.age<=34).map(p=>[p,G.caOf(p)]).sort((a,b)=>b[1]-a[1]).slice(0,40);
 for(const [p,ca] of fa){
  if(G.rand()>.45)continue;
  let best=null,bv=-1e9;
  for(let k=0;k<120;k++){const c=s.clubs[Math.floor(G.rand()*s.clubs.length)];if(!c||c.id===s.user||c.vacant)continue;
   const str=G.clubFull(c.id);if(ca<str-10||ca>str+3||!reachable(p,c))continue;
   const sq=G.squad(c.id);if(sq.length>=28)continue;
   const wage=G.fairWage(p,c.rep,c);if(c.bal<wage*30)continue;
   const same=sq.filter(x=>x.pos===p.pos).map(x=>G.caOf(x));const gain=ca-(same.length?Math.max(...same):0);
   const sc=-Math.abs(ca-str-1)+(c.country===p.nat?2:0)+Math.min(6,gain)*.5+G.rand();if(sc>bv){bv=sc;best=c}}
  if(!best)continue;
  G.completeTransfer(p,best.id,0,G.fairWage(p,best.rep,best),G.ri(1,3));
  s.news.unshift({day:s.day,text:G.t('{player} joins {club}',{player:p.n,club:best.name})+' · '+G.t('free transfer')})
 }
}
// Félög í miklum skuldum selja dýrustu mennina sína og kaupa ekki
function aiDebt(){
 const s=S();if(G.weekday(s.day)!==1)return;
 for(const c of s.clubs){
  if(c.id===s.user)continue;const eco=G.tierEconomy(c.country,c.tier);
  if(c.bal>=-eco.tv*.15){continue}
  c.tbud=0;if(!G.windowAt(c.country,s.day))continue;
  const sq=G.squad(c.id).filter(p=>!p.loan&&!G.ofUngur(p)&&!(p.pos==='GK'&&G.squad(c.id).filter(x=>x.pos==='GK').length<=2)).sort((a,b)=>b.wage-a.wage);
  const p=sq[0];if(!p)continue;const ca=G.caOf(p),fee=Math.round(G.value(p)*.75/1e4)*1e4;
  let buyer=null;
  for(let k=0;k<150;k++){const b=s.clubs[Math.floor(G.rand()*s.clubs.length)];if(!b||b===c||b.id===s.user||b.vacant)continue;
   const str=G.clubFull(b.id);if(ca<str-8||ca>str+8||b.tbud<fee||b.bal<fee*1.3||G.squad(b.id).length>=28)continue;buyer=b;break}
  if(!buyer)continue;
  G.completeTransfer(p,buyer.id,fee,G.fairWage(p,buyer.rep,buyer),G.ri(2,4));
  s.news.unshift({day:s.day,text:G.t('{club} sell {player} to ease their debts',{club:c.name,player:p.n})+' · '+G.money(fee)})
 }
}
// ---- Daglegt ----
G.marketDay=()=>{
 const s=S();
 for(const b of s.bids){
  if(b.dir==='out'&&b.status==='pending'&&s.day>=b.due)respondToUserBid(b);
  if(b.dir==='in'&&b.status==='pending'&&s.day>=b.due){b.status='expired'}
 }
 // glugginn lokaður: samþykkt tilboð og opin tilboð notandans falla niður
 if(s.user>=0&&!G.userWindow())for(const b of s.bids)if(b.buyer===s.user&&['accepted','countered','pending'].includes(b.status)){const p=s.players.find(x=>x.id===b.pid);if(p&&p.c<0)continue;b.status='collapsed';
  const tk=(s.talks||[]).find(t=>t.pid===b.pid&&t.status==='open'&&!t.renew);if(tk)tk.status='failed';
  if(p)G.inbox({type:'bid',bid:b.id,title:G.t('Deal for {player} collapsed',{player:p.n}),body:G.t('The transfer window closed before the deal was completed.')})}
 // lokadagur gluggans: viðvörun daginn áður, og meira líf á markaðnum síðasta daginn
 {const w=s.user>=0?G.userWindow():null;
  if(w&&w.cl-s.day===1&&s.dlWarn!==w.cl){s.dlWarn=w.cl;G.inbox({type:'window',w:'c1',important:true,title:G.t('The transfer window closes tomorrow'),body:G.t('Deals must be completed by the end of tomorrow. Offers and talks that are still open after that will fall through.')})}
  if(w&&w.cl===s.day&&s.dlDay!==w.cl){s.dlDay=w.cl;s.lastInBid=null;if(G.media)G.media({kind:'news',pic:'press',outlet:(G.lang==='is'?G.pair('Hliðarlínan','The Touchline'):G.pair('The Touchline','Hliðarlínan')),author:(G.lang==='is'?G.pair('Fréttastofa','Newsdesk'):G.pair('Newsdesk','Fréttastofa')),role:'',title:(G.lang==='is'?G.pair('Lokadagur félagaskiptagluggans!','Transfer deadline day!'):G.pair('Transfer deadline day!','Lokadagur félagaskiptagluggans!')),body:(G.lang==='is'?G.pair('Símarnir hringja stanslaust á skrifstofum félaganna. Allt getur gerst í dag.','Phones are ringing non-stop at the clubs. Anything can happen today.'):G.pair('Phones are ringing non-stop at the clubs. Anything can happen today.','Símarnir hringja stanslaust á skrifstofum félaganna. Allt getur gerst í dag.'))});
   aiBidsForUser();aiTransfers();aiTransfers()}}
 aiBidsForUser();aiTransfers();aiFreeAgents();aiDebt();
 if(s.bids.length>200)s.bids=s.bids.filter(b=>['pending','countered','accepted'].includes(b.status)||s.day-b.day<60)
};

// Leit að leikmönnum
G.searchPlayers=({pos='',maxAge=99,minAge=15,maxValue=Infinity,league='',text='',free=false,minCa=0,sort='ca',dir=null,nat=''})=>{
 const s=S(),q=text.trim().toLowerCase();
 let list=s.players.filter(p=>p.c!==s.user&&p.age<=maxAge&&p.age>=minAge&&(!pos||G.POS_GROUP[p.pos]===pos||p.pos===pos)&&(!q||p.n.toLowerCase().includes(q)||(p.c>=0&&s.clubs[p.c].name.toLowerCase().includes(q)))&&(!free||p.c<0)&&G.caOf(p)>=minCa);
 if(league&&league.startsWith('c:')){const cc=league.slice(2);list=list.filter(p=>p.c<0?p.nat===cc:s.clubs[p.c].country===cc)}
 else if(league)list=list.filter(p=>p.c>=0&&G.leagueOf(s.clubs[p.c]).id===league);
 if(nat)list=list.filter(p=>p.nat===nat);
 if(maxValue<Infinity)list=list.filter(p=>G.value(p)<=maxValue);
  // fyrst raðað eftir getu, svo eftir völdum dálki
 list.sort((a,b)=>G.caOf(b)-G.caOf(a));if(sort!=='ca'&&sort!=='pot'&&sort!=='value')list=list.slice(0,600);
 return (G.sortPlayers?G.sortPlayers(list,sort,dir):list).slice(0,150)
};
})(globalThis.G=globalThis.G||{});
