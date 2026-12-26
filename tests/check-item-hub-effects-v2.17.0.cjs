// Item Repair Hub v2.17.0: built-in iRO effect layer through the real editor backend (simulated client API).
// What went into the export before is now what liveInfo hands to Save & apply live.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve('mod'),ed=path.join(root,'client/editor');
const layer=fs.readFileSync(path.join(root,'renewal/db/when/fx_iro_effects/item_db.yml'),'utf8'),grades=fs.readFileSync(path.join(root,'renewal/db/when/fx_iro_grades/item_db.yml'),'utf8');

async function backend(draft,parameters={}){
  const events={};
  const ctx={console,Map,Set,URL,Blob,TextEncoder,TextDecoder,Uint8Array,structuredClone,atob,btoa,setTimeout,clearTimeout,location:{href:'http://test/client/editor/index.html',origin:'http://test'},ItemRepairCompiler:require(path.join(ed,'compiler-v2.17.0.js')),document:{}};
  ctx.window={addEventListener:(n,f)=>events[n]=f,parent:{postMessage:r=>queueMicrotask(()=>events.message({source:ctx.window.parent,origin:'http://test',data:{type:'irh-native-reply',id:r.id,value:r.op==='load'?{parameters,draft}:{saved:true}}}))}};
  ctx.fetch=async url=>{const u=new URL(String(url),'http://test/client/editor/');const bytes=fs.readFileSync(path.join(root,u.pathname));return {ok:true,json:async()=>JSON.parse(bytes),arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)};};
  vm.runInNewContext(fs.readFileSync(path.join(ed,'native-backend-v2.17.0.js'),'utf8'),ctx);
  const manifest=await ctx.window.modSettings.get();
  const api=ctx.window.modSettings.itemRepairs;
  return {api,manifest,info:async id=>(await api({op:'liveInfo',ids:[id]})).items.find(i=>i.id===id),save:async entry=>api({op:'save',revision:(await api({op:'list'})).revision,entry}),remove:async id=>api({op:'remove',revision:(await api({op:'list'})).revision,id})};
}
const ids=t=>[...t.matchAll(/^  - Id: (\d+)$/gm)].map(m=>Number(m[1]));
const cast=(skill,minRefine)=>({skill,enabled:true,manual:false,level:1,chance:10,trigger:'both',target:'auto',minRefine});

(async()=>{
  // 1. Fresh install: one master switch, on by default, at most 40 settings, 106 and 149 rows, each item once.
  let b=await backend(null);
  assert(b.manifest.settings.length<=40);
  assert.equal(JSON.stringify(b.manifest.settings.filter(s=>s.key.startsWith('fx_')).map(s=>[s.key,s.value])),'[["fx_iro_effects",true],["fx_iro_grades",true]]');
  const all=ids(layer);
  assert.equal(all.length,106);assert.equal(new Set(all).size,106);assert.equal(ids(grades).length,149);assert.equal(new Set(ids(grades)).size,149);

  // 2. The v2.17.0 items: their new lines are there, and the four with Grade bonuses keep both.
  for(const [id,line,graded] of [[470467,'if (getrefine() >= 13)',true],[470470,'"SS_FUUMAKOUCHIKU","SS_FUUMAKOUCHIKU",10,200',true],[480615,'bonus3 bAutoSpellWhenHit,"IG_CROSS_RAIN",5,70;',true],[480698,'bonus3 bAutoSpellWhenHit,"DK_DRAGONIC_BREATH",10,50;',true],[480520,'bonus2 bMagicAddEle,Ele_All,15;',false]]){
    const i=await b.info(id);assert(i.script.includes(line),`${id}: ${line}`);assert.equal(i.hasEdit,false);
    if(graded)assert.match(i.script,/getenchantgrade\(\) >= ENCHANTGRADE_D/);
  }
  assert.doesNotMatch((await b.info(480698)).script,/JOB_SWORDMAN/);

  // 3. A player edit on top of the effects layer keeps the iRO script.
  const edit={id:500118,autocasts:[{...cast('MG_COLDBOLT',10),manual:true}]};
  await b.save(edit);
  let agni=await b.info(500118);
  assert(agni.hasEdit&&agni.effects);
  assert.match(agni.script,/bonus5 bAutoSpell,"MG_FIREBOLT",10,500,BF_SHORT\|BF_WEAPON\|BF_NORMAL,1;/);
  assert.match(agni.script,/skill "MG_COLDBOLT",1,1;/);

  // 4. Turning one item off: Remove item sends the server's own script.
  const hat=await b.info(491013);await b.remove(491013);
  const off=await b.info(491013);
  assert(off.removed&&off.effects&&off.script!==hat.script);assert.equal((await b.info(all.find(i=>i!==491013))).removed,false);

  // 5. With the switch off in Mod Settings, later edits start from the official script.
  b=await backend(null,{fx_iro_effects:false,fx_iro_grades:false});
  await b.save(edit);agni=await b.info(500118);
  assert.doesNotMatch(agni.script,/bAutoSpell,"MG_FIREBOLT"/);assert.match(agni.script,/"MG_COLDBOLT"/);

  // 6. An old v2.4.x draft that ticked the retired test option still loads; the option is dropped.
  const old={schema:1,revision:999,settings:{},worldSyncCompat:false,removedIds:[],entries:[
    {id:500118,enabled:true,restoreRefineEffects:true,autocasts:[cast('MG_COLDBOLT',10)]},
    {id:470349,enabled:true,restoreRefineEffects:true,autocasts:[]}]};
  b=await backend(old);
  const s=await b.api({op:'list'});
  assert(s.entries.every(e=>e.restoreRefineEffects===false));
  assert.equal(((await b.info(500118)).script.match(/bonus5 bAutoSpell,"MG_COLDBOLT"/g)||[]).length,1);
  assert.equal((await b.info(470349)).hasEdit,false);
  assert.match(layer,/"ABC_FROM_THE_ABYSS",4,100,BF_SHORT\|BF_LONG\|BF_WEAPON\|BF_NORMAL,0;/);
  console.log('PASS: one master switch (<=40 settings) with 106 rows on by default; the five new Heretic and Royal repairs, four with their Grade lines; player edits build on the iRO script; Remove item gives the official one; switch off restores the official baseline; old test-option drafts migrate.');
})().catch(e=>{console.error(e);process.exitCode=1;});
