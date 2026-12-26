// Animated guide characters: one still portrait, moved by a small shader (breath, head tilt, hair and cloth, blinking, a happy
// face when pointed at). Classic script, defines window.GuideAnim = { characters, create }. Based on hub-skia-reference.js.
(() => {
// in the picture's own pixels. box: the part shown; tall: height in the window; head: centre and radius; neck: what the head
// turns on; hip: what stands still; eyes: centre and radius; face: where the smile picture replaces the art;
// sway: centre, radius, how far (x, y), phase. Blink: `blink` picture, else the smile
// picture has them closed; open: true has no picture with closed eyes and does not blink.
const characters = {
    skia: { name: 'Skia Nerius', art: 'ep16_skia_nerius01.png', smile: 'ep16_skia_nerius03.png', box: [42, 0, 316, 520], tall: 352, head: [205, 85, 95, 85], neck: [210, 165], hip: 330, eyes: [[189, 101, 20, 17], [243, 105, 19, 16]], face: [214, 113, 54, 46], sway: [[90, 175, 52, 75, 5, 2, 0], [310, 175, 52, 75, 5, 2, 0.7], [210, 205, 40, 45, 1.5, 2, 1.2], [130, 420, 60, 60, 4, 1, 1.8], [290, 420, 50, 60, 4, 1, 2.3]] },
    maura: { name: 'Maura', open: true, art: '4job_maura_01.png', smile: '4job_maura_02.png', box: [20, 95, 430, 550], tall: 352, head: [242, 200, 95, 100], neck: [245, 290], hip: 450, eyes: [[272, 223, 19, 14]], face: [248, 261, 34, 20], sway: [[172, 262, 35, 45, 4, 2, 0], [318, 262, 35, 45, 4, 2, 0.7], [62, 500, 55, 80, 4, 1, 1.8], [395, 505, 50, 80, 4, 1, 2.3]] },
    elyumina: { name: 'Elyumina', open: true, art: 'ep171_elyumina01.png', smile: 'ep171_elyumina04.png', box: [0, 0, 454, 610], tall: 352, head: [205, 82, 90, 80], neck: [208, 155], hip: 420, eyes: [[209, 98, 20, 11]], face: [203, 139, 30, 18], sway: [[94, 97, 30, 32, 0, 4, 0], [390, 540, 55, 80, 5, 1.5, 0.8], [215, 30, 55, 30, 2, 1, 1.5], [45, 545, 40, 70, 3, 1, 2.2]] },
    maggi: { name: 'Maggi', open: true, art: '4job_maggi_01.png', smile: '4job_maggi_04.png', box: [15, 110, 355, 535], tall: 352, head: [170, 230, 100, 100], neck: [178, 310], hip: 430, eyes: [[133, 254, 19, 18], [185, 250, 22, 20]], face: [156, 289, 24, 17], sway: [[258, 325, 45, 75, 5, 2, 0], [292, 225, 24, 30, 3, 2, 1.5], [318, 460, 38, 35, 3, 1.5, 0.9], [345, 545, 30, 50, 3, 1, 1.8], [70, 610, 50, 40, 3, 1, 2.3]] },
    spica: { name: 'Spica Nerius', open: true, art: 'ep16_spica_nerius01.png', smile: 'ep16_spica_nerius07.png', box: [15, 0, 420, 620], tall: 352, head: [222, 145, 95, 110], neck: [228, 240], hip: 400, eyes: [[199, 186, 19, 12], [256, 183, 19, 12]], face: [228, 219, 22, 13], sway: [[155, 55, 35, 60, 4, 1, 0], [182, 255, 20, 35, 2.5, 1, 0.6], [258, 305, 25, 55, 3.5, 1.5, 1.2], [105, 560, 60, 70, 5, 1, 1.8], [410, 600, 32, 50, 4, 1, 2.3]] },
    katsua: { name: 'Katsua', art: 'katsua01.png', smile: 'katsua02.png', box: [0, 30, 362, 543], tall: 352, head: [172, 115, 95, 95], neck: [180, 195], hip: 370, eyes: [[158, 135, 23, 21], [211, 133, 20, 20]], face: [185, 153, 62, 55], sway: [[55, 275, 45, 75, 5, 2, 0], [176, 42, 35, 18, 2, 1, 1], [298, 448, 32, 55, 4, 1, 1.5], [45, 540, 60, 40, 3, 1, 2.3]] },
    lunain: { name: 'Lunain', open: true, art: 'lunain01.png', smile: 'lunain03.png', box: [15, 25, 325, 548], tall: 352, head: [180, 110, 90, 95], neck: [185, 195], hip: 370, eyes: [[152, 141, 20, 14], [213, 139, 20, 14]], face: [182, 180, 24, 15], sway: [[283, 150, 32, 60, 4, 2, 1.2], [318, 420, 30, 65, 5, 1.5, 0.7], [72, 420, 20, 40, 2.5, 1, 0], [62, 545, 35, 40, 3, 1, 2]] },
    iwin: { name: 'Iwin', art: 'ep19_iwin01.png', smile: 'ep19_iwin04.png', blink: 'ep19_iwin05.png', box: [10, 0, 716, 720], tall: 300, head: [290, 200, 200, 180], neck: [310, 340], hip: 640, eyes: [[228, 217, 30, 27], [305, 219, 34, 27]], face: [266, 221, 85, 40], sway: [[305, 35, 50, 40, 7, 2, 1], [660, 290, 65, 80, 8, 4, 0], [45, 430, 40, 70, 4, 3, 1.6]] },
};

const VERT = 'attribute vec2 p; uniform vec4 box; varying vec2 v; void main() { v = box.xy + vec2(p.x * .5 + .5, .5 - p.y * .5) * box.zw; gl_Position = vec4(p, 0., 1.); }';
const frag = (EYES, SWAY) => `precision highp float; varying vec2 v; uniform sampler2D art, happy, shut; uniform vec2 size, neck; uniform vec4 head, face, eyes[${EYES}], at[${SWAY}], by[${SWAY}]; uniform float hip, t, turn, breath, blink, smile;
vec4 look(sampler2D s, vec2 q) { vec2 u = q / size; return u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1. ? vec4(0.) : texture2D(s, u); }
void main() {
    vec2 q = v; float up = clamp((hip - q.y) / hip, 0., 1.);
    q.x += up * up * 3. * sin(t * .7); q.y += breath * smoothstep(0., .45, up);
    float w = 1. - smoothstep(.75, 1.35, length((q - head.xy) / head.zw)); vec2 r = q - neck; q += w * turn * vec2(-r.y, r.x);
    vec2 d = vec2(0.); for (int i = 0; i < ${SWAY}; i++) { vec2 k = (q - at[i].xy) / at[i].zw; d += exp(-dot(k, k) * 1.6) * by[i].xy * sin(t * 1.5 - by[i].z) * 1.4; } q -= d;
    float lid = 0.; for (int i = 0; i < ${EYES}; i++) lid = max(lid, 1. - smoothstep(.85, 1.1, length((q - eyes[i].xy) / eyes[i].zw)));
    vec4 c = mix(mix(look(art, q), look(shut, q), blink * lid), look(happy, q), smile * (1. - smoothstep(.85, 1.1, length((q - face.xy) / face.zw))));
    float rim = 0.; for (int i = 0; i < 8; i++) { float a = float(i) * .7854; rim = max(rim, look(art, q + 2.4 * vec2(cos(a), sin(a))).a); }
    gl_FragColor = c + vec4(1.) * rim * (1. - c.a); }`;

// { canvas, load(zoom), start, greet, dispose, debug }: canvas stays hidden until the picture is there; start() runs until the
// canvas is out of sight. debug({t, smile, blink}) freezes that state (for screenshots).
function create(key, loadPicture) {
    const L = characters[key], canvas = Object.assign(document.createElement('canvas'), { hidden: true }), still = matchMedia('(prefers-reduced-motion: reduce)');
    canvas.setAttribute('aria-hidden', 'true'); canvas.style.height = `${L.tall}px`; canvas.style.aspectRatio = `${L.box[2]} / ${L.box[3]}`;
    let gl = null, prog = null, pics = null, on = 0, last = 0, shut = 0, nextBlink = 0, glad = 0, joy = 0, t = 0, held = null;
    const u = n => gl.getUniformLocation(prog, n);
    async function setup() {
        gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
        if (!gl) { const [x, y, w, h] = L.box; canvas.width = w; canvas.height = h; canvas.getContext('2d')?.drawImage(pics[0], -x, -y); return; }   // no 3D: stands still
        prog = gl.createProgram();
        for (const [k, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag(L.eyes.length, L.sway.length)]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(prog, o); }
        gl.linkProgram(prog);
        // the graphics driver takes a third of a second for this: ask now and then instead of holding the game up
        const par = gl.getExtension('KHR_parallel_shader_compile'); while (par && gl && !gl.isContextLost() && !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 30));
        if (!gl || gl.isContextLost()) return;
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(`guide shader: ${gl.getProgramInfoLog(prog)}`);
        gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        const [art, smile, blink] = pics;
        [art, smile || art, blink || (L.open ? art : smile || art)].forEach((pic, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x); });
        gl.uniform1i(u('art'), 0); gl.uniform1i(u('happy'), 1); gl.uniform1i(u('shut'), 2); gl.uniform2f(u('size'), art.width, art.height); gl.uniform4fv(u('box'), L.box); gl.uniform4fv(u('head'), L.head); gl.uniform2fv(u('neck'), L.neck); gl.uniform1f(u('hip'), L.hip); gl.uniform4fv(u('face'), L.face);
        gl.uniform4fv(u('eyes'), L.eyes.flat()); gl.uniform4fv(u('at'), L.sway.flatMap(s => s.slice(0, 4))); gl.uniform4fv(u('by'), L.sway.flatMap(s => [s[4], s[5], s[6], 0]));
        gl.drawArrays(gl.TRIANGLES, 0, 3);   // the first drawing is the slow one: here, while nobody looks
    }
    function paint(breathJoy, blink, smile) {
        const r = canvas.getBoundingClientRect(), w = Math.round(r.width * devicePixelRatio), h = Math.round(r.height * devicePixelRatio);
        if (Math.abs(canvas.width - w) > 2 || Math.abs(canvas.height - h) > 2) { canvas.width = w; canvas.height = h; }   // a new size waits for the graphics card: only when it matters
        gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform1f(u('t'), t); gl.uniform1f(u('breath'), 1.6 * Math.sin(t * 1.9) + breathJoy * 2); gl.uniform1f(u('turn'), 0.022 * Math.sin(t * 0.8) + 0.05 * breathJoy); gl.uniform1f(u('blink'), blink); gl.uniform1f(u('smile'), smile); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function draw(now) {
        const dt = Math.min(100, now - last) / 1000;
        last = now; if (!still.matches) t += dt;
        if (now > nextBlink) { shut = now; nextBlink = now + 2600 + Math.random() * 3600; }
        joy += ((now < glad ? 1 : 0) - joy) * Math.min(1, dt * 14);
        const b = Math.max(0, 1 - Math.abs(now - shut - 90) / 90), smile = pics[1] && joy > 0.02 ? joy : 0;
        paint(joy, still.matches || smile ? 0 : b, smile);
    }
    function frame(now) {
        if (!gl || held || !canvas.checkVisibility()) { on = 0; return; }
        if (now - last > 30) draw(now);   // about 30 pictures a second is plenty for a breath
        on = requestAnimationFrame(frame);
    }
    canvas.addEventListener('pointerenter', () => { glad = performance.now() + 1800; });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; canvas.hidden = true; }); canvas.addEventListener('webglcontextrestored', () => setup().then(() => { canvas.hidden = false; start(); }).catch(() => {}));
    function start() { if (gl && !on && !held) { last = performance.now(); on = requestAnimationFrame(frame); } }
    let asked = null;   // the pictures are fetched once, when the window is first wanted
    const load = zoom => (asked ||= Promise.all([L.art, L.smile, L.blink].map(f => f ? loadPicture(f) : null)).then(async p => { pics = p; if (!p[0]) return; const h = L.tall * zoom * devicePixelRatio; canvas.width = Math.round(h * L.box[2] / L.box[3]); canvas.height = Math.round(h); await setup(); canvas.hidden = false; start(); }).catch(e => console.warn('guide', key, e?.message || e)));
    function debug(state) {
        held = state; cancelAnimationFrame(on); on = 0;
        if (!gl) return;
        t = state.t || 0; const smile = state.smile && pics[1] ? 1 : 0; paint(state.smile ? 1 : 0, state.blink && !smile ? 1 : 0, smile);
    }
    return { canvas, load, start, debug, greet: () => { glad = performance.now() + 1600; }, dispose: () => { cancelAnimationFrame(on); gl?.getExtension('WEBGL_lose_context')?.loseContext(); gl = null; } };
}
window.GuideAnim = { characters, create };
})();
