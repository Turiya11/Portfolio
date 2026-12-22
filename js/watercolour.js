// Lavender clouds made of pixels: the hero's background (used by js/brain.js).
//   clouds    banks of one lavender, a little deeper where they're thick. They keep to the edges and leave the middle clear.
//             Three sheets of them, each drifting at its own pace
//   pointer   the pixels right under it step aside, and drift back
//   the wind  one breath takes every pixel off to the right; a few find their way back
//   the glass while the name is showing, whatever is behind its letters is bent by them
// The composition is worked out once per screen size, here; the moving is all done on the graphics chip.

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const smooth = (a, b, v) => ((v = clamp((v - a) / (b - a), 0, 1)), v * v * (3 - 2 * v))

// 8x8 ordered dither: how old screens mixed colours they didn't have
const B = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64)
const dither = (i, j) => B[(j & 7) * 8 + (i & 7)]

/* ------------------------------ the paint ------------------------------ */

// one lavender, and the same a little deeper, twice
const TONES = [[200, 193, 246], [182, 174, 240], [163, 153, 230]]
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
uniform float t, reach, wide, gone, home;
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
    c = ca * al;
    c.rgb *= ca.a;
    gl_PointSize = size;
    gl_Position = c.a < .01 ? vec4(2., 2., 0., 1.) : vec4(q.x / R.x * 2. - 1., 1. - q.y / R.y * 2., 0., 1.);
}`
const DOT = `precision mediump float; varying vec4 c; void main() { gl_FragColor = c; }`
const FULL = `attribute vec2 a; varying vec2 v; void main() { v = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`
// the letters as a thick lens: flat in the middle, steep at the rim, with the colours parting a little where it's steepest
const GLASS = `
precision highp float;
varying vec2 v;
uniform sampler2D paint, lens;
uniform vec2 R;
uniform float show, deep;
void main() {
    vec4 here = texture2D(paint, v);
    vec2 f = vec2(v.x, 1. - v.y);
    vec2 l = texture2D(lens, f).rg;
    float in_ = l.r * show;
    if (in_ < .004) { gl_FragColor = here; return; }
    vec2 e = 3. / R;
    vec2 n = vec2(texture2D(lens, f + vec2(e.x, 0.)).g - texture2D(lens, f - vec2(e.x, 0.)).g, texture2D(lens, f - vec2(0., e.y)).g - texture2D(lens, f + vec2(0., e.y)).g);
    vec2 bend = n * deep / R;
    vec4 r = texture2D(paint, v + bend * .86), g = texture2D(paint, v + bend), b = texture2D(paint, v + bend * 1.14);
    float al = max(g.a, max(r.a, b.a));
    vec3 c = vec3(r.r + al - r.a, g.g + al - g.a, b.b + al - b.a);
    gl_FragColor = mix(here, vec4(c, al), in_);
}`

export function watercolour(canvas) {
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, premultipliedAlpha: true })
    if (!gl) return { size() {}, draw() {}, ring() {}, blow() {}, gather() {}, moving: () => false } // the name and the notes don't need it
    let W = 1, H = 1, count = 0
    let P, G, dots, sheet, lens, target, frame
    let gone = -1 // seconds since the wind took them; -1 when it hasn't
    let home = 0 // and how far they have all come back
    let calling = false
    let show = 0
    let reach = 0
    const hand = { x: 0, y: 0 }
    const look = { x: 0, y: 0 }
    let rings = []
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
    const picture = (filter) => {
        const t = gl.createTexture()
        gl.bindTexture(gl.TEXTURE_2D, t)
        for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filter)
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
        return t
    }
    function setup() {
        P = program(MOVE, DOT)
        G = program(FULL, GLASS)
        dots = gl.createBuffer()
        sheet = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, sheet)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        target = picture(gl.NEAREST)
        lens = picture(gl.LINEAR)
        frame = gl.createFramebuffer()
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    }
    setup()
    canvas.addEventListener("webglcontextlost", (e) => e.preventDefault())
    canvas.addEventListener("webglcontextrestored", () => {
        setup()
        if (last) size(last)
    })

    /* ------------------------------ the composition ------------------------------ */

    // tones meet in a dither instead of a line
    const mix = (list, v, i, j) => list[clamp(Math.floor(v + dither(i + 3, j + 5)), 0, list.length - 1)]

    function clouds(k, away) {
        const out = []
        const a = W / H
        // far to near: size of a square, size of the pixel in it, how strong, how big the clouds are
        for (const [cell, dot, near, alpha, scale, more] of [[5, 3, 0.15, 0.6, 2.5, 0.02], [5, 5, 0.5, 0.6, 1.9, -0.02], [6, 6, 1, 0.72, 1.35, -0.1]]) {
            const c = Math.round(cell * k) // whole numbers, so neighbours meet without a seam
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
        }
        return out
    }

    // what the letters look like to the light: where they are, and how thick
    function letters({ size, y, font }) {
        const w = Math.ceil(W / 2), h = Math.ceil(H / 2)
        const c = document.createElement("canvas")
        c.width = w
        c.height = h
        const x = c.getContext("2d", { willReadFrequently: true })
        x.font = `800 ${size / 2}px ${font}`
        x.textAlign = "center"
        x.fillText("Turiya", w / 2, y / 2)
        const img = x.getImageData(0, 0, w, h)
        let on = new Float32Array(w * h)
        for (let i = 0; i < on.length; i++) on[i] = img.data[i * 4 + 3] / 255
        const crisp = on
        // three quick box blurs come out as one soft one
        const r = Math.max(2, Math.round(size / 58))
        const pass = (src, across) => {
            const dst = new Float32Array(src.length)
            const [n, m, step, row] = across ? [w, h, 1, w] : [h, w, w, 1]
            for (let q = 0; q < m; q++) {
                let sum = 0
                for (let i = -r; i < n; i++) {
                    if (i + r < n) sum += src[q * row + (i + r) * step]
                    if (i - r - 1 >= 0) sum -= src[q * row + (i - r - 1) * step]
                    if (i >= 0) dst[q * row + i * step] = sum / (2 * r + 1)
                }
            }
            return dst
        }
        for (let i = 0; i < 3; i++) on = pass(pass(on, true), false)
        for (let i = 0; i < on.length; i++) {
            img.data[i * 4] = crisp[i] * 255
            img.data[i * 4 + 1] = on[i] * 255
            img.data[i * 4 + 3] = 255
        }
        return img
    }

    // room: { x, y, rx, ry }, the patch the words need kept clear
    function size(o) {
        last = o
        W = canvas.width = o.W
        H = canvas.height = o.H
        const k = Math.max(1, Math.sqrt((W * H) / 1.7e6)) // a bigger screen gets bigger pixels, not more of them
        const away = (x, y) => smooth(0.8, 1.55, Math.hypot((x - o.room.x) / o.room.rx, (y - o.room.y) / o.room.ry))
        const A = clouds(k, away)
        count = A.length / 8
        const f = new Float32Array(count * 7) // x, y, size, near, colour (four bytes), dice
        const u8 = new Uint8Array(f.buffer)
        for (let i = 0; i < count; i++) {
            for (let n = 0; n < 4; n++) {
                f[i * 7 + n] = A[i * 8 + n]
                u8[i * 28 + 16 + n] = A[i * 8 + 4 + n]
            }
            f[i * 7 + 5] = Math.random()
            f[i * 7 + 6] = Math.random()
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, dots)
        gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW)
        gl.bindTexture(gl.TEXTURE_2D, target)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0)
        gl.bindTexture(gl.TEXTURE_2D, lens)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, letters(o.name))
    }

    /* ------------------------------ a frame ------------------------------ */

    const ease = (dt, rate) => 1 - Math.exp(-dt * rate)
    // pointer: { x, y, on }. name: is the name showing. still: no motion, just the picture
    function draw(now, dt, { pointer, name, still }) {
        if (!count || gl.isContextLost()) return
        if (gone >= 0) gone += dt
        if (calling) {
            home = still ? 1 : Math.min(1, home + dt / 1.6)
            if (home === 1) (gone = -1), (home = 0), (calling = false)
        }
        show += ((name ? 1 : 0) - show) * (still ? 1 : ease(dt, 5))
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
        const glass = show > 0.01
        gl.bindFramebuffer(gl.FRAMEBUFFER, glass ? frame : null)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.useProgram(P.p)
        gl.uniform2f(P.u.R, W, H)
        gl.uniform2f(P.u.look, look.x, look.y)
        gl.uniform2f(P.u.hand, hand.x, hand.y)
        gl.uniform1f(P.u.t, still ? 0 : (now / 1000) % 6000)
        gl.uniform1f(P.u.gone, gone < 0 ? -1 : still ? 60 : gone)
        gl.uniform1f(P.u.home, home * home * (3 - 2 * home))
        gl.uniform1f(P.u.wide, W <= 800 ? REACH_PHONE : REACH)
        gl.uniform1f(P.u.reach, reach)
        const r3 = new Float32Array(9)
        rings.slice(-3).forEach((r, i) => r3.set([r.x, r.y, (now - r.t) / 1200], i * 3))
        gl.uniform3fv(P.u.ring, r3)
        gl.bindBuffer(gl.ARRAY_BUFFER, dots)
        for (const [n, many, type, norm, off] of [["a", 4, gl.FLOAT, false, 0], ["ca", 4, gl.UNSIGNED_BYTE, true, 16], ["s", 2, gl.FLOAT, false, 20]]) {
            const at = P.at(n)
            gl.enableVertexAttribArray(at)
            gl.vertexAttribPointer(at, many, type, norm, 28, off)
        }
        gl.drawArrays(gl.POINTS, 0, count)
        if (!glass) return
        gl.bindFramebuffer(gl.FRAMEBUFFER, null)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.useProgram(G.p)
        gl.activeTexture(gl.TEXTURE1)
        gl.bindTexture(gl.TEXTURE_2D, lens)
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, target)
        gl.uniform1i(G.u.paint, 0)
        gl.uniform1i(G.u.lens, 1)
        gl.uniform2f(G.u.R, W, H)
        gl.uniform1f(G.u.show, show)
        gl.uniform1f(G.u.deep, last.name.size * 0.42)
        gl.bindBuffer(gl.ARRAY_BUFFER, sheet)
        for (let i = 0; i < 3; i++) gl.disableVertexAttribArray(i)
        const at = G.at("a")
        gl.enableVertexAttribArray(at)
        gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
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
        // everyone back
        gather() {
            calling = gone >= 0
        },
        moving: () => (gone >= 0 && gone < 3) || calling || rings.length > 0 || (reach > 0.02 && reach < 0.98) || (show > 0.01 && show < 0.99),
    }
}
