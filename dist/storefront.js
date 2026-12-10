const shopNames={pack:'100 prufugull',fund:'Innspýting',speed:'Flýta framkvæmd',shirt:'Kopartreyja',badge:'Gullmerki',turf:'Næturvöllur'};
let purchasing=false;
async function shopRequest(item){
 if(purchasing)return;purchasing=true;
 try{
  if(item&&(!el('adult').checked||active||s.dismissed))throw Error('Staðfestu að þú sért 18 ára eða eldri fyrir prufukaup.');
  if(item==='speed'&&!s.building)throw Error('Engin framkvæmd í gangi.');
  const payload={item,career:s.careerId,season:s.season,adult:true,request:crypto.randomUUID()};
  const res=await fetch('/api/shop',item?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)}:{cache:'no-store'});
  const data=await res.json();if(!res.ok)throw Error(data.error||'Búð ótengd');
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
