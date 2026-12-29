// The research layer (src/ResearchLayer.tsx) for the Co-Pilot, Lumi and Dentigo. Pip's is in pip-layer.mjs.
// Every line comes from what each project already records (research-copilot.mjs, research-lumi.mjs, research-projects.mjs,
// methods.mjs, briefs.mjs). None of these projects rated its evidence or recorded how many people were interviewed, so there are no
// confidence ratings or sample sizes here: the last column says what is still to find out.
// `analysis.path`: the section shows the project's own sensemaking path and worked example, moved here from Research methods.
const HEAD = ["Design decision", "Evidence", "Still to find out"]

export const copilotLayer = {
    glance: [
        { t: "Question", d: "How can a car notice a tired driver early, and help without nagging?" },
        { t: "Approach", d: "Secondary research: crash data, safety rules, human factors studies, 13 public driver posts and a competitive analysis." },
        { t: "Main finding", d: "Fatigue is spotted late, and alerts that nag get switched off.", key: true },
        { t: "Status", d: "An independent concept, with prototype walkthroughs of the screens. Simulator study planned." },
    ],
    analysis: { statement: "From driver posts and safety rules to five design moves.", path: true },
    evidence: {
        statement: "These are my interpretations of published research.",
        head: HEAD,
        rows: [
            { decision: "Show the driver's state early, at the edge of vision", evidence: "Drivers describe near-misses before any alert. In the Leeds Lightband study, light at the edge of vision sped up reactions with no extra mental effort.", open: "Whether drivers notice it without being distracted" },
            { decision: "Step up slowly, and keep the loudest cue rare", evidence: "In 3 of 6 cars tested, driver warnings were likely to be switched off.", open: "Whether graded cues get dismissed less often" },
            { decision: "Say what the car can and can't see", evidence: "Owners doubt the camera with sunglasses on, or a smudge on the lens.", open: "Whether admitting limits builds trust" },
            { decision: "Offer a rest stop, not only a warning", evidence: "Stopping is the fix drivers name in their posts.", open: "Whether drivers accept it more than a plain warning" },
            { decision: "Keep looks short and hands on the wheel", evidence: "US guidance: 2 s at most for one look, 12 s in total.", open: "Whether every cue stays within the limit on a real drive" },
        ],
    },
    limits: {
        title: "What this research can't show",
        points: [
            "I didn't interview drivers. Their words come from 13 public posts, which can't speak for all drivers.",
            "The numbers come from published studies and safety rules, not from my own measurements.",
            "The review of the first screens was heuristic, not a session with drivers.",
            "Nadia is a persona, and the times in her journey are illustrative.",
            "The co-pilot is a concept. How drivers respond to it is still an open question.",
        ],
    },
    planned: {
        tag: "Not run yet",
        statement: "What I expect, and how I'd find out.",
        intro: "A night-drive simulator with 8 to 12 drivers, to check two hypotheses.",
        groups: [
            { tools: [{ t: "One loud alert", icon: "bell" }, { t: "Graded cues", d: "stepping up slowly", icon: "steps" }], compare: [{ t: "Hypothesis 1", q: "Graded cues get dismissed less often" }] },
            { tools: [{ t: "A plain warning", icon: "warn" }, { t: "A rest-stop offer", d: "with one easy answer", icon: "stop" }], compare: [{ t: "Hypothesis 2", q: "The offer gets accepted more" }] },
        ],
        cards: [
            { t: "Eye tracking", d: "On every glance." },
            { t: "Shadow mode", d: "Logs when the co-pilot would have alerted." },
            { t: "Risks to watch", d: "False alarms add stress, a blocked camera must say so, and drivers must feel in control of their own data." },
        ],
        close: "These are hypotheses, not results.",
    },
}

export const lumiLayer = {
    deep: true,
    glance: [
        { t: "Question", d: "How can the people around a new mother notice her distress sooner?" },
        { t: "Approach", d: "Interviews with mothers, fathers and caregivers, conversations with doctors and psychiatrists, a literature review and a competitive analysis." },
        { t: "Main finding", d: "The problem isn't absence of support. It's absence of emotional understanding.", key: true },
        { t: "Status", d: "A design concept with a hi-fi prototype. Not clinically validated." },
    ],
    analysis: { statement: "From raw notes to one problem.", path: true },
    evidence: {
        statement: "These are my interpretations of the interviews and papers.",
        head: HEAD,
        rows: [
            { decision: "A check-in that takes a few taps, beside a private journal", evidence: "Mothers may recognise their symptoms and still not seek help. Fear of judgement came up in the interviews and the papers.", open: "Whether mothers would keep checking in" },
            { decision: "A pattern notice that points to people, not a condition", evidence: "Support often comes too late. Screening leaves the family out and has no follow-up.", open: "Whether the notice feels supportive, not alarming" },
            { decision: "A partner view: what can I do, what do I say", evidence: "Partners want to help but don't know how to talk about it, and screening overlooks them.", open: "Whether it changes how partners respond" },
            { decision: "A family guide to modern PPD", evidence: "Mental-health literacy is low in families, and suffering gets treated as normal.", open: "Whether older relatives would read it and trust it" },
        ],
    },
    limits: {
        title: "What this research can't show",
        points: [
            "I don't give interview counts here, so read the findings as patterns, not measurements.",
            "The personas and their quotes are research syntheses, not individual participants.",
            "The figures on how common it is come from published sources, not from my interviews.",
            "I compared existing habits and tools, not other postpartum apps.",
            "This was a 4-week concept with no clinical validation, and the guidance copy is illustrative.",
        ],
    },
    planned: {
        tag: "Not run yet",
        statement: "What I'd do next.",
        intro: "Test the check-ins and the pattern notice with mothers, under ethical oversight and with clinical input.",
        steps: [
            { t: "Clinical input", d: "Clinicians review the guidance copy and the pattern notice." },
            { t: "Ethical oversight", d: "Approval comes before anyone takes part." },
            { t: "Test with mothers", d: "Mothers try the check-ins and the pattern notice." },
        ],
        close: "Lumi doesn't diagnose, treat or replace professional care.",
    },
}

export const dentigoLayer = {
    glance: [
        { t: "Question", d: "How does a case move between clinic and lab, and where does it stall?" },
        { t: "Approach", d: "Interviews with dentists and lab technicians, surveys, desk research and a competitive analysis." },
        { t: "Main finding", d: "The problem is coordination across people, not one screen.", key: true },
        { t: "Status", d: "A platform concept with 9 hi-fi screens, not a launched product." },
    ],
    analysis: { statement: "From both sides of an order to one insight.", path: true },
    evidence: {
        statement: "These are my interpretations of the interviews, surveys and desk research.",
        head: HEAD,
        rows: [
            { decision: "Track a case like a parcel", evidence: "Status is chased by phone, and manual tracking causes delays and follow-ups.", open: "Whether it cuts follow-up calls" },
            { decision: "One chat thread per case", evidence: "When the main technician is away, the case stalls.", open: "Whether clinics and labs would leave WhatsApp for it" },
            { decision: "A guided order form", evidence: "Instructions arrive incomplete, so technicians call back and remakes follow.", open: "Whether orders arrive complete the first time" },
            { decision: "Lab profiles and side-by-side quotes", evidence: "Dentists asked for ratings, reviews and clear prices. New dentists have no network of technicians.", open: "Whether ratings change which lab they choose" },
            { decision: "Notes on the scan before approval", evidence: "Shade and fit are hard to share by text or phone.", open: "Whether it prevents remakes" },
        ],
    },
    limits: {
        title: "What this research can't show",
        points: [
            "I don't give interview or survey counts here, so read the findings as patterns, not measurements.",
            "Dr. Pooja and Ravi are composites built from the interviews.",
            "The competitive analysis compares ways of working, not named products.",
            "Labs, ratings, prices and orders in the screens are sample data.",
            "Fewer remakes and delays is the aim, not a result.",
        ],
    },
    planned: {
        tag: "Not run yet",
        statement: "What I'd do next.",
        intro: "Put the flows in front of real clinics and labs, and check the fit with how they work today.",
        steps: [
            { t: "Clinics", d: "Dentists place, track and review an order." },
            { t: "Labs", d: "Technicians read the same order and say what's missing." },
            { t: "Fit", d: "Compare both with how they work today." },
        ],
    },
}
