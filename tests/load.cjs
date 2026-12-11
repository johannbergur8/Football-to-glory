// Hleður leikskránum í Node fyrir prófanir
const fs=require('fs'),vm=require('vm'),path=require('path');
global.localStorage={_:{},getItem(k){return this._[k]??null},setItem(k,v){this._[k]=String(v)},removeItem(k){delete this._[k]}};
module.exports=(files)=>{for(const f of files)vm.runInThisContext(fs.readFileSync(path.join(__dirname,"..","dist",f),'utf8'),{filename:f});return global.G};
