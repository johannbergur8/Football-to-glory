// "Paparazzi"-myndir fyrir fréttir og slúður: teiknaðar SVG-senur með nafnlausum skuggamyndum,
// kornóttri filmu, flassi og tímastimpli. Engin andlit og engar raunverulegar persónur.
(G=>{
let seq=0;
const hash=s=>{let h=2166136261;for(const ch of String(s))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0};
function rng(seed){let x=seed||1;return()=>((x=Math.imul(x^x>>>15,2246822507)^Math.imul(x^x>>>13,3266489909),(x^=x>>>16)>>>0)/4294967296)}

// nafnlaus skuggamynd: x,y = fætur, h = hæð
function person(x,y,h,col='#0b0f19',opt={}){
 const w=h*.28,head=h*.11,arm=opt.armsUp?`<path d="M${x-w*.45} ${y-h*.72} L${x-w*.9} ${y-h*1.05} M${x+w*.45} ${y-h*.72} L${x+w*.9} ${y-h*1.05}" stroke="${col}" stroke-width="${h*.07}" stroke-linecap="round"/>`
  :opt.armOut?`<path d="M${x+w*.45} ${y-h*.72} L${x+w*1.1} ${y-h*.6}" stroke="${col}" stroke-width="${h*.07}" stroke-linecap="round"/>`:'';
 const rim=opt.rim?`<path d="M${x+w*.5} ${y-h*.78} Q${x+w*.62} ${y-h*.5} ${x+w*.42} ${y-h*.3}" stroke="${opt.rim}" stroke-width="${h*.018}" fill="none" opacity=".8"/>`:'';
 return `<g>${arm}<circle cx="${x}" cy="${y-h+head}" r="${head}" fill="${col}"/><path d="M${x-w*.5} ${y-h*.8} Q${x} ${y-h*.86} ${x+w*.5} ${y-h*.8} L${x+w*.42} ${y-h*.38} L${x+w*.3} ${y} L${x+w*.05} ${y} L${x} ${y-h*.3} L${x-w*.05} ${y} L${x-w*.3} ${y} L${x-w*.42} ${y-h*.38} Z" fill="${col}"/>${rim}</g>`
}
let CTX=null;
// þjálfarinn (avatarinn þinn) ef fréttin fjallar um þig, annars skuggamynd
const M=(x,y,h,pose,col,opt)=>CTX&&CTX.mgr&&G.S&&G.S.manager&&G.S.manager.avatar&&G.avatarFigure?G.avatarFigure(G.S.manager.avatar,x,y,h,pose):person(x,y,h,col,opt);
const SC={
 club:(r)=>`<rect width="320" height="200" fill="#120a24"/><rect x="40" y="30" width="240" height="120" fill="#1d1238"/><rect x="200" y="70" width="60" height="110" fill="#0d0719"/>
  <text x="160" y="62" font-family="Georgia,serif" font-size="26" font-weight="700" fill="#ff4fd8" text-anchor="middle" style="filter:drop-shadow(0 0 6px #ff4fd8)">KLÚBBURINN</text>
  ${[...Array(14)].map((_,i)=>`<circle cx="${20+r()*280}" cy="${10+r()*60}" r="${1+r()*2.5}" fill="${['#ff4fd8','#41e6ff','#fff36b'][i%3]}" opacity=".7"/>`).join('')}
  ${person(120,190,105,'#05030a',{rim:'#ff4fd8',armsUp:r()<.5})}${person(165,190,95,'#05030a',{rim:'#41e6ff'})}${person(232,192,100,'#05030a',{rim:'#ff4fd8'})}`,
 hotel:(r)=>`<rect width="320" height="200" fill="#1a2233"/><rect x="0" y="150" width="320" height="50" fill="#2b3242"/><rect x="70" y="20" width="180" height="130" fill="#263048"/>
  ${[...Array(12)].map((_,i)=>`<rect x="${85+(i%4)*42}" y="${32+Math.floor(i/4)*28}" width="26" height="16" fill="${r()<.4?'#ffd88a':'#141b2b'}"/>`).join('')}
  <rect x="135" y="105" width="50" height="45" fill="#ffe7b0"/><text x="160" y="16" font-family="Georgia,serif" font-size="14" fill="#ffd88a" text-anchor="middle" letter-spacing="4">HÓTEL</text>
  ${person(150,152,62,'#0a0d14',{rim:'#ffe7b0'})}${person(172,152,56,'#0a0d14',{rim:'#ffe7b0'})}`,
 karaoke:(r)=>`<rect width="320" height="200" fill="#1b0f2e"/><rect x="40" y="20" width="240" height="70" rx="6" fill="#2d1a52"/><text x="160" y="62" font-family="Arial,sans-serif" font-size="20" fill="#9ef0ff" text-anchor="middle">♪ LA LA LAAA ♪</text>
  <rect x="60" y="150" width="200" height="14" fill="#3a2410"/>${person(160,152,88,'#07040d',{armsUp:true,rim:'#9ef0ff'})}<circle cx="182" cy="74" r="5" fill="#ccc"/>
  ${person(70,198,70,'#07040d')}${person(255,198,74,'#07040d')}`,
 hottub:(r)=>`<rect width="320" height="200" fill="#0e1a24"/><ellipse cx="160" cy="150" rx="130" ry="40" fill="#1e6f8a"/><ellipse cx="160" cy="145" rx="118" ry="32" fill="#2fa8c9"/>
  ${[...Array(6)].map((_,i)=>`<path d="M${70+i*36} 115 q8 -18 0 -36 q-8 -18 0 -36" stroke="#cfe" stroke-width="3" fill="none" opacity=".35"/>`).join('')}
  ${[100,140,180,220].map((x,i)=>`<circle cx="${x}" cy="${132-(i%2)*4}" r="11" fill="#0a1218"/><rect x="${x-12}" y="${138-(i%2)*4}" width="24" height="12" fill="#0a1218"/>`).join('')}`,
 hotdog:(r)=>`<rect width="320" height="200" fill="#151a23"/><rect x="170" y="70" width="130" height="90" fill="#c8102e"/><rect x="170" y="60" width="130" height="16" fill="#f4f4f4"/><text x="235" y="118" font-family="Georgia,serif" font-size="16" fill="#fff" text-anchor="middle">PYLSUR</text>
  ${person(90,190,100,'#06080c',{armOut:true,rim:'#ffcc66'})}${person(140,190,92,'#06080c',{armOut:true})}<ellipse cx="118" cy="192" rx="12" ry="4" fill="#c96"/>`,
 phone:(r)=>`<rect width="320" height="200" fill="#0f1220"/><rect x="115" y="20" width="90" height="165" rx="14" fill="#1c2238" stroke="#3b4670" stroke-width="3"/>
  ${[0,1,2,3,4].map(i=>`<rect x="${i%2?140:125}" y="${40+i*28}" width="55" height="18" rx="9" fill="${i%2?'#3b82f6':'#334155'}"/>`).join('')}<text x="160" y="178" font-family="Arial" font-size="11" fill="#94a3b8" text-anchor="middle">"hæ ;)" ×47</text>`,
 date:(r)=>`<rect width="320" height="200" fill="#2a1a14"/><rect x="0" y="130" width="320" height="70" fill="#3b2419"/><ellipse cx="160" cy="135" rx="80" ry="14" fill="#f4ede0"/>
  <rect x="150" y="105" width="4" height="26" fill="#eee"/><path d="M152 100 q-6 -10 0 -16 q6 6 0 16" fill="#ffcc55"/>${M(95,160,90,'point','#120a06',{rim:'#ffcc55'})}${person(225,150,74,'#120a06',{rim:'#ffcc55'})}
  <rect x="140" y="128" width="40" height="10" fill="#fff" transform="rotate(-8 160 133)"/><path d="M145 132 l10 -4 l10 4 l10 -4" stroke="#1d4ed8" stroke-width="1.5" fill="none" transform="rotate(-8 160 133)"/>`,
 dance:(r)=>`<rect width="320" height="200" fill="#120a24"/><rect x="40" y="30" width="240" height="120" fill="#1d1238"/>
  <text x="160" y="62" font-family="Georgia,serif" font-size="26" font-weight="700" fill="#ff4fd8" text-anchor="middle">DISKÓ</text>
  ${[...Array(14)].map((_,i)=>`<circle cx="${20+r()*280}" cy="${10+r()*60}" r="${1+r()*2.5}" fill="${['#ff4fd8','#41e6ff','#fff36b'][i%3]}" opacity=".7"/>`).join('')}
  ${person(80,195,95,'#05030a',{rim:'#41e6ff'})}${M(160,196,115,'armsUp','#05030a',{armsUp:true,rim:'#ff4fd8'})}${person(245,195,98,'#05030a',{rim:'#ff4fd8'})}`,
 celebrate:(r)=>`<rect width="320" height="200" fill="#0b1a10"/><rect x="0" y="120" width="320" height="80" fill="#1f6b33"/>${[40,280].map(x=>`<rect x="${x-3}" y="10" width="6" height="110" fill="#556"/><circle cx="${x}" cy="12" r="14" fill="#fffbe0" opacity=".9" style="filter:blur(2px)"/>`).join('')}
  ${[...Array(40)].map(()=>`<circle cx="${r()*320}" cy="${70+r()*45}" r="2" fill="#0a120c"/>`).join('')}${person(130,190,110,'#060a07',{armsUp:true,rim:'#fffbe0'})}${person(190,190,100,'#060a07',{armsUp:true,rim:'#fffbe0'})}${CTX&&CTX.mgr?M(275,198,90,'armsUp'):''}`,
 sad:(r)=>`<rect width="320" height="200" fill="#121822"/><rect x="0" y="130" width="320" height="70" fill="#1c3324"/>${[...Array(50)].map(()=>{const x=r()*320,y=r()*200;return `<line x1="${x}" y1="${y}" x2="${x-4}" y2="${y+14}" stroke="#9fb3c8" stroke-width="1" opacity=".4"/>`}).join('')}
  ${person(130,192,105,'#06090d')}${CTX&&CTX.mgr?M(225,198,95,'sad'):''}`,
 stadium:(r)=>`<rect width="320" height="200" fill="#0b1a10"/><rect x="0" y="120" width="320" height="80" fill="#1f6b33"/>${[40,280].map(x=>`<rect x="${x-3}" y="10" width="6" height="110" fill="#556"/><circle cx="${x}" cy="12" r="14" fill="#fffbe0" opacity=".9"/>`).join('')}${person(110,190,100,'#060a07')}${CTX&&CTX.mgr?M(200,198,100,'point'):person(200,190,100,'#060a07')}`,
 signing:(r)=>`<rect width="320" height="200" fill="#e8eef5"/><rect x="0" y="0" width="320" height="120" fill="#dbe4ef"/>${[...Array(6)].map((_,i)=>`<rect x="${10+i*52}" y="14" width="40" height="40" rx="4" fill="#c4d1e3"/>`).join('')}
  <rect x="60" y="130" width="200" height="12" fill="#8a6a45"/>${person(115,190,108,'#1d2433')}${CTX&&CTX.mgr?M(205,198,112,'stand'):person(205,190,104,'#1d2433')}<rect x="150" y="96" width="22" height="10" rx="4" fill="#1d2433"/><rect x="130" y="125" width="60" height="6" fill="#fff"/>`,
 press:(r)=>`<rect width="320" height="200" fill="#0f172a"/><rect x="20" y="20" width="280" height="90" fill="#1e293b"/>${[...Array(12)].map((_,i)=>`<rect x="${30+i*22}" y="40" width="14" height="14" fill="#334155"/>`).join('')}
  ${M(160,198,118,'stand','#020617',{rim:'#e2e8f0'})}${[110,135,160,185,210].map((x,i)=>`<line x1="${x}" y1="200" x2="${142+i*9}" y2="${158}" stroke="#94a3b8" stroke-width="3"/><rect x="${137+i*9}" y="${148}" width="10" height="14" rx="3" fill="${['#ef4444','#3b82f6','#eab308','#22c55e','#a855f7'][i]}"/>`).join('')}`,
 scooter:(r)=>`<rect width="320" height="200" fill="#1f2937"/><rect x="0" y="150" width="320" height="50" fill="#374151"/><g transform="rotate(25 170 150)"><circle cx="120" cy="160" r="14" fill="#111"/><circle cx="220" cy="160" r="14" fill="#111"/><rect x="120" y="150" width="100" height="8" fill="#0ea5e9"/><rect x="214" y="90" width="6" height="64" fill="#0ea5e9"/></g>${person(90,196,70,'#0b0f19',{armsUp:true})}`,
 bbq:(r)=>`<rect width="320" height="200" fill="#20301c"/><rect x="150" y="110" width="90" height="40" rx="10" fill="#222"/><rect x="155" y="104" width="80" height="6" fill="#555"/>${[...Array(8)].map(()=>`<circle cx="${165+r()*60}" cy="${70+r()*30}" r="${3+r()*6}" fill="#bbb" opacity=".35"/>`).join('')}<path d="M175 104 q5 -20 12 0 q6 -24 14 0" fill="#ff7a1a"/>${person(110,190,100,'#0c120a',{armOut:true})}`,
 shower:(r)=>`<rect width="320" height="200" fill="#dfe8ee"/>${[...Array(10)].map((_,i)=>`<rect x="${i*32}" y="0" width="30" height="200" fill="#cfdbe3"/>`).join('')}<circle cx="160" cy="20" r="12" fill="#9aa"/>${[...Array(30)].map(()=>{const x=130+r()*60,y=35+r()*90;return `<line x1="${x}" y1="${y}" x2="${x}" y2="${y+8}" stroke="#60a5fa" stroke-width="1.5"/>`}).join('')}<g transform="rotate(-35 160 180)">${person(160,190,90,'#334155')}</g>`,
 sofa:(r)=>`<rect width="320" height="200" fill="#2a2f3a"/><rect x="0" y="160" width="320" height="40" fill="#3a3f4a"/><rect x="90" y="70" width="150" height="45" rx="10" fill="#8b5a3c" transform="rotate(-10 165 92)"/>${person(100,190,95,'#0d1016',{armsUp:true})}${person(235,190,90,'#0d1016',{armsUp:true})}`,
 dog:(r)=>`<rect width="320" height="200" fill="#2e3b2a"/><rect x="0" y="150" width="320" height="50" fill="#3f5236"/><ellipse cx="200" cy="160" rx="34" ry="16" fill="#8b5e34"/><circle cx="232" cy="146" r="12" fill="#8b5e34"/><rect x="176" y="168" width="6" height="18" fill="#8b5e34"/><rect x="214" y="168" width="6" height="18" fill="#8b5e34"/>${person(130,192,100,'#0d1209',{armOut:true})}`,
 game:(r)=>`<rect width="320" height="200" fill="#0b1020"/><rect x="70" y="20" width="180" height="100" fill="#14532d"/><rect x="74" y="24" width="172" height="92" fill="#16a34a"/><text x="160" y="80" font-family="Arial" font-size="22" font-weight="700" fill="#fff" text-anchor="middle">GOAL!!</text>${person(160,196,90,'#05070f',{armsUp:true,rim:'#22c55e'})}`,
 bus:(r)=>`<rect width="320" height="200" fill="#1e293b"/><rect x="20" y="30" width="280" height="130" rx="10" fill="#334155"/>${[...Array(5)].map((_,i)=>`<rect x="${35+i*54}" y="45" width="44" height="40" fill="#94a3b8"/>`).join('')}<circle cx="70" cy="165" r="16" fill="#111"/><circle cx="250" cy="165" r="16" fill="#111"/><text x="160" y="125" font-family="Arial" font-size="14" fill="#e2e8f0" text-anchor="middle">ÁÁÁÁ!</text>`,
 trampoline:(r)=>`<rect width="320" height="200" fill="#1a1f3a"/><ellipse cx="160" cy="165" rx="110" ry="18" fill="#111"/><ellipse cx="160" cy="162" rx="100" ry="14" fill="#2b2b2b"/>${person(160,120,80,'#070a18',{armsUp:true,rim:'#f472b6'})}${person(90,160,50,'#070a18',{armsUp:true})}${person(230,160,46,'#070a18',{armsUp:true})}`,
};
// Kynning á nýjum leikmanni: heldur á treyju félagsins, þjálfarinn við hliðina
SC.unveil=(r)=>{const k=(CTX&&CTX.club)||{main:'#1d4ed8',trim:'#ffffff',short:'FC',name:''},pl=(CTX&&CTX.pl)||{n:'',num:9,real:1,seed:'x'};
 const sur=(pl.n||'').split(' ').slice(-1)[0].toUpperCase().slice(0,12),wel=G.lang==='is'?'VELKOMINN':'WELCOME';
 const player=pl.real?G.silhouetteFigure(150,196,128,'hold'):G.avatarFigure(G.randomAvatar(pl.seed),150,196,128,'hold');
 return `<rect width="320" height="200" fill="${k.main}"/><rect width="320" height="200" fill="#000" opacity=".35"/>
 ${[...Array(9)].map((_,i)=>`<rect x="${i*36}" y="0" width="18" height="200" fill="${k.trim}" opacity=".06"/>`).join('')}
 <text x="160" y="34" font-family="Arial,sans-serif" font-size="26" font-weight="900" fill="#fff" text-anchor="middle" letter-spacing="3">${wel}</text>
 <path d="M18 16 h28 v18 q0 12 -14 18 q-14 -6 -14 -18 Z" fill="${k.main}" stroke="${k.trim}" stroke-width="2"/><text x="32" y="33" font-family="Arial" font-size="8" font-weight="800" fill="${k.trim}" text-anchor="middle">${(k.short||'').replace(/[<&]/g,'')}</text>
 ${player}
 <g transform="translate(150 132)"><path d="M-34 -20 l14 -8 h40 l14 8 l-6 14 l-8 -4 v42 h-40 v-42 l-8 4 Z" fill="${k.main}" stroke="${k.trim}" stroke-width="2"/>
 <text x="0" y="-6" font-family="Arial" font-size="${Math.min(7,64/Math.max(1,sur.length)*1.6).toFixed(1)}" font-weight="800" fill="${k.trim}" text-anchor="middle">${sur.replace(/[<&]/g,'')}</text><text x="0" y="18" font-family="Arial" font-size="20" font-weight="900" fill="${k.trim}" text-anchor="middle">${pl.num}</text></g>
 ${G.S&&G.S.manager&&G.S.manager.avatar?G.avatarFigure(G.S.manager.avatar,255,198,112,'clap'):''}`};
SC.misc=r=>{const r0=r();return [SC.club,SC.hotdog,SC.date,SC.phone,SC.game,SC.bbq,SC.sofa,SC.karaoke][Math.floor(r0*8)](r)};

G.pressPic=(kind,key,ctx)=>{
 CTX=ctx||null;const f=SC[kind]||SC.misc,r=rng(hash(key||kind)),id='pp'+(seq++);
 const hh=String(Math.floor(r()*5)).padStart(2,'0'),mm=String(Math.floor(r()*60)).padStart(2,'0');
 const tilt=(r()-.5)*4,fx=60+r()*200,fy=30+r()*80,excl=r()<.55&&!!(ctx&&(ctx.kind==='gossip'||ctx.kind==='rumour'||ctx.kind==='funny'));
 return `<svg viewBox="0 0 320 200" class="pp" role="img" aria-label="Paparazzi photo" xmlns="http://www.w3.org/2000/svg">
 <defs><filter id="${id}g"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${Math.floor(r()*99)}"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 .22"/></feComponentTransfer><feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="multiply"/></filter>
 <radialGradient id="${id}v" cx="50%" cy="50%" r="70%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".75"/></radialGradient>
 <radialGradient id="${id}f" cx="${fx/3.2}%" cy="${fy/2}%" r="35%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
 <g transform="rotate(${tilt.toFixed(2)} 160 100)" filter="url(#${id}g)">${f(r)}</g>
 <rect width="320" height="200" fill="url(#${id}f)"/><rect width="320" height="200" fill="url(#${id}v)"/>
 <text x="312" y="192" font-family="monospace" font-size="11" fill="#ffb020" text-anchor="end" opacity=".9">${hh}:${mm}</text>
 ${excl&&kind!=='unveil'?`<g transform="rotate(-8 60 26)"><rect x="12" y="14" width="96" height="22" fill="#dc2626"/><text x="60" y="30" font-family="Arial" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">${G.lang==='is'?'EINKARÉTT':'EXCLUSIVE'}</text></g>`:''}
 </svg>`
};
})(globalThis.G=globalThis.G||{});
