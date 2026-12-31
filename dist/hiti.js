// Hiti á vellinum: ljótar tæklingar, mótmæli við dómarann og stimpingar. Hitinn byggist upp af brotum, spjöldum, vítum og grannaslag og dvínar svo.
// Sömu reglur fyrir bæði lið. Raunverulegir leikmenn sýna aðeins venjuleg fótboltaviðbrögð (hópast saman, ræða við dómarann); rautt spjald í stimpingum
// fá aðeins skáldaðir leikmenn, 18 ára og eldri, og enginn er nefndur á nafn í lýsingu á því sem gerist. Enginn slær eða sparkar í annan.
(function(G){
'use strict';
const T=(is,en)=>G.lang==='is'?is:en,L2=a=>a[G.lang==='is'?0:1],cl=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const PW=105,PH=68,h1=(...a)=>{let h=2166136261;for(const x of a){h=Math.imul(h^(x|0),16777619);h^=h>>>13;h=Math.imul(h,1540483477)}h^=h>>>15;return (h>>>0)/4294967296};
// ---------- Leikvélin ----------
const fict=o=>!o.pl.real&&(o.pl.age||0)>=18;
const nyr=m=>{let d=false;try{d=!!(m.clubs&&G.isRival&&G.isRival(m.clubs[0].id,m.clubs[1].id))}catch(e){}return {v:d?24:6,t:m.t,last:-1e9,n:0,st:0,d}};
function gult(m,o,e){o.yc++;m.st[o.t].yel++;m.emit('card',{by:o.pl.id,t:o.t,card:'yellow',...e})}
// maður nálægt brotinu sem hefur ekki fengið spjald; skáldaðir ganga fyrir
const valinn=(m,t,x,y,r,ok)=>{const l=m.team(t).filter(o=>!o.off&&o.pos!=='GK'&&!(o.yc>0)&&(o.pl.age||20)>=18&&(!ok||ok(o))).map(o=>[o,Math.hypot(o.x-x,o.y-y)+(fict(o)?0:14)]).sort((a,b)=>a[1]-b[1]).slice(0,4);return l.length?l[Math.floor(r*l.length)][0]:null};
function atvik(m,q,o,ev){
 const f=ev.find(e=>e.type==='foul');if(!f||G.S&&G.S.mom||m.hitiAf)return;
 f.sk=fict(q)?1:0;const H=m._hi||(m._hi=nyr(m)),pen=ev.some(e=>e.type==='penalty'),mn=m.t/60,close=Math.abs(m.score[0]-m.score[1])<=1,late=mn>70,k=Math.round(m.t*5),a=q.pl.id|0,b=o.pl.id|0,r=n=>h1(k,a,b,n);
 H.v=H.v*Math.exp(-(m.t-H.t)/540);H.t=m.t;
 H.v=Math.min(100,(H.v+4+(f.card==='yellow'?9:f.card==='red'?24:0)+(pen?15:0))*(late&&close?1.1:1));
 // ljót tækling: spjald sem var dæmt, eða gult í viðbót þegar hitinn er orðinn mikill
 if(f.card){if(r(1)<.21)f.ljot=1}
 else if(!q.yc&&!q.sentOff&&!pen&&r(1)<.012+Math.max(0,H.v-28)*.0012){f.ljot=1;f.card='yellow';gult(m,q);H.v=Math.min(100,H.v+9)}
 if(f.ljot)H.v=Math.min(100,H.v+7);
 if(m.t-H.last<660||H.n>=3||mn>89)return;
 const dm=H.d?1.35:1,pS=(f.ljot?.07+H.v*.0036:f.card==='red'?.12+H.v*.003:pen?.02+H.v*.001:f.card?Math.max(0,H.v-48)*.003:0)*dm,pM=(pen?.45+H.v*.002:f.card==='red'?.55:f.card?.07+H.v*.003:late&&close?Math.max(0,H.v-32)*.0022:0);
 if(!H.st&&r(2)<pS){H.st=1;H.n++;H.last=m.t;H.v=Math.min(100,H.v+14);const e=m.emit('stimpingar',{t:o.t,ljot:f.ljot?1:0,vatn:r(3)<.3?1:0});
  // spjöld á báða bóga; rautt aðeins á skáldaðan mann
  const rd=r(4)<.16?m.team(pen||r(5)<.5?q.t:o.t).filter(z=>!z.off&&z!==m.spTaker&&z.pos!=='GK'&&fict(z)&&Math.hypot(z.x-o.x,z.y-o.y)<34)[0]:null;e.sp=0;
  for(const t of [q.t,o.t]){if(rd&&rd.t===t||r(6+t)>.86)continue;const z=valinn(m,t,o.x,o.y,r(8+t),z=>z!==rd&&z!==q);if(z){gult(m,z,{eftir:1});e.sp++}}
  if(rd&&m.st[rd.t].red<2){rd.off=true;rd.sentOff=true;m._ot=-1;m.st[rd.t].red++;m.emit('card',{by:rd.pl.id,t:rd.t,card:'red',eftir:1});e.rautt=1}}
 else if(r(10)<pM){H.n++;H.last=m.t;H.v=Math.min(100,H.v+5);const t=pen||f.card&&!f.ljot?q.t:o.t,e=m.emit('motmaeli',{t,why:pen?'pen':f.card==='red'?'red':f.ljot?'ljot':f.card?'gult':'brot'});
  if(r(11)<.26){const z=valinn(m,t,o.x,o.y,r(12),z=>z!==q);if(z){gult(m,z,{eftir:1});e.sp=1}}}
}
if(G.Match){const f0=G.Match.prototype.foul;G.Match.prototype.foul=function(q,o){const n=this.events.length;f0.call(this,q,o);try{atvik(this,q,o,this.events.slice(n))}catch(e){console.warn('hiti',e)}}}
G.hitiNu=m=>{const H=m&&m._hi;return H?H.v*Math.exp(-(m.t-H.t)/540):0};
// ---------- Það sem sagt er ----------
const FR={
 motmaeli:{pen:[['Leikmenn {g} umkringja dómarann út af vítinu.','{c} players surround the referee over the penalty.'],['{c} vill fá þessa ákvörðun í hvelli til baka.','{c} would like that decision back, please, now.']],
  red:[['{c} trúir ekki rauða spjaldinu. Dómarinn trúir því.','{c} cannot believe the red card. The referee can.'],['Hálft lið {g} er komið upp að dómaranum.','Half the {c} team is around the referee.']],
  gult:[['{c} mótmælir spjaldinu af krafti.','{c} protest the card with some energy.'],['Leikmenn {g} eru með aðra útgáfu af þessu atviki.','{c} have a different version of events.']],
  ljot:[['Ljót tækling. {c} vill fá rautt og segir það öllum.','An ugly tackle. {c} want a red and are telling everyone.'],['{c} heimtar rautt spjald fyrir þessa tæklingu.','{c} demand a red card for that tackle.']],
  brot:[['{c} hefur fengið nóg og hleypur að dómaranum.','{c} have had enough and run to the referee.']]},
 stimp:[['Allt brjálað! Menn hópast saman og ýta hver við öðrum.','It has all kicked off! Players pile in, pushing and shoving.'],['Þarna sauð upp úr. Bæði lið komin í einn hnapp.','It has boiled over. Both teams are in one big knot.'],['Stimpingar á vellinum. Dómarinn flautar og enginn hlustar.','A scuffle on the pitch. The referee blows and nobody listens.']],
 vatn:[['Steinþór vallarstjóri setti vökvunarkerfið í gang. Það virkaði.','Steinþór the groundsman turned on the sprinklers. It worked.'],['Vökvunarkerfið fór í gang og skapið kólnaði á þremur sekúndum.','The sprinklers came on and tempers cooled in three seconds.']],
 com:{motmaeli:[['„Dómarinn bakkar. Hann er kominn hálfa leið heim til sín, Siggi.“','"The referee is backing away. He is halfway home, Siggi."'],['„Þetta er stærsti fundur sem haldinn hefur verið án fundarstjóra.“','"The biggest meeting ever held without a chairman."'],['„Þeir tala allir í einu. Ég skil ekkert, en ég er sammála þeim háværasta.“','"They are all talking at once. I understand nothing, but I agree with the loudest."'],['„Hann hefur flautuna, þeir hafa rökin. Flautan vinnur alltaf.“','"He has the whistle, they have the arguments. The whistle always wins."'],['„Mamma sagði að maður ætti að telja upp að tíu. Þeir eru ellefu, það ruglar.“','"My mother said to count to ten. There are eleven of them, which complicates it."']],
  stimpingar:[['„Haldið mér! — Það heldur enginn í þig, Siggi. — Nú, þá fer ég ekki neitt.“','"Hold me back! — Nobody is holding you, Siggi. — Then I am not going anywhere."'],['„Markvörðurinn hljóp sjötíu metra til að taka þátt. Það er meira en í öllum leiknum.“','"The keeper ran seventy metres to join in. That is more than in the rest of the match."'],['„Þetta er eins og jólaútsala, nema enginn fær sjónvarp.“','"It is like the January sales, except nobody gets a television."'],['„Dómarinn skrifar niður nöfn. Hann þarf stærri bók.“','"The referee is taking names. He needs a bigger book."'],['„Gerða búningastjóri horfir á þetta og sér bara þvott.“','"Gerða the kit manager is watching this and sees only laundry."']]}
};
const pk=(a,n)=>a[Math.floor(h1(n,a.length,17)*a.length)%a.length];
const klub=t=>{const V=G.liveMatch&&G.liveMatch(),s=G.S;return V?s.clubs[t===0?V.f.h:V.f.a].name:''};
G.hitiTexti=(e,hljott)=>{const n=Math.round(e.t2||e.min*7+(e.t||0)),c=klub(e.t);if(e.type==='motmaeli')return {t:L2(pk(FR.motmaeli[e.why]||FR.motmaeli.brot,n)).replace(/\{c\}/g,c).replace(/\{g\}/g,G.gen?G.gen(c):c),com:L2(pk(FR.com.motmaeli,n+3))};return {t:L2(pk(FR.stimp,n)),com:e.vatn&&hljott?L2(pk(FR.vatn,n)):L2(pk(FR.com.stimpingar,n+5))}};
// ---------- Senan: hver stendur hvar og hvað gerir hann? ----------
// skap: 1 lófar út, 2 bendir, 3 ýtir, 4 hopar, 5 heldur aftur af, 6 veifar burt, 7 skýlir höfðinu, 8 flautar
const RM=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const run=(f,to,v,t)=>{if(t<=0)return [f[0],f[1],0];const dx=to[0]-f[0],dy=to[1]-f[1],d=Math.hypot(dx,dy);if(d<.05)return [to[0],to[1],1];const u=cl(t/(d/v+.35),0,1),w=u*u*(3-2*u)*.45+u*.55;return [f[0]+dx*w,f[1]+dy*w,u]};
const nal=(f,s,mx)=>{const dx=f[0]-s[0],dy=f[1]-s[1],l=Math.hypot(dx,dy);return l>mx?[s[0]+dx/l*mx,s[1]+dy/l*mx]:[f[0],f[1]]};
G.hitiSena=(V,list,h)=>{const c=V.celeb,R=c.rifr;let C=c.C;const D=c.dur/1000;
 if(!C){const F=V.fr[Math.floor(V.pos)]||{b:[52.5,34]},sp=[cl(F.b[0],13,PW-13),cl(F.b[1],12,PH-12)],near=(t,p)=>list.filter(i=>i.o.t===t&&i.o.pos!=='GK').sort((a,b)=>Math.hypot(a.x-p[0],a.y-p[1])-Math.hypot(b.x-p[0],b.y-p[1]));
  let ux=52.5-sp[0],uy=34-sp[1],l=Math.hypot(ux,uy);if(l<4){ux=.3;uy=1;l=1.04}ux/=l;uy/=l;
  C=c.C={rifr:1,kind:'rifr',spot:sp,dir:sp[0]>52.5?1:-1,up:sp[1]>34?1:-1,u:[ux,uy],all:{},s:-1,seed:Math.round((F.t||0)*5)};
  if(R.k==='mot'){const rp=C.rp=[sp[0]+ux*3.2,sp[1]+uy*3.2],g=near(R.t,rp).slice(0,6),ring=[[0,1.02],[.62,1.25],[-.62,1.3],[1.2,1.62],[-1.2,1.7],[.3,2.35]];
   g.forEach((it,j)=>{const [an,r]=ring[j],bx=-ux,by=-uy;C.all[it.i]={k:'m',f:nal([it.x,it.y],rp,6.5+j*1.7),of:[(bx*Math.cos(an)-by*Math.sin(an))*r,(bx*Math.sin(an)+by*Math.cos(an))*r],v:5.6-j*.25,d:.1+j*.13,j}});C.s=g[0]?g[0].i:-1;
   near(1-R.t,rp).slice(0,3).forEach((it,j)=>{C.all[it.i]={k:'h',f:nal([it.x,it.y],rp,9),to:[rp[0]+ux*(4.2+j)+uy*(j-1)*2.4,rp[1]+uy*(4.2+j)-ux*(j-1)*2.4],v:1.9,d:.5}})}
  else{const A=near(0,sp),B=near(1,sp),mx=a=>a.slice(0,4).reduce((s,i)=>s+i.x,0)/Math.max(1,Math.min(4,a.length)),sg=C.sg=mx(A)<=mx(B)?-1:1,sl=[[.46,0],[.72,1.25],[.7,-1.3],[1.55,.55],[1.6,-.6],[1.35,2.1],[2.35,-1.7]];
   [A,B].forEach((X,t)=>{const s=t?-sg:sg;const o=X.slice(0,6);if(o[0]&&o[0].o.pl.real){const j=o.findIndex(i=>fict(i.o));if(j>0)o.unshift(o.splice(j,1)[0])} // skáldaður maður fremst ef hann er til
    o.forEach((it,j)=>{C.all[it.i]={k:'s',t,sg:s,f:nal([it.x,it.y],sp,6+j*2),of:[s*sl[j][0],sl[j][1]],v:6-j*.2,d:.05+j*.22+t*.08,j,re:!!it.o.pl.real}});if(o[0])C['p'+t]=o[0].i});C.s=C.p0??-1}
  for(const it of list)if(it.o.pos==='GK'&&R.k!=='mot')C.all[it.i]={k:'g',f:[it.x,it.y],to:[sp[0]+(it.x<sp[0]?-1:1)*4.2,sp[1]+1.4],v:6.4,d:.8}}
 const sp=C.spot,S=C.seed,wob=(i,a,f)=>a*Math.sin(h*f+i*2.3)*Math.cos(h*f*.61+i);
 if(R.k==='mot'){const [ux,uy]=C.u,bk=2.9*sm(.9,D*.8,h),ref=[C.rp[0]+ux*bk,C.rp[1]+uy*bk],lok=sm(D*.86,D,h);
  for(const it of list){const q=C.all[it.i];if(!q){const dx=ref[0]-it.x,dy=ref[1]-it.y,l=Math.hypot(dx,dy)||1,w=it.o.pos==='GK'?0:Math.min(2.6,h*.8)*cl((l-7)/6,0,1);it.x+=dx/l*w;it.y+=dy/l*w;it.face=Math.atan2(dx,dy);it.calm=1;continue}
   if(q.k==='h'){const r=run(q.f,q.to,q.v,h-q.d);it.x=r[0];it.y=r[1];if(r[2]>=1||r[2]<=0)it.face=Math.atan2(ref[0]-it.x,ref[1]-it.y);it.calm=1;continue}
   const to=[ref[0]+q.of[0]*(1+lok*1.6)+wob(it.i,.08,2.1),ref[1]+q.of[1]*(1+lok*1.6)+wob(it.i+3,.08,1.9)],r=run(q.f,to,q.v,h-q.d);it.x=r[0];it.y=r[1];if(r[2]>.55)it.face=Math.atan2(ref[0]-it.x,ref[1]-it.y);
   const n=Math.floor(h*.85+q.j*.37),z=h1(S,it.i,n);it.skap=r[2]<.5?0:lok>.3?6:z<.4?1:z<.7?2:z<.86?6:7}
  const sj=R.sp&&h>D*.56&&h<D*.9;C.ref={x:ref[0],y:ref[1],face:Math.atan2(-ux,-uy),pose:sj?0:h<.7?8:h1(S,Math.floor(h*.7),3)<.6?9:6,card:sj?1:0}}
 else{const T0=D*.56,ro=sm(T0,D*.86,h),W=R.vatn?sm(T0+.2,T0+1.3,h):0,pu=(t0,k)=>h<t0?0:k*(1-Math.exp(-(h-t0)*8))*Math.exp(-Math.max(0,h-t0-.55)*1.5),re=[C.p0,C.p1].map(i=>{const q=C.all[i];return q&&q.re}),K=D/9.5,pt=[1.55*K,3*K,4.3*K],m1=re[0]||re[1]?.55:1;
  // sá sem ýtt er við hopar um rúman metra (hjá raunverulegum leikmönnum er þetta aðeins þrengsli)
  const push=[pu(pt[1],1.35*m1),pu(pt[0],1.5*m1)+pu(pt[2],1.15*m1)];
  for(const it of list){const q=C.all[it.i];if(!q){const dx=sp[0]-it.x,dy=sp[1]-it.y,l=Math.hypot(dx,dy)||1,w=Math.min(5,h*1.1)*cl((l-8)/7,0,1);it.x+=dx/l*w;it.y+=dy/l*w;it.face=Math.atan2(dx,dy);it.calm=1;continue}
   if(q.k==='g'){const r=run(q.f,q.to,q.v,h-q.d);it.x=r[0];it.y=r[1];if(r[2]>=1)it.face=Math.atan2(sp[0]-it.x,sp[1]-it.y);it.skap=r[2]>=1?5:0;continue}
   const pr=q.j===0,oth=pr?push[q.t]:push[q.t]*(q.j<3?.35:.15),act=1-ro,of=[q.of[0]*(1+ro*3.4)+q.sg*(oth+W*(2.2+q.j*.55)),q.of[1]*(1+ro*.9+W*1.6)+W*(h1(S,it.i)-.5)*5],to=[sp[0]+of[0]+wob(it.i,pr?.05:.17*act+.03,pr?2.6:3.4),sp[1]+of[1]+wob(it.i+5,pr?.07:.2*act+.03,3.1)],r=run(q.f,to,q.v,h-q.d);it.x=r[0];it.y=r[1];
   if(W>.25&&W<.97)it.face=Math.atan2(q.sg,(h1(S,it.i,2)-.5)*1.4);else if(r[2]>.6)it.face=Math.atan2(-q.sg,-q.of[1]*(q.j<3?.35:.12)+(q.j<3?0:.1));
   const n=Math.floor(h*1.05+q.j*.41),z=h1(S,it.i,n);
   if(r[2]<.6)it.skap=0;else if(W>.12)it.skap=W<.98?7:1;
   else if(pr){const mine=q.t?[pt[1]]:[pt[0],pt[2]],his=q.t?[pt[0],pt[2]]:[pt[1]];it.skap=mine.some(t=>h>t-.18&&h<t+.42)?q.re?5:3:his.some(t=>h>t&&h<t+.6)?q.re?1:4:ro>.4?6:z<.55?1:2}
   else it.skap=ro>.5?(z<.5?5:1):q.j<3?(z<.45?5:z<.75?q.re?5:3:1):z<.4?2:z<.75?1:5}
  const ko=h<T0-.4,a=h*1.5,sj=!W&&(R.sp||R.rautt)&&h>D*.8;C.ref=ko?{x:sp[0]+Math.sin(a)*1.1,y:sp[1]+(C.up>0?-1:1)*(2.6+.4*Math.cos(a*1.3)),face:Math.atan2(-Math.sin(a)*.3,C.up>0?1:-1),pose:h%2.1<1.2?8:1}:{x:sp[0],y:sp[1]+(C.up>0?-1:1)*(W*3+.1),face:Math.atan2(Math.sin(h*1.7)>0?1:-1,.15),pose:W>.12?7:sj?0:5,card:sj?R.rautt?2:1:0};
  C.vatn=R.vatn&&h>T0?h-T0:0}
 // enginn stendur í vegi fyrir myndavélinni
 {const s=C.up>0?-1:1,cx=sp[0]+3.2,cy=sp[1]+s*11,ux=sp[0]-cx,uy=sp[1]-cy,l=Math.hypot(ux,uy);for(const it of list){if(C.all[it.i]&&C.all[it.i].k!=='h')continue;const a=((it.x-cx)*ux+(it.y-cy)*uy)/l,q=Math.abs((it.x-cx)*uy-(it.y-cy)*ux)/l;if(a<l-3.4&&a>-3&&q<1.6+a*.5)it.hide=1}}
 return C};
// myndavélin: við hliðarlínuna, lág, og færist rólega nær
G.hitiCam=(V,h)=>{const C=V.celeb.C,D=V.celeb.dur/1000,s=C.up>0?-1:1,st=V.celeb.rifr.k==='mot',f=C.ref&&st?[mix(C.spot[0],C.ref.x,.75),mix(C.spot[1],C.ref.y,.75)]:C.spot,a=-.3+.5*(h/D),R=mix(st?11:12.6,st?8.2:9,sm(0,D*.45,h))+(C.vatn?sm(0,1.2,C.vatn)*3.6:0),j=.018;
 return {pos:[f[0]+Math.sin(a)*R+Math.sin(h*2.3)*j,mix(3.3,2.05,sm(0,D*.5,h))+Math.sin(h*3.1)*j+(C.vatn?sm(0,1.2,C.vatn)*1.1:0),f[1]+s*Math.cos(a)*R],look:[f[0],1.12,f[1]],fov:st?31:32,d:16}};
// ---------- Myndasögublöðrur yfir hópnum (tvívídd og þrívídd) ----------
const TA=['#@!?','?!','!!','%&#!','@#!','!?!'];
G.hitiTeikn=(c,V,P,s0,br=1)=>{const C=V.celeb&&V.celeb.C;if(!C||!C.rifr)return;const h=(performance.now()-V.celeb.t0)/1000,D=V.celeb.dur/1000,R=V.celeb.rifr,S=C.seed;if(h<.8||h>D*.8||C.vatn>.8)return;
 const sl=R.k==='mot'?[0,1]:[0,1,2];for(const i of sl){const cy=1.25,u=h/cy+i*.41,n=Math.floor(u),f=u-n;if(h1(S,n,i)<.22)continue;const e=f<.16?f/.16:f>.84?(1-f)/.16:1;if(e<=0)continue;
  const x=(R.k==='mot'?C.ref.x-C.u[0]*1.2:C.spot[0])+((i-(sl.length-1)/2)*1.9+(h1(S,n,i,5)-.5)*1.1)*br,y=(R.k==='mot'?C.ref.y-C.u[1]*1.2:C.spot[1])+(h1(S,n,i,6)-.5)*.8,q=P(x,y,1.86+.26*h1(S,n,i,7));if(!q)continue;const qx=q[0],qy=q[1],qs=q[2];
  const t=TA[Math.floor(h1(S,n,i,8)*TA.length)%TA.length],fs=cl(qs*.5,s0*.9,s0*2);c.save();c.globalAlpha=e;c.translate(qx,qy-fs*.9);c.scale(.7+.3*e,.7+.3*e);c.font=`800 ${Math.round(fs)}px BSD,"Barlow Condensed",Barlow,sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+fs*.9,hh=fs*1.45;
  c.fillStyle='#ffffff';c.strokeStyle='#14181c';c.lineWidth=Math.max(1.2,fs*.09);c.beginPath();c.roundRect(-w/2,-hh/2,w,hh,hh*.45);c.fill();c.stroke();c.beginPath();c.moveTo(-fs*.22,hh/2-c.lineWidth*.5);c.lineTo(fs*.05,hh/2+fs*.5);c.lineTo(fs*.26,hh/2-c.lineWidth*.5);c.closePath();c.fill();c.beginPath();c.moveTo(-fs*.22,hh/2);c.lineTo(fs*.05,hh/2+fs*.5);c.lineTo(fs*.26,hh/2);c.stroke();
  c.fillStyle=i===1?'#c0201c':'#14181c';c.fillText(t,0,fs*.04);c.restore()}};
// tvívídd: dreift úr hópnum svo enginn standi ofan á öðrum, og þysjað rólega inn á atvikið
G.hiti2=(V,list)=>{const C=V.celeb.C;if(!C||!C.ref)return;const c0=V.celeb.rifr.k==='mot'?[C.ref.x,C.ref.y]:C.spot,A=[C.ref,...list.filter(i=>C.all[i.i])];for(const i of A){const dx=i.x-c0[0],dy=i.y-c0[1],d=Math.hypot(dx,dy);if(d<9&&d>.01){const g=1+(1-d/9);i.x=c0[0]+dx*g;i.y=c0[1]+dy*g}}
 for(let n=0;n<14;n++)for(let a=0;a<A.length;a++)for(let b=a+1;b<A.length;b++){const p=A[a],q=A[b];let dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d>=2.9)continue;if(d<.02){dx=h1(a,b)-.5;dy=.5;d=Math.hypot(dx,dy)}const s=(2.9-d)*.5/d;p.x-=dx*s;p.y-=dy*s;q.x+=dx*s;q.y+=dy*s}};
G.hitiZum=(V,W,H,X,Y)=>{const C=V.celeb&&V.celeb.C;if(!C||!C.rifr||RM())return null;const h=(performance.now()-V.celeb.t0)/1000,D=V.celeb.dur/1000,e=sm(.1,1.3,h)*(1-sm(D-.7,D-.05,h));if(e<=0)return null;const z=1+1.15*e,sx=X(C.spot[0]),sy=Y(C.spot[1]);return {z,x:cl(mix(sx,W/2,e)-sx*z,W-W*z,0),y:cl(mix(sy,H*.45,e)-sy*z,H-H*z,0)}};
// dómarinn og vatnið í tvívíddinni
G.hitiTeikn2=(c,V,X,Y,S8)=>{const C=V.celeb&&V.celeb.C;if(!C||!C.rifr||!C.ref)return;const r=1.4*S8,x=X(C.ref.x),y=Y(C.ref.y);c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(x+.35*S8,y+.5*S8,r,r*.75,0,0,7);c.fill();c.fillStyle='#111418';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.lineWidth=Math.max(1,.25*S8);c.strokeStyle='#f5d20a';c.stroke();c.fillStyle='#f5d20a';c.font='800 '+Math.round(1.5*S8)+'px Barlow,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(T('D','R'),x,y+.08*S8);
 if(C.ref.card){c.fillStyle=C.ref.card===2?'#d92323':'#f5d20a';c.fillRect(x+r*.7,y-r*2.1,1.1*S8,1.5*S8)}
 if(C.vatn){const u=C.vatn;c.strokeStyle='rgba(214,238,250,.8)';c.lineWidth=Math.max(1,.2*S8);for(const [dx,dy] of [[-7,-4],[7,-4],[0,6.5]])for(let i=0;i<7;i++){const a=i*.9+u*2.2+dx,l=(2+4.5*Math.min(1,u*1.4))*S8;c.beginPath();c.setLineDash([.9*S8,.8*S8]);c.moveTo(X(C.spot[0]+dx),Y(C.spot[1]+dy));c.lineTo(X(C.spot[0]+dx)+Math.cos(a)*l,Y(C.spot[1]+dy)+Math.sin(a)*l);c.stroke()}c.setLineDash([])}};
// vatnsbogar úr þremur úðurum (þrívídd): staðan ræðst af tímanum einum, ekkert ástand geymt
G.R3vatn=(T,S)=>{const N=1500,HD=[[-7,-4],[7,-4],[0,6.5]],P=new Float32Array(N*3),Z=new Float32Array(N),g=new T.BufferGeometry(),R=[];for(let i=0;i<N;i++)R.push([h1(i,1),h1(i,2),h1(i,3),h1(i,4)]);g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('sz',new T.BufferAttribute(Z,1));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:600}},vertexShader:'attribute float sz;uniform float k;void main(){vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=sz<=0.?0.:clamp(sz*k/-q.z,1.,26.);}',fragmentShader:'void main(){float a=1.-smoothstep(.12,.5,length(gl_PointCoord-.5));if(a<.04)discard;gl_FragColor=vec4(.86,.94,1.,a*.62);}'}),pt=new T.Points(g,m);pt.frustumCulled=false;pt.visible=false;pt.renderOrder=6;S.add(pt);
 return {step(t,sp,k){if(!(t>0)||!sp){pt.visible=false;return}pt.visible=true;m.uniforms.k.value=k;const F=1.25;for(let i=0;i<N;i++){const r=R[i],u=(t/F+r[0])%1,te=t-u*F;if(te<0){Z[i]=0;continue}const H=HD[i%3],a=te*2.1+(i%3)*2.1+((i/3|0)%2)*Math.PI+(r[1]-.5)*.22,v=(6.2+1.6*r[2])*Math.min(1,.45+te*1.2),s=u*F,h=v*.76*s;P[i*3]=sp[0]-PW/2+H[0]+Math.cos(a)*h;P[i*3+1]=Math.max(.02,.12+v*.65*s-4.9*s*s);P[i*3+2]=sp[1]-PH/2+H[1]+Math.sin(a)*h;Z[i]=P[i*3+1]<=.03?0:.045+.06*r[3]+u*.09}g.attributes.position.needsUpdate=true;g.attributes.sz.needsUpdate=true}}};
// ---------- Senan sett af stað ----------
G.hitiByrja=(V,e,hradi,d3)=>{const st=e.type==='stimpingar',i=cl(hradi|0,0,3),rm=RM(),D=st?[9800,8600,5800,4000][i]:[6200,5300,3500,2500][i];
 V.celeb={team:9,by:-1,t0:performance.now(),dur:rm?Math.min(D,4200):D,hold:true,rifr:{k:st?'stimp':'mot',t:e.t,vatn:!!e.vatn,sp:e.sp||0,rautt:!!e.rautt}};
 const sx=G.sfx;if(sx&&sx.on){sx.whistle&&sx.whistle(2);setTimeout(()=>{const W=G.liveMatch&&G.liveMatch();if(W!==V||!sx.on)return;if(st){sx.swell(.55,5.5,760);if(sx.ooh)sx.ooh(.9,.8);setTimeout(()=>{if(G.liveMatch()===V&&sx.on&&V.celeb&&V.celeb.rifr){sx.whistle(3);if(sx.claps)sx.claps(.5)}},2300)}else if(e.t===0&&sx.boo)sx.boo(3);else sx.swell(.3,3.4,820)},420)}
 V.flash={text:st?T('Allt brjálað!','It has kicked off!'):T('Mótmæli!','Protests!'),sub:st?T('Hiti á vellinum','Tempers on the pitch'):klub(e.t),col:st?'#c0201c':'#b45309',top:1,until:performance.now()+(st?2600:2000)};
 if((st||e.t===V.uT)&&!V.m.autoUser)spyrja(V,e,st);
 // vökvunarkerfið: línan kemur um leið og vatnið en ekki á undan
 if(e.vatn){const t=setInterval(()=>{const W=G.liveMatch&&G.liveMatch(),c=W===V&&V.celeb&&V.celeb.rifr?V.celeb:null;if(c&&!(c.C&&c.C.vatn>0))return;clearInterval(t);if(W!==V)return;lina(V,e.min,L2(pk(FR.vatn,Math.round(e.min*7))),'fun');if(c&&sx&&sx.on&&sx.applause)sx.applause(.4,3)},120)}};
const lina=(V,min,t,cls)=>{V.feed.unshift(`<li class="${cls}"><b class="fm">${min}′</b><span class="fx">${G.esc(t)}</span></li>`);const el=document.getElementById('lFeed');if(el)el.innerHTML=V.feed.join('')};
// ---------- Hvað gerir þjálfarinn? Tveir takkar á meðan senan stendur; ekkert gerist ef þú svarar ekki ----------
function burt(){const el=document.getElementById('lRifr');if(el)el.remove()}
function spyrja(V,e,st){burt();const host=document.querySelector('.mvPitch');if(!host)return;const el=document.createElement('div');el.id='lRifr';el.className='rifrB';el.innerHTML=`<span>${T('Hvað gerir þú?','What do you do?')}</span><button type="button" data-r="ro">${T('Róa þá niður','Calm them down')}</button><button type="button" data-r="med">${T('Standa með þeim','Back your players')}</button>`;host.appendChild(el);const lag=()=>{const c=document.querySelector('.mvCtl');if(!c)return;const a=c.getBoundingClientRect(),h=host.getBoundingClientRect();if(a.top<h.bottom&&a.bottom>h.top+80&&a.left<h.right-20&&a.right>h.left+20)el.style.bottom=Math.round(h.bottom-a.top+8)+'px'};lag(); // stjórnstikan má ekki hylja takkana
 for(const ev of ['click','pointerdown','mousedown','touchstart'])el.addEventListener(ev,x=>x.stopPropagation(),{passive:true});
 el.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{svar(V,b.dataset.r,e,st);burt()}));
 const t=setInterval(()=>{if(G.liveMatch&&G.liveMatch()===V&&V.celeb&&V.celeb.rifr)return;clearInterval(t);burt()},250)}
function svar(V,k,e,st){const m=V.m,u=V.uT,s=G.S,r=h1(Math.round(m.t),e.min,k==='ro'?1:2),H=m._hi;let t='';
 if(k==='ro'){if(r<.75){if(H)H.v*=.45;m.boost[u]*=1.006;t=T('Þú réttir út lófana. Þeir hlusta, flestir.','You hold out your palms. They listen, most of them.')}else t=T('Þú kallar á þá. Enginn heyrir neitt, nema fjórði dómarinn.','You call them back. Nobody hears a thing except the fourth official.')}
 else{if(H)H.v=Math.min(100,H.v+10);if(s.ev)s.ev.fans=G.clamp((s.ev.fans??50)+1,0,100);
  if(r<.24&&!V.mgrCards){V.mgrCards=1;m.boost[u]*=1.004;t=T('Þú stendur með þínum mönnum. Dómarinn gengur að þér og gefur ÞÉR gult spjald.','You back your players. The referee walks over and shows YOU a yellow card.');V.flash={text:G.t('Yellow card'),sub:T('Á stjórann!','For the manager!'),col:'#eab308',until:performance.now()+1800}}
  else{m.boost[u]*=1.014;t=T('Stúkan öskrar með þér. Liðið er komið í gírinn.','The crowd roars with you. The team is fired up.')}}
 lina(V,e.min,t,'fun mgr');G.toast(t)}
// ---------- Eftir leik: ein frétt ef allt sauð upp úr ----------
if(G.finishUserMatch){const f0=G.finishUserMatch;G.finishUserMatch=(f,m)=>{const r=f0(f,m);try{const s=G.S,e=m.events.find(x=>x.type==='stimpingar');if(e&&s&&!s.mom&&!s.net&&G.media){const H=s.clubs[f.h],A=s.clubs[f.a],c=s.clubs[s.user],sekt=Math.round(G.tierEconomy(c.country,c.tier).ticket*150);c.bal-=sekt;
   const n=h1(m.events.length,f.h,f.a,f.d||0);
   G.media({kind:'news',pic:'press',outlet:T('Sparkvarpið','Kickcast'),author:'Dísa Diktafónn',role:'',title:T(`Sauð upp úr: ${H.name} og ${A.name}`,`Tempers boil over: ${H.name} v ${A.name}`),body:e.vatn?T(`Stimpingar brutust út á ${e.min}. mínútu og leikmenn beggja liða hópuðust saman. Þær enduðu þegar vökvunarkerfið fór í gang. Bæði félögin fá sekt, ${c.name} ${G.money?G.money(sekt):sekt}. Vallarstjórinn fékk klapp á bakið og nýja vettlinga.`,`A scuffle broke out in the ${e.min}th minute and players from both sides piled in. It ended when the sprinklers came on. Both clubs are fined, ${c.name} ${G.money?G.money(sekt):sekt}. The groundsman got a pat on the back and new gloves.`):T(`Stimpingar brutust út á ${e.min}. mínútu og leikmenn beggja liða hópuðust saman. Bæði félögin fá sekt, ${c.name} ${G.money?G.money(sekt):sekt}. ${n<.5?'Dómarinn sagði eftir leik að hann hefði klárað blekið.':'Í skýrslu dómarans segir að flautan hafi ofhitnað.'}`,`A scuffle broke out in the ${e.min}th minute and players from both sides piled in. Both clubs are fined, ${c.name} ${G.money?G.money(sekt):sekt}. ${n<.5?'The referee said afterwards that he had run out of ink.':'The referee\'s report says the whistle overheated.'}`)})}}catch(e){console.warn('hiti',e)}return r}}
})(globalThis.G=globalThis.G||{});
