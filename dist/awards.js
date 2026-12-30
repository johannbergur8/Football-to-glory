// Verðlaun í lok tímabils, met félagsins og afrek (markmið) stjórans.
(function(G){
'use strict';
const S=()=>G.S,is=()=>G.lang==='is',L=o=>(is()?G.pair(o.is,o.en):G.pair(o.en,o.is));

// ---- afrek ----
const ACH=[
 {id:'first_win',is:'Fyrsti sigurinn',en:'First win',d:{is:'Vinndu fyrsta leikinn þinn.',en:'Win your first match.'}},
 {id:'win10',is:'Tíu sigrar',en:'Ten wins',d:{is:'Vinndu 10 leiki.',en:'Win 10 matches.'}},
 {id:'win50',is:'Fimmtíu sigrar',en:'Fifty wins',d:{is:'Vinndu 50 leiki.',en:'Win 50 matches.'}},
 {id:'win100',is:'Hundrað sigrar',en:'A hundred wins',d:{is:'Vinndu 100 leiki.',en:'Win 100 matches.'}},
 {id:'big5',is:'Burst',en:'Thrashing',d:{is:'Vinndu leik með 5 marka mun.',en:'Win a match by 5 goals.'}},
 {id:'derby',is:'Kóngur bæjarins',en:'King of the town',d:{is:'Vinndu grannaslag.',en:'Win a derby.'}},
 {id:'comeback',is:'Endurkoma',en:'Comeback',d:{is:'Vinndu leik eftir að hafa verið tveimur mörkum undir.',en:'Win after being two goals down.'}},
 {id:'lastminute',is:'Á síðustu stundu',en:'Last gasp',d:{is:'Skoraðu sigurmark á 90. mínútu eða síðar.',en:'Score a winner in the 90th minute or later.'}},
 {id:'giantkill',is:'Risabani',en:'Giant killer',d:{is:'Vinndu lið sem er miklu sterkara en þitt.',en:'Beat a much stronger team.'}},
 {id:'unbeaten10',is:'Ósigraðir',en:'Unbeaten',d:{is:'Spilaðu 10 leiki í röð án taps.',en:'Go 10 matches unbeaten.'}},
 {id:'cs5',is:'Múrinn',en:'The wall',d:{is:'Haltu hreinu í 5 leikjum í röð.',en:'Keep 5 clean sheets in a row.'}},
 {id:'promo',is:'Upp um deild',en:'Promoted',d:{is:'Komdu liði upp um deild.',en:'Win promotion.'}},
 {id:'title',is:'Meistari',en:'Champion',d:{is:'Vinndu deildina.',en:'Win the league.'}},
 {id:'cup',is:'Bikarmeistari',en:'Cup winner',d:{is:'Vinndu bikarkeppni.',en:'Win a domestic cup.'}},
 {id:'euro',is:'Evrópumeistari',en:'European champion',d:{is:'Vinndu Evrópukeppni.',en:'Win a European competition.'}},
 {id:'ucl',is:'Toppurinn í Evrópu',en:'Top of Europe',d:{is:'Vinndu Meistaradeild Evrópu.',en:'Win the Champions League.'}},
 {id:'ladder',is:'Frá botni á toppinn',en:'From the bottom to the top',d:{is:'Farðu með lið úr 4. deild alla leið upp í efstu deild.',en:'Take a team from the fourth tier all the way to the top flight.'}},
 {id:'sentoff',is:'Skapið',en:'The temper',d:{is:'Láttu reka þig upp í stúku.',en:'Get sent to the stands.'}},
 {id:'kid',is:'Uppalinn',en:'Homegrown',d:{is:'Láttu 17 ára eða yngri leikmann spila.',en:'Play a player aged 17 or younger.'}}
];
G.ACH=ACH;
// bréfið sem kemur þegar afrekinu er náð (listinn undir Ferill sýnir áfram hvað þarf að gera)
const AF={"first_win": ["Þú vannst fyrsta leikinn. Hallvarður keypti köku. Á henni stendur „Til hamingju með afmælið“, en hún var á tilboði.", "You won your first match. Hallvarður bought a cake. It says \"Happy birthday\", but it was on offer."], "win10": ["Tíu sigrar. Gerða búningastjóri er farin að hengja upp þurrkaðar grasflísar til minningar.", "Ten wins. Gerða the kit manager has started hanging up dried bits of turf as souvenirs."], "win50": ["Fimmtíu sigrar. Steinþór vallarstjóri kinkaði kolli til þín í morgun. Það hefur ekki gerst áður.", "Fifty wins. Steinþór the groundsman nodded at you this morning. That has never happened before."], "win100": ["Hundrað sigrar. Dagbjört gjaldkeri hefur reiknað út að hver þeirra kostaði of mikið. Hún óskar þér samt til hamingju.", "A hundred wins. Dagbjört in accounts has worked out that each of them cost too much. She congratulates you anyway."], "big5": ["Fimm marka sigur. Mótherjarnir fóru heim með rútunni og enginn þeirra vildi sitja frammi í.", "A five-goal win. The opponents went home by bus and none of them wanted to sit at the front."], "derby": ["Grannaslagurinn er unninn. Þú færð frítt kaffi í einni sjoppu og átt ekki afturkvæmt í aðra.", "You won the derby. You get free coffee at one kiosk and are banned from another."], "comeback": ["Tveimur mörkum undir, og samt unnuð þið. Valdís formaður Regnstakkanna var farin heim og neitar að trúa þessu.", "Two goals down and you still won. Valdís of the supporters' club had gone home and refuses to believe it."], "lastminute": ["Sigurmark í blálokin. Hallvarður missti kleinuna og sá hana ekki aftur.", "A winner right at the end. Hallvarður dropped his doughnut and never saw it again."], "giantkill": ["Þið unnuð lið sem átti ekki einu sinni að muna hvað þið heitið. Nú muna þau það.", "You beat a team that was not even supposed to remember your name. They remember it now."], "unbeaten10": ["Tíu leikir í röð án taps. Bárður í sæti 14 hefur ekki skipt um sokka síðan þetta byrjaði.", "Ten matches unbeaten. Bárður in seat 14 has not changed his socks since it began."], "cs5": ["Hreint mark fimm leiki í röð. Markvörðurinn er búinn að panta sér stól.", "Five clean sheets in a row. The goalkeeper has ordered a chair."], "promo": ["Þið eruð komin upp um deild. Dagbjört grét af gleði og svo aftur þegar hún sá launakröfurnar.", "You are promoted. Dagbjört cried with joy, and then again when she saw the wage demands."], "title": ["Þið eruð meistarar! Bikarinn fær eigið sæti í rútunni og Hallvarður er búinn að spenna á hann beltið.", "You are champions! The trophy gets its own seat on the bus and Hallvarður has fastened its belt."], "cup": ["Bikarinn er ykkar. Gerða er búin að þvo hann á 40 gráðum.", "The cup is yours. Gerða has already washed it at 40 degrees."], "euro": ["Evrópubikar! Steinþór vill vita hvort hann megi rækta mosa í honum yfir veturinn.", "A European trophy! Steinþór wants to know if he can grow moss in it over the winter."], "ucl": ["Þið eruð best í Evrópu. Hallvarður hringdi í mömmu sína. Hún spurði hvort hann væri búinn að borða.", "You are the best in Europe. Hallvarður rang his mother. She asked whether he had eaten."], "ladder": ["Úr fjórðu deild alla leið upp í þá efstu. Einhvers staðar er sviðinn völlur með einu marki sem saknar þín.", "From the fourth tier all the way to the top. Somewhere there is a scorched pitch with one goal that misses you."], "sentoff": ["Dómarinn sendi þig upp í stúku. Útsýnið er betra, en Bárður vill fá sætið sitt aftur.", "The referee sent you to the stands. The view is better, but Bárður wants his seat back."], "kid": ["Þú gafst mjög ungum leikmanni tækifæri. Mamma hans horfði á leikinn í gegnum fingurna.", "You gave a very young player his chance. His mother watched the match through her fingers."]};
G.achUnlock=id=>{
 const s=S();if(!s||s.net)return;s.ach=s.ach||{};if(s.ach[id])return;s.ach[id]=s.day;const a=ACH.find(x=>x.id===id);if(!a)return;
 G.inbox({type:'news',important:true,title:is()?G.pair('Afrek: '+L(a),'Achievement: '+a.en):G.pair('Achievement: '+L(a),'Afrek: '+a.is),body:AF[id]?(is()?G.pair(AF[id][0],AF[id][1]):G.pair(AF[id][1],AF[id][0])):L(a.d)});if(G.toast)try{G.toast((is()?'Afrek: ':'Achievement: ')+L(a))}catch(e){}
};
function ms(){const s=S();return s.mstats||(s.mstats={w:0,d:0,l:0,unb:0,cs:0})}
G.achAfterMatch=(f,m)=>{
 const s=S();if(s.net)return;const u=f.h===s.user?0:1,[a,b]=m.score,my=u?b:a,th=u?a:b,st=ms();
 if(my>th)st.w++;else if(my===th)st.d++;else st.l++;st.unb=my>=th?st.unb+1:0;st.cs=th===0?st.cs+1:0;
 if(my>th){G.achUnlock('first_win');if(st.w>=10)G.achUnlock('win10');if(st.w>=50)G.achUnlock('win50');if(st.w>=100)G.achUnlock('win100');
  if(my-th>=5)G.achUnlock('big5');if(G.isRival&&G.isRival(f.h,f.a))G.achUnlock('derby');
  const opp=s.clubs[u?f.h:f.a],me=s.clubs[s.user];if(opp&&me&&G.clubStrength(opp.id)-G.clubStrength(me.id)>=12)G.achUnlock('giantkill');
  // endurkoma og sigurmark í lokin
  let sc=[0,0],low=0,lastWinner=null;for(const e of m.events)if(e.type==='goal'){sc[e.t]++;const d=sc[u]-sc[1-u];low=Math.min(low,d);if(e.t===u&&d===1&&my-th===1)lastWinner=e}
  if(low<=-2)G.achUnlock('comeback');if(lastWinner&&lastWinner.min>=90)G.achUnlock('lastminute')}
 if(st.unb>=10)G.achUnlock('unbeaten10');if(st.cs>=5)G.achUnlock('cs5');
 if(m.p&&m.p.some(o=>o.t===u&&o.pl&&o.pl.age<=17))G.achUnlock('kid');
 recordsAfterMatch(f,m,my,th);
};
// ---- met félagsins ----
function recordsAfterMatch(f,m,my,th){
 const s=S(),c=s.clubs[s.user];if(!c)return;s.records=s.records||{};const R=s.records[c.id]=s.records[c.id]||{};
 const opp=s.clubs[f.h===s.user?f.a:f.h].name,season=G.seasonLabel?G.seasonLabel(c.country,G.leagueOf(c).season):'',sc=`${my}–${th}`;
 if(my>th&&(!R.bigWin||my-th>R.bigWin.m||(my-th===R.bigWin.m&&my>R.bigWin.g)))R.bigWin={m:my-th,g:my,sc,opp,season};
 if(my<th&&(!R.bigLoss||th-my>R.bigLoss.m))R.bigLoss={m:th-my,sc,opp,season};
 if(f.h===s.user&&m.att&&(!R.att||m.att.att>R.att.n))R.att={n:m.att.att,opp,season};
}
// ---- verðlaun í lok tímabils ----
G.seasonAwards=(lgs)=>{
 const s=S();if(s.net)return;s.awards=s.awards||[];
 for(const lg of lgs){
  const ps=s.players.filter(p=>p.c>=0&&lg.clubs.includes(p.c)&&p.st&&p.st.apps>0);if(!ps.length)continue;
  const games=Math.max(1,...ps.map(p=>p.st.apps)),minApps=Math.max(5,Math.round(games*.45));
  const avg=p=>p.st.rt/p.st.apps,elig=ps.filter(p=>p.st.apps>=minApps);
  const poty=elig.slice().sort((a,b)=>avg(b)-avg(a))[0],top=ps.slice().sort((a,b)=>b.st.g-a.st.g||a.st.apps-b.st.apps)[0],young=elig.filter(p=>p.age<=21).sort((a,b)=>avg(b)-avg(a))[0];
  const need={GK:1,DF:4,MF:3,FW:3},team=[];for(const [g,n] of Object.entries(need))team.push(...elig.filter(p=>G.POS_GROUP[p.pos]===g&&!team.includes(p)).sort((a,b)=>avg(b)-avg(a)).slice(0,n));
  const champ=lg.lastTable&&lg.lastTable[0];
  const rec={season:G.seasonLabel(lg.country,lg.season),league:lg.name,lid:lg.id,champ:champ!=null?s.clubs[champ].name:'',
   poty:poty&&{id:poty.id,n:poty.n,club:s.clubs[poty.c].name,r:+avg(poty).toFixed(2)},top:top&&{id:top.id,n:top.n,club:s.clubs[top.c].name,g:top.st.g},
   young:young&&{id:young.id,n:young.n,club:s.clubs[young.c].name,r:+avg(young).toFixed(2)},team:team.map(p=>({id:p.id,n:p.n,pos:p.pos,club:s.clubs[p.c].name}))};
  const mine=lg.clubs.includes(s.user);
  if(mine){s.awards.unshift(rec);
   const body=(is()?G.pair(`Meistarar: ${rec.champ}. Leikmaður ársins: ${rec.poty?rec.poty.n+' ('+rec.poty.club+')':'–'}. Markakóngur: ${rec.top?rec.top.n+' ('+rec.top.club+', '+rec.top.g+' mörk)':'–'}. Efnilegastur: ${rec.young?rec.young.n+' ('+rec.young.club+')':'–'}.`,`Champions: ${rec.champ}. Player of the season: ${rec.poty?rec.poty.n+' ('+rec.poty.club+')':'–'}. Golden boot: ${rec.top?rec.top.n+' ('+rec.top.club+', '+rec.top.g+' goals)':'–'}. Young player: ${rec.young?rec.young.n+' ('+rec.young.club+')':'–'}.`):G.pair(`Champions: ${rec.champ}. Player of the season: ${rec.poty?rec.poty.n+' ('+rec.poty.club+')':'–'}. Golden boot: ${rec.top?rec.top.n+' ('+rec.top.club+', '+rec.top.g+' goals)':'–'}. Young player: ${rec.young?rec.young.n+' ('+rec.young.club+')':'–'}.`,`Meistarar: ${rec.champ}. Leikmaður ársins: ${rec.poty?rec.poty.n+' ('+rec.poty.club+')':'–'}. Markakóngur: ${rec.top?rec.top.n+' ('+rec.top.club+', '+rec.top.g+' mörk)':'–'}. Efnilegastur: ${rec.young?rec.young.n+' ('+rec.young.club+')':'–'}.`));
   G.inbox({type:'news',important:true,title:((is()?G.pair('Verðlaun tímabilsins · ','Season awards · '):G.pair('Season awards · ','Verðlaun tímabilsins · ')))+lg.name,body});
   if(G.media)G.media({kind:'news',pic:'celebrate',outlet:(is()?G.pair('Hliðarlínan','The Touchline'):G.pair('The Touchline','Hliðarlínan')),author:(is()?G.pair('Fréttastofa','Newsdesk'):G.pair('Newsdesk','Fréttastofa')),role:'',title:((is()?G.pair('Lið ársins: ','Team of the season: '):G.pair('Team of the season: ','Lið ársins: ')))+lg.name,body:rec.team.map(x=>`${x.pos} ${x.n} (${x.club})`).join(', ')});
   // met: markahæsti leikmaður félagsins á tímabili og besta lokastaða
   const c=s.clubs[s.user],R=(s.records=s.records||{})[c.id]=(s.records[c.id]||{});
   const myTop=ps.filter(p=>p.c===s.user).sort((a,b)=>b.st.g-a.st.g)[0];if(myTop&&(!R.goals||myTop.st.g>R.goals.g))R.goals={n:myTop.n,g:myTop.st.g,season:rec.season};
   const rank=lg.lastTable.indexOf(s.user)+1;if(rank>0&&(!R.finish||lg.tier<R.finish.tier||(lg.tier===R.finish.tier&&rank<R.finish.rank)))R.finish={rank,tier:lg.tier,league:lg.name,season:rec.season};
   if(rank===1)G.achUnlock('title');
  }
 }
};
G.achSeason=(promotedTo)=>{ // kallað eftir tilfærslur milli deilda
 const s=S(),c=s.clubs[s.user];if(!c||s.net)return;s.achMeta=s.achMeta||{};const k='maxTier'+c.id;s.achMeta[k]=Math.max(s.achMeta[k]||0,c.tier);
 if(promotedTo!=null)G.achUnlock('promo');if(c.tier===0&&s.achMeta[k]>=4)G.achUnlock('ladder');
};
G.achTrophy=c=>{if(c.kind==='euro'){G.achUnlock('euro');if(c.eid==='ucl')G.achUnlock('ucl')}else G.achUnlock('cup')};
})(globalThis.G);
