// pottur.js — Úr heita pottinum: Gvendur (svartsýnn), Didda (kenndi handavinnu og skilur leikkerfi), Mundi (bjartsýnn) og Ægir baðvörður
// ræða síðasta leik. Öll eru þau skálduð. Samtalið ræðst af úrslitunum, og sama samtalið kemur ekki aftur fyrr en hin í flokknum eru búin.
// Textarnir nefna aldrei leikmenn. h:1 = aðeins þegar þau komast á völlinn (íslensk félög); annars horfa þau á leikinn í sjónvarpinu.
(function(G){
'use strict';
if(!G||!G.finishUserMatch||!G.dayTick)return;
const g='Gvendur',d='Didda',m='Mundi',a='Ægir baðvörður',n='';
const P={
first:[[[g,'Hver er þessi {mgr}?','Who is this {mgr}?'],[m,'Nýi stjórinn.','The new manager.'],[g,'Ég er til í að gefa þessu tækifæri.','I am willing to give this a chance.'],[d,'Hve langt?','How long?'],[g,'Hvað er klukkan?','What time is it?']]],
win:[
[[g,'Þeir unnu.','They won.'],[d,'Já.','Yes.'],[g,'Þá hef ég ekkert til að tala um.','Then I have nothing to talk about.'],[m,'Veðrið?','The weather?'],[g,'Það er líka gott. Þetta er hræðilegur dagur.','That is good too. This is a terrible day.']],
[[m,'Ég SAGÐI að við ynnum.','I SAID we would win.'],[d,'Þú sagðir 6–0.','You said 6–0.'],[m,'Ég sagði AÐ VIÐ YNNUM.','I said WE WOULD WIN.'],[d,'Þú segir það líka alltaf um Eurovision.','You always say that about Eurovision too.']],
[[d,'Miðjan stóð loksins rétt.','The midfield finally held its shape.'],[g,'Hvernig veist þú það?','How would you know?'],[d,'Ég kenndi handavinnu í 38 ár. Ég þekki lykkjufall þegar ég sé það.','I taught knitting for 38 years. I know a dropped stitch when I see one.']],
[[g,'Heppni.','Luck.'],[m,'{sc}!','{sc}!'],[g,'Heppni er líka í tölum.','Luck comes in numbers too.']],
[[m,'Eigum við að skála?','Shall we have a toast?'],[d,'Í klórvatni?','In chlorinated water?'],[m,'Ég er búinn að því. Tvisvar. Óvart.','I already have. Twice. By accident.']],
[[g,'Stjórinn brosti í viðtalinu.','The manager smiled in the interview.'],[d,'Er það slæmt?','Is that bad?'],[g,'Fólk sem brosir er ekki að hugsa.','People who smile are not thinking.']],
[[m,'JÁÁÁ!','YEEES!'],[a,'Ekki fagna með handleggjunum. Fólkið í næsta potti er orðið blautt.','No celebrating with your arms. The people in the next tub are getting wet.'],[m,'Þau eru í SUNDI, Ægir.','They are at a SWIMMING POOL.'],[a,'Þau voru komin í úlpurnar.','They had their coats on.']],
[[d,'Ég er með eina athugasemd.','I have one comment.'],[m,'Við unnum!','We won!'],[d,'Eina athugasemd. Hún er fjórar blaðsíður. Ég plastaði hana.','One comment. It is four pages. I laminated it.']],
[[g,'Í mínu ungdæmi unnum við líka.','In my youth we won as well.'],[d,'Varst þú í liðinu?','Were you in the team?'],[g,'Nei. Ég var í ungdæminu.','No. I was in the youth.']],
[[m,'Ég hljóp alla leið heim af gleði.','I ran all the way home with joy.'],[d,'Þú býrð við hliðina á vellinum.','You live next door to the ground.'],[m,'Ég hljóp framhjá. Tvisvar.','I ran past it. Twice.'],{h:1}]],
draw:[
[[m,'Eitt stig er eitt stig.','A point is a point.'],[g,'Og hálfur kaffibolli er hálfur kaffibolli. Hver drakk hinn helminginn?','And half a cup of coffee is half a cup of coffee. Who drank the other half?']],
[[d,'Jafntefli er eins og að fara í sund og blotna bara upp að ökklum.','A draw is like going swimming and only getting your ankles wet.'],[m,'Það heitir fótabað.','That is called a foot bath.'],[d,'Nákvæmlega. Ég borgaði fyrir leik og fékk fótabað.','Exactly. I paid for a match and got a foot bath.']],
[[g,'Hvorki né.','Neither nor.'],[m,'Hvorki hvað?','Neither what?'],[g,'Bara hvorki né. Þetta var þannig leikur.','Just neither nor. It was that kind of match.']],
[[m,'Við hefðum getað unnið.','We could have won.'],[g,'Við hefðum getað tapað.','We could have lost.'],[d,'Og hvorugt gerðist. Þið gætuð báðir orðið sérfræðingar í sjónvarpi.','And neither happened. You could both be television pundits.']],
[[a,'Það eru tíu mínútur í lokun.','We close in ten minutes.'],[g,'Við erum ekki búin að ræða fyrri hálfleik.','We have not discussed the first half yet.'],[a,'Gerðist eitthvað í honum?','Did anything happen in it?'],[g,'Nei. En við erum ekki sammála um það.','No. But we do not agree on that.']],
[[m,'Konan spurði hvernig fór. Ég sagði jafnt.','My wife asked for the score. I said it was a draw.'],[d,'Hvað sagði hún?','What did she say?'],[m,'Að þá hefði ég alveg eins getað slegið garðinn.','That I could have mowed the lawn instead.'],[g,'Hefðirðu slegið hann?','Would you have?'],[m,'Hálfan.','Half of it.']]],
nil:[
[[d,'Ég prjónaði heila ermi yfir þessum leik.','I knitted a whole sleeve during that match.'],[m,'Hvernig kom hún út?','How did it turn out?'],[d,'Betur en leikurinn. Hún endar einhvers staðar.','Better than the match. It ends somewhere.']],
[[g,'Hápunkturinn var þegar mávurinn settist á slána.','The highlight was when the seagull landed on the crossbar.'],[m,'Hann var rangstæður.','It was offside.'],[d,'Hann var samt næst því að skora.','It still came closest to scoring.']],
[[m,'Núll núll.','Nil nil.'],[g,'Ég veit það. Ég vakti yfir því.','I know. I stayed awake for it.'],[d,'Þú hraust, Gvendur.','You were snoring.'],[g,'Ég hraut með opin augun. Af virðingu.','I was snoring with my eyes open. Out of respect.']]],
loss:[
[[g,'Ég er ekki reiður.','I am not angry.'],[d,'Þú ert með sundgleraugun á hvolfi.','Your goggles are upside down.'],[g,'Ég sagði EKKI REIÐUR.','I said NOT ANGRY.']],
[[m,'Við lærum af þessu.','We will learn from this.'],[g,'Þá ættum við að vera útskrifuð fyrir löngu.','Then we should have graduated years ago.']],
[[d,'Vörnin var eins og götóttur ullarsokkur.','The defence was like a wool sock with a hole in it.'],[m,'Er hægt að laga hana?','Can it be mended?'],[d,'Já. En þá þarf að rekja allt upp og byrja á tánni.','Yes. But you have to unravel the lot and start again from the toe.']],
[[m,'Hvað sagði stjórinn eftir leikinn?','What did the manager say afterwards?'],[g,'„Við tökum það jákvæða með okkur.“','"We take the positives with us."'],[d,'Það hefur komist fyrir í einum vasa.','I expect they fitted in one pocket.']],
[[g,'Ég ætla að vera í kafi fram að næsta leik.','I am staying under water until the next match.'],[a,'Það er bannað að vera í kafi í pottinum.','No diving in the tub.'],[g,'Segðu það við vörnina. Hún er búin að vera í kafi síðan í vor.','Tell the defence. They have been under since spring.']],
[[a,'Á ég að lækka hitann?','Shall I turn the heat down?'],[g,'Af hverju?','Why?'],[a,'Það sýður á ykkur.','You are boiling over.']],
[[m,'Getur verið að við séum bara óheppin?','Could it be that we are just unlucky?'],[d,'Einu sinni er óheppni. Tvisvar er mynstur. Þrisvar er prjónauppskrift.','Once is bad luck. Twice is a pattern. Three times is a knitting pattern.']],
[[g,'Barnabarnið spurði hvort ég héldi enn þá með þeim.','My grandchild asked if I still support them.'],[d,'Hvað sagðirðu?','What did you say?'],[g,'Að maður skilar ekki hundinum þótt hann pissi á gólfið.','That you do not return the dog because it peed on the floor.']],
[[m,'Ég fann eina jákvæða hlið.','I found one positive.'],[d,'Hver er hún?','What is it?'],[m,'Það var auðvelt að fá stæði. Líka þegar hálftími var eftir.','Parking was easy. Even with half an hour to go.'],{h:1}],
[[m,'{op} spilaði nú líka vel.','To be fair, {op} played well too.'],[g,'Út úr pottinum.','Out of the tub.']]],
bigloss:[
[[n,'(Enginn segir neitt í ellefu mínútur.)','(Nobody says anything for eleven minutes.)'],[a,'Er allt í lagi hérna?','Is everything all right here?'],[d,'Ekki spyrja.','Do not ask.']],
[[g,'Ég taldi upp að tíu til að róa mig.','I counted to ten to calm down.'],[m,'Og?','And?'],[g,'Þeir skoruðu tvö á meðan.','They scored two while I was counting.']],
[[m,'Hvernig fór? Ég sofnaði í hálfleik.','How did it end? I fell asleep at half time.'],[d,'Farðu aftur að sofa.','Go back to sleep.']],
[[a,'Ég er búinn að setja upp skilti.','I have put up a sign.'],[g,'Hvað stendur á því?','What does it say?'],[a,'„Bannað að ræða síðasta leik. Það eru börn í lauginni.“','"No talking about the last match. There are children in the pool."']],
[[d,'Ég fór í hálfleik.','I left at half time.'],[g,'Ég fór á undan þér.','I left before you.'],[m,'Ég var allan leikinn.','I stayed until the end.'],[n,'(Þau rétta honum handklæði. Enginn segir orð.)','(They hand him a towel. Nobody says a word.)'],{h:1}]],
bigwin:[
[[g,'Ég hef ekkert út á þetta að setja.','I have no complaints about that.'],[n,'(Löng þögn.)','(A long silence.)'],[d,'Á ég að hringja á lækni?','Shall I call a doctor?']],
[[m,'{sc}! {SC}!','{sc}! {SC}!'],[a,'Lækkaðu róminn. Þetta er sundstaður.','Keep it down. This is a swimming pool.'],[m,'{sc}.','{sc}.'],[a,'Takk.','Thank you.'],[n,'(Hann gengur fyrir hornið. Þaðan heyrist: „{SC}!“)','(He walks round the corner. From there you can hear: "{SC}!")']],
[[d,'Ég missti töluna eftir þriðja markið.','I lost count after the third goal.'],[g,'Ég líka. Ég hef ekki þurft að telja svona hátt síðan á þorrablótinu.','So did I. I have not had to count that high since the midwinter feast.']],
[[m,'Eigum við ekki bara að hætta núna? Á toppnum?','Should we not just stop now? At the top?'],[d,'Við erum í {pos}. sæti.','We are in position {pos}.'],[m,'Toppnum OKKAR.','OUR top.'],{pos:1}]],
hot:[
[[g,'{k} í röð. Þetta endar með ósköpum.','{k} in a row. This will end badly.'],[m,'Getum við ekki bara notið þess?','Can we not just enjoy it?'],[g,'Ég ER að njóta þess. Svona lít ég út þegar ég nýt mín.','I AM enjoying it. This is what I look like when I enjoy myself.']],
[[d,'Ég þvæ ekki trefilinn fyrr en við töpum.','I am not washing the scarf until we lose.'],[m,'Við finnum það.','We can tell.'],[d,'{k} sigrar, Mundi. {k}.','{k} wins. {k}.']]],
cold:[
[[m,'Ég er með kenningu.','I have a theory.'],[g,'Ekki aftur.','Not again.'],[m,'Ég fór einu sinni í HÆGRI sturtuna og síðan þá höfum við ekki unnið.','I once used the RIGHT shower, and we have not won since.'],[d,'Farðu þá í vinstri.','Then use the left one.'],[m,'Hún er biluð.','It is broken.'],[g,'Þar kom það.','There we have it.']],
[[g,'Hvenær unnum við síðast?','When did we last win?'],[d,'Ég var með gömlu gleraugun.','I had my old glasses.'],[m,'Ég var með hár.','I had hair.']],
[[d,'Ég sendi {mgr} bréf.','I sent {mgr} a letter.'],[m,'Hvað stóð í því?','What did it say?'],[d,'Teikning að betra leikkerfi. Og uppskrift að lambalæri, ef teikningin dugar ekki.','A drawing of a better formation. And a recipe for leg of lamb, in case the drawing is not enough.']],
[[a,'Það er kominn nýr réttur í afgreiðsluna.','There is a new dish at the counter.'],[g,'Hvað er það?','What is it?'],[a,'Huggunarpylsa. Hún er á tilboði fram að næsta sigri.','The consolation hot dog. It is on offer until the next win.'],[g,'Þá fer afgreiðslan á hausinn.','Then the counter will go bankrupt.']]],
top:[
[[g,'Við erum efst.','We are top.'],[m,'Já!','Yes!'],[g,'Það þýðir að það er bara ein leið.','That means there is only one way to go.'],[d,'Farðu í kalda pottinn, Gvendur.','Go and sit in the cold tub.']],
[[d,'Á ég að hengja stigatöfluna upp í búningsklefanum?','Shall I hang the table up in the changing room?'],[a,'Hún hangir þar. Plöstuð. Í fjórum stærðum.','It is up there already. Laminated. In four sizes.']]],
bottom:[
[[m,'Taflan er eins og þessi pottur.','The table is like this tub.'],[d,'Nú?','How so?'],[m,'Það er hlýjast neðst.','It is warmest at the bottom.'],[g,'Nei. Neðst er niðurfallið.','No. The bottom is where the drain is.']],
[[g,'Ég sneri stigatöflunni á hvolf.','I turned the table upside down.'],[m,'Og?','And?'],[g,'Þá erum við í góðum málum.','Then we are doing fine.']]],
red:[
[[m,'Hvað gerðist þegar við fengum rauða spjaldið?','What happened when we got the red card?'],[g,'Ég sá það ekki. Ég var að skamma dómarann.','I did not see it. I was shouting at the referee.'],[d,'Áður en hann flautaði?','Before he blew the whistle?'],[g,'Ég er fljótari en hann.','I am quicker than he is.']]],
rivwin:[
[[m,'Ég fór með trefilinn í vinnuna í dag.','I wore the scarf to work today.'],[d,'Vinnur þú ekki með stuðningsmanni þeirra?','Do you not work with one of their fans?'],[m,'Jú. Ég fór tvisvar.','Yes. I went in twice.']]],
rivloss:[
[[m,'Ég hringdi mig inn veikan.','I called in sick.'],[g,'Hvað er að þér?','What is wrong with you?'],[m,'Þrír í bókhaldinu. Þeir halda allir með hinum.','Three people in accounts. They all support the other lot.']]]
};
G.POTTUR=P;
const S=()=>G.S,st=()=>{const s=S();return s.pott||(s.pott={last:-99,used:{},n:0})};
// hvaða flokkar passa við síðasta leik, þeir sérstæðustu fremst
function flokkar(){
 const s=S(),L=s.lastMatch;if(!L)return null;const u=L.home===s.user?0:1,my=L.score[u],th=L.score[1-u],df=my-th,c=s.clubs[s.user],lg=G.leagueOf&&G.leagueOf(c),f=[];let pos=0,rd=0,N=99,form='';
 try{const t=G.standings(lg),i=t.findIndex(r=>r.id===s.user);pos=i+1;rd=t[i].p;N=t.length;form=lg.table[s.user].form||''}catch(e){}
 let k=0,w0=0;for(let i=form.length-1;i>=0&&form[i]==='W';i--)k++;for(let i=form.length-1;i>=0&&form[i]!=='W';i--)w0++;
 if(!st().n)f.push('first');if(df>=4)f.push('bigwin');if(df<=-4)f.push('bigloss');
 const riv=G.isRival&&G.isRival(L.home,L.away);if(riv&&df>0)f.push('rivwin');if(riv&&df<0)f.push('rivloss');
 if(df>0&&k>=4)f.push('hot');if(df<=0&&w0>=4)f.push('cold');if(rd>=5&&pos===1&&df>=0)f.push('top');if(rd>=5&&pos===N&&df<=0)f.push('bottom');
 if(df<=0&&(L.events||[]).some(e=>e.type==='card'&&e.card==='red'&&e.t===u))f.push('red');
 if(!my&&!th)f.push('nil');f.push(df>0?'win':df<0?'loss':'draw');
 return {f,pos,k,sc:L.score[0]+'–'+L.score[1],op:s.clubs[u?L.home:L.away].name,isl:c.country==='isl'}}
G.pottVal=()=>{const x=flokkar();if(!x)return null;const q=st();
 for(const [i,key] of x.f.entries()){
  if(i<x.f.length-1&&key!=='first'&&G.rand()<.3)continue; // stundum almennt samtal þótt eitthvað sérstakt hafi gerst
  let L=P[key].map((v,j)=>[v,j]).filter(([v])=>{const o=v.find(r=>!Array.isArray(r))||{};return !(o.h&&!x.isl)&&!(o.pos&&(!x.pos||x.pos===1))});
  const u=q.used[key]||(q.used[key]=[]);let F=L.filter(([,j])=>!u.includes(j));if(!F.length){if(i<x.f.length-1)continue;u.length=0;F=L}
  if(!F.length)continue;const [v,j]=F[Math.floor(G.rand()*F.length)];u.push(j);return {v,x}}
 return null};
const setja=(t,x)=>t.replace(/\{(\w+)\}/g,(z,k)=>k==='mgr'?S().manager.name:k==='SC'?x.sc:x[k]!=null?x[k]:z);
G.pottTexti=(r,l)=>r.v.filter(Array.isArray).map(([w,is,en])=>{const b=setja(l==='is'?is:en,r.x);return w?(l==='en'&&w===a?'Ægir the lifeguard':w)+': '+b:b}).join('\n');
const POTT=[['Úr heita pottinum','From the hot tub'],['Potturinn hefur talað','The hot tub has spoken'],['Fréttir úr 38 gráðum','News from 38 degrees'],['Þing í heita pottinum','Parliament in the hot tub'],['Gvendur, Didda og Mundi','Gvendur, Didda and Mundi'],['Potturinn var fullur í morgun','The hot tub was full this morning'],['Skýrsla úr heita pottinum','A report from the hot tub'],['Rætt í pottinum','Discussed in the hot tub']];
function senda(){
 const s=S(),q=st(),r=G.pottVal();if(!r)return;q.n++;q.last=s.day;
 const ti=POTT[(q.n-1)%POTT.length],bo=l=>(l==='is'?r.x.isl?'':'Þrír Íslendingar fylgjast með félaginu úr heita pottinum í hverfislauginni.\n\n':r.x.isl?'':'Three Icelanders follow the club from the hot tub at their local pool.\n\n')+G.pottTexti(r,l),is=G.lang==='is';
 const first=q.n===1||!r.x.isl&&q.n<2,B=l=>first||r.x.isl?bo(l):G.pottTexti(r,l);
 G.inbox({type:'pott',title:is?G.pair(ti[0],ti[1]):G.pair(ti[1],ti[0]),body:is?G.pair(B('is'),B('en')):G.pair(B('en'),B('is'))})}
{const b=G.finishUserMatch;G.finishUserMatch=(f,m)=>{const r=b(f,m);try{const s=S();if(s&&!s.net&&!s.mom&&s.user>=0&&s.lastMatch){const q=st();if(!q.n||s.day-q.last>=6&&G.rand()<.6)q.due=s.day+1}}catch(e){console.warn('pottur',e)}return r}}
{const b=G.dayTick;G.dayTick=()=>{b();try{const s=S();if(s&&!s.net&&s.user>=0&&s.pott&&s.pott.due&&s.day>=s.pott.due){delete s.pott.due;senda()}}catch(e){console.warn('pottur',e)}}}
})(globalThis.G);
