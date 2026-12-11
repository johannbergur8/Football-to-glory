// Hand-set references use broad sporting and financial tiers in game units.
const references={
 'Mersey Docks':['Liverpool','red','plain',89,1140],
 'Manchester Irons':['Manchester United','red','plain',82,950],
 'North London Archers':['Arsenal','red','sleeves',90,1070],
 'West London Royals':['Chelsea','blue','plain',85,1010],
 'Tyneside Forge':['Newcastle','black','stripes',83,810],
 'Birmingham Lions':['Aston Villa','claret','sleeves',82,680],
 'Madrid del Prado':['Real Madrid','white','plain',93,1500],
 'Barcelona Marina':['Barcelona','navy','stripes',91,1080],
 'Bilbao Forja':['Athletic Club','red','stripes',80,480],
 'Sevilla Azahar':['Sevilla','white','plain',73,410],
 'Valencia Turia':['Valencia','white','plain',74,380],
 'Villarreal Naranja':['Villarreal','yellow','plain',80,470],
 'München Wappen':['Bayern München','red','plain',91,1180],
 'Bremen Wappen':['Werder Bremen','green','plain',74,340],
 'Paris Étoile':['Paris Saint-Germain','navy','band',92,1160],
 'Lyon Étoile':['Lyon','white','band',77,425],
 'Torino Aurora':['Juventus','black','stripes',84,770],
 'Milano Aurora':['AC Milan','red','darkstripes',84,760],
 'Roma Aurora':['Roma','claret','plain',82,570],
 'Napoli Aurora':['Napoli','sky','plain',85,660],
 'Vesturbæjarvíkingar':['KR','black','stripes',56,138],
 'Hlíðarendi 11':['Valur','red','plain',61,183],
 'Akureyrarblik':['KA','yellow','plain',54,123],
 'Kópavogsöldur':['Breiðablik','green','plain',62,190],
 'Hafnarfjarðarhamrar':['FH','white','plain',56,145],
 'Árbæjarfálkar':['Fylkir','orange','plain',49,99]
};
const inks={red:'#c61f39',blue:'#1554b4',navy:'#182d59',black:'#21242b',white:'#f6f4eb',yellow:'#f8d137',sky:'#74c6eb',green:'#16814f',claret:'#782b43',orange:'#fa792b'};
const colorKeys=Object.keys(inks),patterns=['plain','stripes','band','sleeves'];
const profiles=new Map();
function profile(name){
 if(profiles.has(name)){const p=profiles.get(name);if(name===s.club&&s.skin?.shirt)return {...p,home:{...p.home,main:'#b86438'}};return p}
 let hash=0;for(const ch of name)hash=(Math.imul(hash,31)+ch.charCodeAt(0))>>>0;
 let land=safeLand(name),tier=clubs[land].findIndex(row=>row.includes(name))+1||3;
 const ref=references[name],base={England:77,Spánn:76,Ítalía:75,Þýskaland:75,Frakkland:72,Ísland:51}[land];
 const rating=ref?.[3]??(base-(tier-1)*8+hash%11-5);
 const cash=ref?.[4]??Math.round(55+Math.pow((rating-25)/10,2)*(7+(hash>>>8)%8));
 const primary=inks[ref?.[1]??colorKeys[hash%colorKeys.length]];
 let accent=primary===inks.white?inks.navy:inks.white;
 if(name==='Barcelona Marina'||name==='Paris Étoile')accent=inks.red;
 if(name==='Birmingham Lions')accent=inks.sky;
 if(ref?.[2]==='darkstripes')accent=inks.black;
 const p={rating,cash,hash,ref:ref?.[0],home:{main:primary,trim:accent,pattern:ref?.[2]??patterns[(hash>>>6)%4]},away:{main:primary===inks.white?inks.navy:inks.white,trim:primary,pattern:'band'},third:{main:primary===inks.yellow?inks.sky:inks.yellow,trim:inks.black,pattern:'sleeves'}};
 profiles.set(name,p);return p
}
function safeLand(name){return Object.keys(clubs).find(k=>clubs[k].some(row=>row.includes(name)))||(/ del Parque$/.test(name)?'Spánn':/ (Collina|Levante)$/.test(name)?'Ítalía':(s.land||'England'))}
function shirt(k){
 const outline='M17 7 24 4Q29 10 34 4L41 7 51 17 44 25 38 20 38 47 20 47 20 20 14 25 7 17Z';
 const stripe=k.pattern.includes('stripes')?'M24 8v38m9-38v38':k.pattern==='band'?'M28 9v37':k.pattern==='sleeves'?'M9 21l10-13m20 0 10 13':'M23 6q6 7 12 0';
 return '<svg width="54" height="50" viewBox="0 0 58 52" aria-hidden="true"><path d="'+outline+'" fill="'+k.main+'" stroke="#899a91"/><path d="'+stripe+'" fill="none" stroke="'+k.trim+'" stroke-width="4"/></svg>'
}
function badge(name){
 if(name==='Elliðaárdalur')return '<svg viewBox="0 0 32 36" aria-hidden="true"><path d="M16 1 31 6v10c0 8-6 15-15 19C7 31 1 24 1 16V6Z" fill="#be123c"/><text x="16" y="23" text-anchor="middle" fill="white" font-size="16" font-weight="700">E</text></svg>';
 const p=profile(name),initials=name.split(' ').map(n=>n[0]).slice(0,2).join(''),shape=['M3 4h26v15q-4 9-13 12Q5 27 3 19Z','M16 1 30 9v14l-14 9L2 23V9Z','M16 1a15 15 0 1 0 .1 0Z'][p.hash%3];
 return '<svg width="29" height="32" viewBox="0 0 32 34" aria-hidden="true"><path d="'+shape+'" fill="'+p.home.main+'" stroke="'+(name===s.club&&s.skin?.badge?'#ffc433':'#acb9ae')+'" stroke-width="3"/><path d="M6 22h20" stroke="'+p.home.trim+'" stroke-width="3"/><text x="16" y="17" text-anchor="middle" font-family="system-ui" font-size="10" font-weight="bold" stroke="#17201d" stroke-width="2" paint-order="stroke" fill="white">'+initials+'</text></svg>'
}
function kitDistance(x,y){
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 return rgb(x).reduce((sum,c,i)=>sum+(c-rgb(y)[i])**2,0)
}
function kits(a,b,home){
 const host=profile(home?a:b),guest=profile(home?b:a);
 const choices=[guest.away,guest.home,guest.third];
 const visitor=choices.find(k=>kitDistance(host.home.main,k.main)>18000)||choices.sort((x,y)=>kitDistance(host.home.main,y.main)-kitDistance(host.home.main,x.main))[0];
 return home?[host.home,visitor]:[visitor,host.home]
}
function kitDisplay(name){const p=profile(name);return '<strong>'+badge(name)+' '+name+'</strong><div class="kitrow">'+[p.home,p.away,p.third].map((k,i)=>'<span>'+shirt(k)+['Heima','Úti','Þriðji'][i]+'</span>').join('')+'</div><small>'+(p.ref?'Fyrirmynd · '+p.ref:'Skáldað félag')+' · Styrkur '+p.rating+'/100</small>'}
