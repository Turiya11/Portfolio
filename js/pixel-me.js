// Me, in pixels. The drawing is 227 x 379 squares, in parts (assets/images/turiya-parts.webp), and it's put together here:
// every square lands on whole pixels of the screen, so it's as sharp as the screen can be.
//
// Point at me (or tap): I hop, push my sunglasses up, look at the pointer and wink. The tea steams, the star spins.
// Everything moves in whole squares, 24 times a second, the way old games did it.

const COLS = 227, ROWS = 379
export const TALL = ROWS / COLS

// where each part is on the sheet (x, y, w, h), and where it goes in the drawing
const PARTS = {
    up: [0, 0, 199, 243, 0, 21], // everything over the belt
    low: [200, 0, 85, 146, 83, 233],
    mug: [286, 0, 47, 52, 175, 209],
    star: [334, 0, 45, 42, 182, 0],
    glasses: [0, 244, 112, 34, 69, 112],
    steam: [113, 244, 19, 24, 191, 182],
    lash: [133, 244, 21, 17], // of the left eye. The right one is its mirror image
    white: [155, 244, 19, 15],
    iris: [175, 244, 13, 14],
    cursor: [189, 244, 10, 13, 51, 222],
    smile: [200, 244, 22, 9, 114, 146],
    shut: [241, 244, 23, 6],
    heart0: [223, 244, 9, 8],
    heart1: [265, 244, 7, 6],
    heart2: [279, 244, 3, 3],
    spark0: [233, 244, 7, 7],
    spark1: [273, 244, 5, 5],
    spark2: [283, 244, 3, 3],
}
const EYES = [98, 152] // their middles
const LIFT = 52 // from my nose to the top of my head, for the glasses
const FRAME = 1000 / 24
const TOUR = [[0, 0], [-19, -8], [-19, -8], [-8, -16], [10, 3], [10, 3]] // the pointer on my laptop
const SPARKS = [[174, 10, 0.3], [221, 50, 0.45], [54, 52, 0.55], [205, 60, 0.75], [47, 88, 0.9]] // x, y, when

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const sheetOf = (w, h) => {
    const c = document.createElement("canvas")
    c.width = w
    c.height = h
    return [c, c.getContext("2d", { willReadFrequently: false })]
}

export function pixelMe(canvas, { calm = false, onScale = () => {} } = {}) {
    const out = canvas.getContext("2d")
    const [art, pen] = sheetOf(COLS, ROWS) // the drawing, one pixel for each square
    const [mid, big] = sheetOf(1, 1) // blown up, for sizes that aren't a whole number of times the drawing
    const [eye, ink] = sheetOf(19, 15)
    const sheet = new Image()
    let still = null // the drawing at rest
    let solid = null // and where there's something in it
    let at = null // where it stands, in css pixels
    let scale = 1

    /* ------------------------------ one frame ------------------------------ */

    function part(name, dx = 0, dy = 0, x = PARTS[name][4], y = PARTS[name][5], mirrored = false) {
        const [sx, sy, w, h] = PARTS[name]
        if (!mirrored) return pen.drawImage(sheet, sx, sy, w, h, x + dx, y + dy, w, h)
        pen.save()
        pen.translate(x + dx + w, y + dy)
        pen.scale(-1, 1)
        pen.drawImage(sheet, sx, sy, w, h, 0, 0, w, h)
        pen.restore()
    }
    // p: hop (up), dip (how far the knees give), lift (the glasses), mug, look [x, y], shut [left, right], smile, spin, t, bits
    function compose(p) {
        pen.clearRect(0, 0, COLS, ROWS)
        const top = p.dip - p.hop
        part("low", 0, -p.hop)
        part("up", 0, top)
        part("cursor", p.tour[0], top + p.tour[1])
        part("mug", 0, top + p.mug)
        // the steam sways, more at the top
        const [sx, sy, w, h, x, y] = PARTS.steam
        for (let r = 0; r < h; r++) {
            const sway = p.t ? Math.round(Math.sin(r * 0.42 + p.t * 5) * 1.6 * (1 - r / h)) : 0
            pen.drawImage(sheet, sx, sy + r, w, 1, x + sway, y + r + top + p.mug, w, 1)
        }
        // the star turns like a coin
        const s = PARTS.star, wide = Math.max(3, Math.round(s[2] * Math.abs(Math.cos(p.spin * Math.PI))))
        pen.drawImage(sheet, s[0], s[1], s[2], s[3], s[4] + Math.round((s[2] - wide) / 2), s[5], wide, s[3])

        if (p.lift > 0) {
            EYES.forEach((cx, k) => {
                if (p.shut[k]) return part("shut", 0, top, cx - 11, 127, !!k)
                const [wx, wy, ww, wh] = PARTS.white, [ix, iy, iw, ih] = PARTS.iris
                ink.globalCompositeOperation = "source-over"
                ink.clearRect(0, 0, ww, wh)
                ink.drawImage(sheet, wx, wy, ww, wh, 0, 0, ww, wh)
                ink.globalCompositeOperation = "source-atop"
                ink.drawImage(sheet, ix, iy, iw, ih, 3 + p.look[0], p.look[1], iw, ih)
                pen.drawImage(eye, cx - 9, 122 + top)
                part("lash", 0, top, cx - (k ? 9 : 11), 120, !!k)
            })
            if (p.smile) part("smile", 0, top)
        }
        part("glasses", 0, top - p.lift)
        for (const [name, x, y] of p.bits) part(name, 0, 0, x - (PARTS[name][2] >> 1), y - (PARTS[name][3] >> 1))
    }
    const REST = { hop: 0, dip: 0, lift: 0, mug: 0, look: [0, 0], shut: [0, 0], smile: false, spin: 0, tour: [0, 0], t: 0, bits: [] }

    function show() {
        const { width: w, height: h } = canvas
        out.clearRect(0, 0, w, h)
        if (Number.isInteger(scale)) {
            out.imageSmoothingEnabled = false
            out.drawImage(art, 0, 0, w, h)
        } else {
            big.imageSmoothingEnabled = false
            big.clearRect(0, 0, mid.width, mid.height)
            big.drawImage(art, 0, 0, mid.width, mid.height)
            out.imageSmoothingEnabled = true
            out.imageSmoothingQuality = "high"
            out.drawImage(mid, 0, 0, w, h)
        }
    }

    /* ------------------------------ where it stands ------------------------------ */

    // the nearest height at which every square is a whole number of screen pixels, if there's one close by
    function fit(h) {
        const k = (h * devicePixelRatio) / ROWS
        const whole = Math.floor(k * 1.015)
        return whole >= 1 && whole >= k * 0.87 ? (whole * ROWS) / devicePixelRatio : h
    }
    // h: from fit(). x: the left side. y: the ground. Returns the place it really takes
    function place(x, y, h) {
        const d = devicePixelRatio
        const k = (h * d) / ROWS
        scale = Math.abs(k - Math.round(k)) < 0.001 ? Math.round(k) : k
        const w = Math.round(COLS * scale), tall = Math.round(ROWS * scale)
        at = { x: Math.round(x * d) / d, y: Math.round(y * d - tall) / d, w: w / d, h: tall / d }
        Object.assign(canvas.style, { left: `${at.x}px`, top: `${at.y}px`, width: `${at.w}px`, height: `${at.h}px` })
        if (canvas.width !== w || canvas.height !== tall) {
            canvas.width = w
            canvas.height = tall
        }
        mid.width = COLS * Math.ceil(scale)
        mid.height = ROWS * Math.ceil(scale)
        if (still) show()
        return at
    }
    // another screen, or a zoomed page
    const watch = () => matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener("change", () => (watch(), onScale()), { once: true })
    watch()

    /* ------------------------------ playing ------------------------------ */

    let on = false, until = 0 // am I being looked at. After a tap: for how long
    let born = 0, hopAt = -9, spinAt = -9, frameAt = 0
    let lift = 0, speed = 0
    let look = [0, 0]
    let hearts = [], nextHeart = 0
    let playing = false

    function start(now) {
        on = true
        if (!playing) (playing = true), (frameAt = 0)
        born = hopAt = now
        spinAt = now + 180
        nextHeart = now + 900
    }
    const stop = () => ((on = false), (until = 0))

    function step(now) {
        if (!playing || now - frameAt < FRAME - 4) return
        const dt = frameAt ? Math.min(0.08, (now - frameAt) / 1000) : FRAME / 1000
        frameAt = now
        if (until && now > until) stop()
        const t = (now - born) / 1000
        const h = (now - hopAt) / 1000

        // the glasses go up as I leave the ground, and swing a little when they get there
        const goal = on && h > 0.12 ? LIFT : on ? lift : 0
        for (let i = 0; i < 4; i++) {
            speed += ((goal - lift) * 210 - speed * 21) * (dt / 4)
            lift += speed * (dt / 4)
        }
        if (!on && lift < 0.6) lift = speed = 0
        lift = Math.max(0, lift)

        const air = clamp((h - 0.12) / 0.4, 0, 1)
        const hop = Math.round(10 * 4 * air * (1 - air))
        const breath = t > 0.8 && on ? Math.sin((t - 0.8) * 5.2) : 0
        const dip = h < 0.12 ? 2 : h > 0.52 && h < 0.62 ? 2 : breath > 0.35 ? 1 : 0

        // a wink soon, then a blink now and then, and another wink
        const beat = t % 5
        const wink = beat > 1.05 && beat < 1.5
        const blink = beat > 3.4 && beat < 3.52
        const spin = clamp((now - spinAt) / 900, 0, 1)

        if (on && now > nextHeart) {
            nextHeart = now + 780
            hearts.push({ at: now, x: 199 + Math.random() * 12, sway: Math.random() * 6 })
        }
        hearts = hearts.filter((o) => now - o.at < 1500)
        const bits = hearts.map((o) => {
            const a = (now - o.at) / 1500
            return [a < 0.06 || a > 0.9 ? "heart2" : a > 0.72 ? "heart1" : "heart0", Math.round(o.x + Math.sin(a * 7 + o.sway) * 3), Math.round((o.y || 200) - (1 - (1 - a) ** 1.6) * 70)]
        })
        for (const [x, y, when] of SPARKS) {
            const a = (h - when) / 0.42
            if (a > 0 && a < 1) bits.push([a < 0.25 || a > 0.75 ? "spark2" : a > 0.4 && a < 0.6 ? "spark0" : "spark1", x, y])
        }
        const leg = (t - 1) / 0.75
        const k = on && leg > 0 ? Math.floor(leg) % TOUR.length : 0
        const go = on && leg > 0 ? clamp((leg % 1) * 1.8, 0, 1) : 0
        const from = TOUR[k], to = TOUR[(k + 1) % TOUR.length]

        compose({
            hop, dip,
            lift: Math.round(lift),
            mug: on && t > 0.8 ? (breath > 0 ? -2 : breath > -0.6 ? -1 : 0) : 0,
            look,
            shut: [blink, blink || wink],
            smile: on && h > 0.3,
            spin: spin * spin * (3 - 2 * spin) * 3,
            tour: [0, 1].map((i) => Math.round(from[i] + (to[i] - from[i]) * go)),
            t, bits,
        })
        if (!on && !lift && !hearts.length && h > 0.7 && spin === 1) {
            playing = false
            compose(REST)
        }
        show()
    }

    // reduced motion: the glasses are up, or they aren't
    const pose = (up) => {
        compose(up ? { ...REST, lift: LIFT, smile: true, look } : REST)
        show()
    }

    /* ------------------------------ the pointer ------------------------------ */

    // is there any of me within five squares of here? Once I'm playing, anywhere near me will do
    function hit(x, y) {
        if (!at || !solid) return false
        const i = Math.floor(((x - at.x) / at.w) * COLS), j = Math.floor(((y - at.y) / at.h) * ROWS)
        if (on && !until) return i > -10 && j > -6 && i < COLS + 6 && j < ROWS + 4
        for (let v = -4; v <= 4; v += 2) for (let u = -4; u <= 4; u += 2) if (i + u >= 0 && i + u < COLS && solid[(j + v) * COLS + i + u]) return true
        return false
    }
    function point(x, y, free = true) {
        if (!still) return
        const over = free && hit(x, y)
        if (over || on) {
            const face = [at.x + at.w * 0.55, at.y + at.h * 0.34]
            look = [clamp(Math.round((x - face[0]) / (at.w * 0.16)), -2, 2), clamp(Math.round((y - face[1]) / (at.h * 0.1)), -1, 2)]
        }
        if (over && !on) calm ? ((on = true), pose(true)) : start(performance.now())
        else if (!over && on && !until) leave()
    }
    function leave() {
        if (!on || until) return
        stop()
        if (calm) pose(false)
    }
    // a click or a tap: another hop, and a handful of hearts. A finger can't hover, so that goes on for a while
    function poke(touch) {
        if (!still) return
        const now = performance.now()
        if (calm) return (on = !on || !touch), pose(on)
        if (!on) start(now)
        else (hopAt = now), (spinAt = now + 180)
        if (touch) until = now + 5200
        for (let i = 0; i < 5; i++) hearts.push({ at: now + 160 + i * 70, x: 62 + i * 31 + Math.random() * 8, y: 74 - (i % 2) * 14 + 30, sway: i })
        hearts = hearts.slice(-9)
    }

    sheet.src = "assets/images/turiya-parts.webp?v=2"
    const ready = sheet.decode().then(() => {
        compose(REST)
        const [c, copy] = sheetOf(COLS, ROWS)
        copy.drawImage(art, 0, 0)
        still = c
        const { data } = copy.getImageData(0, 0, COLS, ROWS)
        solid = Uint8Array.from({ length: COLS * ROWS }, (_, i) => +(data[i * 4 + 3] > 0))
        if (at) show()
    })

    return { ready, fit, place, step, point, leave, poke, hit, still: () => still, playing: () => playing }
}
