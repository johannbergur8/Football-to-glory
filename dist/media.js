// Fjölmiðlar, sérfræðingar, slúður og siðferðileg álitamál (t.d. foreldri sem býður greiðslu fyrir spilatíma).
// Allir miðlar og sérfræðingar hér eru skáldaðir.
(G=>{
const S=()=>G.S,me=()=>S().clubs[S().user];
const L=o=>typeof o==='string'?o:(G.lang==='is'?G.pair(o.is,o.en):G.pair(o.en,o.is));
const fill=(s,v)=>G.isFix(G.fill(s,v));

// Skáldaðir miðlar og fólk
const OUT_EN={'Hliðarlínan':'The Touchline','Sparkvarpið':'The Kickcast','Vallarfréttir':'Ground News','Slúðurhornið':'The Gossip Corner','Brandarahornið':'The Joke Corner'},outN=n=>G.lang==='is'?n:OUT_EN[n]||n; // miðlarnir heita líka eitthvað á ensku
const OUTLETS=[['hl','Hliðarlínan'],['sv','Sparkvarpið'],['vf','Vallarfréttir']].map(([id,n])=>({id,get name(){return outN(n)}}));
const GOSSIP_OUTLET={id:'sh',name:'Slúðurhornið'};
// fyrirsagnirnar rúlla svo sama lína komi ekki aftur og aftur í pósthólfið
const SLT=[['Slúðurhornið: ','Gossip corner: '],['Heyrst hefur: ','Word is: '],['Óstaðfest: ','Unconfirmed: '],['Lesandi hringdi inn: ','A reader rang in: '],['Kjaftasaga vikunnar: ','Rumour of the week: '],['Vinur vinar segir: ','A friend of a friend says: '],['Á kaffistofunni er rætt um: ','Talk of the canteen: '],['Nágranni leysir frá skjóðunni: ','A neighbour tells all: ']];
const PUNDITS=[
 {n:'Bjössi Blástur',role:{en:'podcast host, permanently excited',is:'hlaðvarpsstjórnandi, alltaf í stuði'},mood:'hype'},
 {n:'Lúlli Línuvörður',role:{en:'columnist since 1981',is:'pistlahöfundur síðan 1981'},mood:'grumpy'},
 {n:'Prófessorinn',role:{en:'tactics analyst, owns 4 whiteboards',is:'leikgreinandi, á fjórar töflur'},mood:'tactical'},
 {n:'Kalli Kantmaður',role:{en:'former winger, 3 caps',is:'fyrrverandi kantmaður, 3 landsleikir'},mood:'explayer'},
 {n:'Sigga Sóknarmaður',role:{en:'former striker',is:'fyrrverandi markadrottning'},mood:'explayer'},
 {n:'Hemmi Hálfleikur',role:{en:'studio pundit, loves a stat',is:'sérfræðingur í setti, elskar tölfræði'},mood:'tactical'},
 {n:'Gamli Jaxlinn',role:{en:'played on gravel, proud of it',is:'spilaði á malarvelli og er stoltur af því'},mood:'grumpy'},
 {n:'Dóri Dúndur',role:{en:'radio host, very loud',is:'útvarpsmaður, mjög hávær'},mood:'hype'},
 {n:'Siggi Sófi',role:{en:'watches every match from his sofa',is:'horfir á alla leiki úr sófanum'},mood:'grumpy'},
 {n:'Gummi Gólf',role:{en:'ex-centre-back, broke three corner flags',is:'fyrrverandi miðvörður, braut þrjá hornfána'},mood:'explayer'},
 {n:'Lalli Lúður',role:{en:'stadium announcer for 30 years',is:'vallarþulur í 30 ár'},mood:'hype'},
 {n:'Dísa Dúndurskot',role:{en:'former international, hardest shot in the country',is:'fyrrverandi landsliðskona, fastasta skot landsins'},mood:'explayer'},
 {n:'Tóti Taktík',role:{en:'draws arrows on everything',is:'teiknar örvar á allt'},mood:'tactical'},
 {n:'Halli Hælspyrna',role:{en:'tries a backheel every old-boys game',is:'reynir hælspyrnu í öllum öldungaleikjum'},mood:'explayer'},
 {n:'Kalli Klúður',role:{en:'missed a penalty in 1998, still recovering',is:'klúðraði víti 1998 og er enn að jafna sig'},mood:'grumpy'},
 {n:'Nonni Nöldur',role:{en:'complains about everything, even wins',is:'kvartar yfir öllu, líka sigrum'},mood:'grumpy'},
 {n:'Beta Bolti',role:{en:'podcast host, never off air',is:'hlaðvarpsstjórnandi, alltaf í loftinu'},mood:'hype'},
 {n:'Stebbi Stöðutafla',role:{en:'knows every table down to the fifth tier',is:'kann stöðutöfluna niður í 5. deild'},mood:'tactical'},
 {n:'Óli Offside',role:{en:'retired linesman, still raises his arm',is:'fyrrverandi línuvörður, lyftir enn hendinni'},mood:'grumpy'},
 {n:'Jonni Jaxl',role:{en:'played 400 games on gravel',is:'spilaði 400 leiki á möl'},mood:'explayer'},
 {n:'Gugga Greining',role:{en:'xG enthusiast with three laptops',is:'xG-sérfræðingur með þrjár fartölvur'},mood:'tactical'},
 {n:'Raggi Rassgat',role:{en:'pub pundit, very confident',is:'barsérfræðingur, mjög öruggur með sig'},mood:'hype'},
 {n:'Tóti Tittlingur',role:{en:'smallest striker in history, biggest mouth',is:'minnsti framherji sögunnar, stærsti kjafturinn'},mood:'explayer'},
 {n:'Lalli Lygari',role:{en:'claims he once turned down Real Madrid',is:'segist hafa hafnað Real Madrid'},mood:'hype'},
 {n:'Lulli Leiðinlegi',role:{en:'reads out pass-completion stats for an hour',is:'les upp sendingahlutfall í klukkutíma'},mood:'tactical'},
 {n:'Palli Píka',role:{en:'cries at every final whistle',is:'grætur við hvert lokaflaut'},mood:'hype'},
 {n:'Siggi Skíthæll',role:{en:'has never said anything nice',is:'hefur aldrei sagt neitt fallegt'},mood:'grumpy'},
 {n:'Dóri Drulla',role:{en:'played every game in the mud',is:'spilaði alla leiki í drullu'},mood:'explayer'},
 {n:'Fúsi Fýla',role:{en:'sulks for a week after every loss',is:'fer í fýlu í viku eftir hvert tap'},mood:'grumpy'},
 {n:'Kiddi Kúkur',role:{en:'ex-goalkeeper, famous for one huge howler',is:'fyrrverandi markvörður, frægur fyrir eitt risaklúður'},mood:'explayer'},
 {n:'Bjarni Bjáni',role:{en:'gets the score wrong live on air',is:'fer rangt með úrslitin í beinni'},mood:'hype'},
 {n:'Óskar Óþolandi',role:{en:'says he predicted everything afterwards',is:'segist alltaf hafa spáð þessu, eftir á'},mood:'tactical'},
 {n:'Svenni Sveittur',role:{en:'sweats through his shirt in every broadcast',is:'svitnar í gegnum skyrtuna í hverri útsendingu'},mood:'hype'}
];
const JOKERS=['Bensi Bulla','Dísa Djók','Tóti Tvisvar','Magga Mýta','Sigga Sögusmetta','Palli Pískur','Hulda Heimildarmaður','Gunni Gróa','Rúna Rugl','Krummi Kjaftur','Lóa Leki','Steini Sögusögn','Lalli Lygari','Maggi Mykja','Gussi Gubb','Nonni Nærbuxur','Haddi Hrotur'];
G.JOKERS=JOKERS;

const T={
 winBig:[{en:'{club} run riot: {score}',is:'{club} í ham: {score}'},{en:'Statement win for {club}',is:'Yfirlýsing frá {club}'}],
 win:[{en:'{club} take the points against {opp}',is:'Stigin heim eftir leikinn gegn {opp}'},{en:'{club} edge past {opp}',is:'Mikilvægur sigur gegn {opp}'},{en:'Three points for {club}',is:'Þrjú stig til {club}'},{en:'{star} the hero as {club} beat {opp}',is:'{star} hetjan í sigrinum gegn {opp}'}],
 draw:[{en:'Honours even between {club} and {opp}',is:'Jafntefli gegn {opp}'},{en:'A point apiece',is:'Stigi skipt'}],
 loss:[{en:'Questions for {club} after {opp} defeat',is:'Spurningar vakna hjá {club} eftir tap gegn {opp}'},{en:'{opp} too strong for {club}',is:'{opp} of stór biti í þetta sinn'},{en:'{club} come up short',is:'Dauft hjá {club}'}],
 lossBig:[{en:'Humiliation for {club}: {score}',is:'Niðurlæging hjá {club}: {score}'},{en:'Crisis talk grows around {club}',is:'Krísutal í kringum {club}'}],
 upset:[{en:'Giant-killing! {club} stun {opp}',is:'Risinn féll! Óvæntur sigur gegn {opp}'}],
 q:{
  hype:{win:[{en:'"THIS IS FOOTBALL! I have lost my voice and I do not care!"',is:'„ÞETTA ER FÓTBOLTI! Ég er búinn að missa röddina og mér er alveg sama!“'},{en:'"Give {star} a statue. Today. Outside the stadium."',is:'„{star} á að fá styttu. Í dag. Fyrir utan völlinn.“'},{en:'"This is the best football I have seen from {club} in years. {star} was simply on another planet."',is:'„Þetta er besti fótbolti sem ég hef séð frá {club} í mörg ár. {star} var á annarri plánetu.“'},{en:'"Get the bunting out. {mgr} knows exactly what he is doing."',is:'„Takið fram fánana. {mgr} veit nákvæmlega hvað hann er að gera.“'}],
   loss:[{en:'"One bad day. I still believe in this project."',is:'„Einn slæmur dagur. Ég hef enn trú á þessu verkefni.“'},{en:'"I refuse to be sad. Next game, five goals. Write it down."',is:'„Ég neita að vera leiður. Næsti leikur, fimm mörk. Skrifið það niður.“'}],draw:[{en:'"A draw?! My heart cannot take this rollercoaster!"',is:'„Jafntefli?! Hjartað mitt þolir ekki þennan rússíbana!“'},{en:'"Fine margins. Next week they win."',is:'„Mjótt á munum. Þeir vinna í næstu viku.“'}]},
  grumpy:{win:[{en:'"In my day we won 1-0 and went home. Now everyone celebrates like it is a wedding."',is:'„Í gamla daga unnum við 1-0 og fórum heim. Nú fagna allir eins og þetta sé brúðkaup.“'},{en:'"A win is a win. It was still ugly."',is:'„Sigur er sigur. Þetta var samt ljótt.“'},{en:'"They won, fine. But that midfield would not survive a proper side."',is:'„Þeir unnu, gott og vel. En þessi miðja myndi ekki lifa af gegn alvöru liði.“'}],
   loss:[{en:'"We played on gravel in sideways rain and still defended better than that."',is:'„Við spiluðum á möl í hliðarrigningu og vörðumst samt betur en þetta.“'},{en:'"No shape, no plan, no excuses. {mgr} has to look in the mirror."',is:'„Ekkert skipulag, ekkert plan, engar afsakanir. {mgr} þarf að líta í spegil.“'},{en:'"I said it in pre-season and I will say it again: this squad is not good enough."',is:'„Ég sagði það fyrir tímabilið og segi það aftur: þessi hópur er ekki nógu góður.“'}],
   draw:[{en:'"Boring. I nearly fell asleep in the second half."',is:'„Leiðinlegt. Ég sofnaði næstum í seinni hálfleik.“'}]},
  tactical:{win:[{en:'"Look at the half-spaces. {star} lived in them all afternoon. Beautiful."',is:'„Sjáið svæðin milli lína. {star} bjó þar allan leikinn. Fallegt.“'},{en:'"An xG of {xg}. That is not luck, that is a system."',is:'„xG upp á {xg}. Það er ekki heppni, það er kerfi.“'},{en:'"The pressing triggers were excellent. {opp} could not play out from the back."',is:'„Pressan var frábær. {opp} gátu ekki spilað út frá öftustu línu.“'}],
   loss:[{en:'"I drew this on my whiteboard in March. Nobody listened."',is:'„Ég teiknaði þetta á töfluna mína í mars. Enginn hlustaði.“'},{en:'"The distances between the lines were far too big. {opp} found space every time."',is:'„Of langt á milli lína. {opp} fundu pláss í hvert skipti.“'}],
   draw:[{en:'"Two teams cancelling each other out. xG tells you it was fair."',is:'„Tvö lið sem núlluðu hvort annað út. xG segir að þetta hafi verið sanngjarnt.“'}]},
  explayer:{win:[{en:'"That dressing room will be loud tonight. I can hear the music from here."',is:'„Það verður hávaði í klefanum í kvöld. Ég heyri tónlistina héðan.“'},{en:'"When I played, we would have killed for a performance like that. Credit to {star}."',is:'„Þegar ég var að spila hefðum við gert hvað sem er fyrir svona frammistöðu. {star} á hrós skilið.“'}],
   loss:[{en:'"Someone needs to bang the table in that dressing room. Hard."',is:'„Einhver þarf að lemja í borðið í klefanum. Fast.“'},{en:'"Heads went down after the first goal. You cannot do that at this level."',is:'„Menn hengdu haus eftir fyrsta markið. Það gengur ekki á þessu getustigi.“'}],
   draw:[{en:'"A point away from home is never a disaster."',is:'„Stig á útivelli er aldrei stórslys.“'}]}
 },
 club:[
  {pic:'club',en:'{player} was spotted partying downtown at 4am on the night before a match. A witness: "He took over the dance floor and bought shots for the whole bar."',is:'{player} sást á djamminu niðri í bæ klukkan fjögur aðfaranótt leikdags. Sjónarvottur: „Hann tók yfir dansgólfið og bauð öllum á barnum upp á skot.“',party:1},
  {pic:'hotel',en:'{player} was seen leaving a city-centre hotel at sunrise with a mystery woman. He arrived ten minutes late for training.',is:'{player} sást yfirgefa hótel í miðbænum í morgunsárið með dularfullri konu. Hann mætti tíu mínútum of seint á æfingu.',party:1},
  {pic:'club',en:'Sources say {player} was seen with three different women in one weekend. "He changes partners faster than he changes wings," says an insider.',is:'Heimildir herma að {player} hafi sést með þremur mismunandi konum sömu helgina. „Hann skiptir hraðar um félaga en um kant,“ segir heimildarmaður.'},
  {pic:'club',en:'{player} tried to skip the queue at a nightclub by telling the bouncer he was "a key player". The bouncer had never heard of him.',is:'{player} reyndi að komast fram fyrir röðina á skemmtistað með því að segja dyraverðinum að hann væri „lykilmaður“. Dyravörðurinn hafði aldrei heyrt um hann.',party:1},
  {pic:'karaoke',en:'{player} was filmed singing on a table at a karaoke bar at 3am. The video has 40,000 views.',is:'{player} náðist á myndband syngjandi uppi á borði á karókístað klukkan þrjú um nótt. Myndbandið er komið með 40 þúsund áhorf.',party:1},
  {pic:'hotdog',en:'{player} and his ex had a loud argument outside a downtown hot dog stand. The hot dog did not survive.',is:'{player} og fyrrverandi kærastan rifust hástöfum fyrir utan pylsuvagn niðri í bæ. Pylsan lifði það ekki af.'},
  {pic:'hottub',en:'{player} was caught in the team hotel hot tub after midnight with a group of tourists. He denies everything.',is:'{player} var gripinn í heita pottinum á liðshótelinu eftir miðnætti með hópi ferðamanna. Hann neitar öllu.',party:1},
  {pic:'phone',en:'{player} has reportedly been sliding into the DMs of half the city. "He has more assists there than on the pitch," jokes a team-mate.',is:'{player} er sagður hafa sent skilaboð á hálfan bæinn. „Hann er með fleiri stoðsendingar þar en á vellinum,“ grínast liðsfélagi.'}
 ],
 mgrClub:[
  {pic:'dance',en:'{mgr} was spotted on a night out after the last match, dancing like there was no tomorrow. The board is said to be "not amused".',is:'{mgr} sást á djamminu eftir síðasta leik og dansaði eins og enginn væri morgundagurinn. Stjórnin er sögð „ekki skemmt“.'},
  {pic:'date',en:'{mgr} was seen on a date at a fancy restaurant and spent the whole evening drawing formations on the napkin. A second date is unlikely.',is:'{mgr} sást á stefnumóti á fínum veitingastað og teiknaði leikkerfi á servíettuna allt kvöldið. Annað stefnumót þykir ólíklegt.'}
 ],
 gossip:[
  {en:'{mgr} was seen at a hot dog stand at 1am drawing formations on a napkin. Witnesses say it was a 3-4-3.',is:'{mgr} sást á pylsuvagni klukkan eitt um nótt að teikna leikkerfi á servíettu. Vitni segja að það hafi verið 3-4-3.'},
  {en:'Sources say {mgr} has started listening to motivational podcasts at 300% speed.',is:'Heimildir herma að {mgr} hlusti nú á hvatningarhlaðvörp á þreföldum hraða.'},
  {en:'{player} reportedly turned up to training in flip-flops. {mgr} was "not amused".',is:'{player} mætti að sögn á æfingu í sandölum. {mgr} var „ekki skemmt“.'},
  {en:'Rumour: {mgr} owns eleven identical training jackets and rotates them by formation.',is:'Orðrómur: {mgr} á ellefu eins æfingajakka og skiptir um eftir leikkerfi.'},
  {en:'{player} has been spotted at karaoke singing a power ballad about the offside rule.',is:'{player} sást á karókí að syngja kraftballöðu um rangstöðuregluna.'},
  {en:'Is {mgr} superstitious? Insiders say he has not washed his lucky socks since the last win.',is:'Er {mgr} hjátrúarfullur? Innanbúðarmenn segja að hann hafi ekki þvegið lukkusokkana síðan í síðasta sigri.'},
  {en:'{mgr} allegedly ordered a smoothie called "The High Press". The café has now put it on the menu.',is:'{mgr} á að hafa pantað sér búst sem heitir „Hápressan“. Kaffihúsið er búið að setja hann á matseðilinn.'},
  {en:'{player} has started a cooking channel. Episode one: pasta with too much salt and great confidence.',is:'{player} er byrjaður með matreiðsluþátt. Fyrsti þáttur: pasta með of miklu salti og miklu sjálfstrausti.'},
  {en:'A neighbour reports {mgr} doing touchline celebrations at the bus stop.',is:'Nágranni segir að {mgr} hafi fagnað eins og eftir sigurmark þegar strætó kom á réttum tíma.'},
  {en:'{player} got lost on the way to an away game and ended up at a sheep farm. He scored anyway.',is:'{player} villtist á leiðinni í útileik og endaði á sauðfjárbúi. Hann skoraði samt.'},
  {en:'Exclusive: {mgr} names his car after his favourite centre-back.',is:'Einkarétt: {mgr} skírði bílinn sinn í höfuðið á uppáhalds miðverðinum sínum.'},
  {en:'{player} is said to have challenged a seagull to a heading duel. Result: 1-0 to the seagull.',is:'{player} á að hafa skorað á máv í skallaeinvígi. Úrslit: 1-0 fyrir mávinn.'},
  {en:'{mgr} spotted buying a magnetic tactics board for the bathroom. "Ideas come everywhere," says a source.',is:'{mgr} sást kaupa segultaktíktöflu fyrir baðherbergið. „Hugmyndirnar koma alls staðar,“ segir heimildarmaður.'},
  {en:'The {club} kit man claims {mgr} once tried to substitute the mascot.',is:'Búningastjóri {club} heldur því fram að {mgr} hafi eitt sinn reynt að skipta lukkudýrinu inn á.'}
 ]
};
// fleiri ummæli í sömu tóntegundum
const Q=(en,is)=>({en:'"'+en+'"',is:'„'+is+'“'}),QX={
 hype:{win:[Q('I hugged a man I do not know. He turned out to support the other team. It was still a good hug.','Ég faðmaði mann sem ég þekki ekki. Hann hélt með hinu liðinu. Þetta var samt gott faðmlag.'),Q('Ring the school. Tomorrow is cancelled.','Hringið í skólann. Morgundagurinn fellur niður.'),Q('{score}! I am having it printed on a mug.','{score}! Ég læt prenta þetta á bolla.'),Q('{star} touched the ball and my coffee started dancing.','{star} snerti boltann og kaffið mitt fór að dansa.')],
  loss:[Q('We did not lose. We ran out of time while behind.','Við töpuðum ekki. Tíminn kláraðist þegar við vorum undir.'),Q('Champions fall over. Then they get up. Sometimes they fall over again first.','Meistarar detta. Svo standa þeir upp. Stundum detta þeir aftur fyrst.'),Q('I have already forgotten the score. Do not remind me.','Ég er búinn að gleyma úrslitunum. Ekki minna mig á þau.')],
  draw:[Q('A point! You can build a house out of points if you collect enough of them.','Stig! Úr stigum má byggja hús ef maður safnar nógu mörgum.'),Q('Nobody lost. I am choosing to celebrate that.','Enginn tapaði. Ég ætla að fagna því.')]},
 grumpy:{win:[Q('Even a stopped clock wins two matches a season.','Meira að segja biluð klukka vinnur tvo leiki á tímabili.'),Q('Good result. Terrible socks.','Góð úrslit. Hræðilegir sokkar.'),Q('They are smiling now. I have seen November.','Þeir brosa núna. Ég hef séð nóvember.'),Q('I counted four good passes. I will send flowers.','Ég taldi fjórar góðar sendingar. Ég sendi blóm.')],
  loss:[Q('My grandmother marks tighter, and she only marks the calendar.','Amma dekkar betur, og hún merkir bara í dagatalið.'),Q('I went home at half-time and I regret staying that long.','Ég fór heim í hálfleik og sé eftir að hafa verið svona lengi.'),Q('{mgr} says they will learn from it. They should be professors by now.','{mgr} segir að þeir læri af þessu. Þeir ættu að vera orðnir prófessorar.')],
  draw:[Q('Ninety minutes, and both teams asked for more time to think.','Níutíu mínútur og bæði lið báðu um lengri umhugsunartíma.'),Q('I have seen paint with better movement off the ball.','Ég hef séð málningu með betri hlaup án bolta.')]},
 tactical:{win:[Q('I had to buy a fourth laptop to follow the rotations.','Ég þurfti að kaupa fjórðu fartölvuna til að fylgja skiptingunum á miðjunni.'),Q('{opp} defended in a 4-4-2. By the end it was more of an apology.','{opp} varðist í 4-4-2. Undir lokin var þetta frekar afsökunarbeiðni.'),Q('Page nine of my report is just the word "yes".','Blaðsíða níu í skýrslunni minni er bara orðið „já“.')],
  loss:[Q('The plan was fine. It was the players of {opp} who would not follow it.','Planið var gott. Það voru leikmenn {opp} sem neituðu að fara eftir því.'),Q('I have coloured the problem areas red. It is now a red page.','Ég litaði vandamálasvæðin rauð. Þetta er núna rauð síða.'),Q('An xG of {xg}. You could fit that in a teaspoon.','xG upp á {xg}. Það kemst fyrir í teskeið.')],
  draw:[Q('Balanced, like a table with one short leg and a folded napkin.','Í jafnvægi, eins og borð með einn stuttan fót og samanbrotna servíettu.'),Q('My model predicted a draw. My model always predicts a draw.','Líkanið mitt spáði jafntefli. Líkanið mitt spáir alltaf jafntefli.')]},
 explayer:{win:[Q('I felt it in my knee before kick-off. The knee is never wrong.','Ég fann þetta á mér í hnénu fyrir leik. Hnéð hefur aldrei rangt fyrir sér.'),Q('We had one of those nights in 1997. I am told it was a good one.','Við áttum svona kvöld árið 1997. Mér er sagt að það hafi verið gott.'),Q('{star} would have carried my boots. Today I would carry his.','{star} hefði borið skóna mína. Í dag bæri ég hans.'),Q('That is the walk of a team that knows where the sauna is.','Svona ganga menn sem vita hvar gufubaðið er.')],
  loss:[Q('In my day we apologised to the bus driver after a match like that.','Á mínum tíma báðum við rútubílstjórann afsökunar eftir svona leik.'),Q('The showers will be quiet. Somebody will hum, and it will be the wrong song.','Það verður þögn í sturtunum. Einhver raular og það verður rangt lag.'),Q('You can see it in the shoulders. They have moved up to the ears.','Þetta sést á öxlunum. Þær eru komnar upp að eyrum.')],
  draw:[Q('Nobody sings on the bus after a draw. They hum.','Enginn syngur í rútunni eftir jafntefli. Menn raula.'),Q('I once celebrated a draw. I had misread the scoreboard.','Ég fagnaði einu sinni jafntefli. Ég las vitlaust á töfluna.')]}
};
const pick=a=>G.pickNew(a);
// ummæli eftir leik: sama setningin kemur ekki aftur fyrr en hinar eru búnar
const kv=(m,k)=>G.pickFresh?G.pickFresh('q'+m+k,T.q[m][k].concat(QX[m][k])):pick(T.q[m][k]);
// Eigin nöfn á sérfræðingum og slúðurpennum (vistuð bara í vafra spilarans)
G.mediaPeople=()=>({pundits:PUNDITS.map(p=>p.n),jokers:JOKERS.slice()});
G.customNames=()=>{try{return JSON.parse(localStorage.vs2names||'{}')}catch{return {}}};
G.setCustomName=(orig,name)=>{const m=G.customNames();if(name&&name.trim())m[orig]=name.trim().slice(0,40);else delete m[orig];try{localStorage.vs2names=JSON.stringify(m)}catch{}};
G.nameOf=n=>G.customNames()[n]||n;
G.renameText=txt=>{const m=G.customNames();for(const k in m)txt=String(txt).split(k).join(m[k]);return txt};

G.media=item=>{const s=S();s.media=s.media||[];const dd=x=>typeof x==='string'?x.replace(/(þ|m|M|k)\.\./g,'$1.'):x;item={...item,role:G.isFix(item.role),outlet:outN(item.outlet),title:G.isFix(dd(item.title)),body:G.isFix(dd(item.body))};s.media.unshift({id:G.uid(),day:s.day,...item});if(s.media.length>60)s.media.length=60;
 // fréttir sem tengjast þínu liði eða leikmönnum fara líka í pósthólfið, en í mesta lagi tvær á viku
 try{const c=me();if(!c||item.kind==='match'||s.net)return;const txt=(item.title||'')+' '+(item.body||'');
  if(s.manager&&s.manager.name&&item.author===s.manager.name)return; // þín eigin orð þarf ekki að lesa aftur
  const rel=txt.includes(c.name)||G.squad(c.id).some(p=>txt.includes(p.n));if(!rel)return;
  if((s.inbox||[]).slice(0,8).some(m=>m.day===s.day&&(m.title||'').includes(item.title||'~~')))return;
  s.relay=(s.relay||[]).filter(d=>s.day-d<7);if(s.relay.length>=2)return;s.relay.push(s.day);
  G.inbox({type:'press',pic:item.pic,title:item.title,body:(item.body||'')+(item.author||item.outlet?' — '+[item.author,item.outlet].filter(Boolean).join(', '):'')})}catch(e){}
};

function bestPlayer(m,t){const r=m.ratings(t).sort((a,b)=>b.r-a.r)[0];return r?r.name:''}

// Eftir leik hjá þínu liði
G.mediaAfterMatch=(f,m)=>{
 const s=S(),c=me();if(!c)return;
 const uT=f.h===s.user?0:1,gf=m.score[uT],ga=m.score[1-uT],opp=s.clubs[uT?f.h:f.a],res=gf-ga;
 const upset=res>0&&G.clubStrength(opp.id)-G.clubStrength(c.id)>6;
 const big=Math.abs(res)>=3;if(!upset&&!big&&G.rand()>.55)return;
 const v={club:c.name,opp:opp.name,mgr:s.manager.name||((G.lang==='is'?G.pair('þjálfarinn','the manager'):G.pair('the manager','þjálfarinn'))),score:gf+'–'+ga,star:bestPlayer(m,uT),xg:(m.st[uT].xg*1.3).toFixed(2)};
 const kind=upset?'upset':res>=3?'winBig':res>0?'win':res===0?'draw':res<=-3?'lossBig':'loss';
 const out=pick(OUTLETS),pd=pick(PUNDITS),qk=res>0?'win':res<0?'loss':'draw';
 const title=fill(L(pick(T[kind])),v),body=fill(L(kv(pd.mood,qk)),v);
 const pic=res>0?'celebrate':res<0?'sad':'stadium';
 G.media({kind:'match',pic,mgr:true,outlet:out.name,author:pd.n,role:L(pd.role),title,body});
 if(big||upset||res<=-3||(G.isRival&&G.isRival(f.h,f.a))||G.rand()<.25)G.inbox({type:'press',pic,mgr:true,title:out.name+': '+title,body:body+' — '+pd.n+', '+L(pd.role)});
 if(big||upset){const pd2=pick(PUNDITS.filter(p=>p!==pd));G.media({kind:'match',outlet:pick(OUTLETS).name,author:pd2.n,role:L(pd2.role),title:fill(L(pick(T[kind])),v),body:fill(L(kv(pd2.mood,qk)),v)})}
};
G.mediaEvent=(title,body,author,pic,extra)=>{const pd=author?{n:author,role:''}:pick(PUNDITS);G.media({...(extra||{}),kind:'news',pic:pic||'press',mgr:!pic||pic==='press'||pic==='signing',outlet:pick(OUTLETS).name,author:pd.n,role:pd.role?L(pd.role):'',title,body})};

// ---- Álitamál: foreldri býður greiðslu fyrir spilatíma ----
function weekly(){
 const s=S(),c=me();if(!c)return;
 // slúður um þitt lið, beint í pósthólfið, með viðbrögðum (aðeins skáldaðir leikmenn eða þú sjálfur)
 if(G.rand()<.22&&!(s.gossipOpen)){
  const sq=G.squad(c.id).filter(p=>!p.real&&p.age>=18),mgr=s.manager.name||((G.lang==='is'?G.pair('Þjálfarinn','The manager'):G.pair('The manager','Þjálfarinn')));
  const fr=(k,a)=>G.pickFresh?G.pickFresh(k,a):pick(a);
  const aboutPlayer=sq.length&&G.rand()<.8&&(!G.maUpp||G.maUpp()),item=aboutPlayer?fr('club',T.club):fr('mgr',T.mgrClub.concat((G.MORE&&G.MORE.mgrClub)||[])),p=aboutPlayer?pick(sq):null;
  const body=fill(L(item),{player:p?p.n:'',mgr,club:c.name}),author=pick(JOKERS),id=G.uid();
  G.media({kind:'gossip',pic:item.pic,mgr:!p,outlet:GOSSIP_OUTLET.name,author,role:(G.lang==='is'?G.pair('slúðurpenni','gossip columnist'):G.pair('gossip columnist','slúðurpenni')),title:(G.lang==='is'?G.pair(`Slúður: ${p?p.n:mgr}`,`Gossip: ${p?p.n:mgr}`):G.pair(`Gossip: ${p?p.n:mgr}`,`Slúður: ${p?p.n:mgr}`)),body});
  if(p&&item.party)p.cond=Math.max(40,p.cond-12);
  s.gossipOpen={id,pid:p?p.id:null};
  G.inbox({type:'gossip',pic:item.pic,mgr:!p,action:p?'gossip':null,gossip:id,title:(h=>G.lang==='is'?G.pair(h[0],h[1]):G.pair(h[1],h[0]))(SLT[(s.slN=(s.slN||0)+1)%SLT.length])+(p?p.n:mgr),body:body+' — '+author+(p&&item.party?((G.lang==='is'?G.pair(' (Hann er þreyttur á æfingum.)',' (He looks tired in training.)'):G.pair(' (He looks tired in training.)',' (Hann er þreyttur á æfingum.)'))):'')});
  if(!p)s.gossipOpen=null;
 }
 // slúður
 if(G.rand()<.10){
  // slúður nefnir aldrei raunverulega leikmenn, bara skáldaða leikmenn og þjálfarann (þig)
  const sq=G.squad(c.id).filter(p=>!p.real&&p.age>=18);const v={mgr:s.manager.name||((G.lang==='is'?G.pair('Þjálfarinn','The manager'):G.pair('The manager','Þjálfarinn'))),club:c.name,player:sq.length?pick(sq).n:''};
  const pool=T.gossip.concat((G.MORE&&G.MORE.gossip)||[]).filter(g=>v.player||!L(g).includes('{player}'));
  G.media({kind:'gossip',pic:'misc',outlet:GOSSIP_OUTLET.name,author:pick(JOKERS),role:(G.lang==='is'?G.pair('slúðurpenni','gossip columnist'):G.pair('gossip columnist','slúðurpenni')),title:G.pick2(['Slúður vikunnar','Slúðurpakkinn','Heyrt á kaffistofunni','Kjaftasögur helgarinnar','Úr slúðurhorninu'],['Gossip of the week','Rumour mill','Heard in the canteen','Weekend whispers','From the gossip corner']),body:fill(L(G.pickFresh?G.pickFresh('gossip',pool):pick(pool)),v)})}
 // greiðslutilboð frá foreldri (aðeins skáldaðir leikmenn, 18 ára og eldri, sem spila lítið)
 if(!s.bribe&&G.rand()<.05){
  const sq=G.squad(c.id).filter(p=>!p.real&&p.age>=18&&p.age<=24&&!(c.lineup?.xi||[]).includes(p.id));
  if(sq.length){
   const p=pick(sq),amt=Math.round(Math.max(800,c.wbud*G.rf(1.5,4))/100)*100,dad=(G.lang==='is'?G.pair('Faðir '+G.nm(p.n,'ef'),'The father of '+p.n):G.pair('The father of '+p.n,'Faðir '+G.nm(p.n,'ef')));
   const id=G.uid();s.bribe={id,pid:p.id,amt,status:'offer',dad};
   G.inbox({type:'dilemma',action:'bribe',bribe:id,title:(G.lang==='is'?G.pair(`Óvænt tilboð frá föður ${G.nm(p.n,'ef')}`,`An unusual offer from ${p.n}'s father`):G.pair(`An unusual offer from ${p.n}'s father`,`Óvænt tilboð frá föður ${G.nm(p.n,'ef')}`)),
    body:(G.lang==='is'?G.pair(`${dad} hringir og býðst til að leggja ${G.money(amt)} inn á þinn persónulega reikning ef sonur hans byrjar næstu þrjá leiki. „Þetta verður bara á milli okkar,“ segir hann.`,`${dad} calls and offers to pay ${G.money(amt)} into your personal account if his son starts the next three matches. "This stays between us," he says.`):G.pair(`${dad} calls and offers to pay ${G.money(amt)} into your personal account if his son starts the next three matches. "This stays between us," he says.`,`${dad} hringir og býðst til að leggja ${G.money(amt)} inn á þinn persónulega reikning ef sonur hans byrjar næstu þrjá leiki. „Þetta verður bara á milli okkar,“ segir hann.`))});
  }
 }
}
G.answerBribe=(id,choice)=>{
 const s=S(),b=s.bribe,c=me();if(!b||b.id!==id||b.status!=='offer')return {msg:(G.lang==='is'?G.pair('Þessu er lokið.','This is over.'):G.pair('This is over.','Þessu er lokið.'))};
 const p=s.players.find(x=>x.id===b.pid),mg=s.manager;
 if(choice==='accept'){b.status='accepted';b.left=3;b.started=0;mg.cash=(mg.cash||0)+b.amt;
  // hætta á að þetta leki út
  b.leakDay=s.day+G.ri(5,60);b.leak=G.rand()<.35;
  return {msg:(G.lang==='is'?G.pair(`Þú tókst við ${G.money(b.amt)}. Hann ætlast til að ${p.n} byrji næstu þrjá leiki.`,`You accepted ${G.money(b.amt)}. He expects ${p.n} to start the next three matches.`):G.pair(`You accepted ${G.money(b.amt)}. He expects ${p.n} to start the next three matches.`,`Þú tókst við ${G.money(b.amt)}. Hann ætlast til að ${p.n} byrji næstu þrjá leiki.`))}}
 if(choice==='report'){b.status='reported';c.conf=Math.min(100,(c.conf||50)+6);if(p)p.morale=Math.max(0,p.morale-15);mg.rep=G.clamp(mg.rep+1,1,99);
  G.mediaEvent((G.lang==='is'?G.pair(`${mg.name||'Þjálfarinn'} tilkynnti óeðlilegt tilboð`,`${mg.name||'Manager'} reports improper approach`):G.pair(`${mg.name||'Manager'} reports improper approach`,`${mg.name||'Þjálfarinn'} tilkynnti óeðlilegt tilboð`)),(G.lang==='is'?G.pair(`Þjálfari ${c.name} tilkynnti stjórn um að foreldri hefði boðið greiðslu fyrir spilatíma. Stjórnin hrósar heiðarleikanum.`,`The ${c.name} manager told the board a parent had offered money for playing time. The board praised his integrity.`):G.pair(`The ${c.name} manager told the board a parent had offered money for playing time. The board praised his integrity.`,`Þjálfari ${c.name} tilkynnti stjórn um að foreldri hefði boðið greiðslu fyrir spilatíma. Stjórnin hrósar heiðarleikanum.`)));
  s.bribe=null;return {msg:(G.lang==='is'?G.pair('Þú tilkynntir stjórninni málið. Hún kann að meta það.','You reported it to the board. They appreciate it.'):G.pair('You reported it to the board. They appreciate it.','Þú tilkynntir stjórninni málið. Hún kann að meta það.'))}}
 b.status='declined';if(p)p.morale=Math.max(0,p.morale-8);s.bribe=null;
 return {msg:(G.lang==='is'?G.pair('Þú afþakkaðir kurteislega. Leikmaðurinn er svolítið fúll.','You politely declined. The player is a little upset.'):G.pair('You politely declined. The player is a little upset.','Þú afþakkaðir kurteislega. Leikmaðurinn er svolítið fúll.'))}
};
// kallað eftir hvern leik hjá þér
G.bribeAfterMatch=m=>{
 const s=S(),b=s.bribe;if(!b||b.status!=='accepted')return;
 const o=m.p.find(x=>x.pl.id===b.pid);if(o&&o.in===0&&o.mins>0)b.started++;b.left--;
 if(b.left<=0){
  if(b.started<2){b.leak=true;b.leakDay=s.day+G.ri(1,7);G.inbox({type:'dilemma',title:(G.lang==='is'?G.pair('Faðirinn er brjálaður','The father is furious'):G.pair('The father is furious','Faðirinn er brjálaður')),body:(G.lang==='is'?G.pair('Sonur hans fékk ekki að byrja eins og „samið var um“. Hann hótar að fara með málið í fjölmiðla.','His son did not start as "agreed". He threatens to go to the press.'):G.pair('His son did not start as "agreed". He threatens to go to the press.','Sonur hans fékk ekki að byrja eins og „samið var um“. Hann hótar að fara með málið í fjölmiðla.'))})}
  b.status=b.leak?'pending-leak':'done';if(!b.leak)s.bribe=null
 }
};
function checkLeak(){
 const s=S(),b=s.bribe;if(!b||!b.leak||s.day<b.leakDay)return;
 const c=me(),mg=s.manager,p=s.players.find(x=>x.id===b.pid);
 if(c){c.conf=Math.max(0,(c.conf||50)-30)}mg.rep=G.clamp(mg.rep-6,1,99);mg.cash=Math.max(0,(mg.cash||0)-b.amt);
 const v={mgr:mg.name||((G.lang==='is'?G.pair('Þjálfarinn','The manager'):G.pair('The manager','Þjálfarinn'))),club:c?c.name:'',player:p?p.n:''};
 G.media({kind:'news',pic:'press',mgr:true,outlet:pick(OUTLETS).name,author:'Lúlli Línuvörður',role:(G.lang==='is'?G.pair('gamall pistlahöfundur','veteran columnist'):G.pair('veteran columnist','gamall pistlahöfundur')),
  title:(G.lang==='is'?G.pair(`Hneyksli: ${v.mgr} tók við greiðslu fyrir spilatíma`,`Scandal: ${v.mgr} took money for playing time`):G.pair(`Scandal: ${v.mgr} took money for playing time`,`Hneyksli: ${v.mgr} tók við greiðslu fyrir spilatíma`)),
  body:(G.lang==='is'?G.pair(`„Ég hef verið í þessu í fjörutíu ár og hef aldrei séð annað eins. Stjórn ${v.club} hlýtur að bregðast við.“`,`"Forty years in this game and I have never seen anything like it. The ${v.club} board must act."`):G.pair(`"Forty years in this game and I have never seen anything like it. The ${v.club} board must act."`,`„Ég hef verið í þessu í fjörutíu ár og hef aldrei séð annað eins. Stjórn ${v.club} hlýtur að bregðast við.“`))});
 G.inbox({type:'board',important:true,title:(G.lang==='is'?G.pair('Stjórnin er reið','The board is furious'):G.pair('The board is furious','Stjórnin er reið')),body:(G.lang==='is'?G.pair('Málið með greiðsluna er komið í fjölmiðla. Traust stjórnar hefur hrunið og þú þurftir að endurgreiða upphæðina.','The payment story is in the press. Board confidence has collapsed and you had to pay the money back.'):G.pair('The payment story is in the press. Board confidence has collapsed and you had to pay the money back.','Málið með greiðsluna er komið í fjölmiðla. Traust stjórnar hefur hrunið og þú þurftir að endurgreiða upphæðina.'))});
 s.bribe=null;
 if(c&&c.conf<12&&G.sack)G.sack();
}
G.answerGossip=(id,choice)=>{
 const s=S(),g=s.gossipOpen;if(!g||g.id!==id)return {msg:(G.lang==='is'?G.pair('Þessu er lokið.','This is over.'):G.pair('This is over.','Þessu er lokið.'))};
 const p=s.players.find(x=>x.id===g.pid),c=me();s.gossipOpen=null;if(!p)return {msg:''};
 const is=G.lang==='is';
 if(choice==='ban'){p.ban=Math.max(p.ban,G.ri(1,2));p.disc=1;p.morale=Math.max(0,p.morale-18);{const sq=s.players.filter(x=>x.c===s.user).sort((a,b)=>G.caOf(b)-G.caOf(a)),key=sq.indexOf(p)<5&&sq.indexOf(p)>=0;if(c)c.conf=G.clamp((c.conf||50)+(key?-2:G.rand()<.5?2:0),0,100);if(key)sq.slice(0,11).forEach(x=>{if(x!==p&&G.rand()<.3)x.morale=Math.max(0,x.morale-4)})}G.mediaEvent(is?`${p.n} settur í agabann`:`${p.n} suspended by his club`,is?`${c?c.name:'Félagið'} hefur sett ${G.nm(p.n,'þf')} í agabann eftir fréttir af hegðun hans utan vallar. „Það eru reglur í þessum hópi,“ segir þjálfarinn.`:`${c?c.name:'The club'} have suspended ${p.n} after reports about his behaviour off the pitch. "There are rules in this group," says the manager.`);return {msg:is?`${p.n} er kominn í agabann í ${p.ban===1?'einn leik':p.ban+' leiki'}.`:`${p.n} is suspended for ${p.ban} match(es).`}}
 if(choice==='fine'){p.morale=Math.max(0,p.morale-12);if(c)c.conf=Math.min(100,(c.conf||50)+2);return {msg:is?`Þú sektaðir ${G.nm(p.n,'þf')} um vikulaun. Hann er fúll en hópurinn tekur eftir aganum.`:`You fined ${p.n} a week's wages. He is sulking, but the squad notices the discipline.`}}
 if(choice==='defend'){p.morale=Math.min(100,p.morale+6);s.manager.rep=G.clamp(s.manager.rep-.5,1,99);G.mediaEvent(is?`Þjálfarinn ver ${G.nm(p.n,'þf')}`:`Manager defends ${p.n}`,is?'„Strákarnir mega lifa lífinu. Það sem skiptir máli gerist á vellinum.“':'"The lads are allowed a life. What matters happens on the pitch."');return {msg:is?`Þú varðir ${G.nm(p.n,'þf')} opinberlega. Hann kann að meta það.`:`You defended ${p.n} in public. He appreciates it.`}}
 return {msg:is?'Þú lést málið kyrrt liggja.':'You let it slide.'}
};
// kynning á nýjum leikmanni (kallað þegar þú kaupir eða semur við leikmann)
G.mediaUnveil=(p,club,fee)=>{
 const num=(()=>{const used=new Set(G.squad(club.id).map(x=>x.num).filter(Boolean));for(const n of [9,10,7,11,8,6,14,17,19,20,21,22,23,27,29,33])if(!used.has(n))return n;return 30})();p.num=p.num||num;
 const pl={n:p.n,num:p.num,real:!!p.real,seed:p.id},cl={main:club.col[0],trim:club.col[1],short:club.short,name:club.name};
 const is=G.lang==='is',title=is?`${p.n} kynntur til leiks hjá ${club.name}`:`${p.n} unveiled at ${club.name}`;
 const body=is?`Nýi leikmaðurinn fær treyju númer ${p.num}. ${fee>0?`Kaupverðið er ${G.money(fee)}.`:'Hann kemur á frjálsri sölu.'}`+(p.real||p.age<18?'':' „Ég get ekki beðið eftir að byrja,“ segir hann.') // raunverulegir leikmenn fá aldrei tilbúin ummæli
  :`The new signing takes the number ${p.num} shirt. ${fee>0?`The fee is ${G.money(fee)}.`:'He arrives on a free transfer.'}`+(p.real||p.age<18?'':' "I cannot wait to get started," he says.');
 G.media({kind:'news',pic:'unveil',mgr:true,pl,club:cl,outlet:'Hliðarlínan',author:'Bjössi Blástur',role:is?'hlaðvarpsstjórnandi':'podcast host',title,body});
 G.inbox({type:'press',pic:'unveil',pl,club:cl,title,body});
};
G.mediaDaily=()=>{const s=S();if(G.weekday(s.day)===1){weekly();if(G.funnyWeekly)G.funnyWeekly();if(G.rivalWeekly)G.rivalWeekly()}checkLeak()};
})(globalThis.G=globalThis.G||{});
