// office.js — „Skrifstofan“: framkvæmdir með biðtíma og áhættu, styrktarsamningar og fólkið sem man hvað þú gerðir.
//  1) Framkvæmdir: stúka, æfingasvæði, akademía, læknateymi, veitingasala. Koma í stað „uppfæra strax“ takkanna á félagssíðunni.
//     40% greitt strax, afgangurinn vikulega. Stjórnin samþykkir eða hafnar þeim stóru eftir trausti og fjárhag. Sumt fer úrskeiðis.
//  2) Styrktarsamningur á treyjuna: öruggur eða með bónus. Hann kemur Í STAÐINN fyrir hluta af föstu styrktartekjunum, ekki ofan á þær.
//  3) Fimm skáldaðar persónur (textinn er í officemsg.js) sem senda ákvarðanir, muna svörin og vísa í þau.
// Deilir tíðni með events.js og features2.js: minnst 10 dagar á milli allra félagsákvarðana í innhólfinu.
// Hleðst á eftir features2.js. Ekkert gerist í fjölspilun (s.net). Vistast í s.off; eldri vistanir fá sjálfgefin gildi.
(function(G){
'use strict';
if(!G||!G.OFFICE_MSG)return;
const S=()=>G.S,is=()=>G.lang==='is',dd=x=>String(x).replace(/(\d (?:þ|m|ma))\.\.(?!\.)/g,'$1.'),T=a=>{if(!a)return '';const [i,e]=Array.isArray(a)?a:[a.is,a.en];return is()?G.pair(dd(i),dd(e??i)):G.pair(dd(e),dd(i??e))};
const esc=s=>G.esc(s),fill=(s,v)=>G.fill(s,v);
const me=()=>{const s=S();return s&&s.user>=0?s.clubs[s.user]:null};
const on=()=>{const s=S();return !!(s&&!s.net&&s.user>=0&&me())};
const eco=c=>G.tierEconomy(c.country,c.tier),W=c=>Math.max(200,Math.round(eco(c).tv/52)),amt=(c,x)=>Math.round(x*W(c)/100)*100;
const pct=v=>Math.round(v*100),clamp100=v=>G.clamp(Math.round(v),0,100);
const MSG=G.OFFICE_MSG,PPL=G.OFFICE_PEOPLE,SPN=G.OFFICE_SPONSORS;
const GAP=10; // dagar á milli ákvarðana

G.dict=G.dict||{};Object.assign(G.dict,{
 'Office':'Skrifstofan','Projects':'Framkvæmdir','Under construction':'Í vinnslu','Shirt sponsor':'Styrktaraðili á treyju',
 'The people at the club':'Fólkið í félaginu','Remembers':'Man eftir','Office projects':'Framkvæmdir (skrifstofan)','Open the office':'Opna skrifstofuna',
 'Board mood':'Stjórnin','Likely yes':'Líklega já','Could go either way':'Getur farið á hvorn veg sem er','Probably no':'Líklega nei','No board approval needed':'Þarf ekki samþykki stjórnar',
 'Level':'Stig','weeks':'vikur','Still to pay':'Eftir að greiða','Fully developed':'Fullbyggt','Weekly costs':'Vikulegur kostnaður','Insured':'Tryggt',
 'Two projects at a time is the limit.':'Mest tvær framkvæmdir í einu.','Paused: the club is out of money':'Í bið: félagið á ekki fyrir reikningnum',
 'Safe deal':'Öruggur samningur','Bonus deal':'Bónussamningur','Earned so far':'Komið í hús','Great friends':'Miklir mátar','Gets on well with you':'Kann vel við þig','Neutral':'Hlutlaust','A bit cool':'Dálítið kalt','Not speaking to you':'Talar varla við þig'
});

// ---------- Ástand ----------
function st(){const s=S();if(!s.off)s.off={v:1,club:s.user,proj:[],lv:{},rel:{},mem:{},last:{},cd:{},open:null,next:s.day+G.ri(9,15),sp:null,deal:null,no:{},ins:0,seen:[],bet:null,sum:{proj:0,msg:0,spons:0},hello:0,since:s.day};
 for(const k in PPL)if(s.off.rel[k]==null)s.off.rel[k]=50;return s.off}
G.officeState=()=>st();
const lvOf=c=>{const o=st();return o.lv[c.id]||(o.lv[c.id]={stand:0,med:0,cat:0})};
const once=(tag,arr)=>{const o=st(),pool=arr.map((x,i)=>i).filter(i=>!o.seen.includes(tag+i)),i=G.pick(pool.length?pool:arr.map((x,i)=>i));o.seen.push(tag+i);if(o.seen.length>60)o.seen.splice(0,20);return arr[i]};
// allt fé fer hér í gegn: sjóðurinn, uppgjör vikunnar og kaupféð (sem má aldrei vera meira en félagið á)
function pay(c,x,kind){c.bal+=x;st().sum[kind]=(st().sum[kind]||0)+x;c._offWk=(c._offWk||0)+x;if(x<0)c.tbud=Math.max(0,Math.min(c.tbud,Math.round(Math.max(0,c.bal*.9)/1e3)*1e3))}

// ---------- 1) Framkvæmdir ----------
const gateYear=c=>{const lg=G.leagueOf(c),home=lg?lg.clubs.length-1:11;return c.cap*.65*eco(c).ticket*home};
const TYPES={
 stand:{n:['Ný stúka','New stand'],wk:16,max:3,lvl:c=>lvOf(c).stand,cost:c=>eco(c).tv*.25,
  d:['15% fleiri sæti. Á meðan er byggt er hluti vallarins lokaður og miðasalan 6% minni.','15% more seats. While it is being built part of the ground is closed and gate income is 6% lower.'],
  done:[['Nýja stúkan er opin','The new stand is open',['Hallvarður klippti á borðann, á jakkaermina og aftur á borðann. Það eru {n} ný sæti. Þau vísa öll í rétta átt.','Hallvarður cut the ribbon, then his sleeve, then the ribbon again. There are {n} new seats. They all face the right way.']],
   ['Stúkan stendur','The stand is standing',['Verkfræðingurinn hoppaði á henni í tíu mínútur og skrifaði svo undir. {n} ný sæti eru komin í sölu.','The engineer jumped on it for ten minutes and then signed the papers. {n} new seats are on sale.']],
   ['Enn ein stúkan','Yet another stand',['Það eru {n} ný sæti og völlurinn er farinn að sjást af þjóðveginum. Steinþór kvartar undan skugga.','There are {n} new seats and you can see the ground from the main road. The groundsman complains about the shade.']]],
  bad:[{t:['Stúkan snýr öfugt','The stand is facing the wrong way'],b:['Fyrsta einingin var sett upp með útsýni yfir bílastæðið. Verktakinn segir að þetta sé „mjög gott bílastæði“. Það þarf að snúa henni.','The first section went up with a view of the car park. The builder says it is "a very good car park". It has to be turned round.'],c:.2,w:3,fans:1},
   {t:['Það fannst lækur undir stúkunni','There is a stream under the stand'],b:['Enginn vissi af læknum nema Steinþór. „Þið spurðuð ekki,“ sagði hann. Nú þarf dælu, leyfi og stígvél.','Nobody knew about the stream except the groundsman. "You never asked," he said. You now need a pump, a permit and wellies.'],c:.24,w:2},
   {t:['Kraninn er fastur','The crane is stuck'],b:['Kraninn festist með eitt sæti í átta metra hæð. Í sætinu sat verkstjórinn. Hann er kominn niður en vill ekki ræða þetta.','The crane jammed with one seat eight metres up in the air. The foreman was in it. He is down now but does not want to talk about it.'],c:.14,w:3},
   {t:['Sætin eru í barnastærð','The seats are child-sized'],b:['Einhver las sentimetra sem tommur, eða öfugt. Fullorðnir komast í sætin en ekki úr þeim. Ný sæti eru á leiðinni.','Somebody read centimetres as inches, or the other way round. Adults can get into the seats but not out of them. New ones are on the way.'],c:.2,w:2,fans:-1}]},
 fac:{n:['Betra æfingasvæði','Better training ground'],wk:10,max:5,lvl:c=>c.fac,cost:c=>eco(c).tv*.15*c.fac,
  d:['Leikmenn undir 24 ára þroskast hraðar.','Players under 24 develop faster.'],
  done:[['Æfingasvæðið er tilbúið','The training ground is ready',['Grasið er slétt, ljósin virka og það er loksins heitt vatn í báðum sturtunum. Leikmennirnir eru tortryggnir.','The grass is level, the lights work and there is finally hot water in both showers. The players are suspicious.']],
   ['Nýja æfingasvæðið opnað','New training ground opened',['Fyrsta æfingin hófst á því að allir gengu um og struku veggina.','The first session began with everyone walking around stroking the walls.']]],
  bad:[{t:['Æfingavöllurinn hallar','The training pitch slopes'],b:['Boltinn rúllar alltaf í norðausturhornið. Leikmennirnir líka. Það þarf að rétta völlinn af.','The ball always rolls to the north-east corner. So do the players. The pitch has to be levelled.'],c:.2,w:2},
   {t:['Mörkin eru ekki jafn stór','The goals are not the same size'],b:['Annað markið er hálfum metra breiðara. Sóknarmennirnir vilja halda því. Markmennirnir hafa sent bréf.','One goal is half a metre wider. The strikers want to keep it. The goalkeepers have sent a letter.'],c:.12,w:2},
   {t:['Gervigrasið er teppi','The artificial turf is a carpet'],b:['Verktakinn keypti það ódýrt af hóteli sem var að loka. Það er mynstrað. Leikmenn renna á blómunum.','The builder got it cheap from a hotel that was closing down. It is patterned. The players keep slipping on the flowers.'],c:.26,w:2},
   {t:['Lyftingasalurinn er hurðarlaus','The gym has no door'],b:['Lyftingasalurinn gleymdist að fá hurð. Hallvarður formaður tók þessu persónulega og er búinn að gráta á tveimur fundum.','Somebody forgot to give the gym a door. The chairman took it personally and has wept in two meetings.'],c:.1,w:3}]},
 youth:{n:['Unglingaakademía','Youth academy'],wk:12,max:5,lvl:c=>c.youth,cost:c=>eco(c).tv*.15*c.youth,
  d:['Efnilegri unglingar koma upp í mars.','Better youngsters come through every March.'],
  done:[['Akademían er opin','The academy is open',['Fyrsti dagurinn gekk vel. Það vantar bara tvo skó og einn þjálfara, sem er enn í feluleik.','The first day went well. Only two boots are missing, and one coach, who is still playing hide-and-seek.']],
   ['Akademían tekur til starfa','The academy is up and running',['Foreldrarnir fengu sína eigin stúku. Hún er langt frá vellinum og hljóðeinangruð.','The parents have been given their own stand. It is a long way from the pitch and soundproofed.']]],
  bad:[{t:['Akademían er orðin að frístundaheimili','The academy has become an after-school club'],b:['Foreldrar skiluðu fjörutíu börnum sem spila ekki fótbolta. Þau eru mjög góð í borðtennis. Það þarf fleira starfsfólk.','Parents have dropped off forty children who do not play football. They are very good at table tennis. You need more staff.'],c:.2,w:2,fans:2},
   {t:['Kojurnar féllu á prófi','The bunk beds failed inspection'],b:['Eftirlitsmaðurinn lagði sig í efri kojuna. Hann er núna í þeirri neðri, en ekki viljandi.','The inspector lay down in the top bunk. He is now in the bottom one, though not on purpose.'],c:.16,w:2},
   {t:['Teikningarnar voru af sundlaug','The plans were for a swimming pool'],b:['Einhver ruglaði möppum. Ein kennslustofan er tveggja metra djúp með flísum. Börnin eru hæstánægð.','Somebody mixed up the folders. One of the classrooms is two metres deep and tiled. The children are delighted.'],c:.26,w:3},
   {t:['Mötuneytið tæmdist','The canteen has been emptied'],b:['Tuttugu unglingar borðuðu mánaðarskammt af pasta á þriðjudegi. Kokkurinn situr úti og horfir á fjallið.','Twenty teenagers ate a month\'s worth of pasta on a Tuesday. The cook is sitting outside, looking at the mountain.'],c:.12,w:1}]},
 med:{n:['Læknateymi','Medical team'],wk:6,max:3,lvl:c=>lvOf(c).med,cost:c=>eco(c).tv*.07*(lvOf(c).med+1),up:.0003,
  d:['Meiddir leikmenn ná sér um 5% hraðar á hvert stig. Kostar laun í hverri viku.','Injured players recover about 5% faster per level. Costs wages every week.'],
  done:[['Læknateymið er mætt','The medical team has arrived',['Þau eru þrjú, með töskur og áhyggjusvip. Fyrsta greining: „Þið sitjið öll vitlaust.“','There are three of them, with bags and worried faces. First diagnosis: "You are all sitting wrong."']],
   ['Ný sjúkrastofa','New treatment room',['Bekkurinn hækkar og lækkar með fjarstýringu. Það er búið að taka fjarstýringuna af varamarkmanninum.','The table goes up and down by remote control. The remote has been confiscated from the reserve goalkeeper.']]],
  bad:[{t:['Ísbaðið fraus','The ice bath froze'],b:['Tveir leikmenn sátu fastir í klukkutíma. Þeir segjast aldrei hafa verið ferskari. Það þarf nýjan kæli.','Two players were stuck in it for an hour. They claim they have never felt fresher. A new cooler is needed.'],c:.22,w:1,morale:-1},
   {t:['Læknirinn er dýralæknir','The doctor is a vet'],b:['Hann er mjög fær og klappar öllum á bakið eftir skoðun. Tryggingafélagið vill samt annan.','He is very skilled and pats everyone on the back after an examination. The insurers want a different one all the same.'],c:.18,w:2},
   {t:['Nuddbekkurinn samlokaðist','The massage table folded'],b:['Hann lokaðist um kantmanninn eins og samloka. Kantmaðurinn er heill. Bekkurinn er það ekki.','It closed around the winger like a sandwich. The winger is fine. The table is not.'],c:.14,w:1}]},
 cat:{n:['Veitingasala','Food and drink'],wk:5,max:3,lvl:c=>lvOf(c).cat,cost:c=>gateYear(c)*.09*(lvOf(c).cat+1),
  d:['Um 2,5% meiri tekjur af hverjum heimaleik á stig. Borgar sig á nokkrum árum.','About 2.5% more income from every home game per level. Pays for itself in a few years.'],
  done:[['Nýja veitingasalan er opin','The new food stand is open',['Súpan er heit, röðin er löng og einn maður hefur borðað þrisvar. Hann er formaðurinn.','The soup is hot, the queue is long and one man has eaten three times. He is the chairman.']],
   ['Nýtt á matseðlinum','New on the menu',['Kokkurinn býður upp á „markasúpu“. Hún er ókeypis ef liðið skorar fjögur. Hann er ekki áhyggjufullur.','The chef has launched "goal soup". It is free if the team scores four. He is not worried.']]],
  bad:[{t:['Súpan slapp','The soup got out'],b:['Fjögur hundruð lítrar af kjötsúpu runnu niður stúkuna í hægagangi. Fólk var með skeiðar. Það þarf samt að þrífa.','Four hundred litres of lamb soup rolled down the stand in slow motion. People had spoons. It still needs cleaning.'],c:.22,w:1,fans:2},
   {t:['Kokkurinn er listamaður','The chef is an artist'],b:['Hann afgreiðir eina samloku á korteri, með ræðu. Það þarf að ráða annan sem kann bara að smyrja.','He serves one sandwich every fifteen minutes, with a speech. You need to hire another one who just knows how to butter bread.'],c:.18,w:1},
   {t:['Mávarnir eru mættir','The seagulls have arrived'],b:['Þeir taka pylsurnar beint úr höndum fólks og velja alltaf þá með steiktum. Það þarf þak yfir afgreiðsluna.','They take the hot dogs straight out of people\'s hands and always go for the ones with onions. The counter needs a roof.'],c:.26,w:2,fans:-1}]}
};
const BUILD={
 safe:{n:['Vandvirkur verktaki','Careful contractor'],d:['Mælir tvisvar og sendir tvo reikninga. 12% dýrari, lítil áhætta.','Measures twice and invoices twice. 12% dearer, low risk.'],mul:1.12,risk:.14,wk:1.15},
 cuz:{n:['Frændi formannsins','The chairman\'s cousin'],d:['Á sendibíl og mikið sjálfstraust. 10% ódýrari, mikil áhætta.','Owns a van and a lot of confidence. 10% cheaper, high risk.'],mul:.9,risk:.55,wk:1}
};
const haggle=()=>{const r=st().rel.gja;return r>=72?.96:r<=28?1.04:1};
const round$=x=>{const u=x>=1e6?1e4:x>=1e5?1e3:100;return Math.round(x/u)*u};
G.officeCost=(c,k,b)=>round$(TYPES[k].cost(c)*(b?BUILD[b].mul:1)*haggle());
// hvað segir stjórnin? stórt = meira en 6% af árstekjum af sjónvarpi eða fjórðungur af sjóðnum
function board(c,k,b){
 const cost=G.officeCost(c,k,b),o=st(),tv=eco(c).tv,wages=G.clubWages(c.id),small=cost<=tv*.06&&cost<=c.bal*.25;
 if(small)return {cost,small,p:1};
 const owed=G.sum(o.proj.filter(q=>q.club===c.id).map(q=>q.left)),need=owed+(c.conf>=75?cost*.75:cost+wages*4); // mikið traust: stjórnin leyfir þér að taka meiri fjárhagslega áhættu
 if(c.bal<need)return {cost,p:0,why:'money'};
 if(c.conf<30)return {cost,p:0,why:'trust'};
 return {cost,p:G.clamp(.45+(c.conf-50)/55+(o.rel.for-50)/200-Math.max(0,cost/tv-.15)*.5+(c.bal-owed>cost*2.5?.12:0),.03,.97),why:'mood'}}
G.officeBoard=board;
const NO={
 money:[['„Við opnuðum sjóðinn. Það var aðallega loft í honum. Nei.“','"We opened the safe. It was mostly air. No."'],['„Dagbjört reiknaði þetta þrisvar og hló einu sinni. Nei.“','"The treasurer did the sums three times and laughed once. No."'],['„Þetta er eins og bílskúrshurð á tjald. Við höfum ekki efni á því.“','"It is like a garage door on a tent. We cannot afford it."']],
 trust:[['„Vinnum fyrst fótboltaleik. Svo má tala um steypu.“','"Let us win a football match first. Then we can discuss concrete."'],['„Stjórnin treystir þér ekki fyrir skóflu eins og er.“','"The board does not trust you with a shovel at the moment."']],
 mood:[['„Atkvæðin féllu 3–3 og svo fór rafmagnið. Það taldist sem nei.“','"The vote was tied 3–3 and then the lights went out. That counted as a no."'],['„Stjórnin er á móti. Tveir héldu reyndar að þetta væri um annað mál.“','"The board is against. Two of them did think it was about something else, though."'],['„Ekki núna. Komdu aftur þegar einhver okkar er í góðu skapi.“','"Not now. Come back when one of us is in a good mood."']]};
const YES=[['„Samþykkt! Hallvarður barði svo fast í borðið að það þarf nýtt borð.“','"Approved! Hallvarður banged the table so hard that we need a new table."'],['„Samþykkt með öllum greiddum atkvæðum. Einn var sofandi.“','"Approved unanimously. One of us was asleep."'],['„Samþykkt. Dagbjört stundi, en hún stundi jákvætt.“','"Approved. The treasurer groaned, but it was a positive groan."']];
G.officeStart=(k,b)=>{
 if(!on())return {ok:false,msg:''};const s=S(),c=me(),o=st(),ty=TYPES[k],bd=BUILD[b];if(!ty||!bd)return {ok:false,msg:''};
 const mine=o.proj.filter(p=>p.club===c.id);
 if(mine.some(p=>p.k===k))return {ok:false,msg:T(['Þetta er þegar í vinnslu.','That is already under way.'])};
 if(mine.length>=2)return {ok:false,msg:G.t('Two projects at a time is the limit.')};
 if(ty.lvl(c)>=ty.max)return {ok:false,msg:G.t('Fully developed')};
 if(o.no[k]&&o.no[k].until>s.day&&o.no[k].club===c.id)return {ok:false,msg:T(['Stjórnin vill ekki ræða þetta strax aftur.','The board does not want to discuss this again so soon.'])};
 const r=board(c,k,b);
 if(r.small?c.bal<r.cost:G.rand()>=r.p){const why=r.small?'money':r.why,q=once('no'+why,NO[why]);
  if(why!=='money')o.no[k]={until:s.day+45,club:c.id};
  return {ok:false,msg:T(q)}}
 const wk=Math.round(ty.wk*bd.wk),up=round$(r.cost*.4),rnd=G.rand();
 const p={id:G.uid(),k,b,club:c.id,cost:r.cost,paid:up,left:r.cost-up,wk,wl:wk,start:s.day,bad:[],mis:rnd<bd.risk?[G.ri(Math.ceil(wk*.25),Math.floor(wk*.8))]:[]};
 if(b==='cuz'&&p.mis.length&&G.rand()<.25)p.mis.push(Math.max(1,p.mis[0]-G.ri(1,3))); // frændinn getur gert það tvisvar
 pay(c,-up,'proj');o.proj.push(p);
 return {ok:true,msg:r.small?T([`${ty.n[0]}: af stað! Fyrsta greiðsla: ${G.money(up)}.`,`${ty.n[1]}: work has begun! ${G.money(up)} paid up front.`]):T(once('yes',YES)),p}};
function projWeek(p){
 const s=S(),c=s.clubs[p.club],o=st(),ty=TYPES[p.k],mine=c.id===s.user;
 if(mine&&p.left>0&&c.bal<-eco(c).tv*.04){if(!p.hold){p.hold=1;G.inbox({type:'board',important:true,title:T([`${ty.n[0]}: verkið er stopp`,`${ty.n[1]}: work has stopped`]),body:T(['Verktakinn fékk ekki greitt og situr nú í bílnum sínum fyrir utan. Hann er með nesti fyrir viku. Verkið fer aftur af stað þegar félagið á fyrir reikningnum.','The builder has not been paid and is sitting in his car outside. He has food for a week. Work will resume when the club can pay the bill.'])})}return}
 p.hold=0;
 const due=Math.min(p.left,Math.ceil(p.left/Math.max(1,p.wl)));if(due>0){if(mine)pay(c,-due,'proj');p.left-=due;p.paid+=due}
 p.wl--;
 if(mine&&p.mis.includes(p.wl)&&p.wl>0){p.mis=p.mis.filter(x=>x!==p.wl);
  const i=ty.bad.indexOf(once('bad'+p.k,ty.bad)),b=ty.bad[i];let x=round$(p.cost*b.c*(p.b==='cuz'?1.15:.9)),ins=false;
  if(o.ins){o.ins=0;ins=true;x=round$(x/2)}
  p.left+=x;p.cost+=x;p.wl+=b.w;p.wk+=b.w;p.bad.push(i);p.mis=p.mis.map(q=>q+b.w);
  if(b.fans)fx({fans:b.fans});if(b.morale)fx({morale:b.morale});if(p.b==='cuz')fx({conf:-1});
  G.inbox({type:'news',title:T(b.t),body:T(b.b)+'\n\n'+T([`Aukakostnaður: ${G.money(x)}. Seinkun: ${b.w} ${b.w===1?'vika':'vikur'}.`,`Extra cost: ${G.money(x)}. Delay: ${b.w} ${b.w===1?'week':'weeks'}.`])+(ins?' '+T(['Tryggingin borgaði helminginn. Sölumaðurinn hringdi og grét.','The insurance paid half. The salesman rang you in tears.']):'')+(p.b==='cuz'?' '+T(['Frændi formannsins segir að „svona sé þetta bara“.','The chairman\'s cousin says "these things happen".']):'')});
  return}
 if(p.wl<=0){if(p.left>0){if(mine)pay(c,-p.left,'proj');p.paid+=p.left;p.left=0}finish(p,mine)}
}
function finish(p,mine){
 const s=S(),c=s.clubs[p.club],o=st(),ty=TYPES[p.k];o.proj.splice(o.proj.indexOf(p),1);let n=0;
 if(p.k==='stand'){const poor=p.b==='cuz'&&p.bad.length;n=Math.round(c.cap*(poor?.11:.15)/100)*100||100;c.cap+=n;if(G.seatsOf)n=G.seatsOf(c,n);lvOf(c).stand++;p.poor=poor}
 else if(p.k==='fac'||p.k==='youth')c[p.k]=Math.min(5,c[p.k]+1);else lvOf(c)[p.k]++;
 if(!mine){G.inbox({type:'news',title:T([`Póstkort frá ${c.name}`,`A postcard from ${c.name}`]),body:T([`„Verkinu er lokið: ${ty.n[0].toLowerCase()}. Allir spurðu hver hefði átt hugmyndina. Við sögðum að það hefði verið Hallvarður.“`,`"${ty.n[1]}: all finished. Everyone asked whose idea it was. We said it was Hallvarður's."`])});return}
 const d=once('ok'+p.k,ty.done);fx({fans:p.k==='stand'?4:p.k==='cat'?2:1,conf:p.k==='stand'?2:0});
 G.inbox({type:'news',pic:p.k==='stand'?'stadium':null,title:T(d),body:fill(T(d[2]),{n:G.num(n)})+(p.poor?' '+T(['Súla skyggir á hluta sætanna, svo þau eru færri en lofað var.','A pillar blocks some of the seats, so there are fewer than promised.']):'')+'\n\n'+T([`Heildarkostnaður: ${G.money(p.paid)}.`,`Total cost: ${G.money(p.paid)}.`])});
}

// ---------- 2) Styrktarsamningar ----------
// CUT: hluti af föstu styrktartekjunum (career.js) sem treyjusamningurinn kemur í staðinn fyrir. Öruggi samningurinn er nánast sléttur skipti,
// bónussamningurinn greiðir helming öruggt og hinn helminginn aðeins ef gengið er eins og stjórnin býst við eða betra.
const CUT=.35;
const sponsWeek=c=>eco(c).tv/52*(.12+Math.pow(c.rep/100,3)*1.4);
const seasonKey=lg=>lg.id+':'+lg.season;
function makeOffers(c,lg){
 const s=S(),cut=sponsWeek(c)*CUT,left=lg.fixtures.filter(f=>f.hg===null&&(f.h===c.id||f.a===c.id)),R=left.length;if(R<6)return null;
 const T_=Math.max(6,Math.ceil((Math.max(...left.map(f=>f.d))+10-s.day)/7)),n=lg.clubs.length,ex=G.clamp(c.expect||Math.ceil(n/2),1,n),x=(ex-1)/Math.max(1,n-1);
 const pool=cut*T_*.5*.97,r=v=>Math.max(100,Math.round(v/100)*100),goal=ex<=2?ex:ex-1;
 const two=G.shuffle(SPN.map((q,i)=>i).filter(i=>!(s.off.deal&&s.off.deal.i===i))).slice(0,2);
 const kind=G.pick(['win','goal','rank']),wk=Math.round(cut*.97),half=Math.round(cut*.5);
 const B={win:{x:r(pool/(R*(.6-.4*x))),cap:r(pool*1.7)},goal:{x:r(pool/(R*(1.9-.9*x))),cap:r(pool*1.6)},rank:{x:r(pool/.45),cap:r(pool/.45),goal}}[kind];
 return {a:{i:two[0],wk,cut:Math.round(cut),kind:'safe'},b:{i:two[1],wk:half,cut:Math.round(cut),kind,...B},T:T_,season:seasonKey(lg),club:c.id}}
const bonusTxt=d=>d.kind==='win'?T([`${G.money(d.x)} fyrir hvern deildarsigur (mest ${G.money(d.cap)})`,`${G.money(d.x)} for every league win (up to ${G.money(d.cap)})`]):d.kind==='goal'?T([`${G.money(d.x)} fyrir hvert deildarmark (mest ${G.money(d.cap)})`,`${G.money(d.x)} for every league goal (up to ${G.money(d.cap)})`]):d.kind==='rank'?(d.goal===1?T([`${G.money(d.x)} ef þið vinnið deildina`,`${G.money(d.x)} if you win the league`]):T([`${G.money(d.x)} ef þið endið í ${d.goal}. sæti eða ofar`,`${G.money(d.x)} if you finish ${ord(d.goal)} or higher`])):'';
const ord=n=>n+(n%100>=11&&n%100<=13?'th':['th','st','nd','rd'][n%10]||'th');
const wkTxt=d=>G.money(d.wk)+'/'+G.t('wk');
function offerSponsor(){
 const s=S(),c=me(),o=st(),lg=G.leagueOf(c);const of=makeOffers(c,lg);if(!of)return false;
 const id=G.uid();o.sp={id,...of,exp:s.day+12};
 const A=SPN[of.a.i],B=SPN[of.b.i],old=o.deal&&o.deal.club===c.id?SPN[o.deal.i]:null;
 G.inbox({type:'dilemma',action:'ev',off:'sp',who:'gja',evid:id,important:true,title:T(['Hver á að vera framan á treyjunni?','Who goes on the front of the shirt?']),
  body:T([`„${old?`Gamli samningurinn („${T(old.n)}“) er að renna út. `:'Treyjan er auð að framan. '}Það eru tveir á línunni.\n1. ${T(A.n)}: ${wkTxt(of.a)}, sama hvað gerist. Ég mæli með þeim. Ég mæli alltaf með þeim.\n2. ${T(B.n)}: ${wkTxt(of.b)} og svo ${bonusTxt(of.b)}.\n3. Þetta kemur í staðinn fyrir gamla treyjusamninginn, ekki ofan á hann.“\n\n– Dagbjört, gjaldkeri`,
   `"${old?`The old deal (${T(old.n)}) is running out. `:'The front of the shirt is empty. '}There are two on the line.\n1. ${T(A.n)}: ${wkTxt(of.a)}, whatever happens. I recommend them. I always recommend them.\n2. ${T(B.n)}: ${wkTxt(of.b)}, plus ${bonusTxt(of.b)}.\n3. This replaces the old shirt deal. It does not come on top of it."\n\n– Dagbjört, treasurer`])});
 sent();return true}
G.officeSign=(id,w,auto)=>{
 const s=S(),o=st(),sp=o.sp;if(!sp||sp.id!==id||sp.club!==s.user)return null;const d=w==='b'?sp.b:sp.a,q=SPN[d.i];
 o.sp=null;o.deal={...d,club:s.user,season:sp.season,day:s.day,got:0};fx(q.e||{});o.next=Math.max(o.next,s.day+G.ri(10,16));
 const txt=T([`Nú stendur „${T(q.n)}“ framan á treyjunni. ${T(q.q)}`,`The front of the shirt now says "${T(q.n)}". ${T(q.q)}`]),m=s.inbox.find(x=>x.evid===id);
 if(m){m.evDone=1;m.evRes=(auto?G.t('Assistant')+': ':'')+txt}
 return txt};
function bonus(x){const c=me(),o=st(),d=o.deal;const v=Math.min(x,Math.max(0,d.cap-d.got));if(v<=0)return 0;d.got+=v;c.bal+=v;o.sum.spons+=v;c._offSp=(c._offSp||0)+v;return v}
const SP_OK=[['Styrktaraðilinn borgaði bónusinn í smámynt. Dagbjört er alsæl og er búin að telja tvisvar.','{n} paid the bonus in small coins. The treasurer is overjoyed and has counted it twice.'],['Forstjórinn hringdi grátandi af gleði. Svo mundi hann hvað þetta kostar og grét öðruvísi.','The head of {n} rang in tears of joy. Then he remembered what it costs and cried differently.']];
const SP_NO=[['Enginn bónus í þetta sinn. Styrktaraðilinn sendi samúðarkort með afsláttarmiða.','No bonus this time. {n} sent a sympathy card with a discount voucher in it.'],['Styrktaraðilinn heldur bónusnum. Dagbjört segir ekki „ég sagði þér það“. Hún skrifaði það niður.','{n} keep the bonus. The treasurer does not say "I told you so". She wrote it down.']];

// ---------- 3) Fólkið ----------
function squadMorale(d){for(const p of G.squad(S().user))p.morale=G.clamp(Math.round((p.morale??70)+d),0,100)}
// áhrif svara og óhappa (sömu einingar og í events.js); skilar fénu
function fx(e){
 const s=S(),c=me(),ev=G.evState?G.evState():null;if(!c||!e)return 0;let got=0;
 if(e.money){got=amt(c,e.money);pay(c,got,'msg')}
 if(e.fans&&ev)ev.fans=clamp100(ev.fans+e.fans);
 if(e.morale)squadMorale(e.morale);
 if(e.conf){c.conf=G.clamp((c.conf||50)+e.conf,0,100);if(ev)ev.cf=(ev.cf||0)+e.conf}
 if(e.rep)s.manager.rep=G.clamp(s.manager.rep+e.rep,1,99);
 if(e.mod&&ev){const l=e.mod.lbl;ev.mods=ev.mods.filter(m=>m.k!==e.mod.k);ev.mods.push({...e.mod,lbl:{is:l[0],en:l[1]},id:G.uid()})}
 if(e.ins)st().ins=1;
 if(e.bet)st().bet={day:s.day};
 if(e.delay){const p=st().proj.find(q=>q.club===c.id);if(p){p.wl+=e.delay;p.wk+=e.delay;p.mis=p.mis.map(q=>q+e.delay)}}
 return got}
function ctx(){const s=S(),c=me(),o=st(),f=G.userFixture&&G.userFixture(),mine=o.proj.filter(p=>p.club===c.id);
 return {c,mem:o.mem,days:s.day-Math.max(o.since,s.manager.joined||0),fans:G.evState?G.evState().fans:55,nextMatch:!!(f&&f.d-s.day<=14),proj:mine.find(p=>p.k!=='med'&&p.k!=='cat'),stand:mine.some(p=>p.k==='stand')||lvOf(c).stand>0}}
function lastDecision(){let d=-999;for(const m of S().inbox)if((m.action==='ev'||m.action==='evp')&&m.day>d)d=m.day;return d}
// ákvörðun send: hin kerfin bíða líka
function sent(){const s=S(),o=st(),ev=G.evState&&G.evState();if(ev){ev.next=Math.max(ev.next,s.day+GAP+1);ev.talkNext=Math.max(ev.talkNext||0,s.day+GAP)}o.next=s.day+G.ri(20,30)}
function pickMsg(){
 const s=S(),o=st(),x=ctx(),mo=G.ymd(s.day)[1];
 const ok=MSG.filter(m=>{if(o.cd[m.k]>s.day)return false;if(!x.nextMatch&&['tromma','fani2','rutuferd','fyrirlidar','peningur'].includes(m.k))return false; /* tala um næsta leik: ekki í löngu fríi */if(m.mo&&!m.mo.includes(mo))return false;if(m.proj&&!x.proj)return false;if(m.cond&&!m.cond(x))return false;
  if(m.after){const q=o.mem[m.after[0]];if(!q||(m.after[1]&&!m.after[1].includes(q.o))||s.day-q.day<m.after[2]||s.day-q.day>420)return false}return true});
 if(!ok.length)return null;
 // framhald og mál tengd framkvæmdum ganga fyrir, og sama manneskjan skrifar ekki tvisvar í röð ef hægt er
 const w=ok.map(m=>(m.after?3:m.proj?4:1)*(m.w===o.lastW?.15:1));let r=G.rand()*G.sum(w);return ok.find((m,i)=>(r-=w[i])<0)||ok[0]}
function openMsg(k){
 if(!k&&G.maUpp&&!G.maUpp())return false;const s=S(),o=st(),m=k?MSG.find(q=>q.k===k):pickMsg();if(!m)return false;
 const x=ctx(),per=PPL[m.w],id=G.uid(),last=o.last[m.w];let b=T(typeof m.b==='function'?m.b(x):m.b);
 if(m.bo){const q=o.mem[m.after[0]];b=T(m.bo[q?q.o:0]||Object.values(m.bo)[0])+b}
 // persónan rifjar upp síðasta svar þitt (einu sinni)
 if(last&&!last.used&&!(m.after&&m.after[0]===last.k)){const lm=MSG.find(q=>q.k===last.k),op=lm&&lm.o[last.o];if(op&&op.r){b+='\n\n'+T(['E.s. ','P.S. '])+T(op.r);last.used=1}}
 b+=`\n\n– ${per.n}, ${T(per.j)}`;
 o.open={id,k:m.k,club:s.user,exp:s.day+10};o.cd[m.k]=s.day+500;o.lastW=m.w;
 G.inbox({type:'dilemma',action:'ev',off:'msg',who:m.w,evid:id,important:true,title:T(m.t),body:b});sent();return true}
G.officeSend=openMsg;
G.officeAnswer=(id,oi,auto)=>{
 const s=S(),o=st(),q=o.open;if(!q||q.id!==id)return null;const m=MSG.find(z=>z.k===q.k),op=m&&m.o[oi];if(op&&op.need&&!op.need(ctx()))return null;o.open=null;if(!op||q.club!==s.user)return null;
 const alt=op.alt&&G.rand()<op.alt.p?op.alt:null,got=fx(alt?alt.e:op.e),d=op.d||0;
 o.rel[m.w]=G.clamp(o.rel[m.w]+d,0,100);o.mem[m.k]={o:oi,day:s.day};o.last[m.w]={k:m.k,o:oi,day:s.day};o.next=Math.max(o.next,s.day+GAP);
 const txt=T(alt?alt.a:op.a)+(got?` (${got>0?'+':'−'}${G.money(Math.abs(got))})`:'')+(d?` ${PPL[m.w].n} ${d>0?'▲':'▼'}`:'');
 const im=s.inbox.find(z=>z.evid===id);if(im){im.evDone=1;im.evRes=(auto?G.t('Assistant')+': ':'')+T(op.l)+' → '+txt}
 return txt};

// ---------- Krókar ----------
const baseTick=G.dayTick;
if(baseTick)G.dayTick=()=>{baseTick();try{offDay()}catch(e){console.warn('office',e)}};
function offDay(){
 const s=S();if(!s||s.net||(!on()&&!s.off))return;const o=st(),wd=G.weekday(s.day),d=G.ymd(s.day)[2];
 // nýtt starf: samningar og opin mál verða eftir, fólkið þarf að kynnast þér upp á nýtt
 if(on()&&o.club!==s.user){o.club=s.user;o.deal=null;o.sp=null;o.open=null;o.bet=null;o.ins=0;o.mem={};o.last={};o.no={};for(const k in PPL)o.rel[k]=50;o.hello=0;o.moved=1;o.since=s.day;o.next=s.day+G.ri(12,20)}
 if(wd===1)for(const p of o.proj.slice())projWeek(p);
 if(!on())return;const c=me(),lv=lvOf(c),ev=G.evState?G.evState():null;
 if(!o.hello&&s.day-o.since>=2){o.hello=1;if(o.moved)G.inbox({type:'news',pic:'press',title:T(['Kunnugleg andlit á skrifstofunni','Familiar faces in the office']),body:T([`„Já, þetta erum við. Þegar þú fórst sögðum við öll upp nema Steinþór, hann var ekki spurður. Hann mætti samt, með torfu.\n\nNú er ég formaður hérna. Þau vantaði bílskúrshurð. Dagbjört er með kvittanirnar þínar, Gerða með sokkana og Valdís er búin að stofna nýja Regnstakka. Við ætlum að láta eins og við höfum aldrei hist. Nema Dagbjört.“\n\n– Hallvarður, stjórnarformaður`,`"Yes, it is us. When you left we all resigned, except Steinþór, who was not asked. He turned up anyway, with some turf.\n\nI am the chairman here now. They needed a garage door. Dagbjört has your receipts, Gerða has the socks and Valdís has founded a new supporters' club. We are going to act as if we had never met. Except Dagbjört."\n\n– Hallvarður, chairman`])});else G.inbox({type:'news',pic:'press',title:T(['Skrifstofan er þín','The office is yours']),body:T([`„Velkomin á skrifstofuna! Hér eru lyklarnir. Hurðin er eins og góð bílskúrshurð: hún lokast.\n\nÞú getur lagt framkvæmdir fyrir stjórnina, en þær taka vikur og stundum fer eitthvað úrskeiðis. Dagbjört gjaldkeri sér um samninga, Steinþór um grasið, Gerða um búningana og Valdís um stuðningsmennina. Við munum öll hvað þú segir. Sérstaklega Dagbjört.“\n\n– Hallvarður, stjórnarformaður`,`"Welcome to the office! Here are the keys. The door is like a good garage door: it closes.\n\nYou can put building projects to the board, but they take weeks and sometimes something goes wrong. Dagbjört the treasurer looks after contracts, Steinþór the grass, Gerða the kit and Valdís the supporters. We all remember what you say. Especially Dagbjört."\n\n– Hallvarður, chairman`])})}
 // vikulegt uppgjör: styrktarsamningur, rekstur læknateymis og færslur í fjármálum
 if(wd===1){const f=c.fin&&c.fin[0];
  if(lv.med)pay(c,-Math.round(eco(c).tv*TYPES.med.up*lv.med),'proj');
  if(o.deal){const net=o.deal.wk-o.deal.cut;c.bal+=net;o.sum.spons+=net;if(f)f.spons=Math.max(0,(f.spons||0)+net)}
  if(f){f.spons=(f.spons||0)+(c._offSp||0);f.off=(f.off||0)+(c._offWk||0);f.bal=Math.round(c.bal)}c._offSp=0;c._offWk=0}
 // læknateymi: 5% líkur á dag á hvert stig að meiðsli styttist um einn dag til viðbótar
 if(lv.med)for(const p of G.squad(s.user))if(p.inj>1&&G.rand()<.05*lv.med)p.inj--;
 if(d===1){ // fólkið: lítil áhrif ef sambandið er mjög gott eða mjög slæmt
  const r=o.rel,z=k=>r[k]>=72?1:r[k]<=28?-1:0;
  if(z('for'))fx({conf:z('for')});if(z('reg'))fx({fans:2*z('reg')});if(z('bun'))squadMorale(z('bun'));
  if(z('val'))fx({mod:{k:'stein',home:true,mul:z('val')>0?1.004:.996,n:2,lbl:z('val')>0?['Steinþór vandaði sig sérstaklega','The groundsman took extra care']:['Steinþór „gleymdi“ að vökva','The groundsman "forgot" to water']}});
  for(const k in r)r[k]=+(r[k]+(50-r[k])*.04).toFixed(1)}
 // útrunnin mál: aðstoðarmaðurinn svarar
 if(o.open&&o.open.club!==s.user)o.open=null;
 if(o.open&&s.day>=o.open.exp){const m=MSG.find(q=>q.k===o.open.k),t=m?T(m.t):'',r=G.officeAnswer(o.open.id,m?m.def:0,true);if(r)G.inbox({type:'news',title:G.t('Assistant')+': '+T(['ég svaraði fyrir þig','I answered for you']),body:t+': '+r})}
 if(o.sp&&o.sp.club!==s.user)o.sp=null;
 if(o.sp&&s.day>=o.sp.exp){const r=G.officeSign(o.sp.id,'a',true);if(r)G.inbox({type:'news',title:G.t('Assistant')+': '+T(['ég skrifaði undir','I signed the deal']),body:r})}
 // ný ákvörðun: minnst GAP dagar frá síðustu félagsákvörðun, aldrei á leikdegi
 if(o.open||o.sp||s.day-lastDecision()<GAP||(G.todayUserFixture&&G.todayUserFixture())||(s.f2&&(s.f2.open||s.f2.sp))||(ev&&(ev.open||ev.talk))||(s.review&&!s.review.seen))return;
 const lg=G.leagueOf(c);
 if(lg&&!lg.done&&s.day-o.since>=4&&(!o.deal||o.deal.season!==seasonKey(lg))&&offerSponsor())return;
 if(s.day>=o.next&&G.rand()<.3)openMsg()}
// miðasala: veitingasala og lokun á meðan byggt er
const baseIncome=G.matchIncome;
if(baseIncome)G.matchIncome=(club,home)=>{
 const inc=baseIncome(club,home),s=S();if(!home||!inc||!s||s.net||club.id!==s.user||!s.off)return inc;
 const mul=.025*lvOf(club).cat-(s.off.proj.some(p=>p.club===club.id&&p.k==='stand')?.06:0);if(!mul)return inc;
 const add=Math.round(inc*mul);club.bal+=add;s.off.sum.proj+=add;if(club._lastGate)club._lastGate.inc+=add;return inc+add};
const baseFinish=G.finishUserMatch;
if(baseFinish)G.finishUserMatch=(f,m)=>{
 baseFinish(f,m);if(!on()||!S().off)return;
 try{const s=S(),o=st(),u=f.h===s.user?0:1,res=m.score[u]-m.score[1-u],dl=o.deal;
  if(dl&&dl.club===s.user&&!f.cup){if(dl.kind==='win'&&res>0)bonus(dl.x);if(dl.kind==='goal'&&m.score[u]>0)bonus(dl.x*m.score[u])}
  if(o.bet){o.bet=null;const t=res>0?['Málverkið er komið','The painting has arrived']:res<0?['Kvöldverður fyrir tuttugu og tvo','Dinner for twenty-two']:['Jafntefli í heita pottinum','A draw in the hot tub'],
    b=res>0?['Hallvarður vann veðmálið. Málverkið af hinum formanninum hangir nú á klósettinu. Augun fylgja manni.','Hallvarður won his bet. The painting of the other chairman now hangs in the toilet. The eyes follow you.']:res<0?['Hallvarður tapaði veðmálinu. Þau pöntuðu öll forrétt. Dagbjört horfir á reikninginn og hreyfir varirnar.','Hallvarður lost his bet. They all ordered starters. The treasurer is staring at the bill and moving her lips.']:['Enginn vann, svo formennirnir skiptust á handklæðum. Hallvarður segir að þetta sé „heiðursmannajafntefli“.','Nobody won, so the chairmen swapped towels. Hallvarður calls it "a gentlemen\'s draw".'];
   const g=fx(res>0?{conf:4,fans:2}:res<0?{money:-.7,conf:-2}:{conf:1});G.inbox({type:'news',title:T(t),body:T(b)+(g?` (−${G.money(-g)})`:'')})}
  G.save()}catch(e){console.warn('office',e)}};
const baseEnd=G.endOfSeason;
if(baseEnd)G.endOfSeason=(club,rank,n,lg)=>{
 baseEnd(club,rank,n,lg);
 try{const s=S();if(!on()||!s.off||club.id!==s.user)return;const o=st(),d=o.deal;if(!d||d.club!==s.user||d.kind==='safe'||d.settled)return;d.settled=1;
  if(d.kind==='rank'&&rank<=d.goal)bonus(d.x);const q=SPN[d.i],good=d.got>0&&(d.kind==='rank'||d.got>=d.cap/2.2);
  G.inbox({type:'news',title:T([`Uppgjör: ${T(q.n)}`,`Settling up with ${T(q.n)}`]),body:fill(T(once(good?'spok':'spno',good?SP_OK:SP_NO)),{n:T(q.n)})+'\n\n'+T([`Bónus á tímabilinu: ${G.money(d.got)}.`,`Bonus this season: ${G.money(d.got)}.`])})}catch(e){console.warn('office',e)}};

// ---------- Viðmót ----------
const optBtn=(act,main,sub)=>`<button class="offBtn" data-act="${act}" style="text-align:left;white-space:normal">${esc(main)}${sub?` <span class="small mut">${esc(sub)}</span>`:''}</button>`;
const baseAct=G.evMsgAct;
G.evMsgAct=m=>{
 if(!m.off)return baseAct?baseAct(m):'';
 if(m.evDone)return `<div class="banner ok" style="margin-top:8px"><b>${G.t('Your decision')}:</b> ${esc(m.evRes||'')}</div>`;
 const s=S(),o=st(),c=me(),closed=`<div class="small mut">${G.t('This offer is closed.')}</div>`,days=x=>`<div class="small mut" style="margin-top:6px">${G.daysLeft(x-s.day)}</div>`,box=h=>`<div style="display:flex;flex-direction:column;gap:6px;margin-top:10px">${h}</div>`;
 if(m.off==='sp'){if(!o.sp||o.sp.id!==m.evid)return closed;return box(sponsorBtns(o.sp))+days(o.sp.exp)}
 const q=o.open;if(!q||q.id!==m.evid)return closed;const e=MSG.find(z=>z.k===q.k),x=ctx();
 return box(e.o.map((op,i)=>op.need&&!op.need(x)?'':optBtn(`offa:${q.id}:${i}`,T(op.l),op.e&&op.e.money&&c?`(${op.e.money>0?'+':'−'}${G.money(Math.abs(amt(c,op.e.money)))})`:'')).join(''))+days(q.exp)};
const sponsorBtns=sp=>optBtn(`offs:${sp.id}:a`,`${G.t('Safe deal')}: ${T(SPN[sp.a.i].n)}`,wkTxt(sp.a))+optBtn(`offs:${sp.id}:b`,`${G.t('Bonus deal')}: ${T(SPN[sp.b.i].n)}`,`${wkTxt(sp.b)} + ${bonusTxt(sp.b)}`);
const mood=p=>p>=.62?'Likely yes':p>=.3?'Could go either way':'Probably no';
const relLbl=r=>r>=72?'Great friends':r>=57?'Gets on well with you':r>43?'Neutral':r>28?'A bit cool':'Not speaking to you';
const col=r=>r>=57?'var(--acc)':r>43?'var(--mut)':r>28?'var(--amb)':'var(--red)';
function projCard(p){const ty=TYPES[p.k],c=me(),done=pct((p.wk-p.wl)/p.wk);
 return `<div class="offP"><div class="row sp"><b>${esc(T(ty.n))}</b><span class="small mut">${esc(T(BUILD[p.b].n))}</span></div><div class="bar" style="height:9px" role="progressbar" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(T(ty.n))}"><i style="width:${done}%"></i></div>
 <div class="row sp small"><span>${p.hold?`<b style="color:var(--red)">${G.t('Paused: the club is out of money')}</b>`:T([`${p.wl} ${p.wl===1?'vika':'vikur'} eftir`,`${p.wl} ${p.wl===1?'week':'weeks'} left`])}</span><span class="mut">${G.t('Still to pay')}: ${G.money(p.left)}</span></div>
 ${p.bad.map(i=>`<div class="small" style="color:var(--amb)">${esc(T(ty.bad[i].t))}</div>`).join('')}</div>`}
function tile(k){
 const c=me(),o=st(),s=S(),ty=TYPES[k],lv=ty.lvl(c),full=lv>=ty.max,busy=o.proj.some(p=>p.club===c.id&&p.k===k),no=o.no[k]&&o.no[k].until>s.day&&o.no[k].club===c.id;
 const btn=b=>{const r=board(c,k,b),w=Math.round(ty.wk*BUILD[b].wk);return `<button class="offBtn" data-act="offb:${k}:${b}" ${no?'disabled':''}><span><b>${esc(T(BUILD[b].n))}</b><span class="small">${T([`um ${w} vikur`,`about ${w} weeks`])}</span></span><span class="offC"><b>${G.money(r.cost)}</b></span></button>`};
 const r=board(c,k,'safe'),r2=board(c,k,'cuz'),best=Math.max(r.p,r2.p);
 return `<div class="offT"><div class="row sp"><h3>${esc(T(ty.n))}</h3><span class="offS" aria-label="${G.t('Level')} ${lv}/${ty.max}">${'<i class="f"></i>'.repeat(Math.min(lv,ty.max))}${'<i></i>'.repeat(Math.max(0,ty.max-lv))}</span></div>
 <p class="small mut">${esc(T(ty.d))}</p>${full?`<div class="small"><b>${G.t('Fully developed')}</b></div>`:busy?`<div class="small"><b>${G.t('Under construction')}</b></div>`:`<div class="offB">${btn('safe')}${btn('cuz')}</div><div class="small mut">${no?T([`Stjórnin vill ekki ræða þetta fyrr en ${G.fmtDate(o.no[k].until,{day:'numeric',month:'long'})}.`,`The board will not discuss this until ${G.fmtDate(o.no[k].until,{day:'numeric',month:'long'})}.`]):r.small&&r2.small?G.t('No board approval needed'):`${G.t('Board mood')}: <b>${G.t(mood(best))}</b>${best<.3&&r2.why==='money'?T([' (of dýrt)',' (too expensive)']):best<.3?T([' (lítið traust)',' (little trust)']):''}`}</div>`}</div>`}
function person(k){
 const o=st(),p=PPL[k],r=o.rel[k],l=o.last[k],m=l&&MSG.find(q=>q.k===l.k);
 return `<div class="offM"><div class="offF">${G.avatarCard?G.avatarCard(p.av,62):''}</div><div style="min-width:0;flex:1"><b>${esc(p.n)}</b><div class="small mut">${esc(T(p.j))}</div>
 <div class="row sp small" style="margin-top:4px"><span>${G.t(relLbl(r))}</span></div><div class="bar" style="height:7px"><i style="width:${Math.max(4,Math.round(r))}%;background:${col(r)}"></i></div>
 <div class="small" style="margin-top:6px">${esc(T(r>=72?p.hi:r<=28?p.lo:p.bio))}</div>${m?`<div class="small mut" style="margin-top:4px">${G.t('Remembers')}: ${esc(T(m.t))} → ${esc(T(m.o[l.o].l))}</div>`:''}</div></div>`}
G.officeHtml=()=>{
 if(!on())return '';const c=me(),o=st(),mine=o.proj.filter(p=>p.club===c.id),d=o.deal,wkCost=G.sum(mine.map(p=>p.hold?0:Math.ceil(p.left/Math.max(1,p.wl))))+Math.round(eco(c).tv*TYPES.med.up*lvOf(c).med);
 return `<div class="offWrap"><div class="card"><div class="row sp"><h2>${G.t('Office')}</h2>${o.ins?`<span class="tag">${G.t('Insured')}</span>`:''}</div>
 <div class="offK"><div class="stat"><span class="k">${G.t('Balance')}</span><b style="${c.bal<0?'color:var(--red)':''}">${G.money(c.bal)}</b></div><div class="stat"><span class="k">${G.t('Board confidence')}</span><b>${Math.round(c.conf)}/100</b></div><div class="stat"><span class="k">${G.t('Weekly costs')}</span><b>${G.money(wkCost)}</b></div></div></div>
 ${mine.length?`<div class="card"><h2>${G.t('Under construction')}</h2><div class="offG">${mine.map(projCard).join('')}</div></div>`:''}
 <div class="card"><h2>${G.t('Projects')}</h2><ul class="offL small">${Object.values(BUILD).map(b=>`<li><b>${esc(T(b.n))}</b> ${esc(T(b.d))}</li>`).join('')}<li class="mut">${T(['40% greiðast strax og afgangurinn vikulega.','40% is paid up front and the rest weekly.'])}</li></ul><div class="offG off5">${Object.keys(TYPES).map(tile).join('')}</div></div>
 <div class="card"><h2>${G.t('Shirt sponsor')}</h2>${d&&d.club===c.id?`<div><b style="font-size:18px">${esc(T(SPN[d.i].n))}</b> <span class="small mut">· ${G.t(d.kind==='safe'?'Safe deal':'Bonus deal')}</span><div>${wkTxt(d)}${d.kind==='safe'?'':` + ${esc(bonusTxt(d))}`}</div>${d.kind==='safe'?'':`<div class="small">${G.t('Earned so far')}: <b>${G.money(d.got)}</b></div>`}<div class="small mut">${esc(T(SPN[d.i].q))}</div></div>`:o.sp?'':`<div class="small mut">${T(['Enginn á treyjunni enn. Dagbjört hefur samband þegar tilboð berast fyrir nýtt tímabil.','Nobody on the shirt yet. The treasurer will be in touch when offers come in for the new season.'])}</div>`}${o.sp?`<div style="display:flex;flex-direction:column;gap:6px">${sponsorBtns(o.sp)}</div>`:''}</div>
 <div class="card"><h2>${G.t('The people at the club')}</h2><div class="offG off5">${Object.keys(PPL).map(person).join('')}</div></div></div>`};
// lína í fjármálum (kallað úr ui.js)
G.officeFinRow=(c,sum)=>{if(!on()||!(c.fin||[]).some(f=>f.off))return '';const cell=v=>`<td class="n" ${v<0?'style="color:var(--red)"':''}>${G.money(v)}</td>`;return `<tr><td>${G.t('Office projects')}</td>${cell(sum('off',4))}${cell(sum('off',26))}</tr>`};
// heimaskjár: framkvæmdir í gangi
const baseHome=G.evHomeCard;
G.evHomeCard=()=>{const h=baseHome?baseHome():'';if(!on()||!S().off)return h;const mine=st().proj.filter(p=>p.club===S().user);
 return h+(mine.length?`<div class="card"><div class="row sp"><h3>${G.t('Under construction')}</h3><button class="ghost small" data-act="nav:office">${G.t('Office')}</button></div>${mine.map(projCard).join('')}</div>`:'')};
if(typeof document!=='undefined'){
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');if(!el)return;const [a,x,y]=el.dataset.act.split(':');
  if(a==='offa'||a==='offs'){const r=a==='offa'?G.officeAnswer(x,+y,false):G.officeSign(x,y,false);if(r&&G.toast)G.toast(r);G.save();G.render();return}
  if(a==='offb'){const r=G.officeStart(x,y);if(r.msg&&G.toast)G.toast(r.msg);G.save();G.render()}});
 if(!document.getElementById('offcss')){const c=document.createElement('style');c.id='offcss';
  c.textContent='.offWrap{display:flex;flex-direction:column;gap:16px}.offG{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:12px}.offK{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.offT,.offM,.offP{background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;min-width:0}.offT p{margin:0}.offM{flex-direction:row;gap:12px;align-items:flex-start}.offF{flex:none;border-radius:10px;overflow:hidden;line-height:0}.offL{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:3px}.offBtn{background:var(--panel);border:1px solid var(--line)}.offBtn:hover:not(:disabled){border-color:var(--acc)}@media (min-width:1100px){.off5{grid-template-columns:repeat(6,minmax(0,1fr))}.off5>*{grid-column:span 2}.off5>:nth-child(n+4){grid-column:span 3}}.offB{display:flex;flex-direction:column;gap:6px;margin-top:auto}.offB button{display:flex;justify-content:space-between;align-items:center;gap:10px;text-align:left;white-space:normal;width:100%}.offB button>span:first-child{display:flex;flex-direction:column;min-width:0}.offB button .small{font-weight:400;opacity:.8}.offC{white-space:nowrap}.offS{display:inline-flex;gap:4px;flex:none}.offS i{width:9px;height:9px;border-radius:3px;border:1.5px solid var(--mut)}.offS i.f{background:var(--acc);border-color:var(--acc)}@media (max-width:480px){.offK{gap:6px}.offK .stat{padding:8px}.offK .stat b{font-size:16px}.offK .k{font-size:12px;line-height:1.2}}';
  document.head.appendChild(c)}
}
// pósthólfið sýnir hver skrifar („Gerða, búningastjóri“) í stað „Búningsklefinn“
const baseSender=G.dashSender;
if(baseSender)G.dashSender=m=>{const p=m&&m.who&&PPL[m.who];if(!p)return baseSender(m);return {...baseSender({type:'welcome'}),name:p.n+', '+T(p.j)}};
})(globalThis.G=globalThis.G||{});
