// Save & Export is gone for good in v2.16.1: no files, code, buttons or texts of it outside the version history.
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root='mod';
const files=fs.readdirSync(root,{recursive:true}).map(f=>f.split(path.sep).join('/')).filter(f=>fs.statSync(path.join(root,f)).isFile());
assert(!files.some(f=>/seed-config|\/zip-v|\/compat-v|visible-falcon|zz_native_exports/.test(f)),'no export files');
for(const f of files.filter(f=>/\.(js|json|css|txt|yml)$/.test(f)&&!/items-|skills-|package-files|LICENSE/.test(f)))assert.doesNotMatch(fs.readFileSync(path.join(root,f),'utf8'),/Save (&|&amp;) Export|exportZip|HubZip|HubCompat|worldSyncCompat|export-zip/,f);
const html=fs.readFileSync(root+'/client/editor/index.html','utf8'),footer=html.match(/<footer>[\s\S]*?<\/footer>/)[0];
assert.equal((footer.match(/<button /g)||[]).length,1);assert.match(footer,/id="save-live" class="primary"/);
for(const [,src] of html.matchAll(/<script src="([^"]+)"/g))assert(fs.existsSync(path.join(root,'client/editor',src)),src);
assert(!fs.readFileSync(root+'/client/index.js','utf8').includes('allow-downloads'));
const m=JSON.parse(fs.readFileSync(root+'/mod.json'));assert.equal(m.requires.app,'>=1.8.9');assert(m.settings.length<=40);
const bundle=JSON.parse(fs.readFileSync(root+'/client/package-files-v2.16.1.json'));assert.deepEqual(Object.keys(bundle),['static']);
for(const [f,b] of Object.entries(bundle.static))assert(Buffer.from(b,'base64').equals(fs.readFileSync(path.join(root,f))),f);
assert.equal(Object.keys(bundle.static).length,files.filter(f=>f==='mod.json'||/db\/when\/[^/]+\/item_db\.yml$/.test(f)).length);
console.log('PASS: no export files, code or texts; one footer save button; every script exists; needs app 1.8.9; the editor\'s copy of the repair layers matches the mod.');
