// The timeline's clouds, in pixels (js/journey.js). Each is a few round puffs on a coarse grid, lit from the top left: white,
// then flat lavenders, dithered where two meet. Underneath, the squares thin out into the sky, like the hero's.

// puffs: across, up from the base, radius, all as parts of the cloud's width. Back to front.
const SHAPES = [
    [[0.36, 0.13, 0.13], [0.58, 0.15, 0.14], [0.22, 0.07, 0.09], [0.76, 0.08, 0.1], [0.47, 0.05, 0.11], [0.68, 0.03, 0.09], [0.3, 0.03, 0.09], [0.13, 0.02, 0.06], [0.87, 0.02, 0.07], [0.05, 0.01, 0.03], [0.95, 0.01, 0.035]],
    [[0.42, 0.15, 0.15], [0.65, 0.1, 0.12], [0.24, 0.07, 0.1], [0.8, 0.05, 0.09], [0.54, 0.04, 0.11], [0.34, 0.03, 0.1], [0.14, 0.02, 0.06], [0.7, 0.02, 0.08], [0.92, 0.01, 0.05]],
    [[0.7, 0.14, 0.13], [0.5, 0.11, 0.12], [0.29, 0.09, 0.1], [0.85, 0.06, 0.08], [0.6, 0.04, 0.11], [0.39, 0.03, 0.1], [0.18, 0.03, 0.08], [0.77, 0.02, 0.08], [0.08, 0.01, 0.045], [0.94, 0.01, 0.04]],
]
const TONES = ["#ffffff", "#f7f4fe", "#ebe5fa", "#dcd3f6", "#cabff0"]
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const dither = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16

const drawn = new Map() // the page is laid out again on every resize, the clouds needn't be
function sheet(shape, cols, flip) {
    const id = `${shape}/${cols}/${flip}`
    if (drawn.has(id)) return drawn.get(id)
    const puffs = SHAPES[shape].map((p) => p.map((v) => v * cols))
    const top = Math.ceil(Math.max(...puffs.map(([, y, r]) => y + r))) + 1
    const under = Math.max(3, Math.round(cols * 0.07)) // rows that thin out below the base
    const c = document.createElement("canvas")
    c.width = cols
    c.height = top + under
    const pen = c.getContext("2d")
    for (let j = 0; j < c.height; j++)
        for (let i = 0; i < cols; i++) {
            const x = i + 0.5, y = top - j - 0.5
            const up = Math.max(y, 0) // below the base it's the lowest row again
            let puff = null
            for (const p of puffs) if ((x - p[0]) ** 2 + (up - p[1]) ** 2 < (p[2] + Math.min(y, 0) * 1.2) ** 2) puff = p
            if (!puff) continue
            const d = dither(i, j)
            if (y < 0 && d < (0.5 - y) / (under + 0.5)) continue
            const [px, py, r] = puff
            const lit = ((up - py) * 0.8 - (x - px) * 0.35) / r // 1 at the top of a puff, -1 underneath
            const deep = 0.85 - lit * 1.5 + (1 - up / top) * 1.6
            pen.fillStyle = TONES[Math.max(0, Math.min(TONES.length - 1, Math.floor(deep + d - 0.5)))]
            pen.fillRect(flip ? cols - 1 - i : i, j, 1, 1)
        }
    const made = { url: c.toDataURL(), rows: c.height }
    drawn.set(id, made)
    return made
}

const style = document.createElement("style")
style.textContent = `
.pxc {
    position: absolute;
    background-size: 100% 100%;
    image-rendering: pixelated;
    animation: pxc-bob 9s steps(12) infinite alternate;
}
@keyframes pxc-bob {
    to {
        transform: translateY(12px);
    }
}
@media (prefers-reduced-motion: reduce) {
    .pxc {
        animation: none;
    }
}`
document.head.append(style)

// all in css pixels. width: about; cell: how big a square is, about (always whole pixels of the screen)
export function pixelCloud({ shape = 0, left, top, width, cell = 6, flip = false, delay = 0 }) {
    const d = devicePixelRatio || 1
    const px = Math.max(1, Math.round(cell * d)) / d
    const cols = Math.round(width / px)
    const { url, rows } = sheet(shape, cols, flip)
    return `<i class="pxc" style="left:${Math.round(left)}px;top:${Math.round(top)}px;width:${cols * px}px;height:${rows * px}px;animation-delay:${delay}s;background-image:url(${url})"></i>`
}
