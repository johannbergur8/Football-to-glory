// Lönd, deildir (skálduð nöfn), tímabil, félagaskiptagluggar og nafnabankar.
(function(G){
'use strict';
// m/d dagsetningar. Tímabil sem fer yfir áramót: start árið Y, end árið Y+1.
// Gluggar 2026 samkvæmt FIFA-dagatali (enska 15/6–1/9, Ítalía 29/6, aðrar 1/7; vetur 1/1–2/2).
// Ísland: undirbúningsgluggi feb–apr (áætlað) og tveggja vikna sumargluggi í júlí.
G.COUNTRIES=[
 {id:'eng',name:'England',flag:'🏴',strength:1,season:{start:[8,16],end:[5,24],cross:true},
  windows:[{open:[6,15],close:[9,1],name:'Summer'},{open:[1,1],close:[2,2],name:'Winter'}],
  tiers:[{name:'Premier Division',teams:20},{name:'First Division',teams:24},{name:'Second Division',teams:24}],
  first:'Aaron Adam Alfie Archie Ben Callum Charlie Connor Dan Dylan Ellis Ethan Finley George Harry Harvey Isaac Jack Jacob Jake James Joe Jordan Kieran Leo Lewis Liam Luke Mason Max Nathan Oliver Owen Reece Ryan Sam Theo Tom Tyler Zak',
  last:'Adams Allen Baker Barnes Bennett Brooks Carter Clarke Cole Cooper Davies Dawson Edwards Ellis Evans Fletcher Ford Grant Green Hall Harris Hughes Hunt Jackson James Keane Kelly King Lewis Mason Mills Morris Palmer Parker Price Reeves Robinson Shaw Stone Taylor Turner Walker Ward Webb White Wood Wright Young',
  place:['Ash','Black','Bramble','Bright','Cold','Elm','Fair','Glen','Hart','Haw','Iron','King','Lark','Mill','North','Oak','Red','Stone','Thorn','West','Wolf','Raven','Ember','Fern','Gull','Wren','Marl','Holly'],
  suffix:['brook','field','haven','mere','ford','gate','wick','holm','moor','stead','combe','dale','well','bury','wood','ley'],
  type:['Town','City','United','Athletic','Rovers','Wanderers','Albion','County','FC']},
 {id:'esp',name:'Spain',flag:'🇪🇸',strength:.97,season:{start:[8,17],end:[5,24],cross:true},
  windows:[{open:[7,1],close:[9,1],name:'Summer'},{open:[1,2],close:[2,2],name:'Winter'}],
  tiers:[{name:'Liga Primera',teams:20},{name:'Liga Segunda',teams:22},{name:'Liga Tercera',teams:20}],
  first:'Adrián Alejandro Álvaro Andrés Ángel Carlos Daniel David Diego Eric Fernando Gonzalo Hugo Iker Iván Javier Jorge José Juan Lucas Manuel Marc Mario Martín Miguel Nicolás Óscar Pablo Pedro Raúl Rubén Samuel Sergio Unai Víctor',
  last:'Alonso Álvarez Blanco Castro Cruz Delgado Díaz Domínguez Fernández Flores García Gil Gómez González Gutiérrez Hernández Iglesias Jiménez López Marín Martín Medina Molina Morales Moreno Muñoz Navarro Núñez Ortega Ortiz Pérez Ramírez Ramos Romero Rubio Ruiz Sánchez Santos Serrano Suárez Torres Vázquez',
  place:['Alto','Bello','Campo','Costa','Cruz','Fuente','Lago','Llano','Mar','Monte','Peña','Prado','Río','Roca','Sierra','Sol','Torre','Valle','Vega','Viento'],
  suffix:['claro','dorado','fuerte','grande','hermoso','largo','nuevo','real','rojo','sereno','verde','viejo'],
  type:['CF','CD','UD','Atlético','Deportivo','Real','SD','Club']},
 {id:'ger',name:'Germany',flag:'🇩🇪',strength:.96,season:{start:[8,22],end:[5,16],cross:true},
  windows:[{open:[7,1],close:[9,1],name:'Summer'},{open:[1,1],close:[2,2],name:'Winter'}],
  tiers:[{name:'Erste Liga',teams:18},{name:'Zweite Liga',teams:18},{name:'Dritte Liga',teams:20}],
  first:'Alexander Ben Christian Daniel David Elias Felix Finn Florian Jan Jonas Julian Kai Kevin Leon Luca Lukas Marco Max Maximilian Moritz Niklas Noah Paul Philipp Robin Sebastian Simon Tim Tobias Yannick',
  last:'Bauer Becker Braun Fischer Frank Friedrich Hahn Hartmann Hoffmann Keller Klein Koch Krause Krüger Lange Lehmann Meyer Müller Neumann Peters Richter Schäfer Schmidt Schmitz Schneider Scholz Schröder Schulz Schwarz Wagner Weber Werner Wolf Zimmermann',
  place:['Adler','Berg','Birken','Burg','Eichen','Falken','Feld','Fichten','Hagen','Heide','Hoch','Linden','Mühl','Nord','Rosen','Stein','Sonnen','Tannen','Wald','Weiden'],
  suffix:['bach','berg','burg','dorf','feld','hausen','heim','hof','stadt','tal'],
  type:['SV','FC','VfB','TSV','SC','Eintracht','Borussia','Union']},
 {id:'fra',name:'France',flag:'🇫🇷',strength:.94,season:{start:[8,16],end:[5,16],cross:true},
  windows:[{open:[7,1],close:[9,1],name:'Summer'},{open:[1,1],close:[2,2],name:'Winter'}],
  tiers:[{name:'Division Une',teams:18},{name:'Division Deux',teams:18},{name:'National',teams:18}],
  first:'Adrien Alexandre Antoine Arthur Baptiste Bastien Benjamin Clément Corentin Damien Enzo Florian Hugo Jules Julien Kylian Léo Lucas Malik Mathis Maxime Nathan Nicolas Noah Paul Pierre Quentin Raphaël Romain Samuel Théo Thomas Yanis',
  last:'André Bernard Bertrand Bonnet Boyer Chevalier Clément David Dubois Dumont Dupont Durand Faure Fontaine Fournier Garnier Gauthier Girard Lambert Laurent Leroy Martin Mercier Michel Moreau Morel Petit Richard Robert Roux Simon Thomas Vincent',
  place:['Beau','Belle','Clair','Font','Grand','Haut','Lac','Mont','Pont','Pré','Roche','Saint-Clair','Val','Ville'],
  suffix:['bois','champ','fleur','fort','lieu','mer','mont','ronce','roche','val','vert','vigne'],
  type:['FC','AS','Olympique','Stade','SC','Racing','US','Sporting']},
 {id:'ita',name:'Italy',flag:'🇮🇹',strength:.95,season:{start:[8,23],end:[5,24],cross:true},
  windows:[{open:[6,29],close:[9,1],name:'Summer'},{open:[1,2],close:[2,2],name:'Winter'}],
  tiers:[{name:'Serie Prima',teams:20},{name:'Serie Seconda',teams:20},{name:'Serie Terza',teams:20}],
  first:'Alessandro Andrea Antonio Christian Daniele Davide Edoardo Emanuele Federico Filippo Francesco Gabriele Giacomo Giorgio Giovanni Leonardo Lorenzo Luca Manuel Marco Matteo Mattia Michele Nicolò Paolo Pietro Riccardo Simone Stefano Tommaso',
  last:'Barbieri Bianchi Bruno Caruso Colombo Conte Costa De\u00a0Luca Esposito Fabbri Ferrari Ferri Fontana Galli Gallo Giordano Greco Leone Lombardi Mancini Marino Mariani Martini Monti Moretti Pellegrini Ricci Rinaldi Rizzo Romano Rossi Russo Santoro Sala Serra Vitale',
  place:['Acqua','Alba','Borgo','Castel','Colle','Fonte','Lago','Monte','Ponte','Porto','Prato','Rocca','San','Torre','Valle','Villa'],
  suffix:['azzurra','bella','chiara','d’oro','fiorita','franca','grande','nova','rossa','serena','verde','vecchia'],
  type:['AC','US','Calcio','Sporting','Virtus','Atletico','FC','Juventina']},
 {id:'nor',name:'Norway',flag:'',strength:.7,season:{start:[3,14],end:[12,6],cross:false},
  windows:[{open:[1,30],close:[3,31],name:'Winter'},{open:[7,14],close:[9,2],name:'Summer'}],
  tiers:[{name:'Eliteligaen',teams:16},{name:'Førstedivisjon',teams:16}],
  first:'Anders Andreas Aksel Daniel Eirik Emil Erik Even Fredrik Håkon Henrik Isak Jakob Johannes Jonas Kristian Lars Magnus Markus Martin Mathias Ole Petter Sander Simen Sindre Stian Thomas Tobias Vegard',
  last:'Andersen Bakke Berg Dahl Eriksen Hagen Halvorsen Hansen Haugen Holm Jakobsen Johansen Karlsen Larsen Lie Lund Moen Nilsen Olsen Pedersen Solberg Strand Sæther Tangen Vik',
  place:['Fjell','Fjord','Lyng','Nord','Sol','Stav','Vest','Øst','Berg','Dal','Elv','Skog','Vik','Holm','Strand'],
  suffix:['by','dal','heim','land','nes','sund','vik','berg','stad','vang'],
  type:['IL','FK','SK','BK','IF']},
 {id:'swe',name:'Sweden',flag:'',strength:.69,season:{start:[3,29],end:[11,8],cross:false},
  windows:[{open:[1,29],close:[3,25],name:'Winter'},{open:[7,7],close:[8,31],name:'Summer'}],
  tiers:[{name:'Toppserien',teams:16},{name:'Andraserien',teams:16}],
  first:'Adam Albin Alexander Anton Axel Carl David Elias Emil Erik Filip Gustav Hampus Hugo Isak Jesper Jonathan Linus Lucas Ludvig Max Melker Noah Oliver Oscar Rasmus Simon Viktor William',
  last:'Andersson Berg Bergström Eriksson Forsberg Gustafsson Hansson Holm Jakobsson Johansson Karlsson Larsson Lindberg Lindgren Lindqvist Lund Magnusson Nilsson Nyström Olsson Persson Sandberg Svensson Wikström',
  place:['Ek','Gran','Hav','Lind','Lunda','Norr','Sjö','Sten','Strand','Söder','Väster','Älv','Björk','Al'],
  suffix:['by','berg','holm','näs','vik','sund','dal','köping','hamn','ö'],
  type:['IF','IK','BK','FF','AIK']},
 {id:'den',name:'Denmark',flag:'',strength:.73,season:{start:[7,18],end:[5,25],cross:true},
  windows:[{open:[6,15],close:[9,2],name:'Summer'},{open:[1,1],close:[2,2],name:'Winter'}],
  tiers:[{name:'Superdivisionen',teams:12},{name:'Første Division',teams:12}],
  first:'Anders Christian Emil Frederik Jakob Jonas Kasper Lucas Magnus Mads Malthe Mathias Mikkel Nikolaj Oliver Rasmus Simon Sebastian Tobias Victor William',
  last:'Andersen Christensen Hansen Jensen Jørgensen Kristensen Larsen Madsen Mortensen Nielsen Olsen Pedersen Poulsen Rasmussen Sørensen Thomsen',
  place:['Ager','Bro','Fjor','Hav','Lyng','Mark','Nord','Strand','Sø','Vest','Øster','Holm'],
  suffix:['by','bæk','borg','havn','lev','rup','sted','skov','vig'],
  type:['BK','IF','FC','B']},
 {id:'isl',name:'Iceland',flag:'🇮🇸',strength:.56,season:{start:[4,10],end:[10,24],cross:false},
  windows:[{open:[2,4],close:[4,28],name:'Preseason'},{open:[7,17],close:[7,31],name:'Summer'}],
  // Raunveruleg íslensk lið 2026, raðað eftir styrk í upphafi leiks (sterkast fyrst). [nafn, skammstöfun, aðallitur, aukalitur]
  tiers:[{name:'Besta deild',teams:12,clubs:[['Víkingur R.','VÍK','#b91c1c','#111827'],['KR','KR','#111827','#ffffff'],['Valur','VAL','#dc2626','#ffffff'],['Fram','FRA','#1e40af','#ffffff'],['Breiðablik','BRE','#15803d','#ffffff'],['Stjarnan','STJ','#1d4ed8','#ffffff'],['ÍA','ÍA','#facc15','#111827'],['Keflavík','KEF','#1e3a8a','#ffffff'],['KA','KA','#fbbf24','#1e3a8a'],['FH','FH','#f8fafc','#111827'],['Þór Ak.','ÞÓR','#e2e8f0','#b91c1c'],['ÍBV','ÍBV','#f1f5f9','#1e3a8a']]},
   {name:'Lengjudeild',teams:12,clubs:[['Fylkir','FYL','#f97316','#111827'],['HK','HK','#dc2626','#ffffff'],['Þróttur R.','ÞRÓ','#dc2626','#f8fafc'],['Njarðvík','NJA','#166534','#ffffff'],['Afturelding','AFT','#dc2626','#111827'],['Vestri','VES','#1d4ed8','#ffffff'],['Grindavík','GRI','#facc15','#1e3a8a'],['Leiknir R.','LEI','#1e3a8a','#ffffff'],['ÍR','ÍR','#f8fafc','#1e3a8a'],['Völsungur','VÖL','#166534','#ffffff'],['Grótta','GRÓ','#1e3a8a','#facc15'],['Ægir','ÆGI','#0891b2','#ffffff']]},
   {name:'2. deild',teams:12,clubs:[['Selfoss','SEL','#7f1d1d','#ffffff'],['Fjölnir','FJÖ','#facc15','#1e3a8a'],['Haukar','HAU','#dc2626','#ffffff'],['Þróttur V.','ÞRV','#1d4ed8','#ffffff'],['Dalvík/Reynir','DAL','#1e3a8a','#facc15'],['Víkingur Ó.','VÍÓ','#1d4ed8','#f8fafc'],['KFA','KFA','#0f172a','#facc15'],['Kormákur/Hvöt','KOR','#dc2626','#111827'],['Kári','KÁR','#facc15','#111827'],['KFG','KFG','#1d4ed8','#facc15'],['Magni','MAG','#f97316','#111827'],['Hvíti riddarinn','HVÍ','#f8fafc','#111827']]}],
  first:'Aron Arnar Atli Birkir Bjarki Dagur Daníel Einar Elías Emil Freyr Gabríel Guðmundur Gunnar Haukur Hilmar Ívar Jóhann Jón Jökull Kári Kristján Magnús Már Nói Óli Orri Pétur Rúnar Sindri Snorri Stefán Sverrir Tómas Viktor',
  last:'Arnarsson Ágústsson Birgisson Björnsson Davíðsson Einarsson Eiríksson Finnsson Friðriksson Guðmundsson Gunnarsson Hafsteinsson Halldórsson Haraldsson Helgason Ingason Jóhannsson Jónsson Karlsson Kristjánsson Magnússon Ólafsson Pálsson Pétursson Ragnarsson Sigurðsson Stefánsson Sveinsson Þórsson Þorsteinsson',
  place:['Elliðaár','Reykja','Hafnar','Kópa','Mosfells','Selfoss','Akra','Borgar','Dala','Eyja','Fljóts','Héraðs','Ísafjarðar','Keflavíkur','Grafar','Breið','Seltjarnar','Húsavíkur','Vestur','Austur','Norður','Hvítár','Hekl','Snæ'],
  suffix:['dalur','fálkar','víkingar','bliki','ljón','tindar','höfn','vellir','bakkar','hraun','fjörður','ernir'],
  type:['']}
];
G.country=id=>G.COUNTRIES.find(c=>c.id===id)||{id,name:'Other',strength:.6,first:'Alex',last:'Smith',tiers:[],windows:[]};

// Fjárhagur eftir styrk deildar (evrur): tekjur af sjónvarpi á tímabili, laun, verðmæti
G.tierEconomy=(country,tier)=>{
 const c=G.country(country),k=c.strength**7*[1,.32,.12,.05,.025,.016][tier];
 return {tv:Math.round(9e7*k),ticket:Math.round(48*Math.max(.25,k**.35)),stadium:Math.round(42000*Math.max(.06,k**.55)*(tier>4?.3:1)),
  caMean:Math.round(30+49*Math.pow(c.strength*[1,.84,.7,.6,.52,.47][tier],1.6)),prize:Math.round(2.5e7*k)}
};
G.POSITIONS=['GK','DC','DL','DR','DM','MC','ML','MR','AM','ST'];
// stöðum í leikkerfi má breyta (t.d. DM -> AM); dýpt fylgir stöðunni
G.ROLE_OPTS={DM:['DM','MC','AM'],MC:['DM','MC','AM'],AM:['DM','MC','AM'],ST:['ST','AM']};
const ROLE_X={DM:.36,MC:.44,AM:.58,ST:.7};
G.shapeOf=club=>{const base=G.FORMATIONS[club.formation]||G.FORMATIONS['4-4-2'];const r=club.roles;if(!r||r.f!==club.formation)return base;
 return base.map((sl,i)=>{const o=r.o&&r.o[i];if(!o||o===sl[0])return sl;return [o,ROLE_X[o]??sl[1],sl[2]]})};
G.POS_GROUP={GK:'GK',DC:'DF',DL:'DF',DR:'DF',DM:'MF',MC:'MF',ML:'MF',MR:'MF',AM:'MF',ST:'FW'};
// Leikkerfi: [staða, x (0 eigin mark .. 1 mótherja), y (0..1 þvert)]
G.FORMATIONS={
 '4-4-2':[['GK',.03,.5],['DL',.22,.12],['DC',.18,.38],['DC',.18,.62],['DR',.22,.88],['ML',.45,.12],['MC',.42,.38],['MC',.42,.62],['MR',.45,.88],['ST',.68,.4],['ST',.68,.6]],
 '4-3-3':[['GK',.03,.5],['DL',.23,.12],['DC',.18,.38],['DC',.18,.62],['DR',.23,.88],['MC',.48,.32],['DM',.37,.5],['MC',.48,.68],['ML',.6,.17],['ST',.68,.5],['MR',.6,.83]],
 '4-2-3-1':[['GK',.03,.5],['DL',.22,.12],['DC',.18,.38],['DC',.18,.62],['DR',.22,.88],['DM',.36,.38],['DM',.36,.62],['ML',.56,.15],['AM',.56,.5],['MR',.56,.85],['ST',.72,.5]],
 '3-5-2':[['GK',.03,.5],['DC',.18,.25],['DC',.17,.5],['DC',.18,.75],['ML',.44,.08],['MC',.4,.33],['DM',.34,.5],['MC',.4,.67],['MR',.44,.92],['ST',.68,.4],['ST',.68,.6]],
 '5-3-2':[['GK',.03,.5],['DL',.35,.1],['DC',.18,.28],['DC',.16,.5],['DC',.18,.72],['DR',.35,.9],['MC',.47,.33],['MC',.4,.5],['MC',.47,.67],['ST',.67,.4],['ST',.67,.6]]
};
// Hvaða staða passar hvaða stöðu (1 = full, 0.85 nálægt)
// Hversu vel leikmaður nýtist í annarri stöðu en sinni aðalstöðu. Nálægar stöður á miðjunni (aftari miðja, miðja,
// framliggjandi miðja) eru nærri jafngóðar; kantar sín á milli og kantur/sókn eru líka nálægt.
// 4.07: mildara en áður (ábending spilara). Eiginleikarnir lækka einkunnina sjálfir þegar staðan hentar illa, svo frádrátturinn hér má vera minni.
const FIT={DM:{MC:.97,AM:.92,DC:.92},MC:{DM:.97,AM:.95,ML:.91,MR:.91,DC:.87},AM:{MC:.95,DM:.92,ST:.93,ML:.94,MR:.94},
 ML:{MR:.95,AM:.94,ST:.92,MC:.91,DL:.91},MR:{ML:.95,AM:.94,ST:.92,MC:.91,DR:.91},ST:{AM:.93,ML:.92,MR:.92},
 DC:{DM:.92,DL:.91,DR:.91,MC:.87},DL:{DR:.94,ML:.92,DC:.91,MR:.86,DM:.85},DR:{DL:.94,MR:.92,DC:.91,ML:.86,DM:.85}};
// Leikmaður getur átt margar stöður: pos er aðalstaðan og pos2 aukastöðurnar, sterkasta fyrst („MC/DM/AM“)
const P2={};
G.pos2s=p=>p.pos2?P2[p.pos2]||(P2[p.pos2]=p.pos2.split('/')):[];
const FC={};
G.posFit=(player,pos)=>{
 if(player.pos===pos)return 1;if(pos==='GK'||player.pos==='GK')return .2;
 const key=player.pos+(player.pos2||'')+'>'+pos;if(FC[key])return FC[key];
 let f=(FIT[player.pos]||{})[pos]||0;
 G.pos2s(player).forEach((q,i)=>{f=Math.max(f,q===pos?.96-.01*Math.min(i,3):((FIT[q]||{})[pos]||0)-.04)});
 return FC[key]=f>.5?f:G.POS_GROUP[player.pos]===G.POS_GROUP[pos]?.89:.75
};
})(globalThis.G=globalThis.G||{});
