// Liquid glass that really bends what's behind it. For each pane this draws a displacement map the size of the
// pane (flat in the middle, steep at the rim, like the edge of a thick lens) and hands it to an SVG filter used as a
// backdrop-filter. Only Chromium can run an SVG filter on the backdrop; Safari and Firefox keep the frosted
// version from the stylesheet, which has the same tint, rim and shine.
const CHROMIUM = !!(navigator.userAgentData?.brands?.some((b) => /Chromium/.test(b.brand)) || window.chrome)
const NS = "http://www.w3.org/2000/svg"
let uid = 0

function drawMap(w, h, radius, bezel) {
    const c = document.createElement("canvas")
    // half size is plenty: the map is smooth, and the filter scales it back up
    const W = (c.width = Math.max(2, Math.round(w / 2)))
    const H = (c.height = Math.max(2, Math.round(h / 2)))
    const ctx = c.getContext("2d")
    const img = ctx.createImageData(W, H)
    const r = Math.min(radius, w / 2, h / 2)
    for (let j = 0; j < H; j++)
        for (let i = 0; i < W; i++) {
            const x = (i + 0.5) * (w / W) - w / 2
            const y = (j + 0.5) * (h / H) - h / 2
            // distance to the rounded rectangle's edge, and which way that edge faces
            const qx = Math.abs(x) - (w / 2 - r)
            const qy = Math.abs(y) - (h / 2 - r)
            let nx = 0, ny = 0, d
            if (qx > 0 && qy > 0) {
                const l = Math.hypot(qx, qy)
                d = r - l
                nx = qx / l
                ny = qy / l
            } else if (qx > qy) {
                d = r - qx
                nx = 1
            } else {
                d = r - qy
                ny = 1
            }
            const t = Math.min(1, Math.max(0, 1 - d / bezel))
            const bend = 1 - Math.sqrt(1 - t * t) // a circular bevel
            const k = (j * W + i) * 4
            img.data[k] = 128 - Math.sign(x) * nx * bend * 127
            img.data[k + 1] = 128 - Math.sign(y) * ny * bend * 127
            img.data[k + 2] = 128
            img.data[k + 3] = 255
        }
    ctx.putImageData(img, 0, 0)
    return c.toDataURL()
}

export function liquid(el, { bezel = 26, strength = 70, blur = 1.5 } = {}) {
    // the highlight on the rim follows the light, which is wherever the pointer is
    // (turned in steps, at most once every 60ms and only while the pane shows: each turn repaints the whole pane)
    let turn = null
    let soon = 0
    addEventListener(
        "pointermove",
        (e) => {
            if (soon) return
            soon = setTimeout(() => {
                soon = 0
                if (el.inert || scrollY > innerHeight) return
                const r = el.getBoundingClientRect()
                const step = Math.round(((Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) + Math.PI / 2) * 180) / Math.PI / 8) * 8
                if (step !== turn) el.style.setProperty("--light", `${(turn = step)}deg`)
            }, 60)
        },
        { passive: true }
    )
    if (!CHROMIUM) return
    const lens = el.querySelector(".lg__lens")
    const id = `lg-${++uid}`
    const svg = document.createElementNS(NS, "svg")
    svg.setAttribute("width", 0)
    svg.setAttribute("height", 0)
    svg.setAttribute("aria-hidden", "true")
    svg.style.position = "absolute"
    document.body.append(svg)
    const fit = () => {
        const w = el.offsetWidth
        const h = el.offsetHeight
        if (!w || !h) return
        const box = `x="0" y="0" width="${w}" height="${h}"`
        svg.innerHTML = `<filter id="${id}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" ${box} color-interpolation-filters="sRGB">
            <feImage href="${drawMap(w, h, parseFloat(getComputedStyle(el).borderRadius) || 0, bezel)}" ${box} preserveAspectRatio="none" result="map"/>
            <feDisplacementMap in="SourceGraphic" in2="map" scale="${strength}" xChannelSelector="R" yChannelSelector="G"/>
        </filter>`
        lens.style.backdropFilter = `url(#${id}) blur(${blur}px) saturate(140%)`
    }
    new ResizeObserver(fit).observe(el)
}
