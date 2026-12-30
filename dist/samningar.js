// samningar.js — Aðstoðarþjálfarinn getur séð um að framlengja samninga (S.samA=1). Hann notar sömu viðræður og spilarinn (G.startTalks,
// G.offerContract) en semur ekki um verð: hann borgar það sem beðið er um. Sá sem semur sjálfur sparar því oftast eitthvað.
// Hann framlengir við þá sem skipta máli, sleppir hinum og segir frá því einu sinni í mánuði. Leikmenn sem hann nær ekki til fara áfram til þín.
(function(G){
'use strict';
if(!G||!G.startTalks||!G.dayTick)return;
const S=()=>G.S,is=()=>G.lang==='is',T=(a,b)=>is()?G.pair(a,b):G.pair(b,a),esc=s=>G.esc(String(s??''));
const on=()=>{const s=S();return !!(s&&!s.net&&!s.mom&&s.user>=0&&s.samA)};
G.samAuto=on;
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
// „Spila strax“: kveikt frá byrjun, með skýringu
G.samByrjun=()=>{const s=S();if(!s||s.net||s.user<0)return;s.samA=1;s.samK=1;G.inbox({type:'staff',title:T('Ég sé um samningana','I will handle the contracts'),body:T('Ég framlengi við lykilmennina þegar samningarnir þeirra eru að renna út og læt þig vita einu sinni í mánuði. Viljir þú semja sjálf(ur) er rofinn undir Hópur. Ég borga það sem þeir biðja um, svo þú færð oftast betra verð en ég.','I will extend the deals of the key players when they are running out, and let you know once a month. If you would rather do it yourself, the switch is under Squad. I pay what they ask for, so you will usually get a better price than me.')})};
if(typeof document==='undefined')return;
G.samRofaHtml=()=>{const s=S();return !s||s.net||s.mom||s.user<0?'':`<label class="small autoxi samR"><input type="checkbox" data-sam="rofi" ${s.samA?'checked':''}> ${T('Aðstoðarþjálfari sér um að framlengja samninga','The assistant takes care of extending contracts')}</label>`};
G.samBtn=()=>on()||!S()||S().net?'':`<button data-sam="allt">${T('Láta aðstoðarþjálfarann sjá um samningana','Let the assistant handle contracts')}</button>`;
const kveikja=v=>{const r=G.samRofi(v);G.save();G.render();G.toast(v?r&&r.ja?T(`Aðstoðarþjálfarinn er byrjaður og samdi strax við ${r.ja}.`,`The assistant has started and signed ${r.ja} right away.`):T('Aðstoðarþjálfarinn sér um samningana.','The assistant will handle contracts.'):T('Þú sérð sjálf(ur) um samningana.','You handle the contracts yourself.'))};
document.addEventListener('change',e=>{const x=e.target.closest&&e.target.closest('[data-sam=rofi]');if(x)kveikja(x.checked)});
document.addEventListener('click',e=>{const x=e.target.closest('[data-sam=allt]');if(x)kveikja(true)});
})(globalThis.G);
