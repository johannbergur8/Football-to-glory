const durations=['20','60','120','300'],coverageModes=['full','action','key'];
for(const [id,choices] of [['matchSeconds',durations],['coverage',coverageModes]]){
 const control=el(id);let value;
 try{value=localStorage['vallar_'+id]}catch{}
 control.value=choices.includes(value)?value:choices[0];
 control.onchange=()=>{try{localStorage['vallar_'+id]=control.value}catch{}}
}
function startLeagueMatch(){
 if(active||el('start').disabled)return;
 const duration=Number(el('matchSeconds').value)*1000,coverage=el('coverage').value;
 const opponent=teams[pairs()[0][1]],xi=startingXI(),strength=elevenStrength(),opposingStrength=profile(opponent).rating;
 const [given,family]=namesByLand[s.land].map(names=>names.split(' '));
 const visitors=Array.from({length:11},(_,i)=>given[(profile(opponent).hash%given.length+i)%given.length]+' '+family[(i+3)%family.length]);
 const booked=new Set();liveStats={pos:[0,0],shots:[0,0],target:[0,0],scorers:[],standout:[...xi].sort((a,b)=>b.q-a.q)[0].name};active=true;min=0;goals=[0,0];el('events').replaceChildren();el('note').textContent='Flautað til leiks.';render();
 function advance(){
  min+=2;phase+=.5;
  const midfield=tacticalSlots().filter(p=>p.role==='T').length;
  side=Math.random()<.5+(strength-opposingStrength)/110+(midfield-3)*.015?0:1;
  lane=1+rand(10);let event='',key=false;
  if(side?lane>=8:Math.random()<(tacticalSlots()[lane].x/170)){
   const chance=Math.random(),style=Number(el('stylePick').value);
   if(chance<.27+style*(side?.07:.10)){
    goals[side]++;lane=rand(100)<72?lane:rand(100)<95?1+rand(10):0;
    event='Mark hjá';key=true
   }else if(chance<.65){event='Dauðafæri';key=true}else event='Skot'
  }else if(rand(100)<7&&!booked.has(side+'-'+lane)){
   booked.add(side+'-'+lane);event='Gult spjald';key=true
  }else if(rand(100)<10)event='Hornspyrna';
  recordMoment(event,side,side?visitors[lane]:xi[lane].name);if(event){
   const item=document.createElement('li');
   item.textContent=min+'′ '+event+' · '+(side?visitors[lane]:xi[lane].name)+' · '+(side?opponent:s.club);
   if(coverage!=='key'||key){el('events').append(item);el('note').textContent=item.textContent}
  }
  return coverage==='full'||(coverage==='key'?key:!!event)
 }
 function tick(){
  let visible=false;
  while(min<90&&!visible)visible=advance();
  el('score').textContent=min+'′　'+goals.join(' – ');draw();
  if(min===90){finish();el('score').textContent='Síðasti leikur · '+goals.join(' – ');return}
  setTimeout(tick,duration/45)
 }
 el('score').textContent='0′　0 – 0';draw();setTimeout(tick,duration/45)
}
el('start').onclick=startLeagueMatch;
