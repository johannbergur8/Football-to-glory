// Útlit og stemning leikja: búningar, veður, áhorfendur og hljóð.
(function(G){
'use strict';
const S=()=>G.S,is=()=>G.lang==='is';
function hash(str){let h=2166136261;for(const ch of String(str))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0}
function rng(seed){let a=seed>>>0||1;return ()=>{a|=0;a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}

// ---------- Búningar ----------
const KNOWN={stripes:['Barcelona','Juventus','Newcastle','Inter','AC Milan','Atlético','Athletic','Sunderland','Brentford','Sheffield United','Stoke','Udinese','Atalanta','Sporting','Lens','Brighton'],halves:['Blackburn','Genoa'],hoops:['QPR','Queens Park'],sash:['Rayo Vallecano']};
// önnur þekkt röndótt lið; annars leika raunveruleg félög í einlitum treyjum og aðeins tilbúin félög fá mynstur af handahófi
KNOWN.stripes.push('Real Betis','Real Sociedad','Espanyol','Girona','Sporting Gijón','Deportivo La Coruña','Southampton','Sheffield Wednesday','West Bromwich','Bournemouth','Crystal Palace','Huddersfield','Lincoln City','Exeter City','Wigan','Bologna','Nice','Levante','Huesca','Pescara','Örebro');KNOWN.hoops.push('Celtic','Reading');
G.kitStyle=club=>{
 const ik=G.kitOf&&G.kitOf(club);if(ik)return {pat:ik.h.pat,collar:hash(club.name)%3,shortsCol:ik.h.shortsCol,sockCol:ik.h.sockCol,slv:ik.h.slv};
 for(const [k,list] of Object.entries(KNOWN))if(list.some(n=>club.name.includes(n)))return {pat:k,collar:hash(club.name)%3};
 if(club.country==='isl'||G.REALN&&G.REALN.has(club.name))return {pat:'plain',collar:hash(club.name)%3};
 const h=hash(club.name),r=(h%100)/100;
 const pat=r<.58?'plain':r<.72?'stripes':r<.8?'hoops':r<.87?'halves':r<.93?'sash':'pinstripes';
 return {pat,collar:(h>>8)%3};
};
// teiknar mynstur innan í þegar klipptu svæði (x,y,w,h)
function pattern(c,k,x,y,w,h){
 const a=k.main,b=k.trim;c.fillStyle=a;c.fillRect(x,y,w,h);c.fillStyle=b;
 if(k.pat==='stripes'){const n=5;for(let i=1;i<n;i+=2)c.fillRect(x+w*i/n,y,w/n,h)}
 else if(k.pat==='pinstripes'){for(let i=1;i<9;i+=2)c.fillRect(x+w*i/9,y,w/22,h)}
 else if(k.pat==='hoops'){const n=5;for(let i=1;i<n;i+=2)c.fillRect(x,y+h*i/n,w,h/n)}
 else if(k.pat==='halves')c.fillRect(x+w/2,y,w/2,h);
 if(k.slv){c.fillRect(x,y,w*.13,h*.55);c.fillRect(x+w*.87,y,w*.13,h*.55)}
 else if(k.pat==='sash'){c.beginPath();c.moveTo(x,y+h*.1);c.lineTo(x+w*.3,y);c.lineTo(x+w,y+h*.75);c.lineTo(x+w,y+h);c.lineTo(x+w*.75,y+h);c.lineTo(x,y+h*.35);c.closePath();c.fill()}
}
G.shirt2D=(c,x,y,r,k)=>{c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();pattern(c,k,x-r,y-r,2*r,2*r);c.restore()};
G.shirt3D=(c,x,y,w,h,k,rad)=>{c.save();c.beginPath();c.roundRect(x,y,w,h,rad);c.clip();pattern(c,k,x,y,w,h);
 // kragi
 c.fillStyle=k.collarCol||k.trim;if(k.collar===0){c.beginPath();c.ellipse(x+w/2,y,w*.22,h*.12,0,0,Math.PI);c.fill()}else if(k.collar===1){c.beginPath();c.moveTo(x+w*.3,y);c.lineTo(x+w/2,y+h*.22);c.lineTo(x+w*.7,y);c.closePath();c.fill()}else c.fillRect(x+w*.25,y,w*.5,h*.1);
 c.restore()};

// ---------- Veður ----------
// líkur eftir landi og mánuði: [rigning, snjór, rok, þoka]
const CLIMATE={
 isl:m=>[.38,m<=3||m>=11?.28:m===4||m===10?.08:0,.35,.08],
 nor:m=>[.33,m<=3||m>=11?.3:m===4?.08:0,.15,.1],
 swe:m=>[.28,m<=3||m>=11?.25:0,.12,.1],
 den:m=>[.33,m<=2||m===12?.1:0,.25,.12],
 eng:m=>[m>=10||m<=3?.38:.22,m<=2||m===12?.04:0,.15,.08],
 ger:m=>[.25,m<=2||m===12?.1:0,.1,.08],
 fra:m=>[.22,m<=2?.03:0,.08,.06],
 ita:m=>[m>=10||m<=3?.2:.08,0,.05,.06],
 esp:m=>[m>=10||m<=3?.14:.04,0,.05,.03]
};
G.weatherFor=(f,country)=>{
 const r=rng(hash(`${f.d}|${f.h}|${f.a}`)),[,mo]=G.ymd(f.d),cl=(CLIMATE[country]||CLIMATE.eng)(mo);
 let kind='clear';const x=r();
 if(x<cl[1])kind='snow';else if(x<cl[1]+cl[0])kind=(cl[1]>0&&r()<.35)?'sleet':'rain';else if(x<cl[1]+cl[0]+cl[3])kind='fog';
 const wind=r()<cl[2]?G.clamp(.5+r()*.5,0,1):r()*.3;
 // upphafstími og sólsetur: flóðljós þegar seinni hálfleikur endar eftir sólsetur (bjartar sumarnætur á Norðurlöndum)
 const wd=G.weekday(f.d),wkend=wd===0||wd===6,nord=['isl','nor','swe','den'].includes(country);
 const KO=wkend?(country==='isl'?[14,16,17,19.25]:nord?[13,15,17,19]:country==='esp'||country==='ita'?[14,16.25,18.5,21]:[12.5,15,15,17.5,20]):(country==='isl'?[18,19.25]:country==='esp'||country==='ita'?[19,21]:[18.5,19.75,20]);
 const ko=KO[Math.floor(r()*KO.length)];
 const SUN={isl:[16,17.5,19.3,21,22.6,24,24,22.3,20.2,18.4,16.5,15.6],nor:[15.8,17.2,18.6,20.4,21.8,22.8,22.6,21.2,19.4,17.7,15.9,15.2],swe:[15.6,17,18.4,20,21.4,22.1,22,20.8,19.1,17.4,15.6,15],den:[16.2,17.2,18.4,20.1,21.2,21.9,21.8,20.8,19.3,17.8,16.3,15.8],eng:[16.4,17.3,18.2,19.9,20.7,21.3,21.2,20.5,19.3,18.1,16.4,15.9],ger:[16.7,17.6,18.4,20.1,20.9,21.4,21.3,20.6,19.4,18.2,16.6,16.2],fra:[17.3,18.1,18.9,20.5,21.2,21.8,21.7,21,19.9,18.8,17.3,16.9],ita:[17,17.7,18.3,19.8,20.4,20.9,20.8,20.2,19.3,18.3,16.9,16.6],esp:[18.2,18.8,19.3,20.8,21.4,21.9,21.8,21.2,20.4,19.4,18.1,17.8]};
 const sun=(SUN[country]||SUN.eng)[mo-1],night=ko+1.9>sun-.3;
 const kickoff=String(Math.floor(ko)).padStart(2,'0')+':'+String(Math.round((ko%1)*60)).padStart(2,'0');
 const temp=Math.round(({isl:[0,0,1,3,7,10,12,11,8,4,1,0],nor:[-3,-3,0,5,10,14,16,15,11,6,1,-2],swe:[-2,-2,1,6,11,15,18,17,12,7,3,0],den:[1,1,3,8,12,15,18,18,14,10,5,2],eng:[5,5,7,10,13,16,18,18,15,12,8,6],ger:[1,2,5,10,14,17,19,19,15,10,5,2],fra:[5,6,9,12,16,19,22,21,18,13,8,6],ita:[7,8,11,15,19,24,27,27,22,17,12,8],esp:[9,10,13,15,19,24,27,27,23,18,13,10]}[country]||[10,10,10,10,10,10,10,10,10,10,10,10])[mo-1]+r()*6-3);
 if(kind==='fog'&&temp>14)kind='clear'; // ekki þoka í sumarhita
 return {kind,wind,night,temp,kickoff,dir:r()<.5?1:-1};
};
G.weatherFx=w=>{
 const e={pass:1,shot:0,slip:0};if(!w)return e;
 if(w.kind==='rain'){e.pass=1.06;e.slip=.06}if(w.kind==='sleet'){e.pass=1.1;e.shot=.02;e.slip=.07}
 if(w.kind==='snow'){e.pass=1.14;e.shot=.03;e.slip=.05}if(w.kind==='fog')e.pass=1.04;
 if(w.wind>.5){e.pass*=1+(w.wind-.5)*.25;e.shot+=(w.wind-.5)*.08}
 return e;
};
G.weatherText=w=>{
 if(!w)return '';const K={clear:is()?'Heiðskírt':'Clear',rain:is()?'Rigning':'Rain',sleet:is()?'Slydda':'Sleet',snow:is()?'Snjókoma':'Snow',fog:is()?'Þoka':'Fog'};
 return `${w.kickoff?(is()?'kl. ':'')+w.kickoff+' · ':''}${K[w.kind]}${w.wind>.5?(is()?', rok':', windy'):''}${w.night?(is()?', flóðljós':', floodlights'):''} · ${w.temp}°C`;
};
// agnir fyrir veður (fastar, hreyfðar eftir tíma)
const DROPS=(r=>Array.from({length:260},()=>[r(),r(),r()]))(rng(20260101)); // óregluleg dreifing (áður sáust rendur)
G.drawWeather=(c,W,H,w,now,d3)=>{
 if(!w)return;const t=now/1000;
 if(w.night&&d3!=='r3'){c.fillStyle=d3?'rgba(2,6,23,.28)':'rgba(2,6,23,.32)';c.fillRect(0,0,W,H);
  for(const [x,y] of (d3?[[.08,.06],[.92,.06],[.3,.03],[.7,.03]]:[[0,0],[1,0],[0,1],[1,1]])){const g=c.createRadialGradient(x*W,y*H,0,x*W,y*H,W*.45);g.addColorStop(0,'rgba(255,250,220,.22)');g.addColorStop(1,'rgba(255,250,220,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}}
 const wx=(w.wind||0)*(w.dir||1);
 if(w.kind==='rain'||w.kind==='sleet'){c.strokeStyle=d3==='r3'?'rgba(210,225,245,.28)':'rgba(200,220,255,.45)';c.lineWidth=Math.max(1,W/(d3==='r3'?1400:900));c.beginPath();
  for(let i=0;i<DROPS.length;i++){const [a,b,s]=DROPS[i],a2=(a+i*.0037)%1,sp=.9+s*.6,y=((b+t*sp*1.6+i*.013)%1)*H,x=(((a2+t*wx*.15)%1+1)%1)*W;c.moveTo(x,y);c.lineTo(x+wx*W*.012-W*.002,y+H*(d3==='r3'?.06:.035))}c.stroke()}
 if(w.kind==='snow'||w.kind==='sleet'){c.fillStyle='rgba(255,255,255,.85)';const n=w.kind==='snow'?DROPS.length:90;
  const r3=d3==='r3';for(let i=0;i<n;i++){const [a,b,s]=DROPS[i],y=((b+t*(.12+s*.1))%1)*H,x=(((a+Math.sin(t*1.3+i)*.01+t*wx*.05)%1+1)%1)*W;
   // í 3D: minni, mjúkar flygsur með dýpt (fjær = minni og daufari) í stað stórra hvítra punkta
   if(r3)c.fillStyle=`rgba(255,255,255,${(.25+s*.5).toFixed(2)})`;c.beginPath();c.arc(x,y,r3?Math.max(.7,W/1500)*(.6+s*1.8):Math.max(1,W/700)*(1+s*1.4),0,7);c.fill()}}
 if(w.kind==='fog'){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(220,226,232,.55)');g.addColorStop(.6,'rgba(220,226,232,.28)');g.addColorStop(1,'rgba(220,226,232,.4)');c.fillStyle=g;c.fillRect(0,0,W,H)}
 if(w.wind>.5&&d3!=='r3'){c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=Math.max(1,W/1000);c.beginPath();for(let i=0;i<10;i++){const y=((i*.37)%1)*H,x=((t*.35*w.dir+i*.17)%1+1)%1*W;c.moveTo(x,y);c.quadraticCurveTo(x+w.dir*W*.03,y-H*.01,x+w.dir*W*.06,y)}c.stroke()}
};

// ---------- Áhorfendur ----------
G.attendanceFor=f=>{
 const s=S(),h=s.clubs[f.h],a=s.clubs[f.a];if(!h)return 0;
 const lg=G.leagueOf(h),row=lg&&lg.table[h.id]||{},form=(row.form||'').split('').reduce((x,c)=>x+(c==='W'?.03:c==='L'?-.03:0),0);
 let imp=0;
 if(f.fr)imp-=.45;else if(f.cup){const c=G.cupOf&&G.cupOf(f);imp+=c&&c.kind==='euro'?.35:.12;if(c&&(c.size>>f.ri)<=4)imp+=.25}
 if(G.isRival&&G.isRival(f.h,f.a))imp+=.2;
 if(lg){const rows=G.standings(lg),ph=rows.findIndex(r=>r.id===h.id),pa=rows.findIndex(r=>r.id===a.id),late=rows[0]&&rows[0].p>lg.clubs.length;
  if(ph<3&&pa<3)imp+=.15;if(late&&(ph<2||ph>=rows.length-3))imp+=.1}
 imp+=(a.rep-h.rep)/400;
 const fill=G.clamp(.42+h.rep/260+form+imp+G.rf(-.04,.04),.18,1);
 return {att:Math.round(h.cap*fill),fill,imp};
};

// ---------- Hljóð (WebAudio, búið til í vafranum) ----------
const A={ctx:null,crowd:null,gain:null,on:true};
A.vol=1;try{A.on=localStorage.getItem('vs2snd')!=='0';const v=+localStorage.getItem('vs2vol');if(v>0&&v<=1)A.vol=v}catch(e){}
const stilla=()=>{if(A.vg)try{A.vg.gain.setTargetAtTime(A.on?A.vol*A.vol:0,A.vg.context.currentTime,.02)}catch(e){}};
let NB=null;
function noiseBuf(ctx){if(NB&&NB.sampleRate===ctx.sampleRate)return NB;return NB=noiseMake(ctx)}
// allt hljóð fer um eina rás með þjöppu, svo lögin geti ekki bjagað þegar mikið gengur á
function out(ctx){if(A.out&&A.out.context===ctx)return A.out;if(ctx.state==='suspended'&&ctx.resume&&A.on&&!document.hidden)try{ctx.resume()}catch(e){}const g=ctx.createGain(),c=ctx.createDynamicsCompressor();c.threshold.value=-16;c.knee.value=14;c.ratio.value=5;c.attack.value=.004;c.release.value=.25;g.gain.value=1.35;const vg=ctx.createGain();vg.gain.value=A.on?A.vol*A.vol:0;A.vg=vg;g.connect(c).connect(vg).connect(ctx.destination);
 // bergmál leikvangsins: stutt endurkast sem söngur og flaut fá smá af
 const d=ctx.createDelay(.5),lp=ctx.createBiquadFilter(),fb=ctx.createGain(),rv=ctx.createGain();d.delayTime.value=.137;lp.type='lowpass';lp.frequency.value=1700;fb.gain.value=.38;rv.gain.value=1;rv.connect(d);d.connect(lp).connect(fb).connect(d);lp.connect(g);A.rev=rv;A.out=g;return g}
const rev=ctx=>{out(ctx);return A.rev};
// hljóð sem á heima öðrum megin í stúkunni (gestirnir sitja hægra megin)
function pan(ctx,p){if(!p||!ctx.createStereoPanner)return out(ctx);const n=ctx.createStereoPanner();n.pan.value=p;n.connect(out(ctx));return n}
// lófatak: mörg hundruð stök klöpp, reiknuð einu sinni í lykkju sem er svo spiluð
let CB=null;
function clapBuf(ctx){if(CB&&CB.sampleRate===ctx.sampleRate)return CB;const sr=ctx.sampleRate,len=sr*3,b=ctx.createBuffer(1,len,sr),d=b.getChannelData(0);
 for(let k=0;k<430;k++){const t0=Math.floor(Math.random()*len),a=.25+Math.random()*.75,tau=sr*(.003+Math.random()*.007),n=Math.floor(tau*6);for(let i=0;i<n;i++)d[(t0+i)%len]+=(Math.random()*2-1)*a*Math.exp(-i/tau)}
 let pk=0;for(let i=0;i<len;i++)pk=Math.max(pk,Math.abs(d[i]));for(let i=0;i<len;i++)d[i]*=.9/pk;return CB=b}
// kliðurinn í stúkunni: 30 raddir sem tala hver ofan í aðra (raddbandapúls í gegnum tvo sérhljóðahljóma, atkvæði fyrir atkvæði),
// reiknað einu sinni í 5 s lykkju. Áður var þetta síað suð sem hljómaði eins og rok.
let BB=null;
function babble(ctx){if(BB)return BB;const sr=22050,len=sr*5;let b;try{b=new AudioBuffer({length:len,sampleRate:sr,numberOfChannels:1})}catch(e){b=ctx.createBuffer(1,len,sr)}const d=b.getChannelData(0),R=Math.random;
 for(let v=0;v<30;v++){const fem=R()<.4,base=fem?185+R()*60:95+R()*55,far=.25+R()*.75,lp=.4+far*.45;let pos=Math.floor(R()*len),left=len,ph=R(),y1=0,y2=0,w1=0,w2=0,l=0,z0=0;
  while(left>0){const n=Math.min(left,Math.floor(sr*(.11+R()*.19))),quiet=R()<.27,F1=300+R()*480,F2=850+R()*1250,f0=base*(.86+R()*.34),df=(R()-.55)*.22,a=quiet?0:(.35+R()*.65)*far;
   const r1=Math.exp(-Math.PI*95/sr),r2=Math.exp(-Math.PI*140/sr),a1=2*r1*Math.cos(2*Math.PI*F1/sr),a2=2*r2*Math.cos(2*Math.PI*F2/sr),b1=-r1*r1,b2=-r2*r2;
   for(let i=0;i<n;i++){const u=i/n;ph+=f0*(1+df*u)/sr;if(ph>=1)ph-=1;const e=a*Math.sin(Math.PI*u),g=(ph<.42?.5-.5*Math.cos(Math.PI*ph/.42):ph<.6?1-(ph-.42)/.18:0)-.36+(R()-.5)*.3,x=g*e,p1=x+a1*y1+b1*y2;y2=y1;y1=p1;const p2=x+a2*w1+b2*w2;w2=w1;w1=p2;const q=p1*(1-r1)+p2*(1-r2)*3.4;l+=(q-z0*.82-l)*lp;z0=q;d[(pos+i)%len]+=l}
   pos=(pos+n)%len;left-=n}}
 // jafnspennan burt og styrkurinn staðlaður
 let m=0;for(let i=0;i<len;i++)m+=d[i];m/=len;let q=0;for(let i=0;i<len;i++){d[i]-=m;q+=d[i]*d[i]}q=Math.sqrt(q/len)||1;for(let i=0;i<len;i++)d[i]=Math.max(-1,Math.min(1,d[i]*.2/q));return BB=b}
// sérhljóð: [tíðni, Q, styrkur]
const VOW={o:[[450,6,1],[800,7,.5],[2500,5,.1]],a:[[700,6,1],[1150,7,.6],[2600,5,.13]],e:[[420,6,1],[1900,8,.35],[2550,6,.13]],u:[[330,6,1],[750,7,.35]]};
function noiseMake(ctx){const len=ctx.sampleRate*2,b=ctx.createBuffer(1,len,ctx.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;l=(l+.02*w)/1.02;d[i]=l*3.5}return b}
G.sfx={
 get on(){return A.on},
 toggle(){A.on=!A.on;try{localStorage.setItem('vs2snd',A.on?'1':'0')}catch(e){}stilla();if(!A.on)this.stop();return A.on},
 get vol(){return A.vol},
 setVol(v){A.vol=G.clamp(+v||.05,.05,1);try{localStorage.setItem('vs2vol',A.vol)}catch(e){}stilla()},
 prufa(){try{A.ctx=A.ctx||new (window.AudioContext||window.webkitAudioContext)();if(A.ctx.state==='suspended')A.ctx.resume();this.whistle(1)}catch(e){}},
 start(level){ // kallað eftir smell notanda; pit: hljóðið þagnar þegar farið er úr leiknum eða flipanum
  if(!A.on)return;try{
   A.ctx=A.ctx||new (window.AudioContext||window.webkitAudioContext)();if(A.ctx.state==='suspended')A.ctx.resume();
   this.stop();const ctx=A.ctx,bp=ctx.createBiquadFilter(),g=ctx.createGain(),L=[];bp.type='lowpass';bp.frequency.value=2600;bp.Q.value=.3;g.gain.value=.03+level*.085;
   for(const [rate,pn,v] of [[1,-.35,1],[.89,.4,.9],[1.12,0,.55]]){const src=ctx.createBufferSource(),q=ctx.createGain();src.buffer=babble(ctx);src.loop=true;src.playbackRate.value=rate;q.gain.value=v;if(ctx.createStereoPanner){const n=ctx.createStereoPanner();n.pan.value=pn;src.connect(q).connect(n).connect(bp)}else src.connect(q).connect(bp);src.start(0,Math.random()*4.5);L.push(src)}
   bp.connect(g).connect(out(ctx));A.crowd={stop(){for(const x of L)try{x.stop()}catch(e){}}};A.gain=g;A.bp=bp;A.lv=null;A.base=g.gain.value;
  }catch(e){}
 },
 stop(){try{if(A.crowd)A.crowd.stop()}catch(e){}A.crowd=null},
 // leiknum er lokið: allt sem er í gangi, líka það sem er tímasett fram í tímann, dvínar út og rásin er tekin úr sambandi
 end(s=1.1){A.tok=(A.tok||0)+1;const o=A.out,ctx=A.ctx,cr=A.crowd;A.crowd=null;A.gain=null;A.bp=null;A.out=null;A.rev=null;if(!ctx||!o)return;
  try{const n=ctx.currentTime;o.gain.cancelScheduledValues(n);o.gain.setValueAtTime(o.gain.value,n);o.gain.linearRampToValueAtTime(0,n+s);setTimeout(()=>{try{o.disconnect()}catch(e){}try{if(cr)cr.stop()}catch(e){}if(!A.crowd&&!A.out)try{ctx.suspend()}catch(e){}},s*1000+120)}catch(e){}},
 swell(amount,dur=2.5,freq=900,side=0){ // fagnaðarlæti eða „úúú“
  if(!A.on||!A.ctx||!A.gain)return;const ctx=A.ctx,now=ctx.currentTime;
  try{const src=ctx.createBufferSource();src.buffer=noiseBuf(ctx);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=freq;bp.Q.value=.8;const g=ctx.createGain();
   g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(amount,now+.25);g.gain.exponentialRampToValueAtTime(.001,now+dur);src.connect(bp).connect(g).connect(pan(ctx,side));src.start(now,Math.random());src.stop(now+dur+.1);
   const v=ctx.createBufferSource(),lp=ctx.createBiquadFilter(),q=ctx.createGain();v.buffer=babble(ctx);v.loop=true;v.playbackRate.value=1.32;lp.type='lowpass';lp.frequency.value=freq*2.4;q.gain.setValueAtTime(0,now);q.gain.linearRampToValueAtTime(amount*.7,now+.3);q.gain.exponentialRampToValueAtTime(.001,now+dur);v.connect(lp).connect(q).connect(pan(ctx,side));v.start(now,Math.random()*5);v.stop(now+dur+.1)}catch(e){}
 },
 // niðurinn í stúkunni fylgir hættunni (0–1,3): hærri og bjartari þegar sótt er
 level(v){if(!A.on||!A.ctx||!A.gain||!A.crowd)return;const t=A.ctx.currentTime;if(t<(A.hold||0))return;if(A.lv!=null&&Math.abs(A.lv-v)<.02)return;A.lv=v;A.gain.gain.setTargetAtTime(A.base*(.75+v*2.1),t,v>.5?.35:1.1);if(A.bp)A.bp.frequency.setTargetAtTime(2300+v*1900,t,.6)},
 // stutt búkhljóð þegar boltanum er spyrnt
 kick(v=.5){if(!A.on||!A.ctx)return;const ctx=A.ctx,n=ctx.currentTime;try{const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(150+v*60,n);o.frequency.exponentialRampToValueAtTime(55,n+.09);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.05+v*.13,n+.006);g.gain.exponentialRampToValueAtTime(.0001,n+.13);o.connect(g).connect(out(ctx));o.start(n);o.stop(n+.15);
   const s=ctx.createBufferSource(),h=ctx.createBiquadFilter(),q=ctx.createGain();s.buffer=noiseBuf(ctx);h.type='highpass';h.frequency.value=1600;q.gain.setValueAtTime(.02+v*.05,n);q.gain.exponentialRampToValueAtTime(.0001,n+.035);s.connect(h).connect(q).connect(out(ctx));s.start(n,Math.random());s.stop(n+.05)}catch(e){}},
 // boltinn strýkst við netið
 net(){if(!A.on||!A.ctx)return;const ctx=A.ctx,n=ctx.currentTime;try{const s=ctx.createBufferSource(),h=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf(ctx);h.type='highpass';h.frequency.setValueAtTime(3800,n);h.frequency.linearRampToValueAtTime(1800,n+.3);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(.16,n+.03);g.gain.exponentialRampToValueAtTime(.0001,n+.38);s.connect(h).connect(g).connect(out(ctx));s.start(n);s.stop(n+.4)}catch(e){}},
 // „úúú“ þegar dauðafæri fer forgörðum: tónn sem sígur
 ooh(home=1,v=.6){if(!A.on||!A.ctx)return;const ctx=A.ctx,n=ctx.currentTime;try{for(const [f,a] of [[430,1],[640,.6]]){const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf(ctx);b.type='bandpass';b.Q.value=3.2;b.frequency.setValueAtTime(f*1.25,n);b.frequency.linearRampToValueAtTime(f*.8,n+1.3);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(.55*v*a*(.35+.65*home),n+.16);g.gain.exponentialRampToValueAtTime(.0001,n+1.6);s.connect(b).connect(g).connect(out(ctx));s.start(n,Math.random());s.stop(n+1.7)}}catch(e){}},
 // taktfast klapp með trommu
 claps(v=.4){if(!A.on||!A.ctx||!A.crowd)return;const ctx=A.ctx,t0=ctx.currentTime+.05,P=[0,.42,.84,1.05,1.26,1.68,1.89,2.1,2.31];try{for(let r=0;r<2;r++)for(const p of P){const t=t0+p+r*2.75;for(let i=0;i<5;i++){const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain(),d=Math.random()*.035;s.buffer=noiseBuf(ctx);b.type='bandpass';b.frequency.value=1100+Math.random()*900;b.Q.value=1.4;g.gain.setValueAtTime(.0001,t+d);g.gain.linearRampToValueAtTime(.05*v,t+d+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d+.06);s.connect(b).connect(g).connect(out(ctx));s.start(t+d,Math.random());s.stop(t+d+.08)}
   const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(52,t+.12);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.09*v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(g).connect(out(ctx));o.start(t);o.stop(t+.22)}}catch(e){}},
 boo(dur=2.2){ // baul: lágt, titrandi
  if(!A.on||!A.ctx)return;const ctx=A.ctx,now=ctx.currentTime;
  try{for(const [rate,f,a] of [[.62,430,1],[.7,620,.6]]){const v=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();v.buffer=babble(ctx);v.loop=true;v.playbackRate.value=rate;b.type='lowpass';b.frequency.value=f*1.6;g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.5*a,now+.35);g.gain.exponentialRampToValueAtTime(.001,now+dur);v.connect(b).connect(g).connect(out(ctx));v.start(now,Math.random()*5);v.stop(now+dur+.1)}}catch(e){}
 },
 whistle(n=1,short=false){
  if(!A.on||!A.ctx)return;const ctx=A.ctx;let t0=ctx.currentTime;
  try{for(let i=0;i<n;i++){const o=ctx.createOscillator(),g=ctx.createGain();o.type='square';o.frequency.value=2900;const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=38;lg.gain.value=120;lfo.connect(lg).connect(o.frequency);
   const len=short?.17:i===n-1&&n>1?.7:.3;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.05,t0+.02);g.gain.setValueAtTime(.05,t0+len-.05);g.gain.linearRampToValueAtTime(0,t0+len);o.connect(g).connect(out(ctx));const sd=ctx.createGain();sd.gain.value=.5;g.connect(sd).connect(rev(ctx));o.start(t0);lfo.start(t0);o.stop(t0+len);lfo.stop(t0+len);t0+=len+.12}}catch(e){}
 },
 // lófatak (ekki í takt): v = styrkur, dur = lengd, side = hvoru megin í stúkunni
 applause(v=.4,dur=3,side=0){if(!A.on||!A.ctx||!A.crowd)return;const ctx=A.ctx,n=ctx.currentTime;try{const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),h=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=clapBuf(ctx);s.loop=true;b.type='bandpass';b.frequency.value=1650;b.Q.value=.5;h.type='highpass';h.frequency.value=650;
   g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(.26*v,n+.45);g.gain.setValueAtTime(.26*v,n+Math.max(.5,dur-1.3));g.gain.exponentialRampToValueAtTime(.0001,n+dur);s.connect(b).connect(h).connect(g).connect(pan(ctx,side));s.start(n,Math.random()*2.5);s.stop(n+dur+.1)}catch(e){}},
 // víkingaklappið: tromma og klapp, hægt fyrst og svo hraðar og hraðar
 viking(v=.5){if(!A.on||!A.ctx||!A.crowd)return 0;const ctx=A.ctx;let t=ctx.currentTime+.3;const gaps=[2.5,2.5,2.1,2.1,1.7,1.7,1.35,1.35,1.05,1.05,.85,.85,.7,.7,.58,.58,.5,.5,.44,.44,.4,.4];try{const cb=clapBuf(ctx);
   for(let i=0;i<gaps.length;i++){const w=v*(.75+i*.012);
    {const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(105,t);o.frequency.exponentialRampToValueAtTime(48,t+.16);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.2*w,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g).connect(out(ctx));o.start(t);o.stop(t+.32)}
    {const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=cb;b.type='bandpass';b.frequency.value=1500;b.Q.value=.6;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.5*w,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.11);s.connect(b).connect(g).connect(out(ctx));s.start(t,Math.random()*2.8);s.stop(t+.13)}
    {const bus=ctx.createGain(),g=ctx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.16*w,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.26);for(const [f,q,a] of VOW.u){const b=ctx.createBiquadFilter(),ga=ctx.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;ga.gain.value=a;bus.connect(b).connect(ga).connect(g)}g.connect(out(ctx));const sd=ctx.createGain();sd.gain.value=.6;g.connect(sd).connect(rev(ctx));
     const s=ctx.createBufferSource(),ng=ctx.createGain();s.buffer=noiseBuf(ctx);ng.gain.value=1.6;s.connect(ng).connect(bus);s.start(t,Math.random());s.stop(t+.28)}
    t+=gaps[i]}
   const d=t-ctx.currentTime,tk=A.tok;setTimeout(()=>{if(A.tok!==tk)return;try{G.sfx.applause(v*.9,4);G.sfx.swell(v*.5,3.5,900)}catch(e){}},Math.max(0,(d-.2)*1000));return d+4}catch(e){return 0}},
 // bílflautur: á litlu völlunum er horft úr bílunum og flautað þegar heimaliðið skorar (stutt og lágt)
 bilflautur(v=.5){if(!A.on||!A.ctx||!A.crowd)return;const ctx=A.ctx,n=ctx.currentTime+.5;try{for(let i=0;i<5;i++){const f=330+Math.random()*130,p=(Math.random()-.5)*1.4,b=ctx.createBiquadFilter(),m=ctx.createGain();b.type='lowpass';b.frequency.value=1500;m.gain.value=0;let t=n+Math.random()*.7;const k=2+Math.floor(Math.random()*2);for(let j=0;j<k;j++){const d=.12+Math.random()*.2;m.gain.setValueAtTime(0,t);m.gain.linearRampToValueAtTime(.02*v,t+.015);m.gain.setValueAtTime(.02*v,t+d);m.gain.linearRampToValueAtTime(0,t+d+.03);t+=d+.12}
  for(const q of [1,1.26]){const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=f*q;o.connect(b);o.start(n);o.stop(t+.1)}b.connect(m).connect(pan(ctx,p));const sd=ctx.createGain();sd.gain.value=.5;m.connect(sd).connect(rev(ctx))}}catch(e){}},
 // upphafsatriðið: niðurinn rís á meðan myndavélin sígur og liðunum er klappað lof í lófa
 intro(dur=5.6){if(!A.on||!A.ctx||!A.gain||!A.crowd)return;const ctx=A.ctx,n=ctx.currentTime;try{A.hold=n+dur;A.lv=null;A.gain.gain.cancelScheduledValues(n);A.gain.gain.setValueAtTime(A.base*.55,n);A.gain.gain.linearRampToValueAtTime(A.base*1.25,n+dur);this.applause(.14,dur+.4)}catch(e){}},
 // upphafsflautið og stúkan sem tekur við sér
 kickoff(){if(!A.on||!A.ctx)return;A.hold=0;A.lv=null;try{if(A.gain){const n=A.ctx.currentTime,v=A.gain.gain.value;A.gain.gain.cancelScheduledValues(n);A.gain.gain.setValueAtTime(v,n)}}catch(e){}this.whistle(1);this.swell(.3,2.8,900)},
 // aðeins fyrir prófanir: annað hljóðsamhengi
 _use(ctx){A.ctx=ctx;A.crowd=null;A.gain=null;A.out=null;A.rev=null;A.hold=0;NB=null;CB=null;BB=null}
};
// kliðurinn er reiknaður á meðan upphitunarskjárinn er opinn, svo leikurinn hiksti ekki þegar hann byrjar
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',()=>setTimeout(()=>{try{if(A.on&&!BB&&G.UI&&G.UI.view==='prematch'&&typeof AudioBuffer==='function')babble(null)}catch(e){}},700),true);
// farið úr flipanum eða skjánum læst: ekkert hljóð á meðan
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('visibilitychange',()=>{const c=A.ctx;if(!c)return;try{if(document.hidden)c.suspend();else if(A.on&&A.crowd)c.resume()}catch(e){}});
})(globalThis.G);
