export const email = "artchel06studios@yahoo.com"
export const resume = "Art%20S.%20Zolina%20III-Resume.pdf"
export const studio = "https://tumaogames.com"
export const github = "https://github.com/tumaogames"
export const mail = (topic: string) => "mailto:" + email + "?subject=" + encodeURIComponent(topic)
export type Page = "index" | "play" | "single" | "confetti-flip-privacy" | "pigorcbusters-privacy"
export const art = (id: string) => "portfolio-assets/art/" + id + ".webp"

export const games = [
  {
    slug: "salpokar",
    title: "Salpokar",
    genre: "Physics arena",
    multi: true,
    intro: "A competitive multiplayer arena with responsive action and distinctive visual design.",
    focus: "Multiplayer experience",
    notes:
      "Built a fast-reading physics arena where collision timing, knockback clarity, and quick rematch loops keep multiplayer rounds tense from start to finish.",
    highlights: [
      "Tuned impact feedback, arena sightlines, and pacing for readable multi-player clashes",
      "Designed smooth match flow from lobby entry through round reset",
    ],
    capabilities: ["Arena gameplay", "Real-time multiplayer", "Physics design"],
  },
  {
    slug: "diwatalyro",
    title: "Diwatalyro",
    genre: "Puzzle RPG",
    multi: false,
    intro: "A puzzle role-playing adventure inspired by Filipino folklore.",
    focus: "Puzzle design",
    notes:
      "Combined tactical puzzle combat with original art and lore inspired by Filipino folklore, balancing approachable early stages with deeper encounter synergies.",
    highlights: [
      "Crafted escalating encounter rules that reward deliberate combo planning",
      "Unified character art, board telegraphing, and combat pacing for desktop and mobile play",
    ],
    capabilities: ["Puzzle design", "Combat mechanics", "Browser gaming"],
  },
  {
    slug: "bobzelo",
    title: "Bobzelo",
    genre: "Bumper arena",
    multi: true,
    intro: "A fast-paced competitive bumper arena built around punchy knockouts and playful momentum.",
    focus: "Competitive gameplay",
    notes:
      "Developed an approachable bumper arena where snappy acceleration, clear ring boundaries, and expressive reactions make every collision immediately legible.",
    highlights: [
      "Balanced momentum curves and ring-out recovery to reward positioning and timing",
      "Streamlined match entry and hit feedback for quick competitive sessions",
    ],
    capabilities: ["Multiplayer gameplay", "Competitive arenas", "Browser gaming"],
  },
  {
    slug: "echofront",
    title: "Echofront",
    genre: "3D adventure",
    multi: true,
    intro: "A stylized 3D multiplayer adventure set in a fantasy world.",
    focus: "World building",
    notes:
      "Translated architectural composition and spatial landmarks into an inviting 3D multiplayer world with readable navigation and expressive player avatars.",
    highlights: [
      "Shaped cohesive open spaces with clear visual landmarks for effortless orientation",
      "Created modular avatar customization and shared social exploration",
    ],
    capabilities: ["3D modeling", "World building", "Avatar customization"],
  },
  {
    slug: "pig-orc-busters",
    title: "PigOrcBusters",
    genre: "Arcade shooter",
    multi: false,
    intro: "An arcade action game designed for quick, replayable sessions.",
    focus: "Arcade progression",
    notes:
      "Adapted an original arcade shooter for instant browser play, tightening wave escalation, target feedback, and quick retry loops for replayable high-score runs.",
    highlights: [
      "Refined wave pacing and enemy silhouettes for fast threat prioritization",
      "Tuned aiming responsiveness and progression milestones for bite-sized sessions",
    ],
    capabilities: ["Arcade gameplay", "Progression design", "Browser gaming"],
  },
  {
    slug: "muogalyth",
    title: "Muogalyth",
    genre: "Tower defense",
    multi: false,
    intro: "A strategic tower defense game set in a fantasy world.",
    focus: "Level design",
    notes:
      "Designed modular tower-defense stages where choke points, upgrade paths, and clear enemy lanes encourage varied tactics rather than a single solved layout.",
    highlights: [
      "Authored multi-path maps with readable range telegraphing and wave cadence",
      "Balanced economy pacing and difficulty curves across escalating stages",
    ],
    capabilities: ["Level design", "Strategy gameplay", "Progression design"],
  },
]
export type Game = (typeof games)[number]

export const history = [
  [
    "Current",
    "Independent Game & Web Developer",
    "Tumaogames",
    "I develop six original browser games and their player-facing platform. My work spans gameplay, multiplayer experiences, 3D design, responsive web interfaces, and player journeys.",
  ],
  [
    "Jan 2026 – Present",
    "Game Developer",
    "SWW",
    "Developing digital card-game experiences and player-facing gameplay features.",
  ],
  [
    "Apr – Oct 2025",
    "Game Developer",
    "HPL Game Design Corporation",
    "Built and optimized Unity gameplay systems. Worked with designers and artists to bring those systems to multiple platforms.",
  ],
  [
    "Nov 2023 – Sep 2024",
    "Senior Game Developer",
    "POGO",
    "Took casual and slot games from concept to release in Unity and HTML5. Tuned rendering performance and the asset pipeline.",
  ],
  [
    "Sep 2022 – Apr 2023",
    "Game Development Instructor",
    "ICARMO",
    "Taught game design and programming through workshops and mentored students as they built their own games.",
  ],
  [
    "May – Aug 2022",
    "Web Developer",
    "Playasia",
    "Built responsive features and maintained front-end performance for a high-traffic storefront.",
  ],
  [
    "Mar – Apr 2022",
    "Web Developer",
    "NTEK",
    "Developed responsive websites and reusable interface components with the design team.",
  ],
  [
    "Aug – Nov 2021",
    "Unity Lead Developer",
    "Fantom",
    "Led a Unity team and improved development workflows and code quality.",
  ],
]

// Exact original CV dates and role labels; the main timeline remains curated.
export const cvPreviousHistory = [
  ["Apr 29 – Oct 13, 2025", "Mid Game Developer", "HPL Game Design Corporation"],
  ["Nov 22, 2023 – Sep 30, 2024", "Senior Game Developer", "POGO"],
  ["Sep 8, 2022 – Apr 12, 2023", "Game Development Instructor", "ICARMO"],
  ["May 1 – Aug 31, 2022", "Web Developer", "Playasia"],
  ["Mar 22 – Apr 5, 2022", "Web Developer", "Ntek Solutions"],
  ["Dec 20, 2021 – Mar 5, 2022", "Unity Developer", "xCorgi"],
  ["Aug 1 – Nov 30, 2021", "Unity Lead Developer", "Fantom"],
  ["Jun 9 – Jul 9, 2021", "Unity Developer", "Spring Valley Tech."],
  ["Jan 2019 – 2020", "Game Developer", "Reivos"],
  ["Feb 2013 – 2019", "Web / Game Developer & 3D Modeler", "Freelancer.com"],
  ["Feb 2011 – 2012", "Computer Graphic Artist", "Sampaguita Garden Resorts"],
] as const
export const cvCredential = "https://www.credly.com/badges/31a5fc25-bd0c-461e-bd51-7b2b79f47ac6/linked_in_profile"

export type WorkFit = "cover" | "top" | "matte"
export type Work = {
  title: string
  group: string
  image: string
  full: string
  href?: string
  fit?: WorkFit
}
function project(
  id: number,
  title: string,
  group = "Games",
  href?: string,
  fit: WorkFit = "cover",
): Work {
  return { title, group, image: art("work-" + id), full: "images/project-" + id + ".png", href, fit }
}
// Curated order: full-bleed architectural & character renders lead, followed by wide-padded scenes and studio studies.
const renders: [number, string, WorkFit][] = [
  [33, "Aquarium interior", "cover"],
  [12, "Brick courtyard house", "cover"],
  [13, "Flat-roof residence", "cover"],
  [36, "Armored character", "cover"],
  [24, "Villa with balconies", "cover"],
  [17, "Two-story villa", "cover"],
  [8, "Park pavilion", "cover"],
  [9, "Garden house", "cover"],
  [29, "Fountain approach", "cover"],
  [32, "Outdoor stage", "cover"],
  [25, "Mixed-use frontage", "cover"],
  [20, "Townhouse row", "cover"],
  [28, "Arched pavilion", "cover"],
  [21, "Corner windows", "cover"],
  [16, "Surf study", "cover"],
  [34, "Aquarium tunnel", "matte"],
  [35, "Fantasy airship", "matte"],
  [31, "Pool deck", "matte"],
  [14, "Dining hall", "matte"],
  [15, "Hillside home", "matte"],
  [18, "Porch house", "matte"],
  [19, "Duplex facade", "matte"],
  [22, "Glass corner house", "matte"],
  [23, "Storefront facade", "matte"],
  [26, "Courtyard balcony", "matte"],
  [27, "Garden annex", "matte"],
  [11, "Timber pavilion", "matte"],
  [10, "Residential floor plan", "matte"],
  [30, "Site plan", "matte"],
  [7, "Playground structure", "matte"],
  [1, "Red truck study", "matte"],
  [2, "Race car profile", "matte"],
  [3, "Yellow car study", "matte"],
  [4, "Box packaging", "matte"],
  [5, "Bottle design", "matte"],
  [6, "Letterform study", "matte"],
]
export const work: Work[] = [
  project(13, "Algebraic Odyssey", "Games", "https://tumaogames.itch.io/algebraic-odyssey"),
  project(8, "Breddas", "Web", undefined, "top"),
  project(9, "Tumaogames · early site", "Web", studio),
  project(4, "Camsurverse", "Games", undefined, "top"),
  project(5, "PigOrcBusters · Android", "Games", studio + "/games/pig-orc-busters"),
  project(7, "Unligames"),
  project(10, "Batang Pasaway", "Games", undefined, "top"),
  project(11, "Super Mama", "Games", undefined, "top"),
  project(12, "Saan Ka Pupunta"),
  project(
    6,
    "Cavern platformer",
    "Games",
    "https://www.facebook.com/100000232607260/videos/5367882859896081/",
  ),
  project(14, "Character studio"),
  project(15, "Object puzzle"),
  project(16, "Match-three map"),
  project(17, "Word challenge"),
  ...renders.map(([id, title, fit]) => {
    const image = "images/3d_model" + id + ".jpg"
    return { title, group: "3D", image, full: image, fit }
  }),
]
