// features2.js — Lengri tíma skemmtun á ferlinum (allt skáldað, ekkert um raunverulegt fólk):
//  1) Lokahófið: fyndin verðlaunahátíð í lok tímabils (Gullna sætið, Rangstöðukóngurinn, Besta klippingin…) og ræða stjórans
//  2) Njósnaskýrsla um næsta mótherja á leikdegi, með leikplani sem hefur lítil áhrif (fer eftir gæðum yfirnjósnarans)
//  3) Erkióvinurinn: einn skáldaður keppinautastjóri verður erkióvinur þinn (út frá ríg, skotum og innbyrðis viðureignum),
//     skýtur á þig, sendir gjafir, og hefndarleikir skipta stuðningsmenn máli
//  4) Saga félagsins: áfangar leikmanna og stjórans, frægðarhöll og markahæstu/leikjahæstu leikmenn allra tíma
//  5) 18 nýir félagsviðburðir með vali, í sama stíl og events.js (deila tíðni með þeim, svo þeim fjölgar ekki)
// Hleðst á eftir events.js. Engar frumskrár eru snertar: allt fer í gegnum G (dayTick, finishUserMatch, seasonAwards,
// prematch, postmatch, evMsgAct, evHomeCard, render). Raunverulegir leikmenn (p.real) fá aðeins hlutlausan texta með tölum.
// Ekkert raunverulegt fé: aðeins sjóður félagsins í leiknum, kvarðaður eftir sjónvarpstekjum deildarinnar eins og í events.js.
(function(G){
'use strict';
if(!G)return;
const S=()=>G.S,is=()=>G.lang==='is',L=o=>o?(is()?G.pair(o.is,o.en):G.pair(o.en,o.is)):'';
const fill=(s,v)=>G.isFix(G.fill(s,v));
const esc=s=>G.esc(s);
const me=()=>{const s=S();return s&&s.user>=0?s.clubs[s.user]:null};
const on=()=>{const s=S();return !!(s&&!s.net&&s.user>=0&&me())};
const pk=a=>a[Math.floor(G.rand()*a.length)];
const hsh=str=>{let h=2166136261;for(const ch of String(str))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0};
const mgrN=()=>{const n=(S().manager&&S().manager.name)||'';return n&&n!=='You'?n.split(' ')[0]:(is()?'Stjóra':'Boss')};

G.dict=G.dict||{};Object.assign(G.dict,{
 'Scout report':'Njósnaskýrsla','Their form':'Gengi þeirra','Danger man':'Hættumaðurinn','Weak spot':'Veikleiki','Likely shape':'Líklegt leikkerfi',
 'Reliability':'Áreiðanleiki','Game plan':'Leikplan','Plan chosen':'Leikplan valið','Club history':'Saga félagsins','Hall of fame':'Frægðarhöll',
 'Most appearances':'Leikjahæstir','Top scorers (all time)':'Markahæstir frá upphafi','End-of-season gala':'Lokahófið','Nemesis':'Erkióvinurinn',
 'Head to head':'Innbyrðis','No one yet. Legends need 60 games or 25 goals.':'Enginn enn. Goðsagnir þurfa 60 leiki eða 25 mörk.',
 'Galas':'Lokahóf','Your speech':'Ræðan þín','Defence':'Vörnin','Midfield':'Miðjan','Attack':'Sóknin','apps':'leikir','goals':'mörk',
 'Rivalry':'Rígur','Grudge match':'Hefndarleikur','No nemesis yet. Give it time.':'Enginn erkióvinur enn. Það kemur.','Milestones':'Áfangar',
 'Statue':'Stytta','Garden gnome':'Garðdvergur','left the club':'farinn'
});

// ---------- Ástand ----------
function st(){const s=S();if(!s.f2)s.f2={v:1,open:null,sp:null,cd:{},later:[],log:[],tally:null,gala:[],caps:{},capsInit:{},hof:{},ms:{},mg:null,h2h:{},nem:null,scout:null,statue:{}};return s.f2}
G.f2State=()=>st();
const ev0=()=>G.evState?G.evState():null;
const W=c=>{const e=G.tierEconomy(c.country,c.tier);return Math.max(200,Math.round(e.tv/52))};
const amt=(c,x)=>Math.round(x*W(c)/100)*100;
const money$=(c,x)=>x?(x>0?'+':'−')+G.money(Math.abs(amt(c,x))):'';
const clampF=v=>G.clamp(Math.round(v),0,100);
function squadMorale(d,flt){for(const p of G.squad(S().user))if(!flt||flt(p))p.morale=G.clamp(Math.round((p.morale??70)+d),0,100)}
// sömu áhrif og í events.js: fé í „vikum“ af sjónvarpstekjum, stemning, mórall, traust stjórnar, orðspor, tímabundin áhrif á leiki
function fx(x,e){
 const s=S(),c=me(),ev=ev0();if(!c)return;
 if(e.money){const a=amt(c,e.money);c.bal+=a;if(ev)ev.mon=(ev.mon||0)+a;x.got=(x.got||0)+a}
 if(e.fans&&ev)ev.fans=clampF(ev.fans+e.fans);
 if(e.morale)squadMorale(e.morale);
 if(e.youth)squadMorale(e.youth,p=>p.age<=19);
 if(e.pm&&x.p)x.p.morale=G.clamp(Math.round((x.p.morale??70)+e.pm),0,100);
 if(e.cond)for(const p of G.squad(s.user))p.cond=G.clamp(p.cond+e.cond,35,100);
 if(e.conf){c.conf=G.clamp((c.conf||50)+e.conf,0,100);if(ev)ev.cf=(ev.cf||0)+e.conf}
 if(e.rep)s.manager.rep=G.clamp(s.manager.rep+e.rep,1,99);
 if(e.heat&&x.nem!=null){s.heat=s.heat||{};s.heat[x.nem]=(s.heat[x.nem]||0)+e.heat}
 if(e.mod&&ev)ev.mods.push({...e.mod,id:G.uid()});
}

// ---------- 5) Nýir félagsviðburðir ----------
const fic=c=>G.squad(c.id).filter(p=>!p.real&&p.age>=18&&!p.inj&&!p.loan);
const later=(k,days,v)=>st().later.push({k,day:S().day+days,from:S().day,v:v||{},club:S().user});
const MOD={
 cat:{k:'cat',mul:1.006,n:3,lbl:{is:'Kötturinn í klefanum',en:'The dressing-room cat'}},
 gloves:{k:'gloves',mul:1.006,n:2,lbl:{is:'Óþvegnir hanskar heppninnar',en:'The unwashed lucky gloves'}},
 lights:{k:'lights',home:true,mul:1.006,n:4,lbl:{is:'Ný flóðljós',en:'New floodlights'}},
 dim:{k:'lights',home:true,mul:.995,n:1,lbl:{is:'Hálfmyrkur vítateigur',en:'Half-dark penalty box'}},
 heat:{k:'heat',home:true,mul:1.006,n:8,lbl:{is:'Hiti undir vellinum',en:'Undersoil heating'}},
 choir:{k:'choir',home:true,mul:1.005,n:1,lbl:{is:'Karlakórinn hitaði upp stúkuna',en:'The male voice choir warmed up the crowd'}},
 bus:{k:'bus2',mul:1.004,n:2,lbl:{is:'Harmonikkan í rútunni',en:'Accordion on the team bus'}},
 nem:{k:'nemfire',mul:1.006,n:2,lbl:{is:'Myndin frá erkióvininum',en:'The nemesis\'s photo'}}
};
const EV=[
 {k:'hotdog',cond:()=>({}),v:()=>({mgr:mgrN()}),
  t:{is:'Pylsuvagninn vill nefna pylsu eftir þér',en:'The hot-dog stand wants to name a sausage after you'},
  b:{is:'Hjónin í pylsuvagninum við stúkuna vilja kynna „{mgr}-pylsuna“: tvöfalda pylsu með öllu. „Alveg eins og leikkerfið þitt: allt of mikið í gangi, en virkar stundum.“ Mynd af þér á að prýða bréfið.',en:'The couple who run the hot-dog stand want to launch the "{mgr} Banger": a double sausage with everything. "Just like your tactics: far too much going on, but sometimes it works." Your face would be on the wrapper.'},
  o:[{l:{is:'Já, með mynd og öllu',en:'Yes, face and all'},$:.4,go:x=>{fx(x,{money:.4,fans:4});return {is:'Pylsan selst eins og heitar lummur. Eftir hvern heimaleik sérðu andlitið á þér í öllum ruslatunnum bæjarins.',en:'It sells like hot cakes. After every home game your face is in every bin in town.'}}},
   {l:{is:'Já, en sem grænmetispylsa',en:'Yes, but as a veggie sausage'},$:.2,go:x=>{fx(x,{money:.2,fans:2,morale:1});return {is:'Næringarfræðingurinn er himinlifandi. Stuðningsmenn kvarta, en klára hana samt.',en:'The nutritionist is thrilled. The fans complain, but finish it anyway.'}}},
   {l:{is:'Nei, ég er ekki pylsa',en:'No, I am not a sausage'},go:x=>{fx(x,{fans:-1});return {is:'Hjónin nefna pylsuna þá eftir markverðinum. Hún selst betur en þín hefði gert, segja þau.',en:'They name it after the goalkeeper instead. It sells better than yours would have, they say.'}}}],def:1},
 {k:'cat',cond:()=>({}),
  t:{is:'Köttur hefur flutt inn í búningsklefann',en:'A cat has moved into the dressing room'},
  b:{is:'Grár flækingsköttur hefur sofið í skónum hjá vinstri bakverðinum þrjár nætur í röð. Leikmennirnir kalla hann „Varnartengilinn“ og segja að hann lesi leikinn betur en sumir í hópnum.',en:'A grey stray has slept in the left-back\'s boots three nights running. The players call him "the Holding Midfielder" and say he reads the game better than some of the squad.'},
  o:[{l:{is:'Halda honum: hann er hluti af hópnum',en:'Keep him: he is part of the squad'},go:x=>{fx(x,{morale:3,mod:MOD.cat});return {is:'Varnartengillinn fær eigin skáp. Hann mætir á allar æfingar og er sá eini sem kvartar aldrei yfir álaginu.',en:'The Holding Midfielder gets his own locker. He attends every session and is the only one who never complains about the workload.'}}},
   {l:{is:'Gera hann að opinberu lukkudýri',en:'Make him an official mascot'},$:-.05,go:x=>{fx(x,{money:-.05,fans:3,morale:1});later('cat',G.ri(6,12));return {is:'Hann fær lítinn trefil í litum félagsins. Fyrsta opinbera framkoman er á næsta heimaleik.',en:'He gets a tiny scarf in club colours. His first official appearance is at the next home game.'}}},
   {l:{is:'Finna honum gott heimili',en:'Find him a good home'},go:x=>{fx(x,{morale:-2});return {is:'Vallarstjórinn tekur hann að sér. Kötturinn situr nú á sláttuvélinni og horfir ásakandi á búningsklefann.',en:'The groundsman takes him in. The cat now sits on the mower, staring accusingly at the dressing room.'}}}],def:0},
 {k:'gloves',cond:c=>{const a=fic(c).filter(p=>p.pos==='GK');return a.length?{pid:pk(a).id}:null},
  t:{is:'{player} neitar að þvo hanskana',en:'{player} refuses to wash his gloves'},
  b:{is:'{player} hefur ekki þvegið markmannshanskana síðan í síðasta sigurleik. „Heppnin býr í lyktinni, stjóri.“ Varnarmennirnir eru farnir að standa óvenju langt frá honum í föstum leikatriðum.',en:'{player} has not washed his gloves since the last win. "The luck lives in the smell, boss." The defenders now stand unusually far from him at set pieces.'},
  o:[{l:{is:'Leyfa það: heppnin er heilög',en:'Allow it: luck is sacred'},go:x=>{fx(x,{pm:8,morale:-2,mod:MOD.gloves});return {is:'Lyktin er orðin sjálfstætt afl í vítateignum. Sóknarmenn mótherjanna hika aðeins áður en þeir fara í návígi.',en:'The smell has become a force of its own in the box. Opposition strikers hesitate before going in for a challenge.'}}},
   {l:{is:'Senda hanskana í þvott',en:'Send the gloves to the laundry'},go:x=>{fx(x,{pm:-10,morale:2});return {is:'Hanskarnir koma hreinir til baka. {player} heldur á þeim eins og dauðum fugli og starir út í loftið.',en:'The gloves come back clean. {player} holds them like a dead bird and stares into the distance.'}}},
   {l:{is:'Kaupa 30 eins pör svo hann viti ekki hvaða par er hvað',en:'Buy 30 identical pairs so he cannot tell them apart'},$:-.2,go:x=>{fx(x,{money:-.2,pm:3,morale:1});return {is:'Snjöll lausn. Samt velur hann alltaf parið sem lyktar verst. Enginn veit hvernig.',en:'Clever. He still always picks the smelliest pair. Nobody knows how.'}}}],def:1},
 {k:'number',cond:c=>{const a=fic(c).filter(p=>p.age<=30);return a.length?{pid:pk(a).id}:null},
  t:{is:'{player} vill spila í treyju númer 3,14',en:'{player} wants to wear shirt number 3.14'},
  b:{is:'{player} las bók um stærðfræði í sumarfríinu og vill nú spila í treyju númer 3,14. Knattspyrnusambandið svaraði með einu orði: „Nei.“ Hann vill að félagið berjist fyrir málinu.',en:'{player} read a maths book on holiday and now wants to wear shirt number 3.14. The FA replied with one word: "No." He wants the club to fight it.'},
  o:[{l:{is:'Berjast fyrir málinu',en:'Fight for it'},$:-.1,go:x=>{fx(x,{money:-.1,fans:3,pm:8,conf:-1});return {is:'Félagið sendir átta blaðsíðna kæru. Henni er hafnað, en bréfið fer víða og nú vilja öll börn í bænum vera „pí“.',en:'The club files an eight-page appeal. It is rejected, but the letter goes viral and now every kid in town wants to be "pi".'}}},
   {l:{is:'Bjóða honum númer 31 í staðinn',en:'Offer him number 31 instead'},go:x=>{fx(x,{pm:2});return {is:'Hann samþykkir eftir langa umhugsun. „Það er næstum því pí ef maður pírir augun.“',en:'He agrees after a long think. "It is almost pi if you squint."'}}},
   {l:{is:'Segja honum að einbeita sér að sendingunum',en:'Tell him to focus on his passing'},go:x=>{fx(x,{pm:-6});return {is:'Hann gerir það. Nú reiknar hann upphátt út horn allra sendinga á æfingum, sem þreytir alla.',en:'He does. He now calculates the angle of every pass out loud in training, which exhausts everyone.'}}}],def:1},
 {k:'dugout',cond:()=>({}),
  t:{is:'Það lekur í varamannaskýlinu',en:'The dugout is leaking'},
  b:{is:'Í síðasta heimaleik rigndi meira inni í varamannaskýlinu en úti á vellinum. Aðstoðarþjálfarinn las upp leikskýrsluna úr fötu.',en:'At the last home game it rained more inside the dugout than on the pitch. The assistant read the team sheet out of a bucket.'},
  o:[{l:{is:'Nýtt skýli með hitablæstri',en:'A new dugout with heaters'},$:-1,go:x=>{fx(x,{money:-1,conf:2,morale:2});return {is:'Nýja skýlið er svo notalegt að varamennirnir vilja helst ekki koma inn á.',en:'The new dugout is so cosy that the subs would rather not come on.'}}},
   {l:{is:'Regnhlífar með merki Regnhlífagerðarinnar Roks',en:'Umbrellas branded by Gale Umbrella Works'},$:.3,go:x=>{fx(x,{money:.3,fans:-1});return {is:'Regnhlífagerðin borgar fyrir merkið. Í fyrsta rokinu fjúka þrjár út á völl og ein í mark mótherjanna. Ekki dæmt.',en:'The umbrella firm pays for the logo. In the first gale three blow onto the pitch and one into the opposition net. Disallowed.'}}},
   {l:{is:'Bara fötur. Þetta byggir upp karakter',en:'Just buckets. It builds character'},go:x=>{fx(x,{morale:-1});later('dugout',G.ri(5,10));return {is:'Vallarstjórinn raðar fötum undir lekana. Þær eru merktar „1“ til „7“, eins og varamennirnir.',en:'The groundsman lines up buckets under the leaks. They are numbered 1 to 7, like the subs.'}}}],def:2},
 {k:'proposal',cond:()=>({}),
  t:{is:'Stuðningsmaður vill bera upp bónorð í hálfleik',en:'A fan wants to propose at half-time'},
  b:{is:'Hrafnkell í stúku C vill fara á skeljarnar í miðjuhringnum í hálfleik næsta heimaleiks. Hann spyr líka hvort lukkudýrið geti haldið á hringnum. Lukkudýrið er ekki með fingur.',en:'Hrafnkell from Stand C wants to go down on one knee in the centre circle at half-time of the next home game. He also asks if the mascot can hold the ring. The mascot has no fingers.'},
  o:[{l:{is:'Já, allt í botn: risaskjár og lúðrasveit',en:'Yes, go big: big screen and brass band'},$:-.1,go:x=>{fx(x,{money:-.1,fans:6});return {is:'Hún segir já! Stúkan tryllist. Lúðrasveitin spilar óvart vitlaust lag, en enginn tekur eftir því nema þú.',en:'She says yes! The stand erupts. The brass band plays the wrong song by mistake, but nobody notices except you.'}}},
   {l:{is:'Já, en eftir leik',en:'Yes, but after the game'},go:x=>{fx(x,{fans:3});return {is:'Bónorðið heppnast. Hún segist seinna hafa ætlað að svara fyrr, en uppbótartíminn var sjö mínútur.',en:'The proposal works. She later says she meant to answer sooner, but there were seven minutes of stoppage time.'}}},
   {l:{is:'Nei, völlurinn er vinnustaður',en:'No, the pitch is a workplace'},go:x=>{fx(x,{fans:-3});return {is:'Hrafnkell biður hennar í staðinn við pylsuvagninn. Þau fá fría pylsu og félagið er orðið vonda löggan í sögunni.',en:'Hrafnkell proposes at the hot-dog stand instead. They get a free sausage and the club is now the villain of the story.'}}}],def:1},
 {k:'youthgame',cond:c=>G.squad(c.id).filter(p=>p.age<=19).length>=2?{}:null,
  t:{is:'Unglingarnir skora á aðalliðið',en:'The youngsters challenge the first team'},
  b:{is:'Nítján ára liðið hefur sent formlega áskorun: æfingaleikur á fimmtudaginn, „nema þið séuð hræddir“. Þeir eru þegar búnir að prenta boli sem á stendur „Framtíðin er komin“.',en:'The under-19s have sent a formal challenge: a practice match on Thursday, "unless you are scared". They have already printed T-shirts reading "The future is here".'},
  o:[{l:{is:'Samþykkja: alvöru leikur',en:'Accept: a proper match'},go:x=>{if(G.rand()<.35){fx(x,{morale:-2,youth:8,fans:3,cond:-4});return {is:'Unglingarnir vinna 3–2. Bolirnir seljast upp og aðalliðið æfir þegjandi alla vikuna.',en:'The youngsters win 3–2. The T-shirts sell out and the first team trains in silence all week.'}}fx(x,{morale:3,youth:3,cond:-4});return {is:'Aðalliðið vinnur 5–1, en einn unglingurinn sólar fyrirliðann svo illa að það er sýnt aftur og aftur í klefanum.',en:'The first team win 5–1, but one youngster nutmegs the captain so badly it is replayed over and over in the dressing room.'}}},
   {l:{is:'Láta þá frekar spila við stjórnina',en:'Let them play the board instead'},go:x=>{fx(x,{fans:4,youth:5,conf:1});return {is:'Stjórnin tapar 0–11. Gjaldkerinn fær gult spjald fyrir að mótmæla á bókhaldslegum forsendum.',en:'The board lose 0–11. The treasurer is booked for dissent on accounting grounds.'}}},
   {l:{is:'Hafna: við höfum ekkert að sanna',en:'Decline: we have nothing to prove'},go:x=>{fx(x,{youth:-6});return {is:'Unglingarnir prenta nýja boli: „Þeir þorðu ekki.“',en:'The youngsters print new T-shirts: "They did not dare."'}}}],def:1},
 {k:'tvcook',cond:()=>({}),
  t:{is:'Morgunsjónvarpið vill að þú eldir í beinni',en:'Breakfast TV wants you to cook live'},
  b:{is:'Morgunþátturinn „Snemma á fótum“ vill fá þig í eldhúshornið. Þú átt að elda „uppáhaldsrétt stjórans“ á fimm mínútum, í beinni, klukkan 6:40.',en:'The morning show "Up and At \'Em" wants you in the kitchen corner. You must cook "the manager\'s favourite dish" in five minutes, live, at 6:40 am.'},
  o:[{l:{is:'Elda taktíkgraut (hafragraut í 4-4-2)',en:'Cook tactical porridge (oats in a 4-4-2)'},go:x=>{fx(x,{rep:.3,fans:3});return {is:'Þú raðar rúsínum í leikkerfi ofan á grautinn. Kynnirinn spyr af hverju vinstri kanturinn sé tómur. Þú hefur ekkert svar.',en:'You arrange raisins in formation on the porridge. The host asks why the left wing is empty. You have no answer.'}}},
   {l:{is:'Senda fyrirliðann í staðinn',en:'Send the captain instead'},go:x=>{fx(x,{morale:1,fans:1});return {is:'Fyrirliðinn býr til „sigurmáltíð“. Það er ristuð brauðsneið. Áhorfið er samt gott.',en:'The captain makes a "winning meal". It is a slice of toast. The ratings are good anyway.'}}},
   {l:{is:'Nei, ég vakna ekki klukkan sex fyrir neinn',en:'No, I do not get up at six for anyone'},go:x=>{fx(x,{fans:-1});return {is:'Þátturinn sýnir í staðinn gamalt myndband af þér að dotta á blaðamannafundi. Það hefur aldrei verið vinsælla.',en:'The show plays an old clip of you nodding off at a press conference instead. It has never been more popular.'}}}],def:1},
 {k:'chairman',cond:()=>({}),
  t:{is:'Stjórnarformaðurinn vill spila í góðgerðarleik',en:'The chairman wants to play in the charity match'},
  b:{is:'Stjórnarformaðurinn, 58 ára, vill spila fyrri hálfleikinn í árlegum góðgerðarleik félagsins „til að sýna fordæmi“. Hann hefur keypt sér skó sem eru tveimur númerum of stórir og glóa í myrkri.',en:'The chairman, 58, wants to play the first half of the annual charity match "to set an example". He has bought boots two sizes too big that glow in the dark.'},
  o:[{l:{is:'Já, og hann verður fyrirliði',en:'Yes, and he is captain'},go:x=>{fx(x,{conf:4,fans:2});if(G.rand()<.3)return {is:'Hann tognar á fyrstu mínútu en neitar að fara af velli. Stjórnin er hrærð. Hann haltrar enn, brosandi.',en:'He pulls a muscle in the first minute but refuses to come off. The board is moved. He is still limping, smiling.'};return {is:'Hann skorar úr víti sem markvörðurinn lagði sig sérstaklega fram um að verja ekki. Hann talar ekki um annað.',en:'He scores a penalty the keeper made a special effort not to save. He talks about nothing else.'}}},
   {l:{is:'Já, en bara síðustu fimm mínúturnar',en:'Yes, but only the last five minutes'},go:x=>{fx(x,{conf:2});return {is:'Hann snertir boltann einu sinni og fær dynjandi lófaklapp. Myndin er komin í ramma á skrifstofunni hans.',en:'He touches the ball once and gets a standing ovation. The photo is already framed in his office.'}}},
   {l:{is:'Nei, tryggingarnar leyfa það ekki',en:'No, the insurance will not allow it'},go:x=>{fx(x,{conf:-3});return {is:'Hann tekur því vel. Á yfirborðinu. Næsta fjárbeiðni þín verður lesin mjög, mjög vandlega.',en:'He takes it well. On the surface. Your next budget request will be read very, very carefully.'}}}],def:1},
 {k:'floodlight',cond:()=>({}),
  t:{is:'Eitt flóðljósið lýsir bara á pylsuvagninn',en:'One floodlight only lights up the hot-dog stand'},
  b:{is:'Eftir storminn í síðustu viku lýsir eitt flóðljósanna aðeins upp pylsuvagninn. Vagninn hefur aldrei selt meira. Hálfur vítateigurinn er hins vegar í myrkri.',en:'Since last week\'s storm one floodlight only lights up the hot-dog stand. It has never sold more. Half the penalty box, however, is in the dark.'},
  o:[{l:{is:'Nýtt og betra ljósakerfi',en:'A new, better lighting system'},$:-1.2,go:x=>{fx(x,{money:-1.2,fans:3,conf:1,mod:MOD.lights});return {is:'Völlurinn er bjartur og jafnt lýstur. Leikmennirnir segjast sjá boltann betur. Markvörðurinn segist sjá eigin mistök betur.',en:'The pitch is bright and evenly lit. The players say they see the ball better. The keeper says he sees his own mistakes better.'}}},
   {l:{is:'Snúa ljósinu til baka',en:'Point it back at the pitch'},$:-.15,go:x=>{fx(x,{money:-.15});return {is:'Rafvirkinn snýr því aftur. Hjónin í pylsuvagninum syrgja í heila viku.',en:'The electrician turns it back. The hot-dog couple mourn for a whole week.'}}},
   {l:{is:'Láta vagninn borga hluta rafmagnsins',en:'Make the stand pay part of the power bill'},$:.2,go:x=>{fx(x,{money:.2,mod:MOD.dim});return {is:'Samningurinn er undirritaður. Næsti heimaleikur fer að hluta fram í hálfrökkri, en pylsurnar hafa aldrei litið betur út.',en:'Deal signed. The next home game is played partly in the gloom, but the sausages have never looked better.'}}}],def:1},
 {k:'heating',cond:()=>{const mo=G.ymd(S().day)[1];return mo>=9||mo<=3?{}:null},v:c=>({m:G.money(amt(c,2.5))}),
  t:{is:'Verkfræðingur býðst til að leggja hita undir völlinn',en:'An engineer offers undersoil heating'},
  b:{is:'Verkfræðingurinn Dóra Dæla segir að það kosti „aðeins“ {m} að leggja hitalagnir undir grasið. „Þá frýs ekkert nema varnarleikurinn ykkar.“',en:'Engineer Dóra Pump says it will cost "only" {m} to lay heating pipes under the grass. "Then nothing will freeze except your defending."'},
  o:[{l:{is:'Leggja hitann',en:'Install it'},$:-2.5,go:x=>{fx(x,{money:-2.5,conf:2,mod:MOD.heat});return {is:'Grasið er grænt í janúar. Fuglar bæjarins mæta á æfingar til að ylja sér á tánum.',en:'The grass is green in January. The town\'s birds turn up at training to warm their feet.'}}},
   {l:{is:'Bara undir varamannaskýlinu',en:'Just under the dugout'},$:-.4,go:x=>{fx(x,{money:-.4,morale:2});return {is:'Varamennirnir eru hamingjusamasta fólk í heimi. Byrjunarliðsmenn hafa beðið um að fá að sitja á bekknum.',en:'The subs are the happiest people alive. Starters have asked to be dropped to the bench.'}}},
   {l:{is:'Nei, kuldinn herðir menn',en:'No, the cold toughens them up'},go:x=>{fx(x,{morale:-1,fans:1});return {is:'Stuðningsmenn eru stoltir. Leikmennirnir eru í tvennum sokkum og þrennum nærbuxum.',en:'The fans are proud. The players wear two pairs of socks and three pairs of pants.'}}}],def:2},
 {k:'handball',cond:()=>({}),
  t:{is:'Yfirnjósnarinn fór á handboltaleik',en:'The chief scout went to a handball match'},
  b:{is:'Yfirnjósnarinn fór á rangan völl í gær og horfði á handboltaleik í tvo tíma áður en hann tók eftir einhverju. Nú vill hann ólmur semja við markvörð handboltaliðsins: „Hann ver allt sem kemur á hann. Allt.“',en:'The chief scout went to the wrong venue yesterday and watched two hours of handball before noticing anything. Now he desperately wants to sign their goalkeeper: "He saves everything. Everything."'},
  o:[{l:{is:'Bjóða honum á reynslu',en:'Offer him a trial'},$:-.05,go:x=>{fx(x,{money:-.05});later('handball',G.ri(4,9));return {is:'Handboltamarkvörðurinn mætir á æfingu á mánudaginn. Hann spyr hvar línan sé.',en:'The handball keeper arrives for training on Monday. He asks where the six-metre line is.'}}},
   {l:{is:'Senda njósnarann á námskeið í kortalestri',en:'Send the scout on a map-reading course'},$:-.05,go:x=>{fx(x,{money:-.05,conf:1});return {is:'Hann kemur heim með vottorð og nýjan áttavita. Hann villtist á leiðinni heim af námskeiðinu.',en:'He comes back with a certificate and a new compass. He got lost on the way home from the course.'}}},
   {l:{is:'Hlæja og láta málið niður falla',en:'Laugh and let it go'},go:x=>{fx(x,{morale:1});return {is:'Sagan fer hratt um klefann. Á jólagleðinni fær njósnarinn landakort af bænum að gjöf, innrammað.',en:'The story spreads round the dressing room. At the Christmas party the scout is given a framed map of the town.'}}}],def:2},
 {k:'dance',cond:c=>{const a=fic(c).filter(p=>p.age<=27);return a.length?{pid:pk(a).id}:null},
  t:{is:'{player} vill að allt liðið læri fögnuðinn hans',en:'{player} wants the whole team to learn his celebration'},
  b:{is:'{player} hefur samið 40 sekúndna fögnuð með snúningi, hnébeygju og einhverju sem hann kallar „ryksuguna“. Myndband af honum að æfa sig í sturtunni hefur fengið 80 þúsund áhorf á myndbandavefnum Klippu.',en:'{player} has choreographed a 40-second celebration with a spin, a squat and something he calls "the hoover". A clip of him rehearsing in the shower has 80,000 views on the video site Snipz.'},
  o:[{l:{is:'Allir læra hann, líka þú',en:'Everyone learns it, you included'},go:x=>{fx(x,{morale:3,fans:4,rep:.2,pm:6});return {is:'Æfingin breytist í danstíma í tuttugu mínútur. Þú dettur í ryksugunni. Myndbandið af því fær milljón áhorf.',en:'Training turns into a dance class for twenty minutes. You fall over doing the hoover. That clip gets a million views.'}}},
   {l:{is:'Bara hann, og styttri útgáfa',en:'Just him, and a shorter version'},go:x=>{fx(x,{pm:5});return {is:'Hann styttir hann niður í 25 sekúndur. Dómarinn þarf samt að bíða aðeins með að flauta.',en:'He cuts it to 25 seconds. The referee still has to wait a little before restarting.'}}},
   {l:{is:'Bannað. Fagnið með því að hlaupa til baka',en:'Banned. Celebrate by running back'},go:x=>{fx(x,{pm:-8,conf:1});return {is:'Hann fagnar næsta marki með því að hlaupa til baka, mjög hægt, með ásakandi svip. Það verður nýi fögnuðurinn hans.',en:'He celebrates his next goal by jogging back, very slowly, with an accusing look. It becomes his new celebration.'}}}],def:1},
 {k:'cakes',cond:c=>{const a=fic(c);return a.length?{pid:pk(a).id}:null},
  t:{is:'Kökubasarinn hvarf',en:'The bake sale has vanished'},
  b:{is:'Kvenfélagið bakaði 140 kleinur og tólf hjónabandssælur fyrir kökubasar til styrktar yngri flokkunum. Í morgun var allt horfið. Það sást til {playerE} á bílastæðinu með flórsykur í skegginu.',en:'The women\'s guild baked 140 twisted doughnuts and twelve rhubarb crumbles for a bake sale for the youth teams. This morning it was all gone. {player} was seen in the car park with icing sugar in his beard.'},
  o:[{l:{is:'Hann borgar allt og bakar sjálfur fyrir næsta basar',en:'He pays for it all and bakes for the next sale himself'},go:x=>{fx(x,{pm:-6,fans:3});return {is:'Hann eyðir helginni í eldhúsi kvenfélagsins. Kleinurnar hans eru ljótar en seljast upp á tíu mínútum.',en:'He spends the weekend in the guild kitchen. His doughnuts are ugly but sell out in ten minutes.'}}},
   {l:{is:'Félagið borgar og allt liðið mætir með nýjan bakstur',en:'The club pays and the whole squad brings new baking'},$:-.1,go:x=>{fx(x,{money:-.1,fans:4,morale:1});return {is:'Kvenfélagið fyrirgefur, en tekur af öllum loforð um að snerta aldrei hjónabandssæluna aftur.',en:'The guild forgives them, but makes everyone promise never to touch the crumble again.'}}},
   {l:{is:'Ekkert sannað. Flórsykur getur komið hvaðan sem er',en:'Nothing is proven. Icing sugar can come from anywhere'},go:x=>{fx(x,{fans:-4,pm:4});return {is:'Kvenfélagið setur upp skilti við basarinn: „Leikmönnum bannaður aðgangur“. Það stendur enn.',en:'The guild puts up a sign at the stall: "No players allowed". It is still there.'}}}],def:1},
 {k:'nemgift',cond:()=>{const n=nemesis();return n?{nem:n.id,gift:pk([0,1,2])}:null},
  v:(c,v)=>{const o=S().clubs[v.nem],b=G.bossOf(o);return {boss:b.n,opp:o.name,gift:L([{is:'innrömmuð mynd af honum sjálfum að fagna á hliðarlínunni',en:'a framed photo of himself celebrating on the touchline'},{is:'bókin „Varnarleikur fyrir byrjendur“ með ástarkveðju',en:'the book "Defending for Beginners", with love'},{is:'dagatal þar sem allir leikdagar gegn þér eru merktir með broskarli',en:'a calendar with every match against you marked with a smiley face'}][v.gift])}},
  t:{is:'{boss} sendi þér gjöf',en:'{boss} sent you a present'},
  b:{is:'{boss}, stjóri {opp}, sendi þér pakka. Í honum er {gift}. Á kortinu stendur: „Til að hengja upp á skrifstofunni. Kær kveðja.“',en:'{boss}, the {opp} manager, sent you a parcel. Inside is {gift}. The card says: "For your office wall. Warmest regards."'},
  o:[{l:{is:'Hengja hana upp í klefanum til að kveikja í mönnum',en:'Hang it in the dressing room for motivation'},go:x=>{fx(x,{morale:2,mod:MOD.nem});return {is:'Gjöfin hangir yfir dyrunum. Leikmennirnir horfa á hana á leiðinni út á völl. Sumir urra.',en:'It hangs above the door. The players stare at it on the way out. Some of them growl.'}}},
   {l:{is:'Senda til baka enn stærri gjöf',en:'Send back an even bigger present'},$:-.1,go:x=>{fx(x,{money:-.1,fans:3,heat:2});return {is:'Þú sendir honum risastóra köku í laginu eins og deildartaflan, með ykkur fyrir ofan. Hann sendir hana til baka, borðaða.',en:'You send him a giant cake shaped like the league table, with you above them. He sends it back, eaten.'}}},
   {l:{is:'Þakka kurteislega fyrir',en:'Thank him politely'},go:x=>{fx(x,{rep:.2});return {is:'Þú sendir þakkarkort. Hann verður bálreiður yfir því að hafa ekki fengið neina reiði til baka.',en:'You send a thank-you card. He is furious that he got no fury back.'}}}],def:2},
 {k:'statue',cond:c=>{const f=st(),cp=f.caps[c.id]||{};const a=G.squad(c.id).filter(p=>!p.real&&!f.statue[p.id]&&cp[p.id]&&cp[p.id][0]>=100);return a.length?{pid:pk(a).id,a:cp[a[0].id][0]}:null},
  v:(c,v)=>{const cp=(st().caps[c.id]||{})[v.pid];return {a:cp?cp[0]:100}},
  t:{is:'Stuðningsmenn vilja styttu af {playerD}',en:'The fans want a statue of {player}'},
  b:{is:'Eftir {a} leiki fyrir félagið vilja stuðningsmenn reisa styttu af {playerD} við aðalinnganginn. Myndhöggvari bæjarins hefur hingað til mest gert garðdverga.',en:'After {a} games for the club, the fans want a statue of {player} at the main entrance. The town sculptor has mostly made garden gnomes until now.'},
  o:[{l:{is:'Brons, í fullri stærð',en:'Bronze, life-size'},$:-1,go:x=>{fx(x,{money:-1,fans:6,pm:15});if(x.p)st().statue[x.p.id]='statue';return {is:'Styttan er afhjúpuð. Hún líkist {playerD} nokkuð vel, ef maður horfir á hana frá hlið, í rökkri.',en:'The statue is unveiled. It looks quite like {player}, from the side, at dusk.'}}},
   {l:{is:'Garðdvergur í hans mynd',en:'A garden gnome in his likeness'},$:-.1,go:x=>{fx(x,{money:-.1,fans:4,pm:8});if(x.p)st().statue[x.p.id]='gnome';return {is:'Dvergurinn er settur við innganginn og verður strax vinsælasta myndefni bæjarins. {player} heldur því fram að hann sé hærri en dvergurinn.',en:'The gnome goes up by the entrance and becomes the most photographed thing in town. {player} insists he is taller than the gnome.'}}},
   {l:{is:'Of snemmt, hann er enn að spila',en:'Too soon, he is still playing'},go:x=>{fx(x,{pm:-4});if(x.p)st().statue[x.p.id]='no';return {is:'{player} segist skilja það. Hann gengur samt hægt fram hjá innganginum á hverjum degi, eins og hann sé að mæla plássið.',en:'{player} says he understands. He still walks slowly past the entrance every day, as if measuring the space.'}}}],def:1},
 {k:'teambus',cond:()=>({}),
  t:{is:'Rútubílstjórinn vill ráða tónlistinni',en:'The bus driver wants to choose the music'},
  b:{is:'Steini á rútunni hefur keyrt liðið í 22 ár og hefur nú sett reglur: í útileikjum er aðeins spiluð harmonikkutónlist. „Hún róar taugarnar.“ Leikmannaráðið hefur boðað til neyðarfundar.',en:'Steini the bus driver has driven the team for 22 years and has now laid down the law: on away trips only accordion music is played. "It calms the nerves." The players\' committee has called an emergency meeting.'},
  o:[{l:{is:'Steini ræður: harmonikka alla leið',en:'Steini decides: accordion all the way'},go:x=>{fx(x,{morale:-2,mod:MOD.bus});return {is:'Leikmennirnir kvarta fyrstu tvo tímana. Eftir það dotta allir og mæta úthvíldir. Steini brosir í baksýnisspeglinum.',en:'The players moan for the first two hours. Then everyone dozes off and arrives well rested. Steini smiles in the mirror.'}}},
   {l:{is:'Skiptast á: annað hvert lag',en:'Take turns: every other song'},go:x=>{fx(x,{morale:1});return {is:'Málamiðlun. Ferðin breytist í söngvakeppni og varamarkvörðurinn reynist vera tenór.',en:'A compromise. The trip turns into a singing contest and the reserve keeper turns out to be a tenor.'}}},
   {l:{is:'Heyrnartól fyrir alla',en:'Headphones for everyone'},$:-.15,go:x=>{fx(x,{money:-.15,morale:1});return {is:'Allir með sín heyrnartól. Steini syngur hærra en áður til að bæta upp fyrir þögnina.',en:'Everyone has headphones on. Steini sings louder than ever to make up for the silence.'}}}],def:1},
 {k:'choir',cond:()=>({}),
  t:{is:'Karlakórinn vill syngja fyrir leik',en:'The male voice choir wants to sing before kick-off'},
  b:{is:'Karlakór bæjarins, 46 menn með meðalaldur 71 ár, vill syngja fyrir næsta heimaleik. Þeir hafa æft nýja útsetningu á stuðningslaginu í fimm röddum og eru „næstum því“ búnir að læra textann.',en:'The town\'s male voice choir, 46 men with an average age of 71, wants to sing before the next home game. They have rehearsed a new five-part arrangement of the club song and "almost" know the words.'},
  o:[{l:{is:'Já, á miðjum vellinum',en:'Yes, in the centre circle'},go:x=>{fx(x,{fans:4,mod:MOD.choir});return {is:'Fimmta röddin klikkar, en stúkan stendur upp og tárast. Mótherjarnir virðast ráðvilltir.',en:'The fifth part goes astray, but the stand rises in tears. The opposition look confused.'}}},
   {l:{is:'Já, en í hálfleik, úr stúkunni',en:'Yes, but at half-time, from the stand'},go:x=>{fx(x,{fans:2});return {is:'Þeir syngja í hálfleik. Enginn heyrir neitt fyrir röðinni við pylsuvagninn, en það er falleg stemning.',en:'They sing at half-time. Nobody hears a thing over the hot-dog queue, but the atmosphere is lovely.'}}},
   {l:{is:'Nei takk',en:'No thanks'},go:x=>{fx(x,{fans:-2});return {is:'Kórinn syngur samt, á bílastæðinu. Hann er betri en búist var við og mun aldrei gleyma þessu.',en:'The choir sings anyway, in the car park. It is better than expected and it will never forget this.'}}}],def:1}
];
const LATER={
 cat:x=>{fx(x,{fans:3});return {t:{is:'Lukkukötturinn mætti',en:'The mascot cat made his debut'},b:{is:'Kötturinn neitaði að ganga inn á völlinn með liðinu, en svaf á miðjupunktinum allan hálfleikinn. Stúkan klappaði meira fyrir honum en fyrir fyrra markinu.',en:'The cat refused to walk out with the team, but slept on the centre spot for all of half-time. He got a bigger cheer than the first goal.'}}},
 handball:x=>{fx(x,{fans:2,morale:2});return {t:{is:'Handboltamarkvörðurinn á reynslu',en:'The handball keeper\'s trial'},b:{is:'Hann varði öll skot á æfingunni. Því miður tók hann boltann líka upp með höndunum fyrir utan teig í þrítugasta sinn. Hann fór aftur í handboltann, sáttur, og gaf öllum hópnum miða á næsta leik.',en:'He saved every shot in training. Sadly he also picked the ball up outside the box for the thirtieth time. He went back to handball, happy, and gave the whole squad tickets to his next match.'}}},
 dugout:x=>{fx(x,{morale:-1});return {t:{is:'Föturnar í varamannaskýlinu',en:'The buckets in the dugout'},b:{is:'Fata númer 4 fylltist í fyrri hálfleik og aðstoðarþjálfarinn fékk kvef. Hann flautar nú í nefið í stað flautunnar.',en:'Bucket number 4 overflowed in the first half and the assistant caught a cold. He now whistles through his nose instead of the whistle.'}}}
};
// þessir viðburðir tala um næsta (eða síðasta) heimaleik og passa ekki í löngu fríi
const ONLY_SEASON=['dugout','proposal','choir','gloves','dance','floodlight','teambus'];
function openEvent(){
 if(G.maUpp&&!G.maUpp())return;const s=S(),c=me(),f=st(),ev=ev0();if(!ev)return;const nf=G.userFixture&&G.userFixture(),soon=nf&&nf.d-s.day<=21;
 const pool=EV.filter(e=>!(f.cd[e.k]>s.day)&&(soon||!ONLY_SEASON.includes(e.k)));if(!pool.length)return;
 G.shuffle(pool);
 for(const e of pool){let v=null;try{v=e.cond(c)}catch(err){v=null}if(!v)continue;
  const p=v.pid!=null?s.players.find(q=>q.id===v.pid):null;
  const vv={...v,...(e.v?e.v(c,v):{}),club:c.name,player:p?p.n:'',playerD:p?G.nm(p.n,'þgf'):'',playerE:p?G.nm(p.n,'ef'):''};
  const id=G.uid();f.open={id,k:e.k,v:vv,club:s.user,exp:s.day+10};f.cd[e.k]=s.day+G.ri(340,560);
  ev.next=s.day+999; // events.js bíður á meðan
  G.inbox({type:'dilemma',action:'ev',f2:'ev',evid:id,important:true,title:fill(L(e.t),vv),body:fill(L(e.b),vv)});
  return true}
}
function answer(id,oi,auto){
 const s=S(),f=st(),o=f.open;if(!o||o.id!==id)return null;
 const e=EV.find(x=>x.k===o.k),op=e&&e.o[oi];f.open=null;const ev=ev0();if(ev)ev.next=s.day+G.ri(13,22);if(!op||o.club!==s.user)return null;
 const x={p:o.v.pid!=null?s.players.find(q=>q.id===o.v.pid):null,nem:o.v.nem};
 const r=op.go(x)||{};const txt=fill(L(r),o.v)+(x.got?` (${x.got>0?'+':'−'}${G.money(Math.abs(x.got))})`:'');
 const m=s.inbox.find(q=>q.evid===id);if(m){m.evDone=1;m.evRes=(auto?G.t('Assistant')+': ':'')+fill(L(op.l),o.v)+' → '+txt}
 f.log.unshift({day:s.day,k:o.k,o:oi,l:fill(L(op.l),o.v),t:fill(L(e.t),o.v)});if(f.log.length>30)f.log.length=30;
 return txt}
G.f2Answer=(id,oi)=>answer(id,oi,false);
G.F2_EVENTS=EV;

// ---------- 3) Erkióvinurinn ----------
function nemesis(){const f=st();if(!f.nem)return null;const s=S(),c=s.clubs[f.nem.id];if(!c||c.id===s.user)return null;return f.nem}
G.f2Nemesis=()=>{const n=on()&&nemesis();return n?{...n,club:S().clubs[n.id],boss:G.bossOf(S().clubs[n.id]),h2h:st().h2h[n.id]||[0,0,0]}:null};
const FEUD_D={'Kaffibollastríðið':'Kaffibollastríðinu','Bindisslagurinn':'Bindisslagnum','Hliðarlínuhasarinn':'Hliðarlínuhasarnum','Vatnsflöskudeilan':'Vatnsflöskudeilunni','Úlpustríðið':'Úlpustríðinu'}; // þágufall á eftir „í“
const FEUD=[{is:'Kaffibollastríðið',en:'the Coffee Cup War'},{is:'Bindisslagurinn',en:'the Battle of the Ties'},{is:'Hliðarlínuhasarinn',en:'the Touchline Tussle'},{is:'Vatnsflöskudeilan',en:'the Water Bottle Feud'},{is:'Úlpustríðið',en:'the Big Coat War'}];
function nemScore(id){const s=S(),f=st(),h=f.h2h[id]||[0,0,0],heat=(s.heat||{})[id]||0;return heat+h[2]*1.5+h[1]*.5+h[0]*.3+(G.isRival&&G.isRival(s.user,id)?3:0)+(h[0]+h[1]+h[2]>=2?1:0)}
function nemWeekly(){
 const s=S(),f=st(),c=me();if(f.nem&&(f.nem.id===s.user)){f.nem=null}
 const pool=s.clubs.filter(x=>x.id!==s.user&&x.country===c.country&&((s.heat||{})[x.id]||f.h2h[x.id]));
 let best=null,bv=0;for(const x of pool){const v=nemScore(x.id);if(v>bv){bv=v;best=x}}
 const cur=f.nem?nemScore(f.nem.id):0;
 const need=(f.mg||0)>=25?3.5:5; // eftir heilt tímabil nægir minna: einhver tekur þig alltaf persónulega
 if(best&&bv>=need&&G.sum(f.h2h[best.id]||[0])>=1&&(!f.nem||(best.id!==f.nem.id&&bv>=cur+4))){
  const boss=G.bossOf(best),feud=pk(FEUD),h=f.h2h[best.id]||[0,0,0],nm=h[0]+h[1]+h[2],nIs=nm===1?'eina viðureign':nm+' viðureignir',nEn=nm===1?'one meeting':nm+' meetings';f.nem={id:best.id,since:s.day,feud};
  G.inbox({type:'news',important:true,pic:'press',title:(is()?G.pair(`Það er opinbert: ${boss.n} er erkióvinur þinn`,`It is official: ${boss.n} is your nemesis`):G.pair(`It is official: ${boss.n} is your nemesis`,`Það er opinbert: ${boss.n} er erkióvinur þinn`)),
   body:(is()?G.pair(`Eftir ${nIs}, nokkur skot í fjölmiðlum og eitt atvik með vatnsflösku er það staðfest: ${boss.n}, stjóri ${best.name}, er erkióvinur þinn. Fjölmiðlar eru þegar farnir að kalla þetta „${feud.is}“. Hefndarleikir gegn honum skipta stuðningsmenn meira máli.`,`After ${nEn}, a few digs in the press and one incident with a water bottle, it is confirmed: ${boss.n}, the ${best.name} manager, is your nemesis. The media are already calling it ${feud.en}. Grudge matches against him matter more to the fans.`):G.pair(`After ${nEn}, a few digs in the press and one incident with a water bottle, it is confirmed: ${boss.n}, the ${best.name} manager, is your nemesis. The media are already calling it ${feud.en}. Grudge matches against him matter more to the fans.`,`Eftir ${nIs}, nokkur skot í fjölmiðlum og eitt atvik með vatnsflösku er það staðfest: ${boss.n}, stjóri ${best.name}, er erkióvinur þinn. Fjölmiðlar eru þegar farnir að kalla þetta „${feud.is}“. Hefndarleikir gegn honum skipta stuðningsmenn meira máli.`))});
  return}
 const n=nemesis();if(n&&G.rand()<.12)nemTaunt(n)}
const TAUNTS=[
 {is:'{boss} segist hafa sett mynd af {mgr} á pílukastspjaldið í kaffistofunni hjá {opp}. „Það hittir enginn. Ekki frekar en liðið hans.“',en:'{boss} says he has put a photo of {mgr} on the dartboard in the {opp} staff room. "Nobody ever hits it. Just like his team."'},
 {is:'{boss} mætti í sjónvarpsviðtal í bol með mynd af sjálfum sér að hlæja. Hann neitaði að útskýra af hverju.',en:'{boss} turned up for a TV interview in a T-shirt with a picture of himself laughing. He refused to explain why.'},
 {is:'{boss} hefur nefnt nýja hundinn sinn í höfuðið á þér. „Hann geltir mikið en gerir lítið,“ segir hann.',en:'{boss} has named his new dog after you. "He barks a lot but does very little," he says.'},
 {is:'{boss} sendi deildinni 300 orða kvörtun um að þú „brosir of mikið á hliðarlínunni“.',en:'{boss} has sent the league a 300-word complaint that you "smile too much on the touchline".'},
 {is:'{boss} lét spila stuðningslagið ykkar á hálfum hraða í hálfleik hjá {opp}. „Það passar betur við hraðann á vörninni þeirra.“',en:'{boss} had your club song played at half speed during half-time at {opp}. "It matches the pace of their defence."'},
 {is:'{boss} segist ekki muna hvað þú heitir, en hann man „hvert einasta mark“ sem lið hans hefur skorað gegn þér.',en:'{boss} says he cannot remember your name, but he remembers "every single goal" his team has scored against you.'},
 {is:'{boss} hefur sést á æfingum {opp} í úlpu sem er nákvæmlega eins og þín, bara einu númeri stærri.',en:'{boss} has been seen at {opp} training in a coat exactly like yours, just one size bigger.'}
];
function nemTaunt(n){const s=S(),o=s.clubs[n.id],b=G.bossOf(o);if(G.media)G.media({kind:'gossip',pic:'press',outlet:(is()?G.pair('Hliðarlínan','The Touchline'):G.pair('The Touchline','Hliðarlínan')),author:b.n,role:(is()?'stjóri ':'manager, ')+o.name,title:(is()?G.pair(`${b.n} er ekki hættur`,`${b.n} is at it again`):G.pair(`${b.n} is at it again`,`${b.n} er ekki hættur`)),body:fill(L(G.pickNew?G.pickNew(TAUNTS):pk(TAUNTS)),{boss:b.n,opp:o.name,mgr:mgrN()})})}
function nemAfter(f,res){
 const s=S(),n=nemesis();if(!n)return;const oppId=f.h===s.user?f.a:f.h;if(oppId!==n.id)return;
 const o=s.clubs[n.id],b=G.bossOf(o),ev=ev0(),feud=is()?FEUD_D[n.feud.is]||n.feud.is:L(n.feud);
 if(res>0){if(ev)ev.fans=clampF(ev.fans+3);squadMorale(2);
  G.inbox({type:'news',pic:'celebrate',title:(is()?G.pair(`Hefndin er sæt: ${b.n} sigraður`,`Sweet revenge over ${b.n}`):G.pair(`Sweet revenge over ${b.n}`,`Hefndin er sæt: ${b.n} sigraður`)),body:(is()?G.pair(`Nýr kafli í ${feud}: ${b.n} yfirgaf völlinn án þess að taka í höndina á þér og sást síðar sparka í keilu á bílastæðinu. Stuðningsmenn syngja um þetta alla leiðina heim.`,`A new chapter in ${feud}: ${b.n} left without shaking your hand and was later seen kicking a traffic cone in the car park. The fans sing about it all the way home.`):G.pair(`A new chapter in ${feud}: ${b.n} left without shaking your hand and was later seen kicking a traffic cone in the car park. The fans sing about it all the way home.`,`Nýr kafli í ${feud}: ${b.n} yfirgaf völlinn án þess að taka í höndina á þér og sást síðar sparka í keilu á bílastæðinu. Stuðningsmenn syngja um þetta alla leiðina heim.`))})}
 else if(res<0){if(ev)ev.fans=clampF(ev.fans-1);
  G.inbox({type:'news',pic:'sad',title:(is()?G.pair(`${b.n} fagnar`,`${b.n} gloats`):G.pair(`${b.n} gloats`,`${b.n} fagnar`)),body:(is()?G.pair(`${b.n} fagnaði sigrinum með því að gefa þér áritaða mynd af lokastöðunni. Hún er í ramma. Ramminn er fallegur, sem gerir þetta verra.`,`${b.n} celebrated by handing you a signed photo of the final score. It is framed. The frame is lovely, which makes it worse.`):G.pair(`${b.n} celebrated by handing you a signed photo of the final score. It is framed. The frame is lovely, which makes it worse.`,`${b.n} fagnaði sigrinum með því að gefa þér áritaða mynd af lokastöðunni. Hún er í ramma. Ramminn er fallegur, sem gerir þetta verra.`))})}
 else G.inbox({type:'news',title:(is()?G.pair(`Jafnt í ${feud}`,`Stalemate in ${feud}`):G.pair(`Stalemate in ${feud}`,`Jafnt í ${feud}`)),body:(is()?G.pair(`Hvorugur stjórinn vildi taka í höndina á hinum, svo þið tókust í olnboga. Það var vandræðalegt fyrir alla.`,`Neither manager would shake hands, so you bumped elbows instead. It was awkward for everyone.`):G.pair(`Neither manager would shake hands, so you bumped elbows instead. It was awkward for everyone.`,`Hvorugur stjórinn vildi taka í höndina á hinum, svo þið tókust í olnboga. Það var vandræðalegt fyrir alla.`))});
}

// ---------- 4) Saga félagsins: leikir, mörk, áfangar og frægðarhöll ----------
// caps[félag][leikmaður] = [leikir, mörk, nafn, staða, raunverulegur(1/0), farinn(1/0)]
function capsFor(cid){
 const s=S(),f=st();f.caps[cid]=f.caps[cid]||{};const cp=f.caps[cid];
 if(!f.capsInit[cid]){f.capsInit[cid]=1;const c=s.clubs[cid];
  for(const p of G.squad(cid)){let a=0,g=0;for(const r of (p.hx||[]))if(r[1]===c.name){a+=r[2]||0;g+=r[3]||0}if(p.st){a+=p.st.apps||0;g+=p.st.g||0}if(a>0)cp[p.id]=[a,g,p.n,p.pos,p.real?1:0,0]}}
 return cp}
const MS_A=[50,100,150,200,300,400],MS_G=[25,50,75,100,150];
const MS_FUN={
 a50:{is:'Hópurinn söng fyrir hann í rútunni. Illa, en af einlægni.',en:'The squad sang for him on the bus. Badly, but sincerely.'},
 a100:{is:'Félagið gaf honum innrammaða treyju og 5% afslátt í pylsuvagninum til æviloka.',en:'The club gave him a framed shirt and a lifetime 5% discount at the hot-dog stand.'},
 a150:{is:'Vallarþulurinn hefur loksins lært að segja nafnið hans rétt.',en:'The stadium announcer has finally learned to pronounce his name.'},
 a200:{is:'Hann fær merkt bílastæði, við hliðina á stæði lukkudýrsins.',en:'He gets his own named parking space, next to the mascot\'s.'},
 a300:{is:'Bæjarstjórnin ræðir hvort nefna eigi hringtorg eftir honum. Hringtorgið er umdeilt.',en:'The council is debating naming a roundabout after him. The roundabout is controversial.'},
 a400:{is:'Stuðningsmenn segja að hann sé orðinn hluti af vellinum, eins og hornfánarnir.',en:'The fans say he is part of the ground now, like the corner flags.'},
 g25:{is:'Hann fékk köku í laginu eins og bolti. Hún var aðallega krem.',en:'He got a cake shaped like a ball. It was mostly icing.'},
 g50:{is:'Börnin í yngri flokkunum fagna nú eins og hann. Þjálfararnir þeirra eru þreyttir.',en:'The kids in the youth teams now celebrate like him. Their coaches are tired.'},
 g75:{is:'Markverðir deildarinnar hafa stofnað stuðningshóp.',en:'The league\'s goalkeepers have formed a support group.'},
 g100:{is:'Netið í markinu við stúkuna hefur verið sent í viðgerð í fjórða sinn.',en:'The net at the stand end has been sent for repair for the fourth time.'},
 g150:{is:'Tölfræðingur félagsins hefur þurft að kaupa nýja reiknivél.',en:'The club statistician has had to buy a new calculator.'}
};
const MG=[50,100,200,300,500,750,1000];
const MG_FUN={
 50:{is:'Stjórnin gaf þér krús með áletruninni „Ennþá hér“.',en:'The board gave you a mug that says "Still here".'},
 100:{is:'Stjórnin gaf þér armbandsúr. Það er fimm mínútum of seint, eins og varnarlínan.',en:'The board gave you a watch. It runs five minutes late, like the back line.'},
 200:{is:'Þú færð eigin stól í kaffistofunni. Enginn annar má sitja í honum, nema lukkudýrið.',en:'You get your own chair in the staff room. Nobody else may sit in it, except the mascot.'},
 300:{is:'Málverk af þér er hengt upp í félagsheimilinu. Augun elta mann.',en:'A portrait of you now hangs in the clubhouse. The eyes follow you around.'},
 500:{is:'Göngustígur við völlinn er nefndur „{mgr}stígur“. Hann er 40 metrar.',en:'A footpath by the ground is named "{mgr} Way". It is 40 metres long.'},
 750:{is:'Stjórnin pantaði vaxmynd af þér. Hún er aðeins of brosmild.',en:'The board commissioned a waxwork of you. It smiles a little too much.'},
 1000:{is:'Þúsund leikir. Aðstoðarþjálfarinn hefur verið með þér í þeim öllum og hefur beðið um eitt: frí.',en:'A thousand games. Your assistant has been there for all of them and asks for one thing: a holiday.'}
};
function capsAfter(m,uT){
 const s=S(),f=st(),c=me(),cp=capsFor(c.id);
 for(const o of m.p){if(o.t!==uT||o.mins<1||o.pl.c!==s.user)continue;const p=o.pl;
  const r=cp[p.id]||(cp[p.id]=[0,0,p.n,p.pos,p.real?1:0,0]);const a0=r[0],g0=r[1];r[0]++;r[1]+=o.g||0;r[2]=p.n;r[3]=p.pos;r[5]=0;
  for(const n of MS_A)if(a0<n&&r[0]>=n)milestone(p,'a',n,c);
  for(const n of MS_G)if(g0<n&&r[1]>=n)milestone(p,'g',n,c)}
 // stjórinn
 if(f.mg==null){const ms=s.mstats;f.mg=ms?Math.max(0,(ms.w+ms.d+ms.l)-1):0}
 f.mg++;if(MG.includes(f.mg)){const t=MG_FUN[f.mg];G.inbox({type:'board',important:f.mg>=100,title:(is()?G.pair(`${f.mg}. leikurinn þinn sem stjóri`,`Your ${f.mg}th game as a manager`):G.pair(`Your ${f.mg}th game as a manager`,`${f.mg}. leikurinn þinn sem stjóri`)),body:((is()?G.pair(`Til hamingju með ${f.mg} leiki á hliðarlínunni. `,`Congratulations on ${f.mg} games on the touchline. `):G.pair(`Congratulations on ${f.mg} games on the touchline. `,`Til hamingju með ${f.mg} leiki á hliðarlínunni. `)))+fill(L(t),{mgr:mgrN()})})}
}
function milestone(p,kind,n,c){
 const f=st(),key=c.id+':'+p.id+':'+kind+n;if(f.ms[key])return;f.ms[key]=S().day;
 p.morale=G.clamp((p.morale??70)+3,0,100);
 const what=kind==='a'?((is()?G.pair(`${n}. leikinn sinn`,`his ${n}th game`):G.pair(`his ${n}th game`,`${n}. leikinn sinn`))):((is()?G.pair(`${n}. markið sitt`,`his ${n}th goal`):G.pair(`his ${n}th goal`,`${n}. markið sitt`)));
 const fun=p.real?'':' '+L(MS_FUN[kind+n]);
 G.inbox({type:'news',title:(is()?G.pair(`Áfangi: ${p.n}`,`Milestone: ${p.n}`):G.pair(`Milestone: ${p.n}`,`Áfangi: ${p.n}`)),body:((is()?G.pair(`${p.n} náði ${what} fyrir ${c.name}.`,`${p.n} reached ${what} for ${c.name}.`):G.pair(`${p.n} reached ${what} for ${c.name}.`,`${p.n} náði ${what} fyrir ${c.name}.`)))+fun});
 if(G.media&&n>=100)G.media({kind:'news',pic:'celebrate',outlet:(is()?G.pair('Hliðarlínan','The Touchline'):G.pair('The Touchline','Hliðarlínan')),author:(is()?G.pair('Fréttastofa','Newsdesk'):G.pair('Newsdesk','Fréttastofa')),role:'',title:(is()?G.pair(`${p.n}: ${n} ${kind==='a'?'leikir':'mörk'}`,`${p.n}: ${n} ${kind==='a'?'games':'goals'}`):G.pair(`${p.n}: ${n} ${kind==='a'?'games':'goals'}`,`${p.n}: ${n} ${kind==='a'?'leikir':'mörk'}`)),body:((is()?G.pair(`${p.n} er kominn í ${n} ${kind==='a'?'leiki':'mörk'} fyrir ${c.name}.`,`${p.n} has reached ${n} ${kind==='a'?'games':'goals'} for ${c.name}.`):G.pair(`${p.n} has reached ${n} ${kind==='a'?'games':'goals'} for ${c.name}.`,`${p.n} er kominn í ${n} ${kind==='a'?'leiki':'mörk'} fyrir ${c.name}.`)))+fun});
}
const HOF_A=60,HOF_G=25;
const PLAQUE=[
 {is:'„Kom, sá og hljóp mikið.“',en:'"He came, he saw, he ran a lot."'},
 {is:'„Gaf allt nema boltann frá sér.“',en:'"Gave everything except the ball away."'},
 {is:'„Var aldrei rangstæður. Næstum aldrei.“',en:'"Never offside. Almost never."'},
 {is:'„Hann mætti alltaf fyrstur og fór alltaf síðastur, aðallega vegna þess að hann fann ekki bíllyklana.“',en:'"Always first in and last out, mostly because he could not find his car keys."'},
 {is:'„Fætur úr gulli, hné úr gleri, hjarta úr stáli.“',en:'"Feet of gold, knees of glass, heart of steel."'}
];
function hofWeekly(){
 const s=S(),f=st(),c=me();const cp=capsFor(c.id);const byId=new Map(s.players.map(p=>[p.id,p]));
 for(const [pid,r] of Object.entries(cp)){if(r[5])continue;const p=byId.get(+pid)||byId.get(pid);
  const ours=p&&(p.c===c.id||(p.loan&&p.loan.from===c.id));if(ours)continue;r[5]=1;
  if((r[0]>=HOF_A||r[1]>=HOF_G)&&!(f.hof[c.id]||[]).some(h=>h.pid==pid))induct(c,pid,r,p)}
}
function induct(c,pid,r,p){
 const s=S(),f=st();f.hof[c.id]=f.hof[c.id]||[];const lg=G.leagueOf(c);
 const h={pid:+pid||pid,n:r[2],pos:r[3],a:r[0],g:r[1],real:r[4],q:r[4]?-1:hsh(pid+'hof')%PLAQUE.length,season:lg?G.seasonLabel(c.country,lg.season):'',st:f.statue[pid]||''};
 f.hof[c.id].unshift(h);if(f.hof[c.id].length>40)f.hof[c.id].length=40;
 G.inbox({type:'news',important:true,pic:'celebrate',title:(is()?G.pair(`${h.n} í frægðarhöll ${G.gen(c.name)}`,`${h.n} enters the ${c.name} hall of fame`):G.pair(`${h.n} enters the ${c.name} hall of fame`,`${h.n} í frægðarhöll ${G.gen(c.name)}`)),body:((is()?G.pair(`${h.n} kveður félagið eftir ${h.a} leiki og ${h.g} mörk og fær sæti í frægðarhöllinni.`,`${h.n} leaves the club after ${h.a} games and ${h.g} goals and takes his place in the hall of fame.`):G.pair(`${h.n} leaves the club after ${h.a} games and ${h.g} goals and takes his place in the hall of fame.`,`${h.n} kveður félagið eftir ${h.a} leiki og ${h.g} mörk og fær sæti í frægðarhöllinni.`)))+(h.real?'':((is()?G.pair(' Á plattanum stendur: ',' The plaque reads: '):G.pair(' The plaque reads: ',' Á plattanum stendur: ')))+L(PLAQUE[h.q]))});
}

// ---------- 1) Lokahófið ----------
function tally(){const f=st();if(!f.tally)f.tally={p:{},late:0};return f.tally}
const T0={wild:0,off:0,big:0,cards:0,skill:0,sv:0,bench:0,own:0,fouled:0};
function tallyAfter(m,uT){
 const s=S(),T=tally(),ours=new Set(m.p.filter(o=>o.t===uT&&o.pl.c===s.user).map(o=>o.pl.id));
 const R=id=>T.p[id]||(T.p[id]={...T0});const gl=new Set();
 for(const e of m.events){if(e.type==='goal'&&e.t===uT&&e.by!=null)gl.add(e.by+':'+e.min);if(e.type==='goal'&&e.min>=85)T.late++}
 for(const e of m.events){
  if(e.type==='shot'&&e.t===uT&&ours.has(e.by)&&!e.pen){if(!e.on&&(e.xg||0)<.03&&e.tech!=='header')R(e.by).wild++;if((e.xg||0)>=.22&&!gl.has(e.by+':'+e.min))R(e.by).big++}
  else if(e.type==='offside'&&e.t===uT&&ours.has(e.by))R(e.by).off++;
  else if(e.type==='card'&&ours.has(e.by))R(e.by).cards++;
  else if(e.type==='skill'&&ours.has(e.by))R(e.by).skill++;
  else if(e.type==='save'&&e.t===uT&&ours.has(e.by))R(e.by).sv++;
  else if(e.type==='goal'&&e.own&&ours.has(e.by))R(e.by).own++;
  else if(e.type==='foul'&&e.on!=null&&ours.has(e.on))R(e.on).fouled++}
 for(const o of m.p)if(o.t===uT&&o.in>0&&o.mins>0&&ours.has(o.pl.id))R(o.pl.id).bench++;
}
// verðlaunaflokkar: stat = hlutlaus tala (allir), joke = aðeins skáldaðir leikmenn; fic = aðeins skáldaðir leikmenn
const GALA=[
 {k:'wild',min:3,nm:{is:'Gullna sætið',en:'The Golden Seat'},sub:{is:'Skot ársins upp í stúku',en:'Shot of the year into the stands'},stat:{is:'{v} skot langt fram hjá',en:'{v} shots well wide'},joke:{is:'Sætavörðurinn í stúku B hefur beðið um hjálm.',en:'The steward in Stand B has asked for a helmet.'}},
 {k:'off',min:3,nm:{is:'Rangstöðukóngurinn',en:'The Offside King'},sub:{is:'Flestar rangstöður',en:'Most offsides'},stat:{is:'{v} rangstöður',en:'{v} offsides'},joke:{is:'Línuverðir deildarinnar eru komnir með sinadrátt í handlegginn og senda honum jólakort.',en:'The league\'s linesmen have cramp in their flag arms and send him Christmas cards.'}},
 {k:'big',min:2,nm:{is:'Gullna sláin',en:'The Golden Crossbar'},sub:{is:'Óheppni ársins',en:'Hard luck of the year'},stat:{is:'{v} dauðafæri fóru forgörðum',en:'{v} big chances went begging'},joke:{is:'Hann heldur því fram að boltinn hafi verið kringlóttur á rangan hátt.',en:'He maintains the ball was round in the wrong way.'}},
 {k:'cards',min:3,nm:{is:'Spjaldasafnarinn',en:'The Card Collector'},sub:{is:'Flest spjöld',en:'Most cards'},stat:{is:'{v} spjöld',en:'{v} cards'},joke:{is:'Hann geymir þau öll í albúmi og vantar bara rautt með gylltri rönd.',en:'He keeps them all in an album and only needs a red one with a gold edge.'}},
 {k:'skill',min:4,nm:{is:'Sirkusverðlaunin',en:'The Circus Award'},sub:{is:'Flestar gabbhreyfingar',en:'Most tricks'},stat:{is:'{v} sinnum skildi hann varnarmann eftir',en:'{v} times he left a defender for dead'},joke:{is:'Sirkusinn sem kom í bæinn í sumar hefur gert honum tilboð.',en:'The circus that came to town this summer has made him an offer.'}},
 {k:'sv',min:15,nm:{is:'Kolkrabbinn',en:'The Octopus'},sub:{is:'Markvörður ársins',en:'Keeper of the year'},stat:{is:'{v} vörslur',en:'{v} saves'},joke:{is:'Hann segist hafa æft með því að grípa flugur í kaffistofunni.',en:'He says he trained by catching flies in the staff room.'}},
 {k:'bench',min:4,nm:{is:'Gullni bekkurinn',en:'The Golden Bench'},sub:{is:'Varamaður ársins',en:'Super-sub of the year'},stat:{is:'Kom inn af bekknum {v} sinnum',en:'Came off the bench {v} times'},joke:{is:'Bekkurinn hefur mótast eftir honum. Enginn annar passar í sætið.',en:'The bench has moulded to his shape. Nobody else fits the seat.'}},
 {k:'own',min:1,nm:{is:'Áttavitinn',en:'The Compass'},sub:{is:'Mark ársins í vitlaust mark',en:'Goal of the year (wrong end)'},stat:{is:'{v} {sm}',en:'{v} {sm}'},joke:{is:'Liðið gaf honum áttavita. Hann segist ætla að nota hann.',en:'The team gave him a compass. He says he will use it.'}},
 {k:'fouled',min:8,fic:1,nm:{is:'Óskarinn',en:'The Oscar'},sub:{is:'Mesta dramað',en:'Most drama'},stat:{is:'Brotið á honum {v} sinnum',en:'Fouled {v} times'},joke:{is:'Hann lá að meðaltali í 40 sekúndur í hvert sinn. Leiklistarfélag bæjarins hefur boðið honum aðalhlutverk.',en:'He stayed down for 40 seconds on average. The town drama society has offered him a lead role.'}},
 {k:'hair',fic:1,nm:{is:'Gullni greiðan',en:'The Golden Comb'},sub:{is:'Besta klippingin',en:'Best haircut'},stat:null,joke:{is:'Dómnefnd hárgreiðslustofunnar Krullunnar gaf 9,5 af 10. Hálft stig fór fyrir að mæta með húfu.',en:'The judges from the Curl Salon gave 9.5 out of 10. Half a point was lost for turning up in a beanie.'}},
 {k:'dj',fic:1,nm:{is:'Klefa-plötusnúðurinn',en:'Dressing-room DJ'},sub:{is:'Mesta stuðið í klefanum',en:'Best dressing-room vibes'},stat:null,joke:{is:'Hann ræður tónlistinni næsta tímabil. Enginn veit hvort það eru verðlaun eða refsing.',en:'He picks the music next season. Nobody knows if that is a reward or a punishment.'}},
 {k:'staff',club:1,nm:{is:'Starfsmaður ársins',en:'Staff member of the year'},sub:{is:'Hetjurnar á bak við tjöldin',en:'Heroes behind the scenes'},stat:null,joke:null},
 {k:'moment',club:1,nm:{is:'Ákvörðun ársins',en:'Decision of the year'},sub:{is:'Valin af dómnefnd sem skildi hana ekki',en:'Chosen by a jury that did not understand it'},stat:null,joke:null},
 {k:'late',club:1,min:3,nm:{is:'Hjartastopp ársins',en:'Heart-stopper of the year'},sub:{is:'Mörk eftir 85. mínútu',en:'Goals after the 85th minute'},stat:{is:'{v} mörk eftir 85. mínútu í leikjum liðsins',en:'{v} goals after the 85th minute in our games'},joke:{is:'Hjartalæknirinn í stúku B hefur sent félaginu reikning.',en:'The cardiologist in Stand B has sent the club an invoice.'}}
];
// fleiri brandarar á hver verðlaun, valdir eftir verðlaunahafa og tölu (sami texti á sama verðlaunahafa, en ekki sá sami ár eftir ár)
const GALA_J={
 wild:[{is:'Einn boltinn lenti í næsta bæjarfélagi og er kominn með lögheimili þar.',en:'One of the balls landed in the next town and is now registered to live there.'},{is:'Flugumferðarstjórn vill fá leikskýrsluna fyrir fram.',en:'Air traffic control would like the team sheet in advance.'}],
 off:[{is:'Hann segist ekki vera rangstæður, bara á undan sinni samtíð.',en:'He says he is not offside, just ahead of his time.'},{is:'Konan í miðasölunni er farin að lyfta flaggi þegar hann gengur inn.',en:'The lady in the ticket office now raises a flag when he walks in.'}],
 big:[{is:'Markstöngin hefur beðið um að fá að sitja annars staðar í rútunni.',en:'The goalpost has asked to sit somewhere else on the bus.'},{is:'Hann skoraði úr þeim öllum í endursýningunni, að eigin sögn.',en:'He scored every one of them in the replay, he says.'}],
 cards:[{is:'Dómararnir skrifa nafnið hans í bókina áður en þeir klæða sig.',en:'Referees write his name in the book before they get changed.'},{is:'Hann heldur að gult þýði „farðu varlega, en haltu endilega áfram“.',en:'He thinks yellow means "be careful, but do carry on".'}],
 skill:[{is:'Tveir varnarmenn eru enn að leita að boltanum. Leitarflokkur er lagður af stað.',en:'Two defenders are still looking for the ball. A search party has set off.'},{is:'Hann sólaði líka ljósmyndarann, alveg óvart.',en:'He also dribbled past the photographer, purely by accident.'}],
 sv:[{is:'Hann nær öllu nema strætó.',en:'He catches everything except the bus.'},{is:'Hanskarnir hafa beðið um eigin samning.',en:'The gloves have asked for a contract of their own.'}],
 bench:[{is:'Hann er sá eini sem veit hvar teppin eru geymd.',en:'He is the only one who knows where the blankets are kept.'},{is:'Sætið hans er komið með húsnúmer og dyramottu.',en:'His seat now has a house number and a doormat.'}],
 own:[{is:'Markmaðurinn er hættur að snúa baki í hann.',en:'The goalkeeper no longer turns his back on him.'},{is:'Hann bendir á að tæknilega séð hafi þetta verið góð afgreiðsla.',en:'He points out that, technically, it was a good finish.'}],
 fouled:[{is:'Einu sinni rúllaði hann alla leið út á bílastæði og fékk stöðumælasekt.',en:'Once he rolled all the way out to the car park and got a ticket.'},{is:'Sjúkraþjálfarinn er farinn að gefa lendingunum einkunn.',en:'The physio has started giving marks for the landings.'}],
 hair:[{is:'Vindurinn á heimavellinum sat í dómnefndinni og greiddi atkvæði á móti.',en:'The wind at our ground sat on the jury and voted against.'},{is:'Greiðslan hélt í níutíu mínútur. Vörnin gerði það ekki.',en:'The hair held for ninety minutes. The defence did not.'}],
 dj:[{is:'Harmonikkulagið í mars klauf klefann í tvennt. Hann stjórnar báðum helmingum.',en:'The accordion song in March split the dressing room in two. He leads both halves.'},{is:'Hann spilaði sama lagið 212 sinnum. Nú kunna það allir, líka vallarstjórinn.',en:'He played the same song 212 times. Now everybody knows it, including the groundsman.'}],
 late:[{is:'Vallarþulurinn andar í bréfpoka eftir 85. mínútu.',en:'The stadium announcer breathes into a paper bag after the 85th minute.'},{is:'Fólk sem fór snemma heim hefur stofnað stuðningshóp.',en:'People who left early have formed a support group.'}]};
const galaJoke=(a,it)=>{const l=[a.joke,...(GALA_J[a.k]||[])];return L(l[hsh((it.n||'')+'|'+it.v+'|'+a.k)%l.length])};
G.F2_GALA=GALA;
function makeGala(){
 const s=S(),f=st(),c=me(),T=tally(),sq=G.squad(c.id).filter(p=>!p.loan),lg=G.leagueOf(c);
 const items=[],used=new Set();
 for(const a of GALA){
  if(a.k==='staff'){items.push({k:'staff',j:hsh(c.id+'|'+(lg?lg.season:0))%STAFF.length});continue}
  if(a.k==='moment'){const lo=f.log.find(q=>q.t&&s.day-q.day<330);if(lo)items.push({k:'moment',t:lo.t,l:lo.l,j:hsh(lo.t)%MOMENT_J.length});continue}
  if(a.club){if(T.late>=a.min)items.push({k:a.k,v:T.late});continue}
  let pool=sq.filter(p=>!used.has(p.id)&&(!a.fic||!p.real));if(!pool.length)continue;let w=null,v=0;
  if(a.k==='hair'){w=pool.slice().sort((x,y)=>hsh(x.id+'h'+lg.season)-hsh(y.id+'h'+lg.season))[0]}
  else if(a.k==='dj'){w=pool.slice().sort((x,y)=>(y.morale??70)-(x.morale??70)||hsh(x.id)-hsh(y.id))[0]}
  else{for(const p of pool){const r=T.p[p.id];const x=r?r[a.k]:0;if(x>v){v=x;w=p}}if(v<a.min)w=null}
  if(!w)continue;used.add(w.id);items.push({k:a.k,pid:w.id,n:w.n,v,real:w.real?1:0})}
 for(const k of ['bench','sv','cards','skill','off']){if(items.length<=9)break;const i=items.findIndex(x=>x.k===k);if(i>=0)items.splice(i,1)}
 for(const it of items)if(it.pid!=null){const w=sq.find(p=>p.id===it.pid);if(w)w.morale=G.clamp((w.morale??70)+3,0,100)}
 const rec={season:lg?G.seasonLabel(c.country,lg.season):'',club:c.id,cn:c.name,items};
 f.gala.unshift(rec);if(f.gala.length>12)f.gala.length=12;f.tally=null;
 return rec}
function galaInfo(it,cn){const a=GALA.find(x=>x.k===it.k);if(!a)return null;
 if(it.k==='staff'){const x=STAFF[it.j]||STAFF[0];return {a,who:L(x.n),stat:'',joke:L(x.j)}}
 if(it.k==='moment')return {a,who:it.t,stat:((is()?G.pair('Þú valdir: ','You chose: '):G.pair('You chose: ','Þú valdir: ')))+it.l,joke:L(MOMENT_J[it.j]||MOMENT_J[0])};
 return {a,who:it.n||cn,stat:a.stat?galaStat(a,it):'',joke:!it.real&&a.joke?galaJoke(a,it):''}}
function galaLine(it){const g=galaInfo(it,'');if(!g)return '';if(it.k==='staff'||it.k==='moment')return `${L(g.a.nm)}: ${g.who}${g.stat?' · '+g.stat:''}. ${g.joke}`;const a=g.a;const stat=a.stat?galaStat(a,it):'';
 return `${L(a.nm)} (${L(a.sub)}): ${it.n?it.n:''}${stat?(it.n?' · ':'')+stat:''}${!it.real&&a.joke?'. '+galaJoke(a,it):''}`}
const galaStat=(a,it)=>fill(L(a.stat),{v:it.v,sm:is()?(it.v===1?'sjálfsmark':'sjálfsmörk'):it.v===1?'own goal':'own goals'});
const STAFF=[
 {n:{is:'Vallarstjórinn',en:'The groundsman'},j:{is:'Talaði við grasið á hverjum morgni. Grasið svaraði aldrei, en það óx.',en:'Talked to the grass every morning. The grass never answered, but it grew.'}},
 {n:{is:'Gerða búningastjóri',en:'Gerða the kit manager'},j:{is:'Þvoði 1.400 treyjur og fann 31 stakan sokk. Leitin að hinum heldur áfram.',en:'Washed 1,400 shirts and found 31 odd socks. The search for the others continues.'}},
 {n:{is:'Steini á rútunni',en:'Steini the bus driver'},j:{is:'Keyrði 9.000 kílómetra og villtist aðeins tvisvar, bæði skiptin viljandi.',en:'Drove 9,000 kilometres and only got lost twice, both times on purpose.'}},
 {n:{is:'Hjónin í pylsuvagninum',en:'The hot-dog stand couple'},j:{is:'Seldu fleiri pylsur en liðið átti skot. Það segir ýmislegt.',en:'Sold more sausages than the team had shots. That says something.'}},
 {n:{is:'Lukkudýrið',en:'The mascot'},j:{is:'Dansaði á öllum heimaleikjum og datt aðeins á fjórum þeirra.',en:'Danced at every home game and only fell over at four of them.'}},
 {n:{is:'Sjúkraþjálfarinn',en:'The physio'},j:{is:'Hljóp 140 sinnum inn á völlinn með töskuna. Fljótasti maður félagsins.',en:'Sprinted onto the pitch 140 times with his bag. The fastest man at the club.'}}
];
const MOMENT_J=[{is:'Dómnefndin klóraði sér lengi í hausnum og gaf svo upp á bátinn.',en:'The jury scratched their heads for a long time, then gave up.'},{is:'Sagnfræðingar framtíðarinnar munu rífast um hana.',en:'Future historians will argue about it.'},{is:'Enginn veit enn hvort hún var snilld eða mistök. Líklega bæði.',en:'Nobody knows yet whether it was genius or a mistake. Probably both.'}];
const SPEECH=[
 {l:{is:'Tilfinningarík ræða (með tárum)',en:'An emotional speech (with tears)'},go:x=>{fx(x,{fans:3,morale:2});return {is:'Þú grætur í hljóðnemann og þakkar vallarstjóranum sérstaklega. Hann grætur líka. Það er ekki þurrt auga í salnum.',en:'You cry into the microphone and thank the groundsman personally. He cries too. Not a dry eye in the hall.'}}},
 {l:{is:'Stutt og laggott: „Takk. Áfram.“',en:'Short and sweet: "Thanks. Onwards."'},go:x=>{fx(x,{morale:1,conf:1});return {is:'Ræðan tekur fjórar sekúndur. Stjórnin kann að meta það. Hlaðborðið opnar fyrr.',en:'The speech lasts four seconds. The board appreciates it. The buffet opens early.'}}},
 {l:{is:'Uppistand í 25 mínútur',en:'25 minutes of stand-up comedy'},go:x=>{if(G.rand()<.55){fx(x,{fans:4,morale:3});return {is:'Salurinn liggur í hláturskasti. Brandarinn um rangstöðugildruna er sagður enn í dag.',en:'The room is in stitches. The offside-trap joke is still being retold today.'}}fx(x,{morale:-1});return {is:'Enginn hlær nema lukkudýrið, og það er bara vegna þess að það heyrir illa í búningnum.',en:'Nobody laughs except the mascot, and only because it cannot hear well inside the costume.'}}}
];
function galaAnnounce(rec){
 const s=S(),f=st(),id=G.uid();f.sp={id,exp:s.day+10,club:s.user,season:rec.season};
 const body=(is()?`Lokahóf ${G.gen(rec.cn)} fór fram í félagsheimilinu. Hlaðborðið var gott, ræðurnar of langar og verðlaunin eftirfarandi:\n\n`:`The ${rec.cn} end-of-season gala took place in the clubhouse. The buffet was good, the speeches too long, and the awards went to:\n\n`)+rec.items.map(it=>'• '+galaLine(it)).join('\n')+((is()?G.pair('\n\nNú er komið að þér að halda ræðu.','\n\nNow it is your turn to make a speech.'):G.pair('\n\nNow it is your turn to make a speech.','\n\nNú er komið að þér að halda ræðu.')));
 G.inbox({type:'dilemma',action:'ev',f2:'sp',evid:id,important:true,pic:'celebrate',title:((is()?G.pair('Lokahófið ','End-of-season gala '):G.pair('End-of-season gala ','Lokahófið ')))+rec.season,body});
}
function answerSpeech(id,oi,auto){
 const s=S(),f=st(),sp=f.sp;if(!sp||sp.id!==id)return null;f.sp=null;const op=SPEECH[oi];if(!op||sp.club!==s.user)return null;
 const x={},r=op.go(x);const txt=L(r);const m=s.inbox.find(q=>q.evid===id);if(m){m.evDone=1;m.evRes=(auto?G.t('Assistant')+': ':'')+L(op.l)+' → '+txt}
 const g=f.gala.find(q=>q.season===sp.season&&q.club===s.user);if(g)g.speech=oi;return txt}

// ---------- 2) Njósnaskýrsla um næsta mótherja ----------
const SCOUT_Q=[
 {is:'Ég faldi mig á bak við dagblað allan leikinn. Það var á hvolfi, en enginn tók eftir neinu.',en:'I hid behind a newspaper for the whole game. It was upside down, but nobody noticed.'},
 {is:'Ég tók 412 myndir. 409 eru af þumalfingrinum á mér.',en:'I took 412 photos. 409 are of my thumb.'},
 {is:'Kaffið í blaðamannastúkunni var kalt, en upplýsingarnar eru sjóðheitar.',en:'The press-box coffee was cold, but the intel is piping hot.'},
 {is:'Ég dulbjó mig sem pylsusala. Ég seldi 60 pylsur og missti af fyrri hálfleik.',en:'I went undercover as a hot-dog seller. I sold 60 sausages and missed the first half.'},
 {is:'Ég horfði á upptöku af síðasta leik þeirra á tvöföldum hraða. Mig svimar enn aðeins.',en:'I watched their last game at double speed. I am still a bit dizzy.'},
 {is:'Ég skrifaði allt niður í minnisbók. Svo rigndi. Þetta er það sem ég man.',en:'I wrote it all down in a notebook. Then it rained. This is what I remember.'},
 {is:'Kíkirinn minn er frá ömmu. Hann sýnir allt á hvolfi, en ég er orðinn vanur.',en:'My binoculars were my grandmother\'s. They show everything upside down, but I am used to it.'},
 {is:'Ég sat svo aftarlega í stúkunni að ég sá betur til næsta bæjar en vallarins. Næsti bær lítur vel út.',en:'I sat so far back I could see the next town better than the pitch. The next town looks good.'}
];
const REL=[{is:'eins og veðurspá í apríl',en:'like an April weather forecast'},{is:'svona sæmilegur',en:'so-so'},{is:'nokkuð traustur',en:'fairly solid'},{is:'mjög traustur',en:'very reliable'},{is:'nánast skyggn',en:'practically psychic'}];
const LINES=['DF','MF','FW'],LN={DF:'Defence',MF:'Midfield',FW:'Attack'};
function scoutData(f){
 const s=S(),opp=s.clubs[f.h===s.user?f.a:f.h];if(!opp||!opp.lineup||!opp.lineup.xi)return null;
 const lvl=G.staff?G.staff().scout:1,shape=G.shapeOf(opp),xi=opp.lineup.xi.map((id,i)=>[s.players.find(p=>p.id===id),shape[i]&&shape[i][0]]).filter(x=>x[0]);
 const avg={};for(const g of LINES){const v=xi.filter(([p,pos])=>G.POS_GROUP[pos]===g).map(([p,pos])=>G.ratingIn(p,pos));avg[g]=v.length?G.sum(v)/v.length:99}
 const truth=LINES.slice().sort((a,b)=>avg[a]-avg[b])[0];
 const h=hsh(f.d+'|'+f.h+'|'+f.a+'|sc'),wrong=(h%1000)/1000<(.35-lvl*.06);
 const said=wrong?LINES.filter(x=>x!==truth)[h%2]:truth;
 const sq=G.squad(opp.id).filter(p=>p.st&&p.st.apps>0).sort((a,b)=>b.st.g-a.st.g||b.st.rt/b.st.apps-a.st.rt/a.st.apps);
 const dm=sq[0]&&sq[0].st.g>0?sq[0]:xi.map(x=>x[0]).sort((a,b)=>G.caOf(b)-G.caOf(a))[0];
 const lgO=G.leagueOf(opp),row=lgO&&lgO.table[opp.id],form=(row&&row.form||'').slice(-5);
 return {opp,lvl,truth,said,wrong,dm,form,shape:opp.formation,style:opp.style||0,q:SCOUT_Q[h%SCOUT_Q.length]}
}
const PLANS=[
 {k:'weak',l:{is:'Sækja á veikleikann',en:'Attack the weak spot'},d:{is:'Ef njósnarinn hefur rétt fyrir sér borgar þetta sig. Annars ekki.',en:'Pays off if the scout is right. Otherwise not.'}},
 {k:'danger',l:{is:'Loka á hættumanninn',en:'Shut down the danger man'},d:{is:'Örugg og lítil bót.',en:'A small, safe edge.'}},
 {k:'ignore',l:{is:'Hunsa skýrsluna: spilum okkar leik',en:'Ignore the report: play our own game'},d:{is:'Leikmennirnir kunna að meta traustið.',en:'The players like the trust.'}}
];
function choosePlan(i){
 const s=S(),f=st(),fx0=G.todayUserFixture&&G.todayUserFixture();if(!fx0)return;const d=scoutData(fx0);if(!d)return;
 if(f.scout&&f.scout.d===s.day&&f.scout.h===fx0.h&&f.scout.a===fx0.a)return;const pl=PLANS[i];if(!pl)return;
 f.scout={d:s.day,h:fx0.h,a:fx0.a,ch:pl.k,ok:!d.wrong,said:d.said,lvl:d.lvl};
 const ev=ev0(),lbl={is:'Leikplan: '+pl.l.is,en:'Game plan: '+pl.l.en};
 if(pl.k==='weak'&&ev)ev.mods.push({k:'scout',mul:d.wrong?.997:1.004+.0015*d.lvl,n:1,lbl,id:G.uid()});
 if(pl.k==='danger'&&ev)ev.mods.push({k:'scout',mul:1.003+.001*d.lvl,n:1,lbl,id:G.uid()});
 if(pl.k==='ignore')squadMorale(1);
 G.toast&&G.toast(L(pl.l));
}
function scoutCard(f){
 const s=S(),d=scoutData(f);if(!d)return '';const fs=st().scout,done=fs&&fs.d===s.day&&fs.h===f.h&&fs.a===f.a;
 const pill=ch=>`<span class="fpill ${ch}">${G.t(ch==='W'?'W':ch==='L'?'L':'D')}</span>`;
 const styl=d.style>0?((is()?G.pair('sækja stíft','attack hard'):G.pair('attack hard','sækja stíft'))):d.style<0?((is()?G.pair('liggja til baka','sit deep'):G.pair('sit deep','liggja til baka'))):((is()?G.pair('spila yfirvegað','play it balanced'):G.pair('play it balanced','spila yfirvegað')));
 const dm=d.dm?`<b>${esc(d.dm.n)}</b> <span class="small mut">${d.dm.pos}${d.dm.st&&d.dm.st.apps?' · '+d.dm.st.g+' '+G.goalsW(d.dm.st.g):''}</span>`:'—';
 return `<div class="card f2scout" style="box-shadow:none;background:var(--soft);margin:10px 0"><div class="row sp"><div class="k">${G.t('Scout report')} · ${esc(d.opp.name)}</div><span class="small mut">${G.t('Reliability')}: ${'★'.repeat(d.lvl)}${'☆'.repeat(5-d.lvl)} (${esc(L(REL[d.lvl-1]))})</span></div>
 <p class="small" style="margin:6px 0 8px"><i>${is()?'„':'&quot;'}${esc(L(d.q))}${is()?'“':'&quot;'}</i></p>
 <div class="pmFacts"><div class="pmF"><span class="k">${G.t('Their form')}</span><div>${[...d.form].map(pill).join('')||'—'}</div></div>
 <div class="pmF"><span class="k">${G.t('Likely shape')}</span><div><b>${esc(d.shape)}</b> <span class="small mut">${esc(styl)}</span></div></div>
 <div class="pmF"><span class="k">${G.t('Danger man')}</span><div>${dm}</div></div>
 <div class="pmF"><span class="k">${G.t('Weak spot')}</span><div><b>${G.t(LN[d.said])}</b></div></div></div>
 ${done?`<div class="banner ok" style="margin-top:8px"><b>${G.t('Plan chosen')}:</b> ${esc(L(PLANS.find(p=>p.k===fs.ch).l))}</div>`:`<div class="k" style="margin-top:8px">${G.t('Game plan')}</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-top:4px">${PLANS.map((p,i)=>`<button data-act="f2plan:${i}" style="text-align:left;white-space:normal;padding:8px;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start"><b>${esc(L(p.l))}</b><br><span class="small" style="opacity:.85">${esc(L(p.d))}</span></button>`).join('')}</div>`}</div>`
}

// ---------- Krókar ----------
const baseTick=G.dayTick;
if(baseTick)G.dayTick=()=>{baseTick();try{f2Day()}catch(e){console.warn('features2',e)}};
function f2Day(){
 if(!on())return;const s=S(),f=st(),ev=ev0(),c=me(),wd=G.weekday(s.day);
 if(f.open&&f.open.club!==s.user){f.open=null;if(ev)ev.next=s.day+G.ri(5,12)}
 if(f.open&&s.day>=f.open.exp){const tl0=G.opTitle(f.open);const e=EV.find(x=>x.k===f.open.k),r=answer(f.open.id,e?e.def:0,true);if(r)G.inbox({type:'news',title:G.t('Assistant')+': '+((is()?G.pair('ég ákvað fyrir þig','I decided for you'):G.pair('I decided for you','ég ákvað fyrir þig'))),body:tl0?tl0+': '+r:r})}
 if(f.sp&&s.day>=f.sp.exp){const r=answerSpeech(f.sp.id,1,true);if(r)G.inbox({type:'news',title:G.t('Assistant')+': '+((is()?G.pair('ég hélt ræðuna fyrir þig','I gave the speech for you'):G.pair('I gave the speech for you','ég hélt ræðuna fyrir þig'))),body:r})}
 for(const l of f.later.filter(q=>q.day<=s.day)){
  // „fyrsta framkoman á heimaleik“ og „fata númer 4 fylltist í fyrri hálfleik“ bíða eftir að heimaleikur hafi verið spilaður
  if(l.from&&['cat','dugout'].includes(l.k)&&l.club===s.user&&s.day-l.from<260&&!(s.lastMatch&&s.lastMatch.home===s.user&&s.lastMatch.f&&s.lastMatch.f.d>l.from))continue;
  f.later.splice(f.later.indexOf(l),1);if(l.club!==s.user||!LATER[l.k])continue;const x={v:l.v},r=LATER[l.k](x);if(r)G.inbox({type:'news',title:L(r.t),body:L(r.b)})}
 // nýr viðburður: sama tíðni og events.js (deila „ev.next“), svo heildartíðnin helst svipuð en efnið verður fjölbreyttara
 if(ev&&!ev.open&&!f.open&&s.day>=ev.next&&G.rand()<.15&&!(G.todayUserFixture&&G.todayUserFixture()))openEvent();
 if(wd===1){capsFor(c.id);hofWeekly();nemWeekly()}
}
const baseFinish=G.finishUserMatch;
if(baseFinish)G.finishUserMatch=(f,m)=>{
 const s=S(),pre=on(),uT=f.h===s.user?0:1;
 if(pre)try{capsFor(s.user)}catch(e){} // frumstillt áður en tölfræði leiksins bætist við
 baseFinish(f,m);
 if(!pre||!on()||!m||!m.p)return;
 try{const res=m.score[uT]-m.score[1-uT],F=st(),oppId=uT?f.h:f.a;
  const h=F.h2h[oppId]||(F.h2h[oppId]=[0,0,0]);h[res>0?0:res===0?1:2]++;
  tallyAfter(m,uT);capsAfter(m,uT);nemAfter(f,res);
  if(F.scout&&F.scout.d===f.d&&F.scout.h===f.h&&F.scout.a===f.a&&s.lastMatch){s.lastMatch.f2s={ch:F.scout.ch,ok:F.scout.ok,said:F.scout.said}}
  G.save()}catch(e){console.warn('features2',e)}
};
const baseAwards=G.seasonAwards;
if(baseAwards)G.seasonAwards=lgs=>{
 baseAwards(lgs);
 try{const s=S();if(!on())return;if(!lgs.some(l=>l.clubs.includes(s.user)))return;const rec=makeGala();if(s.review&&!s.review.seen)s.review.gala=rec;galaAnnounce(rec)}catch(e){console.warn('features2',e)}
};
// takkar í pósthólfinu
const baseAct=G.evMsgAct;
G.evMsgAct=m=>{
 if(!m.f2)return baseAct?baseAct(m):'';
 if(m.evDone)return `<div class="banner ok" style="margin-top:8px"><b>${G.t('Your decision')}:</b> ${esc(m.evRes||'')}</div>`;
 const s=S(),f=st(),c=me();
 if(m.f2==='ev'){const o=f.open;if(!o||o.id!==m.evid)return `<div class="small mut">${G.t('This offer is closed.')}</div>`;const e=EV.find(x=>x.k===o.k);
  return `<div style="display:flex;flex-direction:column;gap:6px;margin-top:10px">${e.o.map((op,i)=>`<button data-act="f2c:${o.id}:${i}" style="text-align:left;white-space:normal">${esc(fill(L(op.l),o.v))}${op.$&&c?` <span class="small mut">(${money$(c,op.$)})</span>`:''}</button>`).join('')}</div><div class="small mut" style="margin-top:6px">${G.daysLeft(o.exp-s.day)}</div>`}
 if(m.f2==='sp'){const sp=f.sp;if(!sp||sp.id!==m.evid)return `<div class="small mut">${G.t('This offer is closed.')}</div>`;
  return `<div class="k" style="margin-top:10px">${G.t('Your speech')}</div><div style="display:flex;flex-direction:column;gap:6px;margin-top:4px">${SPEECH.map((op,i)=>`<button data-act="f2s:${sp.id}:${i}" style="text-align:left;white-space:normal">${esc(L(op.l))}</button>`).join('')}</div>`}
 return ''
};
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;const [a,x,y]=el.dataset.act.split(':');
 if(a==='f2c'){const r=G.f2Answer(x,+y);if(r&&G.toast)G.toast(r);if(G.autoLineupIfNeeded)G.autoLineupIfNeeded();G.save();G.render();return}
 if(a==='f2s'){const r=answerSpeech(x,+y,false);if(r&&G.toast)G.toast(r);G.save();G.render();return}
 if(a==='f2plan'){choosePlan(+x);G.save();G.render();return}
});
// fyrir leik: njósnaskýrsla og hefndarleikur
const basePre=G.prematch;
if(basePre)G.prematch=()=>{const h=basePre();if(!h||!on())return h;const s=S(),f=G.todayUserFixture();if(!f)return h;
 let card='';try{card=scoutCard(f)}catch(e){console.warn('features2',e)}
 const n=nemesis(),opp=f.h===s.user?f.a:f.h;
 if(n&&n.id===opp){const b=G.bossOf(s.clubs[opp]),hh=st().h2h[opp]||[0,0,0];card=`<div class="banner warn" style="margin:10px 0"><b>${G.t('Grudge match')}:</b> ${esc((is()?G.pair(`${b.n} bíður á hliðarlínunni. ${L(n.feud)} heldur áfram. Innbyrðis: ${hh[0]} sigrar, ${hh[1]} jafntefli, ${hh[2]} töp.`,`${b.n} is waiting on the touchline. ${L(n.feud)} continues. Head to head: ${hh[0]} won, ${hh[1]} drawn, ${hh[2]} lost.`):G.pair(`${b.n} is waiting on the touchline. ${L(n.feud)} continues. Head to head: ${hh[0]} won, ${hh[1]} drawn, ${hh[2]} lost.`,`${b.n} bíður á hliðarlínunni. ${L(n.feud)} heldur áfram. Innbyrðis: ${hh[0]} sigrar, ${hh[1]} jafntefli, ${hh[2]} töp.`)))}</div>`+card}
 const mk='<div class="grid g2">',i=h.indexOf(mk);return i>=0?h.slice(0,i)+card+h.slice(i):h+card};
// eftir leik: hvernig leikplanið fór
const basePost=G.postmatch;
if(basePost)G.postmatch=()=>{const h=basePost(),s=S(),k=s&&s.lastMatch&&s.lastMatch.f2s;if(!h||!k||k.ch!=='weak')return h;
 const txt=k.ok?((is()?G.pair(`Njósnarinn hafði rétt fyrir sér um veikleikann (${G.t(LN[k.said]).toLowerCase()}). Hann biður um launahækkun. Svarið er nei.`,`The scout was right about the weak spot (${G.t(LN[k.said]).toLowerCase()}). He asks for a pay rise. The answer is no.`):G.pair(`The scout was right about the weak spot (${G.t(LN[k.said]).toLowerCase()}). He asks for a pay rise. The answer is no.`,`Njósnarinn hafði rétt fyrir sér um veikleikann (${G.t(LN[k.said]).toLowerCase()}). Hann biður um launahækkun. Svarið er nei.`)))
  :((is()?G.pair('Njósnarinn biðst afsökunar: veikleikinn var allt annars staðar. Hann segist hafa verið með minnisbókina á hvolfi.','The scout apologises: the weak spot was somewhere else entirely. He says he had his notebook upside down.'):G.pair('The scout apologises: the weak spot was somewhere else entirely. He says he had his notebook upside down.','Njósnarinn biðst afsökunar: veikleikinn var allt annars staðar. Hann segist hafa verið með minnisbókina á hvolfi.')));
 const b=`<div class="banner ${k.ok?'ok':'warn'}" style="margin:10px 0"><b>${G.t('Scout report')}:</b> ${esc(txt)}</div>`;
 const mk='<div class="ftGrid">',i=h.indexOf(mk);return i>=0?h.slice(0,i)+b+h.slice(i):h+b};
// heimaskjár: erkióvinurinn
const baseHome=G.evHomeCard;
G.evHomeCard=x=>{const h=baseHome?baseHome(x):'';if(!on())return h;const n=G.f2Nemesis();if(!n)return h;const hh=n.h2h;
 const heat=Math.min(100,Math.round(nemScore(n.id)*7));
 return h+`<div class="card"><h3>${G.t('Nemesis')}</h3><div class="row" style="gap:10px;flex-wrap:nowrap">${G.crest(n.club,28)}<div><b>${esc(n.boss.n)}</b><div class="small mut">${esc(n.club.name)} · ${esc(L(n.feud))}</div></div></div>
 <div class="row sp small" style="margin-top:8px"><span>${G.t('Head to head')}</span><b>${hh[0]}–${hh[1]}–${hh[2]}</b></div>
 <div class="row sp small" style="margin-top:6px"><span>${G.t('Rivalry')}</span></div><div class="bar" style="height:8px"><i style="width:${heat}%;background:var(--red)"></i></div></div>`};
// Félagssíða: saga félagsins, frægðarhöll og lokahóf
function historyHtml(){
 const s=S(),f=st(),c=me(),cp=capsFor(c.id),rows=Object.entries(cp);
 const top=(i)=>rows.filter(([,r])=>r[i]>0).sort((a,b)=>b[1][i]-a[1][i]).slice(0,5).map(([pid,r])=>`<tr${r[5]?'':` class="click" data-act="player:${pid}"`}><td>${esc(r[2])}${r[5]?` <span class="small mut">· ${G.t('left the club')}</span>`:''}</td><td class="n"><b>${r[i]}</b></td></tr>`).join('')||`<tr><td class="empty">—</td></tr>`;
 const hof=(f.hof[c.id]||[]).map(h=>`<li style="padding:6px 0;border-bottom:1px solid var(--line)"><b>${esc(h.n)}</b> <span class="small mut">${esc(h.pos)} · ${h.a} ${G.t('apps')} · ${h.g} ${G.t('goals')}${h.season?' · '+esc(h.season):''}${h.st==='statue'?' · '+G.t('Statue'):h.st==='gnome'?' · '+G.t('Garden gnome'):''}</span>${h.q>=0?`<div class="small"><i>${esc(L(PLAQUE[h.q]))}</i></div>`:''}</li>`).join('');
 const galas=f.gala.filter(g=>g.club===c.id).slice(0,3).map(g=>`<div style="margin-top:8px"><div class="k">${esc(g.season)}</div><ul class="small" style="margin:4px 0 0;padding-left:16px">${g.items.map(it=>`<li>${esc(galaLine(it))}</li>`).join('')}</ul></div>`).join('');
 const n=G.f2Nemesis();
 return `<div class="grid g2 f2hist"><div class="card"><h3>${G.t('Hall of fame')}</h3>${hof?`<ul style="list-style:none;margin:0;padding:0">${hof}</ul>`:`<p class="small mut">${G.t('No one yet. Legends need 60 games or 25 goals.')}</p>`}
 <div class="grid g2" style="margin-top:10px"><div><div class="k">${G.t('Most appearances')}</div><table>${top(0)}</table></div><div><div class="k">${G.t('Top scorers (all time)')}</div><table>${top(1)}</table></div></div></div>
 <div class="card"><h3>${G.t('End-of-season gala')}</h3>${galas||`<p class="small mut">${(is()?G.pair('Fyrsta lokahófið verður haldið í lok tímabilsins.','The first gala is held at the end of the season.'):G.pair('The first gala is held at the end of the season.','Fyrsta lokahófið verður haldið í lok tímabilsins.'))}</p>`}
 <div class="k" style="margin-top:12px">${G.t('Nemesis')}</div>${n?`<p class="small" style="margin:4px 0"><b>${esc(n.boss.n)}</b> (${esc(n.club.name)}) · ${esc(L(n.feud))} · ${G.t('Head to head')} ${n.h2h.join('–')}</p>`:`<p class="small mut" style="margin:4px 0">${G.t('No nemesis yet. Give it time.')}</p>`}</div></div>`
}
G.f2HistoryHtml=()=>on()?historyHtml():'';
function galaCard(rec){
 const medal=`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 2h4l1 5-3 0zM13 2h4l-2 5h-3z" fill="var(--club)"/><circle cx="12" cy="15" r="7" fill="#e0b84a" stroke="#a87400" stroke-width="1.5"/><path d="M12 11l1.2 2.5 2.7.3-2 1.8.6 2.7-2.5-1.4-2.5 1.4.6-2.7-2-1.8 2.7-.3z" fill="#fff6d0"/></svg>`;
 return `<div class="card f2gala"><h2>${G.t('End-of-season gala')} · ${esc(rec.season)}</h2><p class="small mut">${(is()?G.pair('Lokahófið í félagsheimilinu: hlaðborð, of langar ræður og verðlaun sem enginn bað um.','The clubhouse gala: a buffet, overlong speeches and awards nobody asked for.'):G.pair('The clubhouse gala: a buffet, overlong speeches and awards nobody asked for.','Lokahófið í félagsheimilinu: hlaðborð, of langar ræður og verðlaun sem enginn bað um.'))}</p>
 <div class="f2tiles">${rec.items.map(it=>{const g=galaInfo(it,rec.cn);if(!g)return '';return `<div class="f2tile">${medal}<div><div class="k">${esc(L(g.a.sub))}</div><b>${esc(L(g.a.nm))}</b><div>${esc(g.who)}</div>${g.stat?`<div class="small mut">${esc(g.stat)}</div>`:''}${g.joke?`<div class="small"><i>${esc(g.joke)}</i></div>`:''}</div></div>`}).join('')}</div></div>`
}
const baseRender=G.render;
if(baseRender)G.render=()=>{baseRender();try{afterRender()}catch(e){console.warn('features2',e)}};
function afterRender(){
 if(typeof document==='undefined'||!on())return;const v=G.UI&&G.UI.view,main=document.getElementById('main');if(!main)return;
 if(v==='club'&&!main.querySelector('.f2hist'))main.insertAdjacentHTML('beforeend',historyHtml());
 if(v==='review'){const r=S().review,rv=main.querySelector('.review');if(r&&r.gala&&rv&&!rv.querySelector('.f2gala')){const last=rv.lastElementChild;last.insertAdjacentHTML('beforebegin',galaCard(r.gala))}}
}
// smá útlit fyrir lokahófið (engin hreyfing eða blikk)
if(typeof document!=='undefined'&&!document.getElementById('f2css')){const st_=document.createElement('style');st_.id='f2css';
 st_.textContent='.f2gala{border-top:4px solid #e0b84a}.f2tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin-top:8px}.f2tile{display:flex;gap:10px;align-items:flex-start;padding:10px;border-radius:10px;background:var(--soft);border:1px solid var(--line)}.f2tile svg{flex:none;margin-top:2px}.f2tile b{display:block}.f2scout .pmFacts{margin-top:4px}';
 document.head.appendChild(st_)}
})(globalThis.G);
