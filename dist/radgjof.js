// radgjof.js — Ráð aðstoðarþjálfarans í miðjum leik: ein breyting í einu (staða eða hugarfar) sem spilarinn samþykkir með einum smelli.
// Hér eru líka lausu stöðurnar og línurnar sem skiptingaspjaldið (subs.js) notar. Engin teikning, svo hægt sé að mæla ráðin í Node (verkfaeri/rad.cjs).
(function(G){
'use strict';
const T=(a,b)=>G.lang==='is'?a:b,alive=(m,u)=>m.team(u).filter(o=>!o.sentOff&&!o.off),sn=o=>G.sn(o.pl.n);
// hversu góður er hann núna í þessari stöðu, þreyttur eða ekki
const nuna=(o,pos)=>Math.round(G.caOf(o.pl,pos)*G.posFit(o.pl,pos)*(.72+.28*Math.min(1,o.e/85)));
// ---- lausar stöður: skarð eftir rautt spjald fyrst, svo ein laus af hverri gerð sem er ekki ofan í öðrum leikmanni ----
const SP=[['DL',.22,.12],['DC',.18,.5],['DR',.22,.88],['DM',.34,.5],['ML',.46,.12],['MC',.44,.5],['MR',.46,.88],['AM',.57,.5],['ST',.69,.5]],YS=[.5,.35,.65,.22,.78];
const frjalsar=(m,u,so)=>{
 const on=alive(m,u),near=(x,y,l)=>l.some(o=>Math.hypot((o.bx-x)*1.35,o.by-y)<.165),out=[];
 if(!on.some(o=>o.pos==='GK'))return [{s:['GK',.03,.5],r:1}];
 for(const x of m.p)if(x.t===u&&x.sentOff&&x.pos!=='GK'&&!near(x.bx,x.by,on.filter(o=>o!==so))&&!out.some(g=>g.s[0]===x.pos))out.push({s:[x.pos,x.bx,x.by],r:1});
 for(const [p,x,y] of SP){if(so&&so.pos===p||out.some(g=>g.s[0]===p))continue;const mid=!/[LR]$/.test(p),all=[...on.filter(o=>o!==so),...out.map(g=>({bx:g.s[1],by:g.s[2]}))];const v=(mid?YS:[y]).find(v=>!near(x,v,all));if(v!=null)out.push({s:[p,x,v]})}
 return out};
// miðjumenn, miðverðir og framherjar dreifast jafnt um línuna sína þegar fjölgar eða fækkar í henni
const LIN={1:[.5],2:[.38,.62],3:[.27,.5,.73],4:[.17,.39,.61,.83],5:[.12,.31,.5,.69,.88]};
const jafna=(m,u,pos)=>{if(!/^(DC|DM|MC|AM|ST)$/.test(pos))return;const l=alive(m,u).filter(o=>o.pos===pos).sort((a,b)=>a.by-b.by),v=LIN[l.length];if(v)l.forEach((o,i)=>{o.by=v[i]})};
const faera=(m,u,o,s)=>{const fra=o.pos;m.faera(o,s);if(s[0]!=='GK'){jafna(m,u,fra);jafna(m,u,s[0])}};
const vixla=(m,a,b)=>{const A=[a.pos,a.bx,a.by],B=[b.pos,b.bx,b.by];m.faera(a,B);m.faera(b,A)};
G.stodur={alive,nuna,frjalsar,faera,vixla};
// ---- besti maðurinn í verkið: hver tapar minnstu á því að fara í stöðuna, af þeim sem má missa úr sinni ----
const madur=(m,u,i,ur,tap)=>{let b=null;for(const o of alive(m,u)){if(!ur.includes(o.pos)||o.injured)continue;const g=frjalsar(m,u,o).find(g=>g.s[0]===i);if(!g)continue;const a=nuna(o,o.pos),n=nuna(o,i);if(n<a-tap)continue;const d=n-a*.4;if(!b||d>b.d)b={o,s:g.s,a,n,d}}return b};
// Mælt á tveimur til þremur hundruðum leikja með og án ráðsins (verkfaeri/rad.cjs): fleiri fram þegar við erum undir +0,07 stig, þéttari miðja 0,1 færra
// mark á sig, varnartengiliður undir lokin +0,07 stig. Ráð um fleiri miðjumenn þegar boltinn tapast hjálpaði ekki og var tekið út.
// Skilar {k, af (ástæða), hvad (breytingin), gera()} eða null. k er munað í leiknum svo sama ráð komi ekki aftur og aftur.
G.radgjof=(m,u)=>{
 if(!m||m.over||G.S&&G.S.net)return null;
 const on=alive(m,u),o=1-u,st=m.st,gf=m.score[u],ga=m.score[o],mn=m.t/60,rad=m._rad||(m._rad={}),n=p=>on.filter(x=>x.pos===p).length,ok=k=>!rad[k]||m.t-rad[k]>1500;
 const fx=(k,af,x)=>({k,af,hvad:T(`${sn(x.o)} fari úr ${x.o.pos} í ${x.s[0]} (${x.a} → ${x.n}).`,`Move ${sn(x.o)} from ${x.o.pos} to ${x.s[0]} (${x.a} → ${x.n}).`),gera(){rad[k]=m.t||1;faera(m,u,x.o,x.s);m.radad=true;return T(`${sn(x.o)} fer í stöðuna ${x.s[0]}.`,`${sn(x.o)} moves to ${x.s[0]}.`)}});
 if(!on.some(x=>x.pos==='GK'))return null; // spjaldið segir frá tómu marki
 // skarð í vörninni eftir rautt
 const sk=frjalsar(m,u,null).find(g=>g.r&&/^D/.test(g.s[0]));
 if(sk&&ok('skard')){const x=madur(m,u,sk.s[0],['ST','AM','MC','ML','MR'].filter(p=>p!=='ST'||n('ST')>1||gf>=ga),99);if(x)return fx('skard',T('Það er skarð í vörninni.','There is a gap in the defence.'),x)}
 // tveir sem ættu að skipta um stöðu
 if(ok('vixl')){let b=null;const l=on.filter(x=>x.pos!=='GK'&&!x.injured);for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],c=l[j];if(a.pos===c.pos)continue;const d=nuna(a,c.pos)+nuna(c,a.pos)-nuna(a,a.pos)-nuna(c,c.pos);if(d>=5&&(!b||d>b.d))b={a,c,d}}
  if(b)return {k:'vixl',af:T('Þeir eru ekki í sínum bestu stöðum.','They are not in their best positions.'),hvad:T(`${sn(b.a)} (${b.a.pos}) og ${sn(b.c)} (${b.c.pos}) skipti um stöðu: +${b.d} samtals`,`${sn(b.a)} (${b.a.pos}) and ${sn(b.c)} (${b.c.pos}) swap: +${b.d} in total`),gera(){rad.vixl=m.t||1;vixla(m,b.a,b.c);m.radad=true;return T(`${sn(b.a)} og ${sn(b.c)} skipta um stöðu.`,`${sn(b.a)} and ${sn(b.c)} swap positions.`)}}}
 if(mn<25)return null;
 const sk0=st[u].shots,sk1=st[o].shots;
 const hug=(k,af,v,hv)=>({k,af,hvad:hv,gera(){rad[k]=m.t||1;m.style[u]=v;return hv+'.'}});
 if(m.style[u]>0&&gf>ga&&mn>70&&ok('hug'))return hug('hug',T('Við erum yfir og þurfum ekki að sækja á öllum.','We are ahead and do not need to throw everyone forward.'),0,T('Skipta í jafnvægi','Switch to balanced'));
 if(gf<ga&&mn>=60){
  if(ok('sokn')){const x=madur(m,u,'ST',['AM','MC','DM','ML','MR'].filter(p=>p!=='MC'||n('MC')+n('DM')>2),12);if(x&&n('ST')<3)return fx('sokn',T('Við erum undir og þurfum fleiri fram.','We are behind and need more men up front.'),x)}
  if(m.style[u]<1&&ok('hug'))return hug('hug',T('Við erum undir og tíminn líður.','We are behind and time is running out.'),1,T('Sækja meira','Attack more'))}
 else if(sk1>=Math.max(6,sk0*1.6)&&!n('DM')&&ok('midja')){const x=madur(m,u,'DM',['AM','MC',...(n('ST')>1?['ST']:[])],12);if(x)return fx('midja',T(`Þeir fá of mikið pláss: ${sk1} skot gegn ${sk0}.`,`They get too much space: ${sk1} shots against ${sk0}.`),x)}
 else if(gf>ga&&mn>=78&&!n('DM')&&ok('lok')){const x=madur(m,u,'DM',['AM',...(n('ST')>1?['ST']:[]),'MC'],12);if(x)return fx('lok',T('Stutt eftir og við erum yfir. Þéttum miðjuna.','Not long left and we are ahead. Let us close the middle.'),x)}
 return null};
})(globalThis.G=globalThis.G||{});
