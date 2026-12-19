/* Item Repair Hub v2.16.1: the editor's data and drafts, over the launcher's ordinary client API; no Electron bridge.
   Renewal and pre-renewal: the launcher asks the server which era runs (@irhprobe era, checkre(0)). Each era has its
   own item and skill data and its own draft (a client preference, never renamed). */
(function(){'use strict';
  const ERAS={
    renewal:{items:'items-v1.7.4.json',skills:'skills-v1.7.0.json',folder:'renewal',label:'bundled-items-1.7.4'},
    'pre-renewal':{items:'items-pre-v1.7.6.json',skills:'skills-pre-v1.7.6.json',folder:'pre-renewal',label:'bundled-items-pre-1.7.6'},
  };
  const replies=new Map();let serial=0;
  window.addEventListener('message',event=>{
    if(event.source!==window.parent||event.origin!==location.origin||event.data?.type!=='irh-native-reply')return;
    const pending=replies.get(event.data.id);if(!pending)return;replies.delete(event.data.id);clearTimeout(pending.timer);
    event.data.error?pending.reject(Error(event.data.error)):pending.resolve(event.data.value);
  });
  function remote(op,value){return new Promise((resolve,reject)=>{const id=++serial;const timer=setTimeout(()=>{replies.delete(id);reject(Error('Open Item Repairs from the in-game button. The editor could not reach its ordinary client API.'));},6000);replies.set(id,{resolve,reject,timer});window.parent.postMessage({type:'irh-native-request',id,op,value},location.origin);});}
  async function json(file){const r=await fetch(file);if(!r.ok)throw Error('Missing editor file: '+file);return r.json();}
  function decodeText(b64){return new TextDecoder().decode(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)));}

  // Per-era data: items, skills, a compiler for that era's skills, and the repair layers the app applies in it
  // (db/when/<key>/ at the top, and <era folder>/db/when/<key>/).
  const eraCache=new Map();
  function eraData(name){
    if(!eraCache.has(name))eraCache.set(name,(async()=>{
      const spec=ERAS[name];
      const [items,skillData]=await Promise.all([json(spec.items),json(spec.skills)]);
      const compiler=ItemRepairCompiler.create(skillData),layers=new Map();
      for(const [file,data] of Object.entries(packageFiles.static)){
        const m=/^(?:(renewal|pre-renewal)\/)?db\/when\/([^/]+)\/item_db\.yml$/.exec(file);
        if(m&&(!m[1]||m[1]===spec.folder))layers.set(file,{key:m[2],table:compiler.parseTable(decodeText(data))});
      }
      return {name,spec,base:new Map(items.map(i=>[i.id,i])),skills:skillData.skills,compiler,layers};
    })());
    return eraCache.get(name);
  }
  function baselineIn(d,state,id){
    id=d.compiler.idOf(id);const initial=d.base.get(id);
    if(!initial)throw Error(`This item is not in the bundled ${d.name} item definitions. A safe class/script baseline is required; no repair was added.`);
    const selected=new Map([[id,structuredClone(initial)]]);
    for(const [file,{key,table}] of [...d.layers].sort(([a],[b])=>a.localeCompare(b))){
      if(state.settings[key]&&table.has(id))d.compiler.overlay(selected,new Map([[id,table.get(id)]]));
    }
    return selected.get(id);
  }
  function choice(e){return Object.fromEntries(['id','enabled','families','permissions','tiers','autocast','autocasts','equipLevelMin','restoreRefineEffects','bonuses'].filter(k=>e[k]!==undefined).map(k=>[k,e[k]]));}
  // Which items were applied live, and the fingerprint of what was sent (live changes tab).
  function liveMap(v){return Object.fromEntries(Object.entries(v&&typeof v==='object'?v:{}).filter(([k,h])=>/^\d+$/.test(k)&&typeof h==='string'&&h.length<64));}
  function liveExtras(v){
    const stats=Array.isArray(v?.stats)?v.stats:[];
    if(stats.length>40||!stats.every(s=>/^[a-z]{1,16}$/.test(s?.stat)&&Number.isInteger(s.amount)&&Math.abs(s.amount)<=10000))throw Error('Invalid added stats.');
    if(typeof(v?.raw??'')!=='string'||(v?.raw??'').length>3000)throw Error('Invalid advanced lines.');
    return {stats:stats.map(s=>({stat:s.stat,amount:s.amount})),raw:v?.raw??''};
  }
  // Live tab stat presets: this PC only, like live markers.
  function presetList(v){const out=[];for(const p of Array.isArray(v)?v:[]){try{const name=String(p?.name??'').trim();if(!name||name.length>30||out.some(x=>x.name===name))continue;out.push({name,...HubEffects.cleanBonuses(p)});}catch{}}return out.slice(0,20);}
  function stateFrom(d,draft,parameters){
    const initial=draft?.schema===1?draft:{};
    const defaults=Object.fromEntries(manifest.settings.map(s=>[s.key,s.default]));
    const state={schema:1,era:d.name,revision:Math.max(0,Number.isSafeInteger(initial.revision)?initial.revision:0),settings:{...defaults,...initial.settings,...parameters},
      removedIds:Array.isArray(initial.removedIds)?initial.removedIds.filter(Number.isSafeInteger):[],entries:initial.entries||[],
      liveApplied:liveMap(initial.liveApplied),liveExtras:Object.fromEntries(Object.entries(initial.liveExtras&&typeof initial.liveExtras==='object'?initial.liveExtras:{}).filter(([k])=>/^\d+$/.test(k)).map(([k,v])=>{try{return [k,liveExtras(v)];}catch{return [k,{stats:[],raw:''}];}})),
      livePresets:presetList(initial.livePresets)};
    for(const s of manifest.settings)state.settings[s.key]=state.settings[s.key]===true;
    state.castGradeSetting=(parameters?.fx_iro_grades??defaults.fx_iro_grades)===true;
    if(typeof initial.castGrade==='boolean'){state.castGrade=initial.castGrade;state.settings.fx_iro_grades=initial.castGrade;}
    state.entries=state.entries.map(e=>d.compiler.validateEntry(choice(e),baselineIn(d,state,e.id)));
    return state;
  }

  let manifest,packageFiles,documentState,current,compiler,base,skills;
  const baseline=id=>baselineIn(current,documentState,id);
  const loaded=(async()=>{
    const [bundle,host]=await Promise.all([json('../package-files-v2.16.1.json'),remote('load')]);
    packageFiles=bundle;manifest=JSON.parse(decodeText(bundle.static['mod.json']));
    // A launcher from before v2.16.1 (and the tests' stand-in) says nothing about the era: that is renewal.
    const era=host?.era===undefined?'renewal':host.era;
    if(!ERAS[era])throw Error('The game server did not say whether it runs renewal or pre-renewal. Open Item Repairs in game while the server is running.');
    current=await eraData(era);({compiler,base,skills}=current);
    documentState=stateFrom(current,host.draft,host.parameters);
    return host;
  })();

  // Class families, transfer rules and the falcon, as numbers for the server (npc/live-rules-v2.16.1.txt, @irhrules):
  // "<class mask> <transfer allow> <transfer block> <jobs allow> <jobs block> <falcon refine>", or '' for none.
  const JOBS=['Swordman','Knight','Crusader','Merchant','Blacksmith','Alchemist','Thief','Assassin','Rogue','Acolyte','Priest','Monk','Mage','Wizard','Sage','Archer','Hunter','BardDancer'];  // .job in that file
  const TRADE={NoDrop:1,NoTrade:2,TradePartner:4,NoSell:8,NoCart:16,NoStorage:32,NoGuildStorage:64,NoMail:128,NoAuction:256};
  const TIERS={Normal:1,Upper:2,Baby:4,Third:8,Third_Upper:16,Third_Baby:32,Fourth:64,All_Upper:2|16|64,All_Baby:4|32,All_Third:8|16|32,All:127};
  const EQUIPMENT=['Weapon','Armor','ShadowGear'];
  const rulesText=(...n)=>n.join(' ')==='0 0 0 0 0 -1'?'':n.join(' ');
  const allTiers=()=>documentState.era==='renewal'?127:7;
  const tradeMask=item=>Object.entries(item.Trade||{}).reduce((m,[k,on])=>on===true?m|(TRADE[k]||0):m,0);
  const jobMask=item=>JOBS.reduce((m,job,i)=>(item.Jobs?item.Jobs[job]??item.Jobs.All??false:true)?m|1<<i:m,0);
  const tierMask=item=>!item.Classes?allTiers():allTiers()&Object.entries(item.Classes).reduce((m,[k,on])=>on?m|(TIERS[k]||0):m&~(TIERS[k]||0),0);
  function rulesOf(e){
    const trade=[0,0],jobs=[0,0];
    for(const [k,v] of Object.entries(e.permissions))if(v!=='keep')trade[v==='allow'?0:1]|=TRADE[compiler.PERMISSIONS[k]];
    for(const [k,v] of Object.entries(e.families))if(v!=='keep')for(const job of compiler.FAMILIES[k])jobs[v==='allow'?0:1]|=1<<JOBS.indexOf(job);
    const falcon=(e.autocasts||[]).find(c=>c.visibleFalcon&&(c.enabled||c.manual)&&c.skill==='HT_BLITZBEAT');
    return rulesText(e.tiers==='all'?allTiers():0,...trade,...jobs,falcon?falcon.minRefine||0:-1);
  }
  // A removed item goes back to what it was without the included repairs, which stay in the item database.
  function rulesBack(from,to){
    const trade=[tradeMask(from),tradeMask(to)],jobs=[jobMask(from),jobMask(to)],tiers=[tierMask(from),tierMask(to)];
    return rulesText(tiers[0]===tiers[1]?0:tiers[1],trade[0]&~trade[1],trade[1]&~trade[0],jobs[1]&~jobs[0],jobs[0]&~jobs[1],-1);
  }

  // What the game should hold for an item: its script and equip level (its saved edit, or the original with the included
  // repairs) and its rules. effects: the script or level is changed on purpose; keep: the server must remember the plain
  // script too, because the Cast & Grade switch differs from the app's setting.
  function liveInfo(ids){
    const wanted=[...new Set([...ids.map(Number).filter(Number.isSafeInteger),...Object.keys(documentState.liveApplied).map(Number)])];
    return wanted.map(id=>{
      const raw=base.get(id),key=String(id),applied=documentState.liveApplied[key]||null,extras=documentState.liveExtras[key]||{stats:[],raw:''};
      if(!raw)return {id,name:`Item ${id}`,changeable:false,reason:'Not in the bundled item list.',applied,extras};
      const equipment=EQUIPMENT.includes(raw.Type),removed=documentState.removedIds.includes(id),repaired=baseline(id),original=removed?raw:repaired;
      const saved=documentState.entries.find(e=>e.id===id);
      let script=original.Script??'',level=original.EquipLevelMin??-1,rules='',effects=false;
      if(removed){rules=rulesBack(repaired,raw);effects=equipment&&((repaired.Script??'')!==script||(repaired.EquipLevelMin??-1)!==level);}
      else if(saved){
        const e=compiler.validateEntry(choice(saved),repaired);
        if(e.enabled){
          script=compiler.parseTable(compiler.compile([e])).get(id)?.Script??script;
          if(e.equipLevelMin!=null)level=e.equipLevelMin;
          effects=equipment&&((e.autocasts||[]).some(c=>c.enabled||c.manual||c.passive)||e.equipLevelMin!=null||(e.bonuses?.stats||[]).length>0||!!e.bonuses?.raw?.trim());
          rules=rulesOf(e);
        }
      }
      // Built-in repair layers that change this item's script, and whether each is on for it (repair checker).
      const repairs=[...current.layers.values()].filter(({table})=>table.get(id)?.Script!==undefined).map(({key})=>({key,on:documentState.settings[key]===true&&!removed}));
      const keep=documentState.settings.fx_iro_grades!==documentState.castGradeSetting&&repairs.some(r=>r.key==='fx_iro_grades');
      return {id,name:raw.Name||`Item ${id}`,changeable:true,equipment,script,level,rules,effects,removed,keep,hasEdit:!removed&&(effects||rules!==''),applied,extras,repairs};
    });
  }
  function snapshot(){return {schema:1,era:documentState.era,revision:documentState.revision,settings:{...documentState.settings},removedIds:[...documentState.removedIds],entries:documentState.entries.map(choice),liveApplied:{...documentState.liveApplied},liveExtras:structuredClone(documentState.liveExtras),livePresets:structuredClone(documentState.livePresets),...(typeof documentState.castGrade==='boolean'?{castGrade:documentState.castGrade}:{})};}
  async function persist(){await remote('save',snapshot());}
  function revision(req){if(req.revision!==documentState.revision)throw Error('The draft changed. Reload saved items before trying again.');}
  window.modSettings={
    get:async()=>{await loaded;return {...manifest,enabled:true,context:{era:documentState.era,appVersion:`${documentState.era==='renewal'?'1.7.4':'1.7.6 pre-renewal'} items / 1.7.0 skills`,enabledMods:[]},settings:manifest.settings.map(s=>({...s,value:documentState.settings[s.key]}))};},
    itemRepairs:async req=>{
      await loaded;
      if(req.op==='list')return {era:documentState.era,revision:documentState.revision,entries:documentState.entries,autocastSkills:skills,skillFeatures:4,removedIds:[...documentState.removedIds]};
      if(req.op==='castGrade'){
        if(req.on===undefined)return {era:documentState.era,on:documentState.settings.fx_iro_grades};
        if(typeof req.on!=='boolean'||documentState.era!=='renewal')throw Error('Invalid Cast & Grade choice.');
        const before=structuredClone(documentState);documentState.settings.fx_iro_grades=req.on;
        if(req.on===documentState.castGradeSetting)delete documentState.castGrade;else documentState.castGrade=req.on;
        try{await persist();}catch(e){documentState=before;throw e;}
        return {keep:req.on!==documentState.castGradeSetting};
      }
      if(req.op==='skills')return {skills,source:current.spec.skills};
      if(req.op==='search'){const q=String(req.query||'').trim().toLowerCase();return {items:[...base.values()].filter(i=>`${i.id} ${i.Name} ${i.AegisName}`.toLowerCase().includes(q)).sort((a,b)=>(String(b.id)===q||b.Name.toLowerCase()===q)-(String(a.id)===q||a.Name.toLowerCase()===q)).slice(0,30).map(i=>({id:i.id,name:i.Name,type:i.Type}))};}
      if(req.op==='sync'){revision(req);await persist();return {revision:documentState.revision,entries:documentState.entries};}
      if(req.op==='liveInfo'){if(!Array.isArray(req.ids)||req.ids.length>20)throw Error('Invalid item list.');return {items:liveInfo(req.ids)};}
      // Everything saved, removed or live: what Put all saved items in game sends.
      if(req.op==='liveAll')return {items:liveInfo([...documentState.entries.map(e=>e.id),...documentState.removedIds])};
      if(req.op==='liveSend'||req.op==='liveRules'){if(typeof req.text!=='string'||req.text.length>200)throw Error('Invalid live request.');return remote(req.op==='liveRules'?'rules':'live',req.text);}
      if(req.op==='liveMark'){const key=String(compiler.idOf(req.id));const previous={...documentState.liveApplied};const previousExtras=structuredClone(documentState.liveExtras);if(req.hash===null){delete documentState.liveApplied[key];delete documentState.liveExtras[key];}else if(typeof req.hash==='string'&&req.hash.length<64){documentState.liveApplied[key]=req.hash;documentState.liveExtras[key]=liveExtras(req.extras??{});}else throw Error('Invalid live mark.');try{await persist();}catch(e){documentState.liveApplied=previous;documentState.liveExtras=previousExtras;throw e;}return {saved:true};}
      if(req.op==='support')return remote('support');
      if(req.op==='look')return remote('look');
      if(req.op==='hats')return remote('hats',req.value??null);
      if(req.op==='display'){const v=req.value??null;if(v!==null&&typeof v!=='object')throw Error('Invalid display choice.');return remote('display',v);}
      if(req.op==='presets')return {presets:structuredClone(documentState.livePresets)};
      if(req.op==='presetSave'||req.op==='presetDelete'){
        const previous=structuredClone(documentState.livePresets);const name=String(req.op==='presetSave'?req.preset?.name??'':req.name??'').trim();
        if(!name||name.length>30)throw Error('Give the preset a name of up to 30 characters.');
        if(req.op==='presetSave'){
          const kept=HubEffects.cleanBonuses(req.preset);if(!kept.stats.length&&!kept.raw.trim())throw Error('A preset needs at least one stat.');
          if(kept.raw.trim()){const why=HubLiveGuard.guard(HubLiveGuard.normalize(kept.raw));if(why)throw Error('Not saved: '+why+'.');}
          const others=documentState.livePresets.filter(p=>p.name!==name);if(others.length>=20)throw Error('You can keep up to 20 presets. Delete one first.');
          documentState.livePresets=[...others,{name,...kept}];
        }else documentState.livePresets=documentState.livePresets.filter(p=>p.name!==name);
        try{await persist();}catch(e){documentState.livePresets=previous;throw e;}return {presets:structuredClone(documentState.livePresets)};
      }
      if(req.op==='itemInfo'){if(!Array.isArray(req.ids)||req.ids.length>40||!req.ids.every(n=>Number.isSafeInteger(n)&&n>0))throw Error('Invalid item list.');const got=await remote('item',req.ids);return {items:Array.isArray(got)?got.filter(m=>m&&Number.isSafeInteger(m.id)):[]};}
      // Keep in my saved edit: the stats join the item's saved edit (summed per stat).
      if(req.op==='keepBonuses'){
        const id=compiler.idOf(req.id),item=baseline(id);const add=HubEffects.cleanBonuses(req.bonuses);if(!add.stats.length&&!add.raw.trim())throw Error('Add some stats first.');
        const saved=documentState.entries.find(e=>e.id===id),now=HubEffects.cleanBonuses(saved?.bonuses??{}),stats=now.stats.map(s=>({...s}));
        for(const s of add.stats){const same=stats.find(x=>x.stat===s.stat);if(same)same.amount+=s.amount;else stats.push({...s});}
        const merged={stats:stats.filter(s=>s.amount!==0),raw:[now.raw,add.raw].filter(x=>x.trim()).join(' ')};const previous=structuredClone(documentState);
        try{const entry=compiler.validateEntry({...(saved?choice(saved):{id}),enabled:true,bonuses:merged},item);documentState.removedIds=documentState.removedIds.filter(n=>n!==id);documentState.entries=documentState.entries.filter(e=>e.id!==id).concat(entry);documentState.revision++;await persist();}
        catch(e){documentState=previous;throw e;}
        return {revision:documentState.revision,entries:documentState.entries};
      }
      const id=compiler.idOf(req.id??req.entry?.id),item=baseline(id);
      if(req.op==='lookup'){
        const response=await remote('probe',id);
        if(response!==`OK|${id}|${item.AegisName}`)throw Error('The running server item does not match this bundled baseline. No repair was added.');
        return {item,baseline:current.spec.label};
      }
      if(req.op==='preview'){const entry=compiler.validateEntry(req.entry,item);return {yaml:compiler.compile([entry]),lua:compiler.compileLua([entry])};}
      revision(req);
      const previous=structuredClone(documentState);
      if(req.op==='save'){documentState.removedIds=documentState.removedIds.filter(n=>n!==id);const entry=compiler.validateEntry(req.entry,item);documentState.entries=documentState.entries.filter(e=>e.id!==id).concat(entry);}
      else if(req.op==='remove'){documentState.entries=documentState.entries.filter(e=>e.id!==id);documentState.removedIds=[...new Set([...documentState.removedIds,id])];}
      else throw Error('Unknown draft operation.');
      documentState.revision++;try{await persist();}catch(e){documentState=previous;throw e;}return {revision:documentState.revision,entries:documentState.entries};
    },
  };
  window.HubNative={snapshot:async()=>{await loaded;return snapshot();}};
})();
