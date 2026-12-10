const euroNames=['Champions League','Europa League','Conference League'];
function shuffle(list){
 const a=[...list];for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a
}
function euroPool(){
 return shuffle([...new Set(Object.entries(clubs).flatMap(([land,levels])=>land===s.land?[]:levels[0]))])
}
function cupWinner(field,track=false){
 let remaining=shuffle([...new Set(field)]);
 while(remaining.length>1){
  if(track&&remaining.includes(s.club))s.cupIncome=(s.cupIncome||0)+Math.round(s.referenceWages*.08);const next=[];for(let i=0;i<remaining.length;i+=2)next.push(remaining[i+1]&&rand(2)?remaining[i+1]:remaining[i]);remaining=next
 }
 return remaining[0]
}
function allocateEurope(rank){
 const domestic=order().map(i=>teams[i]);
 const top=s.div===1?domestic:divisionClubs(s.land,1).filter(name=>name!==s.club);
 const entrants=[...new Set([...clubs[s.land].flat(),s.club])];
 const cup=cupWinner(entrants,true), leagueCup=s.land==='England'?cupWinner(entrants):null;
 const tickets=new Map();
 function give(name,comp,qual=0){tickets.set(name,{comp,qual})}
 function next(){return top.find(name=>!tickets.has(name))}
 const iceland=s.land==='Ísland',france=s.land==='Frakkland';
 const champions=iceland?1:france?3:['England','Spánn'].includes(s.land)?5:4;
 if(s.div===1&&rank<teams.length&&(s.euroTitle===0||s.euroTitle===1))give(s.club,0);
 top.slice(0,champions).forEach(name=>{if(!tickets.has(name))give(name,0,iceland?4:0)});
 if(france&&!tickets.has(top[3]))give(top[3],0,2);
 if(s.euroTitle===2&&!tickets.has(s.club))give(s.club,1);
 give(tickets.has(cup)?next():cup,1,iceland?4:0);
 if(!iceland)give(next(),1);
 for(let i=0;i<(iceland?2:1);i++)give(leagueCup&&!tickets.has(leagueCup)?leagueCup:next(),2,iceland?4:1);
 const ticket=tickets.get(s.club);
 s.euroReport=(iceland?'Sigurvegari Nova-bikarsins: ':'Bikarmeistari: ')+cup+'. '+(leagueCup?'Deildarbikar: '+leagueCup+'. ':'')+(ticket?'Evrópusæti: '+euroNames[ticket.comp]+'.':'Ekkert Evrópusæti á næsta tímabili.');
 s.euroTitle=null;s.europe=ticket?newCampaign(ticket):null
}
function newCampaign(ticket){
 const e={...ticket,stage:'qual',leg:0,aggregate:0,log:[],foe:euroPool()[0]};
 if(!e.qual)startLeague(e);return e
}
function startLeague(e){
 e.stage='league';e.round=0;e.field=[s.club,...euroPool().slice(0,35)];
 e.stats=e.field.map(()=>({pts:0,gd:0,gf:0}));e.leg=0
}
function euroOrder(e){return e.field.map((_,i)=>i).sort((a,b)=>{const x=e.stats[a],y=e.stats[b];return y.pts-x.pts||y.gd-x.gd||y.gf-x.gf||a-b})}
function goalsFor(name){
 const strength=name===s.club?elevenStrength():profile(name).rating;
 let goals=0;for(let i=0;i<5;i++)if(Math.random()<Math.min(.65,strength/240))goals++;return goals
}
function scoreMatch(a,b){return [goalsFor(a),goalsFor(b)]}
function leagueGame(e){
 for(const [a,b] of circle(e.field.map((_,i)=>i),e.round)){
  const [x,y]=scoreMatch(e.field[a],e.field[b]);
  for(const [id,g,h] of [[a,x,y],[b,y,x]]){const st=e.stats[id];st.pts+=g>h?3:g===h?1:0;st.gd+=g-h;st.gf+=g}
  if(!a)e.log.push(s.club+' '+x+'–'+y+' '+e.field[b])
 }
 if(++e.round===(e.comp===2?6:8)){
  const ranked=euroOrder(e).map(i=>e.field[i]);e.byes=ranked.slice(0,8);
  if(ranked.indexOf(s.club)>=24){e.stage='out';return}
  makeTies(e,ranked.slice(8,16),ranked.slice(16,24),'playoff')
 }
}
function makeTies(e,left,right,stage){
 const drawn=shuffle(right);e.stage=stage;e.leg=0;e.ties=left.map((a,i)=>({a,b:drawn[i],margin:0}))
}
function tieResult(margin){return margin===0?rand(2)===1:margin>0}
function roundName(left){return ['Deildarkeppni','Umspil','3. umferð','2. umferð','1. umferð'][left]}
function afterQualifyingLoss(comp,left,leaguePath){
 if(comp===2)return null;
 if(comp===1)return {comp:2,qual:left-1};
 if(left===4)return {comp:2,qual:3};
 if(left===3)return {comp:1,qual:2};
 return {comp:1,qual:left===2&&!leaguePath?1:0}
}
function qualifying(e){
 const [x,y]=scoreMatch(s.club,e.foe);e.aggregate+=x-y;e.log.push(s.club+' '+x+'–'+y+' '+e.foe);
 if(++e.leg<2)return;
 const won=tieResult(e.aggregate);if(!e.aggregate)e.log.push(won?'Sigur í vítakeppni.':'Tap í vítakeppni.');
 if(won)e.qual--;
 else {
  const next=afterQualifyingLoss(e.comp,e.qual,s.land==='Frakkland');
  if(!next){e.stage='out';return}
  Object.assign(e,next);e.log.push('Næst: '+euroNames[e.comp]+' · '+roundName(e.qual)+'.')
 }
 if(!e.qual)startLeague(e);else{e.leg=0;e.aggregate=0;e.foe=euroPool()[0]}
}
const stages={qual:'Forkeppni',league:'Deildarkeppni',playoff:'Umspil',last16:'16 liða úrslit',eight:'8 liða úrslit',four:'Undanúrslit',final:'Úrslitaleikur',out:'Úr leik',won:'Evrópumeistari'};
function knockout(e){
 const winners=[];
 for(const t of e.ties){
  const [x,y]=scoreMatch(t.a,t.b);t.margin+=x-y;const own=[t.a,t.b].includes(s.club);
  if(own)e.log.push(t.a+' '+x+'–'+y+' '+t.b);
  if(e.leg||e.stage==='final'){let w=tieResult(t.margin)?t.a:t.b;winners.push(w);if(own&&!t.margin)e.log.push(w+' vann í vítakeppni.')}
 }
 if(!winners.length){e.leg++;return}
 if(!winners.includes(s.club)&&!(e.stage==='playoff'&&e.byes.includes(s.club))){e.stage='out';return}
 if(e.stage==='final'){e.stage='won';s.euroTitle=e.comp;return}
 if(e.stage==='playoff'){makeTies(e,e.byes,winners,'last16');return}
 const half=winners.length/2;makeTies(e,winners.slice(0,half),winners.slice(half),({last16:'eight',eight:'four',four:'final'})[e.stage])
}
function advanceEurope(){
 const e=s.europe;if(active||!e||['out','won'].includes(e.stage))return;
 if(e.stage==='qual')qualifying(e);else if(e.stage==='league')leagueGame(e);else knockout(e);
 save();render()
}
function europeView(){
 const e=s.europe;
 el('access').textContent=({'Ísland':'Sigurvegari Bestu deildarinnar fer í 1. umferð Champions League, sigurvegari Nova-bikarsins í 1. umferð Europa League og tvö lið í forkeppni Conference League.','Frakkland':'Þrjú efstu fara beint í Champions League og fjórða liðið í forkeppni.'})[s.land]||(['England','Spánn'].includes(s.land)?'Fimm efstu í efstu deild fara í Champions League samkvæmt úthlutun 2026/27.':'Fjögur efstu í efstu deild fara í Champions League.');
 el('euroReport').textContent=s.euroReport||'Evrópusætum er úthlutað við lok tímabilsins.';
 el('euroState').textContent=e?euroNames[e.comp]+' · '+stages[e.stage]+(e.stage==='qual'?' · '+roundName(e.qual)+' · leikur '+(e.leg+1)+'/2':''):'Engin virk Evrópukeppni';
 const b=el('euroPlay');b.hidden=!e||['out','won'].includes(e.stage);b.disabled=active;
 if(e&&!b.hidden){
  let foe=e.foe;
  if(e.stage==='league')foe=e.field[circle(e.field.map((_,i)=>i),e.round)[0][1]];
  else if(e.stage!=='qual'){const t=e.ties.find(t=>t.a===s.club||t.b===s.club);foe=t?(t.a===s.club?t.b:t.a):null}
  b.textContent=foe?'Herma leik gegn '+foe:'Herma umspilsleiki'
 }
 el('euroLog').textContent=e?e.log.slice(-3).join(' · '):'';
 el('euroTable').textContent=e?.stats?euroOrder(e).map((i,j)=>(j+1)+'. '+e.field[i]+' · '+e.stats[i].pts+' stig').join('\n'):'';
}
if(s.div>1&&s.europe?.comp===0){
 s.europe=null;s.euroReport='Evrópusæti leiðrétt: félagið er utan efstu deildar.';save()
}
el('euroPlay').onclick=advanceEurope;
