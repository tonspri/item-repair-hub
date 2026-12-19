// Item Repair Hub v2.16.1: how costumes are drawn. Two fixes, for every character and window:
// 1. Hats above costume hair. The client draws lower headgear last, and costume hair is lower headgear, so it covered
//    every hat. It now draws lower, then middle, then upper.
// 2. The Equip, Switch Equip and item preview pictures are 55 pixels wide, so wings and carts were cut off.

// Ids in drawing order. An item worn in several positions counts as its highest one.
export function hatOrder(lower, middle, upper) {
  const order = [];
  for (const id of [lower, middle, upper]) {
    if (!(id > 0)) continue;
    const at = order.indexOf(id);
    if (at >= 0) order.splice(at, 1);
    order.push(id);
  }
  return order;
}

// The client has no setting for the order and Client API 1 has no hook for it, so this catches the character class once,
// while api.screens.stage makes a character, and wraps its renderEntity. If a later client changes, nothing happens.
export function hatsAboveHair(api) {
  let proto = null, on = true, tries = 0;
  const drawOriginal = new WeakMap();
  // The client's drawing order of its three headgear fields, first to last.
  const FIELDS = ['accessory3', 'accessory2', 'accessory'];
  function renderEntity(...args) {
    const draw = drawOriginal.get(this);
    if (!on) return draw.apply(this, args);
    const {_accessory: lower, _accessory3: middle, _accessory2: upper, files} = this;
    const order = hatOrder(lower, middle, upper);
    // Nothing to change unless a lower headgear is worn together with another one.
    if (!(lower > 0) || order.length < 2 || !files) return draw.apply(this, args);
    const was = FIELDS.map(f => [f, this['_' + f], files[f]]);
    const fileOf = id => was.find(w => w[1] === id)[2];
    const set = (f, id, file) => { this['_' + f] = id; files[f] = file; };
    try {
      FIELDS.forEach((f, i) => (i < order.length ? set(f, order[i], fileOf(order[i])) : set(f, 0, files[f])));
      return draw.apply(this, args);
    } finally { for (const w of was) set(...w); }
  }
  function install() {
    if (proto || tries > 4 || !api.screens?.stage) return;
    tries++;
    let stage = null;
    Object.defineProperty(Object.prototype, 'renderEntity', {configurable: true, set(draw) {
      proto = Object.getPrototypeOf(this);
      Object.defineProperty(this, 'renderEntity', {value: draw, writable: true, configurable: true, enumerable: true});
    }});
    try { stage = api.screens.stage(document.createElement('canvas')); stage.add({}); } catch { /* keeps the client's order */ }
    finally { delete Object.prototype.renderEntity; stage?.dispose(); }
    if (!proto || proto === Object.prototype) { proto = null; return; }
    Object.defineProperty(proto, 'renderEntity', {configurable: true, get() { return drawOriginal.has(this) ? renderEntity : undefined; }, set(draw) { drawOriginal.set(this, draw); }});
    sweep();
    // Windows that made their character earlier (another player's equipment) call set() on it before they draw it.
    const setLook = proto.set;
    if (typeof setLook === 'function') proto.set = function set(...args) { adopt(this); return setLook.apply(this, args); };
  }
  // Characters made before install carry their own renderEntity.
  function adopt(e) { if (Object.hasOwn(e, 'renderEntity')) { const draw = e.renderEntity; delete e.renderEntity; e.renderEntity = draw; } }
  function sweep() {
    proto?.constructor?.Manager?.forEach?.(adopt);
  }
  const offs = [
    api.on('ui:append', c => { if (/^(WinLogin|CharSelect)/.test(c.name)) install(); }, {replay: true}),
    api.on('map:enter', () => { install(); sweep(); }, {replay: true}),
  ];
  return {
    installed: () => !!proto,
    set(value) { on = !!value; },
    dispose() {
      on = false;
      for (const off of offs) off?.();
    },
  };
}

// Extra room around the client's 55-pixel picture: left, top, right, bottom. The client draws at a fixed spot (30, 130)
// on that canvas, so the picture is moved by the same amount.
const ROOM = {left: 70, top: 30, right: 70, bottom: 10};
export function widePictures(api) {
  const done = new Map();
  function widen(canvas, room, move) {
    if (done.has(canvas) || canvas.width > 60) return;
    const ctx = canvas.getContext('2d'), {width, height} = canvas, css = canvas.style.cssText;
    canvas.width = width + room.left + room.right;
    canvas.height = height + room.top + room.bottom;
    canvas.style.cssText = `${css};position:relative;z-index:0;pointer-events:none;max-width:none;margin:${-room.top}px ${-room.right}px ${-room.bottom}px ${-room.left}px`;
    // The client moves to each sprite's place with one translate() from the corner.
    if (move) ctx.translate = (x, y) => CanvasRenderingContext2D.prototype.translate.call(ctx, x + room.left, y + room.top);
    done.set(canvas, () => { delete ctx.translate; canvas.width = width; canvas.height = height; canvas.style.cssText = css; });
  }
  const off = api.on('ui:append', ({name, root}) => {
    if (!root?.querySelectorAll) return;
    const equip = /^(Equipment|SwitchEquip|PlayerViewEquip|PlayerEquip)/.test(name);
    if (!equip && name !== 'ItemPreview') return;
    for (const canvas of root.querySelectorAll('canvas')) {
      if (equip) widen(canvas, ROOM, true);
      else widen(canvas, {left: 50, right: 50, top: 0, bottom: 0}, false);   // this one centres on the canvas by itself
    }
    if (equip && !root.querySelector('style[data-irh]')) {
      const style = document.createElement('style');
      style.dataset.irh = '';
      style.textContent = '.col1 .item, .col3 .item, .ammo { position: relative; z-index: 1; } .ammo { position: absolute; }';   // names stay readable over wings
      (root.querySelector('[id^=Equipment],[id^=SwitchEquip],[id^=Player]') || root).append(style);
    }
  }, {replay: true});
  return () => { off?.(); for (const undo of done.values()) undo(); done.clear(); };
}
