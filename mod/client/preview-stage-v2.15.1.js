// Item Repair Hub v2.15.1: the character for the editor's Preview tab. The game's own api.screens.stage draws it on a
// hidden canvas in the game page; the editor (same origin, in a frame) copies that picture and adds the effects.
const SIZE = 360, FEET = 0.8, IDLE_MS = 2000;
export function previewStage(api, isOpen) {
  const host = document.createElement('div'), canvas = document.createElement('canvas');
  host.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;pointer-events:none';
  canvas.width = canvas.height = SIZE;
  host.append(canvas);
  let stage = null, actor = null, used = 0, look = {}, place = {x: 0.5, y: FEET, direction: 0}, pose = 'idle', timer = 0;
  function stop() { clearInterval(timer); timer = 0; stage?.dispose(); stage = actor = null; host.remove(); }
  function start() {
    document.body.append(host);
    stage = api.screens.stage(canvas, {scale: 1});
    actor = stage.add(look, {...place, action: pose, shadow: true});
    timer = setInterval(() => { if (performance.now() - used > IDLE_MS || !isOpen()) stop(); }, 1000);
  }
  return {
    size: SIZE, feet: FEET, supported: typeof api.screens?.stage === 'function',
    // Called for every picture the tab draws; the stage stops by itself when nobody looks.
    frame() { used = performance.now(); if (!isOpen()) return null; if (!stage) start(); return canvas; },
    set(next) { look = {...next}; actor?.set(look); },
    turn(direction) { place = {...place, direction}; actor?.place(place); },
    pose(name) { pose = name; actor?.action(name); },
    stop,
  };
}
