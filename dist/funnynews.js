// Mikið af auka fyndnu efni fyrir fjölmiðlana. Allt frumsamið.
// {mgr} = þjálfarinn (þú), {player} = skáldaður leikmaður (aldrei raunverulegur), {club} = félagið.
// Nöfn eru alltaf höfð í nefnifalli (fremst í setningu) svo íslenskan beygist rétt.
(function(G){
'use strict';
const M=[];const add=(arr,pic,is,en,extra)=>arr.push({pic,is,en,...(extra||{})});

// --- Slúður um þjálfarann (þig) ---
const mgr=[];
add(mgr,'karaoke','{mgr} sást syngja „We Are the Champions“ á karókístað. Liðið er í níunda sæti.','{mgr} was spotted singing "We Are the Champions" at karaoke. The team is ninth.');
add(mgr,'hotdog','{mgr} pantaði sjö pylsur í einu á pylsuvagni og sagði að þetta væri „liðsfundur“. Hann borðaði þær allar sjálfur.','{mgr} ordered seven hot dogs at once and called it a "team meeting". He ate them all himself.');
add(mgr,'scooter','{mgr} mætti á æfingu á rafskútu í jakkafötum og bremsaði beint í varamannaskýlið.','{mgr} arrived at training on an e-scooter in a suit and braked straight into the dugout.');
add(mgr,'trampoline','{mgr} sást á trampólíngarði að æfa fagn fyrir næsta sigur. Starfsmaður segir að hann hafi verið þar í tvo tíma.','{mgr} was seen at a trampoline park rehearsing his next celebration. Staff say he stayed two hours.');
add(mgr,'bbq','{mgr} hélt grillveislu fyrir leikmennina og raðaði pylsunum í 4-4-2 á grillinu.','{mgr} threw a barbecue for the squad and arranged the sausages in a 4-4-2 on the grill.');
add(mgr,'sofa','{mgr} sofnaði í sófanum yfir eigin leik í endursýningu. Hann segist hafa „verið að greina með lokuð augu“.','{mgr} fell asleep on the sofa watching a replay of his own match. He says he was "analysing with his eyes closed".');
add(mgr,'dog','{mgr} hefur fengið sér hund og skírt hann Hápressa. Hundurinn neitar að elta neitt.','{mgr} has bought a dog and named it High Press. The dog refuses to chase anything.');
add(mgr,'shower','Nágrannar heyra {mgr} halda ræður í sturtunni á hverjum morgni. „Hann öskrar alltaf HALDA LÍNUNNI,“ segir einn.','Neighbours hear {mgr} giving team talks in the shower every morning. "He always shouts HOLD THE LINE," says one.');
add(mgr,'game','{mgr} sást í tölvuleikjaverslun að kaupa fótboltaleik. Afgreiðslumaðurinn segir að hann hafi spurt hvort hægt sé að „svindla á varnarleiknum“.','{mgr} was seen buying a football video game. The shop assistant says he asked if there was a cheat code for defending.');
add(mgr,'bus','{mgr} sofnaði í liðsrútunni og vaknaði á endastöð í öðru bæjarfélagi. Hann kom á æfingu með leigubíl.','{mgr} fell asleep on the team bus and woke up at the terminus in another town. He came to training by taxi.');
add(mgr,'date','{mgr} fór á stefnumót og spurði hvort hún vildi frekar spila þriggja eða fjögurra manna vörn. Hún fór heim eftir forréttinn.','{mgr} went on a date and asked whether she preferred a back three or a back four. She left after the starter.');
add(mgr,'dance','{mgr} vann danskeppni á árshátíð félagsins. Leikmennirnir segja að það sé í fyrsta sinn sem hann hreyfir mjaðmirnar.','{mgr} won the dance-off at the club party. The players say it was the first time they had seen him move his hips.');
add(mgr,'phone','{mgr} sendi óvart byrjunarliðið í fjölskylduspjallið. Amma hans svaraði: „Af hverju er enginn kantmaður?“','{mgr} accidentally sent the starting XI to the family group chat. His grandmother replied: "Why is there no winger?"');
add(mgr,'press','{mgr} gleymdi að slökkva á hljóðnemanum eftir blaðamannafund og heyrðist syngja í tíu mínútur.','{mgr} forgot to switch off his microphone after a press conference and was heard singing for ten minutes.');
add(mgr,'hottub','{mgr} sást í heita pottinum í sundlauginni að teikna leikkerfi með fingrinum í gufunni á glerinu.','{mgr} was seen in the hot tub at the pool drawing formations in the steam on the glass.');
add(mgr,'stadium','{mgr} sást einn á tómum vellinum klukkan tvö um nótt að æfa að benda reiðilega á dómarann.','{mgr} was seen alone in the empty stadium at 2am practising pointing angrily at the referee.');
add(mgr,'celebrate','{mgr} fagnaði marki á æfingu svo ákaft að hann tognaði í læri. Hann verður frá í viku.','{mgr} celebrated a goal in training so wildly that he pulled a hamstring. He is out for a week.');
add(mgr,'hotel','{mgr} læsti sig úti á hótelgangi á náttsloppnum á útileik. Fyrirliðinn þurfti að hleypa honum inn.','{mgr} locked himself out in the hotel corridor in his dressing gown on an away trip. The captain had to let him back in.');
add(mgr,'club','{mgr} reyndi að komast inn á skemmtistað með því að sýna dyraverðinum stöðutöfluna í símanum.','{mgr} tried to get into a nightclub by showing the bouncer the league table on his phone.');
add(mgr,'karaoke','{mgr} söng ballöðu í karókí, tileinkaða miðverðinum sínum. Miðvörðurinn fór heim.','{mgr} sang a power ballad at karaoke, dedicated to his centre-back. The centre-back went home.');
add(mgr,'hotdog','{mgr} sást rífast við máv um franskar kartöflur við höfnina. Mávurinn vann.','{mgr} was seen arguing with a seagull over chips by the harbour. The seagull won.');
add(mgr,'phone','{mgr} er sagður vera með 14 vekjaraklukkur stilltar á leikdögum. Hann mætti samt of seint.','{mgr} reportedly sets 14 alarms on matchdays. He was still late.');
add(mgr,'sofa','{mgr} hefur horft á sama 0–0 leikinn sex sinnum. Hann segist „alltaf finna eitthvað nýtt“.','{mgr} has watched the same 0–0 draw six times. He says he "always finds something new".');
add(mgr,'scooter','{mgr} var stöðvaður af lögreglunni fyrir að hjóla of hægt á rafskútu. Hann var að hugsa um uppstillinguna.','{mgr} was stopped by police for riding an e-scooter too slowly. He was thinking about the line-up.');
add(mgr,'bbq','{mgr} kveikti í grillinu á æfingasvæðinu. Slökkviliðið mætti og fékk sér pylsu.','{mgr} set the barbecue on fire at the training ground. The fire brigade came and had a sausage.');
add(mgr,'dance','{mgr} tók sporið á brúðkaupi frænku sinnar og togaði í nára. Hann stjórnar næsta leik sitjandi.','{mgr} hit the dance floor at his cousin’s wedding and strained his groin. He will manage the next game sitting down.');
add(mgr,'date','{mgr} mætti á stefnumót með taktíktöflu „ef samræðurnar myndu dragast“.','{mgr} brought a tactics board on a date "in case the conversation dragged".');
add(mgr,'press','{mgr} kallaði blaðamann óvart „dómari“ á blaðamannafundi og baðst svo afsökunar þrisvar.','{mgr} accidentally called a journalist "ref" at a press conference and apologised three times.');
add(mgr,'trampoline','{mgr} prófaði nýja æfingu: skallaeinvígi á trampólíni. Þrír leikmenn eru lítillega marðir.','{mgr} tried a new drill: heading duels on a trampoline. Three players are slightly bruised.');
add(mgr,'dog','{mgr} á hund sem hefur étið þrjár taktíktöflur. Heimildir segja að hundurinn sé ósammála leikkerfinu.','The dog belonging to {mgr} has eaten three tactics boards. Sources say it disagrees with the formation.');
add(mgr,'game','{mgr} tapaði fyrir tíu ára frænda sínum í fótboltaleik í tölvunni og neitaði að taka í höndina á honum.','{mgr} lost to his ten-year-old nephew at a football video game and refused to shake hands.');
add(mgr,'shower','{mgr} hefur ekki rakað sig síðan liðið vann síðast. Skeggið er orðið áhyggjuefni.','{mgr} has not shaved since the team last won. The beard is becoming a concern.');
add(mgr,'stadium','{mgr} málaði sjálfur hliðarlínuna á æfingasvæðinu. Hún er skökk.','{mgr} painted the touchline at the training ground himself. It is crooked.');
add(mgr,'bus','{mgr} stjórnaði fjöldasöng í liðsrútunni í fjóra tíma. Bílstjórinn hefur sagt upp.','{mgr} led a four-hour sing-along on the team bus. The driver has resigned.');
add(mgr,'celebrate','{mgr} fagnaði jafntefli með því að renna sér á hnjánum. Buxurnar lifðu það ekki af.','{mgr} celebrated a draw with a knee slide. His trousers did not survive.');
add(mgr,'hotel','{mgr} pantaði herbergisþjónustu klukkan fjögur um nótt: einn hafragraut og töflupenna.','{mgr} ordered room service at 4am: one porridge and a whiteboard marker.');

// --- Almennt slúður vikunnar ---
const gos=[];
add(gos,'misc','Heimildir herma að {mgr} hafi skírt plönturnar á skrifstofunni eftir varamönnunum. Þær fá meira vatn en leikmennirnir fá mínútur.','Sources say {mgr} has named the office plants after his substitutes. They get more water than the subs get minutes.');
add(gos,'misc','{mgr} á að hafa beðið kaffivélina á æfingasvæðinu um að „pressa ofar“.','{mgr} reportedly asked the training-ground coffee machine to "press higher".');
add(gos,'misc','Orðrómur: {mgr} er búinn að læra allar rangstöðureglurnar utan að. Dómararnir eru sagðir stressaðir.','Rumour: {mgr} has learned the entire offside law by heart. Referees are said to be nervous.');
add(gos,'misc','{mgr} sást mæla grasið á vellinum með reglustiku. „Það var 2 mm of langt,“ segir vallarstjórinn þreyttur.','{mgr} was seen measuring the grass with a ruler. "It was 2 mm too long," says the weary groundsman.');
add(gos,'misc','{mgr} er sagður tala við boltann fyrir leiki. Boltinn hefur ekki svarað enn.','{mgr} is said to talk to the ball before matches. The ball has not replied yet.');
add(gos,'misc','Heimildir segja að {mgr} sé með sérstakan hatt fyrir útileiki og annan fyrir heimaleiki. Báðir eru eins.','Sources say {mgr} has one hat for away games and another for home games. They are identical.');
add(gos,'misc','{mgr} hefur bannað orðið „jafntefli“ í klefanum. Leikmenn eiga nú að segja „deilt stig“.','{mgr} has banned the word "draw" in the dressing room. Players must now say "shared point".');
add(gos,'misc','{mgr} lét setja upp stóran spegil í klefanum svo leikmenn gætu „horft í augun á vandamálinu“.','{mgr} installed a big mirror in the dressing room so players can "look the problem in the eye".');
add(gos,'misc','Starfsmaður í mötuneytinu segir að {mgr} borði alltaf grautinn sinn í formi leikkerfis.','A canteen worker says {mgr} always eats his porridge in the shape of a formation.');
add(gos,'misc','{mgr} er sagður hafa reynt að semja við markaðsdeildina um að selja „hápressukrem“ í búðinni.','{mgr} reportedly tried to get the marketing department to sell "high-press cream" in the club shop.');
add(gos,'misc','{mgr} gleymdi lyklunum að skrifstofunni og hélt liðsfund á bílastæðinu. Það var hagl.','{mgr} forgot his office keys and held the team meeting in the car park. It was hailing.');
add(gos,'misc','Orðrómur: {mgr} á sérstaka bók þar sem hann skrifar niður allar rangar ákvarðanir dómara. Hún er í þremur bindum.','Rumour: {mgr} keeps a book of every wrong refereeing decision. It is in three volumes.');
add(gos,'misc','{mgr} hefur ráðið jógakennara fyrir liðið. Markvörðurinn festist í einni stellingunni.','{mgr} has hired a yoga teacher for the squad. The goalkeeper got stuck in one of the poses.');
add(gos,'misc','{mgr} á að hafa haldið ræðu fyrir varamennina sem tók lengri tíma en leikurinn.','{mgr} reportedly gave the substitutes a team talk that lasted longer than the match.');
add(gos,'misc','{mgr} hefur keypt sér skrefamæli. Hann gekk 23.000 skref á hliðarlínunni í síðasta leik.','{mgr} has bought a step counter. He walked 23,000 steps on the touchline in the last match.');
add(gos,'misc','{player} sást kaupa tíu pakka af tyggjói fyrir leik. Hann segir að tyggjóið „hjálpi sendingunum“.','{player} was seen buying ten packs of chewing gum before a match. He says it "helps his passing".');
add(gos,'misc','{player} er byrjaður með hlaðvarp um sjálfan sig. Hlustendur: þrír, þar af mamma hans tvisvar.','{player} has started a podcast about himself. Listeners: three, two of them his mum.');
add(gos,'misc','{player} reyndi að taka hjólhestaspyrnu í keilu. Keilusalurinn hefur beðið hann að koma ekki aftur.','{player} tried an overhead kick at the bowling alley. He has been asked not to return.');
add(gos,'misc','{player} fékk sér húðflúr af eigin andliti á handlegginn. Það líkist meira markverði andstæðinganna.','{player} got a tattoo of his own face on his arm. It looks more like the opposition keeper.');
add(gos,'misc','{player} hefur sett upp hárgreiðslustofu í klefanum. Þrír liðsfélagar eru með eins klippingu og sjá eftir því.','{player} has opened a barber shop in the dressing room. Three team-mates have the same haircut and regret it.');
add(gos,'misc','{player} villtist í verslunarmiðstöð og fannst sofandi í rúmadeildinni.','{player} got lost in a shopping centre and was found asleep in the bed department.');
add(gos,'misc','{player} segist geta haldið bolta á lofti í heilan klukkutíma. Hann hefur aldrei náð meira en 14 sinnum á æfingu.','{player} claims he can keep the ball up for an hour. He has never managed more than 14 in training.');
add(gos,'misc','{player} fór í prufu fyrir raunveruleikaþátt. Hann komst ekki áfram eftir að hafa talað um innköst í tíu mínútur.','{player} auditioned for a reality show. He was cut after talking about throw-ins for ten minutes.');
add(gos,'misc','{player} keypti sér gullhúðaða takkaskó. Þeir eru tveimur númerum of litlir.','{player} bought gold-plated boots. They are two sizes too small.');
add(gos,'misc','{player} er sagður æfa fögn í speglinum í klukkutíma á dag. Hann hefur skorað eitt mark á tímabilinu.','{player} reportedly practises celebrations in the mirror for an hour a day. He has scored once this season.');
add(gos,'misc','{player} reyndi að elda fyrir liðið og kveikti á brunaboðanum tvisvar. Liðið borðaði pizzu.','{player} tried to cook for the team and set off the fire alarm twice. They had pizza.');
add(gos,'misc','{player} hélt að hann væri í byrjunarliðinu og hitaði upp í 20 mínútur. Hann var ekki einu sinni í hópnum.','{player} thought he was starting and warmed up for 20 minutes. He was not even in the squad.');
add(gos,'misc','{player} mætti í brúðkaup í keppnistreyjunni. „Hún var hreinust,“ útskýrir hann.','{player} wore his match shirt to a wedding. "It was the cleanest thing I had," he explains.');
add(gos,'misc','{player} er að læra á fiðlu. Nágrannarnir eru farnir að halda með andstæðingunum.','{player} is learning the violin. His neighbours have started supporting the opposition.');
add(gos,'misc','{player} pantaði óvart 40 pizzur í stað fjögurra. Unglingaliðið fékk veislu.','{player} accidentally ordered 40 pizzas instead of four. The youth team had a feast.');

// --- Furðufréttir úr deildinni (titill: félagið) ---
const odd=[];
add(odd,'misc','Félagið hefur boðið upp á heitt kakó í hálfleik í 40 ár. Í ár gleymdist að kaupa kakó. Stuðningsmenn fengu heitt vatn og hrósuðu því samt.','The club has served hot chocolate at half time for 40 years. This year someone forgot to buy cocoa. Fans got hot water and praised it anyway.');
add(odd,'misc','Nýja lukkudýrið, risastór lundi, sást ekki í fyrri hálfleik. Hann hafði festst í hringhurð.','The new mascot, a giant puffin, was missing in the first half. He was stuck in a revolving door.');
add(odd,'misc','Vallarþulurinn kynnti varamann sem „leikmann númer 12, ég held hann heiti Siggi“. Hann heitir Jón.','The stadium announcer introduced a substitute as "number 12, I think he’s called Siggi". He is called Jón.');
add(odd,'misc','Félagið ætlaði að skjóta flugeldum fyrir leik en gleymdi að taka tillit til vindsins. Stúkan fékk smá sýningu.','The club planned pre-match fireworks but forgot about the wind. The stand got a closer show than expected.');
add(odd,'misc','Félagið seldi óvart allar treyjur í XXS. Í búðinni eru nú aðeins til treyjur fyrir hunda.','The club accidentally ordered only XXS shirts. The shop now only has shirts for dogs.');
add(odd,'misc','Markverðirnir hjá félaginu eru tvíburar og þjálfarinn hefur skipt þeim óvart inn fyrir hvorn annan þrisvar.','The club’s goalkeepers are twins and the manager has accidentally substituted them for each other three times.');
add(odd,'misc','Stuðningsmannasveitin æfði nýtt lag í allan vetur. Á fyrsta leik kom í ljós að allir kunnu mismunandi texta.','The supporters’ group rehearsed a new chant all winter. At the first match it turned out everyone had learned different words.');
add(odd,'misc','Vallarstjórinn sló grasið í stjörnumynstur. Leikmenn segjast hafa orðið bílveikir af því að horfa niður.','The groundsman mowed the pitch in a star pattern. Players say they felt seasick looking down.');
add(odd,'misc','Félagið fékk nýja stigatöflu að gjöf. Hún sýnir aðeins einn tölustaf, sem hefur ekki verið vandamál enn.','The club received a new scoreboard. It only shows one digit, which has not been a problem yet.');
add(odd,'misc','Ein stúkan var máluð í rangum lit. Stuðningsmenn mótherjanna sátu þar og héldu að þeir væru á heimavelli.','One stand was painted the wrong colour. Away fans sat there thinking it was their home end.');
add(odd,'misc','Búningastjórinn pakkaði óvart fótboltaskóm fyrir yngri flokkana í útileikinn. Liðið spilaði á tánum.','The kit man packed the youth team’s boots for the away game. The players played on tiptoe.');
add(odd,'misc','Félagið hélt opna æfingu fyrir stuðningsmenn. Einn stuðningsmaður skoraði hjá aðalmarkverðinum og er kominn á reynslu.','The club held an open training session. One fan scored past the first-choice keeper and is now on trial.');
add(odd,'misc','Hljóðkerfið á vellinum spilaði óvart jólalög allan fyrri hálfleik í ágúst.','The stadium sound system accidentally played Christmas songs for the whole first half in August.');
add(odd,'misc','Hornfánarnir á vellinum fuku allir á sama tíma. Þeir fundust í garði við næstu götu.','All four corner flags blew away at once. They were found in a garden on the next street.');
add(odd,'misc','Kaffisalan seldi upp úr kleinum fyrir hálfleik. Stjórnin hefur boðað til neyðarfundar.','The kiosk sold out of doughnuts before half time. The board has called an emergency meeting.');
add(odd,'misc','Einn stuðningsmaður hefur setið í sama sætinu í 52 ár. Í ár var búið að selja það. Hann fékk sæti á bekknum hjá liðinu.','A fan has sat in the same seat for 52 years. This year it was sold. He was given a seat on the bench.');
add(odd,'misc','Myndatökumaðurinn sem tekur upp leikina fyrir félagið myndaði óvart máv í heilar fimm mínútur. Myndbandið er vinsælla en mörkin.','The club’s cameraman accidentally filmed a seagull for five whole minutes. The clip is more popular than the goals.');
add(odd,'misc','Dómari leiksins var með alveg eins búning og heimaliðið. Hann fékk tvær sendingar áður en einhver tók eftir því.','The referee wore the same colour as the home team. He received two passes before anyone noticed.');
add(odd,'misc','Félagið auglýsti eftir nýjum vallarþul. Umsækjandinn sem fékk starfið er hálfheyrnarlaus en með frábæra rödd.','The club advertised for a new announcer. The successful candidate is partly deaf but has a wonderful voice.');
add(odd,'misc','Félagið prófaði að spila tónlist eftir hvert innkast. Leikurinn tók þrjá tíma.','The club tried playing music after every throw-in. The match took three hours.');
add(odd,'misc','Liðið fór í hópefli í skemmtigarð. Fyrirliðinn er enn hræddur við rússíbanann og neitar að ræða það.','The team went team-building at a theme park. The captain is still scared of the rollercoaster and refuses to talk about it.');
add(odd,'misc','Vindurinn var svo mikill að markspyrna fór aftur fyrir markvörðinn og í horn. Áhorfendur klöppuðu fyrir vindinum.','The wind was so strong a goal kick blew back behind the keeper for a corner. The crowd applauded the wind.');
add(odd,'misc','Félagið bauð upp á „ókeypis pylsu fyrir hvert mark“. Leikurinn endaði 0–0 og fólk er reitt.','The club offered "a free hot dog for every goal". The match ended 0–0 and people are angry.');
add(odd,'misc','Liðsmyndin í ár var tekin án markvarðarins. Hann var að sækja sér kaffi.','This year’s team photo was taken without the goalkeeper. He was getting a coffee.');
add(odd,'misc','Stuðningsmenn söfnuðu fyrir risafána. Hann var svo stór að það þurfti að fresta leiknum um tíu mínútur til að brjóta hann saman.','Fans crowdfunded a giant flag. It was so big the match was delayed ten minutes while it was folded.');

// --- Brandarar (frumsamdir) ---
const jok=[];
add(jok,'misc','Af hverju fór vörnin okkar í bankann? Hún þurfti að læra að halda einhverju.','Why did our defence go to the bank? To learn how to hold on to something.');
add(jok,'misc','Markvörðurinn okkar er eins og góður regnhlíf: virkar fínt þangað til það fer að rigna.','Our keeper is like a cheap umbrella: works fine until it starts raining.');
add(jok,'misc','Af hverju eru varnarmennirnir okkar alltaf í góðu skapi? Þeir sleppa öllu.','Why are our defenders always so relaxed? They let everything go.');
add(jok,'misc','Framherjinn okkar hitti loksins markið. Hann var að leggja bílnum.','Our striker finally hit the target. He was parking his car.');
add(jok,'misc','Hvað á miðjumaðurinn okkar sameiginlegt með leigubíl? Hann fer bara þangað sem honum er sagt og rukkar allt of mikið.','What does our midfielder have in common with a taxi? He only goes where he is told and charges far too much.');
add(jok,'misc','Dómarinn fór til augnlæknis. Augnlæknirinn sagði: „Ég sé ekkert að.“ Dómarinn: „Velkominn í klúbbinn.“','The referee went to the optician. The optician said: "I can’t see anything wrong." Referee: "Welcome to the club."');
add(jok,'misc','Liðið okkar er svo lélegt í föstum leikatriðum að við erum farnir að óska eftir lausum leikatriðum.','We are so bad at set pieces that we have started asking for loose pieces.');
add(jok,'misc','Hvað kallarðu tíu leikmenn í röð fyrir framan markið? Varnarvegg. Hvað kallarðu einn? Okkar vörn.','What do you call ten players in a line in front of goal? A wall. What do you call one? Our defence.');
add(jok,'misc','Af hverju kemur kantmaðurinn okkar alltaf of seint? Hann tekur alltaf lengri leiðina, upp kantinn.','Why is our winger always late? He always takes the long way round, down the wing.');
add(jok,'misc','Þjálfarinn bað um meiri ástríðu. Varamennirnir byrjuðu að syngja.','The manager asked for more passion. The subs started singing.');
add(jok,'misc','Af hverju borðar markvörðurinn aldrei súpu? Hann missir hana alltaf.','Why does our keeper never eat soup? He always drops it.');
add(jok,'misc','Stjórnin lofaði nýjum leikmönnum í janúar. Það komu tveir nýir sláttuvélar.','The board promised new signings in January. Two new lawnmowers arrived.');
add(jok,'misc','Af hverju er fyrirliðinn okkar svona góður í golfi? Hann hefur aldrei hitt markið í fótbolta, svo hann skipti um holu.','Why is our captain good at golf? He never hit the target in football, so he switched to a hole.');
add(jok,'misc','Sálfræðingur liðsins hætti. Hann sagði að vörnin væri með of mörg göt til að hann gæti fyllt í þau.','The team psychologist quit. He said the defence had too many holes for him to fill.');
add(jok,'misc','Þjálfarinn sagði okkur að spila hraðar. Við töpuðum fyrr.','The manager told us to play faster. We lost sooner.');
add(jok,'misc','Hvernig veistu að það er sumar á Íslandi? Rigningin er hlýrri.','How do you know it is summer in Iceland? The rain is warmer.');
add(jok,'misc','Af hverju tók varnarmaðurinn með sér blýant á völlinn? Til að strika yfir mörkin sem hann gaf.','Why did the defender bring a pencil? To cross off the goals he gave away.');
add(jok,'misc','Við fengum nýjan sóknarþjálfara. Fyrsta æfingin hans var að finna markið á korti.','We hired a new attacking coach. His first session was finding the goal on a map.');

// --- Hlaðvarpið hjá Bjössa Blæstri (skálduð persóna, alltaf í stuði) ---
const pod=[];
add(pod,'press','HEYRÐU! Ég segi það og skrifa það: {club} fer upp í ár. Ég sagði það líka í fyrra. Og hitt í fyrra. En núna er ég VISS.','LISTEN! I’m saying it and I’m writing it down: {club} go up this year. I said that last year too. And the year before. But NOW I’m SURE.');
add(pod,'press','Ég fékk símtal frá manni sem þekkir mann sem sá {mgr} kaupa nýja skó. Hvað þýðir það? Það þýðir STÓRAR breytingar, gott fólk.','I got a call from a guy who knows a guy who saw {mgr} buy new shoes. What does that mean? It means BIG changes, people.');
add(pod,'press','Þetta er bara rugl. Algjört rugl. Ég er búinn að horfa á þennan leik þrisvar og ég skil ekki enn hvað gerðist. Sem er gott, það er það sem við elskum.','This is madness. Total madness. I’ve watched that game three times and I still don’t understand what happened. Which is great, that’s what we love.');
add(pod,'press','Ég hef heimildir, og þær eru mjög góðar heimildir, að einhver í deildinni ætli að kaupa einhvern. Meira get ég ekki sagt. Meira VEIT ég ekki.','I have sources, very good sources, that someone in this league is going to sign someone. I can’t say more. I don’t KNOW more.');
add(pod,'press','Topp þrír markverðir deildarinnar? Einn, sá sem varði í síðustu viku. Tveir, sá sem varði ekki en var með flotta hanska. Þrír, mamma mín.','Top three keepers in the league? One, the guy who saved it last week. Two, the guy who didn’t but had great gloves. Three, my mum.');
add(pod,'press','{club} er með besta lukkudýr landsins. Ég mun ekki ræða þetta frekar. Þetta er staðreynd.','{club} have the best mascot in the country. I will not discuss this further. It is a fact.');
add(pod,'press','Gott fólk, ég er hættur að spá. Það gengur aldrei upp. … En ef ég spái samt: {club} vinnur 3–1, öruggt.','People, I’ve stopped making predictions. They never work. … But if I did: 3–1 to {club}, guaranteed.');
add(pod,'press','Ég ætla að segja eitt og svo ætla ég að þegja. … Nei, ég ætla að segja þrennt. {mgr} þarf að fara að treysta ungu strákunum, hætta að breyta liðinu og kaupa sér nýjan jakka.','I’ll say one thing and then shut up. … No, three things. {mgr} needs to trust the youngsters, stop changing the team, and buy a new jacket.');
add(pod,'press','Hlustandi sendi okkur skilaboð og spurði hvort ég hafi einhvern tímann haft rétt fyrir mér. Svarið er já. Einu sinni. 2009. Ég man ekki hvað það var.','A listener asked if I’ve ever been right. The answer is yes. Once. 2009. I can’t remember what it was.');
add(pod,'press','Þessi deild er sú besta í heimi. Ég skal rökstyðja það: hvar annars staðar fýkur boltinn aftur fyrir markvörðinn í markspyrnu? HVERGI.','This is the best league in the world. Here’s my argument: where else does a goal kick blow back behind the keeper? NOWHERE.');
add(pod,'press','Ég var á vellinum um helgina og ég segi ykkur það, stemningin var GEÐVEIK. Það voru 214 manns. Ég taldi.','I was at the ground at the weekend and I tell you, the atmosphere was INSANE. There were 214 people. I counted.');
add(pod,'press','Lið vikunnar hjá mér: ellefu leikmenn, einn þjálfari og vallarstjórinn, því grasið var í heimsklassa.','My team of the week: eleven players, one manager, and the groundsman, because the grass was world class.');
add(pod,'press','Ég er búinn að skoða tölfræðina. Ég skildi hana ekki. En tilfinningin segir mér að {club} sé á uppleið.','I’ve looked at the stats. I didn’t understand them. But my gut says {club} are on the up.');
add(pod,'press','Fólk spyr mig hvort ég sé hlutdrægur. Já. Algjörlega. Næsta spurning.','People ask if I’m biased. Yes. Completely. Next question.');
add(pod,'press','Stóra spurningin í þættinum í dag: er hægt að vinna deildina með fimm varnarmönnum og engum framherja? Svar: nei. Takk fyrir að hlusta.','Big question on today’s show: can you win the league with five defenders and no striker? Answer: no. Thanks for listening.');
add(pod,'press','{mgr} er annaðhvort snillingur eða algjör sveppur. Ég veit ekki hvort. Þess vegna er þetta svona skemmtilegt.','{mgr} is either a genius or a complete mushroom. I don’t know which. That’s why this is so much fun.');
add(pod,'press','Ég ætla að koma með heita skoðun: hornspyrnur eru ofmetnar. Ég ætla að koma með enn heitari: innköst eru vanmetin. Takk, ég veit, ég er að breyta leiknum.','Hot take: corners are overrated. Hotter take: throw-ins are underrated. I know, I’m changing the game.');
add(pod,'press','{club} spilaði um helgina og ég var með gæsahúð allan tímann. Það gæti líka hafa verið kuldinn.','I watched {club} at the weekend and had goosebumps the whole time. Might have been the cold.');
add(pod,'press','Sérfræðingur í setti sagði mér að ég vissi ekkert um fótbolta. Ég sagði honum að það væri rangt. Ég veit EITTHVAÐ.','A studio pundit told me I know nothing about football. I told him that’s wrong. I know SOMETHING.');
add(pod,'press','Ég lofa því hér í beinni: ef {club} vinnur næsta leik, mæti ég í treyjunni í vinnuna í heila viku. Ef ekki, þá … mæti ég samt í henni.','I promise live on air: if {club} win the next game I’ll wear the shirt to work for a week. If not… I’ll wear it anyway.');

G.MORE={mgrClub:mgr,gossip:gos,odd,jokes:jok,pod};

// --- Makar og tengdafólk (alltaf ónafngreindir leikmenn) ---
const wag=[];
add(wag,'phone','Eiginkona eins leikmanns liðsins er sögð öskureið út í þjálfarann fyrir að banna leikmönnum að sofa heima nóttina fyrir leiki. „Ég giftist manninum, ekki liðshótelinu,“ skrifaði hún á samfélagsmiðla.','The wife of one of the players is said to be furious with the manager for making the squad sleep at the team hotel before games. "I married him, not the hotel," she posted.');
add(wag,'stadium','Kærasta eins leikmanns mætti á æfingu með skilti: „SKILAÐU HONUM FYRIR KVÖLDMAT“.','A player’s girlfriend turned up at training with a sign: "RETURN HIM BY DINNER".');
add(wag,'sofa','Eiginkona markvarðarins segist hafa fengið nóg: hann ver öll skot en hittir aldrei í þvottakörfuna með sokkana.','The keeper’s wife says she has had enough: he saves everything but never gets his socks in the laundry basket.');
add(wag,'phone','Kærasta kantmannsins hefur bannað honum að ræða rangstöðu við matarborðið. Hann hefur ekki sagt orð í þrjá daga.','The winger’s girlfriend has banned offside talk at the dinner table. He has not said a word in three days.');
add(wag,'press','Eiginkona eins leikmanns sendi félaginu reikning fyrir „tilfinningalegt tjón“ eftir að maðurinn hennar sat á bekknum á brúðkaupsafmælinu þeirra.','A player’s wife sent the club an invoice for "emotional damage" after her husband was benched on their wedding anniversary.');
add(wag,'phone','Tengdamóðir eins leikmanns hefur hringt fimm sinnum í félagið til að kvarta yfir að hann sé ekki í byrjunarliðinu. Hún hefur aldrei séð leik.','A player’s mother-in-law has phoned the club five times to complain he is not starting. She has never watched a match.');
add(wag,'stadium','Kærasta eins leikmanns sást í stúkunni með stærra skilti en stuðningsmannasveitin: „ÉG ELDA BETUR EN ÞJÁLFARINN STILLIR UPP“.','A player’s girlfriend had a bigger banner than the ultras: "I COOK BETTER THAN THE MANAGER PICKS TEAMS".');
add(wag,'sofa','Eiginkona eins varnarmanns segir að hann tækli koddann í svefni. Hún sefur nú í gestaherberginu.','A defender’s wife says he slide-tackles the pillow in his sleep. She now sleeps in the spare room.');
add(wag,'phone','Kærasta eins leikmanns frétti af félagaskiptum hans á undan honum sjálfum. Hún var búin að pakka þegar hann kom heim.','A player’s girlfriend heard about his transfer before he did. She had already packed when he got home.');
add(wag,'sofa','Eiginkona eins leikmanns skipti um lykilorð á sjónvarpinu svo hann gæti ekki horft á fleiri leiki. Hann horfir nú í gegnum glugga nágrannans.','A player’s wife changed the TV password so he could not watch more football. He now watches through the neighbour’s window.');
add(wag,'stadium','Unnusta eins leikmanns vill gifta sig á heimavellinum á leikdegi. Þjálfarinn hefur boðist til að vera svaramaður ef athöfnin klárast fyrir upphitun.','A player’s fiancée wants to get married at the stadium on matchday. The manager has offered to be best man if it finishes before the warm-up.');
add(wag,'karaoke','Makar leikmanna hafa stofnað hóp sem kallar sig „Varamannabekkinn“. Þau hittast og syngja karókí á meðan leikirnir eru.','The players’ partners have formed a group called "The Bench". They do karaoke while the matches are on.');
add(wag,'celebrate','Kærasta framherjans segir að hann fagni öllu eins og marki: þegar pizzan kemur, þegar strætóinn kemur og þegar hann finnur fjarstýringuna.','The striker’s girlfriend says he celebrates everything like a goal: the pizza arriving, the bus arriving, finding the remote.');
add(wag,'stadium','Eiginkona eins leikmanns reyndi að sannfæra dómarann í hálfleik um að maðurinn hennar hefði ekki brotið af sér. Spjaldið stóð.','A player’s wife tried to convince the referee at half time that her husband had not fouled anyone. The card stood.');
add(wag,'stadium','Kærasta eins leikmanns hefur verið beðin að lækka róminn í stúkunni eftir að hafa öskrað „SKJÓTTU!“ í hvert sinn sem hann fékk boltann, líka í eigin vítateig.','A player’s girlfriend has been asked to keep it down after shouting "SHOOT!" every time he got the ball, including in his own box.');
add(wag,'sofa','Eiginkona markvarðarins hefur bannað honum að grípa hluti heima eftir að hann stökk á eftir fjarstýringunni yfir sófaborðið.','The keeper’s wife has banned him from catching things at home after he dived across the coffee table for the remote.');
add(wag,'press','Kærasta eins leikmanns sendi þjálfaranum lista: „Tíu leiðir til að nota manninn minn betur“. Liður eitt: láta hann spila.','A player’s girlfriend sent the manager a list: "Ten ways to use my boyfriend better". Number one: play him.');
add(wag,'shower','Eiginkona eins leikmanns segir að hann hafi talað upp úr svefni alla nóttina fyrir síðasta leik: „Pressa! Pressa! Pressa!“','A player’s wife says he talked in his sleep all night before the last game: "Press! Press! Press!"');
add(wag,'stadium','Tengdafaðir eins leikmanns mætir á alla leiki með flautu og dæmir sjálfur úr stúkunni. Hann er sagður strangari en dómarinn.','A player’s father-in-law brings a whistle to every match and referees from the stand. He is said to be stricter than the real ref.');
add(wag,'date','Eiginkona eins leikmanns segir að hann hafi bókað brúðkaupsferðina eftir leikjadagskránni. Þau gistu á þremur útivöllum.','A player’s wife says he planned their honeymoon around the fixture list. They stayed near three away grounds.');

// --- Ríginn og samfélagsmiðlar félaga ---
const rival=[];
add(rival,'phone','Samfélagsmiðlastjóri félagsins birti mynd af tómri bikarahillu erkifjendanna. Erkifjendurnir svöruðu með mynd af tómri stúku. Umræðan stendur enn.','The club’s social media admin posted a photo of their rivals’ empty trophy cabinet. The rivals replied with a photo of an empty stand. It is still going.');
add(rival,'signing','Félagið kynnti nýjan leikmann með myndbandi þar sem hann stígur út úr ísskáp. Enginn veit af hverju.','The club announced a new signing with a video of him stepping out of a fridge. Nobody knows why.');
add(rival,'stadium','Félagið lofaði nýjum velli „innan tveggja ára“ fyrir fimmtán árum. Skóflustungan er sögð „í skoðun“.','The club promised a new stadium "within two years", fifteen years ago. The first spade is said to be "under review".');
add(rival,'press','Erkifjendurnir sendu félaginu blómvönd eftir tapið um helgina. Á kortinu stóð „Innilegar samúðarkveðjur“.','The rivals sent the club a bouquet after the weekend defeat. The card read "Deepest sympathies".');
add(rival,'signing','Félagið kynnti nýjan búning. Hann er nákvæmlega eins og sá gamli, nema dýrari.','The club unveiled a new kit. It is exactly the same as the old one, just more expensive.');
add(rival,'stadium','Leikmaður félagsins fékk rautt spjald fyrir að fara í úlpu af varamannabekknum á 80. mínútu vegna kulda. Stuðningsmenn söfnuðu fyrir sektinni á tveimur tímum.','A player was sent off for putting on a bench coat in the 80th minute because of the cold. Fans raised the money for his fine in two hours.');
add(rival,'signing','Félagið tilkynnti „Hann er kominn!“ með mynd af takkaskóm. Það reyndist vera nýr vallarstjóri.','The club posted "He’s here!" with a picture of boots. It turned out to be the new groundsman.');
add(rival,'stadium','Stuðningsmenn erkifjendanna keyptu auglýsingaskilti við heimavöll félagsins. Á því stendur bara „Til hamingju með miðja deild“.','Rival fans bought a billboard outside the club’s ground. It just says "Congratulations on mid-table".');
add(rival,'stadium','Félagið setti upp risaskjá fyrir „sjónvarpsupplifun“. Hann sýndi veðurfréttirnar allan leikinn.','The club installed a giant screen for "a TV experience". It showed the weather forecast for the whole match.');
add(rival,'phone','Félagið og erkifjendurnir rifust í heila viku á netinu um hvort liðið ætti betri pylsur. Óháð dómnefnd úrskurðaði jafntefli.','The club and its rivals argued online for a week about whose hot dogs were better. An independent panel called it a draw.');

// --- Furðuleg félagaskipti (skáldað eða ónafngreint) ---
const tr=[];
add(tr,'signing','Félagið keypti leikmann eftir að hafa séð hann í myndbandi á netinu. Í ljós kom að myndbandið var úr tölvuleik.','The club signed a player after watching a video online. It turned out the clip was from a video game.');
add(tr,'signing','Félagið fékk leikmann að láni í skiptum fyrir tvær sláttuvélar og árskort.','The club took a player on loan in exchange for two lawnmowers and a season ticket.');
add(tr,'signing','Nýr leikmaður félagsins mætti í læknisskoðun í röngu íþróttahúsi og skrifaði næstum undir hjá handboltaliðinu.','A new signing turned up for his medical at the wrong sports hall and nearly signed for the handball team.');
add(tr,'sad','Dýrasti leikmaður í sögu félagsins hefur spilað 14 mínútur og er nú lánaður út í fimmta sinn.','The most expensive signing in the club’s history has played 14 minutes and is now out on loan for the fifth time.');
add(tr,'signing','Nýr leikmaður félagsins vildi þriggja ára samning, eigið bílastæði og að fá að ráða tónlistinni í klefanum. Tónlistin tók lengst að semja um.','A new signing wanted a three-year deal, his own parking space and control of the dressing-room music. The music took longest to agree.');
add(tr,'phone','Umboðsmaður bauð félaginu „næstu stórstjörnu Evrópu“. Það var frændi hans, 34 ára.','An agent offered the club "Europe’s next superstar". It was his 34-year-old cousin.');
add(tr,'press','Félagið sagðist vera „í viðræðum við nokkra leikmenn“. Það reyndist vera venjulegur starfsmannafundur.','The club said it was "in talks with several players". It turned out to be a normal staff meeting.');
add(tr,'press','Nýr leikmaður kynnti sig sem „besta leikmann deildarinnar“ á fyrsta blaðamannafundinum. Hann hefur ekki enn spilað leik.','A new signing introduced himself as "the best player in the league" at his first press conference. He has yet to play.');
Object.assign(G.MORE,{wag,rival,tr});

// velur úr lista án þess að endurtaka það sem kom nýlega
G.pickFresh=(key,arr,rand=G.rand)=>{
 const s=G.S||{};s.seenM=s.seenM||{};const seen=s.seenM[key]||(s.seenM[key]=[]);
 const id=x=>(x.en||x.is||'').slice(0,30);
 const keep=Math.max(0,Math.min(arr.length-1,Math.floor(arr.length*.8)));
 let cand=arr.filter(x=>!seen.includes(id(x)));if(!cand.length)cand=arr;
 const it=cand[Math.floor(rand()*cand.length)];seen.push(id(it));while(seen.length>keep)seen.shift();return it;
};
})(globalThis.G);
