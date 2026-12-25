// morefun.js — Meira fyndið efni (allt frumsamið, allar persónur skáldaðar).
// Hleðst á eftir matchui.js. Bætir við G.MORE (slúður, furðufréttir, makar, rígur, félagaskipti,
// brandarar, hlaðvarp), fleiri línum fyrir Geira Gjallarhorn og Sigga Súpu, spurningum á
// blaðamannafundum sem tengjast stöðu liðsins og „utan dagskrár“-ummælum aðstoðarþjálfarans.
// Engar frumskrár eru snertar: allt fer í gegnum G (G.MORE, G.commentary, G.pressFor/pressAnswer, G.matchAnalysis).
// {mgr} = þjálfarinn (þú), {player} = skáldaður leikmaður (aldrei raunverulegur), {club}/{opp} = félög.
// Nöfn standa alltaf í nefnifalli svo íslenskan beygist rétt.
(function(G){
'use strict';
if(!G)return;
const is=()=>G.lang==='is',Lx=o=>(is()?o.is:o.en);
const fill=(s,v)=>G.isFix(G.fill(s,v));
const hash=str=>{let h=2166136261;for(const ch of String(str))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0};
const add=(arr,pic,isT,en)=>arr.push({pic,is:isT,en});

// =====================================================================
// 1) Fréttir og slúður (G.MORE)
// =====================================================================
G.MORE=G.MORE||{};
for(const k of ['mgrClub','gossip','odd','jokes','pod','wag','rival','tr'])G.MORE[k]=G.MORE[k]||[];
const M=G.MORE;

// --- Slúður um leikmenn liðsins (skáldaða) og þjálfarann: fer í vikulega slúðurpakkann ---
const gos=M.gossip;
add(gos,'hotdog','{player} sást í sjoppunni klukkan ellefu að kvöldi að rökræða við afgreiðslumanninn hvort pylsa með öllu teljist „of mikið álag“ daginn fyrir leik. Hann keypti tvær.','{player} was seen at the corner shop at 11pm debating whether a hot dog with everything counts as "too much load" the day before a match. He bought two.');
add(gos,'misc','{player} var í lopapeysu frá ömmu sinni undir nýju treyjunni í búningamyndatökunni. „Það var norðanátt,“ útskýrði hann.','At the new kit photoshoot, {player} wore his grandmother’s wool jumper under the shirt. "There was a northerly," he explained.');
add(gos,'misc','{player} fékk sekt fyrir að leggja í stæði vallarstjórans. Vallarstjórinn hefur síðan „gleymt“ að slá grasið á hans kanti.','{player} was fined for parking in the groundsman’s space. The groundsman has since "forgotten" to mow his wing.');
add(gos,'misc','{player} reyndi að kenna hálfsjálfvirku sláttuvélinni á æfingasvæðinu að taka hlaup á bak við vörnina. Hún fór í beinni línu út á bílastæði og hefur ekki sést síðan.','{player} tried to teach the semi-autonomous mower to make runs in behind the defence. It drove in a straight line into the car park and has not been seen since.');
add(gos,'bus','{player} hefur verið kosinn „farþegi ársins“ af rútubílstjóra félagsins. Ástæðan: hann sefur alla leiðina og syngur aldrei með.','The club’s coach driver has voted {player} "passenger of the year". Reason: he sleeps the whole way and never joins in the singing.');
add(gos,'phone','{player} sagði mömmu sinni að hann hefði verið „hvíldur“ um helgina. Hún las leikskýrsluna og hringdi beint í þjálfarann.','{player} told his mum he had been "rested" at the weekend. She read the match report and phoned the manager directly.');
add(gos,'misc','Heimildir herma að {player} hafi borðað þrjár kleinur í hálfleik og verið besti maður vallarins í seinni hálfleik. Næringarfræðingurinn neitar að tjá sig.','Sources say {player} ate three kleinur (Icelandic doughnuts) at half time and was man of the match after the break. The nutritionist declines to comment.');
add(gos,'misc','{player} gleymdi vegabréfinu fyrir æfingaferðina og æfði einn á gervigrasinu heima alla vikuna. Hann segist hafa „unnið allar æfingarnar“.','Having forgotten his passport for the training camp, {player} trained alone on the home artificial pitch all week. He says he "won every drill".');
add(gos,'misc','{player} er sagður hafa skrifað undir nýjan samning með því skilyrði að fá að ráða kexinu á kaffistofunni. Nú er bara til kremkex.','{player} reportedly signed his new deal on condition that he picks the biscuits in the canteen. It is cream biscuits only now.');
add(gos,'bus','{mgr} fór með liðið í óvissuferð. Óvissan var mest hjá rútubílstjóranum, sem villtist tvisvar á sömu heiðinni.','{mgr} took the squad on a mystery trip. The biggest mystery was for the driver, who got lost twice on the same moor.');
add(gos,'misc','{player} sást í sundlauginni að æfa fagn í kalda pottinum. Laugarvörðurinn bað hann kurteislega að hætta að renna sér á hnjánum á bakkanum.','Lifeguards at the local pool caught {player} rehearsing celebrations in the cold tub and politely asked him to stop knee-sliding on the tiles.');
add(gos,'misc','{player} kann nöfnin á öllum vallarstarfsmönnunum utan að en ekki enn á liðsfélögunum. Hann kallar þá alla „vinur“.','{player} knows the name of every member of the groundstaff but not yet his team-mates. He calls them all "mate".');
add(gos,'sofa','Orðrómur: {mgr} sefur með leikjadagskrána undir koddanum til að „dreyma rétt úrslit“. Draumarnir hafa hingað til verið 40% réttir.','Rumour: {mgr} sleeps with the fixture list under his pillow to "dream the right results". The dreams have been 40% accurate so far.');
add(gos,'phone','{player} hringdi í útvarpsþátt undir dulnefni til að hrósa sjálfum sér. Hann kynnti sig sem „hlutlausan áhorfanda“ en gleymdi að breyta röddinni.','{player} phoned a radio show under a false name to praise himself. He introduced himself as "a neutral observer" but forgot to disguise his voice.');
add(gos,'misc','{player} fékk sér kött og skírði hann VAR. „Hann tekur sér alltaf góðan tíma áður en hann ákveður nokkuð,“ segir hann.','{player} has got a cat and named it VAR. "It always takes ages before it decides anything," he says.');
add(gos,'misc','{mgr} er sagður hafa teipað leikkerfið á stofugólfið heima. Fjölskyldan gengur nú í 4-3-3 að ísskápnum.','{mgr} has reportedly taped his formation onto the living-room floor. The family now walks to the fridge in a 4-3-3.');
add(gos,'misc','{player} mætti á æfingu í lopapeysu, föðurlandi og stuttbuxum utan yfir. „Þetta heitir lagskipting,“ sagði hann.','Wool jumper, long johns and shorts over the top: {player} arrived at training in all three. "It’s called layering," he said.');
add(gos,'sofa','Heimildir úr klefanum herma að {player} hafi tárast yfir auglýsingu um jólasteik. „Hann er mjúkur maður í harðri stöðu,“ segir liðsfélagi.','Dressing-room sources say {player} welled up at an advert for Christmas roast. "He’s a soft man in a hard position," says a team-mate.');
add(gos,'karaoke','{player} hefur fengið áminningu frá kirkjukórnum fyrir að syngja stuðningsmannalög á kóræfingu.','The church choir has issued {player} with a formal warning for singing terrace chants at rehearsal.');
add(gos,'misc','{mgr} á að hafa haldið hálftíma fund um hvernig eigi að ganga frá handklæðum. Liðið tapaði næsta leik en klefinn hefur aldrei verið snyrtilegri.','{mgr} reportedly held a thirty-minute meeting on how to fold towels. The team lost the next game, but the dressing room has never been tidier.');
add(gos,'misc','{player} keypti notaðan jeppa á netinu. Í ljós kom að fyrri eigandinn er dómarinn sem rak hann út af í fyrra. Hann segir að bíllinn „flauti af minnsta tilefni“.','{player} bought a second-hand 4x4 online. It turned out the previous owner was the referee who sent him off last year. He says the horn "goes off at the slightest contact".');
add(gos,'misc','{player} pantaði sérsmíðaða takkaskó með nafninu sínu. Nafnið var vitlaust stafsett á báðum skónum, en ekki á sama hátt.','Custom boots with his name on them arrived for {player}. The name was misspelt on both boots, but differently on each.');
add(gos,'misc','Orðrómur: {player} tekur alltaf með sér hitabrúsa með kakói í útileiki. Hann hefur ekki boðið neinum sopa í þrjú ár.','Rumour: {player} brings a flask of hot chocolate to every away game. He has not offered anyone a sip in three years.');
add(gos,'misc','{mgr} bað um „það sama og eftir síðasta sigur“ í ísbúðinni. Afgreiðslustúlkan þurfti að fletta fimm vikur aftur í tímann.','At the ice cream parlour {mgr} asked for "the same as after our last win". The server had to scroll back five weeks.');
add(gos,'scooter','{player} lagði sig í baðkarinu fyrir útileik og vaknaði þegar liðsrútan var farin. Hann náði henni á rafhjóli við næsta hringtorg.','A nap in the bath before an away game meant {player} woke up after the team bus had left. He caught it on an e-bike at the next roundabout.');
add(gos,'misc','{player} spurði dómarann eftir leik hvort hann mætti eiga gula spjaldið „til minja“. Dómarinn sagði nei og gaf honum annað.','After the match {player} asked the referee if he could keep the yellow card "as a souvenir". The referee said no and showed him another one.');
add(gos,'misc','{player} hefur stofnað leshring í klefanum. Fyrsta bókin var knattspyrnulögin. Enginn hefur enn klárað kaflann um rangstöðu.','A dressing-room book club has been set up by {player}. The first book was the Laws of the Game. Nobody has finished the offside chapter.');
add(gos,'stadium','{player} bauð allri fjölskyldunni á heimaleik. Frændi hans baulaði á hann í tíu mínútur „af gömlum vana“.','The whole family got tickets from {player} for the home game. His uncle booed him for ten minutes "out of habit".');
add(gos,'phone','{mgr} bannaði síma í matsalnum. Leikmennirnir töluðu saman í fyrsta sinn og komust að því að tveir þeirra eru frændur.','Phones are now banned in the canteen by order of {mgr}. The players talked to each other for the first time and two of them discovered they are cousins.');
add(gos,'phone','{player} notaði ættfræðivef til að sanna að hann væri skyldur dómaranum og ætti því ekki að fá spjald. Hann reyndist skyldur báðum línuvörðunum líka.','Using a genealogy website, {player} tried to prove he was related to the referee and should not be booked. Turns out he is related to both linesmen too.');
add(gos,'misc','{player} segist hlaupa hraðar í roki og hefur beðið félagið um að spila alla heimaleiki í suðaustanátt.','Claiming he runs faster in the wind, {player} has asked the club to play every home game in a south-easterly gale.');
add(gos,'misc','{mgr} keypti sér snjóblásara og hreinsaði allan völlinn sjálfur fyrir æfingu. Svo kom í ljós að æfingin var innanhúss.','A brand-new snow blower was bought by {mgr}, who cleared the whole pitch himself before training. Then it turned out training was indoors.');
add(gos,'misc','{player} reyndi að selja eigin treyju á flóamarkaði. Hann fékk fimm hundruð krónur og kaffibolla.','At a flea market {player} tried to sell his own shirt. He got 500 krónur and a cup of coffee.');
add(gos,'misc','{player} fékk sér húðflúr með úrslitunum úr bikarleik. Leikurinn tapaðist 1–4. „Það minnir mig á að gefast aldrei upp,“ segir hann.','A tattoo of a cup result now adorns {player}. The game was lost 1–4. "It reminds me never to give up," he says.');
add(gos,'misc','Orðrómur: {mgr} hefur ráðið sér einkaþjálfara. Einkaþjálfarinn hefur nú ráðið sér sálfræðing.','Rumour: {mgr} has hired a personal trainer. The personal trainer has now hired a psychologist.');

// --- Meira um þjálfarann (með mynd) ---
const mg=M.mgrClub;
add(mg,'bus','{mgr} lét setja upp töflu í liðsrútunni og hélt taktíkfund alla leiðina norður. Bílstjórinn getur nú teiknað fjögurra manna vörn eftir minni.','{mgr} had a whiteboard fitted in the team bus and held a tactics meeting all the way north. The driver can now draw a back four from memory.');
add(mg,'hotdog','{mgr} bað um „pylsu í 3-5-2“ í sjoppunni. Afgreiðslustrákurinn setti þrjár rákir af sinnepi, fimm af tómatsósu og tvær hrúgur af steiktum lauk. „Nákvæmlega,“ sagði {mgr}.','{mgr} asked the kiosk for "a hot dog in a 3-5-2". The lad gave him three lines of mustard, five of ketchup and two heaps of crispy onion. "Exactly," said {mgr}.');
add(mg,'sofa','{mgr} sofnaði yfir veðurfréttunum og vaknaði öskrandi: „KOMIÐ LÆGÐINNI ÚT Á KANT!“','{mgr} fell asleep during the weather forecast and woke up shouting: "GET THAT LOW-PRESSURE SYSTEM OUT WIDE!"');
add(mg,'phone','{mgr} sendi óvart taktíkfyrirmæli í hverfishópinn. Nágrannarnir eru farnir að pressa hátt á bílastæðinu.','{mgr} accidentally sent his tactical instructions to the neighbourhood group chat. The neighbours are now pressing high in the car park.');
add(mg,'trampoline','{mgr} fór með börnin í trampólíngarð og var beðinn um að hætta að kalla „FÆRA SIG! FÆRA SIG!“ á sex ára krakka.','{mgr} took the kids to a trampoline park and was asked to stop shouting "SHIFT ACROSS! SHIFT ACROSS!" at six-year-olds.');

// --- Furðufréttir úr deildinni (um félög, aldrei nafngreinda leikmenn) ---
const odd=M.odd;
add(odd,'misc','Hálfsjálfvirka sláttuvélin á vellinum sló óvart orðið „HJÁLP“ í grasið. Vallarstjórinn segir þetta tilviljun. Leikmennirnir eru ekki sannfærðir.','The {club} semi-autonomous mower accidentally cut the word "HELP" into the pitch. The groundsman calls it a coincidence. The players are not convinced.');
add(odd,'misc','Liðsrútan bilaði uppi á heiði á leið í útileik. Leikmennirnir ýttu henni síðustu fjóra kílómetrana og þjálfarinn kallaði það „endurheimt“.','The {club} bus broke down on a mountain pass. The players pushed it the last four kilometres and the manager called it "recovery".');
add(odd,'misc','Pylsurnar í sjoppunni á vellinum seldust upp á 12. mínútu. Stuðningsmenn kalla það „versta augnablik tímabilsins“, og liðið var þá 0–2 undir.','The {club} kiosk sold out of hot dogs in the 12th minute. Fans call it "the low point of the season", and the team were 0–2 down at the time.');
add(odd,'misc','Félagið reyndi að setja met í lengstu bylgju í stúkunni. Hún fór tvo hringi og endaði inni í sjoppunni.','{club} tried to set a record for the longest Mexican wave. It went round twice and ended up inside the kiosk.');
add(odd,'misc','Vallarþulurinn kynnti byrjunarliðið af svo miklum krafti að hann missti röddina við númer sjö. Restina kynnti hann með látbragði.','The {club} announcer introduced the line-up with such passion that he lost his voice at number seven. He did the rest in mime.');
add(odd,'misc','Aðalfundur stuðningsmannaklúbbsins stóð í fimm tíma. Eina samþykktin var að kaffið þurfi að vera sterkara.','The {club} supporters’ club AGM lasted five hours. The only motion passed was "stronger coffee".');
add(odd,'misc','Nýju auglýsingaskiltin á vellinum sýndu „TIL HAMINGJU!“ í hvert sinn sem gestirnir skoruðu. Tæknimaðurinn er sagður „í fríi“.','The new LED boards at {club} displayed "CONGRATULATIONS!" every time {opp} scored. The technician is said to be "on leave".');
add(odd,'misc','Prjónaklúbburinn í hverfinu hefur prjónað trefla fyrir allt liðið. Þeir eru í röngum litum en enginn þorir að segja konunum það.','The knitting club near the {club} ground has knitted scarves for the whole squad. They are the wrong colours, but nobody dares tell the ladies.');
add(odd,'misc','Vallarklukkan fraus í frostinu og sýndi sama tíma allan seinni hálfleikinn. Dómarinn fékk lánaða eggjaklukku úr sjoppunni.','The {club} stadium clock froze solid and showed the same time for the whole second half. The referee borrowed an egg timer from the kiosk.');
add(odd,'misc','Félagið bauð frítt inn fyrir alla sem mættu í búningi. Einn mætti sem dómarinn og var púaður allan leikinn.','{club} offered free entry to anyone in fancy dress. One fan came as the referee and was booed for the entire match.');
add(odd,'misc','Snjóruðningstækið ruddi línurnar af vellinum með snjónum. Leikurinn var spilaður „eftir tilfinningu“ og endaði 4–4.','The {club} snowplough cleared the pitch markings along with the snow. The match was played "by feel" and finished 4–4.');
add(odd,'misc','Rúta gestaliðsins kom tveimur tímum of snemma. Leikmenn gestanna hjálpuðu vallarstarfsmönnum að setja upp netin og fengu kaffi að launum.','The {opp} bus arrived at {club} two hours early. Their players helped the groundstaff put up the nets and were paid in coffee.');
add(odd,'misc','Uppblásna lukkudýrið fauk af stað í rokinu og stefndi á haf út. Sjómaður úr bænum náði því við bryggjuna.','The inflatable {club} mascot blew away in a gale and headed out to sea. A local fisherman caught it by the harbour.');
add(odd,'misc','Sjoppan á vellinum hætti að selja sushi eftir eina umferð. Það seldust tveir bitar, báðir til dómarans.','The {club} kiosk dropped sushi after one round. Two pieces were sold, both to the referee.');
add(odd,'misc','Hátalararnir á vellinum spiluðu vögguvísu í stað marklagsins. Liðið hefur ekki skorað síðan en stúkan er sögð „mjög afslöppuð“.','The {club} speakers played a lullaby instead of the goal song. The team has not scored since, but the stand is said to be "very relaxed".');
add(odd,'misc','Vallarstjórinn hefur sett upp nýtt skilti: „Ekki ganga á grasinu. Það á líka við um ykkur, leikmenn.“','The {club} groundsman has put up a new sign: "Keep off the grass. That includes you, players."');
add(odd,'misc','Félagið setti upp hitara í varamannaskýlið. Varamennirnir neita nú að fara inn á.','{club} installed heaters in the dugout. The substitutes now refuse to come on.');

// --- Makar og fjölskyldur (alltaf ónafngreind) ---
const wag=M.wag;
add(wag,'stadium','Amma eins leikmanns prjónaði handa honum legghlífar. Dómarinn leyfði þær eftir stuttan fund og hrósaði munstrinu.','One player’s grandmother knitted him shin pads. The referee allowed them after a short meeting and complimented the pattern.');
add(wag,'phone','Mamma eins leikmanns sendir honum nesti á hverja æfingu. Í síðustu viku fylgdi miði: „Mundu að dekka manninn þinn.“','A player’s mum sends him a packed lunch for every session. Last week it came with a note: "Remember to mark your man."');
add(wag,'phone','Tengdamamma eins varnarmanns hefur tekið yfir fjölskylduhópinn með myndböndum af mistökum hans. Þau eru öll í hægri endursýningu.','A defender’s mother-in-law has taken over the family group chat with clips of his mistakes. All in slow motion.');
add(wag,'sofa','Kærasta markvarðarins heldur bókhald yfir „vörslurnar“ hans heima: sultukrukkur sem hann grípur á móti glösum sem hann missir. Staðan er 14–9 fyrir glösunum.','The keeper’s girlfriend keeps a tally of his "saves" at home: jam jars caught versus glasses dropped. It is 14–9 to the glasses.');
add(wag,'stadium','Afi eins leikmanns mætir á alla heimaleiki með eigin klappstól og útvarp. Hann hlustar á allt annan leik.','A player’s grandfather comes to every home game with his own folding chair and radio. He listens to a different match.');
add(wag,'sofa','Eiginkona eins leikmanns fann leikkerfi teiknað aftan á brúðkaupsmyndina. Hann segir að þetta hafi verið „neyðartilvik“.','A player’s wife found a formation drawn on the back of their wedding photo. He says it was "an emergency".');
add(wag,'phone','Systir eins leikmanns heldur úti aðdáendasíðu um hann. Fylgjendurnir eru fimm og þrír þeirra eru hann sjálfur.','A player’s sister runs a fan page about him. It has five followers, and three of them are him.');
add(wag,'sofa','Börn eins leikmanns eru farin að gefa honum gult spjald við kvöldmatarborðið þegar hann teygir sig yfir diskana.','A player’s children have started showing him a yellow card at dinner when he reaches across the table.');

// --- Rígur og netið ---
const rival=M.rival;
add(rival,'phone','Samfélagsmiðlastjórar félagsins og erkifjendanna kepptu um hver gæti birt leiðinlegasta myndbandið. Myndband af vallarstjóranum að vökva grasið vann með yfirburðum.','The club and its rivals had a contest to post the most boring video. Footage of the groundsman watering the grass won by a landslide.');
add(rival,'stadium','Stuðningsmenn erkifjendanna sungu um félagið í 90 mínútur. Þeir voru að spila við allt annað lið.','Rival fans sang about the club for 90 minutes. They were playing somebody else entirely.');
add(rival,'misc','Lukkudýr félagsins og erkifjendanna mættu óvart í sama bakaríið. Starfsfólkið afgreiddi þau með tveggja metra millibili.','The club mascot and the rivals’ mascot walked into the same bakery. Staff served them two metres apart.');
add(rival,'phone','Erkifjendurnir sendu félaginu jólakort. Það var stílað á „liðið sem endar fyrir neðan okkur“.','The rivals sent the club a Christmas card. It was addressed to "the team finishing below us".');
add(rival,'phone','Félagið og erkifjendurnir sömdu um vikulangt vopnahlé á netinu. Það entist í fjórar klukkustundir og sprakk á mynd af pylsu.','The club and its rivals agreed a week-long online ceasefire. It lasted four hours and collapsed over a picture of a hot dog.');
add(rival,'stadium','Erkifjendurnir máluðu vallarhúsið sitt í litum félagsins fyrir mistök. Málarinn segist hafa fengið „óskýr fyrirmæli“.','The rivals accidentally painted their clubhouse in the club’s colours. The painter says the instructions were "unclear".');

// --- Furðuleg félagaskipti ---
const tr=M.tr;
add(tr,'signing','Umboðsmaður leikmanns krafðist þess að hann fengi að taka hestinn sinn með. Viðræðurnar strönduðu á hesthúsinu.','A player’s agent insisted his client be allowed to bring his horse. Talks broke down over the stable.');
add(tr,'signing','Nýr leikmaður félagsins steig út úr flugvélinni í janúar og spurði hvort hægt væri að skrifa undir „með sumarákvæði“.','A new signing stepped off the plane in January and asked whether he could sign "with a summer clause".');
add(tr,'signing','Njósnari félagsins mælti með leikmanni eftir að hafa séð hann halda bolta á lofti í 40 mínútur við bensínstöð. Hann reyndist vera markvörður.','The club scout recommended a player after watching him do keepy-uppies for 40 minutes at a petrol station. He turned out to be a goalkeeper.');
add(tr,'phone','Félagaskipti fóru út um þúfur á síðustu stundu þegar í ljós kom að leikmaðurinn hélt að hann væri að ganga til liðs við félag með sama nafni í öðru landi.','A transfer collapsed at the last minute when it emerged the player thought he was joining a club with the same name in another country.');
add(tr,'signing','Félagið fékk leikmann á frjálsri sölu. Hann sendi samt reikning fyrir bensíninu.','The club signed a player on a free transfer. He still sent an invoice for the petrol.');
add(tr,'sad','Leikmaður sem félagið seldi í fyrra sendi gömlu liðsfélögunum póstkort: „Hér er sól. Saknið mín.“ Það hangir nú í klefanum, á hvolfi.','A player the club sold last year sent his old team-mates a postcard: "Sunny here. Miss me." It now hangs in the dressing room, upside down.');

// --- Brandarar vikunnar ---
const jok=M.jokes;
add(jok,'misc','Hvað eiga vörnin okkar og íslenskt sumar sameiginlegt? Allir tala um hana en enginn hefur séð hana almennilega.','What do our defence and an Icelandic summer have in common? Everyone talks about it, but nobody has properly seen it.');
add(jok,'misc','Framherjinn okkar er eins og íslenskt veður: ef þér líkar ekki frammistaðan skaltu bíða í fimm mínútur. Hún versnar.','Our striker is like Icelandic weather: if you don’t like his performance, wait five minutes. It gets worse.');
add(jok,'misc','Af hverju fær kantmaðurinn okkar aldrei gult spjald? Hann kemst aldrei nógu nálægt neinum til að brjóta af sér.','Why does our winger never get booked? He never gets close enough to anyone to foul them.');
add(jok,'misc','Rútubílstjórinn er sá eini í félaginu sem kemst alltaf á leiðarenda. Hinir stoppa við vítateiginn.','The coach driver is the only person at the club who always reaches the destination. Everyone else stops at the edge of the box.');
add(jok,'misc','Hvað kallar maður fótboltaleik á Íslandi í febrúar? Snjókast með dómara.','What do you call a football match in Iceland in February? A snowball fight with a referee.');
add(jok,'misc','Af hverju sagði hálfsjálfvirka sláttuvélin upp? Hún var orðin þreytt á að vera sú eina sem fór alla leið upp kantinn.','Why did the robot mower resign? It was tired of being the only one who went all the way down the wing.');
add(jok,'misc','Liðið okkar er eins og pylsa með öllu: margt í gangi, svolítið sóðalegt, en maður kemur alltaf aftur.','Our team is like a hot dog with everything: lots going on, a bit messy, but you always come back for more.');
add(jok,'misc','Þjálfarinn bað um tvo menn í vegginn. Það komu þrír, því einn hélt að þetta væri röðin í sjoppuna.','The manager asked for two in the wall. Three turned up: one thought it was the queue for the kiosk.');
add(jok,'misc','Af hverju er markvörðurinn okkar svona vinsæll í fjölskylduboðum? Hann hleypir öllum inn.','Why is our keeper so popular at family parties? He lets everyone in.');
add(jok,'misc','Miðvörðurinn okkar sagðist bara fara út að hlaupa ef hann fengi að elta einhvern. Hann gerir það líka í leikjum, bara alltaf tveimur metrum á eftir.','Our centre-back says he only goes running if he has someone to chase. He does it in matches too, always two metres behind.');

// --- Hlaðvarpið hjá Bjössa Blæstri ---
const pod=M.pod;
add(pod,'press','Ég ætla að segja það sem enginn annar þorir að segja: {club} á eftir að vinna leik á þessu tímabili. Jafnvel fleiri. Ég stend við þetta.','I’ll say what nobody else dares to say: {club} will win a game this season. Maybe even more. I stand by that.');
add(pod,'press','Mér var boðið í settið hjá stóru sjónvarpsstöðinni. Það reyndist vera kona að selja sófasett. Ég keypti það. Ég sit í því núna.','I got invited onto the big TV set. Turned out it was a woman selling a sofa set. I bought it. I’m sitting on it now.');
add(pod,'press','Ef ég væri þjálfari {club} myndi ég spila 1-1-8. Markvörður, einn varnarmaður og ÁTTA framherjar. Við myndum vinna 9–7 í hverri viku.','If I managed {club} I’d play 1-1-8. A keeper, one defender and EIGHT strikers. We’d win 9–7 every week.');
add(pod,'press','Rosaleg heimild í dag: sjoppukonan á vellinum segir að {mgr} hafi keypt TVÆR pylsur fyrir síðasta leik. Tvær! Maðurinn veit eitthvað.','Massive source today: the kiosk lady says {mgr} bought TWO hot dogs before the last game. Two! The man knows something.');
add(pod,'press','Ég ætla að vera hlutlaus í þættinum í dag. … Nei, ég get það ekki. ÁFRAM {club}!','Today I’m going to be neutral. … No, I can’t do it. COME ON {club}!');
add(pod,'press','Rokið var svo mikið í morgun að ég keyrði í vinnuna aftur á bak. Svipað og {club} í síðustu viku: komst á áfangastað en enginn skilur hvernig.','The wind was so strong this morning I drove to work in reverse. Like {club} last week: got there in the end, nobody knows how.');
add(pod,'press','Spá vikunnar: rigning, rok og 1–1. Ég er að tala um veðrið. Og leikinn. Ég er hættur að vita hvort.','Prediction of the week: rain, wind and 1–1. That’s the weather. And the match. I’ve lost track of which.');
add(pod,'press','Hlustandi sendi okkur póst og segir að ég sé „of hávær“. ÉG HEF ALDREI HEYRT ANNAÐ EINS.','A listener emailed to say I’m "too loud". I HAVE NEVER HEARD SUCH NONSENSE.');

// =====================================================================
// 2) Lýsendurnir Geiri Gjallarhorn og Siggi Súpa: fleiri línur
// =====================================================================
const C={
 goal:[
  {is:'„MARK! {player} skorar og ég var að hella kaffinu yfir lýsingarblöðin. Þetta voru góð blöð.“',en:'"GOAL! {player} scores and I have just spilled coffee all over my notes. They were good notes."'},
  {is:'„{player} skorar! Einhvers staðar er amma hans að hringja í alla ættina. Og það er stór ætt.“',en:'"{player} scores! Somewhere his grandmother is phoning the whole family. And it is a big family."'},
  {is:'„{player} setur hann í netið! Vallarstjórinn fagnar ekki, hann horfir bara á torfuna sem fór með.“',en:'"{player} puts it in! The groundsman is not celebrating, he is staring at the divot that came with it."'},
  {is:'„MARK! Þetta fer í dagbókina í kvöld, með hástöfum og þremur upphrópunarmerkjum.“',en:'"GOAL! That is going in my diary tonight, in capitals, with three exclamation marks."'},
  {is:'„Netið bólgnar út eins og segl í norðanátt!“',en:'"The net bulges like a sail in a northerly!"'},
  {is:'„{club} skorar! Það heyrist í bílflautunum á bílastæðinu. Eða þá að einhver lagði á vitlausum stað.“',en:'"{club} score! You can hear car horns from the car park. Or somebody has parked badly."'}
 ],
 header:[
  {is:'„Skalli og mark! {player} stökk svo hátt að hann sá yfir á næsta bæ.“',en:'"A header and a goal! {player} jumped so high he could see the next town."'},
  {is:'„SKALLAMARK! Siggi, ég held að hann hafi notað ennið, nefið og annað eyrað.“',en:'"HEADED GOAL! Siggi, I think he used his forehead, his nose and one ear."'},
  {is:'„{player} með höfuðið á réttum stað á réttum tíma. Það gerist sjaldan hjá mér.“',en:'"{player} with his head in the right place at the right time. That rarely happens to me."'},
  {is:'„Skallinn eins og hamarshögg! Hárgreiðslan lifði það ekki af en markið stendur.“',en:'"A header like a hammer blow! The hairdo did not survive, but the goal stands."'},
  {is:'„Ég hef alltaf sagt það: höfuðið er vanmetnasti líkamshlutinn í fótbolta.“ — Siggi Súpa',en:'"I have always said it: the head is the most underrated body part in football." — Siggi Soup'}
 ],
 longshot:[
  {is:'„ÚR LANGRI FJARLÆGÐ! {player} lét vaða og boltinn fékk ekki einu sinni tíma til að hugsa!“',en:'"FROM DISTANCE! {player} lets fly and the ball did not even have time to think!"'},
  {is:'„Hann skaut þaðan?! Ég hefði sent póstkort þaðan!“',en:'"He shot from THERE?! I would have sent a postcard from there!"'},
  {is:'„Þrumufleygur! Áhorfandi í fremstu röð missti pylsuna af hræðslu.“',en:'"A thunderbolt! A fan in the front row dropped his hot dog in fright."'},
  {is:'„Siggi Súpa sagði ‚ekki skjóta‘ um leið og hann skaut. Siggi Súpa er hættur að gefa ráð.“',en:'"Siggi Soup said \'don\'t shoot\' just as he shot. Siggi Soup has retired from giving advice."'},
  {is:'„Boltinn söng alla leiðina upp í samskeytin. Ég heyrði það héðan úr boxinu.“',en:'"The ball sang all the way into the top corner. I heard it from up here in the box."'}
 ],
 own:[
  {is:'„Sjálfsmark! {player} ætlaði að bjarga deginum. Bara ekki fyrir sitt eigið lið.“',en:'"Own goal! {player} wanted to save the day. Just not for his own team."'},
  {is:'„Æ, nei. Hann skoraði. Bara í vitlaust mark. Það telur samt, ég er búinn að athuga.“',en:'"Oh no. He scored. Just at the wrong end. It still counts, I have checked."'},
  {is:'„Sjálfsmark. Markvörðurinn horfir á hann eins og hundur sem var lofað pylsu og fékk enga.“',en:'"Own goal. The keeper looks at him like a dog that was promised a sausage and got nothing."'},
  {is:'„Þetta er sjálfsmark af þeirri gerð sem maður segir barnabörnunum frá. Ekki stoltur, en maður segir frá.“ — Siggi Súpa',en:'"That is the kind of own goal you tell your grandchildren about. Not proudly, but you tell them." — Siggi Soup'}
 ],
 rout:[
  {is:'„Þetta er orðin flugeldasýning! Það vantar bara einhvern til að selja stjörnuljós í stúkunni.“',en:'"This is a fireworks show now! All that is missing is someone selling sparklers in the stand."'},
  {is:'„Enn eitt! Vallarþulurinn er farinn að tala hægar svo hann ráði við tölurnar.“',en:'"Another one! The announcer has started talking slower so he can keep up with the numbers."'},
  {is:'„Siggi, ertu enn að telja? — Ég er kominn á tærnar, Geiri.“',en:'"Siggi, are you still counting? — I am on my toes now, Geiri."'},
  {is:'„Hinir eru farnir að horfa oftar á klukkuna en á boltann.“',en:'"The other lot are looking at the clock more often than at the ball."'}
 ],
 lateEq:[
  {is:'„JÖFNUNARMARK á {min}. mínútu! Þetta er eins og að ná síðasta strætó með því að hlaupa á eftir honum í snjó!“',en:'"AN EQUALISER in minute {min}! Like catching the last bus by chasing it through the snow!"'},
  {is:'„Þeir jafna! Fólkið sem var lagt af stað út á bílastæði hleypur til baka!“',en:'"They are level! The people who had set off for the car park are running back in!"'},
  {is:'„Stig! Bjargað á síðustu stundu, eins og þegar maður man eftir afmæli tengdamömmu klukkan ellefu um kvöld.“',en:'"A point! Rescued at the death, like remembering your mother-in-law\'s birthday at eleven at night."'},
  {is:'„Jafnt! Siggi Súpa faðmaði mig. Siggi Súpa faðmar aldrei neinn. Þetta er sögulegt.“',en:'"Level! Siggi Soup just hugged me. Siggi Soup never hugs anyone. This is historic."'}
 ],
 save:[
  {is:'„Varsla! Hann teygði sig eins og köttur eftir síðustu rækjunni.“',en:'"Save! He stretched like a cat going for the last prawn."'},
  {is:'„Hann ver! Þessi maður gæti gripið regndropa í roki.“',en:'"He saves! This man could catch raindrops in a gale."'},
  {is:'„Markvörðurinn segir nei! Kurteislega en ákveðið, eins og amma þegar maður biður um fjórðu pönnukökuna.“',en:'"The keeper says no! Politely but firmly, like grandma when you ask for a fourth pancake."'},
  {is:'„Fingurgómavarsla! Ég hefði ekki náð þessum bolta með stiga.“',en:'"Fingertip save! I could not have reached that one with a ladder."'},
  {is:'„Hann ver með fætinum. Ég kalla þetta sparkvörslu og ætla að sækja um einkaleyfi á orðinu.“ — Siggi Súpa',en:'"Saved with his foot. I call that a kick-save and I am patenting the term." — Siggi Soup'}
 ],
 pensave:[
  {is:'„HANN VER VÍTIÐ! Hann giskaði á rétt horn og vill nú fá að giska á lottótölurnar.“',en:'"HE SAVES THE PENALTY! He guessed the right way and now wants a go at the lottery numbers."'},
  {is:'„Vítinu bjargað! Markvörðurinn dansar á línunni og dómarinn veit ekki hvort það má.“',en:'"Penalty saved! The keeper is dancing on his line and the referee is not sure that is allowed."'},
  {is:'„Varið víti! Ég vissi það. Ég sagði það ekki, en ég vissi það.“ — Siggi Súpa',en:'"Penalty saved! I knew it. I did not say it, but I knew it." — Siggi Soup'}
 ],
 red:[
  {is:'„Rautt spjald! Hann gengur út af og tekur vatnsbrúsa með sér í mótmælaskyni. Brúsinn var ekki hans.“',en:'"Red card! He walks off and takes a water bottle with him in protest. It was not his bottle."'},
  {is:'„Rautt! Snemmbúin sturta. Vonandi er heita vatnið komið aftur.“',en:'"Red! An early shower. Let us hope the hot water is back on."'},
  {is:'„Rauða spjaldið á lofti. Siggi, hvað finnst þér? — Mér finnst að hann ætti að hringja í mömmu sína, Geiri.“',en:'"The red card is out. Siggi, your thoughts? — I think he should phone his mum, Geiri."'},
  {is:'„Út af með hann! Dómarinn lyfti spjaldinu hægt, eins og hann væri að veifa bíl sem hann var ekki viss um að þekkja.“',en:'"Off he goes! The referee raised the card slowly, like waving at a car he was not sure he recognised."'}
 ],
 penalty:[
  {is:'„Víti! Dómarinn hugsaði sig jafn lengi um og ég þegar ég vel sósur á pylsu.“',en:'"Penalty! The referee took as long as I do choosing the sauces for a hot dog."'},
  {is:'„VÍTASPYRNA! Ég get ekki horft. Siggi, segðu mér hvað gerist. — Ég er líka með lokuð augun, Geiri.“',en:'"PENALTY! I cannot watch. Siggi, tell me what happens. — My eyes are shut too, Geiri."'},
  {is:'„Víti dæmt! Allir leikmennirnir umkringja dómarann eins og mávar umkringja franskar.“',en:'"Penalty given! The players surround the referee like seagulls round a bag of chips."'}
 ],
 penmiss:[
  {is:'„Hann klúðrar! Boltinn fer svo hátt að hann þarf lendingarleyfi.“',en:'"He misses! So high it will need clearance to land."'},
  {is:'„Framhjá! Hann horfir á vítapunktinn eins og punkturinn hafi hreyft sig. Hann hreyfði sig ekki.“',en:'"Wide! He stares at the spot as if the spot moved. It did not move."'},
  {is:'„Markvörðurinn þurfti ekki einu sinni að kasta sér. Hann gerði það samt, svona upp á myndirnar.“',en:'"The keeper did not even need to dive. He did anyway, for the photos."'}
 ],
 endDraw:[
  {is:'„Jafntefli. Bæði lið fá stig og enginn fer sáttur heim. Eins og í góðu fjölskylduboði.“',en:'"A draw. Both teams get a point and nobody goes home happy. Like a good family gathering."'},
  {is:'„Flautað af, jafnt. Siggi Súpa spáði 2–1 og segist hafa haft ‚næstum rétt‘ fyrir sér.“',en:'"Full time, all square. Siggi Soup predicted 2–1 and says he was \'nearly right\'."'}
 ],
 endRout:[
  {is:'„Leik lokið! Þetta var ekki leikur, þetta var kennslustund. Með heimavinnu.“',en:'"Full time! That was not a match, it was a lesson. With homework."'},
  {is:'„Búið! Stigataflan þarf að leggja sig eftir þetta.“',en:'"It is over! The scoreboard needs a lie-down after that."'}
 ],
 end:[
  {is:'„Flautað af! Ég þakka fyrir mig. Siggi, viltu segja eitthvað? — Er til súpa, Geiri?“',en:'"Full time! Thank you and good night. Siggi, anything to add? — Is there any soup left, Geiri?"'},
  {is:'„Leik lokið. Vallarstarfsmennirnir eru farnir að raka teiginn og hálfsjálfvirka sláttuvélin bíður óþolinmóð við hliðarlínuna.“',en:'"It is over. The groundstaff are raking the box and the robot mower is waiting impatiently by the touchline."'}
 ],
 kickoff:[
  {is:'„Velkomin! Sjoppan opnaði fyrir hálftíma og pylsurnar eru þegar hálfnaðar. Það segir allt um stemninguna.“',en:'"Welcome! The kiosk opened half an hour ago and the hot dogs are already half gone. That tells you everything about the atmosphere."'},
  {is:'„Leikurinn er hafinn! Siggi Súpa spáir 2–1. Ég spái því að Siggi Súpa spái 2–1 aftur í næstu viku.“',en:'"We are under way! Siggi Soup predicts 2–1. I predict Siggi Soup will predict 2–1 again next week."'}
 ],
 half:[
  {is:'„Hálfleikur. Ég skrepp í sjoppuna. Siggi, passaðu hljóðnemann. Ekki syngja.“',en:'"Half time. I am popping to the kiosk. Siggi, mind the microphone. No singing."'},
  {is:'„Hálfleikur! Vallarstjórinn er strax kominn út að laga torfurnar. Hann er besti maður vallarins hingað til.“',en:'"Half time! The groundsman is already out fixing divots. He has been the best player on the pitch so far."'}
 ],
 miss:[
    {is:'„Yfir! Boltinn er kominn hálfa leið út á bílastæði. Ég heyrði bílflautu.“',en:'"Over! That is halfway to the car park. I just heard a car alarm."'}
 ],
 yellow:[
  {is:'„Gult spjald. Hann tekur því eins og stöðumælasekt: með djúpu andvarpi og engri iðrun.“',en:'"Yellow card. He takes it like a parking ticket: a deep sigh and no remorse."'},
  {is:'„Gult. Dómarinn skrifar nafnið í bókina og leiðréttir stafsetninguna tvisvar.“',en:'"Yellow. The referee writes the name in his book and corrects the spelling twice."'}
 ]
};
// upphafsorð sem passa við veðrið á vellinum
C.wx={
 cold:[{is:'„Velkomin! Hitinn er {t} °C og Siggi Súpa er í fjórum peysum. Fullkomið fótboltaveður.“',en:'"Welcome! It is {t}°C and Siggi Soup is wearing four jumpers. Perfect football weather."'},
  {is:'„Það er svo kalt að aðstoðardómarinn spurði hvort hann mætti veifa rangstöðu að innan. Velkomin!“',en:'"It is so cold the assistant referee asked if he could flag offside from indoors. Welcome!"'}],
 hot:[{is:'„Velkomin! {t} stiga hiti. Siggi Súpa pantaði kalda súpu og neitar að ræða málið frekar.“',en:'"Welcome! {t} degrees. Siggi Soup has ordered cold soup and refuses to discuss it further."'},
  {is:'„{t} stiga hiti í dag. Eina hreyfingin í heiðursstúkunni er í viftunni.“',en:'"{t} degrees today. The only movement in the directors\' box is the fan."'}],
 rain:[{is:'„Velkomin í rigninguna! Völlurinn er rennblautur og hárgreiðslurnar eiga um sárt að binda.“',en:'"Welcome to the rain! The pitch is soaked and the hairstyles are suffering."'},
  {is:'„Það rignir. Siggi Súpa setti lok á súpuna. Fagmaður fram í fingurgóma.“',en:'"It is raining. Siggi Soup has put a lid on the soup. A true professional."'}],
 sleet:[{is:'„Slydda! Veður sem gat ekki ákveðið sig, rétt eins og Siggi Súpa í kjötborðinu.“',en:'"Sleet! Weather that could not make up its mind, just like Siggi Soup at the deli counter."'}],
 snow:[{is:'„Það snjóar! Vallarstjórinn mokar línurnar og Siggi Súpa mokar í sig.“',en:'"It is snowing! The groundsman is shovelling the lines and Siggi Soup is shovelling it in."'},
  {is:'„Snjókoma! Ef hornfáninn hverfur látum við vita. Hann er ágætis viðmið.“',en:'"Snow! If the corner flag disappears we will let you know. It is a useful landmark."'}],
 fog:[{is:'„Þoka! Ég lýsi því sem ég sé. Þetta verður stutt lýsing.“',en:'"Fog! I will describe what I can see. This will be a short broadcast."'},
  {is:'„Þokan er svo þétt að Siggi Súpa heilsaði hornfánanum með handabandi.“',en:'"The fog is so thick that Siggi Soup shook hands with the corner flag."'}],
 wind:[{is:'„Hávaðarok! Næsta markspyrna gæti endað í öðru sveitarfélagi.“',en:'"A howling gale! The next goal kick could end up in another postcode."'},
  {is:'„Það er rok. Boltinn fer þangað sem hann vill og derhúfan hans Sigga er þegar farin.“',en:'"It is blowing hard. The ball will go where it likes and Siggi\'s cap has already left."'}],
 nice:[{is:'„Heiðskírt og {t} stig! Engar afsakanir í dag, segir Siggi Súpa, og er strax kominn með þrjár.“',en:'"Clear skies and {t} degrees! No excuses today, says Siggi Soup, who already has three."'}]
};
G.MORE.commentary=C;

if(G.commentary&&!G.commentary._more){
 const orig=G.commentary,origReset=G.commentaryReset;
 // fjöldi lína í commentary.js og líkur á línu (afrit af RATE þar) svo blandan verði sanngjörn
 const ORIGN={goal:8,late:4,own:1,save:4,red:2,penalty:2,penmiss:1,end:3,half:3,kickoff:3,miss:5,yellow:3};
 const RATE={goal:1,late:1,own:1,save:.35,miss:.3,yellow:.45,red:1,half:1,end:1,penalty:1,penmiss:1,kickoff:1};
 const recent=[];
 // raunverulegir leikmenn: aldrei skáldaðar línur með nafni þeirra, bara almennar línur
 const isReal=()=>{try{const c=cur(),id=c&&c.e&&c.e.by;if(id==null)return false;const p=G.S.players.find(x=>x.id===id);return !!(p&&p.real)}catch(e){return false}};
 const say=(list,vars,r)=>{
  if(vars&&vars.player&&isReal()){const safe=list.filter(x=>!x.is.includes('{player}'));if(!safe.length)return '';list=safe}
  const pool=list.filter(x=>!recent.includes(x)),src=pool.length?pool:list,pick=src[Math.floor(r()*src.length)];
  recent.push(pick);if(recent.length>20)recent.shift();
  let s=Lx(pick);for(const k in vars||{})s=s.split('{'+k+'}').join(vars[k]);return s;
 };
 // blandar nýjum línum við þær gömlu í hlutfalli við fjölda
 const mix=(kind,key,vars,rand,r)=>{
  const ex=C[key]||[],n0=ORIGN[kind]||0;
  if(ex.length&&r()<ex.length/(ex.length+n0)){if(r()>(RATE[kind]??.3))return '';return say(ex,vars,r)}
  return orig(kind,vars,rand);
 };
 // atvikið sem verið er að sýna (síðasta atvik sem leikjaskjárinn hefur afgreitt)
 const cur=()=>{try{const lv=G.liveMatch&&G.liveMatch(),ev=lv&&lv.m&&lv.m.events;if(!ev)return null;
  for(let i=ev.length-1,n=0;i>=0&&n<6000;i--,n++)if(ev[i].k!=null)return {e:ev[i],i,ev,m:lv.m};}catch(e){}return null};
 const shotXg=(c)=>{for(let i=c.i-1,n=0;i>=0&&n<40;i--,n++){const x=c.ev[i];if(x.type==='shot')return x.by===c.e.by?x.xg:null}return null};
 const wrapped=(kind,vars,rand)=>{
  const r=rand||Math.random;
  try{
   const GOALK=['goal','late','bicycleGoal','chipGoal','soloGoal'];
   if(GOALK.includes(kind)){
    const c=cur(),e=c&&c.e;
    if(e&&e.type==='goal'){
     // sjálfsmark: commentary.js notaði áður almennar marklínur („þú fallegi maður!“)
     if(e.own)return mix('own','own',vars,rand,r);
     const sc=e.score||[0,0],my=sc[e.t],th=sc[1-e.t];
     if(kind==='late'&&my===th&&r()<.65)return say(C.lateEq,vars,r);
     if(kind==='goal'){
      if(my-th>=3&&r()<.6)return say(C.rout,vars,r);
      if(e.tech==='header'&&r()<.75)return say(C.header,vars,r);
      if(!e.tech&&!e.pen){const xg=shotXg(c);if(xg!=null&&xg<.045&&r()<.75)return say(C.longshot,vars,r)}
      return mix('goal','goal',vars,rand,r);
     }
    }
    return orig(kind,vars,rand);
   }
   if(kind==='kickoff'){const lv=G.liveMatch&&G.liveMatch(),w=lv&&lv.m&&lv.m.wxInfo;
    if(w&&r()<.6){const k=C.wx[w.kind]?w.kind:w.wind>.5?'wind':w.temp<=3?'cold':w.temp>=22?'hot':w.temp>=9?'nice':null;if(k)return say(C.wx[k],{t:w.temp<0?'−'+-w.temp:w.temp,...vars},r)}}
   if(kind==='save'){const c=cur();if(c&&c.e.type==='save'&&c.e.pen)return say(C.pensave,vars,r);return mix('save','save',vars,rand,r)}
   if(kind==='end'){const c=cur(),sc=c&&c.m&&c.m.score;
    if(sc&&sc[0]===sc[1]&&r()<.6)return say(C.endDraw,vars,r);
    if(sc&&Math.abs(sc[0]-sc[1])>=3&&r()<.6)return say(C.endRout,vars,r);
    return mix('end','end',vars,rand,r)}
   if(C[kind]&&ORIGN[kind]!=null)return mix(kind,kind,vars,rand,r);
  }catch(err){}
  return orig(kind,vars,rand);
 };
 wrapped._more=1;G.commentary=wrapped;
 G.commentaryReset=()=>{recent.length=0;if(origReset)origReset()};
}

// =====================================================================
// 3) Blaðamannafundir: spurningar sem tengjast stöðu liðsins
// =====================================================================
// tags: top, bottom, loseStreak, winStreak, drawStreak, unbeaten, leaky, goalless, injuries, boardLow, start, mid, any
// a.dig = „Skjóta á“, a.praise = „Hrósa“, a.calm = „Halda ró“ (sömu takkar og áður, sömu áhrif á móral)
const PQ=[
 {tags:['top'],q:{is:'Þið eruð á toppnum. Er farið að tala um titilinn í klefanum?',en:'You are top of the table. Is the title being mentioned in the dressing room?'},a:{
  dig:{is:'„Á toppnum? Ég vissi það ekki. Ég les töfluna á hvolfi til að halda mönnum á jörðinni.“',en:'"Top? I had no idea. I read the table upside down to keep the lads grounded."'},
  praise:{is:'„Það er langt eftir og {opp} er með gott lið. Toppsætið er bara í láni.“',en:'"There is a long way to go and {opp} are a good side. Top spot is only on loan."'},
  calm:{is:'„Við tölum ekki um titla. Við tölum um næsta leik, og stundum um hádegismatinn.“',en:'"We do not talk about titles. We talk about the next game, and occasionally about lunch."'}}},
 {tags:['top','winStreak'],q:{is:'Er velgengnin að stíga mönnum til höfuðs?',en:'Is the success going to the players\' heads?'},a:{
  dig:{is:'„Það eina sem hefur stigið einhverjum til höfuðs hér er stiginn í búningageymslunni. Ég gekk á hann.“',en:'"The only thing that has gone to anyone\'s head here is the ladder in the kit room. I walked into it."'},
  praise:{is:'„Nei. {opp} myndi refsa okkur strax fyrir það. Þeir eru of góðir til að gefa okkur frí.“',en:'"No. {opp} would punish us straight away. They are too good to give us a day off."'},
  calm:{is:'„Strákarnir eru rólegir. Einn sofnaði á liðsfundinum í morgun. Það er rólegt.“',en:'"The lads are calm. One fell asleep in this morning\'s meeting. That is calm."'}}},
 {tags:['bottom'],q:{is:'Liðið er í {pos}. sæti, í fallbaráttunni. Ertu farinn að hafa áhyggjur?',en:'You are down in position {pos}, in the relegation fight. Are you worried?'},a:{
  dig:{is:'„Áhyggjur? Ég hef séð verri töflur. Reyndar ekki séð, en ég hef heyrt af þeim.“',en:'"Worried? I have seen worse tables. Well, not seen. Heard of."'},
  praise:{is:'„{opp} er sterkt lið og við þurfum að vera betri. Ég ber virðingu fyrir þeim, og töflunni.“',en:'"{opp} are strong and we must be better. I respect them, and the table."'},
  calm:{is:'„Taflan lýgur ekki, en hún er heldur ekki búin. Ég ætla ekki að lesa síðasta kaflann strax.“',en:'"The table does not lie, but it is not finished either. I am not reading the last chapter yet."'}}},
 {tags:['bottom','boardLow'],q:{is:'Stuðningsmenn eru farnir að syngja um nýjan þjálfara. Heyrirðu það?',en:'The fans have started singing about a new manager. Can you hear it?'},a:{
  dig:{is:'„Ég heyri það. Þeir syngja falskt. Ég kenni þeim betri lög þegar við förum að vinna.“',en:'"I can. They are out of tune. I will teach them better songs when we start winning."'},
  praise:{is:'„Stuðningsmennirnir eiga betra skilið, og {opp} á skilið að mæta alvöru liði. Við sýnum það.“',en:'"The fans deserve better, and {opp} deserve to face a proper team. We will show that."'},
  calm:{is:'„Ég er með heyrnartól á æfingum. Það er hlaðvarp um prjónaskap. Mjög róandi.“',en:'"I wear headphones at training. A knitting podcast. Very soothing."'}}},
 {tags:['loseStreak'],q:{is:'Þrjú töp í röð. Hvað er að?',en:'Three defeats in a row. What is wrong?'},a:{
  dig:{is:'„Ekkert sem sigur gegn {opp} lagar ekki. Ég er búinn að panta hann.“',en:'"Nothing a win over {opp} will not fix. I have already ordered one."'},
  praise:{is:'„Við höfum mætt góðum liðum og {opp} er enn eitt þeirra. En meira að segja slæmar rútuferðir enda einhvern tímann.“',en:'"We have faced good teams and {opp} are another. But even bad bus trips end eventually."'},
  calm:{is:'„Ég fór yfir leikina. Svo fór ég yfir þá aftur. Svo fór ég í sund. Sundið hjálpaði mest.“',en:'"I went through the games. Then I went through them again. Then I went swimming. The swimming helped most."'}}},
 {tags:['loseStreak','boardLow','bottom'],q:{is:'Er starfið þitt í hættu?',en:'Is your job at risk?'},a:{
  dig:{is:'„Starfið mitt er öruggt. Ég er sá eini sem kann á kaffivélina.“',en:'"My job is safe. I am the only one who knows how to work the coffee machine."'},
  praise:{is:'„Það er alltaf pressa í þessu starfi. Leikur við gott lið eins og {opp} er rétti staðurinn til að svara henni.“',en:'"There is always pressure in this job. A game against a good side like {opp} is the right place to answer it."'},
  calm:{is:'„Ég ræði ekki starfið mitt. Bara fótbolta, og stundum veðrið.“',en:'"I do not discuss my job. Only football, and sometimes the weather."'}}},
 {tags:['winStreak'],q:{is:'Þrír sigrar í röð. Hver er galdurinn?',en:'Three wins in a row. What is the secret?'},a:{
  dig:{is:'„Enginn galdur. Við erum bara betri en flestir, og {opp} fær að kynnast því.“',en:'"No secret. We are just better than most, and {opp} are about to find out."'},
  praise:{is:'„Strákarnir eiga allt hrósið. Og matráðurinn, sem fór að setja rúsínur í grautinn.“',en:'"The lads deserve all the credit. And the cook, who started putting raisins in the porridge."'},
  calm:{is:'„Ég hef ekki skipt um sokka síðan. Meira segi ég ekki.“',en:'"I have not changed my socks since. I will say no more."'}}},
 {tags:['winStreak','unbeaten'],q:{is:'Getur eitthvað stöðvað ykkur?',en:'Can anything stop you?'},a:{
  dig:{is:'„Ekki {opp}, það get ég lofað.“',en:'"Not {opp}, I can promise you that."'},
  praise:{is:'„Auðvitað. {opp} hefur gæðin til þess. Við þurfum að vera á tánum.“',en:'"Of course. {opp} have the quality. We need to be on our toes."'},
  calm:{is:'„Rauð ljós stöðva okkur. Og snjóskaflar. Annars ekki margt.“',en:'"Red lights stop us. And snowdrifts. Not much else."'}}},
 {tags:['drawStreak'],q:{is:'Þrjú jafntefli í röð. Eruð þið búnir að gleyma hvernig á að vinna?',en:'Three draws in a row. Have you forgotten how to win?'},a:{
  dig:{is:'„Við kunnum að vinna. Við erum bara svo kurteisir að við viljum ekki særa neinn. Það breytist gegn {opp}.“',en:'"We know how to win. We are just too polite to hurt anyone. That changes against {opp}."'},
  praise:{is:'„Deildin er jöfn og {opp} er gott dæmi um það. Við tökum stigin og höldum áfram.“',en:'"The league is tight and {opp} are a good example. We take the points and move on."'},
  calm:{is:'„Jafntefli er bara sigur sem stoppaði á miðri leið til að fá sér pylsu.“',en:'"A draw is just a win that stopped halfway for a hot dog."'}}},
 {tags:['leaky'],q:{is:'Þið hafið fengið á ykkur {ga} mörk. Hvað er að gerast í vörninni?',en:'You have conceded {ga} goals. What is going on at the back?'},a:{
  dig:{is:'„Vörnin er fín. Það eru mörkin sem eru vandamálið. Þau eru alltof stór.“',en:'"The defence is fine. The goals are the problem. They are far too big."'},
  praise:{is:'„Við höfum mætt góðum sóknarliðum og {opp} er það líka. Við vinnum í þessu, með keilum og þolinmæði.“',en:'"We have met good attacking sides and {opp} are one too. We are working on it, with cones and patience."'},
  calm:{is:'„Við skoðuðum þetta vel. Við fundum gatið. Nú þurfum við bara að finna hin.“',en:'"We looked into it. We found the hole. Now we just need to find the others."'}}},
 {tags:['leaky'],q:{is:'Markvörðurinn hefur fengið gagnrýni. Stendur þú með honum?',en:'Your goalkeeper has been criticised. Do you back him?'},a:{
  dig:{is:'„Algjörlega. Gagnrýnendurnir mega prófa að standa þarna sjálfir. Ég skal lána þeim hanska.“',en:'"Completely. The critics are welcome to stand there themselves. I will lend them gloves."'},
  praise:{is:'„{opp} er með frábæra sóknarmenn, svo hann fær nóg að gera. Ég treysti honum fullkomlega.“',en:'"{opp} have excellent forwards, so he will be busy. I trust him completely."'},
  calm:{is:'„Hann er rólegur. Hann æfði sig í að grípa egg alla síðustu viku. Bara tvö brotnuðu.“',en:'"He is calm. He spent last week catching eggs in training. Only two broke."'}}},
 {tags:['goalless'],q:{is:'Liðið skorar varla. Hvar eru mörkin?',en:'You barely score. Where are the goals?'},a:{
  dig:{is:'„Mörkin eru í póstinum. Þau koma á laugardaginn, beint í netið hjá {opp}.“',en:'"The goals are in the post. Arriving Saturday, straight into the {opp} net."'},
  praise:{is:'„{opp} er með sterka vörn, svo þetta verður ekki auðveldara. En boltinn hlýtur að fara inn einhvern tímann. Tölfræðin segir það.“',en:'"{opp} defend well, so it will not get easier. But the ball has to go in eventually. The statistics say so."'},
  calm:{is:'„Framherjarnir æfðu skot í gær. Einn hitti. Við erum á réttri leið.“',en:'"The strikers did shooting practice yesterday. One hit the target. We are on the right track."'}}},
 {tags:['injuries'],q:{is:'Það eru {inj} leikmenn á meiðslalistanum. Hvernig ætlarðu að stilla upp?',en:'You have {inj} players injured. How will you line up?'},a:{
  dig:{is:'„Ég á nóg af mönnum. Ef illa fer spila ég sjálfur, og {opp} vill ekki sjá það.“',en:'"I have plenty of players. If it comes to it I will play myself, and {opp} do not want to see that."'},
  praise:{is:'„Það er erfitt, sérstaklega gegn liði eins og {opp}. Sjúkraþjálfarinn er hetja vikunnar.“',en:'"It is tough, especially against a side like {opp}. The physio is the hero of the week."'},
  calm:{is:'„Sjúkraþjálfarinn er búinn að panta frosnar baunir í heildsölu. Við reddum þessu.“',en:'"The physio has ordered frozen peas in bulk. We will manage."'}}},
 {tags:['boardLow'],q:{is:'Er stjórnin búin að missa trúna á þér?',en:'Has the board lost faith in you?'},a:{
  dig:{is:'„Stjórnin og ég tölum saman á hverjum degi. Stundum svara þau.“',en:'"The board and I speak every day. Sometimes they reply."'},
  praise:{is:'„Stjórnin hefur verið þolinmóð og á betra skilið. Sigur gegn {opp}, sem er gott lið, væri góð byrjun.“',en:'"The board have been patient and deserve better. A win over {opp}, a good side, would be a start."'},
  calm:{is:'„Ég fékk jólakort frá stjórninni í fyrra. Það er gott merki.“',en:'"I got a Christmas card from the board last year. That is a good sign."'}}},
 {tags:['start'],q:{is:'Tímabilið er að hefjast. Hvert er markmiðið?',en:'The season is about to start. What is the target?'},a:{
  dig:{is:'„Að enda fyrir ofan {opp}. Það ætti ekki að vera flókið.“',en:'"To finish above {opp}. That should not be complicated."'},
  praise:{is:'„Að læra af liðum eins og {opp} og vinna sem flesta leiki. Í þessari röð.“',en:'"To learn from teams like {opp} and win as many games as possible. In that order."'},
  calm:{is:'„Að komast heilir í gegnum fyrsta leikinn. Og að finna út hvar rútan er geymd.“',en:'"To get through the first game in one piece. And to find out where the bus is parked."'}}},
 {tags:['unbeaten'],q:{is:'Þið hafið ekki tapað í fimm leikjum. Ertu hjátrúarfullur?',en:'Unbeaten in five. Are you superstitious?'},a:{
  dig:{is:'„Hjátrú er fyrir lið sem þurfa heppni. {opp} ætti að fá sér skeifu.“',en:'"Superstition is for teams that need luck. {opp} should get themselves a horseshoe."'},
  praise:{is:'„{opp} er lið sem getur bundið enda á hvaða hrinu sem er. Við berum virðingu fyrir því.“',en:'"{opp} are the kind of team that can end any run. We respect that."'},
  calm:{is:'„Nei. Bankaðu í tré. Nei, ekki þetta borð, það er úr plasti.“',en:'"No. Touch wood. No, not that table, it is plastic."'}}},
 {tags:['mid'],q:{is:'Liðið er um miðja deild. Er það nógu gott?',en:'You are mid-table. Is that good enough?'},a:{
  dig:{is:'„Miðjan er besti staðurinn. Þaðan sér maður bæði upp og niður. Sum lið sjá bara í aðra áttina.“',en:'"The middle is the best place. You can see both up and down. Some teams can only see one way."'},
  praise:{is:'„Við viljum ofar, og leikir eins og gegn {opp} sýna hvar við stöndum í raun.“',en:'"We want to go higher, and games like {opp} show where we really stand."'},
  calm:{is:'„Miðjan er eins og íslenskt sumar: hvorki of heitt né of kalt, og allir að bíða eftir einhverju.“',en:'"Mid-table is like an Icelandic summer: not too hot, not too cold, and everyone waiting for something."'}}},
 {tags:['any'],q:{is:'Hvað segirðu um veðurspána fyrir leikinn gegn {opp}?',en:'What do you make of the forecast for the {opp} game?'},a:{
  dig:{is:'„Rokið er okkar maður. {opp} hefur aldrei spilað í alvöru roki. Þeir fá að kynnast því.“',en:'"The wind is on our side. {opp} have never played in a proper gale. They will find out."'},
  praise:{is:'„{opp} spilar vel í öllum veðrum. Það er það sem gerir þá hættulega.“',en:'"{opp} are good in any weather. That is what makes them dangerous."'},
  calm:{is:'„Spáin segir rigningu, rok og slyddu. Sem sagt ósköp venjulegur leikdagur.“',en:'"Rain, wind and sleet. So, a perfectly normal matchday."'}}},
 {tags:['any'],q:{is:'Ætlarðu að breyta einhverju fyrir leikinn gegn {opp}?',en:'Will you change anything for the {opp} game?'},a:{
  dig:{is:'„Engu. Ef {opp} vill sjá eitthvað nýtt getur liðið farið í leikhús.“',en:'"Nothing. If {opp} want to see something new they can go to the theatre."'},
  praise:{is:'„Þeir eru vel skipulagðir, svo við þurfum að vera klókir. Kannski breyti ég einhverju. Kannski ekki.“',en:'"They are well organised, so we have to be clever. Maybe I change something. Maybe not."'},
  calm:{is:'„Ég skipti kannski um jakka. Lengra get ég ekki gengið í dag.“',en:'"I might change my jacket. That is as far as I will go today."'}}},
 {tags:['loseStreak','bottom'],q:{is:'Hvað sagðirðu við leikmennina eftir síðasta tap?',en:'What did you tell the players after the last defeat?'},a:{
  dig:{is:'„Ég sagði þeim að {opp} væri næsti mótherji og fengi að borga brúsann.“',en:'"I told them {opp} are next and will be picking up the bill."'},
  praise:{is:'„Að þeir væru betri en úrslitin sýndu, og að {opp} myndi ekki gefa neitt eftir.“',en:'"That they are better than the results show, and that {opp} will give us nothing."'},
  calm:{is:'„Ég sagði ekkert. Ég setti bara kökur á borðið. Stundum segja kökur meira en orð.“',en:'"I said nothing. I just put cakes on the table. Sometimes cakes say more than words."'}}},
 {tags:['winStreak','top','unbeaten'],q:{is:'{boss} segir að heppnin hafi verið með ykkur undanfarið. Er það rétt?',en:'{boss} says luck has been on your side lately. Is that right?'},a:{
  dig:{is:'„Heppni? Við höfum æft heppni í allt sumar. Það kallast vinnusemi.“',en:'"Luck? We have been practising luck all summer. It is called hard work."'},
  praise:{is:'„{boss} veit hvað hann syngur og liðið hans er sterkt. Við tökum þessu sem hrósi.“',en:'"{boss} knows what he is talking about and his team is strong. We will take it as a compliment."'},
  calm:{is:'„Ef þetta er heppni ætla ég að kaupa lottómiða á leiðinni heim.“',en:'"If this is luck I am buying a lottery ticket on the way home."'}}},
 {tags:['any'],q:{is:'Hvernig er stemningin í klefanum fyrir leikinn gegn {opp}?',en:'What is the mood in the dressing room before the game against {opp}?'},a:{
  dig:{is:'„Svo góð að ég þurfti að lækka í tónlistinni. {opp} fær að heyra hana í kvöld.“',en:'"So good I had to turn the music down. {opp} will get to hear it tonight."'},
  praise:{is:'„Góð. Allir vita að {opp} er alvöru lið og enginn vogar sér að mæta of seint.“',en:'"Good. Everyone knows {opp} are a proper team and nobody dares to be late."'},
  calm:{is:'„Einhver kláraði sjampóið. Það er verið að rannsaka málið.“',en:'"Somebody used up the shampoo. An investigation is under way."'}}},
 {tags:['any'],q:{is:'Hvað borða leikmennirnir fyrir svona leik?',en:'What do the players eat before a game like this?'},a:{
  dig:{is:'„Pasta. {opp} má fá afganginn eftir leik.“',en:'"Pasta. {opp} can have the leftovers afterwards."'},
  praise:{is:'„Það sama og {opp}, sýnist mér á hlaupatölunum þeirra. Við tökum þetta alvarlega.“',en:'"The same as {opp}, judging by their running numbers. We take this seriously."'},
  calm:{is:'„Ég veit það ekki. Kokkurinn talar ekki við mig eftir fiskibollumálið.“',en:'"I do not know. The chef stopped talking to me after the fishcake affair."'}}},
 {tags:['any'],q:{is:'Er einhver í liði andstæðinganna sem þú óttast sérstaklega?',en:'Is there anyone at {opp} you particularly fear?'},a:{
  dig:{is:'„Bara rútubílstjórinn. Hann leggur alltaf í stæðið mitt.“',en:'"Only the bus driver. He always parks in my space."'},
  praise:{is:'„Þeir eru með gæði um allan völl. Ég gæti talið þá upp en þá verðum við hér í allan dag.“',en:'"They have quality all over the pitch. I could list them, but we would be here all day."'},
  calm:{is:'„Ég óttast bara köngulær og aðalfundi.“',en:'"I only fear spiders and annual general meetings."'}}},
 {tags:['any'],q:{is:'Hvert er leynivopnið í dag?',en:'What is the secret weapon today?'},a:{
  dig:{is:'„Ef ég segi það er það ekki leyndarmál. {opp} kemst að því eftir tíu mínútur.“',en:'"If I told you it would not be secret. {opp} will find out after ten minutes."'},
  praise:{is:'„Vinnusemi. Það dugar ekkert minna gegn {opp}.“',en:'"Hard work. Nothing less will do against {opp}."'},
  calm:{is:'„Kaffið hennar Gerðu. Það er líka hálfgert vopn.“',en:'"Gerða\'s coffee. It is also something of a weapon."'}}},
 {tags:['any'],q:{is:'Þú varst með trefil í síðasta viðtali en ekki núna. Hvað gerðist?',en:'You wore a scarf in the last interview but not today. What happened?'},a:{
  dig:{is:'„Hann er í þvotti. {opp} verður það líka eftir leik.“',en:'"It is in the wash. So will {opp} be after the game."'},
  praise:{is:'„Ég gaf stuðningsmanni hann. Þau eiga það skilið, og það er kalt í stúkunni þegar mótherjinn er svona góður.“',en:'"I gave it to a supporter. They deserve it, and it will be cold watching {opp} press us."'},
  calm:{is:'„Ég týndi honum. Ef þið finnið hann, hann er grænn og lyktar af grasi.“',en:'"I lost it. If you find it, it is green and smells of grass."'}}},
 {tags:['any'],q:{is:'Hversu vel hefurðu undirbúið þig fyrir leikinn gegn {opp}?',en:'How much have you studied {opp}?'},a:{
  dig:{is:'„Nóg til að sofna tvisvar yfir upptökunum.“',en:'"Enough to fall asleep twice during the videos."'},
  praise:{is:'„Mjög mikið. Þeir eru erfiðir að lesa og enn erfiðari að stoppa.“',en:'"A great deal. They are hard to read and even harder to stop."'},
  calm:{is:'„Ég horfði á rangan leik í klukkutíma. Hann var samt ágætur.“',en:'"I watched the wrong match for an hour. It was quite good, though."'}}},
 {tags:['any'],q:{is:'Hvað þarf til að vinna þennan leik?',en:'What does it take to win this game?'},a:{
  dig:{is:'„Eitt mark meira en {opp}. Ég hef gert þetta áður.“',en:'"One goal more than {opp}. I have done this before."'},
  praise:{is:'„Okkar besta dag. {opp} gefur engum neitt.“',en:'"Our best day. {opp} give nothing away."'},
  calm:{is:'„Mörk. Ég hef lesið mér til um þetta.“',en:'"Goals. I have read up on it."'}}},
 {tags:['any'],q:{is:'Aðstoðarþjálfarinn segist hafa valið liðið. Er það rétt?',en:'Your assistant claims he picked the team. Is that true?'},a:{
  dig:{is:'„Hann valdi vatnsflöskurnar. Ég valdi liðið sem vinnur leikinn.“',en:'"He picked the water bottles. I picked the team that beats {opp}."'},
  praise:{is:'„Við gerum þetta saman. Gegn {opp} þarf að minnsta kosti tvo heila.“',en:'"We do it together. Against {opp} you need at least two brains."'},
  calm:{is:'„Ef við vinnum valdi ég það. Ef við töpum var það hann.“',en:'"If we win, I did. If we lose, he did."'}}},
 {tags:['any'],q:{is:'Hvað ætlarðu að segja við liðið rétt fyrir leik?',en:'What will you tell the team right before kick-off?'},a:{
  dig:{is:'„Að {opp} hafi sofið illa. Ég heyrði það í gegnum vegginn.“',en:'"That {opp} are nervous. I heard it through the wall."'},
  praise:{is:'„Að bera virðingu fyrir mótherjanum og hlaupa samt hraðar.“',en:'"To respect {opp} and still run faster."'},
  calm:{is:'„Að reima skóna. Þú trúir ekki hvað það gleymist oft.“',en:'"To tie their boots. You would not believe how often they forget."'}}},
 {tags:['any'],q:{is:'Áhorfendur kvarta yfir löngum röðum í sjoppunni. Hvað segirðu við þá?',en:'Fans complain about long queues at the kiosk. What do you say to them?'},a:{
  dig:{is:'„Farið í röðina þegar {opp} er með boltann. Þið missið af engu.“',en:'"Queue when {opp} have the ball. You will not miss anything."'},
  praise:{is:'„Mætið snemma. Leikur gegn {opp} á skilið fulla stúku og heitar pylsur.“',en:'"Come early. A game against {opp} deserves a full stand and hot hot dogs."'},
  calm:{is:'„Ég er sjálfur búinn að standa þar síðan á þriðjudag.“',en:'"I have been standing there myself since Tuesday."'}}},
 {tags:['any'],q:{is:'Ertu með einhverja hjátrú á leikdegi?',en:'Do you have any superstitions on match day?'},a:{
  dig:{is:'„Já, ég trúi því að {opp} tapi. Það hefur reynst vel.“',en:'"Yes, I believe {opp} will lose. It has worked well."'},
  praise:{is:'„Ég banka í við þegar einhver hrósar mótherjanum. Hann er góður, svo hurðin er orðin ansi þunn.“',en:'"I knock on wood when somebody mentions {opp}. My door is getting very thin."'},
  calm:{is:'„Vinstri sokkinn fyrst. Einu sinni gleymdi ég hægri og við gerðum jafntefli.“',en:'"Left sock first. Once I forgot the right one and we drew."'}}},
 {tags:['any'],q:{is:'Hvernig sofnar þjálfari kvöldið fyrir leik gegn {opp}?',en:'How does a manager fall asleep the night before facing {opp}?'},a:{
  dig:{is:'„Eins og barn. Það er {boss} sem vakir.“',en:'"Like a baby. It is {boss} who is awake."'},
  praise:{is:'„Illa. {opp} er þannig lið. Ég teiknaði þrjú leikkerfi á koddaverið.“',en:'"Badly. {opp} are that kind of team. I drew three formations on the pillowcase."'},
  calm:{is:'„Ég tel varnarmenn sem hoppa yfir girðingu. Einn þeirra datt.“',en:'"I count defenders jumping over a fence. One of them fell."'}}}
];
G.MORE.press=PQ;
const teamStatus=()=>{
 const s=G.S,c=s&&s.clubs[s.user];if(!c)return null;const lg=G.leagueOf&&G.leagueOf(c),row=lg&&lg.table&&lg.table[c.id];
 const tags=[],inj=G.squad(c.id).filter(p=>p.inj>0).length;let rank=0;
 if(row){
  const st=G.standings(lg),n=st.length;rank=st.findIndex(x=>x.id===c.id)+1;const form=row.form||'';
  if(!row.p)tags.push('start');
  else{
   if(row.p>=3&&rank===1)tags.push('top');
   if(row.p>=3&&rank>n-3)tags.push('bottom');
   if(row.p>=3&&rank>3&&rank<=n-3)tags.push('mid');
   if(/LLL$/.test(form))tags.push('loseStreak');
   if(/WWW$/.test(form))tags.push('winStreak');
   if(/DDD$/.test(form))tags.push('drawStreak');
   if(form.length>=5&&!form.includes('L'))tags.push('unbeaten');
   if(row.p>=4&&row.ga/row.p>=2)tags.push('leaky');
   if(row.p>=4&&row.gf/row.p<.8)tags.push('goalless');
   if(row.p>=3&&(c.conf??50)<25)tags.push('boardLow');
  }
 }
 if(inj>=3)tags.push('injuries');
 return {tags,rank,ga:row?row.ga:0,inj};
};
// fast val út frá leiknum (sama spurning þótt skjárinn sé teiknaður aftur)
const statusQ=f=>{
 const h=hash((f.d??f.day??'')+'|'+f.h+'|'+f.a+'|morefun');if(h%100>=55)return null;
 const st=teamStatus();if(!st)return null;
 let cand=PQ.filter(q=>q.tags.some(t=>st.tags.includes(t)));if(!cand.length)cand=PQ.filter(q=>q.tags.includes('any'));
 if(!cand.length)return null;
 // sama spurning kemur ekki aftur fyrr en eftir tíu fundi; valið er geymt á leiknum svo hún breytist ekki þótt skjárinn sé teiknaður aftur
 const g=G.S;if(f.pq!=null&&PQ[f.pq])return {q:PQ[f.pq],st};
 const rec=g.pqR=g.pqR||[],fresh=cand.filter(q=>!rec.includes(PQ.indexOf(q))),any=PQ.filter(q=>q.tags.includes('any')&&!rec.includes(PQ.indexOf(q))),src=fresh.length?fresh:any.length?any:cand,q=src[(h>>>8)%src.length];
 f.pq=PQ.indexOf(q);rec.push(f.pq);if(rec.length>10)rec.shift();return {q,st};
};
if(G.pressFor&&G.pressAnswer&&!G.pressFor._more){
 const oFor=G.pressFor,oAns=G.pressAnswer;
 const varsOf=(pc,st)=>({opp:pc.opp.name,boss:pc.boss.n,pos:st.rank,ga:st.ga,inj:st.inj});
 const pf=f=>{const pc=oFor(f);if(!pc)return pc;try{const x=statusQ(f);if(x){pc.q=fill(Lx(x.q.q),varsOf(pc,x.st));pc.status=x.q.tags}}catch(e){}return pc};
 pf._more=1;G.pressFor=pf;
 G.pressAnswer=(f,kind,own)=>{
  if(own)return oAns(f,kind,own); // svar úr minni blaðamannsins (pressmem.js)
  let item=null;
  try{const pc=!f.pc&&oFor(f),x=pc&&statusQ(f);if(x){const a=x.q.a[kind]||x.q.a.calm,v=varsOf(pc,x.st);item={is:fill(a.is,v),en:fill(a.en,v)}}}catch(e){}
  if(!item)return oAns(f,kind);
  // rivals.js velur svarið með G.pickNew: við skiptum því út fyrir eitt kall (áhrif á móral o.fl. haldast óbreytt)
  const pn=G.pickNew;let first=true;G.pickNew=a=>{if(first){first=false;return item}return pn(a)};
  try{return oAns(f,kind)}finally{G.pickNew=pn}
 };
}

// =====================================================================
// 4) Aðstoðarþjálfarinn utan dagskrár (bætist aftast í leikgreininguna)
// =====================================================================
const AQ={
 win:[
  {is:'Ég kann vel við svona daga. Ég ætla að leyfa mér tvær pylsur á leiðinni heim.',en:'I like days like this. I am allowing myself two hot dogs on the way home.'},
  {is:'Rútuferðin heim verður skemmtileg. Ég er búinn að biðja bílstjórann að lækka ekki í útvarpinu.',en:'The bus home will be fun. I have asked the driver not to turn the radio down.'},
  {is:'Konan mín spurði hvort þetta hefði verið mitt lið. Ég sagði já. Hún trúði mér ekki.',en:'My wife asked if that was my team. I said yes. She did not believe me.'},
  {is:'Ég sá vallarstjórann brosa. Það gerist tvisvar á ári.',en:'I saw the groundsman smile. That happens twice a year.'},
  {is:'Nú get ég mætt í fjölskylduboðið á sunnudaginn án þess að frændi minn spyrji um vörnina.',en:'Now I can go to the family lunch on Sunday without my uncle asking about the defence.'},
  {is:'Ég skrifaði orðið VINNA á töfluna fyrir leik. Það virkaði. Næst skrifa ég VINNA STÓRT.',en:'I wrote WIN on the whiteboard before the game. It worked. Next time I am writing WIN BIG.'}
 ],
 bigwin:[
  {is:'Vallarþulurinn bað um launahækkun eftir öll þessi mörk. Ég styð það.',en:'The announcer has asked for a pay rise after all those goals. I support it.'},
  {is:'Ég vissi ekki að við kynnum þetta. Ég held að strákarnir hafi ekki vitað það heldur.',en:'I did not know we could do that. I do not think the lads knew either.'},
  {is:'Ég ætla að prenta út úrslitin og hengja þau á ísskápinn.',en:'I am printing out the result and sticking it on the fridge.'}
 ],
 draw:[
  {is:'Jafntefli. Eins og pylsa án sinneps: ekkert að henni, en maður saknar einhvers.',en:'A draw. Like a hot dog without mustard: nothing wrong with it, but something is missing.'},
  {is:'Eitt stig. Í skýrslunni til stjórnarinnar ætla ég að kalla þetta þriðjung af sigri. Það hljómar betur.',en:'One point. In my report to the board I will call it a third of a win. Sounds better.'},
  {is:'Mamma hringdi og spurði hvort við hefðum unnið. Ég sagði svona næstum því. Hún sagði að það væru ekki úrslit.',en:'Mum rang to ask if we won. I said sort of. She said that is not a result.'},
  {is:'Jafnt. Ég er bæði sáttur og ósáttur. Aðallega svangur.',en:'Level. I am both happy and unhappy. Mostly hungry.'},
  {is:'Sláttuvélin náði betri árangri en við í dag: hún kláraði allavega hringinn sinn.',en:'The mower did better than us today: at least it finished its lap.'},
  {is:'Stig er stig er stig. Ég er farinn að hljóma eins og Siggi Súpa.',en:'A point is a point is a point. I am starting to sound like Siggi Soup.'}
 ],
 loss:[
  {is:'Þetta var ekki okkar dagur. Ég er farinn að halda að þetta hafi ekki heldur verið okkar vika.',en:'Not our day. I am starting to think it was not our week either.'},
  {is:'Ég horfi á leikinn aftur í kvöld. Kannski fer hann betur í annað skiptið.',en:'I will watch it again tonight. Maybe it ends better the second time.'},
  {is:'Rútuferðin heim verður hljóðlát. Ég keypti kleinur handa öllum. Kleinur laga margt.',en:'The bus home will be quiet. I bought doughnuts for everyone. Doughnuts fix a lot.'},
  {is:'Ég sagði strákunum að meira að segja sólin tapi á hverjum vetri hérna. Hún kemur samt alltaf aftur.',en:'I told the lads even the sun loses every winter here. It always comes back.'},
  {is:'Ég hef séð verri frammistöðu. Aðallega á æfingum, en samt.',en:'I have seen worse performances. Mostly in training, but still.'},
  {is:'Ég ætla ekki að kenna dómaranum um. Ég kenni vindinum um. Hann getur ekki svarað fyrir sig.',en:'I am not blaming the referee. I am blaming the wind. It cannot answer back.'}
 ],
 bigloss:[
  {is:'Köllum þetta bara æfingaleik. Sem taldi. Því miður.',en:'Let us call it a friendly. That counted. Unfortunately.'},
  {is:'Ég slekk á símanum í tvo daga. Ef stjórnin spyr þá er ég á fjöllum.',en:'I am switching my phone off for two days. If the board asks, I am up a mountain.'},
  {is:'Eftir svona leik fer maður beint í heita pottinn og ræðir ekkert nema veðrið.',en:'After a game like that you go straight to the hot tub and talk about nothing but the weather.'}
 ],
 half:[
  {is:'Ég er búinn að hella upp á. Sumir þurfa kaffi, aðrir þurfa skammir.',en:'The coffee is on. Some need coffee, others need a telling-off.'},
  {is:'Sjúkraþjálfarinn spyr hvort hann eigi að taka fram frosnu baunirnar eða kökurnar. Ég sagði hvort tveggja.',en:'The physio is asking whether to get out the frozen peas or the cakes. I said both.'},
  {is:'Ég er með þrjár ræður tilbúnar. Ég veit ekki enn hver þeirra passar.',en:'I have three speeches ready. I do not know yet which one fits.'},
  {is:'Seinni hálfleikur verður betri. Ég veit það ekki, en ég segi það alltaf.',en:'The second half will be better. I do not know that, but I always say it.'}
 ]
};
G.MORE.assistant=AQ;
G.assistantQuip=(score,u,half,seed)=>{
 const o=1-u,d=score[u]-score[o];
 const key=half?'half':d>=3?'bigwin':d>0?'win':d===0?'draw':d<=-3?'bigloss':'loss';
 const h=hash(seed+'|'+key);
 if((h%100)>=(half?40:70))return null; // ekki í hvert sinn, svo þetta verði ekki þreytt
 let list=AQ[key];if((key==='bigwin'||key==='bigloss')&&(h>>>7)%2)list=AQ[key==='bigwin'?'win':'loss'];
 const q=list[(h>>>10)%list.length];
 return (is()?G.pair('Utan dagskrár: „'+q.is+'“','Off the record: "'+q.en+'"'):G.pair('Off the record: "'+q.en+'"','Utan dagskrár: „'+q.is+'“'));
};
if(G.matchAnalysis&&!G.matchAnalysis._more){
 const oMA=G.matchAnalysis;
 const ma=(st,ev,u,score,ratings,style,half)=>{
  const L=oMA(st,ev,u,score,ratings,style,half);
  try{const xs=(st||[]).map(z=>Math.round((z&&z.xg||0)*100)).join(',');
   const seed=half?score.join('-')+'|'+u+'|'+((G.S&&G.S.day)||0):score.join('-')+'|'+xs+'|'+(ev?ev.length:0)+'|'+u;
   const q=G.assistantQuip(score,u,!!half,seed);if(q&&Array.isArray(L))L.push(q)}catch(e){}
  return L};
 ma._more=1;G.matchAnalysis=ma;
}
})(globalThis.G);
