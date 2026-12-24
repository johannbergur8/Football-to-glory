// Fyndin atvik í leikjum, furðufréttir úr deildinni og brandari vikunnar.
// Allt er frumsamið. Raunverulegir leikmenn eru aldrei nafngreindir í þessu:
// þá er talað um „markvörð X“ eða „einn leikmanna X“ í staðinn.
(function(G){
'use strict';
const S=()=>G.S,L=o=>(G.lang==='is'?G.pair(o.is,o.en):G.pair(o.en,o.is));
const fill=(s,v)=>G.isFix(G.fill(s,v));

// --- Atvik í leikjum (hafa engin áhrif á úrslit) ---
const MOMENTS=[
 {a:'dog',is:'Hundur hleypur inn á völlinn og eltir boltann í hálfa mínútu. Fyrsta snertingin hans þykir betri en hjá flestum á vellinum.',en:'A dog runs onto the pitch and chases the ball for half a minute. Its first touch is better than most of the players\'.'},
 {a:'gull',is:'Mávur sest á þverslána og neitar að fara. Leikurinn er stöðvaður á meðan vallarstarfsmaður veifar handklæði.',en:'A seagull lands on the crossbar and refuses to leave. Play stops while a steward waves a towel at it.'},
 {a:'wind',is:'{gk} sparkar út en vindhviða feykir boltanum aftur yfir hann. Boltinn rúllar rétt framhjá stönginni og stúkan andar léttar.',en:'{gk} takes a goal kick but a gust of wind blows it back over his head. It rolls just wide and the stand breathes again.'},
 {a:'chip',is:'{who} ætlar að senda til baka á markvörðinn en vippar boltanum yfir hann. Sláin bjargar!',en:'{who} tries a back-pass but chips it over his own keeper. The crossbar saves him!'},
 {a:'bonk',is:'{who} reynir hjólhestaspyrnu í eigin vítateig til að hreinsa, hittir ekki boltann og lendir á rassinum. Samherji bjargar málunum.',en:'{who} attempts an overhead clearance in his own box, misses the ball completely and lands on his backside. A team-mate tidies up.'},
 {a:'ref',is:'Boltinn fer beint í bakið á dómaranum og hann stendur allt í einu í miðri sókn {g}. Hann biðst afsökunar með þumalinn á lofti.',en:'The ball hits the referee in the back and he is suddenly in the middle of a {club} attack. He apologises with a thumbs up.'},
 {a:'pop',is:'Boltinn springur eftir þrumuskot. Nýr bolti er sóttur úr skottinu á bílnum hjá vallarstjóranum.',en:'The ball bursts after a thunderous shot. A new one is fetched from the groundsman\'s car boot.'},
 {a:'mascot',is:'Lukkudýr {g} dansar fyrir aftan mark {og}. Markvörðurinn biður dómarann kurteislega um að láta það hætta.',en:'The {club} mascot is dancing behind the {opp} goal. The keeper politely asks the referee to make it stop.'},
 {a:'bonk',is:'{gk} kastar boltanum út, beint í bakið á eigin varnarmanni. Boltinn skoppar rétt framhjá markinu.',en:'{gk} throws the ball out straight into the back of his own defender. It bounces just wide of the post.'},
 {a:'shoe',is:'{who} hreinsar svo illa að skórinn flýgur lengra en boltinn.',en:'{who} miscues a clearance so badly that his boot travels further than the ball.'},
 {a:'bonk',is:'Tveir leikmenn {g} skalla hvor annan í stað boltans. Þeir nudda á sér hausinn og fara að hlæja.',en:'Two {club} players head each other instead of the ball. They rub their heads and burst out laughing.'},
 {a:'banana',is:'Uppblásinn banani svífur inn á völlinn úr stúkunni. Vallarstarfsmaður fjarlægir hann við mikil fagnaðarlæti.',en:'An inflatable banana floats onto the pitch from the stands. A steward removes it to huge applause.'},
 {a:'linesman',is:'Línuvörðurinn dettur þegar hann reynir að fylgja skyndisókn. Hann lyftir samt flagginu sitjandi.',en:'The linesman falls over trying to keep up with a counter-attack. He still raises the flag sitting down.'},
 {a:'sprinkler',is:'Vökvunarkerfið fer í gang í miðjum leik. Báðir varamannabekkir hlaupa í skjól.',en:'The sprinklers switch on mid-match. Both benches run for cover.'},
 {a:'none',is:'{who} tekur innkast og missir boltann aftur fyrir sig. Innkastið fer til {og}.',en:'{who} takes a throw-in and drops the ball behind his own head. Throw to {opp}.'},
 {a:'cat',is:'Köttur röltir yfir völlinn og sest í miðjuhringinn. Hann fær lófaklapp þegar hann gengur út af.',en:'A cat strolls across the pitch and sits in the centre circle. It gets a standing ovation on the way off.'},
 {a:'hotdog',is:'{who} hreinsar boltann upp í stúku og hittir pylsuna úr hendinni á stuðningsmanni. Félagið lofar honum nýrri í hálfleik.',en:'{who} clears the ball into the stand and knocks a hot dog out of a fan\'s hand. The club promises him a new one at half time.'},
 {a:'none',is:'{gk} er að binda skóreimarnar þegar skot kemur en grípur boltann samt sitjandi.',en:'{gk} is tying his laces when a shot comes in, and catches it anyway without getting up.'},
 {a:'none',is:'Dómarinn finnur ekki flautuna og þarf að flauta með fingrunum í nokkrar mínútur.',en:'The referee loses his whistle and has to whistle with his fingers for a few minutes.'},
 {a:'bonk',is:'{who} reynir sporðdrekaspyrnu fyrir framan eigið mark. Þjálfari {g} snýr sér undan og getur ekki horft.',en:'{who} tries a scorpion kick in front of his own goal. The {club} manager turns away, unable to watch.'},
 {a:'bonk',is:'{who} ætlar að taka boltann niður á bringuna en hann skoppar af andlitinu á honum og beint í markspyrnu.',en:'{who} tries to chest the ball down but it bounces off his face and out for a goal kick.'},
 {a:'chip',is:'Skot fer í stöngina, þaðan í bakið á markverðinum og aftur út í teig. Enginn skilur hvernig þetta fór ekki inn.',en:'A shot hits the post, then the keeper\'s back, and bounces back out. Nobody understands how it stayed out.'},
 {a:'scoreboard',is:'Stigataflan sýnir allt í einu 7–0. Vallarþulurinn biðst afsökunar, hann var að prófa takkana.',en:'The scoreboard suddenly shows 7–0. The announcer apologises, he was testing the buttons.'},
 {a:'none',is:'Varamaður {g} hitar svo kröftuglega upp að hann sparkar boltanum í þakið á varamannaskýlinu.',en:'A {club} substitute warms up so enthusiastically that he volleys a ball onto the roof of the dugout.'},
 {a:'streaker',is:'{sx} hleypur inn á völlinn, aðeins með trefil {g} um hálsinn. Gæslumenn elta {hn} þvers og kruss yfir völlinn og stúkan fagnar meira en eftir mark.',en:'{sxe} runs onto the pitch wearing nothing but a {club} scarf. Stewards chase {hne} all over the pitch and the crowd cheers louder than for a goal.'},
 {a:'streaker',is:'{sx} stekkur yfir auglýsingaskiltin og tekur heilan hring í kringum miðjuhringinn áður en gæslan nær {hn}. Dómarinn bíður þolinmóður með hendur á mjöðmum.',en:'{sxe} hurdles the advertising boards and does a full lap of the centre circle before security catch {hne}. The referee waits patiently, hands on hips.'},
 {a:'selfie',is:'Stuðningsmaður hleypur inn á völlinn til að taka sjálfu með dómaranum. Dómarinn brosir í myndina áður en hann bendir á útganginn.',en:'A fan runs onto the pitch to take a selfie with the referee. The referee smiles for the photo before pointing to the exit.'},
 {a:'pizza',is:'Sendill með pizzu gengur rólega yfir völlinn og spyr hver hafi pantað. Það reynist vera markvörðurinn.',en:'A delivery driver strolls across the pitch with a pizza asking who ordered it. It turns out to be the goalkeeper.'},
 {a:'drone',is:'Dróni sveimar yfir vellinum. Dómarinn stöðvar leikinn og allir leikmennirnir standa og stara upp í loftið.',en:'A drone hovers over the pitch. The referee stops play and all 22 players stand staring at the sky.'},
 {a:'sheep',is:'Kind sem slapp úr girðingu við völlinn röltir inn á og bítur gras við vítapunktinn. Það þarf þrjá gæslumenn til að koma henni út.',en:'A sheep that escaped from a nearby field wanders on and grazes by the penalty spot. It takes three stewards to get it off.'},
 {a:'goose',is:'Gæs labbar inn á völlinn og hvæsir á alla sem koma nálægt. Enginn þorir að taka hana upp.',en:'A goose waddles onto the pitch and hisses at anyone who comes near. Nobody dares pick it up.'},
 {a:'beachball',is:'Risastór strandbolti svífur úr stúkunni inn í vítateiginn. Varnarmaður hreinsar vitlausan bolta.',en:'A giant beach ball floats out of the stand into the box. A defender clears the wrong ball.'},
 {a:'fog',is:'Þoka leggst yfir völlinn á örfáum sekúndum. Markverðirnir sjá ekki hvor annan og kalla „halló?“ yfir völlinn.',en:'Fog rolls over the pitch in seconds. The keepers cannot see each other and shout "hello?" across the field.'},
 {a:'dark',is:'Rafmagnið fer af flóðljósunum. Áhorfendur kveikja á vasaljósunum í símunum og stúkan lítur út eins og stjörnuhiminn.',en:'The floodlights cut out. Fans switch on their phone torches and the stand looks like a starry sky.'},
 {a:'fakegk',is:'Áhorfandi í fullum markmannsbúningi hleypur inn á og stillir sér upp í markinu við hliðina á markverðinum. Hann neitar að fara fyrr en hann fær að verja eitt skot.',en:'A fan in full goalkeeper kit runs on and takes up position next to the real keeper. He refuses to leave until he has saved a shot.'},
 {a:'reffall',is:'Dómarinn rennur í drullupolli og rennur fimm metra á bakinu. Hann stendur upp, þurrkar sér og gefur sjálfum sér gult spjald.',en:'The referee slips in a puddle and slides five metres on his back. He gets up, wipes himself down and shows himself a yellow card.'},
 {a:'smoke',is:'Grillið í stúkunni fer úr böndunum og reykjarský leggst yfir annan vítateiginn. Það lyktar af pylsum á öllum vellinum.',en:'A barbecue in the stand gets out of hand and a cloud of smoke drifts over one penalty area. The whole ground smells of sausages.'},
 {a:'dog',is:'Hundur stelur boltanum, hleypur með hann að hornfánanum og leggst niður. Hann sleppir honum aðeins gegn pylsu.',en:'A dog steals the ball, runs to the corner flag and lies down. He only gives it back in exchange for a sausage.'}
];

// --- Furðufréttir úr deildinni ---
const NEWS=[
 {is:'Búningastjórinn þvoði hvítu búningana með einum rauðum sokk. Liðið spilaði í bleiku um helgina.',en:'The {club} kit man washed the white shirts with one red sock. The team played in pink at the weekend.'},
 {is:'Liðsrútan keyrði á rangan völl: sama nafn, annar bær. Leikurinn hófst 40 mínútum of seint.',en:'The {club} team bus went to the wrong ground: same name, different town. Kick-off was 40 minutes late.'},
 {is:'Vallarklukkan hefur verið biluð í þrjár vikur og sýnir alltaf 89. mínútu. Stuðningsmenn segjast stressaðir allan leikinn.',en:'The {club} stadium clock has been stuck on 89 minutes for three weeks. Fans say they are nervous the whole match.'},
 {is:'Vallarþulurinn las óvart upp innkaupalistann sinn í hálfleik. Mjólk, egg og nýr vinstri bakvörður.',en:'The {club} announcer accidentally read out his shopping list at half time. Milk, eggs and a new left-back.'},
 {is:'Lukkudýr félagsins og lukkudýr andstæðinganna lentu í rökræðum í hálfleik. Dómarinn sendi bæði inn í klefa.',en:'The {club} and {opp} mascots got into an argument at half time. The referee sent both to the dressing room.'},
 {is:'Mávar hafa tekið yfir æfingasvæði félagsins. Liðið æfir í íþróttahúsinu þar til annað kemur í ljós.',en:'Seagulls have taken over the {club} training ground. The team is training in the sports hall until further notice.'},
 {is:'Enginn fann lykilinn að búningsklefanum. Leikmenn skiptu um föt í kaffistofunni.',en:'Nobody could find the key to the {club} dressing room. The players changed in the staff kitchen.'},
 {is:'Kýrnar á bænum við völlinn sluppu út og stóðu í öðru markinu í allri upphituninni.',en:'Cows from the farm next to the {club} ground escaped and stood in one of the goals for the whole warm-up.'},
 {is:'Einn stuðningsmanna félagsins hefur mætt í sömu húfunni í 30 ár. Hann þvoði hana loksins og liðið tapaði. Það verður ekki gert aftur.',en:'A {club} fan has worn the same hat for 30 years. He finally washed it and the team lost. It will not happen again.'},
 {is:'Leikskráin prentaði óvart mynd af þjálfara andstæðinganna á forsíðuna. Upplagið seldist upp.',en:'The {club} programme accidentally printed the {opp} manager on the cover. It sold out.'},
 {is:'Vallarstjórinn málaði vítateiginn metra of stóran. Enginn tók eftir neinu fyrr en á 70. mínútu.',en:'The {club} groundsman painted the penalty box a metre too big. Nobody noticed until the 70th minute.'},
 {is:'Hundur eins stuðningsmanns félagsins hefur verið gerður að heiðursfélaga eftir að hafa hlaupið þrisvar inn á völlinn á tímabilinu.',en:'A {club} supporter\'s dog has been made an honorary member after running onto the pitch three times this season.'},
 {is:'Rafmagnið fór af flóðljósunum á vellinum. Áhorfendur lýstu upp völlinn með símunum sínum og leikurinn kláraðist.',en:'The floodlights failed at {club}. Fans lit the pitch with their phones and the match was completed.'},
 {is:'{player} skoraði sjálfsmark af 40 metra færi á æfingu. Myndbandið er orðið vinsælasta efni félagsins.',en:'{player} of {club} scored a 40-yard own goal in training. The clip is now the club\'s most-watched video.',pl:1},
 {is:'{player} mætti í útileik með tvo vinstri skó. Hann spilaði samt allar 90 mínúturnar.',en:'{player} of {club} turned up to an away game with two left boots. He played all 90 minutes anyway.',pl:1},
 {is:'{player} skoraði í rangt mark í upphitun, fagnaði og fékk lófaklapp frá stuðningsmönnum andstæðinganna.',en:'{player} of {club} scored in the wrong goal during the warm-up, celebrated, and got applause from the {opp} fans.',pl:1}
];

// --- Brandari vikunnar (frumsamdir) ---
const JOKES=[
 {is:'Af hverju tók þjálfarinn stiga með sér á æfingu? Hann hafði heyrt að liðið þyrfti að komast upp um deild.',en:'Why did the manager bring a ladder to training? He heard the team needed to go up a division.'},
 {is:'Markvörðurinn okkar er svo góður í að halda hreinu að hann vaskar líka upp eftir leiki.',en:'Our keeper is so good at clean sheets that he does the washing-up after matches too.'},
 {is:'Þjálfarinn sagði liðinu að spila eins og enginn væri að horfa. Það var auðvelt, það mættu fjórir.',en:'The manager told the team to play like nobody was watching. Easy, only four people turned up.'},
 {is:'Af hverju hætti dómarinn í lúðrasveitinni? Hann flautaði alltaf á röngum tíma.',en:'Why did the referee quit the brass band? He kept blowing at the wrong moment.'},
 {is:'Liðið okkar er eins og jólaseríur: lýsir upp allan desember og dettur svo út í janúar.',en:'Our team is like Christmas lights: shines all December, goes out in January.'},
 {is:'Vallarstjórinn segir að grasið sé í toppformi. Það er það eina í félaginu sem er það.',en:'The groundsman says the grass is in top shape. It is the only thing at the club that is.'},
 {is:'Markvörðurinn keypti sér nýjan síma. Hann missti hann strax, eins og boltann.',en:'The keeper bought a new phone. He dropped it straight away, just like the ball.'},
 {is:'Af hverju er miðvörðurinn alltaf rólegur? Hann er vanur því að standa kyrr á meðan aðrir hlaupa framhjá honum.',en:'Why is our centre-back always so calm? He is used to standing still while others run past him.'},
 {is:'Kantmaðurinn bað um meiri spilatíma. Þjálfarinn gaf honum úr.',en:'The winger asked for more playing time. The manager bought him a watch.'},
 {is:'Hvað kallarðu framherja sem hittir aldrei markið? Varnarmann með bjartsýni.',en:'What do you call a striker who never hits the target? A defender with optimism.'},
 {is:'Sjúkraþjálfarinn er sá eini í félaginu sem hleypur meira en kantmennirnir.',en:'The physio is the only person at the club who runs more than the wingers.'},
 {is:'Tölfræðingurinn reiknaði út að við skorum 1,4 mörk í leik. Við erum enn að leita að 0,4-markinu.',en:'The analyst says we score 1.4 goals a game. We are still looking for the 0.4 goal.'},
 {is:'Liðið fékk nýjan sálfræðing. Fyrsta spurningin hans: „Hvernig líður ykkur með vörnina?“ Enginn svaraði, allir fóru að gráta.',en:'The team hired a psychologist. His first question: "How do you feel about the defence?" Nobody answered, they all just cried.'}
];

// lítið eigið slembiforrit: snertir ekki slembifræ leikjanna
function rng(seed){let a=seed>>>0||1;return ()=>{a|=0;a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
const pickR=(r,a)=>a[Math.floor(r()*a.length)];
const pick0=a=>G.pickNew(a);
const is=()=>G.lang==='is';

// Hver leikur fær 0–2 fyndin atvik, fast ákveðin út frá leiknum
G.funnyPlan=(f,m)=>{
 const s=S(),r=rng((s.seed0||1)^Math.imul((f.d??0)+3,2246822519)^Math.imul(f.h+1,3266489917)^Math.imul(f.a+5,668265263));
 const n=r()<.2?(r()<.1?2:1):0,out=[],used=new Set();
 for(let i=0;i<n;i++){
  let k;do k=Math.floor(r()*MOMENTS.length);while(used.has(k));used.add(k);
  const t=r()<.5?0:1,club=s.clubs[t?f.a:f.h],opp=s.clubs[t?f.h:f.a];
  const team=m?m.team(t).map(o=>o.pl):G.squad(club.id);
  const fic=team.filter(p=>p&&!p.real&&p.age>=18&&p.pos!=='GK'),gk=team.find(p=>p&&p.pos==='GK');
  const g=t?'gestanna':'heimamanna',og=t?'heimamanna':'gestanna';
  const who=fic.length?pickR(r,fic).n:(is()?'Einn '+g:'One of the '+club.name+' players');
  const gkN=gk&&!gk.real?gk.n:((is()?G.pair('Markvörður '+g,'The '+club.name+' keeper'):G.pair('The '+club.name+' keeper','Markvörður '+g)));
  const fem=r()<.5;
  out.push({min:3+Math.floor(r()*84),k,t,a:MOMENTS[k].a,v:{club:club.name,opp:opp.name,g,og,who,gk:gkN,sx:fem?'Nakin kona':'Nakinn maður',hn:fem?'hana':'hann',sxe:fem?'A naked woman':'A naked man',hne:fem?'her':'him'}});
 }
 return out.sort((a,b)=>a.min-b.min);
};
G.funnyText=x=>{let s=fill(L(MOMENTS[x.k]),x.v);return s.charAt(0).toUpperCase()+s.slice(1)};

// eftir leik: ef eitthvað fyndið gerðist kemur frétt um það
G.funnyAfterMatch=(f,m)=>{
 const fun=m&&m.fun;if(!fun||!fun.length||!G.media)return;
 const x=fun[0];
 G.media({kind:'news',pic:'stadium',outlet:(is()?G.pair('Hliðarlínan','The Touchline'):G.pair('The Touchline','Hliðarlínan')),author:(is()?G.pair('Fréttastofa','Newsdesk'):G.pair('Newsdesk','Fréttastofa')),role:'',
  title:((is()?G.pair('Atvik leiksins: ','Moment of the match: '):G.pair('Moment of the match: ','Atvik leiksins: ')))+x.min+'′',body:G.funnyText(x)});
};

// vikulegt: furðufrétt úr deildinni og stundum brandari
G.funnyWeekly=()=>{
 const s=S(),me=s.clubs[s.user];if(!me||!G.media)return;
 const r=()=>G.rand(),M2=G.MORE||{};
 // í mesta lagi ein fyndin frétt á viku, og ekki alltaf
 const x=r();let k=null;
 let acc=0;k=null;for(const [key,w] of [['odd',.13],['pod',.10],['wag',.10],['joke',.07],['rival',.05],['tr',.05]]){acc+=w;if(x<acc){k=key;break}}
 if(!k)return;
 const lg=G.leagueOf?G.leagueOf(me):null,ids=lg?lg.clubs:s.clubs.map(c=>c.id);
 const rc=()=>s.clubs[ids[Math.floor(r()*ids.length)]];
 if(k==='pod'){if(G.funnyPodcast)G.funnyPodcast();return}
 if(k==='joke'){const j=G.pickFresh('jokes',JOKES.concat(M2.jokes||[]));
  G.media({kind:'gossip',pic:'misc',outlet:is()?'Brandarahornið':'Joke Corner',author:(is()?G.pair('Lúlli Línuvörður','Lúlli the Linesman'):G.pair('Lúlli the Linesman','Lúlli Línuvörður')),role:(is()?G.pair('grínisti','comedian'):G.pair('comedian','grínisti')),title:is()?'Brandari vikunnar':'Joke of the week',body:L(j)});return}
 if(k==='wag'){const it=G.pickFresh('wag',M2.wag||[]);if(!it)return;
  G.media({kind:'gossip',pic:it.pic||'misc',outlet:'Slúðurhornið',author:pick0((G.JOKERS||['Magga Mýta'])),role:(is()?G.pair('slúðurpenni','gossip columnist'):G.pair('gossip columnist','slúðurpenni')),title:pick0(is()?['Slúður','Heyrst hefur','Orðrómur','Sagan segir','Hvíslað í bænum','Lekið úr klefanum','Kjaftasagan']:['Gossip','Word is','Rumour','Whispers','Overheard','Dressing-room leak'])+': '+me.name,body:L(it)});return}
 if(k==='rival'||k==='tr'){const it=G.pickFresh(k,M2[k]||[]);if(!it)return;const c=r()<.5?me:rc();
  G.media({kind:'news',pic:it.pic||'misc',outlet:(is()?G.pair('Furðufréttir','Odd News'):G.pair('Odd News','Furðufréttir')),author:(is()?G.pair('Fréttastofa','Newsdesk'):G.pair('Newsdesk','Fréttastofa')),role:'',title:(k==='tr'?pick0(is()?['Félagaskipti','Furðuleg félagaskipti','Óvænt skipti']:['Transfers','Odd transfer','Surprise move']):pick0(is()?['Á netinu','Netið logar','Vinsælt á netinu','Myndband fer víða','Fólk er að tala um']:['Online','The internet reacts','Trending','Viral clip','People are talking']))+': '+c.name,body:L(it)});return}
 const c=rc(),others=ids.filter(i=>i!==c.id),o=others.length?s.clubs[others[Math.floor(r()*others.length)]]:null;
 let pool=NEWS;const fic=G.squad(c.id).filter(p=>!p.real&&p.age>=18);
 if(!fic.length)pool=NEWS.filter(n=>!n.pl);
 pool=pool.concat(M2.odd||[]);const item=G.pickFresh('odd',pool);
 G.media({kind:'news',pic:'misc',outlet:(is()?G.pair('Furðufréttir','Odd News'):G.pair('Odd News','Furðufréttir')),author:(is()?G.pair('Fréttastofa','Newsdesk'):G.pair('Newsdesk','Fréttastofa')),role:'',
  title:(is()?G.pair('Furðufrétt: '+c.name,'Odd news: '+c.name):G.pair('Odd news: '+c.name,'Furðufrétt: '+c.name)),body:fill(L(item),{club:c.name,opp:o?o.name:((is()?G.pair('gestanna','the visitors'):G.pair('the visitors','gestanna'))),player:fic.length?fic[Math.floor(r()*fic.length)].n:''})});
};

// ---- Teikning á vellinum: hvert atvik fær litla hreyfimynd ----
const DUR={none:4500,chip:4500,bonk:4000,shoe:4500,pop:4500,scoreboard:5000,ref:4500,hotdog:4500,wind:5000};
G.funnyDur=a=>DUR[a]||8000;
function along(pts,p){p=Math.max(0,Math.min(.9999,p));const n=pts.length-1,f=p*n,i=Math.floor(f),u=f-i,a=pts[i],b=pts[i+1];return {x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,d:b[0]>=a[0]?1:-1,mv:a[0]!==b[0]||a[1]!==b[1]}}
const SK='#f1c9a5',VEST='#facc15';
function person0(c,x,y,s,shirt,ph,o={}){
 const r=.95*s,sw=Math.sin(ph*18)*.5*s;
 c.save();c.translate(x,y);if(o.rot)c.rotate(o.rot);
 c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(.3*s,.45*s,r*1.1,r*.7,0,0,7);c.fill();
 c.strokeStyle=o.skinArms?SK:shirt;c.lineWidth=.42*s;c.lineCap='round';
 const up=o.armsUp?-1.4*s:0;c.beginPath();c.moveTo(-r*.8,0);c.lineTo(-r*1.6,sw+up);c.moveTo(r*.8,0);c.lineTo(r*1.6,-sw+up);c.stroke();
 c.fillStyle=shirt;c.beginPath();c.ellipse(0,0,r,r*.75,0,0,7);c.fill();
 if(o.bar){c.fillStyle='#111';c.fillRect(-r*.75,r*.05,r*1.5,r*.45)}
 if(o.scarf){c.fillStyle=o.scarf;c.fillRect(-r*.7,-r*.62,r*1.4,r*.3)}
 c.fillStyle=SK;c.beginPath();c.arc(0,-r*.15,r*.48,0,7);c.fill();
 if(o.hat){c.fillStyle=o.hat;c.beginPath();c.arc(0,-r*.25,r*.42,Math.PI,0);c.fill()}
 c.restore();
}
function person3(c,x,y,s,shirt,ph,o={}){
 const k=s/.55,run=Math.sin(ph*14)*.25;c.save();c.translate(x,y);if(o.rot)c.rotate(o.rot);
 c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(k*.15,0,k*.42,k*.14,0,0,7);c.fill();
 c.strokeStyle=o.skinArms?'#e0ac69':'#111827';c.lineWidth=Math.max(1.5,k*.16);c.lineCap='round';
 c.beginPath();c.moveTo(-k*.1,-k*.9);c.lineTo(-k*.1+run*k,0);c.moveTo(k*.1,-k*.9);c.lineTo(k*.1-run*k,0);c.stroke();
 c.strokeStyle=o.skinArms?SK:shirt;c.lineWidth=Math.max(1.2,k*.12);const up=o.armsUp?-.55*k:0;
 c.beginPath();c.moveTo(-k*.25,-k*1.45);c.lineTo(-k*.5,-k*1.05+up+run*k*.4);c.moveTo(k*.25,-k*1.45);c.lineTo(k*.5,-k*1.05+up-run*k*.4);c.stroke();
 c.fillStyle=shirt;c.beginPath();c.roundRect(-k*.27,-k*1.55,k*.54,k*.62,k*.12);c.fill();
 if(o.bar){c.fillStyle='#111';c.fillRect(-k*.3,-k*1.0,k*.6,k*.16)}
 if(o.scarf){c.fillStyle=o.scarf;c.fillRect(-k*.28,-k*1.6,k*.56,k*.14);c.fillRect(k*.08,-k*1.5,k*.12,k*.4)}
 c.fillStyle=SK;c.beginPath();c.arc(0,-k*1.72,k*.15,0,7);c.fill();
 if(o.hat){c.fillStyle=o.hat;c.beginPath();c.arc(0,-k*1.76,k*.16,Math.PI,0);c.fill()}
 c.restore();
}
function dog(x,y,s,ph,d,col='#9a6233'){
 c.save();c.translate(x,y);c.scale(d,1);const leg=Math.sin(ph*22)*.35*s;
 c.strokeStyle=col;c.lineWidth=.28*s;c.lineCap='round';c.beginPath();
 c.moveTo(-.6*s,.2*s);c.lineTo(-.6*s+leg,.8*s);c.moveTo(.6*s,.2*s);c.lineTo(.6*s-leg,.8*s);c.stroke();
 c.beginPath();c.moveTo(-1*s,-.1*s);c.lineTo(-1.5*s,-.6*s+Math.sin(ph*30)*.25*s);c.stroke();
 c.fillStyle=col;c.beginPath();c.ellipse(0,0,1.05*s,.48*s,0,0,7);c.fill();
 c.beginPath();c.arc(1.15*s,-.35*s,.45*s,0,7);c.fill();c.fillStyle='#3b2412';c.beginPath();c.ellipse(1*s,-.7*s,.18*s,.3*s,-.4,0,7);c.fill();
 c.fillStyle='#111';c.beginPath();c.arc(1.55*s,-.3*s,.09*s,0,7);c.fill();c.restore();
}
function cat(c,x,y,s,ph,d,sit){
 c.save();c.translate(x,y);c.scale(d,1);c.fillStyle='#f59e0b';c.strokeStyle='#f59e0b';c.lineWidth=.2*s;c.lineCap='round';
 c.beginPath();c.moveTo(-.6*s,0);c.quadraticCurveTo(-1.2*s,-.4*s,-.9*s,-1.1*s+Math.sin(ph*6)*.2*s);c.stroke();
 if(sit){c.beginPath();c.ellipse(0,0,.5*s,.55*s,0,0,7);c.fill()}else{const l=Math.sin(ph*20)*.25*s;c.beginPath();c.moveTo(-.4*s,0);c.lineTo(-.4*s+l,.5*s);c.moveTo(.4*s,0);c.lineTo(.4*s-l,.5*s);c.stroke();c.beginPath();c.ellipse(0,0,.75*s,.32*s,0,0,7);c.fill()}
 const hx=sit?.1*s:.8*s,hy=sit?-.6*s:-.25*s;c.beginPath();c.arc(hx,hy,.32*s,0,7);c.fill();
 c.beginPath();c.moveTo(hx-.25*s,hy-.15*s);c.lineTo(hx-.15*s,hy-.55*s);c.lineTo(hx,hy-.25*s);c.moveTo(hx+.25*s,hy-.15*s);c.lineTo(hx+.15*s,hy-.55*s);c.lineTo(hx,hy-.25*s);c.fill();c.restore();
}
function bird(c,x,y,s,ph,d,col,fly,beak='#f59e0b'){
 c.save();c.translate(x,y);c.scale(d,1);
 if(fly){const w=Math.sin(ph*25)*.9*s;c.strokeStyle=col;c.lineWidth=.3*s;c.lineCap='round';c.beginPath();c.moveTo(-1.3*s,w);c.lineTo(0,0);c.lineTo(1.3*s,w);c.stroke();c.fillStyle=col;c.beginPath();c.ellipse(0,0,.5*s,.28*s,0,0,7);c.fill()}
 else{c.fillStyle=col;c.beginPath();c.ellipse(0,0,.7*s,.42*s,0,0,7);c.fill();c.beginPath();c.arc(.65*s,-.45*s,.25*s,0,7);c.fill();c.fillStyle=beak;c.beginPath();c.moveTo(.85*s,-.5*s);c.lineTo(1.2*s,-.4*s);c.lineTo(.85*s,-.35*s);c.fill()}
 c.restore();
}
function sheep(c,x,y,s,ph,d){
 c.save();c.translate(x,y);c.scale(d,1);c.strokeStyle='#222';c.lineWidth=.22*s;const l=Math.sin(ph*14)*.2*s;
 c.beginPath();c.moveTo(-.5*s,.2*s);c.lineTo(-.5*s+l,.8*s);c.moveTo(.5*s,.2*s);c.lineTo(.5*s-l,.8*s);c.stroke();
 c.fillStyle='#f8fafc';for(const [a,b] of [[-.5,0],[0,-.25],[.45,0],[0,.2],[-.2,-.05],[.25,-.1]]){c.beginPath();c.arc(a*s,b*s,.5*s,0,7);c.fill()}
 c.fillStyle='#222';c.beginPath();c.ellipse(1*s,-.2*s,.3*s,.22*s,.3,0,7);c.fill();c.restore();
}
function burst(c,x,y,s,col,txt){
 c.save();c.translate(x,y);c.fillStyle=col;c.beginPath();for(let i=0;i<16;i++){const r=(i%2?1.1:2.2)*s,a=i/16*Math.PI*2;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();
 if(txt){c.fillStyle='#111';c.font='800 '+Math.round(1.1*s)+'px BSD,Barlow,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,0,0)}c.restore();
}
function caption(c,W,H,s,text,big){
 const fs=Math.max(11,Math.round(1.55*s)),pad=fs*.7,maxw=W*.86;c.font='600 '+fs+'px Barlow,sans-serif';
 const words=text.split(' '),lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(c.measureText(t).width>maxw-pad*2&&cur){lines.push(cur);cur=w}else cur=t}if(cur)lines.push(cur);
 const h=lines.length*fs*1.3+pad*1.6,w=Math.min(maxw,Math.max(...lines.map(l=>c.measureText(l).width))+pad*2),x=(W-w)/2,y=H-h-s*1.2;
 c.fillStyle='rgba(91,33,182,.92)';c.beginPath();c.roundRect(x,y,w,h,fs*.6);c.fill();
 c.fillStyle='#fff';c.textAlign='center';c.textBaseline='top';lines.forEach((l,i)=>c.fillText(l,W/2,y+pad*.8+i*fs*1.3));
 c.font='800 '+Math.round(fs*1.05)+'px BSD,Barlow,sans-serif';const tag=(G.lang==='is'?G.pair('ÓVÆNT ATVIK','UNEXPECTED'):G.pair('UNEXPECTED','ÓVÆNT ATVIK'));const tw=c.measureText(tag).width+fs;
 c.fillStyle='#facc15';c.beginPath();c.roundRect(W/2-tw/2,y-fs*.9,tw,fs*1.5,fs*.4);c.fill();c.fillStyle='#111';c.textBaseline='middle';c.fillText(tag,W/2,y-fs*.15);
}
// c: canvas-samhengi, o.P(x,y): staður á vellinum (metrar) -> {x,y,s} á skjá (s = pixlar á metra þar)
G.funnyDraw=(c,o)=>{
 const {P,W,H,p,now,gag,kits,ball}=o,ph=now/1000,a=gag.a,side=gag.t?105:0,dir=gag.t?1:-1;
 const team=(kits&&kits[gag.t]&&kits[gag.t].main)||'#2563eb';
 const pt=(x,y)=>P(x,y)||{x:-999,y:-999,s:1};
 const at=(pts,q=p)=>{const r=along(pts,q),z=pt(r.x,r.y);if(!o.focus)o.focus={x:r.x,y:r.y};return {x:z.x,y:z.y,s:z.s,d:r.d,mv:r.mv}};
 const person=(c2,x,y,s2,col,ph2,o2)=>(o.d3?person3:person0)(c2,x,y,s2,col,ph2,o2);
 const who=(q,col,o2,k=1)=>person(c,q.x,q.y,q.s*k,col,ph,o2);
 c.save();
 if(a==='dog'){const q=at([[-3,70],[25,52],[40,30],[30,22],[55,28],[48,42],[70,40],[100,66],[108,72]]);
  c.fillStyle='#fff';c.beginPath();c.arc(q.x+q.d*1.9*q.s,q.y-.3*q.s,.6*q.s,0,7);c.fill();dog(c,q.x,q.y,q.s,ph,q.d);
  const st=at([[-3,72],[-3,72],[22,55],[38,32],[30,24],[52,30],[46,44],[68,42],[98,67],[106,72]]);who(st,VEST)}
 else if(a==='cat'){const q=at([[50,-3],[52,22],[52.5,34],[52.5,34],[52.5,34],[52.5,34],[60,50],[70,71]]);cat(c,q.x,q.y,q.s*1.2,ph,q.d,!q.mv)}
 else if(a==='gull'){const q=at([[60,-10],[30,10],[side-dir*.5,30],[side-dir*.5,30],[side-dir*.5,30],[side-dir*.5,30],[side+dir*10,-10]]);bird(c,q.x,q.y-(q.mv?0:2.4*q.s),q.s*1.1,ph,q.d,'#f8fafc',q.mv);
   if(p>.3&&p<.85){const w=at([[side-dir*6,40],[side-dir*3,36],[side-dir*6,40],[side-dir*3,36]],(p-.3)/.55);who(w,VEST,{armsUp:Math.sin(ph*12)>0})}}
 else if(a==='goose'){const q=at([[30,71],[38,50],[45,44],[45,44],[50,40],[45,44],[50,40],[40,60],[33,71]]);bird(c,q.x,q.y,q.s*1.3,ph,q.d,'#f1f5f9',false);if(!q.mv||Math.sin(ph*5)>.6)burst(c,q.x+q.d*2*q.s,q.y-2*q.s,q.s*.7,'#fff','SSS!')}
 else if(a==='sheep'){const q=at([[-3,10],[8,20],[side?94:11,34],[side?94:11,34],[side?94:11,34],[30,50],[40,71]]);sheep(c,q.x,q.y,q.s*1.2,ph,q.d);
  for(let i=0;i<3;i++){const w=at([[-3,8+i*3],[-3,8+i*3],[6,18+i*3],[side?90:7,30+i*4],[side?90:7,30+i*4],[28,48+i*2],[38,71]],Math.max(0,p-.05*i));who(w,VEST)}}
 else if(a==='streaker'){const path=[[-3,50],[20,40],[40,20],[52,34],[65,48],[52,34],[40,48],[60,20],[80,30],[100,10],[108,-4]];
  const q=at(path);who(q,SK,{bar:1,scarf:team,skinArms:1,armsUp:true});
  for(let i=1;i<=3;i++){if(p>.06*i){const w=at(path,p-.06*i-.03);person(c,w.x+(i-2)*1.2*w.s,w.y+i*.6*w.s,w.s,VEST,ph+i)}}}
 else if(a==='selfie'){const q=at([[-3,60],[40,40],[48,36],[48,36],[48,36],[48,36],[30,60],[-3,70]]);who(q,team);const rf=pt(50,35);who(rf,'#111827');
   if(!q.mv){c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.arc(rf.x-rf.s,rf.y,2.5*rf.s,0,7);c.fill()}
   const st=at([[-3,62],[-3,62],[30,46],[46,38],[46,38],[46,38],[28,62],[-3,72]]);who(st,VEST)}
 else if(a==='fakegk'){const gx=side?103:2,q=at([[side?108:-3,60],[gx,38],[gx,38],[gx,38],[gx,38],[gx,38],[side?108:-3,62]]);who(q,'#a3e635',{armsUp:!q.mv});
   const st=at([[side?108:-3,64],[side?108:-3,64],[gx,42],[gx,42],[gx,42],[side?108:-3,66]]);who(st,VEST)}
 else if(a==='pizza'){const q=at([[30,-3],[45,34],[60,71]]);person(c,q.x,q.y,q.s,'#dc2626',ph*.5,{hat:'#dc2626'});c.fillStyle='#c2853b';c.fillRect(q.x+.9*q.s,q.y-1.2*q.s,1.6*q.s,1.6*q.s);c.strokeStyle='#7c4a12';c.lineWidth=.1*q.s;c.strokeRect(q.x+.9*q.s,q.y-1.2*q.s,1.6*q.s,1.6*q.s)}
 else if(a==='drone'){const q=at([[110,10],[70,20],[52,30],[40,25],[55,35],[45,40],[60,25],[-5,5]]),k=q.s,up=o.d3?6*k:0;
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(q.x+(o.d3?0:3*k),q.y+(o.d3?0:5*k),1.5*k,.8*k,0,0,7);c.fill();const dx=q.x,dy=q.y-up;c.strokeStyle='#111';c.lineWidth=.3*k;
  c.beginPath();c.moveTo(dx-1.2*k,dy-1.2*k);c.lineTo(dx+1.2*k,dy+1.2*k);c.moveTo(dx+1.2*k,dy-1.2*k);c.lineTo(dx-1.2*k,dy+1.2*k);c.stroke();
  for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[1,1]]){c.strokeStyle='rgba(200,200,200,.8)';c.beginPath();c.ellipse(dx+u*1.3*k,dy+v*1.3*k,.7*k,.7*k*Math.abs(Math.sin(ph*40)),0,0,7);c.stroke()}
  c.fillStyle='#ef4444';c.beginPath();c.arc(dx,dy,.35*k,0,7);c.fill()}
 else if(a==='banana'||a==='beachball'){const q=at([[40,-4],[48,14],[54,26],[58,22],[62,30],[64,27],[66,32],[66,32],[66,32]]);
  c.save();c.translate(q.x,q.y-(o.d3?1.5*q.s:0));c.rotate(ph*(q.mv?4:0));
  if(a==='banana'){c.strokeStyle='#facc15';c.lineWidth=1*q.s;c.lineCap='round';c.beginPath();c.arc(0,0,1.8*q.s,.3,2.6);c.stroke()}
  else{['#ef4444','#fff','#3b82f6','#fff','#facc15','#fff'].forEach((cl,i)=>{c.fillStyle=cl;c.beginPath();c.moveTo(0,0);c.arc(0,0,2*q.s,i*Math.PI/3,(i+1)*Math.PI/3);c.fill()})}
  c.restore();if(p>.7){const st=at([[60,71],[65,34],[60,71]],(p-.7)/.3);who(st,VEST)}}
 else if(a==='sprinkler'){for(const [sx,sy] of [[20,17],[20,51],[52.5,17],[52.5,51],[85,17],[85,51]]){const z=pt(sx,sy),R=(6+Math.sin(ph*3+sx)*1.5)*z.s;c.fillStyle='rgba(147,197,253,.6)';
   for(let i=0;i<14;i++){const an=ph*2+i/14*Math.PI*2;c.beginPath();c.arc(z.x+Math.cos(an)*R,z.y+Math.sin(an)*R*(o.d3?.4:1),.35*z.s,0,7);c.fill()}}}
 else if(a==='fog'||a==='smoke'){const al=Math.min(1,p*4,(1-p)*4)*(a==='fog'?.82:.6),col=a==='fog'?'220,224,230':'120,110,100';
  const z0=pt(gag.t?90:15,34),cx=a==='smoke'?z0.x:W/2;for(let i=0;i<9;i++){const bx=cx+Math.sin(ph*.6+i)*W*(a==='fog'?.35:.08),by=(a==='fog'?H*(i+.5)/9:z0.y+Math.cos(ph+i)*8*z0.s);
   const g=c.createRadialGradient(bx,by,0,bx,by,(a==='fog'?W*.28:12*z0.s));g.addColorStop(0,`rgba(${col},${al})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(0,0,W,H)}}
 else if(a==='dark'){const al=Math.min(1,p*5,(1-p)*5)*.8;c.fillStyle=`rgba(5,8,20,${al})`;c.fillRect(0,0,W,H);const top=pt(52.5,-1).y,bot=pt(52.5,69).y;
  for(let i=0;i<160;i++){if(i/160>p*2.2)break;const r1=(i*9301+49297)%233280/233280,r2=(i*4421+1931)%10007/10007,edge=o.d3?1:i%2,yy=edge?r2*Math.max(4,top):bot+r2*(H-bot);c.fillStyle=`rgba(255,250,210,${.5+.5*Math.sin(ph*3+i)})`;c.beginPath();c.arc(r1*W,yy,Math.max(1.5,W/500),0,7);c.fill()}}
 else if(a==='mascot'){o.focus={x:side?99:6,y:34};const gx=side?side+1.8:-1.8,z=pt(gx,34+Math.sin(ph*3)*12),k=z.s,bob=Math.abs(Math.sin(ph*9))*1.2*k+(o.d3?2*k:0),mx=z.x,my=z.y-bob;
  c.fillStyle=team;c.beginPath();c.arc(mx,my,2*k,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(mx-.7*k,my-.6*k,.5*k,0,7);c.arc(mx+.7*k,my-.6*k,.5*k,0,7);c.fill();
  c.fillStyle='#111';c.beginPath();c.arc(mx-.7*k,my-.6*k,.22*k,0,7);c.arc(mx+.7*k,my-.6*k,.22*k,0,7);c.fill();c.strokeStyle='#111';c.lineWidth=.2*k;c.beginPath();c.arc(mx,my+.3*k,.8*k,.2,2.9);c.stroke()}
 else if(a==='linesman'||a==='reffall'){const line=a==='linesman',q=at(line?[[30,-1.5],[55,-1.5],[60,-1.5],[60,-1.5],[60,-1.5]]:[[45,30],[52,33],[57,35],[57,35],[57,35]]);
  if(!line){const m=pt(53,34);c.fillStyle='rgba(92,64,51,.55)';c.beginPath();c.ellipse(m.x,m.y,4*m.s,1.4*m.s,0,0,7);c.fill()}
  const fall=!q.mv?Math.min(1.4,(p-.5)*6):0;person(c,q.x,q.y,q.s,line?'#f59e0b':'#111827',q.mv?ph:0,{rot:fall,armsUp:!q.mv});
  if(line&&!q.mv){c.fillStyle='#facc15';c.fillRect(q.x+1*q.s,q.y-2.4*q.s,1.2*q.s,.9*q.s)}if(!line&&!q.mv&&p>.75){c.fillStyle='#facc15';c.fillRect(q.x+1.4*q.s,q.y-2.5*q.s,1*q.s,1.4*q.s)}}
 else if(['pop','bonk','chip','ref','shoe','hotdog'].includes(a)){
  const b=ball?pt(ball.x,ball.y):{x:W/2,y:H/2,s:W/120},bx=b.x,by=b.y,k=b.s;
  if(a==='chip'){const g=pt(gag.t?105:0,34),u=Math.min(1,p*2),q={x:bx+(g.x-bx)*u,y:by+(g.y-by)*u-Math.sin(u*Math.PI)*8*k};c.fillStyle='#fff';c.beginPath();c.arc(q.x,q.y,.8*k,0,7);c.fill();if(p>.45&&p<.85)burst(c,g.x,g.y-3*g.s,g.s*1.2,'#facc15','DOINK')}
  else if(a==='pop'){if(p<.6){burst(c,bx,by,k*(1+p*2),'#fff','BANG');for(let i=0;i<8;i++){const an=i/8*Math.PI*2,r=p*12*k;c.fillStyle='#fff';c.fillRect(bx+Math.cos(an)*r,by+Math.sin(an)*r,.6*k,.4*k)}}}
  else if(a==='shoe'){const q={x:bx+p*25*k,y:by-Math.sin(p*Math.PI)*14*k};c.save();c.translate(q.x,q.y);c.rotate(ph*10);c.fillStyle='#111';c.beginPath();c.ellipse(0,0,1.1*k,.5*k,0,0,7);c.fill();c.fillStyle='#fff';c.fillRect(-.9*k,.2*k,1.8*k,.2*k);c.restore()}
  else if(a==='hotdog'){const q={x:bx+(W*.5-bx)*p,y:by+(-2*k-by)*p-Math.sin(p*Math.PI)*8*k};c.fillStyle='#fff';c.beginPath();c.arc(q.x,q.y,.8*k,0,7);c.fill();if(p>.6)burst(c,W*.5,3*k,k,'#f59e0b','SPLAT')}
  else burst(c,bx,by-2*k,k*(1+Math.sin(ph*10)*.1),'#facc15',a==='ref'?'ÚPS!':'BONK')}
 else if(a==='wind'){const k=o.cs*1.3;c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=.25*k;c.lineCap='round';for(let i=0;i<14;i++){const yy=H*(.1+.8*((i*37)%68)/68),xx=((ph*40*k+i*97*k)%(W+20*k))-10*k,x2=gag.t?W-xx:xx;c.beginPath();c.moveTo(x2,yy);c.quadraticCurveTo(x2+(gag.t?-4:4)*k,yy-1.5*k,x2+(gag.t?-8:8)*k,yy);c.stroke()}}
 else if(a==='scoreboard'){{ /* ekkert blikk (flogaveiki): textinn er stöðugur */c.font='900 '+Math.round(9*o.cs)+'px BSD,Barlow,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='rgba(239,68,68,.9)';c.fillText('7 – 0',W/2,H*.3)}}
 c.restore();
 caption(c,W,H,o.cs,G.funnyText(gag),0);
};
G.funnyPodcast=()=>{
 const s=S(),me=s.clubs[s.user];if(!me||!G.media||!G.MORE)return;
 const lg=G.leagueOf?G.leagueOf(me):null,ids=lg?lg.clubs:[me.id],c=G.rand()<.4?me:s.clubs[ids[Math.floor(G.rand()*ids.length)]];
 const it=G.pickFresh('pod',G.MORE.pod),mgr=s.manager&&s.manager.name||((is()?G.pair('Þjálfarinn','The manager'):G.pair('The manager','Þjálfarinn')));
 G.media({kind:'news',pic:'press',outlet:'Sparkvarpið',author:'Bjössi Blástur',role:(is()?G.pair('hlaðvarpsstjórnandi, alltaf í stuði','podcast host, permanently excited'):G.pair('podcast host, permanently excited','hlaðvarpsstjórnandi, alltaf í stuði')),
  title:((is()?G.pair('Úr hlaðvarpinu','From the podcast'):G.pair('From the podcast','Úr hlaðvarpinu')))+(G.rand()<.5?((is()?G.pair(' · gestur: ',' · guest: '):G.pair(' · guest: ',' · gestur: ')))+(L=>L[Math.floor(G.rand()*L.length)])(['Beta Bolti','Raggi Rassgat','Lalli Lúður','Gummi Gólf','Nonni Nöldur','Halli Hælspyrna','Tóti Tittlingur','Lalli Lygari','Lulli Leiðinlegi','Palli Píka','Siggi Skíthæll','Kiddi Kúkur','Bjarni Bjáni']):''),body:fill(L(it),{club:c.name,mgr})});
};
G.FUNNY={MOMENTS,NEWS,JOKES};
})(globalThis.G);
