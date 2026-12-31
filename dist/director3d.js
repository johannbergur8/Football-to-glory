// Leikstjórn þrívíddarleiksins. Les ramma og atvik úr hermirnum (breytir engu í honum) og ákveður:
//  * hvar boltinn sést á milli ramma (skot, varsla, net, framhjáskot, innkast, bolti í höndum)
//  * hvenær hreyfing á að byrja svo fóturinn, höfuðið eða höndin hitti boltann á réttu augnabliki
//  * fögnuð, viðbrögð og hvaða myndavél er notuð
(function(G){
'use strict';
const PW=105,PH=68,DT=.2,CY=PH/2;
const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const hash=(a,b=0)=>((Math.imul((a|0)+1,2654435761)^Math.imul((b|0)+7,40503))>>>0)%1000/1000;
const M=G.M3={DT,LOOK:9};
const tlOf=L=>L.tl||(L.tl={ev:[],fl:[],act:[],segs:[],outs:[],cards:[],pass:1,dk:-1});
// skjámyndin er nokkrum römmum á eftir herminum, svo allt er flett upp eftir því augnabliki sem sést
const back=(a,p,d=0)=>{for(let i=a.length-1;i>=0;i--)if(a[i].k<=p+d)return a[i];return null},put=(a,x)=>{a.push(x);if(a.length>40)a.splice(0,12);return x};
M.seg=(L,p)=>back(tlOf(L).segs,p);M.out=(L,p)=>back(tlOf(L).outs,p);M.cardAt=(L,p)=>back(tlOf(L).cards,p);
const idxOf=(L,id)=>{const p=L.m.p;for(let i=p.length-1;i>=0;i--)if(p[i].pl.id===id&&!p[i].subbedOff)return i;return -1};
M.ev=(L,e,k)=>{const tl=tlOf(L);tl.ev.push({type:e.type,k,by:e.by,t:e.t,on:e.on,tech:e.tech,pen:e.pen,cross:e.cross,long:e.long,card:e.card,claim:e.claim,tr:e.tr,s:e.s,ok:e.ok,d:e.d,own:e.own,xg:e.xg,ont:e.type==='shot'?e.on:undefined});if(tl.ev.length>600)tl.ev.splice(0,300)};
// ---- ferill bolta eftir atvik: þyngdarafl, gras, net og skilti ----
function fall(p,v,o){const out=[],d=1/50;let [x,y,z]=p,[a,b,c]=v,net=null,vis=1;
 for(let i=0;i<170;i++){out.push([x,y,z,vis]);c-=9.8*d;x+=a*d;y+=b*d;z+=c*d;
  if(z<.11){z=.11;c=Math.abs(c)>.9?-c*.5:0;a*=.9;b*=.9}if(z<.13){a*=1-1.1*d;b*=1-1.1*d}
  if(o.gx!=null){const dx=(x-o.gx)*o.dir;
   if(o.goal){const lim=2-1.1*z/2.44-.1;if(dx>lim){x=o.gx+o.dir*lim;if(!net)net={i,y,z,a:cl(Math.abs(a)*.03,.25,.8)};a*=-.05;b*=.2;c=Math.min(c*.3,.4)}if(dx<.25&&net){x=o.gx+o.dir*.25;a=Math.abs(a)*.1*o.dir}
    if(Math.abs(y-CY)>3.5){y=CY+Math.sign(y-CY)*3.5;b*=-.1}if(z>2.36&&dx>0){z=2.36;c=-Math.abs(c)*.2}}
   else{if(dx>4.4&&z<.98&&a*o.dir>0){x=o.gx+o.dir*4.4;a*=-.35;b*=.6}if(dx>6.4){vis=0}
    // boltinn fer ekki í gegnum netið utan frá
    if(dx>0&&dx<2.1&&Math.abs(y-CY)<3.75&&z<2.5&&!o.inn){if(Math.abs(p[1]-CY)>3.7){y=CY+Math.sign(p[1]-CY)*3.76;b*=-.2}}}}
  if(o.side!=null&&(y-o.side)*o.sd>3.3&&z<.98&&b*o.sd>0){y=o.side+o.sd*3.3;b*=-.35;a*=.6}}
 return {pts:out,net}}
// ---- kallað eftir hvern skráðan ramma ----
M.rec=L=>{const tl=tlOf(L),F=L.fr,k=F.length-1,f=F[k],q=F[k-1],m=L.m,b=m.ball,mir=f.h===2;
 f.bs=b.state;const dead=b.state==='dead';f.sk=dead?m.spKind:null;f.tk=dead&&m.spTaker?m.p.indexOf(m.spTaker):-1;
 if(!q||q.h!==f.h){tl.shot=null;tl.dk=-1;tl.sp=null;return}
 const evs=[];for(let i=tl.ev.length-1;i>=0&&tl.ev[i].k>=k;i--)if(tl.ev[i].k===k)evs.unshift(tl.ev[i]);
 const has=t=>evs.find(e=>e.type===t),V=[mir?-b.vx:b.vx,mir?-b.vy:b.vy,b.vz],pos=(i,g=f)=>[g.P[i*2],g.P[i*2+1]];
 const act=(kind,id,kk,o={})=>{const i=typeof o.idx==='number'?o.idx:idxOf(L,id);if(i<0)return;tl.act.push({kind,i,id:m.p[i].pl.id,k:kk,...o});if(tl.act.length>240)tl.act.splice(0,90)};
 const fly=x=>{tl.fl.push(x);if(tl.fl.length>60)tl.fl.splice(0,20);return x};
 // boltinn tekinn niður: hann lendir við fætur mannsins þeim megin sem hann kemur eða þangað sem maðurinn hleypur, aldrei fyrir aftan hann
 if(b.state==='owned'&&f.own>=0&&f.own<q.n&&q.own!==f.own&&f.b[2]<.5&&!dead){const a=pos(f.own),g=pos(f.own,q),vx=(a[0]-g[0])/DT,vy=(a[1]-g[1])/DT,v=Math.hypot(vx,vy),ix=q.b[0]-a[0],iy=q.b[1]-a[1],il=Math.hypot(ix,iy)||1,w=cl(v/3.2,0,1.6);let ux=ix/il+(v>.3?vx/v*w:0),uy=iy/il+(v>.3?vy/v*w:0);const l=Math.hypot(ux,uy);if(l>.15){f.b[0]=a[0]+ux/l*.56;f.b[1]=a[1]+uy/l*.56}}
 // smá stökk (t.d. spyrnumaður færður að boltanum) er dreift á rammana á undan svo enginn renni til
 for(let i=0;i<Math.min(q.n,f.n);i++){const dx=f.P[i*2]-q.P[i*2],dy=f.P[i*2+1]-q.P[i*2+1],d=Math.hypot(dx,dy);if(d>2&&d<5.5)for(let j=1;j<=5;j++){const g=F[k-j];if(!g||g.h!==f.h||g.n<=i)break;g.P[i*2]+=dx*(1-j/6);g.P[i*2+1]+=dy*(1-j/6)}}
 // ---- dauður bolti hefst ----
 if(dead&&(q.bs!=='dead'||evs.some(e=>['offside','foul'].includes(e.type)))){tl.dk=k;tl.wait=evs.some(e=>e.type==='card')?4.4:tl.shot||has('miss')||has('save')?3.1:1.9;put(tl.segs,{k,end:null})}
 if(dead&&evs.some(e=>e.eftir))tl.wait=Math.max(tl.wait,6.4); // spjöldin eftir stimpingar og mótmæli sjást líka
 if(has('penalty'))tl.pen=1;if(!dead)tl.pen=0;
 if(dead&&tl.segs.length){const s=tl.segs[tl.segs.length-1];s.kind=tl.pen?'pen':m.spKind;s.tk=f.tk;s.b=[f.b[0],f.b[1]];s.dir=f.b[0]>PW/2?1:-1;if(s.kind==='free'&&m.spTaker){const gx=((m.spTaker.t===0)!==mir)?PW:0;s.gx=gx;s.d=Math.hypot(gx-f.b[0],CY-f.b[1]);s.gi=m.p.findIndex(o=>!o.off&&o.pos==='GK'&&o.t!==m.spTaker.t)}}
 if(!dead&&q.bs==='dead'&&tl.segs.length){const s=tl.segs[tl.segs.length-1];s.end=k;
  // markvörðurinn bendir veggnum á sinn stað rétt áður en spyrnan er tekin
  if(s.kind==='free'&&s.d<33&&s.gi>=0)act('direct',0,k-6.5,{idx:s.gi})}
 if(dead&&tl.dk>=0)f.d3=m.pauseFor>1.6&&(k-tl.dk)*DT>tl.wait?1:0;else f.d3=0;
 if(dead)tl.sp=tl.pen||has('penalty')?null:{kind:m.spKind,i:f.tk};else if(tl.sp&&!(b.state==='owned'&&b.owner===tl.sp.i))tl.sp=has('pass')||has('shot')?tl.sp:null;
 if(tl.sp&&tl.sp.kind==='throw'&&b.state==='owned'&&tl.sp.i>=0){const s=tl.segs[tl.segs.length-1],p=pos(tl.sp.i);if(s&&s.b&&Math.hypot(p[0]-s.b[0],p[1]-s.b[1])>1.3)tl.sp=null}
 if(tl.sp&&tl.sp.kind==='throw'&&tl.sp.i>=0&&b.state!=='pass'){const p=pos(tl.sp.i);if(Math.hypot(p[0]-f.b[0],p[1]-f.b[1])<1.4&&(k-tl.dk)*DT>1.4)f.hold=tl.sp.i}
 // næsti mótherji stekkur með í skallaeinvígi
 const duel=(id,kk)=>{const i=idxOf(L,id);if(i<0)return;const a=pos(i),t=m.p[i].t;let bi=-1,bd=2.5;m.p.forEach((o,j)=>{if(o.off||o.t===t||o.pos==='GK'||j>=f.n)return;const b=pos(j),d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<bd){bd=d;bi=j}});if(bi>=0)act('jump',0,kk+(hash(k,bi)-.35)*.7,{idx:bi})};
 // markvörður heldur á boltanum þar til hann losar sig við hann
 if(tl.gh&&(f.own!==tl.gh.i||f.h!==q.h)){if(!evs.some(e=>e.type==='pass'&&idxOf(L,e.by)===tl.gh.i))tl.gh.x.kb=Math.min(tl.gh.x.kb,k);if(!evs.some(e=>e.type==='pass'))tl.gh=null}
 if(tl.ctl&&f.own!==tl.ctl.i){tl.ctl.x.kb=Math.min(tl.ctl.x.kb,k);tl.ctl=null}
 const S0=has('shot');
 // ---- skot byrjar ----
 if(S0){const i=idxOf(L,S0.by),tech=S0.tech||(has('header')?'header':has('volley')?'volley':has('bicycle')?'bicycle':null),z0={header:1.86,bicycle:1.55,volley:.62}[tech]||.11;
  f.b[2]=z0;tl.shot={k0:k,e:S0,p:[f.b[0],f.b[1],z0],v:V,i,tech};
  act(S0.pen?'pen':tech==='header'?'head':tech==='bicycle'?'bike':'strike',S0.by,k,{ang:Math.atan2(V[0],V[1]),at:[f.b[0],f.b[1]],bz:f.b[2],hard:1,vol:tech==='volley'});if(tech==='header')duel(S0.by,k)}
 else if(tl.shot&&b.state!=='shot'){
  // ---- skot endar: mark, varsla, framhjá eða blokk ----
  const s=tl.shot,v=s.v,gx=((s.e.t===0)!==mir)?PW:0,dir=gx?1:-1,goal=has('goal'),save=has('save'),miss=has('miss'),blk=has('block');tl.shot=null;
  const gi=m.p.findIndex(o=>!o.off&&o.pos==='GK'&&(pos(m.p.indexOf(o))[0]>PW/2)===(dir>0)),gp=gi>=0?pos(gi,q):[gx-dir*2,CY],vx=v[0]*dir<3?dir*3:v[0];
  const r=hash(s.k0,s.e.by),at=x=>{const t=Math.max(.05,(x-s.p[0])/vx);return [t,s.p[1]+v[1]*t]};
  let end,tc,aft,kind;
  if(blk&&!goal){const bi=idxOf(L,blk.by),bp=pos(bi,q);tc=Math.max(.06,Math.hypot(bp[0]-s.p[0],bp[1]-s.p[1])/Math.hypot(v[0],v[1]));end=[bp[0],bp[1],.5];kind='block';act('block',blk.by,s.k0+tc/DT);if(dead)aft=fall(end,[dir*5,(bp[1]<CY?-1:1)*8,3.4],{gx,dir})}
  else if(goal||miss){let [t,y]=at(gx);t=Math.max(t,Math.abs(cl(y,CY-9,CY+9)-s.p[1])/30,.1);tc=t;
   let z=s.tech==='chip'?1+r*.8:r<.42?.14+r*.6:r<.78?.5+(r-.42)*2.4:1.45+(r-.78)*3.4;
   if(goal){y=cl(y,CY-3.45,CY+3.45);end=[gx,y,Math.min(2.25,z)];aft=fall(end,[v[0]*.8,v[1]*.8,1.2-z*.8],{gx,dir,goal:1});kind='goal'}
   else{const wide=Math.abs(y-CY)>3.8;if(!wide)z=2.7+r*2.2;else z=.12+r*2.6;end=[gx,y,z];aft=fall(end,[v[0]*.85,v[1]*.9,wide?1.2:2.6],{gx,dir});kind='miss'}}
  else if(save){const own=b.state==='owned',xs=gp[0]-dir*.35;let [t,y]=(xs-s.p[0])*dir>.6?at(xs):[Math.max(.12,Math.abs(gx-s.p[0])/Math.abs(vx)*.7),s.p[1]+v[1]*Math.max(.12,Math.abs(gx-s.p[0])/Math.abs(vx)*.7)];tc=Math.max(t,.12);y=cl(cl(y,CY-3.5,CY+3.5),gp[1]-2.7,gp[1]+2.7);
   const z=own?.35+r*.95:.3+r*1.7;end=[(xs-s.p[0])*dir>.6?xs:s.p[0]+v[0]*t,y,z];kind='save';
   if(dead){const sd=Math.sign(y-CY)||(r<.5?-1:1);aft=fall(end,[dir*(2+r),sd*(8.5+r*2),2.6+r*1.5],{gx,dir})}}
  else{end=[...q.b];tc=Math.max(.1,(k-1-s.k0)*DT);kind='x'}
  const k1=Math.min(k+1,s.k0+tc/DT),x=fly({k0:s.k0,k1,p0:s.p,p1:end,arc:s.tech==='chip'?1.25:s.tech==='header'?.35:.75,curl:(s.e.pen?0:(r-.5)*1.1*cl(tc,0,1)),kind,aft:aft&&aft.pts,net:aft&&aft.net?{k:k1+aft.net.i/50/DT,...aft.net,side:dir}:null,kb:k1,keep:kind==='goal',shot:s,gi});
  if(aft)x.kb=k+(goal?Math.max(20,m.pauseFor/DT):Math.max(4,(m.pauseFor-2.9)/DT));
  if(save&&b.state==='owned'){x.hands=gi;x.kb=k+400;tl.gh={x,i:gi}}
  if(goal&&goal.own)x.arc=.3;
  // markvörðurinn: ver, nær ekki til boltans eða fylgist með honum fara framhjá
  if(gi>=0&&kind!=='x'&&kind!=='block'){const lat=end[1]-gp[1],hi=end[2],near=Math.abs(lat)<.75;
   const sd=Math.hypot(s.p[0]-gp[0],s.p[1]-gp[1]),own=b.state==='owned';
   if(kind==='save')act(sd<11&&hi<1.15&&Math.abs(lat)<2&&!(own&&near)?'spread':near?(!own&&hi>1.6?'tip':hi>1.35?'high':hi<.6?'scoop':'catch'):'dive',0,k1,{idx:gi,lat,z:hi,ok:1,end:!own&&near&&hi>1.6?1.55:0});
   else if(kind==='goal'&&sd<9&&hi<1.2&&Math.abs(lat)<2.4)act('spread',0,k1+.25,{idx:gi,lat,z:hi,ok:0});
   else if(near&&hi>1.6&&hi<3.6)act('tip',0,k1+.1,{idx:gi,lat,z:hi,ok:0,end:kind==='goal'?0:1.55});
   else if(kind==='goal'){if(!(near&&r<.3))act('dive',0,k1+.35,{idx:gi,lat:Math.sign(lat||1)*Math.min(Math.abs(lat),2.1),z:Math.min(1.6,hi),ok:0})}
   else if(Math.abs(end[1]-CY)<5.2&&hi<3)act('dive',0,k1+.2,{idx:gi,lat:Math.sign(lat||1)*Math.min(Math.abs(lat),2),z:Math.min(1.5,hi),ok:0})}
  put(tl.outs,{kind,k:k1,shot:s.k0,i:s.i,xg:s.e.xg,pen:s.e.pen,dead,t:s.e.t});
 }else if(has('goal')){
  // sjálfsmark eftir fyrirgjöf: varnarmaðurinn stýrir boltanum í eigið net
  const e=has('goal'),gx=((e.t===0)!==mir)?PW:0,dir=gx?1:-1,r=hash(k,e.by),p0=[q.b[0],q.b[1],Math.max(.5,q.b[2])],E=[gx,CY+(r-.5)*5.4,.3+r*1.3],T=cl(Math.hypot(gx-p0[0],E[1]-p0[1])/16,.15,.9),aft=fall(E,[dir*9,(r-.5)*4,.4],{gx,dir,goal:1}),k1=k-1+T/DT;
  fly({k0:k-1,k1,p0,p1:E,arc:.4,curl:0,kind:'goal',aft:aft.pts,net:aft.net?{k:k1,...aft.net,side:dir}:null,kb:k+Math.max(20,m.pauseFor/DT),keep:true,shot:{tech:'header',i:idxOf(L,e.by)},gi:-1});
  act('head',e.by,k-1,{ang:Math.atan2(gx-p0[0],E[1]-p0[1]),at:[p0[0],p0[1]],bz:p0[2]});const gi=m.p.findIndex(o=>!o.off&&o.pos==='GK'&&o.t!==e.t);if(gi>=0){const lat=E[1]-pos(gi,q)[1];act('dive',0,k1+.3,{idx:gi,lat:Math.sign(lat||1)*Math.min(Math.abs(lat),2),z:Math.min(1.5,E[2]),ok:0})}
  put(tl.outs,{kind:'goal',k:k1,shot:k-1,i:idxOf(L,e.by),xg:.1,dead,t:e.t});
 }else if(dead&&q.bs!=='dead'&&!has('penalty')){
  // ---- boltinn fór úr leik án skots ----
  const g=F[k-2],lv=g&&g.h===f.h?[(q.b[0]-g.b[0])/DT,(q.b[1]-g.b[1])/DT]:[0,0],sp=Math.hypot(...lv),kind=m.spKind;if(sp>26){lv[0]*=26/sp;lv[1]*=26/sp}
  const back=k+Math.max(3,(m.pauseFor-2.9)/DT);
  if(kind==='throw'){const sd=f.b[1]<CY?-1:1,side=sd<0?0:PH,v=[lv[0]*.7,Math.abs(lv[1])>3?lv[1]*.8:sd*6,1];fly({k0:k-1,k1:k-1,p0:q.b,p1:[...q.b],aft:fall([q.b[0],q.b[1],Math.max(.11,q.b[2])],v,{side,sd}).pts,kb:back,kind:'out'})}
  else if(kind==='corner'||kind==='goalkick'){const dir=f.b[0]>PW/2?1:-1,gx=dir>0?PW:0,hd=has('clear')&&q.b[2]>.8,go=(gx-q.b[0])*dir;
   const v=evs.length?[dir*cl(go*1.2,5,13),((q.b[1]<CY)?-1:1)*(Math.abs(q.b[1]-CY)<6?8:3),hd?4.2:2.4]:[lv[0]||dir*8,lv[1],1.5];if(has('clear'))act(hd?'head':'strike',has('clear').by,k-.6,{ang:Math.atan2(v[0],v[1]),at:[q.b[0],q.b[1]],bz:q.b[2]});
   fly({k0:k-1,k1:k-1,p0:q.b,p1:[...q.b],aft:fall([q.b[0],q.b[1],hd?1.9:Math.max(.11,q.b[2])],v,{gx,dir}).pts,kb:back,kind:'out'})}
  else if(has('offside')){const d=Math.hypot(f.b[0]-q.b[0],f.b[1]-q.b[1]);if(d>3)fly({k0:k-1,k1:k-1+d/19/DT,p0:[q.b[0],q.b[1],.11],p1:[f.b[0],f.b[1],.11],arc:d>28?.7:.05,kb:k-1+d/19/DT,kind:'pass'})}
 }
 // ---- hreyfingar við önnur atvik ----
 for(const e of evs){
  if(e.type==='pass'){const thr=tl.sp&&tl.sp.kind==='throw'&&m.p[tl.sp.i]&&m.p[tl.sp.i].pl.id===e.by,L0=b.target?Math.hypot(b.target.x-b.x,b.target.y-b.y):10;
   const gh=tl.gh&&tl.gh.i===idxOf(L,e.by)?tl.gh:null;tl.gh=null;
   if(gh){ // markvörður losar boltann úr höndunum: rúllar stutt, kastar meðallangt, sparkar langt
    const gk=L0<15?'gkroll':L0<34?'gkthrow':'dropkick',gp=pos(gh.i),z0={gkroll:.2,gkthrow:2.05,dropkick:.5}[gk];f.b[2]=z0;gh.x.kb=k;act(gk,e.by,k,{ang:Math.atan2(V[0],V[1])});
    if(gk==='dropkick'){gh.x.kb=k-1.5;const u=Math.hypot(V[0],V[1])||1;fly({k0:k-1.5,k1:k,p0:[gp[0]+V[0]/u*.45,gp[1]+V[1]/u*.45,1.15],p1:[f.b[0],f.b[1],z0],arc:.2,kb:k,kind:'drop'})}}
   else act(thr?'throw':e.cross||L0>17?'strike':'pass',e.by,k,{ang:Math.atan2(V[0],V[1]),at:[f.b[0],f.b[1]],soft:L0<9,len:L0,he:!thr&&L0<15&&hash(k,e.by)<.34&&(o=>o&&o.pos!=='GK'&&G.POS_GROUP[o.pos]!=='DF'&&(o.pl.a&&o.pl.a.dri||0)>=12)(m.p[idxOf(L,e.by)])});if(thr)f.b[2]=1.9;tl.sp=null}
  else if(e.type==='tackle'){const i=idxOf(L,e.by);if(i>=0){const a=pos(i),g=pos(i,q),sp=Math.hypot(a[0]-g[0],a[1]-g[1])/DT,slide=f.own!==i&&hash(k,e.by)<(sp>4?.3:sp>2.2?.17:.08);act(slide?'slide':'poke',e.by,k,{at:[q.b[0],q.b[1]],face:1})}}
  else if(e.type==='interception')act('poke',e.by,k,{face:1,at:[q.b[0],q.b[1]]});
  else if(e.type==='foul'){act(e.ljot||hash(k,e.by)<.6?'slide':'poke',e.by,k,{face:1,at:[f.b[0],f.b[1]],foul:1});if(e.on!=null)act('trip',e.on,k+(e.ljot?.3:.6),e.ljot?{long:1}:{})}
  else if(e.type==='clear'&&!(dead&&q.bs!=='dead')){if(e.claim){const gi=idxOf(L,e.by),gp=pos(gi);act('high',e.by,k,{ok:1,face:1});if(gi>=0&&f.own===gi){const x=fly({k0:k-1,k1:k,p0:[...q.b],p1:[gp[0],gp[1],2.25],arc:.2,kind:'claim',hands:gi,kb:k+400});tl.gh={x,i:gi}}}else{const hd=q.b[2]>.8||q.bs==='cross';act(hd?'head':'strike',e.by,k,{ang:Math.atan2(V[0],V[1]),at:[f.b[0],f.b[1]],bz:f.b[2],hard:1});if(hd)duel(e.by,k)}}
  // brellur (brellur3d.js): tímasettar miðað við sprettinn framhjá varnarmanninum
  else if(e.type==='trick'){const T=tl.trk||(tl.trk=[]);T.push({i:idxOf(L,e.by),q:idxOf(L,e.on),kind:e.tr,s:e.s,k0:k,k1:k+Math.ceil(e.d/DT-1e-6),ok:e.ok,off:null});if(T.length>30)T.splice(0,12)}
  else if(e.type==='trickx'){const T=tl.trk,a=T&&T[T.length-1];if(a&&k<=a.k1)a.off=k}
  else if(e.type==='skill'){const T=tl.trk||(tl.trk=[]),a=T[T.length-1],i=idxOf(L,e.by);if(e.tr&&a&&a.i===i){a.k1=k;if(/elastico|ruletta|skaeri/.test(e.tr)&&hash(k,i)<.15)act('trip',e.on,k+.7,{})}else if(!e.tr&&(!a||k-a.k1>10)&&idxOf(L,e.on)>=0)T.push({i,q:idxOf(L,e.on),kind:'bolur',s:hash(k,i)<.5?1:-1,k0:k-3,k1:k,ok:true,off:null})}
  else if(e.type==='injury'&&e.by!=null)act('trip',e.by,k,{long:1});
  else if(e.type==='place'&&tl.sp&&tl.sp.kind!=='throw')act('place',e.by,k+3,{});
  else if(e.type==='card')put(tl.cards,{k,i:idxOf(L,e.by),red:e.card==='red'});
  if(e.type==='goal')tl.goalK=k;
 }
 // ---- móttaka á lofti: lærið eða bringan drepur boltann og hann dettur fyrir fæturna ----
 if((q.bs==='pass'||q.bs==='cross')&&b.state==='owned'&&f.own>=0&&q.b[2]>.55&&!evs.length&&m.p[f.own].pos!=='GK'){const i=f.own,a=pos(i),g=F[k-1],j0=Math.max(0,k-3),o0=F[j0].h===f.h&&F[j0].b?F[j0].b:q.b,dx=o0[0]-a[0],dy=o0[1]-a[1],l=Math.hypot(dx,dy)||1,v=[(a[0]-pos(i,g)[0])/DT,(a[1]-pos(i,g)[1])/DT];
  let nd=9;m.p.forEach((o,j)=>{if(!o.off&&o.t!==m.p[i].t&&j<f.n){const b=pos(j);nd=Math.min(nd,Math.hypot(a[0]-b[0],a[1]-b[1]))}});
  // maður í bakinu: skallaeinvígi. Annars bringa, læri eða fótur
  const h=hash(k,i),kind=nd<2.3&&q.b[2]>1.1&&h<.8?'head':h<.34?'chest':h<.58?'knee':'foot',cz={head:1.98,chest:1.28,knee:.92,foot:.2}[kind],off=kind==='head'?.18:.38,c=[a[0]+dx/l*off,a[1]+dy/l*off,cz];
  // síðustu rammar flugsins (enn ósýndir) eru sveigðir svo boltinn komi niður í rétta hæð
  const ex=q.b[2]-cz-(kind==='foot'?.25:0);for(let j=1;j<=7;j++){const r=F[k-j];if(!r||r.h!==f.h||!/pass|cross/.test(r.bs))break;r.b[2]=Math.max(.11,r.b[2]-ex*Math.pow(1-(j-1)/7,1.4))}
  if(kind==='foot')act('trap',0,k,{idx:i,ang:Math.atan2(dx,dy),at:[f.b[0],f.b[1]],bz:.2});
  else{act(kind,0,k,kind==='knee'?{idx:i,ang:Math.atan2(dx,dy)}:{idx:i,ang:Math.atan2(dx,dy),at:[c[0],c[1]],bz:c[2]});if(kind==='head')duel(m.p[i].pl.id,k);tl.ctl={i,x:fly({k0:k-1,k1:k,p0:[...q.b],p1:c,arc:.2,kind:'ctl',aft:fall(c,[v[0],v[1],kind==='head'?.2:.9],{}).pts,kb:k+(kind==='knee'?2.5:2.9)})}}}
};
// ---- hvar er boltinn? hold = sekúndur sem leikurinn hefur staðið kyrr (fögnuður) ----
M.ball=(L,p,hold=0)=>{const tl=tlOf(L),F=L.fr;
 for(let i=tl.fl.length-1;i>=0;i--){const x=tl.fl[i];if(p<x.k0)continue;if(p>=x.kb&&!(x.keep&&hold>0))break;
  if(p<x.k1){const u=(p-x.k0)/Math.max(.001,x.k1-x.k0),t=(x.k1-x.k0)*DT;const n=x.curl?Math.sin(Math.PI*u)*x.curl:0;
   return {x:mix(x.p0[0],x.p1[0],u),y:mix(x.p0[1],x.p1[1],u)+n,z:mix(x.p0[2],x.p1[2],u)+4.9*t*t*u*(1-u)*(x.arc||0),mode:'fly',fl:x,vis:1}}
  if(hold)x.hx=hold;const t=(p-x.k1)*DT+(hold||(!L.replay&&x.hx)||0);if(x.hands!=null&&x.hands>=0)return {x:x.p1[0],y:x.p1[1],z:x.p1[2],mode:'hands',i:x.hands,vis:1,t};
  if(x.aft){const u=Math.min(x.aft.length-1.001,t*50),j=Math.floor(u),a=x.aft[j],c=x.aft[j+1]||a,w=u-j;return {x:mix(a[0],c[0],w),y:mix(a[1],c[1],w),z:mix(a[2],c[2],w),mode:'aft',fl:x,vis:a[3],t}}
  break}
 const k=Math.floor(p),A=F[k]||F[F.length-1];if(!A)return null;const B=F[k+1]&&F[k+1].h===A.h?F[k+1]:A,w=p-k;
 if(A.hold!=null)return {x:A.b[0],y:A.b[1],z:1.9,mode:'held',i:A.hold,vis:1};
 if(A.own>=0)return {x:mix(A.b[0],B.b[0],w),y:mix(A.b[1],B.b[1],w),z:.11,mode:'own',i:A.own,vis:1};
 const jump=Math.hypot(B.b[0]-A.b[0],B.b[1]-A.b[1])>8;if(jump)return {x:A.b[0],y:A.b[1],z:Math.max(.11,A.b[2]),mode:'free',vis:1};
 const Z=F[k-1]&&F[k+2]&&A.b[2]+B.b[2]>.4?[F[k-1].b[2],A.b[2],B.b[2],F[k+2].b[2]]:null,z=Z?.5*(2*Z[1]+(Z[2]-Z[0])*w+(2*Z[0]-5*Z[1]+4*Z[2]-Z[3])*w*w+(3*Z[1]-Z[0]-3*Z[2]+Z[3])*w*w*w):mix(A.b[2],B.b[2],w);
 return {x:mix(A.b[0],B.b[0],w),y:mix(A.b[1],B.b[1],w),z:Math.max(.11,z),mode:A.bs==='dead'?'dead':'free',vis:1}};
// ---- mýkri hlaup: ferill í gegnum fjóra ramma í stað beinna strika, og leikmenn standa ekki hver inni í öðrum ----
// Þeir sem eru fjarri boltanum fá auk þess meðalferil yfir tæpa sekúndu, svo ferðin vaxi og dvíni eins og hjá þungum líkama í stað smárykkja. Nálægt boltanum er ferillinn sá sami og í leiknum.
const SW=7,SD=2*3.3*3.3;
M.smooth=(L,p,list)=>{const F=L.fr,k=Math.floor(p),w=p-k,A=F[k],B=F[k+1],Z=F[k-1],C=F[k+2];if(!A)return;
 const ok=B&&Z&&C&&Z.h===A.h&&B.h===A.h&&C.h===A.h;
 // hve margir samfelldir rammar eru til beggja vegna
 let R=0;if(ok){R=1;while(R<SW+1&&F[k-R]&&F[k+R+1]&&F[k-R].h===A.h&&F[k+R+1].h===A.h&&F[k-R].n===A.n&&F[k+R+1].n===A.n)R++;R--}
 for(const it of list){const i=L.m.p.indexOf(it.o);it.i=i;if(ok&&i<Z.n&&!it.ut){for(const [c,n] of [[0,'x'],[1,'y']]){const a=Z.P[i*2+c],b=A.P[i*2+c],d=B.P[i*2+c],e=C.P[i*2+c];if(Math.abs(d-b)<3&&Math.abs(b-a)<3&&Math.abs(e-d)<3)it[n]=.5*(2*b+(d-a)*w+(2*a-5*b+4*d-e)*w*w+(3*b-a-3*d+e)*w*w*w)}
   if(R>=SW&&!it.o.off){let sx=0,sy=0,sw=0,nd=99,jp=0;for(let j=-SW;j<=SW+1;j++){const f=F[k+j],x=f.P[i*2],y=f.P[i*2+1],e=Math.abs(j-w);if(f.f[i]&1){jp=1;break}
      if(j>-SW){const g=F[k+j-1];if(Math.abs(x-g.P[i*2])+Math.abs(y-g.P[i*2+1])>2.6){jp=1;break}}
      const g=e>=SW+.999?0:Math.exp(-e*e/SD)*(1-Math.pow(e/(SW+1),4));sx+=x*g;sy+=y*g;sw+=g;const db=Math.hypot(f.b[0]-x,f.b[1]-y)+e*.75-(f.own===i?3:0);if(db<nd)nd=db}
    if(!jp&&sw>0){let u=cl((nd-3)/7,0,1);u=u*u*(3-2*u);it.x+=(sx/sw-it.x)*u;it.y+=(sy/sw-it.y)*u}}}
  it.x0=it.x;it.y0=it.y}
 for(let n=0;n<2;n++)for(let a=0;a<list.length;a++)for(let b=a+1;b<list.length;b++){const p1=list[a],p2=list[b],dm=p1.o.t===p2.o.t?1:.82;let dx=p2.x-p1.x,dy=p2.y-p1.y,d=Math.hypot(dx,dy);if(d>=dm)continue;if(d<.01){dx=hash(p1.i,p2.i)-.5;dy=.5;d=Math.hypot(dx,dy)}const s=(dm-d)*.42/d;p1.x-=dx*s;p1.y-=dy*s;p2.x+=dx*s;p2.y+=dy*s}};
// ---- hreyfingar sem eiga að vera í gangi núna; hver er ræst einu sinni í hverri sýningu ----
M.due=(L,p,LEAD,cb)=>{const tl=tlOf(L);for(let i=tl.act.length-1;i>=0;i--){const a=tl.act[i];if(a.k<p-12)break;if(a.fp===tl.pass)continue;const ld=(LEAD[a.kind]??.4)/DT;if(p>=a.k-ld&&p<a.k+2.5){a.fp=tl.pass;cb(a,(p-a.k)*DT)}}};
M.reset=L=>{tlOf(L).pass++};
// ---- fögnuður: markaskorarinn hleypur út að horninu og félagarnir elta ----
M.celeb=(L,list,h)=>{const c=L.celeb;if(!c)return null;if(c.rifr)return G.hitiSena(L,list,h);
 // fyrst sést boltinn liggja í netinu og menn lyfta höndum þar sem þeir standa, svo er klippt á fagnið
 if(c.vid){if(h<c.vid){for(const it of list){if(it.o.t===c.team){if(h>.12+hash(it.i,5)*.3)it.cel=1}else if(it.o.pos!=='GK'&&h>.25)it.sad=1}return null}h-=c.vid}
 let C=c.C;
 if(!C){const tl=tlOf(L),fl=[...tl.fl].reverse().find(x=>x.kind==='goal'),gx=(fl?fl.p1[0]:((L.fr[Math.floor(L.pos)]||{b:[52]}).b[0]))>52.5?PW:0,dir=gx?1:-1,mates=list.filter(i=>i.o.t===c.team&&i.o.pos!=='GK');
  let s=mates.find(i=>i.o.pl.id===c.by);if(!s)s=mates.slice().sort((a,b)=>Math.abs(a.x-gx)-Math.abs(b.x-gx))[0]||list[0];if(!s)return null;
  // fjórar gerðir: dans við hornið, rennt á hnjánum, hlaupið til þjálfarans, eða allir í einn hnapp
  const r0=hash(L.fr.length,17),bn=L.r3&&L.r3.bench&&!RM(),mineT=c.team===L.uT,kind=c.kind||(bn&&(c.drama&&mineT||r0<(mineT?.3:.16))?'bench':r0<.56?'knees':r0<.76?'huddle':'corner');
  let up=s.y<CY?-1:1,to=[gx-dir*5.5,CY+up*(23+hash(L.fr.length,3)*5)],fr=[s.x,s.y];
  if(kind==='bench'){up=-1;const bx=G.R3benchX[c.team];to=[bx+(gx?1.6:-1.6),1.15];const ax=gx?1:-1,a=[to[0]+ax*11.5,to[1]+8];fr=a} // klippt er yfir á hann þegar hann er kominn langleiðina
  const d=Math.hypot(to[0]-fr[0],to[1]-fr[1]),len=kind==='bench'?d:Math.min(d,13+hash(s.i,9)*4),ux=(to[0]-fr[0])/(d||1),uy=(to[1]-fr[1])/(d||1);
  C=c.C={gx,dir:kind==='bench'?(gx?1:-1):dir,up,kind,s:s.i,from:fr,spot:[fr[0]+ux*len,fr[1]+uy*len],ta:len/6.4+.35,all:{}};
  const near=mates.filter(i=>i!==s).sort((a,b)=>Math.hypot(a.x-C.spot[0],a.y-C.spot[1])-Math.hypot(b.x-C.spot[0],b.y-C.spot[1])),ring=kind==='huddle'?[0,1,2,3,4,5,6].map(j=>{const a=j*Math.PI*2/6+.5;return j<6?[Math.cos(a)*.82,Math.sin(a)*.82]:[1.9,.3]}):kind==='bench'?[[1.05,.15],[1.2,-.85],[1.95,-.3],[.45,-1.7],[2.1,-1.3],[2.8,-.2],[1.5,-2.05]]:[[.95,-.75],[1.05,.8],[1.6,0],[.1,-1.5],[.15,1.55],[2.1,-1.2],[2.2,1.2]];C.near=kind==='huddle'?6:5;
  near.forEach((it,j)=>{const q=ring[j];if(q&&j<C.near&&!RM()){const dx=it.x-C.spot[0],dy=it.y-C.spot[1],l=Math.hypot(dx,dy),mx=9+j*2.2;C.fr=C.fr||{};C.fr[it.i]=l>mx?[C.spot[0]+dx/l*mx,C.spot[1]+dy/l*mx]:[it.x,it.y]}
   C.all[it.i]=q?{to:[C.spot[0]+(kind==='huddle'?1:kind==='bench'?(c.team?-1:1):C.dir)*q[0],C.spot[1]+q[1]],v:6.1+hash(it.i,1),d:.25+j*.12,near:1}:{to:[C.spot[0]-dir*(4+j*1.5),mix(it.y,C.spot[1],.5)],v:3.4,d:.6,near:0}})}
 const run=(f,to,v,t)=>{const d=Math.hypot(to[0]-f[0],to[1]-f[1]);if(d<.05)return [to[0],to[1],1];const T=d/v+.3,u=cl(t/T,0,1),e=u<.15?u*u/.3:u>.85?1-(1-u)**2/.3:(u-.075);const w=cl(e/.85,0,1);return [mix(f[0],to[0],w),mix(f[1],to[1],w),u]};
 for(const it of list){const f=[it.x,it.y];if(it.i===C.s){const r=run(C.from,C.spot,6.4,h);it.x=r[0];it.y=r[1];const done=r[2]>=1;if(!C.t1&&done)C.t1=h;
    if(C.kind==='knees'){it.cel=r[2]>.62?5:2;it.face=r[2]>.62?(C.fa??(C.fa=Math.atan2(C.spot[0]-C.from[0],C.spot[1]-C.from[1]))):null;if(C.t1&&h>C.t1+1.5){it.cel=1;it.face=Math.atan2(-C.dir,-C.up*.55)}}
    else if(C.kind==='huddle'){it.cel=done?1:2;it.face=done?Math.atan2(-C.dir,-C.up*.55):null}
    else if(C.kind==='bench'){it.cel=done?h<C.t1+1.5?4:1:2;it.face=done?Math.atan2((c.team?1:-1)*.6,-.75):null}
    else{it.cel=done?3:2;it.face=done?Math.atan2(-C.dir,-C.up*.55):null}}
  else if(it.o.t===c.team&&C.all[it.i]){const q=C.all[it.i],r=run(C.fr&&C.fr[it.i]||f,q.to,q.v,Math.max(0,h-q.d));it.x=r[0];it.y=r[1];it.cel=!q.near||r[2]<.9?1:C.kind==='huddle'?4:hash(it.i,6)<.3?4:hash(it.i,6)<.62?6:1;if(r[2]>=1)it.face=Math.atan2(C.spot[0]-(C.kind==='corner'||C.kind==='knees'?C.dir:0)-it.x,C.spot[1]-it.y)}
  else if(it.o.t===c.team)it.cel=it.o.pos==='GK'?1:0;
  else{it.sad=1;if(it.o.pos!=='GK'&&h>1.1){const w=(h-1.1)*(.7+hash(it.i,2)*.6);it.x+=-C.dir*Math.min(4,w);it.y+=(hash(it.i,5)-.5)*w*.6;it.face=Math.atan2(-C.dir,(hash(it.i,5)-.5)*.6)}}}
 // enginn stendur á milli myndavélarinnar og þeirra sem fagna
 {const s=list.find(i=>i.i===C.s),cx=C.spot[0]-C.dir*9.6,cy=C.spot[1]-C.up*5.6;if(s)for(const it of list){if(it.i===C.s)continue;const ux=s.x-cx,uy=s.y-cy,l=Math.hypot(ux,uy)||1,a=((it.x-cx)*ux+(it.y-cy)*uy)/l,q=Math.abs((it.x-cx)*uy-(it.y-cy)*ux)/l;if(a<l-1&&a>-2&&q<1.2+a*.42)it.hide=1}}
 return C};
// ---- hætta: 0–1, vex þegar sótt er nálægt marki (notað í hljóð, áhorfendur og aðdrátt) ----
M.danger=(L,p)=>{const F=L.fr,A=F[Math.floor(p)];if(!A||A.bs==='dead'&&!(L.penUntil&&p<L.penUntil))return {v:0,t:0};const b=M.ball(L,p);if(!b)return {v:0,t:0};
 const d0=Math.hypot(b.x,(b.y-CY)*.8),d1=Math.hypot(PW-b.x,(b.y-CY)*.8),right=d1<d0,d=Math.min(d0,d1),mir=A.h===2;let v=sm(34,9,d);const own=A.own>=0?L.m.p[A.own]:null,att=right!==mir?0:1;if(own&&own.t!==att)v*=.35;
 const tl=tlOf(L);for(let i=tl.ev.length-1;i>=0&&tl.ev[i].k>p-2;i--)if(tl.ev[i].type==='shot'&&tl.ev[i].k<p+5)v=Math.max(v,.85);
 if(L.penAt!=null&&p>=L.penAt&&p<L.penUntil)v=Math.max(v,.7);return {v,t:att}};
// ---- myndavélar ----
const damp=(o,k,t,T,dt)=>{const w=2/T,x=w*dt,e=1/(1+x+.48*x*x+.235*x*x*x),c=o[k]-t,v=o['_'+k]||0,q=(v+w*c)*dt;o['_'+k]=(v-w*q)*e;o[k]=t+(c+q)*e};
const fovFor=(H,d)=>2*Math.atan(H/2/d)*180/Math.PI;
M.cam=(L,st,dt,now)=>{const c=L.cam3||(L.cam3={mode:'',x:52.5,y:34,h:26}),tl=tlOf(L),p=st.pos,F=L.fr,A=F[Math.floor(p)]||{},rm=RM(),b=st.vb||{x:52.5,y:34,z:0},at=i=>st.list.find(q=>q.i===i);
 const aspect=st.aspect||1.5;let mode='main',key='main',d=null;
 const cel=L.celeb&&L.celeb.hold&&L.celeb.C;
 if(L.intro)mode='intro';
 else if(L.replay&&L.replay.ang)mode=L.replay.ang;
 else if(L.fin&&st.bench)mode='coach';
 else if(cel&&cel.rifr)mode=rm?'main':'rifr';
 else if(cel)mode=rm?'main':L.celeb.cut&&st.hold>L.celeb.cut&&st.bench?'coach':'celeb';
 else if(st.focus&&L.gag)mode='main';
 else if(st.pen)mode='pen';
 else if(!rm&&(L.phase!=='ff')){
  const R=M.out(L,p),cd=M.cardAt(L,p),sg=M.seg(L,p),soon=sg&&sg.end!=null&&p>=sg.end-13,D=A.bs==='dead';
  if(cd&&p>=cd.k+4&&p<cd.k+20&&D&&st.fast<2)mode='card';
  else if(R&&R.dead&&(R.kind==='miss'||R.kind==='save')&&p>=R.k+6&&p<R.k+(c.mk===R.k&&c.mc?23:14.5)&&D&&st.fast<2&&(R.xg>.07||R.pen)){if(c.mk!==R.k){const it=L.m.p[R.i];c.mk=R.k;c.mc=!!(st.bench&&it&&it.t===L.uT&&R.xg>.11&&hash(R.k,8)<.72&&(!sg||sg.end==null||sg.end>R.k+26))}mode=c.mc?'coach':'react';c.R=R}
  else if(sg&&soon&&st.fast<2&&sg.kind==='corner'&&p<sg.end+3.5){mode='corner';c.S=sg}
  else if(sg&&soon&&st.fast<2&&sg.kind==='free'&&sg.d<31&&p<sg.end+8){mode='free';c.S=sg}
  else if(sg&&soon&&st.fast<2&&(sg.kind==='throw'||sg.kind==='goalkick'||sg.kind==='free')&&p<sg.end+2.5&&L.cutAt===sg.end){mode='spot';c.S=sg}
  c.C=cd}
 key=mode+(L.replay?'r'+L.replay.from+L.replay.ang:'')+(/corner|free|spot/.test(mode)?c.S.k:'');
 // ekki klippa oftar en á 1,1 sek fresti (nema endursýning/fögnuður byrji)
 if(key!==c.key&&!st.snap&&now-(c.t0||0)<1100&&!L.replay&&!cel)key=c.key,mode=c.mode;
 const cut=key!==c.key||st.snap;if(cut){c.key=key;c.mode=mode;c.t0=now;for(const k in c)if(k[0]==='_')c[k]=0}
 const age=(now-c.t0)/1000;let pos,look,fov,near=true;
 if(mode==='main'||!mode){near=false;
  // á hröðu spili horfir vélin lengra fram og fylgir hraðar, annars missir hún af boltanum
  const rt=cl((st.rate||1)/1.25,1,9),la=Math.min(8,3.5*Math.sqrt(rt)),rf=Math.pow(rt,.85),f=st.focus||b,q=st.focus?f:(M.ball(L,Math.min(F.length-2,p+la),0)||f);let fx=mix(f.x,q.x,.55),fy=mix(f.y,q.y,.55);if(b.mode==='aft'||cel){fx=cl(b.x,6,PW-6);fy=mix(CY,cl(b.y,0,PH),.7)}
  const dz=sm(22,42,Math.abs(fx-52.5)),bx=sm(24,14,Math.min(f.x,PW-f.x))*sm(26,17,Math.abs(f.y-CY)),
   // nær þegar leikurinn er við teiginn, aðeins utar á meðan löng sending er á lofti
   fast=cl((Math.hypot(q.x-f.x,q.y-f.y)/(la*DT)-13)*.4,0,5)*(st.focus?0:1),tr=!rm&&rt<2&&tl.trk?tl.trk.find(a=>a.off==null&&a.q>=0&&p>a.k0-8&&p<a.k1+(a.ok?5:1)):null,H0=(tr?G.TR3&&G.TR3.fancy(tr.kind)?.6:.72:1)*(mix(27.5,22.5,dz*(rm?.4:1))-bx*2.2*(rm?0:1)+fast*(rm?0:1))*M.zoom()*(rt>4?1.2:rt>1.8?1.08:1)*(aspect<1.3?1.12:1),hw=Math.min(20,H0*aspect/2),tx=cl(fx+Math.sign(fx-52.5)*2.5*dz,hw-5.5,PW+5.5-hw), // markið og netið eru alltaf í mynd
   ty=mix(CY-1,fy,.7)-1.5;
  if(cut||c.mx==null){c.mx=tx;c.my=ty;c.mh=H0}
  damp(c,'mx',tx,(rm?1.5:.95)/rf,dt);damp(c,'my',ty,(rm?2:1.25)/rf,dt);damp(c,'mh',H0,tr||c.trz?1.05:1.6,dt);c.trz=!!tr||c.trz&&Math.abs(c.mh-H0)>.8;
  pos=[52.5+(c.mx-52.5)*.34,25,CY+67];look=[c.mx,0,c.my];const D=Math.hypot(pos[0]-look[0],pos[1],pos[2]-look[2]);fov=fovFor(c.mh,D);d=c.mh*aspect/2+6}
 // upphafsatriði: kraninn sígur úr stúkunni niður að miðjuhringnum
 else if(mode==='intro'){const a=cl((now-L.intro.t0)/Math.max(1,L.intro.len||5600),0,1),e=a*a*(3-2*a),sd=L.uT?-1:1,inni=!!(L.m.wxInfo&&L.m.wxInfo.inni);near=false;
  // stóru vellirnir: fyrst úr lofti að utan, svo inn í stúkuna. Heildartíminn er sá sami
  if(L.stor&&a<.46){const q=a/.46,u=q*q*(3-2*q),an=sd*mix(.86,.4,u),R=mix(L.stor*2.15,L.stor*1.3,u);near=true;pos=[52.5+Math.sin(an)*R*1.1,mix(L.stor*.95,L.stor*.66,u),CY+Math.cos(an)*R];look=[52.5,mix(4,8,u),CY-4];fov=mix(41,38,u);d=90}else{const e=L.stor?(x=>.3+.7*x*x*(3-2*x))((a-.46)/.54):a*a*(3-2*a);
  pos=inni?[52.5+sd*mix(44,12,e),mix(8.4,6.2,e),CY+mix(42,38,e)]:[52.5+sd*mix(47,12,e),mix(31,6.8,e),CY+mix(76,41,e)];look=[52.5-sd*mix(7,0,e),mix(8,1.3,e),mix(-10,CY-3,e)];fov=mix(46,34,e);d=60}}
 else if(mode==='celeb'){const C=cel,s=at(C.s)||{x:C.spot[0],y:C.spot[1]},h=st.hold;const px=C.spot[0]-C.dir*mix(10.5,8.6,sm(0,3,h)),py=C.spot[1]-C.up*mix(6.5,4.6,sm(0,3,h));
  if(cut){c.lx=s.x;c.ly=s.y}damp(c,'lx',s.x,.16,dt);damp(c,'ly',s.y,.16,dt);pos=[px,1.75,py];look=[c.lx,1.22,c.ly];fov=mix(38,30,sm(1.2,3.6,h));d=16}
 else if(mode==='rifr'){const q=G.hitiCam(L,st.hold);if(cut){c.lx=q.look[0];c.ly=q.look[2];c.px=q.pos[0];c.py=q.pos[2]}damp(c,'lx',q.look[0],.5,dt);damp(c,'ly',q.look[2],.5,dt);damp(c,'px',q.pos[0],.45,dt);damp(c,'py',q.pos[2],.45,dt);pos=[c.px,q.pos[1],c.py];look=[c.lx,q.look[1],c.ly];fov=q.fov;d=q.d}
 else if(mode==='coach'){const q=st.bench.co[st.bench.u],sd=st.bench.u?-1:1;if(cut){c.lx=q.rx;c.ly=q.ry}damp(c,'lx',q.rx,.35,dt);damp(c,'ly',q.ry,.35,dt);const hug=cel&&L.celeb.C.kind==='bench'&&L.celeb.team===st.bench.u;pos=hug?[c.lx-sd*(2.9-age*.14),1.6,c.ly+5.2-age*.2]:[c.lx+sd*(2.1-age*.16),1.62,c.ly+4.7-age*.22];look=[c.lx+(hug?sd*.45:-sd*.12),1.28,c.ly+(hug?.3:0)];fov=hug?31:27;d=10}
 else if(mode==='pen'){const gx=b.x>52.5?PW:0,s=gx?-1:1;if(cut)c.gx=gx;pos=[c.gx+(c.gx?-1:1)*mix(24.5,22.5,sm(0,6,age)),2.6,CY+3];look=[c.gx,1.25,CY+.25];fov=29;d=20}
 else if(mode==='corner'){const C=c.S,s=C.b[1]>CY?1:-1;pos=[(C.dir>0?PW:0)+C.dir*4.1,2.5,(s>0?PH:0)+s*3.1];if(cut){c.lx=(C.dir>0?PW:0)-C.dir*16;c.ly=CY+s*9;c.lh=.6}const far=b.mode==='dead'||b.mode==='own'||b.mode==='held';damp(c,'lx',far?(C.dir>0?PW:0)-C.dir*16:cl(b.x,C.dir>0?70:4,C.dir>0?101:35),1,dt);damp(c,'ly',far?CY+s*8:mix(CY,b.y,.5),1,dt);look=[c.lx,1,c.ly];fov=41;d=26}
 else if(mode==='free'){const C=c.S,ux=C.gx-C.b[0],uy=CY-C.b[1],l=Math.hypot(ux,uy);pos=[C.b[0]-ux/l*8.2-uy/l*2.1,2.3,C.b[1]-uy/l*8.2+ux/l*2.1];look=[C.gx,1.3,CY];fov=34;d=24}
 else if(mode==='spot'){const C=c.S,ux=52.5-C.b[0],uy=CY-C.b[1],l=Math.hypot(ux,uy)||1,gk=C.kind==='goalkick',a=C.kind==='throw'?0:.5;let vx=ux/l,vy=uy/l;if(l<16){vx=0;vy=1}else if(C.kind==='throw'){vx=Math.sign(ux)*.5;vy=(C.b[1]>CY?-1:1)*.87}const x=vx*Math.cos(a)-vy*Math.sin(a),y=vx*Math.sin(a)+vy*Math.cos(a);pos=[C.b[0]+x*(gk?13:12),gk?2.4:2.1,C.b[1]+y*(gk?13:12)];look=[C.b[0]-x*.5,1.15,C.b[1]-y*.5];fov=25;d=16}
 else if(mode==='react'||mode==='card'){const i=mode==='card'?c.C.i:c.R.i,s=at(i),gx=b.x>52.5?PW:0,sx=s?s.x:b.x,sy=s?s.y:b.y,dr=sx>52.5?1:-1;
  if(mode==='card'){const u=sy>CY?-1:1;if(cut){c.lx=sx-dr*.8;c.ly=sy}damp(c,'lx',sx-dr*.8,.5,dt);damp(c,'ly',sy,.5,dt);pos=[c.lx-dr*1.2,1.65,c.ly+u*(7.4-age*.12)];look=[c.lx,1.28,c.ly];fov=24;d=12}
  else{if(cut){c.lx=sx;c.ly=sy}damp(c,'lx',sx,.4,dt);damp(c,'ly',sy,.4,dt);const u=sy>CY?-1:1;pos=[c.lx+dr*(5.8-age*.15),1.6,c.ly+u*2.4];look=[c.lx,1.3,c.ly];fov=24;d=12}}
 // ---- endursýningar ----
 else if(mode==='brella'){const r=L.replay,a=r.trk,A=at(a.i),B=at(a.q),h=a.h??0,sh=Math.sin(h),ch=Math.cos(h),s=a.s;if(cut&&A&&B){c.bx=(A.x+B.x)/2;c.by=(A.y+B.y)/2;c.lx=c.bx;c.ly=c.by;c.lz=.92}
  const go=sm(a.k1-.5,a.k1+3,p),wA=mix(.5,.95,go),ax=A&&B?mix(B.x,A.x,wA):c.lx,ay=A&&B?mix(B.y,A.y,wA):c.ly;damp(c,'lx',ax,.42,dt);damp(c,'ly',ay,.42,dt);damp(c,'lz',cl(mix(.92,b.z,r.air?.55:0),.9,2.1),.34,dt);
  const X=r.air?6.6:5.3,Zf=r.air?1.2:2.4,px=mix(c.bx,c.lx,.45),py=mix(c.by,c.ly,.45);pos=[px+ch*X*s+sh*Zf,r.air?1.7:1.2,py-sh*X*s+ch*Zf];look=[c.lx,c.lz,c.ly];fov=r.air?44:33;d=14}
 else{const r=L.replay,fl=r.fl,gx=r.gx,dir=gx?1:-1,sh=fl?fl.p0:[gx-dir*14,CY,0],ux=fl?fl.p1[0]-sh[0]:dir,uy=fl?fl.p1[1]-sh[1]:0,l=Math.hypot(ux,uy)||1;
  if(cut){c.lx=b.x;c.ly=b.y;c.lz=1}damp(c,'lx',b.x,.55,dt);damp(c,'ly',b.y,.55,dt);damp(c,'lz',cl(b.z,.8,1.9),.6,dt);
  if(mode==='side'){const x0=cl(sh[0]-dir*1,gx-26,gx+26);pos=[mix(x0,c.lx,.35),2.7,PH+2.4];const nr=1-sm(13,19,Math.abs(gx-sh[0]));let lx=mix(mix(c.lx,sh[0],.25),(sh[0]+gx)/2-dir*1.2,nr*.85);const ho=mix(10,mix(7,9.6,nr),sm(0,5,age)),hb=cl((Math.abs(b.x-lx)+2.8)*2/aspect,ho,14);if(cut)c.hs=hb;damp(c,'hs',hb,hb>c.hs?.3:.8,dt);{const hw=Math.max(ho,c.hs)*aspect/2-3.2;lx=cl(lx,c.lx-hw,c.lx+hw)}look=[lx,c.lz,c.ly];const D=Math.hypot(pos[0]-lx,pos[2]-c.ly);fov=cl(fovFor(Math.max(ho,c.hs),D),11,44);d=22} // víðara í byrjun svo boltinn sjáist alltaf, þysjað inn þegar hann nálgast
  else if(mode==='net'){const s=(sh[1]>CY?-1:1);pos=[gx+dir*3.6,2.15,CY+s*2.6];look=[mix(gx-dir*7,c.lx,.7),mix(.9,c.lz,.6),mix(CY,c.ly,.75)];fov=44;d=18}
  else{const s=uy>0?-1:1;pos=[sh[0]-ux/l*6.8-uy/l*s*1.9,1.9,sh[1]-uy/l*6.8+ux/l*s*1.9];pos[2]=cl(pos[2],-3,PH+3);look=[mix(sh[0],gx,.75),mix(1,c.lz,.5),mix(sh[1],fl?fl.p1[1]:CY,.75)];fov=mix(38,33,sm(0,4,age));d=20}}
 return {pos,look,fov,near,mode,cut,half:d||24}};
// ---- nálægð aðalvélarinnar: stillanleg og geymd í vafranum ----
let ZM=null;const ZS=[1.12,1,.86,.74,.63];
M.zoom=()=>{if(ZM==null){let i=2;try{const v=localStorage.vs2cam;if(v!=null&&ZS[+v])i=+v}catch(e){}ZM=i}return ZS[ZM]};
M.zoomBy=d=>{M.zoom();ZM=cl(ZM+d,0,ZS.length-1);try{localStorage.vs2cam=ZM}catch(e){}return {i:ZM,min:ZM===0,max:ZM===ZS.length-1}};
// ---- endursýning af góðri markvörslu (ein, úr einu sjónarhorni). Aðeins þegar leikurinn bíður hvort sem er ----
// hæg endursýning á flottri brellu, úr lágri myndavél, þegar leikurinn róast eða klippunni er að ljúka (mest fjórar í leik)
M.trickRep=L=>{const tl=tlOf(L),A=tl.trk,p=L.pos;if(!A||!G.TR3||(L.brRep||0)>=4)return null;let a=null;for(let i=A.length-1;i>=0&&!a;i--)if(A[i].k1<p&&G.TR3.fancy(A[i].kind))a=A[i];if(!a||!a.ok||a.rp||a.off!=null||p<a.k1+7||p>a.k1+32)return null;
 const f=L.fr[Math.floor(p)]||{};if(!(f.bs==='dead'||L.phase==='clip'&&L.hit<0&&p>=L.clipEnd-2||p>a.k1+20&&M.danger(L,p).v<.3))return null;if(tl.outs.some(o=>o.k>a.k1&&o.kind==='goal'))return null;
 a.rp=1;L.brRep=(L.brRep||0)+1;const air=/sombrero|regnbogi/.test(a.kind);return {from:Math.max(0,a.k0-1),to:a.k1+(air?7.5:4.5),rate:.5,ang:'brella',trk:a,air}};
M.saveRep=L=>{const p=L.pos,tl=tlOf(L),R=M.out(L,p);if(!R||R.kind!=='save'||R.rp||p<R.k+8||p>R.k+22)return null;
 const fl=tl.fl.find(x=>x.kind==='save'&&Math.abs(x.k1-R.k)<1.5);if(!fl){R.rp=1;return null}
 const A=L.fr[Math.floor(p)],held=!R.dead&&A&&A.own===fl.gi;if(!R.dead&&!held){R.rp=1;return null}
 if(R.dead&&p<R.k+14)return null;
 const a=tl.act.find(x=>x.i===fl.gi&&/^(dive|tip|spread|high)$/.test(x.kind)&&Math.abs(x.k-R.k)<2);R.rp=1;
 if(!a||!(R.pen||R.xg>.1)||tl.nrep>=4)return null;tl.nrep=(tl.nrep||0)+1;
 const gx=fl.p1[0]>PW/2?PW:0,h=A&&A.h;let from=Math.floor(fl.k1-1.7/DT);while(from<fl.k1&&(!L.fr[from]||L.fr[from].h!==h))from++;
 return {from,to:fl.k1+1/DT,rate:.55,ang:a.kind!=='high'&&hash(R.k,3)<.6?'net':'side',gx,fl,by:fl.gi}};
// ---- endursýning af marki: tvö sjónarhorn ----
M.replays=(L,kk,by,drama)=>{const tl=tlOf(L),fl=[...tl.fl].reverse().find(x=>x.kind==='goal'&&Math.abs(x.k1-kk)<4),F=L.fr,k1=fl?fl.k1:kk,k0=fl?fl.k0:kk-5,gx=fl?(fl.p1[0]>50?PW:0):null;if(gx==null)return null;
 const dist=Math.hypot(fl.p0[0]-gx,fl.p0[1]-CY),h=hash(kk,by),tech=fl.shot.tech,second=dist>17&&!tech?'behind':tech==='bicycle'||tech==='header'?'behind':h<.6?'net':'behind',lo=n=>{let k=Math.floor(n);while(k<kk&&(!F[k]||F[k].h!==F[kk].h))k++;return k};
 const slow=drama?.85:1,a={from:lo(k1-2.5/DT),to:k1+.75/DT,rate:.62*slow,ang:'side'},b={from:lo(Math.min(k0-.7/DT,k1-1.1/DT)),to:k1+.95/DT,rate:.34*slow,ang:second};
 return [a,b].map(x=>({...x,gx,fl}))};
})(globalThis.G);
