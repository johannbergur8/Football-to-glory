// Samband þjálfara og leikmanna: „ekki til sölu“, viðbrögð leikmanna og fýla.
// Raunverulegir leikmenn fá aðeins hlutlausar lýsingar, aldrei uppspunnar tilvitnanir eða lygar.
(function(G){
'use strict';
const S=()=>G.S,is=()=>G.lang==='is',L=o=>(is()?G.pair(o.is,o.en):G.pair(o.en,o.is));
const pick=a=>a[Math.floor(G.rand()*a.length)];
const fill=(s,v)=>G.isFix(G.fill(s,v));
const fresh=(k,a)=>G.pickFresh?G.pickFresh(k,a):pick(a);

const RANT=[
 {is:'„Þú ert ógeð. Algjört ógeð. Ég ætlaði að fara og þú vissir það.“',en:'"You are disgusting. Totally disgusting. I was going to leave and you knew it."'},
 {is:'„Þú ert kúkakall. Ég segi það bara eins og það er.“',en:'"You are a poo-poo man. I am just telling it like it is."'},
 {is:'„Ég hef séð betri ákvarðanir hjá mávunum við höfnina.“',en:'"I have seen better decisions from the seagulls at the harbour."'},
 {is:'„Ég mun aldrei aftur gefa þér fimmu eftir æfingu. ALDREI.“',en:'"I will never high-five you after training again. NEVER."'},
 {is:'„Taktíkin þín er eins og blautur pappír. Og þú ert blauti pappírinn.“',en:'"Your tactics are like wet paper. And you are the wet paper."'},
 {is:'„Ég er búinn að segja mömmu frá þessu. Hún er líka reið út í þig.“',en:'"I have told my mum about this. She is angry with you too."'},
 {is:'„Ég vona að þú stígir á legókubb á hverjum einasta morgni.“',en:'"I hope you step on a Lego brick every single morning."'},
 {is:'„Næst þegar ég skora ætla ég að fagna beint fyrir framan þig. Og það verður dónalegt fagn.“',en:'"Next time I score I am celebrating right in front of you. And it will be a rude celebration."'},
 {is:'„Þú lyktar eins og gömul taktíktafla.“',en:'"You smell like an old tactics board."'},
 {is:'„Þú ert ástæðan fyrir því að ég er farinn að hlusta á sorgleg lög á leiðinni á æfingu.“',en:'"You are the reason I listen to sad songs on the way to training."'},
 {is:'„Ég ætla að hætta að hlæja að bröndurunum þínum. Þeir voru hvort sem er aldrei fyndnir.“',en:'"I am going to stop laughing at your jokes. They were never funny anyway."'},
 {is:'„Þú ert eins og rangstöðugildra: pirrandi og virkar aldrei.“',en:'"You are like an offside trap: annoying and it never works."'},
 {is:'„Ég skrifaði nafnið þitt á boltann á æfingu og sparkaði í hann eins fast og ég gat.“',en:'"I wrote your name on a ball in training and kicked it as hard as I could."'},
 {is:'„Ef ég fæ ekki að fara ætla ég að mæta í sandölum á hverja einustu æfingu.“',en:'"If I cannot leave I will wear flip-flops to every single training session."'}
];
const LIES=[
 {is:'{player} heldur því fram að þjálfarinn borði hafragraut með tómatsósu og sé „óviðeigandi í alla staði“. Þjálfarinn neitar.',en:'{player} claims the manager eats porridge with ketchup and is "inappropriate in every way". The manager denies it.'},
 {is:'{player} segir vinum sínum að þjálfarinn sé „kúkakall“ sem sofi í búningsklefanum. Engar sannanir hafa komið fram.',en:'{player} tells friends the manager is a "poo-poo man" who sleeps in the dressing room. No evidence has been produced.'},
 {is:'{player} fullyrðir að þjálfarinn hafi einu sinni grátið yfir rangstöðudómi í verslunarmiðstöð. Enginn annar man eftir því.',en:'{player} insists the manager once cried over an offside call in a shopping centre. Nobody else remembers it.'},
 {is:'{player} segir að þjálfarinn hafi stolið nestinu hans. Nestið fannst seinna í hans eigin skáp.',en:'{player} says the manager stole his packed lunch. It was later found in his own locker.'},
 {is:'{player} heldur því fram að þjálfarinn kunni ekki að reima skó og noti bara frönsk rennilás.',en:'{player} claims the manager cannot tie his laces and only wears velcro.'},
 {is:'{player} segist hafa séð þjálfarann tala við sjálfan sig í speglinum í hálftíma og kalla sig „meistarann“.',en:'{player} says he saw the manager talking to himself in the mirror for half an hour, calling himself "the master".'},
 {is:'{player} lét hafa eftir sér að þjálfarinn „lykti eins og gamall sokkur og hagi sér eins og einn“.',en:'{player} said the manager "smells like an old sock and behaves like one".'},
 {is:'{player} hefur sagt öllum sem vilja heyra að þjálfarinn sé „óviðeigandi“. Þegar hann var beðinn um dæmi sagði hann: „Bara svona almennt.“',en:'{player} has told anyone who will listen that the manager is "inappropriate". Asked for an example he said: "Just in general."'},
 {is:'{player} fullyrðir að þjálfarinn hafi tapað fyrir dúfu í skák. Dúfan neitaði að tjá sig.',en:'{player} claims the manager lost a game of chess to a pigeon. The pigeon declined to comment.'},
 {is:'{player} segir að þjálfarinn syngi í sturtunni á æfingasvæðinu og að það sé „brot á mannréttindum“.',en:'{player} says the manager sings in the training-ground showers and calls it "a human rights violation".'}
];
const HAPPY=[
 {is:'„Frábært! Ég vildi hvort sem er aldrei fara. Ég elska þetta félag.“',en:'"Brilliant! I never wanted to leave anyway. I love this club."'},
 {is:'„Takk, stjóri. Það skiptir mig miklu að vera metinn.“',en:'"Thanks, gaffer. It means a lot to be valued."'},
 {is:'„Loksins! Ég var farinn að halda að þú værir að reyna að losna við mig.“',en:'"Finally! I was starting to think you wanted rid of me."'}
];
const MEH=[
 {is:'„Allt í lagi. Má ég fara heim núna?“',en:'"Okay. Can I go home now?"'},
 {is:'„Jájá. Hvað er í matinn?“',en:'"Yeah, sure. What’s for lunch?"'},
 {is:'Hann yppir öxlum og heldur áfram í símanum.',en:'He shrugs and goes back to his phone.'}
];

// hversu mikið langar leikmanninn burt (0..1)
function wantsOut(p){
 const s=S(),me=s.clubs[s.user];let w=0;
 if(p.suitor!=null&&s.day-(p.suitorDay||0)<120){const b=s.clubs[p.suitor];if(b)w+=G.interest(p,b)*.7}
 const rank=G.squadRank(p);if(rank>16)w+=.25;else if(rank>11)w+=.1;
 if(p.morale<40)w+=.2;if(p.age>=27&&G.caOf(p)>me.str+5)w+=.15;
 return Math.min(1,w+G.rf(-.1,.1));
}
function quote(p,list,key){return p.real||p.age<18?null:L(fresh(key,list))}

// viðbrögð: kind = 'nfs' (merktur ekki til sölu) eða 'reject' (tilboði hafnað)
G.playerReaction=(p,kind)=>{
 const s=S(),w=wantsOut(p),nm=p.n;
 let mood=w>.6?'angry':w>.3?'meh':'happy';if(kind==='reject'&&mood==='happy')mood='meh';if(mood==='angry'&&p.real&&p.age<18)mood='meh'; // engar ósættisfréttir um raunverulega leikmenn undir 18
 if(mood==='happy'){p.morale=Math.min(100,p.morale+8);
  const q=quote(p,HAPPY,'happy');G.inbox({type:'news',title:(is()?G.pair(`${nm} er ánægður`,`${nm} is delighted`):G.pair(`${nm} is delighted`,`${nm} er ánægður`)),body:q||((is()?G.pair('Hann er ánægður með að vera metinn og einbeitir sér að næsta leik.','He is pleased to be valued and is focused on the next match.'):G.pair('He is pleased to be valued and is focused on the next match.','Hann er ánægður með að vera metinn og einbeitir sér að næsta leik.')))});return 'happy'}
 if(mood==='meh'){const q=quote(p,MEH,'meh');G.inbox({type:'news',title:(is()?G.pair(`${nm} er alveg sama`,`${nm} doesn’t care`):G.pair(`${nm} doesn’t care`,`${nm} er alveg sama`)),body:q||((is()?G.pair('Hann tekur fréttunum með ró.','He takes the news calmly.'):G.pair('He takes the news calmly.','Hann tekur fréttunum með ró.')))});return 'meh'}
 p.morale=Math.max(0,p.morale-25);p.sulk=s.day+G.ri(21,60);
 if(p.real||p.age<18){G.inbox({type:'news',title:(is()?G.pair(`${nm} er ósáttur`,`${nm} is unhappy`):G.pair(`${nm} is unhappy`,`${nm} er ósáttur`)),body:(is()?G.pair('Hann er ósáttur við ákvörðunina og vill ræða framtíð sína. Hann virðist ekki einbeittur á æfingum.','He is unhappy with the decision and wants to discuss his future. He looks distracted in training.'):G.pair('He is unhappy with the decision and wants to discuss his future. He looks distracted in training.','Hann er ósáttur við ákvörðunina og vill ræða framtíð sína. Hann virðist ekki einbeittur á æfingum.'))});return 'angry'}
 const q=L(fresh('rant',RANT));
 G.inbox({type:'gossip',action:'rant',pid:p.id,title:(is()?G.pair(`${nm} er brjálaður út í þig`,`${nm} is furious with you`):G.pair(`${nm} is furious with you`,`${nm} er brjálaður út í þig`)),body:((is()?G.pair(`${nm} strunsaði inn á skrifstofuna og öskraði: `,`${nm} stormed into your office and shouted: `):G.pair(`${nm} stormed into your office and shouted: `,`${nm} strunsaði inn á skrifstofuna og öskraði: `)))+q});
 s.grudges=s.grudges||[];if(G.rand()<.7)s.grudges.push({pid:p.id,day:s.day+G.ri(4,20)});
 return 'angry'
};
G.toggleNotForSale=p=>{
 if(p.nfs){p.nfs=false;return {msg:(is()?G.pair(`${p.n} er ekki lengur merktur „ekki til sölu“.`,`${p.n} is no longer marked not for sale.`):G.pair(`${p.n} is no longer marked not for sale.`,`${p.n} er ekki lengur merktur „ekki til sölu“.`))}}
 p.nfs=true;p.listed=false;
 // hafna opnum tilboðum í hann
 for(const b of S().bids)if(b.dir==='in'&&b.pid===p.id&&['pending','countered'].includes(b.status))b.status='rejected';
 const r=G.playerReaction(p,'nfs');
 return {msg:(is()?G.pair(`${p.n} er nú ekki til sölu.`+(r==='angry'?' Hann tók því illa.':r==='happy'?' Hann er ánægður.':''),`${p.n} is now not for sale.`+(r==='angry'?' He did not take it well.':r==='happy'?' He is happy.':'')):G.pair(`${p.n} is now not for sale.`+(r==='angry'?' He did not take it well.':r==='happy'?' He is happy.':''),`${p.n} er nú ekki til sölu.`+(r==='angry'?' Hann tók því illa.':r==='happy'?' Hann er ánægður.':'')))}
};
G.answerRant=(pid,choice)=>{
 const s=S(),p=s.players.find(x=>x.id===pid);if(!p||p.c!==s.user)return {msg:''};if(p.rantDone===s.day)return {msg:''};p.rantDone=s.day;
 if(choice==='talk'){if(G.rand()<.55){p.morale=Math.min(100,p.morale+15);p.sulk=0;s.grudges=(s.grudges||[]).filter(g=>g.pid!==pid);return {msg:(is()?G.pair(`Þið áttuð gott spjall. ${p.n} hefur róast.`,`You had a good chat. ${p.n} has calmed down.`):G.pair(`You had a good chat. ${p.n} has calmed down.`,`Þið áttuð gott spjall. ${p.n} hefur róast.`))}}
  return {msg:(is()?G.pair(`${p.n} setti upp heyrnartólin á meðan þú talaðir.`,`${p.n} put his headphones on while you were talking.`):G.pair(`${p.n} put his headphones on while you were talking.`,`${p.n} setti upp heyrnartólin á meðan þú talaðir.`))}}
 if(choice==='fine'){p.morale=Math.max(0,p.morale-10);return {msg:(is()?G.pair(`Þú sektaðir ${G.nm(p.n,'þf')} um vikulaun. Hann skellti hurðinni.`,`You fined ${p.n} a week’s wages. He slammed the door.`):G.pair(`You fined ${p.n} a week’s wages. He slammed the door.`,`Þú sektaðir ${G.nm(p.n,'þf')} um vikulaun. Hann skellti hurðinni.`))}}
 if(choice==='list'){p.nfs=false;p.listed=true;p.morale=Math.min(100,p.morale+10);return {msg:(is()?G.pair(`${p.n} er kominn á sölulista. Hann brosir í fyrsta sinn í viku.`,`${p.n} is on the transfer list. He smiles for the first time in a week.`):G.pair(`${p.n} is on the transfer list. He smiles for the first time in a week.`,`${p.n} er kominn á sölulista. Hann brosir í fyrsta sinn í viku.`))}}
 return {msg:''}
};
// daglegt: fýlupúkar dreifa lygum (aðeins skáldaðir leikmenn)
G.squadRelDay=()=>{
 const s=S();if(!s.grudges||!s.grudges.length)return;
 const due=s.grudges.filter(g=>g.day<=s.day);s.grudges=s.grudges.filter(g=>g.day>s.day);
 for(const g of due){const p=s.players.find(x=>x.id===g.pid);if(!p||p.real||p.age<18||p.c!==s.user||!(p.sulk>s.day))continue;
  const body=fill(L(fresh('lies',LIES)),{player:p.n});
  if(G.media)G.media({kind:'gossip',pic:'phone',outlet:'Slúðurhornið',author:pick((G.JOKERS||['Magga Mýta'])),role:(is()?G.pair('slúðurpenni','gossip columnist'):G.pair('gossip columnist','slúðurpenni')),title:(is()?G.pair(`${p.n} lætur gamminn geysa`,`${p.n} lets rip`):G.pair(`${p.n} lets rip`,`${p.n} lætur gamminn geysa`)),body});
  G.inbox({type:'gossip',action:'rant',pid:p.id,title:(is()?G.pair(`${p.n} er að bulla um þig`,`${p.n} is spreading rumours about you`):G.pair(`${p.n} is spreading rumours about you`,`${p.n} er að bulla um þig`)),body});
  if(G.rand()<.35)s.grudges.push({pid:p.id,day:s.day+G.ri(10,30)});
 }
};
})(globalThis.G);
