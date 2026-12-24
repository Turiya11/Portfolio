// The brain: a hero made of thoughts on stickies, like a board in Miro after a long workshop.
//   noise   the brainboard: me in pixels in the middle. On the left the headline, where I've worked and a pad to write
//           on; on the right what's in my head, on stickies
//   hush    one breath and every note blows away. What's left is the name: turiya, the quiet under the thoughts
// Visitors can write a sticky too: it goes up on their board, is kept in their own browser, and a copy goes to
// the same private sheet as the garden's notes (js/notes.js).
// Notes are plain DOM moved by small springs; the sky is clouds of lavender pixels (js/watercolour.js).
import { pixelMe, TALL } from "./pixel-me.js?v=3"
import { liquid } from "./liquid.js?v=2"
import { watercolour } from "./watercolour.js?v=13"
import { sendNote } from "./notes.js?v=1"
import { THINK } from "./thoughts.js?v=4" // the notes shared with the archive

/* ------------------------------ the words (edit here) ------------------------------ */

// one colour for each cluster
const PAPER = {
    work: "#bdd2fb", // what I'm working on
    me: "#ffc4d8",
    think: "#ffe98a",
    made: "#c6ebb2", // case studies
    yours: "#ffcb98", // written by a visitor
    sign: "#fffefb",
}

// id: what BOARD below calls it
// flank: its turn beside the portrait on phones and upright tablets, one on the left, one on the right, and so on
// group: the cluster it belongs to, which gives it its colour
// parked: kept here but not on the board; take the word out to bring the note back (and give it a place in BOARD)
// kick: the handwritten line on top. front: the title. back: what it says when you flip it. art: a doodle from ART below
const THOUGHTS = {
    // under the question: interests, not a list of projects. Three of them; phones show the first two
    work: [
        { kick: "AI agents", front: "what if my user isn't a person?", back: "If an agent browses, books and buys for you, who am I designing the screen for?" },
        { parked: true, kick: "Memory", front: "can technology remember for us?", art: "eye", back: "If something remembers everything for me, do I still get to forget?" },
        { kick: "The internet", front: "make the internet feel human", art: "heart", back: "I like websites with fingerprints on them. Odd colours, strange ideas, someone's actual voice." },
        { parked: true, kick: "Feelings into art", front: "what colour is a quiet evening?", art: "sun", back: "Some things don't fit into words. I try a brush instead." },
        { parked: true, kick: "In between", front: "somewhere between physical & digital", back: "I'd like to pick up something digital and feel its edges. What would it weigh?" },
        { kick: "Creative coding", front: "can code be a paintbrush?", art: "cup", back: "I make pictures by writing code. The lavender pixels behind these stickies are one of them." },
        { parked: true, kick: "for now", front: "this page is still blank", back: "Not everything needs to be an idea yet. I'm leaving some room." },
    ],
    // the rest, around it
    hello: [
        { parked: true, id: "sign", flank: 1, group: "sign", sign: true, front: "what the inside of my brain looks like", art: "tangle", back: "Loud, colourful, and somehow all connected." },
        { id: "paint", flank: 3, group: "me", front: "I paint, too", photo: "assets/images/about/paintings/reading.webp", at: "50% 22%", alt: "My painting of a girl reading a yellow book", back: "Paintings, sketches, ink. All by me, no user testing.", link: ["@slyyarts", "https://www.instagram.com/slyyarts/"] },
        { id: "chai", flank: 2, group: "me", kick: "always", front: "runs on chai", art: "cup", back: "This whole site was made on chai. You can probably tell." },
        { parked: true, id: "name", flank: 5, group: "me", kick: "my name", front: "what does Turiya mean?", back: "It literally means “the fourth”: a calm, pure awareness beyond being awake, dreaming or in deep sleep." },
        { id: "kg", flank: 4, group: "made", kick: "KG Hub", front: "data, but make it kind", art: "eye", back: "How much information can someone understand in a single glance?", link: ["open it", "work/encora/"] },
        { parked: true, id: "flow", flank: 7, group: "made", kick: "3TFlow", front: "2000+ screens. breathe.", back: "Somewhere between tickets and SLAs, I started thinking in systems.", link: ["open it", "work/3tflow/"] },
        { parked: true, id: "copilot", flank: 9, group: "made", kick: "AI Co-Pilot", front: "what if the car knew you were tired?", art: "wheel", back: "And if it did, how should it tell you without startling you?", link: ["open it", "work/copilot/"] },
        ...THINK.filter((t) => t.wall).map((t, i) => ({ ...t, parked: i > 0, id: `think${i + 1}`, flank: [1, 8, 10][i], group: "think", kick: "I think" })),
    ],
}
// what's on the back of a visitor's own sticky
const YOURS = { kick: "you", back: "Pinned by you. Only you can see it up here, and Turiya gets a copy.", off: "take it down" }
// doodles, drawn in with a pen when their note lands
const ART = {
    eye: "M4 31C16 12 44 12 56 31 44 48 16 48 4 31z|M39 31a9 9 0 1 0-18 0 9 9 0 1 0 18 0z|M31 28v4|M12 15l-4-6|M30 11V4|M48 15l4-6",
    cup: "M8 24h34v14c0 9-6 15-17 15S8 47 8 38z|M42 28c14-3 14 15 0 14|M18 16c-5-5 4-7 0-12|M31 16c-5-5 4-7 0-12",
    heart: "M30 52C12 40 4 30 6 19S24 7 30 19C36 7 52 8 54 19S48 40 30 52z",
    sun: "M41 30a11 11 0 1 0-22 0 11 11 0 1 0 22 0z|M30 5v7|M30 48v7|M5 30h7|M48 30h7|M12 12l5 5|M43 43l5 5|M48 12l-5 5|M17 43l-5 5",
    pin: "M30 55C14 38 11 31 11 23a19 19 0 0 1 38 0c0 8-3 15-19 32z|M37 23a7 7 0 1 0-14 0 7 7 0 1 0 14 0z",
    wheel: "M55 30a25 25 0 1 0-50 0 25 25 0 1 0 50 0z|M36 32a6 6 0 1 0-12 0 6 6 0 1 0 12 0z|M24 30L6 26|M36 30l18-4|M30 38v17",
    tangle: "M4 34C2 14 22 4 32 12S34 42 20 40 8 20 24 16 58 18 54 34 34 56 22 50 10 28 28 26 50 34 42 44 20 44 26 32 46 8 56 18",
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
const stint = $(".stint") // where I've worked
const me = $(".brain__me")
const turiya = pixelMe(me, { calm, onScale: () => had[0] && wall() })
const ask = $(".brain__ask")
const ways = $(".brain__ways")
const dock = $(".dock")
const pad = $(".pad")

const OTHERS = ".bn, .dock, .slab, .stint, .pad" // what can lie over me

let W = 0, H = 0, S = 160, compact = false
let state = "noise"
let top = 1 // z-index counter: whatever was touched last is on top
const pointer = { x: -999, y: -999, vx: 0, vy: 0, t: 0 }

/* ------------------------------ making notes ------------------------------ */

const notes = []
const READ = 0.8 // how tall a note is for its width while it's being read. On the wall they're square
const PRINT = 1.12

function makeNote(t, kind) {
    const el = document.createElement("div")
    el.className = `bn${t.photo ? " bn--print" : ""}${t.sign ? " bn--sign" : ""}${kind === "yours" ? " bn--yours" : ""}${t.front.length > 44 ? " is-long" : t.front.length < 22 ? " is-short" : ""}`
    const n = {
        el, t, kind,
        x: 0, y: 0, r: 0, s: 1, vx: 0, vy: 0, vr: 0, vs: 0,
        tx: 0, ty: 0, tr: 0, ts: 1,
        lift: 0, vl: 0, flip: 0, vf: 0, flipped: false,
        k: rnd(70, 125), mode: "gone", wait: 0, asleep: false, grow: 1, base: 1, ratio: t.photo ? PRINT : 1, z: 0, pin: 0, drift: 0, flat: false, o: 1, soft: false,
    }
    el.innerHTML = `<span class="bn__shadow"></span><div class="bn__card">
        <button class="bn__face bn__face--front" type="button" aria-expanded="false"${t.alt ? ` aria-label="${esc(t.front)}. ${esc(t.alt)}"` : ""}>
          ${t.kick ? `<span class="bn__kick">${esc(t.kick)}</span>` : ""}<span class="bn__words">${esc(t.front)}</span>${t.art ? draw(t.art) : ""}<span class="bn__curl"></span>
        </button>
        <div class="bn__face bn__face--back" tabindex="-1" inert>${t.kick ? `<span class="bn__kick">${esc(t.kick)}</span>` : ""}<span class="bn__more">${t.back}</span>${t.link ? `<a class="bn__link" href="${esc(t.link[1])}"${/^http/.test(t.link[1]) ? ' target="_blank" rel="noopener"' : ""} draggable="false">${esc(t.link[0])} →</a>` : ""}${t.off ? `<button class="bn__link bn__off" type="button">${esc(t.off)}</button>` : ""}</div>
      </div><i class="bn__pin"></i>`
    if (t.photo) {
        el.style.setProperty("--img", `url("${new URL(t.photo, document.baseURI)}")`)
        if (t.at) el.style.setProperty("--at", t.at)
    }
    n.card = el.querySelector(".bn__card")
    n.front = el.querySelector(".bn__face--front")
    n.back = el.querySelector(".bn__face--back")
    n.shadow = el.querySelector(".bn__shadow")
    n.curl = el.querySelector(".bn__curl")
    el.style.setProperty("--paper-c", PAPER[t.group || kind])
    if (kind === "yours") el.dataset.clarityMask = "true" // a visitor's words stay out of the site's recordings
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
    n.el.style.setProperty("--ratio", (n.wide ? READ : n.ratio).toFixed(3))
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

// nothing hangs quite straight: for each note a tilt, and a nudge across and down in pixels
const LOOSE = [[-5, -5, 5], [3.5, 3, -7], [-2.5, -3, 7], [6, 6, -3], [4.5, -7, 4], [-5.5, 4, 1], [3, 8, 6]]
// big screens: the rows on the right, over the question. A low screen only has room for the first
const BOARD = [["think1", "kg"], ["paint", "chai"]]
const ASKED = 3 // and this many under it
const ACROSS = [[-4, -2, 4], [4, 2, -3], [3, 3, 2], [-4, -3, 5], [-3, 0, -4], [4, 0, 4]] // beside the portrait
const SLOTS = 3 // on phones a visitor's stickies take the place of these last notes
const MOST = 8 // and this many fit on a big screen
const SPINE = 0.55 // ...and how far across it I'm standing: the laptop reaches further out than the mug

let blocks = [] // what has to stay clear, as [x, y, half width, half height]

const cards = () => [slab, stint, ask].map((el) => `${el.offsetWidth}x${el.offsetHeight}`).join()
let fitted = "" // how big those were when everything was last placed

// The portrait stands in the middle, and everything else takes the room that's left on either side of it
function wall() {
    const upright = compact || H > W
    brain.classList.toggle("is-upright", upright)
    const roof = compact ? 70 : 82
    const floor = H - (compact ? 84 : upright ? 122 : 92)
    const heap = [] // where the notes under the question go
    const homes = new Map() // and the others
    const spots = upright ? stacked(roof, floor, heap, homes) : beside(roof, floor, heap, homes)

    const yours = notes.filter((n) => n.kind === "yours")
    const rest = [...homes.keys()].sort((a, b) => b.t.flank - a.t.flank)
    // phones: a visitor's stickies take over the last places in the heap, or beside the portrait when there's no heap
    const seats = compact ? [...heap.map((at, k) => [at, k]).reverse(), ...rest.map((n) => [homes.get(n), n])].slice(0, SLOTS) : []
    const taken = yours.slice(-SLOTS).map((n, i) => [n, ...(seats[i] || [])])
    let next = 0
    for (const n of notes) {
        if (n.kind === "yours") continue
        if (n.kind === "work") {
            n.z = 300 + next
            n.home = heap[next] && !(compact && taken.some(([, , k]) => k === next)) ? heap[next] : null
            n.ratio = spots.ratio
            next++
        } else {
            n.z = upright ? 10 + n.t.flank : 10 + [...homes.keys()].indexOf(n) // a lower row lies over the one above
            if (n.t.photo) n.ratio = upright ? PRINT : 1
            n.home = (!(compact && taken.some(([, , k]) => k === n)) && homes.get(n)) || null
        }
    }
    yours.forEach((n, i) => {
        n.z = 500 + i
        n.home = null
        n.ratio = 1
        n.low = false
        if (compact) {
            const seat = taken.find(([m]) => m === n)
            if (!seat?.[1]) return
            n.home = seat[1]
            n.low = typeof seat[2] === "number" // in the heap the notes are low and wide
            if (n.low) n.ratio = spots.ratio
        } else if (i >= yours.length - MOST) n.home = space(n)
    })
    fitted = cards()
    for (const n of notes) {
        const low = compact && (n.kind === "work" || !!n.low)
        n.el.classList.toggle("is-wide", low)
        n.el.style.setProperty("--pin", low ? 0.41 : 0)
    }
}

const put = (el, x, y) => {
    el.style.left = `${x.toFixed(1)}px`
    el.style.top = `${y.toFixed(1)}px`
}
// w, h: the size of the portrait. y: the ground
function stand(h, y) {
    h = turiya.fit(h)
    const a = turiya.place(W / 2 - (h / TALL) * SPINE, y, h)
    if (turiya.still()) sky.portrait({ img: turiya.still(), ...a })
    return [a.x + a.w / 2, a.y + a.h / 2, a.w / 2, a.h / 2]
}
const keepOut = (figure, others) => {
    const aside = compact ? 0 : pad.querySelector(".pad__hint").offsetWidth + 22 // "your turn", next to the pad
    const tip = compact ? 0 : Math.max(0, ways.offsetLeft + ways.offsetWidth - W / 2 - 160)
    blocks = [
        [slab.offsetLeft, slab.offsetTop, slab.offsetWidth / 2, slab.offsetHeight / 2],
        [stint.offsetLeft, stint.offsetTop, stint.offsetWidth / 2, stint.offsetHeight / 2],
        figure,
        ...others,
        [W / 2, 0, 250, 70], // the nav
        [W / 2 + tip / 2, H, 160 + tip / 2, 88], // the dock, and the hint beside it
        [pad.offsetLeft + (pad.offsetWidth + aside) / 2, pad.offsetTop + pad.offsetHeight / 2, (pad.offsetWidth + aside) / 2, pad.offsetHeight / 2],
    ]
}

// where I've worked sits on a card as wide as the headline's. Returns that width
function match() {
    const w = parseFloat(getComputedStyle(slab).width)
    brain.style.setProperty("--card-w", `${w}px`)
    return w
}

// big screens. Left: the headline, where I've worked, the pad. Right: every sticky there's room for
function beside(roof, floor, heap, homes) {
    const g = 4 // between two notes
    const air = clamp(H * 0.03, 18, 30) // between my feet and the dock
    const high = Math.min((floor + 8 - air - roof) * 0.95, W * (W > 1120 ? 0.25 : 0.2) * TALL, 820)
    const wide = high / TALL
    const figure = stand(high, floor + 8 - air)
    const sideOf = (reach) => W / 2 - reach - 12 - 14 // to the edge of the screen
    const lefts = sideOf(wide * SPINE), rights = sideOf(wide * (1 - SPINE))
    const cols = clamp(Math.floor((rights + g) / (S + g)), 2, ASKED)
    const full = cols * (S + g) - g
    const rx = W - 14 - full / 2 - (rights - full) * 0.56 // a little nearer to the middle than to the edge
    brain.style.setProperty("--side-w", `${Math.min(lefts - 20, 660).toFixed(1)}px`)
    const card = match()
    const glass = slab.offsetHeight, work = stint.offsetHeight, own = pad.offsetHeight, head = ask.offsetHeight + 8

    // left: one under the other, along one edge
    const spare = floor + 20 - roof - glass - work - own
    const gap = clamp(spare / 3.4, 14, 36)
    const x = 14 + (lefts - card) * 0.56
    let y = roof + (spare - gap * 2) / 2
    put(slab, x + card / 2, y + glass / 2)
    y += glass + gap
    put(stint, x + card / 2, y + work / 2)
    y += work + gap
    put(pad, x + 12, y)
    pad.classList.toggle("opens-down", y + 250 < H) // over nothing, if there's room

    // right: rows of stickies that overlap a little where the paper is empty, then the question and its own
    const room = floor + 6 - roof - head - S
    const under = Math.ceil(ASKED / cols)
    const lines = clamp(Math.floor(room / (S * 0.86)) + 1, under + 1, under + BOARD.length)
    const over = BOARD.slice(0, lines - under)
    const pitch = Math.min(room / (lines - 1), S + 5)
    const loose = clamp((pitch / S - 0.72) * 3, 0.35, 1) // when it's tight there's no room for a mess
    const breath = clamp(room - pitch * (lines - 1), 0, 16) // over the question
    let t = roof + (room - pitch * (lines - 1) - breath) / 2
    let nth = 0
    // the short rows lean to one side, then to the other
    const place = (n, k, row) => {
        const [tilt, dx, dy] = LOOSE[nth++ % LOOSE.length]
        return [rx + (k - (n - 1) / 2 + (cols - n) * (row % 2 ? 0.34 : -0.34)) * (S + g) + dx * 0.6, t + S / 2 + dy * loose, tilt, 1]
    }
    over.forEach((ids, row) => {
        const those = ids.slice(0, cols)
        those.forEach((id, k) => homes.set(notes.find((n) => n.t.id === id), place(those.length, k, row)))
        t += pitch
    })
    t += Math.max(0, S - pitch) + breath
    ask.hidden = false
    put(ask, rx, t)
    brain.style.setProperty("--ask-w", `${full.toFixed(1)}px`)
    const question = t
    t += head
    for (let row = 0; row < under; row++, t += pitch) {
        const n = Math.min(cols, ASKED - row * cols)
        for (let k = 0; k < n; k++) heap.push(place(n, k, row))
    }
    keepOut(figure, [[rx, question + head / 2, full / 2, head / 2]])
    return { ratio: 1 }
}

// phones and upright tablets: notes on both sides of the portrait, which stands just above the headline. The rest goes under it
function stacked(roof, floor, heap, homes) {
    const phone = compact
    pad.style.left = pad.style.top = "" // beside the dock
    pad.classList.remove("opens-down")
    const g = phone ? 9 : 5
    const gap = phone ? 11 : 18
    brain.style.setProperty("--side-w", `${Math.min(W - 28, phone ? 440 : 560)}px`)
    match()
    const glass = slab.offsetHeight, work = stint.offsetHeight, head = ask.offsetHeight + 7
    const cols = phone && W < 600 ? 2 : ASKED
    const size = phone ? Math.min(190, (W - 28 + g) / cols - g) : Math.min(S * 1.08, (W - 28) / cols - g)
    const high = phone ? 66 : size
    const pitch = phone ? high + g : size * 0.94
    const room = floor - roof - glass - work - gap * 2
    // one row of notes under the question, if it leaves the portrait a good size
    const most = Math.min(room, (W - 2 * (S + 8)) * TALL)
    const heapOf = (k) => (k ? gap + head + high + pitch * (k - 1) : 0)
    const k = room - heapOf(1) >= Math.min(H * 0.26, most) ? 1 : 0
    const h = Math.min(most, room - heapOf(k))
    const w = h / TALL
    let y = roof + (room - heapOf(k) - h) / 2
    const air = phone ? 10 : 16 // between my feet and the headline
    const figure = stand(h - air, y + h - air)

    const aside = W / 2 - w / 2
    const lanes = Math.max(1, Math.floor((aside - 4) / (S + 6)))
    const lines = clamp(Math.floor((h + S * 0.2) / (S * 1.06)), 1, 3)
    const order = notes.filter((n) => n.t.flank).sort((a, b) => a.t.flank - b.t.flank)
    order.slice(0, lanes * lines * 2).forEach((n, i) => {
        const dir = i % 2 ? 1 : -1
        const nth = i >> 1
        const lane = nth % lanes, line = (nth / lanes) | 0
        const [tilt, dx, dy] = ACROSS[i % ACROSS.length]
        const x = aside / 2 + ((lanes - 1) / 2 - lane) * (S + 6) // the inner lane first
        const home = [dir < 0 ? x + dx : W - x + dx, y + (h * (line + 0.5)) / lines + dy, tilt, 1]
        homes.set(n, home)
    })
    y += h
    put(slab, W / 2, y + glass / 2)
    y += glass + gap * 0.8
    put(stint, W / 2, y + work / 2)
    y += work + gap
    ask.hidden = !k
    put(ask, W / 2, y)
    const wide = cols * (size + g) - g
    brain.style.setProperty("--ask-w", `${wide.toFixed(1)}px`)
    for (let i = 0; i < k; i++) {
        const n = cols
        for (let j = 0; j < n; j++) {
            const [tilt, dx, dy] = LOOSE[heap.length]
            const loose = phone ? 0.3 : 1
            heap.push([W / 2 + (j - (n - 1) / 2) * (size + g) + dx * loose, y + head + i * pitch + high / 2 + dy * loose, tilt * loose, size / S])
        }
    }
    keepOut(figure, k ? [[W / 2, y + heapOf(k) / 2, wide / 2, heapOf(k) / 2]] : [])
    return { ratio: high / size }
}

// a visitor's sticky goes wherever it hides the least
function space(n) {
    const s = 0.88
    const half = (S * s) / 2
    const others = notes.filter((o) => o !== n && o.home)
    let best = null, least = Infinity
    for (let y = half + 12; y < H - half - 8; y += 14)
        for (let x = half + 10; x < W - half - 10; x += 14) {
            if (blocks.some(([bx, by, bw, bh]) => Math.abs(x - bx) < bw + half + 4 && Math.abs(y - by) < bh + half + 4)) continue
            let bad = Math.hypot(x - W / 2, y - H * 0.4) * 0.6
            for (const o of others) {
                const oh = (S * o.home[3]) / 2
                const ox = Math.min(x + half, o.home[0] + oh) - Math.max(x - half, o.home[0] - oh)
                const oy = Math.min(y + half, o.home[1] + oh * o.ratio) - Math.max(y - half, o.home[1] - oh * o.ratio)
                if (ox <= 0 || oy <= 0) continue
                bad += ox * oy * (o.kind === "yours" ? 0.7 : 1)
                // over the words is worse, and over the pin worst of all
                const wy = Math.min(y + half, o.home[1] + oh * 0.3) - Math.max(y - half, o.home[1] - oh * o.ratio)
                if (wy > 0) bad += ox * wy * 2
            }
            if (bad < least) (least = bad), (best = [x, y])
        }
    const i = notes.indexOf(n)
    return [...(best || [W * 0.8, H * 0.5]), [-4, 5, -6, 3][i % 4], s]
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
const toWall = (n) => (n.el.style.zIndex = n.z) // back to its place in the heap

// open: big enough to read comfortably, without leaving the screen
function widen(n) {
    n.wide = true
    n.grow = Math.max(1, Math.min(W - 28, 300) / (S * n.ts))
    n.el.classList.add("is-read")
    fit(n)
    if (n !== held) n.before = [n.tx, n.ty]
    const half = (S * n.ts * n.grow) / 2 + 10
    n.tx = clamp(n.tx, half, W - half)
    n.ty = clamp(n.ty, half * READ + 66, H - half * READ - 84)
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
    setTimeout(() => (n.flipped ? n.back.querySelector("a, .bn__off") || n.back : n.front).focus({ preventScroll: true }), n.flipped ? 360 : 700)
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
        if (e.target.closest(".bn__off")) return takeDown(n)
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
    if (e.pointerType !== "touch") turiya.point(x, y, me.classList.contains("is-here") && !grab && !e.target.closest?.(OTHERS))

    if (grab && e.pointerId === grab.id) {
        const n = grab.n
        if (!grab.moved && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) > 6) {
            grab.moved = true
            held = n
            n.dragged = true
            n.before = null
            n.el.classList.add("is-held")
            brain.classList.add("is-dragging")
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
    brain.classList.remove("is-dragging")
    // it keeps some of the throw, then sticks
    n.tx = clamp(n.x + n.vx * 0.13, S * 0.3, W - S * 0.3)
    n.ty = clamp(n.y + n.vy * 0.13, S * 0.4, H - S * 0.3)
    n.tr = clamp(n.r * 0.5 + rnd(-4, 4), -16, 16)
    if (state === "noise") n.home = [n.tx, n.ty, n.tr, n.ts]
    const [fx, fy, fw, fh] = blocks[2]
    const onMe = Math.abs(n.tx - fx) < fw + S / 2 && Math.abs(n.ty - fy) < fh + S / 2
    n.z = (onMe ? 1100 : 600) + (++top % 300) // dropped on top of the others, and of me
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

/* ------------------------------ your turn: a pad of blank stickies ------------------------------ */

const STORE = "brainboard:yours"
const form = pad.querySelector(".pad__form")
const field = form.querySelector("textarea")
const stack = pad.querySelector(".pad__stack")
const news = $(".brain__news")

const saved = () => {
    try {
        return JSON.parse(localStorage.getItem(STORE) || "[]").filter((t) => typeof t === "string" && t.trim()).map((t) => t.slice(0, field.maxLength)).slice(-MOST)
    } catch {
        return []
    }
}
const save = () => {
    try {
        localStorage.setItem(STORE, JSON.stringify(notes.filter((n) => n.kind === "yours" && !n.leaving).map((n) => n.t.front)))
    } catch {} // private windows: it stays up until the page is closed
}
// read out to screen readers; shown to everyone only when something went wrong
let hush3 = 0
function tell(text, show = false) {
    news.textContent = text
    news.classList.toggle("sr-only", !show)
    clearTimeout(hush3)
    if (show) hush3 = setTimeout(() => news.classList.add("sr-only"), 8000)
}
const yourNote = (front) => makeNote({ ...YOURS, front }, "yours")

function write(on, refocus = true) {
    if (on === !form.hidden) return
    if (on && open) flip(open, false)
    form.hidden = !on
    pad.classList.toggle("is-writing", on)
    stack.setAttribute("aria-expanded", String(on))
    if (on) {
        touched()
        field.focus({ preventScroll: !compact })
    } else if (refocus) stack.focus({ preventScroll: true })
    count()
}
const count = () => {
    const left = field.maxLength - field.value.length
    form.querySelector(".pad__left").innerHTML = left <= 20 ? left : "I read<br />these too"
    form.querySelector(".pad__pin").disabled = !field.value.trim()
}

function pinUp() {
    const text = field.value.replace(/\s+/g, " ").trim()
    if (!text) return
    const from = form.getBoundingClientRect()
    const box = brain.getBoundingClientRect()
    field.value = ""
    write(false)
    const n = yourNote(text)
    const mine = notes.filter((o) => o.kind === "yours" && !o.leaving)
    if (mine.length > MOST) takeDown(mine[0], true)
    if (compact) {
        // the heap makes room for it
        wall()
        for (const o of notes) {
            if (o === n) continue
            o.el.inert = !o.home
            if (o.home) aim(o, ...o.home)
            else if (o.mode === "spring") tuck(o)
        }
    } else {
        n.z = 600 + (++top % 300)
        n.home = space(n)
    }
    aim(n, ...n.home)
    const s = from.width / S
    Object.assign(n, { mode: "spring", x: from.left - box.left + from.width / 2, y: from.top - box.top + from.height / 2, r: -2, s, k: 62, o: 1 })
    if (calm) Object.assign(n, { x: n.tx, y: n.ty, r: n.tr, s: n.ts })
    n.el.inert = false
    n.el.classList.remove("is-gone")
    toFront(n)
    if (!calm) kick(n, 260)
    setTimeout(() => {
        if (n === held || n.flipped || n.mode !== "spring") return
        toWall(n)
        n.vs -= 1.6
        stick(n)
        thud(n.x, n.y, 0.9)
        sky.ring(n.x, n.y)
    }, calm ? 0 : 620)
    save()
    tell(`Pinned to the board: ${text}`)
    sendNote(text, "(brainboard sticky)").then((sent) => !sent && tell("It's up on your board, but it didn't reach me. The garden at the bottom of the page has my email.", true))
}

function takeDown(n, quiet) {
    if (n.leaving) return
    n.leaving = true
    tuck(n)
    n.home = null
    n.el.inert = true
    save()
    setTimeout(() => {
        notes.splice(notes.indexOf(n), 1)
        n.el.remove()
        if (compact && !quiet && state === "noise") {
            wall()
            arrange(state) // the note it had replaced comes back
        }
    }, 600)
    if (quiet) return
    tell("Taken down")
    stack.focus({ preventScroll: true })
}

stack.addEventListener("click", () => write(form.hidden))
field.addEventListener("input", count)
field.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.shiftKey || e.isComposing) return
    e.preventDefault()
    pinUp()
})
form.addEventListener("submit", (e) => {
    e.preventDefault()
    pinUp()
})

/* ------------------------------ the sky: a watercolour in pixels ------------------------------ */

const sky = watercolour($(".brain__sky"))
const FACE = '"Mona Sans", system-ui, sans-serif'
brain.classList.toggle("no-sky", !!sky.plain)
function skySize() {
    // in the very middle, unless what it means needs the room: then it moves up, and gets smaller if it must.
    // For letters 390 tall the top of the T is 284 over the baseline and the tail of the y 80 under it
    const [over, entry] = $(".brain__meaning").children
    const gap = clamp(H * 0.042, 22, 44)
    const roof = (compact ? 84 : 76) + over.offsetHeight + gap
    // the card is as wide as the letters. A wider card is less tall, which leaves more for the letters: twice round settles it
    const pen = document.createElement("canvas").getContext("2d")
    pen.font = `800 390px ${FACE}`
    pen.textAlign = "center"
    const { actualBoundingBoxLeft: left, actualBoundingBoxRight: right } = pen.measureText("Turiya")
    let u = Math.min(W * 0.27, H * 0.52) * 0.88 / 390
    for (let i = 0; i < 3; i++) {
        entry.style.width = `${Math.round(Math.max((left + right) * u, Math.min(560, W - 40)))}px`
        const floor = H - 108 - entry.offsetHeight - gap
        u = Math.min(W * 0.27 * 0.88, H * 0.52 * 0.88, ((floor - roof) * 390) / 364) / 390
    }
    const floor = H - 108 - entry.offsetHeight - gap
    const y = clamp(H / 2 - 182 * u, roof, floor - 364 * u) + 284 * u
    brain.style.setProperty("--word-top", `${(y - 284 * u - gap).toFixed(1)}px`)
    brain.style.setProperty("--word-end", `${(y + 80 * u + gap).toFixed(1)}px`)
    // the clouds leave the handwriting alone. The entry lies on a card of its own pixels
    const rooms = [{ x: W / 2, y: y - 284 * u - gap - over.offsetHeight / 2, rx: over.offsetWidth / 2 + 24, ry: over.offsetHeight / 2 + 18 }]
    sky.size({
        W, H,
        name: { size: 390 * u, x: W / 2 + ((left - right) / 2) * u, y, font: FACE },
        card: { x: (W - entry.offsetWidth) / 2, y: y + 80 * u + gap, w: entry.offsetWidth, h: entry.offsetHeight },
        rooms,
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
    write(false, false)
    held = grab = null
    state = next
    brain.dataset.state = next
    gust = null
    slab.inert = pad.inert = next !== "noise"
    sky.show(next === "noise") // I take shape again, or go with the wind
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
    sky.spell(next === "hush")
    if (next === "hush") return brain.classList.remove("is-forming")
    brain.classList.toggle("is-forming", !calm && !me.classList.contains("is-here")) // the headline waits for me
    const back = me.classList.contains("is-here") || calm ? 0 : 2 // me first, then the thoughts
    mine.forEach((n, i) => aim(n, ...n.home, back + i * 0.03))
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
        if (next === "hush") {
            // already quiet: this breath takes the pixels too, and the name is spelt again
            sky.blow()
            sky.spell(true)
        }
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
    if (!form.hidden) write(false)
    else if (open) {
        const n = open
        flip(n, false)
        follow(n)
    } else if (state !== "noise") go("noise")
})
// a click on nothing puts the open one back; on open sky it sends out a ripple, and on me I hop
let finger = false // was the last press one (older Safaris don't say so on the click itself)
brain.addEventListener("pointerdown", (e) => (finger = e.pointerType !== "mouse"), true)
brain.addEventListener("pointerleave", () => turiya.leave())
brain.addEventListener("click", (e) => {
    if (e.target.closest(OTHERS)) return
    if (!form.hidden && !field.value.trim()) write(false, false)
    if (open) flip(open, false)
    const box = brain.getBoundingClientRect()
    const x = e.clientX - box.left, y = e.clientY - box.top
    if (me.classList.contains("is-here") && turiya.hit(x, y)) return turiya.poke(finger)
    sky.ring(x, y)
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
    S = compact ? clamp(Math.min(W * 0.25, H * 0.13), 84, 128) : H > W ? clamp(W * 0.142, 112, 150) : clamp(Math.min(W * 0.104, H * 0.17), 112, 200)
    brain.style.setProperty("--s", `${S.toFixed(1)}px`)
    brain.style.setProperty("--board-s", `${S.toFixed(1)}px`)
    return true
}

/* ------------------------------ the loop ------------------------------ */

let seen = true
let last = 0
let skyAt = 0
let breeze = 0
let gust = null
let defined = false // is the dictionary entry up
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
    const here = state === "noise" && sky.shown()
    if (here !== me.classList.contains("is-here")) me.classList.toggle("is-here", here)
    if (here) brain.classList.remove("is-forming")
    else turiya.leave()
    turiya.step(now)
    const quiet = state === "hush" || brain.classList.contains("is-waking")
    const spelt = state === "hush" && sky.spelt()
    if (spelt !== defined) brain.classList.toggle("is-spelt", (defined = spelt)) // what it means comes after it
    const hand = pointer.t > 0 && now - pointer.t < 1400 && pointer.y < H
    const rest = calm ? 400 : sky.moving() ? 0 : quiet ? (hand ? 0 : 30) : hand ? 45 : 130
    if (now - skyAt >= rest || !skyAt) {
        sky.draw(now, skyAt ? Math.min(0.15, (now - skyAt) / 1000) : 0.016, { pointer: { x: pointer.x, y: pointer.y, on: hand }, still: calm })
        skyAt = now
    }
}

/* ------------------------------ waking up ------------------------------ */

let waking = 0
// me first, then the headline and where I've worked, then the thoughts; anything the visitor does brings it straight in
function wake(now = false) {
    if (!brain.classList.contains("is-waking")) return
    clearTimeout(waking)
    brain.classList.remove("is-waking")
    if (now)
        for (const n of notes)
            if (n.home && (n.mode === "slap" || n.mode === "gone")) {
                aim(n, ...n.home)
                n.el.classList.remove("is-gone")
                Object.assign(n, { mode: "spring", wait: 0, x: n.tx, y: n.ty, r: n.tr, s: n.ts })
                n.el.style.opacity = 1
                stick(n)
            }
}

function start() {
    measure()
    skySize()
    for (const [kind, list] of Object.entries(THOUGHTS)) for (const t of list) if (!t.parked) makeNote(t, kind)
    saved().forEach(yourNote)
    wall()
    pointBead(current())
    Object.assign(drop3, { x: drop3.tx, w: drop3.tw })

    const late = calm || scrollY > H * 0.4 || (location.hash && location.hash !== "#top")
    for (const n of notes) n.el.inert = !n.home
    // the drawing has to be here before it can be built. A slow connection doesn't hold up the rest
    const drawn = Promise.race([turiya.ready.catch(() => {}), new Promise((ok) => setTimeout(ok, 2500))]).then(wall)
    if (late) {
        for (const n of notes.filter((n) => n.home)) {
            aim(n, ...n.home)
            Object.assign(n, { mode: "spring", x: n.tx, y: n.ty, r: n.tr, s: n.ts })
            toWall(n)
            n.el.classList.remove("is-gone")
            stick(n)
        }
        brain.classList.remove("is-waking")
        drawn.then(() => sky.show(state === "noise", true))
    } else {
        drawn.then(() => {
            if (state !== "noise") return
            sky.show(true)
            if (!brain.classList.contains("is-waking")) return
            // one thought, and another, a little quicker each time
            const up = notes.filter((n) => n.home).sort(() => rnd() - 0.5)
            up.forEach((n, i) => {
                aim(n, ...n.home)
                slap(n, 2.35 + 1.2 * (1 - (1 - i / up.length) ** 1.8))
            })
            waking = setTimeout(wake, 1900)
        })
    }
    for (const type of ["pointerdown", "keydown", "wheel", "touchmove"]) addEventListener(type, () => wake(true), { once: true, passive: true })

    liquid(slab, { bezel: 30, strength: 110, blur: 0.6 })
    liquid(dock, { bezel: 22, strength: 60, blur: 1 })

    // the wordmark's shape is drawn with the real font, so draw it again once that has arrived
    document.fonts?.load('800 80px "Mona Sans"', "Turiya").then(() => skySize()).catch(() => {})
    // the words are another size once their fonts are here, and so are the cards they're on
    const refit = () => {
        pointBead(current())
        wall()
        if (!brain.classList.contains("is-waking")) return state === "noise" && arrange(state)
        for (const n of notes) {
            if (n.home) {
                aim(n, ...n.home, n.wait)
                if (n.mode === "gone" && waking) slap(n, 1.6)
            } else if (n.mode !== "gone") tuck(n)
            n.el.inert = !n.home
        }
    }
    document.fonts?.ready.then(refit)
    const cardSize = new ResizeObserver(() => cards() !== fitted && refit())
    for (const el of [slab, stint]) cardSize.observe(el)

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
