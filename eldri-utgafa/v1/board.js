function eligible(p,i){return (p.role==='M')===(i===0)}
function bestXI(){
 const slots=tacticalSlots(),pool=[...s.team].sort((a,b)=>b.q-a.q);
 const chosen=slots.map((slot,i)=>{const n=pool.findIndex(p=>p.role===slot.role&&eligible(p,i));return n<0?null:pool.splice(n,1)[0].playerKey});
 s.xi=chosen.map((key,i)=>key||pool.splice(pool.findIndex(p=>eligible(p,i)),1)[0].playerKey)
}
function replenish(){
 const added=[];
 while(s.team.length<16||s.team.filter(p=>p.role==='M').length<2||s.team.filter(p=>p.role!=='M').length<10){
  const p=s.youth.shift()||recruit();
  p.role=s.team.filter(p=>p.role==='M').length<2?'M':['V','T','S'][rand(3)];
  p.homegrownSeason=s.season;s.team.push(p);added.push(p)
 }return added
}
function boardUpdate(match){
 if(s.dismissed)return;
 if(s.cash>=0){s.debtAge=null;return}
 if(s.debtAge==null)s.debtAge=0;
 else if(match)s.debtAge++;
 if(s.debtAge>=5)s.dismissed=true
}
function financePanel(){
 s.referenceWages??=payroll();boardUpdate(false);
 const panel=el('rescue');panel.hidden=s.cash>=0&&!s.loan&&!s.dismissed;
 el('boardMessage').textContent=s.dismissed?'Stjórnin hefur sagt þér upp. Veldu annan feril.':s.cash<0?(s.debtAge<3?'Viðvörun frá stjórn · '+(3-s.debtAge)+' deildarleikir til stefnu.':'Sölubann · '+(5-s.debtAge)+' deildarleikir til að rétta fjárhaginn.'):'';
 el('boardLoan').textContent='Lán frá stjórn · '+cashText(s.referenceWages*4);
 el('boardLoan').disabled=active||s.cash>=0||!!s.loan||s.dismissed;
 el('loanInfo').textContent=s.loan?'Eftirstöðvar láns: '+cashText(s.loan):'';
 const options=s.team.filter(p=>!p.discount);
 el('contractPlayer').replaceChildren(...options.map(p=>new Option(p.name,p.playerKey)));
 el('cutPay').disabled=active||!options.length||s.dismissed||s.cash>=0;
 const youth=s.team.filter(p=>p.age<=23&&p.homegrownSeason!==s.season);
 el('loanPlayer').replaceChildren(...youth.map(p=>new Option(p.name,p.playerKey)));
 el('lend').disabled=active||!youth.length||s.dismissed||s.cash>=0;
 el('notices').textContent=(s.notices||[]).slice(-10).join(' • ');
}
el('boardLoan').onclick=()=>{if(el('boardLoan').disabled)return;s.loan=s.referenceWages*4;s.cash+=s.loan;save();render()};
el('cutPay').onclick=()=>{if(el('cutPay').disabled)return;const p=s.team.find(p=>p.playerKey===el('contractPlayer').value);if(p&&!p.discount)p.discount=.85;save();render()};
el('lend').onclick=()=>{if(el('lend').disabled)return;const i=s.team.findIndex(p=>p.playerKey===el('loanPlayer').value);if(i<0)return;const [p]=s.team.splice(i,1);(s.loanees??=[]).push(p);s.cash+=Math.round(wage(p)*2);save();render()};
el('bestXI').onclick=()=>{if(!active){bestXI();save();render()}};
