// The thread on the brainboard: one piece, from pin to pin, through every sticky (js/brain.js).
// It's drawn on a single canvas over the stickies, and only when one of them has moved.

// What it costs to go straight from one pin to another: the distance, and a lot more for running across someone's words.
// nodes: [{ x, y, box: [left, top, right, bottom] }] where x, y is the pin and box is what has to stay readable
// walls: rectangles it shouldn't disappear behind
function costs(nodes, walls) {
    const n = nodes.length
    const inside = (b, x, y) => x > b[0] && x < b[2] && y > b[1] && y < b[3]
    const cost = nodes.map(() => new Float64Array(n))
    for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++) {
            const a = nodes[i], b = nodes[j]
            const far = Math.hypot(b.x - a.x, b.y - a.y)
            const steps = Math.ceil(far / 9)
            let over = 0, behind = 0
            for (let s = 1; s < steps; s++) {
                const x = a.x + ((b.x - a.x) * s) / steps
                const y = a.y + ((b.y - a.y) * s) / steps
                for (const o of nodes) if (inside(o.box, x, y)) over++
                for (const w of walls) if (inside(w, x, y)) behind++
            }
            cost[i][j] = cost[j][i] = far + over * 9 * 7 + behind * 9 * 1.2
        }
    return cost
}

// the order it runs in, as indexes into nodes
export function route(nodes, walls = []) {
    const n = nodes.length
    if (n < 3) return nodes.map((_, i) => i)
    const cost = costs(nodes, walls)
    const length = (p) => p.reduce((sum, v, k) => (k ? sum + cost[p[k - 1]][v] : 0), 0)
    let best = null, least = Infinity
    for (let from = 0; from < n; from++) {
        // the nearest one next, from every possible start...
        const left = new Set(nodes.keys())
        left.delete(from)
        let p = [from]
        while (left.size) {
            const at = p[p.length - 1]
            const next = [...left].reduce((a, b) => (cost[at][b] < cost[at][a] ? b : a))
            left.delete(next)
            p.push(next)
        }
        // ...then untangle: turn a stretch round, or move one somewhere better, for as long as that helps
        let now = length(p)
        for (let again = true, turns = 0; again && turns < 30; turns++) {
            again = false
            for (let i = 0; i < n; i++)
                for (let j = i + 1; j < n; j++) {
                    const q = [...p.slice(0, i), ...p.slice(i, j + 1).reverse(), ...p.slice(j + 1)]
                    const l = length(q)
                    if (l < now - 0.01) (p = q), (now = l), (again = true)
                }
            for (let i = 0; i < n; i++)
                for (let j = 0; j < n; j++) {
                    const q = p.slice()
                    q.splice(j, 0, q.splice(i, 1)[0])
                    const l = length(q)
                    if (l < now - 0.01) (p = q), (now = l), (again = true)
                }
        }
        if (now < least) (best = p), (least = now)
    }
    return best
}

// one more sticky, the last of the nodes: where in the order (the others, as they hang now) it's the smallest detour
export function detour(nodes, walls = []) {
    const last = nodes.length - 1
    const cost = costs(nodes, walls)
    let best = 0, least = Infinity
    for (let k = 0; k <= last; k++) {
        const c = (k ? cost[k - 1][last] : 0) + (k < last ? cost[last][k] : 0) - (k && k < last ? cost[k - 1][k] : 0)
        if (c < least) (least = c), (best = k)
    }
    return best
}

export function thread(canvas) {
    const g = canvas.getContext("2d")
    let was = ""
    const line = (a, b, sag, dy) => {
        g.beginPath()
        g.moveTo(a[0], a[1] + dy)
        g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag + dy, b[0], b[1] + dy)
    }
    return {
        size(w, h) {
            const d = Math.min(2, devicePixelRatio || 1)
            canvas.width = Math.round(w * d)
            canvas.height = Math.round(h * d)
            canvas.style.width = `${w}px`
            canvas.style.height = `${h}px`
            g.setTransform(d, 0, 0, d, 0, 0)
            g.lineCap = "round"
            was = ""
        },
        // pins: [x, y] in order, or null for one that isn't up yet. far: how many gaps have been strung so far
        draw(pins, far, r) {
            const key = pins.map((p) => (p ? `${p[0].toFixed(1)},${p[1].toFixed(1)}` : "-")).join() + far.toFixed(2)
            if (key === was) return
            was = key
            g.clearRect(0, 0, canvas.width, canvas.height)
            for (let i = 0; i < pins.length - 1 && i < far; i++) {
                const a = pins[i], z = pins[i + 1]
                if (!a || !z) continue
                const t = Math.min(1, far - i)
                const e = 1 - (1 - t) ** 3
                const len = Math.hypot(z[0] - a[0], z[1] - a[1])
                if (len < r * 2) continue
                // it goes round the pin, so it stops at the edge of the head
                const ux = ((z[0] - a[0]) / len) * r * 0.8, uy = ((z[1] - a[1]) / len) * r * 0.8
                const from = [a[0] + ux, a[1] + uy]
                const to = [a[0] + (z[0] - a[0]) * e - ux, a[1] + (z[1] - a[1]) * e - uy]
                const sag = Math.min(9, len * 0.018) * e
                // a fine strand: quiet enough to sit behind the notes in the eye, if not on the board
                g.lineWidth = 1.3
                g.strokeStyle = "rgba(52, 38, 120, 0.07)"
                line(from, to, sag + 1, 2.5)
                g.stroke()
                g.strokeStyle = "rgba(112, 94, 200, 0.5)"
                line(from, to, sag, 0)
                g.stroke()
            }
        },
    }
}
