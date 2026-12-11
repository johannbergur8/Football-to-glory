// Prufubúð: notar búðarþjóninn ef hann er til, annars prufuveski í vafranum.
const shopItems={pack:{isk:990,gold:100},shirt:{cost:25},badge:{cost:25},turf:{cost:25},speed:{cost:10},fund:{cost:30}};
function localShop(data){
 let wallet;try{wallet=JSON.parse(localStorage.vallar_wallet||'null')}catch{}
 wallet=wallet&&Array.isArray(wallet.history)?wallet:{gold:0,history:[]};
 const fail=(error,status)=>({ok:false,status,data:{error}});
 if(data){
  const product=shopItems[data.item];
  if(!product||data.adult!==true)return fail('Staðfestu aldur og kaup',400);
  if(wallet.history.some(x=>x.id===data.request))return {ok:true,data:wallet};
  const previous=wallet.history.filter(x=>x.career===data.career&&x.item===data.item);
  if(['badge','shirt','turf'].includes(data.item)&&previous.length)return fail('Þegar í eigu',409);
  if(data.item==='fund'&&previous.some(x=>x.season===data.season))return fail('Hámarki tímabilsins náð',409);
  if((product.cost||0)>wallet.gold)return fail('Gull vantar',400);
  wallet.gold+=(product.gold||0)-(product.cost||0);
  wallet.history.push({id:data.request,date:new Date().toISOString(),item:data.item,isk:product.isk||0,gold:product.gold||-product.cost,career:data.career,season:data.season});
  try{localStorage.vallar_wallet=JSON.stringify(wallet)}catch{return fail('Vafrinn leyfir ekki vistun',500)}
 }
 return {ok:true,data:wallet}
}
async function shopCall(payload){
 try{
  const res=await fetch('/api/shop',payload?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)}:{cache:'no-store'});
  if(!(res.headers.get('content-type')||'').includes('json'))throw Error('engin búð');
  const data=await res.json();
  if(res.status===503)throw Error('engin geymsla');
  return {ok:res.ok,data}
 }catch{return localShop(payload)}
}
const shopNames={pack:'100 prufugull',fund:'Innspýting',speed:'Flýta framkvæmd',shirt:'Kopartreyja',badge:'Gullmerki',turf:'Næturvöllur'};
let purchasing=false;
async function shopRequest(item){
 if(purchasing)return;purchasing=true;
 try{
  if(item&&(!el('adult').checked||active||s.dismissed))throw Error('Staðfestu að þú sért 18 ára eða eldri fyrir prufukaup.');
  if(item==='speed'&&!s.building)throw Error('Engin framkvæmd í gangi.');
  const payload={item,career:s.careerId,season:s.season,adult:true,request:crypto.randomUUID()};
  const res=await shopCall(item?payload:null),data=res.data;if(!res.ok)throw Error(data.error||'Búð ótengd');
  el('gold').textContent=data.gold+' gull';el('history').replaceChildren();
  for(const tx of data.history){
   if(tx.career===s.careerId&&!s.appliedReceipts.includes(tx.id)){
    if(tx.item==='fund')s.cash+=Math.round(budget(s.club)*.08);
    if(tx.item==='speed')completeBuild();
    if(['shirt','badge','turf'].includes(tx.item))s.skin[tx.item]=true;
    s.appliedReceipts.push(tx.id)
   }
   const line=document.createElement('p');line.textContent=new Date(tx.date).toLocaleDateString()+' · '+shopNames[tx.item]+' · '+tx.isk+' ISK · '+tx.gold+' gull · Prufukvittun '+tx.id.slice(0,8);el('history').prepend(line)
  }
  save();render();el('shopMessage').textContent=item?'Prufukaup staðfest. Kvittun í kaupsögu.':''
 }catch(err){el('shopMessage').textContent=err.message}finally{purchasing=false}
}
for(const b of document.querySelectorAll('[data-sku]'))b.onclick=()=>shopRequest(b.dataset.sku);
