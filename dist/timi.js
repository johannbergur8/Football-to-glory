// timi.js — Tíðarandinn: í sögulegum ferlum tala fjölmiðlar, starfsfólk og bréf eins og tækni þess tíma leyfði.
//  • Hlaðvörp, netið, rafskútur og snjalltæki eru til í textum leiksins en ekki í heiminum 1990. Þar til tæknin kemur til
//    sögunnar er orðalaginu skipt út þegar textinn birtist: útvarp, textavarp, fax og símsvarar koma í staðinn.
//  • Sögurnar sjálfar eru geymdar óbreyttar, svo ekkert í vistun, leikjavél eða slembitölum breytist.
//  • Furðufréttir sem eiga aðeins heima á þessum árum bætast í pottinn (G.MORE.odd). Allt frumsamið og allar persónur skáldaðar.
(function(G){
'use strict';
if(!G)return;
// [til og með því sem er á undan þessu ári, það sem stendur, það sem kemur í staðinn]
const R=[
// útvarp í stað hlaðvarps
[2006,'hlaðvarpsstjórnandi, alltaf í stuði','útvarpsmaður, alltaf í stuði'],[2006,'podcast host, permanently excited','radio host, permanently excited'],
[2006,'hlaðvarpsstjórnandi, alltaf í loftinu','útvarpskona, alltaf í loftinu'],[2006,'podcast host, never off air','radio host, never off air'],
[2006,'hlaðvarpsstjórnandi','útvarpsmaður'],[2006,'podcast host','radio host'],
[2006,'Úr hlaðvarpinu','Úr útvarpinu'],[2006,'From the podcast','From the radio'],
[2006,'Sparkvarpið','Sparkútvarpið'],[2006,'The Kickcast','Kick Radio'],
[2006,'vill stofna hlaðvarpið','vill byrja með útvarpsþáttinn'],[2006,'vill stofna hlaðvarp','vill byrja með útvarpsþátt'],
[2006,'wants to start the podcast','wants to start the radio show'],[2006,'wants to start a podcast','wants to start a radio show'],
[2006,'Hann stofnar hlaðvarpið samt','Hann byrjar með þáttinn samt'],[2006,'He starts a podcast anyway','He starts a radio show anyway'],
[2006,'Hlaðvarpið lak leikplaninu','Útvarpsþátturinn lak leikplaninu'],[2006,'The podcast leaked the game plan','The radio show leaked the game plan'],
[2006,'er byrjaður með hlaðvarp um sjálfan sig','er byrjaður með útvarpsþátt um sjálfan sig'],[2006,'has started a podcast about himself','has started a radio show about himself'],
[2006,'hvatningarhlaðvörp á þreföldum hraða','hvatningarsnældur á þreföldum hraða'],[2006,'motivational podcasts at 300% speed','motivational cassettes at triple speed'],
[2006,'Það er hlaðvarp um prjónaskap','Það er snælda um prjónaskap'],[2006,'A knitting podcast','A knitting tape'],
[1998,'Hlustandi sendi okkur póst og segir','Hlustandi sendi okkur bréf og segir'],[1998,'A listener emailed to say','A listener wrote in to say'],
// netið og myndbönd
[2000,/^Á netinu(?=: )/,'Úr textavarpinu'],[2000,/^Online(?=: )/,'From teletext'],[2000,/^Netið logar(?=: )/,'Símalínurnar loga'],[2000,/^The internet reacts(?=: )/,'The phone lines are red hot'],
[2000,/^Vinsælt á netinu(?=: )/,'Rætt í heita pottinum'],[2006,/^Trending(?=: )/,'Talk of the town'],[2000,/^Myndband fer víða(?=: )/,'Spóla gengur manna á milli'],[2006,/^Viral clip(?=: )/,'The tape everyone is borrowing'],
[2008,'The photo goes viral and the fans love it','The photo makes the front page and the fans love it'],[2008,'the letter goes viral and now','the letter is printed in full and now'],
[2003,'Brúðurin setur mynd af því á netið og','Brúðurin sendir mynd af því í blöðin og'],[2003,'The bride posts a photo of it and','The bride sends a photo of it to the papers and'],
[2008,'hefur fengið 80 þúsund áhorf á myndbandavefnum Klippu','var sýnt í fréttatíma og hefur verið tekið upp á áttatíu heimilum'],[2008,'has 80,000 views on the video site Snipz','was shown on the evening news and has been taped in eighty homes'],
[2008,'Myndbandið af því fær milljón áhorf','Upptakan af því er sýnd í jólaþættinum'],[2008,'That clip gets a million views','The tape is shown on the Christmas special'],
[2008,'Myndbandið er komið með 40 þúsund áhorf','Spólan hefur gengið á milli fjörutíu heimila'],[2008,'The video has 40,000 views','The tape has done the rounds of forty living rooms'],
[2003,'Myndbandið er orðið vinsælasta efni félagsins','Spólan er alltaf í útleigu á félagsheimilinu'],[2003,'The clip is now the club\'s most-watched video','The tape is always out on loan from the clubhouse'],
[1998,'í myndbandi á netinu. Í ljós kom að myndbandið','á myndbandsspólu. Í ljós kom að upptakan'],[1998,'after watching a video online. It turned out the clip','after watching a video tape. It turned out the footage'],
[1998,'rifust í heila viku á netinu um','rifust í heila viku á lesendasíðum blaðanna um'],[1998,'argued online for a week about','argued for a week on the letters pages about'],
[1998,'vikulangt vopnahlé á netinu','vikulangt vopnahlé á lesendasíðum blaðanna'],[1998,'agreed a week-long online ceasefire','agreed a week-long ceasefire on the letters pages'],
[1998,'keypti notaðan jeppa á netinu','keypti notaðan jeppa í gegnum smáauglýsingar'],[1998,'bought a second-hand 4x4 online','bought a second-hand 4x4 from the small ads'],
[1998,'notaði ættfræðivef til að sanna','notaði kirkjubækur til að sanna'],[1998,'Using a genealogy website,','Using old parish records,'],
[2006,'skrifaði hún á samfélagsmiðla','skrifaði hún í lesendabréfi'],[2006,'not the hotel," she posted.','not the hotel," she wrote to the paper.'],
[2008,'Samfélagsmiðlastjóri félagsins birti mynd','Ritstjóri leikskrárinnar birti mynd'],[2008,'The club’s social media admin posted a photo','The editor of the match programme printed a photo'],
[2003,'heldur úti aðdáendasíðu um hann. Fylgjendurnir eru fimm','heldur úti aðdáendaklúbbi um hann. Félagarnir eru fimm'],[2003,'runs a fan page about him. It has five followers','runs a fan club for him. It has five members'],
[1998,'eru orðin að jarmi á netinu','eru komin í skopmynd í blaðinu'],[2008,'eru orðin að jarmi á netinu','eru orðin að brandara á netinu'],[2008,'before kick-off are now a meme','before kick-off are now a cartoon in the paper'],
// símar og hópspjall
[2012,'sendi óvart byrjunarliðið í fjölskylduspjallið. Amma hans svaraði','las óvart byrjunarliðið inn á símsvara ömmu sinnar. Hún hringdi til baka'],[2012,'accidentally sent the starting XI to the family group chat. His grandmother replied','accidentally left the starting XI on his grandmother\'s answering machine. She rang back'],
[2003,'með því að sýna dyraverðinum stöðutöfluna í símanum','með því að sýna dyraverðinum stöðutöfluna úr dagblaðinu'],[2003,'by showing the bouncer the league table on his phone','by showing the bouncer the league table cut out of the paper'],
[2012,'sendi óvart taktíkfyrirmæli í hverfishópinn','stakk óvart taktíkfyrirmælum í póstkassa nágrannanna'],[2012,'accidentally sent his tactical instructions to the neighbourhood group chat','accidentally put his tactical instructions through the neighbours\' letterboxes'],
[2012,'hefur tekið yfir fjölskylduhópinn með myndböndum af mistökum hans','hefur tekið yfir fjölskylduboðin með spólum af mistökum hans'],[2012,'has taken over the family group chat with clips of his mistakes','has taken over the family dinners with tapes of his mistakes'],
[2003,'hafa sent skilaboð á hálfan bæinn','hafa lesið inn á símsvara hjá hálfum bænum'],[2012,'has reportedly been sliding into the DMs of half the city','has reportedly left messages on half the city\'s answering machines'],
[2010,'í myndsímtali úr búningsklefanum','í gegnum símann úr búningsklefanum'],[2010,'on a video call from the dressing room','down the phone from the dressing room'],
[2010,'skipti um lykilorð á sjónvarpinu','faldi loftnetið af sjónvarpinu'],[2010,'changed the TV password','hid the TV aerial'],
[2014,'er tengd við netið. Hún pantaði sjálf níutíu kíló af baunum','er með tímastilli. Hann stóð á sér og hún malaði níutíu kíló af baunum'],[2014,'is connected to the internet. Last night it ordered ninety kilos of beans by itself','has a timer. It jammed, and last night it ground ninety kilos of beans'],
// tækni á vellinum
[2018,'mætti á æfingu á rafskútu','mætti á æfingu á skellinöðru'],[2018,'on an e-scooter in a suit','on a moped in a suit'],
[2018,'fyrir að hjóla of hægt á rafskútu','fyrir að aka of hægt á skellinöðru'],[2018,'for riding an e-scooter too slowly','for riding a moped too slowly'],
[2018,'Datt af rafskútu','Datt af skellinöðru'],[2018,'Fell off an electric scooter','Fell off a moped'],
[2012,'til að taka sjálfu með dómaranum','til að fá mynd af sér með dómaranum'],[2012,'to take a selfie with the referee','to have his photo taken with the referee'],
[2014,'Dróni sveimar yfir vellinum','Fjarstýrð flugvél sveimar yfir vellinum'],[2014,'A drone hovers over the pitch','A radio-controlled plane circles over the pitch'],
[2018,'fékk sér kött og skírði hann VAR','fékk sér kött og skírði hann Línuvörð'],[2018,'has got a cat and named it VAR','has got a cat and named it Linesman'],
[2010,'hálfsjálfvirku sláttuvélinni','sláttuvélinni'],[2010,'the semi-autonomous mower','the ride-on mower'],[2010,'hálfsjálfvirka sláttuvélin','sláttuvélin'],[2010,'the robot mower','the mower'],[2010,'Why did the robot mower resign','Why did the lawnmower resign'],
// tölfræði
[2013,'xG-sérfræðingur með þrjár fartölvur','tölfræðingur með þrjár reiknivélar'],[2013,'xG enthusiast with three laptops','statistician with three calculators'],
[2013,/xG upp á [\d.,]+\. Það er ekki heppni/,'Ég taldi skotin á blað. Það er ekki heppni'],[2013,/An xG of [\d.,]+\. That is not luck/,'I counted the shots on paper. That is not luck'],
[2013,'xG segir að þetta hafi verið','Skýrslan mín segir að þetta hafi verið'],[2013,'xG tells you it was fair','My notebook tells you it was fair']];
// furðufréttir sem eiga aðeins við þessi ár: [frá, til (ekki með), mynd, íslenska, enska]
const O=[
[1990,2003,'phone','Úrslitin birtust á rangri síðu í textavarpinu. Hálfur bærinn hélt fram á kvöld að liðið hefði tapað 4–11 í suðvestan hvassviðri.','The result went up on the wrong teletext page. Half the town spent the evening believing the team had lost 4–11 in a south-westerly gale.'],
[1990,2002,'signing','Félagið sendi tilboð í framherja með faxi. Pappírinn kláraðist í miðri upphæð og tilboðinu var tekið áður en nokkur fann nýja rúllu.','The club faxed a bid for a striker. The paper ran out halfway through the figure, and the offer was accepted before anyone found a new roll.'],
[1990,2002,'misc','Aðstoðarþjálfarinn tók óvart matreiðsluþátt upp yfir leik næstu mótherja. Liðsfundurinn stóð í klukkutíma og fjallaði um lambalæri.','The assistant manager accidentally taped a cookery show over the next opponents’ match. The team meeting lasted an hour and was about roast lamb.'],
[1990,2000,'phone','Formaðurinn fékk sér farsíma. Hann vegur jafn mikið og varamarkvörðurinn og það þarf tvo menn til að svara.','The chairman has bought a mobile phone. It weighs as much as the reserve goalkeeper and takes two people to answer.'],
[1990,2000,'phone','Vallarstjórinn las ný skilaboð inn á símsvara félagsins: „Nei, völlurinn er ekki laus. Bíddu eftir píp.“ Enginn hefur þorað að bíða.','The groundsman recorded a new message on the club’s answering machine: "No, the pitch is not free. Wait for the beep." Nobody has dared to wait.'],
[1990,1999,'misc','Allir leikmenn félagsins fengu símboða. Hann pípti hjá öllum ellefu í hálfleik. Það var pítsustaðurinn.','Every player at the club was given a pager. All eleven went off at half-time. It was the pizza place.'],
[1990,2001,'bus','Það er aðeins til ein snælda í liðsrútunni. Bílstjórinn á hana og hún festist árið sem hann fékk prófið.','There is only one cassette on the team bus. It belongs to the driver, and it got stuck the year he passed his test.'],
[1990,1998,'press','Blaðamaður las leikskýrsluna í gegnum símasjálfsala. Myntin kláraðist á 88. mínútu og þess vegna vantar sigurmarkið í blaðið.','A reporter phoned in his match report from a call box. The coins ran out in the 88th minute, which is why the winning goal is missing from the paper.'],
[1990,2004,'misc','Leikskipulagið var teiknað á glæru og sett öfugt á myndvarpann. Vinstri bakvörðurinn lék hægra megin í sjötíu mínútur og enginn kvartaði.','The game plan was drawn on a transparency and put on the overhead projector back to front. The left-back played on the right for seventy minutes and nobody complained.'],
[1996,2004,'misc','Félagið er komið með heimasíðu. Ekki er hægt að hringja í félagið á meðan einhver er að skoða hana.','The club now has a home page. Nobody can phone the club while someone is looking at it.'],
[1996,2003,'misc','Mynd af nýju treyjunni er komin á heimasíðu félagsins. Hún byrjaði að birtast á þriðjudaginn og nú sést niður á ermar.','A picture of the new shirt is on the club’s home page. It started loading on Tuesday and you can now see as far as the sleeves.'],
[1999,2000,'misc','Félagið er tilbúið fyrir aldamótin. Tölvan á skrifstofunni hefur verið tekin úr sambandi og ritarinn stendur vörð um ritvélina.','The club is ready for the year 2000. The office computer has been unplugged and the secretary is guarding the typewriter.'],
[2000,2009,'phone','Leikmaður lærði að senda smáskilaboð með þumlinum. Hann hefur ekki litið upp síðan og hljóp beint á hornfánann.','A player has learned to text with his thumb. He has not looked up since and ran straight into the corner flag.'],
[2003,2010,'misc','Félagið keypti stafræna myndavél. Af 400 myndum frá síðasta leik eru 398 af þumli ljósmyndarans.','The club has bought a digital camera. Of the 400 photos from the last match, 398 are of the photographer’s thumb.']].map(([a,b,pic,is,en])=>({a,b,pic,is,en}));
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
for(const r of R)r.x=r[1] instanceof RegExp?r[1]:new RegExp(esc(r[1]),'g');
const year=()=>G.histY&&G.histY()!=null&&G.sagaSeasonY?G.sagaSeasonY():null;
let cy=null,act=[],any=null;
const setup=y=>{cy=y;act=R.filter(r=>y<r[0]);any=act.length?new RegExp(act.map(r=>r.x.source).join('|')):null;
 const P=G.MORE&&G.MORE.odd;if(P){for(let i=P.length-1;i>=0;i--)if(O.includes(P[i]))P.splice(i,1);if(y!=null)P.push(...O.filter(o=>y>=o.a&&y<o.b))}};
// texti eins og hann hefði verið orðaður árið y
G.eraText=(s,y=year())=>{if(y!==cy)setup(y);if(y==null||!any||!any.test(s))return s;for(const r of act)s=s.replace(r.x,r[2]);return s};
G.eraOdd=O;
// pottur furðufrétta fylgir árinu
for(const k of ['dayTick','continueGame','load','loadData','newGame']){const b=G[k];if(b)G[k]=(...a)=>{const y=year();if(y!==cy)setup(y);const r=b(...a),z=year();if(z!==cy)setup(z);return r}}
if(typeof document==='undefined'||typeof MutationObserver==='undefined')return;
const SKIP=/^(SCRIPT|STYLE|TEXTAREA|INPUT)$/;
const fix=n=>{if(n.nodeType===3){const p=n.parentNode;if(p&&SKIP.test(p.nodeName))return;const a=n.data;if(a.length<6)return;const b=G.eraText(a);if(b!==a)n.data=b;return}
 if(n.nodeType!==1||SKIP.test(n.nodeName))return;const w=document.createTreeWalker(n,4);let t;const l=[];while(t=w.nextNode())l.push(t);for(const q of l)fix(q)};
const start=()=>new MutationObserver(ms=>{const y=year();if(y!==cy)setup(y);if(y==null||!any)return;for(const m of ms){if(m.type==='characterData')fix(m.target);else for(const n of m.addedNodes)fix(n)}}).observe(document.body,{childList:true,subtree:true,characterData:true});
document.body?start():addEventListener('DOMContentLoaded',start);
})(globalThis.G=globalThis.G||{});
