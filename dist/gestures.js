const pitchBoard=el('board'),benchDrawer=el('benchDrawer');
let touchPlay=null;
function showBench(index){
 if(active)return;
 picked=index;
 const outgoing=startingXI()[index];el('benchFor').textContent=outgoing.name;
 const reserves=s.team.filter(p=>!s.xi.includes(p.playerKey)&&eligible(p,index)&&fit(p,closestZone(tacticalSlots()[index],tacticalSlots()[index].role))>=0);
 el('benchChoices').replaceChildren(...reserves.map(p=>{
  const b=document.createElement('button');b.innerHTML=portrait(p)+'<span>'+p.name+'<small>'+specialties(p).join('/')+' · '+p.q+'</small></span>';
  b.dataset.reserve=p.playerKey;b.title=specialties(p).join(' / ');b.onclick=()=>{
   if(active||s.xi[index]!==outgoing.playerKey||s.xi.includes(p.playerKey))return;
   s.xi[index]=p.playerKey;benchDrawer.hidden=true;save();render()
  };return b
 }));
 benchDrawer.hidden=false
}
el('closeBench').onclick=()=>benchDrawer.hidden=true;
pitchBoard.oncontextmenu=e=>e.preventDefault();
pitchBoard.onpointerdown=e=>{
 const button=e.target.closest('.footballer');
 if(active||!button||touchPlay||e.button!==0)return;
 const index=Number(button.dataset.slot);
 const g={id:e.pointerId,index,button,x:e.clientX,y:e.clientY};touchPlay=g;
 pitchBoard.setPointerCapture(e.pointerId);
 g.timer=setTimeout(()=>{if(touchPlay===g){g.held=true;showBench(index)}},480)
};
function locationOnBoard(e){
 const rect=pitchBoard.getBoundingClientRect();return [(e.clientX-rect.left)*100/rect.width,(e.clientY-rect.top)*100/rect.height]
}
pitchBoard.onpointermove=e=>{
 const g=touchPlay;if(!g||g.id!==e.pointerId||g.held)return;
 if(!g.drag&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<6)return;
 clearTimeout(g.timer);if(!g.drag){showBench(g.index);showZones(g)}g.drag=true;
 const [x,y]=locationOnBoard(e);g.button.style.left=Math.max(7,Math.min(91,x))+'%';g.button.style.top=Math.max(9,Math.min(91,y))+'%';g.button.classList.add('dragging')
};
function finishGesture(e){
 const g=touchPlay;if(!g||g.id!==e.pointerId)return;
 touchPlay=null;clearTimeout(g.timer);
 if(e.type==='pointerup'&&!g.held){
  if(g.drag){const reserve=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-reserve]');if(reserve){reserve.click();lineupView()}else{let [x,y]=locationOnBoard(e);if(window.matchMedia('(max-width:760px)').matches)[x,y]=[100-y,x];moveSlot(g.index,x,y)}benchDrawer.hidden=true}
  else{picked=g.index;benchDrawer.hidden=true;lineupView()}
 }else if(!g.held){benchDrawer.hidden=true;lineupView()}
}
pitchBoard.onpointerup=pitchBoard.onpointercancel=pitchBoard.onlostpointercapture=finishGesture;
document.addEventListener('keydown',e=>{if(e.key==='Escape')benchDrawer.hidden=true});
