const shapes={'4-3-3':[1,4,3,3],'4-4-2':[1,4,4,2],'3-5-2':[1,3,5,2],'5-3-2':[1,5,3,2]};
const namesByLand={
 'Ísland':['Birkir Dagur Elías Freyr Gabríel Haukur Ívar Jökull Kári Már Nói Orri Pétur Rúnar Sindri Tómas','Einarsson Magnússon Karlsson Ólafsson Ingason Stefánsson Eiríksson Arnarson Jónsson Guðmundsson'],
 England:['Aaron Bradley Callum Declan Ellis Finley George Harrison Isaac Jamie Kieran Lewis Mason Oliver Reece Theo','Brooks Carter Dawson Ellis Fletcher Grant Hughes Keane Palmer Reeves Shaw Turner'],
 Spánn:['Adrián Bruno Carlos Diego Enzo Ferran Hugo Iker Javier Lucas Mateo Nico Óscar Pablo Raúl Sergio','Alonso Blanco Castro Delgado Gil León Martín Navarro Ramos Rojas Santos Vera'],
 'Þýskaland':['Anton Ben Elias Felix Florian Jonas Julian Leon Lukas Mats Max Nico Oskar Paul Tim Tobias','Adler Bauer Braun Fischer Haas Keller Klein Koch Roth Schulz Vogel Weber'],
 Frakkland:['Adam Axel Bastien Clément Enzo Gabriel Hugo Jules Karim Léo Louis Malik Noé Rémi Théo Yanis','Aubert Blanc Diallo Dubois Fontaine Laurent Leroy Martin Moreau Petit Roux Vidal'],
 'Ítalía':['Alessio Andrea Carlo Dario Enrico Fabio Gianni Luca Marco Matteo Nico Paolo Pietro Rocco Simone Tommaso','Bianchi Costa DeLuca Ferri Gallo Leone Mancini Moretti Ricci Riva Rossi Sala']
};
let picked=0;
function coordinates(shape){
 return shapes[shape].flatMap((count,line)=>Array.from({length:count},(_,i)=>({x:[9,35,61,86][line],y:100*(i+.5)/count,role:['M','V','T','S'][line]})))
}
function tacticalSlots(){return s.positions||coordinates(s.formation)}
function formationLabel(){return ['V','T','S'].map(role=>tacticalSlots().filter(p=>p.role===role).length).join('-')}
function moveSlot(index,x,y){
 if(active)return;
 snap(index,x,y);picked=index;save();render();draw()
}
function readySquad(){
 s.formation??='4-3-3';s.tactic??='0';
 if(!s.fullSquad){while(s.team.length<15)s.team.push(player(rand(60),Math.max(25,profile(s.club).rating-8+rand(12))));s.fullSquad=true}
 const used=new Set(),[first,last]=namesByLand[s.land].map(v=>v.split(' '));
 for(const [i,p] of [...s.team,...s.youth,...s.pool].entries()){
  p.playerKey??=crypto.randomUUID();
  if(!p.identity||used.has(p.name)){
   let n=rand(first.length*last.length);
   do{p.name=first[n%first.length]+' '+last[Math.floor(n/first.length)%last.length]+(n>=first.length*last.length?' II':'');n++}while(used.has(p.name));
   p.identity=true
  }
  used.add(p.name);p.role??=coordinates('4-3-3')[i%11].role
 }
 replenish();for(const p of s.team)p.playerKey??=crypto.randomUUID();
 const ids=new Set(s.team.map(p=>p.playerKey));
 if(s.xi?.length!==11||new Set(s.xi).size!==11||s.xi.some((id,i)=>!ids.has(id)||!eligible(s.team.find(p=>p.playerKey===id),i)))bestXI();
}
function startingXI(){return s.xi.map(k=>s.team.find(p=>p.playerKey===k))}
function elevenStrength(){
 const slots=tacticalSlots();return startingXI().reduce((sum,p,i)=>sum+p.q-([20,8,4,0][Math.max(0,fit(p,closestZone(slots[i],slots[i].role)))]||0),0)/11
}
function portrait(p){
 const h=parseInt(p.playerKey.slice(0,8),16),skin=['#cb906c','#92593f','#e7b896','#674431','#d5a078'][h%5],hair=['#282120','#694636','#d1aa70','#3d3028'][(h>>>4)%4];
 const cut=['M9 16Q7 2 20 4Q33 3 31 17L26 11 12 13Z','M9 15Q6 7 12 6Q15 0 21 4Q32 1 31 14L24 10Z','M10 13Q10 4 20 4Q29 4 30 13Q20 9 10 13Z'][(h>>>8)%3];
 return '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#57605e"/><path d="M3 40q1-11 17-12 16 1 17 12" fill="'+profile(s.club).home.main+'"/><rect x="17" y="24" width="6" height="8" rx="2" fill="'+skin+'"/><ellipse cx="20" cy="18" rx="10" ry="12" fill="'+skin+'"/><path d="'+cut+'" fill="'+hair+'"/><path d="M14 17h3m6 0h3m-8 7q2 2 5 0" fill="none" stroke="#51392e" stroke-width="1.5"/></svg>'
}
function lineupView(){
 const xi=startingXI(),slots=tacticalSlots();
 const custom=el('customShape');custom.hidden=!s.positions;custom.textContent=formationLabel()+' ✎';el('shape').value=s.positions?'custom':s.formation;el('shape').disabled=active;
 el('plan').value=el('stylePick').value=s.tactic;
 el('lineTitle').textContent=s.club;
 el('board').replaceChildren(...xi.map((p,i)=>{
  const b=document.createElement('button');b.className='footballer'+(p.role===slots[i].role?'':' misplaced');b.dataset.slot=i;const mobile=window.matchMedia('(max-width:760px)').matches;b.style.left=(mobile?slots[i].y:slots[i].x)+'%';b.style.top=(mobile?100-slots[i].x:slots[i].y)+'%';b.setAttribute('aria-pressed',i===picked);
  b.innerHTML=portrait(p)+'<em>'+p.q+'</em><span>'+p.name.split(' ').at(-1)+'</span>';b.title=p.name+' · '+slots[i].role;b.onclick=()=>{picked=i;lineupView()};return b
 }));
 const current=xi[picked];el('slotName').textContent=current.name+' · '+({M:'Markvörður',V:'Varnarmaður',T:'Miðjumaður',S:'Sóknarmaður'})[slots[picked].role];
 const replace=el('replacement');replace.replaceChildren(...s.team.filter(p=>p!==current&&eligible(p,picked)&&fit(p,closestZone(slots[picked],slots[picked].role))>=0).map(p=>new Option((xi.includes(p)?'Völlur':'Bekkur')+' · '+p.name+' · '+p.role+' '+p.q,p.playerKey)));
 el('switchPlayer').disabled=active;
 const details=rows=>rows.map(([label,value])=>'<dt>'+label+'</dt><dd>'+value+'</dd>').join('');
 const pos={M:'Markvörður',V:'Varnarmaður',T:'Miðjumaður',S:'Sóknarmaður'};
 el('deskCrest').innerHTML=badge(s.club);el('deskLeague').textContent=tiers(s.land)[s.div-1]+' · '+s.land;
 el('slotName').textContent='Skipta við leikmann';
 el('deskPlayer').innerHTML='<div class="person">'+portrait(current)+'<div><strong>'+current.name+'</strong><small>'+pos[current.role]+' · '+current.age+' ára</small></div></div>';
 el('deskAttributes').innerHTML=details([['Aðalstaða / aukastaða',specialties(current).join(' / ')],['Styrkur',current.q+'/100'],['Verðmat',cashText(price(current))],['Laun á leik',cashText(wage(current))]]);
 el('deskStats').innerHTML=details([['Deildarsæti',(order().indexOf(0)+1)+'.'],['Deildarstig',s.points[0]],['Styrkur byrjunarliðs',Math.round(elevenStrength())+'/100'],['Félagssjóður',cashText(s.cash)]]);
 const identity=profile(s.club);el('deskKits').innerHTML=[identity.home,identity.away,identity.third].map((k,i)=>'<span>'+shirt(k)+['Heima','Úti','Þriðji'][i]+'</span>').join('');
 const foe=teams[pairs()[0][1]];el('deskOpponent').innerHTML=badge(foe)+' <strong>'+foe+'</strong> · '+(isHome()?'Heima':'Úti');
 el('matchLink').onclick=()=>frameSelect(3)
}
el('switchPlayer').onclick=()=>{
 if(active)return;const key=el('replacement').value,index=s.xi.indexOf(key);
 if(!s.team.some(p=>p.playerKey===key))return;
 if(index>=0)s.xi[index]=s.xi[picked];s.xi[picked]=key;save();render()
};
el('shape').onchange=()=>{if(!active){if(el('shape').value==='custom')return;delete s.positions;s.formation=el('shape').value;bestXI();save();render();draw()}};
for(const id of ['stylePick','plan'])el(id).onchange=()=>{s.tactic=el(id).value;el('plan').value=el('stylePick').value=s.tactic;save()};
