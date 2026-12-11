// Fyndin atvik í leikjum, furðufréttir úr deildinni og brandari vikunnar.
// Allt er frumsamið. Raunverulegir leikmenn eru aldrei nafngreindir í þessu:
// þá er talað um „markvörð X“ eða „einn leikmanna X“ í staðinn.
(function(G){
'use strict';
const S=()=>G.S,L=o=>(G.lang==='is'?o.is:o.en);
const fill=(s,v)=>s.replace(/\{(\w+)\}/g,(_,k)=>v[k]!=null?v[k]:'');

// --- Atvik í leikjum (hafa engin áhrif á úrslit) ---
const MOMENTS=[
 {is:'Hundur hleypur inn á völlinn og eltir boltann í hálfa mínútu. Fyrsta snertingin hans þykir betri en hjá flestum á vellinum.',en:'A dog runs onto the pitch and chases the ball for half a minute. Its first touch is better than most of the players\'.'},
 {is:'Mávur sest á þverslána og neitar að fara. Leikurinn er stöðvaður á meðan vallarstarfsmaður veifar handklæði.',en:'A seagull lands on the crossbar and refuses to leave. Play stops while a steward waves a towel at it.'},
 {is:'{gk} sparkar út en vindhviða feykir boltanum aftur yfir hann. Boltinn rúllar rétt framhjá stönginni og stúkan andar léttar.',en:'{gk} takes a goal kick but a gust of wind blows it back over his head. It rolls just wide and the stand breathes again.'},
 {is:'{who} ætlar að senda til baka á markvörðinn en vippar boltanum yfir hann. Sláin bjargar!',en:'{who} tries a back-pass but chips it over his own keeper. The crossbar saves him!'},
 {is:'{who} reynir hjólhestaspyrnu í eigin vítateig til að hreinsa, hittir ekki boltann og lendir á rassinum. Samherji bjargar málunum.',en:'{who} attempts an overhead clearance in his own box, misses the ball completely and lands on his backside. A team-mate tidies up.'},
 {is:'Boltinn fer beint í bakið á dómaranum og hann stendur allt í einu í miðri sókn {g}. Hann biðst afsökunar með þumalinn á lofti.',en:'The ball hits the referee in the back and he is suddenly in the middle of a {club} attack. He apologises with a thumbs up.'},
 {is:'Boltinn springur eftir þrumuskot. Nýr bolti er sóttur úr skottinu á bílnum hjá vallarstjóranum.',en:'The ball bursts after a thunderous shot. A new one is fetched from the groundsman\'s car boot.'},
 {is:'Lukkudýr {g} dansar fyrir aftan mark {og}. Markvörðurinn biður dómarann kurteislega um að láta það hætta.',en:'The {club} mascot is dancing behind the {opp} goal. The keeper politely asks the referee to make it stop.'},
 {is:'{gk} kastar boltanum út, beint í bakið á eigin varnarmanni. Boltinn skoppar rétt framhjá markinu.',en:'{gk} throws the ball out straight into the back of his own defender. It bounces just wide of the post.'},
 {is:'{who} hreinsar svo illa að skórinn flýgur lengra en boltinn.',en:'{who} miscues a clearance so badly that his boot travels further than the ball.'},
 {is:'Tveir leikmenn {g} skalla hvor annan í stað boltans. Þeir nudda á sér hausinn og fara að hlæja.',en:'Two {club} players head each other instead of the ball. They rub their heads and burst out laughing.'},
 {is:'Uppblásinn banani svífur inn á völlinn úr stúkunni. Vallarstarfsmaður fjarlægir hann við mikil fagnaðarlæti.',en:'An inflatable banana floats onto the pitch from the stands. A steward removes it to huge applause.'},
 {is:'Línuvörðurinn dettur þegar hann reynir að fylgja skyndisókn. Hann lyftir samt flagginu sitjandi.',en:'The linesman falls over trying to keep up with a counter-attack. He still raises the flag sitting down.'},
 {is:'Vökvunarkerfið fer í gang í miðjum leik. Báðir varamannabekkir hlaupa í skjól.',en:'The sprinklers switch on mid-match. Both benches run for cover.'},
 {is:'{who} tekur innkast og missir boltann aftur fyrir sig. Innkastið fer til {og}.',en:'{who} takes a throw-in and drops the ball behind his own head. Throw to {opp}.'},
 {is:'Köttur röltir yfir völlinn og sest í miðjuhringinn. Hann fær lófaklapp þegar hann gengur út af.',en:'A cat strolls across the pitch and sits in the centre circle. It gets a standing ovation on the way off.'},
 {is:'{who} hreinsar boltann upp í stúku og hittir pylsuna úr hendinni á stuðningsmanni. Félagið lofar honum nýrri í hálfleik.',en:'{who} clears the ball into the stand and knocks a hot dog out of a fan\'s hand. The club promises him a new one at half time.'},
 {is:'{gk} er að binda skóreimarnar þegar skot kemur en grípur boltann samt sitjandi.',en:'{gk} is tying his laces when a shot comes in, and catches it anyway without getting up.'},
 {is:'Dómarinn finnur ekki flautuna og þarf að flauta með fingrunum í nokkrar mínútur.',en:'The referee loses his whistle and has to whistle with his fingers for a few minutes.'},
 {is:'{who} reynir sporðdrekaspyrnu fyrir framan eigið mark. Þjálfari {g} snýr sér undan og getur ekki horft.',en:'{who} tries a scorpion kick in front of his own goal. The {club} manager turns away, unable to watch.'},
 {is:'{who} ætlar að taka boltann niður á bringuna en hann skoppar af andlitinu á honum og beint í markspyrnu.',en:'{who} tries to chest the ball down but it bounces off his face and out for a goal kick.'},
 {is:'Skot fer í stöngina, þaðan í bakið á markverðinum og aftur út í teig. Enginn skilur hvernig þetta fór ekki inn.',en:'A shot hits the post, then the keeper\'s back, and bounces back out. Nobody understands how it stayed out.'},
 {is:'Stigataflan sýnir allt í einu 7–0. Vallarþulurinn biðst afsökunar, hann var að prófa takkana.',en:'The scoreboard suddenly shows 7–0. The announcer apologises, he was testing the buttons.'},
 {is:'Varamaður {g} hitar svo kröftuglega upp að hann sparkar boltanum í þakið á varamannaskýlinu.',en:'A {club} substitute warms up so enthusiastically that he volleys a ball onto the roof of the dugout.'}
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
const is=()=>G.lang==='is';

// Hver leikur fær 0–2 fyndin atvik, fast ákveðin út frá leiknum
G.funnyPlan=(f,m)=>{
 const s=S(),r=rng((s.seed0||1)^Math.imul(f.day+3,2246822519)^Math.imul(f.h+1,3266489917)^Math.imul(f.a+5,668265263));
 const n=r()<.4?(r()<.25?2:1):0,out=[],used=new Set();
 for(let i=0;i<n;i++){
  let k;do k=Math.floor(r()*MOMENTS.length);while(used.has(k));used.add(k);
  const t=r()<.5?0:1,club=s.clubs[t?f.a:f.h],opp=s.clubs[t?f.h:f.a];
  const team=m?m.team(t).map(o=>o.pl):G.squad(club.id);
  const fic=team.filter(p=>p&&!p.real&&p.age>=18&&p.pos!=='GK'),gk=team.find(p=>p&&p.pos==='GK');
  const g=t?'gestanna':'heimamanna',og=t?'heimamanna':'gestanna';
  const who=fic.length?pickR(r,fic).n:(is()?'Einn '+g:'One of the '+club.name+' players');
  const gkN=gk&&!gk.real?gk.n:(is()?'Markvörður '+g:'The '+club.name+' keeper');
  out.push({min:3+Math.floor(r()*84),k,t,v:{club:club.name,opp:opp.name,g,og,who,gk:gkN}});
 }
 return out.sort((a,b)=>a.min-b.min);
};
G.funnyText=x=>{let s=fill(L(MOMENTS[x.k]),x.v);return s.charAt(0).toUpperCase()+s.slice(1)};

// eftir leik: ef eitthvað fyndið gerðist kemur frétt um það
G.funnyAfterMatch=(f,m)=>{
 const fun=m&&m.fun;if(!fun||!fun.length||!G.media)return;
 const x=fun[0];
 G.media({kind:'news',pic:'stadium',outlet:is()?'Hliðarlínan':'The Touchline',author:is()?'Fréttastofa':'Newsdesk',role:'',
  title:(is()?'Atvik leiksins: ':'Moment of the match: ')+x.min+'′',body:G.funnyText(x)});
};

// vikulegt: furðufrétt úr deildinni og stundum brandari
G.funnyWeekly=()=>{
 const s=S(),me=s.clubs[s.user];if(!me||!G.media)return;
 const r=()=>G.rand();
 if(r()<.3){
  const lg=G.leagueOf?G.leagueOf(me):null;
  const ids=lg?lg.clubs:s.clubs.map(c=>c.id);
  const c=s.clubs[ids[Math.floor(r()*ids.length)]],others=ids.filter(i=>i!==c.id),o=others.length?s.clubs[others[Math.floor(r()*others.length)]]:null;
  let pool=NEWS;const fic=G.squad(c.id).filter(p=>!p.real&&p.age>=18);
  if(!fic.length)pool=NEWS.filter(n=>!n.pl);
  const item=pool[Math.floor(r()*pool.length)];
  G.media({kind:'news',pic:'misc',outlet:is()?'Furðufréttir':'Odd News',author:is()?'Fréttastofa':'Newsdesk',role:'',
   title:is()?'Furðufrétt: '+c.name:'Odd news: '+c.name,body:fill(L(item),{club:c.name,opp:o?o.name:(is()?'gestanna':'the visitors'),player:fic.length?fic[Math.floor(r()*fic.length)].n:''})});
 }
 if(r()<.15){
  const j=JOKES[Math.floor(r()*JOKES.length)];
  G.media({kind:'gossip',pic:'misc',outlet:is()?'Brandarahornið':'Joke Corner',author:is()?'Lúlli Línuvörður':'Lúlli the Linesman',role:is()?'grínisti':'comedian',title:is()?'Brandari vikunnar':'Joke of the week',body:L(j)});
 }
};
G.FUNNY={MOMENTS,NEWS,JOKES};
})(globalThis.G);
