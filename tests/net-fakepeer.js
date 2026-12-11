(()=>{const bc=()=>new BroadcastChannel('fakepeer');let seq=0;
class Conn{constructor(me,other,cid){this.me=me;this.other=other;this.cid=cid;this.h={};this.ch=bc();this.ch.onmessage=e=>{const m=e.data;if(m.cid!==this.cid||m.to!==this.me)return;if(m.t==='open'){this.open=true;(this.h.open||[]).forEach(f=>f())}else if(m.t==='data')(this.h.data||[]).forEach(f=>f(m.d));else if(m.t==='close')(this.h.close||[]).forEach(f=>f())}}
 on(e,f){(this.h[e]=this.h[e]||[]).push(f)} send(d){this.ch.postMessage({cid:this.cid,to:this.other,t:'data',d:JSON.parse(JSON.stringify(d))})}}
window.Peer=class{constructor(id){this.id=id||('anon'+Math.random().toString(36).slice(2));this.h={};this.ch=bc();
 this.ch.onmessage=e=>{const m=e.data;if(m.t==='connect'&&m.to===this.id){const c=new Conn(this.id,m.from,m.cid);(this.h.connection||[]).forEach(f=>f(c));setTimeout(()=>{c.ch.postMessage({cid:m.cid,to:m.from,t:'open'})},10)}};
 setTimeout(()=>{this.open=true;(this.h.open||[]).forEach(f=>f(this.id))},20)}
 on(e,f){(this.h[e]=this.h[e]||[]).push(f)}
 connect(id){const cid='c'+(++seq)+Math.random();const c=new Conn(this.id,id,cid);setTimeout(()=>this.ch.postMessage({t:'connect',to:id,from:this.id,cid}),30);return c}
 destroy(){} reconnect(){}};})();
