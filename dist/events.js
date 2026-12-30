// Líf á milli leikja og í leikjunum:
//  1) Félagsviðburðir með vali (styrktaraðilar, sláttuvélar, stuðningslög, tónleikar…) með afleiðingum
//  2) Samtöl og loforð við leikmenn sem fá lítið að spila (loforðið er síðan metið)
//  3) Lykilaugnablik í leik (um 72.–78. mín. þegar munurinn er 0–1 mark): þú velur og sérð áhrifin
//  4) Stemningin í stúkunni: aðdáendur bregðast við úrslitum og ákvörðunum, hefur smá áhrif á miðasölu og heimavöll
// Allt er skáldað: engin raunveruleg fyrirtæki, hljómsveitir eða fólk. Raunverulegir leikmenn fá aðeins hlutlausan texta.
// Engir raunverulegir peningar: aðeins fé félagsins í leiknum, kvarðað eftir tekjum deildarinnar.
(function(G){
'use strict';
const S=()=>G.S,is=()=>G.lang==='is',L=o=>o?(is()?G.pair(o.is,o.en):G.pair(o.en,o.is)):'';
const fill=(s,v)=>G.isFix(G.fill(s,v));
const me=()=>{const s=S();return s&&s.user>=0?s.clubs[s.user]:null};
const esc=s=>G.esc(s);
const on=()=>{const s=S();return !!(s&&!s.net&&s.user>=0&&me())};

G.dict=G.dict||{};Object.assign(G.dict,{
 'Club life':'Félagslífið','Fan mood':'Stemningin í stúkunni','Your word':'Orðheldni','Promises':'Loforð',
 'Ecstatic':'Trylltir af gleði','Happy':'Ánægðir','Hopeful':'Vongóðir','Restless':'Órólegir','Angry':'Reiðir','Furious':'Brjálaðir',
 'Players believe you':'Leikmenn trúa þér','Players have doubts':'Leikmenn efast','Nobody believes you':'Enginn trúir þér lengur',
 'Off-pitch effects':'Áhrif utan vallar','{n} match(es) left':'{n} leik(ir) eftir','home':'heima',
 'Decide':'Ákveða','You have {n} days to answer. Otherwise your assistant decides.':'Þú hefur {n} daga til að svara. Annars ákveður aðstoðarmaðurinn.','This is the last day to answer. Otherwise your assistant decides.':'Þetta er síðasti dagurinn til að svara. Annars ákveður aðstoðarmaðurinn.',
 'Your decision':'Þín ákvörðun','Key moment':'Lykilaugnablik','Assistant':'Aðstoðarþjálfarinn',
 'Key decision':'Lykilákvörðun','Starts {a} of {b} · needs {c}':'Byrjaði {a} af {b} · þarf {c}','Apps {a} of {b} · needs {c}':'Kom við sögu {a} af {b} · þarf {c}',
 'No substitutions left':'Engar skiptingar eftir','Gate':'Miðasala','Promise':'Loforð'
});

// ---------- Ástand ----------
function st(){const s=S();if(!s.ev)s.ev={next:s.day+G.ri(6,12),cd:{},open:null,prom:[],pcd:{},starts:{},fans:55,trust:60,mods:[],later:[],mon:0,log:[]};
 const e=s.ev;if(s.user>=0&&e.club!==s.user){if(e.club!=null){e.fans=55;e.trust=60;e.mods=[];e.prom=[];e.talk=null;e.starts={}}e.club=s.user} // nýtt starf: stúkan og klefinn þekkja þig ekki enn
 return e}
G.evState=()=>st();
G.daysLeft=n=>n>1?G.t('You have {n} days to answer. Otherwise your assistant decides.',{n}):G.t('This is the last day to answer. Otherwise your assistant decides.');
const W=c=>{const e=G.tierEconomy(c.country,c.tier);return Math.max(200,Math.round(e.tv/52))}; // ein „vika“ af sjónvarpstekjum
const amt=(c,x)=>Math.round(x*W(c)/100)*100;
const clampF=v=>G.clamp(Math.round(v),0,100);
function fans(d){const e=st();e.fans=clampF(e.fans+d)}
function squadMorale(d){for(const p of G.squad(S().user))p.morale=G.clamp(Math.round((p.morale??70)+d),0,100)}

// Áhrif: money í „vikum“ af sjónvarpstekjum, fans, morale (allur hópurinn), pm (leikmaðurinn), conf (stjórn), rep (þú), mod (tímabundin áhrif á leiki)
function fx(x,e){
 const s=S(),c=me(),ev=st();if(!c)return;
 if(e.money){const a=amt(c,e.money);c.bal+=a;ev.mon+=a;x.got=(x.got||0)+a}
 if(e.fans)fans(e.fans);
 if(e.morale)squadMorale(e.morale);
 if(e.pm&&x.p)x.p.morale=G.clamp(Math.round((x.p.morale??70)+e.pm),0,100);
 if(e.pcond&&x.p)x.p.cond=G.clamp(x.p.cond+e.pcond,35,100);
 if(e.cond)for(const p of G.squad(s.user))p.cond=G.clamp(p.cond+e.cond,35,100);
 if(e.conf){c.conf=G.clamp((c.conf||50)+e.conf,0,100);ev.cf=(ev.cf||0)+e.conf}
 if(e.rep)s.manager.rep=G.clamp(s.manager.rep+e.rep,1,99);
 if(e.mod)ev.mods.push({...e.mod,id:G.uid()});
}
const money$=(c,x)=>x?(x>0?'+':'−')+G.money(Math.abs(amt(c,x))):'';

// ---------- 1) Félagsviðburðir ----------
// Hver viðburður: cond (skilar breytum eða null), titill, texti, valkostir. Valkostur: l (heiti), $ (fé sýnt á takkanum), go(x) -> niðurstöðutexti
const fic=c=>G.squad(c.id).filter(p=>!p.real&&p.age>=19&&!p.inj&&!p.loan);
const pk=a=>a[Math.floor(G.rand()*a.length)];
const later=(k,days,v)=>st().later.push({k,day:S().day+days,v,club:S().user});
const MOD={
 pitchBad:{k:'pitch',home:true,mul:.985,n:3,lbl:{is:'Grasið eftir tónleikana',en:'Pitch after the concert'}},
 pitchGood:{k:'mower',home:true,mul:1.008,n:5,lbl:{is:'Nýslegið og fullkomið gras',en:'Freshly mown, perfect pitch'}},
 sugar:{k:'diet',mul:1.01,n:4,lbl:{is:'Nammibann',en:'Sweet ban'}},
 sugarLite:{k:'diet',mul:1.005,n:4,lbl:{is:'Nammidagur á laugardögum',en:'Saturday sweet day'}},
 cameras:{k:'tv',mul:.99,n:2,lbl:{is:'Myndavélar í klefanum',en:'Cameras in the dressing room'}},
 bond:{k:'bond',mul:1.01,n:2,lbl:{is:'Hópeflið situr enn í mönnum',en:'Team-bonding buzz'}},
 song:{k:'song',home:true,mul:1.008,n:3,lbl:{is:'Nýja lagið ómar í stúkunni',en:'The new song rings round the ground'}},
 priceLow:{k:'price',home:true,gate:.8,n:3,lbl:{is:'Lækkað miðaverð',en:'Cheaper tickets'}},
 priceBoycott:{k:'price',home:true,gate:.75,n:3,lbl:{is:'Sniðganga',en:'Boycott'}},
 priceHigh:{k:'price',home:true,gate:1.1,n:3,lbl:{is:'Hækkað miðaverð',en:'Pricier tickets'}},
 snow:{k:'snow',home:true,mul:.99,n:1,lbl:{is:'Snjóþungur völlur',en:'Snowbound pitch'}},
 leak:{k:'leak',mul:.99,n:1,lbl:{is:'Leikplanið lak út',en:'Game plan leaked'}}
};
const EV=[
 {k:'naming',cond:c=>({sp:pk([{is:'Fiskibollugerð Fríðu',en:'Fríða\'s Fishball Factory',st:{is:'Fiskibolluvöllurinn',en:'The Fishball Arena'}},{is:'Hrökkbrauðsgerðin Hrollur',en:'Shiver Crispbread Ltd',st:{is:'Hrökkbrauðshöllin',en:'The Crispbread Dome'}},{is:'Sokkaprjón Siggu',en:'Sigga\'s Sock Knitting',st:{is:'Sokkavöllurinn',en:'Sock Park'}}])}),
  t:{is:'Styrktaraðili vill nefna völlinn eftir sér',en:'A sponsor wants to name the stadium'},
  b:{is:'{sp} býðst til að greiða félaginu {m} ef völlurinn heitir „{st}“ út tímabilið. Stuðningsmannaklúbburinn hefur þegar boðað mótmælafund í pylsuvagninum.',en:'{sp} offers the club {m} if the ground is called "{st}" for the rest of the season. The supporters\' club has already called a protest meeting at the hot-dog stand.'},
  v:(c,v)=>({sp:L(v.sp),st:L(v.sp.st),m:G.money(amt(c,2))}),
  o:[{l:{is:'Taka tilboðinu',en:'Take the deal'},$:2,go:x=>{fx(x,{money:2,fans:-10,conf:3});return {is:'Samningurinn er undirritaður. Vallarþulurinn þarf að æfa nýja nafnið og stúkan púar í hvert sinn sem hann segir það.',en:'Deal signed. The announcer is practising the new name and the stand boos every time he says it.'}}},
   {l:{is:'Semja um „{st} – heimili {club}“',en:'Negotiate "{st} – home of {club}"'},$:1,go:x=>{if(G.rand()<.6){fx(x,{money:1,fans:-3,conf:1});return {is:'Þau samþykkja málamiðlunina. Gamla nafnið lifir, bara aðeins lengra.',en:'They accept the compromise. The old name lives on, just longer.'}}fx(x,{fans:2});return {is:'Styrktaraðilinn móðgast og fer. Stuðningsmenn halda að þú hafir gert þetta viljandi og elska þig fyrir það.',en:'The sponsor is offended and walks away. The fans think you did it on purpose and love you for it.'}}},
   {l:{is:'Nei takk, völlurinn er heilagur',en:'No thanks, the ground is sacred'},go:x=>{fx(x,{fans:6,conf:-2});return {is:'Stuðningsmenn syngja nafnið þitt. Gjaldkerinn grætur aðeins inni á skrifstofu.',en:'The fans sing your name. The treasurer cries a little in his office.'}}}],def:2},
 {k:'wedding',cond:c=>{const a=fic(c),f=G.userFixture&&G.userFixture();return a.length&&f&&f.d-S().day<=10?{pid:pk(a).id}:null},
  t:{is:'{player} vill frí í brúðkaup',en:'{player} wants a day off for a wedding'},
  b:{is:'{player} bankar feimnislega á dyrnar. Systir hans giftir sig á leikdegi og hann á að halda ræðu. „Ég er búinn að skrifa hana, stjóri. Hún er fjórtán blaðsíður.“',en:'{player} knocks shyly on the door. His sister gets married on matchday and he is giving a speech. "I have written it, boss. It is fourteen pages long."'},
  o:[{l:{is:'Gefa frí: hann kemur beint úr veislunni',en:'Let him go: he comes straight from the party'},go:x=>{fx(x,{pm:15,pcond:-30,morale:1});return {is:'Hann grætur af gleði. Hann mætir á næsta leik í jakkafötunum og með köku í vasanum, svolítið þreyttur.',en:'He cries with joy. He will turn up for the next match in his suit with cake in his pocket, a little tired.'}}},
   {l:{is:'Nei, leikurinn gengur fyrir',en:'No, the match comes first'},go:x=>{fx(x,{pm:-18});return {is:'Hann les ræðuna fyrir systur sína í myndsímtali úr búningsklefanum. Það er ekki þurrt auga, en hann er fúll út í þig.',en:'He reads the speech to his sister on a video call from the dressing room. Not a dry eye, but he is sulking with you.'}}},
   {l:{is:'Senda blómvönd frá liðinu og gefa frí',en:'Send flowers from the team and let him go'},$:-.15,go:x=>{fx(x,{money:-.15,pm:18,pcond:-25,morale:2,fans:2});return {is:'Allur hópurinn skrifar á kortið. Brúðurin setur mynd af því á netið og stuðningsmenn eru hrærðir.',en:'The whole squad signs the card. The bride posts a photo of it and the fans are moved.'}}}],def:0},
 {k:'mower',cond:()=>({}),
  t:{is:'Vallarstjórinn vill nýja sláttuvél',en:'The groundsman wants a new mower'},
  b:{is:'Vallarstjórinn hefur hengt mynd af sláttuvélinni „Grasbjörninn 3000“ upp í kaffistofunni og kveikir á kerti við hana á hverjum morgni. Gamla vélin slær bara annan hvern metra.',en:'The groundsman has pinned a photo of the "Grassbear 3000" mower in the staff room and lights a candle under it every morning. The old one only cuts every other metre.'},
  o:[{l:{is:'Kaupa Grasbjörninn 3000',en:'Buy the Grassbear 3000'},$:-1.2,go:x=>{fx(x,{money:-1.2,mod:MOD.pitchGood});return {is:'Vallarstjórinn faðmar vélina. Grasið hefur aldrei litið betur út og þínir menn ná boltanum betur niður heima.',en:'The groundsman hugs the machine. The pitch has never looked better and your players control the ball better at home.'}}},
   {l:{is:'Kaupa notaða vél af nágrannabænum',en:'Buy a used one from the next town'},$:-.3,go:x=>{fx(x,{money:-.3});if(G.rand()<.5){fx(x,{mod:MOD.pitchGood});return {is:'Hún virkar fínt! Hún hljómar eins og þyrla en grasið er fullkomið.',en:'It works! It sounds like a helicopter but the pitch is perfect.'}}fx(x,{fans:3});return {is:'Vélin bilar í miðju verki og slær stafina „HJÁLP“ í miðjuhringinn. Myndin fer víða og stuðningsmenn hlæja.',en:'The mower breaks down mid-job and leaves the word "HELP" cut into the centre circle. The photo goes viral and the fans love it.'}}},
   {l:{is:'Nei, hann getur notað skæri',en:'No, he can use scissors'},go:x=>{fx(x,{fans:-1});later('mower',G.ri(5,12),{});return {is:'Vallarstjórinn segir ekki neitt. Hann starir bara á þig. Lengi.',en:'The groundsman says nothing. He just stares at you. For a long time.'}}}],def:2},
 {k:'song',cond:()=>({}),
  t:{is:'Stuðningsmenn vilja nýtt lag',en:'The fans want a new anthem'},
  b:{is:'Gamla stuðningslagið er frá 1987 og enginn man lengur annað erindið. Stuðningsmannaklúbburinn biður félagið um að velja nýtt.',en:'The old club song dates from 1987 and nobody remembers the second verse. The supporters\' club asks the club to pick a new one.'},
  o:[{l:{is:'Kraftballaða með lúðrasveit',en:'A power ballad with a brass band'},$:-.3,go:x=>{fx(x,{money:-.3,fans:5,mod:MOD.song});return {is:'Lúðrasveitin æfir í stúkunni alla vikuna. Lagið er dramatískt, of langt og fullkomið.',en:'The brass band rehearses in the stand all week. The song is dramatic, too long and perfect.'}}},
   {l:{is:'Láta stuðningsmenn semja það sjálfa',en:'Let the fans write it themselves'},go:x=>{fx(x,{fans:2});later('song',G.ri(6,14),{});return {is:'Stuðningsmannaklúbburinn fer beint í stúdíó, sem er bílskúr formannsins. Niðurstaðan kemur í ljós.',en:'The supporters\' club heads straight to the studio, which is the chairman\'s garage. We will see how it turns out.'}}},
   {l:{is:'Halda gamla laginu',en:'Keep the old song'},go:x=>{fx(x,{fans:-2,morale:1});return {is:'Hefðin vinnur. Annað erindið verður áfram „na-na-na“.',en:'Tradition wins. The second verse stays "na-na-na".'}}}],def:2},
 {k:'concert',cond:()=>({band:pk([{is:'Kósýpeysurnar',en:'The Cosy Jumpers'},{is:'Rokksveitin Rúgbrauð',en:'Rye Bread Rock Band'},{is:'Dúettinn Dúnsæng',en:'Duvet Duo'}])}),v:(c,v)=>({band:L(v.band),m:G.money(amt(c,1.5))}),
  t:{is:'Sveitarfélagið vill halda tónleika á vellinum',en:'The council wants a concert at the ground'},
  b:{is:'Sveitarfélagið vill halda risatónleika á vellinum: {band} í eigin persónu. Félagið fengi {m} í leigu. Vallarstjórinn hefur læst sig inni í tækjageymslunni.',en:'The council wants a huge concert with {band} at the ground. The club would get {m} in rent. The groundsman has locked himself in the equipment shed.'},
  o:[{l:{is:'Já, beint á grasið',en:'Yes, straight onto the grass'},$:1.5,go:x=>{fx(x,{money:1.5,fans:3});later('concert',G.ri(3,6),{});return {is:'Miðarnir seljast upp á klukkutíma. Hvað verður um grasið kemur í ljós eftir tónleikana.',en:'Tickets sell out in an hour. What happens to the grass we will find out after the gig.'}}},
   {l:{is:'Já, en bara með gólfplötum yfir grasið',en:'Yes, but only with floor covers'},$:.8,go:x=>{fx(x,{money:.8,fans:2});return {is:'Gólfplöturnar kosta sitt en grasið lifir. Vallarstjórinn kemur út úr geymslunni.',en:'The covers cost a bit but the grass survives. The groundsman comes out of the shed.'}}},
   {l:{is:'Nei, völlurinn er fyrir fótbolta',en:'No, the pitch is for football'},go:x=>{fx(x,{conf:-2});return {is:'Sveitarstjórinn er fúll. Stjórnin spyr hvort þú vitir hvað rafmagnsreikningurinn kostar.',en:'The mayor is grumpy. The board asks if you know what the electricity bill costs.'}}}],def:2},
 {k:'mascot',cond:()=>({}),
  t:{is:'Lukkudýrið vill launahækkun',en:'The mascot wants a pay rise'},
  b:{is:'Lundinn Lundi, lukkudýr félagsins í 14 ár, segist ekki dansa lengur fyrir pylsu og gos. Hann hefur ráðið sér umboðsmann. Umboðsmaðurinn er líka í lundabúningi.',en:'Puffy the Puffin, the club mascot for 14 years, says he will no longer dance for a hot dog and a fizzy drink. He has hired an agent. The agent is also in a puffin costume.'},
  o:[{l:{is:'Gefa honum hækkun',en:'Give him a raise'},$:-.1,go:x=>{fx(x,{money:-.1,fans:3});return {is:'Lundi dansar af þvílíkri innlifun að hann dettur yfir auglýsingaskilti. Stúkan elskar hann.',en:'Puffy dances with such passion that he falls over an advertising board. The crowd adores him.'}}},
   {l:{is:'Neita: hann er fugl',en:'Refuse: he is a bird'},go:x=>{fx(x,{fans:-3});return {is:'Lundi fer í verkfall. Á næsta heimaleik dansar gjaldkerinn í búningnum. Það er sorgleg sjón.',en:'Puffy goes on strike. At the next home game the treasurer dances in the costume. It is a sad sight.'}}},
   {l:{is:'Halda keppni um nýtt lukkudýr',en:'Hold a contest for a new mascot'},$:-.2,go:x=>{fx(x,{money:-.2,fans:1});later('mascot',G.ri(7,14),{});return {is:'Krakkarnir í hverfinu fá að kjósa. Úrslitin verða tilkynnt fljótlega.',en:'The local kids get to vote. The winner will be announced soon.'}}}],def:0},
 {k:'charity',cond:()=>({}),
  t:{is:'Heimsókn á barnadeildina',en:'A visit to the children\'s ward'},
  b:{is:'Barnadeild sjúkrahússins í bænum spyr hvort leikmenn geti komið í heimsókn í vikunni. Það er æfing sama dag.',en:'The children\'s ward at the local hospital asks if players can visit this week. There is training the same day.'},
  o:[{l:{is:'Allur hópurinn fer',en:'The whole squad goes'},go:x=>{fx(x,{fans:6,morale:3,rep:.5,cond:-4});return {is:'Strákarnir sitja með krökkunum í tvo tíma og tapa öllum í tölvuleik. Allir koma glaðir til baka.',en:'The lads spend two hours with the kids and lose every video game. Everyone comes back smiling.'}}},
   {l:{is:'Fyrirliðinn og þú farið',en:'You and the captain go'},go:x=>{fx(x,{fans:3,rep:.3});return {is:'Þú lærir að gera pappírsflugvél. Hún flýgur betur en sendingarnar ykkar.',en:'You learn to make a paper aeroplane. It flies better than your passing.'}}},
   {l:{is:'Ekki núna, æfingin gengur fyrir',en:'Not now, training comes first'},go:x=>{fx(x,{fans:-5,conf:-1});return {is:'Bæjarblaðið skrifar um málið. Það er ekki fallegt.',en:'The local paper writes about it. It is not pretty.'}}}],def:1},
 {k:'bonding',cond:()=>({}),
  t:{is:'Leikmannaráðið vill hópeflisferð',en:'The players want a team-bonding trip'},
  b:{is:'Leikmannaráðið hefur sett saman tillögu á þremur glærum. Á þeirri síðustu stendur bara „PLÍS“.',en:'The players\' committee has prepared a three-slide proposal. The last slide just says "PLEASE".'},
  o:[{l:{is:'Litboltastríð',en:'Paintball war'},$:-.3,go:x=>{fx(x,{money:-.3,morale:4,mod:MOD.bond});const v=fic(me());if(v.length&&G.rand()<.2){const p=pk(v);p.inj=Math.max(p.inj,G.ri(3,6));p.injName={is:'Málningarkúla í tána',en:'Paintball to the toe'};return {is:`Frábær dagur, en ${p.n} fékk málningarkúlu beint í tána og verður frá í nokkra daga.`,en:`A great day, but ${p.n} took a paintball to the toe and will miss a few days.`}}return {is:'Markvörðurinn reynist ótrúleg skytta. Allir koma heim bláir, gulir og hlæjandi.',en:'The goalkeeper turns out to be a deadly shot. Everyone comes home blue, yellow and laughing.'}}},
   {l:{is:'Gufa og kaldur pottur',en:'Sauna and ice bath'},$:-.1,go:x=>{fx(x,{money:-.1,morale:2,cond:8});return {is:'Hópurinn situr í gufunni og ræðir taktík. Svo öskrar einhver þegar hann fer í kalda pottinn.',en:'The squad sits in the sauna talking tactics. Then someone screams getting into the ice bath.'}}},
   {l:{is:'Nei, æfing klukkan átta',en:'No, training at eight'},go:x=>{fx(x,{morale:-3});return {is:'Glærurnar fara í ruslið. Stemningin á æfingunni er eins og á biðstofu.',en:'The slides go in the bin. Training feels like a waiting room.'}}}],def:1},
 {k:'diet',cond:()=>({}),
  t:{is:'Næringarfræðingurinn vill banna nammi',en:'The nutritionist wants to ban sweets'},
  b:{is:'Nýi næringarfræðingurinn fann þrjú kíló af lakkrís í búningsklefanum, mest í skáp markvarðarins. Hún vill algjört nammibann.',en:'The new nutritionist found three kilos of liquorice in the dressing room, mostly in the keeper\'s locker. She wants a total sweet ban.'},
  o:[{l:{is:'Algjört nammibann',en:'Total ban'},go:x=>{fx(x,{morale:-4,mod:MOD.sugar});return {is:'Leikmennirnir eru í fýlu en hlaupa meira. Markvörðurinn felur lakkrís í hönskunum.',en:'The players sulk but run more. The keeper hides liquorice in his gloves.'}}},
   {l:{is:'Nammidagur á laugardögum',en:'Saturday sweet day'},go:x=>{fx(x,{morale:1,mod:MOD.sugarLite});return {is:'Allir sáttir. Laugardagar verða að hátíð.',en:'Everyone is happy. Saturdays become a festival.'}}},
   {l:{is:'Lakkrísinn er hluti af menningunni',en:'Liquorice is part of our culture'},go:x=>{fx(x,{morale:3});return {is:'Næringarfræðingurinn andvarpar. Leikmennirnir bjóða henni lakkrís.',en:'The nutritionist sighs. The players offer her some liquorice.'}}}],def:1},
 {k:'tv',cond:()=>({}),v:(c)=>({m:G.money(amt(c,1.5))}),
  t:{is:'Raunveruleikaþáttur um félagið?',en:'A reality show about the club?'},
  b:{is:'Sjónvarpsstöðin Stöð Núll vill gera þáttaröðina „Á bak við hliðarlínuna“ og greiða {m} fyrir fullan aðgang, líka að búningsklefanum.',en:'The TV channel Channel Zero wants to make the series "Behind the Touchline" and pay {m} for full access, including the dressing room.'},
  o:[{l:{is:'Fullur aðgangur',en:'Full access'},$:1.5,go:x=>{fx(x,{money:1.5,fans:6,morale:-3,mod:MOD.cameras});return {is:'Fyrsti þátturinn sýnir þig hella kaffi yfir taktíktöfluna. Áhorfið er gríðarlegt en leikmennirnir eru meðvitaðir um myndavélarnar.',en:'Episode one shows you spilling coffee on the tactics board. Ratings are huge but the players are camera-shy.'}}},
   {l:{is:'Bara æfingar, ekki klefinn',en:'Training only, not the dressing room'},$:.6,go:x=>{fx(x,{money:.6,fans:3});return {is:'Þættirnir eru vinsælir. Mest er rætt um hvernig aðstoðarþjálfarinn blæs í flautuna.',en:'The show is popular. Everyone talks about how the assistant blows his whistle.'}}},
   {l:{is:'Nei, við erum fótboltafélag',en:'No, we are a football club'},go:x=>{fx(x,{morale:1});return {is:'Stöð Núll fer í staðinn til keppinautanna. Þér er alveg sama. Nánast.',en:'Channel Zero goes to your rivals instead. You do not care. Mostly.'}}}],def:2},
 {k:'kit',cond:()=>({}),
  t:{is:'Hvernig á nýi varabúningurinn að líta út?',en:'What should the new away kit look like?'},
  b:{is:'Búningaframleiðandinn sendi þrjár tillögur. Ein þeirra er með hlébarðamynstri og hann segir að hún sé „framtíðin“.',en:'The kit maker sent three designs. One has a leopard print and he says it is "the future".'},
  o:[{l:{is:'Hlébarðinn',en:'The leopard'},go:x=>{if(G.rand()<.55){fx(x,{money:.6,fans:3});return {is:'Treyjan selst upp á fyrsta degi. Tískublöðin tala um hana.',en:'The shirt sells out on day one. Fashion magazines talk about it.'}}fx(x,{money:.2,fans:-3});return {is:'Stuðningsmenn kalla hana „náttfötin“. Hún selst samt eitthvað, aðallega sem grín.',en:'The fans call it "the pyjamas". It sells a bit anyway, mostly as a joke.'}}},
   {l:{is:'Klassískur og stílhreinn',en:'Classic and clean'},go:x=>{fx(x,{money:.4,fans:2});return {is:'Enginn hrópar af gleði en enginn kvartar heldur. Það er sigur í sjálfu sér.',en:'Nobody cheers, but nobody complains. That is a win in itself.'}}},
   {l:{is:'Leyfa krökkunum í yngri flokkunum að hanna',en:'Let the youth teams design it'},go:x=>{fx(x,{money:.6,fans:5});return {is:'Búningurinn er með risaeðlu og regnboga. Hann er fallegasti búningur sem félagið hefur átt.',en:'The kit has a dinosaur and a rainbow on it. It is the most beautiful kit the club has ever had.'}}}],def:1},
 {k:'prank',cond:()=>({}),
  t:{is:'Einhver málaði markstangirnar bleikar',en:'Someone painted the goalposts pink'},
  b:{is:'Í nótt málaði einhver markstangirnar skærbleikar. Það sást í krakka í treyjum erkifjendanna hlaupa á brott með pensla.',en:'Overnight someone painted the goalposts bright pink. Kids in rival shirts were seen running off with paintbrushes.'},
  o:[{l:{is:'Halda þeim bleikum í einn leik',en:'Keep them pink for one game'},go:x=>{fx(x,{fans:4,morale:2});return {is:'Stuðningsmenn mæta í bleiku. Allir á landinu tala um þetta og grínið snýst upp í andhverfu sína.',en:'The fans turn up in pink. The whole country is talking and the prank backfires on the pranksters.'}}},
   {l:{is:'Krefjast afsökunarbeiðni',en:'Demand an apology'},go:x=>{fx(x,{conf:2,fans:1});return {is:'Hitt félagið sendir afsökunarbeiðni og fötu af hvítri málningu.',en:'The other club sends an apology and a bucket of white paint.'}}},
   {l:{is:'Mála strax yfir',en:'Paint over it at once'},$:-.05,go:x=>{fx(x,{money:-.05});return {is:'Vallarstjórinn málar alla nóttina. Stangirnar eru aðeins bleikar í gegn í sólskini.',en:'The groundsman paints all night. The posts are only slightly pink in sunlight.'}}}],def:2},
 {k:'price',cond:()=>({}),
  t:{is:'Hvað á miðinn að kosta?',en:'What should tickets cost?'},
  b:{is:'Stjórnin spyr hvort breyta eigi miðaverði á næstu þremur heimaleikjum. Stemningin í stúkunni er „{mood}“.',en:'The board asks whether to change ticket prices for the next three home games. The mood in the stands is "{mood}".'},
  v:()=>({mood:moodLbl()}),
  o:[{l:{is:'Lækka verðið (fleiri í stúkuna)',en:'Lower prices (fill the stand)'},go:x=>{fx(x,{fans:7,mod:MOD.priceLow});return {is:'Fjölskyldur flykkjast á völlinn. Tekjurnar lækka aðeins en stúkan syngur.',en:'Families flock to the ground. Income drops a little but the stand sings.'}}},
   {l:{is:'Halda óbreyttu',en:'Keep it as it is'},go:()=>({is:'Allt óbreytt.',en:'Nothing changes.'})},
   {l:{is:'Hækka verðið',en:'Raise prices'},go:x=>{if(st().fans<50&&G.rand()<.6){fx(x,{fans:-10,conf:-2,mod:MOD.priceBoycott});return {is:'Stuðningsmenn sniðganga völlinn. Stúkan er hálftóm, tekjurnar lækka og stjórnin spyr hver hafi fengið þessa hugmynd.',en:'The fans boycott the ground. The stand is half empty, income drops and the board asks whose idea this was.'}}fx(x,{fans:-9,mod:MOD.priceHigh});return {is:'Gjaldkerinn brosir. Stuðningsmenn búa til borða: „Við erum ekki hraðbanki“.',en:'The treasurer smiles. The fans make a banner: "We are not a cash machine".'}}}],def:1},
 {k:'legend',cond:()=>({}),
  t:{is:'Gamla goðsögnin vill æfa með liðinu',en:'A club legend wants to train with the team'},
  b:{is:'Gunni „Gaddavír“, 61 árs, besti miðvörður í sögu félagsins að eigin sögn, vill „sýna strákunum hvernig á að tækla“.',en:'Gunni "Barbed Wire", 61, the best centre-back in club history by his own account, wants to "show the boys how to tackle".'},
  o:[{l:{is:'Já, á fulla æfingu',en:'Yes, full training'},go:x=>{fx(x,{fans:3,morale:2});const v=fic(me());if(v.length&&G.rand()<.3){const p=pk(v);p.inj=Math.max(p.inj,G.ri(3,7));p.injName={is:'Tækling frá goðsögn',en:'Tackled by a legend'};return {is:`Gunni tæklar ${p.n} eins og árið sé 1983. ${p.n} verður frá í nokkra daga en segir að það hafi verið heiður.`,en:`Gunni tackles ${p.n} like it is 1983. ${p.n} is out for a few days but calls it an honour.`}}return {is:'Gunni tæklar keilu, tvær vatnsflöskur og aðstoðarþjálfarann. Allir hlæja og stemningin er frábær.',en:'Gunni tackles a cone, two water bottles and the assistant coach. Everyone laughs and the mood is great.'}}},
   {l:{is:'Gera hann að „gestaþjálfara“ í einn dag',en:'Make him "guest coach" for a day'},go:x=>{fx(x,{fans:2,morale:1});return {is:'Gunni heldur tveggja tíma ræðu um 1983. Ungu strákarnir hlusta agndofa.',en:'Gunni gives a two-hour talk about 1983. The young lads listen spellbound.'}}},
   {l:{is:'Nei, því miður',en:'Sorry, no'},go:x=>{fx(x,{fans:-3});return {is:'Gunni skrifar langt bréf í bæjarblaðið. Það endar á „í mínu ungdæmi…“.',en:'Gunni writes a long letter to the local paper. It ends with "in my day…".'}}}],def:1},
 {k:'snow',cond:()=>{const mo=G.ymd(S().day)[1];const f=G.userFixture&&G.userFixture();return (mo>=11||mo<=3)&&f&&f.h===S().user&&f.d-S().day<=6?{}:null},
  t:{is:'Snjóstormur fyrir heimaleikinn',en:'Snowstorm before the home match'},
  b:{is:'Það kyngdi niður snjó í nótt og völlurinn er undir hálfum metra. Vallarstjórinn stendur úti með litla skóflu og horfir á þig.',en:'Half a metre of snow fell overnight. The groundsman is standing outside with a tiny shovel, looking at you.'},
  o:[{l:{is:'Bjóða sjálfboðaliðum pylsur og kakó',en:'Offer volunteers hot dogs and cocoa'},$:-.05,go:x=>{fx(x,{money:-.05,fans:5});return {is:'Tvö hundruð stuðningsmenn mæta með skóflur. Völlurinn er klár og allir eru vinir.',en:'Two hundred fans turn up with shovels. The pitch is ready and everyone is friends.'}}},
   {l:{is:'Leigja snjóruðningstæki',en:'Hire snow ploughs'},$:-.3,go:x=>{fx(x,{money:-.3});return {is:'Völlurinn er hreinsaður á tveimur tímum. Snjóruðningsmaðurinn biður um áritun.',en:'The pitch is cleared in two hours. The plough driver asks for an autograph.'}}},
   {l:{is:'Spila bara í snjónum',en:'Just play in the snow'},go:x=>{fx(x,{fans:1,mod:MOD.snow});return {is:'Appelsínuguli boltinn er sóttur í geymsluna. Þetta verður skrautlegur leikur.',en:'The orange ball comes out of storage. This will be a colourful match.'}}}],def:2},
 {k:'podcast',cond:c=>{const a=fic(c).filter(p=>p.age<=30);return a.length?{pid:pk(a).id}:null},
  t:{is:'{player} vill stofna hlaðvarp',en:'{player} wants to start a podcast'},
  b:{is:'{player} vill stofna hlaðvarpið „Í klefanum“ með frænda sínum. Fyrsti þátturinn á að fjalla um „allt sem gerist á æfingum“.',en:'{player} wants to start the podcast "In the Dressing Room" with his cousin. Episode one will cover "everything that happens in training".'},
  o:[{l:{is:'Já, en ekkert um taktík',en:'Yes, but nothing about tactics'},go:x=>{fx(x,{pm:10,fans:3});if(G.rand()<.3)later('podcast',G.ri(4,10),{pid:x.p.id});return {is:'Hann lofar því. Fyrsti þátturinn er tveir tímar um hvaða skór eru bestir.',en:'He promises. Episode one is two hours about which boots are best.'}}},
   {l:{is:'Já, og þú mætir sem gestur',en:'Yes, and you appear as a guest'},go:x=>{fx(x,{pm:14,fans:5,rep:.3});return {is:'Þú segir brandara í beinni. Enginn hlær nema frændinn, en hann hlær mikið.',en:'You tell a joke live. Nobody laughs except the cousin, but he laughs a lot.'}}},
   {l:{is:'Nei, einbeittu þér að fótboltanum',en:'No, focus on football'},go:x=>{fx(x,{pm:-10});return {is:'Hann stofnar hlaðvarpið samt, en bara um eldamennsku.',en:'He starts a podcast anyway, but only about cooking.'}}}],def:2}
];
const LATER={
 mower:x=>{fx(x,{mod:{...MOD.pitchBad,lbl:{is:'Vallarstjórinn sló með skærum',en:'Pitch cut with scissors'},n:1}});return {t:{is:'Vallarstjórinn notaði skærin',en:'The groundsman used the scissors'},b:{is:'Hann sló allan völlinn með skærum. Það tók fjóra daga og grasið er misjafnt. Næsti heimaleikur verður hnökróttur.',en:'He cut the whole pitch with scissors. It took four days and the grass is uneven. The next home game will be bumpy.'}}},
 song:x=>{if(G.rand()<.55){fx(x,{fans:5,mod:MOD.song});return {t:{is:'Nýja lagið slær í gegn',en:'The new song is a hit'},b:{is:'Lagið úr bílskúrnum er óvænt grípandi. Börn syngja það í skólanum og það ómar um stúkuna.',en:'The garage song is unexpectedly catchy. Kids sing it at school and it rings round the stand.'}}}fx(x,{fans:-2});return {t:{is:'Nýja lagið…',en:'The new song…'},b:{is:'Lagið er tólf mínútur og rímar „vörn“ á móti „vörn“. Stúkan syngur það einu sinni og aldrei aftur.',en:'The song is twelve minutes long and rhymes "defence" with "defence". The stand sings it once and never again.'}}},
 concert:x=>{if(G.rand()<.5){fx(x,{mod:MOD.pitchBad,fans:2});return {t:{is:'Grasið eftir tónleikana',en:'The pitch after the concert'},b:{is:'Tónleikarnir voru frábærir en grasið lítur út eins og kartöflugarður. Næstu heimaleikir verða erfiðari fyrir þína menn.',en:'The concert was great but the pitch looks like a potato field. Your next home games will be harder.'}}}fx(x,{fans:3});return {t:{is:'Tónleikarnir heppnuðust',en:'The concert was a success'},b:{is:'Frábærir tónleikar og grasið lifði af. Vallarstjórinn grét samt aðeins.',en:'A great concert and the pitch survived. The groundsman still shed a tear.'}}},
 mascot:x=>{const n=pk([{is:'risastór þorskur',en:'a giant cod'},{is:'syfjaður rostungur',en:'a sleepy walrus'},{is:'kleina með augu',en:'a doughnut with eyes'}]);fx(x,{fans:4});return {t:{is:'Nýtt lukkudýr kynnt',en:'New mascot unveiled'},b:{is:`Krakkarnir völdu: nýja lukkudýrið er ${n.is}. Það sást til Lunda gráta á bílastæðinu, en hann fékk starf sem varalukkudýr.`,en:`The kids have voted: the new mascot is ${n.en}. Puffy was seen crying in the car park, but he has been kept on as reserve mascot.`}}},
 podcast:x=>{const p=S().players.find(q=>q.id===x.v.pid);fx(x,{mod:MOD.leak});return {t:{is:'Hlaðvarpið lak leikplaninu',en:'The podcast leaked the game plan'},b:{is:`Í nýjasta þættinum sagði ${p?p.n:'leikmaðurinn'} óvart frá öllum föstu leikatriðunum. Næstu mótherjar hlustuðu greinilega.`,en:`In the latest episode ${p?p.n:'the player'} accidentally described every set-piece routine. The next opponents were clearly listening.`}}}
};
function openEvent(){
 if(G.maUpp&&!G.maUpp())return;const s=S(),c=me(),ev=st();
 const pool=EV.filter(e=>!(ev.cd[e.k]>s.day));if(!pool.length)return;
 G.shuffle(pool);
 for(const e of pool){let v=null;try{v=e.cond(c)}catch(err){v=null}if(!v)continue;
  const p=v.pid!=null?s.players.find(q=>q.id===v.pid):null;
  const vv={...v,...(e.v?e.v(c,v):{}),club:c.name,player:p?p.n:''};
  const id=G.uid();ev.open={id,k:e.k,v:{...vv,pid:v.pid},club:s.user,exp:s.day+10};ev.cd[e.k]=s.day+G.ri(340,560);
  G.inbox({type:'dilemma',action:'ev',evid:id,important:true,title:fill(L(e.t),vv),body:fill(L(e.b),vv)});
  return}
}
function answer(id,oi,auto){
 const s=S(),ev=st(),o=ev.open;if(!o||o.id!==id)return null;
 const e=EV.find(x=>x.k===o.k),op=e&&e.o[oi];ev.open=null;ev.next=s.day+G.ri(13,22);if(!op||o.club!==s.user)return null;
 const x={p:o.v.pid!=null?s.players.find(q=>q.id===o.v.pid):null};
 const r=op.go(x)||{};const txt=fill(L(r),o.v)+(x.got?` (${x.got>0?'+':'−'}${G.money(Math.abs(x.got))})`:'');
 const m=s.inbox.find(q=>q.evid===id);if(m){m.evDone=1;m.evRes=(auto?G.t('Assistant')+': ':'')+fill(L(op.l),o.v)+' → '+txt}
 ev.log.unshift({day:s.day,k:o.k,o:oi});if(ev.log.length>30)ev.log.length=30;
 return txt}
G.evAnswer=(id,oi)=>answer(id,oi,false);

// ---------- 2) Loforð við leikmenn ----------
const ASK=[
 {is:'„Stjóri, ég er búinn að telja grasstráin við varamannaskýlið. Þau eru 4.312. Ég vil spila.“',en:'"Boss, I have counted the blades of grass by the dugout. There are 4,312. I want to play."'},
 {is:'„Mamma spyr á hverjum sunnudegi af hverju ég sé alltaf á bekknum. Ég er hættur að hafa svör.“',en:'"My mum asks every Sunday why I am always on the bench. I have run out of answers."'},
 {is:'„Ég hef hitað upp svo oft á þessu tímabili að ég er kominn í betra form en byrjunarliðið.“',en:'"I have warmed up so many times this season that I am fitter than the starting eleven."'},
 {is:'„Ég keypti nýja skó. Þeir hafa aldrei snert keppnisgras. Það er sorglegt, stjóri.“',en:'"I bought new boots. They have never touched a match pitch. It is sad, boss."'},
 {is:'„Ég er ekki að kvarta. Ég er bara að láta þig vita að ég er til. Hérna. Á bekknum.“',en:'"I am not complaining. I am just letting you know I exist. Here. On the bench."'}
];
const OK_Q=[{is:'„Þú stóðst við þetta. Ég gleymi því ekki.“',en:'"You kept your word. I will not forget it."'},{is:'„Takk stjóri. Ég vissi að ég gæti treyst þér.“',en:'"Thanks boss. I knew I could trust you."'}];
const BAD_Q=[{is:'„Þú lofaðir. Ég er hættur að hlusta á þig.“',en:'"You promised. I have stopped listening to you."'},{is:'„Loforð þín eru eins og rangstöðugildran okkar: virka aldrei.“',en:'"Your promises are like our offside trap: they never work."'}];
const PK={start:{need:2,of:4},apps:{need:3,of:5}};
function promiseCheck(){
 if(G.maUpp&&!G.maUpp())return;const s=S(),c=me(),ev=st();if(ev.prom.length>=2||ev.talk||ev.talkNext>s.day)return;
 const lg=G.leagueOf(c),row=lg&&lg.table[c.id],played=row?row.p:0;if(played<4)return;
 const xi=(c.lineup&&c.lineup.xi)||[];
 const cand=G.squad(c.id).filter(p=>p.age>=19&&!p.inj&&!p.ban&&!p.loan&&!p.listed&&!xi.includes(p.id)&&!(ev.pcd[p.id]>s.day)&&!ev.prom.some(q=>q.pid===p.id)&&(p.morale??70)<90&&(ev.starts[p.id]||0)<=played*.3)
  .map(p=>({p,r:G.squadRank(p)})).filter(o=>o.r>=10&&o.r<=20);
 if(!cand.length||G.rand()>.3)return;
 const {p}=cand.sort((a,b)=>a.r-b.r)[0];ev.pcd[p.id]=s.day+120;
 const id=G.uid();ev.talk={id,pid:p.id,exp:s.day+7};ev.talkNext=s.day+G.ri(21,35);
 const quote=p.real?'':' '+L(pk(ASK));
 const doubt=ev.trust<30?' '+((is()?G.pair('Hann bætir við: „Og ekki lofa mér neinu. Ég veit hvernig það fer.“','He adds: "And do not promise me anything. I know how that ends."'):G.pair('He adds: "And do not promise me anything. I know how that ends."','Hann bætir við: „Og ekki lofa mér neinu. Ég veit hvernig það fer.“'))):'';
 G.inbox({type:'dilemma',action:'evp',evid:id,pid:p.id,important:true,title:(is()?G.pair(`${p.n} vill fá að spila`,`${p.n} wants playing time`):G.pair(`${p.n} wants playing time`,`${p.n} vill fá að spila`)),
  body:((is()?G.pair(`${p.n} (${p.pos}, ${p.age} ára) ${ev.starts[p.id]?`hefur aðeins byrjað ${ev.starts[p.id]} af ${played} leikjum`:`hefur ekki byrjað einn einasta af fyrstu ${played} leikjunum`} og biður um fund.`,`${p.n} (${p.pos}, ${p.age}) ${ev.starts[p.id]?`has started only ${ev.starts[p.id]} of ${played} matches`:`has not started any of the first ${played} matches`} and asks for a meeting.`):G.pair(`${p.n} (${p.pos}, ${p.age}) ${ev.starts[p.id]?`has started only ${ev.starts[p.id]} of ${played} matches`:`has not started any of the first ${played} matches`} and asks for a meeting.`,`${p.n} (${p.pos}, ${p.age} ára) ${ev.starts[p.id]?`hefur aðeins byrjað ${ev.starts[p.id]} af ${played} leikjum`:`hefur ekki byrjað einn einasta af fyrstu ${played} leikjunum`} og biður um fund.`)))+(p.real?((is()?G.pair(' Hann vill vita hvar hann stendur.',' He wants to know where he stands.'):G.pair(' He wants to know where he stands.',' Hann vill vita hvar hann stendur.'))):quote)+doubt});
}
const PROM_OPTS=[
 {k:'start',l:{is:'Lofa: byrjar 2 af næstu 4 leikjum',en:'Promise: starts 2 of the next 4 matches'}},
 {k:'apps',l:{is:'Lofa: kemur við sögu í 3 af næstu 5',en:'Promise: plays in 3 of the next 5'}},
 {k:'fight',l:{is:'„Berstu fyrir sætinu“',en:'"Fight for your place"'}},
 {k:'list',l:{is:'Setja hann á sölulista',en:'Put him on the transfer list'}}
];
function answerTalk(id,k,auto){
 const s=S(),ev=st(),tk=ev.talk;if(!tk||tk.id!==id)return null;ev.talk=null;
 const p=s.players.find(q=>q.id===tk.pid);if(!p||p.c!==s.user)return null;let txt;
 if(k==='start'||k==='apps'){const believe=ev.trust>=30;ev.prom.push({pid:p.id,kind:k,need:PK[k].need,of:PK[k].of,seen:0,got:0,day:s.day});
  p.morale=G.clamp(p.morale+(believe?10:3),0,100);
  txt=believe?((is()?G.pair(`${p.n} brosir út að eyrum og fer beint á aukaæfingu.`,`${p.n} grins from ear to ear and heads straight to extra training.`):G.pair(`${p.n} grins from ear to ear and heads straight to extra training.`,`${p.n} brosir út að eyrum og fer beint á aukaæfingu.`))):((is()?G.pair(`${p.n} kinkar kolli en trúir þér varla. Þú hefur svikið loforð áður.`,`${p.n} nods but barely believes you. You have broken promises before.`):G.pair(`${p.n} nods but barely believes you. You have broken promises before.`,`${p.n} kinkar kolli en trúir þér varla. Þú hefur svikið loforð áður.`)))}
 else if(k==='fight'){if(G.rand()<.5){p.morale=G.clamp(p.morale+4,0,100);p.cond=100;txt=(is()?G.pair(`${p.n} tekur þetta til sín. Hann mætir fyrstur á æfingar alla vikuna.`,`${p.n} takes it to heart. He is first at training all week.`):G.pair(`${p.n} takes it to heart. He is first at training all week.`,`${p.n} tekur þetta til sín. Hann mætir fyrstur á æfingar alla vikuna.`))}
  else{p.morale=G.clamp(p.morale-12,0,100);txt=(is()?G.pair(`${p.n} gengur út án þess að segja orð. Hurðinni er skellt aðeins of fast.`,`${p.n} walks out without a word. The door closes a little too hard.`):G.pair(`${p.n} walks out without a word. The door closes a little too hard.`,`${p.n} gengur út án þess að segja orð. Hurðinni er skellt aðeins of fast.`))}}
 else{p.listed=true;p.nfs=false;p.morale=G.clamp(p.morale+6,0,100);txt=(is()?G.pair(`${p.n} er kominn á sölulista. Hann þakkar fyrir hreinskilnina.`,`${p.n} is on the transfer list. He thanks you for your honesty.`):G.pair(`${p.n} is on the transfer list. He thanks you for your honesty.`,`${p.n} er kominn á sölulista. Hann þakkar fyrir hreinskilnina.`))}
 const m=s.inbox.find(q=>q.evid===id);if(m){m.evDone=1;const op=PROM_OPTS.find(o=>o.k===k);m.evRes=(auto?G.t('Assistant')+': ':'')+L(op.l)+' → '+txt}
 return txt}
G.evTalk=(id,k)=>answerTalk(id,k,false);
function promisesAfterMatch(m,uT){
 const s=S(),ev=st();if(!ev.prom.length)return;
 for(const pr of ev.prom.slice()){
  const p=s.players.find(q=>q.id===pr.pid);if(!p||p.c!==s.user){ev.prom.splice(ev.prom.indexOf(pr),1);continue}
  const o=m.p.find(q=>q.pl===p&&q.t===uT);
  if(!o&&(p.inj||p.ban||p.intl>s.day))continue; // ekki talið ef hann var ekki leikfær
  pr.seen++;if(o&&o.mins>0){if(pr.kind==='apps')pr.got++;else if(o.in===0)pr.got++}
  const left=pr.of-pr.seen,ok=pr.got>=pr.need,fail=pr.got+left<pr.need;
  if(!ok&&!fail)continue;
  ev.prom.splice(ev.prom.indexOf(pr),1);
  if(ok){p.morale=G.clamp(p.morale+12,0,100);squadMorale(1);ev.trust=clampF(ev.trust+10);
   G.inbox({type:'news',title:(is()?G.pair(`Þú stóðst við loforðið við ${G.nm(p.n,'þf')}`,`You kept your promise to ${p.n}`):G.pair(`You kept your promise to ${p.n}`,`Þú stóðst við loforðið við ${G.nm(p.n,'þf')}`)),body:(p.real?((is()?G.pair('Hann er ánægður og hópurinn tók eftir því.','He is happy and the squad noticed.'):G.pair('He is happy and the squad noticed.','Hann er ánægður og hópurinn tók eftir því.'))):L(pk(OK_Q))+((is()?G.pair(' Hópurinn tók eftir því að orð þín standa.',' The squad noticed that your word holds.'):G.pair(' The squad noticed that your word holds.',' Hópurinn tók eftir því að orð þín standa.'))))});}
  else{p.morale=G.clamp(p.morale-25,0,100);p.sulk=Math.max(p.sulk||0,s.day+G.ri(20,40));squadMorale(-2);ev.trust=clampF(ev.trust-12);
   G.inbox({type:'news',important:true,title:(is()?G.pair(`${p.n}: „Þú lofaðir“`,`${p.n}: "You promised"`):G.pair(`${p.n}: "You promised"`,`${p.n}: „Þú lofaðir“`)),body:(p.real?((is()?G.pair('Hann er mjög ósáttur og hópurinn er farinn að efast um orð þín.','He is very unhappy and the squad is starting to doubt your word.'):G.pair('He is very unhappy and the squad is starting to doubt your word.','Hann er mjög ósáttur og hópurinn er farinn að efast um orð þín.'))):L(pk(BAD_Q))+((is()?G.pair(' Aðrir leikmenn eru farnir að efast um orð þín.',' Other players are starting to doubt your word.'):G.pair(' Other players are starting to doubt your word.',' Aðrir leikmenn eru farnir að efast um orð þín.'))))})}
 }
}

// Ef aðstoðarmaðurinn velur liðið (eða „Besta liðið“) man hann loforðin þegar þau eru að renna út
const baseAuto=G.autoLineup;
G.autoLineup=club=>{const l=baseAuto(club);try{const s=S();if(s&&!s.net&&club&&club.id===s.user&&s.ev&&s.ev.prom.length)honour(club)}catch(e){}return club.lineup||l};
function honour(club,force){
 const s=S(),l=club.lineup,shape=G.shapeOf(club);if(!l||!l.xi)return 0;let n=0;
 for(const pr of s.ev.prom){const p=s.players.find(q=>q.id===pr.pid);if(!p||p.c!==club.id||p.inj||p.ban||p.intl>s.day||l.xi.includes(p.id))continue;
  if(!force&&pr.need-pr.got<pr.of-pr.seen)continue; // ekki orðið brýnt
  let best=-1,bv=1e9;shape.forEach(([pos],i)=>{if((pos==='GK')!==(p.pos==='GK')||(p.pos!=='GK'&&G.POS_GROUP[pos]!==G.POS_GROUP[p.pos]))return;const q=s.players.find(x=>x.id===l.xi[i]);const v=q?G.ratingIn(q,pos):-1;if(v<bv){bv=v;best=i}});
  if(best<0)continue;const out=l.xi[best];l.xi[best]=p.id;l.bench=(l.bench||[]).filter(id=>id!==p.id);if(out!=null&&!l.bench.includes(out))l.bench.unshift(out);if(l.bench.length>7)l.bench.length=7;n++}
 return n}
// ---------- 4) Stemningin í stúkunni ----------
function moodLbl(){const f=st().fans;return G.t(f>=80?'Ecstatic':f>=62?'Happy':f>=44?'Hopeful':f>=28?'Restless':f>=15?'Angry':'Furious')}
function fansAfterMatch(f,res,big){const s=S(),home=f.h===s.user,der=G.isRival&&G.isRival(f.h,f.a)?2:1;
 fans((res>0?(home?3:2):res<0?(big?-6:-3):0)*der)}

// ---------- Tímabundin áhrif á leiki (gras, stemning, nammibann…) ----------
// Litlar breytingar (0,5–1,5%) á getu liðsins, aðeins í leikjum notandans; minni en hálfleiksræða eða rifrildi við dómara
const Base=G.Match;
if(Base){G.Match=class extends Base{constructor(h,a,o={}){super(h,a,o);try{applyMods(this,h,a,o)}catch(e){}}}}
function applyMods(m,h,a,o){
 const s=S();if(!s||s.net||s.user<0||m.user==null||m.user<0)return;const u=m.user;if(m.clubs[u].id!==s.user)return;
 const ev=st(),home=u===0&&!o.neutral;m._evMods=[];let mul=1;
 for(const md of ev.mods){if(md.home&&!home)continue;if(md.mul){mul*=md.mul}m._evMods.push(md.id)}
 if(home)mul*=1+(ev.fans-55)/45*.005; // stemningin: ±0,5% heima
 mul=Math.max(.975,Math.min(1.025,mul)); // þak: tímabundin áhrif mest ±2,5% samtals
 m.boost[u]*=mul;m._evMul=mul
}
function consumeMods(f,m){const ev=st(),used=m._evMods||[]; // miðaverð (gate) er talið niður í miðasölunni
 for(const md of ev.mods.slice()){if(!md.mul||!used.includes(md.id))continue;md.n--;if(md.n<=0)ev.mods.splice(ev.mods.indexOf(md),1)}}
// miðasala: stemning og miðaverð
const baseIncome=G.matchIncome;
G.matchIncome=(club,home)=>{
 const inc=baseIncome(club,home),s=S();if(!home||!s||s.net||club.id!==s.user||!inc)return inc;
 const ev=st();let mul=.9+ev.fans/500;const pm=ev.mods.find(q=>q.gate);if(pm){mul*=pm.gate;pm.n--;if(pm.n<=0)ev.mods.splice(ev.mods.indexOf(pm),1)}
 const add=Math.round(inc*(mul-1));club.bal+=add;if(club._lastGate)club._lastGate.inc+=add;return inc+add
};

// ---------- 3) Lykilaugnablik í leik ----------
const KM={
 level:[
  {k:'attack',l:{is:'Allt í sókn',en:'All-out attack'},d:{is:'Fleiri í teiginn. Meiri líkur á marki, en opið til baka.',en:'More men in the box. Better chance of a goal, but open at the back.'},style:1,me:1.012,opp:1.01},
  {k:'hold',l:{is:'Halda stiginu',en:'Hold on to the point'},d:{is:'Þétta raðirnar. Erfitt að skora á okkur, en við sköpum lítið.',en:'Tighten up. Hard to score against, but we create little.'},style:-1,me:1.01,opp:1},
  {k:'hot',l:{is:'Inn með heita varamanninn',en:'Bring on the hot sub'},d:{is:'Ferskur, glorhungraður leikmaður í staðinn fyrir þann þreyttasta.',en:'A fresh, hungry player for the most tired one.'},grp:['FW','MF'],me:1.004,opp:1}],
 ahead:[
  {k:'bus',l:{is:'Leggja rútunni',en:'Park the bus'},d:{is:'Allir fyrir aftan boltann. Verjum forskotið, en þrýstingurinn mun koma.',en:'Everyone behind the ball. Protect the lead, but the pressure will come.'},style:-1,me:1.005,opp:1.003},
  {k:'kill',l:{is:'Klára leikinn: bæta við marki',en:'Kill it: go for another'},d:{is:'Halda áfram að sækja. Annað mark klárar leikinn, en það er áhætta.',en:'Keep attacking. Another goal ends it, but it is a gamble.'},style:1,me:1.015,opp:1.005},
  {k:'hot',l:{is:'Ferskir fætur inn',en:'Fresh legs on'},d:{is:'Inn með ferskan leikmann sem nennir að hlaupa í lokin.',en:'Bring on a fresh player who will run for the last minutes.'},grp:['DF','MF'],me:1.004,opp:1}],
 behind:[
  {k:'allin',l:{is:'Miðvörðurinn fram, allt undir',en:'Centre-back up front, all in'},d:{is:'Örvænting! Mikil pressa á markið, en við gætum fengið annað á okkur.',en:'Desperation! Huge pressure, but we could concede again.'},style:1,me:1.02,opp:1.015},
  {k:'calm',l:{is:'Róleg uppbygging',en:'Patient build-up'},d:{is:'Ekki missa hausinn. Spila boltanum og bíða eftir færinu.',en:'Do not lose our heads. Keep the ball and wait for the chance.'},style:0,me:1.008,opp:1},
  {k:'hot',l:{is:'Inn með heita varamanninn',en:'Bring on the hot sub'},d:{is:'Ferskur sóknarmaður sem er sjóðheitur á æfingum.',en:'A fresh forward who has been on fire in training.'},grp:['FW','MF'],me:1.006,opp:1}]
};
const SIT={level:{is:'Staðan er jöfn á {min}. mínútu. Stúkan heldur niðri í sér andanum.',en:'Level in the {minE} minute. The crowd is holding its breath.'},ahead:{is:'Þið eruð einu marki yfir á {min}. mínútu. Mótherjarnir eru farnir að pressa.',en:'One goal up in the {minE} minute. The opposition are starting to push.'},behind:{is:'Þið eruð einu marki undir á {min}. mínútu. Það er enn tími.',en:'One goal down in the {minE} minute. There is still time.'}};
const hash=x=>{const v=Math.sin(x*12.9898+78.233)*43758.5453;return v-Math.floor(v)};
function hotPick(m,u,grp){
 const bench=m['bench'+u]||[];if(!bench.length||m.subs[u]>=5)return null;
 const g=p=>G.POS_GROUP[p.pos],sc=p=>(p.morale??70)*.4+G.caOf(p)*.6+(p.st&&p.st.apps>2?p.st.rt/p.st.apps*4:0);
 const pool=bench.filter(p=>p.pos!=='GK'&&grp.includes(g(p)));const inP=(pool.length?pool:bench.filter(p=>p.pos!=='GK')).sort((a,b)=>sc(b)-sc(a))[0];if(!inP)return null;
 const outs=m.team(u).filter(o=>!o.sentOff&&!o.off&&o.pos!=='GK');const same=outs.filter(o=>G.POS_GROUP[o.pos]===g(inP));
 const outO=(same.length?same:outs).sort((a,b)=>a.e-b.e)[0];return outO?{inP,outO}:null}
function kmHook(L){
 const m=L.m;if(m._evHooked)return;m._evHooked=true;
 const s=S();if(!s||s.net||s.user<0)return;
 const f=L.f,u=L.uT,thr=(72+Math.floor(hash((f.d||1)*7+(f.h||0)*3+(f.a||0))*7))*60,orig=m.step.bind(m);
 m.step=function(){const r=orig();
  if(!m._km&&!m.autoUser&&m.half===2&&m.t>=thr&&!(L.mgrCards>=2)){
   const d=m.score[u]-m.score[1-u];
   if(Math.abs(d)<=1&&hash(thr+(f.d||0))<.9){const k=L.fr.length;m._km={state:'wait',k,min:Math.floor(m.t/60)+1,sit:d>0?'ahead':d<0?'behind':'level',score0:[...m.score]};
    if(L.phase!=='play')L.hit=L.hit<0?k:Math.min(L.hit,k)}
   else m._km={state:'none'}}
  return r};
}
function kmPanel(L){
 const m=L.m,km=m._km,u=L.uT,opts=KM[km.sit];
 const hot=opts.find(o=>o.k==='hot'),hp=hotPick(m,u,hot.grp);km.hp=hp?{in:hp.inP.id,out:m.p.indexOf(hp.outO)}:null;
 const tired=m.team(u).filter(o=>!o.off&&o.pos!=='GK').reduce((a,o)=>a+o.e,0)/Math.max(1,m.team(u).filter(o=>!o.off&&o.pos!=='GK').length);
 const tip=km.sit==='behind'?(tired<64&&hp&&km.min<82?2:km.min<70&&m.st[u].xg>=m.st[1-u].xg+.3?1:0):km.sit==='ahead'?(tired<62&&hp?2:0):(hp&&tired<64?2:m.st[u].xg>=m.st[1-u].xg-.25?0:1);
 const hn=hp?((is()?G.pair(` <span class="small mut">(inn: ${esc(hp.inP.n)}, út: ${esc(hp.outO.pl.n)})</span>`,` <span class="small mut">(${esc(hp.inP.n)} for ${esc(hp.outO.pl.n)})</span>`):G.pair(` <span class="small mut">(${esc(hp.inP.n)} for ${esc(hp.outO.pl.n)})</span>`,` <span class="small mut">(inn: ${esc(hp.inP.n)}, út: ${esc(hp.outO.pl.n)})</span>`))):'';
 return `<div class="card" id="evKM" style="border:2px solid var(--acc)"><div class="k">${G.t('Key moment')} · ${km.min}′</div><h3 style="margin:4px 0 6px">${esc(fill(L_(SIT[km.sit]),{min:km.min,minE:ordEn(km.min)}))}</h3>
 <div class="small" style="margin-bottom:8px"><b>${G.t('Assistant')}:</b> ${esc((is()?G.pair(`„Ég myndi velja: ${L_(opts[tip].l)}.“`,`"I would go for: ${L_(opts[tip].l)}."`):G.pair(`"I would go for: ${L_(opts[tip].l)}."`,`„Ég myndi velja: ${L_(opts[tip].l)}.“`)))}</div>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px">${opts.map((o,i)=>{const dis=o.k==='hot'&&!hp;const d=o.k==='hot'&&hp&&!o.grp.includes(G.POS_GROUP[hp.inP.pos])?HOT_ANY:o.d;return `<button class="${i===tip?'pri':''}" data-evkm="${i}" ${dis?'disabled':''} style="text-align:left;white-space:normal;padding:10px"><b>${esc(L_(o.l))}</b>${o.k==='hot'?hn:''}<br><span class="small" style="opacity:.85">${esc(dis?G.t('No substitutions left'):L_(d))}</span></button>`}).join('')}</div></div>`}
const L_=L;
const HOT_ANY={is:'Ferskur leikmaður af bekknum í staðinn fyrir þann þreyttasta.',en:'A fresh player off the bench for the most tired one.'};
const ordEn=n=>n+(n%100>=11&&n%100<=13?'th':['th','st','nd','rd'][n%10]||'th');
function kmChoose(L,i){
 const m=L.m,km=m._km,u=L.uT,o=KM[km.sit][i];if(!o||km.state!=='open')return;
 let sub='';
 if(o.k==='hot'){const hp=km.hp;const inP=hp&&(m['bench'+u]||[]).find(p=>p.id===hp.in),outO=hp&&m.p[hp.out];
  if(inP&&outO&&!outO.off&&m.sub(u,outO,inP)){const n=m.p[m.p.length-1];n.e=106;n.hot=1;km.hot=inP.id;sub=inP.n;m.userSubbed=true}}
 else{m.style[u]=o.style;const sel=document.getElementById('lStyle');if(sel)sel.value=String(o.style)}
 m.boost[u]*=o.me;m.boost[1-u]*=o.opp;
 km.state='done';km.choice=o.k;km.label=L_(o.l);km.score0=[...m.score];
 const col=L.kits&&L.kits[u]?L.kits[u].main:'#16a34a';
 L.flash={text:L_(o.l).toUpperCase(),sub:sub?((is()?G.pair(`${sub} kemur inn, sjóðheitur`,`${sub} comes on, red hot`):G.pair(`${sub} comes on, red hot`,`${sub} kemur inn, sjóðheitur`))):((is()?G.pair('Ákvörðun stjórans','The manager has decided'):G.pair('The manager has decided','Ákvörðun stjórans'))),col,until:performance.now()+2600};
 L.feed.unshift(`<li class="card">${km.min}′ ${esc(G.t('Key decision'))}: <b>${esc(L_(o.l))}</b>${sub?' · '+esc(sub):''}</li>`);const fe=document.getElementById('lFeed');if(fe)fe.innerHTML=L.feed.join('');
 G.toast(L_(o.l)+(sub?' · '+sub:''));
 kmResume(L)}
function kmResume(L){L.paused=false;L.halfBreak=false;L.injPause=false;L.last=performance.now();const pb=document.getElementById('lPause');if(pb)pb.textContent=G.t('Pause');const el=document.getElementById('evKM');if(el)el.remove()}
function kmTick(){
 const L=G.liveMatch&&G.liveMatch();if(!L||!L.m)return;kmHook(L);const km=L.m._km;if(!km)return;
 if(km.state==='wait'&&L.pos>=km.k&&!L.paused&&!L.replay&&!(L.celeb&&L.celeb.hold)&&!L.m.autoUser){
  km.state='open';L.paused=true;const pb=document.getElementById('lPause');if(pb)pb.textContent=G.t('Resume');}
 if(km.state==='open'){
  if(L.m.autoUser){km.state='skip';return}
  if(!L.paused){km.state='done';km.choice='none';const el=document.getElementById('evKM');if(el)el.remove();return}
  if(!document.getElementById('evKM')){const host=document.querySelector('.mvPitch');if(!host)return;host.insertAdjacentHTML('beforebegin',kmPanel(L));const el=document.getElementById('evKM');if(el&&el.scrollIntoView)el.scrollIntoView({block:'nearest',behavior:'smooth'});
   for(const b of document.querySelectorAll('[data-evkm]'))b.onclick=()=>kmChoose(L,+b.dataset.evkm)}}
}
if(typeof window!=='undefined'&&typeof document!=='undefined')setInterval(()=>{try{kmTick()}catch(e){console.warn(e)}},200);
function kmAfter(f,m,uT){
 const s=S(),km=m._km;if(!km||km.state!=='done'||!km.choice||km.choice==='none')return null;
 const gf=m.score[uT]-km.score0[uT],ga=m.score[1-uT]-km.score0[1-uT];
 const hotO=km.hot!=null?m.p.find(o=>o.pl.id===km.hot):null,hotTxt=hotO&&(hotO.g||hotO.as)?hotO.pl.n:null;
 let ok;if(['attack','kill','allin'].includes(km.choice))ok=gf>ga?1:ga>gf?-1:0;else if(['hold','bus'].includes(km.choice))ok=ga===0?1:-1;else if(km.choice==='calm')ok=gf>0?1:ga>0?-1:0;else ok=hotTxt?1:ga>gf?-1:0;
 fans(ok>0?2:ok<0?-1:0);
 if(hotTxt){hotO.pl.morale=G.clamp((hotO.pl.morale??70)+8,0,100);if(G.media&&!hotO.pl.real)G.media({kind:'news',pic:'celebrate',outlet:(is()?G.pair('Hliðarlínan','The Touchline'):G.pair('The Touchline','Hliðarlínan')),author:(is()?G.pair('Fréttastofa','Newsdesk'):G.pair('Newsdesk','Fréttastofa')),role:'',title:(is()?G.pair(`Hetjan af bekknum: ${hotO.pl.n}`,`Hero off the bench: ${hotO.pl.n}`):G.pair(`Hero off the bench: ${hotO.pl.n}`,`Hetjan af bekknum: ${hotO.pl.n}`)),body:(is()?G.pair(`Stjórinn veðjaði á ${hotO.pl.n} á ${km.min}. mínútu og það borgaði sig. „Hann var sjóðheitur á æfingum alla vikuna,“ segir aðstoðarþjálfarinn.`,`The manager gambled on ${hotO.pl.n} in the ${ordEn(km.min)} minute and it paid off. "He was on fire in training all week," says the assistant.`):G.pair(`The manager gambled on ${hotO.pl.n} in the ${ordEn(km.min)} minute and it paid off. "He was on fire in training all week," says the assistant.`,`Stjórinn veðjaði á ${hotO.pl.n} á ${km.min}. mínútu og það borgaði sig. „Hann var sjóðheitur á æfingum alla vikuna,“ segir aðstoðarþjálfarinn.`))})}
 return {min:km.min,label:km.label,choice:km.choice,gf,ga,ok,hot:hotTxt}
}

// ---------- Krókar ----------
const baseTick=G.dayTick;
G.dayTick=()=>{baseTick();try{evDay()}catch(e){console.warn('events',e)}};
function evDay(){
 if(!on())return;const s=S(),ev=st(),c=me(),wd=G.weekday(s.day),d=G.ymd(s.day)[2];
 // gamlir, ósvaraðir viðburðir: aðstoðarmaðurinn velur
 if(ev.open&&(ev.open.club!==s.user)){ev.open=null}
 if(ev.open&&s.day>=ev.open.exp){const tl0=G.opTitle(ev.open);const e=EV.find(x=>x.k===ev.open.k),id=ev.open.id,r=answer(id,e?e.def:0,true);if(r)G.inbox({type:'news',title:G.t('Assistant')+': '+((is()?G.pair('ég ákvað fyrir þig','I decided for you'):G.pair('I decided for you','ég ákvað fyrir þig'))),body:tl0?tl0+': '+r:r})}
 if(ev.talk&&s.day>=ev.talk.exp){const id=ev.talk.id,r=answerTalk(id,'fight',true);if(r)G.inbox({type:'news',title:G.t('Assistant')+': '+((is()?G.pair('leikmaðurinn beið eftir svari','the player waited for an answer'):G.pair('the player waited for an answer','leikmaðurinn beið eftir svari'))),body:r})}
 // seinni tíma afleiðingar
 for(const l of ev.later.filter(q=>q.day<=s.day)){ev.later.splice(ev.later.indexOf(l),1);if(l.club!==s.user||!LATER[l.k])continue;const x={v:l.v},r=LATER[l.k](x);if(r)G.inbox({type:'news',title:L(r.t),body:L(r.b)+(x.got?` (${G.money(x.got)})`:'')})}
 // nýr viðburður
 if(!ev.open&&s.day>=ev.next&&G.rand()<.25&&!(G.todayUserFixture&&G.todayUserFixture())){const nf=G.userFixture&&G.userFixture();if(nf&&nf.d-s.day<=21)openEvent()} // engir viðburðir í löngu fríi
 if(wd===2)promiseCheck();
 if(wd===1)ev.fans=clampF(ev.fans+(55-ev.fans)*.08);
 if(d===1&&c){if(ev.fans<20){c.conf=G.clamp((c.conf||50)-1,0,100);ev.cf=(ev.cf||0)-1}else if(ev.fans>=85){c.conf=G.clamp((c.conf||50)+1,0,100);ev.cf=(ev.cf||0)+1}}
}
const baseFinish=G.finishUserMatch;
G.finishUserMatch=(f,m)=>{
 const s=S(),pre=on(),uT=f.h===s.user?0:1;
 baseFinish(f,m);
 if(!pre||!on())return;
 try{const res=m.score[uT]-m.score[1-uT],ev=st(),lg=G.leagueOf(me()),sk=lg?lg.season:0;if(ev.startsS!==sk){ev.starts={};ev.startsS=sk}for(const o of m.p)if(o.t===uT&&o.in===0&&o.pl.c===s.user)ev.starts[o.pl.id]=(ev.starts[o.pl.id]||0)+1;promisesAfterMatch(m,uT);fansAfterMatch(f,res,res<=-3);consumeMods(f,m);
  const k=kmAfter(f,m,uT);if(s.lastMatch)s.lastMatch.km=k;G.save()}catch(e){console.warn('events',e)}
};

// ---------- Viðmót ----------
// takkar í pósthólfinu (kallað úr msgView í ui.js)
G.evMsgAct=m=>{
 const s=S();if(m.action!=='ev'&&m.action!=='evp')return '';
 if(m.evDone)return `<div class="banner ok" style="margin-top:8px"><b>${G.t('Your decision')}:</b> ${esc(m.evRes||'')}</div>`;
 const ev=st(),c=me();
 if(m.action==='ev'){const o=ev.open;if(!o||o.id!==m.evid)return `<div class="small mut">${G.t('This offer is closed.')}</div>`;const e=EV.find(x=>x.k===o.k);
  return `<div style="display:flex;flex-direction:column;gap:6px;margin-top:10px">${e.o.map((op,i)=>`<button data-act="evc:${o.id}:${i}" style="text-align:left;white-space:normal">${esc(fill(L(op.l),o.v))}${op.$&&c?` <span class="small mut">(${money$(c,op.$)})</span>`:''}</button>`).join('')}</div><div class="small mut" style="margin-top:6px">${G.daysLeft(o.exp-s.day)}</div>`}
 const tk=ev.talk;if(!tk||tk.id!==m.evid)return `<div class="small mut">${G.t('This offer is closed.')}</div>`;
 return `<div style="display:flex;flex-direction:column;gap:6px;margin-top:10px">${PROM_OPTS.map(o=>`<button data-act="evp:${tk.id}:${o.k}" style="text-align:left;white-space:normal">${esc(L(o.l))}</button>`).join('')}</div><div class="small mut" style="margin-top:6px">${G.t('Your word')}: ${trustLbl()}</div>`
};
function trustLbl(){const t=st().trust;return G.t(t>=55?'Players believe you':t>=30?'Players have doubts':'Nobody believes you')}
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;const [a,x,y]=el.dataset.act.split(':');
 if(a==='evc'){const r=G.evAnswer(x,+y);if(r)G.toast(r);if(G.autoLineupIfNeeded)G.autoLineupIfNeeded();G.save();G.render();return}
 if(a==='evhon'){const c=me();if(c){const n=honour(c,true);G.toast(n?((is()?G.pair('Loforðið er virt: hann er í byrjunarliðinu.','Promise honoured: he is in the starting XI.'):G.pair('Promise honoured: he is in the starting XI.','Loforðið er virt: hann er í byrjunarliðinu.'))):((is()?G.pair('Ekki tókst að setja hann í liðið. Breyttu liðinu í Leikkerfi.','Could not fit him into the XI. Change the team in Tactics.'):G.pair('Could not fit him into the XI. Change the team in Tactics.','Ekki tókst að setja hann í liðið. Breyttu liðinu í Leikkerfi.'))));G.save();G.render()}return}
 if(a==='evp'){const r=G.evTalk(x,y);if(r)G.toast(r);if(G.autoLineupIfNeeded)G.autoLineupIfNeeded();G.save();G.render();return}
});
// spjald á heimaskjá: stemning, orðheldni, loforð og áhrif utan vallar
G.evHomeCard=noFans=>{ // noFans: heimaskjárinn sýnir stúkuna á sínum eigin mæli
 if(!on())return '';const s=S(),ev=st();
 const bar=(v,col)=>`<div class="bar" style="height:8px"><i style="width:${v}%;background:${col}"></i></div>`;
 const fc=ev.fans>=62?'var(--acc)':ev.fans>=28?'var(--amb)':'var(--red)';
 const prom=ev.prom.map(pr=>{const p=s.players.find(q=>q.id===pr.pid);if(!p)return '';return `<li class="small" style="padding:3px 0">${esc(p.n)}: ${G.t(pr.kind==='start'?'Starts {a} of {b} · needs {c}':'Apps {a} of {b} · needs {c}',{a:pr.got,b:pr.seen+'/'+pr.of,c:pr.need})}</li>`}).join('');
 const mods=ev.mods.map(md=>`<li class="small" style="padding:3px 0">${md.mul?(md.mul>1?'▲':'▼'):md.gate>1?'€▲':'€▼'} ${esc(L(md.lbl))} <span class="mut">· ${is()?(md.n===1?'1 leikur eftir':md.n+' leikir eftir'):G.t('{n} match(es) left',{n:md.n})}${md.home?' ('+G.t('home')+')':''}</span></li>`).join('');
 return `<div class="card"><h3>${G.t('Club life')}</h3>
 ${noFans?'':`<div class="row sp small" style="margin-top:4px"><span>${G.t('Fan mood')}</span><b>${moodLbl()}</b></div>${bar(ev.fans,fc)}`}
 <div class="row sp small" style="margin-top:8px"><span>${G.t('Your word')}</span><b>${trustLbl()}</b></div>${bar(ev.trust,ev.trust>=55?'var(--acc)':ev.trust>=30?'var(--amb)':'var(--red)')}
 ${prom?`<div class="k" style="margin-top:10px">${G.t('Promises')}</div><ul style="margin:0;padding:0;list-style:none">${prom}</ul>`:''}
 ${mods?`<div class="k" style="margin-top:10px">${G.t('Off-pitch effects')}</div><ul style="margin:0;padding:0;list-style:none">${mods}</ul>`:''}</div>`
};
// fyrir leik: áminning um loforð og áhrif utan vallar
const basePre=G.prematch;
if(basePre)G.prematch=()=>{const h=basePre();if(!h||!on())return h;const s=S(),ev=st(),f=G.todayUserFixture();
 const items=[];for(const pr of ev.prom){const p=s.players.find(q=>q.id===pr.pid);if(!p)continue;const left=pr.of-pr.seen,need=pr.need-pr.got;if(need>0)items.push((is()?G.pair(`Loforð: ${p.n} þarf að ${pr.kind==='start'?'byrja':'spila í'} ${need} af næstu ${left} leikjum.`,`Promise: ${p.n} must ${pr.kind==='start'?'start':'play in'} ${need} of the next ${left} matches.`):G.pair(`Promise: ${p.n} must ${pr.kind==='start'?'start':'play in'} ${need} of the next ${left} matches.`,`Loforð: ${p.n} þarf að ${pr.kind==='start'?'byrja':'spila í'} ${need} af næstu ${left} leikjum.`)))}
 const home=f&&f.h===s.user&&!f.neutral;for(const md of ev.mods)if(md.mul&&(!md.home||home))items.push((md.mul>1?'▲ ':'▼ ')+L(md.lbl));
 if(!items.length)return h;const xi=(me().lineup||{}).xi||[],miss=ev.prom.some(pr=>{const p=s.players.find(q=>q.id===pr.pid);return p&&!xi.includes(p.id)&&!p.inj&&!p.ban&&pr.need>pr.got});
 return `<div class="banner warn" style="margin-bottom:10px">${items.map(esc).join('<br>')}${miss?`<div style="margin-top:6px"><button class="small" data-act="evhon">${(is()?G.pair('Setja hann í byrjunarliðið','Put him in the starting XI'):G.pair('Put him in the starting XI','Setja hann í byrjunarliðið'))}</button></div>`:''}</div>`+h};
// eftir leik: hvernig lykilákvörðunin fór
const basePost=G.postmatch;
if(basePost)G.postmatch=()=>{const h=basePost(),s=S(),k=s&&s.lastMatch&&s.lastMatch.km;if(!h||!k)return h;
 const v=k.ok>0?((is()?G.pair('Það borgaði sig!','It paid off!'):G.pair('It paid off!','Það borgaði sig!'))):k.ok<0?((is()?G.pair('Það gekk ekki upp.','It did not work out.'):G.pair('It did not work out.','Það gekk ekki upp.'))):((is()?G.pair('Breytti litlu.','It changed little.'):G.pair('It changed little.','Breytti litlu.')));
 const b=`<div class="banner ${k.ok>0?'ok':k.ok<0?'warn':''}" style="margin:10px 0"><b>${G.t('Key decision')} ${k.min}′:</b> ${esc(k.label)}. ${esc((is()?G.pair(`Mörk eftir ákvörðunina: ${k.gf}–${k.ga}.`,`Goals after the decision: ${k.gf}–${k.ga}.`):G.pair(`Goals after the decision: ${k.gf}–${k.ga}.`,`Mörk eftir ákvörðunina: ${k.gf}–${k.ga}.`)))}${k.hot?' '+esc((is()?G.pair(`${k.hot} kom af bekknum og breytti leiknum.`,`${k.hot} came off the bench and changed the game.`):G.pair(`${k.hot} came off the bench and changed the game.`,`${k.hot} kom af bekknum og breytti leiknum.`))):''} <b>${esc(v)}</b></div>`;
 for(const mk of ['<div class="ftGrid">','<div class="banner" style="margin:10px 0">']){const i=h.indexOf(mk);if(i>=0)return h.slice(0,i)+b+h.slice(i)}return b+h};
})(globalThis.G=globalThis.G||{});
