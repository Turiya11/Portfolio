# Turiya Joshi — Portfolio

Hand-built portfolio site 

```
index.html          the page
css/styles.css      all styles
js/brain.js         hero: the stickies (their words are at the top of the file, work = the ones under the question, hello = the ones over it, parked: true = kept but not shown; styles in css/brain.css)
js/pixel-me.js      hero: me in pixels, drawn square by square, and what I do when someone points at me (parts: assets/images/turiya-parts.webp)
js/pixels.js        the quiet pixels everywhere else: between sections, over the garden, on project pictures, case-study skies
js/liquid.js        liquid glass that bends what's behind it (Chromium; frosted glass elsewhere)
js/rest.js          rests sections that are off screen (loops pause; far ones are not drawn)
js/hero.js          the original hero, kept: window, sky by time of day, time bar.
                    Preview it with ?hero=window; to bring it back, set data-hero="window" on <main> in index.html
js/butterflies.js   the glowing dots with a card, and the hoverable butterflies they stand in for (port of the Framer ButterflyHero)
js/pixel-butterfly.js  the pixel butterflies on the timeline and in About
js/pixel-cloud.js   the timeline's pixel clouds
js/journey.js       "My design journey" horizontal timeline
js/about.js         "The archive": hello, what do I think (its notes are in js/thoughts.js), what I can do for you, gallery wall (record player and things I like parked)
js/team.js          the jigsaw in the archive's "team" folder; it flips over to me behind my MacBook, with glass cards coming out of it (content at the top)
js/garden.js        the garden footer (port of the Framer GardenFooter)
js/notes.js         sends visitors' notes (garden form, brainboard stickies) to the private Google Sheet
js/eyes.js          googly-eyes cursor
work/<project>/     case-study pages (built, see below)
assets/images/      illustration, cloud and star images
tools/              dev-only helpers (asset builder, screenshot script)
```

Run locally: `python3 -m http.server 4175` in this folder, then open http://localhost:4175.

Case-study pages (`work/lumi`, `work/dentigo`, `work/encora`, `work/pip`) share one layout,
`tools/work/src/CaseStudy.tsx`, and their words live in `tools/work/briefs.mjs`.
After changing either: `cd tools/work && npm install && npm run build`.
`work/3tflow` is a static page, parked under NDA. The older page components in `tools/work/src/` are no longer built.

Every screen on those pages is a video in `assets/video/work/`. Lumi, Dentigo and KG Hub are walkthroughs of the real
screens with a scripted pointer: the steps are in `tools/work/video/scenes.mjs`, the screens in `tools/work/video/shots/`
and `assets/images/`. With the site running on :4175, `cd tools/work/video && node render.mjs` renders all of them,
and `node render.mjs lm-mood` renders one. Pip's clips are trimmed from the real prototype recordings with `clip.swift`.
Both tools need Chrome and macOS (they encode through AVFoundation, no ffmpeg).

