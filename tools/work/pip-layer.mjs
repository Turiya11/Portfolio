// Pip's research layer (src/ResearchLayer.tsx): what I asked, how I analysed it, what it supports, what it can't show, what's next.
// Every number, quote and reference comes from the working paper (30 December 2026) or the dissertation. The paper wins where they
// disagree. Pip has not been evaluated: never write that it was tested with users, validated or proven, and always write
// "Research manuscript in preparation".
export const pipLayer = {
    glance: [
        { t: "Question", d: "Where does a saved intention get lost, and what brings it back when a student can act on it?" },
        { t: "Approach", d: "An exploratory mixed-methods study: literature review, online survey, semi-structured interviews and a written recall experiment with debriefs." },
        { t: "Main finding", d: "The gap seems to be getting a thought back, more than storing it.", key: true },
        { t: "Status", d: "Two working prototypes. Research manuscript in preparation. Comparative study planned." },
    ],
    analysis: {
        statement: "From raw notes to seven themes.",
        steps: [
            { t: "Code", d: "I coded the two transcribed interviews line by line.", out: "13 codes" },
            { t: "Apply", d: "I used the same codebook on the experiment, the survey's open answers and 16 secondary sources." },
            { t: "Group", d: "I used affinity mapping to group the evidence.", out: "Seven provisional themes" },
            { t: "Compare", d: "I checked the sources against each other." },
        ],
        exampleTitle: "One code, followed through",
        example: [
            { label: "Evidence", text: "Both interviewees named a person as a dependable cue. 33 of 46 survey respondents chose someone mentioning it." },
            { label: "Code", text: "A person is the cue" },
            { label: "Theme", text: "Context can prompt recall" },
            { label: "Design decision", text: "A check-in instead of an alarm" },
        ],
        fold: {
            title: "All 13 codes and seven themes",
            codesLabel: "Codes",
            codes: ["Parallel load", "Fragmented systems", "Recording is not retrieval", "A person is the cue", "Check-in, not alarm", "Stakes decide attention", "Context blocks action", "Capture friction", "Clutter is encoded as tasks", "Gist survives, detail fades", "Visual anchors help", "Focus is a deliberate act", "Writing equals safety"],
            themesLabel: "Provisional themes",
            themes: ["A · Many parallel intentions", "B · Fragmented storage", "C · Capture does not guarantee retrieval", "D · Context can prompt recall", "E · Reminder fatigue and effort", "F · Fear of forgetting changes behaviour", "G · Dependable retrieval contexts"],
        },
    },
    evidence: {
        statement: "These are my interpretations. None has been tested.",
        head: ["Design decision", "Evidence", "Confidence"],
        rows: [
            { decision: "Treat the return of a thought as its own step", evidence: "43 of 46 say things slip at least sometimes; both interviews", confidence: "Moderate", level: 3 },
            { decision: "Prefer a check-in to an alarm", evidence: "33 of 46 chose a person, 8 an alarm; both interviews", confidence: "Moderate", level: 3 },
            { decision: "Show the gist first, details on request", evidence: "Experiment notes; Reyna & Brainerd (1995)", confidence: "Low to moderate", level: 2 },
            { decision: "Bring one thought forward, push the rest back", evidence: "Experiment notes; survey comments about long lists; mixed results in published studies", confidence: "Low to moderate", level: 2 },
            { decision: "Make choosing visible and keep the stopping point", evidence: "Both interviews; Altmann & Trafton (2004); Masicampo & Baumeister (2011)", confidence: "Low", level: 1 },
        ],
    },
    limits: {
        title: "What this research can't show",
        points: [
            "The survey was small, self-selected and self-reported. It recorded no demographics.",
            "I interviewed 18 design students. Two interviews were recorded, transcribed and coded. The rest informed the project, but I don't count them as coded evidence.",
            "The experiment had four people and always went from the busiest screen to the simplest, so it can't show that clutter weakens memory.",
            "I collected and coded everything myself, and I also designed Pip. There was no second coder.",
            "Pip hasn't been tested with users yet.",
        ],
        fold: {
            title: "More limits",
            points: [
                "The two transcribed interviewees also took part in the experiment, so those sources aren't fully independent.",
                "The survey asked whether things slip, not why, so it can't separate forgetting from putting off.",
            ],
        },
    },
    planned: {
        tag: "Not run yet",
        statement: "Next, I'd find out whether it works.",
        intro: "First, a usability test with 3 to 5 design students. Then a within-subjects study: 36 students each use all three tools, in a balanced order.",
        groups: [
            {
                tools: [
                    { k: "A", t: "Notes list", icon: "list" },
                    { k: "B", t: "Flat view", d: "one thought at a time", icon: "one" },
                    { k: "C", t: "Pip Focus Mode", d: "in the headset", icon: "ring" },
                ],
                compare: [
                    { t: "A vs B", q: "Does seeing one thought help?" },
                    { t: "B vs C", q: "What does the headset add?" },
                ],
            },
        ],
        cards: [
            { t: "Main measure", d: "How many of six intentions people carry out when the matching cue appears." },
            { t: "Secondary", d: "Workload (NASA-TLX) and usability (SUS)." },
            { t: "Still to build", d: "Timed return in the headset, and thoughts that pass between phone and headset." },
        ],
        gate: "Nobody is recruited until the university ethics committee approves it.",
        close: "If the flat view does just as well, the headset may not be needed. That would still be a useful result.",
    },
    built: { t: "How it was built:", d: "I designed the interaction and behaviour and tested the builds in the headset myself. AI coding assistants, including Claude, generated prototype code." },
    // copied from the working paper's reference list; only the studies named on the page
    references: [
        { text: "Altmann, E. M., & Trafton, J. G. (2004). Task interruption: Resumption lag and the role of cues. In Proceedings of the Annual Meeting of the Cognitive Science Society (Vol. 26).", doi: "https://escholarship.org/uc/item/18b4r661" },
        { text: "Brooke, J. (1996). SUS: A “quick and dirty” usability scale. In P. W. Jordan, B. Thomas, B. A. Weerdmeester, & I. L. McClelland (Eds.), Usability evaluation in industry (pp. 189–194). Taylor & Francis." },
        { text: "Gilbert, S. J. (2015). Strategic offloading of delayed intentions into the external environment. Quarterly Journal of Experimental Psychology, 68(5), 971–992.", doi: "https://doi.org/10.1080/17470218.2014.972963" },
        { text: "Gilbert, S. J., Boldt, A., Sachdeva, C., Scarampi, C., & Tsai, P.-C. (2023). Outsourcing memory to external tools: A review of 'intention offloading'. Psychonomic Bulletin & Review, 30(1), 60–76.", doi: "https://doi.org/10.3758/s13423-022-02139-4" },
        { text: "Hart, S. G., & Staveland, L. E. (1988). Development of NASA-TLX (Task Load Index): Results of empirical and theoretical research. In P. A. Hancock & N. Meshkati (Eds.), Human mental workload (pp. 139–183). North-Holland.", doi: "https://doi.org/10.1016/S0166-4115(08)62386-9" },
        { text: "Masicampo, E. J., & Baumeister, R. F. (2011). Consider it done! Plan making can eliminate the cognitive effects of unfulfilled goals. Journal of Personality and Social Psychology, 101(4), 667–683.", doi: "https://doi.org/10.1037/a0024192" },
        { text: "Reyna, V. F., & Brainerd, C. J. (1995). Fuzzy-trace theory: An interim synthesis. Learning and Individual Differences, 7(1), 1–75.", doi: "https://doi.org/10.1016/1041-6080(95)90031-4" },
        { text: "Risko, E. F., & Gilbert, S. J. (2016). Cognitive offloading. Trends in Cognitive Sciences, 20(9), 676–688.", doi: "https://doi.org/10.1016/j.tics.2016.07.002" },
        { text: "Terry, W. S. (1988). Everyday forgetting: Data from a diary study. Psychological Reports, 62(1), 299–303.", doi: "https://doi.org/10.2466/pr0.1988.62.1.299" },
    ],
}
