// Aðrir stjórar (skáldaðir), rígur milli félaga og blaðamannafundir fyrir leiki.
(function(G){
'use strict';
const S=()=>G.S,is=()=>G.lang==='is',L=o=>(is()?G.pair(o.is,o.en):G.pair(o.en,o.is));
function hash(str){let h=2166136261;for(const ch of String(str))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0}
const fill=(s,v)=>G.isFix(G.fill(s,v));
const pick=a=>G.pickNew(a);

// skáldaður stjóri hvers tölvuliðs (fast út frá nafni félags)
const MOODS=['fiery','calm','arrogant','joker'];
G.bossOf=club=>{
 if(club._boss)return club._boss;const c=G.country(club.country),h=hash(club.name+'|boss'),F=c.first.split(' '),Ln=c.last.split(' ');
 club._boss={n:F[h%F.length]+' '+Ln[(h>>>8)%Ln.length],mood:MOODS[(h>>>16)%4]};return club._boss;
};
// grannaslagir: hópar félaga sem eiga í ríg (hlutar af nöfnum)
const DERBIES=[['Manchester City','Manchester United'],['Liverpool','Everton'],['Arsenal','Tottenham'],['Chelsea','Tottenham','Arsenal'],['Newcastle','Sunderland'],['Aston Villa','Birmingham'],['Sheffield United','Sheffield Wednesday'],['Nottingham','Derby'],['Bristol City','Bristol Rovers'],['Leeds','Manchester United'],
 ['Real Madrid','Atlético'],['Barcelona','Espanyol'],['Real Madrid','Barcelona'],['Sevilla','Betis'],['Athletic','Real Sociedad'],['Valencia','Levante'],
 ['Bayern','Dortmund'],['Dortmund','Schalke'],['Hamburg','St. Pauli'],['Köln','Gladbach'],['Union Berlin','Hertha'],
 ['Paris','Marseille'],['Lyon','Saint-Étienne'],['Lens','Lille'],['Nice','Monaco'],
 ['Inter','Milan'],['Roma','Lazio'],['Juventus','Torino'],['Genoa','Sampdoria'],['Napoli','Roma'],
 ['Rosenborg','Molde'],['Brann','Viking'],['Vålerenga','Lillestrøm'],['AIK','Djurgården','Hammarby'],['Malmö','Helsingborg'],['IFK Göteborg','Häcken'],
 ['København','Brøndby'],['Midtjylland','Viborg'],['AGF','Aalborg'],
 ['KR','Valur','Fram','Víkingur R.','Fylkir','Þróttur R.','ÍR','Leiknir R.'],['FH','Haukar'],['Breiðablik','HK'],['KA','Þór'],['ÍA','Kári'],['Keflavík','Njarðvík','Grindavík']];
const memb=(name,part)=>name===part||name.startsWith(part+' ')||name.endsWith(' '+part)||name.includes(part)&&part.length>5;
G.isRival=(a,b)=>{
 const s=S(),A=s.clubs[a],B=s.clubs[b];if(!A||!B||A.country!==B.country)return false;
 return DERBIES.some(gr=>{const ia=gr.findIndex(p=>memb(A.name,p)),ib=gr.findIndex(p=>memb(B.name,p));return ia>=0&&ib>=0&&ia!==ib});
};
G.rivalsOf=id=>{const s=S(),c=s.clubs[id];return s.clubs.filter(x=>x.id!==id&&x.country===c.country&&G.isRival(id,x.id)).map(x=>x.id)};

// ---- blaðamannafundur fyrir leik ----
const Q=[
 {is:'{boss}, stjóri {opp}, segir að lið þitt eigi „ekki séns“. Hverju svarar þú?',en:'{boss}, the {opp} manager, says your team has "no chance". Your response?'},
 {is:'Það er mikið undir í leiknum gegn {opp}. Hvernig metur þú andstæðinginn?',en:'There is a lot riding on the game against {opp}. How do you rate them?'},
 {is:'{boss} hefur sagt að leikkerfið þitt sé „gamaldags“. Viltu tjá þig?',en:'{boss} has called your tactics "old-fashioned". Any comment?'},
 {is:'Stuðningsmenn mótherjanna ({opp}) segjast hlakka til að sjá þig tapa. Hvað segir þú við þá?',en:'{opp} fans say they cannot wait to see you lose. What do you say to them?'}
];
const ANS={
 dig:[{b:1,is:'„Hann ætti að einbeita sér að sínu liði. Það er nóg að gera þar.“',en:'"He should focus on his own team. There is plenty to fix there."'},{b:1,is:'„Ég hef aldrei heyrt um hann fyrr en í dag.“',en:'"I had never heard of him until today."'},{is:'„Þeir mega hlakka til. Við hlökkum meira til.“',en:'"They can look forward to it. We are looking forward to it more."'},{is:'„Við sjáum hver hlær í leikslok.“',en:'"We will see who is laughing at the final whistle."'}],
 praise:[{is:'„Þeir eru vel þjálfaðir og verða erfiðir. Við berum virðingu fyrir þeim.“',en:'"They are well coached and will be tough. We respect them."'},{is:'„Frábært lið. Við þurfum okkar besta dag.“',en:'"A great side. We will need our best day."'}],
 calm:[{is:'„Ég tjái mig ekki um aðra. Við hugsum bara um okkur sjálfa.“',en:'"I do not comment on others. We only think about ourselves."'},{is:'„Næsta spurning, takk.“',en:'"Next question, please."'}]
};
const REPLY={
 dig:{fiery:{is:'{boss} brjálaðist þegar hann heyrði ummælin: „Hann skal fá að kenna á því á vellinum!“',en:'{boss} exploded when he heard the comments: "He will pay for that on the pitch!"'},
  calm:{is:'{boss} brosti bara: „Ég læt liðið mitt svara fyrir mig.“',en:'{boss} just smiled: "I will let my team do the talking."'},
  arrogant:{is:'{boss} svaraði: „Ég hef unnið meira en hann mun nokkurn tíma vinna. Næsta.“',en:'{boss} replied: "I have won more than he ever will. Next."'},
  joker:{is:'{boss} sendi þér blómvönd með kortinu „Láttu þér batna“.',en:'{boss} sent you a bouquet with a card saying "Get well soon".'}},
 praise:{is:'{boss} þakkaði fyrir hlý orð: „Það verður gaman að mætast.“',en:'{boss} thanked you for the kind words: "It will be a good game."'},
 win:{fiery:{is:'{boss} neitaði að taka í höndina á þér eftir leik og sparkaði í vatnsflösku.',en:'{boss} refused to shake your hand after the game and kicked a water bottle.'},calm:{is:'{boss} óskaði þér til hamingju: „Þeir voru betri í dag.“',en:'{boss} congratulated you: "They were better today."'},arrogant:{is:'{boss} kenndi dómaranum, vindinum og grasinu um tapið.',en:'{boss} blamed the referee, the wind and the grass for the defeat.'},joker:{is:'{boss} sagðist hafa tapað viljandi „til að gefa ykkur sjálfstraust“.',en:'{boss} claimed he lost on purpose "to give you some confidence".'}},
 loss:{fiery:{is:'{boss} fagnaði sigrinum með því að hlaupa að varamannaskýlinu þínu og öskra.',en:'{boss} celebrated by running to your dugout and screaming.'},calm:{is:'{boss} var hógvær: „Góður sigur, en þeir eru gott lið.“',en:'{boss} was modest: "A good win, but they are a good side."'},arrogant:{is:'{boss} eftir leik: „Ég sagði ykkur það. Ég hef alltaf rétt fyrir mér.“',en:'{boss} after the game: "I told you so. I am always right."'},joker:{is:'{boss} bauð þér upp á pylsu eftir leik „til að hugga þig“.',en:'{boss} offered you a hot dog after the game "to cheer you up".'}}
};
G.pressFor=f=>{if(f&&f.fr)return null; // enginn blaðamannafundur fyrir æfingaleiki

 const s=S();if(s.net||f.pc)return null;const oppId=f.h===s.user?f.a:f.h,opp=s.clubs[oppId],boss=G.bossOf(opp);
 const h=hash(f.d+'|'+oppId);const q=Q[h%Q.length];
 return {opp,boss,q:fill(L(q),{boss:boss.n,opp:opp.name}),qb:/\{boss\}/.test(q.en),rival:G.isRival(f.h,f.a)};
};
G.pressAnswer=(f,kind,item)=>{
 const s=S(),pc=G.pressFor(f);if(!pc)return '';f.pc=kind;
 const said=L(item||pick(ANS[kind].filter(a=>pc.qb||!a.b)));s.heat=s.heat||{};
 if(kind==='dig'){s.heat[pc.opp.id]=(s.heat[pc.opp.id]||0)+2;for(const p of G.squad(s.user))p.morale=Math.min(100,(p.morale||70)+3);f.pcBoost=1.012;f.pcOpp=1.012;f.pcDig=1} // mótherjinn fær líka eldmóð, og tap á eftir kostar
 if(kind==='praise'){for(const p of G.squad(s.user))p.morale=Math.min(100,(p.morale||70)+1)}
 const v={boss:pc.boss.n,opp:pc.opp.name};
 if(G.media){
  G.media({kind:'news',pic:'press',outlet:(is()?G.pair('Blaðamannafundur','Press conference'):G.pair('Press conference','Blaðamannafundur')),author:s.manager.name||'',role:is()?'stjóri':'manager',title:(is()?G.pair(`Fyrir leikinn gegn ${pc.opp.name}`,`Ahead of ${pc.opp.name}`):G.pair(`Ahead of ${pc.opp.name}`,`Fyrir leikinn gegn ${pc.opp.name}`)),body:said});
  if(kind!=='calm'){const r=kind==='dig'?REPLY.dig[pc.boss.mood]:REPLY.praise;G.media({kind:'news',pic:'press',outlet:(is()?G.pair('Hliðarlínan','The Touchline'):G.pair('The Touchline','Hliðarlínan')),author:pc.boss.n,role:(is()?'stjóri ':'manager, ')+pc.opp.name,title:(is()?G.pair(`${pc.boss.n} svarar`,`${pc.boss.n} responds`):G.pair(`${pc.boss.n} responds`,`${pc.boss.n} svarar`)),body:fill(L(r),v)})}
 }
 return said;
};
// eftir leik gegn liði sem þú skaust á eða í grannaslag
G.rivalAfterMatch=(f,m)=>{
 const s=S(),u=f.h===s.user?0:1,oppId=u?f.h:f.a,opp=s.clubs[oppId];if(!opp||s.net)return;
 const rival=G.isRival(f.h,f.a),heat=(s.heat||{})[oppId]||0;if(!rival&&f.pc!=='dig'&&heat<3)return;
 const [a,b]=m.score,my=u?b:a,th=u?a:b;if(my===th&&!rival)return;
 const boss=G.bossOf(opp),r=my>th?REPLY.win[boss.mood]:my<th?REPLY.loss[boss.mood]:null;
 if(r&&G.media)G.media({kind:'news',pic:my>th?'celebrate':'sad',outlet:(is()?G.pair('Hliðarlínan','The Touchline'):G.pair('The Touchline','Hliðarlínan')),author:(is()?G.pair('Fréttastofa','Newsdesk'):G.pair('Newsdesk','Fréttastofa')),role:'',title:rival?(is()?(my>th?`Grannaslagurinn er ykkar!`:`Tap í grannaslagnum`):(my>th?'Derby day glory!':'Derby day defeat')):((is()?G.pair(`${boss.n} eftir leik`,`${boss.n} after the game`):G.pair(`${boss.n} after the game`,`${boss.n} eftir leik`))),body:fill(L(r),{boss:boss.n,opp:opp.name})});
 if(rival&&my>th)for(const p of G.squad(s.user))p.morale=Math.min(100,(p.morale||70)+4);
 if(rival){const c=s.clubs[s.user];c.conf=G.clamp((c.conf||50)+(my>th?3:my<th?-3:0),0,100)}
};
const DIGS=[{is:'{boss}, stjóri {opp}, segir í viðtali að þú „kunnir ekki að stilla upp liði í tölvuleik“.',en:'{boss}, the {opp} manager, said in an interview that you "could not pick a team on a video game".'},
 {is:'{boss} segir að {opp} sé „stóra liðið í bænum“ og að þið séuð „bara litli bróðir“.',en:'{boss} says {opp} are "the big club in town" and you are "just the little brother".'},
 {is:'{boss} hló þegar hann var spurður um þig: „Hver?“',en:'{boss} laughed when asked about you: "Who?"'},
 {is:'{boss} hefur hengt upp mynd af þér í klefanum hjá {opp} „til að kveikja í mönnum“.',en:'{boss} has put a photo of you up in the {opp} dressing room "for motivation".'}];
G.rivalWeekly=()=>{
 const s=S();if(s.net||s.user<0||G.rand()>.07)return;const r=G.rivalsOf(s.user);if(!r.length)return;
 const opp=s.clubs[r[Math.floor(G.rand()*r.length)]],boss=G.bossOf(opp);
 if(G.media)G.media({kind:'gossip',pic:'press',outlet:(is()?G.pair('Hliðarlínan','The Touchline'):G.pair('The Touchline','Hliðarlínan')),author:boss.n,role:(is()?'stjóri ':'manager, ')+opp.name,title:(is()?G.pair(`${boss.n} skýtur á þig`,`${boss.n} takes a swipe`):G.pair(`${boss.n} takes a swipe`,`${boss.n} skýtur á þig`)),body:fill(L(pick(DIGS)),{boss:boss.n,opp:opp.name})});
 s.heat=s.heat||{};s.heat[opp.id]=(s.heat[opp.id]||0)+1;
};
})(globalThis.G);
