import { profiles } from "@/lib/profiles"
import { renderToString, renderToStaticMarkup } from "react-dom/server"
import { App, Footer } from "@/App"
import { type Page, art, studio, games, work } from "@/data"
import pig from "@/pigorcbusters.html?raw"
import flip from "@/confetti-flip.html?raw"

const metadata: Record<Page, [string, string]> = {
  index: [
    "Art Zolina III — Game Developer & Web Engineer",
    "Explore six original Tumaogames browser games, multiplayer experiences, web engineering and 3D work by Art Zolina III in the Philippines.",
  ],
  single: [
    "Project gallery — Art Zolina III",
    "Games, web projects, architectural visualization and 3D modeling by Art Zolina III.",
  ],
  play: [
    "Tumaogames — Games & partnerships",
    "Browse six original browser games and contact Tumaogames about publishing, licensing or distribution.",
  ],
  "pigorcbusters-privacy": [
    "PigOrcBusters — Privacy policy",
    "Privacy policy for the standalone offline version of PigOrcBusters.",
  ],
  "confetti-flip-privacy": [
    "Confetti Flip — Privacy policy",
    "Privacy policy for the standalone offline version of Confetti Flip.",
  ],
}
const base = "https://tumaogames.github.io/"
export function render(page: Page, style: string, script: string) {
  const [title, description] = metadata[page]
  const url = base + (page === "index" ? "" : page + ".html")
  const socialImage =
    page === "index"
      ? art("pilot")
      : page === "play"
        ? art("salpokar")
        : page === "single"
          ? "images/3d_model12.jpg"
          : page === "pigorcbusters-privacy"
            ? "images/project-5.png"
            : "tumaogames.jpg"
  const isPolicy = page.endsWith("-privacy")
  const isPig = page === "pigorcbusters-privacy"
  const schema =
    page === "index"
      ? {
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url,
          mainEntity: {
            "@type": "Person",
            name: "Art Zolina III",
            jobTitle: "Game Developer and Web Engineer",
            url: base,
            image: base + "portfolio-assets/art/art-zolina.jpg",
            sameAs: [studio, ...profiles.map((p) => p.url)],
            knowsAbout: ["Game development", "Browser gaming", "Multiplayer experiences", "3D modeling", "Web development"],
          },
        }
      : page === "play"
        ? {
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: games.map((g, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: g.title,
              url: studio + "/games/" + g.slug,
            })),
          }
        : null
  const content = isPolicy
    ? renderToStaticMarkup(
        <div id="home">
          <header className="top">
            <div className="wrap bar policy-bar">
              <a href="index.html" className="mark">
                <img alt="Art Zolina III home" src="portfolio-assets/az.svg" width="66" height="40" />
              </a>
              <div className="policy-nav">
                <a className="link" href="index.html">
                  ← Portfolio
                </a>
                <a className="link" href="play.html">
                  Tumaogames ↗
                </a>
              </div>
            </div>
          </header>
          <main className="policy wrap">
            <span className="mono">
              {isPig ? "PigOrcBusters" : "Confetti Flip"} / Offline edition
            </span>
            <h1>Privacy policy</h1>
            <article dangerouslySetInnerHTML={{ __html: isPig ? pig : flip }} />
          </main>
          <Footer />
        </div>,
      )
    : renderToString(<App page={page} />)
  return (
    "<!doctype html>" +
    renderToStaticMarkup(
      <html lang="en" className="dark">
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>{title}</title>
          <meta name="description" content={description} />
          <meta name="theme-color" content="#060a0e" />
          <link rel="canonical" href={url} />
          <link rel="icon" type="image/svg+xml" href="portfolio-assets/az.svg" />
          <meta property="og:type" content="website" />
          <meta property="og:url" content={url} />
          <meta property="og:title" content={title} />
          <meta property="og:description" content={description} />
          <meta property="og:image" content={base + socialImage} />
          <meta name="twitter:card" content="summary_large_image" />
          {schema && (
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
            />
          )}
          <link rel="stylesheet" href={style} />
          {!isPolicy && (
            <noscript>
              <style>
                {
                  ".motion-switch,.sound-switch,.menu,.print-action,.console,.filter,.card-foot button,.contact button,.gallery,[data-slot=tabs],[data-slot=accordion-trigger] svg{display:none!important}.top{position:static}.desktop-nav{display:flex;flex-wrap:wrap;order:3;gap:12px;justify-content:center;width:100%;padding-left:0}.bar{flex-wrap:wrap;padding-top:10px}.desktop-nav a{font-size:13px}[data-slot=accordion-trigger]{pointer-events:none}"
                }
              </style>
            </noscript>
          )}
          {page === "index" && <link rel="preload" as="image" href={art("pilot")} />}
        </head>
        <body data-page={page}>
          <div id="root" dangerouslySetInnerHTML={{ __html: content }} />
          {page === "single" && (
            <noscript>
              <section className="wrap">
                <h2>Archive</h2>
                <ul>
                  {work.map((item) => (
                    <li key={item.full}>
                      <a href={item.full}>
                        {item.group} · {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            </noscript>
          )}
          {!isPolicy && <script defer src={script} />}
        </body>
      </html>,
    )
  )
}
