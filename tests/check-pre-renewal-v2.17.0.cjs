// Item Repair Hub v2.17.0 in pre-renewal: the editor backend loads pre-renewal items and skills when the launcher
// says the server runs pre-renewal, keeps its own draft, refuses renewal-only items and skills.
// The manifest and layout put renewal-only files in renewal/. Node only (runs in the mod repository's CI too).
// Usage: node check-pre-renewal-v2.17.0.cjs [mod folder]   (default: mod, as in the repository)
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert/strict');
const root = path.resolve(process.argv[2] || 'mod'), ed = path.join(root, 'client/editor');
const pre = new Map(JSON.parse(fs.readFileSync(path.join(ed, 'items-pre-v1.7.6.json'))).map(i => [i.id, i]));
const renewalItems = new Map(JSON.parse(fs.readFileSync(path.join(ed, 'items-v1.7.4.json'))).map(i => [i.id, i]));
const cast = (skill, level, extra = {}) => ({skill, enabled: true, manual: false, level, chance: 10, trigger: 'both', target: 'auto', minRefine: 0, ...extra});

async function backend(host) {
  const events = {}, saves = [];
  const ctx = {console, Map, Set, Blob, TextEncoder, TextDecoder, Uint8Array, structuredClone, atob, btoa, setTimeout: (f, t) => t === 60000 ? 0 : setTimeout(f, t), clearTimeout,
    URL: class extends URL { static createObjectURL() { return 'blob:test'; } static revokeObjectURL() {} },
    location: {href: 'http://test/client/editor/index.html', origin: 'http://test'},
    ItemRepairCompiler: require(path.join(ed, 'compiler-v2.17.0.js')),
    HubEffects: require(path.join(ed, 'effects-v2.17.0.js')), HubLiveGuard: require(path.join(ed, 'live-guard-v2.17.0.js')),
    document: {createElement: () => ({click() {}, remove() {}}), body: {append() {}}}};
  ctx.window = {addEventListener: (n, f) => { events[n] = f; }, parent: {postMessage: r => queueMicrotask(() => {
    let value;
    if (r.op === 'load') value = host.load;
    else if (r.op === 'save') { saves.push(r.value); value = {saved: true}; }
    else if (r.op === 'probe') { const it = (host.load.era === 'pre-renewal' ? pre : renewalItems).get(r.value); value = it ? `OK|${r.value}|${it.AegisName}` : 'MISSING'; }
    else value = {saved: true};
    events.message({source: ctx.window.parent, origin: 'http://test', data: {type: 'irh-native-reply', id: r.id, value}});
  })}};
  ctx.fetch = async url => { const u = new URL(String(url), 'http://test/client/editor/'); const bytes = fs.readFileSync(path.join(root, decodeURIComponent(u.pathname))); return {ok: true, json: async () => JSON.parse(bytes), arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)}; };
  vm.runInNewContext(fs.readFileSync(path.join(ed, 'native-backend-v2.17.0.js'), 'utf8'), ctx);
  return {ctx, saves};
}

(async () => {
  // 1. Layout: renewal-only files in renewal/, both eras declared.
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'mod.json')));
  assert.equal(manifest.requires.era, 'any');
  assert.equal(manifest.renewalFolder, 'renewal');
  assert.equal(manifest.prerenewalFolder, 'pre-renewal');
  const preLayer = fs.readFileSync(path.join(root, 'pre-renewal/db/when/fx_iro_effects/item_db.yml'), 'utf8');
  const preRows = [...preLayer.matchAll(/^ {2}- Id: (\d+)\n {4}AegisName: (\S+)/gm)];
  assert(preRows.length >= 20 && preRows.every(m => pre.get(+m[1])?.AegisName === m[2]), 'every repaired item exists in pre-renewal under that name');
  assert.doesNotMatch(preLayer, /eaclass|EAJ_|bVariableCastrate|bFixedCast|b(Pow|Sta|Wis|Spl|Con|Crt),|getenchantgrade/, 'no renewal-only words');
  assert(!fs.existsSync(path.join(root, 'db')), 'nothing era-specific at the top');
  // v2.17.0: the only top-level data is the Escape menu button pictures, which both eras use.
  const topData = [];
  const walk = dir => { for (const e of fs.readdirSync(dir, {withFileTypes: true})) { const p = path.join(dir, e.name); if (e.isDirectory()) walk(p); else topData.push(path.relative(root, p).split(path.sep).join('/')); } };
  if (fs.existsSync(path.join(root, 'data'))) walk(path.join(root, 'data'));
  assert.deepEqual(topData.sort(), ['open', 'reset'].flatMap(n => 'abc'.split('').map(s => `data/texture/ui/esc_irh_${n}_${s}.bmp`)).sort(), 'top-level data holds only the menu button pictures');
  assert(fs.existsSync(path.join(root, 'renewal/db/when/fx_iro_effects/item_db.yml')));
  assert(fs.existsSync(path.join(root, 'npc/live-rules-v2.17.0.txt')), 'one rules script for both eras');
  assert.match(fs.readFileSync(path.join(root, 'npc/item-probe-v2.17.0.txt'), 'utf8'), /checkre\(0\) \? "renewal" : "pre-renewal"/);
  const index = fs.readFileSync(path.join(root, 'client/index.js'), 'utf8');
  assert.match(index, /api\.on\('map:enter'/, 'the launcher waits for a map before asking the server');
  assert.match(index, /'editor-draft-pre-renewal-v2\.8\.0':'editor-draft-v2\.3\.0'/, 'one draft per era; both keys stay as earlier versions saved them');
  for (const catalog of ['client/editor/catalog-v2.17.0.json', 'settings/catalog-v2.17.0.json']) assert(JSON.parse(fs.readFileSync(path.join(root, catalog))).filter(c => !c.settingsOnly).every(c => c.eras?.join() === (c.key === 'iro_effects_pre' ? 'pre-renewal' : 'renewal')));  // v2.17.0: the Support switch is for both eras

  // 2. Pre-renewal data: its own items and skills.
  assert(pre.size > 6000 && !pre.has(500118), 'Agni Sword is a renewal item');
  assert.notEqual(pre.get(1132).Script, renewalItems.get(1132).Script, 'Edge differs between eras');
  const skills = JSON.parse(fs.readFileSync(path.join(ed, 'skills-pre-v1.7.6.json'))).skills;
  assert.equal(skills.ABC_ABYSS_SQUARE.selectable, false);
  assert.equal(skills.ALL_CATCRY.maxLevel, 9, 'pre-renewal max levels');

  // 3. The backend in pre-renewal, with a renewal draft saved earlier.
  const renewalDraft = {schema: 1, era: 'renewal', revision: 4, settings: {}, worldSyncCompat: true, removedIds: [], entries: [{id: 500118, enabled: true, autocasts: [cast('MG_COLDBOLT', 10, {manual: true})]}]};
  const b = await backend({load: {parameters: {}, era: 'pre-renewal', draft: null}, drafts: {renewal: renewalDraft}});
  const api = b.ctx.window.modSettings.itemRepairs;
  assert.equal((await b.ctx.window.modSettings.get()).context.era, 'pre-renewal');
  let state = await api({op: 'list'});
  assert.equal(state.era, 'pre-renewal');
  assert.equal(state.entries.length, 0, 'pre-renewal starts with its own empty collection');
  assert.equal((await api({op: 'lookup', id: 1132})).item.Script, pre.get(1132).Script);
  await assert.rejects(api({op: 'lookup', id: 500118}), /not in the bundled pre-renewal item definitions/);
  await assert.rejects(api({op: 'save', revision: state.revision, entry: {id: 1132, enabled: true, autocasts: [cast('ABC_ABYSS_SQUARE', 1)]}}), /Not in pre-renewal/);
  const saved = await api({op: 'save', revision: state.revision, entry: {id: 1132, enabled: true, autocasts: [cast('MG_FIREBOLT', 5)]}});
  assert.equal(saved.entries.length, 1);
  assert.equal(b.saves.at(-1).era, 'pre-renewal', 'saved under the pre-renewal draft');
  assert(!(await api({op: 'search', query: 'Agni'})).items.some(i => i.id === 500118));
  const live = (await api({op: 'liveInfo', ids: [1132]})).items[0];
  assert(live.hasEdit && live.script.includes('bonus2 bAddEff,Eff_Curse,30;') && live.script.includes('"MG_FIREBOLT",5,100'), 'live script is the pre-renewal item plus the edit');

  // 3b. Items with no script of their own (Main Gauche) take custom skills (v2.17.0 fix for "Missing baseline script").
  assert.equal(typeof pre.get(1208).Script, 'undefined');
  state = await api({op: 'list'});
  await api({op: 'save', revision: state.revision, entry: {id: 1208, enabled: true, autocasts: [
    {skill: 'MO_TRIPLEATTACK', enabled: false, manual: false, passive: true, level: 10, chance: 5, trigger: 'both', target: 'auto', minRefine: 0},
    cast('HT_BLITZBEAT', 5, {manual: true})]}});
  const gauche = (await api({op: 'liveInfo', ids: [1208]})).items[0];
  assert(gauche.hasEdit && /skill "MO_TRIPLEATTACK",10,1;/.test(gauche.script) && /bonus5 bAutoSpell,"HT_BLITZBEAT",5,100/.test(gauche.script));
  assert(b.ctx.HubLiveGuard.guard(b.ctx.HubLiveGuard.normalize(gauche.script)) === '', 'the live script passes the guard');

  // 4. Class rules: "all tiers" is Normal, Upper and Baby here.
  state = await api({op: 'list'});
  await api({op: 'save', revision: state.revision, entry: {id: 1132, enabled: true, tiers: 'all', families: {mage: 'allow'}, permissions: {cart: 'block'}}});
  const ruled = (await api({op: 'liveInfo', ids: [1132]})).items[0];
  assert.equal(ruled.rules, `7 0 16 ${7 << 12} 0 -1`);
  assert.equal(ruled.effects, false, 'rules alone do not touch the script');

  // 5. A server that cannot say its era: the editor does not guess.
  const lost = await backend({load: {parameters: {}, era: null, draft: null}, drafts: {}});
  await assert.rejects(lost.ctx.window.modSettings.get(), /did not say whether it runs renewal or pre-renewal/);

  // 6. Renewal is unchanged: an old launcher (no era) means renewal, with the renewal draft and data.
  const r = await backend({load: {parameters: {}, draft: renewalDraft}, drafts: {}});
  state = await r.ctx.window.modSettings.itemRepairs({op: 'list'});
  assert.equal(state.era, 'renewal');
  assert.deepEqual(state.entries.map(e => e.id), [500118]);
  console.log('PASS pre-renewal: manifest and renewal/ layout; pre-renewal items and skills; own draft; renewal-only items, skills refused; live script from pre-renewal data; tier "all" means the three pre-renewal tiers; unknown era refuses to load; renewal unchanged.');
})().catch(e => { console.error(e); process.exitCode = 1; });
