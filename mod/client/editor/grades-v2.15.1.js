/* Item Repair Hub v2.15.1 — Cast & Grade tab (renewal): every item whose cast-time or Grade bonuses were missing, and
   one button that turns all of them off or on in game. They are on from the start (the fx_iro_grades layer); the
   button sends each item's script live, so your own edits and added stats stay. Cards can't be sent live. */
'use strict';
(() => {
  const make = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; };
  const api = request => window.modSettings.itemRepairs(request);
  const tabs = document.querySelector('nav.collection-tabs'), tab = make('button', 'Cast & Grade');
  const panel = make('section', undefined, 'grade-panel live-panel');
  panel.hidden = true; tab.type = 'button'; tab.hidden = true; tab.setAttribute('aria-pressed', 'false');
  tabs.append(tab);
  document.querySelector('.custom-panel').after(panel);
  const state = make('p'), button = make('button', '', 'primary'), message = make('p'), list = make('div');
  state.setAttribute('role', 'status'); message.setAttribute('role', 'status'); button.type = 'button'; button.id = 'grade-switch';
  panel.append(make('h2', 'Cast & Grade'), make('p', 'These items promise faster casting (FCT, VCT) or Grade bonuses that the game was not giving. They work from the start; nothing to do here unless you want them off.'), state, button, message, list);
  let on = true, busy = false, entry = null, unfinished = false;

  function draw() {
    state.textContent = unfinished ? 'Not finished: some items are still the old way.' : on ? `On: ${entry.items.length} items give their cast time and Grade bonuses.` : 'Off: these items are back to what the game gave before.';
    button.textContent = unfinished ? `Finish turning them ${on ? 'on' : 'off'}` : on ? 'Turn all off in game' : 'Turn all on in game';
    button.disabled = busy;
  }
  async function sweep(target) {
    busy = true; on = target; unfinished = false; draw();
    const gear = entry.items.filter(i => !i.card).map(i => i.id), cards = entry.items.length - gear.length;
    try {
      const {keep} = await api({op: 'castGrade', on: target});
      const skipped = await window.HubLive.sweep(gear, keep, n => { message.textContent = `${target ? 'Turning on' : 'Turning off'}… ${n} of ${gear.length}. Keep this window open.`; });
      message.textContent = `Done: ${gear.length - skipped.length} items are ${target ? 'on' : 'off'} now, for everyone on this server, and stay so after restarts. ${cards + skipped.length} more (cards and a few special items) can't change while the game runs: use Mod Settings, Cast time & Grade repairs, then Apply & restart.`;
    } catch (e) { unfinished = true; message.textContent = `Stopped: ${e.message || e}`; }
    busy = false; draw();
  }
  button.onclick = () => { if (!busy) sweep(unfinished ? on : !on); };
  tab.onclick = () => {
    window.dispatchEvent(new CustomEvent('hub-tab', {detail: 'grades'}));  // closes Live changes
    for (const s of ['.custom-panel', '.toolbar', '.workspace']) document.querySelector(s).hidden = true;
    for (const b of tabs.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === tab));
    panel.hidden = false;
  };
  tabs.addEventListener('click', e => { if (e.target !== tab && e.target.closest('button')) { panel.hidden = true; tab.setAttribute('aria-pressed', 'false'); } });

  window.addEventListener('hub-ready', async () => {
    try {
      const info = await api({op: 'castGrade'});
      if (info.era !== 'renewal') return;
      entry = (await (await fetch('catalog-v2.15.1.json')).json()).find(e => e.key === 'iro_grades');
      on = info.on; window.HubIncluded.group(list, entry); draw(); tab.hidden = false;
    } catch (e) { tab.hidden = false; state.textContent = `Could not load this list: ${e.message || e}`; button.hidden = true; }
  });
})();
