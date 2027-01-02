// Viðmót: allir skjáir leiksins.
(function(G){
'use strict';
const t=G.t,esc=G.esc,$=s=>document.querySelector(s);
const UI=G.UI={view:'home',msg:null,league:null,search:{pos:'',maxAge:40,minAge:15,maxValue:'',league:'',text:'',free:false,sort:'ca'},tab:'search',sel:null,sq:{sort:'pos',dir:null}};
const S=()=>G.S,me=()=>S().user>=0?S().clubs[S().user]:null;
const player=id=>S().players.find(p=>p.id===id);

// ---- Smáhlutir ----
G.crest=(club,size=34)=>{if(!club)return '';if(G.merki)return G.merki(club,size);const [a,b]=club.col;return `<svg class="crest" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 L36 7 V19 C36 29 29 35 20 38 C11 35 4 29 4 19 V7 Z" fill="${a}" stroke="${b}" stroke-opacity=".5" stroke-width="1.5"/><text x="20" y="24" text-anchor="middle" font-family="BSD,Barlow,sans-serif" font-weight="900" font-size="${club.short.length>2?12:15}" fill="${b}">${esc(club.short)}</text></svg>`};
// aukastöður leikmanns, sterkasta fyrst
const altTag=p=>p.pos2?` <span class="small mut pos2" title="${G.lang==='is'?'Getur líka spilað':'Can also play'}">${G.pos2s(p).join(' ')}</span>`:'';
const posTag=p=>`<span class="pos ${G.POS_GROUP[p.pos]}">${p.pos}</span>`;
// einkunnir á samræmdum 5 þrepa kvarða (1 veikt … 5 frábært); hi/lo halda sér fyrir eldri stíla
const tier=(n,hi=70,lo=45)=>{const z=(n-lo)/Math.max(1,hi-lo);return z>=1.5?5:z>=1?4:z>=0?3:z>=-.6?2:1};
G.rtTier=tier;G.mrTier=r=>r>=8?5:r>=7.2?4:r>=6.4?3:r>=6?2:1;G.atTier=v=>v>=17?5:v>=14?4:v>=10?3:v>=7?2:1;
const rt=(n,hi=70,lo=45)=>`<span class="rt ${n>=hi?'hi':n<lo?'lo':''}" data-t="${tier(n,hi,lo)}">${n}</span>`;
const clubName=id=>id>=0?esc(S().clubs[id].name):t('Free agent');
const rtp=(p,hi,lo)=>{const r=G.rtRange&&G.rtRange(p);if(!r)return rt(G.caOf(p),hi,lo);const c=(r[0]+r[1])/2;return `<span class="rt ${c>=hi?'hi':c<lo?'lo':''}" data-t="${tier(c,hi,lo)}" title="${t('Estimate. Send a scout to know more.')}">${r[0]}–${r[1]}</span>`};
const potText=p=>{if(G.potTxt)return `<span title="${esc(G.potTip(p))}">${G.potTxt(p)}</span>`;if(G.knows&&G.knows(p)<60)return '?';const c=G.caOf(p),gap=p.pot-c;if(p.age>=25)return '—';return gap<3?'—':gap<8?'+':gap<16?'++':'+++'};
const statusTag=p=>p.intl>S().day?`<span class="pos MF">${t('INTL')}</span>`:p.inj?`<span class="pos FW" title="${esc(G.injName(p))}">${t('INJ')} ${Math.ceil(p.inj)}${t('d')}</span>`:p.ban?`<span class="pos FW">${t('BAN')} ${p.ban}</span>`:p.listed?`<span class="pos GK">${t('LIST')}</span>`:'';
const contractLeft=p=>{const d=p.ce-S().day;return d<0?t('At season end'):d<365?Math.round(d/30)+' '+t('mo'):(G.lang==='is'?(d/365).toFixed(1).replace('.',','):(d/365).toFixed(1))+' '+t('yrs')};
function toast(msg){let box=document.getElementById('toasts');if(!box){box=document.createElement('div');box.id='toasts';document.body.append(box)}
 // í síma sést eitt boð í einu (annars hylja þau hálfan skjáinn); hin bíða, mest þrjú
 if(innerWidth<=760&&box.children.length){toastQ=toastQ.filter(x=>x!==msg);if(box.lastChild.textContent!==msg)toastQ.push(msg);if(toastQ.length>3)toastQ.shift();return}
 const el=document.createElement('div');el.className='toast';el.textContent=msg;box.append(el);while(box.children.length>3)box.firstChild.remove();setTimeout(()=>{el.remove();if(toastQ.length)toast(toastQ.shift())},toastQ.length?2000:innerWidth<=760?2700:3600)}
let toastQ=[];
G.toast=toast;

// ---- Litir félagsins: leikurinn tekur lit þíns félags ----
const lum=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return .5;const n=parseInt(m[1],16),f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255)};
G.lum=lum;
G.clubColors=()=>{
 const root=document.documentElement,c=G.S&&G.S.user>=0?G.S.clubs[G.S.user]:null,dark=root.classList.contains('dark');
 // veljum lit félagsins sem sést vel á bakgrunninum (annars varalitinn, annars grænan)
 const ok=h=>{const L=lum(h);return dark?L>.07&&L<.9:L<.45&&L>.015};
 // hvítur litur verður krít (t.d. KR), annars aðallitur, svo varalitur
 const chalk=h=>dark&&lum(h)>.85?'#E6ECE8':h;
 let col=c?(ok(c.col[0])?c.col[0]:dark&&lum(c.col[0])>.85?chalk(c.col[0]):ok(c.col[1])?c.col[1]:dark&&lum(c.col[1])>.85?chalk(c.col[1]):null):null;col=col||(dark?'#3FC28A':'#1B7E4F');if(G.tuneClub)col=G.tuneClub(col,dark);
 root.style.setProperty('--club',col);root.style.setProperty('--clubt',lum(col)>.24?'#13231C':'#fff');root.style.setProperty('--clubs',col+(dark?'40':'26'))
};

// ---- Samantekt tímabilsins ----
const CUP_SVG=(col)=>`<svg class="trophy" viewBox="0 0 120 150" aria-hidden="true"><defs><linearGradient id="tg" x1="0" x2="1"><stop offset="0" stop-color="#b8860b"/><stop offset=".45" stop-color="#ffe082"/><stop offset="1" stop-color="#a87400"/></linearGradient></defs>
 <path d="M30 14h60v26c0 22-12 38-30 42-18-4-30-20-30-42z" fill="url(#tg)"/><path d="M30 22H14c0 18 8 28 20 30M90 22h16c0 18-8 28-20 30" fill="none" stroke="url(#tg)" stroke-width="6"/>
 <rect x="52" y="80" width="16" height="24" fill="url(#tg)"/><rect x="34" y="104" width="52" height="12" rx="3" fill="url(#tg)"/><rect x="26" y="116" width="68" height="20" rx="4" fill="#3b2a10"/><rect x="26" y="118" width="68" height="5" fill="${col}"/></svg>`;
function review(){
 const s=S(),r=s.review;if(!r)return home();
 const c=s.clubs[r.club]||me(),champ=r.rank===1,won=r.trophies&&r.trophies.length;
 const mv=r.move||(r.zone==='up'||r.zone==='down'?r.zone:''),head=champ?t('Champions!'):won?t('Trophy winners!'):mv==='up'?t('Promoted!'):mv==='down'?t('Relegated'):t('Season over'); // zone: umspil annarra liða er stundum eftir en þitt sæti er ráðið
 const verdict=mv==='down'&&r.rank<=r.exp+2?t('Relegation always hurts, but the board knew this would be a hard season.'):r.rank<=r.exp-2?t('The board is delighted. You beat their expectations by a distance.'):r.rank<=r.exp?t('The board is happy. You met their expectations.'):r.rank<=r.exp+2?t('The board expected a little more, but your job is safe.'):t('The board is disappointed. Next season needs to be better.');
 const rows=(r.rows||[]).map((x,i)=>({...x,i})),me_=rows.find(x=>x.id===r.club),show=rows.length<=12?rows.slice():rows.slice(0,6);if(me_&&!show.includes(me_))show.push(me_);if(rows.length>12)for(const x of rows.slice(-3))if(!show.includes(x))show.push(x);
 const aw=r.awards;
 return `<div class="review ${champ||won?'gold':''}">
  <div class="card revHead">${champ||won?CUP_SVG(c.col[0]):''}
   <div><div class="k">${esc(r.league)} · ${esc(r.season)}</div><h1>${head}</h1>
   <p class="revRank"><b>${G.ord(r.rank)}</b> ${t('place of {n}',{n:r.of})} · ${t('The board expected place {exp}.',{exp:r.exp})}</p>${G.vowLine?G.vowLine(r):''}
   ${won?`<p>${r.trophies.map(x=>`<span class="chip gold">${esc(x)}</span>`).join(' ')}</p>`:''}
   <p class="mut">${verdict} ${t('Your reputation is now {rep}/100.',{rep:r.rep})}</p>${G.seasonCard&&!s.net?`<div class="row revDl"><button data-act="shareseason">${G.lang==='is'?'Deila tímabilinu':'Share your season'}</button></div>`:''}</div></div>
  ${(()=>{const po=(s.cups||[]).find(c=>c.kind==='playoff'&&!c.done&&c.alive.includes(r.club));return po?`<div class="banner warn"><b>${t('The season is not over yet!')}</b> ${esc(G.cupName(po))}: ${t('first match on {date}.',{date:G.fmtDate(Math.min(...po.rounds[0].ties.filter(x=>x.h===r.club||x.a===r.club).map(x=>x.d)),{weekday:'long',day:'numeric',month:'long'})})}</div>`:''})()}
  <div class="grid g2">
   <div class="card"><h2>${t('Final table')}</h2><table>${show.map(x=>`<tr class="${x.id===r.club?'me':''}"><td class="n">${x.i+1}</td><td>${G.crest(s.clubs[x.id],18)} ${esc(s.clubs[x.id].name)}</td><td class="n">${x.p??''}</td><td class="n"><b>${x.pts??''}</b></td></tr>`).join('')}</table></div>
   <div class="card"><h2>${t('Season awards')}</h2>${aw?`<ul class="revAw">
    <li><span class="k">${t('Champions')}</span><b>${esc(aw.champ)}</b></li>
    ${aw.poty?`<li><span class="k">${t('Player of the season')}</span><b>${esc(aw.poty.n)}</b> <span class="mut">${esc(aw.poty.club)}, ${G.dec(aw.poty.r,2)}</span></li>`:''}
    ${aw.top?`<li><span class="k">${t('Golden boot')}</span><b>${esc(aw.top.n)}</b> <span class="mut">${esc(aw.top.club)}, ${aw.top.g} ${G.goalsW(aw.top.g)}</span></li>`:''}
    ${aw.young?`<li><span class="k">${t('Young player of the season')}</span><b>${esc(aw.young.n)}</b> <span class="mut">${esc(aw.young.club)}</span></li>`:''}</ul>`:`<p class="mut">${t('Awards are announced when every league in the country has finished.')}</p>`}</div>
  </div>
  <div class="row" style="justify-content:flex-end"><button class="pri" data-act="revdone">${(()=>{const mo=G.ymd(S().day)[1];const s0=S(),left=(s0.cups||[]).some(c=>!c.done&&c.rounds.some(r=>(r.ties||[]).some(x=>(x.h===s0.user||x.a===s0.user)&&x.hg==null)));return left?t('Continue: you still have a cup match to play'):mo>=9||mo<=2?t('On to the winter break'):t('On to the summer break')})()}</button></div></div>`
}
// ---- Rammi ----
const lastWay=()=>{try{return localStorage.vs2last==='q'?'q':'w'}catch(e){return 'w'}};
function frame(){
 const c=me(),s=S();G.clubColors();
 $('#topClub').innerHTML=c?G.crest(c,36)+`<div><span class="mut small">${esc(G.leagueOf(c).name)} · ${(()=>{const rw=G.standings(G.leagueOf(c));return rw.some(r=>r.p>0)?G.ord(rw.findIndex(r=>r.id===c.id)+1)+' '+t('place'):t('Pre-season')})()}</span><b${c.name.length>17?' class="lng"':''}>${esc(c.name)}</b></div>`:`<div><span class="mut small">${t('Football manager')}</span><b>${t('Unemployed')}</b></div>`;
 $('#topDate').textContent=G.fmtDate(s.day);
 $('#topMoney').textContent=c?t('Balance')+' '+G.money(c.bal):'';
 const w=c?G.windowAt(c.country,s.day):null;$('#topWindow').textContent=w?t('Window open'):t('Window closed');$('#topWindow').style.color=w?'var(--acct)':'var(--mut)';
 const unread=G.olesin();
 if(s.net){
  $('#topDate').textContent=t('Friends league');$('#topMoney').textContent='';$('#topWindow').textContent='';
  $('#nav').innerHTML=[['net','Friends league'],['squad','Squad'],['tactics','Tactics'],['league','League']].map(([v,l])=>`<button data-act="nav:${v}" aria-current="${UI.view===v}">${t(l)}</button>`).join('');
  const A=G.NET&&G.NET.active,mm=A&&(A.members||[]).find(m=>m.uid===G.NET.me);$('#continue').hidden=!(A&&s.user>=0&&A.L.status!=='done');$('#continue').textContent=mm&&mm.ready===A.L.round?t('Ready ✓'):t('Ready →');return
 }
 $('#continue').hidden=false;
 const items=[['home','Inbox',unread],['press','Press'],['squad','Squad'],['tactics','Tactics'],['training','Training'],['fixtures','Fixtures'],['cups','Cups'],['league','League'],['transfers','Transfers'],['finances','Finances'],['club','Club'],...(G.officeHtml?[['office','Office']]:[]),['career','Career'],['shop','Shop'],['net','Friends league'],['saves','Saves'],['settings','Settings']];
 // í tölvu: sjö hópar í valmyndinni og flipar efst á síðunni (navTabs); í síma er allt eins og áður
 const can=v=>c||['home','league','career','settings','transfers','net','saves'].includes(v);
 // í síma: 5 aðalflipar með táknum neðst og „Meira“ sem opnar hin atriðin (í tölvu er listinn óbreyttur)
 const vis=items.filter(([v])=>can(v)),rest=vis.filter(([v])=>!NAV_PRI.includes(v)),restOn=rest.some(([v])=>v===UI.view),restN=rest.reduce((a,x)=>a+(x[2]||0),0);
 const navEl=$('#nav');navEl.classList.remove('open');navEl.classList.toggle('hasMore',rest.length>0);
 navEl.innerHTML=NAV_GRP.filter(g=>g.v.some(can)).map(g=>{const on=g.v.includes(UI.view),to=on?g.v[0]:g.v.filter(can).includes(UI.navLast&&UI.navLast[g.k])?UI.navLast[g.k]:g.v.filter(can)[0],n=g.v.includes('home')?unread:0;return `<button class="ng${g.k==='more'?' ngM':''}" data-act="nav:${to}" aria-current="${on}">${G.lang==='is'?g.is:g.en}${n?`<span class="badge">${n}</span>`:''}</button>`}).join('')+vis.map(([v,l,n])=>`<button data-act="nav:${v}" aria-current="${UI.view===v}" class="${NAV_PRI.includes(v)?'np':'nr'}">${NAV_ICO[v]?`<i class="ni" aria-hidden="true">${NAV_ICO[v]}</i>`:''}<span class="nl">${v==='home'?(G.lang==='is'?'Heim':'Home'):t(l)}</span>${NAV_SHORT[v]?`<span class="ns">${G.lang==='is'?NAV_SHORT[v][1]:NAV_SHORT[v][0]}</span>`:''}${n?`<span class="badge">${n}</span>`:''}</button>`).join('')+(rest.length?`<button class="navMore" data-act="navmore" aria-expanded="false" aria-current="${restOn}"><i class="ni" aria-hidden="true">${NAV_ICO.more}</i><span class="ns">${t('More')}</span>${restN?`<span class="badge">${restN}</span>`:''}</button>`:'');
 const lvm=G.liveMatch&&G.liveMatch();$('#continue').textContent=lvm?t('Back to match →'):G.todayUserFixture()?(UI.view==='prematch'?t(lastWay()==='q'?'Quick result':'Watch the match')+' →':t('Match day →')):t('Continue →');
}
const NAV_PRI=['home','squad','tactics','league','transfers'];
const NAV_GRP=[{k:'home',is:'Heim',en:'Home',v:['home','press']},{k:'team',is:'Liðið',en:'Team',v:['squad','tactics','training']},{k:'comp',is:'Keppni',en:'Competitions',v:['league','fixtures','cups']},{k:'mk',is:'Markaður',en:'Transfers',v:['transfers']},
 {k:'club',is:'Félagið',en:'Club',v:['club','finances','office']},{k:'me',is:'Ferill',en:'Career',v:['career']},{k:'more',is:'Meira',en:'More',v:['settings','saves','net','shop']}];
const NAV_TAB={home:['Overview','Yfirlit'],club:['Overview','Yfirlit'],league:['Table','Taflan']};
function navTabs(){
 const main=$('#main'),s=S();if(!s||s.net||!main)return;const c=me(),g=NAV_GRP.find(g=>g.v.includes(UI.view));if(!g)return;(UI.navLast=UI.navLast||{})[g.k]=UI.view;
 const L={press:'Press',squad:'Squad',tactics:'Tactics',training:'Training',fixtures:'Fixtures',cups:'Cups',finances:'Finances',office:'Office',settings:'Settings',saves:'Saves',net:'Friends league',shop:'Shop'};
 const vs=g.v.filter(v=>(c||['home','league','career','settings','transfers','net','saves'].includes(v))&&(v!=='office'||G.officeHtml));if(vs.length<2)return;
 main.insertAdjacentHTML('afterbegin',`<div class="subnav" role="navigation" aria-label="${G.lang==='is'?g.is:g.en}">${vs.map(v=>`<button data-act="nav:${v}" aria-current="${v===UI.view}">${NAV_TAB[v]?NAV_TAB[v][G.lang==='is'?1:0]:t(L[v])}</button>`).join('')}</div>`)
}
const NAV_SHORT={home:['Home','Heim'],squad:['Squad','Hópur'],tactics:['Tactics','Leikkerfi'],league:['League','Deild'],transfers:['Market','Markaður'],net:['Friends','Vinir']};
const svg=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const NAV_ICO={home:svg('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),squad:svg('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.6c2.8.2 5 2 5 5"/>'),
 tactics:svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/><circle cx="12" cy="12" r="2.5"/><path d="M7 9l2 2m0-2l-2 2M15.5 14.5l2 2m0-2l-2 2"/>'),league:svg('<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6"/>'),
 transfers:svg('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'),net:svg('<circle cx="7" cy="12" r="3"/><circle cx="17" cy="7" r="3"/><circle cx="17" cy="17" r="3"/><path d="M9.6 10.6l4.8-2.3M9.6 13.4l4.8 2.3"/>'),
 more:svg('<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>')};
// ef eitthvað bilar við teikningu: skýr skilaboð í stað þess að festast á „Loading…“
// takkar í bréfum sem þarf að svara. Án félags (eftir brottrekstur) er málinu lokið, og eitt bilað bréf má aldrei fella alla síðuna
const evAct=m=>{if(!G.evMsgAct)return '';const shut=`<div class="small mut">${G.lang==='is'?'Þessu máli er lokið.':'This matter is closed.'}</div>`;if(S().user<0&&!m.evDone)return shut;try{return G.evMsgAct(m)}catch(e){console.warn('bréf',e);return shut}};
G.render=()=>{try{renderInner()}catch(e){console.error(e);const m=document.getElementById('main');if(m)m.innerHTML=`<div class="card"><h2>${G.lang==='is'?'Villa kom upp':'Something went wrong'}</h2><p>${G.lang==='is'?'Leikurinn gat ekki sýnt þessa síðu. Prófaðu að endurhlaða (Ctrl+Shift+R eða Cmd+Shift+R). Vistunin þín er óhreyfð.':'The game could not show this page. Try a hard reload (Ctrl+Shift+R or Cmd+Shift+R). Your save is untouched.'}</p><pre class="small mut" style="white-space:pre-wrap">${String(e&&e.message||e).replace(/</g,'&lt;')}\n${String(e&&e.stack||'').split('\n').slice(1,4).join('\n').replace(/</g,'&lt;')}</pre><div class="row"><button class="pri" onclick="location.reload()">${G.lang==='is'?'Endurhlaða':'Reload'}</button><button data-act="nav:home">${G.lang==='is'?'Pósthólf':'Inbox'}</button></div></div>`}};
function renderInner(){try{document.title=G.lang==='is'?'Á hliðarlínunni':'On the Touchline'}catch(e){}
 if(!G.S&&UI.view==='saves'&&G.savesView){document.querySelector('.layout').hidden=false;$('#nav').innerHTML='';$('#continue').hidden=true;$('#main').innerHTML=G.savesView();return}
 if(!G.S){if(UI.view==='net'&&G.netView){document.querySelector('.layout').hidden=false;$('#nav').innerHTML='';$('#continue').hidden=true;$('#main').innerHTML=G.netView();return}renderNew();return}
 // atvinnulaus stjóri á enga hóp-, fjármála- eða leikjasíðu: heim (t.d. ef hann er rekinn með slíka síðu opna)
 if(S().user<0&&!S().net&&['squad','tactics','training','fixtures','cups','finances','club','shop','prematch','office'].includes(UI.view))UI.view='home';
 document.documentElement.lang=G.lang;
 document.querySelector('.layout').hidden=false;document.querySelector('.top').hidden=false;
 frame();
 const v=UI.view,main=$('#main');document.body.dataset.view=v;
 const lv=G.liveMatch&&G.liveMatch();if(lv&&v!=='match'){lv.away=true;lv.paused=true}
 if(S().net&&(S().user<0||!['net','squad','tactics','league'].includes(v)))UI.view='net';
 if(UI.view==='net'){main.innerHTML=G.netView();G.netAfterRender&&G.netAfterRender();navTabs();return}
 if(UI.view==='saves'){main.innerHTML=G.savesView();navTabs();return}
 const fn={home,squad,tactics,training,fixtures,cups,league,transfers,finances,club,office:G.officeHtml,career,shop,settings,press,prematch:G.prematch,match:()=>{},pens:G.pensView,post:G.postmatch,review}[v]||home;
 if(v!=='match')main.innerHTML=fn()||'';
 if(v==='tactics')bindTactics();
 navTabs();
}


// næsti leikur: stórt spjald skipt á ská í litum liðanna
function nextBoard(f,when=''){
 const s=S(),H=s.clubs[f.h],A=s.clubs[f.a],c=me();
 // of líkir litir (t.d. Everton og Crystal Palace, báðir bláir): útiliðið fær annan lit sinn
 const rgb=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(h.substr(i,2),16))},dist=(a,b)=>{const x=rgb(a),y=rgb(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])};
 let hc=H.col[0],ac=A.col[0];if(dist(hc,ac)<110){const alt=[A.col[1],A.col[2]].filter(Boolean).sort((x,y)=>dist(hc,y)-dist(hc,x))[0];if(alt&&dist(hc,alt)>dist(hc,ac))ac=alt}
 const lg=G.leagueOf(c),rows=lg?G.standings(lg):[],sub=cl=>{const k=rows.findIndex(r=>r.id===cl.id);return k>=0&&G.leagueOf(cl)===lg&&rows.some(r=>r.p>0)?`${G.ord(k+1)}\u00a0${t('place')} · ${rows[k].pts}\u00a0${t('pts')}`:esc(G.leagueOf(cl).name)};
 const W=G.weatherFor?G.weatherFor(f,c.country):null,wx=W&&G.weatherText?G.weatherText(W):'';
 const comp=f.cup?esc(G.cupName(G.cupOf(f)))+' · '+esc(G.roundName(G.cupOf(f),f.ri)):esc(lg.name)+' · '+t('Round')+'\u00a0'+f.r;
 const derby=G.isRival&&G.isRival(f.h,f.a);
 // löng orð (Manchester, Wolverhampton) fá minna letur svo þau brotni ekki í miðju orði
 const fz=n=>{const w=Math.max(...n.split(/\s+/).map(x=>x.length));return w>11?.62:w>8?.74:w>6?.86:n.length>16?.86:1};
 const tm=(cl,col)=>`<div class="tm ${lum(col)>.5?'lt':''}">${G.crest(cl,78)}<b style="--fz:${fz(cl.name)}">${esc(cl.name)}</b><span>${sub(cl)}</span></div>`;
 return `<div class="nextb" style="--hc:${hc};--ac:${ac}" aria-label="${t('Next match')}">${tm(H,hc)}
  <div class="md"><div class="when">${esc(G.fmtDate(f.d,{weekday:'short',day:'numeric',month:'short'}))}</div><div class="where">${f.h===s.user?t('Home'):t('Away')}${wx?' · '+esc(wx):''}</div><div class="where">${comp}</div>${when?`<span class="tg">${when}</span>`:''}${derby?` <span class="tg">${t('Derby')}</span>`:''}</div>
  ${tm(A,ac)}</div>`
}
G.nextBoardHtml=nextBoard;
// staðan í deildinni umferð fyrir umferð og síðustu fimm leikir
function posHistory(lg,id){
 const tb={};for(const k of lg.clubs)tb[k]={pts:0,gd:0,gf:0};
 const played=lg.fixtures.filter(f=>f.hg!=null).sort((a,b)=>a.r-b.r||a.d-b.d),out=[];let r=null;
 const rank=()=>{const arr=lg.clubs.map(k=>[k,tb[k]]).sort((a,b)=>b[1].pts-a[1].pts||b[1].gd-a[1].gd||b[1].gf-a[1].gf);return arr.findIndex(x=>x[0]===id)+1};
 for(const f of played){if(r!==null&&f.r!==r)out.push(rank());r=f.r;const H=tb[f.h],A=tb[f.a];if(!H||!A)continue;H.gf+=f.hg;A.gf+=f.ag;H.gd+=f.hg-f.ag;A.gd+=f.ag-f.hg;if(f.hg>f.ag)H.pts+=3;else if(f.hg<f.ag)A.pts+=3;else{H.pts++;A.pts++}}
 if(r!==null)out.push(rank());return out
}
function seasonBox(lg,rows,i){
 const n=lg.clubs.length,h=posHistory(lg,S().user).slice(-20),W=240,Hh=78;
 const pts=h.map((p,k)=>[h.length<2?W:k*W/(h.length-1),4+(p-1)*(Hh-8)/Math.max(1,n-1)]);
 const form=(rows[i].form||'').split('').map(x=>`<i class="${x}">${(G.lang==='is'?{W:'S',D:'J',L:'T'}:{W:'W',D:'D',L:'L'})[x]}</i>`).join('');
 return `<div class="card season"><div class="big">${G.ord(i+1)}<small>${t('place after {n} games',{n:rows[i].p})}</small></div><div>
  ${h.length>1?`<svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" role="img" aria-label="${t('League position over the season')}"><g stroke="var(--line)"><line x1="0" y1="4" x2="${W}" y2="4"/><line x1="0" y1="${Hh/2}" x2="${W}" y2="${Hh/2}"/><line x1="0" y1="${Hh-4}" x2="${W}" y2="${Hh-4}"/></g><polyline fill="none" stroke="var(--club)" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}"/></svg>`:''}
  <div class="formrow">${form}</div></div></div>`
}

// bilstöngin: næstu ólesnu skilaboð (elstu fyrst) áður en haldið er áfram
G.nextUnread=()=>{const s=S();if(!s||!me()||['prematch','post','match','new','review'].includes(UI.view))return false;const un=s.inbox.filter(m=>!m.read&&G.brefLykil(m));if(!un.length)return false;const m=un[un.length-1];UI.view='home';UI.msg=m.id;G.render();const el=document.querySelector('.msg.on,.msg[aria-current=true]');el&&el.scrollIntoView({block:'nearest'});return true};
// ---- Pósthólf ----
// „Bíður svars“ stendur þar til þú svarar, en ekki við mál sem eru fallin um sjálf sig (lokað tilboð, liðinn frestur)
function needsReply(m){const s=S();if(!m.action||m.evDone||s.net)return false;
 if(m.action==='ev'||m.action==='evp')return s.day-m.day<16&&/<button/.test(evAct(m));
 if(m.bid!=null){const b=s.bids.find(x=>x.id===m.bid);return !!b&&(m.action==='incoming'?b.status==='pending':m.action==='counter'?b.status==='countered':m.action==='talks'?b.status==='accepted':false)}
 if(m.action==='job')return (s.manager.offers||[]).some(o=>o.id===m.offer);
 if(m.action==='gossip')return !!(s.gossipOpen&&s.gossipOpen.id===m.gossip);
 if(m.action==='bribe')return !!(s.bribe&&s.bribe.id===m.bribe&&s.bribe.status==='offer');
 if(m.action==='samT')return !!(G.samBidur&&G.samBidur(m));
 if(m.action==='renew'){const p=player(m.pid);return !!p&&p.c===s.user&&p.ce-s.day<190}
 if(m.action==='renews')return (m.pids||[]).some(id=>{const p=player(id);return p&&p.c===s.user&&p.ce-s.day<190});
 return !m.read}
G.tharfSvar=needsReply;
function home(){
 const s=S(),c=me();
 // það sem bíður svars er alltaf efst
 const need=s.inbox.slice(0,60).filter(needsReply),msgs=[...need,...s.inbox.slice(0,60).filter(m=>!need.includes(m))];if(!UI.msg&&msgs[0])UI.msg=G.brefFremst();
 const sel=s.inbox.find(m=>m.id===UI.msg);if(sel)sel.read=true;
 const f=G.userFixture();
 const lg=c?G.leagueOf(c):null,rows=lg?G.standings(lg):[],i=rows.findIndex(r=>r.id===s.user);
 const FL=G.lang==='is'?{W:'S',D:'J',L:'T'}:{W:'W',D:'D',L:'L'};
 const formOf=id=>{const l=G.leagueOf(s.clubs[id]),r=l&&l.table&&l.table[id];return (r&&r.form||'').slice(-5)};
 const pills=id=>[...formOf(id)].map(x=>`<i class="${x}">${FL[x]}</i>`).join('')||'<span class="mut small">–</span>';
 // næsti leikur: borðið, sigurlíkur, form beggja og einn skýr hnappur
 let next='';
 if(f&&c){const pr=G.dashProbs?G.dashProbs(f):null,pc=pr&&[Math.round(pr[0]*100),0,Math.round(pr[2]*100)],H=s.clubs[f.h],A=s.clubs[f.a],today=G.todayUserFixture&&G.todayUserFixture();
  if(pc){pc[0]=Math.max(1,pc[0]);pc[2]=Math.max(1,pc[2]);pc[1]=100-pc[0]-pc[2]}const days=Math.max(0,Math.round(f.d-s.day));
  const is=G.lang==='is',nb=nextBoard(f,today||!days?(is?'Leikdagur í dag':'Match day today'):days===1?(is?'Á morgun':'Tomorrow'):is?`Eftir ${days} daga`:`In ${days} days`),sty=(nb.match(/style="([^"]*)"/)||[])[1]||'';
  next=`<section class="card dNext" style="${sty}" aria-label="${t('Next match')}">${nb}
  <div class="dStrip">${pr?`<div class="dProb"><div class="dProbL"><span title="${esc(H.name)}">${G.crest(H,20)}<b>${pc[0]}%</b></span><span>${t('Draw')} <b>${pc[1]}%</b></span><span title="${esc(A.name)}"><b>${pc[2]}%</b>${G.crest(A,20)}</span></div><div class="dProbB" role="img" aria-label="${t('Win chance')}: ${esc(H.name)} ${pc[0]}%, ${t('Draw')} ${pc[1]}%, ${esc(A.name)} ${pc[2]}%"><i style="width:${pc[0]}%;background:var(--hc)"></i><i style="width:${pc[1]}%" class="d"></i><i style="width:${pc[2]}%;background:var(--ac)"></i></div></div>`:''}
   ${formOf(H.id)||formOf(A.id)?`<div class="dForm"><div title="${esc(H.name)}">${G.crest(H,20)}<span class="formrow">${pills(H.id)}</span></div><div title="${esc(A.name)}">${G.crest(A,20)}<span class="formrow">${pills(A.id)}</span></div></div>`:''}</div></section>`;
}
 // staðan: sæti, ferill og smátafla í einu spjaldi
 const stand=lg&&rows[i]?`<section class="card dStand"><div class="row sp"><h3>${esc(lg.name)}</h3><button class="ghost small" data-act="nav:league">${t('Full table')}</button></div>
  ${rows[i].p>0?seasonBox(lg,rows,i).replace('class="card season"','class="season"'):''}
  <table class="miniT">${rows.slice(Math.max(0,Math.min(i-2,rows.length-5)),Math.max(0,Math.min(i-2,rows.length-5))+5).map(r=>`<tr class="${r.id===s.user?'me':''}"><td class="n"><span class="rk">${rows.indexOf(r)+1}</span></td><td><span class="row" style="gap:8px;flex-wrap:nowrap">${G.crest(s.clubs[r.id],20)}<span class="ell">${esc(s.clubs[r.id].name)}</span></span></td><td class="n">${r.p}</td><td class="n"><b>${r.pts}</b></td></tr>`).join('')}</table></section>`:'';
 // mælaborðið: stjórnin, stúkan, klefinn, launin
 let gauges='';
 if(c&&G.dashGauge){const sq=G.squad(c.id),mor=sq.length?G.avg(sq.map(p=>p.morale??70)):70,wb=G.clubWages(c.id),wp=Math.round(wb/Math.max(1,c.wbud)*100),cf=Math.round(c.conf??50),fans=s.ev&&G.evState().fans;
  const bt=cf>=75?5:cf>=55?4:cf>=35?3:cf>=18?2:1;
  const g=[G.dashGauge(cf,t('Board trust'),cf,t(cf>=75?'Delighted':cf>=55?'Satisfied':cf>=35?'Watching closely':cf>=18?'Losing patience':'Clearing your desk?'),bt)];
  if(G.trustHtml){const td=G.trustDelta(),il=G.lang==='is';g[0]=`<button class="gBtn" data-act="trust" title="${il?'Af hverju breyttist þetta?':'Why did this change?'}">${g[0].replace(/<\/div>\s*$/,`<div class="gWhy">${td?`<b class="${td>0?'up':'dn'}">${td>0?'+':'−'}${Math.abs(td)}</b> `:''}${il?'Af hverju?':'Why?'}</div></div>`)}</button>`}
  if(fans!=null)g.push(G.dashGauge(fans,t('Fans'),Math.round(fans),t(fans>=80?'Ecstatic':fans>=62?'Happy':fans>=44?'Hopeful':fans>=28?'Restless':fans>=15?'Angry':'Furious'),fans>=62?5:fans>=44?4:fans>=28?3:fans>=15?2:1));
  g.push(G.dashGauge(mor,t('Dressing room'),Math.round(mor),t(mor>75?'Good':mor<45?'Poor':'OK'),mor>75?5:mor>=60?4:mor>=45?3:2));
  g.push(G.dashGauge(Math.min(100,wp),t('Wage bill'),wp+'%',`${G.money(wb)}/${t('wk')}`,wp>100?1:wp>95?2:4));
  gauges=`<section class="card dGauges" aria-label="${t('Dashboard')}"><div class="gRow">${g.join('')}</div><div class="dMoney"><div><span class="k">${t('Balance')}</span><b class="${c.bal<0?'neg':''}">${G.money(c.bal)}</b></div><div><span class="k">${t('Transfer budget')}</span><b>${G.money(c.tbud)}</b></div><button class="ghost small" data-act="nav:finances">${t('Finances')}</button></div></section>`}
 const med=(s.media||[]).slice(0,3).map(n=>mediaCard(n)).join('');
 const chal=c&&s.challenges&&s.challenges.list.length?`<div class="card"><h3>${t('This week\'s tasks')}</h3><ul class="chal">${s.challenges.list.map(x=>`<li class="small ${x.done?'done':x.failed?'failed':''}"><i aria-hidden="true">${x.done?'✓':x.failed?'✕':''}</i><span>${esc(G.challengeText(x.k))}</span></li>`).join('')}</ul></div>`:'';
 const news=s.news.slice(0,6).map(n=>`<li class="small"><span class="mut">${G.fmtDate(n.day,{day:'numeric',month:'short'})}</span> ${esc(G.isFix(G.dictOther(n.text)))}</li>`).join('');
 const un=G.olesin();
 const item=m=>{const sd=G.dashSender?G.dashSender(m):{k:'window',name:'',ico:''};return `<button class="msg ${m.read||!G.brefLykil(m)?'':'unread'}" data-act="msg:${m.id}" data-k="${sd.k}" aria-current="${m.id===UI.msg}"><span class="mIco" aria-hidden="true">${sd.ico}</span><span class="mTx"><span class="mFrom">${esc(sd.name)}${needsReply(m)?` <em>${t('Needs your answer')}</em>`:''}</span><b>${esc(G.msgTxt(m,'title'))}</b></span><span class="mDay">${G.fmtDate(m.day,{day:'numeric',month:'short'})}</span><span class="ic"></span></button>`};
 const inbox=`<section class="card dInbox"><div class="row sp"><h2>${t('Inbox')}${un?` <span class="cnt">${un} ${t('unread')}</span>`:''}</h2><button class="ghost small" data-act="readall">${t('Mark all read')}</button></div>
  <div class="dIn"><div class="mList">${msgs.map(item).join('')||`<div class="empty">${t('No messages')}</div>`}</div>
  <div class="mRead">${sel?msgView(sel):''}</div></div></section>`;
 return `<div class="dash">${!c&&!s.net?jobless():''}${next||stand?`<div class="grid homeTop">${next}${stand}</div>`:''}${G.SCEN&&G.SCEN.homeCard?G.SCEN.homeCard():''}${gauges}<div class="grid gs"><div class="dMain">${inbox}${med?`<section class="card dPress"><div class="row sp"><h2>${t('Press & pundits')}</h2><button class="ghost small" data-act="nav:press">${t('All')}</button></div><div class="press">${med}</div></section>`:''}</div>
  <div class="dSide">${G.evHomeCard?G.evHomeCard(1):''}${chal}${news?`<div class="card"><h3>${t('World news')}</h3><ul class="wnews">${news}</ul></div>`:''}</div></div></div>`
}
// atvinnulaus stjóri: tilboð og laus störf efst á forsíðunni, þau raunhæfustu fyrst
function jobless(){
 const s=S(),m=s.manager,T=(a,b)=>G.lang==='is'?a:b,last=(m.seasons||[])[0],old=last&&s.clubs.find(c=>c.name===last.club),land=old?old.country:'';
 const of=(m.offers||[]).filter(o=>s.day<=o.until),vac=s.clubs.filter(c=>c.vacant&&!(m.applied||{})[c.id]&&!of.some(o=>o.club===c.id)).map(c=>({c,p:G.clamp(.6-(c.rep-m.rep)/30,0,.9)})).map(x=>({...x,k:(x.p>=.25?100+x.c.rep:x.p*100)+(x.c.country===land?25:0)})).sort((a,b)=>b.k-a.k).slice(0,4);
 const L=[['Síminn er á borðinu. Hann er reyndar á hljóði, kíktu á það.','The phone is on the table. It is on silent, by the way. Check that.'],['Þú átt nú möppu með uppstillingum sem enginn hefur séð. Mamma þín hefur séð hana.','You now own a folder of line-ups nobody has seen. Your mother has seen it.'],['Þú stilltir upp borðbúnaðinum í 4-4-2 í morgun. Það er kominn tími á nýtt starf.','You laid the breakfast table in a 4-4-2 this morning. It is time for a new job.'],['Nágranninn vill að þú hættir að gefa sér leiðbeiningar þegar hann slær garðinn.','The neighbour would like you to stop coaching him while he mows the lawn.']],l=L[Math.floor(s.day/7)%L.length];
 const lk=p=>p>=.55?['var(--acc)',T('Góðar líkur','Good chance')]:p>=.3?['var(--acc)',T('Raunhæft','Realistic')]:p>.08?['var(--amb)',T('Langsótt','Long shot')]:['var(--mut)',T('Draumur','Dream on')];
 const row=(c,x,b)=>`<tr><td><span class="row" style="gap:8px;flex-wrap:nowrap">${G.crest(c,24)}<span><b>${esc(c.name)}</b><span class="small mut" style="display:block">${esc(t(G.country(c.country).name))} · ${esc(G.leagueOf(c).name)}</span>${x}</span></span></td><td class="n">${b}</td></tr>`;
 return `<section class="card" id="jobless"><h2>${T('Þú ert án félags','You are without a club')}</h2><p class="small">${T(l[0],l[1])}</p>
 ${of.length?`<h3>${T('Tilboð til þín','Offers for you')}</h3><table>${of.map(o=>row(s.clubs[o.club],`<span class="small mut" style="display:block">${G.daysLeft(o.until-s.day)}</span>`,`<button class="pri small" data-act="job:${o.id}">${t('Accept job')}</button>`)).join('')}</table>`:''}
 <h3>${T('Laus störf','Vacant jobs')}</h3>${vac.length?`<table>${vac.map(({c,p})=>{const q=lk(p);return row(c,`<span class="small" style="display:block;color:${q[0]}">${q[1]}</span>`,`<button class="small${of.length?'':' pri'}" data-act="apply:${c.id}">${T('Sækja um','Apply')}</button>`)}).join('')}</table>`:`<p class="small mut">${T('Ekkert laust í augnablikinu. Ýttu á Áfram: einhver verður rekinn fljótlega, þannig er boltinn.','Nothing right now. Press Continue: somebody will be sacked soon, such is football.')}</p>`}
 <button class="ghost small" data-act="nav:career">${T('Öll laus störf','All vacancies')}</button></section>`}
function msgView(m){
 const s=S();let act='';
 if(m.action==='incoming'){const b=s.bids.find(x=>x.id===m.bid);if(b&&b.status==='pending')act=`<div class="row"><button class="pri" data-act="in:${b.id}:accept">${t('Accept')} ${G.money(b.fee)}</button>${G.sellOnBtn?G.sellOnBtn(b):''}<button data-act="in:${b.id}:counter">${t('Ask for more')}</button><button class="dang" data-act="in:${b.id}:reject">${t('Reject')}</button></div>`;else act=`<div class="small mut">${t('This offer is closed.')}</div>`}
 if(m.action==='gossip'){const g=s.gossipOpen;if(g&&g.id===m.gossip)act=`<div class="row"><button data-act="goss:${g.id}:ban">${t('Disciplinary ban')}</button><button data-act="goss:${g.id}:fine">${t('Fine him')}</button><button data-act="goss:${g.id}:talk">${t('Let it slide')}</button><button data-act="goss:${g.id}:defend">${t('Defend him in public')}</button></div>`}
 if(m.action==='rant'){const p=player(m.pid);if(p&&p.c===s.user&&p.rantDone!==s.day)act=`<div class="row"><button class="pri" data-act="rant:${p.id}:talk">${t('Talk to him')}</button><button data-act="rant:${p.id}:fine">${t('Fine him')}</button><button data-act="rant:${p.id}:list">${t('Put him on the transfer list')}</button></div>`}
 if(m.action==='bribe'){const b=s.bribe;if(b&&b.id===m.bribe&&b.status==='offer')act=`<div class="row"><button data-act="bribe:${b.id}:accept">${t('Take the money')}</button><button class="pri" data-act="bribe:${b.id}:decline">${t('Decline politely')}</button><button data-act="bribe:${b.id}:report">${t('Report it to the board')}</button></div><div class="small mut">${t('Your choice can have consequences.')}</div>`}
 if(m.action==='counter'){const b=s.bids.find(x=>x.id===m.bid);if(b&&b.status==='countered')act=`<div class="row"><button class="pri" data-act="counterok:${b.id}">${t('Offer')} ${G.money(b.counter)}</button><button data-act="rebid:${b.id}">${t('Negotiate')}</button><button data-act="player:${b.pid}">${t('View player')}</button></div>`}
 if(m.action==='talks'){const b=s.bids.find(x=>x.id===m.bid);if(b&&b.status==='accepted')act=`<button class="pri" data-act="talks:${b.pid}">${t('Agree personal terms')}</button>`}
 if(m.action==='renews')act=`<ul class="rnL">${(m.pids||[]).map(player).filter(p=>p&&p.c===s.user&&p.ce-s.day<190).map(p=>`<li><span class="pos ${G.POS_GROUP[p.pos]}">${p.pos}</span><b>${esc(p.n)}</b><span class="mut small">${rt(G.caOf(p))} · ${contractLeft(p)}</span><button data-act="renew:${p.id}">${t('Offer new contract')}</button></li>`).join('')||`<li>${t('No contracts are running out.')}</li>`}</ul>${G.samBtn?`<div class="row">${G.samBtn()}</div>`:''}`;
 if(m.action==='renew'){const p=player(m.pid);if(p&&p.c===s.user)act=`<div class="row"><button class="pri" data-act="renew:${p.id}">${t('Offer new contract')}</button>${G.samBtn?G.samBtn():''}</div>`}
 if(m.action==='job'){const o=(s.manager.offers||[]).find(x=>x.id===m.offer);if(o)act=`<div class="row"><button class="pri" data-act="job:${o.id}">${t('Accept job')}</button><button data-act="jobno:${o.id}">${t('Decline')}</button></div>`;else act=`<div class="small mut">${t('This offer is closed.')}</div>`}
 if(m.action==='samT'&&G.samView)act=G.samView(m);
 if(m.action==='ev'||m.action==='evp')act=evAct(m);
 const sd=G.dashSender?G.dashSender(m):null;
 return `<div class="card mView" data-k="${sd?sd.k:''}" style="box-shadow:none;background:var(--soft)">${sd?`<div class="mHead"><span class="mIco" aria-hidden="true">${sd.ico}</span><span><b>${esc(sd.name)}</b><span class="k">${G.fmtDate(m.day)}</span></span></div>`:`<div class="k">${G.fmtDate(m.day)}</div>`}<h3>${esc(G.msgTxt(m,'title'))}</h3>${m.pic&&G.pressPic?`<div class="ppic">${G.pressPic(m.pic,m.id,m)}</div>`:''}<p style="margin:0;white-space:pre-line">${esc(G.renameText?G.renameText(G.msgTxt(m,'body')||''):(G.msgTxt(m,'body')||''))}</p>${act}</div>`
}

// ---- Röðun á töflum: smelltu á dálkaheiti ----
const POS_ORDER={GK:0,DC:1,DL:2,DR:3,DM:4,MC:5,ML:6,MR:7,AM:8,ST:9};
G.PSORT={pos:p=>POS_ORDER[p.pos]*1000-G.caOf(p),name:p=>p.n,club:p=>p.c>=0?S().clubs[p.c].name:'~',age:p=>p.age,ca:p=>G.caEst?G.caEst(p):G.caOf(p),pot:p=>G.potSort?G.potSort(p):G.knows&&G.knows(p)<60?0:p.pot,cond:p=>p.cond,morale:p=>p.morale??70,
 apps:p=>p.st.apps,avg:p=>p.st.apps?p.st.rt/p.st.apps:0,goals:p=>p.st.g,value:p=>G.value(p),wage:p=>p.wage,contract:p=>p.c>=0?p.ce:-1};
const SORT_DESC={avg:1,ca:1,pot:1,cond:1,morale:1,apps:1,goals:1,value:1,wage:1};
G.sortPlayers=(list,key,dir)=>{const f=G.PSORT[key]||G.PSORT.ca,d=dir??(SORT_DESC[key]?-1:1);return list.sort((a,b)=>{const x=f(a),y=f(b);return (typeof x==='string'?x.localeCompare(y,G.lang):x-y)*d})};
function sortHead(act,cur,dir,k,label,cls=''){const on=cur===k,d=dir??(SORT_DESC[k]?-1:1);return `<th class="${cls}"><button class="thsort${on?' on':''}" data-act="${act}:${k}">${t(label)}${on?(d<0?' ▼':' ▲'):''}</button></th>`}
function nextSort(o,k){if(o.sort===k)o.dir=-(o.dir??(SORT_DESC[k]?-1:1));else{o.sort=k;o.dir=null}}

// ---- Peningareitir: sýndir í völdum gjaldmiðli, með hnöppum til að hækka/lækka hratt ----
function niceStep(x){if(!(x>0))return 1;const p=10**Math.floor(Math.log10(x)),m=x/p;return (m<2?1:m<5?2:5)*p}
function moneyField(id,eur,label){
 const r=(G.fx[G.currency]||G.fx.EUR)[0]*(G.eraM?G.eraM():1),v=eur*r,st=niceStep(v*.01),val=Math.round(v/st)*st;
 return `<div class="mfield"><label class="small">${label}</label><div class="row" style="gap:6px;flex-wrap:nowrap"><input id="${id}" type="number" min="0" step="${st}" value="${val}" data-r="${r}" style="width:150px"><b class="small" id="${id}Txt">${G.money(val/r)}</b></div>
 <div class="mbtns">${[-10,-5,-1,1,5,10].map(pc=>`<button type="button" class="small" data-adj="${id}:${pc}">${pc>0?'+':'−'}${Math.abs(pc)}%</button>`).join('')}</div></div>`
}
function readMoney(id){const el=$('#'+id);return el?(+el.value||0)/(+el.dataset.r||1):0}
function setMoney(id,eur){const el=$('#'+id);if(!el)return;const r=+el.dataset.r||1,st=+el.step||1;el.value=Math.max(0,Math.round(eur*r/st)*st);const tx=$('#'+id+'Txt');if(tx)tx.textContent=G.money(+el.value/r)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-adj]');if(!b)return;const [id,pc]=b.dataset.adj.split(':');setMoney(id,readMoney(id)*(1+pc/100))});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset&&el.dataset.rename!==undefined&&G.setCustomName){G.setCustomName(el.dataset.rename,el.value);G.toast&&G.toast(t('Saved.'))}});
document.addEventListener('input',e=>{const el=e.target;if(el.dataset&&el.dataset.r){const tx=$('#'+el.id+'Txt');if(tx)tx.textContent=G.money((+el.value||0)/(+el.dataset.r||1))}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-set]');if(!b)return;const [id,v]=b.dataset.set.split(':');setMoney(id,+v)});
function logHtml(log){return (log||[]).length?`<div class="nlog">${log.map(l=>`<div class="nyou">${esc(l.you)}</div><div class="nhim">${esc(l.him)}</div>`).join('')}</div>`:''}

// ---- Hópur ----
// ---- Æfingar: áhersla og álag, og hverjir eru að bæta sig ----
const TR_FOCUS=[['bal','Balanced','Even development across the board.'],['att','Attacking','Shooting and dribbling.'],['def','Defending','Tackling, marking and positioning.'],['pas','Passing','Passing and vision.'],['fitness','Fitness','Stamina and pace. Older players decline more slowly.'],['youth','Youth','Players aged 21 and under develop faster; the rest a little slower.']];
const TR_INT=[['light','Light','Slower development, faster recovery between matches.'],['norm','Normal','The usual balance.'],['hard','Hard','Faster development, slower recovery and some injury risk.']];
function training(){
 const s=S(),c=me(),tr=c.training||{focus:'bal',int:'norm'},sq=G.squad(c.id).slice().sort((a,b)=>((G.caOf(b)-(b.caPrev??G.caOf(b)))-(G.caOf(a)-(a.caPrev??G.caOf(a))))||G.caOf(b)-G.caOf(a));
 const fk=G.TRAIN_FOCUS[tr.focus]||[],AL={pac:'PAC',pas:'PAS',dri:'DRI',sho:'SHO',def:'DEF',sta:'STA',gk:'GK'};
 const opt=(list,cur,name)=>list.map(([k,l,d])=>`<button class="${cur===k?'pri':''}" data-act="train:${name}:${k}" title="${esc(t(d))}">${t(l)}</button>`).join('');
 const ch=p=>{const d=G.caOf(p)-(p.caPrev??G.caOf(p));return d>0?`<b style="color:var(--acct)">▲ ${d}</b>`:d<0?`<b style="color:var(--red)">▼ ${-d}</b>`:'<span class="mut">–</span>'};
 return `<div class="card"><h2>${t('Training')}</h2><div class="small mut">${t('Players develop once a month. Young players grow towards their potential, older players slowly decline. Training decides where the progress goes.')}</div>
 <h3 style="margin-top:12px">${t('Focus')}</h3><div class="row" style="flex-wrap:wrap">${opt(TR_FOCUS,tr.focus||'bal','focus')}</div><div class="small mut">${esc(t((TR_FOCUS.find(x=>x[0]===(tr.focus||'bal'))||TR_FOCUS[0])[2]))}</div>
 <h3 style="margin-top:12px">${t('Intensity')}</h3><div class="row" style="flex-wrap:wrap">${opt(TR_INT,tr.int||'norm','int')}</div><div class="small mut">${esc(t((TR_INT.find(x=>x[0]===(tr.int||'norm'))||TR_INT[1])[2]))}</div></div>
 ${G.planCard?G.planCard():''}<div class="card"><h2>${t('Progress this month')}</h2><div class="scroll"><table><tr><th>${t('Pos')}</th><th>${t('Name')}</th><th class="n">${t('Age')}</th><th class="n">${t('Rating')}</th><th class="n">${t('Change')}</th>${['pac','pas','dri','sho','def','sta'].map(k=>`<th class="n" style="${fk.includes(k)?'color:var(--acct)':''}">${t(AL[k])}</th>`).join('')}<th class="n">${t('Condition')}</th></tr>
 ${sq.map(p=>`<tr><td>${posTag(p)}</td><td><a href="#" data-act="player:${p.id}">${esc(p.n)}</a>${p.inj?` <span class="pos FW">${t('Injured')}</span>`:''}</td><td class="n">${p.age}</td><td class="n">${rt(G.caOf(p),c.str+6,c.str-8)}</td><td class="n">${ch(p)}</td>${['pac','pas','dri','sho','def','sta'].map(k=>`<td class="n" style="${fk.includes(k)?'font-weight:700':''}">${p.a[k]}</td>`).join('')}<td class="n">${Math.round(p.cond??100)}%</td></tr>`).join('')}</table></div></div>`
}
function squad(){
 const s=S(),list=G.squad(s.user);
 const so=UI.sq;G.sortPlayers(list,so.sort,so.dir);
 const th=(k,l,cls='')=>sortHead('ssort',so.sort,so.dir,k,l,cls);
 const c=me(),out=list.filter(p=>p.inj||p.ban||p.intl>s.day).length,ending=list.filter(p=>p.ce-s.day<183).length,avgAge=list.length?G.avg(list.map(p=>p.age)):0,wb=G.clubWages(s.user),wp=Math.round(wb/Math.max(1,c.wbud)*100);
 const sum=`<div class="sqSum"><div><span class="k">${t('Average age')}</span><b>${(G.lang==='is'?avgAge.toFixed(1).replace('.',','):avgAge.toFixed(1))}</b></div><div class="${out?'w':''}"><span class="k">${t('Unavailable')}</span><b>${out}</b></div><div class="${ending?'w':''}"><span class="k">${t('Contracts ending')}</span><b>${ending}</b><span class="small mut">${t('within 6 months')}</span></div><div class="${wp>100?'bad':''}"><span class="k">${t('Wages')}</span><b>${G.money(wb)}<span class="small mut">/${t('wk')}</span></b><span class="meter"><i style="width:${Math.min(100,wp)}%"></i></span><span class="small mut">${t('{n}% of the wage budget',{n:wp})}</span></div></div>`;
 const GRP={GK:'Goalkeepers',DF:'Defenders',MF:'Midfielders',FW:'Forwards'};let lastG=null;
 const grp=p=>{if(so.sort!=='pos')return '';const g=G.POS_GROUP[p.pos];if(g===lastG)return '';lastG=g;return `<tr class="grp"><td colspan="13">${t(GRP[g]||g)}</td></tr>`};
 const avg=p=>{if(!p.st.apps)return '<span class="mut">–</span>';const v=p.st.rt/p.st.apps;return `<span class="mr" data-t="${G.mrTier(v)}">${(G.lang==='is'?v.toFixed(2).replace('.',','):v.toFixed(2))}</span>`};
 return `<div class="card sqCard"><div class="row sp"><h2>${t('Squad')} · ${list.length}</h2></div>${sum}${G.samRofaHtml?G.samRofaHtml():''}<div class="scroll"><table class="sqT">
 <thead><tr>${th('pos','Pos')}${th('name','Name','nm')}${th('ca','Rating','n')}${th('cond','Fitness','n')}${th('morale','Morale','mo')}${th('avg','Avg.','n')}${th('pot','Pot.','n')}${th('age','Age','n')}${th('apps','Apps','n')}${th('goals','Goals','n')}${th('value','Value','n')}${th('wage','Wage','n')}${th('contract','Contract','n')}</tr></thead><tbody>
 ${list.map(p=>`${grp(p)}<tr class="click${p.inj||p.ban?' off':''}" data-act="player:${p.id}"><td>${posTag(p)}</td><td class="nm"><b>${esc(p.n)}</b>${altTag(p)} ${statusTag(p)}${G.ambTag?G.ambTag(p):''}</td><td class="n">${rt(G.caOf(p),c.str+4,c.str-8)}</td><td class="n"><span class="fit" style="--v:${Math.round(p.cond)}%" data-t="${p.cond>=90?4:p.cond>=75?3:p.cond>=60?2:1}">${Math.round(p.cond)}%</span></td><td class="mo"><span class="mor" data-t="${p.morale>75?4:p.morale<45?1:3}"><span>${p.morale>75?t('Good'):p.morale<45?t('Poor'):t('OK')}</span></span></td><td class="n">${avg(p)}</td><td class="n mut">${potText(p)}</td><td class="n">${p.age}</td><td class="n">${p.st.apps}</td><td class="n">${p.st.g}</td><td class="n">${G.money(G.value(p))}</td><td class="n">${G.money(p.wage)}</td><td class="n${p.ce-s.day<183?' cw':''}">${contractLeft(p)}</td></tr>`).join('')}</tbody></table></div>${G.posLegend?G.posLegend():''}</div>`
}

// ---- Leikmaður (gluggi) ----
G.openPlayer=id=>{
 const s=S(),p=player(id);if(!p)return;const mine=p.c===s.user,club=p.c>=0?s.clubs[p.c]:null;
 const avgR=p.st.apps?(p.st.rt/p.st.apps).toFixed(2).replace('.',G.lang==='is'?',':'.'):'—';
 const names={pac:'Pace',pas:'Passing',dri:'Dribbling',sho:'Shooting',def:'Defending',gk:'Goalkeeping',sta:'Stamina'};
 const kn=G.knows?G.knows(p):100,hid=kn<70;
 const attrs=hid?`<div class="small mut attrQ">${G.lang==='is'?`Njósnarinn veit of lítið um hann (${kn}%). Einkunnin er ágiskun.${(s.scouting||[]).includes(p.id)?' Hann er að skoða hann núna.':' Sendu njósnara til að sjá hraða, skot og fleira.'}`:`The scout knows too little about him (${kn}%). The rating is a guess.${(s.scouting||[]).includes(p.id)?' He is watching him now.':' Send a scout to see pace, shooting and more.'}`}</div>`:G.ATTRS.filter(k=>k!=='gk'||p.pos==='GK').map(k=>`<div class="attr"><span>${t(names[k])}</span><div class="bar"><i data-t="${G.atTier(p.a[k])}" style="width:${p.a[k]*5}%"></i></div><b class="n">${p.a[k]}</b></div>`).join('')+(kn<100?`<div class="small mut" style="margin-top:6px">${t('Scouting knowledge')}: ${kn}% ${(S().scouting||[]).includes(p.id)?'· '+t('being scouted'):''}</div>`:'');
 // radarmynd af eiginleikum (sexhyrningur), leikmenn sem ekki eru þekktir fá enga mynd
 const RK=p.pos==='GK'?['gk','pas','pac','sta','def','dri']:['pac','sho','pas','dri','def','sta'];
 const radar=hid?'':(()=>{const R=70,C=90,pt=(i,v)=>{const a=-Math.PI/2+i*Math.PI/3;return [C+Math.cos(a)*R*v,C+Math.sin(a)*R*v]};
  const ring=v=>RK.map((_,i)=>pt(i,v).join(',')).join(' '),poly=RK.map((k,i)=>pt(i,p.a[k]/20).join(',')).join(' ');
  return `<svg viewBox="0 0 180 180" style="width:180px;max-width:100%;display:block;margin:0 auto 6px" role="img" aria-label="${t('Attributes')}">${[.25,.5,.75,1].map(v=>`<polygon points="${ring(v)}" fill="none" stroke="var(--line)"/>`).join('')}
   <polygon points="${poly}" fill="var(--acc)" fill-opacity=".28" stroke="var(--acc)" stroke-width="2"/>${RK.map((k,i)=>{const [x,y]=pt(i,1.2);return `<text x="${x}" y="${y}" font-size="10" fill="var(--mut)" text-anchor="middle" dominant-baseline="middle">${esc(t(names[k]).slice(0,3).toUpperCase())}</text>`}).join('')}</svg>`})();
 let actions='';
 const w=me()?G.windowAt(me().country,s.day):null;
 const lt=p.loan?`<div class="banner">${p.c===s.user?t('On loan from {club} until {date}.',{club:s.clubs[p.loan.from].name,date:G.fmtDate(p.loan.until,{day:'numeric',month:'long'})}):t('On loan at {club} from {from} until {date}.',{club:clubName(p.c),from:s.clubs[p.loan.from].name,date:G.fmtDate(p.loan.until,{day:'numeric',month:'long'})})}</div>`:'';
 if(mine&&p.loan){actions=lt}
 else if(!mine&&p.loan){actions=lt}
 else if(mine&&G.ofUngur(p))actions=`<div class="row"><button class="pri" data-act="renew:${p.id}">${t('Offer new contract')}</button></div><div class="small mut">${esc(G.ungtSvar(p))}</div>`;
 else if(mine){actions=`<div class="row"><button class="pri" data-act="renew:${p.id}">${t('Offer new contract')}</button>${!p.ban?`<button data-act="discban:${p.id}">${t('Disciplinary ban')}</button>`:''}<button data-act="list:${p.id}">${p.listed?t('Remove from transfer list'):t('Add to transfer list')}</button><button data-act="nfs:${p.id}">${p.nfs?t('Allow offers again'):t('Not for sale')}</button><button data-act="loanout:${p.id}" ${w?'':'disabled'}>${t('Loan out')}</button></div>`}
 else if(me()){
  const bid=s.bids.find(b=>b.pid===p.id&&b.buyer===s.user&&['pending','countered','accepted'].includes(b.status));
  if(p.c<0)actions=`<button class="pri" data-act="talks:${p.id}">${t('Offer contract')}</button>`;
  else if(bid)actions=`<div class="banner ok">${t('Offer status')}: ${t(bid.status)}${bid.status==='accepted'?` · <button class="pri" data-act="talks:${p.id}">${t('Agree personal terms')}</button>`:''}</div>`;
  else if(G.ofUngur(p))actions=`<div class="banner">${esc(G.ungtSvar(p))}</div>`;
  else actions=`<div class="row" style="align-items:flex-end">${moneyField('bidFee',Math.max(0,Math.min(G.value(p),Math.floor(me().tbud/1e4)*1e4)),t('Your offer'))}${G.bidTipHtml&&w?G.bidTipHtml(p):''}<button class="pri" data-act="bid:${p.id}" ${w?'':'disabled'}>${t('Make offer')}</button>${G.knows&&G.knows(p)<100?`<button data-act="scout:${p.id}">${t('Send scout')}</button>`:''}<button data-act="loanin:${p.id}" ${w?'':'disabled'} title="${t('Loan fee')}: ${G.money(G.loanInTerms?G.loanInTerms(p).fee:0)}">${t('Ask to loan him')}</button></div><div class="small mut">${w?t('Transfer budget')+': '+G.money(me().tbud)+' · '+t('Interest in your club')+': '+interestText(p):t('The transfer window is closed. Next window opens {date}.',{date:G.fmtDate(G.nextWindow(me().country,s.day).o,{day:'numeric',month:'long'})})}</div>`;
 }
 const caT=(()=>{const r=G.rtRange&&G.rtRange(p),v=r?(r[0]+r[1])/2:G.caOf(p),c=me();return c?tier(v,c.str+4,c.str-8):3})();
 const rTxt=(()=>{const r=G.rtRange&&G.rtRange(p);return r?r[0]+'–'+r[1]:G.caOf(p)})(),mor=p.morale??70;
 modal(`<div class="pHero" style="--pc:${club?club.col[0]:'#5B6E64'}"><div class="pHeroIn">${club?G.crest(club,64):''}<div class="pId"><div class="pTags">${posTag(p)}${altTag(p)} ${G.stadaTakki?G.stadaTakki(p):''}${G.planTakki?G.planTakki(p):''} ${statusTag(p)}</div><h2>${esc(p.n)}</h2><div class="small mut">${p.age} ${t('years old')} · ${esc(p.natName?t(p.natName):t(G.country(p.nat).name))} · ${clubName(p.c)}</div></div>
 <div class="pBig" data-t="${caT}"><span class="k">${t('Rating')}</span><b>${rTxt}</b></div><button data-act="close" class="pX" aria-label="${t('Close')}">✕</button></div>
 <div class="pChips"><span><span class="k">${t('Fitness')}</span> <b>${Math.round(p.cond)}%</b></span><span><span class="k">${t('Morale')}</span> <span class="mor" data-t="${mor>75?4:mor<45?1:3}">${mor>75?t('Good'):mor<45?t('Poor'):t('OK')}</span></span><span><span class="k">${t(G.potTxt?'Ceiling':'Potential')}</span> <b>${potText(p)}</b></span>${G.ambChip?G.ambChip(p):''}</div></div>
 <div class="grid g3 pStats"><div class="stat"><span class="k">${t('Value')}</span><b>${G.money(G.value(p))}</b></div><div class="stat"><span class="k">${t('Wage')}</span><b>${G.money(p.wage)}<span class="small mut">/${t('wk')}</span></b>${p.c>=0?`<span class="small ${mine&&p.ce-s.day<183?'cw':'mut'}">${t('Contract until')} ${G.fmtDate(p.ce,{month:'short',year:'numeric'})}</span>`:''}</div><div class="stat"><span class="k">${t('Average rating')}</span><b>${avgR}</b><span class="small mut">${G.fjT(p.st.apps,['leikur','leikir'],['game','games'])} · ${G.fjT(p.st.g,['mark','mörk'],['goal','goals'])} · ${G.fjT(p.st.as,['stoðsending','stoðsendingar'],['assist','assists'])}</span></div></div>
 <div class="grid g2"><div style="display:flex;flex-direction:column;gap:8px">${attrs}</div><div class="small pInfo" style="display:flex;flex-direction:column;gap:6px">
 ${radar}${G.ambInfo?G.ambInfo(p):''}${mine&&G.talkLog?G.talkLog(p):''}${p.inj?`<div class="banner bad">${t('Injured')}${G.injName(p)?': '+esc(G.injName(p)):''} · ${Math.ceil(p.inj)} ${t('days')}</div>`:''}${p.ban&&p.disc?`<div class="banner warn">${t('Disciplinary ban')} · ${p.ban} ${t('match(es)')}</div>`:''}${p.ban?`<div class="banner bad">${t('Suspended')} · ${p.ban} ${t('match(es)')}</div>`:''}
 </div></div>${mine&&!p.loan&&G.planHtml?G.planHtml(p):''}${p.hx&&p.hx.length?`<h3 style="margin:10px 0 4px">${t('Career')}</h3><table class="small"><tr><th>${t('Season')}</th><th>${t('Club')}</th><th class="n">${t('Apps')}</th><th class="n">${t('Goals')}</th><th class="n">${t('Assists')}</th><th class="n">${t('Avg. rating')}</th></tr>${p.hx.slice().reverse().map(h=>`<tr><td>${esc(h[0])}</td><td>${esc(h[1])}</td><td class="n">${h[2]}</td><td class="n">${h[3]}</td><td class="n">${h[4]}</td><td class="n">${G.dec(h[5],2)}</td></tr>`).join('')}</table>`:''}${actions}`)
};
const interestText=p=>{const i=G.interest(p,me());return i>.75?t('High'):i>.45?t('Medium'):i>.15?t('Low'):t('None')};
function modal(html){closeModal();const m=document.createElement('div');m.className='modal';m.id='modal';m.innerHTML=`<div class="card" role="dialog" aria-modal="true">${html}</div>`;m.addEventListener('click',e=>{if(e.target===m)closeModal()});document.body.append(m)}
function closeModal(){const m=$('#modal');if(m)m.remove()}
G.closeModal=closeModal;G.modal=modal;

// ---- Samningaviðræður ----
function openTalks(pid,renew){
 const s=S(),p=player(pid);let tk=(s.talks||[]).find(x=>x.pid===pid&&x.status==='open');
 if(!tk){const r=G.startTalks(p,(s.bids.find(b=>b.pid===pid&&b.status==='accepted')||{}).fee||0,renew);if(!r.ok){toast(r.msg);return}tk=r.talks}
 modal(`<div class="row sp"><h2>${renew?t('New contract'):t('Personal terms')}: ${esc(p.n)}</h2><button data-act="close" aria-label="${t('Close')}">✕</button></div>
 <div class="banner warn">${t('{player} asks for {wage} per week as a {role} player.',{player:p.n,wage:G.money(tk.demand),role:t(tk.role)})} ${t('Round')} ${tk.rounds+1}/5.</div>${tk.note?`<div class="banner">${esc(tk.note)}</div>`:''}
 ${logHtml(tk.log)}
 <div class="grid g3"><div>${moneyField('tkWage',tk.rounds?tk.demand*.97:tk.demand*.88,t('Weekly wage'))}<button type="button" class="small" data-set="tkWage:${tk.demand}">${t('Give him what he asks')} (${G.money(tk.demand)})</button></div>
 <label class="small">${t('Years')}<select id="tkYears">${[1,2,3,4,5].filter(y=>!tk.maxY||y<=tk.maxY).map(y=>`<option ${y===tk.years?'selected':''}>${y}</option>`).join('')}</select></label>
 <label class="small">${t('Squad role')}<select id="tkRole">${G.ROLES.map(([r])=>`<option value="${r}" ${r===tk.role?'selected':''}>${t(r)}</option>`).join('')}</select></label></div>
 <div class="small mut">${t('Wage budget')}: ${G.money(me().wbud)} · ${t('current wages')} ${G.money(G.clubWages(s.user))}${tk.fee?' · '+t('Agreed fee')+' '+G.money(tk.fee):''}</div>
 <div class="row"><button class="pri" data-act="tkgo:${tk.id}">${t('Offer contract')}</button><button data-act="close">${t('Cancel')}</button></div>`)
}

// ---- Leikaðferð ----
function roleBar(c,shape){
 const i=UI.sel;if(i===null||i===undefined||!shape[i])return '';const cur=shape[i][0],base=G.FORMATIONS[c.formation][i][0],o0=G.ROLE_OPTS[base]||G.ROLE_OPTS[cur];if(!o0)return '';
 // valkostir miðast við upphaflegu stöðuna í leikkerfinu, svo alltaf sé hægt að breyta til baka (t.d. AM → ST)
 const opts=[...new Set([base,...o0])];
 return `<div class="row" style="margin:8px 0"><span class="small mut">${t('Change this position')}:</span>${opts.map(o=>`<button data-act="role:${i}:${o}" aria-pressed="${o===cur}">${o}</button>`).join('')}</div>`
}
function tactics(){
 const c=me();if(!c.lineup||!c.lineup.xi||c.lineup.xi.length!==G.shapeOf(c).length)G.autoLineup(c);
 // óleikfærir (meiddir/í banni) fara úr liðinu en stöðunni er haldið tómri svo þú getir valið sjálfur
 c.lineup.xi=c.lineup.xi.map(id=>{const p=id&&player(id);return p&&p.c===c.id&&!p.inj&&!p.ban&&!(p.intl>G.S.day)?id:null});
 const empty=c.lineup.xi.filter(x=>!x).length;
 const shape=G.shapeOf(c),xi=c.lineup.xi.map(player),bench=c.lineup.bench.map(player).filter(Boolean);
 const others=G.squad(c.id).filter(p=>!xi.includes(p)&&!bench.includes(p));
 // valin staða: listinn raðast eftir getu í henni. Valinn leikmaður: völlurinn sýnir muninn í hverri stöðu.
 const slot=UI.sel!=null&&shape[UI.sel]?UI.sel:null,sPos=slot!=null?shape[slot][0]:null,sNow=slot!=null&&xi[slot]?G.ratingIn(xi[slot],sPos):null,cand=UI.selP!=null?player(UI.selP):null;
 const dif=d=>`<em class="dif ${d>=0?'up':'dn'}">${d>0?'+':''}${d}</em>`;
 const toks=shape.map(([pos,x,y],i)=>{const p=xi[i];return `<button class="tok ${UI.sel===i?'sel':''} ${p&&G.posFit(p,pos)<.9?'bad':''}" draggable="true" data-drag="s:${i}" data-drop="s:${i}" style="left:${y*100}%;top:${(1-x)*92+4}%" data-act="slot:${i}" title="${p?esc(p.n)+' · '+[p.pos,...G.pos2s(p)].join(', '):''}"><span class="c">${p?G.ratingIn(p,pos):'?'}</span><span class="nm">${p?esc(G.sn(p.n)):t('Empty')}</span><span class="ps">${pos}</span>${cand&&p!==cand?dif(G.ratingIn(cand,pos)-(p?G.ratingIn(p,pos):0)):''}</button>`}).join('');
 const bySlot=l=>sPos?l.slice().sort((a,b)=>G.ratingIn(b,sPos)-G.ratingIn(a,sPos)):l;
 const row=(p,where)=>`<tr class="click${p===cand?' me':''}" draggable="true" data-drag="p:${p.id}" data-act="pick:${p.id}"><td>${posTag(p)}</td><td>${esc(p.n)}${altTag(p)}</td><td class="n">${rt(sPos?G.ratingIn(p,sPos):G.caOf(p),c.str+4,c.str-8)}</td><td class="n">${sPos&&sNow!=null?dif(G.ratingIn(p,sPos)-sNow):''}</td><td class="n">${Math.round(p.cond)}%</td><td>${statusTag(p)}${where==='bench'?` <span class="small mut">${t('Bench')}</span>`:''}</td></tr>`;
 return `<div class="grid g2"><div class="card"><div class="row sp"><h2>${t('Tactics')}</h2><button class="pri" data-act="bestxi">${t('Best XI')}</button></div>
 <label class="small autoxi" title="${t('The assistant picks the best available team before every match.')}"><input type="checkbox" data-act="autoxi" ${c.autoXI?'checked':''}> ${t('Assistant picks the team')}</label>
 <div class="row"><label class="small">${t('Formation')} <select id="formation">${Object.keys(G.FORMATIONS).map(f=>`<option ${f===c.formation?'selected':''}>${f}</option>`).join('')}</select></label>
 <label class="small">${t('Mentality')} <select id="style"><option value="-1" ${c.style==-1?'selected':''}>${t('Defensive')}</option><option value="0" ${c.style==0?'selected':''}>${t('Balanced')}</option><option value="1" ${c.style==1?'selected':''}>${t('Attacking')}</option></select></label></div>${G.tacTip?G.tacTip(c):''}
 ${empty?`<div class="banner warn">${G.fjT(empty,['staða er tóm','stöður eru tómar'],['position is empty','positions are empty'])}. ${t('Drag a player there or press Best XI. Empty positions are filled automatically before the match.')}</div>`:''}<div class="small tacHint">${cand?t('Click a position for {player}. The numbers show the difference.',{player:cand.n}):sPos?t('Choose a player for {pos}. The list is sorted by ability in that position.',{pos:sPos}):t('Drag players between positions, onto the bench or off the team. Or tap a position and then another position or a player.')}</div><div class="pitchEd">${toks}</div>${G.stadaTip?G.stadaTip(shape,xi):''}${roleBar(c,shape)}${G.posLegend?G.posLegend():''}</div>
 <div class="card"><h3>${t('Substitutes')} (${bench.length}/7)</h3><div class="dropzone" data-drop="bench"><table>${bySlot(bench).map(p=>row(p,'bench')).join('')||`<tr><td class="empty">${t('Drag players here')}</td></tr>`}</table></div><h3>${t('Reserves')}</h3><div class="dropzone" data-drop="res"><table>${bySlot(others).map(p=>row(p)).join('')}</table></div></div></div>`
}
function bindTactics(){
 const c=me();
 $('#formation').onchange=e=>{
  // halda sömu ellefu leikmönnum og raða þeim í stöður nýja kerfisins eftir því hvar þeir passa best
  const old=c.lineup&&c.lineup.xi?c.lineup.xi.filter(x=>x!=null):[];c.formation=e.target.value;c.roles=null;
  const ps=old.map(id=>S().players.find(p=>p.id===id)).filter(p=>p&&p.c===c.id&&!p.inj);
  if(ps.length===11){const shape=G.FORMATIONS[c.formation],order=shape.map((x,i)=>i).sort((a,b)=>(shape[a][0]==='GK'?-1:0)-(shape[b][0]==='GK'?-1:0)),xi=new Array(11).fill(null),left=ps.slice();
   for(const i of order){left.sort((a,b)=>G.ratingIn(b,shape[i][0])-G.ratingIn(a,shape[i][0]));xi[i]=left.shift().id}
   c.lineup={...c.lineup,xi}}else G.autoLineup(c);
  UI.sel=null;G.save();G.render()};
 $('#style').onchange=e=>{c.style=+e.target.value;G.save();const tp=$('#tacTip');if(tp&&G.tacTip)tp.outerHTML=G.tacTip(c)};
}
// Færa leikmenn: src/dst = 's:<staða>' | 'p:<leikmaður>' | 'bench' | 'res'
function moveLineup(src,dst){
 const c=me(),l=c.lineup;l.bench=l.bench||[];
 const idOf=k=>k.startsWith('s:')?l.xi[+k.slice(2)]:k.startsWith('p:')?+k.slice(2):null;
 const pid=idOf(src);if(pid==null)return;const p=player(pid);
 const where=id=>{const xi=l.xi.indexOf(id);if(xi>=0)return 's:'+xi;if(l.bench.includes(id))return 'bench';return 'res'};
 const from=src.startsWith('s:')?src:where(pid);
 const remove=(id)=>{const i=l.xi.indexOf(id);if(i>=0)l.xi[i]=null;l.bench=l.bench.filter(x=>x!==id)};
 if(dst.startsWith('s:')||dst.startsWith('p:')&&where(+dst.slice(2)).startsWith('s:')){
  const si=dst.startsWith('s:')?+dst.slice(2):l.xi.indexOf(+dst.slice(2));
  if(p.inj||p.ban){toast(t('{player} is not available.',{player:p.n}));return}
  const other=l.xi[si];if(other===pid)return;
  remove(pid);l.xi[si]=pid;
  if(other!=null){ // skipta: hinn fer þangað sem þessi var
   if(from.startsWith('s:'))l.xi[+from.slice(2)]=other;else if(from==='bench')l.bench.push(other);
  }
 }else if(dst==='bench'||dst.startsWith('p:')&&where(+dst.slice(2))==='bench'){
  if(l.bench.includes(pid))return;
  if(l.bench.length>=7&&!from.startsWith('s:')){toast(t('The bench is full (7).'));return}
  remove(pid);l.bench.push(pid);if(l.bench.length>7)l.bench.length=7;
 }else{remove(pid)}
 G.save()
}
document.addEventListener('dragstart',e=>{const el=e.target.closest&&e.target.closest('[data-drag]');if(!el)return;e.dataTransfer.setData('text/plain',el.dataset.drag);e.dataTransfer.effectAllowed='move';el.classList.add('dragging')});
document.addEventListener('dragend',e=>{document.querySelectorAll('.dragging,.over').forEach(x=>x.classList.remove('dragging','over'))});
document.addEventListener('dragover',e=>{const el=e.target.closest&&e.target.closest('[data-drop],[data-drag^="p:"]');if(!el)return;e.preventDefault();document.querySelectorAll('.over').forEach(x=>x!==el&&x.classList.remove('over'));el.classList.add('over')});
document.addEventListener('drop',e=>{const el=e.target.closest&&e.target.closest('[data-drop],[data-drag^="p:"]');if(!el)return;e.preventDefault();const src=e.dataTransfer.getData('text/plain');if(!src)return;
 const dst=el.dataset.drop&&el.dataset.drop.startsWith('s:')?el.dataset.drop:el.dataset.drag&&el.dataset.drag.startsWith('p:')?el.dataset.drag:el.dataset.drop;
 if(dst&&dst!==src){moveLineup(src,dst);UI.sel=null;G.render()}});
function pickPlayer(pid){
 const c=me(),l=c.lineup;
 const p=player(pid);if(p.inj||p.ban){toast(t('{player} is not available.',{player:p.n}));return}
 if(UI.sel===null||UI.sel===undefined){UI.selP=UI.selP===pid?null:pid;G.render();return} // leikmaður fyrst, svo staða
 const cur=l.xi[UI.sel],bi=l.bench.indexOf(pid),xi=l.xi.indexOf(pid);
 if(xi>=0)l.xi[xi]=cur;else if(bi>=0)l.bench[bi]=cur;
 l.xi[UI.sel]=pid;l.bench=l.bench.filter(Boolean);UI.sel=null;G.save();G.render()
}

// ---- Leikir og deild ----
function fixtures(){
 const s=S(),lg=G.leagueOf(me()),cupT=(s.cups||[]).flatMap(c=>c.rounds.flatMap(r=>(r.ties||[]).filter(f=>f.h===s.user||f.a===s.user))),list=lg.fixtures.filter(f=>f.h===s.user||f.a===s.user).concat(cupT).sort((a,b)=>a.d-b.d);
 return `<div class="card"><h2>${t('Fixtures')} · ${esc(lg.name)} ${G.seasonLabel(lg.country,lg.season)}</h2><div class="scroll"><table class="fxT">${list.map(f=>{const home=f.h===s.user,opp=s.clubs[home?f.a:f.h],res=f.hg===null?'':(home?f.hg-f.ag:f.ag-f.hg);return `<tr class="${f.hg===null&&f===G.userFixture()?'me':''}"><td class="small mut"><span class="fxW">${G.fmtDate(f.d,{weekday:'short'})} </span>${G.fmtDate(f.d,{day:'numeric',month:'short'})}</td><td class="small">${home?t('H'):t('A')}</td><td>${G.crest(opp,22)} <b>${esc(opp.name)}</b>${(()=>{if(f.cup)return '';const ol=G.leagueOf(opp);if(!ol)return '';const k=G.standings(ol).findIndex(r=>r.id===opp.id);return k>=0&&G.standings(ol)[k].p>0?` <span class="small mut">(${G.ord(k+1)})</span>`:''})()}</td><td class="small mut">${f.cup?esc(G.cupName(G.cupOf(f)))+' · '+esc(G.roundName(G.cupOf(f),f.ri)):t('Round {n}',{n:f.r})}</td><td class="n">${f.hg===null?'':`<b>${f.hg} – ${f.ag}</b>${f.pen?` <span class="small mut">(${f.pen[0]}–${f.pen[1]} ${t('pens')})</span>`:''} <span class="dot ${f.w!=null?(f.w===s.user?'W':'L'):res>0?'W':res<0?'L':'D'}"></span>`}</td></tr>`}).join('')}</table></div></div>`
}
function cups(){
 const s=S(),list=(s.cups||[]).filter(c=>c.kind==='euro'||c.country===me().country).sort((a,b)=>(b.entrants.includes(s.user)-a.entrants.includes(s.user))||(a.kind==='euro')-(b.kind==='euro'));
 if(!list.length)return `<div class="card"><h2>${t('Cups')}</h2><p class="mut">${t('No cup competitions right now.')}</p></div>`;
 return list.map(c=>{const inIt=c.entrants.includes(s.user),out=inIt&&!c.alive.includes(s.user);
  const head=`<div class="row sp"><h2>${esc(G.cupName(c))}</h2><span class="small ${inIt&&!out?'':'mut'}">${c.done?t('Winner')+': <b>'+esc(s.clubs[c.winner].name)+'</b>':inIt?(out?t('Knocked out'):t('Still in it')):t('Not taking part')}</span></div>`;
  const rounds=c.rounds.map((r,ri)=>{
   if(r.type==='group'&&r.groups){return `<h3 style="margin-top:10px">${esc(G.roundName(c,ri))}</h3><div class="grid g2">${r.groups.map((g,gi)=>{const rows=G.groupTable(c,r,gi),mineG=g.clubs.includes(s.user);
     const games=mineG?r.ties.filter(x=>x.g===gi&&(x.h===s.user||x.a===s.user)).map(x=>`<tr class="me"><td class="small">${G.fmtDate(x.d,{day:'numeric',month:'short'})}</td><td style="text-align:right">${esc(s.clubs[x.h].name)}</td><td class="n">${x.hg===null?t('vs'):x.hg+' – '+x.ag}</td><td>${esc(s.clubs[x.a].name)}</td></tr>`).join(''):'';
     return `<div><div class="k">${t('Group')} ${'ABCDEFGH'[gi]}</div><table>${rows.map((x,i)=>`<tr class="${x.id===s.user?'me':''}"><td class="n">${i+1}</td><td>${i<2?'<b>':''}${esc(s.clubs[x.id].name)}${i<2?'</b>':''}</td><td class="n small">${x.p}</td><td class="n small">${x.gf}:${x.ga}</td><td class="n"><b>${x.pts}</b></td></tr>`).join('')}</table>${games?`<table class="small">${games}</table>`:''}</div>`}).join('')}</div>`}
   if(!r.ties)return `<div class="small mut">${esc(G.roundName(c,ri))} · ${G.fmtDate(r.d,{day:'numeric',month:'short'})} · ${t('Not drawn yet')}</div>`;
   const ties=r.ties.filter(x=>c.kind==='euro'||x.h===s.user||x.a===s.user||(c.size>>ri)<=16);
   const more=r.ties.length-ties.length;
   return `<h3 style="margin-top:10px">${esc(G.roundName(c,ri))} <span class="small mut">· ${G.fmtDate(r.d,{day:'numeric',month:'short'})}</span></h3><table>${ties.map(x=>`<tr class="${x.h===s.user||x.a===s.user?'me':''}"><td style="text-align:right">${x.w===x.h?'<b>':''}${esc(s.clubs[x.h].name)}${x.w===x.h?'</b>':''}</td><td class="n" style="width:90px;text-align:center">${x.hg===null?t('vs'):`${x.hg} – ${x.ag}`}${x.leg?`<div class="small mut" style="white-space:normal">${x.leg===1?t('1st leg'):t('2nd leg')+(x.agg?' · '+t('agg.')+' '+x.agg[0]+'–'+x.agg[1]:'')}</div>`:''}${x.pen?`<div class="small mut">${x.pen[0]}–${x.pen[1]} ${t('pens')}</div>`:''}</td><td>${x.w===x.a?'<b>':''}${esc(s.clubs[x.a].name)}${x.w===x.a?'</b>':''}</td></tr>`).join('')}</table>${more>0?`<div class="small mut">+ ${more} ${t('other ties')}</div>`:''}`}).reverse().join('');
  return `<div class="card">${head}${bracket(c)}${rounds}</div>`}).join('');
}
// keppnistré: útsláttarumferðir frá 16 liða úrslitum sem dálkar
function bracket(c){const s=S(),cols=[];
 c.rounds.forEach((r,ri)=>{if(r.type==='group'||r.type==='qual'||(c.pre&&ri===0)||!r.ties||!r.ties.length)return;const pairs=r.ties.filter(x=>!x.leg||x.leg===2);if(pairs.length>8)return;cols.push({ri,pairs})});
 if(!cols.length)return '';
 const nm=id=>id==null?'?':esc(s.clubs[id].name);
 const sc=x=>x.hg==null?'':x.agg?`${x.agg[0]}–${x.agg[1]}`:`${x.hg}–${x.ag}`;
 return `<div class="bracket">${cols.map(col=>`<div class="bcol"><div class="k">${esc(G.roundName(c,col.ri))}</div>${col.pairs.map(x=>{const lo=x.w!=null?(x.w===x.h?x.a:x.h):null,h=x.leg===2?x.a:x.h,a=x.leg===2?x.h:x.a,ag=x.agg&&x.leg===2?[x.agg[1],x.agg[0]]:null;
  const line=(id,g)=>`<div class="bt ${id===s.user?'me':''} ${lo===id?'lo':''}"><span>${nm(id)}</span><b>${g??''}</b></div>`;
  const g1=x.hg==null?null:ag?ag[0]:x.leg===2?x.ag:x.hg,g2=x.hg==null?null:ag?ag[1]:x.leg===2?x.hg:x.ag;
  return `<div class="btie">${line(h,g1)}${line(a,g2)}</div>`}).join('')}</div>`).join('')}</div>`
}
function league(){
 const s=S();UI.league=UI.league||(me()?G.leagueOf(me()).id:s.leagues[0].id);
 const lg=s.leagues.find(l=>l.id===UI.league),rows=G.standings(lg),n=rows.length,zones=G.leagueZones?G.leagueZones(lg):[];
 const tiers=s.leagues.filter(l=>l.country===lg.country).length;
 const sc=s.players.filter(p=>p.c>=0&&lg.clubs.includes(p.c)&&p.st.g>0).sort((a,b)=>b.st.g-a.st.g).slice(0,10);
 return `<div class="row"><label class="small">${t('League')} <select id="leagueSel">${s.leagues.map(l=>`<option value="${l.id}" ${l.id===lg.id?'selected':''}>${esc(t(G.country(l.country).name))} · ${esc(l.name)}</option>`).join('')}</select></label></div>
 <div class="grid gs"><div class="card"><h2>${esc(lg.name)} ${G.seasonLabel(lg.country,lg.season)}</h2><div class="scroll"><table class="lgT${Math.max(...lg.clubs.map(k=>s.clubs[k].name.length))>12?' lgL':''}"><tr><th class="n">#</th><th>${t('Club')}</th><th class="n">${t('P')}</th><th class="n">${t('W')}</th><th class="n">${t('D')}</th><th class="n">${t('L')}</th><th class="n hm">${t('GF')}</th><th class="n hm">${t('GA')}</th><th class="n">${t('GD')}</th><th class="n">${t('Pts')}</th><th>${t('Form')}</th></tr>
 ${rows.map((r,i)=>{const zc={champ:'var(--acc)',up:'var(--acc)',po:'#eab308',rpo:'#f97316',down:'var(--red)'},band=zc[zones[i]]||'transparent';return `${lg.split&&!lg.split.none&&i===lg.split.top.length?`<tr class="splitRow"><td colspan="11"><span>${t('Bottom half')}</span></td></tr>`:''}${lg.split&&!lg.split.none&&i===0?`<tr class="splitRow"><td colspan="11"><span>${t('Top half')}</span></td></tr>`:''}<tr class="${r.id===s.user?'me':''}"><td class="n" style="box-shadow:inset 4px 0 ${band}">${i+1}</td><td>${G.crest(s.clubs[r.id],22)} ${esc(s.clubs[r.id].name)}${(()=>{const pr=lg.rankPrev&&lg.rankPrev[r.id];if(!pr||!r.p)return '';const d=pr-(i+1);return d>0?` <span class="small" style="color:var(--acct)" title="${t('Last week')}: ${pr}.">▲${d}</span>`:d<0?` <span class="small" style="color:var(--red)" title="${t('Last week')}: ${pr}.">▼${-d}</span>`:''})()}</td><td class="n">${r.p}</td><td class="n">${r.w}</td><td class="n">${r.d}</td><td class="n">${r.l}</td><td class="n hm">${r.gf}</td><td class="n hm">${r.ga}</td><td class="n">${r.gf-r.ga>0?'+':''}${r.gf-r.ga}</td><td class="n"><b>${r.pts}</b></td><td class="fm">${r.form.split('').map(x=>`<span class="dot ${x}" title="${({W:t('W'),D:t('D'),L:t('L')})[x]}">${({W:t('W'),D:t('D'),L:t('L')})[x]}</span>`).join('')}</td></tr>`}).join('')}</table></div>${(()=>{const has=k=>zones.includes(k);const it=(c,l)=>`<span><i style="background:${c}"></i>${t(l)}</span>`;const leg=[has('champ')?it('var(--acc)','Champions'):'',has('up')?it('var(--acc)','Promotion'):'',has('po')?it('#eab308','Play-offs'):'',has('rpo')?it('#f97316','Relegation play-off'):'',has('down')?it('var(--red)','Relegation'):''].join('');return leg?`<div class="zoneLeg small mut">${leg}</div>`:''})()}</div>
 <div class="card"><h3>${t('Top scorers')}</h3><table>${sc.map((p,i)=>`<tr class="click" data-act="player:${p.id}"><td class="n">${i+1}</td><td>${esc(p.n)}<div class="small mut">${esc(s.clubs[p.c].name)}</div></td><td class="n"><b>${p.st.g}</b></td></tr>`).join('')||`<tr><td class="empty">${t('No goals yet')}</td></tr>`}</table></div></div>`
}

// ---- Félagaskipti ----
function transfers(){
 const _c=me();if(_c&&UI.search._for!==_c.id){UI.search._for=_c.id;UI.search.league='c:'+_c.country;UI.search.nat=''}
 const s=S(),c=me();if(!c)return `<div class="card empty">${t('You need a club to make transfers.')}</div>`;
 const w=G.windowAt(c.country,s.day),nw=G.nextWindow(c.country,s.day);
 const ban=w?`<div class="banner ok">${t('The {name} transfer window is open until {date}.',{name:t(w.name),date:G.fmtDate(w.cl,{day:'numeric',month:'long'})})}</div>`:`<div class="banner warn">${t('The transfer window is closed. Next window opens {date}.',{date:G.fmtDate(nw.o,{day:'numeric',month:'long',year:'numeric'})})} ${t('Free agents can be signed at any time.')}</div>`;
 const tabs=[['search','Search'],['offers','Offers'],['history','History']].map(([k,l])=>`<button data-act="ttab:${k}" aria-pressed="${UI.tab===k}">${t(l)}</button>`).join('');
 let body='';
 if(UI.tab==='search'){
  if(UI.search._club!==c.id){UI.search._club=c.id;UI.search.maxValue=String(Math.max(2e5,Math.round(c.tbud/1e5)*1e5))}
  const q=UI.search,res=G.searchPlayers({...q,maxValue:q.maxValue?+q.maxValue:Infinity});
  body=`<div class="row"><input id="sText" placeholder="${t('Name or club')}" value="${esc(q.text)}" style="flex:1 1 180px">
  <select id="sPos" aria-label="${t('All positions')}"><option value="">${t('All positions')}</option>${['GK','DF','MF','FW',...G.POSITIONS.slice(1)].map(x=>`<option value="${x}" ${q.pos===x?'selected':''}>${x}${G.posName?' · '+esc(G.posName(x)):''}</option>`).join('')}</select></div>
  <details class="mkF" id="mkF" ${(q.open??innerWidth>=760)?'open':''}><summary>${t('More filters')}${mkSum(q)}</summary><div class="row">
  <select id="sLeague"><option value="">${t('All leagues')}</option>${[...new Set(s.leagues.map(l=>l.country))].map(cc=>`<optgroup label="${esc(t(G.country(cc).name))}"><option value="c:${cc}" ${q.league==='c:'+cc?'selected':''}>${t('All of {country}',{country:t(G.country(cc).name)})}</option>${s.leagues.filter(l=>l.country===cc).map(l=>`<option value="${l.id}" ${q.league===l.id?'selected':''}>${esc(l.name)}</option>`).join('')}</optgroup>`).join('')}</select>
  <select id="sNat" aria-label="${t('Nationality')}"><option value="">${t('Any nationality')}</option>${[...new Set(s.leagues.map(l=>l.country))].map(cc=>`<option value="${cc}" ${q.nat===cc?'selected':''}>${esc(t(G.country(cc).name))}</option>`).join('')}</select>
  <label class="small">${t('Max age')} <input id="sAge" type="number" min="16" max="40" value="${q.maxAge}" style="width:70px"></label>
  <label class="small">${t('Max value')} <input id="sVal" type="number" step="100000" min="0" value="${q.maxValue}" style="width:130px"> <b class="small">${q.maxValue?G.money(+q.maxValue):''}</b></label>
  <label class="small"><input id="sFree" type="checkbox" ${q.free?'checked':''}> ${t('Free agents')}</label>
  <label class="small mkAll"><input id="sAll" type="checkbox" ${q.all?'checked':''}> ${t('Show all columns')}</label>
  </div></details>
  <div class="scroll"><table class="sqT mkT${q.all?' all':''}"><tr>${[['pos','Pos'],['name','Name','nm'],['ca','Rating','n'],['pot','Pot.','n'],['age','Age','n'],['club','Club'],['value','Value','n'],['wage','Wage','n'],['contract','Contract','n']].map(([k,l,c])=>sortHead('tsort',q.sort,q.dir,k,l,c)).join('')}</tr>
  ${res.slice(0,UI.search.lim||80).map(p=>`<tr class="click" data-act="player:${p.id}"><td>${posTag(p)}</td><td class="nm"><b>${esc(p.n)}</b>${altTag(p)}<span class="mkS small mut">${esc(p.c>=0?s.clubs[p.c].name:t('Free agent'))}</span></td><td class="n">${rtp(p,c.str+4,c.str-8)}</td><td class="n mut">${potText(p)}</td><td class="n">${p.age}</td><td class="cl">${clubName(p.c)}</td><td class="n">${G.money(G.value(p))}</td><td class="n">${G.money(p.wage)}</td><td class="n">${p.c>=0?contractLeft(p):'—'}</td></tr>`).join('')}</table></div>${res.length>(UI.search.lim||80)?`<div class="row moreRow"><span class="small mut">${t('Showing {a} of {b}',{a:UI.search.lim||80,b:res.length})}</span><button data-act="tmore">${t('Show more')}</button></div>`:''}`
 }else if(UI.tab==='offers'){
  const mine=s.bids.filter(b=>b.dir==='out'&&b.buyer===s.user).slice(-30).reverse(),inc=s.bids.filter(b=>b.dir==='in').slice(-30).reverse();
  const st=b=>`<span class="pos ${b.status==='done'?'MF':['rejected','collapsed','expired','withdrawn'].includes(b.status)?'FW':'GK'}">${t(b.status)}</span>`;
  body=`<h3>${t('Your offers')}</h3><table>${mine.map(b=>{const p=player(b.pid);return p?`<tr class="click" data-act="player:${p.id}"><td>${esc(p.n)}</td><td class="small">${clubName(b.seller)}</td><td class="n">${G.money(b.fee)}</td><td>${st(b)}</td></tr>`:''}).join('')||`<tr><td class="empty">${t('No offers yet')}</td></tr>`}</table>
  <h3>${t('Offers for your players')}</h3><table>${inc.map(b=>{const p=player(b.pid);return p?`<tr><td>${esc(p.n)}</td><td class="small">${clubName(b.buyer)}</td><td class="n">${G.money(b.fee)}</td><td>${st(b)}</td><td>${b.status==='pending'?`<button class="small" data-act="in:${b.id}:accept">${t('Accept')}</button> <button class="small" data-act="in:${b.id}:counter">${t('Ask for more')}</button> <button class="small dang" data-act="in:${b.id}:reject">${t('Reject')}</button>`:''}</td></tr>`:''}).join('')||`<tr><td class="empty">${t('No offers yet')}</td></tr>`}</table>`
 }else{
  body=`<table>${s.history.slice(0,80).map(h=>`<tr><td class="small mut">${G.fmtDate(h.day,{day:'numeric',month:'short',year:'numeric'})}</td><td>${esc(h.name)}</td><td class="small">${h.from>=0?esc(s.clubs[h.from].name):t('Free agent')} → ${esc(s.clubs[h.to].name)}</td><td class="n">${h.fee?G.money(h.fee):t('Free')}</td></tr>`).join('')}</table>`
 }
 return `${ban}${UI.tab==='search'&&G.mkPicks?G.mkPicks():''}<div class="card"><div class="row sp"><h2>${t('Transfers')}</h2><span class="small mut">${t('Transfer budget')} <b>${G.money(c.tbud)}</b> · ${t('Wage budget')} <b>${G.money(c.wbud)}</b>/${t('wk')}</span></div><div class="tabs">${tabs}</div>${body}</div>`
}
// hvaða síur eru virkar þótt þær séu faldar
function mkSum(q){const s=S(),l=[];if(q.league)l.push(q.league.startsWith('c:')?t(G.country(q.league.slice(2)).name):(s.leagues.find(x=>x.id===q.league)||{}).name||'');if(q.nat)l.push(t(G.country(q.nat).name));if(q.maxAge<40)l.push('≤ '+q.maxAge+' '+t('years old'));if(q.maxValue)l.push('≤ '+G.money(+q.maxValue));if(q.free)l.push(t('Free agents'));return l.length?` <span class="mut">${esc(l.filter(Boolean).join(' · '))}</span>`:''}
function bindSearch(){
 const q=UI.search,map={sText:'text',sPos:'pos',sLeague:'league',sAge:'maxAge',sVal:'maxValue',sNat:'nat'};
 for(const id in map){const el=$('#'+id);if(el)el.onchange=()=>{q[map[id]]=id==='sAge'?+el.value:el.value;q.lim=0;G.render();bindSearch()}}
 const mf=$('#mkF');if(mf)mf.ontoggle=()=>{q.open=mf.open};const al=$('#sAll');if(al)al.onchange=()=>{q.all=al.checked;G.render();bindSearch()};
 const f=$('#sFree');if(f)f.onchange=()=>{q.free=f.checked;G.render();bindSearch()};
}

// ---- Fjármál, félag, ferill ----
function finances(){
 const s=S(),c=me(),fin=c.fin||[],sum=(k,n)=>G.sum(fin.slice(0,n).map(x=>x[k]||0));
 const col=n=>{const inc=sum('tv',n)+sum('spons',n)+sum('gate',n)+sum('off',n),out=sum('wages',n)+sum('ops',n);return {inc,out,net:inc-out}};
 const a=col(4),b=col(26),wk=Math.min(26,fin.length);
 const line=(lbl,k,neg)=>`<tr><td>${t(lbl)}</td><td class="n" ${neg?'style="color:var(--red)"':''}>${neg?'−':''}${G.money(sum(k,4))}</td><td class="n" ${neg?'style="color:var(--red)"':''}>${neg?'−':''}${G.money(sum(k,26))}</td></tr>`;
 // staðan yfir tíma: geymd vikulega; eldri færslur án stöðu eru reiknaðar aftur á bak
 const pts=[];{let bal=c.bal;for(let i=0;i<wk;i++){const f=fin[i];const v=f.bal!=null?f.bal:bal;pts.push(v);bal=v-((f.tv||0)+(f.spons||0)+(f.gate||0)-(f.wages||0)-(f.ops||0))}pts.reverse()}
 let chart='';if(pts.length>=3){const W=600,H=150,lo=Math.min(...pts),hi=Math.max(...pts),pad=Math.max((hi-lo)*.12,Math.abs(hi)*.02,1),mn=lo<0?Math.min(0,lo-pad):lo-pad,mx=hi+pad,rg=(mx-mn)||1,X=i=>i/(pts.length-1)*W,Y=v=>H-8-(v-mn)/rg*(H-16);
  const path=pts.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join(' ');
  chart=`<svg class="finChart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${t('Balance over time')}">${mn<0?`<line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" class="zero"/>`:''}<path d="${path} L${W} ${H} L0 ${H} Z" class="area"/><path d="${path}" class="ln"/></svg><div class="row sp small mut"><span>${G.fmtDate(fin[wk-1].day,{day:'numeric',month:'short'})}</span><span>${t('Lowest')} ${G.money(Math.min(...pts))} · ${t('Highest')} ${G.money(hi)}</span><span>${t('Today')}</span></div>`}
 // félagaskipti tímabilsins
 const lg=G.leagueOf(c),since=lg&&lg.fixtures.length?Math.min(...lg.fixtures.map(f=>f.d))-60:s.day-365;
 const hist=s.history.filter(h=>h.day>=since&&(h.to===c.id||h.from===c.id));
 const spent=G.sum(hist.filter(h=>h.to===c.id).map(h=>h.fee||0)),got=G.sum(hist.filter(h=>h.from===c.id).map(h=>h.fee||0));
 const big=G.squad(c.id).slice().sort((x,y)=>(y.wage||0)-(x.wage||0)).slice(0,5);
 const wb=G.clubWages(c.id),pct=Math.round(wb/Math.max(1,c.wbud)*100);
 return `${G.finShort&&wk?G.finShort(b.net/wk):''}<div class="grid g3 finTop"><div class="card"><span class="k">${t('Balance')}</span><h1 style="${c.bal<0?'color:var(--red)':''}">${G.money(c.bal)}</h1><div class="small mut">${b.net>=0?t('Running at a profit'):t('Running at a loss')} · ${G.money(Math.abs(b.net/Math.max(1,wk)))}/${t('wk')}</div></div><div class="card"><span class="k">${t('Transfer budget')}</span><h1>${G.money(c.tbud)}</h1><div class="small mut">${t('This season')}: ${t('spent')} ${G.money(spent)} · ${t('received')} ${G.money(got)}</div></div><div class="card"><span class="k">${t('Wage budget')}</span><h1>${G.money(c.wbud)}<span class="small mut">/${t('wk')}</span></h1><div class="meter"><i style="width:${Math.min(100,pct)}%;${pct>100?'background:var(--red)':''}"></i></div><div class="small mut">${t('Current wages')} ${G.money(wb)} (${pct}%)</div></div></div>
 ${flowCard(c,sum)}
 ${budgetCard(c,wb)}
 ${chart?`<div class="card"><h2>${t('Balance over time')}</h2>${chart}</div>`:''}
 <div class="grid g2"><div class="card"><h2>${t('Income and costs')}</h2><table><tr><th></th><th class="n">${t('Last 4 weeks')}</th><th class="n">${wk===1?(G.lang==='is'?'Síðasta vika':'Last week'):t('Last {n} weeks',{n:wk||26})}</th></tr>${line('TV money','tv')}${line('Sponsors','spons')}${line('Ticket sales','gate')}${line('Wages','wages',1)}${line('Running costs','ops',1)}${G.officeFinRow?G.officeFinRow(c,sum):''}<tr><td><b>${t('Total')}</b></td><td class="n"><b style="color:${a.net<0?'var(--red)':'inherit'}">${G.money(a.net)}</b></td><td class="n"><b style="color:${b.net<0?'var(--red)':'inherit'}">${G.money(b.net)}</b></td></tr></table>
 <div class="small mut" style="margin-top:8px">${t('Board confidence')}: ${Math.round(c.conf)}/100 · ${t('Target')}: ${t(c.target)}${G.vowTag?G.vowTag(c):''}</div></div>
 <div class="card"><h2>${t('Highest earners')}</h2><table>${big.map(p=>`<tr class="click" data-act="player:${p.id}"><td><span class="pos ${G.POS_GROUP[p.pos]}">${p.pos}</span></td><td>${esc(p.n)}</td><td class="n">${G.money(p.wage||0)}/${t('wk')}</td><td class="n small mut">${p.ce?G.fmtDate(p.ce,{month:'short',year:'numeric'}):''}</td></tr>`).join('')}</table>
 ${hist.length?`<h3 style="margin-top:14px">${t('Transfers this season')}</h3><table>${hist.slice(0,8).map(h=>`<tr><td>${h.to===c.id?'<b style="color:var(--acct)">'+t('IN')+'</b>':'<b style="color:var(--red)">'+t('OUT')+'</b>'}</td><td>${esc(h.name)}</td><td class="small mut">${esc(h.to===c.id?(s.clubs[h.from]||{}).name||t('Free agent'):(s.clubs[h.to]||{}).name||t('Free agent'))}</td><td class="n">${h.fee?G.money(h.fee):t('Free')}</td></tr>`).join('')}</table>`:''}</div></div>`
}
// peningaflæðið síðustu 4 vikur: tekjur og gjöld sem staflaðar stikur
function flowCard(c,sum){
 const I=[['tv','TV money','var(--mk-news)'],['spons','Sponsors','var(--t4)'],['gate','Ticket sales','var(--amb)']],O=[['wages','Wages','var(--red)'],['ops','Running costs','var(--mut)']],offS=sum;
 sum=(k,n)=>k==='offOut'?Math.max(0,-offS('off',n)):k==='offIn'?Math.max(0,offS('off',n)):offS(k,n);if(sum('offIn',4))I.push(['offIn','Office','var(--acc)']);if(sum('offOut',4))O.push(['offOut','Office projects','var(--mk-dilemma)']); // framkvæmdir og félagsmál teljast með, annars stangast þetta á við töfluna
 const ti=G.sum(I.map(x=>sum(x[0],4))),to=G.sum(O.map(x=>sum(x[0],4))),mx=Math.max(ti,to,1);
 const bar=(L,tot)=>`<div class="flowB" style="width:${Math.max(4,tot/mx*100)}%">${L.map(([k,l,col])=>{const v=sum(k,4);return v>0?`<i style="flex:${v};background:${col}" title="${t(l)}: ${G.money(v)}"></i>`:''}).join('')}</div><div class="flowL small">${L.map(([k,l,col])=>`<span><i style="background:${col}"></i>${t(l)} <b>${G.money(sum(k,4))}</b></span>`).join('')}</div>`;
 if(!(ti||to))return '';
 return `<div class="card flow"><div class="row sp"><h2>${t('Last 4 weeks')}</h2><b class="${ti-to<0?'neg':'pos'}">${ti-to>=0?'+':'−'}${G.money(Math.abs(ti-to))}</b></div>
 <div class="flowR"><div class="k">${t('Where the money comes from')} · ${G.money(ti)}</div>${bar(I,ti)}</div>
 <div class="flowR"><div class="k">${t('Where the money goes')} · ${G.money(to)}</div>${bar(O,to)}</div></div>`
}
// skipting fjárheimilda: færa á milli kaupfjár og launasvigrúms (1 á viku í laun = 52 í kaupfé), og biðja stjórnina um meira
function budgetCard(c,wb){
 const pool=c.tbud+c.wbud*52,minW=Math.ceil(wb/50)*50,maxW=Math.max(minW,Math.floor(pool/52/50)*50),cur=G.clamp(c.wbud,minW,maxW);
 const lg=G.leagueOf(c),asked=c.budAsk===(lg?lg.id+':'+lg.season:'');
 return `<details class="card finD" ${UI.budOpen??innerWidth>=760?'open':''} ontoggle="G.UI.budOpen=this.open"><summary><h2>${t('Budget split')}</h2></summary><div class="small mut">${t('Move money between the transfer budget and the wage budget. The wage budget can never go below the wages you already pay.')}</div>
 <input type="range" id="budSplit" class="slider" min="${minW}" max="${maxW}" step="50" value="${cur}" style="width:100%;margin:12px 0" ${maxW<=minW?'disabled':''} oninput="(function(v){document.getElementById('budW').textContent=G.money(v)+'/'+G.t('wk');document.getElementById('budT').textContent=G.money(Math.max(0,${pool}-v*52))})(+this.value)">
 <div class="row sp"><div><span class="k">${t('Transfer budget')}</span><h3 id="budT">${G.money(Math.max(0,pool-cur*52))}</h3></div><div style="text-align:right"><span class="k">${t('Wage budget')}</span><h3 id="budW">${G.money(cur)}/${t('wk')}</h3></div></div>
 <div class="row" style="margin-top:8px"><button class="pri" data-act="budapply">${t('Apply')}</button><button data-act="budask" ${asked?'disabled':''}>${asked?t('Already asked this season'):t('Ask the board for more money')}</button></div></details>`
}
// mánaðarlegt endurmat stjórnarinnar heldur skiptingu notandans (sem tilfærslu frá grunni stjórnarinnar, ekki uppsafnaða)
// og aukafénu frá stjórninni, en kaupféð fer aldrei yfir 90% af því sem félagið á
G.applyUserBudget=c=>{const wages=G.clubWages(c.id);
 if(c.budExtra)c.tbud+=c.budExtra;
 if(c.userShift){const w=G.clamp(c.wbud+c.userShift,Math.ceil(wages/50)*50,Math.floor((c.wbud+c.tbud/52)/50)*50);c.tbud-=(w-c.wbud)*52;c.wbud=w}
 c.tbud=Math.max(0,Math.round(Math.min(c.tbud,Math.max(0,c.bal*.9))/1e3)*1e3)};
G.askBudget=()=>{const s=S(),c=me(),lg=G.leagueOf(c),key=lg?lg.id+':'+lg.season:'';if(c.budAsk===key)return {ok:false,msg:t('Already asked this season')};
 const wages=G.clubWages(c.id),spare=c.bal-c.tbud-wages*13,need=Math.max(c.tbud*.06,G.tierEconomy(c.country,c.tier).tv*.015);
 // fjárskortur eyðir ekki beiðni tímabilsins
 if(spare<need)return {ok:false,msg:t('The board refuses: the club cannot afford more right now.')+' '+t('(Money left after budgets and three months of wages: {m})',{m:G.money(Math.max(0,spare))})};
 const rows=G.standings(lg),rank=rows.findIndex(r=>r.id===c.id)+1,row=lg.table[c.id]||{p:0},n=lg.clubs.length,inCharge=s.day-s.manager.joined;
 if(row.p<5||inCharge<45)return {ok:false,msg:t('The board wants to see some results first. Ask again in a few weeks.')};
 c.budAsk=key;
 // stjórnin metur hvernig gengur: traust, staða miðað við væntingar og síðustu leikir
 const last=lg.fixtures.filter(f=>f.hg!==null&&(f.h===c.id||f.a===c.id)).slice(-5),form=G.sum(last.map(f=>{const gf=f.h===c.id?f.hg:f.ag,ga=f.h===c.id?f.ag:f.hg;return gf>ga?1:gf<ga?-1:0}))/Math.max(1,last.length);
 const score=(c.conf-50)/30+(c.expect-rank)/Math.max(3,n*.2)+form*.5,chance=G.clamp(.15+score*.35,0,.85);
 const why=t('(Board trust {c}/100, place {r}, expected {e}.)',{c:Math.round(c.conf),r:rank,e:c.expect});
 if(c.conf<35||G.rand()>chance){c.conf=Math.max(0,c.conf-2);
  return {ok:false,msg:(c.conf<35||score<0?t('The board refuses: results are not good enough to justify more spending.'):t('The board says no this time. Keep winning and they may change their mind next season.'))+' '+why}}
 const grant=Math.round(spare*(.3+.4*Math.min(1,chance/.85))/1e4)*1e4;c.tbud+=grant;c.budExtra=(c.budExtra||0)+grant;return {ok:true,msg:t('The board is pleased with how things are going and gives you an extra {m} for transfers.',{m:G.money(grant)})}};
function staffCard(){
 if(!G.staff)return '';const st=G.staff();
 return `<div class="card"><h3>${t('Staff')}</h3><table>${Object.entries(G.STAFF_ROLES).map(([k,r])=>{const l=st[k];return `<tr><td><b>${esc(G.lang==='is'?r.is:r.en)}</b><div class="small mut">${esc(G.lang==='is'?r.desc.is:r.desc.en)}</div></td><td class="n">${'★'.repeat(l)}${'☆'.repeat(5-l)}<div class="small mut">${G.money(G.staffWage(l))}/${t('wk')}</div></td><td class="n">${l<5?`<button data-act="staff:${k}">${t('Hire better')} · ${G.money(G.staffFee(l+1))}</button>`:''}</td></tr>`}).join('')}</table></div>`
}
const datN=n=>G.lang==='is'?G.dat(n):n; // „gegn Val“
function recordsCard(){
 const s=S(),R=(s.records||{})[s.user];if(!R)return '';const row=(k,v)=>v?`<tr><td>${t(k)}</td><td>${v}</td></tr>`:'';
 return `<div class="card"><h3>${t('Club records')}</h3><table>${row('Biggest win',R.bigWin&&`<b>${R.bigWin.sc}</b> ${t('vs')} ${esc(datN(R.bigWin.opp))} <span class="small mut">${esc(R.bigWin.season)}</span>`)}${row('Heaviest defeat',R.bigLoss&&`<b>${R.bigLoss.sc}</b> ${t('vs')} ${esc(datN(R.bigLoss.opp))} <span class="small mut">${esc(R.bigLoss.season)}</span>`)}${row('Record attendance',R.att&&`<b>${G.num(R.att.n)}</b> ${t('vs')} ${esc(datN(R.att.opp))}`)}${row('Most goals in a season',R.goals&&`<b>${R.goals.g}</b> · ${esc(R.goals.n)} <span class="small mut">${esc(R.goals.season)}</span>`)}${row('Best league finish',R.finish&&`<b>${R.finish.rank}.</b> ${esc(R.finish.league)} <span class="small mut">${esc(R.finish.season)}</span>`)}</table></div>`
}
function club(){
 const c=me(),youth=G.squad(c.id).filter(p=>p.age<=19);
 return `${G.hverfaKort?G.hverfaKort(c):''}<div class="grid g2"><div class="card"><div class="row">${G.crest(c,64)}<div><h1>${esc(c.name)}</h1><div class="mut">${esc(t(G.country(c.country).name))} · ${esc(G.leagueOf(c).name)}</div></div></div>
 <table><tr><td>${t('Reputation')}</td><td class="n">${c.rep}/100</td></tr>${G.groundOf&&G.groundOf(c)?`<tr><td>${G.lang==='is'?'Heimavöllur':'Home ground'}</td><td class="n">${esc(G.groundOf(c).n)}</td></tr>`:''}<tr><td>${t('Stadium capacity')}</td><td class="n">${G.num(G.seatsOf?G.seatsOf(c):c.cap)}</td></tr><tr><td>${t('Training facilities')}</td><td class="n">${'★'.repeat(c.fac)}${'☆'.repeat(5-c.fac)}</td></tr><tr><td>${t('Youth facilities')}</td><td class="n">${'★'.repeat(c.youth)}${'☆'.repeat(5-c.youth)}</td></tr><tr><td>${t('Board target')}</td><td class="n">${t(c.target)}</td></tr><tr><td>${t('Board confidence')}</td><td class="n">${Math.round(c.conf)}/100</td></tr></table>
 ${G.officeHtml?`<div class="row"><button data-act="nav:office">${t('Open the office')}</button></div>`:`<div class="row"><button data-act="upgrade:fac">${t('Improve training')} · ${G.money(upCost(c,'fac'))}</button><button data-act="upgrade:youth">${t('Improve youth academy')} · ${G.money(upCost(c,'youth'))}</button><button data-act="upgrade:cap">${t('Expand stadium')} · ${G.money(upCost(c,'cap'))}</button></div>`}</div>
 <div class="card"><h3>${t('Youth players')}</h3><table>${youth.map(p=>`<tr class="click" data-act="player:${p.id}"><td>${posTag(p)}</td><td>${esc(p.n)}${altTag(p)}</td><td class="n">${p.age}</td><td class="n">${rt(G.caOf(p))}</td><td class="n mut">${potText(p)}</td></tr>`).join('')||`<tr><td class="empty">${t('New youth players arrive every March.')}</td></tr>`}</table></div></div>${staffCard()}${recordsCard()}`
}
const upCost=(c,k)=>{const eco=G.tierEconomy(c.country,c.tier);return Math.round((k==='cap'?eco.tv*.25:eco.tv*.15*(k==='fac'?c.fac:c.youth))/1e4)*1e4};
// ---- Fjölmiðlar ----
const OUTLET_HUE=o=>{let h=0;for(const ch of String(o||''))h=(h*31+ch.charCodeAt(0))%360;return h};
function mediaCard(n,lead){return `<article class="pcard ${n.kind}${lead?' lead':''}" style="--oh:${OUTLET_HUE(n.outlet)}">${n.pic?`<div class="ppic">${G.pressPic(n.pic,n.id,n)}</div>`:''}<div class="ptxt"><div class="k"><span class="mast">${esc(n.outlet)}</span> · ${G.fmtDate(n.day,{day:'numeric',month:'short'})}</div><b>${esc(n.title)}</b><p>${esc(n.body)}</p><div class="small mut">${esc(G.nameOf?G.nameOf(n.author):n.author)}${n.role?', '+esc(n.role):''}</div></div></article>`}
function press(){const s=S(),list=s.media||[];return `<div class="card"><h2>${t('Press & pundits')}</h2><div class="small mut">${t('What the (fictional) media are saying about you and your club.')}</div><div class="press news">${list.slice(0,UI.prLim||18).map((n,i)=>mediaCard(n,i===0)).join('')||`<div class="empty">${t('Nothing yet. Play some matches.')}</div>`}</div>${list.length>(UI.prLim||18)?`<div class="row" style="justify-content:center"><button data-act="prmore">${t('Show more')}</button></div>`:''}</div>`}
function avatarEditor(m){
 const a=m.avatar,O=G.AVATAR_OPT,sw=(k,list)=>`<div class="avrow"><span class="small mut">${t(AVL[k])}</span><div class="avsw">${list.map(v=>`<button class="sw ${a[k]===v?'on':''}" style="background:${v}" data-act="av:${k}:${v.replace('#','')}" aria-label="${v}"></button>`).join('')}</div></div>`,
  sel=(k,list)=>`<div class="avrow"><span class="small mut">${t(AVL[k])}</span><div class="avsw">${list.map(v=>`<button class="small ${a[k]===v?'pri':''}" data-act="av:${k}:${v}">${t(AVN[v]||v)}</button>`).join('')}</div></div>`;
 return `<div class="card"><div class="row sp"><h3>${t('Your look')}</h3><button class="small" data-act="avrand">${t('Random')}</button></div><div class="small mut">${t('This is how you appear in the news and press photos.')}</div>
 <div class="avwrap"><div>${G.avatarCard(a,150)}</div><div class="aved">${sw('skin',O.skin)}${sel('hair',O.hair)}${sw('hairCol',O.hairCol)}${sel('beard',O.beard)}${sel('glasses',O.glasses)}${sel('outfit',O.outfit)}${sw('outfitCol',O.outfitCol)}</div></div>
 <div class="small mut">${t('Or pick a ready-made look')}:</div><div class="avpre">${G.AVATAR_PRESETS.map((p,i)=>`<button class="avp" data-act="avpre:${i}">${G.avatarCard(p,56)}</button>`).join('')}</div></div>`
}
const AVL={skin:'Skin',hair:'Hair',hairCol:'Hair colour',beard:'Beard',glasses:'Glasses',outfit:'Outfit',outfitCol:'Outfit colour'};
const AVN={short:'Short',buzz:'Buzz cut',side:'Side parting',curly:'Curly',long:'Long',bun:'Bun',ponytail:'Ponytail',mohawk:'Mohawk',bald:'Bald',none:'None',stubble:'Stubble',full:'Full beard',goatee:'Goatee',moustache:'Moustache',round:'Round glasses',square:'Square',sun:'Sunglasses',suit:'Suit',tracksuit:'Tracksuit',coat:'Coat',hoodie:'Hoodie',polo:'Polo'};
function achCard(){
 if(!G.ACH)return '';const s=S(),got=s.ach||{},n=Object.keys(got).length;
 const aw=(s.awards||[]).slice(0,6);
 return `<div class="card"><h2>${t('Achievements')} <span class="small mut">${n}/${G.ACH.length}</span></h2><div class="grid g2">${G.ACH.map(a=>`<div class="stat${got[a.id]?'':' las'}"><span class="k">${got[a.id]?G.fmtDate(got[a.id],{day:'numeric',month:'short',year:'numeric'}):t('Locked')}</span><b>${esc(G.lang==='is'?a.is:a.en)}</b><div class="small mut">${esc(G.lang==='is'?a.d.is:a.d.en)}</div></div>`).join('')}</div></div>
 ${aw.length?`<div class="card"><h2>${t('Season awards')}</h2>${aw.map(r=>`<h3 style="margin-top:8px">${esc(r.league)} ${esc(r.season)}</h3><table><tr><td>${t('Champions')}</td><td><b>${esc(r.champ)}</b></td></tr><tr><td>${t('Player of the season')}</td><td>${r.poty?esc(r.poty.n)+' <span class="small mut">'+esc(r.poty.club)+'</span>':'–'}</td></tr><tr><td>${t('Top scorer')}</td><td>${r.top?esc(r.top.n)+' <span class="small mut">'+esc(r.top.club)+' · '+r.top.g+'</span>':'–'}</td></tr><tr><td>${t('Young player of the season')}</td><td>${r.young?esc(r.young.n)+' <span class="small mut">'+esc(r.young.club)+'</span>':'–'}</td></tr><tr><td>${t('Team of the season')}</td><td class="small">${r.team.map(x=>esc(x.n)).join(', ')}</td></tr></table>`).join('')}</div>`:''}`
}
function career(){
 const s=S(),m=s.manager;if(!m.avatar&&G.randomAvatar)m.avatar=G.randomAvatar(m.name);const vac=s.clubs.filter(c=>c.vacant&&c.id!==s.user).sort((a,b)=>b.rep-a.rep).slice(0,25);
 return `${G.avatarCard?avatarEditor(m):''}${G.profCard?G.profCard():''}<div class="grid g2"><div class="card"><h2>${esc(m.name)}</h2><div class="grid g2"><div class="stat"><span class="k">${t('Reputation')}</span><b>${Math.round(m.rep)}/100</b></div><div class="stat"><span class="k">${t('Trophies')}</span><b>${m.trophies.length}</b></div><div class="stat"><span class="k">${t('Personal savings')}</span><b>${G.money(m.cash||0)}</b></div></div>
 <div class="small mut">${t('Clubs offer jobs to managers with a reputation close to their own. Win titles and beat expectations to climb from small leagues to the biggest ones.')}</div>
 <h3>${t('History')}</h3><table>${m.seasons.map(x=>`<tr><td>${esc(x.season)}</td><td>${esc(x.club)}</td><td class="small">${x.sacked?t('Sacked'):x.left?t('Left'):esc(x.league)+' · '+x.rank+'/'+x.of}</td></tr>`).join('')||`<tr><td class="empty">${t('Your first season is under way.')}</td></tr>`}</table>
 ${m.trophies.length?`<h3>${t('Trophies')}</h3><ul>${m.trophies.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>
 <div class="card"><h2>${t('Job vacancies')}</h2><table>${vac.map(c=>`<tr><td>${G.crest(c,22)} ${esc(c.name)}<div class="small mut">${esc(t(G.country(c.country).name))} · ${esc(G.leagueOf(c).name)}</div></td><td class="n">${t('Rep.')} ${c.rep}</td><td><button class="small" data-act="apply:${c.id}">${t('Apply for the job')}</button></td></tr>`).join('')||`<tr><td class="empty">${t('No vacancies right now.')}</td></tr>`}</table></div></div>${achCard()}`
}
// ---- Búð (prufuhamur) ----
function shop(){
 const s=S(),c=me(),w=s.shop;w.gold=w.gold||0;w.inj=w.inj||{};
 return `<div class="card"><h2>${t('Shop')} · ${t('test mode')}</h2><div class="banner warn">${t('Simulated payments. No card numbers and no real charges.')}</div>
 <div class="row sp"><b>${w.gold} ${t('gold')}</b><label class="small"><input type="checkbox" id="adult"> ${t('I am 18 or older and accept the test purchase.')}</label></div>
 <div class="grid g3"><div class="stat"><span class="k">${t('Gold')}</span><b>100</b><div class="small mut">990 ISK ${t('(test)')}</div><button class="pri" data-act="buy:gold">${t('Buy')}</button></div>
 <div class="stat"><span class="k">${t('Cash injection')}</span><b>${G.money(Math.round(G.tierEconomy(c.country,c.tier).tv*.08))}</b><div class="small mut">${t('30 gold · once per season')}</div><button data-act="buy:cash">${t('Buy')}</button></div>
 <div class="stat"><span class="k">${t('New kit colours')}</span><b>${t('Kit')}</b><div class="small mut">${t('25 gold · cosmetic only')}</div><button data-act="buy:kit">${t('Buy')}</button></div></div>
 <div class="small mut">${t('Gold can also be earned: +25 for winning a league.')}</div></div>`
}
function buy(item){
 const s=S(),w=s.shop,c=me();if(!$('#adult')?.checked){toast(t('Confirm that you are 18 or older first.'));return}
 if(item==='gold'){w.gold+=100;toast(t('Test purchase confirmed.'))}
 else if(item==='cash'){const key=G.leagueOf(c).id+G.leagueOf(c).season;if(w.inj[key])return toast(t('Already used this season.'));if(w.gold<30)return toast(t('Not enough gold.'));w.gold-=30;w.inj[key]=1;const v=Math.round(G.tierEconomy(c.country,c.tier).tv*.08);c.bal+=v;c.tbud+=v;toast(t('Test purchase confirmed.'))}
 else if(item==='kit'){if(w.gold<25)return toast(t('Not enough gold.'));w.gold-=25;c.kitX=1;c.col=[G.pick(['#0ea5e9','#e11d48','#22c55e','#a855f7','#f59e0b','#111827']),'#ffffff'];toast(t('Test purchase confirmed.'))}
 G.save();G.render()
}
// ---- Stillingar ----
function settings(){
 return `<div class="card"><h2>${t('Settings')}</h2><div class="grid g3">
 <label class="small">${t('Language')}<select id="setLang"><option value="en" ${G.lang==='en'?'selected':''}>English</option><option value="is" ${G.lang==='is'?'selected':''}>Íslenska</option></select></label>
 <label class="small">${t('Currency')}<select id="setCur">${Object.keys(G.fx).map(k=>`<option ${G.currency===k?'selected':''}>${k}</option>`).join('')}</select></label>
 <label class="small">${t('3D quality')}<select onchange="try{localStorage.vs2q=this.value}catch(e){}"><option value="ultra" ${(G.R3&&G.R3.quality())==='ultra'?'selected':''}>${t('Ultra (real players, about 5 MB extra)')}</option><option value="mid" ${(G.R3&&G.R3.quality())==='mid'?'selected':''}>${t('Real players, simpler light (phones)')}</option><option value="high" ${(G.R3&&G.R3.quality())==='high'?'selected':''}>${t('High (shadows, sharp)')}</option><option value="low" ${(G.R3&&G.R3.quality())==='low'?'selected':''}>${t('Low (faster)')}</option></select></label></div>
 <div class="row"><button class="dang" data-act="newgame">${t('Start a new career')}</button></div><div class="small mut">${t('Your career is saved in this browser automatically.')}</div></div>
 ${G.abendingKort?G.abendingKort():''}${G.naediKort?G.naediKort():''}${G.hljKort?G.hljKort():''}
 ${G.mediaPeople?(()=>{const pp=G.mediaPeople(),cn=G.customNames(),row=n=>`<label class="small">${esc(n)}<input data-rename="${esc(n)}" value="${esc(cn[n]||'')}" placeholder="${esc(n)}"></label>`;
  return `<div class="card"><h2>${t('Pundits and gossip writers')}</h2><div class="small mut">${t('Give the pundits and gossip columnists your own names, for example your friends. The names are only saved in this browser and are not part of the game for anyone else. Leave a field empty to use the default name.')}</div>
  <h3>${t('Pundits')}</h3><div class="grid g3">${pp.pundits.map(row).join('')}</div><h3>${t('Gossip writers')}</h3><div class="grid g3">${pp.jokers.map(row).join('')}</div></div>`})():''}
 ${G.verndKort?G.verndKort():''}${G.teljaKort?G.teljaKort():''}`
}

// ---- Nýr leikur: byrjunarskjárinn er í start.js ----
const renderNew=()=>G.startScreen();

// ---- Atburðir ----
// „Meira“-blaðið í síma lokast ef smellt er utan við hnappana
document.addEventListener('click',e=>{const n=document.getElementById('nav');if(n&&n.classList.contains('open')&&!e.target.closest('#nav button'))n.classList.remove('open')});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const n=document.getElementById('nav');if(n)n.classList.remove('open')}});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;
 const [a,x,y]=el.dataset.act.split(':'),s=S();
 if(a.startsWith('net')&&G.netAction){G.netAction(a,x,y);return}
 if(a==='svopen'){UI.view='saves';G.render();G.savesOpen();return}
 if(a.startsWith('sv')&&G.savesAction){G.savesAction(...el.dataset.act.split(':'));return}
 if(a==='navmore'){const n=$('#nav'),o=n.classList.toggle('open');el.setAttribute('aria-expanded',o);return}
 if(a==='nav'){UI.view=x;UI.sel=null;UI.selP=null;closeModal();G.render();if(x==='saves')G.savesOpen();if(x==='transfers')bindSearch();if(x==='league')bindLeague();if(x==='settings')bindSettings();window.scrollTo(0,0);return}
 if(a==='revdone'){const r=S().review;if(r)r.seen=true;UI.view='home';G.save();G.render();return}
 if(a==='msg'){UI.msg=+x;G.render();if(innerWidth<=980)toMsg();return}
 if(a==='tmore'){UI.search.lim=(UI.search.lim||80)+80;G.render();bindSearch();return}
 if(a==='discban'){const p=player(+x);if(p){p.ban=1;p.disc=1;p.morale=Math.max(0,p.morale-15);toast(t('{player} is suspended for 1 match by the club.',{player:p.n}));G.closeModal&&G.closeModal();G.autoLineupIfNeeded();G.save();G.render()}return}
 if(a==='av'){const m=s.manager;m.avatar[x]=['skin','hairCol','outfitCol'].includes(x)?'#'+y:y;G.save();G.render();return}
 if(a==='avrand'){s.manager.avatar=G.randomAvatar(Math.random());G.save();G.render();return}
 if(a==='avpre'){s.manager.avatar={...G.AVATAR_PRESETS[+x]};G.save();G.render();return}
 if(a==='goss'){const r=G.answerGossip(x,y);if(r.msg)toast(r.msg);G.save();G.render();return}
 if(a==='bribe'){const r=G.answerBribe(x,y);toast(r.msg);G.save();G.render();return}
 if(a==='prmore'){const y=scrollY;UI.prLim=(UI.prLim||18)+18;G.render();scrollTo(0,y);return}
 if(a==='readall'){s.inbox.forEach(m=>m.read=true);G.render();return}
 if(a==='player'){G.openPlayer(+x);return}
 if(a==='close'){closeModal();return}
 if(a==='ssort'){nextSort(UI.sq,x);G.render();return}
 if(a==='tsort'){nextSort(UI.search,x);G.render();bindSearch();return}
 if(a==='bid'){const r=G.makeBid(+x,readMoney('bidFee'));toast(t(r.msg));if(r.ok){closeModal();G.save()}return}
 if(a==='talks'){openTalks(+x,false);return}
 if(a==='renew'){openTalks(+x,true);return}
 if(a==='tkgo'){const r=G.offerContract(x,readMoney('tkWage'),+$('#tkYears').value,$('#tkRole').value);if(r.done||r.ok){toast(r.msg);closeModal();G.save();G.render()}else{const tk=(s.talks||[]).find(z=>z.id===x);if(tk&&tk.status==='open'){openTalks(tk.pid,tk.renew);G.save()}else{toast(r.msg);closeModal()}}return}
 if(a==='rebid'){openRebid(x);return}
 if(a==='rebidgo'){const r=G.rebid(x,readMoney('rbFee'));G.save();if(!r.ok){toast(t(r.msg));return}if(r.accepted){closeModal();toast(r.msg);G.render();return}openRebid(x);if(r.done)G.render();return}
 if(a==='counterok'){const r=G.acceptCounter(x);toast(t(r.msg||'Offer sent.'));G.save();G.render();return}
 if(a==='in'){if(y==='counter'){const b=s.bids.find(z=>z.id===x),p=player(b.pid);openAsk(b.id);return}const r=G.answerIncoming(x,y,0);if(r.msg)toast(r.msg);G.save();G.render();return}
 if(a==='incask'){const r=G.answerIncoming(x,'counter',readMoney('askFee'));G.save();if(r.open){openAsk(x);return}closeModal();if(r.msg)toast(r.msg);G.render();return}
 if(a==='incacc'){const r=G.answerIncoming(x,'accept',0);closeModal();if(r.msg)toast(r.msg);G.save();G.render();return}
 if(a==='scout'){const r=G.scoutPlayer(+x);toast(r.msg);G.save();G.openPlayer(+x);return}
 if(a==='staff'){const r=G.staffUpgrade(x);toast(r.msg);G.save();G.render();return}
 if(a==='loanout'){const r=G.loanOut(+x);toast(r.msg);G.save();if(r.ok){closeModal();G.render()}else G.openPlayer(+x);return}
 if(a==='loanin'){const r=G.loanIn(+x);toast(r.msg);G.save();G.openPlayer(+x);return}
 if(a==='nfs'){const r=G.toggleNotForSale(player(+x));toast(r.msg);G.save();G.openPlayer(+x);return}
 if(a==='rant'){const r=G.answerRant(+x,y);if(r.msg)toast(r.msg);G.save();G.render();return}
 if(a==='list'){const p=player(+x);p.listed=!p.listed;if(p.listed)p.nfs=false;toast(p.listed?t('{player} is now on the transfer list.',{player:p.n}):t('{player} is no longer listed.',{player:p.n}));G.save();G.openPlayer(p.id);return}
 if(a==='job'){const r=G.acceptJob(x);toast(r.msg);UI.view='home';UI.msg=null;G.save();G.render();return}
 if(a==='jobno'){s.manager.offers=(s.manager.offers||[]).filter(o=>o.id!==x);toast(t('You declined the offer.'));G.render();return}
 if(a==='apply'){const r=G.applyForJob(+x);toast(r.msg);G.save();G.render();return}
 if(a==='budapply'){const c=me(),el=$('#budSplit');if(!el)return;const wb=G.clubWages(c.id),pool=c.tbud+c.wbud*52,w=G.clamp(+el.value,Math.ceil(wb/50)*50,Math.floor(pool/52));c.userShift=(c.userShift||0)+(w-c.wbud);c.wbud=w;c.tbud=Math.max(0,Math.round((pool-w*52)/1e3)*1e3);G.save();G.toast(t('Budgets updated.'));G.render();return}
 if(a==='budask'){const r=G.askBudget();G.save();G.toast(r.msg);if(r.ok)G.inbox({type:'board',title:t('Extra transfer money'),body:r.msg});G.render();return}
 if(a==='train'){const c=me();c.training={focus:'bal',int:'norm',...(c.training||{}),[x]:y};G.save();G.render();return}
 if(a==='role'){const c=me();c.roles=c.roles&&c.roles.f===c.formation?c.roles:{f:c.formation,o:{}};c.roles.o[+x]=y;UI.sel=null;G.save();G.render();return}
 if(a==='slot'){const i=+x;if(UI.selP!=null){const id=UI.selP;UI.selP=null;UI.sel=i;pickPlayer(id);return}if(UI.sel!==null&&UI.sel!==undefined&&UI.sel!==i){moveLineup('s:'+UI.sel,'s:'+i);UI.sel=null;G.render();return}UI.sel=UI.sel===i?null:i;G.render();return}
 if(a==='pick'){pickPlayer(+x);return}
 if(a==='autoxi'){const c=me();c.autoXI=!c.autoXI;if(c.autoXI)G.autoLineup(c);G.save();G.render();toast(c.autoXI?t('The assistant will pick the team before every match.'):t('You pick the team yourself.'));return}
 if(a==='bestxi'){G.autoLineup(me());UI.sel=null;G.save();G.render();toast(t('Best available team picked.'));return}
 if(a==='ttab'){UI.tab=x;G.render();bindSearch();return}
 if(a==='upgrade'&&!G.officeHtml){const c=me(),cost=upCost(c,x);if(c.bal<cost)return toast(t('Not enough money.'));if(x!=='cap'&&c[x]>=5)return toast(t('Already at the highest level.'));c.bal-=cost;if(x==='cap')c.cap=Math.round(c.cap*1.15/100)*100;else c[x]++;toast(t('Upgrade complete.'));G.save();G.render();return}
 if(a==='buy'){buy(x);return}
 if(a==='newgame'){modal(`<h2>${t('Start a new career? Your current save will be replaced.')}</h2><div class="row"><button class="dang" data-act="newyes">${t('Yes, start over')}</button><button data-act="close">${t('Cancel')}</button></div>`);return}
 if(a==='newyes'){closeModal();G.clearSave();G.S=null;UI.newState=null;UI.preview=null;try{localStorage.removeItem('vs2seed')}catch{};UI.seed=null;G.render();return}
 if(a==='theme'){G.setTheme(x);return}
});
// prompt og confirm virka ekki alls staðar: einfaldir gluggar í staðinn
function prompt2(b){const v=Math.round(Math.max(b.fee*1.25,G.value(player(b.pid))*1.2)/1e4)*1e4;return v}
function bindLeague(){const el=$('#leagueSel');if(el)el.onchange=()=>{UI.league=el.value;G.render();bindLeague()}}
function bindSettings(){
 $('#setLang').onchange=e=>{G.lang=e.target.value;try{localStorage.vs2lang=G.lang}catch{}G.render();bindSettings()};
 $('#setCur').onchange=e=>{G.currency=e.target.value;try{localStorage.vs2cur=G.currency}catch{}G.render();bindSettings()};
}
G.setTheme=mode=>{document.documentElement.classList.toggle('dark',mode==='dark');try{localStorage.vs2look=mode}catch{};G.clubColors&&G.clubColors();document.querySelectorAll('[data-act^="theme"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.act==='theme:'+mode))};

// ---- Continue ----
G.onContinue=()=>{closeModal();
 if(!G.S)return;
 if(G.S.net){G.netContinue&&G.netContinue();return}
 if(G.liveMatch&&G.liveMatch()){G.returnToMatch();return}
 if(S().review&&!S().review.seen&&UI.view!=='review'){UI.view='review';G.render();return}
 if(UI.view==='review'&&S().review){S().review.seen=true;G.save()}
 if(G.todayUserFixture()){
  // á síðunni fyrir leik byrjar takkinn leikinn (sama leið og síðast) í stað þess að gera ekki neitt
  if(UI.view==='prematch'){const b=document.querySelector(`[data-act="${lastWay()==='q'?'mquick':'mwatch'}"]`);if(b){b.click();return}}
  UI.view='prematch';G.render();window.scrollTo(0,0);return}
 const btn=$('#continue');btn.disabled=true;
 setTimeout(()=>{
  const r=G.continueGame();btn.disabled=false;G.save();
  if(r.stop==='review'){UI.view='review';G.render();window.scrollTo(0,0);return}
  if(r.stop==='match'){UI.view='prematch';G.render();window.scrollTo(0,0);return}
  UI.view='home';UI.msg=G.brefFremst();G.render();if(r.stop==='inbox')toMsg()
 },10)
};
// bréfið er langt fyrir neðan leikspjaldið (alltaf í síma, á lágum skjám í tölvu), svo síðan fer þangað þegar eitthvað nýtt kemur
const toMsg=G.toMsg=()=>{const e=document.querySelector('.dInbox');if(e&&(innerWidth<=980||e.getBoundingClientRect().top>innerHeight*.72))e.scrollIntoView({block:'start'})};
// Samningaviðræður um kaupverð: þú býður, félagið svarar strax
function openRebid(id){
 const s=S(),b=s.bids.find(z=>z.id===id);if(!b)return;const p=player(b.pid),open=b.status==='countered';
 modal(`<div class="row sp"><h2>${t('Negotiate')}: ${esc(p.n)}</h2><button data-act="close" aria-label="${t('Close')}">✕</button></div>
 <div class="banner ${open?'warn':''}">${open?t('{club} want {fee}. Market value {value}.',{club:clubName(b.seller),fee:G.money(b.counter),value:G.money(G.value(p))}):t('These talks are over.')}</div>
 ${logHtml(b.log)}
 ${open?`<div class="row" style="align-items:flex-end">${moneyField('rbFee',b.log&&b.log.length?b.counter*.95:(b.fee+b.counter)/2,t('Your offer'))}</div>
 <div class="small mut">${t('Transfer budget')}: ${G.money(me().tbud)}</div>
 <div class="row"><button class="pri" data-act="rebidgo:${b.id}">${t('Send offer')}</button><button data-act="counterok:${b.id}">${t('Accept')} ${G.money(b.counter)}</button><button data-act="close">${t('Cancel')}</button></div>`:`<div class="row"><button data-act="close">${t('Close')}</button></div>`}`)
}
// Tilboð í þinn leikmann: biðja um meira og fá svar strax
function openAsk(id){
 const s=S(),b=s.bids.find(z=>z.id===id);if(!b)return;const p=player(b.pid),open=b.status==='pending';
 modal(`<div class="row sp"><h2>${t('Ask for more')}: ${esc(p.n)}</h2><button data-act="close" aria-label="${t('Close')}">✕</button></div>
 <div class="banner ${open?'warn':''}">${t('They offer {fee}. His market value is {value}.',{fee:G.money(b.fee),value:G.money(G.value(p))})}</div>
 ${logHtml(b.log)}
 ${open?`<div class="row" style="align-items:flex-end">${moneyField('askFee',prompt2(b),t('Your asking price'))}</div>
 <div class="row"><button class="pri" data-act="incask:${b.id}">${t('Send')}</button><button data-act="incacc:${b.id}">${t('Accept')} ${G.money(b.fee)}</button><button data-act="close">${t('Cancel')}</button></div>`:`<div class="row"><button data-act="close">${t('Close')}</button></div>`}`)
}

})(globalThis.G=globalThis.G||{});
// Aðrar töflur (deild, markahæstir, fjármál o.fl.): smelltu á dálkaheiti til að raða í vafranum
(()=>{
 const num=s=>{s=s.replace(/\s/g,'').replace('−','-');const m=s.match(/^[€£$]?(-?[\d.,]+)(M|K|m\.|þ\.|%)?/);if(!m)return /^\++$/.test(s)?s.length:null;
  let v=+m[1].replace(G.lang==='is'?/\./g:/,/g,'').replace(',','.');if(m[2]==='M'||m[2]==='m.')v*=1e6;else if(m[2]==='K'||m[2]==='þ.')v*=1e3;
  if(/mo|mán/.test(s))v/=12;return isNaN(v)?null:v};
 document.addEventListener('click',e=>{
  const th=e.target.closest('th');if(!th||th.querySelector('button')||!th.closest('#main'))return;
  const tr=th.parentElement,table=tr.closest('table'),col=[...tr.children].indexOf(th);
  const rows=[...table.querySelectorAll('tr')].filter(r=>r!==tr&&!r.querySelector('th'));if(rows.length<2)return;
  const dir=th.dataset.dir==='1'?-1:1;tr.querySelectorAll('th').forEach(x=>{delete x.dataset.dir;x.classList.remove('on')});th.dataset.dir=dir>0?'1':'-1';th.classList.add('on');
  const val=r=>{const c=r.children[col];return c?c.textContent.trim():''};
  rows.sort((a,b)=>{const x=val(a),y=val(b),nx=num(x),ny=num(y);const r=nx!=null&&ny!=null?nx-ny:x.localeCompare(y,G.lang);return r*dir});
  const parent=rows[0].parentElement;rows.forEach(r=>parent.appendChild(r));
 });
})();
