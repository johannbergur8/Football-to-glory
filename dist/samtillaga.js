// samtillaga.js — „Má ég bjóða honum samning?“ Aðstoðarþjálfarinn kemur með tillögu: hverjir, hvað þeir fá á viku og hversu lengi.
// Þú breytir tölunum, samþykkir, prúttar eða segir nei. Hann notar sömu viðræður og þú (G.startTalks, G.offerContract).
// S.samA: 0 = þú semur sjálf(ur), 1 = hann sér um allt og segir frá, 2 = hann spyr fyrst (sjálfgefið í nýjum ferlum).
(function(G){
'use strict';
if(!G||!G.startTalks||!G.dayTick)return;
const S=()=>G.S,is=()=>G.lang==='is',T=(a,b)=>is()?a:b,P=(a,b)=>is()?G.pair(a,b):G.pair(b,a),esc=x=>G.esc(String(x??''));
const ply=id=>S().players.find(p=>p.id===id),SVAR=14,GLUGGI=185;
const R=()=>Object.fromEntries(G.ROLES);
const OR=['','einum','tveimur','þremur','fjórum','fimm','sex','sjö','átta','níu','tíu'];
const nofn=l=>l.length>1?l.slice(0,-1).join(', ')+T(' og ',' and ')+l[l.length-1]:l[0]||'';
// sama reikniregla og í viðræðunum: hvað vill hann fyrir svona langan samning?
const vill=(p,tk,y)=>G.launaR(tk.demand*(p.age>=30?(y>=2?.95:1.05):(y>=4?1.03:1)));
const skref=w=>w<300?10:w<1000?50:w<5000?100:w<20000?500:w<100000?1000:5000;
const mestAr=(p,tk)=>Math.min(tk.maxY||5,p.age>=34?2:p.age>=31?3:5);
const minn=m=>{const s=S();return !!(m&&m.sam&&s&&!s.net&&s.user>=0&&m.sam.c===s.user)};
// er röðin enn opin? (leikmaðurinn gæti verið seldur eða þú búin(n) að semja við hann sjálf(ur))
const opin=(m,r)=>{if(r.st)return false;const p=ply(r.p);if(!p||p.retired)return false;return m.sam.k==='f'?p.c<0:p.c===S().user&&p.ce<=r.ce+30};
const bidur=m=>minn(m)&&!m.evDone&&S().day-m.day<=SVAR&&m.sam.rows.some(r=>opin(m,r));
G.samBidur=bidur;
const opidBref=k=>S().inbox.find(m=>m.action==='samT'&&(!k||m.sam.k===k)&&bidur(m));
const mode=()=>{const s=S();return !s||s.net||s.mom||s.user<0?0:s.samA||0};

// ---------- Tillagan búin til ----------
const rod=(p,f)=>{const s=S(),r=G.startTalks(p,0,!f);if(!r.ok)return null;const tk=r.talks;s.talks=s.talks.filter(t=>t!==tk);const y=Math.min(mestAr(p,tk),Math.max(1,tk.years));return {p:p.id,ce:p.ce,y,w:vill(p,tk,y),on:1,st:0,tk}};
const vilHalda=(p,c,n)=>{if(p.listed)return false;const rk=G.squadRank(p),gk=G.squad(c.id).filter(q=>q.pos==='GK').sort((a,b)=>G.caOf(b)-G.caOf(a)).indexOf(p);return p.age>=34?rk<=11||n<=18:rk<=18||gk>=0&&gk<2||p.age<=21&&p.pot>=c.str||n<=20};
const INN=[['Ég er búinn að hringja í þá og skrifa hjá mér hvað þeir vilja. Lækkaðu tölurnar ef þér finnst ég of gjafmildur. Mér hefur verið sagt það áður, aðallega heima.','I have called them and written down what they want. Lower the numbers if you think I am too generous. I have been told that before, mostly at home.'],
 ['Ég skrifaði þetta á servíettu í sjoppunni en Dagbjört er búin að fara yfir reikninginn. Þú mátt breyta öllu nema servíettunni.','I wrote this on a napkin at the kiosk, but Dagbjört has checked the sums. You may change everything except the napkin.'],
 ['Tölurnar eru það sem þeir biðja um. Ég kann ekki að prútta. Ég borgaði fullt verð fyrir notaðan Yaris.','The numbers are what they are asking for. I cannot haggle. I paid full price for a used Yaris.'],
 ['Segðu bara til og ég hringi. Ég er með símann í hendinni og búinn að æfa mig fyrir framan spegil.','Just say the word and I will call. I have the phone in my hand and have practised in front of a mirror.']];
const MISS=[['Ef enginn semur við þá fara þeir frítt og ég þarf að læra ný nöfn.','If nobody signs them they leave for free, and I have to learn new names.']];
const frestur=()=>T(`Heyri ég ekkert í ${SVAR} daga geng ég frá þessu eins og það stendur hér.`,`If I hear nothing for ${SVAR} days I will go ahead as it stands here.`);
G.samSpyr=()=>{
 const s=S();if(mode()!==2||opidBref('r'))return null;const c=s.clubs[s.user];let n=G.squad(c.id).length;
 const l=G.squad(c.id).filter(p=>!p.loan&&p.ce>s.day&&p.ce-s.day<GLUGGI&&p.samD!==p.ce).sort((a,b)=>G.caOf(b)-G.caOf(a));if(!l.length)return null;
 const rows=[],nei=[],neit=[];let laun=G.clubWages(c.id);
 for(const p of l){
  if((s.talks||[]).some(t=>t.pid===p.id&&t.status==='open'&&t.rounds>0))continue; // þú ert byrjuð/byrjaður að semja við hann
  if(!vilHalda(p,c,n)){nei.push(p.id);n--;continue}
  const r=rod(p);if(!r){neit.push(p.id);continue}
  const nu=laun-p.wage+r.w;if(nu>c.wbud*1.05&&G.squadRank(p)>11)r.on=0;else laun=nu;rows.push(r)}
 // aðeins menn sem hann vill sleppa eða vilja ekki ræða málin: segja frá því einu sinni á samning
 const nyir=nei.filter(id=>ply(id).samN!==ply(id).ce);if(!rows.length&&!nyir.length)return null;
 for(const id of nei)ply(id).samN=ply(id).ce;
 const j=INN[Math.floor(s.day/30)%INN.length],e=ply((rows[0]||{p:nei[0]}).p).ce,dI=G.fmtDate(e,{day:'numeric',month:'long'});
 if(!rows.length){G.inbox({type:'staff',title:P('Samningar sem renna út','Contracts running out'),body:P(`Þessir verða samningslausir ${dI} og ég myndi ekki framlengja við þá: ${nei.map(i=>ply(i).n).join(', ')}. Viljir þú halda þeim er takkinn á leikmannaspjaldinu undir Hópur.`,`These players are out of contract on ${dI} and I would not extend them: ${nei.map(i=>ply(i).n).join(', ')}. If you want to keep them, the button is on the player card under Squad.`)});for(const id of nei)ply(id).samD=ply(id).ce;return null}
 const one=rows.length===1?ply(rows[0].p):null,k=rows.length;
 G.inbox({type:'staff',action:'samT',important:true,sam:{k:'r',c:c.id,rows,nei,neit},
  title:P(one?`Má ég bjóða ${G.nm(one.n,'þgf')} nýjan samning?`:`Má ég bjóða ${OR[k]||k} leikmönnum nýjan samning?`,one?`May I offer ${one.n} a new contract?`:`May I offer ${k} players a new contract?`),
  body:P(`${one?'Samningurinn hans rennur':'Samningarnir þeirra renna'} út ${dI}. ${j[0]}`,`${one?'His contract runs':'Their contracts run'} out on ${dI}. ${j[1]}`)});
 return rows.length};
// samningslaus maður sem myndi bæta liðið: sjaldan, og aldrei ofan í annað samningabréf
G.samSpyrFrjalsir=()=>{
 const s=S();if(mode()!==2||!G.scoutPicks||opidBref()||s.day-(s.manager.joined||0)<21||s.day<(s.samF||0))return null;
 const c=s.clubs[s.user];if(G.squad(c.id).length>=29)return null;
 const q=G.scoutPicks().find(x=>!x.fee&&x.p.c<0&&x.gain>=3&&x.p.samF!==s.user);if(!q)return null;const r=rod(q.p,1);if(!r)return null;
 if(G.clubWages(c.id)+r.w>c.wbud)return null;s.samF=s.day+(G.uppTidni&&G.uppTidni()===0?160:80);q.p.samF=s.user;const p=q.p,g=q.gain,o=q.old,ps=(G.posName?G.posName(q.pos):q.pos);
 const L=G.lang;let a,b;try{G.lang='is';a=G.posName(q.pos).toLowerCase();G.lang='en';b=G.posName(q.pos).toLowerCase()}finally{G.lang=L}
 G.inbox({type:'staff',action:'samT',important:true,sam:{k:'f',c:c.id,rows:[r],nei:[],neit:[]},
  title:P(`Má ég bjóða ${G.nm(p.n,'þgf')} samning?`,`May I offer ${p.n} a contract?`),
  body:P(`Hann er samningslaus, ${p.age} ára (${a}) og líklega ${g} stigum betri en ${G.sn(o.n)}. Hann kostar ekkert nema launin. Ég horfði á hann í gegnum girðinguna og er enn með netfarið á enninu.`,`He is a free agent, aged ${p.age} (${b}), and probably ${g} points better than ${G.sn(o.n)}. He costs nothing but his wages. I watched him through the fence and still have the mesh printed on my forehead.`)});
 return 1};

// ---------- Tilboðin send ----------
// sjalf: hann borgar það sem þarf (þú svaraðir ekki)
const bjoda=(m,r,sjalf)=>{
 const s=S(),p=ply(r.p),c=s.clubs[s.user],n=p.n;s.talks=(s.talks||[]).filter(t=>t.pid!==p.id);const tk=r.tk;s.talks.push(tk);
 if(tk.status!=='open'){s.talks=s.talks.filter(t=>t!==tk);r.st=3;return r.st}
 const id0=s.inbox.length?s.inbox[0].id:0;let w=r.w,q=null;for(let i=0;i<(sjalf?4:1);i++){q=G.offerContract(tk.id,w,r.y,tk.role);if(!q||q.ok||q.done||!q.ask)break;w=q.ask}
 if(q&&q.ok&&q.done){r.st=1;r.w=w;r.e=p.ce;delete p.samD;delete p.samN;if(m.sam.k!=='f')s.inbox=s.inbox.filter(x=>x.id<=id0||x.type!=='news')}
 else if(!q||q.done)r.st=3;
 else if(q.ask){r.o=r.w;r.w=q.ask;r.bk=q.ask}
 else r.vm=q.msg||''; // t.d. launasjóðurinn leyfir þetta ekki
 s.talks=s.talks.filter(t=>t!==tk||tk.status!=='open');return r.st};
const loka=m=>{if(m.sam.rows.some(r=>opin(m,r)))return;m.evDone=1};
G.samSenda=(id,sjalf)=>{const s=S(),m=s.inbox.find(x=>x.id===id);if(!m||!minn(m)||m.evDone)return null;let ja=0,meira=0,nei=0;
 for(const r of m.sam.rows)if(opin(m,r)&&r.on){delete r.vm;const st=bjoda(m,r,sjalf);if(st===1)ja++;else if(st===3)nei++;else meira++}
 loka(m);return {ja,meira,nei}};
G.samHafna=id=>{const m=S().inbox.find(x=>x.id===id);if(!m||!m.sam)return;for(const r of m.sam.rows)if(opin(m,r)){r.st=2;const p=ply(r.p);if(m.sam.k!=='f')p.samD=p.ce}for(const i of m.sam.nei||[]){const p=ply(i);if(p)p.samD=p.ce}m.evDone=1};
// tvær vikur liðnar án svars
const utrunnin=()=>{const s=S();for(const m of s.inbox.slice(0,80)){if(m.action!=='samT'||m.evDone||s.day-m.day<SVAR||!minn(m))continue;
 if(m.sam.k==='f'){m.evDone=1;m.sam.of=1;continue}
 const r=G.samSenda(m.id,true);m.evDone=1;m.sam.sj=1;const nm=m.sam.rows.filter(x=>x.st===1).map(x=>ply(x.p)).filter(Boolean).map(p=>p.n);
 if(r&&nm.length)G.inbox({type:'staff',title:P(`Ég samdi við ${OR[nm.length]?({1:'einn',2:'tvo',3:'þrjá',4:'fjóra'}[nm.length]||OR[nm.length]):nm.length} ${nm.length===1?'leikmann':'leikmenn'}`,`I signed ${nm.length} player${nm.length===1?'':'s'}`),body:P(`Ég heyrði ekkert frá þér svo ég gekk frá þessu: ${nm.join(', ')}.`,`I heard nothing from you, so I went ahead: ${nm.join(', ')}.`)})}};
{const b=G.dayTick;G.dayTick=()=>{b();if(mode()!==2)return;try{utrunnin();const s=S();if(G.ymd(s.day)[2]===1)G.samSpyr();else if(G.weekday(s.day)===2)G.samSpyrFrjalsir()}catch(e){console.error(e)}}}

// ---------- Rofinn: þrír kostir ----------
{const r0=G.samRofi;G.samRofi=v=>{const s=S();if(!s||s.net||s.user<0)return null;v=v===true?1:+v||0;if(v===1)return r0(true);s.samA=v;if(!v)return null;for(const p of G.squad(s.user)){delete p.samN;delete p.samD}return {spurt:G.samSpyr()||0}}}
G.samByrjun=()=>{const s=S();if(s&&!s.net&&s.user>=0)s.samA=2};
if(typeof document==='undefined')return;
const KOST=[[0,'Ég sem','I negotiate'],[2,'Spyr mig fyrst','Asks me first'],[1,'Sér um allt','Handles it all']];
G.samRofaHtml=()=>{const s=S();return !s||s.net||s.mom||s.user<0?'':`<div class="samR" id="samR"><span class="small">${T('Samningar og aðstoðarþjálfarinn','Contracts and the assistant')}</span><span class="samV" role="group">${KOST.map(([v,a,b])=>`<button type="button" class="small" data-sam="rofi:${v}" aria-pressed="${(s.samA||0)===v}">${T(a,b)}</button>`).join('')}</span></div>`};
G.samBtn=()=>mode()||!S()||S().net?'':`<button data-sam="allt">${T('Láta aðstoðarþjálfarann sjá um samningana','Let the assistant handle contracts')}</button>`;

// ---------- Bréfið ----------
const LIK=[[3,'Segir já','Will say yes'],[2,'Líklega já','Probably yes'],[1,'Óvíst','Not sure'],[0,'Varla','Unlikely']];
const lik=(p,r)=>{if(r.vm)return [0,r.vm,r.vm];const a=r.bk&&r.by===r.y?r.bk:vill(p,r.tk,r.y),q=r.w/a;return r.bk&&r.w>=r.bk||q>=1?LIK[0]:q>=.95?LIK[1]:q>=.87?LIK[2]:LIK[3]};
const endir=(p,r,f)=>{try{const s=S();return G.samEndir(p,r.y,s.clubs[s.user],!f)}catch(e){return p.ce}};
const man=d=>G.fmtDate(d,{month:'short',year:'numeric'});
const opnar=new Set();
const linaHtml=(m,r)=>{const p=ply(r.p),f=m.sam.k==='f',id=m.id+'.'+r.p;if(!p)return '';
 const h=`<span class="pos ${G.POS_GROUP[p.pos]}">${p.pos}</span><span class="stN"><b>${esc(p.n)}</b><span class="small mut">${G.caOf(p)} · ${p.age} ${T('ára','yrs')}${f?'':r.st===1?(r.w0!=null?` · ${T('áður','was')} ${G.money(r.w0)}`:''):` · ${T('nú','now')} ${G.money(p.wage)}`}</span></span>`;
 if(r.st||!opin(m,r)){const t=r.st===1?T(`Skrifaði undir: ${G.money(r.w)} á viku til ${man(r.e||p.ce)}.`,`Signed: ${G.money(r.w)} a week until ${man(r.e||p.ce)}.`):r.st===3?T('Sleit viðræðunum. Reynum aftur síðar.','Ended the talks. We can try again later.'):r.st===2?T('Ekkert tilboð sent.','No offer made.'):T('Málið er leyst.','This is settled.');return `<li class="dn" data-st="${r.st||4}">${h}<span class="small stR">${t}</span></li>`}
 const L=lik(p,r),mx=mestAr(p,r.tk),op=opnar.has(id);
 return `<li class="${r.on?'':'off'}"><label class="stC"><input type="checkbox" data-sam="on:${id}" ${r.on?'checked':''} aria-label="${esc(p.n)}"></label>${h}<span class="stV"><b>${G.money(r.w)}</b><span class="small mut">${r.y} ${T('ár',r.y===1?'yr':'yrs')}</span></span>
  <span class="small stL"><span><i data-t="${L[0]}">${esc(T(L[1],L[2]))}</i> · ${T('til','until')} ${man(endir(p,r,f))}${r.bk&&!r.vm?` · ${T('bað um','asked for')} ${G.money(r.bk)}`:''}${r.tk.rc?` · ${T('klásúla','release clause')} ${G.money(r.tk.rc)}`:''}</span><button type="button" class="stE" data-sam="op:${id}" aria-expanded="${op}">${op?T('Loka','Close'):T('Breyta','Change')}</button></span>
  ${op?`<span class="stB"><span class="stp"><button type="button" data-sam="w-:${id}" aria-label="${T('Lækka laun','Lower the wage')}">−</button><b>${G.money(r.w)}</b><button type="button" data-sam="w+:${id}" aria-label="${T('Hækka laun','Raise the wage')}">+</button></span><span class="stp"><button type="button" data-sam="y-:${id}" ${r.y<=1?'disabled':''} aria-label="${T('Stytta','Shorter')}">−</button><b>${r.y} ${T('ár',r.y===1?'yr':'yrs')}</b><button type="button" data-sam="y+:${id}" ${r.y>=mx?'disabled':''} aria-label="${T('Lengja','Longer')}">+</button></span></span>`:''}</li>`};
G.samView=m=>{const s=S();if(!m.sam||!minn(m)&&!m.evDone)return `<div class="small mut">${T('Þessu máli er lokið.','This matter is closed.')}</div>`;
 const c=s.clubs[s.user],b=bidur(m),f=m.sam.k==='f',opn=m.sam.rows.filter(r=>opin(m,r)),on=opn.filter(r=>r.on),nuna=c?G.clubWages(c.id):0,ny=nuna+on.reduce((a,r)=>a+r.w-(f?0:ply(r.p).wage),0),over=c&&ny>c.wbud;
 const nei=(m.sam.nei||[]).map(ply).filter(p=>p&&p.c===s.user&&p.samD!==p.ce),neit=(m.sam.neit||[]).map(ply).filter(p=>p&&p.c===s.user);
 const eftir=S().day-m.day,dagar=SVAR-eftir;
 return `<div class="samT" id="samT" data-m="${m.id}"><ul class="stU">${m.sam.rows.map(r=>linaHtml(m,r)).join('')}</ul>
 ${b?`<p class="small stS ${over?'neg':''}">${T('Laun á viku','Weekly wages')}: ${G.money(nuna)} → <b>${G.money(ny)}</b> · ${T('launasjóður','wage budget')} ${G.money(c.wbud)}${over?`. ${T('Þetta fer yfir.','This goes over.')}`:''}</p>
 <div class="row"><button class="pri" data-sam="ja:${m.id}" ${on.length?'':'disabled'}>${opn.length===1?T('Já, bjóddu honum þetta','Yes, offer him this'):on.length===opn.length?T('Já, bjóddu þeim þetta','Yes, offer them this'):on.length===1?T('Já, bjóddu þessum eina','Yes, offer this one'):T(`Já, bjóddu þessum ${OR[on.length]||on.length}`,`Yes, offer these ${on.length}`)}</button><button data-sam="prutt:${m.id}" ${on.length?'':'disabled'}>${T('Prúttaðu aðeins','Haggle a little')}</button><button data-sam="nei:${m.id}">${T('Nei takk','No thanks')}</button></div>
 <p class="small mut">${f?T(`Þú hefur ${dagar} daga til að ákveða þig.`,`You have ${dagar} days to decide.`):frestur()}</p>`:m.sam.of?`<p class="small mut">${T('Tíminn rann út. Ekkert tilboð var sent.','Time ran out. No offer was made.')}</p>`:''}
 ${b&&nei.length?`<details class="stD"><summary>${T(`Þessum myndi ég sleppa (${nei.length})`,`I would let these go (${nei.length})`)}</summary><ul>${nei.map(p=>`<li><span class="pos ${G.POS_GROUP[p.pos]}">${p.pos}</span><span class="stN"><b>${esc(p.n)}</b><span class="small mut">${G.caOf(p)} · ${p.age} ${T('ára','yrs')} · ${G.money(p.wage)}</span></span><button class="small" data-sam="baeta:${m.id}.${p.id}">${T('Bjóða samt','Offer anyway')}</button></li>`).join('')}</ul></details>`:''}
 ${b&&neit.length?`<p class="small mut">${T('Vilja ekki ræða málin að sinni','Do not want to talk for now')}: ${esc(neit.map(p=>p.n).join(', '))}.</p>`:''}
 ${b&&!f?`<p class="small stF"><button type="button" class="ghost small" data-sam="allt1">${T('Sjáðu bara alveg um þetta framvegis','Just handle this yourself from now on')}</button></p>`:''}</div>`};
const teikna=m=>{const e=document.getElementById('samT');if(e&&+e.dataset.m===m.id){const d=e.querySelector('details'),o=d&&d.open;e.outerHTML=G.samView(m);const n=document.querySelector('#samT details');if(n&&o)n.open=true}else G.render()};
const SVOR={ja:[['Þeir sögðu já. Ég skal alveg viðurkenna að mér var létt.','They said yes. I do not mind admitting I was relieved.'],['Allt undirritað. Penninn er kominn aftur til Dagbjartar.','All signed. The pen is back with Dagbjört.'],['Komið. Ég tók í höndina á öllum, sumum tvisvar.','Done. I shook everybody’s hand, some of them twice.'],['Frágengið. Einn bað um að fá að lesa samninginn fyrst. Það tók á.','Sorted. One of them asked to read the contract first. That was tense.'],['Búið. Dagbjört stimplaði allt og svo skrifborðið óvart líka.','Finished. Dagbjört stamped everything, and then the desk by accident.'],['Samþykkt. Það var kaffi og enginn hellti niður. Ég tel það sigur.','Agreed. There was coffee and nobody spilled any. I call that a win.'],['Undirskriftirnar eru komnar. Ein þeirra er læsileg.','The signatures are in. One of them is legible.']]};
const kveikja=v=>{const r=G.samRofi(v);G.save();G.render();G.toast(v===1?r&&r.ja?T(`Aðstoðarþjálfarinn sér um þetta og samdi strax við ${r.ja}.`,`The assistant will handle this and signed ${r.ja} right away.`):T('Aðstoðarþjálfarinn sér um samningana.','The assistant will handle contracts.'):v===2?r&&r.spurt?T('Aðstoðarþjálfarinn sendi þér tillögu í pósthólfið.','The assistant has sent a proposal to your inbox.'):T('Aðstoðarþjálfarinn spyr þig áður en hann býður samning.','The assistant will ask you before offering a contract.'):T('Þú sérð sjálf(ur) um samningana.','You handle the contracts yourself.'))};
document.addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('[data-sam]');if(!x||x.disabled||x.tagName==='INPUT')return;const [a,q='']=x.dataset.sam.split(':');
 if(a==='allt'){kveikja(2);return}if(a==='rofi'){kveikja(+q);return}
 if(a==='allt1'){const m=S().inbox.find(z=>z.id===+x.closest('#samT').dataset.m);if(m)m.evDone=1;kveikja(1);return}
 const [mi,pi]=q.split('.').map(Number),m=S().inbox.find(z=>z.id===mi);if(!m||!bidur(m))return;
 if(a==='ja'){for(const r of m.sam.rows)if(r.w0==null&&ply(r.p))r.w0=ply(r.p).wage;const r=G.samSenda(m.id);G.touch&&G.touch();G.save();G.render();const j=SVOR.ja[S().day%SVOR.ja.length];
  G.toast(r.ja&&!r.meira&&!r.nei?T(j[0],j[1]):[r.ja?T(`${r.ja} já`,`${r.ja} yes`):'',r.meira?T(`${r.meira} ${r.meira===1?'vill':'vilja'} meira`,`${r.meira} want${r.meira===1?'s':''} more`):'',r.nei?T(`${r.nei} ${r.nei===1?'sleit':'slitu'} viðræðum`,`${r.nei} ended the talks`):''].filter(Boolean).join(' · ')+'.');return}
 if(a==='nei'){G.samHafna(m.id);G.save();G.render();G.toast(T('Ekkert tilboð sent. Hann setti símann aftur í vasann.','No offer made. He put the phone back in his pocket.'));return}
 if(a==='prutt'){for(const r of m.sam.rows)if(opin(m,r)&&r.on){const p=ply(r.p),v=r.bk||vill(p,r.tk,r.y);r.w=Math.min(r.w,G.launaR(v*.93))}teikna(m);return}
 const p=ply(pi);if(!p)return;
 if(a==='op'){if(opnar.has(q))opnar.delete(q);else{opnar.clear();opnar.add(q)}teikna(m);const f=document.querySelector(`[data-sam="op:${q}"]`);if(f)f.focus({preventScroll:true});return}
 if(a==='baeta'){const r=rod(p);if(!r){G.toast(T('Hann vill ekki ræða nýjan samning að sinni.','He does not want to discuss a new contract for now.'));return}m.sam.nei=m.sam.nei.filter(i=>i!==pi);m.sam.rows.push(r);teikna(m);return}
 const r=m.sam.rows.find(z=>z.p===pi);if(!r)return;delete r.vm;
 if(a==='w+')r.w+=skref(r.w);if(a==='w-')r.w=Math.max(10,r.w-skref(r.w-1));
 if(a==='y+'||a==='y-'){const g=vill(p,r.tk,r.y),h=r.w/g;r.y=Math.max(1,Math.min(mestAr(p,r.tk),r.y+(a==='y+'?1:-1)));r.w=G.launaR(vill(p,r.tk,r.y)*h);delete r.bk}
 r.on=1;teikna(m);const f=document.querySelector(`[data-sam="${a}:${q}"]`);if(f)f.focus({preventScroll:true})});
document.addEventListener('change',e=>{const x=e.target.closest&&e.target.closest('input[data-sam^="on:"]');if(!x)return;const [mi,pi]=x.dataset.sam.slice(3).split('.').map(Number),m=S().inbox.find(z=>z.id===mi);const r=m&&m.sam.rows.find(z=>z.p===pi);if(!r)return;r.on=x.checked?1:0;teikna(m);const f=document.querySelector(`[data-sam="on:${mi}.${pi}"]`);if(f)f.focus({preventScroll:true})});
})(globalThis.G);
