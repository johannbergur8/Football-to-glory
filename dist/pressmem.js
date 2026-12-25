// pressmem.js — Blaðamaðurinn man: Dísa Diktafónn (skálduð) skrifar niður það sem þú segir á blaðamannafundum og rifjar það upp þegar það hentar verst.
// Vefur utan um G.pressFor / G.pressAnswer (rivals.js, morefun.js). Áhrif svaranna eru þau sömu og áður; hér bætist við minni, spurningar og eftirmálar.
(function(G){
'use strict';
if(!G||!G.pressFor||!G.pressAnswer)return;
const S=()=>G.S,is=()=>G.lang==='is',T=(a,b)=>is()?G.pair(a,b):G.pair(b,a);
function hash(str){let h=2166136261;for(const ch of String(str))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0}
const WHO='Dísa Diktafónn',OUT=()=>T('Hliðarlínan','The Touchline');
const mem=()=>{const s=S();return s.pmem=s.pmem||[]};
// fyllir í báðar útgáfur og lagar fallbeygingu íslenska textans
const both=(o,v)=>{const f=(t,l)=>t.replace(/\{(\w+)\}/g,(m,k)=>{const x=v[k];return x==null?'':typeof x==='object'?x[l]:x});const en=f(o.en,'en');let isl=f(o.is,'is');const g=G.lang;G.lang='is';try{isl=G.isFix(isl)}finally{G.lang=g}const dot=t=>t.replace(/\b(R|Ó|V|S|Ak)\.\.(?=\s)/g,'$1.');return {is:dot(isl),en:dot(en)}};
const say=(o,v)=>{const b=both(o,v);return T(b.is,b.en)};
// hnappar: eld = stendur við, hrós = bakkar, ró = víkur sér undan
const LB={
 bad:{dig:{is:'Ég stend við þetta',en:'I stand by it'},praise:{is:'Ég dreg þetta til baka',en:'I take it back'},calm:{is:'Ég man ekki eftir þessu',en:'I do not remember that'}},
 tape:{dig:{is:'Já, þetta er ég',en:'Yes, that is me'},praise:{is:'Ég biðst afsökunar',en:'I apologise'},calm:{is:'Þetta er ekki ég',en:'That is not me'}},
 good:{dig:{is:'Sama ræða aftur',en:'Same speech again'},praise:{is:'Strákarnir eiga heiðurinn',en:'Credit to the lads'},calm:{is:'Næsta spurning',en:'Next question'}},
 mute:{dig:{is:'Þú færð þína fyrirsögn',en:'You want a headline?'},praise:{is:'Ég er bara feiminn',en:'I am just shy'},calm:{is:'Já',en:'Yes'}}
};
const QS={
 // síðasta viðureign við sama lið
 sameBad:{lb:'bad',q:[
   {is:'Fyrir síðasta leik gegn {opp} sagðir þú: {said} Leikurinn fór {sc}. Viltu bæta einhverju við?',en:'Before the last game against {opp} you said: {said} It ended {sc}. Anything to add?'},
   {is:'Ég fletti upp síðasta leiknum gegn {opp}. Þú sagðir: {said} Svo tapaðist hann {sc}. Er planið það sama núna?',en:'I looked up the last game against {opp}. You said: {said} Then you lost it {sc}. Same plan this time?'}],a:{
  dig:[{is:'„Ég stend við hvert orð. Úrslitin voru bara ósammála mér.“',en:'"I stand by every word. The result simply disagreed with me."'},{is:'„Ég hafði rétt fyrir mér. Bara ekki þann daginn.“',en:'"I was right. Just not on that day."'}],
  praise:[{is:'„Ég dreg þetta til baka. {opp} átti sigurinn skilinn og ég átti skilið að þegja.“',en:'"I take it back. {opp} deserved the win and I deserved to keep quiet."'}],
  calm:[{is:'„Ég man ekki eftir þessu. Ertu viss um að þetta hafi verið ég? Ég á tvífara.“',en:'"I do not remember that. Are you sure it was me? I have a double."'}]}},
 sameGood:{lb:'good',q:[{is:'Fyrir síðasta leik gegn {opp} sagðir þú: {said} Þið unnuð {sc}. Megum við búast við sömu ræðu?',en:'Before the last game against {opp} you said: {said} You won {sc}. Can we expect the same speech?'}],a:{
  dig:[{is:'„Sama ræða, sömu skór, sömu úrslit. Ég breyti engu nema sokkunum.“',en:'"Same speech, same shoes, same result. I am changing nothing except the socks."'},{is:'„Ég er búinn að bæta hana. Nú er hún með viðlagi.“',en:'"I have improved it. It has a chorus now."'}],
  praise:[{is:'„Strákarnir unnu leikinn. Ég sá bara um tilvitnanirnar.“',en:'"The lads won the game. I only handled the quotes."'}],
  calm:[{is:'„Það var þá og þetta er nú. Næsta spurning, takk.“',en:'"That was then and this is now. Next question, please."'}]}},
 // skaust á andstæðing nýlega og tapaðir
 bite:{lb:'bad',q:[
   {is:'Fyrir leikinn gegn {o} sagðir þú: {said} Svo tapaðist hann {sc}. Hver er að hlæja núna?',en:'Before the game against {o} you said: {said} Then you lost it {sc}. Who is laughing now?'},
   {is:'Ég er með tilvitnun hérna: {said} Þetta var fyrir leikinn gegn {o}, sem tapaðist {sc}. Á ég að ramma hana inn eða henda henni?',en:'I have a quote here: {said} That was before the game against {o}, which you lost {sc}. Shall I frame it or bin it?'}],a:{
  dig:[{is:'„Rammaðu hana inn. Hún verður verðmæt þegar við verðum meistarar.“',en:'"Frame it. It will be worth something when we are champions."'},{is:'„Ég stend við þetta. Ég stend bara aðeins aftar en áður.“',en:'"I stand by it. I am just standing a little further back."'}],
  praise:[{is:'„Ég dreg þetta til baka. Ég var svangur og það var langt í kaffi.“',en:'"I take it back. I was hungry and the coffee break was far away."'}],
  calm:[{is:'„Ég man ekki eftir þessu. Ég man varla hvað ég fékk mér í morgunmat.“',en:'"I do not remember that. I barely remember what I had for breakfast."'}]}},
 // skaust og vannst stórt
 seer:{lb:'good',q:[{is:'Fyrir leikinn gegn {o} sagðir þú: {said} Þið unnuð {sc}. Geturðu sagt okkur lottótölurnar líka?',en:'Before the game against {o} you said: {said} You won {sc}. Could you give us the lottery numbers as well?'},
   {is:'Ég hló að þér fyrir leikinn gegn {o}. Þú sagðir: {said} Svo unnuð þið {sc}. Ég skulda þér líklega kaffi. Eitthvað fleira?',en:'I laughed at you before the game against {o}. You said: {said} Then you won {sc}. I probably owe you a coffee. Anything else?'}],a:{
  dig:[{is:'„Ég er ekki spámaður. Ég segi bara satt fyrir fram.“',en:'"I am no prophet. I just tell the truth in advance."'},{is:'„Kaffið má vera stórt. Og {opp} má byrja að hafa áhyggjur.“',en:'"Make it a large coffee. And {opp} can start worrying."'}],
  praise:[{is:'„Strákarnir spiluðu eins og englar. Ég stóð bara og benti.“',en:'"The lads played like angels. I just stood there and pointed."'}],
  calm:[{is:'„Lottótölurnar eru trúnaðarmál. Næsta spurning.“',en:'"The lottery numbers are confidential. Next question."'}]}},
 // hrósaðir og vannst svo stórt
 irony:{lb:'good',q:[{is:'Þú varst fullur af hrósi fyrir leikinn gegn {o}: {said} Svo unnuð þið {sc}. Var þetta hrós eða hótun?',en:'You were full of praise before the game against {o}: {said} Then you won {sc}. Was that praise or a threat?'}],a:{
  dig:[{is:'„Þetta var hrós. Það var leikurinn sem var ókurteis.“',en:'"It was praise. It was the game that was rude."'}],
  praise:[{is:'„Ég meinti hvert orð. Þeir eru góðir, strákarnir mínir voru bara í stuði.“',en:'"I meant every word. They are good, my lads were just in the mood."'}],
  calm:[{is:'„Hrós er hrós. Sumir þurfa bara að fá það áður en illa fer.“',en:'"Praise is praise. Some people just need it before things go wrong."'}]}},
 // þrjú róleg svör í röð
 mute:{lb:'mute',q:[{is:'Ég taldi orðin í síðustu þremur svörum þínum. Þau eru {n}. Samtals. Er allt í lagi?',en:'I counted the words in your last three answers. There are {n}. In total. Is everything all right?'}],a:{
  dig:[{is:'„Þú vilt fyrirsögn? {opp} á ekki séns. Skrifaðu þetta með stóru letri.“',en:'"You want a headline? {opp} have no chance. Print it in big letters."'}],
  praise:[{is:'„Ég er bara feiminn. Og {opp} er gott lið. Nú er ég búinn með orðin mín.“',en:'"I am just shy. And {opp} are a good side. That is all my words used up."'}],
  calm:[{is:'„Já.“',en:'"Yes."'}]}},
 // þú sagðist ekki muna: hún er með upptöku
 tape:{lb:'tape',q:[{is:'Síðast sagðist þú ekki muna eftir orðum þínum. Ég tók þau upp. Hlustaðu: {said} Rifjar þetta eitthvað upp?',en:'Last time you said you could not remember your own words. I recorded them. Listen: {said} Does it ring a bell?'}],a:{
  dig:[{is:'„Já, þetta er ég. Ég hljóma betur en ég hélt.“',en:'"Yes, that is me. I sound better than I thought."'}],
  praise:[{is:'„Allt í lagi, þetta var ég og þetta var kjánalegt. Má ég fá kaffi núna?“',en:'"All right, it was me and it was silly. May I have a coffee now?"'}],
  calm:[{is:'„Þetta gæti verið hver sem er. Röddin er allt of gáfuleg.“',en:'"That could be anyone. The voice sounds far too clever."'}]}}
};
const words=m=>String(is()?m.is:m.en).split(/\s+/).filter(w=>/\p{L}/u.test(w)).length;
// spurning úr minninu, föst fyrir hvern leik (sama spurning þótt skjárinn sé teiknaður aftur)
const pick=f=>{
 const s=S();if(s.net||f.pc)return null;const L=mem(),opp=f.h===s.user?f.a:f.h,h=hash(f.d+'|'+f.h+'|'+f.a+'|dísa'),last=L[L.length-1];
 const recent=m=>s.day-m.d<=24&&!m.used&&m.r!=null,out=(k,m)=>({k,m,Q:QS[k],h});
 if(!last)return null;
 if(last.den&&!last.used2)return out('tape',last);
 // hún fær ekki orðið á hverjum fundi: að minnsta kosti tveir venjulegir fundir á milli
 if(L.slice(-2).some(m=>m.mq))return null;
 const same=L.filter(m=>m.o===opp&&m.r!=null&&m.k==='dig'&&!m.used&&s.day-m.d<420).pop();
 if(same&&same.r<0)return out('sameBad',same);if(same&&same.r>0&&!same.mq)return out('sameGood',same);
 if(h%100>=70)return null;
 if(recent(last)&&last.k==='dig'&&last.r<0)return out('bite',last);
 if(recent(last)&&last.k==='dig'&&last.gd>=2&&!last.mq)return out('seer',last);
 if(recent(last)&&last.k==='praise'&&last.gd>=3)return out('irony',last);
 const l3=L.slice(-3);if(l3.length===3&&l3.every(m=>m.k==='calm'&&!m.used))return out('mute',l3);
 return null
};
const vars=(f,x)=>{const s=S(),opp=s.clubs[f.h===s.user?f.a:f.h],m=Array.isArray(x.m)?null:x.m;
 return {opp:opp.name,o:m?m.on:'',said:m?(m.src||{is:m.is,en:m.en}):'',sc:m?m.sc:'',n:m?'':x.m.reduce((a,q)=>a+words(q),0)}};
const NONE=[
 {is:'Enginn blaðamannafundur fyrir þennan leik. Blaðamennirnir fundu ókeypis kleinur annars staðar.',en:'No press conference before this one. The reporters found free doughnuts elsewhere.'},
 {is:'Aðeins einn mætti á blaðamannafundinn. Það var Hreiðar Hrífa og hann spurði bara um grasið.',en:'Only one person came to the press conference. It was Hreiðar Hrífa and he only asked about the grass.'},
 {is:'Blaðamannafundinum var aflýst. Það var ekkert að frétta, sem er reyndar frétt í sjálfu sér.',en:'The press conference was cancelled. There was no news, which is news in itself.'},
 {is:'Blaðamannafundurinn féll niður. Einhver læsti salnum og grunurinn beinist að þér.',en:'The press conference is off. Somebody locked the room and you are the main suspect.'},
 {is:'Hljóðneminn bilaði svo fundinum var sleppt. Allir virtust frekar fegnir.',en:'The microphone broke so the press conference was skipped. Everyone seemed rather relieved.'}
];
const baseFor=G.pressFor,baseAns=G.pressAnswer;
const pf=f=>{
 const pc=baseFor(f);if(!pc)return pc;
 try{const x=pick(f);if(x){const q=x.Q.q[x.h%x.Q.q.length];pc.q=say(q,vars(f,x));pc.by=WHO;pc.lb=LB[x.Q.lb];pc.mem=x;return pc}
  // ekkert í fréttum: enginn grannaslagur, ekkert sérstakt við gengið. Þá mætir oft enginn.
  if(!pc.rival&&!pc.status&&hash(f.d+'|'+f.h+'|enginn')%100<55)return null}catch(e){console.warn('pressmem',e)}
 return pc
};
pf._more=1;G.pressFor=pf;
G.pressNone=f=>{const s=S();if(s.net||f.pc||f.h!==s.user&&f.a!==s.user)return '';const o=NONE[hash(f.d+'|'+f.h+'|'+f.a)%NONE.length];return T(o.is,o.en)};
G.pressAnswer=(f,kind)=>{
 const s=S(),pc=pf(f);if(!pc)return '';const x=pc.mem;let item=null;
 if(x){const a=x.Q.a[kind],v=vars(f,x);item=both(a[(x.h>>>5)%a.length],v)}
 const said=baseAns(f,kind,item);if(!said)return said;
 const oth=item?(is()?item.en:item.is):G.otherLang(said)||said,oppId=f.h===s.user?f.a:f.h,rec={d:s.day,o:oppId,on:s.clubs[oppId].name,k:kind,is:is()?said:oth,en:is()?oth:said};
 if(x){rec.mq=1;const ms=Array.isArray(x.m)?x.m:[x.m];
  if(x.k==='tape')x.m.used2=1;for(const m of ms)m.used=1;
  if(LB.bad===pc.lb&&kind==='calm'){rec.den=1;rec.src={is:x.m.is,en:x.m.en};
   if(G.media)G.media({kind:'news',pic:'press',outlet:OUT(),author:WHO,role:T('blaðamaður með upptökutæki','reporter with a recorder'),title:T('„Ég man ekki eftir þessu“','"I do not remember that"'),
    body:say({is:'Fyrir leikinn gegn {o} sagði stjórinn: {said} Leikurinn fór {sc}. Nú kannast hann ekki við neitt. Ég fer heim og leita að upptökunni.',en:'Before the game against {o} the manager said: {said} It ended {sc}. Now he remembers nothing. I am going home to look for the recording.'},vars(f,x))})}
  if(LB.bad===pc.lb&&kind==='praise'&&s.heat&&s.heat[x.m.o])s.heat[x.m.o]=Math.max(0,s.heat[x.m.o]-2)} // afsökun kælir ríginn
 f.pcSaid={is:rec.is,en:rec.en};const L=mem();L.push(rec);if(L.length>30)L.splice(0,L.length-30);
 return said
};
// eftir leik: úrslitin fest við orðin
const baseFin=G.finishUserMatch;
if(baseFin)G.finishUserMatch=(f,m)=>{
 const s=S(),u=f.h===s.user?0:1,said=f.pcSaid;baseFin(f,m);
 if(!said)return;const r=mem().slice().reverse().find(q=>q.d===s.day&&q.r==null);if(!r)return;
 const my=m.score[u],th=m.score[1-u];r.gd=my-th;r.r=Math.sign(r.gd);r.sc=my+'–'+th;
 if(r.k==='dig'&&r.gd>=2&&G.media)G.media({kind:'news',pic:'celebrate',outlet:OUT(),author:WHO,role:T('blaðamaður með upptökutæki','reporter with a recorder'),title:T('Stjórinn sagði það','The manager did say so'),
  body:say({is:'Fyrir leik: {said} Eftir leik: {sc}. Ég athugaði tvisvar hvort ég hefði skrifað þetta rétt niður.',en:'Before the game: {said} After the game: {sc}. I checked twice that I had written it down correctly.'},{said:{is:r.is,en:r.en},sc:r.sc})});
 G.save&&G.save()
};
// tímabilslok: ummæli ársins
const baseEnd=G.endOfSeason;
if(baseEnd)G.endOfSeason=(club,...a)=>{
 const out=baseEnd(club,...a);
 try{const s=S();if(!s.net&&club.id===s.user){
  const L=mem().filter(m=>s.day-m.d<340&&m.r!=null);if(L.length>=4){
   const dg=L.filter(m=>m.k==='dig'),bad=dg.filter(m=>m.gd<0).sort((x,y)=>x.gd-y.gd)[0],good=dg.filter(m=>m.gd>0).sort((x,y)=>y.gd-x.gd)[0],calm=L.filter(m=>m.k==='calm').length,den=L.filter(m=>m.den).length;
   const line=(m,i,e)=>({is:`${i}: ${m.is} (gegn ${m.on}, ${m.sc})`,en:`${e}: ${m.en} (against ${m.on}, ${m.sc})`}),P=[];
   if(good)P.push(line(good,'Spá ársins','Prediction of the year'));if(bad)P.push(line(bad,'Orð sem hefðu mátt bíða','Words that could have waited'));
   if(calm)P.push({is:`Sagði sem minnst: ${calm} sinnum`,en:`Said as little as possible: ${calm} times`});if(den)P.push({is:`Mundi ekki eftir eigin orðum: ${den} sinnum`,en:`Could not remember saying it: ${den} times`});
   if(P.length>=2){const b=both({is:'Ég hef farið yfir allar upptökur tímabilsins. Hér er það helsta.\n\n'+P.map(p=>'• '+p.is).join('\n')+'\n\nÉg er búin að kaupa nýjar rafhlöður fyrir næsta tímabil.\n\n— '+WHO,en:'I have been through all the recordings from this season. Here are the highlights.\n\n'+P.map(p=>'• '+p.en).join('\n')+'\n\nI have bought new batteries for next season.\n\n— '+WHO},{});
    G.inbox({type:'press',pic:'press',title:T('Ummæli ársins','Quotes of the year'),body:T(b.is,b.en)})}}}}catch(e){console.warn('pressmem',e)}
 return out
};
G.pressMem=()=>mem();
})(globalThis.G);
