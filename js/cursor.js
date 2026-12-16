// Dot cursor, on every page: a small violet dot replaces the arrow. Over text it swells into a lens that shows
// what's beneath in negative (an x-ray): two stacked discs, one inverts (difference, white), the other tints it
// violet (screen), so paper reads violet and dark text reads near-white inside it. Over links, buttons and fields
// the dot steps aside and the normal cursor comes back (the hand, grab or text caret each element asks for).
// It carries its own styles so a page only needs <script src=".../js/cursor.js" type="module">.
// Mouse / trackpad only — touch screens keep the normal behaviour.
if (matchMedia("(pointer: fine)").matches) {
    const style = document.createElement("style")
    style.textContent = `
html.has-dot-cursor:not(.dot-native), html.has-dot-cursor:not(.dot-native) *,
html.has-dot-cursor:not(.dot-native) ::backdrop { cursor: none !important; }
.dot-cursor {
    --size: 8px;
    position: fixed; left: 0; top: 0; z-index: 2147483647;
    width: var(--size); height: var(--size);
    margin: calc(var(--size) / -2) 0 0 calc(var(--size) / -2);
    border-radius: 50%;
    pointer-events: none;
    opacity: 0;
    scale: var(--press, 1);
    transition: opacity .2s ease, width .35s cubic-bezier(.3,1.3,.5,1), height .35s cubic-bezier(.3,1.3,.5,1),
        margin .35s cubic-bezier(.3,1.3,.5,1), scale .15s ease;
}
.dot-cursor.is-on { opacity: 1; }
.dot-cursor.is-native { opacity: 0; transition: opacity .1s ease; }
.dot-cursor.is-text { --size: 40px; }
.dot-cursor.is-down { --press: .8; }
.dot-cursor__invert { background: #fff; mix-blend-mode: difference; }
.dot-cursor__tint { background: rgb(139, 108, 240); mix-blend-mode: screen; }
@media (prefers-reduced-motion: reduce) { .dot-cursor { transition: opacity .2s ease; } }
`
    document.head.append(style)

    // two separate top-level discs: inside a shared fixed wrapper they'd only blend with each other, not the page
    const discs = ["dot-cursor__invert", "dot-cursor__tint"].map((name) => {
        const d = document.createElement("div")
        d.className = `dot-cursor ${name}`
        d.setAttribute("aria-hidden", "true")
        document.body.append(d)
        return d
    })
    // a modal <dialog> (the research folders) is drawn in the browser's top layer, above every z-index, so while
    // one is open the discs move inside it and come back to <body> when it closes. (They aren't top-layer popovers
    // themselves: Safari doesn't blend top-layer elements with the page, which broke the x-ray there.)
    const home = () => {
        const modal = document.querySelector("dialog:modal")
        const parent = modal || document.body
        if (discs[0].parentNode !== parent) parent.append(...discs)
    }
    new MutationObserver((changes) => {
        if (changes.some((c) => c.target.localName === "dialog")) requestAnimationFrame(home)
    }).observe(document.body, { subtree: true, attributeFilter: ["open"] })
    const set = (state, on) => discs.forEach((d) => d.classList.toggle(state, on))
    const root = document.documentElement
    root.classList.add("has-dot-cursor")

    const NATIVE = "a, button, [role=button], [role=slider], [role=tab], summary, label, [onclick], input, textarea, select, [contenteditable]"
    // the element the pointer is on holds words itself (not just other elements)
    const holdsText = (el) => {
        for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) return true
        return false
    }

    let x = -100, y = -100, queued = false
    const place = () => {
        queued = false
        for (const d of discs) d.style.translate = `${x}px ${y}px`
    }

    addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return
        x = e.clientX
        y = e.clientY
        if (!queued) (queued = true), requestAnimationFrame(place)

        const t = e.target instanceof Element ? e.target : null
        const native = !!t?.closest(NATIVE)
        // flipping the page-wide class restyles everything, so only touch it when it actually changes
        if (root.classList.contains("dot-native") !== native) root.classList.toggle("dot-native", native)
        set("is-on", true)
        set("is-native", native)
        set("is-text", !native && !!t && holdsText(t))
    })
    addEventListener("pointerdown", () => set("is-down", true))
    addEventListener("pointerup", () => set("is-down", false))
    document.documentElement.addEventListener("pointerleave", () => set("is-on", false))
}
