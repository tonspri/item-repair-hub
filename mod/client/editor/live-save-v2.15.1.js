/* Item Repair Hub v2.15.1 — Save & apply live. One footer button saves the items you changed in Add items and
   sends each one to the game live (through Live changes' @irhapply), where it stays after restarts. Skills,
   autocasts, passives, added stats and the minimum equip level work at once; class families, job tiers, transfer
   rules and the visible falcon live in the item database, so those still need Save & Export and a restart (the
   message says so for the items that have them). */
'use strict';
(() => {
  const actions = document.querySelector('footer .actions'), exportButton = document.getElementById('export-zip');
  if (!actions || !exportButton || !window.hubCustom || !window.HubLive) return;
  const button = document.createElement('button');
  button.type = 'button'; button.id = 'save-live'; button.className = 'primary'; button.textContent = 'Save & apply live';
  button.title = 'Save your item changes and apply them in game now. They stay after restarts.';
  exportButton.classList.remove('primary');
  exportButton.title = 'Download the mod with your changes as a ZIP: needed for class families, transfer rules and the falcon, or to share it.';
  exportButton.before(button);
  let busy = false;
  const status = text => { const s = document.getElementById('status'); if (s) s.textContent = text; };
  const dirty = () => { try { return window.hubCustom.isDirty(); } catch { return false; } };
  function refresh() { button.disabled = busy || !dirty(); }
  for (const type of ['change', 'input', 'click']) document.addEventListener(type, () => setTimeout(refresh, 0), true);
  window.addEventListener('hub-ready', refresh);
  refresh();

  const list = names => names.length <= 3 ? names.join(', ') : `${names.slice(0, 3).join(', ')} and ${names.length - 3} more`;
  // After an update the mod folder is new, so effects that were in it through Save & Export are gone; the saved items are not.
  const all = document.createElement('button');
  all.type = 'button'; all.id = 'apply-all'; all.textContent = 'Put all saved items in game';
  all.title = 'Apply every saved item live, for example after updating the mod. Classes, transfer rules and the falcon need Save & Export.';
  [...document.querySelectorAll('.custom-panel > button')].find(b => b.textContent === 'Reload saved items')?.after(all);
  // Only a change that can go live is sent: an item with class or transfer rules alone keeps following the mod's own repairs.
  const canGoLive = e => e.enabled !== false && ((e.autocasts || []).some(c => c.enabled || c.manual || c.passive) || e.equipLevelMin != null || e.restoreRefineEffects === true || (e.bonuses?.stats || []).length > 0 || !!e.bonuses?.raw?.trim());
  const hasRules = e => e.enabled !== false && ((e.tiers && e.tiers !== 'keep') || [e.families, e.permissions].some(g => Object.values(g || {}).some(v => v !== 'keep')));
  button.onclick = () => dirty() && apply(false);
  all.onclick = () => apply(true);
  async function apply(everything) {
    if (busy) return;
    const exportWas = exportButton.disabled;
    busy = true; refresh(); all.disabled = exportButton.disabled = true;
    status('Saving and applying in game…');
    try {
      let ids = window.hubCustom.dirtyIds(), rulesOnly = [];
      if (everything && !ids.length && !window.hubCustom.entries().length) { status('No saved items yet. Add one first.'); return; }
      if (ids.length) await window.hubCustom.save();
      if (everything) {
        const saved = window.hubCustom.entries();
        rulesOnly = saved.filter(e => !ids.includes(e.id) && !canGoLive(e) && hasRules(e)).map(e => ({id: e.id, name: e.name, notes: ['rules']}));
        ids = [...new Set([...ids, ...saved.filter(canGoLive).map(e => e.id)])];
      }
      window.dispatchEvent(new Event('hub-draft-changed'));
      const results = [];
      for (const id of ids) {
        if (everything) status(`Putting your items in game… ${results.length + 1} of ${ids.length}`);
        try { results.push(await window.HubLive.applySaved(id)); }
        catch (e) { results.push({id, name: `Item ${id}`, live: false, reason: e.message || String(e)}); }
      }
      const live = results.filter(r => r.live), notLive = results.filter(r => !r.live && r.reason !== 'nothing to apply');
      const needsExport = [...live.filter(r => (r.notes || []).length), ...rulesOnly];
      const parts = [];
      if (live.length) parts.push(`Saved and live now: ${list(live.map(r => r.name))}. It stays after restarts.`);
      if (needsExport.length) parts.push(`Classes, transfer rules or the falcon for ${list(needsExport.map(r => r.name))} still need Save & Export and Apply & restart.`);
      if (notLive.length) parts.push(`Saved, not live: ${notLive.map(r => `${r.name} (${String(r.reason).replace(/\.+$/, '')})`).join('; ')}. Use Save & Export for ${notLive.length === 1 ? 'it' : 'them'}.`);
      if (!parts.length) parts.push('Saved.');
      const text = parts.join(' ');
      status(text);
      window.HubGuide?.message?.(text, notLive.length ? 'error' : 'success');
    } catch (e) {
      status(`Not saved: ${e.message || e}`);
    } finally {
      busy = false; all.disabled = false; exportButton.disabled = exportWas; refresh();
    }
  }
})();
