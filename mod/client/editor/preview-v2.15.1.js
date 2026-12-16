/* Item Repair Hub v2.15.1 — Preview tab: your character with everything you wear, in any pose and from any side, with
   costume effects and footprints, and every stone effect to try. Looking only: nothing on the character changes.
   The Stone Enchanter's "Preview an effect" opens this tab. Uses str-player and the launcher's window.irhStage. */
'use strict';
(() => {
  const make = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; };
  const api = request => window.modSettings.itemRepairs(request);
  const tabs = document.querySelector('nav.collection-tabs'), tab = make('button', 'Preview');
  tab.type = 'button'; tab.setAttribute('aria-pressed', 'false');
  tabs.append(tab);
  const panel = make('section', undefined, 'preview-panel');
  panel.hidden = true;
  document.querySelector('.custom-panel').after(panel);

  const POSES = [['idle', 'Stand'], ['walk', 'Walk'], ['sit', 'Sit'], ['ready', 'Ready'], ['attack', 'Attack'], ['hurt', 'Hurt'], ['die', 'Dead']];
  // Worn places: [label, look field or null]. A costume hides the normal item in the same place.
  const PLACES = {
    top: ['Upper headgear', 'accessory2'], mid: ['Middle headgear', 'accessory3'], low: ['Lower headgear', 'accessory'], robe: ['Garment', 'robe'],
    ctop: ['Costume upper', 'accessory2'], cmid: ['Costume middle', 'accessory3'], clow: ['Costume lower', 'accessory'], crobe: ['Costume garment', 'robe'],
    right: ['Weapon', 'weapon'], left: ['Shield', 'shield'], left2: ['Left hand', null], armor: ['Armor', null], shoes: ['Shoes', null], accr: ['Accessory (right)', null], accl: ['Accessory (left)', null],
    sarmor: ['Shadow armor', null], sweapon: ['Shadow weapon', null], sshield: ['Shadow shield', null], sshoes: ['Shadow shoes', null], saccr: ['Shadow earring', null], saccl: ['Shadow pendant', null],
  };
  const BACKS = [['Day', [0.97, 0.96, 0.93]], ['Dusk', [0.42, 0.45, 0.56]], ['Night', [0.08, 0.09, 0.15]]];
  const SHRINK = 17;   // has no animation: the game draws the character at half size
  let table = {effects: {}, items: {}, stones: []}, base = {}, worn = [], off = new Set(), tried = 0;
  let pose = 'idle', direction = 0, back = 1, zoom = 2, player = null, running = false, wasWalking = false;

  // --- the picture ------------------------------------------------------------------------------------------------
  const view = make('canvas'), stageBox = make('div', undefined, 'pv-stage'), poses = make('div', undefined, 'pv-poses');
  view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'Your character');
  for (const [name, label] of POSES) { const b = make('button', label); b.type = 'button'; b.dataset.pose = name; b.onclick = () => { setPose(name); }; poses.append(b); }
  const turn = (label, title, step) => { const b = make('button', label, 'pv-turn'); b.type = 'button'; b.title = title; b.setAttribute('aria-label', title); b.onclick = () => { direction = (direction + step + 8) % 8; stage()?.turn(direction); }; return b; };
  const under = make('div', undefined, 'pv-under'), small = (label, title, click) => { const b = make('button', label); b.type = 'button'; b.title = title; b.onclick = click; return b; };
  const backButton = small('', 'Background: bright effects show best on a dark one', () => { back = (back + 1) % BACKS.length; labels(); });
  const zoomButton = small('', 'Closer or further', () => { zoom = zoom === 1 ? 2 : 1; labels(); });
  under.append(turn('◀', 'Turn left', 1), zoomButton, backButton, small('Reset', 'Everything you wear, standing, facing you', () => { off.clear(); tried = 0; direction = 0; zoom = 2; stage()?.turn(0); setPose('idle'); labels(); dress(); }), turn('▶', 'Turn right', -1));
  stageBox.append(poses, view, under);
  const labels = () => { backButton.textContent = BACKS[back][0]; zoomButton.textContent = zoom === 1 ? 'Closer' : 'Further'; };
  labels();

  const side = make('div', undefined, 'pv-side'), message = make('p'), wornList = make('div', undefined, 'pv-worn'), effectList = make('div', undefined, 'pv-effects');
  message.setAttribute('role', 'status');
  const note = make('p', 'Only shown here, nothing on your character changes.', 'pv-note');
  const effectsTitle = make('h3', 'Try a stone effect');
  const hats = make('label', undefined, 'pv-hats'), hatsBox = make('input');
  hatsBox.type = 'checkbox'; hats.append(hatsBox, ' Show hats above costume hair (in the whole game)');
  hatsBox.onchange = () => api({op: 'hats', value: hatsBox.checked}).catch(e => { message.textContent = e.message; });
  side.append(make('h3', 'What you wear'), wornList, hats, effectsTitle, note, effectList);
  const head = make('div', undefined, 'pv-head'), refresh = small('Read my gear again', 'After you change what you wear', () => scan());
  head.append(make('h2', 'Preview'), refresh);
  const columns = make('div', undefined, 'pv-columns');
  columns.append(stageBox, side);
  panel.append(head, message, columns);

  const stage = () => (window.irhStage?.supported ? window.irhStage : null);
  function setPose(name) {
    pose = name;
    for (const b of poses.children) b.setAttribute('aria-pressed', String(b.dataset.pose === name));
    stage()?.pose(name);
  }
  const shown = item => !off.has(item.id);
  function effects() {
    const ids = worn.filter(shown).flatMap(w => [w.id, ...w.cards].flatMap(id => table.items[id] || []));
    return [...new Set(tried ? [...ids, tried] : ids)];
  }
  function dress() {
    const look = {...base, accessory: 0, accessory2: 0, accessory3: 0, robe: 0, weapon: 0, shield: 0};
    for (const [place, [, field]] of Object.entries(PLACES)) {   // costume rows come later and win
      const item = worn.find(w => w.place === place);
      if (item && field && shown(item)) look[field] = field === 'weapon' || field === 'shield' ? item.id : item.view;
    }
    stage()?.set(look);
    drawn = effects().map(id => table.effects[id]).filter(Boolean);
    for (const b of effectList.querySelectorAll('button')) b.setAttribute('aria-pressed', String(Number(b.dataset.effect) === tried));
    for (const box of wornList.querySelectorAll('input')) box.checked = !off.has(Number(box.dataset.item));
    // Footprints only show while walking.
    const feet = !!drawn.length && drawn.some(e => e.foot) && !!tried && !!table.effects[tried]?.foot;
    if (feet && !wasWalking) setPose('walk');
    wasWalking = feet;
  }
  let drawn = [];
  function tick(time) {
    if (panel.hidden) { running = false; return; }
    requestAnimationFrame(tick);
    const person = stage()?.frame();
    if (!person || !player) return;
    player.draw({now: time / 1000, effects: drawn, direction, walking: pose === 'walk', zoom, back: BACKS[back][1], person, small: effects().includes(SHRINK)});
  }

  // --- lists ------------------------------------------------------------------------------------------------------
  function drawWorn(info) {
    // One row per item: headgear for several places, and a two-handed weapon, are worn in more than one.
    const rows = worn.filter((w, i) => worn.findIndex(o => o.id === w.id) === i);
    wornList.replaceChildren(...rows.map(w => {
      const [label, field] = PLACES[w.place], row = make(field ? 'label' : 'div', undefined, 'pv-item'), it = info.get(w.id);
      const fx = [w.id, ...w.cards].some(id => table.items[id]);
      if (field || fx) { const box = make('input'); box.type = 'checkbox'; box.checked = shown(w); box.dataset.item = w.id; box.onchange = () => { if (box.checked) off.delete(w.id); else off.add(w.id); dress(); }; row.append(box); }
      else row.append(make('span', '', 'pv-nobox'));
      if (it?.icon) { const img = make('img'); img.src = it.icon; img.alt = ''; row.append(img); }
      const text = make('span', it?.name || `Item ${w.id}`);
      const hidden = field && !w.place.startsWith('c') && worn.some(o => o.place === 'c' + w.place);
      text.append(make('small', label + (hidden ? ', under your costume' : field ? '' : ', not drawn by the game') + (fx ? ', has an effect' : '')));
      row.append(text);
      return row;
    }));
    if (!worn.length) wornList.append(make('p', 'You wear nothing.', 'pv-note'));
  }
  function drawEffects() {
    effectList.replaceChildren(...table.stones.map(([id, name]) => {
      const b = make('button', name.replace(/ (Stone|Effect)$/i, '')), e = table.effects[id], can = e || id === SHRINK;
      b.type = 'button'; b.dataset.effect = id; b.setAttribute('aria-pressed', 'false');
      if (!can) { b.disabled = true; b.title = 'The game files have no picture for this one'; b.append(make('small', 'no picture')); }
      else if (e && e.game === 0) { b.title = 'This shows here, but the game itself does not draw it yet'; b.append(make('small', 'only here')); }
      else if (e?.foot) b.append(make('small', 'footprints'));
      b.onclick = async () => {
        tried = tried === id ? 0 : id;
        if (tried) { zoom = 1; labels(); }   // effects need the room
        dress();
        if (tried && e) { await player?.ready(e); if (player?.failed(e)) message.textContent = 'This effect could not be loaded from the game files.'; }
      };
      return b;
    }));
  }
  async function scan() {
    message.textContent = 'Reading what you wear…';
    try {
      const reply = String(await api({op: 'look'})), [ok, kind, looks, items] = reply.split('|');
      if (ok !== 'OK' || kind !== 'look') throw Error('The game server did not answer. Log in with a character first.');
      const [job, sex, hair, headpalette, bodypalette, body] = looks.split(',').map(Number);
      base = {job, sex, head: hair, headpalette, bodypalette, body};
      worn = (items || '').split(';').filter(Boolean).map(s => { const [place, id, view, ...cards] = s.split(','); return {place, id: Number(id), view: Number(view), cards: cards.map(Number).filter(n => n > 0)}; }).filter(w => PLACES[w.place] && w.id > 0);
      const order = Object.keys(PLACES);
      worn.sort((a, b) => (PLACES[b.place][1] ? 1 : 0) - (PLACES[a.place][1] ? 1 : 0) || (b.place[0] === 'c') - (a.place[0] === 'c') || order.indexOf(a.place) - order.indexOf(b.place));
      const ids = [...new Set(worn.map(w => w.id))];
      const info = new Map((ids.length ? (await api({op: 'itemInfo', ids})).items : []).map(i => [i.id, i]));
      drawWorn(info);
      message.textContent = '';
    } catch (e) { message.textContent = e.message || String(e); }
    dress();
  }
  async function open(wantEffects) {
    window.dispatchEvent(new CustomEvent('hub-tab', {detail: 'preview'}));   // closes Live changes
    for (const s of ['.custom-panel', '.toolbar', '.workspace', '.grade-panel']) { const n = document.querySelector(s); if (n) n.hidden = true; }
    for (const b of tabs.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === tab));
    window.HubShell?.openSheet(false);
    panel.hidden = false;
    if (!stage()) { columns.hidden = true; refresh.hidden = true; message.textContent = 'The preview needs the game itself: open this window in game.'; return; }
    if (!player) { view.width = view.height = stage().size; player = window.HubStr.create(view); if (!player) message.textContent = 'This computer can\'t draw the preview (WebGL is off).'; }
    stage().turn(direction); setPose(pose);
    if (!running) { running = true; requestAnimationFrame(tick); }
    if (wantEffects) { zoom = 1; labels(); effectsTitle.scrollIntoView({block: 'start'}); }
    api({op: 'hats'}).then(v => { hats.hidden = !v.supported; hatsBox.checked = v.on; }).catch(() => { hats.hidden = true; });
    await scan();
    if (wantEffects) effectsTitle.scrollIntoView({block: 'start'});
  }
  tab.onclick = () => open(false);
  tabs.addEventListener('click', e => { if (e.target !== tab && e.target.closest('button')) { panel.hidden = true; tab.setAttribute('aria-pressed', 'false'); } });
  // The launcher calls this when the Stone Enchanter asks for the preview, maybe before this page is ready.
  let ready = false, wanted = false;
  window.irhOpenPreview = () => { if (ready) open(true); else wanted = true; };
  window.addEventListener('hub-ready', async () => {
    try { table = await (await fetch('preview-effects-v2.15.1.json')).json(); } catch { message.textContent = 'The list of effects could not be loaded.'; }
    drawEffects();
    // The Stone Enchanter is a renewal NPC.
    api({op: 'castGrade'}).then(i => { if (i.era === 'renewal') note.textContent = 'Only shown here. The Stone Enchanter in Prontera (164, 172) puts it on a costume.'; }).catch(() => {});
    ready = true;
    if (wanted) open(true);
  });
  window.HubPreview = {state: () => ({worn, off: [...off], tried, pose, direction, drawn, base})};
})();
