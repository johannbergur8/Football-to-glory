// Stemning leiksins: hljóð og áhorfendur sem fylgja hættunni, umferðin í beinni (aðrir leikir og lifandi deildarstaða)
// og borðar í sjónvarpsstíl. Snertir hvorki hermi leiksins né úrslit hans.
(function(G){
'use strict';
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},is=()=>G.lang==='is',esc=G.esc;
const hsh=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
// ---- aðrir leikir dagsins í deildinni: ákveðnir einu sinni með sama reikningi og áður (G.quickResult),
// á eigin slembiröð, og sömu tölur eru svo skráðar þegar dagurinn líður ----
const q0=G.quickResult;
if(q0)G.quickResult=(h,a)=>{const s=G.S,p=s&&s._live;if(p&&p.d===s.day&&!s.net){const k=h+'-'+a,r=p.r[k];if(r){delete p.r[k];return [...r]}}return q0(h,a)};
function others(f){const s=G.S;if(!s||s.net||f.cup||!G.leagueOf||!G.rngState)return [];const lg=G.leagueOf(s.clubs[s.user]);if(!lg)return [];
 const L=lg.fixtures.filter(x=>x!==f&&x.d===s.day&&x.hg==null&&x.h!==s.user&&x.a!==s.user);if(!L.length)return [];
 if(!s._live||s._live.d!==s.day){const keep=G.rngState(),r={};G.seedRng((hsh((s.seed0||1)+'|'+s.day+'|'+lg.id+lg.name)>>>0)||1);for(const x of L)r[x.h+'-'+x.a]=q0(x.h,x.a);G.seedRng(keep);s._live={d:s.day,r}}
 return L.map(x=>{const r=s._live.r[x.h+'-'+x.a];if(!r)return null;const g=[];r.forEach((n,t)=>{for(let i=0;i<n;i++){const q=hsh(x.h+'|'+x.a+'|'+t+'|'+i+'|'+s.day)/4294967296;g.push({t,m:1+Math.floor(Math.pow(q,.88)*93)})}});return {h:x.h,a:x.a,g:g.sort((a,b)=>a.m-b.m)}}).filter(Boolean)}
const ord=n=>n+(n%100>=11&&n%100<=13?'th':['th','st','nd','rd'][n%10]||'th');
const M=G.Mood={};
M.start=(L,f)=>{L.mood={o:others(f),exc:[.06,.06],burst:[0,0],lp:0,min:-1,clap:performance.now()+9000,f};
 const s=G.S,lg=!f.cup&&G.leagueOf&&G.leagueOf(s.clubs[s.user]);if(lg&&!s.net)L.mood.rank0=G.standings(lg).findIndex(r=>r.id===s.user)+1};
// lifandi tafla: staðan í deildinni ef allir leikir enduðu eins og þeir standa núna
function table(L,min,sc){const s=G.S,o=L.mood,f=o.f,lg=G.leagueOf(s.clubs[s.user]),T={};for(const id of lg.clubs){const r=lg.table[id];T[id]={...r}}
 const add=(h,a,x,y)=>{const H=T[h],A=T[a];if(!H||!A)return;H.gf+=x;H.ga+=y;A.gf+=y;A.ga+=x;if(x>y)H.pts+=3;else if(y>x)A.pts+=3;else{H.pts++;A.pts++}};
 add(f.h,f.a,sc[0],sc[1]);for(const m of o.o){const n=t=>m.g.filter(q=>q.t===t&&q.m<=min).length;add(m.h,m.a,n(0),n(1))}
 return G.standings({...lg,table:T})}
M.card=L=>{const el=document.getElementById('lLive'),o=L.mood;if(!el||!o)return;const s=G.S,f=o.f;if(f.cup||s.net||s.mom||!o.rank0){el.hidden=true;return}
 const F=L.fr[Math.floor(L.pos)]||L.fr[0],min=F.h===2&&F.t>=5400?93:Math.floor(F.t/60)+1,key=min+'|'+F.sc.join();if(o.key===key)return;const first=o.key==null;o.key=key;el.hidden=false;
 const T=table(L,min,F.sc),me=T.findIndex(r=>r.id===s.user),d=o.rank0-(me+1),nm=c=>esc(c.name.length>17&&c.short?c.short:c.name),n=T.length,a=cl(me-2,0,Math.max(0,n-5));
 const rows=T.slice(a,a+5).map((r,i)=>`<tr class="${r.id===s.user?'me':''}"><td>${a+i+1}</td><td>${nm(s.clubs[r.id])}</td><td>${r.pts}</td></tr>`).join('');
 const gs=o.o.map(m=>({m,x:[0,1].map(t=>m.g.filter(q=>q.t===t&&q.m<=min).length),l:m.g.filter(q=>q.m<=min).slice(-1)[0]})).sort((p,q)=>((q.l&&q.l.m)||0)-((p.l&&p.l.m)||0)).slice(0,6);
 const list=gs.map(({m,x,l})=>`<li class="${!first&&l&&min-l.m<=2?'new':''}"><span>${nm(s.clubs[m.h])}</span><b>${x[0]}–${x[1]}</b><span>${nm(s.clubs[m.a])}</span></li>`).join('');
 el.innerHTML=`<div class="lvHead"><b>${is()?'Deildin í beinni':'League table, live'}</b><span class="lvPos ${d>0?'up':d<0?'dn':''}">${is()?`${me+1}. sæti`:ord(me+1)}${d?` <i>${d>0?'▲':'▼'} ${Math.abs(d)}</i>`:''}</span></div><table>${rows}</table>${list?`<ul>${list}</ul>`:''}`};
// ---- áhorfendur og hljóð ----
// hvað stúkan tekur sér fyrir hendur í rólegum köflum: klapp í takt, söngur heimamanna, söngur gestanna eða víkingaklappið
M.sing=(L,F,late,tight,now)=>{const sx=G.sfx,m=L.mood,d=F.sc[0]-F.sc[1],r=Math.random(),k=m.tune=((m.tune??Math.floor(Math.random()*8))+1+Math.floor(Math.random()*2))%(sx.tunes||1);
 if(!sx.chant)return sx.claps(.35+late*.4);
 let isl=false;try{isl=G.S.clubs[L.f.h].country==='isl'}catch(e){}
 if(isl&&sx.viking&&!m.vk&&d>=0&&F.t>18*60&&r<.34){m.vk=1;const len=sx.viking(.5+late*.15);m.clap=now+len*1000+12000;return}
 if(d<=-2)return r<.55?sx.chant(k,.3,.55):0;          // heimamenn þagna, gestirnir syngja
 if(d<0&&r<.3)return sx.chant(k,.26,.55);
 if(r<.3)return sx.claps(.35+late*.4);
 if(r<.4&&d<=0)return sx.chant(k,.2,.55);
 if(r>.86&&!late)return 0; // stundum er bara niður
 sx.chant(k,.3+(d>0?.12:0)+late*tight*.12)};
M.tick=(L,now,dt,o)=>{const m=L.mood;if(!m)return;const M3=G.M3,p=L.pos,F=L.fr[Math.floor(p)];if(!F)return;const tl=L.tl||{},sx=G.sfx||{},quiet=L.phase==='ff'||L.paused;
 const D=quiet||L.replay?{v:0,t:0}:M3.danger(L,p),late=F.h===2?sm(78*60,90*60,F.t):0,tight=Math.abs(F.sc[0]-F.sc[1])<=1?1:0;
 // sprengingar (mark, dauðafæri) dvína hægt
 for(const t of [0,1])m.burst[t]=Math.max(0,m.burst[t]-dt*(m.burst[t]>.6?.09:.16));
 const from=m.lp;m.lp=p;const fresh=p>from&&p-from<4&&!L.replay&&!quiet;
 if(fresh&&tl.outs)for(const q of tl.outs)if(q.k>from&&q.k<=p){if(q.kind==='goal'){m.burst[q.t]=1.25;if(sx.net)sx.net()}else if((q.kind==='miss'||q.kind==='save')&&(q.xg>.05||q.pen)){m.burst[q.t]=Math.max(m.burst[q.t],.42+Math.min(.4,q.xg));if(sx.ooh)sx.ooh(q.t===0?1:.45,Math.min(1,.45+q.xg*2))}}
 if(L.celeb&&L.celeb.hold)m.burst[L.celeb.team]=Math.max(m.burst[L.celeb.team],1.15);
 // spark heyrist þegar fóturinn hittir boltann
 if(fresh&&o.rate<2.6&&sx.kick&&tl.act)for(let i=tl.act.length-1;i>=0&&tl.act[i].k>from-1;i--){const a=tl.act[i];if(a.k>from&&a.k<=p&&/pass|strike|pen|head|bike/.test(a.kind))sx.kick(a.hard?1:a.kind==='strike'?.7:a.kind==='head'?.35:.38)}
 const base=.05+late*tight*.16;for(const t of [0,1])m.exc[t]=cl(base+(D.t===t?D.v*.42:0)+m.burst[t],0,1.15);
 if(sx.level)sx.level(quiet?.05:cl(base+D.v*(D.t===0?.75:.5)+late*tight*.3+Math.max(m.burst[0],m.burst[1]*.35)*.6,0,1.3));
 // klapp og trommur í rólegum köflum og þegar líður að lokum
 if(!quiet&&!L.replay&&now>m.clap){m.clap=now+(late&&tight?14000:30000)+Math.random()*14000;if(sx.claps&&D.v<.6&&!L.intro&&!L.fin&&!(L.celeb&&L.celeb.hold))M.sing(L,F,late,tight,now)}
 // uppbótartími: skiltið fer upp
 if(F.h===2&&F.t>=89.2*60&&!m.added&&L.m._a2!=null&&!quiet&&!L.replay&&!(L.celeb&&L.celeb.hold)){m.added=1;const n=Math.round(L.m._a2/60);M.banner(L,is()?`+${n} mínútur`:`+${n} minutes`,is()?(tight?'Uppbótartími. Allt getur enn gerst.':'Uppbótartími'):(tight?'Added time. Anything can still happen.':'Added time'),'#eab308',3200)}
 if(now-(m.ct||0)>600){m.ct=now;M.card(L)}
 L.exc=m.exc};
M.banner=(L,text,sub,col,ms)=>{L.flash={text,sub,col,until:performance.now()+ms}};
// borði neðst til vinstri í sjónvarpsstíl (rennur inn, aldrei blikk)
M.lower=(c,W,H,fl,now)=>{if(fl.t0==null||fl.tk!==fl.text){fl.t0=now;fl.tk=fl.text}let rm=false;try{rm=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
 const a=sm(0,rm?200:320,now-fl.t0)*sm(0,260,fl.until-now),u=Math.max(9,Math.min(W/64,H/36)),F1=`900 ${Math.round(u*2.9)}px BSD,"Barlow Condensed",sans-serif`,F2=`600 ${Math.round(u*1.25)}px Barlow,sans-serif`;
 c.save();c.textAlign='left';c.textBaseline='middle';c.font=F1;const w1=c.measureText(fl.text).width;c.font=F2;const w2=fl.sub?c.measureText(fl.sub).width:0,w=Math.min(W*.86,Math.max(w1,w2)+u*3.4),h=u*(fl.sub?6:4.2),x=u*1.8+(rm?0:(a-1)*u*3),y=H-h-u*2;
 c.globalAlpha=a;c.fillStyle='rgba(9,20,15,.9)';c.beginPath();c.roundRect(x,y,w,h,u*.5);c.fill();c.fillStyle=fl.col||'#16a34a';c.beginPath();c.roundRect(x,y,u*.8,h,[u*.5,0,0,u*.5]);c.fill();
 c.fillStyle='#F4F8F4';c.font=F1;c.fillText(fl.text,x+u*1.9,y+(fl.sub?u*2.25:h/2),w-u*2.6);if(fl.sub){c.fillStyle='#B9C9BF';c.font=F2;c.fillText(fl.sub,x+u*1.9,y+u*4.55,w-u*2.6)}c.restore()};
if(G.dict)for(const [k,v] of Object.entries({'Big picture':'Stór mynd','Smaller picture':'Minni mynd'}))if(!(k in G.dict))G.dict[k]=v;
// ---- stór mynd: völlurinn fær allan skjáinn í tölvu (valmyndin kemur aftur með sama takka) ----
M.big=v=>{const r=document.documentElement;if(v!=null){try{localStorage.vs2big=v?'1':'0'}catch(e){}}let on=true;try{on=localStorage.vs2big!=='0'}catch(e){}r.classList.toggle('mvBig',on);return on};
M.big();
})(globalThis.G);
// stílar fyrir stóra mynd og „deildin í beinni“
(()=>{if(typeof document==='undefined'||!document.head)return;const s=document.createElement('style');s.textContent=`
.mvLive{padding:12px 14px;gap:8px}.mvLive[hidden]{display:none}
.lvHead{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:14px}.lvPos{font-family:var(--disp);font-weight:800;font-size:18px;white-space:nowrap}.lvPos i{font-style:normal;font-size:13px}.lvPos.up i{color:var(--acc)}.lvPos.dn i{color:var(--red)}
.mvLive table{width:100%;font-size:12.5px;border-collapse:collapse}.mvLive td{padding:2.5px 4px;border:0}.mvLive td:first-child{width:22px;color:var(--mut);text-align:right}.mvLive td:last-child{text-align:right;font-weight:700;font-variant-numeric:tabular-nums}
.mvLive tr.me td{background:var(--accs);color:var(--acct);font-weight:700}.mvLive tr.me td:first-child{border-radius:6px 0 0 6px}.mvLive tr.me td:last-child{border-radius:0 6px 6px 0}
.mvLive ul{list-style:none;margin:0;padding:7px 0 0;border-top:1px solid var(--line);display:grid;gap:2px;font-size:12px;color:var(--mut)}
.mvLive li{display:grid;grid-template-columns:minmax(0,1fr) 34px minmax(0,1fr);gap:6px;align-items:center;border-radius:6px;padding:1px 4px;transition:background .8s}.mvLive li span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mvLive li span:first-child{text-align:right}.mvLive li b{text-align:center;color:var(--tx);font-variant-numeric:tabular-nums}.mvLive li.new{background:var(--accs);color:var(--acct)}.mvLive li.new b{color:inherit}
#lBig{display:none}
@media (min-width:981px){#lBig{display:inline-flex}
 .mvBig body[data-view=match] header.top,.mvBig body[data-view=match] nav.side{display:none}
 .mvBig body[data-view=match] .layout{grid-template-columns:minmax(0,1fr);min-height:100dvh}
 .mvBig body[data-view=match] main{padding:12px 18px;max-width:none}
 .mvBig .mv{grid-template-columns:minmax(0,1fr) 300px;max-width:none}
 .mvBig .mvStage .mvPitch{max-width:calc((100dvh - 186px)*1.487)}.mvBig .mvScreen,.mvBig .mvCtl{max-width:max(calc((100dvh - 186px)*1.487),560px)}
 .mvBig .mvSide{top:12px;max-height:calc(100dvh - 24px)}
 .mvBig .mvCtl{bottom:6px}.mvBig .mvCtl .mvSel:first-of-type>span{display:none}.mvBig .mvSpd .spL{display:none}.mvBig .mvSpd .spS{display:inline}.mvBig #lRef .mvLbl,.mvBig #lSkip .mvLbl{display:none}}
@media (min-width:981px) and (max-width:1500px){.mvBig .mvPlay{min-width:96px}.mvBig #lBig .mvLbl{display:none}}
@media (min-width:981px) and (max-width:1250px){.mvBig .mv{grid-template-columns:minmax(0,1fr) 270px}}
`;document.head.appendChild(s)})();
