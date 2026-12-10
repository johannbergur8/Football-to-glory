// All ledger entries are whole euros. FX is display-only (ECB, 9 December 2026).
const fx={ISK:136.8,EUR:1,GBP:.83390,USD:1.0880};
let currency='ISK';try{currency=localStorage.vallarCurrency in fx?localStorage.vallarCurrency:'ISK'}catch{}
function cashText(euros){return Math.round(euros*fx[currency]).toLocaleString('de-DE')+' '+({ISK:'kr.',EUR:'€',GBP:'£',USD:'$'})[currency]}
const values=[[20,1000],[40,10000],[50,40000],[60,220000],[65,700000],[70,1800000],[75,5500000],[80,14000000],[85,34000000],[90,80000000],[95,150000000],[99,185000000]];
function valueAt(q){
 const i=values.findIndex(([rating])=>rating>=q);
 if(i<=0)return values[i===0?0:values.length-1][1];
 const [lo,a]=values[i-1],[hi,b]=values[i];return a*(b/a)**((q-lo)/(hi-lo))
}
function transferPrice(p){
 const youth=Math.max(.22,1+Math.max(0,26-p.age)*.052-Math.max(0,p.age-28)*.089);
 return Math.max(1000,Math.round(valueAt(p.q)*youth/1000)*1000)
}
function budget(name){const p=profile(name);return Math.max(5000,Math.round(valueAt(p.rating)*p.cash/700/1000)*1000)}
function sponsorUnit(name){return Math.max(120,Math.round(budget(name)*.012))}
function trainingCost(){return Math.max(100,Math.round(budget(s.club)*.0006))}
function upgradeCost(){return s.academy*Math.max(5000,Math.round(budget(s.club)*.12))}
function changeMoneyLabels(){
 el('currency').value=currency;
 
 const name=s.club||el('club').value;if(!name)return;
 const unit=Math.round((s.referenceWages||16*Math.round(130+valueAt(profile(name).rating)*.0013))/.65*.6),deal=el('deal'),prior=deal.value;
 deal.replaceChildren(new Option('Fastar '+cashText(unit)+' eftir hvern leik','fixed'),new Option(cashText(Math.round(.8*unit))+' og '+cashText(Math.round(.6*unit))+' í sigurbónus','bonus'));deal.value=prior==='bonus'?'bonus':'fixed'
}
function migrateMoney(){
 if(!s.club||s.euroLedger)return;
 const scale=budget(s.club)/profile(s.club).cash;s.cash=Math.round(s.cash*scale);
 if(s.ticket)s.ticket.amount=Math.round(s.ticket.amount*scale);s.euroLedger=true;save()
}
el('currency').onchange=()=>{
 const old=currency,amount=0;currency=el('currency').value;
 try{localStorage.vallarCurrency=currency}catch{}
 
 changeMoneyLabels();if(s.club)render();else brief()
};
