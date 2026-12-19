/* Item Repair Hub v2.16.1 — Save & apply live, the one save button. It saves the items you changed in Add items and
   puts them in the game at once, where they stay after restarts: skills, autocasts, stats and the equip level
   (@irhapply), class families, job tiers, transfer rules and the visible falcon (@irhrules). */
'use strict';
(() => {
  const button = document.getElementById('save-live');
  if (!button || !window.hubCustom || !window.HubLive) return;
  let busy = false;
  const status = text => { const s = document.getElementById('status'); if (s) s.textContent = text; };
  const dirty = () => { try { return window.hubCustom.isDirty(); } catch { return false; } };
  function refresh() { button.disabled = busy || !dirty(); }
  for (const type of ['change', 'input', 'click']) document.addEventListener(type, () => setTimeout(refresh, 0), true);
  window.addEventListener('hub-ready', refresh);
  refresh();

  const list = names => names.length <= 3 ? names.join(', ') : `${names.slice(0, 3).join(', ')} and ${names.length - 3} more`;
  // Everything saved, again: for edits made before v2.16.1 (they were in the mod folder) or when the game was not reachable.
  const all = document.createElement('button');
  all.type = 'button'; all.id = 'apply-all'; all.textContent = 'Put all saved items in game';
  all.title = 'Apply every saved item live, for example after updating from a version before 2.16.1.';
  [...document.querySelectorAll('.custom-panel > button')].find(b => b.textContent === 'Reload saved items')?.after(all);
  button.onclick = () => dirty() && apply(false);
  all.onclick = () => apply(true);
  window.addEventListener('hub-loaded', async () => {
    try {
      const n = (await window.HubLive.pending()).length;
      if (!n || busy || dirty()) return;
      const text = `${n} saved item${n === 1 ? ' is' : 's are'} not in the game yet. Click Put all saved items in game.`;
      status(text); window.HubGuide?.message?.(text, 'reminder');
    } catch { /* only a reminder */ }
  }, {once: true});

  async function apply(everything) {
    if (busy) return;
    busy = true; refresh(); all.disabled = true;
    status('Saving and applying in game…');
    try {
      let ids = window.hubCustom.dirtyIds();
      // Saved is saved, even when showing the item again fails because the game does not answer.
      if (ids.length) try { await window.hubCustom.save(); } catch (e) { if (dirty()) throw e; }
      if (everything) ids = [...new Set([...ids, ...await window.HubLive.pending(true)])];
      if (!ids.length) { status('No saved changes to put in game. Add an item first.'); return; }
      window.dispatchEvent(new Event('hub-draft-changed'));
      const results = [];
      for (const id of ids) {
        all.disabled = true;  // reloading the list switches the panel's buttons on again
        if (everything) status(`Putting your items in game… ${results.length + 1} of ${ids.length}`);
        try { results.push(await window.HubLive.applySaved(id)); }
        catch (e) { results.push({id, name: window.hubCustom.entries().find(i => i.id === id)?.name || `Item ${id}`, live: false, retry: true, reason: e.message || String(e)}); }
      }
      const live = results.filter(r => r.live), notLive = results.filter(r => !r.live && r.reason !== 'nothing to apply');
      const parts = [];
      if (live.length) parts.push(`Saved and live now: ${list(live.map(r => r.name))}. It stays after restarts.`);
      if (live.some(r => r.classes)) parts.push('Gear you already wear follows new class rules after you change maps or put it on again.');
      if (notLive.length) parts.push(`Saved, but not in the game: ${notLive.map(r => `${r.name} (${String(r.reason).replace(/\.+$/, '')})`).join('; ')}.${notLive.some(r => r.retry) ? ' Use Put all saved items in game to try again.' : ''}`);
      if (!parts.length) parts.push('Saved.');
      const text = parts.join(' ');
      status(text);
      window.HubGuide?.message?.(text, notLive.length ? 'error' : 'success');
    } catch (e) {
      status(`Not saved: ${e.message || e}`);
    } finally {
      busy = false; all.disabled = false; refresh();
    }
  }
})();
