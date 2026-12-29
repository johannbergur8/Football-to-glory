// scenarios.js — Áskoranir: tilbúnir ferlar með félagi, lokamarkmiði, áföngum, tímaramma og medalíu.
// Ástandið er í S.scen (vistast með ferlinum). Medalíur geymast á milli ferla í localStorage.vs2medals.
// Byrjunarskjárinn sjálfur er í start.js; hér eru gögnin, framvindan, reglurnar og spjöldin í leiknum.
// Ný áskorun = ný lína í LIST. Markmið og áfangar eru skilyrði úr COND, reglur úr RULES.
(function(G){
'use strict';
if(!G||!G.newGame)return;
const S=()=>G.S,is=()=>G.lang==='is',L=o=>o==null?'':typeof o==='object'?(is()?G.pair(o.is,o.en):G.pair(o.en,o.is)):String(o),T=(a,b)=>is()?G.pair(a,b):G.pair(b,a);
const esc=s=>G.esc?G.esc(s):String(s);
const DOM=typeof document!=='undefined';

// ================================================================= Gögnin
// t: gerð · hard: 1–4 · yrs: tímarammi í tímabilum · fast: [gull, silfur] ef hraðinn ræður · led: [út, inn] á skiltinu
const LIST=[
// ---------- Stórveldin
{id:'liv',t:'big',cc:'eng',tier:0,club:'Liverpool',hard:4,yrs:5,lc:1,led:['0','3'],
 cap:{is:'bikarar á einu tímabili',en:'trophies in one season'},
 n:{is:'Besta lið í heimi',en:'Best team in the world'},
 g:{is:'Vinndu þrennuna: deildina, FA-bikarinn og Meistaradeildina á sama tímabili',en:'Win the treble: the league, the FA Cup and the Champions League in the same season'},
 b:{is:'Liverpool getur unnið hvern sem er. Vandinn er að gera það á þriggja daga fresti fram í lok maí. Deildabikarinn er líka með í þessari áskorun, og komi hann með í rútuna heitir það fernan.',
    en:'Liverpool can beat anyone. The hard part is doing it every three days until the end of May. The League Cup is part of this challenge too, and if it joins the bus you have the quadruple.'},
 goal:['same',['lg','cup','ucl']],
 ms:[[['any',1],{is:'Fyrsti bikarinn í hús',en:'First trophy in the cabinet'}],[['lg',1],{is:'Englandsmeistarar',en:'Champions of England'}],[['same2',['lg','cup','ucl','lc'],2],{is:'Tveir bikarar á sama tímabili',en:'Two trophies in the same season'}]],
 medal:(c,n)=>sameBest(['lg','cup','ucl','lc'])>=4?'g':n<=3?'s':'b',
 mt:[{is:'Fernan: deildabikarinn fylgir þrennunni',en:'The quadruple: the League Cup comes with the treble'},{is:'Þrennan innan 3 tímabila',en:'The treble within 3 seasons'},{is:'Þrennan innan 5 tímabila',en:'The treble within 5 seasons'}],
 win:{is:'Þrennan er staðreynd. Gerða búningastjóri er búin að panta stærri skáp og fleiri handklæði.',en:'The treble is real. Gerða the kit manager has ordered a bigger cabinet and more towels.'}},
{id:'mci',t:'big',cc:'eng',tier:0,club:'Manchester City',hard:4,yrs:5,lc:1,fast:[2,3],led:['0','4'],
 cap:{is:'bikarar á einu tímabili',en:'trophies in one season'},
 n:{is:'Fernan',en:'The quadruple'},
 g:{is:'Vinndu deildina, FA-bikarinn, deildabikarinn og Meistaradeildina á sama tímabili',en:'Win the league, the FA Cup, the League Cup and the Champions League in the same season'},
 b:{is:'Fjórir bikarar á einu tímabili. Dagbjört gjaldkeri er búin að mæla skápinn tvisvar og þetta sleppur ef enginn lokar hurðinni.',
    en:'Four trophies in one season. Dagbjört the treasurer has measured the cabinet twice, and they fit as long as nobody closes the door.'},
 goal:['same',['lg','cup','lc','ucl']],
 ms:[[['lc',1],{is:'Deildabikarinn',en:'The League Cup'}],[['lg',1],{is:'Englandsmeistarar',en:'Champions of England'}],[['ucl',1],{is:'Evrópumeistarar',en:'Champions of Europe'}],[['same2',['lg','cup','lc','ucl'],3],{is:'Þrír bikarar á sama tímabili',en:'Three trophies in the same season'}]],
 win:{is:'Fjórir af fjórum. Hurðin á skápnum lokast ekki lengur og enginn kvartar.',en:'Four out of four. The cabinet door no longer closes and nobody is complaining.'}},
{id:'rma',t:'big',cc:'esp',tier:0,club:'Real Madrid',hard:3,yrs:5,fast:[2,3],led:['0','2'],
 cap:{is:'sigrar í Meistaradeildinni',en:'Champions League wins'},
 n:{is:'Evrópukvöldin',en:'European nights'},
 g:{is:'Vinndu Meistaradeild Evrópu tvisvar',en:'Win the Champions League twice'},
 b:{is:'Hjá Real Madrid er silfur bara litur. Vinndu Meistaradeildina, komdu heim, þvoðu búningana og gerðu það svo aftur.',
    en:'At Real Madrid, silver is just a colour. Win the Champions League, come home, wash the kits and then do it again.'},
 goal:['ucl',2],
 ms:[[['sf','ucl'],{is:'Undanúrslit Meistaradeildarinnar',en:'Champions League semi-final'}],[['ucl',1],{is:'Fyrri Evróputitillinn',en:'The first European title'}],[['lg',1],{is:'Spánarmeistarar í leiðinni',en:'Champions of Spain along the way'}]],
 win:{is:'Tvisvar bestir í Evrópu. Þvottavélin á skilið sína eigin medalíu.',en:'Best in Europe, twice. The washing machine deserves a medal of its own.'}},
{id:'mun',t:'big',cc:'eng',tier:0,club:'Manchester United',hard:3,yrs:4,fast:[2,3],led:['?','1'],
 cap:{is:'sæti í úrvalsdeildinni',en:'Premier League position'},
 n:{is:'Aftur á toppinn',en:'Back to the top'},
 g:{is:'Gerðu Manchester United að Englandsmeisturum',en:'Make Manchester United champions of England'},
 b:{is:'Stórt nafn, stór völlur og stórar væntingar. Allt er stórt nema þolinmæðin.',en:'Big name, big ground, big expectations. Everything is big except the patience.'},
 goal:['lg',1],
 ms:[[['top',4],{is:'Enda í topp fjórum',en:'Finish in the top four'}],[['top',2],{is:'Enda í topp tveimur',en:'Finish in the top two'}],[['any',1],{is:'Vinna einhvern bikar',en:'Win any trophy'}]],
 win:{is:'Meistarar. Þolinmæðin borgaði sig, þessi litla sem var til.',en:'Champions. The patience paid off, what little there was of it.'}},
{id:'psg',t:'big',cc:'fra',tier:0,club:'Paris Saint-Germain',hard:3,yrs:3,fast:[1,2],led:['1','0'],
 cap:{is:'töp í deildinni',en:'league defeats'},
 n:{is:'Ósigrandi',en:'Invincible'},
 g:{is:'Farðu í gegnum heilt deildartímabil án þess að tapa leik',en:'Go through a whole league season without losing a match'},
 b:{is:'Að vinna deildina er ekki nóg. Eitt slappt laugardagskvöld í rigningu og þú byrjar upp á nýtt í ágúst.',en:'Winning the league is not enough. One flat Saturday night in the rain and you start again in August.'},
 goal:['unb'],
 ms:[[['run',10],{is:'Tíu fyrstu deildarleikir tímabils án taps',en:'Unbeaten in the first ten league matches of a season'}],[['run',20],{is:'Tuttugu fyrstu án taps',en:'Unbeaten in the first twenty'}],[['lg',1],{is:'Frakklandsmeistarar',en:'Champions of France'}]],
 win:{is:'Heilt tímabil án taps. Tapliðið í þvottahúsinu er líka hætt að telja.',en:'A whole season without defeat. Even the laundry room has stopped counting.'}},
{id:'int',t:'big',cc:'ita',tier:0,club:'Inter',hard:2,yrs:3,fast:[1,2],led:['30','1'],
 cap:{is:'mörk á sig í mesta lagi, 1. sæti',en:'goals conceded at most, 1st place'},
 n:{is:'Ítalski lásinn',en:'The Italian lock'},
 g:{is:'Vinndu Serie A og fáðu á þig 30 mörk eða færri',en:'Win Serie A and concede 30 goals or fewer'},
 b:{is:'Vörn vinnur titla, sagði einhver varnarmaður. Sannaðu það og týndu svo lyklinum.',en:'Defence wins titles, said some defender. Prove it, then lose the key.'},
 goal:['ga',30],
 ms:[[['any',1],{is:'Einhver bikar í hús',en:'Any trophy won'}],[['lg',1],{is:'Ítalíumeistarar',en:'Champions of Italy'}],[['gaonly',30],{is:'30 mörk eða færri á sig á heilu tímabili',en:'30 or fewer conceded in a full season'}]],
 win:{is:'Meistarar með læstar dyr. Markvörðurinn er kominn með sólstól í vítateiginn.',en:'Champions behind locked doors. The goalkeeper has put a sun lounger in the box.'}},
{id:'s04',t:'big',cc:'ger',tier:1,club:'Schalke 04',hard:3,yrs:5,fast:[3,4],led:['2','EU'],
 cap:{is:'úr 2. deild í Evrópukeppni',en:'from second tier to Europe'},
 n:{is:'Risinn vaknar',en:'The giant wakes up'},
 g:{is:'Upp um deild og alla leið í riðlakeppni í Evrópu',en:'Win promotion and go all the way to a European group stage'},
 b:{is:'Stórt félag í næstefstu deild. Risinn sefur, hrýtur og er með vekjaraklukkuna á blundi. Þú ert klukkan.',en:'A big club in the second tier. The giant is asleep, snoring, and keeps hitting snooze. You are the alarm clock.'},
 goal:['grp'],
 ms:[[['tier',0],{is:'Komast upp í Bundesliguna',en:'Reach the Bundesliga'}],[['staytop',1],{is:'Halda sér þar eitt tímabil',en:'Stay there for one season'}]],
 win:{is:'Frá næstefstu deild í Evrópukeppni. Risinn er vaknaður og biður um kaffi.',en:'From the second tier to Europe. The giant is awake and asking for coffee.'}},
// ---------- Litla liðið
{id:'pis',t:'small',cc:'ita',tier:0,club:'Pisa',hard:2,yrs:2,led:['18','17'],
 cap:{is:'sæti: þetta strik má ekki fara yfir',en:'place: the line you must not cross'},
 n:{is:'Hallar, en fellur ekki',en:'Leaning, not falling'},
 g:{is:'Haltu Pisa í Serie A í tvö tímabil',en:'Keep Pisa in Serie A for two seasons'},
 b:{is:'Borgin er þekkt fyrir turn sem hallar og stendur samt. Nú er komið að liðinu.',en:'The city is known for a tower that leans and still stands. Now it is the team\'s turn.'},
 goal:['stay',2],fail:'down',
 ms:[[['stay',1],{is:'Fyrra tímabilið án falls',en:'First season without relegation'}],[['top',14],{is:'Enda í 14. sæti eða ofar',en:'Finish 14th or higher'}]],
 medal:c=>{const r=bestRank();return r<=10?'g':r<=14?'s':'b'},
 mt:[{is:'Besta sæti 10. eða ofar',en:'Best finish 10th or higher'},{is:'Besta sæti 14. eða ofar',en:'Best finish 14th or higher'},{is:'Halda sér uppi bæði árin',en:'Stay up both years'}],
 win:{is:'Tvö ár og enn á sínum stað. Hallinn er orðinn hluti af leikkerfinu.',en:'Two years and still standing. The lean is now part of the tactics.'}},
{id:'hud',t:'small',cc:'eng',tier:2,club:'Huddersfield Town',hard:3,yrs:5,fast:[2,3],led:['3','1'],
 cap:{is:'deild',en:'tier'},
 n:{is:'Tvær hæðir upp',en:'Two floors up'},
 g:{is:'Farðu með Huddersfield úr League One upp í úrvalsdeildina',en:'Take Huddersfield from League One to the Premier League'},
 b:{is:'League One er á jarðhæð, úrvalsdeildin tveimur hæðum ofar og lyftan er biluð. Stiginn er brattur og einhver er alltaf að koma niður hann.',en:'League One is on the ground floor, the Premier League is two floors up and the lift is broken. The stairs are steep and somebody is always on the way down.'},
 goal:['tier',0],
 ms:[[['tier',1],{is:'Upp í Championship',en:'Up to the Championship'}],[['toptier',1,6],{is:'Topp sex í Championship',en:'Top six in the Championship'}]],
 win:{is:'Úrvalsdeildin! Útsýnið er gott en bílastæðið kostar meira.',en:'The Premier League! The view is lovely but the parking costs more.'}},
{id:'hei',t:'small',cc:'ger',tier:0,club:'1. FC Heidenheim',hard:4,yrs:5,fast:[3,4],led:['18','EU'],
 cap:{is:'úr fallslag í Evrópukeppni',en:'from the relegation fight to Europe'},
 n:{is:'Lítill bær, stórt vegabréf',en:'Small town, big passport'},
 g:{is:'Komdu Heidenheim í riðlakeppni í Evrópu',en:'Take Heidenheim to a European group stage'},
 b:{is:'Heidenheim er lítill bær með lið í efstu deild. Komdu því til útlanda og fáðu einhvern til að panta rútu, hótel og orðabók.',en:'Heidenheim is a small town with a team in the top flight. Take it abroad and find someone to book a bus, a hotel and a dictionary.'},
 goal:['grp'],
 ms:[[['staytop',1],{is:'Eitt tímabil í Bundesligunni án falls',en:'One Bundesliga season without relegation'}],[['top',14],{is:'Enda í 14. sæti eða ofar',en:'Finish 14th or higher'}],[['top',10],{is:'Enda í topp tíu',en:'Finish in the top ten'}]],
 win:{is:'Evrópa kallar. Rútubílstjórinn er búinn að læra að segja „vinstri“ á þremur tungumálum.',en:'Europe is calling. The bus driver has learned to say "left" in three languages.'}},
{id:'bod',t:'small',cc:'nor',tier:0,club:'Bodø/Glimt',hard:3,yrs:5,fast:[2,3],led:['4','2'],
 cap:{is:'sæti í Evrópuriðli',en:'place in a European group'},
 n:{is:'Norðan við heimskautsbaug',en:'North of the Arctic Circle'},
 g:{is:'Komdu Bodø/Glimt upp úr riðli í Evrópukeppni',en:'Get Bodø/Glimt out of a European group'},
 b:{is:'Bodø er norðan við heimskautsbaug og gestirnir gleyma alltaf húfunni. Notaðu það.',en:'Bodø lies north of the Arctic Circle and visitors always forget their hats. Use that.'},
 goal:['ko'],
 ms:[[['grp'],{is:'Komast í riðlakeppni',en:'Reach a group stage'}],[['hw'],{is:'Vinna heimaleik í riðlinum',en:'Win a home match in the group'}],[['lg',1],{is:'Noregsmeistarar',en:'Champions of Norway'}]],
 win:{is:'Áfram í útslátt. Stórliðin eru komin með ullarsokka á innkaupalistann.',en:'Into the knockouts. The big clubs have put wool socks on the shopping list.'}},
{id:'lyn',t:'small',cc:'den',tier:1,club:'Lyngby',hard:3,yrs:4,fast:[2,3],led:['2','1'],
 cap:{is:'úr 2. deild, einn bikar',en:'from the second tier, one cup'},
 n:{is:'Bikarævintýrið',en:'The cup run'},
 g:{is:'Vinndu danska bikarinn með Lyngby',en:'Win the Danish cup with Lyngby'},
 b:{is:'Lyngby byrjar í næstefstu deild. Bikarinn spyr ekki um deild, bara um vítaskyttur.',en:'Lyngby start in the second tier. The cup does not ask which tier you play in, only who takes your penalties.'},
 goal:['cup',1],
 ms:[[['csf',8],{is:'Átta liða úrslit í bikarnum',en:'Cup quarter-final'}],[['csf',4],{is:'Undanúrslit í bikarnum',en:'Cup semi-final'}],[['tier',0],{is:'Upp í efstu deild',en:'Promotion to the top tier'}]],
 win:{is:'Bikarmeistarar! Rútan fór tvo hringi um bæinn því enginn vildi fara heim.',en:'Cup winners! The bus did two laps of the town because nobody wanted to go home.'}},
// ---------- Íslenskt
{id:'fyl',t:'ice',cc:'isl',tier:1,club:'Fylkir',hard:1,yrs:3,fast:[1,2],led:['2','1'],
 cap:{is:'deild',en:'tier'},
 n:{is:'Upp í Bestu deildina',en:'Up to the Besta deild'},
 g:{is:'Komdu Fylki upp úr Lengjudeildinni',en:'Get Fylkir promoted from the Lengjudeild'},
 b:{is:'Góð áskorun til að byrja á. Þrjú ár, ein deild og útileikir þar sem vindurinn er tólfti maðurinn hjá báðum liðum.',en:'A good one to start with. Three years, one division and away days where the wind is the twelfth man for both teams.'},
 goal:['tier',0],
 ms:[[['toptier',1,5],{is:'Enda í umspilssæti eða ofar',en:'Finish in the play-off places or higher'}],[['pts',30],{is:'Ná 30 stigum á einu tímabili',en:'Reach 30 points in one season'}]],
 win:{is:'Besta deildin er mætt í Árbæinn. Steinþór vallarstjóri vökvaði grasið með tárum.',en:'The Besta deild has come to Árbær. Steinþór the groundsman watered the grass with tears.'}},
{id:'stj',t:'ice',cc:'isl',tier:0,club:'Stjarnan',hard:2,yrs:3,fast:[1,2],led:['0','1'],
 cap:{is:'bikar',en:'cup'},
 n:{is:'Bikar í Garðabæinn',en:'A cup for Garðabær'},
 g:{is:'Vinndu Mjólkurbikarinn með Stjörnunni',en:'Win the Icelandic cup with Stjarnan'},
 b:{is:'Nokkrir leikir, enginn séns til að laga neitt í næstu umferð. Eitt slakt korter og sumarið er búið í bikarnum.',en:'A handful of matches and no next week to put things right. One bad quarter of an hour and your cup summer is over.'},
 goal:['cup',1],
 ms:[[['csf',8],{is:'Átta liða úrslit',en:'Quarter-final'}],[['csf',4],{is:'Undanúrslit',en:'Semi-final'}],[['csf',2],{is:'Úrslitaleikurinn',en:'The final'}]],
 win:{is:'Bikarinn er kominn í Garðabæinn og fær sitt eigið bílastæði.',en:'The cup has arrived in Garðabær and gets its own parking space.'}},
{id:'val',t:'ice',cc:'isl',tier:0,club:'Valur',hard:3,yrs:4,fast:[2,3],led:['0','2'],
 cap:{is:'titlar á sama sumri',en:'titles in one summer'},
 n:{is:'Tvennan',en:'The double'},
 g:{is:'Vinndu Bestu deildina og Mjólkurbikarinn á sama ári',en:'Win the Besta deild and the Icelandic cup in the same year'},
 b:{is:'Deild og bikar á sama sumri. Íslenska sumarið er stutt, svo það er best að byrja strax.',en:'League and cup in the same summer. The Icelandic summer is short, so better start now.'},
 goal:['same',['lg','cup']],
 ms:[[['top',3],{is:'Enda í topp þremur',en:'Finish in the top three'}],[['lg',1],{is:'Íslandsmeistarar',en:'Champions of Iceland'}],[['cup',1],{is:'Bikarmeistarar',en:'Cup winners'}]],
 win:{is:'Tvennan. Sumarið var stutt en það dugði.',en:'The double. The summer was short, but it was long enough.'}},
{id:'vik',t:'ice',cc:'isl',tier:0,club:'Víkingur R.',hard:3,yrs:4,fast:[1,2],led:['IS','CL'],
 cap:{is:'Meistaradeildin kemur heim',en:'the Champions League comes home'},
 n:{is:'Meistaradeildarkvöld á Íslandi',en:'Champions League night in Iceland'},
 g:{is:'Komdu Víkingi R. í riðlakeppni Meistaradeildarinnar og spilaðu þar heimaleik',en:'Take Víkingur R. to the Champions League group stage and play a home match there'},
 b:{is:'Efsta sætið heima gefur miða í undankeppnina. Sigur þar og stórliðin þurfa að pakka vettlingum.',en:'Top spot at home buys a ticket to the qualifying round. Win that and the big clubs will have to pack mittens.'},
 goal:['hg','ucl'],
 ms:[[['lg',1],{is:'Íslandsmeistarar',en:'Champions of Iceland'}],[['qual'],{is:'Komast í undankeppni Meistaradeildarinnar',en:'Reach Champions League qualifying'}],[['grp','ucl'],{is:'Vinna undankeppnina',en:'Win the qualifying tie'}]],
 win:{is:'Meistaradeildin er mætt til Íslands. Gestirnir spurðu hvort leiknum yrði frestað vegna veðurs. Þetta var góða veðrið.',en:'The Champions League came to Iceland. The visitors asked if the match would be called off because of the weather. That was the good weather.'}},
{id:'ka',t:'ice',cc:'isl',tier:0,club:'KA',hard:3,yrs:4,fast:[1,2],led:['0','1'],
 cap:{is:'Evrópusigur á heimavelli',en:'European home win'},
 n:{is:'Evrópusigur á Akureyri',en:'European win in Akureyri'},
 g:{is:'Vinndu heimaleik í riðlakeppni í Evrópu með KA',en:'Win a home match in a European group stage with KA'},
 b:{is:'Efri hluti deildarinnar dugar til að komast til útlanda. Að vinna þá sem koma í heimsókn er annað mál, en þeir þurfa líka að finna flugvöllinn.',en:'The top half of the league is enough to get abroad. Beating whoever comes to visit is another matter, but they have to find the airport first.'},
 goal:['hw'],
 ms:[[['top',6],{is:'Enda í efri hlutanum',en:'Finish in the top half'}],[['grp'],{is:'Komast í riðlakeppni í Evrópu',en:'Reach a European group stage'}],[['pt'],{is:'Fyrsta stigið í riðlinum',en:'First point in the group'}]],
 win:{is:'Evrópusigur á Akureyri. Það var logn, segja heimamenn.',en:'A European win in Akureyri. There was no wind at all, say the locals.'}},
{id:'ibv',t:'ice',cc:'isl',tier:0,club:'ÍBV',hard:4,yrs:5,fast:[3,4],led:['12','1'],
 cap:{is:'sæti í Bestu deildinni',en:'place in the Besta deild'},
 n:{is:'Eyjan gegn öllum',en:'The island against everyone'},
 g:{is:'Gerðu ÍBV að Íslandsmeisturum',en:'Make ÍBV champions of Iceland'},
 b:{is:'Á blaðinu á ÍBV að berjast við fallið. Blaðið hefur samt aldrei þurft að spila í Eyjum í roki.',en:'On paper ÍBV should be fighting relegation. Paper has never had to play in the Westman Islands in a gale.'},
 goal:['lg',1],
 ms:[[['staytop',1],{is:'Halda sætinu í deildinni',en:'Stay in the division'}],[['top',6],{is:'Enda í efri hlutanum',en:'Finish in the top half'}],[['top',3],{is:'Enda í topp þremur',en:'Finish in the top three'}]],
 win:{is:'Titillinn er kominn til Eyja og blaðið fauk út á sjó.',en:'The title has reached the islands and the paper blew out to sea.'}},
{id:'jup',t:'ice',cc:'isl',tier:4,club:'Vængir Júpiters',hard:4,yrs:8,fast:[5,6],led:['5','1'],
 cap:{is:'þrep í deildakerfinu',en:'level of the pyramid'},
 n:{is:'Vængir á loft',en:'Wings up'},
 g:{is:'Farðu með Vængi Júpiters úr 4. deild upp í Bestu deildina',en:'Take Vængir Júpiters from the fifth tier to the Besta deild'},
 b:{is:'Fjórar deildir upp með lið sem heitir eftir plánetu. Eldsneytið er kaffi og í flugturninum stendur Hreiðar með hrífuna.',en:'Four promotions with a team named after a planet. The fuel is coffee and Hreiðar the assistant groundsman is in the control tower with his rake.'},
 goal:['tier',0],
 ms:[[['tier',3],{is:'Upp í 3. deild',en:'Up to the fourth tier'}],[['tier',2],{is:'Upp í 2. deild',en:'Up to the third tier'}],[['tier',1],{is:'Upp í Lengjudeildina',en:'Up to the Lengjudeild'}]],
 win:{is:'Besta deildin næst á dagskrá. Flugturninn biður að heilsa og vill fá hrífuna sína aftur.',en:'The Besta deild is next. The control tower sends its regards and would like the rake back.'}},
// ---------- Sérreglur
{id:'agf',t:'rule',cc:'den',tier:0,club:'AGF',hard:2,yrs:3,fast:[1,2],led:['0','1'],rule:{k:'free'},
 cap:{is:'krónur út, einn bikar inn',en:'spent, one trophy in'},
 n:{is:'Frítt er best',en:'Free is best'},
 g:{is:'Vinndu einhvern bikar með AGF án þess að borga fyrir einn einasta leikmann',en:'Win any trophy with AGF without paying for a single player'},
 b:{is:'Dagbjört gjaldkeri fann loksins áskorun að sínu skapi. Leikmenn mega koma, en þeir verða að koma sjálfir og ókeypis.',en:'Dagbjört the treasurer has finally found a challenge she likes. Players may come, but they must come by themselves and for free.'},
 goal:['any',1],
 ms:[[['signed',2],{is:'Semja við tvo samningslausa leikmenn',en:'Sign two free agents'}],[['csf',4],{is:'Undanúrslit í bikarnum',en:'Cup semi-final'}],[['top',3],{is:'Enda í topp þremur',en:'Finish in the top three'}]],
 win:{is:'Bikar sem kostaði ekki neitt. Dagbjört hló upphátt í fyrsta sinn síðan 2009.',en:'A trophy that cost nothing. Dagbjört laughed out loud for the first time since 2009.'}},
{id:'tfc',t:'rule',cc:'fra',tier:0,club:'Toulouse',hard:3,yrs:1,led:['-12','OK'],
 cap:{is:'stig í byrjun, en ekki falla',en:'points to start, but stay up'},
 n:{is:'Mínus tólf',en:'Minus twelve'},
 g:{is:'Haltu Toulouse uppi þótt liðið byrji með tólf stig í mínus',en:'Keep Toulouse up although they start on minus twelve points'},
 b:{is:'Refsingin er uppspuni okkar og gildir bara í þessari áskorun. Stærðfræðin er hins vegar alvöru.',en:'We made the penalty up and it only exists in this challenge. The maths, however, is real.'},
 goal:['stay',1],fail:'down',setup:(s,c)=>{const r=G.leagueOf(c).table[c.id];if(r)r.pts=-12},
 ruleTxt:{is:'Liðið byrjar tímabilið með −12 stig í töflunni.',en:'The team starts the season on −12 points in the table.'},
 ms:[[['pts',0],{is:'Upp í núll stig',en:'Back up to zero points'}],[['pts',12],{is:'Tólf stig í plús',en:'Twelve points in the black'}]],
 medal:c=>{const r=bestRank();return r<=9?'g':r<=12?'s':'b'},
 mt:[{is:'Enda í 9. sæti eða ofar',en:'Finish 9th or higher'},{is:'Enda í 12. sæti eða ofar',en:'Finish 12th or higher'},{is:'Falla ekki',en:'Avoid relegation'}],
 win:{is:'Uppi, þrátt fyrir allt. Einhver þarf að útskýra töfluna fyrir ömmu.',en:'Still up, despite everything. Somebody will have to explain the table to grandma.'}},
{id:'odd',t:'rule',cc:'nor',tier:1,club:'Odd',hard:3,yrs:4,fast:[1,2],led:['0','1'],
 cap:{is:'krónur í sjóði, efsta deild',en:'in the bank, top tier'},
 n:{is:'Núll krónur',en:'Zero kroner'},
 g:{is:'Komdu Odd upp í efstu deild úr galtómum sjóði',en:'Get Odd promoted to the top tier starting with empty coffers'},
 b:{is:'Í þessari áskorun er sjóðurinn núll í byrjun. Það er skáldað, en Dagbjört gjaldkeri tekur það samt mjög nærri sér.',en:'In this challenge the bank balance starts at zero. It is made up, but Dagbjört the treasurer is still taking it very personally.'},
 goal:['tier',0],setup:(s,c)=>{c.bal=0;c.tbud=0},
 ruleTxt:{is:'Félagið byrjar með tóman sjóð og ekkert kaupfé.',en:'The club starts with an empty bank account and no transfer money.'},
 ms:[[['bal',5e5],{is:'Eiga hálfa milljón evra í sjóði',en:'Have half a million euros in the bank'}],[['toptier',1,5],{is:'Enda í topp fimm',en:'Finish in the top five'}]],
 win:{is:'Efsta deild fyrir núll krónur. Dagbjört rammaði inn bankayfirlitið.',en:'The top tier for zero kroner. Dagbjört has framed the bank statement.'}},
{id:'bha',t:'rule',cc:'eng',tier:0,club:'Brighton & Hove Albion',hard:3,yrs:3,fast:[1,2],led:['0','50'],rule:{k:'sell'},
 cap:{is:'milljónir evra í gróða og topp sex',en:'million euros in profit and top six'},
 n:{is:'Fyrst að selja, svo að kaupa',en:'Sell first, buy later'},
 g:{is:'Græddu 50 milljónir evra á félagaskiptum og endaðu í topp sex',en:'Make a 50 million euro transfer profit and finish in the top six'},
 b:{is:'Þú mátt aldrei eyða meiru en þú hefur selt fyrir. Dagbjört gjaldkeri stendur við dyrnar með strokleður.',en:'You may never spend more than you have sold for. Dagbjört the treasurer is standing by the door with an eraser.'},
 goal:['and',[['profit',5e7],['top',6]]],
 ms:[[['profit',2e7],{is:'20 milljónir evra í gróða',en:'20 million euros in profit'}],[['profit',5e7],{is:'50 milljónir evra í gróða',en:'50 million euros in profit'}],[['top',10],{is:'Enda í topp tíu',en:'Finish in the top ten'}]],
 win:{is:'Gróði og Evrópusæti. Strokleðrið er búið en það skiptir engu.',en:'Profit and a place near the top. The eraser is worn out and nobody cares.'}},
{id:'bre',t:'rule',cc:'isl',tier:0,club:'Breiðablik',hard:3,yrs:4,fast:[2,3],led:['X','IS'],rule:{k:'nat',v:'isl'},
 cap:{is:'aðeins íslenskir leikmenn',en:'Icelandic players only'},
 n:{is:'Íslenska leiðin',en:'The Icelandic way'},
 g:{is:'Vinndu Bestu deildina með eintómum Íslendingum',en:'Win the Besta deild with Icelandic players only'},
 b:{is:'Aðeins íslenskir leikmenn á skýrslu og í kaupum. Hafragrautur er leyfður og lýsi er skylda.',en:'Only Icelandic players on the team sheet and in the transfer market. Porridge is allowed and cod liver oil is compulsory.'},
 goal:['lg',1],
 ms:[[['top',6],{is:'Enda í efri hlutanum',en:'Finish in the top half'}],[['top',3],{is:'Enda í topp þremur',en:'Finish in the top three'}],[['cup',1],{is:'Bikarmeistarar í leiðinni',en:'Cup winners along the way'}]],
 win:{is:'Meistarar á hafragraut og lýsi. Vísindamenn vilja fá sýni.',en:'Champions on porridge and cod liver oil. Scientists have asked for a sample.'}},
{id:'fcn',t:'rule',cc:'den',tier:0,club:'FC Nordsjælland',hard:3,yrs:3,fast:[1,2],led:['24','23'],rule:{k:'age',v:23},
 cap:{is:'ára og yngri á skýrslu',en:'and under on the team sheet'},
 n:{is:'Leikskólinn',en:'The nursery'},
 g:{is:'Endaðu í topp þremur með engan eldri en 23 ára á skýrslu',en:'Finish in the top three with nobody older than 23 on the team sheet'},
 b:{is:'Sá sem heldur upp á 24 ára afmælið fær köku og sæti í stúkunni. Markmann á réttum aldri þarftu líklega að finna sjálf(ur).',en:'Anyone who turns 24 gets a cake and a seat in the stand. You will probably have to find a goalkeeper of the right age yourself.'},
 goal:['top',3],
 ms:[[['pts',20],{is:'20 stig á einu tímabili',en:'20 points in one season'}],[['top',6],{is:'Enda í efri hlutanum',en:'Finish in the top half'}]],
 win:{is:'Topp þrjú með krakkaskara. Reynsla er ofmetin, segja þeir sem hafa enga.',en:'Top three with a team of youngsters. Experience is overrated, say those who have none.'}},
{id:'ful',t:'rule',cc:'eng',tier:0,club:'Fulham',hard:3,yrs:3,led:['11','0'],rule:{k:'none'},fail:'down',
 cap:{is:'nýir leikmenn á þremur árum',en:'new players in three years'},
 n:{is:'Innkaupabannið',en:'The shopping ban'},
 g:{is:'Haltu Fulham uppi í þrjú tímabil án þess að fá til þín nýjan leikmann',en:'Keep Fulham up for three seasons without bringing in a single player'},
 b:{is:'Engin kaup, engin lán og engir samningslausir. Bara hópurinn sem þú fékkst og strákarnir sem koma upp. Passaðu samningana eins og sjáaldur augna þinna.',en:'No transfers, no loans, no free agents. Just the squad you were given and the kids who come through. Guard those contracts with your life.'},
 goal:['stay',3],
 ms:[[['stay',1],{is:'Eitt tímabil búið',en:'One season done'}],[['stay',2],{is:'Tvö tímabil búin',en:'Two seasons done'}],[['top',10],{is:'Enda í topp tíu',en:'Finish in the top ten'}]],
 medal:c=>{const r=bestRank();return r<=8?'g':r<=13?'s':'b'},
 mt:[{is:'Besta sæti 8. eða ofar',en:'Best finish 8th or higher'},{is:'Besta sæti 13. eða ofar',en:'Best finish 13th or higher'},{is:'Halda sér uppi í þrjú ár',en:'Stay up for three years'}],
 win:{is:'Þrjú ár án þess að kaupa neitt. Félagaskiptasíminn er kominn á minjasafn.',en:'Three years without buying anything. The transfer phone is now in a museum.'}},
// ---------- Grín
{id:'m05',t:'fun',cc:'ger',tier:0,club:'Mainz 05',hard:1,yrs:3,fast:[1,2],led:['0','5'],
 cap:{is:'á skiltinu, og svo á töflunni',en:'on the board, then on the scoreboard'},
 n:{is:'Stattu við nafnið',en:'Live up to the name'},
 g:{is:'Vinndu leik með Mainz 05 nákvæmlega 5–0',en:'Win a match with Mainz 05 by exactly 5–0'},
 b:{is:'Félagið er búið að segja öllum hvernig leikurinn á að fara. Það stendur í nafninu: 05. Sex mörk eru einu marki of mikið.',en:'The club has told everyone how the match should end. It is in the name: 05. Six goals is one goal too many.'},
 goal:['sc',5,0],
 ms:[[['scg',3],{is:'Vinna með þremur mörkum og halda hreinu',en:'Win by three goals with a clean sheet'}],[['scg',4],{is:'Vinna með fjórum mörkum og halda hreinu',en:'Win by four goals with a clean sheet'}]],
 win:{is:'5–0. Nafnið stendur, skiltið stendur og markvörður mótherjanna stendur varla.',en:'5–0. The name stands, the sign stands and the other goalkeeper can barely stand.'}},
{id:'tor',t:'fun',cc:'ita',tier:0,club:'Torino',hard:1,yrs:3,fast:[1,2],led:['2','X'],
 cap:{is:'tíu jafntefli, takk',en:'ten draws, please'},
 n:{is:'Jafntefliskóngurinn',en:'The draw king'},
 g:{is:'Gerðu tíu jafntefli á einu deildartímabili og ekki falla',en:'Draw ten league matches in one season and avoid relegation'},
 b:{is:'Allir vilja vinna. Þú vilt að allir fari jafn hamingjusamir heim, sem sagt frekar óhamingjusamir. Geispi í stúkunni telst sem stuðningur.',en:'Everybody wants to win. You want both sets of fans to go home equally happy, which is to say not very. A yawn in the stand counts as support.'},
 goal:['dr',10],
 ms:[[['drl',4],{is:'Fjögur jafntefli á tímabili',en:'Four draws in a season'}],[['drl',7],{is:'Sjö jafntefli á tímabili',en:'Seven draws in a season'}]],
 win:{is:'Tíu jafntefli. Stuðningsmenn beggja liða stóðu upp, teygðu sig og fóru heim.',en:'Ten draws. The fans of both teams stood up, stretched and went home.'}},
{id:'hvr',t:'fun',cc:'isl',tier:2,club:'Hvíti riddarinn',hard:2,yrs:3,fast:[1,2],led:['5','0'],
 cap:{is:'deildarleikir, ekkert mark á sig',en:'league matches, nothing conceded'},
 n:{is:'Hreint og hvítt',en:'Clean and white'},
 g:{is:'Haltu hreinu í fimm deildarleikjum á einu tímabili og ekki falla',en:'Keep five clean sheets in one league season and avoid relegation'},
 b:{is:'Riddarinn er hvítur og búrið á að vera það líka. Gerða búningastjóri sér um búningana, þú sérð um netið.',en:'The knight is white and the net should be spotless too. Gerða the kit manager looks after the kits, you look after the goal.'},
 goal:['cs',5],
 ms:[[['csl',2],{is:'Halda hreinu tvisvar á tímabili',en:'Two clean sheets in a season'}],[['csl',4],{is:'Halda hreinu fjórum sinnum á tímabili',en:'Four clean sheets in a season'}]],
 win:{is:'Fimm sinnum tandurhreint. Netið er eins og nýtt því það kom enginn við það.',en:'Five times spotless. The net is as good as new because nobody touched it.'}},
{id:'map',t:'fun',cc:'swe',tier:0,club:'Malmö FF',hard:4,yrs:12,fast:[6,9],led:['1','3'],roam:1,
 cap:{is:'lönd með meistaratitil',en:'countries with a league title'},
 n:{is:'Landakortið',en:'The map'},
 g:{is:'Vinndu efstu deild í þremur löndum',en:'Win the top division in three countries'},
 b:{is:'Þú byrjar í Malmö en mátt skipta um félag eins oft og þú vilt, og jafnvel láta reka þig. Taktu með þér tannbursta og nokkra frasa á útlensku.',en:'You start in Malmö but may change clubs as often as you like, and even get sacked. Bring a toothbrush and a few phrases in foreign.'},
 goal:['ctry',3],
 ms:[[['ctry',1],{is:'Fyrsta landið',en:'The first country'}],[['abroad'],{is:'Taka við félagi í öðru landi',en:'Take over a club in another country'}],[['ctry',2],{is:'Annað landið',en:'The second country'}]],
 win:{is:'Þrjú lönd, þrír titlar og einn tannbursti. Ferðataskan er komin á eftirlaun.',en:'Three countries, three titles and one toothbrush. The suitcase has retired.'}}
];
const TYPES=[['big',{is:'Stórveldin',en:'Giants'}],['small',{is:'Litla liðið',en:'Underdogs'}],['ice',{is:'Íslenskt',en:'Icelandic'}],['rule',{is:'Sérreglur',en:'Special rules'}],['fun',{is:'Grín',en:'Silly'}]];
const HARD=[null,{is:'Létt',en:'Easy'},{is:'Miðlungs',en:'Medium'},{is:'Erfitt',en:'Hard'},{is:'Brjálæði',en:'Madness'}];
const MED={g:{is:'Gull',en:'Gold'},s:{is:'Silfur',en:'Silver'},b:{is:'Brons',en:'Bronze'}},MRANK={g:3,s:2,b:1};
const def=id=>LIST.find(x=>x.id===id)||null;
G.SCEN={list:LIST,types:TYPES,hard:HARD,med:MED,def,L};

// ================================================================= Reglur sem breyta spilinu
const NAT={isl:{is:'íslenskur',en:'Icelandic'}};
const RULES={
 none:{txt:()=>T('Enginn nýr leikmaður: engin kaup, engin lán til þín og engir samningslausir. Eigin unglingar mega koma upp.','No new players: no transfers, no loans in and no free agents. Your own youth players may come through.')},
 free:{txt:()=>T('Aðeins samningslausir leikmenn. Ekkert kaupverð og engin lánsgjöld.','Free agents only. No transfer fees and no loan fees.')},
 sell:{txt:()=>T('Samanlagt kaupverð má aldrei fara yfir það sem þú hefur selt fyrir.','Your total spending may never exceed what you have sold for.')},
 nat:{squad:1,ok:(p,v)=>p.nat===v,txt:()=>T('Aðeins íslenskir leikmenn: í kaupum, í byrjunarliði og á bekk.','Icelandic players only: in transfers, in the starting eleven and on the bench.')},
 age:{squad:1,ok:(p,v)=>p.age<=v,txt:v=>T(`Enginn eldri en ${v} ára: í kaupum, í byrjunarliði og á bekk.`,`Nobody older than ${v}: in transfers, in the starting eleven and on the bench.`)}
};
const EXEMPT={is:'Vanti ykkur ellefu heila menn eða markmann sem reglan leyfir má fylla skarðið með öðrum.',en:'If you are short of eleven fit players or a goalkeeper that the rule allows, others may fill the gap.'};
G.SCEN.ruleText=D=>D.rule?RULES[D.rule.k].txt(D.rule.v)+(RULES[D.rule.k].squad?' '+L(EXEMPT):''):D.ruleTxt?L(D.ruleTxt):'';

const cur=()=>{const s=S();return s&&!s.net&&s.scen?s.scen:null},live=()=>{const c=cur();return c&&c.st==='on'?c:null};
const rule=()=>{const c=live(),D=c&&def(c.id);return D&&D.rule&&S().user===c.club?D.rule:null};
G.SCEN.cur=cur;G.SCEN.live=live;G.SCEN.rule=rule;
const flows=()=>{const s=S(),c=cur();let sold=0,buy=0;if(!c)return {sold,buy};for(const h of s.history){if(h.day<c.start)continue;if(h.from===c.club)sold+=h.fee||0;else if(h.to===c.club)buy+=h.fee||0}return {sold,buy:buy+(c.loanFee||0)}};
const pending=skip=>S().bids.filter(b=>b.dir==='out'&&b.buyer===S().user&&b.pid!==skip&&['pending','accepted'].includes(b.status)).reduce((a,b)=>a+(b.fee||0),0);
// má fá þennan leikmann? skilar skýringu ef ekki
function blocked(p,fee,kind){
 const r=rule();if(!r||!p)return '';
 const pre=T('Áskorunin leyfir þetta ekki: ','The challenge does not allow this: ');
 if(r.k==='none')return pre+T('enginn nýr leikmaður má koma.','no new players may join.');
 if(r.k==='free')return (fee>0||(p.c>=0&&kind!=='talk'))?pre+T('aðeins samningslausir leikmenn, ekkert kaupverð og engin lánsgjöld.','free agents only, no transfer or loan fees.'):'';
 if(r.k==='sell'){const f=flows(),room=f.sold-f.buy-pending(p.id);return fee>0&&fee>room?pre+T(`þú hefur selt fyrir ${G.money(f.sold)} og átt eftir ${G.money(Math.max(0,room))} til að kaupa.`,`you have sold for ${G.money(f.sold)} and have ${G.money(Math.max(0,room))} left to spend.`):''}
 if(!RULES[r.k].ok(p,r.v))return pre+(r.k==='nat'?T(`${p.n} er ekki ${NAT[r.v].is}.`,`${p.n} is not ${NAT[r.v].en}.`):T(`${p.n} er ${p.age} ára, hámarkið er ${r.v}.`,`${p.n} is ${p.age}, the limit is ${r.v}.`));
 return ''
}
G.SCEN.blocked=blocked;
const P=id=>S().players.find(x=>x.id===id);
const guard=(name,get)=>{const base=G[name];if(!base)return;G[name]=(...a)=>{const g=rule()&&get(...a);const m=g&&blocked(...g);return m?{ok:false,msg:m}:base(...a)}};
guard('makeBid',(id,fee)=>[P(id),fee,'bid']);
guard('rebid',(id,fee)=>{const b=S().bids.find(x=>x.id===id);return b&&[P(b.pid),fee,'bid']});
guard('acceptCounter',id=>{const b=S().bids.find(x=>x.id===id);return b&&[P(b.pid),b.counter,'bid']});
guard('startTalks',(p,fee,renew)=>renew||p.c===S().user?null:[p,fee||0,p.c<0?'talk':'bid']);
guard('loanIn',id=>{const p=P(id);return p&&[p,G.loanInTerms?G.loanInTerms(p).fee:1,'loan']});
{const base=G.loanIn;if(base)G.loanIn=id=>{const p=P(id),fee=p&&G.loanInTerms?G.loanInTerms(p).fee:0,r=base(id),c=live();if(r&&r.ok&&c)c.loanFee=(c.loanFee||0)+fee;return r}}
// öryggisnet: ef leikmaður kemst samt í gegn (t.d. aldur breyttist í miðjum viðræðum) fellur áskorunin með skýringu, aldrei þegjandi
{const base=G.completeTransfer;if(base)G.completeTransfer=(p,to,fee,wage,yrs)=>{
 const c=live(),r=rule();let why='';
 if(c&&r&&to===c.club){const f=flows();
  if(r.k==='sell'){if(fee>f.sold-f.buy)why=T(`Kaupin á ${G.nm(p.n,'þgf')} fóru fram úr sölunum.`,`Signing ${p.n} took you over your sales.`)}
  else if(blocked(p,fee,p.c<0?'talk':'bid'))why=T(`${p.n} kom til félagsins þrátt fyrir regluna.`,`${p.n} joined the club despite the rule.`)}
 base(p,to,fee,wage,yrs);if(why)lose('rule',why)}}

// ---- Reglur um hópinn á leikdegi (þjóðerni, aldur) ----
const fit=p=>!p.inj&&!p.ban&&!(p.intl>S().day);
// hverjir á skýrslunni brjóta regluna (að frádreginni undanþágunni þegar of fáir leyfðir eru heilir)
G.SCEN.offenders=()=>{
 const r=rule();if(!r||!RULES[r.k].squad)return [];
 const s=S(),c=s.clubs[s.user],l=c.lineup;if(!l||!l.xi)return [];
 const ok=p=>RULES[r.k].ok(p,r.v),sq=G.squad(c.id).filter(fit),good=sq.filter(ok),gk=good.filter(p=>p.pos==='GK').length,out=good.length-gk;
 const get=ids=>(ids||[]).map(id=>id==null?null:P(id)).filter(Boolean),xb=get(l.xi).filter(p=>!ok(p)),bb=get(l.bench).filter(p=>!ok(p));
 let gkFree=gk?0:1,outFree=Math.max(0,10-out);const bad=[];
 for(const p of xb){if(p.pos==='GK'&&gkFree>0)gkFree--;else if(p.pos!=='GK'&&outFree>0)outFree--;else bad.push(p)}
 return bad.concat(bb)
};
// sjálfvirk uppstilling fylgir reglunni: hópurinn er síaður á meðan valið er
function allowed(sq,r){
 const ok=p=>RULES[r.k].ok(p,r.v),good=sq.filter(ok),f=good.filter(fit),by=(a,b)=>G.caOf(b)-G.caOf(a);
 const rest=sq.filter(p=>!ok(p)&&fit(p)).sort(by),add=[];
 if(!f.some(p=>p.pos==='GK')){const g=rest.find(p=>p.pos==='GK');if(g)add.push(g)}
 let need=10-f.filter(p=>p.pos!=='GK').length;for(const p of rest){if(need<=0)break;if(p.pos!=='GK'){add.push(p);need--}}
 return good.concat(add)
}
const filtered=base=>club=>{
 const r=rule(),s=S();if(!r||!RULES[r.k].squad||!club||club.id!==s.user)return base(club);
 const sq0=G.squad,set=allowed(sq0(club.id),r),ids=new Set(set.map(p=>p.id));
 if(club.lineup&&club.lineup.xi)club.lineup={...club.lineup,xi:club.lineup.xi.map(id=>id==null||ids.has(id)?id:null),bench:(club.lineup.bench||[]).filter(id=>ids.has(id))};
 G.squad=id=>id===club.id?set.slice():sq0(id);
 try{return base(club)}finally{G.squad=sq0}
};
for(const k of ['autoLineup','fillLineup'])if(G[k])G[k]=filtered(G[k]);
// besta liðið sem reglan leyfir (takkinn „Laga liðið“)
G.SCEN.fixTeam=()=>{const s=S(),c=s.clubs[s.user];G.autoLineup(c);if(G.SCEN.offenders().length){const r=rule(),ids=new Set(allowed(G.squad(c.id),r).map(p=>p.id));c.lineup={xi:c.lineup.xi.map(id=>ids.has(id)?id:null),bench:c.lineup.bench.filter(id=>ids.has(id))};G.fillLineup(c)}};

// ================================================================= Skilyrðin
const ev=(k,f)=>{const c=cur();return c?c.hon.filter(h=>h.k===k&&(!f||f(h))):[]};
const push=h=>{const c=cur(),key=h.x||[h.k,h.e||'',h.y,h.a??'',h.b??''].join('|');if(c.hon.some(q=>q.x===key))return false;c.hon.push({...h,x:key});return true};
const myLg=()=>{const s=S();return s.user>=0?G.leagueOf(s.clubs[s.user]):null};
const row=()=>{const lg=myLg();return lg?lg.table[S().user]:null};
const pos=()=>{const lg=myLg();if(!lg)return 0;return G.standings(lg).findIndex(r=>r.id===S().user)+1};
const bestRank=()=>Math.min(99,...ev('lg',h=>h.t===0).map(h=>h.r));
const won={lg:y=>ev('lg',h=>h.r===1&&h.t===0&&(y==null||h.y===y)),cup:y=>ev('cup',h=>y==null||h.y===y),lc:y=>ev('lc',h=>y==null||h.y===y),ucl:y=>ev('eur',h=>h.e==='ucl'&&(y==null||h.y===y))};
const years=()=>[...new Set(cur().hon.map(h=>h.y))];
const sameBest=set=>Math.max(0,...years().map(y=>set.filter(k=>won[k](y).length).length));
// hrein mörk, töp og fleira úr leikjum tímabilsins sem er í gangi
function season(){
 const lg=myLg(),u=S().user,o={p:0,w:0,d:0,l:0,ga:0,cs:0,run:0};if(!lg)return o;let on=true;
 for(const f of lg.fixtures){if(f.hg==null||(f.h!==u&&f.a!==u))continue;const my=f.h===u?f.hg:f.ag,th=f.h===u?f.ag:f.hg;o.p++;o.ga+=th;if(!th)o.cs++;if(my>th)o.w++;else if(my<th){o.l++;on=false}else o.d++;if(on)o.run++}
 return o
}
const cupNow=(kind,eid)=>{const s=S(),cc=s.user>=0?s.clubs[s.user].country:'';return (s.cups||[]).filter(x=>kind==='euro'?x.kind==='euro'&&(!eid||x.eid===eid)&&x.entrants.includes(s.user):x.kind==='cup'&&x.country===cc&&!!x.lc===(kind==='lc')).sort((a,b)=>b.season-a.season)[0]||null};
const cupTxt=c=>{const s=S();if(!c)return T('ekki með í ár','not in it this season');if(c.done&&c.winner===s.user)return T('unnið','won');if(!c.alive.includes(s.user))return T('úr leik','out');return T('enn með','still in it')};
const NM={lg:()=>T('Deild','League'),cup:()=>T('Bikar','Cup'),lc:()=>T('Deildabikar','League Cup'),ucl:()=>T('Meistaradeild','Champions League')};
const rankTxt=()=>{const r=row();return r&&r.p?T(`${pos()}. sæti eftir ${r.p} leiki`,`${ord(pos())} after ${r.p} matches`):T('deildin er ekki byrjuð','the league has not started')};
const ord=n=>is()?n+'.':n+(n%10===1&&n%100!==11?'st':n%10===2&&n%100!==12?'nd':n%10===3&&n%100!==13?'rd':'th');
const tnow=k=>k==='lg'?(row()&&row().p?rankTxt():T('ekki byrjuð','not started')):cupTxt(k==='ucl'?cupNow('euro','ucl'):cupNow(k));
const euroTxt=()=>{const c=cupNow('euro');return c&&!c.done?`${G.cupName(c)}: ${cupTxt(c)}`:T('ekki í Evrópukeppni núna','not in Europe right now')};
const profit=()=>{const f=flows();return f.sold-f.buy};
// hvert skilyrði: [náð, staðan núna, hversu langt af hversu miklu]
const COND={
 lg:n=>[won.lg().length>=n,rankTxt(),won.lg().length,n],
 cup:n=>[won.cup().length>=n,cupTxt(cupNow('cup')),won.cup().length,n],
 lc:n=>[won.lc().length>=n,cupTxt(cupNow('lc')),won.lc().length,n],
 ucl:n=>[won.ucl().length>=n,NM.ucl()+': '+cupTxt(cupNow('euro','ucl')),won.ucl().length,n],
 any:n=>{const k=won.lg().length+won.cup().length+won.lc().length+ev('eur').length;return [k>=n,rankTxt()+' · '+NM.cup()+': '+cupTxt(cupNow('cup')),k,n]},
 same:set=>[sameBest(set)>=set.length,set.map(k=>NM[k]()+': '+tnow(k)).join(' · '),nowSame(set),set.length],
 same2:(set,n)=>[sameBest(set)>=n,'',Math.min(n,nowSame(set)),n],
 top:n=>[ev('lg',h=>h.t===0&&h.r<=n).length>0,rankTxt(),0,1],
 toptier:(t,n)=>[ev('lg',h=>h.t<t||(h.t===t&&h.r<=n)).length>0,rankTxt(),0,1],
 tier:t=>{const s=S(),c=s.user>=0?s.clubs[s.user]:null;const best=Math.min(9,...ev('end').map(h=>h.b),c?c.tier:9);return [best<=t,c?G.leagueOf(c).name+', '+rankTxt():'',0,1]},
 staytop:n=>[ev('end',h=>h.a===0&&h.b===0).length>=n,rankTxt(),0,1],
 stay:n=>{const k=ev('end',h=>h.b<=h.a).length;return [k>=n,rankTxt(),k,n]},
 unb:()=>{const q=season();return [ev('lg',h=>h.t===0&&h.l===0).length>0,q.l?T(`${q.l} ${q.l%10===1&&q.l!==11?'tap':'töp'} í deildinni í ár, næsta tímabil er nýr séns`,`${q.l} league defeat${q.l===1?'':'s'} this season, next season is a new chance`):q.p?T(`${q.p} leikir án taps`,`${q.p} matches unbeaten`):rankTxt(),q.l?0:q.p,Math.max(1,(myLg()?myLg().clubs.length-1:17)*2)]},
 run:n=>{const k=season().run,b=Math.max(k,...ev('lg',h=>h.t===0).map(h=>h.run||0),0);return [b>=n,'',Math.min(n,b),n]},
 ga:n=>[ev('lg',h=>h.t===0&&h.r===1&&h.ga<=n).length>0,rankTxt()+' · '+T(`${season().ga} mörk á sig af ${n}`,`${season().ga} of ${n} goals conceded`),0,1],
 gaonly:n=>[ev('lg',h=>h.t===0&&h.ga<=n).length>0,'',0,1],
 dr:n=>[ev('lg',h=>h.d>=n&&ev('end',e=>e.y===h.y&&e.b<=e.a).length).length>0,T(`${season().d} jafntefli í ár`,`${season().d} draw${season().d===1?'':'s'} this season`),Math.min(n,season().d),n],
 drl:n=>[season().d>=n||ev('lg',h=>h.d>=n).length>0,'',Math.min(n,season().d),n],
 cs:n=>[ev('lg',h=>h.cs>=n&&ev('end',e=>e.y===h.y&&e.b<=e.a).length).length>0,T(`haldið hreinu ${season().cs} sinnum í ár`,`${season().cs} clean sheet${season().cs===1?'':'s'} this season`),Math.min(n,season().cs),n],
 csl:n=>[season().cs>=n||ev('lg',h=>h.cs>=n).length>0,'',Math.min(n,season().cs),n],
 pts:n=>{const r=row(),v=r&&r.p?r.pts:-99;return [v>=n||ev('lg',h=>h.pts>=n).length>0,'',Math.max(0,Math.min(n,v)),Math.max(1,n)]},
 sc:(a,b)=>[ev('res',h=>h.a===a&&h.b===b).length>0,T('kemur vonandi í næsta leik','hopefully next match'),0,1],
 scg:a=>[ev('res',h=>h.a>=a&&h.b===0).length>0,'',0,1],
 grp:e=>[ev('grp',h=>!e||h.e===e).length>0,euroTxt(),0,1],
 ko:e=>[ev('ko',h=>!e||h.e===e).length>0,euroTxt(),0,1],
 qual:()=>[ev('qual').length>0||ev('grp',h=>h.e==='ucl').length>0,'',0,1],
 sf:e=>[ev('sf',h=>!e||h.e===e).length>0,euroTxt(),0,1],
 csf:n=>[ev('csf',h=>h.a<=n).length>0||won.cup().length>0,NM.cup()+': '+cupTxt(cupNow('cup')),0,1],
 hg:e=>[ev('hg',h=>!e||h.e===e).length>0,euroTxt(),0,1],
 hw:()=>[ev('hw').length>0,euroTxt(),0,1],
 pt:()=>[ev('pt').length>0,'',0,1],
 profit:v=>[profit()>=v,T('Gróði hingað til: ','Profit so far: ')+G.money(profit()),Math.max(0,Math.min(v,profit())),v],
 bal:v=>{const s=S(),b=s.user>=0?s.clubs[s.user].bal:0;return [b>=v,'',Math.max(0,Math.min(v,b)),v]},
 signed:n=>{const c=cur(),k=S().history.filter(h=>h.day>=c.start&&h.to===c.club&&!h.fee).length;return [k>=n,'',Math.min(n,k),n]},
 ctry:n=>{const k=new Set(won.lg().map(h=>h.cc)).size;return [k>=n,k+T(k===1?' land':' lönd',k===1?' country':' countries')+(S().user>=0?' · '+rankTxt():''),k,n]},
 abroad:()=>{const s=S(),c=cur();return [s.user>=0&&s.clubs[s.user].country!==s.clubs[c.club].country||ev('lg',h=>h.cc!==s.clubs[c.club].country).length>0,'',0,1]},
 and:list=>{const r=list.map(x=>check(x)),c=cur();return [r.every(x=>x[0]),r.map(x=>x[1]).filter(Boolean).join(' · '),r.filter(x=>x[0]).length,list.length]}
};
const nowSame=set=>{const lg=myLg(),y=lg?lg.season:null;return Math.max(set.filter(k=>won[k](y).length).length,0)};
const check=c=>{const f=COND[c[0]];return f?f(...c.slice(1)):[false,'',0,1]};
G.SCEN.check=check;
G.SCEN._={COND,ev,push,won,season,row,pos,myLg,rankTxt,cupNow,bestRank,MED,MRANK,keepMedal:(...a)=>keepMedal(...a),win:()=>win(),lose:(...a)=>lose(...a)};

// ================================================================= Tímaramminn
// tímabil: haust–vor löndin enda 1. júlí, hin um áramót (umspil og úrslitaleikir rúmast innan þess)
const endDay=(c,n)=>c.x?G.day(c.y0+n,7,1):G.day(c.y0+n,1,1);
const seasonNo=(c,d=S().day)=>{let n=1;while(d>=endDay(c,n)&&n<60)n++;return n};
G.SCEN.seasonNo=seasonNo;
// mx: tímarammi í leikjum · fastm: [gull, silfur] í leikjum
const gamesNo=c=>(c.log||[]).length;
const medalOf=(D,c)=>{const n=seasonNo(c);if(D.medal)return D.medal(c,n);if(D.mx){const f=D.fastm||[1,2],k=gamesNo(c);return k<=f[0]?'g':k<=f[1]?'s':'b'}const f=D.fast||[1,2];return n<=f[0]?'g':n<=f[1]?'s':'b'};
G.SCEN.medalText=D=>{if(D.mt)return D.mt.map(x=>x?L(x):'');if(D.mx){const f=D.fastm||[1,2],w=n=>n===1?T('Strax í fyrsta leik','In the very first match'):T(`Í fyrstu ${n} leikjunum`,`Within ${n} matches`);return [w(f[0]),w(f[1]),f[1]<D.mx?w(D.mx):'']}const f=D.fast||[1,2],w=n=>T(n===1?'Á fyrsta tímabili':`Innan ${n} tímabila`,n===1?'In the first season':`Within ${n} seasons`);return [w(f[0]),w(f[1]),w(D.yrs)]};
G.SCEN.yrsText=n=>T(`${n} tímabil`,`${n} season${n===1?'':'s'}`);
// lengd áskorunar í orðum: „3 tímabil“, „5 leikir“, „1 hálfleikur“
G.SCEN.timeText=D=>D.len?L(D.len):D.mx?T(`${D.mx} ${D.mx%10===1&&D.mx%100!==11?'leikur':'leikir'}`,`${D.mx} match${D.mx===1?'':'es'}`):G.SCEN.yrsText(D.yrs);

// ================================================================= Framvindan
// medalíur á milli ferla
const MK='vs2medals';
G.SCEN.medals=()=>{try{return JSON.parse(localStorage.getItem(MK)||'{}')||{}}catch(e){return {}}};
const keepMedal=(id,m,n)=>{try{const all=G.SCEN.medals(),o=all[id];if(!o||MRANK[m]>MRANK[o.m]||(m===o.m&&n<o.n))all[id]={m,n,ts:Date.now()};localStorage.setItem(MK,JSON.stringify(all))}catch(e){}};

// kallað þegar nýr ferill hefst (start.js): félagið er valið og áætlunin tilbúin
G.SCEN.start=id=>{
 const s=S(),D=def(id),c=s&&s.user>=0?s.clubs[s.user]:null;if(!D||!c)return null;
 const lg=G.leagueOf(c);
 s.scen={id,st:'on',start:s.day,club:c.id,log:[],y0:lg.season,x:G.country(c.country).season.cross?1:0,hon:[],ms:{},rec:[0,0,0],cur:{c:c.id,y:lg.season,t:c.tier}};
 if(D.lc)s.lcup=1;
 if(D.setup)D.setup(s,c);
 return s.scen
};
G.SCEN.letter=()=>{const s=S(),c=cur(),D=c&&def(c.id);if(!D)return;const r=G.SCEN.ruleText(D);
 G.inbox({type:'board',scn:1,important:true,title:T('Áskorunin: ','The challenge: ')+L(D.n),
  body:`${L(D.b)}\n\n${T('Markmið','Goal')}: ${L(D.g)}.\n${T('Tími','Time')}: ${G.SCEN.timeText(D)}.${D.brief?`\n${D.brief(s,s.clubs[c.club])}`:''}${r?`\n${T('Regla','Rule')}: ${r}`:''}\n\n${T('Áfangarnir og staðan eru á heimaskjánum. Mistakist þetta heldur ferillinn samt áfram.','The milestones and your progress are on the home screen. If you fail, the career carries on anyway.')}`})};

const WHY={
 time:()=>{const D=cur()&&def(cur().id);return D&&D.mx?T('Leikirnir kláruðust.','You ran out of matches.'):T('Tíminn rann út.','Time ran out.')},
 goal:()=>T('Markmiðið náðist ekki.','The goal was not reached.'),
 sacked:()=>T('Stjórnin sagði þér upp áður en verkið var búið.','The board let you go before the job was done.'),
 moved:()=>T('Þú tókst við öðru félagi.','You took over another club.'),
 down:()=>T('Liðið féll um deild.','The team was relegated.'),
 rule:()=>T('Regla áskorunarinnar var brotin.','The rule of the challenge was broken.'),
 quit:()=>T('Þú hættir við áskorunina.','You gave up the challenge.')};
const LOSE={
 goal:{is:'Þetta slapp ekki í þetta sinn. Það má reyna aftur strax, völlurinn er enn á sínum stað.',en:'Not this time. You can try again right away, the pitch is still where you left it.'},
 time:{is:'Klukkan á vellinum er ágæt en hún er ekki þolinmóð. Ferillinn heldur áfram, bara án medalíu.',en:'The stadium clock is a fine clock, but it is not patient. The career goes on, just without a medal.'},
 sacked:{is:'Skrifborðið er tómt og plantan farin með. Finndu þér nýtt félag og sýndu þeim hvað þau misstu.',en:'The desk is empty and the plant has gone too. Find a new club and show them what they lost.'},
 moved:{is:'Nýtt félag, nýir litir, nýtt kaffi. Áskorunin varð eftir á gamla staðnum.',en:'New club, new colours, new coffee. The challenge stayed behind at the old place.'},
 down:{is:'Niður um deild. Vellirnir eru minni þar, en pylsurnar eru oft betri.',en:'Down a division. The grounds are smaller there, but the hot dogs are often better.'},
 rule:{is:'Reglan var skýr og nú er hún brotin. Ferillinn heldur áfram án hennar.',en:'The rule was clear and now it is broken. The career goes on without it.'},
 quit:{is:'Það þarf kjark til að hætta við. Ekki jafn mikinn og til að klára, en samt.',en:'It takes courage to walk away. Not as much as it takes to finish, but still.'}};
function lose(why,extra){
 const s=S(),c=live();if(!c)return;const D=def(c.id);c.st='lost';c.why=why;c.extra=extra||'';c.day=s.day;c.n=Math.min(D.yrs||1,seasonNo(c));
 G.inbox({type:'board',scn:1,important:true,title:T('Áskorunin mistókst: ','Challenge failed: ')+L(D.n),body:WHY[why]()+(extra?' '+extra:'')+'\n\n'+L(LOSE[why])})
}
function win(){
 const s=S(),c=live(),D=def(c.id);c.medal=medalOf(D,c);c.st='won';c.day=s.day;c.n=seasonNo(c);
 keepMedal(c.id,c.medal,c.n);
 G.inbox({type:'board',scn:1,important:true,title:T('Áskorun lokið: ','Challenge completed: ')+L(D.n),body:`${L(D.win)}\n\n${T('Medalía','Medal')}: ${L(MED[c.medal])}.`});
 s.news.unshift({day:s.day,text:T(`${s.manager.name||'Stjórinn'} klárar áskorunina „${L(D.n)}“`,`${s.manager.name||'The manager'} completes the challenge "${L(D.n)}"`)})
}
G.SCEN.quit=()=>lose('quit');
const CHEER=[{is:'Einn áfangi í viðbót kominn í hús.',en:'One more milestone reached.'},{is:'Hallvarður formaður strikaði þetta út af listanum með eigin penna.',en:'Hallvarður the chairman crossed this off the list with his own pen.'},{is:'Dagbjört gjaldkeri skráði þetta í bókhaldið undir „góðar fréttir“. Dálkurinn var tómur.',en:'Dagbjört the treasurer entered this in the books under "good news". The column was empty.'},{is:'Gerða búningastjóri klappaði tvisvar. Það gerir hún ekki fyrir hvern sem er.',en:'Gerða the kit manager clapped twice. She does not do that for just anyone.'}];
function scan(){
 const s=S(),c=live();if(!c)return;const D=def(c.id);if(!D)return;
 if(!D.roam&&s.user!==c.club){lose(s.user<0?'sacked':'moved');return}
 const u=s.user,club=u>=0?s.clubs[u]:null;
 if(club){
  const lg=G.leagueOf(club);
  if(!c.cur||c.cur.c!==u)c.cur={c:u,y:lg.season,t:club.tier};
  else if(c.cur.y!==lg.season){push({k:'end',y:c.cur.y,a:c.cur.t,b:club.tier});c.cur={c:u,y:lg.season,t:club.tier}}
  for(const x of s.cups||[]){
   if(x.kind==='playoff')continue;
   if(x.done){if(x.winner===u)push({k:x.kind==='euro'?'eur':x.lc?'lc':'cup',e:x.eid||'',cc:x.country||'',y:x.season,x:'t|'+x.id});continue}
   if(!x.alive.includes(u))continue;
   if(x.kind==='euro'){const gi=x.rounds.findIndex(r=>r.type==='group'),r=x.rounds[x.ri];
    if(r&&r.type==='qual'&&(r.ties||[]).some(t=>t.h===u||t.a===u))push({k:'qual',e:x.eid,y:x.season});
    if(gi>=0){const g=x.rounds[gi];if(g.groups&&g.groups.some(q=>q.clubs.includes(u)))push({k:'grp',e:x.eid,y:x.season});if(x.ri>gi)push({k:'ko',e:x.eid,y:x.season})}
    if(r&&r.left&&r.left<=4)push({k:'sf',e:x.eid,y:x.season})}
   else if(!x.lc){const left=x.size>>x.ri;if(left<=8)push({k:'csf',y:x.season,a:left})}
  }
 }
 const fresh=[];
 D.ms.forEach((m,i)=>{if(!c.ms[i]&&check(m[0])[0]){c.ms[i]=s.day;fresh.push(L(m[1]))}});
 const done=check(D.goal)[0];
 if(fresh.length&&!done)G.inbox({type:'board',scn:1,important:true,title:T(fresh.length>1?'Áfangar náðust: ':'Áfangi náðist: ',fresh.length>1?'Milestones reached: ':'Milestone reached: ')+fresh.join(', '),body:L(CHEER[Object.keys(c.ms).length%CHEER.length])+`\n\n${T('Næst','Next')}: ${(D.ms.map((m,i)=>c.ms[i]?null:L(m[1])).find(Boolean))||L(D.g)}.`});
 if(done){win();return}
 if(D.fail==='down'&&ev('end',h=>h.b>h.a).length){lose('down');return}
 if(D.bust&&D.bust(c)){lose('goal');return}
 if(D.mx&&gamesNo(c)>=D.mx){lose('time');return}
 if(D.ss&&ev('lg').length){lose('goal');return}
 if(s.day>=endDay(c,D.yrs||1)){lose('time');return}
}
G.SCEN.scan=scan;
const safe=f=>{try{f()}catch(e){console.error(e)}};
{const base=G.dayTick;G.dayTick=()=>{base();safe(scan)}}
// deildin búin: lokastaða, töp, mörk á sig og hrein mörk geymd áður en taflan er hreinsuð
{const base=G.endOfSeason;G.endOfSeason=(club,rank,n,lg)=>{
 safe(()=>{if(live()&&club.id===S().user){const q=season(),r=lg.table[club.id]||{};push({k:'lg',r:rank,n,t:lg.tier,cc:lg.country,y:lg.season,d:r.d,l:r.l,ga:r.ga,cs:q.cs,run:q.run,pts:r.pts,x:'lg|'+lg.id+'|'+lg.season})}});
 return base(club,rank,n,lg)}}
{const base=G.finishUserMatch;G.finishUserMatch=(f,m)=>{
 let broke='';
 safe(()=>{const c=live(),s=S();if(!c)return;const h=f.h===s.user,my=m.score[h?0:1],th=m.score[h?1:0],x=f.cup&&G.cupOf?G.cupOf(f):null,y=x?x.season:myLg().season;
  c.rec[my>th?0:my===th?1:2]++;
  {// hver leikur skráður: mörk, mótherji, varamenn og yngsti markaskorari (stuttu áskoranirnar lesa þetta)
   const uT=h?0:1,subs=new Set(m.events.filter(e=>e.type==='sub'&&e.t===uT).map(e=>e.in)),gs=m.events.filter(e=>e.type==='goal'&&e.t===uT&&!e.own&&e.by!=null),by={};for(const e of gs)by[e.by]=(by[e.by]||0)+1;
   const ages=gs.map(e=>{const p=P(e.by);return p?p.age:99});
   (c.log=c.log||[]).push({my,th,h:h?1:0,op:h?f.a:f.h,lg:f.cup?0:1,sg:gs.filter(e=>subs.has(e.by)).length,kid:ages.length?Math.min(...ages):99,hat:Math.max(0,...Object.values(by))});if(c.log.length>200)c.log.shift()}
  if(my>=3&&th===0)push({k:'res',a:Math.min(my,9),b:0,y});
  if(x&&x.kind==='euro'&&f.g!=null){if(h)push({k:'hg',e:x.eid,y});if(h&&my>th)push({k:'hw',e:x.eid,y});if(my>=th)push({k:'pt',e:x.eid,y})}
  // öryggisnet fyrir regluna um hópinn: liðið er skoðað áður en leikur hefst, en ef leikmaður slapp samt í gegn fellur áskorunin
  const r=rule();if(r&&RULES[r.k].squad){const bad=G.SCEN.offenders().find(p=>m.p.some(o=>o.pl===p&&(o.mins||0)>0));if(bad)broke=bad.n}});
 const r=base(f,m);
 safe(()=>{if(broke&&live())lose('rule',T(`${broke} spilaði þrátt fyrir regluna.`,`${broke} played despite the rule.`));scan()});
 return r}}
// deildabikarinn (aðeins í ferlum sem hófust með áskorun sem notar hann)
const addLC=(y,quiet)=>{const s=S();if(!s||!s.lcup||!G.addCup||(s.cups||[]).some(x=>x.lc&&x.season===y&&!x.done))return;
 const ids=s.leagues.filter(l=>l.country==='eng'&&l.tier<=1).flatMap(l=>l.clubs);if(ids.length<8)return;
 G.addCup({country:'eng',name:'League Cup',nm:['Deildabikarinn','League Cup'],lc:1,clubs:ids,start:G.day(y,8,26),end:G.day(y+1,2,25),wd:2},quiet)};
{const a=G.cupsInit,b=G.cupsNewSeason;
 if(a)G.cupsInit=()=>{const had=!!(S()&&S().cups);a();if(!had)safe(()=>{const s=S(),lg=s.leagues.find(l=>l.country==='eng'&&l.tier===0);if(s.lcup&&lg)addLC(lg.season,true)})};
 if(b)G.cupsNewSeason=(cc,y)=>{b(cc,y);if(cc==='eng')safe(()=>addLC(y))}}

// ================================================================= Skiltið: punktaskilti fjórða dómarans (út í rauðu, inn í grænu)
const F={'0':'01110 10001 10011 10101 11001 10001 01110','1':'00100 01100 00100 00100 00100 00100 01110','2':'01110 10001 00001 00110 01000 10000 11111','3':'11111 00010 00100 00010 00001 10001 01110','4':'00010 00110 01010 10010 11111 00010 00010','5':'11111 10000 11110 00001 00001 10001 01110','6':'00110 01000 10000 11110 10001 10001 01110','7':'11111 00001 00010 00100 01000 01000 01000','8':'01110 10001 10001 01110 10001 10001 01110','9':'01110 10001 10001 01111 00001 00010 01100',
 '-':'00000 00000 00000 11111 00000 00000 00000','?':'01110 10001 00001 00110 00100 00000 00100',X:'10001 10001 01010 00100 01010 10001 10001',O:'01110 10001 10001 10001 10001 10001 01110',K:'10001 10010 10100 11000 10100 10010 10001',E:'11111 10000 10000 11110 10000 10000 11111',U:'10001 10001 10001 10001 10001 10001 01110',I:'01110 00100 00100 00100 00100 00100 01110',S:'01111 10000 10000 01110 00001 00001 11110',C:'01110 10001 10000 10000 10000 10001 01110',L:'10000 10000 10000 10000 10000 10000 11111',R:'11110 10001 10001 11110 10100 10010 10001',D:'11100 10010 10001 10001 10001 10010 11100'};
const COLS=11; // tveir stafir og bil í hvorum glugga; þrír stafir (−12) fá þrengra bil
function dots(txt){let x=0,on='';const ch=[...txt],glyph=ch.map(k=>{let g=(F[k]||F['?']).split(' ');if(k==='1'||k==='-'){const w=k==='1'?[1,3]:[1,3];g=g.map(r=>r.slice(w[0],w[1]+1))}return g});
 const W=glyph.reduce((a,g)=>a+g[0].length+1,-1),pad=Math.max(0,(COLS-W)/2)|0;x=pad;
 for(const g of glyph){g.forEach((r,yy)=>{[...r].forEach((b,xx)=>{if(b==='1')on+=`M${x+xx} ${yy}h0`})});x+=g[0].length+1}
 return on}
const OFF=(()=>{let d='';for(let y=0;y<7;y++)for(let x=0;x<COLS;x++)d+=`M${x} ${y}h0`;return d})();
G.SCEN.board=(led,cls='')=>{const w=(txt,k)=>`<svg class="${k}" viewBox="-1 -1 ${COLS+1} 9" aria-hidden="true"><path class="off" d="${OFF}"/><path class="on" d="${dots(txt)}"/></svg>`;
 return `<span class="led ${cls}" aria-hidden="true">${w(led[0],'out')}${w(led[1],'in')}</span>`};
// medalía: borði og skífa með hornfána
G.SCEN.medalSvg=(m,size=34)=>`<svg class="medal m-${m||'x'}" width="${size}" height="${Math.round(size*1.3)}" viewBox="0 0 40 52" aria-hidden="true"><path class="rb" d="M9 0h9l5 18-8 5z"/><path class="rb2" d="M31 0h-9l-5 18 8 5z"/><circle class="dsk" cx="20" cy="35" r="15.5"/><circle class="rng" cx="20" cy="35" r="11.8"/><path class="flg" d="M16 43V27.5M16 27.5l10 3.8-10 4.2"/></svg>`;
// litir og merki félags áður en heimurinn er til (byrjunarskjárinn)
G.SCEN.clubOf=D=>{if(D.y&&G.sagaTiers){const t=(G.sagaTiers(D.cc,D.y)||[])[D.tier],r=t&&t.clubs.find(c=>c[0]===D.club);if(r)return {name:r[0],short:r[1],col:[r[2],r[3]],league:t.name,yr:G.seasonLabel(D.cc,D.y)}}
 const t=G.country(D.cc).tiers[D.tier],r=(t.clubs||[]).find(c=>c[0]===D.club);return r?{name:r[0],short:r[1],col:[r[2],r[3]],league:t.name}:{name:D.club,short:D.club.slice(0,3).toUpperCase(),col:['#334155','#f8fafc'],league:t.name}};
// hvað gerðist í alvörunni (Tímavélin)
G.SCEN.realHtml=D=>D&&D.real?`<p class="scReal"><b>${T('Í alvörunni','In real life')}</b> ${esc(L(D.real))}</p>`:'';
if(!DOM)return;

// ================================================================= Í leiknum: kort á heimaskjá, reglustrik, lokaskjár
const tick='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5l2.8 2.8L10 3.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// áskoranir sem byrja í miðju tímabili: umferðir eftir, eða dagar í stóra leikinn
const toGo=(D,c)=>{const lg=myLg(),u=S().user;if(!lg)return null;const f=lg.fixtures.filter(q=>q.hg==null&&(q.h===u||q.a===u)&&(c.opp==null||q.h===c.opp||q.a===c.opp)).sort((a,b)=>a.d-b.d);return c.opp!=null?(f[0]?{n:Math.max(0,f[0].d-S().day),k:'d'}:null):{n:f.length,k:'r'}};
const toGoTxt=q=>q.k==='d'?(q.n%10===1&&q.n%100!==11?T('dagur í leikinn','day to the match'):T('dagar í leikinn',q.n===1?'day to the match':'days to the match')):(q.n%10===1&&q.n%100!==11?T('umferð eftir','round left'):T('umferðir eftir',q.n===1?'round left':'rounds left'));
const ffTime=(D,c)=>{const q=toGo(D,c);return q?`<b>${q.n}</b><span>${toGoTxt(q)}</span>`:''};
function homeCard(){
 const c=cur();if(!c||c.hide)return '';const D=def(c.id);if(!D)return '';
 if(c.st!=='on')return '';
 const [,now,v,m]=check(D.goal),n=D.mx?gamesNo(c):seasonNo(c),all=D.mx||D.yrs||1,left=all-n,r=G.SCEN.ruleText(D);
 return `<section class="card scCard" aria-label="${T('Áskorunin','The challenge')}"><div class="scHead">${G.SCEN.board(D.led)}<div class="scT"><span class="k">${T('Áskorunin','The challenge')}</span><h2>${esc(L(D.n))}</h2><p>${esc(L(D.g))}</p>${now?`<p class="scNow">${esc(cap(now))}</p>`:''}</div>
  <div class="scTime">${D.ff?ffTime(D,c):`<b>${n}/${all}</b><span>${D.mx?T('leikir búnir','matches played'):T('tímabil','season')}</span><span class="small mut">${left>(D.mx?1:0)?T(`${left} eftir`,`${left} left`):T('síðasti séns','last chance')}</span>`}</div></div>
  <ol class="scMs">${D.ms.map((x,i)=>{const ok=c.ms[i],q=ok?null:check(x[0]);return `<li class="${ok?'ok':''}"><i aria-hidden="true">${ok?tick:''}</i><span>${esc(L(x[1]))}${ok?`<span class="sr"> (${T('náð','done')})</span>`:q&&q[3]>1&&q[3]<1e3?` <em>${q[2]}/${q[3]}</em>`:''}</span></li>`}).join('')}<li class="goal"><i aria-hidden="true"></i><span>${T('Markið','The goal')}${m>1&&m<1e3?` <em>${v}/${m}</em>`:''}</span></li></ol>
  ${r?`<p class="scRule"><b>${T('Regla','Rule')}</b> ${esc(r)}</p>`:''}</section>`
}
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
G.SCEN.homeCard=homeCard;
// ferilsíðan: staða áskorunar og leiðin út
function careerCard(){
 const c=cur();if(!c)return '';const D=def(c.id);if(!D)return '';
 const st=c.st==='won'?`${G.SCEN.medalSvg(c.medal,30)}<b>${esc(L(MED[c.medal]))}</b>`:c.st==='lost'?`<b>${T('Mistókst','Failed')}</b> <span class="mut">${esc(WHY[c.why]()+(c.extra?' '+c.extra:''))}</span>`:`<b>${T('Í gangi','In progress')}</b> <span class="mut">${D.ff&&toGo(D,c)?toGo(D,c).n+' '+toGoTxt(toGo(D,c)):D.mx?T(`${gamesNo(c)} af ${D.mx} leikjum búnir`,`${gamesNo(c)} of ${D.mx} matches played`):T(`tímabil ${seasonNo(c)} af ${D.yrs||1}`,`season ${seasonNo(c)} of ${D.yrs||1}`)}</span>`;
 return `<section class="card scCar" id="scCar"><div class="row sp"><h2>${T('Áskorunin','The challenge')}: ${esc(L(D.n))}</h2>${c.st==='on'?`<button class="ghost small" data-sc="quit">${T('Hætta við áskorunina','Give up the challenge')}</button>`:''}</div><p style="margin:0">${esc(L(D.g))}</p><div class="row">${st}</div></section>`
}
// strik efst á síðum þar sem reglan skiptir máli
function ruleStrip(v){
 const r=rule();if(!r)return '';
 const R=RULES[r.k],bad=R.squad&&['tactics','prematch','squad'].includes(v)?G.SCEN.offenders():[];
 if(!R.squad&&v!=='transfers')return '';if(R.squad&&!['transfers','tactics','prematch','squad'].includes(v))return '';
 const f=r.k==='sell'?flows():null;
 return `<div class="scStrip ${bad.length?'bad':''}" id="scStrip" role="note"><b>${T('Regla áskorunarinnar','Challenge rule')}</b><span>${esc(R.txt(r.v))}${f?' '+T(`Selt fyrir ${G.money(f.sold)}, eytt ${G.money(f.buy)}.`,`Sold for ${G.money(f.sold)}, spent ${G.money(f.buy)}.`):''}${bad.length?` <b>${T('Mega ekki vera á skýrslu','May not be on the team sheet')}: ${esc(bad.slice(0,4).map(p=>p.n).join(', '))}${bad.length>4?T(` og ${bad.length-4} til viðbótar`,` and ${bad.length-4} more`):''}.</b>`:''}</span>${bad.length?`<button class="pri small" data-sc="fix">${T('Laga liðið','Fix the team')}</button>`:''}</div>`
}
// ---- lokaskjár ----
function endScreen(force){
 const c=cur();if(!c||c.st==='on'||(c.seen&&!force)||document.getElementById('scEnd'))return;
 const D=def(c.id),s=S();if(!D)return;const w=c.st==='won',hon=c.hon.filter(h=>h.k==='lg'&&h.r===1||h.k==='cup'||h.k==='lc'||h.k==='eur').length,k=w?MRANK[c.medal]:0,mt=G.SCEN.medalText(D),ms=Object.keys(c.ms).length;
 const dl=document.createElement('dialog');dl.id='scEnd';dl.className='scEnd '+(w?'won m-'+c.medal:'lost');dl.setAttribute('aria-labelledby','scEndH');
 const next=w&&c.medal!=='g'?`<p class="mut">${T('Fyrir gull','For gold')}: ${esc(mt[0])}.</p>`:'';
 dl.innerHTML=`<div class="scEndTop">${w?G.SCEN.medalSvg(c.medal,132):G.SCEN.board(D.led,'big')}</div>
  <div class="scEndB"><h2 id="scEndH">${w?T(`${L(MED[c.medal])}: áskorun lokið`,`${L(MED[c.medal])}: challenge completed`):T('Áskorunin mistókst','Challenge failed')}</h2>
  <p class="scEndN">${esc(L(D.n))}${w?'':'. '+esc(WHY[c.why]()+(c.extra?' '+c.extra:''))}</p><p>${esc(w?L(D.win):L(LOSE[c.why]))}</p>${G.SCEN.realHtml(D)}${next}
  ${G.GATES?G.GATES.endHtml(w,D):''}
  <dl class="scEndS"><div><dt>${D.mx?T('Leikir','Matches'):T('Tímabil','Seasons')}</dt><dd>${D.mx?gamesNo(c):c.n}</dd></div><div><dt>${T('Sigrar, jafntefli, töp','Won, drawn, lost')}</dt><dd>${c.rec.join('–')}</dd></div><div><dt>${T('Bikarar','Trophies')}</dt><dd>${hon}</dd></div><div><dt>${T('Áfangar','Milestones')}</dt><dd>${ms}/${D.ms.length}</dd></div></dl>
  <div class="row">${(D.mx||D.ff?['again','go']:['go','again']).map((k,i)=>`<button ${i?'':'class="pri"'} data-sc="${k}">${k==='go'?T('Halda ferlinum áfram','Carry on with the career'):w?D.tr?T('Næsta áskorun','Next challenge'):T('Áfram að hliðunum','On to the gates'):T('Reyna aftur','Try again')}</button>`).join('')}${w||!(D.mx||D.ff)?'':`<button data-sc="other">${T('Velja aðra áskorun','Pick another challenge')}</button>`}</div></div>`;
 document.body.append(dl);dl.addEventListener('cancel',e=>{e.preventDefault();closeEnd()});
 if(dl.showModal)dl.showModal();else dl.setAttribute('open','');
}
function closeEnd(){const c=cur();if(c)c.seen=1;const d=document.getElementById('scEnd');if(d)d.remove();G.save&&G.save();G.render()}
G.SCEN.endScreen=endScreen;

const box=(html)=>{const m=document.createElement('dialog');m.className='scAsk';m.id='scAsk';m.innerHTML=html;const o=document.getElementById('scAsk');if(o)o.remove();document.body.append(m);m.showModal?m.showModal():m.setAttribute('open','');return m};
const unbox=()=>{const m=document.getElementById('scAsk');if(m)m.remove()};
const baseRender=G.render;
G.render=(...a)=>{
 const r=baseRender(...a);
 safe(()=>{
  const c=cur();if(!c)return;const v=G.UI.view||'home',main=document.getElementById('main');if(!main)return;
  if(!main.querySelector('#scStrip')){const h=ruleStrip(v);if(h)main.insertAdjacentHTML('afterbegin',h)}
  if(v==='career'&&!main.querySelector('#scCar'))main.insertAdjacentHTML('afterbegin',careerCard());
  if(c.st!=='on'&&!c.seen&&['home','review'].includes(v))endScreen()
 });
 return r
};
// leikmannaglugginn: skýring og óvirkir takkar ef reglan bannar leikmanninn
{const base=G.openPlayer;if(base)G.openPlayer=id=>{base(id);safe(()=>{const p=P(id),s=S();if(!p||!rule()||p.c===s.user)return;const m=blocked(p,rule().k==='sell'?1e4:p.c>=0?1e4:0,p.c<0?'talk':'bid');if(!m)return;const card=document.querySelector('#modal .card');if(!card)return;
 card.insertAdjacentHTML('beforeend',`<div class="banner bad" role="note">${esc(m)}</div>`);card.querySelectorAll('[data-act^="bid:"],[data-act^="talks:"],[data-act^="loanin:"]').forEach(b=>{b.disabled=true})})}}
const baseSender=G.dashSender;
if(baseSender)G.dashSender=m=>m&&m.scn?{...baseSender(m),name:T('Áskorunin','The challenge')}:baseSender(m);
// leikur má ekki hefjast með mann sem reglan bannar; nýtt starf fellir bundna áskorun: spurt fyrst í báðum tilvikum
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el||!live())return;const a=el.dataset.act;
 if((a==='mwatch'||a==='mquick')&&rule()&&RULES[rule().k].squad){
  G.autoLineupIfNeeded&&G.autoLineupIfNeeded();const bad=G.SCEN.offenders();if(!bad.length)return;
  e.preventDefault();e.stopImmediatePropagation();
  box(`<h2>${T('Þetta lið má ekki spila','This team may not play')}</h2><p>${esc(RULES[rule().k].txt(rule().v))}</p><p><b>${esc(bad.map(p=>p.n+(rule().k==='age'?` (${p.age})`:'')).join(', '))}</b></p><div class="row"><button class="pri" data-sc="fixplay">${T('Laga liðið','Fix the team')}</button><button data-sc="tac">${T('Laga sjálf(ur) í Leikkerfi','Fix it myself in Tactics')}</button></div>`);return}
 if(a.startsWith('job:')&&!def(live().id).roam&&S().user>=0&&!el.dataset.sure){
  e.preventDefault();e.stopImmediatePropagation();
  box(`<h2>${T('Skipta um félag?','Change clubs?')}</h2><p>${T('Áskorunin er bundin við þetta félag og mistekst ef þú ferð.','The challenge is tied to this club and fails if you leave.')}</p><div class="row"><button class="dang" data-act="${esc(a)}" data-sure="1" data-sc="x">${T('Já, taka starfinu','Yes, take the job')}</button><button data-sc="x">${T('Vera áfram','Stay')}</button></div>`)}
},true);
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-sc]');if(!el)return;const k=el.dataset.sc;
 if(k==='x'){setTimeout(unbox);return}
 if(k==='fix'){G.SCEN.fixTeam();G.save();G.render();return}
 if(k==='fixplay'){unbox();G.SCEN.fixTeam();G.save();G.render();G.toast&&G.toast(T('Liðið er löglegt. Nú má flauta.','The team is legal. Ready for kick-off.'));return}
 if(k==='tac'){unbox();G.UI.view='tactics';G.render();return}
 if(k==='go'){closeEnd();return}
 if(k==='again'||k==='other'){const c=cur(),id=c.st==='lost'&&k==='again'?c.id:null;
  // stuttu áskoranirnar: enginn ferill að sjá á eftir, svo ekki er spurt
  const D=def(c.id);if(!el.dataset.sure&&!(D&&(D.mx||D.ff))){el.dataset.sure='1';el.classList.add('dang');el.textContent=T('Já, og hætta með þennan feril','Yes, and leave this career');return}
  const d=document.getElementById('scEnd');if(d)d.remove();G.clearSave();G.S=null;G.UI.view='home';G.UI.preview=null;G.UI.seed=null;try{localStorage.removeItem('vs2seed')}catch(e){}G.UI.newState={mode:'sc',tr:D&&D.tr||'',...(id?{sc:id}:{})};G.render();window.scrollTo(0,0);return}
 if(k==='quit'){if(!el.dataset.sure){el.dataset.sure='1';el.classList.remove('ghost');el.classList.add('dang');el.textContent=T('Já, hætta við áskorunina','Yes, give it up');return}
  G.SCEN.quit();const c=cur();if(c)c.seen=1;G.save();G.render();G.toast&&G.toast(T('Áskoruninni er lokið. Ferillinn heldur áfram.','The challenge is over. The career goes on.'));return}
});

{const st=document.createElement('style');st.id='sccss';st.textContent=`
.led{display:inline-flex;gap:3px;background:#0b0f0d;border-radius:7px;padding:5px;box-shadow:inset 0 0 0 2px #2a322e,0 2px 0 #0005;flex:none}
.led svg{display:block;width:62px;height:auto;background:#121816;border-radius:3px}.led path{fill:none;stroke-width:.82;stroke-linecap:round}
.led .off{stroke:#232c28}.led .out .on{stroke:#ff5b4f}.led .in .on{stroke:#54e88b}
.led.big svg{width:104px}
.scReal{border-left:4px solid var(--chalk);padding:2px 0 2px 12px;margin:0 0 14px}.scReal b{display:block;font-size:13.5px;color:var(--mut)}
.medal{display:block;flex:none}.medal .rb{fill:#c0343a}.medal .rb2{fill:#8f2025}.medal .dsk{fill:var(--m1);stroke:var(--m3);stroke-width:1.4}.medal .rng{fill:var(--m2);stroke:var(--m3);stroke-width:1}.medal .flg{fill:var(--m3);stroke:var(--m3);stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.m-g{--m1:#f2c84b;--m2:#e0ac2b;--m3:#7a5408}.m-s{--m1:#d6dde0;--m2:#b7c1c6;--m3:#56636a}.m-b{--m1:#d69a66;--m2:#bd7c45;--m3:#6b3d16}
.medal.m-x{--m1:transparent;--m2:transparent;--m3:currentColor;opacity:.4}.medal.m-x .rb,.medal.m-x .rb2{fill:none;stroke:currentColor;stroke-width:1}.medal.m-x .flg{fill:none}
.scCard{gap:12px;padding:16px 20px}
.scHead{display:flex;gap:18px;align-items:center}.scT{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.scT h2{font-size:26px}.scT p{margin:0}.scNow{color:var(--mut);font-size:14px}
.scTime{text-align:right;display:flex;flex-direction:column;flex:none}.scTime b{font:900 34px/1 var(--disp);font-variant-numeric:tabular-nums}.scTime span{font-size:13px;font-weight:600}
.scMs{list-style:none;margin:0;padding:2px 0 0;display:flex;position:relative}
.scMs li{flex:1;min-width:0;position:relative;padding:22px 14px 0 0;font-size:14px;line-height:1.3;color:var(--mut)}.scMs li:before{content:"";position:absolute;left:0;right:0;top:8px;height:3px;background:var(--line)}
.scMs li.ok:before{background:var(--acc)}.scMs li.goal{flex:0 0 auto;padding-right:0;min-width:90px}.scMs li.goal:before{right:auto;width:20px}
.scMs i{position:absolute;left:0;top:0;width:19px;height:19px;border-radius:50%;background:var(--panel);border:3px solid var(--mut);display:grid;place-items:center;color:var(--panel)}
.scMs li.ok i{background:var(--acc);border-color:var(--acc)}.scMs li.ok{color:var(--tx);font-weight:600}.scMs i svg{width:11px;height:11px}.scMs li.goal i{border-radius:3px;border-color:var(--tx)}.scMs li.goal{color:var(--tx);font-weight:700}
.scMs em{font-style:normal;font-weight:700;font-variant-numeric:tabular-nums}
.scRule{margin:0;font-size:13.5px;color:var(--mut)}.scRule b{color:var(--tx)}
.scStrip{display:flex;gap:8px 14px;align-items:center;flex-wrap:wrap;background:var(--ambs);border-left:4px solid var(--amb);border-radius:4px 10px 10px 4px;padding:10px 14px;font-size:14px}.scStrip>span{flex:1 1 320px}.scStrip.bad{background:var(--reds);border-color:var(--red)}
.scEnd,.scAsk{border:0;padding:0;color:var(--tx);background:var(--panel);border-radius:16px;width:min(640px,calc(100vw - 28px));max-height:calc(100dvh - 28px);overflow:auto}
.scEnd::backdrop,.scAsk::backdrop{background:#000a}
.scEndTop{display:grid;place-items:center;padding:30px 20px 22px;background:repeating-linear-gradient(90deg,#0f4a2f 0 72px,#125236 72px 144px);border-bottom:6px solid #f3f7f1}.scEnd.lost .scEndTop{background:repeating-linear-gradient(90deg,#26332d 0 72px,#2b3933 72px 144px)}
.scEnd.won .medal{filter:drop-shadow(0 8px 10px #0006)}
.scEndB{padding:22px 26px 24px;display:flex;flex-direction:column;gap:10px}.scEndB h2{font-size:38px;font-weight:900}.scEndB p{margin:0;max-width:62ch}.scEndN{font-weight:700;font-size:17px}
.scEndS{display:grid;grid-template-columns:repeat(4,auto);gap:4px 22px;margin:8px 0 10px;justify-content:space-between}.scEndS dt{font-size:13px;color:var(--mut)}.scEndS dd{margin:0;font:800 28px/1.1 var(--disp);font-variant-numeric:tabular-nums}
.scAsk{padding:22px 24px;width:min(520px,calc(100vw - 28px))}.scAsk[open]{display:flex;flex-direction:column;gap:12px}.scAsk p{margin:0}
.scCard .sr,.scEnd .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (max-width:760px){.scHead{flex-wrap:wrap;gap:12px}.scT{order:3;flex:1 0 100%}.scTime{margin-left:auto}.scMs{flex-direction:column;gap:8px}.scMs li,.scMs li.goal{padding:0 0 0 30px}.scMs li:before{left:8px;right:auto;top:0;bottom:-8px;width:3px;height:auto}.scMs li.goal:before{display:none}.scEndS{grid-template-columns:repeat(2,auto)}.scEndB h2{font-size:30px}}
`;document.head.append(st)}
})(typeof globalThis!=='undefined'?globalThis.G:undefined);
