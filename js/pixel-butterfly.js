// A butterfly in pixels: three fly along the timeline's pen (js/journey.js) and one sits on a frame in About (js/about.js).
// It's drawn once, square by square, onto a sheet: across, the wings from open to shut and back; down, leaning left, upright
// and leaning right. The flapping is a stepped css animation over that sheet, so it costs nothing while it plays.

// the left wing, from its tip to the body: open, half shut and shut.
// k: edge, w: dot, l / m / d: light, middle and dark of its colour
const OPEN = [
    ".kkk.....",
    "kkwkkk...",
    "kwmmmmkk.",
    "kkmlllmk.",
    "kwmllllmk",
    "kkmmllllm",
    ".kkmmlllm",
    "..kkkmmlm",
    "....kkkkk",
    "..kkmmmmm",
    ".kwdmlllm",
    ".kkdmllm.",
    ".kwddmmk.",
    "..kkwkk..",
    "...kkk...",
]
const HALF = [
    ".kk...",
    "kwkk..",
    "kmmmk.",
    "kmllmk",
    "kmlllm",
    "kmmllm",
    ".kmmlm",
    "..kkmm",
    "...kkk",
    "..kmmm",
    ".kdmlm",
    ".kdmm.",
    ".kwdk.",
    "..kk..",
    "......",
]
const SHUT = [
    "k..",
    "kk.",
    "kmk",
    "kmm",
    "klm",
    "klm",
    "kml",
    ".km",
    ".kk",
    ".km",
    "kdm",
    "kdm",
    ".kk",
    "...",
    "...",
]
const FLAP = [OPEN, OPEN, HALF, SHUT, SHUT, HALF]
const WIDE = OPEN[0].length, ROWS = OPEN.length
const SIDE = 3 // room at the sides, for leaning
const COLS = WIDE * 2 + 1 + SIDE * 2
const EDGE = "#1b1740"

const mix = (hex, other, t) => {
    const [a, b] = [hex, other].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)))
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`
}

function sheet(color) {
    const c = document.createElement("canvas")
    c.width = COLS * FLAP.length
    c.height = ROWS * 3
    const pen = c.getContext("2d")
    const ink = { k: EDGE, w: "#ffffff", l: mix(color, "#ffffff", 0.55), m: color, d: mix(color, EDGE, 0.28) }
    FLAP.forEach((wing, f) => {
        for (let lean = -1; lean <= 1; lean++)
            for (let y = 0; y < ROWS; y++) {
                const mid = f * COLS + SIDE + WIDE + Math.round((7 - y) * 0.3 * lean) // the head goes first
                const dot = (x, key) => {
                    pen.fillStyle = ink[key]
                    pen.fillRect(mid + x, (lean + 1) * ROWS + y, 1, 1)
                }
                const row = wing[y]
                for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(i - row.length, row[i]), dot(row.length - i, row[i])
                if (y > 1 && y < 13) dot(0, "k")
                if (y < 2) dot(y - 2, "k"), dot(2 - y, "k") // feelers
            }
    })
    return c.toDataURL()
}

const style = document.createElement("style")
style.textContent = `
.pxb {
    position: absolute;
    left: 50%;
    top: 50%;
    width: calc(${COLS} * var(--px));
    height: calc(${ROWS} * var(--px));
    margin: calc(${ROWS} * var(--px) / -2) 0 0 calc(${COLS} * var(--px) / -2);
    background-position: 0 calc(${-ROWS} * var(--px) * (1 + var(--lean, 0)));
    background-size: calc(${COLS * FLAP.length} * var(--px)) calc(${ROWS * 3} * var(--px));
    image-rendering: pixelated;
    animation: pxb-flap var(--flap) steps(${FLAP.length}) infinite;
}
@keyframes pxb-flap {
    to {
        background-position-x: calc(${-COLS * FLAP.length} * var(--px));
    }
}
@media (prefers-reduced-motion: reduce) {
    .pxb {
        animation: none;
    }
}`
document.head.append(style)

// size: how wide it is with its wings open, about; every square is a whole number of screen pixels.
// flap: seconds from open to open. lean: -1 (left), 0 or 1, also settable later as --lean
export function pixelButterfly(size, { color = "#1E90FF", flap = 1.2, lean = 0 } = {}) {
    const d = devicePixelRatio || 1
    const px = Math.max(1, Math.round((size * d) / (WIDE * 2 + 1))) / d
    return `<span class="pxb" style="--px:${px}px;--flap:${flap}s;--lean:${lean};background-image:url(${sheet(color)})"></span>`
}
