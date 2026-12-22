// The brain: a hero made of thoughts on stickies.
//   noise   hello: the headline on a slab of liquid glass, with a few thoughts pinned around it
//   who / work / think   a glass folder with the question on its tab, and its answers inside. Same motion as the folders in the case studies
//   hush    one breath and every note blows away. What's left is the name: turiya, the quiet under the thoughts
// Notes are plain DOM moved by small springs; the sky is live-dithered clouds on a tiny canvas.
import { liquid } from "./liquid.js?v=2"

/* ------------------------------ the words (edit here) ------------------------------ */

// paper colours
const C = { butter: "#fff0a6", lilac: "#d9d0fa", sky: "#c4e0fb", pink: "#ffcfdc", lime: "#e6f2a2", peach: "#ffdcbd", white: "#fffdf8" }
// pens
const P = { ink: "#1d1932", violet: "#5a46c6", blue: "#2c55c9" }

// wall: pinned around the headline when the page opens, in this spot (1 to 10, see SPOTS; phones show 1 to 6). The rest wait for their question.
//       each one starts near where it sits in its folder, so opening the folder moves it only a little
// front: what's scribbled on it. back: what it says when you flip it. art: a doodle from ART below. fs: size of the writing
const THOUGHTS = {
    who: [
        { wall: 1, front: "me, probably overthinking", photo: "assets/images/about/turiya.webp", at: "50% 0%", alt: "Turiya, smiling, in a pink sleeveless top", back: "<b>Hi!</b>Product designer, artist, chai person. Yes, I overthought this note too.", me: true },
        { wall: 4, front: "what does Turiya mean?", c: "lilac", pen: "violet", fs: 1.2, back: "Pure, unconditioned, infinite consciousness." },
        { wall: 7, front: "runs on chai", art: "cup", c: "butter", back: "This whole site was made on chai. You can probably tell." },
        { front: "design student, almost done!", c: "sky", fs: 1.08, back: "B.Des in User Experience Design, MIT-WPU, Pune. Class of 2027. Still asking too many questions." },
        { wall: 10, front: "I paint, too", photo: "assets/images/about/paintings/reading.webp", at: "50% 22%", alt: "My painting of a girl reading a yellow book", back: "Paintings, sketches, ink. All by me, no user testing.", link: ["@slyyarts", "https://www.instagram.com/slyyarts/"] },
        { front: "chasing sunsets", art: "sun", c: "peach", back: "Starry skies too. And getting my hands messy with pottery." },
        { front: "Pune, India", art: "pin", c: "pink", back: "Home base, and where all this overthinking happens." },
    ],
    // a sketchbook, open halfway through a thought: questions and interests, not a list of projects.
    // col: which column it's in (see COLUMNS). The first column holds one big note, the middle four, the last two
    work: [
        { col: 0, front: "what if my user isn't a person?", c: "butter", fs: 1.24, back: "<b>AI agents</b>If an agent browses, books and buys for you, who am I designing the screen for?" },
        { col: 1, front: "can technology remember for us?", art: "eye", c: "sky", fs: 0.92, back: "<b>Memory</b>If something remembers everything for me, do I still get to forget?" },
        { col: 1, front: "somewhere between physical & digital", c: "lilac", pen: "violet", fs: 1.02, back: "<b>In between</b>I'd like to pick up something digital and feel its edges. What would it weigh?" },
        { col: 1, front: "make the internet feel human", art: "heart", c: "pink", fs: 0.95, back: "<b>The internet</b>I like websites with fingerprints on them. Odd colours, strange ideas, someone's actual voice." },
        { col: 1, front: "this page is still blank", c: "lime", fs: 1.12, back: "Not everything needs to be an idea yet. I'm leaving some room." },
        { col: 2, front: "what colour is a quiet evening?", art: "sun", c: "peach", fs: 0.95, back: "<b>Feelings into art</b>Some things don't fit into words. I try a brush instead." },
        { col: 2, front: "what if I change this number?", art: "cup", c: "white", fs: 0.95, back: "<b>Creative coding</b>One small change and suddenly it's raining circles. Happy accidents welcome." },
    ],
    think: [
        { wall: 3, front: "AI should be kind before it's clever", c: "lilac", pen: "violet", fs: 1.08, back: "What happens when an AI makes a decision you never asked it to make?" },
        { wall: 8, front: "small moments are the whole thing", c: "butter", fs: 1.12, back: "The undo button. The reassuring confirmation. The&nbsp;second&nbsp;chance." },
        { front: "ideas start away from the screen", c: "sky", fs: 1.08, back: "Clay and paint teach me to notice small things. Then I bring that back to the screen." },
        { front: "blurry photos look better", photo: "assets/images/about/things/blurry.jpg", alt: "A blurry, golden photo of me pushing my hair back, holding pink flowers", back: "They keep the feeling and lose the details. Fair trade." },
        { front: "pretty packaging is NOT unnecessary", c: "pink", fs: 1.02, back: "I can't explain it. I just want to keep the box." },
        { front: "tiramisu, always", c: "peach", fs: 1.3, back: "Not up for discussion." },
        { wall: 6, front: "ask why. then ask a real person.", c: "lime", fs: 1.1, back: "My favourite research findings are the ones that prove me wrong." },
    ],
    // only ever pinned around the headline, on the opening screen
    hello: [
        { wall: 5, front: "2000+ screens. breathe.", c: "butter", fs: 1.24, back: "<b>3TFlow</b>Somewhere between tickets and SLAs, I started thinking in systems.", link: ["open it", "work/3tflow/"] },
        { wall: 9, front: "what if the car knew you were tired?", art: "wheel", c: "sky", fs: 0.92, back: "<b>AI Co-Pilot</b>And if it did, how should it tell you without startling you?", link: ["open it", "work/copilot/"] },
        { wall: 2, front: "data, but make it kind", art: "eye", c: "peach", back: "<b>KG Hub</b>How much information can someone understand in a single glance?", link: ["open it", "work/encora/"] },
    ],
}
const COLUMNS = ["on my mind", "still wondering", "just for fun"]
const QUESTION = { who: "who am I?", work: "what am I working on?", think: "what do I think?" } // written on the folder's tab

// doodles, drawn in with a pen when their note lands
const ART = {
    eye: "M4 31C16 12 44 12 56 31 44 48 16 48 4 31z|M39 31a9 9 0 1 0-18 0 9 9 0 1 0 18 0z|M31 28v4|M12 15l-4-6|M30 11V4|M48 15l4-6",
    cup: "M8 24h34v14c0 9-6 15-17 15S8 47 8 38z|M42 28c14-3 14 15 0 14|M18 16c-5-5 4-7 0-12|M31 16c-5-5 4-7 0-12",
    heart: "M30 52C12 40 4 30 6 19S24 7 30 19C36 7 52 8 54 19S48 40 30 52z",
    sun: "M41 30a11 11 0 1 0-22 0 11 11 0 1 0 22 0z|M30 5v7|M30 48v7|M5 30h7|M48 30h7|M12 12l5 5|M43 43l5 5|M48 12l-5 5|M17 43l-5 5",
    pin: "M30 55C14 38 11 31 11 23a19 19 0 0 1 38 0c0 8-3 15-19 32z|M37 23a7 7 0 1 0-14 0 7 7 0 1 0 14 0z",
    wheel: "M55 30a25 25 0 1 0-50 0 25 25 0 1 0 50 0z|M36 32a6 6 0 1 0-12 0 6 6 0 1 0 12 0z|M24 30L6 26|M36 30l18-4|M30 38v17",
    tooth: "M30 12C20 4 7 9 9 24c1 9 6 12 7 24 1 9 8 8 9-2 1-9 9-9 10 0 1 10 8 11 9 2 1-12 6-15 7-24C53 9 40 4 30 12z",
}
const draw = (k) => `<svg class="bn__art" viewBox="0 0 60 60" aria-hidden="true">${ART[k].split("|").map((d) => `<path pathLength="1" d="${d}"/>`).join("")}</svg>`

/* ------------------------------ helpers ------------------------------ */

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const smooth = (a, b, v) => ((v = clamp((v - a) / (b - a), 0, 1)), v * v * (3 - 2 * v))
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches

const brain = document.getElementById("brain")
const $ = (s) => brain.querySelector(s)
const layer = $(".brain__notes")
const slab = $(".slab")
const folder = $(".folder")
const word3 = $(".brain__word")
const dock = $(".dock")

let W = 0, H = 0, S = 160, compact = false
let state = "noise"
let top = 1 // z-index counter for notes under the glass
const pointer = { x: -999, y: -999, vx: 0, vy: 0, t: 0 }

/* ------------------------------ making notes ------------------------------ */

const notes = []

function makeNote(t, kind) {
    const el = document.createElement("div")
    el.className = `bn${t.photo ? " bn--print" : ""}`
    const n = {
        el, t, kind,
        x: 0, y: 0, r: 0, s: 1, vx: 0, vy: 0, vr: 0, vs: 0,
        tx: 0, ty: 0, tr: 0, ts: 1,
        lift: 0, vl: 0, flip: 0, vf: 0, flipped: false,
        k: rnd(70, 125), mode: "gone", wait: 0, asleep: false, grow: 1, base: 1, flat: false, o: 1, soft: false,
    }
    el.innerHTML = `<span class="bn__shadow"></span><div class="bn__card">
        <button class="bn__face bn__face--front" type="button" aria-expanded="false"${t.alt ? ` aria-label="${esc(t.front)}. ${esc(t.alt)}"` : ""}>
          <span class="bn__in"><span class="bn__words">${esc(t.front)}</span>${t.art ? draw(t.art) : ""}</span><span class="bn__curl"></span>
        </button>
        <div class="bn__face bn__face--back" tabindex="-1" inert><span class="bn__more">${t.back}</span>${t.link ? `<a class="bn__link" href="${esc(t.link[1])}"${/^http/.test(t.link[1]) ? ' target="_blank" rel="noopener"' : ""} draggable="false">${esc(t.link[0])} →</a>` : ""}</div>
        ${t.photo ? `<span class="bn__tape"></span>` : ""}
      </div>`
    if (t.photo) {
        el.style.setProperty("--img", `url("${new URL(t.photo, document.baseURI)}")`)
        if (t.at) el.style.setProperty("--at", t.at)
    }
    n.card = el.querySelector(".bn__card")
    n.front = el.querySelector(".bn__face--front")
    n.back = el.querySelector(".bn__face--back")
    n.shadow = el.querySelector(".bn__shadow")
    n.curl = el.querySelector(".bn__curl")
    el.style.setProperty("--paper-c", C[t.c] || C.white)
    el.style.setProperty("--pen", P[t.pen] || P.ink)
    el.style.setProperty("--fs", t.fs || 1)
    el.style.setProperty("--lean", `${rnd(-5, 4).toFixed(1)}deg`)
    el.classList.add("is-gone")
    layer.append(el)
    notes.push(n)
    hold(n)
    return n
}

/* ------------------------------ where everything goes ------------------------------ */

// lay a note out at the size it will rest at, so its writing is drawn sharp instead of being stretched
const fit = (n) => {
    n.base = n.ts * n.grow
    n.el.style.setProperty("--s", `${(S * n.base).toFixed(1)}px`)
}
const aim = (n, x, y, r, s, wait = 0) => {
    n.tx = x
    n.ty = y
    n.tr = r
    n.ts = s
    fit(n)
    n.wait = wait
    n.asleep = false
}

// the wall around the headline: hand-placed so nothing touches the glass, the nav, the dock or another note.
// x and y are shares of the screen, then a tilt
const SPOTS = [[0.085, 0.24, -5], [0.915, 0.21, 4], [0.175, 0.47, 3], [0.835, 0.45, -4], [0.075, 0.71, 4], [0.925, 0.68, -3], [0.27, 0.13, -3], [0.735, 0.125, 5], [0.205, 0.845, -6], [0.8, 0.835, 5]]
const SPOTS_PHONE = [[0.19, 0.18, -5], [0.82, 0.175, 4], [0.505, 0.195, 2], [0.2, 0.745, 5], [0.81, 0.735, -4], [0.505, 0.775, -2]]
function wall() {
    for (const n of notes) {
        const spot = (compact ? SPOTS_PHONE : SPOTS)[n.t.wall - 1]
        // on a short screen there's no room between the nav and the glass, so the two notes up there stay away
        const fits = spot && (compact || H >= 760 || spot[1] > 0.14)
        n.home = fits ? [spot[0] * W, spot[1] * H, spot[2], 1] : null
    }
}

// the folder the answers sit in: between the nav and the dock, no wider than its notes need
const F = { x: 0, y: 0, w: 0, h: 0, mid: 0, room: 0 }
function folderSize() {
    F.y = compact ? 106 : 122
    F.h = H - (compact ? 88 : 100) - F.y
    F.room = (F.h - 34) / 0.76 // what the formations below call one screen's height
    F.w = compact ? W - 20 : Math.min(W * 0.94, F.room * 1.86)
    F.x = (W - F.w) / 2
    F.mid = F.y + F.h / 2
    for (const k of ["x", "y", "w", "h"]) folder.style.setProperty(`--f${k}`, `${F[k].toFixed(1)}px`)
}
// a note's own small tilt: the same every time you come back to it
const tilt = (n, most) => ((n.k - 97) / 28) * most

// even rows for phones: two notes across, as many down as it takes
function pairs(list) {
    const rows = Math.ceil(list.length / 2)
    const y0 = F.y + 6
    const y1 = F.y + F.h - 6
    const step = (y1 - y0) / rows
    const size = Math.min(step * 0.98, W * 0.46) / S
    list.forEach((n, i) => {
        const last = i === list.length - 1 && list.length % 2
        aim(n, last ? W / 2 : W * (i % 2 ? 0.735 : 0.265), y0 + step * (Math.floor(i / 2) + 0.5), tilt(n, 2), size, i * 0.035)
    })
}

const FORMATION = {
    noise() {
        notes.filter((n) => n.home).forEach((n, i) => aim(n, ...n.home, i * 0.03))
    },
    // me in the middle, the rest of me pinned around it
    who(mine) {
        if (compact) return pairs(mine)
        const [me, ...facts] = mine
        const mid = F.mid
        const size = Math.min((F.room * 0.25) / S, (F.w * 0.165) / S, 1.7)
        aim(me, W / 2, mid, -3, Math.min((F.room * 0.5) / S, (F.w * 0.27) / S, 3))
        const reach = Math.min(F.w * 0.27, F.room * 0.52)
        ;[[1, -1], [-1, -1], [-1.36, 0.02], [0.98, 1.02], [-0.98, 1.02], [1.36, 0.02]].forEach(([x, y], i) =>
            aim(facts[i], W / 2 + x * reach, mid + y * F.room * 0.245, tilt(facts[i], 3), size, 0.05 + i * 0.04)
        )
    },
    // three tidy columns, because some part of a designer's brain is a board
    work(mine) {
        if (compact) return pairs(mine)
        const size = Math.min((F.room * 0.29) / S, (F.w * 0.158) / S)
        const px = size * S
        const mid = F.mid + 20
        const gap = px * 1.07
        const cx = [W / 2 - gap * 2.12, W / 2 + gap * 0.0, W / 2 + gap * 1.98]
        const by = [0, 1, 2].map((c) => mine.filter((n) => n.t.col === c))
        aim(by[0][0], cx[0], mid, -2, size * 1.3)
        by[1].forEach((n, i) => aim(n, cx[1] + (i % 2 ? 0.5 : -0.5) * gap, mid + (i < 2 ? -0.5 : 0.5) * gap, tilt(n, 1.5), size, 0.05 + i * 0.04))
        by[2].forEach((n, i) => aim(n, cx[2], mid + (i ? 0.5 : -0.5) * gap, tilt(n, 1.5), size, 0.2 + i * 0.04))
        const heads = brain.querySelectorAll(".brain__heads span")
        const y = mid - gap - 40
        ;[cx[0], cx[1], cx[2]].forEach((x, i) => {
            heads[i].style.transform = `translate(${x}px, ${i ? y : mid - px * 0.65 - 44}px) translate(-50%, 0) rotate(${[-3, 1.5, -2][i]}deg)`
        })
    },
    // seven opinions, two loose rows
    think(mine) {
        if (compact) return pairs(mine)
        const size = Math.min((F.room * 0.335) / S, (F.w * 0.205) / S)
        const gap = size * S * 1.06
        const mid = F.mid
        mine.forEach((n, i) => {
            const up = i < 4
            const x = up ? i - 1.5 : i - 5
            aim(n, W / 2 + x * gap, mid + (up ? -0.5 : 0.5) * gap, tilt(n, 2.5), size, i * 0.04)
        })
    },
}

/* ------------------------------ springs, gravity and a bit of wind ------------------------------ */

const LIFT_MAX = 74
const kick = (n, v) => {
    n.vl = clamp(n.vl + v, -500, 900)
    n.asleep = false
}

// something lands: the paper around it jumps
function thud(x, y, force = 1) {
    for (const n of notes) {
        if (n.mode === "gone") continue
        const d = Math.hypot(n.x - x, n.y - y)
        if (d > 4 && d < S * 2.1) kick(n, 240 * force * (1 - d / (S * 2.1)))
    }
}

function stick(n) {
    if (!n.el.classList.contains("is-stuck")) n.el.classList.add("is-stuck")
}

function step(n, dt, now) {
    if (n.mode === "gone") return
    if (n.wait > 0) {
        n.wait -= dt
        if (n.mode !== "spring") return
    }
    if (n.mode === "blow") {
        n.t0 += dt
        // the breath reaches it: it shivers, hangs on by its glue, then goes
        if (n.t0 < n.cling) {
            n.vl += (46 + Math.sin(n.t0 * 46) * 26 - n.lift) * 150 * dt
        } else {
            n.vx += 4300 * n.light * dt
            n.vy += (Math.sin(n.t0 * 6 + n.k) * 2300 - 700) * dt
            n.vr += (Math.cos(n.t0 * 5 + n.k) * 900 + 260) * dt
            n.vl += Math.sin(n.t0 * 17 + n.k) * 3200 * dt
        }
        n.x += n.vx * dt
        n.y += n.vy * dt
        n.r += n.vr * dt
        if (n.x > W + S * 1.6 || n.y < -S * 2 || n.y > H + S * 2) {
            n.mode = "gone"
            n.el.classList.add("is-gone")
            n.el.classList.remove("is-stuck")
        }
    } else if (n.mode === "leave") {
        // put away: it sinks a little and fades
        n.t0 += dt
        n.o = Math.max(0, n.o - dt / 0.2)
        n.y += 60 * dt
        n.el.style.opacity = n.o
        if (!n.o) {
            n.mode = "gone"
            n.flip = n.vf = 0
            n.el.classList.add("is-gone")
            n.el.classList.remove("is-stuck")
        }
    } else if (n.mode === "slap") {
        // straight at the wall, fast, then a little bounce as it sticks
        n.p = Math.min(1, n.p + dt / 0.17)
        const e = n.p * n.p
        n.s = n.ts * (2.3 - 1.3 * e)
        n.x = n.tx + (1 - e) * n.fromX
        n.y = n.ty + (1 - e) * n.fromY
        n.r = n.tr + (1 - e) * n.fromR
        n.el.style.opacity = Math.min(1, n.p * 2.5)
        if (n.p === 1) {
            n.mode = "spring"
            n.vs = -2.6
            kick(n, 420)
            stick(n)
            thud(n.x, n.y, 0.55)
        }
    } else if (n.wait <= 0) {
        // soft: changing folders. Everything moves at one pace and settles without a bounce
        const soft = n.soft && n !== held
        const k = n === held ? 420 : soft ? 105 : n.k
        const c = n === held ? 30 : 2 * Math.sqrt(k) * (soft ? 1 : 0.68)
        if (n.o < 1) {
            n.o = Math.min(1, n.o + dt / 0.34)
            n.el.style.opacity = n.o
        }
        n.vx += ((n.tx - n.x) * k - n.vx * c) * dt
        n.vy += ((n.ty - n.y) * k - n.vy * c) * dt
        const tr = n === held ? clamp(n.vx * 0.035, -28, 28) : n.flipped ? 0 : n.tr // held up straight to be read
        n.vr += ((tr - n.r) * 90 - n.vr * (soft ? 19 : 11)) * dt
        const ts = n.ts * n.grow * (n === held ? 1.08 : 1)
        n.vs += (soft ? (ts - n.s) * 105 - n.vs * 20.5 : (ts - n.s) * 190 - n.vs * 15) * dt
        n.x += n.vx * dt
        n.y += n.vy * dt
        n.r += n.vr * dt
        n.s += n.vs * dt
    }
    // the free end of the paper: springs back to the wall, flaps when it's flying
    const rest = n === held ? 16 + clamp(n.vy * 0.03, -10, 40) : n.mode === "spring" ? clamp(Math.hypot(n.vx, n.vy) * (n.soft ? 0.006 : 0.022), 0, 46) : 0
    n.vl += ((rest - n.lift) * 130 - n.vl * 8.5) * dt
    n.lift += n.vl * dt
    if (n.lift < 0) {
        n.lift = 0
        n.vl *= -0.3
    }
    if (n.lift > LIFT_MAX) {
        n.lift = LIFT_MAX
        n.vl *= -0.2
    }
    const tf = n.flipped ? 180 : 0
    n.vf += ((tf - n.flip) * 95 - n.vf * 12) * dt
    n.flip += n.vf * dt
}

function paint(n) {
    if (n.mode === "gone") return
    n.el.style.transform = `translate(${n.x.toFixed(2)}px,${(n.y - n.drift).toFixed(2)}px) rotate(${n.r.toFixed(2)}deg) scale(${(n.s / n.base).toFixed(4)})`
    n.card.style.transform = `perspective(${(S * n.base * 4.5) | 0}px) rotateX(${n.lift.toFixed(2)}deg) rotateY(${n.flip.toFixed(2)}deg)`
    // only the side facing us is drawn (not left to backface-visibility, which browsers treat differently)
    const turned = n.flip > 90
    if (n.back && turned !== n.turned) {
        n.turned = turned
        n.front.style.visibility = turned ? "hidden" : ""
        n.back.style.visibility = turned ? "" : "hidden"
    }
    n.shadow.style.transform = `translateY(${(n.lift * 0.32).toFixed(1)}px) scaleY(${(1 - n.lift * 0.004).toFixed(3)})`
    n.shadow.style.opacity = (0.45 - n.lift * 0.0035).toFixed(3)
    n.curl.style.opacity = (n.lift / 62).toFixed(3)
}

const still = (n) =>
    n.mode === "spring" && n !== held && n.wait <= 0 && n.o === 1 &&
    Math.abs(n.vx) + Math.abs(n.vy) + Math.abs(n.vr) + Math.abs(n.vl) < 1.2 && Math.abs(n.vs) < 0.004 && Math.abs(n.vf) < 1 &&
    Math.abs(n.tx - n.x) + Math.abs(n.ty - n.y) < 0.4 && Math.abs(n.flip - (n.flipped ? 180 : 0)) < 0.4 && n.lift < 0.4

/* ------------------------------ touching them ------------------------------ */

let held = null
let grab = null
let open = null // the flipped one

const toFront = (n) => (n.el.style.zIndex = 2001 + (++top % 900))
const toWall = (n) => (n.el.style.zIndex = 1 + (++top % 900))

function flip(n, on) {
    if (on && open && open !== n) flip(open, false)
    n.flipped = on
    n.asleep = false
    n.el.classList.toggle("is-open", on)
    kick(n, 260)
    n.back.inert = !on
    n.front.inert = on
    n.front.setAttribute("aria-expanded", String(on))
    if (on) {
        open = n
        toFront(n)
        // grow until it's comfortable to read, without leaving the screen
        const want = Math.max(1, (compact ? 248 : 272) / (S * n.ts))
        n.grow = want
        fit(n)
        n.before = [n.tx, n.ty]
        const half = (S * n.ts * want) / 2 + 10
        n.tx = clamp(n.tx, half, W - half)
        n.ty = clamp(n.ty, half + 62, H - half - 76)
    } else {
        if (open === n) open = null
        n.grow = 1
        fit(n)
        if (n.before) [n.tx, n.ty] = n.before
        n.before = null
        setTimeout(() => n !== held && !n.flipped && toWall(n), 260)
    }
    brain.classList.toggle("has-open", !!open)
}

// keyboard: focus moves to the side that's coming round, once it has come round far enough to be there
function follow(n) {
    setTimeout(() => (n.flipped ? n.back.querySelector("a") || n.back : n.front).focus({ preventScroll: true }), 320)
}

// a breath of wind takes it. cling: how long it holds on, in seconds
function blowOff(n, cling) {
    if (n.flipped) flip(n, false)
    Object.assign(n, { mode: "blow", asleep: false, soft: false, o: 1, t0: 0, cling, wait: 0, light: rnd(0.8, 1.25), vx: 0, vy: 0, vr: 0 })
    n.el.style.opacity = 1
}

// put away with the folder it belongs to
function tuck(n) {
    if (n.flipped) flip(n, false)
    Object.assign(n, { mode: "leave", asleep: false, soft: false, t0: 0, wait: 0 })
}

function slap(n, wait) {
    n.mode = "slap"
    n.asleep = false
    n.p = 0
    n.wait = wait
    n.fromX = rnd(-90, 90)
    n.fromY = rnd(40, 160)
    n.fromR = rnd(-26, 26)
    n.lift = n.vl = n.flip = n.vf = 0
    n.el.style.opacity = 0
    n.el.classList.remove("is-gone")
    toWall(n)
}

const touched = () => brain.classList.add("is-touched")

function hold(n) {
    n.el.addEventListener("pointerdown", (e) => {
        if (e.button || n.mode !== "spring") return
        grab = { n, id: e.pointerId, x: e.clientX, y: e.clientY, dx: n.x - e.clientX, dy: n.y - e.clientY, moved: false, touch: e.pointerType !== "mouse" }
        kick(n, 130)
    })
    n.el.addEventListener("click", (e) => {
        if (n.dragged) {
            // the end of a drag isn't a click
            n.dragged = false
            e.preventDefault()
            e.stopPropagation()
            return
        }
        if (e.target.closest("a")) return
        touched()
        const byKey = e.detail === 0
        flip(n, !n.flipped)
        if (byKey) follow(n)
    }, true)
    n.el.addEventListener("dragstart", (e) => e.preventDefault())
}

addEventListener("pointermove", (e) => {
    const box = brain.getBoundingClientRect()
    const now = performance.now()
    const x = e.clientX - box.left
    const y = e.clientY - box.top
    const dt = Math.max(8, now - pointer.t) / 1000
    const fresh = now - pointer.t > 120
    pointer.vx = fresh ? 0 : clamp((x - pointer.x) / dt, -4000, 4000)
    pointer.vy = fresh ? 0 : clamp((y - pointer.y) / dt, -4000, 4000)
    pointer.x = x
    pointer.y = y
    pointer.t = now
    if (box.bottom < 0) return

    if (grab && e.pointerId === grab.id) {
        const n = grab.n
        if (!grab.moved && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) > 6) {
            grab.moved = true
            held = n
            n.dragged = true
            n.before = null
            n.el.classList.add("is-held")
            toFront(n)
            touched()
            try {
                n.el.setPointerCapture(e.pointerId)
            } catch {}
        }
        if (grab.moved) {
            n.tx = e.clientX + grab.dx
            n.ty = e.clientY + grab.dy
            n.asleep = false
        }
        return
    }
    if (e.pointerType !== "mouse" || y > H) return
    // moving through the wall ruffles it, like running a hand along paper
    const speed = Math.hypot(pointer.vx, pointer.vy)
    if (speed < 60) return
    const R = S * 1.25
    for (const n of notes) {
        if (n.mode !== "spring") continue
        const d = Math.hypot(n.x - x, n.y + S * 0.2 - y)
        if (d > R) continue
        const f = (1 - d / R) ** 2
        kick(n, Math.min(speed * 0.075, 120) * f)
        n.vr += clamp(pointer.vx * 0.012, -18, 18) * f
    }
}, { passive: true })

function release(e) {
    if (!grab || e.pointerId !== grab.id) return
    const { n, moved } = grab
    grab = null
    if (!moved) return
    held = null
    n.el.classList.remove("is-held")
    // it keeps some of the throw, then sticks
    n.tx = clamp(n.x + n.vx * 0.13, S * 0.3, W - S * 0.3)
    n.ty = clamp(n.y + n.vy * 0.13, S * 0.4, H - S * 0.3)
    n.tr = clamp(n.r * 0.5 + rnd(-4, 4), -16, 16)
    if (state === "noise") n.home = [n.tx, n.ty, n.tr, n.ts]
    setTimeout(() => {
        if (n === held || n.mode !== "spring") return
        if (!n.flipped) toWall(n)
        n.vs -= 1.6
        thud(n.x, n.y, 1)
        sky.ring(n.x, n.y)
    }, 190)
    setTimeout(() => (n.dragged = false), 0)
}
addEventListener("pointerup", release)
addEventListener("pointercancel", release)

/* ------------------------------ the sky: clouds in dots ------------------------------ */

const sky = (() => {
    const canvas = $(".brain__sky")
    const ctx = canvas.getContext("2d")
    const buf = document.createElement("canvas")
    const bctx = buf.getContext("2d", { willReadFrequently: true })
    const CELL = 4
    const INK = (255 << 24) | (236 << 16) | (138 << 8) | 122 // #7a8aec, little-endian
    // 8x8 ordered dither: the pattern old screens used to fake a grey
    const B = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64)
    // which cloud, where it starts (share of the width), how high, how wide, how fast
    const CLOUDS = [[3, 0.02, 0.5, 0.62, 5], [1, 0.62, 0.62, 0.66, 4], [4, 0.36, 0.26, 0.44, 7], [2, 0.86, 0.2, 0.36, 9], [5, 0.16, 0.12, 0.3, 11], [3, 0.5, 0.86, 0.9, 3]]
    const art = CLOUDS.map(([i]) => {
        const im = new Image() // one each, as they're drawn at different sizes
        im.src = `assets/images/cloud-${i}.webp`
        return im
    })
    const wisps = new Image()
    wisps.src = "assets/images/garden-clouds.webp"
    // the clouds at the size they're drawn, made once: shrinking the originals every time was most of the work
    const small = new Map()
    function shrunk(im, cw, ch) {
        const had = small.get(im)
        if (had && had.width === cw && had.height === ch) return had
        if (!im.complete || !im.naturalWidth) return null
        const c = document.createElement("canvas")
        c.width = cw
        c.height = ch
        c.getContext("2d", { willReadFrequently: true }).drawImage(im, 0, 0, cw, ch)
        small.set(im, c)
        return c
    }
    let w = 0, h = 0, img, px
    let rings = []
    let gust = -1e5 // when the last breath went through
    const hand = { x: -99, y: -99, f: 0 }

    function size() {
        w = canvas.width = buf.width = Math.ceil(W / CELL)
        h = canvas.height = buf.height = Math.ceil(H / CELL)
        canvas.style.width = `${w * CELL}px`
        canvas.style.height = `${h * CELL}px`
        img = ctx.createImageData(w, h)
        px = new Uint32Array(img.data.buffer)
    }

    function render(now) {
        const t = calm ? 40 : now / 1000 // reduced motion: the clouds stay put
        bctx.globalAlpha = 1
        bctx.fillStyle = "#000"
        bctx.fillRect(0, 0, w, h)
        const wide = Math.max(w, h * 1.1)
        CLOUDS.forEach(([, x0, y, size, speed], i) => {
            const im = art[i]
            const cw = Math.round(wide * size * 1.25)
            const ch = Math.round(cw * 0.47)
            const pic = shrunk(im, cw, ch)
            if (!pic) return
            const span = w + cw
            const x = ((x0 * w + (t * speed) / CELL + cw) % span) - cw
            bctx.globalAlpha = 0.74
            bctx.drawImage(pic, Math.round(x), Math.round(y * h - cw * 0.24))
        })
        const ww = Math.round(wide * 1.3)
        const haze = shrunk(wisps, ww, h)
        if (haze) {
            bctx.globalAlpha = 0.62
            const x = -Math.round((t * 1.6) % ww)
            bctx.drawImage(haze, x, 0)
            bctx.drawImage(haze, x + ww, 0)
        }
        const src = bctx.getImageData(0, 0, w, h).data
        hand.f *= 0.93
        if (now - pointer.t < 90) {
            hand.f = Math.min(1, hand.f + 0.25)
            hand.x = pointer.x / CELL
            hand.y = pointer.y / CELL
        }
        rings = rings.filter((r) => now - r.t < 1300)
        const live = rings.map((r) => ({ x: r.x, y: r.y, r: ((now - r.t) / 1300) * 95, a: 0.5 * (1 - (now - r.t) / 1300) }))
        // the breath: a front of clear air sweeping left to right, ragged at its edge
        const g = (now - gust) / 1000
        const front = g < 1.8 ? (g / 1.1) * (w + 60) - 30 : -1e4
        for (let y = 0; y < h; y++) {
            const v = y / h
            const lead = front + Math.sin(y * 0.11) * 13 + Math.sin(y * 0.037 + 2) * 22
            // deepest at the top, thinning towards the ground, gone by the time the next section starts
            const base = 0.32 + v * 0.26
            const ground = smooth(0.8, 0.995, v)
            for (let x = 0; x < w; x++) {
                const i = y * w + x
                let l = base + (src[i * 4] / 255) * 0.62 + ground
                if (hand.f > 0.02) {
                    const dx = x - hand.x
                    const dy = y - hand.y
                    const d = dx * dx + dy * dy
                    if (d < 1400) l += 0.42 * hand.f * (1 - d / 1400)
                }
                const behind = lead - x
                if (behind > 0 && behind < 110) l += 0.55 * (1 - behind / 110)
                for (const r of live) {
                    const d = Math.abs(Math.hypot(x - r.x, y - r.y) - r.r)
                    if (d < 7) l -= r.a * (1 - d / 7)
                }
                px[i] = l > B[(y & 7) * 8 + (x & 7)] ? 0 : INK
            }
        }
        ctx.putImageData(img, 0, 0)
    }
    // something is moving through the sky, so it needs its full pace; otherwise the clouds drift less than a pixel at a time
    const lively = () => hand.f > 0.02 || rings.length > 0 || performance.now() - gust < 1900 || performance.now() - pointer.t < 90
    return { size, render, lively, blow: () => (gust = performance.now()), ring: (x, y) => rings.push({ x: x / CELL, y: y / CELL, t: performance.now() }) }
})()

/* ------------------------------ the quiet: pixels adrift round the name ------------------------------ */

// Small lavender pixels floating at the edges of the screen, thinning out towards the middle. They drift aside for the
// pointer, one more breath clears them all, and then a few find their way back
const dust = (() => {
    const canvas = $(".brain__soft")
    const ctx = canvas.getContext("2d")
    const map = document.createElement("canvas") // how crowded each part of the screen is
    const mctx = map.getContext("2d", { willReadFrequently: true })
    const GRID = 8
    const SHADES = 6
    const MOST = 0.35 // the strongest a pixel gets
    const shades = Array.from({ length: SHADES }, () => [])
    let bits = [], crowd, gw = 0, gh = 0
    let blown = -1e6 // when they were last blown away
    let near = 0

    function size() {
        canvas.width = W
        canvas.height = H
        // the lettering is a picture, 1440 by 520 for letters 390 tall, with its baseline 330 down
        const f = Math.min(W * 0.27, H * 0.52) * 0.88
        const u = f / 390
        const y = H * (compact ? 0.45 : 0.475)
        word3.style.width = `${1440 * u}px`
        word3.style.transform = `translate(${W / 2 - 720 * u}px, ${y - 330 * u}px)`

        gw = map.width = Math.ceil(W / GRID)
        gh = map.height = Math.ceil(H / GRID)
        // loose drifts: a handful of random greys, stretched until they're soft
        const seed = document.createElement("canvas")
        seed.width = 14
        seed.height = 9
        const sctx = seed.getContext("2d")
        for (let i = 0; i < 126; i++) {
            sctx.fillStyle = `rgb(${(Math.random() * 255) | 0},0,0)`
            sctx.fillRect(i % 14, (i / 14) | 0, 1, 1)
        }
        mctx.imageSmoothingQuality = "high"
        mctx.drawImage(seed, 0, 0, gw, gh)
        const drifts = mctx.getImageData(0, 0, gw, gh).data
        // none inside the letters, so the name stays easy to read
        mctx.clearRect(0, 0, gw, gh)
        mctx.font = `800 ${f / GRID}px "Mona Sans", system-ui, sans-serif`
        mctx.textAlign = "center"
        mctx.lineWidth = 2
        mctx.fillText("Turiya", W / 2 / GRID, y / GRID)
        mctx.strokeText("Turiya", W / 2 / GRID, y / GRID)
        const name = mctx.getImageData(0, 0, gw, gh).data
        // nor behind the words under it
        const words = $(".brain__meaning")
        const wx = words.offsetWidth / 2 + 24
        const wy = words.offsetHeight / 2 + 16
        const cy = words.offsetTop + words.offsetHeight / 2
        crowd = new Float32Array(gw * gh)
        for (let j = 0; j < gh; j++)
            for (let i = 0; i < gw; i++) {
                const k = j * gw + i
                const x = (i + 0.5) * GRID
                const yy = (j + 0.5) * GRID
                const out = Math.hypot((x / W - 0.5) * 2, (yy / H - 0.5) * 2) // 0 in the middle, 1 at the sides, 1.4 in the corners
                const clear = smooth(0.95, 1.6, Math.hypot((x - W / 2) / wx, (yy - cy) / wy))
                crowd[k] = smooth(0.5, 1.25, out) * (0.3 + 0.9 * smooth(0.25, 0.75, drifts[k * 4] / 255)) * (1 - name[k * 4 + 3] / 255) * clear * (1 - smooth(0.9, 1, yy / H))
            }

        // one to a square, a little off its spot. Bigger screens get wider squares, not more pixels
        const gap = Math.max(9, Math.sqrt((W * H) / 16000))
        bits = []
        for (let y = 0; y < H; y += gap)
            for (let x = -gap; x < W + gap; x += gap) {
                const z = Math.random() // how close it is: closer ones are bigger, brighter and quicker
                bits.push({ x: x + rnd(0, gap * 0.6), y: y + rnd(0, gap * 0.6), need: rnd(0.04, 0.95), s: z < 0.25 ? 2 : z < 0.55 ? 3 : 4, a: 0.22 + 0.13 * z, v: 2 + z * 5, p: rnd(0, 6.28), k: rnd(0.75, 1.3), back: Math.random() < 0.24 ? rnd(2400, 9000) : 0, dx: 0, dy: 0 })
            }
    }

    function draw(now, dt) {
        const t = calm ? 0 : now / 1000
        const age = now - blown
        const wind = age < 14000 || bits.away
        for (const s of shades) s.length = 0
        const hand = !calm && now - pointer.t < 1400 && pointer.y < H
        near += ((hand ? 1 : 0) - near) * (1 - Math.exp(-dt * 3))
        const R = compact ? 90 : 150
        const span = W + 24
        const out = 1 - Math.exp(-dt * 4.5) // aside in a moment...
        const home = 1 - Math.exp(-dt * 1.1) // ...and back in its own time
        for (const b of bits) {
            let x = ((((b.x + t * b.v) % span) + span) % span) - 12
            let y = b.y + Math.sin(t * 0.35 + b.p) * 7
            const c = crowd[clamp((y / GRID) | 0, 0, gh - 1) * gw + clamp((x / GRID) | 0, 0, gw - 1)]
            let a = clamp((c - b.need) * 14, 0, 1) * b.a
            if (a < 0.02 && !b.dx && !b.dy) continue
            let px = 0
            let py = 0
            if (near > 0.02) {
                const ex = x - pointer.x
                const ey = y - pointer.y
                const d = Math.hypot(ex, ey)
                if (d < R && d > 0.1) {
                    const push = (1 - d / R) ** 2 * R * 0.62 * near
                    px = (ex / d) * push
                    py = (ey / d) * push
                }
            }
            const ease = px * px + py * py > b.dx * b.dx + b.dy * b.dy ? out : home
            b.dx += (px - b.dx) * ease
            b.dy += (py - b.dy) * ease
            if (Math.abs(b.dx) + Math.abs(b.dy) < 0.05) b.dx = b.dy = 0
            if (wind) {
                // the breath crosses the screen left to right and takes each one as it passes
                const gone = calm ? age / 1000 : (age - (x / W) * 950 - b.p * 25) / 1000
                if (b.back && age > b.back) {
                    const r = smooth(0, 1, (age - b.back) / 4200)
                    a *= r
                    x -= calm ? 0 : (1 - r) * 130
                    y += calm ? 0 : (1 - r) * 26 * Math.sin(b.p)
                } else if (gone > 1.5) continue
                else if (gone > 0) {
                    a *= 1 - gone / 1.5
                    if (!calm) {
                        x += 460 * b.k * gone ** 1.7
                        y += Math.sin(gone * 3.2 + b.p) * 46 * gone - 40 * gone * b.k
                    }
                }
            }
            const shade = Math.ceil((a / MOST) * SHADES) - 1
            if (shade >= 0) shades[Math.min(shade, SHADES - 1)].push(Math.round(x + b.dx), Math.round(y + b.dy), b.s)
        }
        ctx.clearRect(0, 0, W, H)
        shades.forEach((s, i) => {
            ctx.fillStyle = `rgba(169, 165, 237, ${((i + 1) / SHADES) * MOST})`
            for (let j = 0; j < s.length; j += 3) ctx.fillRect(s[j], s[j + 1], s[j + 2], s[j + 2])
        })
    }
    return {
        size,
        draw,
        blow() {
            blown = performance.now()
            bits.away = true
            for (const b of bits) if (b.back) b.back = rnd(2400, 9000)
        },
        gather() {
            blown = -1e6
            bits.away = false
        },
        busy: () => performance.now() - blown < 3000 || performance.now() - pointer.t < 1500,
    }
})()

/* ------------------------------ the folder ------------------------------ */

// one folder for all three questions: going from one to the next, the tab glides along the top and the colour inside changes
const files = Object.keys(QUESTION)
folder.innerHTML = `<span class="folder__in"></span>${files.map((k) => `<span class="folder__glow" data-for="${k}"></span>`).join("")}
    <span class="folder__tab">${files.map((k) => `<b data-for="${k}">${esc(QUESTION[k])}</b>`).join("")}</span><span class="folder__body"></span>`
function file(next) {
    const at = files.indexOf(next)
    const was = folder.classList.contains("is-open")
    if (at >= 0) {
        folder.classList.toggle("is-opening", !was) // the tab is already in place when the folder comes up
        folder.style.setProperty("--at", at)
        folder.dataset.at = next
        if (!was) folder.offsetWidth
    }
    folder.classList.toggle("is-open", at >= 0)
}

/* ------------------------------ changing the subject ------------------------------ */

const drop3 = { x: 0, w: 0, vx: 0, vw: 0, tx: 0, tw: 0 }
const buttons = [...dock.querySelectorAll("button")]
const bead = dock.querySelector(".dock__drop")
const pointBead = (b) => {
    drop3.tx = b.offsetLeft
    drop3.tw = b.offsetWidth
}
const current = () => buttons.find((b) => b.dataset.go === state)

function arrange(next) {
    if (open) flip(open, false)
    held = grab = null
    state = next
    brain.dataset.state = next
    file(next)
    gust = null
    slab.inert = next !== "noise"
    const mine = notes.filter((n) => n.kind === next)
    const mineToo = next === "noise" ? notes.filter((n) => n.home) : mine
    for (const n of notes) {
        n.before = null
        const on = mineToo.includes(n)
        n.el.inert = !on // only what's on the wall can be tabbed to
        if (on || n.mode === "gone") continue
        if (calm) {
            n.mode = "gone"
            n.el.classList.add("is-gone")
        } else if (next !== "hush") {
            if (n.mode !== "leave") tuck(n)
        } else if (n.mode !== "blow") blowOff(n, 0.1 + (n.x / W) * 0.75) // left to right, the way the breath travels
    }
    if (next === "hush") {
        dust.gather()
        return calm || sky.blow()
    }
    FORMATION[next](mineToo)
    const fresh = (n) => n.mode === "gone" || n.mode === "blow"
    // new ones come up in order underneath; the ones both screens share slide across on top
    for (const n of [...mineToo.filter(fresh), ...mineToo.filter((n) => !fresh(n))]) {
        toWall(n)
        n.asleep = false
        n.vx = n.vy = n.vr = n.vs = 0
        if (calm) {
            Object.assign(n, { mode: "spring", x: n.tx, y: n.ty, r: n.tr, s: n.ts, wait: 0, o: 1 })
        } else if (fresh(n)) {
            Object.assign(n, { mode: "spring", soft: true, x: n.tx, y: n.ty + 26, r: n.tr, s: n.ts * 0.97, lift: 0, vl: 0, flip: 0, vf: 0, o: 0, wait: n.wait + 0.04 })
        } else Object.assign(n, { mode: "spring", soft: true, wait: 0 })
        n.el.style.opacity = n.o
        n.el.classList.remove("is-gone")
        stick(n)
    }
}

function go(next) {
    if (next === state && !brain.classList.contains("is-waking")) {
        if (next === "hush") dust.blow() // already quiet: this breath takes the pixels too
        return
    }
    wake(true)
    touched()
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.go === next)))
    pointBead(buttons.find((b) => b.dataset.go === next))
    arrange(next)
}

buttons.forEach((b) => {
    b.addEventListener("click", () => go(b.dataset.go))
    b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && pointBead(b))
})
dock.addEventListener("pointerleave", () => pointBead(buttons.find((b) => b.getAttribute("aria-pressed") === "true")))
$(".slab__name").addEventListener("click", () => go("hush"))
addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || scrollY > H * 0.6 || document.querySelector("dialog[open]")) return
    if (open) {
        const n = open
        flip(n, false)
        follow(n)
    } else if (state !== "noise") go("noise")
})
// a click on nothing puts the open one back; on open sky it sends out a ripple
brain.addEventListener("click", (e) => {
    if (e.target.closest(".bn, .dock, .slab")) return
    if (open) flip(open, false)
    const box = brain.getBoundingClientRect()
    sky.ring(e.clientX - box.left, e.clientY - box.top)
})

/* ------------------------------ sizes ------------------------------ */

let had = [0, 0]
function measure() {
    const w = brain.clientWidth
    const h = brain.clientHeight
    // phones resize a little every time the address bar hides; that isn't worth a reshuffle
    if (w === had[0] && Math.abs(h - had[1]) < 90) return false
    had = [w, h]
    W = w
    H = h
    compact = W <= 800
    S = compact ? clamp(Math.min(W * 0.295, H * 0.15), 88, 150) : clamp(Math.min(W * 0.108, H * 0.176), 96, 220)
    brain.style.setProperty("--s", `${S.toFixed(1)}px`)
    folderSize()
    return true
}

/* ------------------------------ the loop ------------------------------ */

let seen = true
let last = 0
let skyAt = 0
let dustAt = 0
let quietAt = -1e6
let loudAt = 0
let breeze = 0
let gust = null
const scrollShift = () => clamp(scrollY / Math.max(1, H), 0, 1)

function tick(now) {
    if (!seen || document.hidden) return (last = 0)
    requestAnimationFrame(tick)
    const real = last ? (now - last) / 1000 : 0.016
    const dt = Math.min(0.05, real)
    last = now

    // the wall is never quite still: a corner lifts here and there, and now and then a gust crosses the room
    if (!calm && !brain.classList.contains("is-waking") && state !== "hush") {
        if (now > breeze) {
            breeze = now + rnd(2200, 5200)
            const n = notes[(Math.random() * notes.length) | 0]
            if (n.mode === "spring" && n !== held && !n.flipped) kick(n, rnd(140, 280))
            if (!gust && Math.random() < 0.08) gust = { x: -S, done: new Set() }
        }
        if (gust) {
            gust.x += W * 0.9 * dt
            for (const n of notes)
                if (!gust.done.has(n) && n.x < gust.x) {
                    gust.done.add(n)
                    if (n.mode === "spring" && !n.flipped) kick(n, rnd(160, 320))
                }
            if (gust.x > W + S) gust = null
        }
    }

    // scrolling away pulls the wall apart, each note at its own pace
    const p = scrollShift()
    for (const n of notes) {
        const drift = calm ? 0 : p * p * H * (n.k - 90) * 0.012
        if (n.asleep && drift === n.drift) continue
        n.drift = drift
        // on a slow start the thoughts still arrive on time, even if frames were dropped
        if (n.mode === "slap" && n.wait > 0) n.wait -= Math.min(1, real) - dt
        step(n, dt / 2, now)
        step(n, dt / 2, now)
        paint(n)
        n.asleep = still(n)
        if (n.asleep) n.soft = false
        // at rest it leaves 3D altogether: flat paper has the sharpest writing
        if (n.asleep !== n.flat) {
            n.flat = n.asleep
            n.el.classList.toggle("is-flat", n.flat)
        }
    }

    // the bead in the dock
    const d = drop3
    d.vx += ((d.tx - d.x) * 260 - d.vx * 21) * dt
    d.vw += ((d.tw - d.w) * 260 - d.vw * 21) * dt
    d.x += d.vx * dt
    d.w += d.vw * dt
    const pull = clamp(Math.abs(d.vx) / 2600, 0, 0.34)
    bead.style.width = `${Math.max(20, d.w).toFixed(1)}px`
    bead.style.transform = `translateX(${d.x.toFixed(1)}px) scale(${(1 + pull * 0.5).toFixed(3)},${(1 - pull).toFixed(3)})`

    // on the quiet screen the dust floats instead of the sky, and each rests while the other is out of sight
    const quiet = state === "hush" || brain.classList.contains("is-waking")
    if (quiet) quietAt = now
    if (now - quietAt < 1500 && (dust.busy() || now - dustAt > (calm ? 400 : 30))) {
        dust.draw(now, Math.min(0.1, (now - dustAt) / 1000))
        dustAt = now
    }
    if (!quiet) loudAt = now
    if (quiet && now - loudAt > 1300) light()
    else if (now - skyAt > (calm ? 400 : sky.lively() ? 70 : 170) || !skyAt) {
        skyAt = now
        sky.render(now)
        light()
    }
}

// The glass letters are two finished pictures, lit from the left and from the right; fading between them lets the light
// follow the pointer. (They were an SVG lighting filter, which Safari recalculated on the processor, 14 times a second.)
const glow = { x: 0, now: -1 }
function light() {
    if (state !== "hush" && !brain.classList.contains("is-waking")) return
    glow.x += ((pointer.t > 0 ? clamp(pointer.x / W, 0, 1) : 0.12) - glow.x) * 0.22
    const v = Math.round(glow.x * 40) / 40
    if (v === glow.now) return
    glow.now = v
    word3.children[0].style.opacity = 1 - v
    word3.children[1].style.opacity = v
}

/* ------------------------------ waking up ------------------------------ */

let waking = 0
// the glass comes in once enough thoughts have landed; anything the visitor does brings it straight in
function wake(now = false) {
    if (!brain.classList.contains("is-waking")) return
    clearTimeout(waking)
    brain.classList.remove("is-waking")
    if (now)
        for (const n of notes)
            if (n.mode === "slap") {
                Object.assign(n, { mode: "spring", wait: 0, x: n.tx, y: n.ty, r: n.tr, s: n.ts })
                n.el.style.opacity = 1
                stick(n)
            }
}

function start() {
    brain.querySelector(".brain__heads").innerHTML = COLUMNS.map((c) => `<span>${esc(c)}</span>`).join("")
    measure()
    for (const [kind, list] of Object.entries(THOUGHTS)) for (const t of list) makeNote(t, kind)
    wall()
    sky.size()
    dust.size()
    glow.x = 0.12
    pointBead(current())
    Object.assign(drop3, { x: drop3.tx, w: drop3.tw })

    const late = calm || scrollY > H * 0.4 || (location.hash && location.hash !== "#top")
    for (const n of notes) n.el.inert = !n.home
    const order = notes.filter((n) => n.home).sort(() => rnd() - 0.5)
    if (late) {
        for (const n of order) {
            aim(n, ...n.home)
            Object.assign(n, { mode: "spring", x: n.tx, y: n.ty, r: n.tr, s: n.ts })
            toWall(n)
            n.el.classList.remove("is-gone")
            stick(n)
        }
        brain.classList.remove("is-waking")
    } else {
        // a clear head, then one thought, and another, a little quicker each time
        order.forEach((n, i) => {
            aim(n, ...n.home)
            slap(n, 0.7 + 1.3 * (1 - (1 - i / order.length) ** 1.8))
        })
        waking = setTimeout(wake, 1700)
    }
    for (const type of ["pointerdown", "keydown", "wheel", "touchmove"]) addEventListener(type, () => wake(true), { once: true, passive: true })

    liquid(slab, { bezel: 30, strength: 110, blur: 0.6 })
    liquid(dock, { bezel: 22, strength: 60, blur: 1 })

    // the wordmark's shape is drawn with the real font, so draw it again once that has arrived
    document.fonts?.load('800 80px "Mona Sans"', "Turiya").then(() => dust.size()).catch(() => {})
    document.fonts?.ready.then(() => {
        pointBead(current())
    })

    new IntersectionObserver(([e]) => {
        const was = seen
        seen = e.isIntersecting
        if (seen && !was) requestAnimationFrame(tick)
    }).observe(brain)
    document.addEventListener("visibilitychange", () => !document.hidden && seen && requestAnimationFrame(tick))

    let later = 0
    new ResizeObserver(() => {
        clearTimeout(later)
        later = setTimeout(() => {
            if (!measure()) return
            sky.size()
            dust.size()
            wall()
            pointBead(current())
            if (state !== "hush") arrange(state)
            skyAt = 0
        }, 120)
    }).observe(brain)

    requestAnimationFrame((now) => {
        tick(now)
        brain.classList.add("is-ready")
    })
}

start()

// preview links: #brain=who opens straight on that question
const ask = location.hash.match(/brain=(\w+)/)?.[1]
if (ask && FORMATION[ask]) {
    wake(true)
    arrange(ask)
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.go === ask)))
    pointBead(current())
} else if (ask === "hush") go("hush")
