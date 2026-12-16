/* Item Repair Hub v2.15.1: plays the game's effect animations (.str) and footprints behind and over the character
   picture. The maths and the blending are the game client's own (StrEffect, FootprintTrail), in pixels around the feet. */
'use strict';
(() => {
  const ROOT = '/data/texture/effect/', url = path => ROOT + path.split('/').map(encodeURIComponent).join('/');
  const folder = path => path.slice(0, path.lastIndexOf('/') + 1);

  // --- files ------------------------------------------------------------------------------------------------------
  function readStr(buffer) {
    const v = new DataView(buffer), bytes = new Uint8Array(buffer);
    let p = 0;
    const u32 = () => { p += 4; return v.getUint32(p - 4, true); }, f32 = () => { p += 4; return v.getFloat32(p - 4, true); };
    const many = n => Array.from({length: n}, f32);
    if (String.fromCharCode(...bytes.subarray(0, 4)) !== 'STRM') throw Error('not an effect file');
    p = 4;
    if (u32() !== 148) throw Error('unknown effect version');
    const str = {fps: u32(), maxKey: u32(), layers: []}, layers = u32();
    p += 16;
    for (let l = 0; l < layers; l++) {
      const names = Array.from({length: u32()}, () => {
        const raw = bytes.subarray(p, p + 128), end = raw.indexOf(0);
        p += 128;
        return String.fromCharCode(...raw.subarray(0, end < 0 ? 128 : end));
      });
      const keys = Array.from({length: u32()}, () => ({frame: v.getInt32((p += 4) - 4, true), type: u32(), pos: many(2), uv: many(8), xy: many(8),
        aniframe: f32(), anitype: u32(), delay: f32(), angle: f32() / (1024 / 360), color: many(4).map(c => c / 255), src: u32(), dst: u32(), preset: u32()}));
      str.layers.push({names, keys});
    }
    return str;
  }
  // One layer at one moment, or null when it shows nothing (the client's calculateAnimation).
  function layerAt({names, keys}, time) {
    let last = 0, lastBase = 0, b = -1, m = -1;
    keys.forEach((k, i) => {
      if (k.frame <= time) { if (k.type === 0) b = i; if (k.type === 1) m = i; }
      last = Math.max(last, k.frame);
      if (k.type === 0) lastBase = Math.max(lastBase, k.frame);
    });
    if (b < 0 || (m < 0 && last < time)) return null;
    const base = keys[b], move = keys[m], t = time - base.frame;
    if (m !== b + 1 || move.frame !== base.frame) return move && lastBase <= base.frame ? null : {...base, picture: base.aniframe | 0};
    const add = (a, d) => a.map((n, i) => n + d[i] * t), count = names.length;
    const picture = {1: () => base.aniframe + move.aniframe * t, 2: () => Math.min(base.aniframe + move.delay * t, count - 1),
      3: () => (base.aniframe + move.delay * t) % count, 4: () => (base.aniframe - move.delay * t) % count}[move.anitype]?.() ?? 0;
    return {src: base.src, dst: base.dst, color: add(base.color, move.color), xy: add(base.xy, move.xy), pos: add(base.pos, move.pos), angle: base.angle + move.angle * t, picture: picture | 0};
  }
  function readTga(buffer) {
    const b = new Uint8Array(buffer), type = b[2], w = b[12] | b[13] << 8, h = b[14] | b[15] << 8, n = b[16] / 8, out = new ImageData(w, h);
    if ((type !== 2 && type !== 10) || (n !== 3 && n !== 4)) throw Error('unknown picture');
    let p = 18 + b[0], i = 0;
    const put = at => {
      const y = b[17] & 32 ? i / w | 0 : h - 1 - (i / w | 0), x = b[17] & 16 ? w - 1 - i % w : i % w, o = (y * w + x) * 4;
      out.data.set([b[at + 2], b[at + 1], b[at], n === 4 ? b[at + 3] : 255], o); i++;
    };
    while (i < w * h && p < b.length) {
      if (type === 2) { put(p); p += n; continue; }
      const head = b[p++];
      for (let k = 0; k <= (head & 127) && i < w * h; k++) { put(p); if (!(head & 128)) p += n; }
      if (head & 128) p += n;
    }
    return out;
  }
  async function readPicture(path) {
    const res = await fetch(url(path));
    if (!res.ok) return null;
    if (/\.tga$/i.test(path)) return readTga(await res.arrayBuffer());
    const ext = path.slice(-3).toLowerCase();
    const bitmap = await createImageBitmap(new Blob([await res.arrayBuffer()], {type: 'image/' + ext}), {premultiplyAlpha: 'none'});
    const c = new OffscreenCanvas(bitmap.width, bitmap.height), x = c.getContext('2d');
    x.drawImage(bitmap, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height);
    if (ext === 'bmp') for (let i = 0; i < d.data.length; i += 4) if (d.data[i] > 230 && d.data[i + 1] < 20 && d.data[i + 2] > 230) d.data.fill(0, i, i + 4);   // magenta is see-through
    return d;
  }

  // --- drawing ----------------------------------------------------------------------------------------------------
  const VERTEX = 'attribute vec2 at;attribute vec2 uv;uniform vec2 size;varying vec2 t;void main(){t=uv;gl_Position=vec4(at.x/size.x*2.-1.,1.-at.y/size.y*2.,0.,1.);}';
  const PIXEL = 'precision mediump float;varying vec2 t;uniform sampler2D pic;uniform vec4 tint;uniform bool effect;void main(){vec4 c=texture2D(pic,t);if(c.a==0.||(effect&&c.r==0.&&c.g==0.&&c.b==0.))discard;gl_FragColor=c*tint;}';
  function create(canvas) {
    const gl = canvas.getContext('webgl', {alpha: false, antialias: false, preserveDrawingBuffer: true});
    if (!gl) return null;
    const program = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, PIXEL]]) { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s); }
    gl.linkProgram(program); gl.useProgram(program);
    const at = gl.getAttribLocation(program, 'at'), uv = gl.getAttribLocation(program, 'uv'), U = n => gl.getUniformLocation(program, n), uSize = U('size'), uTint = U('tint'), uEffect = U('effect');
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.enableVertexAttribArray(at); gl.enableVertexAttribArray(uv);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 16, 8);
    gl.enable(gl.BLEND);
    // Direct3D blend numbers, as stored in the effect files.
    const BLEND = {1: gl.ZERO, 2: gl.ONE, 3: gl.SRC_COLOR, 4: gl.ONE_MINUS_SRC_COLOR, 5: gl.SRC_ALPHA, 6: gl.ONE_MINUS_SRC_ALPHA, 7: gl.DST_ALPHA, 8: gl.ONE_MINUS_DST_ALPHA, 9: gl.DST_COLOR, 10: gl.ONE_MINUS_DST_COLOR, 11: gl.SRC_ALPHA_SATURATE};
    const texture = (source, sharp) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, sharp ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, sharp ? gl.NEAREST : gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      return t;
    };
    // corners: top left, top right, bottom left, bottom right, in canvas pixels.
    function quad(pic, corners, tint, src, dst, effect) {
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(corners.flatMap(([x, y], i) => [x, y, i & 1, i >> 1])), gl.STREAM_DRAW);
      gl.bindTexture(gl.TEXTURE_2D, pic);
      gl.uniform4fv(uTint, tint); gl.uniform1i(uEffect, effect ? 1 : 0);
      gl.blendFunc(src, dst);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    const files = new Map(), person = texture(null, true);
    const load = (key, make) => { if (!files.has(key)) { const f = {value: null}; files.set(key, f); f.done = make().then(v => { f.value = v; }, () => { f.failed = true; }); } return files.get(key); };
    const picture = path => load(path, async () => { const p = await readPicture(path); return p && texture(p); });
    const animation = path => load(path, async () => {
      const str = readStr(await (await fetch(url(path))).arrayBuffer());
      await Promise.all(str.layers.flatMap(l => l.names.map(n => picture(folder(path) + n).done)));
      for (const l of str.layers) l.pics = l.names.map(n => picture(folder(path) + n).value);
      return str;
    });

    // view: {x, y, zoom}, the feet on the canvas. Draws an effect file at (x, y) pixels from the feet.
    function playStr(view, str, time, x, y, scale, turn) {
      for (const layer of str.layers) {
        const a = layerAt(layer, time), pic = a && layer.pics[a.picture];
        if (!pic) continue;
        const spin = (a.angle + turn) * Math.PI / 180, c = Math.cos(spin), s = Math.sin(spin);
        const t = turn * Math.PI / 180, px = (a.pos[0] - 320) * scale, py = (a.pos[1] - 320) * scale;
        const ox = x + px * Math.cos(t) - py * Math.sin(t), oy = y + px * Math.sin(t) + py * Math.cos(t);
        quad(pic, [[0, 4], [1, 5], [3, 7], [2, 6]].map(([i, j]) => {
          const cx = a.xy[i] * scale, cy = a.xy[j] * scale;
          return [view.x + (ox + cx * c - cy * s) * view.zoom, view.y + (oy + cx * s + cy * c) * view.zoom];
        }), a.color, BLEND[a.src] ?? gl.SRC_ALPHA, BLEND[a.dst] ?? gl.ONE_MINUS_SRC_ALPHA, true);
      }
    }
    let prints = [], walked = 0, left = true, lastTime = 0;
    const SPEED = 90;   // shortcut: prints drift at 90 pixels a second, not the game's walking speed (they would leave the picture at once)
    const facing = direction => [-Math.sin(direction * Math.PI / 4), Math.cos(direction * Math.PI / 4) * 0.7];
    function feet(view, effects, scene, now) {
      const gone = Math.min(now - lastTime, 0.1), [dx, dy] = facing(scene.direction), turn = Math.atan2(dy, dx) * 180 / Math.PI + 90;
      lastTime = now;
      if (scene.walking) { walked += gone * SPEED; for (const p of prints) { p.x -= dx * gone * SPEED; p.y -= dy * gone * SPEED; } }
      for (const e of effects) if (scene.walking && walked >= Math.sqrt(e.stride) * 7) {
        const side = (left ? -1 : 1) * e.gap * 7;
        prints.push({e, file: left ? e.file : e.right, x: -dy * side, y: dx * side * 0.7, born: now, turn});
      }
      if (effects.length && walked >= Math.sqrt(effects[0].stride) * 7) { walked = 0; left = !left; }
      prints = prints.filter(p => effects.includes(p.e) && now - p.born < 10);
      for (const p of prints) {
        if (/\.str$/i.test(p.file)) {
          const str = animation(p.file).value;
          if (str && (now - p.born) * str.fps < str.maxKey) playStr(view, str, (now - p.born) * str.fps, p.x, p.y + 17.5, p.e.foot * 7, p.e.turn ? p.turn : 0);
        } else {
          const pic = picture(p.file).value, r = p.e.foot * 7, a = p.turn * Math.PI / 180;
          if (pic) quad(pic, [[-r, -r], [r, -r], [-r, r], [r, r]].map(([x, y]) => [view.x + (p.x + x * Math.cos(a) - y * Math.sin(a)) * view.zoom, view.y + (p.y + (x * Math.sin(a) + y * Math.cos(a)) * 0.7) * view.zoom]), [1, 1, 1, 0.98 * (1 - (now - p.born) / 10)], gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, false);
        }
      }
    }
    // scene: {now, effects, direction, walking, zoom, back: [r, g, b], person: canvas, small}
    function draw(scene) {
      const {now, zoom} = scene, W = canvas.width, H = canvas.height, view = {x: W / 2, y: H * 0.8, zoom};
      gl.viewport(0, 0, W, H); gl.uniform2f(uSize, W, H);
      gl.clearColor(...scene.back, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      const size = scene.small ? 0.5 : 1;
      const body = e => { const str = animation(e.file).value; if (str) playStr(view, str, now * str.fps % str.maxKey, e.x * 7 * size, -e.y * 7 * size, size, 0); };
      feet(view, scene.effects.filter(e => e.foot), scene, now);
      for (const e of scene.effects) if (!e.foot && e.back) body(e);
      if (scene.person) {
        gl.bindTexture(gl.TEXTURE_2D, person);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene.person);
        const p = scene.person, z = zoom * size, x = view.x - p.width / 2 * z, y = view.y - p.height * 0.8 * z;
        quad(person, [[x, y], [x + p.width * z, y], [x, y + p.height * z], [x + p.width * z, y + p.height * z]], [1, 1, 1, 1], gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, false);
      }
      for (const e of scene.effects) if (!e.foot && !e.back) body(e);
    }
    const ready = e => Promise.all([e.file, e.right].filter(Boolean).map(f => (/\.str$/i.test(f) ? animation : picture)(f).done));
    return {draw, ready, failed: e => !!files.get(e.file)?.failed};
  }
  window.HubStr = {create, readStr, layerAt, readTga};
})();
