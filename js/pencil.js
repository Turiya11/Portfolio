// The hand-drawn folder: its outline and the pencil line around it. Used by the archive (js/about.js) and the hero (js/brain.js)

// folder outline: rounded body, with the tab rising out of the top edge at x..x+w
export function outline(W, H, x, w, t = 42, r = 26) {
    const c = 14 // curve into and out of the tab
    const top = t
    return [
        `M0 ${top + r}`,
        x <= r ? `L0 ${top + r}` : `Q0 ${top} ${r} ${top} L${x - c} ${top}`,
        x <= r ? `C0 ${top * 0.5} 0 ${r * 0.4} ${r} 0` : `C${x} ${top} ${x} 0 ${x + c} 0`,
        `L${x + w - c} 0`,
        `C${x + w} 0 ${x + w} ${top} ${x + w + c} ${top}`,
        `L${W - r} ${top} Q${W} ${top} ${W} ${top + r}`,
        `L${W} ${H - r} Q${W} ${H} ${W - r} ${H}`,
        `L${r} ${H} Q0 ${H} 0 ${H - r} Z`,
    ].join(" ")
}

// the pencil line: the outline, wobbled once here. It used to be an SVG noise filter, which Safari
// re-rendered every time a folder started to slide, so the scroll stalled and flickered
// It measures hundreds of points along the outline, so it works in short turns and never holds up a frame
export function wobble(path, d, seed, done) {
    const L = path.getTotalLength()
    const n = Math.max(60, Math.round(L / 6))
    // whole numbers of waves around the outline, so the line meets itself where it closes
    const a = Math.max(3, Math.round(L / 110)), b = Math.max(5, Math.round(L / 43))
    const pts = []
    let k = 0
    const turn = () => {
        if (path.getAttribute("d") !== d) return // laid out again meanwhile
        const until = performance.now() + 5
        for (; k < n && performance.now() < until; k++) {
            const t = (k / n) * Math.PI * 2
            const p = path.getPointAtLength((k / n) * L)
            const x = p.x + 0.9 * Math.sin(a * t + seed * 1.3) + 0.35 * Math.sin(b * t + seed * 2.1)
            const y = p.y + 0.9 * Math.cos(a * t + seed * 0.7) + 0.35 * Math.sin(b * t + 1 + seed)
            pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`)
        }
        if (k < n) path.later = setTimeout(turn, 16)
        else {
            path.setAttribute("d", `M${pts.join("L")}Z`)
            done?.(path.getAttribute("d"))
        }
    }
    turn()
}
