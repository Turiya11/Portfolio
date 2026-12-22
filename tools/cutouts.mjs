// The cut-outs in About's "Hello world!" folder, with their white paper edge and shadow baked in. Safari redraws CSS
// filters slowly, so scrolling into the folder used to stutter. Also makes the folders' paper grain.
// Usage: node tools/cutouts.mjs <out folder>  (writes PNGs; turn them into webp for assets/images/about/cutouts/)
import { spawn } from "node:child_process"
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

// name: [width on the page, drawing]
const CUTOUT = {
    wireframe: [126, `<svg viewBox="0 0 130 150"><rect x="14" y="6" width="78" height="138" rx="13" fill="#1d1932"/><rect x="20" y="13" width="66" height="124" rx="8" fill="#fff"/><rect x="28" y="23" width="50" height="34" rx="4" fill="#d7cff3"/><path d="m28 57 15-17 11 11 9-8 15 14" fill="#8f7bea"/><circle cx="66" cy="33" r="4" fill="#fff"/><path d="M28 68h50M28 77h34" stroke="#b9b5cc" stroke-width="4" stroke-linecap="round"/><rect x="28" y="88" width="23" height="23" rx="4" fill="#ff9eb5"/><rect x="55" y="88" width="23" height="23" rx="4" fill="#bbdafe"/><rect x="28" y="118" width="50" height="11" rx="5.500" fill="#5a46c6"/><g transform="rotate(9 96 92)"><path d="M70 66h52v46l-11 11H70Z" fill="#f5c518"/><path d="M122 112h-11v11Z" fill="#c99c05"/><path d="M78 78c9-3 19 3 34-1M78 90c9-3 16 3 30-1M78 102c6-2 10 1 18 0" fill="none" stroke="#6b5206" stroke-width="2.200" stroke-linecap="round"/></g></svg>`],
    sunset: [108, `<svg viewBox="0 0 120 150"><defs><linearGradient id="ab-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a46c6"/><stop offset=".42" stop-color="#ff7fa3"/><stop offset=".72" stop-color="#ffb27a"/></linearGradient></defs><path d="M8 142V60a52 52 0 0 1 104 0v82Z" fill="url(#ab-dusk)"/><circle cx="60" cy="92" r="23" fill="#fff0b8"/><path d="M8 94h104v48H8Z" fill="#3a2f8f"/><path d="M36 104h48M44 114h32M28 124h30M72 126h22" stroke="#ffc48a" stroke-width="4" stroke-linecap="round"/><path d="M26 44c5-5 9-5 13-1 4-4 8-4 12 0M72 30c4-4 7-4 10-1 3-3 6-3 9 0" fill="none" stroke="#1d1932" stroke-width="2.400" stroke-linecap="round"/></svg>`],
    stars: [115, `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="#27306f"/><path d="M78 26a30 30 0 1 0 18 44 25 25 0 0 1-18-44Z" fill="#f5c518"/><g fill="#fff0b8"><path d="m28 22 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/><path d="m92 80 2.500 6 6 2.500-6 2.500-2.500 6-2.500-6-6-2.500 6-2.500Z"/><path d="m34 80 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/></g><g fill="#fff"><circle cx="58" cy="18" r="1.800"/><circle cx="96" cy="50" r="1.800"/><circle cx="16" cy="58" r="1.600"/><circle cx="62" cy="100" r="2"/><circle cx="44" cy="44" r="1.500"/></g></svg>`],
    pot: [116, `<svg viewBox="0 0 130 140"><ellipse cx="65" cy="124" rx="56" ry="13" fill="#8a86a8"/><ellipse cx="65" cy="120" rx="56" ry="13" fill="#c9c6dc"/><path d="M46 22h38c-2 9 1 15 8 24 11 15 13 32 6 48-4 10-11 18-17 24H49c-6-6-13-14-17-24-7-16-5-33 6-48 7-9 10-15 8-24Z" fill="#d9825b"/><path d="M33 66c11-7 20 6 32 0s21-7 32 0c2 9 2 18-1 27-11-6-20 6-31 1s-21-7-31-1c-3-9-3-18-1-27Z" fill="#fff0b8"/><path d="M41 72l5 8M56 72l5 8M71 70l5 8M85 72l5 8" stroke="#d9825b" stroke-width="3" stroke-linecap="round"/><ellipse cx="65" cy="22" rx="19" ry="5" fill="#a85a39"/><path d="M84 40c5 8 13 14 15 28 1 8-5 8-6 1-2-11-8-17-13-25Z" fill="#a85a39" opacity=".55"/></svg>`],
    palette: [154, `<svg viewBox="0 0 150 120"><path fill-rule="evenodd" d="M70 8c38-3 72 18 72 50 0 22-20 26-35 25-13-1-20 5-17 15 3 11-9 17-24 15C32 109 6 88 8 58 10 30 36 11 70 8Zm-34 62a11 9 0 1 0 0 18 11 9 0 1 0 0-18Z" fill="#edcfa6"/><circle cx="46" cy="42" r="10" fill="#ff7fa3"/><circle cx="76" cy="28" r="10" fill="#f5c518"/><circle cx="107" cy="36" r="10" fill="#7cc2f6"/><circle cx="122" cy="62" r="9" fill="#5a46c6"/><circle cx="72" cy="66" r="9" fill="#9ccf3b"/><g transform="rotate(38 80 70)"><rect x="76" y="-4" width="8" height="74" rx="4" fill="#1d1932"/><rect x="75" y="70" width="10" height="11" fill="#b9b5cc"/><path d="M75 81h10c2 11-1 19-5 25-4-6-7-14-5-25Z" fill="#ff7fa3"/></g></svg>`],
}
const PAD = 36 // room for the edge and the shadow, on every side
const edge = (n) => `drop-shadow(${n}px 0 0 #fff) drop-shadow(-${n}px 0 0 #fff) drop-shadow(0 ${n}px 0 #fff) drop-shadow(0 -${n}px 0 #fff)`
const photo = `data:image/webp;base64,${readFileSync(new URL("../assets/images/about/turiya.webp", import.meta.url)).toString("base64")}`
const shots = Object.entries(CUTOUT).map(([k, [w, svg]]) => [k, `<div style="width:${w}px;filter:${edge(2)} drop-shadow(0 8px 9px rgba(40,30,95,.3))">${svg}</div>`, PAD])
shots.push(["me", `<img src="${photo}" style="display:block;width:411px;filter:${edge(3)} drop-shadow(0 10px 14px rgba(40,30,95,.28))">`, PAD])
shots.push(["grain", `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0 0.6  0 0 0 0.09 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`, 0])

const out = process.argv[2]
const port = 20000 + (process.pid % 20000)
const proc = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "cut-"))}`, "about:blank"])
let target
for (let i = 0; i < 50 && !target; i++) {
    await new Promise((r) => setTimeout(r, 150))
    try {
        target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page")
    } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0
const send = (method, params = {}) =>
    new Promise((res) => {
        const n = ++id
        ws.addEventListener("message", function on(e) {
            const m = JSON.parse(e.data)
            if (m.id === n) ws.removeEventListener("message", on), res(m.result)
        })
        ws.send(JSON.stringify({ id: n, method, params }))
    })
await send("Emulation.setDeviceMetricsOverride", { width: 700, height: 700, deviceScaleFactor: 2, mobile: false })
await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } })
for (const [name, html, pad] of shots) {
    const js = `document.documentElement.innerHTML=${JSON.stringify(`<body style="margin:0"><div id="x" style="position:absolute;left:${pad}px;top:${pad}px;line-height:0">${html}</div>`)};(async()=>{for(const i of document.images)await i.decode();await new Promise(r=>setTimeout(r,120));const b=document.getElementById("x").getBoundingClientRect();return [b.width,b.height]})()`
    const [w, h] = (await send("Runtime.evaluate", { expression: js, awaitPromise: true, returnByValue: true })).result.value
    const shot = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: w + 2 * pad, height: h + 2 * pad, scale: 1 } })
    writeFileSync(join(out, `${name}.png`), Buffer.from(shot.data, "base64"))
    console.log(name, w, h)
}
ws.close()
proc.kill()
