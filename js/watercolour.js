// Lavender clouds made of pixels: the hero's background (used by js/brain.js).
//   clouds    banks of one lavender, a little deeper where they're thick. They keep to the edges and leave the middle clear.
//             Three sheets of them, each drifting at its own pace
//   pointer   the pixels right under it step aside, and drift back
//   the wind  one breath takes every pixel off to the right; a few find their way back
//   the name  pixels lift out of the clouds and settle into the letters, left to right, then into the card under them. The pointer parts them like the rest
//   me        the clouds' own pixels leave their places, from every side of the screen, and come together as the portrait.
//             Once it's there the drawing itself takes over (js/brain.js), and the clouds slowly fill up again
// The composition is worked out once per screen size, here; the moving is all done on the graphics chip.

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const smooth = (a, b, v) => ((v = clamp((v - a) / (b - a), 0, 1)), v * v * (3 - 2 * v))

// 8x8 ordered dither: how old screens mixed colours they didn't have
const B = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64)
const dither = (i, j) => B[(j & 7) * 8 + (i & 7)]

/* ------------------------------ the paint ------------------------------ */

// one lavender, and the same a little deeper, twice
const TONES = [[200, 193, 246], [182, 174, 240], [163, 153, 230]]
const INK = [[186, 178, 241], [168, 158, 233], [147, 135, 222]] // the pixels in the name, top to bottom
const CARD = [[255, 254, 255], [244, 241, 254]] // the card's paper, and its darker dots
const SPELT = 3.4 // seconds until the last pixel is in its place
const SHOWN = 1.95 // and the portrait
// the three sheets of clouds, far to near: size of a square, size of the pixel in it, how near, how strong, how big the clouds are
const SHEETS = [[5, 3, 0.15, 0.6, 2.5, 0.02], [5, 5, 0.5, 0.6, 1.9, -0.02], [6, 6, 1, 0.72, 1.35, -0.1]]
const NEAR = SHEETS.map((s) => s[2])
const REACH = 74 // how far around the pointer the pixels step aside
const REACH_PHONE = 52

/* ------------------------------ soft noise ------------------------------ */

const lattice = new Float32Array(65536)
let seed = 11
for (let i = 0; i < lattice.length; i++) lattice[i] = (seed = (seed * 16807) % 2147483647) / 2147483647
const noise = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y)
    const u = smooth(0, 1, x - i), v = smooth(0, 1, y - j)
    const at = (a, b) => lattice[((b & 255) << 8) | (a & 255)]
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
}
const cloudy = (x, y) => noise(x, y) * 0.52 + noise(x * 2.1 + 7, y * 2.1 + 3) * 0.29 + noise(x * 4.3 + 1, y * 4.3 + 9) * 0.19

/* ------------------------------ on the graphics chip ------------------------------ */

const MOVE = `
attribute vec4 a;         // x, y, size, how near
attribute vec4 ca;        // its colour
attribute vec2 s;         // two dice, so no two pixels move alike
uniform vec2 R, look, hand;
uniform float t, reach, wide, gone, home, lent;
uniform vec3 ring[3];
varying vec4 c;
void main() {
    vec2 rest = a.xy + vec2(sin(t * .06 + a.w * 5.) * (12. + 44. * a.w), sin(a.x * .005 + t * .2 + a.w * 4.) * (3. + 7. * a.w));
    vec2 q = rest;
    float al = 1.;
    if (gone >= 0.) {
        // the breath crosses the screen left to right and takes each one as it passes
        float g = clamp(gone - clamp(a.x / R.x, 0., 1.) * .95 - s.y * .16, 0., 1.5);
        float k = .75 + .55 * s.y;
        float back = s.x < .24 ? smoothstep(0., 1., clamp((gone - 2.4 - s.y * 6.6) / 4.2, 0., 1.)) : 0.;
        if (back > 0.) {
            al = back;
            q += (1. - back) * vec2(-130., 26. * sin(s.y * 6.283));
        } else {
            al = 1. - g / 1.5;
            q += vec2(460. * k * pow(g, 1.7), sin(g * 3.2 + s.y * 6.283) * 46. * g - 40. * g * k);
        }
        q = mix(q, rest, home);
        al = mix(al, 1., home);
    }
    q += look * a.w * -16.;
    vec2 d = q - hand;
    float l = length(d) + .001;
    q += d / l * pow(max(0., 1. - l / wide), 2.) * wide * .62 * reach;
    for (int i = 0; i < 3; i++) {
        vec2 e = q - ring[i].xy;
        float m = length(e) + .001;
        q += e / m * 12. * (1. - ring[i].z) * exp(-pow((m - ring[i].z * 170.) / 24., 2.)) * step(.001, ring[i].z);
    }
    float size = a.z;
    q = floor(q) + mod(size, 2.) * .5;
    if (s.x > 1.) al *= lent; // away: it's part of the portrait
    c = ca * al;
    c.rgb *= ca.a;
    gl_PointSize = size;
    gl_Position = c.a < .01 ? vec4(2., 2., 0., 1.) : vec4(q.x / R.x * 2. - 1., 1. - q.y / R.y * 2., 0., 1.);
}`
// the pixels of the portrait. Each starts as one of the clouds' own: same place, same size, same colour, same drift
const GATHER = `
attribute vec4 a;         // its place in the portrait, its place in the clouds
attribute vec4 ca;
attribute vec3 s;         // two dice, and which sheet of clouds it's from
uniform vec2 R, look;
uniform vec4 box;         // the portrait: middle, half width, half height
uniform vec3 sheets[3];   // of each sheet: how near, how big its pixels are, how strong
uniform float t, now, size;
varying vec4 c;
void main() {
    vec3 sheet = s.z < .5 ? sheets[0] : s.z < 1.5 ? sheets[1] : sheets[2];
    float w = sheet.x;
    vec2 from = a.zw + vec2(sin(now * .06 + w * 5.) * (12. + 44. * w), sin(a.z * .005 + now * .2 + w * 4.) * (3. + 7. * w)) + look * w * -16.;
    // from the ground up
    float k = clamp((t - .3 - (box.y + box.w - a.y) / box.w * .12 - s.y * .34) / (.95 + .12 * s.x), 0., 1.);
    float e = k * k * k * (k * (k * 6. - 15.) + 10.);
    vec2 way = a.xy - from;
    vec2 q = from + way * e + vec2(-way.y, way.x) * sin(e * 3.1416) * (.16 + (s.x - .5) * .3); // all turning the same way as they come in
    float big = floor(mix(sheet.y, size, e) + .5);
    q = floor(q + .25) + mod(big, 2.) * .5;
    float al = mix(sheet.z, 1., smoothstep(0., .5, e));
    c = vec4(mix(vec3(.714, .682, .941), ca.rgb, smoothstep(.45, .95, e)) * al, al);
    gl_PointSize = big;
    gl_Position = vec4(q.x / R.x * 2. - 1., 1. - q.y / R.y * 2., 0., 1.);
}`
// the pixels of the name: from a cloud (a.zw) to their place in a letter (a.xy)
const SPELL = `
attribute vec4 a;
attribute vec4 ca;
attribute vec2 s;
uniform vec2 R, hand;
uniform float t, size, reach, wide;
varying vec4 c;
void main() {
    float k = clamp((t - .3 - a.x / R.x * .62 - s.y * .5) / (1. + .28 * s.x), 0., 1.);
    float e = k * k * k * (k * (k * 6. - 15.) + 10.);
    vec2 way = a.xy - a.zw;
    // each on its own curve, and a little restless until it lands
    vec2 q = a.zw + way * e + vec2(-way.y, way.x) * sin(e * 3.1416) * (s.x - .5) * .55;
    q += vec2(sin(t * 3. + s.x * 40.), cos(t * 2.6 + s.y * 40.)) * 9. * (1. - e);
    vec2 d = q - hand;
    float l = length(d) + .001;
    q += d / l * pow(max(0., 1. - l / wide), 2.) * wide * .5 * reach;
    q = floor(q + .25) + // a hair over, or rounding opens cracks in the letters
        mod(size, 2.) * .5;
    c = vec4(mix(vec3(.69, .65, .94), ca.rgb, smoothstep(.55, 1., e)), ca.a) * smoothstep(0., .14, k); // cloud-coloured until it lands
    c.rgb *= ca.a;
    gl_PointSize = size;
    gl_Position = c.a < .01 ? vec4(2., 2., 0., 1.) : vec4(q.x / R.x * 2. - 1., 1. - q.y / R.y * 2., 0., 1.);
}`
const DOT = `precision mediump float; varying vec4 c; void main() { gl_FragColor = c; }`
export function watercolour(canvas) {
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, premultipliedAlpha: true })
    if (!gl) return { plain: true, size() {}, draw() {}, ring() {}, blow() {}, gather() {}, spell() {}, spelt: () => true, portrait() {}, show() {}, shown: () => true, moving: () => false } // the name and the notes don't need it
    let W = 1, H = 1, count = 0
    let N, grains, letter = 0, many = 0, grain = 5 // the pixels: how many are in the name, how many with the card, how big
    let face, faces = 0, bit = 4 // the portrait: its pixels, how many, how big
    let showing = false
    let up = 0 // how far into the portrait, in seconds
    let lent = 1 // the clouds' pixels that are in it: 0 while they're away
    let sheets = new Float32Array(9)
    let box = [0, 0, 1, 1]
    let sky = new Float32Array(0) // the clouds, as the graphics chip has them
    let from = [] // the clouds' own pixels, for the others to come from
    let spelling = false
    let told = 0 // how far into the spelling, in seconds
    let P, G, dots
    let gone = -1 // seconds since the wind took them; -1 when it hasn't
    let home = 0 // and how far they have all come back
    let calling = false
    let reach = 0
    const hand = { x: 0, y: 0 }
    const look = { x: 0, y: 0 }
    let rings = []
    let drawn = null // the same for the portrait
    let last = null // what size() was given, to paint it again if the graphics chip loses it

    function program(vs, fs) {
        const p = gl.createProgram()
        for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
            const s = gl.createShader(type)
            gl.shaderSource(s, src)
            gl.compileShader(s)
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s))
            gl.attachShader(p, s)
        }
        gl.linkProgram(p)
        const u = {}
        for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
            const { name } = gl.getActiveUniform(p, i)
            u[name.replace("[0]", "")] = gl.getUniformLocation(p, name)
        }
        const slots = {} // looked up once: asking the graphics chip mid-frame makes the page wait for it
        for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) {
            const { name } = gl.getActiveAttrib(p, i)
            slots[name] = gl.getAttribLocation(p, name)
        }
        const at = (n) => slots[n]
        return { p, u, at }
    }
    function setup() {
        P = program(MOVE, DOT)
        N = program(SPELL, DOT)
        G = program(GATHER, DOT)
        dots = gl.createBuffer()
        grains = gl.createBuffer()
        face = gl.createBuffer()
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    }
    setup()
    canvas.addEventListener("webglcontextlost", (e) => e.preventDefault())
    canvas.addEventListener("webglcontextrestored", () => {
        setup()
        if (last) size(last)
        if (drawn) portrait(drawn)
    })

    /* ------------------------------ the composition ------------------------------ */

    // tones meet in a dither instead of a line
    const mix = (list, v, i, j) => list[clamp(Math.floor(v + dither(i + 3, j + 5)), 0, list.length - 1)]

    function clouds(k, away) {
        const out = []
        const a = W / H
        SHEETS.forEach(([cell, dot, near, alpha, scale, more], n) => {
            const c = Math.round(cell * k) // whole numbers, so neighbours meet without a seam
            sheets.set([near, Math.max(2, Math.round((c * dot) / cell)), alpha], n * 3)
            const z = near * 40
            const m = 60 // past the edges, so drifting never shows where a sheet ends
            for (let j = 0, y = -m; y < H + m * 0.4; j++, y += c)
                for (let i = 0, x = -m; x < W + m; i++, x += c) {
                    const u = x / H, v = y / H
                    // the noise is bent by more noise: that's what makes it flow
                    const w1 = noise(u * 1.7 + z, v * 2.6 + 4) - 0.5
                    const w2 = noise(u * 1.7 + 9, v * 2.6 + z) - 0.5
                    const n = (W < H ? -0.035 : 0) + cloudy(u * scale + w1 * 1.5 + z, v * scale * 1.75 + w2 * 1.1 + z)
                    const rim = Math.hypot((x / W - 0.5) * 2, (y / H - 0.47) * 1.85)
                    const d = smooth(0.5, 0.78, n + more + (smooth(0.5, 1.35, rim) - 0.66) * 0.5) * away(x, y) * (1 - smooth(0.88, 1, v))
                    if (d <= dither(i, j)) continue
                    const deep = d * 1.5 + noise(u * 1.15 + z * 2 + w1, v * 1.5 + 20 + w2) * 1.3 - 0.75
                    out.push(x, y, Math.max(2, Math.round((c * dot) / cell)), near, ...mix(TONES, deep, i, j), alpha * 255)
                }
        })
        return out
    }

    // the name in black on nothing, at half the size: enough to tell which pixels are in it
    function letters({ size, x: mid, y, font }) {
        const c = document.createElement("canvas")
        c.width = Math.ceil(W / 2)
        c.height = Math.ceil(H / 2)
        const x = c.getContext("2d", { willReadFrequently: true })
        x.font = `800 ${size / 2}px ${font}`
        x.textAlign = "center"
        x.fillText("Turiya", mid / 2, y / 2)
        return x.getImageData(0, 0, c.width, c.height)
    }

    // the name and the card under it on one grid of pixels, each with a pixel of the clouds to come from
    function spellOut(img, { size }, card) {
        const g = (grain = Math.max(3, Math.round(size / 66)))
        const name = []
        const paper = []
        for (let j = 0, y = g / 2; y < H; j++, y += g)
            for (let i = 0, x = g / 2; x < W; i++, x += g) {
                if (img.data[((y >> 1) * img.width + (x >> 1)) * 4 + 3] > 127) name.push([x, y, i, j])
                else {
                    const c = sheet(x, y, i, j, g, card)
                    if (c) paper.push([x, y, c])
                }
            }
        letter = name.length
        many = letter + paper.length
        if (!many) return
        const top = letter ? name[0][1] : 0, tall = letter ? name[letter - 1][1] - top || 1 : 1
        const { f, u8 } = packed(many)
        const put = (n, x, y, colour) => {
            f.set([x, y, ...origin()], n * 7)
            u8.set([...colour, 255], n * 28 + 16)
        }
        name.forEach(([x, y, i, j], n) => put(n, x, y, mix(INK, ((y - top) / tall) * 2.1, i, j)))
        paper.forEach(([x, y, c], n) => {
            put(letter + n, x, y, c)
            f[(letter + n) * 7 + 6] += 1.6 // the card starts a little after the name
        })
        gl.bindBuffer(gl.ARRAY_BUFFER, grains)
        gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW)
    }
    // somewhere in the clouds
    const origin = () => {
        const k = Math.floor((Math.random() * from.length) / 8) * 8
        return from.length ? [from[k], from[k + 1]] : [Math.random() * W, Math.random() * H]
    }
    // the portrait on a grid of its own. img: the drawing, already loaded. x, y, w, h: where it stands
    function portrait(o) {
        drawn = o
        const { img, x, y, w, h } = o
        const g = (bit = Math.max(3, Math.round(h / 126))) // about as big as the pixels in the drawing
        const c = document.createElement("canvas")
        c.width = Math.max(1, Math.round(w / g))
        c.height = Math.max(1, Math.round(h / g))
        const pen = c.getContext("2d", { willReadFrequently: true })
        pen.imageSmoothingQuality = "high"
        pen.drawImage(img, 0, 0, c.width, c.height)
        const { data } = pen.getImageData(0, 0, c.width, c.height)
        const on = []
        for (let k = 0; k < data.length; k += 4) if (data[k + 3] > 127) on.push(k)
        faces = on.length
        box = [x + w / 2, y + h / 2, w / 2, h / 2]
        // everyone in it is one of the clouds' pixels, picked at random; if there aren't enough, some go twice
        const deck = Array.from({ length: count }, (_, i) => i)
        for (let i = 0; i < Math.min(faces, count); i++) {
            const k = i + Math.floor(Math.random() * (count - i))
            ;[deck[i], deck[k]] = [deck[k], deck[i]]
        }
        const f = new Float32Array(faces * 8), u8 = new Uint8Array(f.buffer)
        for (let i = 0; i < count; i++) sky[i * 7 + 5] %= 1
        on.forEach((k, n) => {
            const i = (k / 4) % c.width, j = Math.floor(k / 4 / c.width)
            const o = count ? deck[n % count] * 7 : 0
            if (count) sky[o + 5] = (sky[o + 5] % 1) + 1.0001 // marked as lent
            f.set([x + (i + 0.5) * g, y + (j + 0.5) * g, sky[o] || 0, sky[o + 1] || 0], n * 8)
            u8.set([data[k], data[k + 1], data[k + 2], 255], n * 32 + 16)
            f[n * 8 + 5] = Math.random()
            f[n * 8 + 6] = Math.random()
            f[n * 8 + 7] = NEAR.indexOf(NEAR.find((v) => Math.abs(v - sky[o + 3]) < 0.01))
        })
        gl.bindBuffer(gl.ARRAY_BUFFER, face)
        gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW)
        gl.bindBuffer(gl.ARRAY_BUFFER, dots)
        gl.bufferData(gl.ARRAY_BUFFER, sky, gl.STATIC_DRAW)
    }
    // which colour the card has here, if any: paper with stepped corners, a line around it, and a shadow in dots
    function sheet(x, y, i, j, g, { x: l, y: t, w, h }) {
        const inside = (px, py, by) => {
            const r = g * 4 - by
            const dx = Math.max(l + by + r - px, px - (l + w - by - r), 0)
            const dy = Math.max(t + by + r - py, py - (t + h - by - r), 0)
            return Math.hypot(dx, dy) <= r
        }
        if (inside(x, y, 0)) return inside(x, y, g) ? ((y - t) / h) ** 2 * 0.55 > dither(i, j) ? CARD[1] : CARD[0] : INK[0]
        return inside(x, y - g * 2, 0) && (i + j) % 2 ? TONES[0] : null
    }
    // seven numbers a pixel: four for where, one for its colour (four bytes), two dice
    function packed(n) {
        const f = new Float32Array(n * 7)
        for (let i = 0; i < n; i++) (f[i * 7 + 5] = Math.random()), (f[i * 7 + 6] = Math.random())
        return { f, u8: new Uint8Array(f.buffer) }
    }
    function load(prog, buffer, dice = 2) {
        const stride = 20 + dice * 4
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        for (const [n, parts, type, norm, off] of [["a", 4, gl.FLOAT, false, 0], ["ca", 4, gl.UNSIGNED_BYTE, true, 16], ["s", dice, gl.FLOAT, false, 20]]) {
            const at = prog.at(n)
            gl.enableVertexAttribArray(at)
            gl.vertexAttribPointer(at, parts, type, norm, stride, off)
        }
    }

    // rooms: [{ x, y, rx, ry }], the patches the words need kept clear
    function size(o) {
        last = o
        W = canvas.width = o.W
        H = canvas.height = o.H
        const k = Math.max(1, Math.sqrt((W * H) / 1.7e6)) // a bigger screen gets bigger pixels, not more of them
        const away = (x, y) => Math.min(...o.rooms.map((r) => smooth(0.8, 1.55, Math.hypot((x - r.x) / r.rx, (y - r.y) / r.ry))))
        const A = (from = clouds(k, away))
        count = A.length / 8
        const { f, u8 } = packed(count) // x, y, size, near
        for (let i = 0; i < count; i++) {
            for (let n = 0; n < 4; n++) {
                f[i * 7 + n] = A[i * 8 + n]
                u8[i * 28 + 16 + n] = A[i * 8 + 4 + n]
            }
        }
        sky = f
        gl.bindBuffer(gl.ARRAY_BUFFER, dots)
        gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW)
        spellOut(letters(o.name), o.name, o.card)
    }

    /* ------------------------------ a frame ------------------------------ */

    const ease = (dt, rate) => 1 - Math.exp(-dt * rate)
    // pointer: { x, y, on }. still: no motion, just the picture
    function draw(now, dt, { pointer, still }) {
        if (!count || gl.isContextLost()) return
        if (gone >= 0) gone += dt
        if (calling) {
            home = still ? 1 : Math.min(1, home + dt / 1.6)
            if (home === 1) (gone = -1), (home = 0), (calling = false)
        }
        // back the way it came, only quicker, when the thoughts return
        told = spelling ? (still ? SPELT : Math.min(SPELT, told + dt)) : still ? 0 : Math.max(0, told - dt * 3)
        // the portrait stays a moment under the drawing, so one can fade into the other
        up = showing ? (still ? SHOWN + 3 : Math.min(SHOWN + 3, up + dt)) : still ? 0 : Math.max(0, Math.min(SHOWN, up) - dt * 1.7)
        lent = !faces || still ? 1 : showing && up < SHOWN + 0.4 ? 0 : up <= 0 ? 1 : Math.min(1, lent + dt / 2.4)
        const on = pointer.on && !still
        reach += ((on ? 1 : 0) - reach) * ease(dt, on ? 3 : 1.2)
        if (on) {
            const e = reach < 0.05 ? 1 : ease(dt, 7)
            hand.x += (pointer.x - hand.x) * e
            hand.y += (pointer.y - hand.y) * e
            look.x += ((pointer.x / W - 0.5) * 2 - look.x) * ease(dt, 1.6)
            look.y += ((pointer.y / H - 0.5) * 1.4 - look.y) * ease(dt, 1.6)
        }
        rings = rings.filter((r) => now - r.t < 1200)

        gl.viewport(0, 0, W, H)
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.useProgram(P.p)
        gl.uniform2f(P.u.R, W, H)
        gl.uniform2f(P.u.look, look.x, look.y)
        gl.uniform2f(P.u.hand, hand.x, hand.y)
        gl.uniform1f(P.u.t, still ? 0 : (now / 1000) % 6000)
        gl.uniform1f(P.u.gone, gone < 0 ? -1 : still ? 60 : gone)
        gl.uniform1f(P.u.lent, lent)
        gl.uniform1f(P.u.home, home * home * (3 - 2 * home))
        gl.uniform1f(P.u.wide, W <= 800 ? REACH_PHONE : REACH)
        gl.uniform1f(P.u.reach, reach)
        const r3 = new Float32Array(9)
        rings.slice(-3).forEach((r, i) => r3.set([r.x, r.y, (now - r.t) / 1200], i * 3))
        gl.uniform3fv(P.u.ring, r3)
        load(P, dots)
        gl.drawArrays(gl.POINTS, 0, count)
        if (many && told > 0) settle(grains, many, told, grain, reach)
        if (!faces || up <= 0 || up >= SHOWN + 0.4) return
        gl.useProgram(G.p)
        gl.uniform2f(G.u.R, W, H)
        gl.uniform2f(G.u.look, look.x, look.y)
        gl.uniform4f(G.u.box, ...box)
        gl.uniform3fv(G.u.sheets, sheets)
        gl.uniform1f(G.u.t, up)
        gl.uniform1f(G.u.now, (now / 1000) % 6000)
        gl.uniform1f(G.u.size, bit)
        load(G, face, 3)
        gl.drawArrays(gl.POINTS, 0, faces)
    }
    function settle(buffer, n, t, size, reach) {
        gl.useProgram(N.p)
        gl.uniform2f(N.u.R, W, H)
        gl.uniform2f(N.u.hand, hand.x, hand.y)
        gl.uniform1f(N.u.t, t)
        gl.uniform1f(N.u.size, size)
        gl.uniform1f(N.u.wide, W <= 800 ? REACH_PHONE : REACH)
        gl.uniform1f(N.u.reach, reach)
        load(N, buffer)
        gl.drawArrays(gl.POINTS, 0, n)
    }

    return {
        size,
        draw,
        ring: (x, y) => rings.push({ x, y, t: performance.now() }),
        // one breath, and they're gone
        blow() {
            gone = home = 0
            calling = false
        },
        // the pixels arrange themselves into the name, from nothing (true), or let go of it again
        spell(on) {
            spelling = on
            if (on) told = 0
        },
        spelt: () => spelling && told >= SPELT,
        portrait,
        // the same for the portrait. ready: it's already there
        show(on, ready) {
            showing = on
            if (on && ready) up = SHOWN + 3
        },
        shown: () => showing && (up >= SHOWN || !faces),
        // everyone back
        gather() {
            calling = gone >= 0
        },
        moving: () => (gone >= 0 && gone < 3) || calling || (spelling ? told < SPELT : told > 0) || (showing ? up < SHOWN + 3 : up > 0) || rings.length > 0 || (reach > 0.02 && reach < 0.98),
    }
}
