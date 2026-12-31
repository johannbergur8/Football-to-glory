// samningar.js — Aðstoðarþjálfarinn getur séð alveg um að framlengja samninga (S.samA=1). Rofinn og bréfið þar sem hann spyr fyrst: samtillaga.js. Hann notar sömu viðræður og spilarinn (G.startTalks,
// G.offerContract) en semur ekki um verð: hann borgar það sem beðið er um. Sá sem semur sjálfur sparar því oftast eitthvað.
// Hann framlengir við þá sem skipta máli, sleppir hinum og segir frá því einu sinni í mánuði. Leikmenn sem hann nær ekki til fara áfram til þín.
(function(G){
'use strict';
if(!G||!G.startTalks||!G.dayTick)return;
const S=()=>G.S,is=()=>G.lang==='is',T=(a,b)=>is()?G.pair(a,b):G.pair(b,a),esc=s=>G.esc(String(s??''));
const on=()=>{const s=S();return !!(s&&!s.net&&!s.mom&&s.user>=0&&s.samA===1)};
G.samAuto=()=>{const s=S();return !!(s&&!s.net&&!s.mom&&s.user>=0&&s.samA)}; // hann sér um eða spyr: gömlu áminningarnar þagna
const nofn=l=>l.length>1?l.slice(0,-1).join(', ')+T(' og ',' and ')+l[l.length-1]:l[0];
// á að framlengja við hann?
function vill(p,c,n){
 if(p.listed)return false;const rk=G.squadRank(p),gk=G.squad(c.id).filter(q=>q.pos==='GK').sort((a,b)=>G.caOf(b)-G.caOf(a)).indexOf(p);
 if(p.age>=34)return rk<=11||n<=18;
 return rk<=18||gk>=0&&gk<2||p.age<=21&&p.pot>=c.str||n<=20}
const DAGAR=185;
G.samVinna=()=>{
 if(!on())return null;const s=S(),c=s.clubs[s.user],ja=[],nei=[],eftir=[];
 const l=G.squad(c.id).filter(p=>!p.loan&&p.ce-s.day<DAGAR).sort((a,b)=>G.caOf(b)-G.caOf(a));let n=G.squad(c.id).length;
 for(const p of l){
  if(!vill(p,c,n)){if(p.samN!==1){p.samN=1;nei.push(p)}n--;continue}
  const opid=(s.talks||[]).find(t=>t.pid===p.id&&t.status==='open'&&t.rounds>0);if(opid)continue; // þú ert sjálf(ur) byrjuð/byrjaður að semja við hann
  const r=G.startTalks(p,0,true);let ok=false;
  if(r.ok){const tk=r.talks,rk=G.squadRank(p),of=G.clubWages(c.id)-p.wage+tk.demand>c.wbud*1.05;
   if(!of||rk<=11){const id0=s.inbox.length?s.inbox[0].id:0;let w=tk.demand,q=null;
    for(let i=0;i<3&&!ok;i++){q=G.offerContract(tk.id,w,Math.max(1,tk.years),tk.role);if(q&&q.ok&&q.done)ok=true;else if(q&&q.ask)w=q.ask;else break}
    s.inbox=s.inbox.filter(m=>m.id<=id0||m.type!=='news')} // ein samantekt í stað bréfs fyrir hvern
   if(!ok)s.talks=(s.talks||[]).filter(t=>t.id!==tk.id)}
  if(ok){ja.push(p);delete p.samN;delete p.samE}
  // tókst ekki: þú færð bréf þegar innan við tveir og hálfur mánuður er eftir
  else if(p.ce-s.day<76&&p.samE!==p.ce){p.samE=p.ce;eftir.push(p)}
 }
 if(ja.length||nei.length)G.inbox({type:'staff',title:T(ja.length?`Samningar: ${ja.length} ${ja.length%10===1&&ja.length!==11?'framlengdur':'framlengdir'}`:'Samningar sem renna út',ja.length?`Contracts: ${ja.length} extended`:'Contracts running out'),
  body:(ja.length?T(`Nýir samningar: ${nofn(ja.map(p=>p.n))}.`,`New deals: ${nofn(ja.map(p=>p.n))}.`):'')+(nei.length?(ja.length?'\n\n':'')+T(`Fá ekki nýjan samning hjá mér: ${nofn(nei.map(p=>p.n))}. Viljir þú halda þeim skaltu semja sjálf(ur) undir Hópur.`,`Not getting a new deal from me: ${nofn(nei.map(p=>p.n))}. If you want to keep them, open talks yourself under Squad.`):'')+(s.samK?'':T('\n\nÉg sé um þetta svo þú þurfir þess ekki. Viljir þú semja sjálf(ur) er rofinn undir Hópur.','\n\nI take care of this so you do not have to. If you would rather negotiate yourself, the switch is under Squad.'))});if(ja.length||nei.length)s.samK=1;
 for(const p of eftir)G.inbox({type:'contract',pid:p.id,title:G.t('{player}\'s contract expires soon',{player:p.n}),body:T('Mér tókst ekki að semja við hann. Prófaðu þú, annars fer hann frítt.','I could not reach a deal with him. Try yourself, or he leaves for free.'),action:'renew'});
 return {ja:ja.length,nei:nei.length,eftir:eftir.length}};
{const b=G.dayTick;G.dayTick=()=>{b();const s=S();if(!on())return;try{if(G.ymd(s.day)[2]===1)G.samVinna()}catch(e){console.error(e)}}}
// kveikja eða slökkva; þegar kveikt er byrjar hann strax
G.samRofi=v=>{const s=S();if(!s||s.net||s.user<0)return null;s.samA=v?1:0;if(!v)return null;for(const p of G.squad(s.user))delete p.samN;return G.samVinna()};
})(globalThis.G);
