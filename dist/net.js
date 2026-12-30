// ---- Vinadeild: sameiginleg online-deild ----
// Sá sem stofnar deildina („stjórnandi“) keyrir umferðirnar. Hinir velja lið, stilla upp og ýta á „Tilbúinn“.
// Gögn: leagues/{id} (deildin), leagues/{id}/clubs/{cid} (lið og leikmenn), leagues/{id}/members/{uid} (þú),
// leagues/{id}/rounds/{r} (úrslit umferðar).
(G=>{
const t=(s,v)=>G.t(s,v),esc=s=>G.esc(String(s??''));
const NET=G.NET={active:null,ready:false,db:null,user:null,me:null,names:{},leagues:[],status:'loading'};
const hash=s=>{let h=2166136261;for(const ch of String(s))h=Math.imul(h^ch.charCodeAt(0),16777619);return (h>>>0)||1};
const $=s=>document.querySelector(s);

// Tengjast (keyrir í bakgrunni; leikurinn virkar án þess)
G.netInit=async()=>{
 try{
  NET.status='loading';
  // claude.use getur birst aðeins eftir að síðan hleðst: bíða í allt að 15 sek.
  const outside=location.protocol==='file:'||/github\.io$|\.pages\.dev$|localhost|127\.0\.0\.1/.test(location.hostname);
  for(let i=0;i<(outside?4:24)&&!(window.claude&&window.claude.use);i++)await new Promise(r=>setTimeout(r,250));
  if(!(window.claude&&window.claude.use)){NET.status='noclaude';return}
  // Ef enginn er innskráður getur svarið dregist lengi: sýna leiðbeiningar eftir 10 sek. en halda áfram að bíða
  const slow=setTimeout(()=>{if(NET.status==='loading'){NET.status='slow';if(G.UI&&G.UI.view==='net')G.render()}},10000);
  const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);clearTimeout(slow);
  NET.db=db;NET.user=user;
  if(!db){NET.status='nodb';return}
  if(!user){NET.status='nouser';return}
  NET.me=await user.id();if(!NET.me){NET.status='nouser';return}
  NET.mode='claude';goOn();
 }catch(e){NET.status='nodb'}
 finally{
  if(NET.status!=='on'){ // ekki á claude.ai: halda áfram beinni tengingu ef hún var í gangi
   let m=null;try{m=localStorage.getItem('vs2p2pmode')}catch{}
   const q=new URLSearchParams(location.search).get('deild');
   if(q&&G.p2pName())p2p('join',q);else if(m==='host'&&G.p2pName())p2p('host');else if(m&&m.startsWith('join:')&&G.p2pName())p2p('join',m.slice(5));
  }
  if(G.UI&&G.UI.view==='net')G.render()}
};
function goOn(){
 NET.status='on';
 if(NET.unsubL)try{NET.unsubL()}catch{}
 NET.unsubL=NET.db.collection('leagues').onSnapshot(snap=>{NET.leagues=snap.docs.map(d=>({id:d.id,...d.data()}));resolveNames(NET.leagues.flatMap(l=>[l.host,...Object.values(l.clubOwners||{})]));if(G.UI&&G.UI.view==='net')G.render()},()=>{});
}
// ---- Bein tenging á milli tölva (án innskráningar) ----
async function p2p(kind,code){
 if(!G.p2pHost){G.toast(t('Could not connect.'));return}
 NET.p2pBusy=true;NET.p2pErr='';G.UI.view==='net'&&G.render();
 try{
  const onStatus=(s,v)=>{if(s==='peers')NET.p2pPeers=v;if(s==='closed'){NET.status='lost';if(NET.active)G.netLeave();}G.UI.view==='net'&&G.render()};
  const h=kind==='host'?await G.p2pHost(null,onStatus):await G.p2pJoin(code,onStatus);
  if(NET.p2p)NET.p2p.close();NET.p2p=h;NET.db=h.db;NET.user=h.user;NET.me=await h.user.id();NET.mode='p2p';
  try{localStorage.setItem('vs2p2pmode',kind==='host'?'host':'join:'+h.code)}catch{}
  await h.db.doc('names/'+NET.me).set({name:G.p2pName()||t('A friend')});
  goOn();
 }catch(e){NET.p2pErr=kind==='host'?t('Could not start the league on this computer. Check your internet connection and try again.'):t('Could not reach that code. Check the code and that the host has the game open.')}
 NET.p2pBusy=false;if(G.UI.view==='net')G.render()
}
function p2pOff(){try{localStorage.removeItem('vs2p2pmode')}catch{};if(NET.active)G.netLeave();if(NET.p2p)NET.p2p.close();NET.p2p=null;NET.db=null;NET.status='p2p';NET.leagues=[];G.render()}
function p2pCard(){
 const busy=NET.p2pBusy;
 return `<div class="card"><h2>${t('Play directly with friends')}</h2><div class="small mut">${t('No sign-in needed. One of you hosts the league on their computer; the others join with a code. The host needs to have the game open while you play.')}</div>
 <label class="small">${t('Your name')}<input id="p2pName" maxlength="30" value="${esc(G.p2pName())}" placeholder="${t('Manager')}"></label>
 <div class="row"><button class="pri" data-act="nethost" ${busy?'disabled':''}>${t('Host a league on this computer')}</button></div>
 <label class="small">${t('Code from a friend')}<input id="p2pCode" maxlength="8" style="text-transform:uppercase" placeholder="ABC123"></label>
 <div class="row"><button data-act="netjoincode" ${busy?'disabled':''}>${t('Join')}</button></div>
 ${busy?`<div class="small mut">${t('Connecting…')}</div>`:''}${NET.p2pErr?`<div class="banner">${esc(NET.p2pErr)}</div>`:''}</div>`
}
async function resolveNames(ids){
 const u=NET.user;if(!u||!ids.length)return;
 try{const ps=await u.profiles([...new Set(ids)]);for(const id in ps)NET.names[id]=ps[id]&&ps[id].name||'';if(G.UI&&G.UI.view==='net')G.render()}catch{}
}
const nameOf=id=>id===NET.me?t('You'):(NET.names[id]||t('A friend'));

// ---- Stofna deild ----
async function createLeague(name,country,tier){
 const db=NET.db,seed=Math.floor(Math.random()*2e9)+1,career=G.S;
 const W=G.makeMiniWorld({country,tier,seed});
 const lg=W.leagues[0],ref=db.collection('leagues').doc();
 const fixtures=lg.fixtures.map(f=>[f.r,f.h,f.a]),total=Math.max(...fixtures.map(f=>f[0]));
 // lið fyrst, svo deildin sjálf
 for(const c of W.clubs){const players=W.players.filter(p=>p.c===c.id);await db.doc(`leagues/${ref.id}/clubs/${c.id}`).set({club:c,players})}
 await ref.set({name:name||t('Friends league'),country,tier,seed,host:NET.me,round:1,total,season:1,status:'playing',created:Date.now(),
  fixtures,table:lg.table,results:[],clubOwners:{},nClubs:W.clubs.length,leagueName:lg.name,clubNames:W.clubs.map(c=>[c.name,c.short,c.col[0],c.col[1]])});
 return ref.id
}
async function joinLeague(lid,cid){
 const L=NET.leagues.find(l=>l.id===lid);if(!L)return;
 if(Object.values(L.clubOwners||{}).includes(NET.me)&&L.clubOwners[cid]!==NET.me){G.toast(t('You already have a club in this league.'));return}
 if(L.clubOwners&&L.clubOwners[cid]&&L.clubOwners[cid]!==NET.me){G.toast(t('That club is taken.'));return}
 // taka frá liðið: stuttur lás svo tveir geti ekki valið sama lið samtímis
 const lock=await NET.db.doc(`leagues/${lid}/slots/c${cid}`).acquire({holder:NET.me,ttlMs:8000});
 if(!lock.acquired){G.toast(t('That club is taken.'));return}
 const fresh=await NET.db.doc(`leagues/${lid}`).get(),co=(fresh.exists&&fresh.data().clubOwners)||{};
 if(co[cid]&&co[cid]!==NET.me){G.toast(t('That club is taken.'));return}
 await NET.db.doc(`leagues/${lid}/members/${NET.me}`).set({club:cid,ready:0,joined:Date.now()});
 await NET.db.doc(`leagues/${lid}`).update({clubOwners:{[cid]:NET.me}});
 await enter(lid)
}

// Gögn frá öðrum eru aldrei treyst: litir, stöður og leikkerfi eru hreinsuð
const COL=/^#[0-9a-fA-F]{3,8}$/,POS=['GK','DC','DL','DR','DM','MC','ML','MR','AM','ST'];
function clean(c){c.id=+c.id|0;c.col=(Array.isArray(c.col)?c.col:[]).slice(0,2).map(x=>COL.test(x)?x:'#888888');while(c.col.length<2)c.col.push('#ffffff');
 if(c.alt&&Array.isArray(c.alt))c.alt=c.alt.map(x=>COL.test(x)?x:'#888888');
 if(!G.FORMATIONS[c.formation])c.formation=Object.keys(G.FORMATIONS)[0];c.style=+c.style||0;c.name=String(c.name||'');c.short=String(c.short||'').slice(0,4)}
function cleanP(p){p.id=+p.id|0;p.c=+p.c|0;if(!POS.includes(p.pos))p.pos='MC';if(p.pos2&&!String(p.pos2).split('/').every(x=>POS.includes(x)))p.pos2=null;p.n=String(p.n||'');p.nat=String(p.nat||'').replace(/[^a-z]/g,'').slice(0,4)||'isl';
 for(const k in p.a)p.a[k]=+p.a[k]||1;p.age=+p.age||20;p.st=p.st||{apps:0,g:0,as:0,rt:0}}
// ---- Ganga inn í deild: byggja heiminn úr gögnunum og skipta yfir ----
async function loadWorld(lid){
 const db=NET.db,[Ls,clubsS]=await Promise.all([db.doc(`leagues/${lid}`).get(),db.collection(`leagues/${lid}/clubs`).get()]);
 if(!Ls.exists)throw new Error('missing');
 const L={id:lid,...Ls.data()},clubs=[],players=[];
 for(const d of clubsS.docs){const v=d.data();const c=JSON.parse(JSON.stringify(v.club));clean(c);clubs[c.id]=c;for(const p of v.players){const q=JSON.parse(JSON.stringify(p));cleanP(q);players.push(q)}}
 const lg={id:'net',country:L.country,tier:L.tier,name:L.leagueName||L.name,clubs:clubs.map(c=>c.id),season:0,
  fixtures:L.fixtures.map(([r,h,a])=>{const res=(L.results||[]).find(x=>x.r===r&&x.h===h&&x.a===a);return {r,h,a,d:r,hg:res?res.hg:null,ag:res?res.ag:null}}),
  table:JSON.parse(JSON.stringify(L.table))};
 const career=G.S&&G.S.net?G._career:G.S;
 const S={v:2,net:true,seed0:L.seed,day:G.day(2026,4,1),clubs,players,leagues:[lg],inbox:[],bids:[],news:[],history:[],media:[],
  manager:{...(career&&career.manager||{}),name:(career&&career.manager&&career.manager.name)||t('You'),club:-1,trophies:[],seasons:[]},user:-1,nextMsg:1,shop:{},settings:{},_ver:1};
 return {L,S}
}
async function enter(lid){
 if(!NET.db)return;
 try{
  const {L,S}=await loadWorld(lid);
  const mine=await NET.db.doc(`leagues/${lid}/members/${NET.me}`).get();
  if(!G.S||!G.S.net)G._career=G.S;
  G.S=S;G.touch&&G.touch();
  const m=mine.exists?mine.data():null;
  if(m&&(L.clubOwners||{})[m.club]===NET.me){S.user=m.club;const c=S.clubs[m.club];if(c){if(m.formation)c.formation=m.formation;if(m.style!=null)c.style=m.style;if(m.lineup)c.lineup=m.lineup;G.fillLineup(c)}}
  NET.active={lid,L,member:m,unsub:[]};
  // fylgjast með deildinni og meðlimum
  NET.active.unsub.push(NET.db.doc(`leagues/${lid}`).onSnapshot(async s=>{
   if(!s.exists||!NET.active||NET.active.lid!==lid)return;const nl={id:lid,...s.data()};
   const changed=nl.round!==NET.active.L.round||nl.season!==NET.active.L.season;NET.active.L=nl;
   if(changed&&!NET.busy){await refresh();if(nl.lastRound)G.toast(t('Round {n} has been played!',{n:nl.lastRound}))}else if(G.UI.view==='net')G.render()
  },()=>{}));
  NET.active.unsub.push(NET.db.collection(`leagues/${lid}/members`).onSnapshot(s=>{
   if(!NET.active)return;NET.active.members=s.docs.map(d=>({uid:d.id,...d.data()}));
   resolveNames(NET.active.members.map(m=>m.uid));
   if(G.UI.view==='net')G.render();else G.render&&frameOnly();
   autoPlay()
  },()=>{}));
  G.UI.view='net';G.render()
 }catch(e){G.toast(t('Could not open the league.'))}
}
async function refresh(){
 const A=NET.active;if(!A)return;
 const {L,S}=await loadWorld(A.lid);const keep=G.S.user,mine=G.S.clubs[keep];
 S.user=keep;if(keep>=0&&mine&&S.clubs[keep]){const c=S.clubs[keep];c.formation=mine.formation;c.style=mine.style;c.lineup=mine.lineup;G.fillLineup&&(G.S=S,G.fillLineup(c))}
 G.S=S;G.touch&&G.touch();A.L=L;G.render()
}
G.netLeave=()=>{
 const A=NET.active;if(A)for(const u of A.unsub)try{u()}catch{}
 NET.active=null;G.S=G._career||null;G._career=null;if(G.S)G.touch();
 G.UI.view=G.S?'net':'home';G.render()
};
// vista uppstillingu (kallað í stað venjulegrar vistunar þegar þú ert í Vinadeild)
let saveT=null;
G.netSave=()=>{
 const A=NET.active;if(!A||G.S.user<0)return;clearTimeout(saveT);
 saveT=setTimeout(()=>{const c=G.S.clubs[G.S.user];NET.db.doc(`leagues/${A.lid}/members/${NET.me}`).update({lineup:c.lineup,formation:c.formation,style:c.style}).catch(()=>{})},600)
};
async function setReady(on){
 const A=NET.active;if(!A)return;await NET.db.doc(`leagues/${A.lid}/members/${NET.me}`).update({ready:on?A.L.round:0});G.toast(on?t('Ready! Waiting for the others.'):t('Not ready.'))
}
G.netContinue=()=>{const A=NET.active;if(!A)return;const m=(A.members||[]).find(x=>x.uid===NET.me);setReady(!(m&&m.ready===A.L.round));};

// ---- Stjórnandinn ----
const isHost=()=>NET.active&&NET.active.L.host===NET.me;
function frameOnly(){} // aðrir skjáir uppfærast við næstu birtingu
function allReady(){const A=NET.active;const ms=(A.members||[]).filter(m=>Object.values(A.L.clubOwners||{}).includes(m.uid));return ms.length>0&&ms.every(m=>m.ready===A.L.round)}
let autoT=null;
// Hver sem er með leikinn opinn getur keyrt umferðina þegar allir eru tilbúnir; lás tryggir að það gerist bara einu sinni
function autoPlay(){if(!NET.active||NET.busy)return;clearTimeout(autoT);if(allReady()&&NET.active.L.status==='playing')autoT=setTimeout(()=>playRound(false),isHost()?800:2500+Math.random()*2000)}

function sim(S,L,r){
 const lg=S.leagues[0],out=[],human=new Set(Object.keys(L.clubOwners||{}).map(Number));
 for(const f of lg.fixtures.filter(f=>f.r===r&&f.hg==null)){
  const H=S.clubs[f.h],A=S.clubs[f.a];
  for(const c of [H,A]){if(human.has(c.id))G.fillLineup(c);else G.autoLineup(c)}
  G.seedRng(hash(L.seed+':'+L.season+':'+r+':'+f.h+':'+f.a));
  const m=new G.Match(H,A,{user:-1});m.autoUser=true;m.simulate();
  const [hg,ag]=m.score;G.applyResult(lg,f,hg,ag);
  for(const o of m.p){const p=o.pl;if(o.mins<1)continue;p.st.apps++;p.st.g+=o.g;p.st.as+=o.as;p.st.rt+=m.rate(o);p.cond=Math.round(G.clamp(o.e,30,100));
   if(o.injured&&G.makeInjury)G.makeInjury(p);if(o.sentOff)p.ban=o.yc>=2?1:G.ri(1,3)}
  for(const c of [H,A])for(const p of G.squad(c.id))if(p.ban>0&&!m.p.some(o=>o.pl===p)){p.ban--}
  const name=id=>{const p=S.players.find(x=>x.id===id);return p?p.n:''};
  const ev=m.events.filter(e=>e.type==='goal'||(e.type==='card'&&e.card==='red')).map(e=>({type:e.type,min:e.min,t:e.t,by:name(e.by),card:e.card||null}));
  const best=[0,1].map(tt=>m.ratings(tt).sort((a,b)=>b.r-a.r)[0]).filter(Boolean).sort((a,b)=>b.r-a.r)[0];
  out.push({h:f.h,a:f.a,hg,ag,ev,st:[0,1].map(tt=>({sh:m.st[tt].shots,ot:m.st[tt].ot,xg:+m.st[tt].xg.toFixed(2)})),motm:best?best.name+' ('+best.r+')':''})
 }
 // á milli umferða: endurheimt og meiðsli styttast
 for(const p of S.players){p.cond=Math.min(100,(p.cond||80)+30);if(p.inj>0){p.inj=Math.max(0,p.inj-7);if(!p.inj)p.injName=null}}
 return out
}
async function playRound(force){
 const A=NET.active;if(!A||NET.busy)return;
 if(force&&!isHost())return;
 if(!force&&!allReady())return;
 NET.busy=true;
 try{
  const lock=await NET.db.doc(`leagues/${A.lid}/slots/run`).acquire({holder:NET.me,ttlMs:90000});
  if(!lock.acquired){NET.busy=false;return}
  const {L,S}=await loadWorld(A.lid);
  if(L.round!==A.L.round||L.status!=='playing'){NET.busy=false;await refresh();return}
  G.toast(t('Playing the round…'));const mem=(await NET.db.collection(`leagues/${A.lid}/members`).get()).docs.map(d=>({uid:d.id,...d.data()}));
  const prev=G.S;G.S=S;G.touch&&G.touch();
  for(const m of mem){const c=S.clubs[m.club];if(!c||L.clubOwners[m.club]!==m.uid)continue;if(m.formation)c.formation=m.formation;if(m.style!=null)c.style=m.style;if(m.lineup)c.lineup=m.lineup}
  const r=L.round,res=sim(S,L,r);
  const db=NET.db;
  for(const c of S.clubs){const players=S.players.filter(p=>p.c===c.id);await db.doc(`leagues/${A.lid}/clubs/${c.id}`).set({club:c,players})}
  await db.doc(`leagues/${A.lid}/rounds/${L.season}-${r}`).set({r,season:L.season,matches:res,at:Date.now()});
  const results=[...(L.results||[]),...res.map(x=>({r,h:x.h,a:x.a,hg:x.hg,ag:x.ag}))];
  const done=r>=L.total;
  await db.doc(`leagues/${A.lid}`).update({round:r+1,results,table:S.leagues[0].table,status:done?'done':'playing',lastRound:r});
  G.S=prev;
 }catch(e){G.toast(t('Could not play the round.'))}
 NET.busy=false;await refresh()
}
async function newSeason(){
 const A=NET.active;if(!isHost())return;NET.busy=true;
 try{
  const {L,S}=await loadWorld(A.lid);const prev=G.S;G.S=S;
  const lg=S.leagues[0];G.seedRng(hash(L.seed+':season:'+(L.season+1)));
  for(const p of S.players){p.age++;p.st={apps:0,g:0,as:0,rt:0};p.inj=0;p.ban=0;p.cond=100}
  for(const id of lg.clubs)lg.table[id]={p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0,form:''};
  G.makeFixtures(lg,2027);const fixtures=lg.fixtures.map(f=>[f.r,f.h,f.a]);
  for(const c of S.clubs){const players=S.players.filter(p=>p.c===c.id);await NET.db.doc(`leagues/${A.lid}/clubs/${c.id}`).set({club:c,players})}
  const champs=[...(L.champions||[]),{season:L.season,club:G.standings({...lg,table:L.table})[0].id}];
  await NET.db.doc(`leagues/${A.lid}`).update({season:L.season+1,round:1,fixtures,table:lg.table,results:[],status:'playing',champions:champs});
  G.S=prev
 }catch(e){G.toast(t('Could not start a new season.'))}
 NET.busy=false;await refresh()
}

// ---- Skjáir ----
function lobby(){
 const st=NET.status;
 const back=G.S?'':`<button data-act="netback">${t('Back')}</button>`;
 if(st==='loading')return `<div class="card"><div class="row sp"><h2>${t('Friends league')}</h2>${back}</div><div class="small mut">${t('Connecting…')}</div></div>`;
 if(st!=='on'&&(st==='noclaude'||st==='p2p'||st==='lost'||NET.p2pBusy||NET.p2pErr||st==='nodb'||st==='nouser'||st==='slow'))return `<div class="grid g2">${p2pCard()}<div class="card"><div class="row sp"><h2>${t('Friends league')}</h2>${back}</div>${st==='slow'?`<p>${t('Still connecting… This usually means you are not signed in to claude.ai in this browser. Sign in (the Sign in button at the top of the page), then reload the page.')}</p>`:''}${st==='lost'?`<div class="banner">${t('The connection to the host was lost. The host needs to have the game open.')}</div>`:''}<p class="small mut">${t('With a claude.ai account you can also play without anyone hosting: open the game through its claude.ai link while signed in.')}</p></div></div>`;
 if(st!=='on'){const why=st==='slow'?t('Still connecting… This usually means you are not signed in to claude.ai in this browser. Sign in (the Sign in button at the top of the page), then reload the page.'):st==='noclaude'?t('This page is not running inside claude.ai (for example a copy on GitHub or a local file). Open the game through its claude.ai link.'):st==='nouser'?t('Could not tell who you are. Make sure you are signed in to claude.ai.'):t('The shared database did not answer. Make sure you are signed in to claude.ai and reload the page. If the page was open before the update, reload it.');
  return `<div class="card"><div class="row sp"><h2>${t('Friends league')}</h2>${back}</div><p>${why}</p>${st==='noclaude'?`<div class="row"><button class="pri" data-act="netclaude">${t('Open the game on claude.ai')}</button></div>`:''}<p class="small mut">${t('To play with friends, the owner of the game shares it with each friend on claude.ai (Share, as a contributor so they can save).')}</p><div class="row"><button class="pri" data-act="netretry">${t('Try again')}</button></div></div>`}
 const mine=NET.leagues.filter(l=>l.host===NET.me||Object.values(l.clubOwners||{}).includes(NET.me));
 const others=NET.leagues.filter(l=>!mine.includes(l));
 const card=l=>{const n=l.nClubs||12,taken=Object.keys(l.clubOwners||{}).length;return `<div class="pcard"><b>${esc(l.name)}</b><div class="small mut">${esc(l.leagueName||'')} · ${t('Season')} ${l.season} · ${t('Round')} ${Math.min(l.round,l.total)}/${l.total} · ${taken}/${n} ${t('managers')}</div>
  <div class="small">${t('Host')}: ${esc(nameOf(l.host))}</div><div class="row"><button class="pri" data-act="netopen:${l.id}">${t('Open')}</button></div></div>`};
 const C=G.COUNTRIES;
 const p2pBar=NET.mode==='p2p'&&NET.p2p?`<div class="banner">${NET.p2p.host?`${t('You are hosting. Code for friends')}: <b style="font-size:1.3em;letter-spacing:.12em">${esc(NET.p2p.code)}</b> · ${t('{n} connected',{n:NET.p2pPeers||0})}<div class="small">${t('Keep the game open while you play.')}</div>`:`${t('Connected to code')} <b>${esc(NET.p2p.code)}</b>`} <button class="small" data-act="netcopy">${t('Copy invite link')}</button> <button class="small ghost" data-act="netoff">${t('Disconnect')}</button></div>`:'';
 return `${p2pBar}<div class="grid g2"><div class="card"><div class="row sp"><h2>${t('Friends league')}</h2>${G.S?'':`<button data-act="netback">${t('Back')}</button>`}</div><div class="small mut">${t('Everyone manages a club in the same league. The round is played as soon as everyone has pressed Ready.')}</div>
 <h3>${t('Your leagues')}</h3><div class="press">${mine.map(card).join('')||`<div class="empty">${t('None yet.')}</div>`}</div>
 <h3>${t('Other leagues')}</h3><div class="press">${others.map(card).join('')||`<div class="empty">${t('None yet.')}</div>`}</div></div>
 <div class="card"><h2>${t('Create a league')}</h2>
 <label class="small">${t('Name')}<input id="netName" placeholder="${t('Friends league')}"></label>
 <label class="small">${t('League')}<select id="netLg">${C.flatMap(c=>c.tiers.map((x,i)=>`<option value="${c.id}:${i}" ${c.id==='isl'&&i===0?'selected':''}>${esc(t(c.name))} · ${esc(x.name)} (${x.teams})</option>`)).join('')}</select></label>
 <div class="row"><button class="pri" data-act="netcreate">${t('Create')}</button></div>
 <div class="small mut">${t('Your career is not affected. You can switch between your career and the friends league at any time.')}</div></div></div>`
}
function room(){
 const A=NET.active,L=A.L,S=G.S,lg=S.leagues[0],owners=L.clubOwners||{},myClub=S.user;
 const members=A.members||[],me=members.find(m=>m.uid===NET.me),ready=me&&me.ready===L.round;
 const nameClub=id=>S.clubs[id]?S.clubs[id].name:'';
 if(myClub<0||owners[myClub]==null&&!(me&&me.club===myClub)){
  // velja lið
  return `<div class="card"><div class="row sp"><h2>${esc(L.name)}</h2><button data-act="netleave">${G._career?t('Back to my career'):t('Back')}</button></div><h3>${t('Choose your club')}</h3>
  <table>${lg.clubs.map(id=>{const c=S.clubs[id],o=owners[id];return `<tr><td>${G.crest(c,26)} <b>${esc(c.name)}</b></td><td class="n">${Math.round(G.clubStrength(id))}</td><td class="small">${o?esc(nameOf(o)):''}</td><td>${o?'':`<button class="pri small" data-act="netjoin:${A.lid}:${id}">${t('Choose')}</button>`}</td></tr>`}).join('')}</table></div>`
 }
 const nextF=lg.fixtures.filter(f=>f.r===L.round&&(f.h===myClub||f.a===myClub))[0];
 const humans=Object.entries(owners).map(([cid,uid])=>{const m=members.find(x=>x.uid===uid);return `<tr><td>${G.crest(S.clubs[cid],22)} ${esc(nameClub(+cid))}</td><td>${esc(nameOf(uid))}${uid===L.host?' ·'+t('host'):''}</td><td>${m&&m.ready===L.round?`<span class="pos MF">${t('Ready')}</span>`:`<span class="mut small">${t('Not ready')}</span>`}</td></tr>`}).join('');
 const rows=G.standings(lg);
 const last=(L.results||[]).filter(x=>x.r===L.lastRound);
 const host=isHost();
 return `${NET.mode==='p2p'&&NET.p2p&&NET.p2p.host?`<div class="banner">${t('You are hosting. Code for friends')}: <b style="letter-spacing:.12em">${esc(NET.p2p.code)}</b> · ${t('{n} connected',{n:NET.p2pPeers||0})} · ${t('Keep the game open while you play.')}</div>`:''}<div class="grid g2"><div style="display:flex;flex-direction:column;gap:16px"><div class="card"><div class="row sp"><div><div class="k">${esc(lg.name)} · ${t('Season')} ${L.season}</div><h2>${esc(L.name)}</h2></div><button data-act="netleave">${G._career?t('Back to my career'):t('Back')}</button></div>
 ${L.status==='done'?`<div class="banner">${t('The season is over! Champions')}: <b>${esc(nameClub(rows[0].id))}</b></div>`:`<div class="k">${t('Round')} ${L.round}/${L.total}</div>`}
 ${nextF&&L.status!=='done'?`<div class="row sp"><div class="row">${G.crest(S.clubs[nextF.h],34)}<b>${esc(nameClub(nextF.h))}</b></div><span class="mut">${t('vs')}</span><div class="row"><b>${esc(nameClub(nextF.a))}</b>${G.crest(S.clubs[nextF.a],34)}</div></div>`:''}
 ${L.status!=='done'?`<div class="row"><button class="${ready?'':'pri'}" data-act="netready">${ready?t('Not ready'):t('Ready')}</button><button data-act="nav:tactics">${t('Tactics')}</button><button data-act="nav:squad">${t('Squad')}</button></div>`:''}
 ${host?`<div class="row">${L.status==='done'?`<button class="pri" data-act="netseason">${t('Start new season')}</button>`:`<button data-act="netplay">${t('Play the round now')}</button>`}</div><div class="small mut">${t('You are the host: you can play the round without waiting, and start a new season.')}</div>`:`<div class="small mut">${t('The round is played as soon as everyone is ready and someone has the game open.')}</div>`}
 <h3>${t('Managers')}</h3><table>${humans}</table>
 <div class="small mut">${NET.mode==='p2p'&&NET.p2p?t('To invite a friend: give them the code {code} (or the invite link). They open Friends league, write the code and choose a free club.',{code:NET.p2p.code}):t('To invite a friend: share the game with them on claude.ai (as a contributor). They open Friends league and choose a free club.')}</div></div>
 ${last.length?`<div class="card"><h3>${t('Round')} ${L.lastRound}</h3><table>${last.map(x=>`<tr class="${x.h===myClub||x.a===myClub?'me':''}"><td class="n">${esc(nameClub(x.h))}</td><td class="n"><b>${x.hg} – ${x.ag}</b></td><td>${esc(nameClub(x.a))}</td></tr>`).join('')}</table><div id="netRound"></div></div>`:''}</div>
 <div class="card"><h3>${t('Table')}</h3><table><tr><th>#</th><th>${t('Club')}</th><th class="n">${t('P')}</th><th class="n">${t('GD')}</th><th class="n">${t('Pts')}</th></tr>${rows.map((r,i)=>`<tr class="${r.id===myClub?'me':''}"><td>${i+1}</td><td>${G.crest(S.clubs[r.id],20)} ${esc(nameClub(r.id))}${owners[r.id]?` <span class="small mut">(${esc(nameOf(owners[r.id]))})</span>`:''}</td><td class="n">${r.p}</td><td class="n">${r.gf-r.ga}</td><td class="n"><b>${r.pts}</b></td></tr>`).join('')}</table>
 ${(L.champions||[]).length?`<h3>${t('Champions')}</h3><div class="small">${L.champions.map(c=>`${t('Season')} ${c.season}: ${esc(nameClub(c.club))}`).join(' · ')}</div>`:''}</div></div>`
}
G.netView=()=>NET.active?room():lobby();
// atburðir í síðustu umferð hjá þér (sótt eftir að skjárinn birtist)
G.netAfterRender=async()=>{
 const A=NET.active;if(!A||!A.L.lastRound)return;const el=$('#netRound');if(!el)return;
 try{const d=await NET.db.doc(`leagues/${A.lid}/rounds/${A.L.season}-${A.L.lastRound}`).get();if(!d.exists)return;const R=d.data(),my=G.S.user;
  const m=R.matches.find(x=>x.h===my||x.a===my);if(!m)return;const S=G.S,cn=id=>S.clubs[id]?S.clubs[id].name:'';
  el.innerHTML=`<div class="k" style="margin-top:8px">${esc(cn(m.h))} ${m.hg} – ${m.ag} ${esc(cn(m.a))}</div><ul class="feed">${m.ev.map(e=>`<li class="${e.type==='goal'?'goal':'red'}">${e.min}′ ${e.type==='goal'?t('GOAL!'):t('Red card')} ${esc(e.by)} · ${esc(cn(e.t?m.a:m.h))}</li>`).join('')}</ul>
  <div class="small mut">${t('Shots')} ${m.st[0].sh}–${m.st[1].sh} · ${t('On target')} ${m.st[0].ot}–${m.st[1].ot} · xG ${m.st[0].xg}–${m.st[1].xg}${m.motm?` · ${t('Player of the match')}: ${esc(m.motm)}`:''}</div>`}catch{}
};
G.netAction=async(a,x,y)=>{
 if(a==='netclaude'){window.open('https://claude.ai/artifact/JpvkR4KuuA74ESo9x1D8n4','_blank','noopener');return}
 if(a==='nethost'||a==='netjoincode'){const nm=(document.querySelector('#p2pName')||{}).value||'';if(!nm.trim()){G.toast(t('Write your name first.'));return}G.p2pName(nm.trim());
  if(a==='nethost')return p2p('host');const c=((document.querySelector('#p2pCode')||{}).value||'').trim();if(!c){G.toast(t('Write the code first.'));return}return p2p('join',c)}
 if(a==='netoff')return p2pOff();
 if(a==='netcopy'){const u=location.origin+location.pathname+'?deild='+encodeURIComponent(NET.p2p.code);try{await navigator.clipboard.writeText(u);G.toast(t('Invite link copied.'))}catch{prompt(t('Invite link'),u)}return}
 if(a==='netretry'){NET.status='loading';G.render();await G.netInit();return}
 if(a==='netlobby'){G.UI.view='net';return G.render()}
 if(a==='netback'){G.UI.view='home';return G.render()}
 if(a==='netopen')return enter(x);
 if(a==='netjoin')return joinLeague(x,+y);
 if(a==='netleave')return G.netLeave();
 if(a==='netready')return G.netContinue();
 if(a==='netplay')return playRound(true);
 if(a==='netseason')return newSeason();
 if(a==='netcreate'){const [c,ti]=($('#netLg').value||'isl:0').split(':');G.toast(t('Creating the league…'));try{const id=await createLeague($('#netName').value,c,+ti);await enter(id)}catch(e){G.toast(t('Could not create the league.'))}}
};
})(globalThis.G=globalThis.G||{});
