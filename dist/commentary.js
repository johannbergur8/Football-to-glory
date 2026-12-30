// Lýsandinn: skáldaður íþróttafréttamaður (Geiri Gjallarhorn) og sérfræðingurinn hans (Siggi Súpa)
// skjóta inn línum í atvikalistann. Nöfn leikmanna standa alltaf í nefnifalli (fremst eða á eftir kommu).
(function(G){
'use strict';
const L={
 goal:[
  {is:'„MAAAARK! {player}! Ég er staðinn upp og sest ekki aftur fyrr en í hálfleik!“',en:'"GOOOAL! {player}! I am on my feet and I am not sitting down until half time!"'},
  {is:'„Boltinn í netinu! {player}, þú fallegi maður!“',en:'"In the net! {player}, you beautiful man!"'},
  {is:'„Markvörðurinn fór í rétt horn. Boltinn fór bara í hitt.“',en:'"The keeper went the right way. The ball just went the other."'},
  {is:'„Þetta var ekki fast skot, en það var nógu fast. Mörk eru ekki gefin fyrir fegurð.“ — Siggi Súpa',en:'"Not a hard shot, but hard enough. They don\'t award goals for beauty." — Siggi Soup'},
  {is:'„{club} skorar! Einhver í stúkunni hellti kakóinu sínu yfir þrjá aðra.“',en:'"{club} score! Somebody in the stand just spilled hot chocolate over three people."'},
  {is:'„Ég sá þetta koma. Ég sagði það reyndar ekki upphátt, en ég sá það.“ — Siggi Súpa',en:'"I saw that coming. I didn\'t say it out loud, but I saw it." — Siggi Soup'},
  {is:'„{player} fagnar eins og hann hafi unnið lottóið. Sem er rétt, á knattspyrnumáli.“',en:'"{player} celebrates like he has won the lottery. Which, in football terms, he has."'},
  {is:'„Varnarmennirnir horfa hver á annan. Enginn vill taka þetta á sig.“',en:'"The defenders are looking at each other. Nobody wants to own that one."'}
 ],
 bicycleGoal:[
  {is:'„HJÓLHESTASPYRNA! Ég hef séð þetta einu sinni áður og það var í draumi!“',en:'"BICYCLE KICK! I have seen this once before and it was in a dream!"'},
  {is:'„{player} fer á hvolf og boltinn í netið! Siggi Súpa er staðinn upp í fyrsta sinn í tíu ár.“',en:'"{player} goes upside down and it is in! Siggi Soup is on his feet for the first time in ten years."'}
 ],
 chipGoal:[
  {is:'„Vippa! Markvörðurinn horfir á boltann svífa yfir sig eins og fugl sem hann nær ekki.“',en:'"A chip! The keeper watches it float over him like a bird he cannot catch."'},
  {is:'„Þvílík ró. {player} lyftir honum yfir markvörðinn eins og hann sé á æfingu.“',en:'"Such calm. {player} lifts it over the keeper as if it were training."'}
 ],
 soloGoal:[
  {is:'„{player} fer framhjá varnarmanninum, lítur upp og klárar! Varnarmaðurinn er enn að leita að boltanum.“',en:'"{player} goes past the defender, looks up and finishes! The defender is still looking for the ball."'},
  {is:'„Einleikur! Varnarmennirnir stóðu eins og keilur á bílastæði.“',en:'"A solo goal! The defenders stood there like cones in a car park."'}
 ],
 skill:[
  {is:'„Þarna fór varnarmaðurinn í kaffi, sko! Áhorfendur elska þetta.“',en:'"The defender went off for coffee there! The crowd love it."'},
  {is:'„Hann sólar hann! Siggi Súpa segir að þetta hafi verið óþarfi. Siggi Súpa brosir samt.“',en:'"He skins him! Siggi Soup says that was unnecessary. Siggi Soup is smiling, though."'},
  {is:'„Boltinn límdur við fótinn. Varnarmaðurinn fékk ekki einu sinni að snerta treyjuna.“',en:'"The ball glued to his foot. The defender did not even get to touch his shirt."'}
 ],
 // hver brella á sínar línur svo lýsingin passi við það sem sést á vellinum
 skill_klobbi:[
  {is:'„KLOBBI! Siggi Súpa er staðinn upp. Það gerist tvisvar á ári.“',en:'"NUTMEG! Siggi Soup is on his feet. That happens twice a year."'},
  {is:'„Beint í gegnum klofið! Þar þarf að loka dyrunum, Siggi, það er dragsúgur.“',en:'"Straight through the legs! Somebody shut that door, Siggi, there is a draught."'}
 ],
 skill_elastico:[
  {is:'„Út með utanfótarsnertingu og inn með innanfótar! Ég reyndi þetta heima. Lampinn er ónýtur.“',en:'"Out with the outside of the boot, in with the inside! I tried that at home. The lamp is gone."'},
  {is:'„Hvert fór boltinn? Siggi veit það ekki. Ég veit það ekki. Varnarmaðurinn veit það alls ekki.“',en:'"Where did the ball go? Siggi does not know. I do not know. The defender certainly does not know."'}
 ],
 skill_ruletta:[
  {is:'„Heill snúningur á boltanum! Siggi Súpa svimar og er samt sitjandi.“',en:'"A full spin on the ball! Siggi Soup is dizzy and he is sitting down."'},
  {is:'„Hringur og burt! Svona snýst þvottavélin mín líka, bara með meiri látum.“',en:'"Round and away! My washing machine spins like that, only louder."'}
 ],
 skill_sombrero:[
  {is:'„Hann vippar yfir hann og sækir boltann hinum megin! Eins og póstsending til sjálfs sín.“',en:'"He lifts it over him and collects it on the other side! Like posting a parcel to yourself."'},
  {is:'„Yfir hausinn! Varnarmaðurinn horfir upp, Siggi horfir upp, ég horfi upp.“',en:'"Over the head! The defender looks up, Siggi looks up, I look up."'}
 ],
 skill_regnbogi:[
  {is:'„REGNBOGI! Með hælnum yfir allt saman! Siggi, haltu á hitabrúsanum mínum.“',en:'"A RAINBOW FLICK! With the heel, over everything! Siggi, hold my flask."'},
  {is:'„Svona á bara að vera til á YouTube! Þetta gerðist hér, hjá okkur, og ég missti næstum af því út af kleinunni!“',en:'"That should only exist on YouTube! It happened here, in front of us, and I nearly missed it because of a doughnut!"'}
 ],
 skill_hael:[
  {is:'„Með hælnum! Hann á augu í hnakkanum, Siggi. Mömmur eiga þau líka.“',en:'"With the heel! He has eyes in the back of his head, Siggi. Mothers have those too."'},
  {is:'„Hælsnerting og farinn! Varnarmaðurinn er enn að tala við skuggann.“',en:'"A touch of heel and he is gone! The defender is still talking to the shadow."'}
 ],
 bicycle:[
  {is:'„Hann reynir hjólhestaspyrnu! Djarft, Siggi. Djarft.“',en:'"He tries a bicycle kick! Bold, Siggi. Bold."'}
 ],
 late:[
  {is:'„Á {min}. MÍNÚTU! Ég er búinn að missa röddina og heyrnartólin!“',en:'"IN MINUTE {min}! I have lost my voice and my headphones!"'},
  {is:'„Þið sem fóruð snemma heim til að losna við umferðina: þið misstuð af þessu.“',en:'"Those of you who left early to beat the traffic: you missed this."'},
  {is:'„Dramatík! Siggi Súpa er farinn að gráta í tölfræðiblöðin.“',en:'"Drama! Siggi Soup is weeping onto the stats sheets."'},
  {is:'„Þjálfarinn hleypur út á völl. Dómarinn bendir honum vingjarnlega til baka.“',en:'"The manager is running onto the pitch. The referee politely points him back."'}
 ],
 own:[
  {is:'„Úff. Boltinn fór af hnénu og inn. Það verður ekki sýnt á afmælinu hans.“',en:'"Oof. Off the knee and in. That will not be shown at his birthday party."'}
 ],
 save:[
  {is:'„Hvílík varsla! Hendur eins og ryksuga.“',en:'"What a save! Hands like a vacuum cleaner."'},
  {is:'„Markvörðurinn ver og lítur í kringum sig eins og hann eigi von á lófaklappi. Hann fær það.“',en:'"The keeper saves and looks around as if expecting applause. He gets it."'},
  {is:'„Beint á hann. Hefði verið mark ef markvörðurinn hefði staðið annars staðar.“ — Siggi Súpa',en:'"Straight at him. Would have been a goal if the keeper had stood somewhere else." — Siggi Soup'},
  {is:'„Hann ver með andlitinu. Ekki mælt með því, en virkar.“',en:'"Saved with the face. Not recommended, but effective."'}
 ],
 miss:[
  {is:'„Framhjá! Boltinn er enn að fljúga. Hann lendir einhvers staðar í næsta bæjarfélagi.“',en:'"Wide! The ball is still travelling. It will land in the next town."'},
  {is:'„Þetta skot hefði hitt markið ef markið hefði verið þremur metrum til vinstri.“',en:'"That shot would have hit the target if the goal had been three metres to the left."'},
  {is:'„Hann horfir á takkaskóna sína. Skórnir neita allri ábyrgð.“',en:'"He looks down at his boots. The boots deny all responsibility."'},
  {is:'„Ég hefði skorað úr þessu. Í tölvuleik. Á auðveldasta stigi.“ — Siggi Súpa',en:'"I would have scored that. In a video game. On easy." — Siggi Soup'},
  {is:'„Áhorfandi í þriðju röð grípur boltann og fær dynjandi lófaklapp. Besta snerting dagsins.“',en:'"A fan in row three catches it and gets a standing ovation. Best touch of the day."'}
 ],
 yellow:[
  {is:'„Gult spjald. Hann lítur á dómarann eins og hann hafi aldrei séð fótbolta áður.“',en:'"Yellow card. He looks at the referee as if he has never seen football before."'},
  {is:'„Dómarinn skrifar í litlu bókina sína. Það er vonandi ekki ástarljóð.“',en:'"The referee writes in his little book. Hopefully not a love poem."'},
  {is:'„Klassískt taktískt brot. Fallegt á sinn ljóta hátt.“ — Siggi Súpa',en:'"A classic tactical foul. Beautiful in its own ugly way." — Siggi Soup'}
 ],
 red:[
  {is:'„RAUTT! Hann gengur út af hægt, eins og hann voni að dómarinn skipti um skoðun. Hann gerir það ekki.“',en:'"RED! He walks off slowly, hoping the referee changes his mind. He does not."'},
  {is:'„Rautt spjald. Þetta verður langt kvöld í sturtunni.“',en:'"Red card. That is a long evening in the shower."'}
 ],
 corner:[
  {is:'„Hornspyrna. Allir stærstu mennirnir rölta inn í teig eins og í biðröð í bakaríi.“',en:'"Corner. All the big men stroll into the box like a queue at the bakery."'},
  {is:'„Enn ein hornspyrnan. Ég er farinn að telja þær í svefni.“',en:'"Another corner. I am counting them in my sleep."'}
 ],
 offside:[
  {is:'„Flaggið fer upp. Hann var rangstæður um hálft nef.“',en:'"Flag up. Offside by half a nose."'},
  {is:'„Rangstaða. Hann lagði af stað um það bil sekúndu of snemma, eins og ég í vinnuna.“',en:'"Offside. He set off about a second too early, like me leaving work."'},
  {is:'„Aðstoðardómarinn hefur augu eins og fálki. Eða góð gleraugu.“',en:'"The linesman has the eyes of a hawk. Or good glasses."'}
 ],
 half:[
  {is:'„Hálfleikur. Ég ætla að fá mér pylsu og endurskoða allt sem ég hef sagt.“',en:'"Half time. I am going to get a hot dog and reconsider everything I have said."'},
  {is:'„Hálfleikur. Siggi Súpa, hvað þarf að breytast? — Úrslitin, Geiri.“',en:'"Half time. Siggi, what needs to change? — The score, Geiri."'},
  {is:'„Liðin ganga til búningsklefa. Þar verður ýmislegt sagt sem ekki fer í sjónvarpið.“',en:'"The teams head in. Things will be said in there that will not make it onto TV."'}
 ],
 end:[
  {is:'„Flautað af! Þetta var Geiri Gjallarhorn, ásamt Sigga Súpu sem er sofnaður.“',en:'"Full time! This was Geiri Gjallarhorn, alongside Siggi Soup, who has fallen asleep."'},
  {is:'„Leik lokið. Ég fer heim og segi konunni að ég hafi spáð þessu.“',en:'"It is over. I am going home to tell my wife I predicted this."'},
  {is:'„Búið. Vallarstarfsmennirnir byrja strax að tína upp kaffibollana.“',en:'"Done. The groundstaff are already collecting the coffee cups."'}
 ],
 injury:[
  {is:'„Hann liggur eftir. Sjúkraþjálfarinn hleypur inn með töskuna og eitthvað sem lítur út eins og frosnar baunir.“',en:'"He stays down. The physio runs on with the bag and what looks like a pack of frozen peas."'}
 ],
 sub:[
  {is:'„Skipting. Hann gengur út af á hraða sem bendir til þess að liðið sé yfir. Eða að hann sé þreyttur.“',en:'"A substitution. He walks off at a pace suggesting his team are ahead. Or that he is tired."'},
  {is:'„Ferskir fætur inn á. Hann hitaði upp í hálftíma og er tilbúinn að hlaupa á vegg.“',en:'"Fresh legs on. He has warmed up for half an hour and is ready to run through a wall."'}
 ],
 penalty:[
  {is:'„VÍTI! Áhorfendur halda niðri í sér andanum. Einn hefur gert það of lengi og er orðinn blár.“',en:'"PENALTY! The crowd hold their breath. One of them has done it too long and gone blue."'},
  {is:'„Víti! Dómarinn bendir á punktinn af sannfæringu manns sem hefur aldrei efast um neitt.“',en:'"Penalty! The referee points to the spot with the confidence of a man who has never doubted anything."'}
 ],
 penmiss:[
  {is:'„Hann klúðrar vítinu! Boltinn fer upp í stúku og þaðan beint inn í goðsögnina.“',en:'"He misses the penalty! Into the stand and straight into legend."'}
 ],
 kickoff:[
  {is:'„Komið þið sæl og velkomin! Geiri Gjallarhorn hér, og við hliðina á mér er Siggi Súpa með þrjá hitabrúsa.“',en:'"Hello and welcome! Geiri Gjallarhorn here, and next to me is Siggi Soup with three flasks."'},
  {is:'„Þá er flautað til leiks! Völlurinn er grænn, boltinn er hringlaga og ég er tilbúinn.“',en:'"And we are under way! The pitch is green, the ball is round and I am ready."'},
  {is:'„Leikurinn er hafinn. Siggi Súpa spáir 2–1. Hann spáir alltaf 2–1.“',en:'"We are off. Siggi Soup predicts 2–1. He always predicts 2–1."'}
 ]
};
const RATE={bicycleGoal:1,chipGoal:1,soloGoal:1,skill:.5,skill_klobbi:.8,skill_elastico:.8,skill_ruletta:.8,skill_sombrero:.8,skill_regnbogi:1,skill_hael:.8,bicycle:1,goal:1,late:1,own:1,save:.35,miss:.3,yellow:.45,red:1,corner:.08,offside:.35,half:1,end:1,injury:1,sub:.18,penalty:1,penmiss:1,kickoff:1};
const recent=[];
G.commentary=(kind,vars,rand)=>{
 const list=L[kind];if(!list)return '';const r=rand||Math.random;if(r()>(RATE[kind]??.3))return '';
 const pool=list.filter(x=>!recent.includes(x));const pick=(pool.length?pool:list)[Math.floor(r()*(pool.length||list.length))];
 recent.push(pick);if(recent.length>14)recent.shift();
 let s=G.lang==='is'?pick.is:pick.en;for(const k in vars||{})s=s.split('{'+k+'}').join(vars[k]);return s;
};
G.commentaryReset=()=>{recent.length=0};
})(globalThis.G=globalThis.G||{});
