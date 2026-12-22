// Sections nobody is looking at rest.
// 1. Just off screen (.is-away): their looping animations hold still. The page has some seventy (wings, clouds, swaying
//    flowers, little shakes), and left alone they all run all the time.
// 2. Well off screen (.is-far): they aren't drawn at all. Safari re-plans every layer on the page at each scroll step, so
//    the hero and the garden were slowing down the archive. Keyboard, links and find-in-page still reach them.
// The styles are in css/styles.css. Everything is back well before it scrolls in.
const parts = [...document.querySelectorAll("#brain, #journey, #work, #about, #garden")]

const near = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle("is-away", !e.isIntersecting)), { rootMargin: "240px 0px" })
parts.forEach((el) => near.observe(el))

if (CSS.supports("content-visibility", "auto") && CSS.supports("contain-intrinsic-block-size", "1px")) {
    // an undrawn section has no height of its own, so it keeps the one it had and the page never jumps
    const leave = (el) => {
        if (el.classList.contains("is-far")) return
        const s = getComputedStyle(el)
        const edges = ["paddingTop", "paddingBottom", "borderTopWidth", "borderBottomWidth"].reduce((sum, k) => sum + parseFloat(s[k]), 0)
        el.style.containIntrinsicBlockSize = `${el.getBoundingClientRect().height - edges}px`
        el.classList.add("is-far")
    }
    const back = (el) => el.classList.remove("is-far")
    const far = new IntersectionObserver((entries) => entries.forEach((e) => (e.isIntersecting ? back(e.target) : leave(e.target))), { rootMargin: "90% 0px" })
    const start = () => parts.forEach((el) => far.observe(el))
    const stop = () => {
        far.disconnect()
        parts.forEach(back)
    }
    // not before the page has its final heights
    const settled = Promise.all([document.fonts.ready, document.readyState === "complete" || new Promise((r) => addEventListener("load", r, { once: true }))])
    let timer = 0
    settled.then(() => (timer = setTimeout(start, 2500)))
    // a new width means new heights: draw everything, then rest again
    let width = innerWidth
    addEventListener("resize", () => {
        if (innerWidth === width) return
        width = innerWidth
        stop()
        clearTimeout(timer)
        timer = setTimeout(start, 600)
    })
    addEventListener("beforeprint", stop)
}
