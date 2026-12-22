// The brain: a hero made of thoughts on small glass cards, the ones from the timeline, that behave like stickies.
//   noise   hello: the headline on a slab of liquid glass, what I'm working on in a cluster under it, and a few thoughts
//           pinned around the two
//   hush    one breath and every note blows away. What's left is the name: turiya, the quiet under the thoughts
// Notes are plain DOM moved by small springs; the sky is clouds of lavender pixels (js/watercolour.js).
import { liquid } from "./liquid.js?v=2"
import { watercolour } from "./watercolour.js?v=7"
import { C, THINK } from "./thoughts.js?v=2" // colours, and the notes shared with the archive

/* ------------------------------ the words (edit here) ------------------------------ */

// wall: pinned around the headline, in this spot (1 to 10, see SPOTS). A note that has no room on a small screen stays away
// kick: the handwritten line on top. front: the title. back: what it says when you flip it. art: a doodle from ART below.
// c: the colour it's tinted with
const THOUGHTS = {
    // the cluster under the headline: questions and interests, not a list of projects. Phones show the first six
    work: [
        { kick: "AI agents", front: "what if my user isn't a person?", c: "butter", back: "If an agent browses, books and buys for you, who am I designing the screen for?" },
        { kick: "Memory", front: "can technology remember for us?", art: "eye", c: "sky", back: "If something remembers everything for me, do I still get to forget?" },
        { kick: "In between", front: "somewhere between physical & digital", c: "lilac", back: "I'd like to pick up something digital and feel its edges. What would it weigh?" },
        { kick: "The internet", front: "make the internet feel human", art: "heart", c: "pink", back: "I like websites with fingerprints on them. Odd colours, strange ideas, someone's actual voice." },
        { kick: "Feelings into art", front: "what colour is a quiet evening?", art: "sun", c: "peach", back: "Some things don't fit into words. I try a brush instead." },
        { kick: "Creative coding", front: "can code be a paintbrush?", art: "cup", c: "white", back: "I make pictures by writing code. The lavender pixels behind these cards are one of them." },
        { kick: "for now", front: "this page is still blank", c: "lime", back: "Not everything needs to be an idea yet. I'm leaving some room." },
    ],
    // pinned around them
    hello: [
        { wall: 1, front: "me, probably overthinking", photo: "assets/images/about/turiya.webp", at: "50% 0%", alt: "Turiya, smiling, in a pink sleeveless top", back: "<b>Hi!</b>Product designer, artist, chai person. Yes, I overthought this note too.", me: true },
        { wall: 4, kick: "my name", front: "what does Turiya mean?", c: "lilac", back: "Pure, unconditioned, infinite consciousness." },
        { wall: 7, kick: "always", front: "runs on chai", art: "cup", c: "butter", back: "This whole site was made on chai. You can probably tell." },
        { wall: 10, front: "I paint, too", photo: "assets/images/about/paintings/reading.webp", at: "50% 22%", alt: "My painting of a girl reading a yellow book", back: "Paintings, sketches, ink. All by me, no user testing.", link: ["@slyyarts", "https://www.instagram.com/slyyarts/"] },
        { wall: 5, kick: "3TFlow", front: "2000+ screens. breathe.", c: "butter", back: "Somewhere between tickets and SLAs, I started thinking in systems.", link: ["open it", "work/3tflow/"] },
        { wall: 9, kick: "AI Co-Pilot", front: "what if the car knew you were tired?", art: "wheel", c: "sky", back: "And if it did, how should it tell you without startling you?", link: ["open it", "work/copilot/"] },
        { wall: 2, kick: "KG Hub", front: "data, but make it kind", art: "eye", c: "peach", back: "How much information can someone understand in a single glance?", link: ["open it", "work/encora/"] },
        ...THINK.filter((t) => t.wall).map((t) => ({ ...t, kick: "I think" })),
    ],
}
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
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches

const brain = document.getElementById("brain")
const $ = (s) => brain.querySelector(s)
const layer = $(".brain__notes")
const slab = $(".slab")
const ask = $(".brain__ask")
const word3 = $(".brain__word")
const dock = $(".dock")

let W = 0, H = 0, S = 160, compact = false
let state = "noise"
let top = 1 // z-index counter for notes under the glass
const pointer = { x: -999, y: -999, vx: 0, vy: 0, t: 0 }

/* ------------------------------ making notes ------------------------------ */

const notes = []
const CARD = 0.78 // how tall a card is for its width; prints are square

function makeNote(t, kind) {
    const el = document.createElement("div")
    el.className = `bn${t.photo ? " bn--print" : ""}`
    const n = {
        el, t, kind,
        x: 0, y: 0, r: 0, s: 1, vx: 0, vy: 0, vr: 0, vs: 0,
        tx: 0, ty: 0, tr: 0, ts: 1,
        lift: 0, vl: 0, flip: 0, vf: 0, flipped: false,
        k: rnd(70, 125), mode: "gone", wait: 0, asleep: false, grow: 1, base: 1, ratio: t.photo ? 1 : CARD, flat: false, o: 1, soft: false,
    }
    el.innerHTML = `<span class="bn__shadow"></span><div class="bn__card">
        <button class="bn__face bn__face--front" type="button" aria-expanded="false"${t.alt ? ` aria-label="${esc(t.front)}. ${esc(t.alt)}"` : ""}>
          ${t.kick ? `<span class="bn__kick">${esc(t.kick)}</span>` : ""}<span class="bn__words">${esc(t.front)}</span>${t.art ? draw(t.art) : ""}<span class="bn__curl"></span>
        </button>
        <div class="bn__face bn__face--back" tabindex="-1" inert>${t.kick ? `<span class="bn__kick">${esc(t.kick)}</span>` : ""}<span class="bn__more">${t.back}</span>${t.link ? `<a class="bn__link" href="${esc(t.link[1])}"${/^http/.test(t.link[1]) ? ' target="_blank" rel="noopener"' : ""} draggable="false">${esc(t.link[0])} →</a>` : ""}</div>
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
    n.el.style.setProperty("--ratio", (n.wide ? CARD : n.ratio).toFixed(3))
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

// the wall around the headline: hand-placed. x and y are shares of the screen, then a tilt
const SPOTS = [[0.085, 0.24, -3], [0.915, 0.235, 2.5], [0.19, 0.45, 1.5], [0.81, 0.44, -2], [0.078, 0.645, 2], [0.922, 0.635, -1.5], [0.222, 0.155, -1.5], [0.778, 0.16, 2.5], [0.19, 0.825, -2.5], [0.805, 0.815, 3]]
// phones and upright tablets: a row of three over the headline and, where there's room, another under the cluster.
// x is a share of the screen, y a nudge in notes
const ROWS = [[[0.18, 0, -3], [0.82, -0.03, 2], [0.5, 0.04, -1]], [[0.18, -0.02, 2], [0.82, -0.04, -2], [0.5, 0.04, 1]]]
// how the cluster can be stacked: notes in each row
const STACKS = { narrow: [[2, 2, 2]], low: [[3, 3]], wide: [[4, 3], [7]] }
// a small, fixed untidiness: a tilt, and a nudge up or down in pixels
const LOOSE = [[-1.3, 1], [0.9, -2], [-0.7, 1], [1.2, -1], [1, 1], [-1.1, -1], [0.8, 1]]

// The middle column is worked out first: the glass, the question, and its notes as big as they can be. Whatever is pinned
// around them has to keep clear, and a note that can't isn't put up
function wall() {
    const upright = compact || H > W
    const roof = compact ? 70 : 80
    const floor = H - (compact ? 84 : 96)
    const gap = compact ? 14 : 20 // glass to question
    const head = ask.offsetHeight + (compact ? 8 : 10)
    const glass = slab.offsetHeight
    const room = floor - roof - glass - gap - head
    const phone = compact
    const g = phone ? 9 : 13 // between two cards
    const most = compact ? 190 : upright ? S * 1.1 : Math.max(S * 1.04, 128)
    const [size, rows] = STACKS[!phone ? "wide" : W < 600 ? "narrow" : "low"]
        .map((rows) => {
            const across = (rows.length === 1 && !upright ? W * 0.72 : W - 28 + g) / rows[0] - g
            return [Math.min(most, across, phone ? 999 : (room / rows.length - g) / CARD), rows]
        })
        .sort((a, b) => b[0] - a[0] || b[1].length - a[1].length)[0]
    const high = phone ? clamp(room / rows.length - g, 66, 88) : size * CARD
    const tall = glass + gap + head + (high + g) * rows.length - g
    const row = S * 1.16 // a row of three, with air
    const spare = floor - roof - tall
    const over = upright && spare >= row
    const under = upright && spare >= row * 2
    const y = roof + (spare - (over ? row : 0) - (under ? row : 0)) / 2 + (over ? row : 0)
    const wide = (size + g) * rows[0] - g

    brain.style.setProperty("--slab-y", `${(y + glass / 2).toFixed(1)}px`)
    brain.style.setProperty("--ask-y", `${(y + glass + gap).toFixed(1)}px`)
    brain.style.setProperty("--ask-w", `${wide.toFixed(1)}px`)

    const at = [] // where each note of the cluster goes
    rows.forEach((n, i) => {
        for (let k = 0; k < n; k++) {
            const [tilt, nudge] = LOOSE[at.length]
            at.push([W / 2 + (k - (n - 1) / 2) * (size + g), y + glass + gap + head + i * (high + g) + high / 2 + nudge, phone ? tilt * 0.6 : tilt, size / S])
        }
    })
    const middle = [
        [W / 2, y + glass / 2, slab.offsetWidth / 2, glass / 2],
        [W / 2, y + (tall + glass + gap) / 2, wide / 2, (tall - glass - gap) / 2],
        [W / 2, 0, 250, 70], // the nav
        [W / 2, H, 150, 88], // the dock
    ]
    const clear = (n, [nx, ny]) => ny + S * n.ratio * 0.55 < H && middle.every(([x, y, w, h]) => Math.abs(nx - x) > w + S * 0.55 || Math.abs(ny - y) > h + S * n.ratio * 0.55)
    let next = 0
    for (const n of notes) {
        if (n.kind === "work") {
            n.home = at[next++] || null
            n.ratio = high / size
            n.el.classList.toggle("is-wide", phone)
            continue
        }
        const i = n.t.wall - 1
        if (upright) {
            const spot = ROWS[(i / 3) | 0]?.[i % 3]
            const line = i < 3 ? over && y - row / 2 : under && y + tall + row / 2 + 4
            n.home = spot && line ? [spot[0] * W, line + spot[1] * S, spot[2], 1] : null
        } else {
            const spot = [SPOTS[i][0] * W, SPOTS[i][1] * H, SPOTS[i][2], 1]
            n.home = clear(n, spot) ? spot : null
        }
    }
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
        // soft: coming back, or a new screen size. Everything moves at one pace and settles without a bounce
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
    // clicked: it turns over where it is, and once it's round it opens. Closing goes the other way: small again, then over
    if (n.closing && (n.mode !== "spring" || n.s < n.ts * 1.14)) n.closing = false
    const tf = n.flipped || n.closing ? 180 : 0
    n.vf += ((tf - n.flip) * 105 - n.vf * 17) * dt
    n.flip += n.vf * dt
    if (n.flipped && !n.wide && n.flip > 158) widen(n)
}

function paint(n) {
    if (n.mode === "gone") return
    n.el.style.transform = `translate(${n.x.toFixed(2)}px,${(n.y - n.drift).toFixed(2)}px) rotate(${n.r.toFixed(2)}deg) scale(${(n.s / n.base).toFixed(4)})`
    n.card.style.transform = `perspective(${(S * n.base * 4.5) | 0}px) rotateX(${n.lift.toFixed(2)}deg) rotateY(${n.flip.toFixed(2)}deg)`
    // only the side facing us is drawn (not left to backface-visibility, which browsers treat differently)
    const turned = n.flip > 90
    if (turned !== n.turned) {
        n.turned = turned
        n.front.style.visibility = turned ? "hidden" : ""
        n.back.style.visibility = turned ? "visible" : ""
    }
    const wide = Math.abs(Math.cos((n.flip * Math.PI) / 180)) // edge-on, a card hardly casts one
    n.shadow.style.transform = `translateY(${(n.lift * 0.32).toFixed(1)}px) scale(${wide.toFixed(3)}, ${(1 - n.lift * 0.004).toFixed(3)})`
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

// open: big enough to read comfortably, without leaving the screen
function widen(n) {
    n.wide = true
    n.grow = Math.max(1, Math.min(W - 28, 300) / (S * n.ts))
    n.el.classList.add("is-read")
    fit(n)
    if (n !== held) n.before = [n.tx, n.ty]
    const half = (S * n.ts * n.grow) / 2 + 10
    n.tx = clamp(n.tx, half, W - half)
    n.ty = clamp(n.ty, half * CARD + 66, H - half * CARD - 84)
}

function flip(n, on) {
    if (on && open && open !== n) flip(open, false)
    n.flipped = on
    n.asleep = false
    n.el.classList.toggle("is-open", on)
    if (!calm) kick(n, 160)
    n.back.inert = !on
    n.front.inert = on
    n.front.setAttribute("aria-expanded", String(on))
    if (on) {
        open = n
        toFront(n)
        if (calm) {
            Object.assign(n, { flip: 180, vf: 0 })
            widen(n)
        }
    } else {
        if (open === n) open = null
        n.closing = n.wide && !calm
        if (calm) Object.assign(n, { flip: 0, vf: 0 })
        n.wide = false
        n.grow = 1
        n.el.classList.remove("is-read")
        fit(n)
        if (n.before) [n.tx, n.ty] = n.before
        n.before = null
        setTimeout(() => n !== held && !n.flipped && toWall(n), 480)
    }
    brain.classList.toggle("has-open", !!open)
}

// keyboard: focus moves to the side that's coming round, once it has come round far enough to be there
function follow(n) {
    setTimeout(() => (n.flipped ? n.back.querySelector("a") || n.back : n.front).focus({ preventScroll: true }), n.flipped ? 360 : 700)
}

// a breath of wind takes it. cling: how long it holds on, in seconds
function blowOff(n, cling) {
    if (n.flipped) flip(n, false)
    Object.assign(n, { mode: "blow", asleep: false, soft: false, o: 1, t0: 0, cling, wait: 0, light: rnd(0.8, 1.25), vx: 0, vy: 0, vr: 0 })
    n.el.style.opacity = 1
}

// put away: there's no room for it any more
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

/* ------------------------------ the sky: a watercolour in pixels ------------------------------ */

const sky = watercolour($(".brain__sky"))
function skySize() {
    // the lettering is a picture, 1440 by 520 for letters 390 tall, with its baseline 330 down
    const f = Math.min(W * 0.27, H * 0.52) * 0.88
    const u = f / 390
    const y = H * (compact ? 0.45 : 0.475)
    word3.style.width = `${1440 * u}px`
    word3.style.transform = `translate(${W / 2 - 720 * u}px, ${y - 330 * u}px)`
    const words = $(".brain__meaning")
    sky.size({
        W, H,
        name: { size: f, y, font: '"Mona Sans", system-ui, sans-serif' },
        room: { x: W / 2, y: words.offsetTop + words.offsetHeight / 2, rx: words.offsetWidth / 2 + 24, ry: words.offsetHeight / 2 + 14 },
    })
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
    gust = null
    slab.inert = next !== "noise"
    const mine = next === "noise" ? notes.filter((n) => n.home) : []
    for (const n of notes) {
        n.before = null
        const on = mine.includes(n)
        n.el.inert = !on // only what's on the wall can be tabbed to
        if (on || n.mode === "gone") continue
        if (calm) {
            n.mode = "gone"
            n.el.classList.add("is-gone")
        } else if (next !== "hush") {
            if (n.mode !== "leave") tuck(n)
        } else if (n.mode !== "blow") blowOff(n, 0.1 + (n.x / W) * 0.75) // left to right, the way the breath travels
    }
    sky.gather()
    if (next === "hush") return
    mine.forEach((n, i) => aim(n, ...n.home, i * 0.03))
    const fresh = (n) => n.mode === "gone" || n.mode === "blow"
    for (const n of mine) {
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
        if (next === "hush") sky.blow() // already quiet: this breath takes the pixels too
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
    S = compact ? clamp(Math.min(W * 0.295, H * 0.15), 88, 150) : H > W ? clamp(W * 0.16, 110, 170) : clamp(Math.min(W * 0.108, H * 0.195), 116, 220)
    brain.style.setProperty("--s", `${S.toFixed(1)}px`)
    return true
}

/* ------------------------------ the loop ------------------------------ */

let seen = true
let last = 0
let skyAt = 0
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

    // full pace while something is moving through it; otherwise it drifts less than a pixel at a time. Every frame of it
    // also has to come through the glass on top, so it rests more when there is more glass
    const quiet = state === "hush" || brain.classList.contains("is-waking")
    const hand = pointer.t > 0 && now - pointer.t < 1400 && pointer.y < H
    const rest = calm ? 400 : sky.moving() ? 0 : quiet ? (hand ? 0 : 30) : hand ? 45 : 130
    if (now - skyAt >= rest || !skyAt) {
        sky.draw(now, skyAt ? Math.min(0.15, (now - skyAt) / 1000) : 0.016, { pointer: { x: pointer.x, y: pointer.y, on: hand }, name: quiet, still: calm })
        skyAt = now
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
    measure()
    for (const [kind, list] of Object.entries(THOUGHTS)) for (const t of list) makeNote(t, kind)
    wall()
    skySize()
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
    document.fonts?.load('800 80px "Mona Sans"', "Turiya").then(() => skySize()).catch(() => {})
    document.fonts?.ready.then(() => {
        pointBead(current())
        // the words are their final size now, and so is the glass
        wall()
        if (!brain.classList.contains("is-waking")) return state === "noise" && arrange(state)
        for (const n of notes) {
            if (n.home) {
                aim(n, ...n.home, n.wait)
                if (n.mode === "gone") slap(n, 0.8)
            } else if (n.mode !== "gone") tuck(n)
            n.el.inert = !n.home
        }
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
            skySize()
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

// preview link: #brain=hush opens on the quiet screen
if (location.hash === "#brain=hush") go("hush")
