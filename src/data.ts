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
    intro: "Steer a hover-pod, collect energy orbs and bank shots off the arena walls.",
    focus: "Networked physics",
    notes:
      "In a collision, both players need the same answer about where the orb went. I focused on consistent match behavior, responsive controls and expressive vehicle customization.",
    capabilities: ["Arena gameplay", "Real-time multiplayer", "Physics design"],
  },
  {
    slug: "diwatalyro",
    title: "Diwatalyro",
    genre: "Puzzle RPG",
    multi: false,
    intro:
      "Line up orbiting rings, forge Baybayin combinations and face guardians from Filipino folklore.",
    focus: "Puzzle design",
    notes:
      "I wanted the player to read a rotating puzzle in the middle of a fight. Three rings give each decision a position and a timing window. The right alignment turns a Baybayin combination into an attack.",
    capabilities: ["Puzzle design", "Combat mechanics", "Browser gaming"],
  },
  {
    slug: "bobzelo",
    title: "Bobzelo",
    genre: "Bumper arena",
    multi: true,
    intro: "Bump rivals away from the gate and redirect energy Pips to score.",
    focus: "Multiplayer game rules",
    notes:
      "One collision can clear a path, knock a rival off course or push a Pip into a gate. I built the arena around that shared interaction so movement doubles as the scoring mechanic.",
    capabilities: ["Multiplayer gameplay", "Competitive arenas", "Browser gaming"],
  },
  {
    slug: "echofront",
    title: "Echofront",
    genre: "3D adventure",
    multi: true,
    intro:
      "Create a Keeper, explore Eldoria and recover lost seeds in a world that changes solidity.",
    focus: "World building",
    notes:
      "My architecture training comes into play in Eldoria. I laid out pedestrian routes and connected building entrances to sidewalks so a player can navigate the districts at street level. I also worked on the Keeper creation and avatar tools.",
    capabilities: ["3D modeling", "World building", "Avatar customization"],
  },
  {
    slug: "pig-orc-busters",
    title: "PigOrcBusters",
    genre: "Arcade shooter",
    multi: false,
    intro: "Dodge waves of pig-orcs, pick up weapon upgrades and chase a higher score.",
    focus: "Arcade progression",
    notes:
      "I brought the shooter from Android to the browser. Weapon pickups change how players tackle each incoming wave, and the browser edition connects runs to a public leaderboard.",
    capabilities: ["Arcade gameplay", "Progression design", "Browser gaming"],
  },
  {
    slug: "muogalyth",
    title: "Muogalyth",
    genre: "Tower defense",
    multi: false,
    intro: "Evolve towers and hold the line against waves of enemies across nine fortress maps.",
    focus: "Level design",
    notes:
      "A bend in the path can put the same enemy in range of a tower twice. I used the route layouts to change the value of each placement across nine battlefields, with three stars to earn on each map.",
    capabilities: ["Level design", "Strategy gameplay", "Progression design"],
  },
]
export type Game = (typeof games)[number]

export const history = [
  [
    "Current",
    "Independent Game & Web Developer",
    "Tumaogames",
    "I develop six original browser games and the shared player platform connecting them. My work spans gameplay systems, real-time multiplayer experiences, 3D worlds and characters, responsive web interfaces, and player journeys.",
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

export type Work = { title: string; group: string; image: string; full: string; href?: string }
function project(id: number, title: string, group = "Games", href?: string): Work {
  return { title, group, image: art("work-" + id), full: "images/project-" + id + ".png", href }
}
const renders = [
  "Red truck study",
  "Race car profile",
  "Yellow car study",
  "Box packaging",
  "Bottle design",
  "Letterform study",
  "Playground structure",
  "Park pavilion",
  "Garden house",
  "Residential floor plan",
  "Timber pavilion",
  "Brick courtyard house",
  "Flat-roof residence",
  "Dining hall",
  "Hillside home",
  "Surf study",
  "Two-story villa",
  "Porch house",
  "Duplex facade",
  "Townhouse row",
  "Corner windows",
  "Glass corner house",
  "Storefront facade",
  "Villa with balconies",
  "Mixed-use frontage",
  "Courtyard balcony",
  "Garden annex",
  "Arched pavilion",
  "Fountain approach",
  "Site plan",
  "Pool deck",
  "Outdoor stage",
  "Aquarium interior",
  "Aquarium tunnel",
  "Fantasy airship",
  "Armored character",
]
export const work: Work[] = [
  project(13, "Algebraic Odyssey", "Games", "https://tumaogames.itch.io/algebraic-odyssey"),
  project(8, "Breddas", "Web"),
  project(9, "Tumaogames · early site", "Web", studio),
  project(4, "Camsurverse"),
  project(5, "PigOrcBusters · Android", "Games", studio + "/games/pig-orc-busters"),
  project(7, "Unligames"),
  project(10, "Batang Pasaway"),
  project(11, "Super Mama"),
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
  ...renders.map((title, i) => {
    const image = "images/3d_model" + (i + 1) + ".jpg"
    return { title, group: "3D", image, full: image }
  }),
]
