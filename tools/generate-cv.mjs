import { chromium } from "playwright"
import { serve } from "./preview.mjs"
import { resolve } from "node:path"
import { existsSync } from "node:fs"
import assert from "node:assert/strict"

const target = process.argv[2]
if (!target || !target.endsWith(".pdf") || existsSync(target))
  throw new Error("Provide a new candidate PDF filename; existing files will not be overwritten.")

const { server, url } = await serve(".")
let browser
try {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" })
  const page = await browser.newPage({ reducedMotion: "reduce" })
  await page.route("**/*", route => route.request().url().startsWith(url + "/") ? route.continue() : route.abort())
  await page.goto(url + "/", { waitUntil: "networkidle" })
  await page.evaluate(() => document.fonts.ready)
  assert.equal(await page.locator(".paper-page").count(), 2)
  const pdf = await page.pdf({ format: "A4", tagged: true, printBackground: true, path: resolve(target) })
  assert.equal((pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) || []).length, 2)
  console.log("Two-page CV candidate: " + resolve(target))
} finally {
  if (browser) await browser.close()
  server.close()
}
