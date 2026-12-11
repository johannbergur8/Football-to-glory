const {leagueAccounts}=require('../dist/accounts.js');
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
