// Doodleverse: page content, from the project's UX case study (Doodleverse.pdf, 13 pages) and its project documentation.
// The deck has secondary research only. The child-development and VR-safety rows below are published sources added for this page,
// and the persona is a composite of the deck's target user, so nothing here claims interviews or testing with children.
const img = (n) => `../../assets/images/doodleverse/${n}`
const clip = (id, label) => ({ src: `../../assets/video/work/${id}.mp4`, poster: `../../assets/video/work/${id}.jpg`, label })

const aarav = {
    name: "Aarav",
    role: "The curious first-timer",
    face: { skin: "#c98c62", hair: "short", hairColor: "#20160f", bg: "#a9d8ea", top: "#f6c36b", hoodie: true },
    meta: "12 · first time in a headset · draws in short bursts at the kitchen table, with a parent nearby",
    traits: ["Curious", "Creative", "New to headsets", "Plays in short bursts"],
    goals: ["Make something that surprises them", "Start playing without reading a manual", "Show a parent what they made"],
    columns: [
        { t: "Frustrations", items: ["Controllers and buttons to learn", "==Drawings that look “wrong”==", "Flat drawings that do nothing"] },
        { t: "Behaviours", items: ["Looks around more than at targets", "Skips long text", "Tries things with their hands first"] },
        { t: "Needs", items: ["Point, touch and grab", "==An instant, magical result==", "A way to start again with no penalty"] },
    ],
}

const folders = [
    {
        title: "Primary & secondary research data",
        hint: "Child development, XR and VR safety",
        blocks: [
            {
                h: "Where the research came from",
                cards: [
                    { t: "From the project deck", items: ["Radu (2016), Georgia Tech: how children use handheld AR", "Mixed News: “At what age is VR safe for children?”", "Meta Quest age policy"] },
                    { t: "How children draw and stay motivated", items: ["Lowenfeld & Brittain: stages of artistic development", "Ryan & Deci (2000): self-determination theory"] },
                    { t: "Children and VR", items: ["Common Sense Media & Stanford VHIL (2018): Virtual Reality 101", "Stanford VHIL & Sesame Workshop (2017): characters in VR", "Meta Quest health and safety guidance"] },
                ],
            },
            {
                h: "What each source says, and what I did with it",
                table: {
                    head: ["Source", "Finding", "What I did"],
                    rows: [
                        ["Radu, 2016 · Georgia Tech", "Children's AR selection skills shift around age 7; speed and posture change with age", "One big, forgiving touch target per step"],
                        ["Meta age policy · via Mixed News", "Minimum age 10, with parent-managed accounts for ages 10 to 12", "Aimed at 12+, with a parent present"],
                        ["Mixed News · expert guidance", "No long-term studies on VR and children's developing vision; use it in moderation, with time limits", "Short play bursts, single-player, no forced walking"],
                        ["Lowenfeld & Brittain", "Around ages 11 to 14, children judge drawings by how realistic they look and grow self-critical; ==many decide they can't draw==", "No fail state: ==any doodle comes alive, however it looks=="],
                        ["Ryan & Deci, 2000", "Motivation lasts when people feel ==autonomy, competence and relatedness==", "Free drawing, an instant result, and a character to play with"],
                        ["Common Sense Media & Stanford, 2018", "VR can provoke responses similar to real experiences; the report suggests time limits and a safe space to play", "Passthrough keeps the real room in view, and the board sits at table height"],
                        ["Stanford VHIL & Sesame Workshop, 2017", "Characters in VR can influence young children more than characters on TV or a computer", "A friendly character that follows, fetches and never scolds"],
                        ["Meta health and safety", "New users should take a break at least every 30 minutes; parents should limit children's time", "==The whole loop takes about 2.5 minutes=="],
                    ],
                },
            },
        ],
    },
    {
        title: "User pain points",
        hint: "Fiddly, flat, and scary to get wrong",
        blocks: [
            {
                h: "Three pain points, three needs",
                table: {
                    head: ["Pain point", "Need", "Design response"],
                    rows: [
                        ["Controllers and buttons are hard for young kids", "Natural gestures: point, touch, grab", "==Bare-hand touch and pinch=="],
                        ["Flat drawings give no payoff or surprise", "An instant, magical result when drawing ends", "==The drawing wakes up as a 3D character==, then a portal opens"],
                        ["Fear of getting it wrong stops kids trying", "Make drawing more fun", "Free drawing, an eraser and a one-touch reset"],
                    ],
                },
            },
            {
                h: "Who they are, and where they play",
                cards: [
                    { t: "Children aged 12+ (and adults too)", items: ["Curious and creative", "New to headsets", "Play in short bursts"] },
                    { t: "Room-scale mixed reality", items: ["At home, seated at a table to draw", "Standing to play", "Passthrough keeps the real room visible"] },
                ],
            },
        ],
    },
    {
        title: "Key insights",
        hint: "Three principles",
        blocks: [
            { quote: "How might we turn the familiar act of drawing into an immersive experience where children can ==create, meet and physically interact with their own 3D creations==?" },
            {
                h: "Three principles",
                cards: [
                    { t: "Bare-hand input", items: ["==No controllers to learn==", "Touch, pinch and grab"] },
                    { t: "Instant magic", items: ["The drawing becomes 3D the moment it's finished", "Then the room becomes a meadow"] },
                    { t: "No fail state", items: ["Free drawing and an easy reset", "==Any doodle comes alive=="] },
                ],
            },
            {
                h: "Decisions, and why",
                table: {
                    head: ["Decision", "Because"],
                    rows: [
                        ["Bare hands, not controllers or gaze", "Controllers mean buttons to learn and hold; kids look around rather than at targets"],
                        ["Pointing only for the exit", "It's far and deliberate, so it's hard to hit by accident"],
                        ["Two-hand pinch to lift the character", "It feels like holding a pet"],
                        ["Release speed becomes the throw; hands together to catch", "Throwing and catching the way you already do"],
                        ["A ring on the board that shrinks as the finger gets close", "A virtual surface gives no touch feedback"],
                        ["Short coaching pills at the moment of action", "Nine steps to read before the fun starts, and ==young children skip text=="],
                        ["Canvas at table height, tilted toward the child", "Arm fatigue and neck strain"],
                    ],
                },
            },
        ],
    },
    {
        title: "Competitive analysis",
        hint: "A screen, a VR paint app, Doodleverse",
        blocks: [
            { p: "Where a child's drawing usually lives, and what it turns into." },
            {
                table: {
                    head: ["", "Drawing on a 2D screen", "VR painting apps", "Doodleverse"],
                    rows: [
                        ["Canvas", "Thumbnail-sized and flat", "Strokes in the space around you", "Life-size, the whole room"],
                        ["What the drawing becomes", "Stays a flat drawing", "3D strokes you walk around", "A 3D companion to meet and play with"],
                        ["Input", "Mouse, tap or controller", "Hand controllers and menus", "Bare hands: touch, pinch, grab"],
                        ["Made for", "Drawing", "Making art", "Children 12+, in short bursts of play"],
                    ],
                },
            },
            { note: "The screen and Doodleverse columns come from the project deck. The VR painting column is a general comparison, not a feature audit." },
        ],
    },
    {
        title: "System mapping",
        hint: "States, space and the people around",
        blocks: [
            { p: "Everything runs in one WebXR session on Meta Quest 3, so ==the child never waits for a loading screen between steps==." },
            {
                image: {
                    src: img("system.svg"),
                    alt: "System map of Doodleverse: the child and parent on one side, the Meta Quest 3 headset and the real room on the other, the play loop of drawing, awakening, portal and world in the middle, and the web, the rules and the research underneath",
                    caption: "Who and what the play loop depends on",
                },
            },
            {
                h: "Four states in one loop",
                table: {
                    head: ["State", "What happens", "What the child does"],
                    rows: [
                        ["Drawing", "A board, a crayon tray, an eraser and a wand", "Touches the board to draw; taps or pinches a crayon"],
                        ["Awakening", "The strokes become a 2.5D character, with a sparkle burst", "Pinches the wand and waves it in a circle"],
                        ["Portal", "A sky and a meadow grow over the real room", "Watches"],
                        ["World", "A ball, a basket and the character", "Throws, catches and carries; points at the diamond to draw again"],
                    ],
                },
            },
            {
                h: "The space around the child",
                cards: [
                    { t: "The board", items: ["0.8 × 0.5 m, leaned back 30°", "0.5 m ahead and 0.3 m below the eyes"] },
                    { t: "Around it", items: ["Crayon tray along the bottom edge", "Status pill above, Exit at the top right", "A How to Draw card on the left"] },
                    { t: "After the portal", items: ["Basket and ball on the floor to the right", "A red exit diamond, high and out of the way", "A How to Play card on the left"] },
                ],
            },
            {
                h: "The people around the play",
                cards: [
                    { t: "The child", items: ["Draws, wakes the drawing and plays"] },
                    { t: "A parent", items: ["Nearby; manages the account up to age 12", "Sets the time limit"] },
                    { t: "The room", items: ["Stays visible through passthrough while drawing", "No walking needed to play"] },
                ],
            },
            {
                h: "Causal loops",
                loops: [
                    { name: "Fear of getting it wrong", note: "Worry about a bad drawing means fewer tries, and fewer tries keep the worry alive.", vars: [{ t: "Fear of a wrong drawing" }, { t: "Hesitation" }, { t: "Attempts" }, { t: "Confidence" }], signs: ["+", "-", "+", "-"] },
                    { name: "The magic pays off", note: "Every drawing wakes up, so delight turns into wanting to draw again.", vars: [{ t: "Drawing comes alive", lever: true }, { t: "Delight" }, { t: "Wanting to draw again" }, { t: "Drawings made" }], signs: ["+", "+", "+", "+"], lever: "Doodleverse steps in" },
                    { name: "Short cues, on time", note: "A coaching pill at the moment of action clears confusion without a manual.", vars: [{ t: "Confusion" }, { t: "Coaching pill at the action", lever: true }, { t: "Knowing what to do next" }], signs: ["+", "+", "-"], lever: "Doodleverse steps in" },
                ],
            },
        ],
    },
    {
        title: "User persona",
        hint: "Aarav, 12",
        blocks: [{ persona: aarav }, { note: "A composite built from the deck's target user and the secondary research, not a real participant." }],
    },
]

// No emotions were recorded, so the journey is a plain route through the five steps of the deck's user flow.
const ecosystem = {
    statement: "One loop, five steps: where a child could get stuck, and what catches them.",
    hubLabel: "Doodleverse",
    personas: [
        {
            role: "Aarav, 12",
            mark: "A",
            face: aarav.face,
            tagline: "New to headsets, curious, plays in short bursts.",
            wants: "To make something that surprises them.",
            stuck: "Buttons to learn, long instructions, and drawings that look wrong.",
            phases: [
                { name: "Enter", does: "Taps Enter, and a board appears.", pain: "New to headsets", hub: "The board at table height, tilted toward them" },
                { name: "Create", does: "Picks a crayon and draws with a fingertip.", pain: "Fear of getting it wrong", hub: "Free drawing, an eraser and a hover ring" },
                { name: "Awaken", does: "Pinches the wand and waves it in a circle.", pain: "Flat drawings give no payoff", hub: "The drawing wakes up as a 3D friend" },
                { name: "Play", does: "Throws the ball; the friend fetches it.", pain: "Controllers and buttons are hard", hub: "Bare-hand pinch, throw and catch" },
                { name: "Reset", does: "Points at the diamond and draws again.", pain: "Nine steps to read before the fun", hub: "Pills at the moment of action, and a one-touch reset" },
            ],
        },
    ],
}

export const doodleverse = {
    title: "Doodleverse",
    meta: "Spatial UX · VR and mixed reality · 2026 · Academic project",
    headline: "Draw something, wave a wand, and play with what you drew.",
    accent: "rgb(206, 64, 52)",
    ratio: 16 / 9,
    hero: { ...clip("dv-hero", "Waving the wand: the apple drawing wakes up, the room turns into a meadow, and the ball appears"), title: "A VR experience!" },
    brief: {
        team: "Individual project",
        duration: "1 week",
        context: "An academic WebXR project for Meta Quest 3: children aged 12 and up draw with their fingertips, then play with what they drew.",
        background: "On a screen, a child's drawing stays small and flat, and the fear of getting it wrong stops many from trying at all.",
        impact: [
            { n: "0", l: "controllers: bare hands only" },
            { n: "5", l: "steps in one loop: enter, create, awaken, play, reset" },
            { n: "2.5", l: "minutes for the whole loop, end to end" },
        ],
        impactNote: "Tested in the headset: the full loop runs end to end, and bare-hand pinch, throw and catch all work with no controllers.",
    },
    research: { statement: "First, I looked at how children aged 12 and up draw, and what VR asks of them.", folders },
    understanding: {
        quote: "Around twelve, children start judging their drawings by how real they look, and a flat drawing gives nothing back for the effort.",
        method: "Secondary research on how children use XR and how they draw, plus published studies on child development and VR safety.",
        stickiesTitle: "From the research wall",
        stickies: [
            { label: "Pain points", notes: ["Controllers and buttons are hard for young kids", "Flat drawings give no payoff or surprise", "Fear of getting it wrong stops kids trying"] },
            { label: "Needs", notes: ["Natural gestures: point, touch, grab", "An instant, magical result when drawing ends", "Make the drawing process more fun"] },
            { label: "Drawing at 12+", notes: ["Around 11 to 14, drawings get judged by how realistic they look (Lowenfeld)", "Many decide drawing is a skill they don't have", "Motivation lasts when kids feel free, capable and connected (Ryan & Deci)"] },
            { label: "Kids and VR", notes: ["Meta's minimum age is 10, with parent-managed accounts to 12", "No long-term studies on VR and children's vision", "VR can feel like a real experience (Common Sense & Stanford)", "New users: a break at least every 30 minutes (Meta)"] },
        ],
    },
    ecosystem,
    story: {
        did: "So I built a loop a child can run without a manual: draw, wake it up, play, and start again.",
        process: "The work behind the loop.",
        reflection: "Next, I'd watch real kids play.",
    },
    why: {
        title: "Why VR, not a screen",
        statement: "On a screen, a drawing stays the size of a thumbnail. In the headset, it gets the whole room.",
        points: [
            { label: "A bigger canvas", text: "Life-size, using the room around you, instead of a small, flat canvas." },
            { label: "A drawing you can meet", text: "The drawing becomes a 3D companion to play with, instead of staying a picture." },
            { label: "Hands, not controllers", text: "Touch, pinch and grab with bare hands, instead of a mouse, a tap or a controller to learn." },
        ],
    },
    didNote: "Recorded on Meta Quest 3, in the headset browser. The black around the board is the real room: headset recordings don't capture passthrough.",
    did: [
        { lead: "You step in, and a board appears:", text: "at table height, tilted toward you, with a tray of chunky crayons.", clips: [clip("dv-enter", "Entering Doodleverse: the drawing board and crayon tray appear")] },
        { lead: "You draw with a fingertip:", text: "pick a crayon, touch the board, and draw like on paper.", clips: [clip("dv-draw", "Picking crayons and drawing an apple face with a fingertip")] },
        { lead: "Then the magic:", text: "pinch the wand, wave it in a circle, and the drawing wakes up.", clips: [clip("dv-awaken", "Waving the wand: the drawing wakes up and the portal opens")] },
        { lead: "The room becomes a meadow:", text: "throw the ball, and your doodle fetches it.", clips: [clip("dv-play", "Playing fetch with the doodle in the meadow")] },
        { lead: "There's no wrong drawing:", text: "rub it out with the eraser and start something new.", clips: [clip("dv-reset", "Erasing the drawing and starting again")] },
    ],
    process: [
        { label: "Design process", image: img("slide-05.jpg") },
        { label: "Core user flow", image: img("slide-06.jpg") },
        { label: "Input and trigger mechanics", image: img("slide-07.jpg") },
    ],
    reflection: [
        { label: "Test with children", text: "Five or more children aged 12+, with a parent present, watching where they hesitate: the first touch, the wand circle, two-hand pickup and the exit." },
        { label: "Comfort", text: "Measure session length and arm fatigue, and add a gentle break reminder in line with Meta's guidance." },
        { label: "Access", text: "A one-handed way to carry and catch, and a visual cue for every sound." },
    ],
}
