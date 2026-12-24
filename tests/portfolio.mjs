import { checkMotion } from "./motion.mjs"
import { checkSound } from "./sound.mjs"
import assert from "node:assert/strict"
import { chromium } from "playwright"
import { AxeBuilder } from "@axe-core/playwright"
import { serve } from "../tools/preview.mjs"

const root = process.env.PORTFOLIO_ROOT || "."
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" })
const { url, server } = await serve(root)
const faults = []
const slugs = ["bobzelo", "diwatalyro", "echofront", "muogalyth", "pig-orc-busters", "salpokar"]
async function audit(page, label) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  if (violations.length)
    faults.push(
      ...violations.map(
        (v) => label + " " + v.id + " " + v.nodes[0].target + " " + v.nodes[0].failureSummary,
      ),
    )
  console.log(label, "automated accessibility violations", violations.length)
}
async function create(options = {}) {
  const context = await browser.newContext({ reducedMotion: "reduce", ...options })
  const page = await context.newPage()
  page.setDefaultTimeout(4500)
  page.on("response", (r) => {
    if (r.status() >= 400) faults.push(r.status() + " " + r.url())
  })
  page.on("pageerror", (e) => faults.push(e.message))
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type())) faults.push(m.text().slice(0, 320))
  })
  // Never touch the user's clipboard or navigate to an external account.
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (s) => {
          window.copied = s
        },
      },
    }),
  )
  return page
}
// Public-facing portfolio copy describes contributions and outcomes, not the game stack.
const productStack = /(?:\bC#(?!\w)|\b(?:Unity|WebGL|Phaser|HTML5|TypeScript|React|Next\.js|Supabase|Colyseus|Docker|Redis|PostgreSQL|Xsolla|Cloudflare|Hostinger)\b)/i
async function checkProductLanguage(p) {
  for (const selector of [".hero .summary", ".platform", ".about-copy", ".paper-summary", ".paper-current", ".paper-games", ".game"]) {
    for (const element of await p.locator(selector).all())
      assert.doesNotMatch(await element.textContent(), productStack, "Product stack disclosed in " + selector)
  }
  const metadata = [
    ...(await p.locator('meta[name="description"], meta[property="og:description"]').evaluateAll(nodes => nodes.map(node => node.content))),
    ...(await p.locator('script[type="application/ld+json"]').allTextContents()),
  ].join(" ")
  assert.doesNotMatch(metadata, productStack, "Product stack disclosed in metadata")
}
async function checkContent(p) {
  await checkProductLanguage(p)
  const accounts = await p
    .locator("footer .network")
    .evaluateAll((list) =>
      list.map((link) => [
        link.textContent.trim(),
        link.getAttribute("href"),
        !!link.querySelector("svg[aria-hidden=true] path"),
      ]),
    )
  assert.deepEqual(accounts, [
    ["GitHub", "https://github.com/tumaogames", true],
    ["Facebook", "https://www.facebook.com/art.zolinaiii", true],
    ["Instagram", "https://www.instagram.com/tumaogames/", true],
    ["X", "https://twitter.com/ArtZolina", true],
  ])
  const errors = await p.evaluate(async () => {
    const links = [...document.links].filter((a) => a.getAttribute("href").startsWith("#"))
    const issues = links
      .filter((a) => !document.getElementById(a.hash.slice(1)))
      .map((a) => "missing " + a.hash)
    for (const img of document.images) img.loading = "eager"
    await Promise.all(
      [...document.images].map(async (img) => {
        try {
          await img.decode()
        } catch {
          issues.push(img.src)
        }
      }),
    )
    return issues
  })
  faults.push(...errors)
}
async function layout(page, label) {
  for (const w of [320, 375, 390, 540, 768, 800, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width: w, height: 850 })
    const report = await page.evaluate(async () => {
      await document.fonts.ready
      return [
        document.documentElement.scrollWidth,
        [...document.querySelectorAll("h1,h2,button,a")]
          .filter(
            (el) =>
              el.clientWidth &&
              el.scrollWidth > el.clientWidth + 3 &&
              el.getBoundingClientRect().width > 0 &&
              !el.classList.contains("game-link"),
          )
          .map((el) => el.innerText.slice(0, 36)),
      ]
    })
    if (report[0] > w || report[1].length) faults.push([label, w, ...report])
  }
  console.log(label, "10 viewport widths checked")
}
try {
  const p = await create()
  await p.goto(url)
  await p.waitForSelector('html[data-paused="true"]')
  await checkContent(p)
  const portrait = p.locator(".profile img")
  assert.equal(await portrait.getAttribute("src"), "portfolio-assets/art/art-zolina.jpg")
  await portrait.hover()
  assert.ok(
    await portrait.evaluate((img) => {
      const css = getComputedStyle(img)
      return (
        css.objectFit === "contain" &&
        css.filter === "none" &&
        css.transform === "none" &&
        Math.abs(img.width / img.height - img.naturalWidth / img.naturalHeight) < 0.005
      )
    }),
    "Preserve the complete photo and its original aspect ratio",
  )
  await p.evaluate(() => window.scrollTo(0, 0))
  await layout(p, "Home")
  await p.setViewportSize({ width: 1366, height: 800 })
  await audit(p, "Home")
  assert.equal(await p.locator(".game").count(), 6)
  const links = await p.locator("a.game-link").evaluateAll((list) => list.map((a) => a.href).sort())
  assert.deepEqual(
    links,
    slugs.map((s) => "https://tumaogames.com/games/" + s),
  )
  await p.getByLabel("Violet theme").click()
  await p.waitForSelector("html[data-spectrum=Violet]")
  await p.getByLabel("Amber theme").click()
  await p.waitForSelector("html[data-spectrum=Amber]")
  await p.getByLabel("Ice theme").click()
  await p.getByLabel("Play motion").click()
  await p.mouse.move(1120, 265)
  await p.mouse.click(1150, 275)
  await p.waitForFunction(
    () => parseFloat(document.querySelector(".hero").style.getPropertyValue("--dx")) > 2,
  )
  await p.getByLabel("Pause motion").click()
  await p.waitForSelector("html[data-paused=true]")
  const [download] = await Promise.all([
    p.waitForEvent("download"),
    p.locator(".hero a[download]").click(),
  ])
  assert.equal(download.suggestedFilename(), "Art S. Zolina III-Resume.pdf")
  assert.equal(await download.failure(), null)
  await p.getByRole("link", { name: "Explore games" }).click()
  await p.waitForURL("**/#games")
  for (const [filter, count] of [
    ["Multiplayer", 3],
    ["Single-player", 3],
    ["All", 6],
  ]) {
    await p
      .locator(".filter button")
      .filter({ hasText: new RegExp("^" + filter + "$") })
      .click()
    assert.equal(await p.locator(".game").count(), count)
  }
  for (let i = 0; i < 6; i++) {
    const trigger = p.locator(".card-foot button").nth(i)
    await trigger.click()
    const modal = p.getByRole("dialog")
    await modal.waitFor()
    assert.equal(
      await modal.locator("a").getAttribute("href"),
      await p.locator(".game-link").nth(i).getAttribute("href"),
    )
    assert.doesNotMatch(await modal.textContent(), productStack, "Project notes disclose implementation tools")
    assert.doesNotMatch(await modal.locator("[aria-label], [title]").evaluateAll(nodes => nodes.map(node => [node.getAttribute("aria-label"), node.getAttribute("title")].join(" ")).join(" ")), productStack, "Project notes disclose implementation tools in attributes")
    assert.equal(await modal.locator(".chips [data-slot=badge]").count(), 3)
    if (i === 0) await audit(p, "Project notes")
    await p.keyboard.press("Escape")
    await modal.waitFor({ state: "hidden" })
    assert.ok(await trigger.evaluate((el) => document.activeElement === el))
  }
  for (const btn of await p.locator("[data-slot=accordion-trigger]").all()) {
    if ((await btn.getAttribute("aria-expanded")) === "false") await btn.click()
    assert.equal(await btn.getAttribute("aria-expanded"), "true")
  }
  await p.getByRole("link", { name: "Let’s talk" }).click()
  await p.getByRole("button", { name: "Copy email" }).click()
  assert.equal(
    await p.evaluate(() => window.copied),
    await p
      .locator(".address")
      .innerText()
      .then((s) => s.trim()),
  )
  assert.match(await p.locator(".address").getAttribute("href"), /^mailto:/)
  const experience = p.locator("#resume-section")
  assert.ok(await experience.getByText("SWW", { exact: true }).count())
  assert.match(await experience.textContent(), /Jan 2026 . Present/)
  assert.match(await p.locator(".paper-current").textContent(), /Developing digital card-game experiences and player-facing gameplay features/)
  const printed = await p.locator(".print-profile").textContent()
  for (const expected of ["xCorgi", "Spring Valley Tech.", "Reivos", "Freelancer.com", "Sampaguita Garden Resorts", "Bachelor of Science in Architecture"])
    assert.ok(printed.includes(expected), "CV history missing " + expected)
  for (const format of ["A4", "Letter"]) {
    const pdf = await p.pdf({ format })
    assert.equal(
      (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) || []).length,
      2,
      format + " CV",
    )
    for (const href of links) assert.ok(pdf.includes(href), "Missing printed link " + href)
  }
  console.log("A4 and Letter CVs are two pages, with all six links and complete confirmed experience")
  console.log(
    "Themes, motion, PDF, game links, filter counts, notes, Escape, focus, experience and contact passed",
  )
  for (const page of ["play", "single", "pigorcbusters-privacy", "confetti-flip-privacy"]) {
    await p.goto(url + "/" + page + ".html")
    await checkContent(p)
    await layout(p, page)
    await audit(p, page)
    if (page === "single") {
      for (const [tab, count] of [
        ["Web", 2],
        ["3D renders", 36],
        ["Games", 12],
      ]) {
        await p.getByRole("tab", { name: tab }).click()
        assert.equal(await p.locator(".piece").count(), count)
        await checkContent(p)
        const trigger = p.locator(".piece").first()
        await trigger.click()
        const title = p.locator(".viewer h2")
        const first = await title.innerText()
        await p.keyboard.press("ArrowRight")
        await p.waitForFunction(
          (prev) => document.querySelector(".viewer h2").innerText !== prev,
          first,
        )
        await p.keyboard.press("ArrowLeft")
        assert.equal(await title.innerText(), first)
        await p.keyboard.press("Escape")
        await p.waitForFunction(() => document.activeElement.classList.contains("piece"))
        assert.ok(await trigger.evaluate((el) => document.activeElement === el))
      }
    }
  }
  const mobile = await create({
    viewport: { width: 375, height: 750 },
    isMobile: true,
    hasTouch: true,
  })
  await mobile.goto(url)
  await mobile.getByLabel("Open navigation").tap()
  await mobile.getByRole("dialog").waitFor()
  await audit(mobile, "Mobile menu")
  await mobile.locator(".drawer").getByText("Games").tap()
  await mobile.waitForURL("**/#games")
  await mobile.waitForFunction(
    () => Math.abs(document.querySelector("#games").getBoundingClientRect().top - 72) < 10,
  )
  await mobile.locator(".card-foot button").first().tap()
  await mobile.getByRole("button", { name: "Close" }).tap()
  await mobile.getByRole("dialog").waitFor({ state: "hidden" })
  await audit(mobile, "Mobile")
  const noJS = await create({ javaScriptEnabled: false })
  await noJS.goto(url)
  await checkProductLanguage(noJS)
  assert.equal(await noJS.locator(".game-link").count(), 6)
  assert.ok(await noJS.locator(".hero a[download]").isVisible())
  assert.ok(await noJS.locator(".address").isVisible())
  await noJS.goto(url + "/single.html")
  assert.equal(await noJS.locator('a[href^="images/"]').count(), 50)
  console.log("Mobile navigation, gallery, image loading and static HTML checks passed")
  await checkMotion(create, url)
  await checkSound(create, url)
  assert.deepEqual(faults, [])
} finally {
  await browser.close()
  server.close()
}
