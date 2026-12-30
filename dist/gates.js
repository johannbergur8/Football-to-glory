// gates.js — Hliðin: áskoranirnar í scenarios.js skiptast á sex hlið. Hlið 1 er alltaf opið; medalíur, gull og bikarar opna hin.
// Hér eru líka stuttu áskoranirnar (nokkrir leikir), stöku leikirnir (S.mom: hálfleikur, vítakeppni, úrslitaleikur) og bikaraskápurinn.
// Stakur leikur er ekki ferill: hann vistast aldrei, svo ferillinn sem var í gangi bíður óhreyfður.
// Sömu reglur gilda í leikvélinni og annars staðar: aðeins staðan, mínútan og fjöldi leikmanna er sett í byrjun, aldrei styrkur liðanna.
(function(G){
'use strict';
if(!G||!G.SCEN||!G.SCEN._)return;
const SC=G.SCEN,X=SC._,L=SC.L,COND=X.COND,S=()=>G.S,is=()=>G.lang==='is',T=(a,b)=>is()?G.pair(a,b):G.pair(b,a),esc=s=>G.esc?G.esc(String(s??'')):String(s??'');
const DOM=typeof document!=='undefined';
const ls={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

// ================================================================= Hliðin
// need: m = medalíur alls, g = þar af gull, c = bikarar í skápnum
const GATES=[
 {n:1,nm:{is:'Æfingasvæðið',en:'The training ground'},tx:{is:'Stutt og laggott. Hver áskorun tekur nokkrar mínútur og engan sakar þótt boltinn fari yfir girðinguna.',en:'Short and simple. Each challenge takes a few minutes and nobody minds if the ball goes over the fence.'}},
 {n:2,nm:{is:'Heimavöllurinn',en:'The home ground'},need:{m:3},tx:{is:'Nú er selt inn. Aðallega ættingjum.',en:'Now we are selling tickets. Mostly to relatives.'}},
 {n:3,nm:{is:'Útivöllurinn',en:'The away end'},need:{m:7,g:2,c:1},tx:{is:'Enginn klappar fyrir þér hér og sturtan er köld.',en:'Nobody claps for you here and the shower is cold.'}},
 {n:4,nm:{is:'Flóðljósin',en:'Under the floodlights'},need:{m:12,g:4,c:3},tx:{is:'Kvöldleikir, sérreglur og Evrópa. Rafmagnsreikningurinn fer á Dagbjörtu gjaldkera.',en:'Night matches, special rules and Europe. The electricity bill goes to Dagbjört the treasurer.'}},
 {n:5,nm:{is:'Brjálæðið',en:'The madness'},need:{m:18,g:7,c:6},tx:{is:'Þessar áskoranir voru samdar seint um kvöld og enginn þorði að stroka þær út.',en:'These challenges were written late at night and nobody dared to erase them.'}},
 {n:6,nm:{is:'Bak við pylsuvagninn',en:'Behind the hot dog van'},need:{m:25,g:11,c:10},tx:{is:'Hliðið sem er ekki á teikningunni. Steinþór vallarstjóri neitar að tala um það.',en:'The gate that is not on the drawings. Steinþór the groundsman refuses to talk about it.'}}
];
const OLD={fyl:2,m05:2,stj:2,hvr:2,tor:2,agf:3,int:3,pis:3,lyn:3,val:3,tfc:3,mun:3,hud:3,psg:4,rma:4,s04:4,bod:4,vik:4,ka:4,odd:4,bha:4,bre:4,fcn:4,ful:4,liv:5,mci:5,hei:5,ibv:5,jup:5,map:5};
for(const D of SC.list)D.gate=OLD[D.id]||5;

// ================================================================= Skilyrði sem lesa leikina sjálfa (S.scen.log)
const log=()=>{const c=SC.cur();return c&&c.log||[]};
const cnt=(n,f,tx)=>{const k=log().filter(f).length;return [k>=n,tx?tx(k):'',Math.min(k,n),n]};
const lastTxt=()=>{const q=log(),x=q[q.length-1];return x?T(`Síðasti leikur: ${x.my}–${x.th}`,`Last match: ${x.my}–${x.th}`):T('Fyrsti leikurinn er eftir','The first match is still to come')};
const streak=()=>{let b=0,k=0;for(const x of log()){k=x.my>x.th?k+1:0;b=Math.max(b,k)}return [b,k]};
Object.assign(COND,{
 pl:n=>cnt(n,()=>true),
 w:n=>cnt(n,x=>x.my>x.th,lastTxt),
 clean:n=>cnt(n,x=>x.th===0,lastTxt),
 gf:n=>{const k=log().reduce((a,x)=>a+x.my,0);return [k>=n,T(`${k} ${k%10===1&&k%100!==11?'mark':'mörk'} komin`,`${k} goal${k===1?'':'s'} so far`),Math.min(k,n),n]},
 gf1:n=>[log().some(x=>x.my>=n),'',0,1],
 row:n=>{const [b,k]=streak();return [b>=n,k?T(`${k} ${k===1?'sigur':'sigrar'} í röð núna`,`${k} win${k===1?'':'s'} in a row right now`):lastTxt(),Math.min(n,k),n]},
 subg:n=>cnt(n,x=>x.sg>0,lastTxt),
 kid:(a,n)=>cnt(n,x=>x.kid<=a,lastTxt),
 // síðasti leikur gegn tilteknu félagi: ekki tap
 der:()=>{const c=SC.cur(),x=log().find(q=>q.op===c.opp);return [!!x&&x.my>=x.th,x?`${x.my}–${x.th}`:derTxt(),0,1]},
 // öruggt sæti í lok tímabils: n lið falla
 safe:n=>[X.ev('lg',h=>h.n-h.r>=n).length>0,X.rankTxt(),0,1],
 above:n=>{const lg=X.myLg();return [!!lg&&X.row()&&X.row().p>0&&lg.clubs.length-X.pos()>=n&&log().length>0,'',0,1]},
 lead:()=>[log().length>0&&X.pos()===1||X.ev('lg',h=>h.r===1).length>0,'',0,1]
});
const derTxt=()=>{const s=S(),c=SC.cur(),lg=X.myLg(),f=lg&&lg.fixtures.filter(q=>q.hg==null&&(q.h===c.opp&&q.a===c.club||q.a===c.opp&&q.h===c.club)).sort((a,b)=>a.d-b.d)[0];return f?T(`Leikurinn er ${G.fmtDate(f.d,{day:'numeric',month:'long'})}, ${f.h===c.club?'heima':'úti'}`,`The match is on ${G.fmtDate(f.d,{day:'numeric',month:'long'})}, ${f.h===c.club?'at home':'away'}`):''};
const finRank=()=>{const h=X.ev('lg');return h.length?h[h.length-1].r:99};

// ================================================================= Nýju áskoranirnar
// mx: tímarammi í leikjum · ss: til loka tímabils · ff: byrjað í miðju tímabili · mom: stakur leikur
const NEW=[
// ---------- Hlið 1
{id:'q_kr',gate:1,t:'ice',cc:'isl',tier:0,club:'KR',hard:1,mx:3,fastm:[1,2],led:['0','3'],
 cap:{is:'stig fyrir sigur',en:'points for a win'},n:{is:'Fyrsti sigurinn',en:'The first win'},
 g:{is:'Vinndu einn af fyrstu þremur leikjunum með KR',en:'Win one of the first three matches with KR'},
 b:{is:'Einn sigur, meira biðjum við ekki um í bili. Hallvarður formaður er samt búinn að panta köku og hún geymist ekki lengi.',en:'One win, that is all we ask for now. Hallvarður the chairman has already ordered a cake, though, and it will not keep.'},
 goal:['w',1],ms:[[['pl',1],{is:'Spila fyrsta leikinn',en:'Play the first match'}],[['gf',1],{is:'Skora mark',en:'Score a goal'}]],
 win:{is:'Sigur! Kakan var borðuð á staðnum og Hallvarður er strax farinn að tala um titil.',en:'A win! The cake was eaten on the spot and Hallvarður is already talking about the title.'}},
{id:'m_half',gate:1,t:'mom',cc:'eng',tier:0,club:'Aston Villa',hard:1,len:{is:'1 hálfleikur',en:'1 half'},led:['0','1'],
 cap:{is:'staðan í hálfleik, þú ert marki undir',en:'the score at half-time, you are a goal down'},n:{is:'Hálfleiksræðan',en:'The half-time talk'},
 g:{is:'Taktu við Aston Villa í hálfleik, marki undir á heimavelli gegn West Ham, og ekki tapa',en:'Take over Aston Villa at half-time, a goal down at home to West Ham, and avoid defeat'},
 b:{is:'Klefinn er þögull, teið er kalt og þú hefur fimmtán mínútur til að breyta einhverju. Seinni hálfleikurinn er þinn. Leikurinn er skáldaður, pressan er það ekki.',en:'The dressing room is silent, the tea is cold and you have fifteen minutes to change something. The second half is yours. The match is made up, the pressure is not.'},
 mom:{opp:'West Ham United',home:1,min:45,sc:[0,1],j:(a,b)=>a>b?'g':a===b?'s':''},
 mt:[{is:'Vinna leikinn',en:'Win the match'},{is:'Ná jafntefli',en:'Get a draw'},null],
 win:{is:'Hvað sem þú sagðir í hálfleik, þá virkaði það. Teið er enn kalt.',en:'Whatever you said at half-time, it worked. The tea is still cold.'}},
{id:'m_pen',gate:1,t:'mom',cc:'den',tier:0,club:'FC København',hard:2,len:{is:'Ein vítakeppni',en:'One shoot-out'},led:['5','5'],cup:{is:'Bikar úr vítakeppni',en:'Cup won on penalties'},
 cap:{is:'spyrnur á lið, svo bráðabani',en:'kicks each, then sudden death'},n:{is:'Bara vítin',en:'Penalties only'},
 g:{is:'Vinndu vítakeppni í bikarúrslitum með FC København gegn Brøndby',en:'Win a cup final shoot-out with FC København against Brøndby'},
 b:{is:'Hundrað og tuttugu mínútur eru búnar og enginn man lengur hvernig þær voru. Þú velur fimm skyttur og röðina. Restin er á milli þeirra og stangarinnar. Úrslitaleikurinn er skáldaður, en bikarinn fer í skápinn þinn.',en:'A hundred and twenty minutes are gone and nobody remembers what they were like. You pick five takers and the order. The rest is between them and the post. The final is made up, but the cup goes in your cabinet.'},
 mom:{opp:'Brøndby',home:0,min:120,sc:[1,1],only:'pens',pens:1,j:(a,b,p)=>!p||!p.won?'':p.miss===0?'g':p.miss===1?'s':'b'},
 mt:[{is:'Vinna án þess að klúðra víti',en:'Win without missing a kick'},{is:'Vinna með einu klúðri',en:'Win with one miss'},{is:'Vinna, sama hvernig',en:'Win, no matter how'}],
 win:{is:'Bikarinn er þinn. Vítapunkturinn hefur beðið um frí á morgun.',en:'The cup is yours. The penalty spot has asked for tomorrow off.'}},
{id:'q_juv',gate:1,t:'big',cc:'ita',tier:0,club:'Juventus',hard:1,mx:3,fastm:[1,2],led:['0','0'],
 cap:{is:'mörk á sig, takk',en:'goals conceded, please'},n:{is:'Læst í kvöld',en:'Locked for the night'},
 g:{is:'Haltu hreinu í einum af fyrstu þremur leikjunum með Juventus',en:'Keep a clean sheet in one of the first three matches with Juventus'},
 b:{is:'Vörnin kann þetta. Vandinn er að útskýra fyrir sóknarmönnunum að þeir megi líka hlaupa til baka.',en:'The defence knows how. The hard part is explaining to the forwards that they are allowed to run back too.'},
 goal:['clean',1],ms:[[['pl',1],{is:'Spila fyrsta leikinn',en:'Play the first match'}],[['w',1],{is:'Vinna leik',en:'Win a match'}]],
 win:{is:'Hreint búr. Gerða búningastjóri þurfti ekki einu sinni að þvo hanskana.',en:'A clean sheet. Gerða the kit manager did not even have to wash the gloves.'}},
{id:'q_bar',gate:1,t:'big',cc:'esp',tier:0,club:'Barcelona',hard:2,mx:5,fastm:[3,4],led:['5','10'],
 cap:{is:'leikir, tíu mörk',en:'matches, ten goals'},n:{is:'Markaveislan',en:'The goal feast'},
 g:{is:'Skoraðu tíu mörk í fyrstu fimm leikjunum með Barcelona',en:'Score ten goals in the first five matches with Barcelona'},
 b:{is:'Tíu mörk í fimm leikjum. Það má fá mörk á sig, við teljum bara í aðra áttina í kvöld.',en:'Ten goals in five matches. You may concede as many as you like, tonight we only count in one direction.'},
 goal:['gf',10],ms:[[['gf1',3],{is:'Skora þrjú mörk í einum leik',en:'Score three goals in one match'}],[['gf',5],{is:'Fimm mörk komin',en:'Five goals scored'}]],
 win:{is:'Tíu mörk. Sá sem skiptir um tölur á markatöflunni er kominn með harðsperrur.',en:'Ten goals. The person who changes the numbers on the scoreboard has sore arms.'}},
{id:'q_sub',gate:1,t:'fun',cc:'den',tier:0,club:'FC Midtjylland',hard:2,mx:6,fastm:[2,4],led:['11','12'],
 cap:{is:'út með einn, inn með hinn',en:'one off, the other one on'},n:{is:'Tólfti maðurinn',en:'The twelfth man'},
 g:{is:'Fáðu varamann til að skora í einum af fyrstu sex leikjunum með FC Midtjylland',en:'Have a substitute score in one of the first six matches with FC Midtjylland'},
 b:{is:'Byrjunarliðið fær alla athyglina. Nú er komið að manninum í úlpunni með köldu fæturna. Skiptu snemma og settu sóknarmann inn.',en:'The starting eleven get all the attention. Now it is the turn of the man in the big coat with the cold feet. Make your changes early and send on a forward.'},
 goal:['subg',1],ms:[[['pl',1],{is:'Spila fyrsta leikinn',en:'Play the first match'}],[['w',1],{is:'Vinna leik',en:'Win a match'}]],
 win:{is:'Varamaðurinn skoraði og vill nú fá úlpuna innrammaða.',en:'The substitute scored and now wants his coat framed.'}},
{id:'m_hold',gate:1,t:'mom',cc:'isl',tier:1,club:'Grindavík',hard:2,len:{is:'40 mínútur',en:'40 minutes'},led:['11','10'],
 cap:{is:'leikmenn á vellinum, einn farinn í sturtu',en:'players on the pitch, one already in the shower'},n:{is:'Haltu út',en:'Hang on in there'},
 g:{is:'Grindavík er marki yfir gegn Aftureldingu á 50. mínútu en manni færri. Ekki tapa leiknum',en:'Grindavík are a goal up on Afturelding after 50 minutes but a man down. Do not lose the match'},
 b:{is:'Fjörutíu mínútur eftir, tíu menn og forysta sem allir á vellinum vita af. Tefja má með reisn. Leikurinn er skáldaður.',en:'Forty minutes left, ten men and a lead that everyone in the ground knows about. You may waste time with dignity. The match is made up.'},
 mom:{opp:'Afturelding',home:1,min:50,sc:[1,0],off:[1,0],j:(a,b)=>a>b?'g':a===b?'s':''},
 mt:[{is:'Vinna leikinn',en:'Win the match'},{is:'Ná jafntefli',en:'Get a draw'},null],
 win:{is:'Tíu menn, einn varnarveggur og mjög löng markspörk. Fallegt var það ekki, en það telur.',en:'Ten men, one wall and some very long goal kicks. It was not pretty, but it counts.'}},
{id:'q_row',gate:1,t:'big',cc:'ger',tier:0,club:'Bayern München',hard:2,mx:6,fastm:[3,4],led:['1','3'],
 cap:{is:'sigrar í röð',en:'wins in a row'},n:{is:'Þrír í röð',en:'Three in a row'},
 g:{is:'Vinndu þrjá leiki í röð í fyrstu sex leikjunum með Bayern München',en:'Win three matches in a row within the first six with Bayern München'},
 b:{is:'Fyrsti sigurinn er heppni, annar er tilviljun og sá þriðji er á ábyrgð þjálfarans.',en:'The first win is luck, the second is a coincidence and the third is the manager\'s responsibility.'},
 goal:['row',3],ms:[[['w',1],{is:'Fyrsti sigurinn',en:'The first win'}],[['row',2],{is:'Tveir í röð',en:'Two in a row'}]],
 win:{is:'Þrír í röð. Siggi Súpa spáði því rangt í öll þrjú skiptin.',en:'Three in a row. Siggi Súpa got the prediction wrong all three times.'}},
// ---------- Hlið 2
{id:'q_derby',gate:2,t:'ice',cc:'isl',tier:0,club:'Valur',hard:2,yrs:1,ff:{opp:'KR',lead:12},len:{is:'1–2 leikir',en:'1–2 matches'},led:['KR','X'],
 cap:{is:'næsti stórleikur',en:'the next big match'},n:{is:'Nágrannaslagurinn',en:'The neighbours'},
 g:{is:'Stýrðu Val í næsta leik gegn KR og ekki tapa honum',en:'Lead Valur into the next match against KR and do not lose it'},
 b:{is:'Tæpar tvær vikur í leikinn og símsvarinn hjá báðum félögum er fullur. Enginn spyr um stigin, bara um montréttinn.',en:'Less than two weeks to go and the answering machine at both clubs is full. Nobody asks about the points, only about the bragging rights.'},
 goal:['der'],ms:[],bust:c=>{const x=(c.log||[]).find(q=>q.op===c.opp);return !!x&&x.my<x.th},
 medal:c=>{const x=(c.log||[]).find(q=>q.op===c.opp),d=x?x.my-x.th:0;return d>=2?'g':d===1?'s':'b'},
 mt:[{is:'Vinna með tveimur mörkum eða meira',en:'Win by two goals or more'},{is:'Vinna leikinn',en:'Win the match'},{is:'Ná jafntefli',en:'Get a draw'}],
 win:{is:'Montrétturinn er þinn fram að næsta leik. Notaðu hann varlega í heita pottinum.',en:'The bragging rights are yours until the next one. Use them carefully in the hot tub.'}},
{id:'m_final',gate:2,t:'mom',cc:'nor',tier:0,club:'Rosenborg',hard:2,len:{is:'1 leikur',en:'1 match'},led:['0','0'],cup:{is:'Norskur bikar',en:'Norwegian cup'},
 cap:{is:'úrslitaleikur á hlutlausum velli',en:'a final on neutral ground'},n:{is:'Úrslitaleikurinn',en:'The final'},
 g:{is:'Vinndu bikarúrslitaleik með Rosenborg gegn Brann',en:'Win a cup final with Rosenborg against Brann'},
 b:{is:'Einn leikur, einn bikar og enginn morgundagur. Verði jafnt fer þetta í vító. Leikurinn er skáldaður, en bikarinn fer í skápinn þinn.',en:'One match, one cup and no tomorrow. If it is level it goes to penalties. The match is made up, but the cup goes in your cabinet.'},
 mom:{opp:'Brann',home:0,min:0,sc:[0,0],pens:1,j:(a,b,p)=>a-b>=2?'g':a>b?'s':p&&p.won?'b':''},
 mt:[{is:'Vinna með tveimur mörkum eða meira',en:'Win by two goals or more'},{is:'Vinna í venjulegum leiktíma',en:'Win in normal time'},{is:'Vinna í vítakeppni',en:'Win on penalties'}],
 win:{is:'Bikarinn er kominn á loft og einhver er búinn að missa lokið af honum.',en:'The cup is in the air and somebody has already dropped the lid.'}},
{id:'q_kid',gate:2,t:'fun',cc:'swe',tier:0,club:'Hammarby',hard:2,mx:6,fastm:[2,4],led:['35','20'],
 cap:{is:'ára og yngri á markaskorarablaðinu',en:'or younger on the scoresheet'},n:{is:'Efnilegur er ekki nóg',en:'Promising is not enough'},
 g:{is:'Fáðu leikmann sem er 20 ára eða yngri til að skora í fyrstu sex leikjunum með Hammarby',en:'Have a player aged 20 or younger score in the first six matches with Hammarby'},
 b:{is:'Allir segjast trúa á unga leikmenn. Fæstir þora að setja þá inn á. Skoðaðu aldurinn í Hópnum, kauptu einn eða treystu þeim sem þú átt.',en:'Everybody says they believe in young players. Few dare to pick them. Check the ages in the squad, sign one or trust the ones you have.'},
 goal:['kid',20,1],ms:[[['pl',1],{is:'Spila fyrsta leikinn',en:'Play the first match'}],[['w',1],{is:'Vinna leik',en:'Win a match'}]],
 win:{is:'Hann skoraði. Mamma hans er búin að hringja í alla sem hún á númerið hjá.',en:'He scored. His mother has phoned everyone she has a number for.'}},
{id:'q_fire',gate:3,t:'small',cc:'eng',tier:0,club:'Leeds United',hard:3,yrs:1,ss:1,ff:{left:6,pos:'down',min:3},len:{is:'6 umferðir',en:'6 rounds'},led:['18','17'],
 cap:{is:'sæti: sex umferðir til að færast upp um eitt',en:'place: six rounds to move up one'},n:{is:'Slökkviliðið',en:'The fire brigade'},
 g:{is:'Bjargaðu Leeds United frá falli á síðustu sex umferðunum',en:'Save Leeds United from relegation in the last six rounds'},
 b:{is:'Liðið er í fallsæti, sex umferðir eru eftir og stóllinn þinn er enn volgur eftir síðasta stjóra. Slökkvitækið er í anddyrinu og það er tómt. Staðan í deildinni er skálduð.',en:'The team is in the drop zone, six rounds remain and your chair is still warm from the last manager. The fire extinguisher is in the lobby and it is empty. The league table is made up.'},
 goal:['safe',3],ms:[[['w',1],{is:'Vinna leik',en:'Win a match'}],[['above',3],{is:'Upp úr fallsæti',en:'Out of the drop zone'}]],
 medal:()=>finRank()<=16?'g':'s',
 mt:[{is:'Enda í 16. sæti eða ofar',en:'Finish 16th or higher'},{is:'Enda í 17. sæti',en:'Finish 17th'},null],
 win:{is:'Eldurinn er slökktur. Það lyktar enn af reyk, en liðið er uppi.',en:'The fire is out. It still smells of smoke, but the team is staying up.'}},
// ---------- Hlið 3
{id:'m_two',gate:3,t:'mom',cc:'eng',tier:0,club:'Newcastle United',hard:3,len:{is:'1 hálfleikur',en:'1 half'},led:['0','2'],
 cap:{is:'staðan í hálfleik',en:'the score at half-time'},n:{is:'Tveimur undir',en:'Two down'},
 g:{is:'Taktu við Newcastle United í hálfleik, tveimur mörkum undir á heimavelli gegn Burnley, og ekki tapa',en:'Take over Newcastle United at half-time, two goals down at home to Burnley, and avoid defeat'},
 b:{is:'Fólkið í stúkunni er farið að skoða strætóáætlunina. Þú hefur 45 mínútur til að láta það missa af vagninum. Leikurinn er skáldaður.',en:'The people in the stand have started looking up bus times. You have 45 minutes to make them miss the bus. The match is made up.'},
 mom:{opp:'Burnley',home:1,min:45,sc:[0,2],j:(a,b)=>a>b?'g':a===b?'s':''},
 mt:[{is:'Vinna leikinn',en:'Win the match'},{is:'Ná jafntefli',en:'Get a draw'},null],
 win:{is:'Vagninn fór tómur. Enginn vildi missa af þessu.',en:'The bus left empty. Nobody wanted to miss this.'}},
{id:'m_nine',gate:3,t:'mom',cc:'ger',tier:0,club:'Werder Bremen',hard:3,len:{is:'60 mínútur',en:'60 minutes'},led:['11','9'],
 cap:{is:'leikmenn eftir á vellinum',en:'players left on the pitch'},n:{is:'Níu eftir',en:'Nine left'},
 g:{is:'Werder Bremen er með níu menn eftir hálftíma og staðan er 0–0 gegn St. Pauli. Ekki tapa leiknum',en:'Werder Bremen are down to nine men after half an hour and it is 0–0 against St. Pauli. Do not lose the match'},
 b:{is:'Tvö rauð spjöld og klukkutími eftir. Dómarinn vill ekki ræða þetta og ekki pylsusalinn heldur. Leikurinn er skáldaður.',en:'Two red cards and an hour to go. The referee does not want to discuss it, and neither does the hot dog man. The match is made up.'},
 mom:{opp:'FC St. Pauli',home:1,min:30,sc:[0,0],off:[2,0],j:(a,b)=>a>b?'g':a===b?'s':''},
 mt:[{is:'Vinna leikinn',en:'Win the match'},{is:'Ná jafntefli',en:'Get a draw'},null],
 win:{is:'Níu menn og stig í húsi. Hinir tveir horfðu á úr sturtunni.',en:'Nine men and a result. The other two watched from the shower.'}},
{id:'q_title',gate:3,t:'big',cc:'ita',tier:0,club:'Napoli',hard:3,yrs:1,ss:1,ff:{left:6,pos:'second',gap:1,clear:4,soft:1},len:{is:'6 umferðir',en:'6 rounds'},led:['2','1'],
 cap:{is:'sæti þegar sex umferðir eru eftir',en:'place with six rounds to go'},n:{is:'Lokaspretturinn',en:'The final sprint'},
 g:{is:'Náðu toppliðinu á síðustu sex umferðunum og gerðu Napoli að Ítalíumeisturum',en:'Catch the leaders in the last six rounds and make Napoli champions of Italy'},
 b:{is:'Þú ert í öðru sæti, rétt á eftir toppliðinu, og sex umferðir eru eftir. Hallvarður formaður segist vera sallarólegur og er búinn með allar neglurnar. Staðan í deildinni er skálduð.',en:'You are second, just behind the leaders, with six rounds to go. Hallvarður the chairman says he is perfectly calm and has run out of fingernails. The league table is made up.'},
 goal:['lg',1],ms:[[['w',1],{is:'Vinna leik',en:'Win a match'}],[['lead'],{is:'Komast í toppsætið',en:'Go top of the table'}]],
 medal:c=>{const n=(c.log||[]).filter(x=>x.lg&&x.my<x.th).length;return n===0?'g':n===1?'s':'b'},
 mt:[{is:'Vinna titilinn án þess að tapa deildarleik',en:'Win the title without losing a league match'},{is:'Vinna titilinn með einu tapi',en:'Win the title with one defeat'},{is:'Vinna titilinn',en:'Win the title'}],
 win:{is:'Meistarar á síðustu metrunum. Hallvarður er kominn með gervineglur.',en:'Champions in the final metres. Hallvarður now has artificial nails.'}},
// ---------- Hlið 4
{id:'m_euro',gate:4,t:'mom',cc:'nor',tier:0,club:'Bodø/Glimt',hard:3,len:{is:'45 mínútur',en:'45 minutes'},led:['0','0'],
 cap:{is:'jafnt í hálfleik gegn risa',en:'level at half-time against a giant'},n:{is:'Stórlið í slyddu',en:'Giants in the sleet'},
 g:{is:'Staðan er 0–0 í hálfleik hjá Bodø/Glimt og Bayern München. Ekki tapa leiknum',en:'It is 0–0 at half-time between Bodø/Glimt and Bayern München. Do not lose the match'},
 b:{is:'Gestirnir komu í leðurskóm og sjá ekki línurnar. Þú hefur 45 mínútur áður en þeir finna húfurnar sínar. Leikurinn er skáldaður.',en:'The visitors came in leather shoes and cannot see the lines. You have 45 minutes before they find their hats. The match is made up.'},
 mom:{opp:'Bayern München',home:1,min:45,sc:[0,0],j:(a,b)=>a>b?'g':a===b?'s':''},
 mt:[{is:'Vinna leikinn',en:'Win the match'},{is:'Ná jafntefli',en:'Get a draw'},null],
 win:{is:'Þeir fundu húfurnar á 91. mínútu. Of seint.',en:'They found their hats in the 91st minute. Too late.'}},
// ---------- Hlið 5
{id:'m_three',gate:5,t:'mom',cc:'eng',tier:0,club:'Arsenal',hard:4,len:{is:'1 hálfleikur',en:'1 half'},led:['0','3'],
 cap:{is:'staðan í hálfleik, því miður',en:'the score at half-time, sadly'},n:{is:'Kraftaverkið',en:'The miracle'},
 g:{is:'Arsenal er þremur mörkum undir í hálfleik á heimavelli gegn Wolves. Skoraðu að minnsta kosti tvö mörk',en:'Arsenal are three goals down at half-time at home to Wolves. Score at least two goals'},
 b:{is:'Þetta er búið, segja allir. Geiri Gjallarhorn er farinn að lesa upp auglýsingar. Mundu að hann hefur haft rangt fyrir sér áður. Leikurinn er skáldaður.',en:'It is over, everyone says. Geiri Gjallarhorn has started reading out adverts. Remember that he has been wrong before. The match is made up.'},
 mom:{opp:'Wolverhampton Wanderers',home:1,min:45,sc:[0,3],j:(a,b)=>a>b?'g':a===b?'s':a>=2?'b':''},
 mt:[{is:'Vinna leikinn',en:'Win the match'},{is:'Ná jafntefli',en:'Get a draw'},{is:'Skora tvö mörk eða fleiri',en:'Score two goals or more'}],
 win:{is:'Geiri Gjallarhorn er búinn að missa röddina og auglýsendurnir vilja fá endurgreitt.',en:'Geiri Gjallarhorn has lost his voice and the advertisers want their money back.'}},
// ---------- Hlið 6
{id:'m_space',gate:6,t:'mom',cc:'isl',tier:4,club:'Vængir Júpiters',hard:4,len:{is:'1 leikur',en:'1 match'},led:['4D','ES'],
 cap:{is:'úr 4. deild beint í þetta',en:'from the fifth tier straight into this'},n:{is:'Geimferðin',en:'The space trip'},
 g:{is:'Vængir Júpiters fá Real Madrid í heimsókn. Tapaðu með einu marki eða minna',en:'Vængir Júpiters host Real Madrid. Lose by one goal or fewer'},
 b:{is:'Einhver á skrifstofunni sendi boðsbréfið í gríni og þeir sögðu já. Hreiðar er að slá, Gerða er að telja handklæði og markvörðurinn er farinn að skrifa eiginhandaráritanir handa mótherjunum. Leikurinn er skáldaður.',en:'Somebody at the office sent the invitation as a joke and they said yes. Hreiðar is mowing, Gerða is counting towels and the goalkeeper is preparing for the longest evening of his life. The match is made up.'},
 mom:{opp:'Real Madrid',home:1,min:0,sc:[0,0],j:(a,b)=>a>b?'g':a===b?'s':b-a===1?'b':''},
 mt:[{is:'Vinna Real Madrid, já',en:'Beat Real Madrid, yes'},{is:'Ná jafntefli',en:'Get a draw'},{is:'Tapa með einu marki',en:'Lose by a single goal'}],
 win:{is:'Vængirnir eru lentir. Skorblaðið er komið í ramma og hangir í pylsuvagninum.',en:'The wings have landed. The scoresheet has been framed and hangs in the hot dog van.'}},
{id:'z_all',gate:6,t:'rule',cc:'isl',tier:0,club:'KR',hard:4,yrs:3,fast:[1,2],led:['0','2'],rule:{k:'none'},
 cap:{is:'nýir leikmenn, tveir titlar',en:'new players, two titles'},n:{is:'Allt með engu',en:'Everything with nothing'},
 g:{is:'Vinndu Bestu deildina og Mjólkurbikarinn á sama ári með KR án þess að fá einn einasta nýjan leikmann',en:'Win the Besta deild and the Icelandic cup in the same year with KR without a single new player'},
 b:{is:'Síðasta hurðin. Engin kaup, engin lán, engir samningslausir. Bara hópurinn, þú og lykt af steiktum lauk.',en:'The last door. No transfers, no loans, no free agents. Just the squad, you and the smell of fried onions.'},
 goal:['same',['lg','cup']],ms:[[['csf',4],{is:'Undanúrslit í bikarnum',en:'Cup semi-final'}],[['any',1],{is:'Fyrri titillinn',en:'The first title'}],[['lg',1],{is:'Íslandsmeistarar',en:'Champions of Iceland'}]],
 win:{is:'Þú ert búinn með leikinn, eða svo gott sem. Pylsan er á húsinu.',en:'You have finished the game, or as good as. The hot dog is on the house.'}}
];
for(const D of NEW){D.ms=D.ms||[];SC.list.push(D)}
SC.types.push(['mom',{is:'Stakur leikur',en:'Single match'}]);
SC.list.sort((a,b)=>a.gate-b.gate||a.hard-b.hard);

// ================================================================= Bikaraskápurinn: allir bikarar úr öllum ferlum í þessum vafra
const CK='vs2cups';
const cups=()=>{const a=ls.get(CK,[]);return Array.isArray(a)?a:[]};
const addCup=o=>{const a=cups();if(a.some(x=>x.x===o.x))return false;a.push({...o,ts:Date.now()});ls.set(CK,a.slice(-400));return true};
// bikarar ferilsins (S.manager.trophies) færðir í skápinn. Líka þeir sem unnust áður en skápurinn varð til.
function syncCups(){
 const s=S();if(!s||s.net||s.mom||!s.manager||!Array.isArray(s.manager.trophies))return 0;
 const tr=s.manager.trophies;let k=Math.min(s.cabN||0,tr.length),n=0;if(k>=tr.length)return 0;
 const names=s.leagues.map(l=>l.name).sort((a,b)=>b.length-a.length),club=s.user>=0?s.clubs[s.user].name:'';
 for(;k<tr.length;k++){const nm=String(tr[k]),kind=names.some(q=>nm.startsWith(q+' '))?'lg':/Meistaradeild|Champions League/.test(nm)?'ucl':/Evrópu|Sambands|Europa|Conference/.test(nm)?'eur':'cup';if(addCup({k:kind,nm,club,x:(s.seed0||s.manager.name)+'|'+nm}))n++}
 s.cabN=tr.length;return n
}
// ================================================================= Staðan
const counts=()=>{const m=SC.medals(),o={m:0,g:0,s:0,b:0,c:cups().length};for(const D of SC.list){const x=m[D.id];if(x&&o[x.m]!=null){o.m++;o[x.m]++}}return o};
const met=(g,o)=>!g.need||Object.keys(g.need).every(k=>o[k]>=g.need[k]);
const openTo=(o=counts())=>{let n=1;for(const g of GATES){if(g.n===1)continue;if(met(g,o))n=g.n;else break}return n};
const of=n=>SC.list.filter(D=>D.gate===n);
const fresh=()=>{const n=openTo(),o=+ls.get('vs2gate',0)||1;if(n>o){ls.set('vs2gate',n);return n}return 0};
const GT=G.GATES={list:GATES,counts,openTo,of,cups,syncCups,met,
 isOpen:D=>D.tr?GT.trackOpen(D):D.gate<=openTo(),
 fresh // nýopnað hlið frá síðustu tilkynningu (geymt á milli heimsókna)
};
const NEED={m:{is:'Medalíur',en:'Medals'},g:{is:'Gull',en:'Gold'},c:{is:'Bikarar',en:'Trophies'}};
GT.needText=(g,o=counts())=>{const w={m:k=>T(`${k} ${k===1?'medalíu':'medalíur'}`,`${k} medal${k===1?'':'s'}`),g:k=>T(`${k} gull`,`${k} gold`),c:k=>T(`${k} ${k===1?'bikar':'bikara'}`,`${k} ${k===1?'trophy':'trophies'}`)};
 const a=Object.keys(g.need||{}).filter(k=>o[k]<g.need[k]).map(k=>w[k](g.need[k]-o[k]));return a.length?a.length>1?a.slice(0,-1).join(', ')+T(' og ',' and ')+a[a.length-1]:a[0]:''};
GT.NEED=NEED;

// tilkynning í pósthólfið þegar bikar opnar hlið í miðjum ferli
const safe=f=>{try{return f()}catch(e){console.error(e)}};
function look(){const s=S();if(!s||s.net||s.mom||s.user<-1)return;if(!syncCups())return;
 const c=SC.cur();if(c&&c.st!=='on'&&!c.seen)return; // lokaskjárinn segir frá því
 const n=GT.fresh();if(n){const g=GATES[n-1];G.inbox({type:'board',scn:1,important:true,title:T(`Hlið ${n} er opið: `,`Gate ${n} is open: `)+L(g.nm),body:`${L(g.tx)}\n\n${T(`Bikarinn opnaði nýtt hlið með ${of(n).length} áskorunum. Þú finnur þær undir Ferill, og þessi ferill bíður á meðan þú skoðar.`,`The trophy opened a new gate with ${of(n).length} challenges. You will find them under Career, and this career waits while you look.`)}`})}}
{const b=G.dayTick;G.dayTick=()=>{b();safe(look)}}
{const b=G.finishUserMatch;G.finishUserMatch=(f,m)=>{const s=S();if(s&&s.mom)return momEnd(f,m);const r=b(f,m);safe(look);return r}}

// ================================================================= Byrjað í miðju tímabili
// spólað með tómum stjórastól þar til réttur fjöldi umferða er eftir (eða stutt í tiltekinn leik); staðan svo sniðin að áskoruninni
const clubBy=(s,cc,nm)=>s.clubs.find(c=>c.country===cc&&c.name===nm);
function rebuild(lg){
 for(const id of lg.clubs){const r=lg.table[id];if(!r)continue;for(const k of ['p','w','d','l','gf','ga','pts'])r[k]=0;if('form' in r)r.form=''}
 for(const f of lg.fixtures.filter(f=>f.hg!=null).sort((a,b)=>a.d-b.d)){const H=lg.table[f.h],A=lg.table[f.a];if(!H||!A)continue;H.p++;A.p++;H.gf+=f.hg;H.ga+=f.ag;A.gf+=f.ag;A.ga+=f.hg;
  const w=f.hg>f.ag?'WL':f.hg<f.ag?'LW':'DD';if(w==='WL'){H.w++;A.l++;H.pts+=3}else if(w==='LW'){A.w++;H.l++;A.pts+=3}else{H.d++;A.d++;H.pts++;A.pts++}
  if('form' in H){H.form=((H.form||'')+w[0]).slice(-5);A.form=((A.form||'')+w[1]).slice(-5)}}
}
const swapIds=(lg,x,y)=>{const m=i=>i===x?y:i===y?x:i;for(const f of lg.fixtures)if(f.hg!=null){f.h=m(f.h);f.a=m(f.a)}};
// snýr úrslitum síðustu leikja félagsins þar til bilið er hæfilegt
const nudge=(lg,id,up,ok)=>{const q=lg.fixtures.filter(f=>f.hg!=null&&(f.h===id||f.a===id)).sort((a,b)=>b.d-a.d);for(const f of q){if(ok())return;const my=f.h===id?f.hg:f.ag,th=f.h===id?f.ag:f.hg;if(up?my<th:my>th){[f.hg,f.ag]=[f.ag,f.hg];rebuild(lg)}}};
GT.forward=async(D,club,tell)=>{
 const s=S(),lg=G.leagueOf(club),F=D.ff,opp=F.opp?clubBy(s,D.cc,F.opp):null;s.user=-1;if(G.cupsInit&&!s.cups)G.cupsInit();
 const left=()=>lg.fixtures.filter(f=>f.hg==null&&(f.h===club.id||f.a===club.id)).length;
 const next=()=>lg.fixtures.filter(f=>f.hg==null&&(f.h===club.id&&f.a===opp.id||f.a===club.id&&f.h===opp.id)).sort((a,b)=>a.d-b.d)[0];
 const stop=()=>opp?next()&&next().d-s.day<=F.lead:left()<=F.left;
 const n0=left();let k=0;
 while(!stop()&&k<420){G.dayTick();k++;if(tell&&k%24===0)await tell(opp?Math.min(1,k/60):(n0-left())/Math.max(1,n0-F.left))}
 // síðasta umferðin klárast hjá öllum áður en staðan er sniðin
 if(!opp){let g=0;const played=()=>Math.max(...lg.clubs.map(id=>lg.table[id].p))-Math.min(...lg.clubs.map(id=>lg.table[id].p));while(played()>0&&g++<4&&left()===F.left)G.dayTick()}
 if(F.pos){
  const rk=()=>G.standings(lg).map(r=>r.id),pt=id=>lg.table[id].pts,n=lg.clubs.length;
  if(F.pos==='down'){const safeN=n-3;swapIds(lg,club.id,rk()[safeN]);rebuild(lg); // fyrsta fallsætið
   nudge(lg,club.id,true,()=>pt(rk()[safeN-1])-pt(club.id)<=(F.gap??4));
   if(rk().indexOf(club.id)<safeN)nudge(lg,club.id,false,()=>rk().indexOf(club.id)>=safeN);
   if(F.min)nudge(lg,club.id,false,()=>pt(rk()[safeN-1])-pt(club.id)>=F.min)} // F.min: minnsta bil upp í öruggt sæti
  if(F.pos==='second'){swapIds(lg,club.id,rk()[1]);rebuild(lg);const gap=F.gap??3;
   // sniðið þar til liðið er í raun í 2. sæti og bilið í toppliðið innan marka (áður gat það lent í 3. eða 4. sæti)
   for(let g=0;g<24;g++){const r=rk(),i=r.indexOf(club.id),top=r[0];
    if(i===0){nudge(lg,club.id,false,()=>rk()[0]!==club.id);continue}
    if(i>1){const x=r[1];nudge(lg,x,false,()=>rk().indexOf(x)>rk().indexOf(club.id));continue}
    if(pt(top)-pt(club.id)>gap){nudge(lg,top,false,()=>pt(top)-pt(club.id)<=gap||rk()[0]!==top);continue}
    // F.clear: tveggja liða barátta, liðin fyrir neðan eru minnst þetta mörgum stigum á eftir
    if(F.clear&&r[2]!=null&&pt(club.id)-pt(r[2])<F.clear){const x=r[2];nudge(lg,x,false,()=>pt(club.id)-pt(x)>=F.clear);continue}
    break}
   // F.soft: toppliðið er það veikasta af efstu sex (sætum víxlað), svo einvígið sé við jafningja en ekki ofurefli
   if(F.soft){const r=rk(),top=r[0],weak=r.slice(0,6).filter(id=>id!==club.id).sort((a,b)=>G.clubStrength(a)-G.clubStrength(b))[0];if(weak!=null&&weak!==top&&top!==club.id){swapIds(lg,top,weak);rebuild(lg)}}}
 }
 s.inbox=[];s.bids=[];if(s.manager.offers)s.manager.offers=[];s.manager.sacked=false;
 G.touch&&G.touch();return {opp:opp?opp.id:null}
};
// staðan í orðum (fyrir bréfið)
const gapTxt=(s,c)=>{const lg=G.leagueOf(c),rw=G.standings(lg),i=rw.findIndex(r=>r.id===c.id),me=rw[i],left=lg.fixtures.filter(f=>f.hg==null&&(f.h===c.id||f.a===c.id)).length;return {lg,rw,i,me,left,st:n=>T(`${n} ${n===1?'stig':'stig'}`,`${n} point${n===1?'':'s'}`)}};
SC.def('q_fire').brief=(s,c)=>{const q=gapTxt(s,c),sf=q.rw[q.rw.length-4],d=sf.pts-q.me.pts;return T(`Staðan: ${q.i+1}. sæti, ${d>0?q.st(d)+' á eftir':'jafnt'} ${G.isFix?s.clubs[sf.id].name:s.clubs[sf.id].name} í öruggu sæti. ${q.left} leikir eftir.`,`The table: place ${q.i+1}, ${d>0?q.st(d)+' behind':'level with'} ${s.clubs[sf.id].name} in the last safe place. ${q.left} matches left.`)};
SC.def('q_title').brief=(s,c)=>{const q=gapTxt(s,c),tp=q.rw[0],d=tp.pts-q.me.pts;return T(`Staðan: ${q.i+1}. sæti, ${d>0?q.st(d)+' á eftir toppliðinu':'jafnt toppliðinu að stigum'} (${s.clubs[tp.id].name}). ${q.left} leikir eftir.`,`The table: place ${q.i+1}, ${d>0?q.st(d)+' behind the leaders':'level on points with the leaders'} (${s.clubs[tp.id].name}). ${q.left} matches left.`)};

// ================================================================= Stakur leikur
const MOM=G.MOM={};
// heimurinn er tilbúinn (G.S) og félagið valið: leikurinn sjálfur búinn til
MOM.begin=(D,club)=>{
 const s=S(),M=D.mom,opp=s.clubs.find(c=>c.name===M.opp);if(!opp)throw new Error(M.opp);
 s.user=club.id;s.fw={d:{},off:1};s.difAsked=true;s.inbox=[];s.seed0=(Math.random()*2**31|0)||7; // nýtt fræ í hverri tilraun
 if(M.d)s.day=G.day(...M.d); // raunverulegur leikdagur (Tímavélin)
 const f={h:M.home<0?opp.id:club.id,a:M.home<0?club.id:opp.id,d:s.day,r:1,hg:null,ag:null,neutral:M.home===0}; // home: 1 heima, 0 hlutlaus völlur, -1 úti
 s.mom={id:D.id,f};G.autoLineup(club);if(G.prepareOpponent)G.prepareOpponent(opp);if(!opp.lineup||!opp.lineup.xi)G.autoLineup(opp);
 // out: raunverulegur leikur, sá sem fékk rauða spjaldið í alvörunni (nöfn: [okkar megin, hinum megin]). Hann er settur í liðið ef hann var ekki valinn.
 if(M.out)s.mom.out=[club,opp].map((c,k)=>(M.out[k]||[]).map(n=>{const p=G.squad(c.id).find(q=>q.n===n);if(!p)return null;const xi=c.lineup.xi;if(!xi.includes(p.id)){const sh=G.shapeOf(c),g=G.POS_GROUP[p.pos];let i=sh.findIndex(q=>q[0]===p.pos);if(i<0)i=sh.findIndex(q=>G.POS_GROUP[q[0]]===g);if(i<0)return null;xi[i]=p.id;c.lineup.bench=(c.lineup.bench||[]).filter(q=>q!==p.id)}return p.id}).filter(q=>q!=null));
 return s.mom
};
// staðan, mínútan, þreytan og spjöldin sett áður en flautað er á
MOM.apply=(m,D)=>{
 const M=D.mom,u=m.user===1?1:0;
 m.score=u?[M.sc[1],M.sc[0]]:[...M.sc];
 if(M.min>0){m.t=M.min*60;m.half=M.min>=45?2:1;for(const o of m.p){o.e=Math.max(50,o.e-M.min*.2);o.mins=M.min;o.touches=Math.round(M.min*.6)}}
 (M.off||[0,0]).forEach((n,k)=>{const t=u?1-k:k,who=(S().mom.out||[])[k]||[],q=m.p.filter(o=>o.t===t&&!o.off&&(who.length?who.includes(o.pl.id):/^(MC|DM|AM|ML|MR)$/.test(o.pos)));for(let i=0;i<n&&q[i];i++){q[i].off=true;q[i].sentOff=true;m.st[t].red++;m.events.push({type:'card',card:'red',by:q[i].pl.id,t,min:M.offMin||Math.max(1,M.min-4-i*9),t0:1})}});
 m._ot=-1;if(M.min>0)m.kickoff(m.half===2&&M.min===45?1:M.sc[0]<M.sc[1]?u:1-u);
 m.momD=D;return m
};
{const b=G.todayUserFixture;G.todayUserFixture=()=>{const s=S();return s&&s.mom?(s.mom.done?null:s.mom.f):b()}}
{const b=G.userFixture;G.userFixture=(...a)=>{const s=S();return s&&s.mom?(s.mom.done?null:s.mom.f):b(...a)}}
{const b=G.save;G.save=(...a)=>{const s=S();if(s&&s.mom)return;return b(...a)}}
MOM.pens=m=>{ // bikar sem er aðeins til á meðan vítakeppnin stendur (pens.js les hann)
 const s=S(),f=s.mom.f,D=SC.def(s.mom.id),t={...f,cup:'mom',ri:0,hg:m.score[0],ag:m.score[1],pend:1};
 s.cups=[{id:'mom',kind:'cup',country:D.cc,nm:[D.cup?D.cup.is:'Bikarúrslit',D.cup?D.cup.en:'Cup final'],size:2,ri:0,season:0,alive:[f.h,f.a],entrants:[],rounds:[{type:'ko',ties:[t]}]}];s.mom.tie=t;
 G._penM=m;try{return G.penHold(s.cups[0],t)}finally{G._penM=null}
};
function momEnd(f,m){
 const s=S(),D=SC.def(s.mom.id),u=f.h===s.user?0:1;s.mom.sc=[m.score[u],m.score[1-u]];s.mom.st=m.st&&[m.st[u],m.st[1-u]];
 if(D.mom.pens&&m.score[0]===m.score[1]&&MOM.pens(m))return;
 momDone(null)
}
{const b=G.cupSettle;if(b)G.cupSettle=(t,w)=>{const s=S();if(!s||!s.mom)return b(t,w);
 const u=t.h===s.user?0:1,pn=t.pen||[0,0];momDone({won:w===s.user,sc:[pn[u],pn[1-u]],miss:MOM.miss||0})}}
{const b=G.cupAfterUser;if(b)G.cupAfterUser=()=>{const s=S();if(s&&s.mom)return;return b()}}
{const b=G.penFinish;if(b)G.penFinish=()=>{const s=S();if(s&&s.mom)return;return b()}}
function momDone(p){
 const s=S(),D=SC.def(s.mom.id),[a,b]=s.mom.sc||D.mom.sc,md=D.mom.j(a,b,p);
 s.mom.done={medal:md,a,b,p};
 if(md){X.keepMedal(D.id,md,1);if(D.cup)addCup({k:'cup',nm:D.cup,club:D.club,x:'mom|'+D.id})}
}
MOM.judge=(D,a,b,p)=>D.mom.j(a,b,p);
// klúður eigin leikmanna talin úr spyrnulistanum áður en s.pens er hreinsað
MOM.miss=0;
if(!DOM)return;

// ================================================================= Teikningar: bikarar (okkar eigin, engin raunveruleg fyrirmynd)
const CUP={
 cup:'<path class="cb" d="M13 6h22v12c0 8-4.6 13-11 13s-11-5-11-13z"/><path class="ch" d="M13 10H6c0 8 3.4 12 9 13M35 10h7c0 8-3.4 12-9 13"/><path class="cb" d="M21.5 31h5l1.5 9h-8z"/><path class="cs" d="M14 40h20v6H14z"/><path class="cl" d="M18 10v9"/>',
 lg:'<circle class="cb" cx="24" cy="21" r="16"/><circle class="ci" cx="24" cy="21" r="10"/><path class="cl" d="M24 14l2 4.6 5 .4-3.8 3.2 1.2 4.8-4.4-2.6-4.4 2.6 1.2-4.8L17 19l5-.4z"/><path class="cs" d="M15 40h18v6H15z"/><path class="cb" d="M21 36h6v5h-6z"/>',
 eur:'<path class="cb" d="M17 4h14c1 9 .5 14-2 19-1.4 3-1.5 6-1 11h-8c.5-5 .4-8-1-11-2.500-5-3-10-2-19z"/><path class="ch" d="M17 8c-6 1-8 6-6 11 1 2.600 4 4 7 4M31 8c6 1 8 6 6 11-1 2.600-4 4-7 4"/><path class="cs" d="M14 40h20v6H14z"/><path class="cb" d="M20 34h8l1 6H19z"/><path class="cl" d="M21 9c-.4 5 0 8 1.500 11"/>'
};
GT.cupSvg=(k,size=48)=>`<svg class="cupI" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">${CUP[k==='ucl'?'eur':CUP[k]?k:'cup']}</svg>`;
// mælar: hversu mikið vantar upp á næsta hlið
GT.needHtml=(g,o=counts())=>!g.need?'':`<div class="gtNeed">${Object.keys(g.need).map(k=>{const v=Math.min(o[k],g.need[k]),ok=v>=g.need[k];return `<span class="${ok?'ok':''}" title="${esc(L(NEED[k]))}">${k==='c'?GT.cupSvg('cup',20):SC.medalSvg(k==='g'?'g':'x',15)}<b>${v}/${g.need[k]}</b><small>${esc(L(NEED[k]).toLowerCase())}</small></span>`}).join('')}</div>`;
// neðst á lokaskjánum: nýtt hlið eða hvað vantar
GT.endHtml=(won,D)=>{
 const o=counts(),op=openTo(o),nw=fresh();
 if(won&&D&&D.tr&&!nw){const c=GT.trackCount(D.tr),t=GT.track(D.tr);return `<div class="gtNext"><span><b>${esc(L(t.nm))}</b>: ${T(`${c.done} af ${c.all} búnar, ${c.open} opnar`,`${c.done} of ${c.all} done, ${c.open} open`)}</span></div>`}
 if(nw){const g=GATES[nw-1];return `<div class="gtOpen"><div class="gtDoor" aria-hidden="true"><b>${nw}</b><i></i></div><div><b>${T(`Hlið ${nw} er opið`,`Gate ${nw} is open`)}</b><p>${esc(L(g.nm))}. ${T(`${of(nw).length} nýjar áskoranir.`,`${of(nw).length} new challenges.`).replace(/^1 nýjar áskoranir/,'1 ný áskorun')}</p></div></div>`}
 const g=GATES[op];if(!g)return won?`<div class="gtNext"><b>${T('Öll hliðin eru opin','Every gate is open')}</b></div>`:'';
 return `<div class="gtNext"><span>${T(`Fyrir <b>hlið ${g.n}</b> vantar ${esc(GT.needText(g,o))}`,`<b>Gate ${g.n}</b> needs ${esc(GT.needText(g,o))}`)}</span>${GT.needHtml(g,o)}</div>`
};
// ================================================================= Bikaraskápurinn
const dialog=(id,cls,html,lbl)=>{const o=document.getElementById(id);if(o)o.remove();const d=document.createElement('dialog');d.id=id;d.className=cls;if(lbl)d.setAttribute('aria-labelledby',lbl);d.innerHTML=html;document.body.append(d);d.showModal?d.showModal():d.setAttribute('open','');return d};
const DUST=[{is:'Tómt. Gerða búningastjóri geymir samlokurnar sínar hér á meðan.',en:'Empty. Gerða the kit manager keeps her sandwiches here for now.'},
 {is:'Fyrsti bikarinn er kominn og samlokurnar þurftu að víkja.',en:'The first trophy is here and the sandwiches had to move.'},
 {is:'Gerða búningastjóri þurrkar af á fimmtudögum. Ekki snerta neitt á föstudögum.',en:'Gerða the kit manager dusts on Thursdays. Do not touch anything on Fridays.'},
 {is:'Dagbjört gjaldkeri er búin að tryggja skápinn. Ekki bikarana, bara skápinn.',en:'Dagbjört the treasurer has insured the cabinet. Not the trophies, just the cabinet.'}];
GT.cabinet=()=>{
 const a=cups().slice().reverse(),o=counts(),m=SC.medals(),op=openTo(o),line=DUST[a.length===0?0:a.length===1?1:a.length<8?2:3];
 const item=x=>`<li>${GT.cupSvg(x.k,62)}<b>${esc(L(x.nm))}</b><span>${esc(x.club||'')}</span></li>`;
 const d=dialog('gtCab','gtCab',`<div class="cabTop"><div><h2 id="gtCabH">${T('Bikaraskápurinn','The trophy cabinet')}</h2><p>${esc(L(line))}</p></div><button data-gt="close" aria-label="${T('Loka','Close')}">×</button></div>
  <div class="cabB">${a.length?`<ul class="cabS">${a.map(item).join('')}</ul>`:`<div class="cabS cabE"></div>`}
  <h3>${T(`Medalíur: ${o.m} af ${SC.list.length}`,`Medals: ${o.m} of ${SC.list.length}`)}</h3>
  <ol class="cabM">${GATES.map(g=>`<li><b>${g.n}</b><div>${of(g.n).map(D=>{const x=m[D.id],hid=g.n>op+1;return `<span title="${hid?T('Lokað','Closed'):esc(L(D.n))+(x?': '+esc(L(SC.med[x.m])):'')}">${SC.medalSvg(x?x.m:'x',21)}</span>`}).join('')}</div></li>`).join('')}${(GT.tracks||[]).map(t=>`<li class="tr"><b>${esc(L(t.nm))}</b><div>${GT.ofTrack(t.k).map(D=>{const x=m[D.id];return `<span title="${esc(L(D.n))+(x?': '+esc(L(SC.med[x.m])):'')}">${SC.medalSvg(x?x.m:'x',21)}</span>`}).join('')}</div></li>`).join('')}</ol></div>`,'gtCabH');
 d.addEventListener('click',e=>{if(e.target===d)d.remove()})
};
// ================================================================= Ferillinn bíður á meðan hliðin eru skoðuð
GT.hold=()=>{const s=S();if(!s||s.net||s.mom)return;if(G.liveMatch&&G.liveMatch()){G.toast(T('Kláraðu leikinn fyrst. Tuttugu og tveir menn bíða.','Finish the match first. Twenty-two men are waiting.'));return}G.save();const c=s.user>=0?s.clubs[s.user]:null;G.UI.held={club:c?c.name:T('þér','you')};if(G.closeModal)G.closeModal();const cs=SC.cur(),cd=cs&&SC.def(cs.id);G.S=null;G.UI.newState={mode:'sc',tr:cd&&cd.tr||''};G.UI.preview=null;G.UI.view='home';G.render();window.scrollTo(0,0)};
GT.release=()=>{G.S=null;G.UI.held=null;G.UI.newState=null;G.UI.preview=null;if(!G.load()){G.S=null}G.UI.view='home';G.render();window.scrollTo(0,0)};
// nýr ferill tekur við af þeim sem bíður: sá gamli er geymdur í Vistunum
GT.askKeep=h=>new Promise(res=>{
 const d=dialog('scAsk','scAsk',`<h2>${T('Geyma ferilinn þinn?','Keep your career?')}</h2><p>${T(`Áskorunin er nýr ferill og tekur við af ferlinum með ${esc(h.club)}. Við geymum hann fyrst undir „Vistanir“, þar sem þú getur opnað hann aftur.`,`This challenge is a new career and takes over from the one with ${esc(h.club)}. We will keep that one under "Saves" first, where you can open it again.`)}</p><div class="row"><button class="pri" data-gt="keep">${T('Geyma og byrja','Keep it and start')}</button><button data-gt="no">${T('Hætta við','Cancel')}</button></div><p class="small" role="status"></p>`);
 const end=v=>{d.remove();res(v)};d.addEventListener('cancel',e=>{e.preventDefault();end(false)});
 d.addEventListener('click',async e=>{const b=e.target.closest('[data-gt]');if(!b)return;if(b.dataset.gt==='no'){end(false);return}
  if(b.dataset.gt==='keep'){b.disabled=true;const pv=G.UI.preview;try{if(!G.load())throw new Error('load');await G.SAVES.keep(T(`Geymt: ${h.club}`,`Kept: ${h.club}`));G.S=null;G.UI.preview=null;end(true)}catch(err){console.error(err);G.S=null;G.UI.preview=pv;b.disabled=false;d.querySelector('[role=status]').textContent=T('Ekki tókst að geyma ferilinn, svo ekkert var gert. Opnaðu hann og vistaðu í skrá fyrst.','The career could not be kept, so nothing was changed. Open it and save it to a file first.')}}})
});

// ================================================================= Klefinn: skjárinn fyrir stakan leik
const minTxt=M=>M.only==='pens'?T('Vítakeppni','Penalties'):M.min===45?T('Hálfleikur','Half-time'):M.min?T(`${M.min}. mínúta`,`${M.min} minutes`):M.home===0?T('Úrslitaleikur','The final'):T('Fyrir leik','Before the match');
const three=()=>{try{const v=localStorage.vs2three;return v==null?!!(G.sjalfgefid3d&&G.sjalfgefid3d()):v==='1'}catch(e){return false}};
function momView(){
 const s=S(),D=SC.def(s.mom.id),M=D.mom,f=s.mom.f,H=s.clubs[f.h],A=s.clubs[f.a],d=s.mom.done,u=f.h===s.user?0:1,sw=a=>u?[a[1],a[0]]:a,sc=sw(d?[d.a,d.b]:M.sc),mt=SC.medalText(D),off=sw(M.off||[0,0]);
 const rc=n=>n?`<span class="rc">${T(`${11-n} leikmenn`,`${11-n} players`)}</span>`:'';
 // þeir sem eru farnir út af með rautt: sama val og í MOM.apply
 const xi=(c,n=0)=>{const sh=G.shapeOf(c),who=(s.mom.out||[])[c.id===s.user?0:1]||[];let k=0;return `<table>${c.lineup.xi.map((id,i)=>{const p=s.players.find(x=>x.id===id),out=p&&k<n&&(who.length?who.includes(id):/^(MC|DM|AM|ML|MR)$/.test(sh[i][0]))&&++k;return p?`<tr${out?' class="rcd"':''}><td><span class="pos ${G.POS_GROUP[sh[i][0]]}">${sh[i][0]}</span></td><td>${esc(p.n)}${out?`<i title="${T('Rautt spjald','Red card')}"></i><span class="sr">${T('rautt spjald','red card')}</span>`:''}</td><td class="n">${out?'':G.ratingIn(p,sh[i][0])}</td></tr>`:''}).join('')}</table>`};
 return `<div class="momV"><section class="momTop" style="--a:${H.col[0]};--b:${A.col[0]}"><div class="momT">${G.crest(H,92)}<b>${esc(H.name)}</b>${rc(off[0])}</div>
  <div class="momS"><span>${d?T('Leik lokið','Full time'):minTxt(M)}</span><strong>${sc[0]}<i>–</i>${sc[1]}</strong>${d&&d.p?`<span>${T(`Vítakeppni ${sw(d.p.sc).join('–')}`,`Penalties ${sw(d.p.sc).join('–')}`)}</span>`:''}</div>
  <div class="momT">${G.crest(A,92)}<b>${esc(A.name)}</b>${rc(off[1])}</div></section>
 <div class="momG"><section class="card momB"><h1>${esc(L(D.n))}</h1><p>${esc(L(D.b))}</p><p class="nsGoal">${esc(L(D.g))}.</p>
  <ul class="nsMed">${['g','s','b'].map((k,i)=>mt[i]?`<li>${SC.medalSvg(k,22)}<span><b>${esc(L(SC.med[k]))}</b> ${esc(mt[i])}</span></li>`:'').join('')}</ul>
  ${d?'':`<div class="row momA"><button class="pri momGo" data-act="mwatch">${M.min===45?T('Út á völl í seinni hálfleik','Out for the second half'):T('Út á völl','Out onto the pitch')}</button><button data-act="nav:tactics">${T('Lið og leikkerfi','Team and tactics')}</button><span class="tog" role="group" aria-label="${T('Útsending','Broadcast')}"><button data-act="m3d:0" aria-pressed="${!three()}">2D</button><button data-act="m3d:1" aria-pressed="${three()}">3D</button></span><button class="ghost" data-gt="leave">${T('Hætta við','Leave')}</button></div>`}</section>
  <section class="card momL"><h3>${esc(H.name)} <span class="small mut">${H.formation}</span></h3>${xi(H,d?0:off[0])}</section><section class="card momL"><h3>${esc(A.name)} <span class="small mut">${A.formation}</span></h3>${xi(A,d?0:off[1])}</section></div></div>`
}
MOM.open=D=>{
 const s=S();G.UI.view='prematch';
 if(D.mom.only==='pens'){const f=s.mom.f,m=new G.Match(s.clubs[f.h],s.clubs[f.a],{user:0,neutral:true});MOM.apply(m,D);momEnd(f,m);G.UI.view='pens'}
 G.render()
};
// fyrsta línan í atvikalistanum þegar leikur hefst í miðjum klíðum
MOM.feed=m=>{const D=m.momD;if(!D||!D.mom.min)return null;const a=D.mom.sc,o=(D.mom.off||[0])[0];return {min:D.mom.min===45?46:D.mom.min,head:D.mom.min===45?T('Seinni hálfleikur hefst','The second half begins'):T('Þú tekur við','You take over'),txt:T(`Staðan er ${a[0]}–${a[1]}${o?` og ${11-o} eftir í þínu liði`:''}. Geiri Gjallarhorn er enn að tyggja pylsuna.`,`It is ${a[0]}–${a[1]}${o?` and you have ${11-o} men left`:''}. Geiri Gjallarhorn is still chewing his hot dog.`)}};
{const b=G.prematch;G.prematch=()=>{const s=S();return s&&s.mom?momView():b()}}
{const b=G.postmatch;G.postmatch=()=>{const s=S();return s&&s.mom?momView():b()}}
{const b=G.onContinue;if(b)G.onContinue=()=>{const s=S();if(!s||!s.mom||s.pens)return b();if(s.mom.done){result();return}if(G.liveMatch&&G.liveMatch()){G.returnToMatch();return}if(G.UI.view!=='prematch'){G.UI.view='prematch';G.render();return}const w=document.querySelector('.momGo');if(w)w.click()}}
function result(){
 const s=S(),q=s.mom.done,D=SC.def(s.mom.id),w=!!q.medal,mt=SC.medalText(D),ix=['g','s','b'].indexOf(q.medal);if(document.getElementById('scEnd'))return;
 const score=`${q.a}–${q.b}${q.p?T(`, ${q.p.sc[0]}–${q.p.sc[1]} í vítakeppni`,`, ${q.p.sc[0]}–${q.p.sc[1]} on penalties`):''}`;
 const d=dialog('scEnd','scEnd '+(w?'won m-'+q.medal:'lost'),`<div class="scEndTop">${w?SC.medalSvg(q.medal,132):SC.board(D.led,'big')}</div><div class="scEndB"><h2 id="scEndH">${w?T(`${L(SC.med[q.medal])}!`,`${L(SC.med[q.medal])}!`):T('Ekki í þetta sinn','Not this time')}</h2>
  <p class="scEndN">${esc(L(D.n))}: ${score}</p><p>${esc(w?L(q.medal==='b'&&D.winB||D.win):T('Það má reyna aftur strax. Teið er enn á sínum stað og leikurinn byrjar á sama augnabliki.','You can try again right away. The tea is still where you left it and the match starts at the same moment.'))}</p>
  ${SC.realHtml(D)}${w&&D.cup?`<p class="nsCup">${GT.cupSvg('cup',30)} ${T('Bikarinn er kominn í skápinn þinn.','The trophy is in your cabinet.')}</p>`:''}${w&&ix>0?`<p class="mut">${T('Fyrir gull','For gold')}: ${esc(mt[0])}.</p>`:''}${GT.endHtml(w,D)}
  <div class="row"><button class="pri" data-gt="${w?'gates':'again'}">${w?D.tr?T('Næsta áskorun','Next challenge'):T('Áfram að hliðunum','On to the gates'):T('Reyna aftur','Try again')}</button><button data-gt="${w?'again':'gates'}">${w?T('Spila aftur','Play it again'):T('Velja aðra áskorun','Pick another challenge')}</button></div></div>`,'scEndH');
 d.addEventListener('cancel',e=>{e.preventDefault();leave()})
}
function leave(again){
 const s=S(),id=s&&s.mom&&s.mom.id,nm=s&&s.manager&&s.manager.name,won=s&&s.mom&&s.mom.done&&s.mom.done.medal;const d=document.getElementById('scEnd');if(d)d.remove();
 G.S=null;G.UI.view='home';G.UI.preview=null;G.UI.newState={mode:'sc',tr:(SC.def(id)||{}).tr||'',...(id&&(again||!won)?{sc:id}:{})};if(nm&&nm!==G.t('Manager'))G.UI.newState.name=nm;G.render();window.scrollTo(0,0);if(again)G.startCareer()
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-gt]');if(!el)return;const k=el.dataset.gt;
 if(k==='close'){const d=el.closest('dialog');if(d)d.remove()}else if(k==='leave'||k==='gates')leave();else if(k==='again')leave(true);else if(k==='hold')GT.hold();else if(k==='cab')GT.cabinet();else if(k==='room'){G.UI.view='prematch';G.render()}});
// kortið á ferilsíðunni
function card(){const o=counts(),op=openTo(o),g=GATES[op];return `<section class="card gtCar" id="gtCar"><div class="row sp"><h2>${T('Hliðin','The gates')}</h2><div class="row"><button data-gt="cab">${T('Bikaraskápurinn','Trophy cabinet')}</button><button class="pri" data-gt="hold">${T('Skoða áskoranir','See the challenges')}</button></div></div><p style="margin:0">${g?T(`${op===1?'Eitt hlið er opið':op+' hlið eru opin'} af ${GATES.length}. Fyrir hlið ${g.n} vantar ${esc(GT.needText(g,o))}.`,`${op} of ${GATES.length} gates ${op===1?'is':'are'} open. Gate ${g.n} needs ${esc(GT.needText(g,o))}.`):T('Öll hliðin eru opin.','Every gate is open.')} ${T('Bikarar úr þessum ferli telja með, og ferillinn bíður á meðan þú skoðar.','Trophies from this career count too, and the career waits while you look.')}</p>${g?GT.needHtml(g,o):''}</section>`}
const VOK=['prematch','tactics','match','pens','post','player'];
{const b=G.render;G.render=(...a)=>{
 const s=S(),mom=!!(s&&s.mom);document.body.classList.toggle('mom',mom);
 if(mom&&!VOK.includes(G.UI.view))G.UI.view='prematch';if(!mom)safe(look);if(s&&!mom)G.UI.held=null;
 const r=b(...a);
 safe(()=>{const main=document.getElementById('main'),q=S();if(!main||!q)return;
  if(q.mom){const D=SC.def(q.mom.id);if(G.UI.view==='tactics'&&!main.querySelector('.momBar'))main.insertAdjacentHTML('afterbegin',`<div class="momBar"><button class="pri" data-gt="room">${T('Aftur í klefann','Back to the dressing room')}</button><span>${esc(L(D.n))}: ${esc(L(D.g))}.</span></div>`);const tc=document.querySelector('#topClub .small');if(tc)tc.textContent=T('Stakur leikur','Single match');if(q.mom.done&&!q.pens)result();return}
  if(!q.net&&G.UI.view==='career'&&!main.querySelector('#gtCar')){const c=main.querySelector('#scCar');c?c.insertAdjacentHTML('afterend',card()):main.insertAdjacentHTML('afterbegin',card())}});
 return r}}

{const st=document.createElement('style');st.id='gtcss';st.textContent=`
.cupI{display:block;flex:none}.cupI .cb{fill:#e6b53a;stroke:#7a5408;stroke-width:1.3;stroke-linejoin:round}.cupI .ci{fill:#f4d068;stroke:#7a5408;stroke-width:1}.cupI .ch{fill:none;stroke:#c9962a;stroke-width:3;stroke-linecap:round}.cupI .cs{fill:#3a2c22;stroke:#1d150f;stroke-width:1}.cupI .cl{fill:none;stroke:#fff3c9;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.gtNeed{display:flex;gap:6px 16px;flex-wrap:wrap}.gtNeed span{display:flex;align-items:center;gap:6px;color:var(--mut)}.gtNeed b{font:800 22px/1 var(--disp);font-variant-numeric:tabular-nums}.gtNeed small{font-size:13px}.gtNeed .medal.m-x{opacity:.85}.gtNeed .ok{color:var(--acct)}
.gtNext,.gtOpen{background:var(--soft);border-radius:10px;padding:12px 14px;display:flex;gap:8px 18px;align-items:center;flex-wrap:wrap;justify-content:space-between}
.gtOpen{justify-content:flex-start;gap:16px;background:var(--gs,var(--soft));box-shadow:inset 0 0 0 2px var(--acc)}.gtOpen b{font:900 26px/1.05 var(--disp)}.gtOpen p{margin:2px 0 0}
.gtDoor{position:relative;width:74px;height:74px;background:#0f4a2f;border:4px solid #f3f7f1;border-bottom:0;overflow:hidden;display:grid;place-items:center;flex:none}.gtDoor b{font:900 52px/1 var(--disp);color:#f3f7f1}.gtDoor i{position:absolute;inset:0;background:repeating-linear-gradient(0deg,#7d8b84 0 6px,#5d6a64 6px 8px);animation:gtUp 1.5s .5s cubic-bezier(.5,0,.3,1) both}
@keyframes gtUp{to{transform:translateY(-101%)}}@media (prefers-reduced-motion:reduce){.gtDoor i{animation:none;display:none}}
.gtCab{border:0;padding:0;color:var(--tx);background:var(--panel);border-radius:16px;width:min(920px,calc(100vw - 28px));max-height:calc(100dvh - 28px);overflow:auto}.gtCab::backdrop{background:#000a}
.cabTop{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;padding:20px 26px 14px}.cabTop h2{font-size:38px;font-weight:900}.cabTop p{margin:2px 0 0;color:var(--mut)}.cabTop button{font-size:24px;line-height:1;width:44px;height:44px;padding:0;flex:none}
.cabB{padding:0 26px 24px}.cabB h3{font-size:22px;margin:22px 0 8px}
.cabS{list-style:none;margin:0;padding:0 14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:0 8px;border-radius:8px;background:repeating-linear-gradient(180deg,#163c29 0 138px,#6d4a2b 138px 146px,#3f2917 146px 152px);max-height:470px;overflow:auto}
.cabS li{height:152px;display:flex;flex-direction:column;align-items:center;text-align:center;color:#f3f7f1;padding-top:14px}.cabS li b{font-size:13px;line-height:1.15;margin-top:4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.cabS li span{font-size:12px;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.cabE{height:152px}
.cabM{list-style:none;margin:0;padding:0;display:grid;gap:8px}.cabM li{display:grid;grid-template-columns:30px 1fr;gap:12px;align-items:center}.cabM li>b{font:900 28px/1 var(--disp);text-align:center;color:var(--mut)}.cabM li>div{display:flex;flex-wrap:wrap;gap:6px 9px}
.cabM li.tr{grid-template-columns:minmax(0,1fr);gap:4px;margin-top:8px}.cabM li.tr>b{text-align:left;font-size:19px}
.gtCar{gap:10px}
body.mom #nav,body.mom #continue,body.mom #topDate,body.mom #topMoney,body.mom #topWindow{display:none!important}
body.mom .layout{grid-template-columns:minmax(0,1fr)}
.momV{display:flex;flex-direction:column;gap:16px}body.mom[data-view=prematch] main,body.mom[data-view=post] main{max-width:1500px;margin-inline:auto}
.momTop{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:18px;color:#f3f7f1;padding:26px 24px 24px;border-radius:14px;background:linear-gradient(100deg,color-mix(in srgb,var(--a) 62%,#0b2417) 0 24%,transparent 24.2%),linear-gradient(100deg,transparent 0 76%,color-mix(in srgb,var(--b) 62%,#0b2417) 76.2%),repeating-linear-gradient(90deg,#0f4a2f 0 90px,#125236 90px 180px);border-bottom:6px solid #f3f7f1}
.momT{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}.momT b{font:900 30px/1.02 var(--disp)}.momT .rc{background:#c0343a;color:#fff;font-weight:700;font-size:13.5px;padding:3px 9px;border-radius:3px}
.momS{display:flex;flex-direction:column;align-items:center;gap:4px;font-weight:600;font-size:17px}.momS strong{font:900 118px/.86 var(--disp);font-variant-numeric:tabular-nums;display:flex;gap:16px}.momS i{font-style:normal;opacity:.65}
.momG{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}.momB{gap:12px;display:flex;flex-direction:column}.momB h1{font-size:40px;font-weight:900}.momB p{margin:0;max-width:66ch}.momA{gap:10px;margin-top:6px}.momGo{font:900 24px/1 var(--disp)!important;min-height:52px;padding:8px 22px!important}
.momBar{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:12px}
.momL tr.rcd td:nth-child(2){color:var(--mut);text-decoration:line-through}.momL .rcd i{display:inline-block;width:10px;height:14px;border-radius:2px;background:#d3343b;margin-left:8px;vertical-align:-2px}.momL .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (max-width:1100px){.momG{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.momB{grid-column:1/-1}}
@media (max-width:760px){.momTop{padding:16px 10px;gap:8px}.momT .crest{width:54px;height:54px}.momT b{font-size:19px}.momS strong{font-size:70px;gap:8px}.momS{font-size:14px}.cabB,.cabTop{padding-left:16px;padding-right:16px}}
`;document.head.append(st)}
})(typeof globalThis!=='undefined'?globalThis.G:undefined);
