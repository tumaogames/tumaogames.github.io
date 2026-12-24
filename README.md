# Art Zolina III portfolio

The repository root is ready for static GitHub Pages hosting. Open `index.html` directly to review the generated site. All fonts, images, scripts and styles load locally. The six game links open their public Tumaogames pages. Playing requires a free account.

## Development

Use Node.js 22.12 or newer and npm. From the repository root run the following commands in order.

```sh
npm ci
npm run build
npm test
npm run preview
```

Preview binds only to the loopback address. It defaults to port 4173 and accepts PORT. Rebuild after editing sources. The tests use Chrome via Playwright and an ephemeral local port. They use an isolated browser context and a mock clipboard. They avoid launching the external games. For a Playwright-managed Chromium installation set BROWSER_CHANNEL to chromium.

## Where to edit

- `src/data.ts` contains game notes, URLs, employment history, skills by project and the archive inventory.
- `src/lib/profiles.ts` is shared by the footer and profile metadata. It contains the social URLs and local Simple Icons paths.
- `src/components/ui/assembly.tsx` and `src/assembly.css` handle the folding frames, controls, menus and project details. The hero illustration remains clear and unobstructed; the surrounding orbit, pointer particles and scene controls retain their interactive behavior.
- `portfolio-assets/art/art-zolina.jpg` is the original 600 × 800 photo from the supplied post. Keep the entire photo visible. Only the surrounding frame responds to hover.
- `src/App.tsx` contains the navigation, experience, contact and commercial sections.
- `src/components/` contains the interactive scene, games, gallery, printable profile and reusable shadcn/ui components.
- `src/components/ui/` uses the shadcn New York v4 registry and Radix primitives with local import aliases. Its MIT license is included.
- `src/style.css`, `src/showcase.css` and `src/print.css` define the presentation. The interactive hero uses Canvas, CSS custom properties and a locally stored original AI-generated pilot illustration.
- `src/components/motion.tsx` coordinates the color theme and pause button on the home, game and gallery pages. The browser remembers those choices for the tab session where available. The site honors the system reduced motion setting.
- `src/lib/particles.ts` draws short trails and click or tap bursts. `src/lib/tweens.ts` handles hover tracking and scroll entrances. The atmospheric orbit, tilt, light sweeps and return easing are in `src/motion.css`. The hero sky sleeps behind the sticky header, and the pointer canvas stops after the trail fades.
- `portfolio-assets/art/` contains the pilot, game covers from the public Tumaogames catalog and optimized previews of existing portfolio images. The Bobzelo thumbnail crops the legacy wordmark. Keep the original `images/` files for the full gallery. Font licenses are in `portfolio-assets/`.
- `src/confetti-flip.html` and `src/pigorcbusters.html` contain the offline privacy policy text. Keep both published URLs stable.
- `tools/render.tsx` defines the metadata and static HTML. The print action and downloadable CV share one two-page profile with six direct game links and confirmed employment history. Rebuild the downloadable CV from the current locally generated site with `node tools/generate-cv.mjs <candidate.pdf>`; inspect the candidate before replacing the download.

The hero fluid field uses a bounded CPU staggered-grid solver with semi-Lagrangian advection, pressure projection and dye dissipation. It shares the hero frame loop, remains behind the illustration, and stops updating when idle or offscreen. The analytic spring utility drives bounded pointer parallax, card tilt and decorative button motion. Existing motion controls disable animation; the fluid is a visual approximation, not a scientific CFD simulation.

Optional UI sound uses five original CC0 Kenney recordings stored locally. See portfolio-assets/sfx/SOURCE.md and LICENSE.txt. Sound is off by default and independent of motion; explicit preference is remembered, but a fresh document never plays on load or hover before a trusted activation.

## Build and verification

`npm run build` checks TypeScript, bundles the local client with Vite and Tailwind, and pre-renders five pages. Keep `index.html`, `play.html`, `single.html`, both privacy pages and `portfolio-assets/dist/` together with their sources. The two build commands only regenerate the site and test it locally. They do not publish changes.

`npm test` checks layout from 320 to 1920 pixels, keyboard focus, gallery images, filters, game destinations, mobile navigation, the CV, printing and automated accessibility scans. `tests/motion.mjs` also checks interactive effects, touch input, pause and idle behavior in Chrome. The original Bootstrap and jQuery files are unused and retained for compatibility with historical URLs. No third-party scripts are loaded at runtime.
