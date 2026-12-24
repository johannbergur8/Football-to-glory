// firstweek.js — Fyrsta vikan: Hreiðar Hrífa, aðstoðarmaður vallarstjórans (skáldaður; Steinþór vallarstjóri er í officemsg.js), leiðir nýjan þjálfara í gegnum fimm lítil verk.
// Aðeins í nýjum ferlum (merkið s.fw verður til í G.newGame): aldrei í gömlum vistunum né í Vinadeild.
// Bíður þar til spurningunni um erfiðleikastig (difficulty.js) er svarað eða fyrsti dagurinn er liðinn. Má sleppa með einum takka.
// Breytir engu í leiknum sjálfum: engin verðlaun, engin áhrif á úrslit. Val í bréfinu um mávinn kemur aftur sem frétt nokkrum vikum síðar.
(function(G){
'use strict';
if(!G)return;
const S=()=>G.S,is=()=>G.lang==='is',L=o=>o?(is()?G.pair(o.is,o.en):G.pair(o.en,o.is)):'',esc=s=>G.esc(String(s??'')),T=(a,b)=>is()?G.pair(a,b):G.pair(b,a);
const on=()=>{const s=S();return !!(s&&!s.net&&s.user>=0&&s.fw&&!s.fw.off)};

const TASKS=[
 {k:'squad',v:'squad',l:{is:'Skoða hópinn',en:'Look at the squad'},go:{is:'Opna hópinn',en:'Open the squad'},
  h:{is:'Sjáðu hverjir eru í formi og hverjir eru dýrir.',en:'See who is fit and who is expensive.'},
  q:{is:'„Þetta er hópurinn. Smelltu á nafn til að sjá meira. Ég þekki þá alla á takkaförunum, en það dugar víst ekki á leikskýrslu.“',en:'"This is the squad. Tap a name to see more. I know them all by their stud marks, but apparently that is no good on a team sheet."'}},
 {k:'xi',v:'tactics',l:{is:'Velja lið',en:'Pick a team'},go:{is:'Opna taktíktöfluna',en:'Open the tactics board'},
  h:{is:'Besta liðið með einum takka, eða raðaðu eftir eigin höfði.',en:'Best XI with one button, or arrange it yourself.'},
  q:{is:'„Þetta er taktíktaflan. Seglarnir eru ellefu. Sá tólfti er af ísskápnum mínum, ekki setja hann á kantinn.“',en:'"This is the tactics board. There are eleven magnets. The twelfth is off my fridge, do not play it on the wing."'}},
 {k:'msg',v:'home',l:{is:'Svara bréfi',en:'Answer a letter'},go:{is:'Opna bréfið',en:'Open the letter'},
  h:{is:'Hreiðar sendi þér bréf. Sum bréf bíða eftir svari.',en:'Hreiðar sent you a letter. Some letters wait for an answer.'},
  q:{is:'„Bréfið er stutt. Ég skrifa eins og ég slæ: beint og bara einu sinni.“',en:'"It is a short letter. I write the way I mow: in straight lines and only once."'}},
 {k:'train',v:'training',l:{is:'Setja æfingu',en:'Set the training'},go:{is:'Opna æfingar',en:'Open training'},
  h:{is:'Veldu áherslu eða álag.',en:'Choose a focus or an intensity.'},
  q:{is:'„Hér ræður þú hvað er æft. Ég bið bara um eitt: enga spretti í vítateignum. Ég var að klára hann.“',en:'"Here you decide what they train. I only ask one thing: no sprints in the penalty area. I have just finished it."'}},
 {k:'play',v:null,l:{is:'Spila fyrsta leikinn',en:'Play the first match'},go:null,
  h:{is:'Ýttu á Áfram þar til leikdagur kemur.',en:'Press Continue until match day arrives.'},
  q:{is:'„Þá er bara leikurinn eftir. Ég verð úti í horni með hrífuna ef einhver spyr. Það spyr aldrei neinn.“',en:'"Now there is only the match left. I will be in the corner with my rake if anyone asks. Nobody ever asks."'}}
];
const INTRO={is:'„Ég heiti Hreiðar Hrífa og er aðstoðarmaður vallarstjórans. Steinþór talar bara við grasið, svo ég tala við fólkið. Enginn bað mig um það, og einmitt þess vegna geri ég það vel.“',en:'"My name is Hreiðar Hrífa and I am the groundsman\'s assistant. Steinþór only talks to the grass, so I talk to the people. Nobody asked me to, which is exactly why I do it properly."'};
// orð Hreiðars á heimaskjá eftir því hve mörg verk eru búin
const COUNT=[INTRO,
 {is:'„Eitt búið. Ég skrifa það á handarbakið svo við týnum því ekki.“',en:'"One done. I will write it on the back of my hand so we do not lose it."'},
 {is:'„Tvö búin. Þú ratar strax betur en rútubílstjórinn.“',en:'"Two done. You already know your way around better than the bus driver."'},
 {is:'„Þrjú búin. Meira en helmingur. Grasið er farið að treysta þér.“',en:'"Three done. More than half. The grass is starting to trust you."'},
 {is:'„Fjögur búin, eitt eftir. Ég er farinn að greiða yfirvaraskeggið.“',en:'"Four done, one to go. I have started combing my moustache."'}];
const BYE={is:'„Fimm af fimm. Ég hef séð þjálfara endast skemur en málninguna á vítapunktinum, en þú átt möguleika. Kaffið er í tækjageymslunni. Lykillinn er undir hornfánanum.“',en:'"Five out of five. I have seen managers last less time than the paint on the penalty spot, but you have a chance. The coffee is in the tool shed. The key is under the corner flag."'};
const SKIP={is:'Hreiðar: „Allt í lagi. Ég er í tækjageymslunni ef þú þarft mig. Bankaðu tvisvar, annars held ég að það sé mávurinn.“',en:'Hreiðar: "All right. I am in the tool shed if you need me. Knock twice, or I will think it is the seagull."'};
const LETTER={t:{is:'Hreiðar Hrífa: mávurinn á miðjunni',en:'Hreiðar Hrífa: the seagull in the centre circle'},
 b:{is:'Góðan dag.\nÞað situr mávur á miðjupunktinum. Hann hefur verið þar í þrjár vikur og víkur ekki fyrir sláttuvélinni. Formaðurinn er farinn að bjóða honum góðan dag. Hvað á ég að gera við hann?\n\nKveðja,\nHreiðar (völlurinn)',en:'Good day.\nThere is a seagull sitting on the centre spot. It has been there for three weeks and does not move for the mower. The chairman has started saying good morning to it. What should I do with it?\n\nRegards,\nHreiðar (the pitch)'},
 o:[{k:'stay',l:{is:'Leyfa honum að vera',en:'Let it stay'},r:{is:'„Gott. Þá slæ ég í kringum hann. Hann er hvort sem er sá eini sem heldur stöðunni sinni.“',en:'"Good. I will mow around it. It is the only one out there holding its position anyway."'},
   f:{t:{is:'Mávurinn er enn á miðjunni',en:'The seagull is still in the centre circle'},b:{is:'Hann er kominn með hreiður. Hreiðar slær í kringum það í fullkominn hring og segir að miðjuhringurinn hafi aldrei verið nákvæmari. Tvö lið hafa beðið um teikningarnar.',en:'It has built a nest. Hreiðar mows around it in a perfect circle and says the centre circle has never been more accurate. Two clubs have asked for the drawings.'}}},
  {k:'rake',l:{is:'Reka hann burt með hrífunni',en:'Chase it off with the rake'},r:{is:'„Skal gert.“ Tíu mínútum síðar: „Hann er kominn upp á flóðljósin. Hann horfir niður á okkur bæði. Aðallega þig.“',en:'"Will do." Ten minutes later: "It is up on the floodlights now. It is looking down at us both. Mostly at you."'},
   f:{t:{is:'Mávurinn kom aftur með fjölskylduna',en:'The seagull came back with its family'},b:{is:'Hreiðar setti upp skilti: „Aðeins fyrir leikmenn.“ Mávarnir sitja á skiltinu, í stærðarröð. Hreiðar viðurkennir að röðin sé óaðfinnanleg.',en:'Hreiðar put up a sign: "Players only." The seagulls are sitting on the sign, in order of size. Hreiðar admits that the line is flawless.'}}},
  {k:'youth',l:{is:'Skrá hann í unglingastarfið',en:'Sign it up for the youth team'},r:{is:'„Skrifstofan tók við umsókninni. Þau spurðu bara hvort hann væri með leikheimild.“',en:'"The office accepted the form. They only asked if it had been registered to play."'},
   f:{t:{is:'Mávurinn mætti á æfingu',en:'The seagull turned up for training'},b:{is:'Hann kom á réttum tíma, stal nesti og fór snemma heim. Unglingaþjálfarinn hefur séð þetta allt áður, en aldrei úr lofti.',en:'It arrived on time, stole a packed lunch and left early. The youth coach has seen it all before, but never from the air.'}}}]};

// ---------- Upphaf ----------
const baseNew=G.newGame;
if(baseNew)G.newGame=o=>{const s=baseNew(o);if(s){s.fw={d:{},on:0};if(!(o&&o.preview))G.save&&G.save()}return s};
// erfiðleikaspurningin fyrst: þetta byrjar ekki fyrr en henni er svarað (eða dagur er liðinn án svars)
function ready(){
 const s=S(),f=s.fw;if(f.on)return true;
 if(s.difNew){const m=s.inbox.find(x=>x.dif);if(!s.difAsked)return false;if(m&&!m.evDone&&s.day<=s.manager.joined)return false}
 f.on=1;f.day=s.day;f.club=s.user;
 G.inbox({type:'news',action:'ev',fw:1,title:L(LETTER.t),body:L(LETTER.b)});f.mid=s.inbox[0].id;
 return true
}
const done=k=>!!S().fw.d[k],left=()=>TASKS.filter(t=>!done(t.k));
function mark(k){const f=S()&&S().fw;if(!on()||!f.on||f.d[k])return false;f.d[k]=1;if(!left().length)f.end=S().day;return true}
const close=()=>{const f=S().fw;f.off=1};

// ---------- Bréfið ----------
const baseAct=G.evMsgAct;
G.evMsgAct=m=>{
 if(!m||!m.fw)return baseAct?baseAct(m):'';
 if(m.evDone)return `<div class="banner ok" style="margin-top:8px"><b>${G.t('Your decision')}:</b> ${esc(m.evRes||'')}</div>`;
 return `<div style="display:flex;flex-direction:column;gap:6px;margin-top:10px">${LETTER.o.map((o,i)=>`<button data-act="fw:ans:${i}" style="text-align:left;white-space:normal">${esc(L(o.l))}</button>`).join('')}</div>`
};
G.fwLetter=(m,k)=>L(k==='title'?LETTER.t:LETTER.b);
const baseSender=G.dashSender;
if(baseSender)G.dashSender=m=>m&&m.fw?{...baseSender({type:'welcome'}),name:is()?'Hreiðar, á hrífunni':'Hreiðar, on the rake'}:baseSender(m);
// framhaldið: valið skilar sér í frétt um þremur vikum síðar
const baseTick=G.dayTick;
if(baseTick)G.dayTick=()=>{baseTick();const s=S(),f=s&&s.fw;if(!f||s.net||s.user<0)return;
 if(f.ans!=null&&f.due&&s.day>=f.due){delete f.due;const o=LETTER.o[f.ans];if(o&&f.club===s.user)G.inbox({type:'news',title:L(o.f.t),body:L(o.f.b)})}
 if(!f.off&&f.on&&(f.end&&s.day-f.end>14||f.club!==s.user||s.day-f.day>45))f.off=1}; // klárað, nýtt félag eða gleymt: hverfur af sjálfu sér
const baseFinish=G.finishUserMatch;
if(baseFinish)G.finishUserMatch=(f,m)=>{const r=baseFinish(f,m);if(on()&&S().fw.on){mark('play');G.save&&G.save()}return r};
if(typeof document==='undefined')return;

// ---------- Viðmót ----------
const FACE={skin:'#ecbf98',hair:'bald',hairCol:'#f1f1f1',beard:'moustache',glasses:'none',outfit:'coat',outfitCol:'#14532d'};
const face=()=>{try{return `<svg class="fwFace" viewBox="34 13 52 52" aria-hidden="true"><rect x="34" y="13" width="52" height="52" fill="var(--fwb)"/>${G.avatarFigure(FACE,60,146,128)}</svg>`}catch(e){return ''}};
const sig=()=>{const c=S().clubs[S().user];return JSON.stringify([c.formation,c.autoXI?1:0,c.style,(c.lineup||{}).xi,c.roles])};
let xiSig=null;
const skipBtn=()=>`<button class="ghost small" data-act="fw:skip">${T('Sleppa','Skip')}</button>`;
function goBtn(t,pri){return !t||!t.go?'':`<button class="${pri?'pri ':''}small" data-act="fw:go:${t.k}">${esc(L(t.go))} →</button>`}
function homeCard(){
 const n=left(),cur=n[0];
 if(!cur)return `<section class="card fw" id="fwCard" aria-label="${T('Fyrsta vikan','The first week')}"><div class="fwTop">${face()}<div class="fwT"><h2>${T('Fyrsta vikan: búin','The first week: done')}</h2><p>${esc(L(BYE))}</p></div></div><div class="row"><span style="flex:1"></span><button class="pri small" data-act="fw:bye">${T('Takk, Hreiðar','Thanks, Hreiðar')}</button></div></section>`;
 return `<section class="card fw" id="fwCard" aria-label="${T('Fyrsta vikan','The first week')}"><div class="fwTop">${face()}<div class="fwT"><div class="row sp"><h2>${T('Fyrsta vikan','The first week')} <span class="small mut">${TASKS.length-n.length}/${TASKS.length}</span></h2>${skipBtn()}</div>
 <p>${esc(L(cur.k==='play'?cur.q:COUNT[TASKS.length-n.length]))}</p></div></div>
 <ol class="fwList">${TASKS.map(t=>`<li class="${done(t.k)?'ok':t===cur?'cur':''}"><i aria-hidden="true"></i><span><b>${esc(L(t.l))}</b>${done(t.k)?`<span class="sr">${T(' (búið)',' (done)')}</span>`:t===cur?`<small>${esc(L(t.h))}</small>`:''}</span>${t===cur?goBtn(t,true):''}</li>`).join('')}</ol></section>`
}
// á öðrum síðum: ein lína með orðum Hreiðars og næsta skrefi
function strip(t){
 const ok=done(t.k),nx=left()[0];
 const act=ok?(nx?(nx.go?`<span class="small mut fwNx">${T('Næst','Next')}:</span> ${goBtn(nx,true)}`:`<span class="small">${T('Næst','Next')}: <b>${esc(L(nx.l))}</b></span>`):`<button class="pri small" data-act="nav:home">${T('Klára','Finish')} →</button>`)
  :t.k==='xi'?`<button class="pri small" data-act="fw:xi">${T('Liðið er fínt svona','This team is fine')}</button>`:'';
 return `<section class="card fw fwS" id="fwCard" aria-label="${T('Fyrsta vikan','The first week')}"><div class="fwTop">${face()}<div class="fwT"><p>${esc(L(t.q))}</p><div class="row fwA"><span class="fwOk ${ok?'ok':''}"><i aria-hidden="true"></i>${esc(L(t.l))}</span><span class="fwSp" style="flex:1"></span>${act}${skipBtn()}</div></div></div></section>`
}
const baseRender=G.render;
G.render=(...a)=>{
 const r=baseRender(...a);
 try{
  if(!on()||!ready())return r;
  const v=G.UI.view||'home',main=document.getElementById('main');if(!main)return r;
  let ch=false;
  if(v==='squad')ch=mark('squad');
  if(v==='tactics'){const x=sig();if(xiSig===null)xiSig=x;else if(x!==xiSig)ch=mark('xi')||ch}else xiSig=null;
  if(ch)G.save();
  if(main.querySelector('#fwCard'))return r;
  const t=TASKS.find(t=>t.v===v);
  if(v==='home'){if(S().inbox[0]&&S().inbox[0].id===S().fw.mid&&!S().fw.shown){S().fw.shown=1;baseRender(...a);G.save()}document.getElementById('main').insertAdjacentHTML('afterbegin',homeCard())}
  else if(t)main.insertAdjacentHTML('afterbegin',strip(t))
 }catch(e){console.error(e)}
 return r
};
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el||!on())return;const [a,x,y]=el.dataset.act.split(':'),f=S().fw;
 if(a==='train'){if(mark('train')){G.save();G.render()}return}
 if(a==='bestxi'||a==='autoxi'){if(mark('xi')){G.save();G.render()}return}
 if(a!=='fw')return;
 if(x==='skip'){close();G.save();G.toast(L(SKIP));G.render();return}
 if(x==='bye'){close();G.save();G.render();return}
 if(x==='xi'){mark('xi');G.save();G.render();window.scrollTo(0,0);return}
 if(x==='go'){const t=TASKS.find(t=>t.k===y);if(!t)return;
  if(t.k==='msg'){G.UI.view='home';G.UI.msg=f.mid;const m=S().inbox.find(q=>q.id===f.mid);if(!m){mark('msg');G.save()}G.render();const b=document.querySelector('[data-act="fw:ans:0"]');if(b)b.closest('.card').scrollIntoView({block:'center'});return}
  G.UI.view=t.v;G.UI.sel=null;G.closeModal&&G.closeModal();G.render();window.scrollTo(0,0);return}
});
// svarið við bréfinu má gefa líka eftir að vikunni er sleppt
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act^="fw:ans:"]');if(!el)return;const s=S(),f=s&&s.fw,i=+el.dataset.act.split(':')[2],m=f&&s.inbox.find(q=>q.id===f.mid),o=LETTER.o[i];
 if(!m||m.evDone||!o)return;m.evDone=true;m.evRes=L(o.r);m.read=true;f.ans=i;f.due=s.day+20;mark('msg');G.save();G.render()});

if(!document.getElementById('fwcss')){const st=document.createElement('style');st.id='fwcss';st.textContent=`
.fw,:root.dark .fw{--fwb:#e6d49a;border-top:4px solid #d9b650;gap:10px}:root.dark .fw{--fwb:#c9b678}
.fwTop{display:flex;gap:14px;align-items:flex-start}.fwT{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}.fwT p{margin:0;font-size:16.5px;max-width:74ch}
.fwFace{flex:none;width:62px;height:62px;border-radius:14px}
.fwList{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.fwList li{display:flex;gap:9px;align-items:flex-start;flex-wrap:wrap;padding:9px 11px;border-radius:12px;background:var(--soft)}.fwList li>span{flex:1;min-width:0}.fwList li small{display:block;color:var(--mut);font-size:13px;margin-top:2px}
.fwList li.cur{outline:2px solid #d9b650;outline-offset:-2px}.fwList li.ok b{color:var(--mut);font-weight:600}.fwList li button{width:100%}
.fwList i,.fwOk i{flex:none;width:19px;height:19px;border-radius:6px;border:2px solid var(--mut);position:relative;display:inline-block;margin-top:2px}
.fwList li.ok i,.fwOk.ok i{background:var(--acc);border-color:var(--acc)}.fwList li.ok i:after,.fwOk.ok i:after{content:"";position:absolute;left:4.5px;top:.5px;width:4px;height:9px;border:solid #fff;border-width:0 2.5px 2.5px 0;transform:rotate(42deg)}
:root.dark .fwList li.ok i:after,:root.dark .fwOk.ok i:after{border-color:#0c281f}
.fwOk{display:inline-flex;gap:8px;align-items:center;font-weight:700;font-size:14px}.fwOk i{margin:0}.fwS .fwFace{width:52px;height:52px}
.fw .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (max-width:980px){.fwList{grid-template-columns:minmax(0,1fr);gap:4px}.fwList li{padding:7px 10px;flex-wrap:nowrap;align-items:center}.fwList li i{margin:0}.fwList li button{width:auto}}
@media (max-width:760px){.fwT p{font-size:15.5px}.fwFace{width:48px;height:48px}.fwA{gap:6px}.fwA .fwNx,.fwA .fwSp{display:none}.fwA .fwOk{flex:1 0 100%}}
`;document.head.appendChild(st)}
})(typeof globalThis!=='undefined'?globalThis.G:undefined);
