const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve('mod'),ed=path.join(root,'client/editor'),events={};let saved,fail=false;
const ctx={console,Map,Set,URL:class extends URL{static createObjectURL(){return 'blob:test';}static revokeObjectURL(){}},Blob,TextEncoder,TextDecoder,Uint8Array,structuredClone,atob,btoa,setTimeout:(f,t)=>t===60000?0:setTimeout(f,t),clearTimeout,location:{href:'http://test/client/editor/index.html',origin:'http://test'},ItemRepairCompiler:require(path.join(ed,'compiler-v2.16.1.js')),document:{getElementById:()=>({checked:true}),body:{append(){}},createElement:()=>({click(){},remove(){}})}};
ctx.window={addEventListener:(n,f)=>events[n]=f,parent:{postMessage:r=>queueMicrotask(()=>events.message({source:ctx.window.parent,origin:'http://test',data:{type:'irh-native-reply',id:r.id,...(r.op==='save'&&fail?{error:'simulated persistence failure'}:{value:r.op==='load'?{parameters:{},draft:null}:(saved=r.value,{saved:true})})}}))}};
ctx.fetch=async url=>{const u=new URL(String(url),'http://test/client/editor/');const filename=path.join(root,u.pathname);const bytes=fs.readFileSync(filename);return {ok:true,json:async()=>JSON.parse(bytes),arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)};};
(async()=>{vm.runInNewContext(fs.readFileSync(path.join(ed,'native-backend-v2.16.1.js'),'utf8'),ctx);await ctx.window.modSettings.get();const api=ctx.window.modSettings.itemRepairs;
let state=await api({op:'list'});await api({op:'remove',id:450481,revision:state.revision});assert(saved.removedIds.includes(450481));{const i=(await api({op:'liveInfo',ids:[450481]})).items.find(i=>i.id===450481);assert(i.removed&&i.effects&&!/bAutoSpell,/.test(i.script));}
state=await api({op:'list'});fail=true;await assert.rejects(api({op:'remove',id:20939,revision:state.revision}),/persistence/);fail=false;assert(!(await api({op:'list'})).removedIds.includes(20939));
state=await api({op:'list'});await api({op:'save',entry:{id:450481},revision:state.revision});assert(!(await api({op:'list'})).removedIds.includes(450481));{const i=(await api({op:'liveInfo',ids:[450481]})).items.find(i=>i.id===450481);assert.equal((i.script.match(/bonus5 bAutoSpell,/g)||[]).length,2);}
state=await api({op:'list'});await api({op:'remove',id:450481,revision:state.revision});assert.equal((await api({op:'list'})).entries.length,0);
state=await api({op:'list'});
const casts=['MG_FIREBOLT','SM_MAGNUM','MG_COLDBOLT'].map((skill,i)=>({skill,enabled:true,manual:true,level:1,chance:10,trigger:'both',target:'auto',minRefine:i+10}));
await api({op:'save',revision:state.revision,entry:{id:500118,autocasts:casts,equipLevelMin:99}});
assert.equal(saved.entries.find(e=>e.id===500118).autocasts.length,3);
// Agni Sword: the 3 custom rows sit in the IRH block; its iRO fix adds 2 more (+12 Fire Bolt and Magnum Break) after it.
const agni=(await api({op:'liveInfo',ids:[500118]})).items.find(i=>i.id===500118),block=agni.script.slice(agni.script.indexOf('IRH_TEMP_SKILL_BEGIN'),agni.script.indexOf('IRH_TEMP_SKILL_END'));
assert.equal((block.match(/bonus5 bAutoSpell,/g)||[]).length,3);
assert.equal((agni.script.match(/bonus5 bAutoSpell,/g)||[]).length,5);
assert.equal(agni.level,99);
console.log('PASS: real backend saves and hands the game all three skill rows and level setting.');
console.log('PASS: actual backend removal persists, hands the game the original script, failed persistence rolls back, re-add restores templates, custom entry removed.');})().catch(e=>{console.error(e);process.exitCode=1;});


