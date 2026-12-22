// Pixels, everywhere but quietly: the dithered sky of the hero, carried through the rest of the site.
//   seams    where one section ends, it crumbles into the next instead of stopping on a line
//   skies    faint pixel clouds over the garden and at the top of every case study
//   arrivals project pictures resolve out of pixels the first time you reach them, and ripple when you point at them
// One file for every page: <script src=".../js/pixels.js" type="module">. It brings its own styles and only draws what's on screen.

const CELL = 4
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const smooth = (a, b, v) => ((v = clamp((v - a) / (b - a), 0, 1)), v * v * (3 - 2 * v))

// 8x8 ordered dither, the same pattern as the hero's sky
const B = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64)

// soft cloud noise, drawn once and tiled
const NW = 512, NH = 128
const noise = (() => {
    let seed = 7
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    const out = new Float32Array(NW * NH)
    for (const [gx, gy, amp] of [[8, 6, 0.5], [18, 12, 0.28], [40, 24, 0.14], [96, 48, 0.08]]) {
        const g = Array.from({ length: gx * gy }, rand)
        for (let y = 0; y < NH; y++)
            for (let x = 0; x < NW; x++) {
                const fx = (x / NW) * gx, fy = (y / NH) * gy
                const x0 = fx | 0, y0 = fy | 0
                const u = smooth(0, 1, fx - x0), v = smooth(0, 1, fy - y0)
                const at = (i, j) => g[((y0 + j) % gy) * gx + ((x0 + i) % gx)]
                out[y * NW + x] += amp * ((at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v)
            }
    }
    return out
})()
const cloud = (x, y) => noise[(((y | 0) % NH) + NH) % NH * NW + ((((x | 0) % NW) + NW) % NW)]

const style = document.createElement("style")
style.textContent = `
.px { position: absolute; pointer-events: none; image-rendering: pixelated; }
.px-seam { position: relative; height: 0; z-index: 1; pointer-events: none; }
.px-seam .px { left: 0; width: 100%; }
.px-veil { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 5; pointer-events: none; image-rendering: pixelated; border-radius: inherit; }
`
document.head.append(style)

/* ------------------------------ a field of pixels ------------------------------ */

const fields = []
const mouse = { x: -1e4, y: -1e4, t: 0 }
addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return
    mouse.x = e.clientX
    mouse.y = e.clientY
    mouse.t = performance.now()
}, { passive: true })

// density(x, y, w, h, t) says how likely a pixel is, 0 to 1. Everything is in cells
function field(canvas, { color, height, density, speed = 0 }) {
    const ctx = canvas.getContext("2d")
    const [r, g, b] = color
    const ink = (255 << 24) | (b << 16) | (g << 8) | r
    const f = { canvas, on: false, dirty: true, near: 0, speed }
    let w = 0, h = 0, img, px
    f.size = () => {
        const W = canvas.parentElement.clientWidth
        const H = typeof height === "function" ? height() : height
        const nw = Math.ceil(W / CELL), nh = Math.ceil(H / CELL)
        if (!nw || !nh || (nw === w && nh === h)) return
        canvas.width = w = nw
        canvas.height = h = nh
        canvas.style.width = `${w * CELL}px`
        canvas.style.height = `${h * CELL}px`
        img = ctx.createImageData(w, h)
        px = new Uint32Array(img.data.buffer)
        f.dirty = true
    }
    f.draw = (now) => {
        if (!w) return
        const t = (now / 1000) * speed
        const box = canvas.getBoundingClientRect()
        const mx = (mouse.x - box.left) / CELL, my = (mouse.y - box.top) / CELL
        const over = now - mouse.t < 120 && my > -10 && my < h + 10
        f.near += ((over ? 1 : 0) - f.near) * 0.25 // the pixels part a little around the pointer
        for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
                let d = density(x, y, w, h, t)
                if (f.near > 0.03 && d > 0) {
                    const q = (x - mx) ** 2 + (y - my) ** 2
                    if (q < 400) d -= 0.6 * f.near * (1 - q / 400)
                }
                px[y * w + x] = d > B[(y & 7) * 8 + (x & 7)] ? ink : 0
            }
        ctx.putImageData(img, 0, 0)
        f.dirty = false
    }
    new ResizeObserver(f.size).observe(canvas.parentElement)
    new IntersectionObserver(([e]) => {
        f.on = e.isIntersecting
        if (f.on) wake()
    }, { rootMargin: "80px" }).observe(canvas)
    f.size()
    fields.push(f)
    return f
}

let running = false
let last = 0
function wake() {
    if (running) return
    running = true
    requestAnimationFrame(tick)
}
function tick(now) {
    const live = fields.filter((f) => f.on)
    if (!live.length || document.hidden) return (running = false)
    requestAnimationFrame(tick)
    // slow on purpose: pixels should tick, not slide. Quicker only while the pointer is parting them
    if (now - last < (now - mouse.t < 200 || live.some((f) => f.dirty || f.near > 0.03) ? 90 : 260)) return
    last = now
    for (const f of live) if (f.dirty || (!calm && (f.speed || f.near > 0.03 || now - mouse.t < 120))) f.draw(calm ? 0 : now)
}
document.addEventListener("visibilitychange", () => !document.hidden && wake())

const canvasIn = (parent, css = "", first = false) => {
    const c = document.createElement("canvas")
    c.className = "px"
    c.setAttribute("aria-hidden", "true")
    c.style.cssText = css
    parent[first ? "prepend" : "append"](c)
    return c
}
// a zero-height strip between two sections, so nothing on the page moves
const seamAfter = (el) => {
    const s = document.createElement("div")
    s.className = "px-seam"
    s.setAttribute("aria-hidden", "true")
    el.after(s)
    return s
}

/* ------------------------------ what goes where ------------------------------ */

const PERIWINKLE = [122, 138, 236]
const WHITE = [255, 255, 255]

// a section's own colour, breaking up as it falls into the next one
const crumble = (x, y, w, h) => {
    const v = y / h
    return 1.12 - v * 1.35 + (cloud(x * 1.6, y * 2) - 0.5) * 1.1 * smooth(0, 0.3, v)
}
// a faint band of cloud lying across a join
const band = (max) => (x, y, w, h, t) => {
    const v = Math.abs(y / h - 0.5) * 2
    return max * (1 - v * v) * smooth(0.36, 0.72, cloud(x + t, y * 2.2))
}
// open sky: clouds thinning out towards the bottom
const sky = (max, from = 0) => (x, y, w, h, t) => {
    const v = y / h
    return max * smooth(0.4, 0.74, cloud(x * 0.9 + t, y * 1.7 + 30)) * (1 - smooth(0.25, 1, v)) * (from ? smooth(0, from, v) : 1)
}

const journey = document.getElementById("journey")
const work = document.getElementById("work")
const about = document.getElementById("about")
const garden = document.getElementById("garden")
const small = () => innerWidth <= 800

if (journey && work) {
    // the timeline ends on yellow; let it fall into the work section in crumbs
    field(canvasIn(seamAfter(journey), "top:-1px"), { color: [250, 236, 163] /* the panel's yellow with its paper grain averaged in */, height: () => (small() ? 76 : 104), density: crumble })
}
if (work && about) field(canvasIn(seamAfter(work), "top:-26px"), { color: PERIWINKLE, height: 112, density: band(0.32), speed: 1.4 }).canvas.style.opacity = 0.5
if (about && garden) {
    field(canvasIn(garden, "left:0;top:0;z-index:0"), { color: WHITE, height: () => garden.clientHeight * 0.72, density: sky(0.62, 0.12), speed: 1.6 }).canvas.style.opacity = 0.6
    garden.querySelector(".gf-sky")?.after(garden.lastElementChild)
    const joint = document.createElement("div")
    joint.className = "px-seam"
    joint.setAttribute("aria-hidden", "true")
    garden.before(joint)
    field(canvasIn(joint, "top:-84px"), { color: PERIWINKLE, height: 168, density: band(0.36), speed: 1.4 }).canvas.style.opacity = 0.5
}

/* ------------------------------ pictures arriving ------------------------------ */

// a veil of pixels over a picture. `shape` gives how covered each cell is at time p (0 to 1)
function veil(media, ms, rgba, shape) {
    const w = Math.ceil(media.clientWidth / 6), h = Math.ceil(media.clientHeight / 6)
    if (!w || !h) return
    const c = document.createElement("canvas")
    c.className = "px-veil"
    c.setAttribute("aria-hidden", "true")
    c.width = w
    c.height = h
    const ctx = c.getContext("2d")
    const img = ctx.createImageData(w, h)
    const px = new Uint32Array(img.data.buffer)
    const [r, g, b, a] = rgba
    const ink = ((a << 24) | (b << 16) | (g << 8) | r) >>> 0
    if (getComputedStyle(media).position === "static") media.style.position = "relative"
    media.append(c)
    const t0 = performance.now()
    const frame = (now) => {
        const p = clamp((now - t0) / ms, 0, 1)
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px[y * w + x] = shape(x, y, w, h, p) > B[(y & 7) * 8 + (x & 7)] ? ink : 0
        ctx.putImageData(img, 0, 0)
        if (p < 1) requestAnimationFrame(frame)
        else c.remove()
    }
    frame(t0)
}
const arrive = (media) =>
    veil(media, 950, [236, 231, 248, 255], (x, y, w, h, p) => 1.15 - p * 2.3 + (y / h) * 0.55 + (cloud(x * 2, y * 2) - 0.5) * 0.8)
const ripple = (media, e) => {
    const box = media.getBoundingClientRect()
    const cx = (e.clientX - box.left) / 6, cy = (e.clientY - box.top) / 6
    veil(media, 850, [255, 255, 255, 150], (x, y, w, h, p) => 0.62 * (1 - p) * (1 - Math.abs(Math.hypot(x - cx, y - cy) - p * Math.hypot(w, h) * 0.8) / 9))
}

if (!calm) {
    const dress = (card, media) => {
        // js/work.js marks a card .is-in when it scrolls into view
        if (!card.classList.contains("is-in")) {
            const seen = new MutationObserver(() => {
                if (!card.classList.contains("is-in")) return
                seen.disconnect()
                arrive(media)
            })
            seen.observe(card, { attributeFilter: ["class"] })
        }
        card.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && !media.querySelector(".px-veil") && ripple(media, e))
    }
    for (const card of document.querySelectorAll(".pj-card")) {
        const media = card.querySelector(".pj-media")
        if (media) dress(card, media)
    }
}

/* ------------------------------ case studies ------------------------------ */

// every case study is one .cs page on a blue sky; it's drawn by React, so wait for it to be there
const root = document.getElementById("root")
if (root) {
    const mount = () => {
        const page = root.querySelector(".cs")
        if (!page) return false
        page.style.position = "relative"
        page.style.isolation = "isolate"
        const c = canvasIn(page, "left:0;top:0;z-index:-1;opacity:.75")
        field(c, { color: WHITE, height: () => Math.min(innerHeight, 900) * 0.92, density: sky(0.7), speed: 1.6 })
        const next = page.querySelector(".cs-next")
        if (next && !calm) next.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && !next.querySelector(".px-veil") && ripple(next, e))
        return true
    }
    if (!mount()) {
        const wait = new MutationObserver(() => mount() && wait.disconnect())
        wait.observe(root, { childList: true, subtree: true })
    }
}
