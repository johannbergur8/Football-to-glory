// Monetary values in the ledger are whole euros.
function leagueAccounts(reference,home,bonus,win,random=Math.random){
 const target=reference/.65;
 const attendance=home?Math.max(1,Math.round(target*.8*(.85+.3*random())/10)):0;
 const tickets=attendance*10;
 const sponsor=Math.round(target*(bonus?(.48+(win?.36:0)):.60));
 const operating=Math.round(target*.345);
 return {attendance,tickets,sponsor,operating}
}
if(typeof module!=='undefined')module.exports={leagueAccounts};
const assert=require('node:assert/strict');
let seed=5872;
const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const wage=2288,rounds=46,changes=[];
let gross=0,pay=0;
for(let season=0;season<100;season++){
 let net=0;
 for(let r=0;r<rounds;r++){
  const home=r%2===0;
  const a=leagueAccounts(wage,home,season%2===1,random()<1/3,random);
  assert.equal(a.attendance>0,home);
  gross+=a.tickets+a.sponsor;pay+=wage;
  net+=a.tickets+a.sponsor-a.operating-wage
 }
 changes.push(net)
}
const share=pay/gross,avg=changes.reduce((a,b)=>a+b)/100;
assert(Math.abs(share-.65)<.02);assert(Math.abs(avg)/(gross/100)<.025);
console.log(JSON.stringify({seasons:100,rounds,wageEUR:wage,wageShare:share,averageNetEUR:avg,averageNetShare:avg/(gross/100),min:Math.min(...changes),max:Math.max(...changes)}))
