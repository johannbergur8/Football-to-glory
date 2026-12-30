// dagurinn.js — Áskorun dagsins: einn stuttur leikur á dag, sá sami fyrir alla í heiminum.
//  Þrjár tilraunir telja, besta medalían gildir, og dagar í röð með medalíu mynda röð. Úrslitin má deila með hlekk sem opnar áskorunina beint (?dagur).
//  Áskorunin er búin til úr númeri dagsins (enginn þjónn). Allir leikirnir eru skáldaðir: raunveruleg félög, engar fullyrðingar um raunverulega leiki eða leikmenn.
//  Keyrir á sömu vél og stöku leikirnir í gates.js (MOM). Medalíur dagsins telja ekki fyrir hliðin og ferill sem er í gangi bíður óhreyfður.
(function(G){
'use strict';
if(!G||!G.SCEN||!G.MOM)return;
const SC=G.SCEN,T=(a,b)=>G.lang==='is'?a:b,L=o=>o?G.lang==='is'?o.is:o.en:'',W=(is,en)=>({is,en});
const NU=()=>Math.floor(Date.now()/864e5),ID=n=>'dag'+n,isDag=id=>/^dag\d+$/.test(String(id||''));
// þágufall og eignarfall eru umflúin: félögin standa í nefnifalli í textunum
const I=(a,b)=>['isl',0,a,b],E=(a,b)=>['eng',0,a,b];
const WD={w:W('Vinna leikinn','Win the match'),d:W('Ná jafntefli','Get a draw')};
// Hver tegund: pör [land, deild, þú, mótherji], staðan, dómur og textar. Pörin eru valin eftir styrk svo dagarnir séu álíka erfiðir (mælt með /tmp/dagpr.cjs).
const TEG=[
 {k:'undir',hard:2,p:[I('Fram','KA'),E('Aston Villa','Leeds United'),I('Stjarnan','Keflavík'),E('Newcastle United','Everton'),I('Breiðablik','ÍA'),E('Tottenham Hotspur','Fulham')],
  min:45,sc:[0,1],home:1,j:(a,b)=>a>b?'g':a===b?'s':'',mt:[WD.w,WD.d,null],len:W('1 hálfleikur','1 half'),
  n:[W('Marki undir','A goal down'),W('Kalt te í hálfleik','Cold tea at half-time')],g:(a,b)=>W(`${a} er marki undir í hálfleik á heimavelli. Mótherjinn er ${b}. Ekki tapa`,`${a} are a goal down at home to ${b} at half-time. Avoid defeat`),
  b:[W('Klefinn er þögull. Einhver sleppti appelsínubát og hann heyrðist lenda. Nú er komið að þér að segja eitthvað gáfulegt.','The dressing room is silent. Somebody dropped a slice of orange and everyone heard it land. Now it is your turn to say something clever.'),W('Hreiðar, á hrífunni, segir að grasið sé ekki vandamálið. Hann horfði á þig þegar hann sagði það.','Hreiðar, on the rake, says the grass is not the problem. He was looking at you when he said it.')]},
 {k:'halda',hard:2,p:[I('KA','KR'),E('Everton','Arsenal'),I('FH','Valur'),E('Crystal Palace','Chelsea'),I('Keflavík','Víkingur R.'),E('Fulham','Liverpool')],
  min:50,sc:[1,0],off:[2,0],home:1,j:(a,b)=>a>b?'g':a===b?'s':'',mt:[WD.w,WD.d,null],len:W('40 mínútur','40 minutes'),
  n:[W('Níu og harðir','Nine and stubborn'),W('Rútan er lögð','The bus is parked')],g:(a,b)=>W(`${a} er marki yfir á 50. mínútu en tveimur mönnum færri. Mótherjinn er ${b}. Ekki tapa`,`${a} lead ${b} by a goal after 50 minutes but are two men down. Do not lose`),
  b:[W('Níu menn, ein forysta og stuðningsmenn sem halda niðri í sér andanum. Rútubílstjórinn býðst til að leggja fyrir framan markið.','Nine men, one lead and supporters who are holding their breath. The bus driver has offered to park in front of the goal.'),W('Þeir sem fengu rauðu spjöldin eru komnir í sturtu og syngja saman. Enginn annar er í stuði.','The two men with the red cards are in the shower, singing a duet. Nobody else is in the mood.')]},
 {k:'sigurmark',hard:3,p:[I('Valur','Stjarnan'),E('Liverpool','Tottenham Hotspur'),I('KR','Fram'),E('Arsenal','Aston Villa'),I('Víkingur R.','KR'),E('Manchester City','Chelsea')],
  min:60,sc:[1,1],home:1,j:(a,b)=>a-b>=2?'g':a>b?'s':'',mt:[W('Vinna með tveimur mörkum','Win by two goals'),WD.w,null],len:W('30 mínútur','30 minutes'),
  n:[W('Einn í viðbót','One more, please'),W('Hálftími í hetjudáð','Half an hour to be a hero')],g:(a,b)=>W(`Staðan er 1–1 eftir klukkutíma. Þú stýrir liðinu ${a} á heimavelli gegn liðinu ${b}. Vinndu leikinn`,`It is 1–1 after an hour. You are in charge of ${a} at home to ${b}. Win the match`),
  b:[W('Jafntefli er eins og heit pylsa án sinneps. Það er í lagi, en enginn talar um það á morgun.','A draw is like a hot dog without mustard. It is fine, but nobody will talk about it tomorrow.'),W('Geiri Gjallarhorn er búinn að skrifa lýsinguna á sigurmarkinu. Nú vantar bara markið.','Geiri Gjallarhorn has already written his commentary for the winner. All that is missing is the goal.')]},
 {k:'tveir',hard:3,p:[E('Manchester United','Burnley'),I('Víkingur R.','FH'),E('Chelsea','West Ham United'),I('KR','Þór Ak.'),E('Arsenal','Wolverhampton Wanderers'),I('Valur','ÍBV')],
  min:35,sc:[0,2],home:1,j:(a,b)=>a>b?'g':a===b?'s':a>=2?'b':'',mt:[WD.w,WD.d,W('Skora tvö mörk eða fleiri','Score two goals or more')],len:W('55 mínútur','55 minutes'),
  n:[W('Tveimur undir, enn í úlpunni','Two down, coat still on'),W('Stúkan er farin að telja bílana','The stand is counting cars')],g:(a,b)=>W(`${a} er tveimur mörkum undir á heimavelli eftir 35 mínútur. Mótherjinn er ${b}. Skoraðu að minnsta kosti tvö`,`${a} are two goals down at home to ${b} after 35 minutes. Score at least two`),
  b:[W('Hallvarður formaður spurði hvort hægt væri að byrja upp á nýtt. Dómarinn sagði nei. Hann spurði aftur.','Hallvarður the chairman asked whether they could start again. The referee said no. He asked again.'),W('Pylsuvagninn er kominn með hálfvirði. Það er aldrei gott merki á 35. mínútu.','The hot dog van has gone half price. That is never a good sign after 35 minutes.')]},
 {k:'bikar',hard:2,p:[I('Breiðablik','Valur'),E('Everton','Leeds United'),I('KA','Keflavík'),E('Sunderland','Newcastle United'),I('ÍA','FH'),E('Brentford','Bournemouth')],
  min:75,sc:[0,0],home:0,pens:1,j:(a,b,p)=>a>b?'g':p&&p.won?p.miss===0?'s':'b':'',mt:[W('Vinna í venjulegum leiktíma','Win in normal time'),W('Vinna vítakeppnina án þess að klúðra','Win the shoot-out without a miss'),W('Vinna vítakeppnina','Win the shoot-out')],len:W('Korter og svo víti','15 minutes, then penalties'),
  n:[W('Korter í bikar','Fifteen minutes from a cup'),W('Enginn vill taka víti','Nobody wants a penalty')],g:(a,b)=>W(`Bikarleikur á hlutlausum velli, 0–0 og korter eftir. ${a} gegn ${b}. Vinndu, sama hvernig`,`A cup tie on neutral ground, 0–0 with fifteen minutes left. ${a} against ${b}. Win, no matter how`),
  b:[W('Fimm menn hafa þegar sagt þér að þeir séu með krampa ef þetta fer í vító. Einn þeirra er ekki einu sinni inn á.','Five men have already told you they have cramp if this goes to penalties. One of them is not even on the pitch.'),W('Bikarinn stendur á borði við hliðarlínuna og Gerða búningastjóri er búin að leggja handklæði yfir hann. Hún treystir engum.','The cup stands on a table by the touchline and Gerða the kit manager has put a towel over it. She trusts nobody.')]},
 {k:'fleiri',hard:2,p:[I('Keflavík','Breiðablik'),E('Leeds United','Bournemouth'),I('Þór Ak.','FH'),E('Fulham','Nottingham Forest'),I('ÍBV','FH'),E('West Ham United','Tottenham Hotspur')],
  min:50,sc:[0,1],off:[0,1],home:1,j:(a,b)=>a>b?'g':a===b?'s':'',mt:[WD.w,WD.d,null],len:W('40 mínútur','40 minutes'),
  n:[W('Einum fleiri, engin afsökun','A man up, no excuses'),W('Ellefu gegn tíu','Eleven against ten')],g:(a,b)=>W(`${a} er marki undir á 50. mínútu en manni fleiri. Mótherjinn er ${b}. Ekki tapa`,`${a} are a goal down to ${b} after 50 minutes but have an extra man. Avoid defeat`),
  b:[W('Þú ert með einn aukamann. Finndu út hver það er og láttu hann gera eitthvað.','You have one extra man. Find out which one he is and give him something to do.'),W('Siggi Súpa segir að það sé erfiðara að spila gegn tíu. Siggi Súpa hefur aldrei spilað gegn neinum.','Siggi Súpa says it is harder to play against ten. Siggi Súpa has never played against anyone.')]},
 {k:'veisla',hard:2,p:[E('Manchester City','Burnley'),I('Víkingur R.','ÍBV'),E('Liverpool','Wolverhampton Wanderers'),I('KR','ÍBV'),E('Arsenal','Burnley'),I('Víkingur R.','Þór Ak.')],
  min:30,sc:[0,0],home:1,j:(a,b)=>a>=4?'g':a===3?'s':a===2&&a>b?'b':'',mt:[W('Skora fjögur mörk eða fleiri','Score four goals or more'),W('Skora þrjú mörk','Score three goals'),W('Vinna með tveimur mörkum skoruðum','Win with two goals scored')],len:W('60 mínútur','60 minutes'),
  n:[W('Markaveisla','A feast of goals'),W('Teljarinn er svangur','The scoreboard is hungry')],g:(a,b)=>W(`${a} á heimaleik gegn liðinu ${b} og staðan er 0–0 eftir hálftíma. Skoraðu eins mörg mörk og þú getur, helst fjögur`,`${a} are at home to ${b} and it is 0–0 after half an hour. Score as many as you can, ideally four`),
  b:[W('Sá sem skiptir um tölur á markatöflunni er búinn að hita upp og farinn úr jakkanum. Ekki valda honum vonbrigðum.','The man who changes the numbers on the scoreboard has warmed up and taken off his jacket. Do not let him down.'),W('Dísa Diktafónn lofaði að borða hattinn sinn ef þú skorar fjögur. Hún kom með lítinn hatt.','Dísa Diktafónn promised to eat her hat if you score four. She brought a small hat.')]},
 {k:'risi',hard:4,p:[I('Víkingur R.','Everton'),['isl',1,'Fylkir','KR'],I('KR','West Ham United'),['isl',1,'Grindavík','Valur'],I('Breiðablik','Fulham'),['isl',1,'Afturelding','Víkingur R.']],
  min:45,sc:[0,0],home:1,j:(a,b)=>a>b?'g':a===b?'s':b-a===1?'b':'',mt:[WD.w,WD.d,W('Tapa með einu marki','Lose by a single goal')],len:W('45 mínútur','45 minutes'),
  n:[W('Davíð hringdi','David called'),W('Of stórir skór','Shoes too big')],g:(a,b)=>W(`${a} fær miklu sterkara lið í heimsókn, ${b}, og staðan er 0–0 í hálfleik. Tapaðu með einu marki eða minna`,`${a} host a much stronger side, ${b}, and it is 0–0 at half-time. Lose by one goal or fewer`),
  b:[W('Gestirnir spurðu hvar hitt vallarhúsið væri. Þetta er vallarhúsið. Þetta er líka söluturninn.','The visitors asked where the other clubhouse was. This is the clubhouse. It is also the kiosk.'),W('Markvörðurinn er búinn að tala við stangirnar og þær segjast vera með honum í liði.','The goalkeeper has had a word with the posts and they say they are on his side.')]},
 {k:'viti',hard:2,p:[I('Stjarnan','Breiðablik'),E('West Ham United','Crystal Palace'),I('FH','KA'),E('Nottingham Forest','Leeds United'),I('Fram','Valur'),E('Bournemouth','Everton')],
  min:120,sc:[1,1],home:0,pens:1,only:'pens',j:(a,b,p)=>!p||!p.won?'':p.miss===0?'g':p.miss===1?'s':'b',mt:[W('Vinna án þess að klúðra víti','Win without missing a kick'),W('Vinna með einu klúðri','Win with one miss'),W('Vinna, sama hvernig','Win, no matter how')],len:W('Ein vítakeppni','One shoot-out'),
  n:[W('Punkturinn','The spot'),W('Fimm skyttur óskast','Five takers wanted')],g:(a,b)=>W(`Vítakeppni: ${a} gegn ${b}. Veldu fimm skyttur og vinndu`,`A shoot-out: ${a} against ${b}. Pick five takers and win`),
  b:[W('Allir ellefu horfa á skóna sína. Einhver þarf að rétta upp hönd og þú mátt benda.','All eleven are looking at their shoes. Somebody has to raise a hand, and you are allowed to point.'),W('Markvörðurinn segist lesa í augun á skyttunum. Hann gleymdi gleraugunum heima.','The goalkeeper says he reads the takers\' eyes. He left his glasses at home.')]}
];
const WIN=[W('Þetta var dagsverkið. Þú mátt fara í heita pottinn.','That is a day\'s work done. You may go to the hot tub.'),W('Geiri Gjallarhorn lýsti þessu tvisvar, einu sinni of snemma.','Geiri Gjallarhorn called it twice, once too early.'),W('Hallvarður formaður hringdi í mömmu sína til að segja henni frá þessu. Hún horfði á leikinn.','Hallvarður the chairman phoned his mother to tell her about it. She had watched the match.'),W('Pylsusalinn neitar að taka við greiðslu frá þér í dag. Bara í dag.','The hot dog man refuses to take your money today. Only today.')];
const cache={};
// n: númer dagsins (dagar frá 1. janúar 1970, miðnætti að íslenskum tíma)
const build=n=>{if(cache[n])return cache[n];const i=((n%9)+9)%9,r=Math.floor(n/9),t=TEG[(i*4+r)%9],[cc,tier,a,b]=t.p[r%t.p.length],v=r%2;
 return cache[n]={id:ID(n),dag:n,gate:1,t:'mom',cc,tier,club:a,hard:t.hard,len:t.len,led:t.only?['5','5']:t.off&&t.off[0]?[String(11-t.off[0]),'11']:t.off&&t.off[1]?['11','10']:[String(t.sc[0]),String(t.sc[1])],
  cap:W('áskorun dagsins','today\'s challenge'),n:t.n[v%t.n.length],g:t.g(a,b),b:W(t.b[v%t.b.length].is+' Leikurinn er skáldaður.',t.b[v%t.b.length].en+' The match is made up.'),
  ms:[],mom:{opp:b,home:t.home,min:t.min,sc:t.sc,off:t.off,pens:t.pens,only:t.only,j:t.j},mt:t.mt,win:WIN[n%WIN.length],kind:t.k}};
{const b=SC.def;SC.def=id=>isDag(id)?build(+String(id).slice(3)):b(id)}
{const X=SC._,b=X.keepMedal;X.keepMedal=(id,m,n)=>isDag(id)?undefined:b(id,m,n)} // dagurinn á sína eigin geymslu og telur ekki fyrir hliðin
const DAG=G.DAG={TEG,build,ID,isDag,nu:NU};
if(typeof document==='undefined'||!document.createElement||!G.render)return;

// ---------- Geymslan: {d:{númer:{n:tilraunir,m:medalía,s:úrslit}}} ----------
const KEY='vs2dag',MR={g:3,s:2,b:1},MAX=3,esc=s=>G.esc(String(s??'')),S=()=>G.S;
const get=()=>{try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');return o&&o.d?o:{d:{}}}catch(e){return {d:{}}}};
const put=o=>{try{const k=Object.keys(o.d).map(Number).sort((a,b)=>b-a);for(const x of k.slice(120))delete o.d[x];localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};
const day=n=>get().d[n]||{n:0,m:'',s:''};
const streak=()=>{const d=get().d;let n=NU(),k=0;if(!(d[n]&&d[n].m))n--;while(d[n]&&d[n].m){k++;n--}return k};
Object.assign(DAG,{day,streak,get});
const dTxt=n=>{const d=new Date(n*864e5);return T(`${d.getUTCDate()}. ${['janúar','febrúar','mars','apríl','maí','júní','júlí','ágúst','september','október','nóvember','desember'][d.getUTCMonth()]}`,`${d.getUTCDate()} ${['January','February','March','April','May','June','July','August','September','October','November','December'][d.getUTCMonth()]}`)};
const left=()=>{const ms=(NU()+1)*864e5-Date.now(),h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4);return h?T(`${h} klst. og ${m} mín`,`${h} h ${m} min`):T(`${Math.max(1,m)} mín`,`${Math.max(1,m)} min`)};
const rodTxt=k=>k===1?T('1 dagur í röð','1 day in a row'):T(`${k} dagar í röð`,`${k} days in a row`);
const dlg=(id,html,lbl)=>{const o=document.getElementById(id);if(o)o.remove();const d=document.createElement('dialog');d.id=id;d.className='scEnd dagD';d.setAttribute('aria-labelledby',lbl);d.innerHTML=html;document.body.append(d);d.showModal?d.showModal():d.setAttribute('open','');return d};
const week=()=>{const n=NU(),g=get().d;return `<ol class="dagW" aria-label="${T('Síðustu sjö dagar','The last seven days')}">${[6,5,4,3,2,1,0].map(i=>{const x=g[n-i],w=new Date((n-i)*864e5).getUTCDay();return `<li class="${i?'':'nu'}"><span aria-hidden="true">${x&&x.m?SC.medalSvg(x.m,26):`<i class="${x&&x.n?'tap':''}"></i>`}</span><small>${(G.lang==='is'?['sun','mán','þri','mið','fim','fös','lau']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'])[w]}</small><span class="sr">${x&&x.m?esc(L(SC.med[x.m])):x&&x.n?T('engin medalía','no medal'):T('ekki spilað','not played')}</span></li>`}).join('')}</ol>`};

// ---------- Kortið ----------
DAG.open=()=>{
 if(G.liveMatch&&G.liveMatch()){G.toast(T('Kláraðu leikinn fyrst. Tuttugu og tveir menn bíða.','Finish the match first. Twenty-two men are waiting.'));return}
 const n=NU(),D=build(n),x=day(n),c=SC.clubOf(D),k=streak(),o=G.country(D.cc),opp=(()=>{for(const q of G.COUNTRIES)for(const t of q.tiers)for(const z of t.clubs)if(z[0]===D.mom.opp&&(q.id===D.cc||!o.tiers.some(tt=>tt.clubs.some(y=>y[0]===D.mom.opp))))return {name:z[0],short:z[1],col:[z[2],z[3]]};return {name:D.mom.opp,short:D.mom.opp.slice(0,3).toUpperCase(),col:['#334','#fff']}})();
 const mt=SC.medalText(D),M=D.mom,done=x.n>=MAX,busy=!!(S()&&!S().mom&&!S().net);
 dlg('dagK',`<div class="scEndTop dagT"><div>${G.crest(c,64)}<b>${esc(c.name)}</b></div>${M.only?`<strong>${T('Víti','Pens')}</strong>`:`<strong>${M.sc[0]}<i>–</i>${M.sc[1]}</strong>`}<div>${G.crest(opp,64)}<b>${esc(opp.name)}</b></div></div>
 <div class="scEndB"><p class="small mut">${T('Áskorun dagsins','Challenge of the day')}, ${dTxt(n)}</p><h2 id="dagH">${esc(L(D.n))}</h2><p>${esc(L(D.b))}</p><p class="nsGoal">${esc(L(D.g))}.</p>
 <ul class="nsMed">${['g','s','b'].map((z,i)=>mt[i]?`<li>${SC.medalSvg(z,20)}<span><b>${esc(L(SC.med[z]))}</b> ${esc(mt[i])}</span></li>`:'').join('')}</ul>
 ${week()}<p>${x.m?T(`${L(SC.med[x.m])} í dag (${x.s}).`,`${L(SC.med[x.m])} today (${x.s}).`)+' ':''}${done?T(`Tilraunir dagsins eru búnar en þú mátt æfa þig. Ný áskorun eftir ${left()}.`,`You have used today's attempts but may practise. A new challenge in ${left()}.`):x.n?T(`${MAX-x.n===1?'Ein tilraun eftir':'Tvær tilraunir eftir'}. Besta útkoman gildir.`,`${MAX-x.n===1?'One attempt':'Two attempts'} left. Your best result counts.`):T('Sama áskorun fyrir alla í dag. Þrjár tilraunir, besta útkoman gildir.','The same challenge for everyone today. Three attempts, your best result counts.')}${k?` <b>${rodTxt(k)}.</b>`:''}${busy?' '+T('Ferillinn þinn bíður á meðan.','Your career waits in the meantime.'):''}</p>
 <div class="row"><button class="pri" data-dag="go">${done?T('Æfa','Practise'):x.n?T('Reyna aftur','Try again'):T('Spila','Play')}</button>${x.n?`<button data-dag="share">${T('Deila','Share')}</button>`:''}<button data-dag="x">${T('Loka','Close')}</button></div></div>`,'dagH')};
const start=()=>{
 for(const i of ['dagK','scEnd']){const d=document.getElementById(i);if(d)d.remove()}
 const s=S();if(s&&!s.mom){if(s.net){G.toast(T('Ekki hægt á meðan þú ert í Vinadeild.','Not possible while you are in a friends league.'));return}GT().hold();if(S())return}else if(s&&s.mom)G.S=null;
 G.UI.view='home';G.UI.preview=null;const nm=(G.UI.newState||{}).name;G.UI.newState={mode:'sc',tr:'',sc:ID(NU()),...(nm?{name:nm}:{})};if(!nm)try{const v=JSON.parse(localStorage.getItem('vs2mgr')||'""');if(v)G.UI.newState.name=v}catch(e){}
 G.render();G.startCareer()};
const GT=()=>G.GATES;
const home=()=>{for(const i of ['dagK','scEnd']){const d=document.getElementById(i);if(d)d.remove()}GT().release()};

// ---------- Deiling ----------
const SLOD='https://ahlidarlinunni.pages.dev/?dagur';
DAG.text=n=>{const D=build(n),x=day(n),k=streak(),nth=['','fyrstu','annarri','þriðju'][x.k||x.n]||'';
 const h=T(`Á hliðarlínunni, áskorun dagsins ${dTxt(n)}: ${L(D.n)}`,`On the Touchline, challenge of the day ${dTxt(n)}: ${L(D.n)}`);
 const r=x.m?T(`${L(SC.med[x.m])} í ${nth} tilraun, ${D.club} ${x.s} ${D.mom.opp}.`,`${L(SC.med[x.m])} on attempt ${x.k||x.n}, ${D.club} ${x.s} ${D.mom.opp}.`):T(`Engin medalía í dag, ${D.club} ${x.s} ${D.mom.opp}. Ég kenni grasinu um.`,`No medal today, ${D.club} ${x.s} ${D.mom.opp}. I blame the grass.`);
 return `${h}\n${r}${k>1?' '+rodTxt(k)+'.':''}\n${x.m==='g'?T('Nærð þú líka gulli?','Can you get gold too?'):T('Getur þú betur?','Can you do better?')}`};
const share=async()=>{const text=DAG.text(NU());try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({text,url:SLOD});return}}catch(e){if(e&&e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(text+'\n'+SLOD);G.toast(T('Textinn er á klemmuspjaldinu. Límdu hann þar sem vinirnir sjá hann.','The text is on your clipboard. Paste it where your friends will see it.'))}catch(e){G.toast(T('Ekki tókst að afrita textann.','The text could not be copied.'))}};

// ---------- Úrslitin ----------
// tilraun telst um leið og flautað er á, svo ekki sé hægt að hætta þegar illa gengur
const count=()=>{const s=S();if(!s||!s.mom||!isDag(s.mom.id)||s.mom.cnt)return;s.mom.cnt=1;const n=+s.mom.id.slice(3),o=get(),x=o.d[n]=o.d[n]||{n:0,m:'',s:''};s.mom.prac=x.n>=MAX;if(!s.mom.prac)x.n++;put(o)};
const finish=()=>{
 const s=S();if(!s||!s.mom||!isDag(s.mom.id)||!s.mom.done||s.pens)return;count();const n=+s.mom.id.slice(3),D=build(n),q=s.mom.done,sc=`${q.a}–${q.b}`+(q.p?T(` (víti ${q.p.sc[0]}–${q.p.sc[1]})`,` (pens ${q.p.sc[0]}–${q.p.sc[1]})`):'');let best=false;
 if(!s.mom.rec){s.mom.rec=1;if(!s.mom.prac){const o=get(),x=o.d[n]=o.d[n]||{n:1,m:'',s:''};if(!x.s||(MR[q.medal]||0)>(MR[x.m]||0)){best=!!q.medal;x.m=q.medal||x.m||'';x.s=sc;x.k=x.n}put(o);s.mom.best=best}}
 const x=day(n),k=streak(),w=!!q.medal,mt=SC.medalText(D),old=document.getElementById('scEnd');if(old&&old.dataset.dag)return;if(old)old.remove();
 const lf=MAX-x.n,d=dlg('scEnd',`<div class="scEndTop">${w?SC.medalSvg(q.medal,120):SC.board(D.led,'big')}</div><div class="scEndB"><h2 id="scEndH">${w?`${esc(L(SC.med[q.medal]))}!`:T('Ekki í þetta sinn','Not this time')}</h2><p class="scEndN">${esc(D.club)} ${sc} ${esc(D.mom.opp)}</p><p>${esc(w?L(D.win):T('Andaðu djúpt. Mótherjinn er líka þreyttur.','Take a deep breath. The opponent is tired too.'))}</p>
 ${week()}<p>${s.mom.prac?T('Þetta var æfing og telur ekki.','This was practice and does not count.')+' ':''}${k?`<b>${rodTxt(k)}.</b> `:''}${x.m==='g'?T(`Ný áskorun eftir ${left()}.`,`A new challenge in ${left()}.`):lf>0?`${T(lf===1?'Ein tilraun eftir.':`${lf} tilraunir eftir.`,lf===1?'One attempt left.':`${lf} attempts left.`)} ${T('Fyrir gull','For gold')}: ${esc(mt[0])}.`:T(`Tilraunirnar eru búnar. Ný áskorun eftir ${left()}.`,`No attempts left. A new challenge in ${left()}.`)}</p>
 <div class="row">${lf>0&&x.m!=='g'?`<button class="pri" data-dag="go">${T('Reyna aftur','Try again')}</button><button data-dag="share">${T('Deila','Share')}</button>`:`<button class="pri" data-dag="share">${T('Deila með vinum','Share with friends')}</button>`}<button data-dag="home">${G.UI.held||heldNow()?T('Aftur í ferilinn','Back to your career'):T('Á forsíðuna','To the start page')}</button></div></div>`,'scEndH');
 d.dataset.dag=1;d.classList.add(w?'won':'lost');d.addEventListener('cancel',e=>{e.preventDefault();home()})};
const heldNow=()=>{try{return !!localStorage.getItem('vs2save')||!!localStorage.getItem('vs2')}catch(e){return false}};

document.addEventListener('click',e=>{const s=S(),g=e.target.closest('[data-gt="leave"]');if(g&&s&&s.mom&&isDag(s.mom.id)){e.stopPropagation();e.preventDefault();home();return}
 const el=e.target.closest('[data-dag]');if(!el)return;e.stopPropagation();const k=el.dataset.dag;
 if(k==='open')DAG.open();else if(k==='go')start();else if(k==='share')share();else if(k==='home')home();else if(k==='x'){const d=document.getElementById('dagK');if(d)d.remove()}},true);
document.addEventListener('click',e=>{const d=document.getElementById('dagK');if(d&&e.target===d)d.remove()});

// ---------- Borðinn á forsíðunni og byrjunarskjánum ----------
const bar=()=>{const n=NU(),D=build(n),x=day(n),k=streak();return `<button class="dagB${x.m?' ok':''}" data-dag="open"><span class="dagS" aria-hidden="true">${x.m?SC.medalSvg(x.m,34):SC.board(D.led)}</span><span class="dagN"><b>${T('Áskorun dagsins','Challenge of the day')}: ${esc(L(D.n))}</b><small>${x.m?T(`${L(SC.med[x.m])} í húsi. Ný eftir ${left()}.`,`${L(SC.med[x.m])} secured. A new one in ${left()}.`):`${esc(D.club)} – ${esc(D.mom.opp)} · ${esc(L(D.len))}`}${k>1?` · ${rodTxt(k)}`:''}</small></span><span class="dagG">${x.m?T('Skoða','View'):T('Spila','Play')}</span></button>`};
let first=true;
{const b=G.render;G.render=(...a)=>{const r=b(...a);try{const s=S();
  if(s&&s.mom){if(G.liveMatch&&G.liveMatch()||s.pens)count();finish()}
    else if(s&&!s.net&&s.user>=0&&G.UI.view==='home'&&!s.scen){const x=day(NU());if(!(x.m||x.n>=MAX)&&!(s.fw&&s.fw.d&&!s.fw.off&&!s.fw.done)&&!document.querySelector('.dagB')){const h=document.querySelector('#main .dash .homeTop')||document.querySelector('#main .dash');if(h)h.insertAdjacentHTML(h.classList.contains('homeTop')?'afterend':'afterbegin',bar())}}
  if(first){first=false;if(/[?&]dagur\b/.test(location.search)){try{history.replaceState(null,'',location.pathname+location.hash)}catch(e){}setTimeout(DAG.open,60)}}
 }catch(e){console.warn('dagurinn',e)}return r}}

{const b=G.startScreen;if(b)G.startScreen=(...a)=>{const r=b(...a);try{const l=document.querySelector('.nsRoot[data-mode="q"] .nsQh');if(l&&!document.querySelector('.dagB'))l.insertAdjacentHTML('beforebegin',bar())}catch(e){console.warn('dagurinn',e)}return r}}

const st=document.createElement('style');st.textContent=`
.dagB{display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:12px 14px;margin:0 0 16px;border-radius:14px;background:var(--panel);border:2px solid var(--line);white-space:normal;min-height:64px}
.dash>.dagB{margin:0}.dagB:hover{border-color:var(--chalk)}.dagS{flex:none;display:grid;place-items:center;min-width:64px}.dagS .board,.dagS>*{max-width:92px}.dagS svg{max-width:44px;height:auto}.dagN{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.dagN b{font-size:16px;line-height:1.2}.dagN small{font-size:13px;color:var(--mut)}
.dagG{flex:none;font-weight:700;padding:8px 14px;border-radius:10px;background:var(--chalk);color:var(--panel)}.dagB.ok .dagG{background:var(--soft);color:var(--tx)}
.dagT{display:grid!important;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px}.dagT>div{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;color:#fff}.dagT strong{font:900 58px/1 var(--disp);color:#fff}.dagT strong i{font-style:normal;opacity:.6;margin:0 6px}
.dagW{list-style:none;display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:6px 0;padding:10px 6px;background:var(--soft);border-radius:12px}.dagW li{display:flex;flex-direction:column;align-items:center;gap:4px}.dagW li>span:first-child{height:28px;display:grid;place-items:center}.dagW i{width:16px;height:16px;border-radius:50%;border:2px solid var(--line)}.dagW i.tap{background:var(--mut);border-color:var(--mut)}.dagW small{font-size:12px;color:var(--mut)}.dagW .nu small{color:var(--tx);font-weight:700}
.dagD .nsMed{margin:0}@media (max-width:480px){.dagT strong{font-size:44px}.dagS{min-width:0}.dagG{padding:8px 11px}}`;document.head.append(st);
})(globalThis.G=globalThis.G||{});
