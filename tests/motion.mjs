import assert from "node:assert/strict"

// Count rendered frames and shapes from the real canvases without reading screen pixels.
async function observe(page) {
  await page.addInitScript(() => {
    const counters = (window.framesDrawn = { sky: 0, trail: 0, arcs: 0, lines: 0, glows: 0, fluid: 0, fluidChanges: 0, fluidSignature: 0 })
    const prototype = CanvasRenderingContext2D.prototype
    for (const [key, count] of [
      ["clearRect", "trail"],
      ["arc", "arcs"],
      ["lineTo", "lines"],
      ["drawImage", "glows"],
      ["putImageData", "fluid"],
    ]) {
      const original = prototype[key]
      prototype[key] = function (...args) {
        if (this.canvas.classList.contains("pointer-fx")) counters[count]++
        else if (key === "clearRect" && this.canvas.classList.contains("scene-stars")) counters.sky++
        else if (key === "putImageData" && this.canvas.classList.contains("fluid-field")) {
          counters.fluid++
          const data=args[0].data
          let signature=0
          for(let i=3;i<data.length;i+=4) signature+=data[i]*(i%997)
          if(signature!==counters.fluidSignature)counters.fluidChanges++
          counters.fluidSignature=signature
        }
        return original.apply(this, args)
      }
    }
  })
}
async function checkFaceClear(page) {
  assert.equal(
    await page.locator(".hero .visor, .hero .visor-plates, .hero .visor-control, .hero .beam, .hero .scan, .hero[data-visor], .hero[data-tracking]").count(),
    0,
    "Hero face overlays and visor state must be absent",
  )
  assert.equal(await page.getByRole("button", { name: "Visor" }).count(), 0)
  const image = page.locator(".hero .pilot")
  assert.equal(await image.evaluate(el => getComputedStyle(el).filter), "none")
  assert.equal(await page.locator(".hero .scene-orbit").count(), 1)
  assert.ok(await page.locator(".fluid-field").evaluate(el =>
    getComputedStyle(el).pointerEvents==="none" && el.nextElementSibling.classList.contains("pilot")
  ))
}

export async function checkMotion(create, url) {
  const p = await create({ viewport: { width: 1366, height: 800 }, reducedMotion: "no-preference" })
  await observe(p)
  await p.goto(url)
  await p.waitForFunction(() => window.framesDrawn.sky > 2 && window.framesDrawn.fluid > 2 && window.framesDrawn.fluidChanges > 1)
  const screen = p.locator(".pointer-fx")
  assert.equal(await screen.evaluate((c) => getComputedStyle(c).pointerEvents), "none")
  const beforeFluid=await p.evaluate(()=>window.framesDrawn.fluidChanges)
  await p.mouse.move(825, 460)
  await p.mouse.move(1090, 326, { steps: 10 })
  await p.waitForFunction(() => window.framesDrawn.lines > 5 && window.framesDrawn.glows > 3)
  await p.waitForFunction(
    () => parseFloat(document.querySelector(".hero").style.getPropertyValue("--dx")) > 4,
  )
  await checkFaceClear(p)
  await p.mouse.click(1090, 326)
  await p.waitForFunction(before=>window.framesDrawn.fluidChanges>before+2,beforeFluid)
  await p.waitForFunction(() => window.framesDrawn.arcs > 15)
  await checkFaceClear(p)
  await p.mouse.move(90, 118)
  await checkFaceClear(p)
  await p
    .locator(".hero .cta")
    .first()
    .hover({ position: { x: 32, y: 12 } })
  await p.waitForFunction(
    () => parseFloat(document.querySelector(".hero .cta").style.getPropertyValue("--mx")) < -1,
  )
  assert.equal(await p.locator(".hero .cta").first().evaluate(el=>getComputedStyle(el).translate),"none")
  for (const theme of ["Amber", "Ice", "Violet"]) {
    await p.getByLabel(theme + " theme").click()
    await p.waitForSelector('html[data-spectrum="' + theme + '"]')
    await checkFaceClear(p)
  }
  await p.evaluate(() => document.querySelector("#games").scrollIntoView({ behavior: "instant" }))
  const card = p.locator(".game").first()
  await p.waitForFunction(() =>
    document
      .querySelector(".game")
      .getAnimations()
      .some((a) => a.effect.getKeyframes().some((k) => k.translate)),
  )
  // Locator.hover can re-center the card and scroll part of the sky back into view.
  await p.waitForSelector(".hero[data-in-view=false]", { state: "attached" })
  const box = await card.boundingBox()
  await p.mouse.move(box.x + 66, box.y + 72)
  await p.waitForFunction(
    () => parseFloat(document.querySelector(".game").style.getPropertyValue("--yaw")) < -1,
  )
  await p.waitForFunction(() =>
    getComputedStyle(document.querySelector(".game")).transform.startsWith("matrix3d"),
  )
  await p.waitForFunction(
    () => getComputedStyle(document.querySelector(".game .assembly i"), "::before").opacity === "1",
  )
  await p.mouse.move(18, 430)
  await p.waitForFunction(() => !document.querySelector(".game").hasAttribute("data-hover"))
  await p.waitForFunction(() => !document.querySelector(".game").hasAttribute("data-spring"))
  await p.waitForTimeout(1200)
  const idle = await p.evaluate(() => window.framesDrawn)
  await p.waitForTimeout(235)
  assert.deepEqual(
    await p.evaluate(() => window.framesDrawn),
    idle,
    "Both canvases must idle when the pointer stops off the hero",
  )
  await p.locator(".card-foot button").first().click()
  await p.getByRole("dialog").waitFor()
  await p.keyboard.press("Escape")
  await p.getByRole("dialog").waitFor({ state: "hidden" })
  await p.goto(url + "/single.html")
  await p.waitForSelector("html[data-spectrum=Violet]")
  await p
    .locator(".piece")
    .first()
    .hover({ position: { x: 40, y: 30 } })
  await p.waitForSelector(".piece[data-hover=true]")
  await p.getByLabel("Pause motion").click()
  await p.waitForSelector("html[data-paused=true]")
  await p.reload()
  await p.waitForSelector("html[data-paused=true]")
  await p.mouse.move(490, 302, { steps: 6 })
  assert.equal(await p.locator("[data-hover]").count(), 0)
  assert.equal(await p.evaluate(() => window.framesDrawn.arcs), 0)
  await p.goto(url + "/play.html")
  await p.waitForSelector("html[data-paused=true]")
  await p.getByLabel("Play motion").click()
  await p.mouse.move(795, 240, { steps: 4 })
  await p.waitForFunction(() => window.framesDrawn.glows > 0)
  await p.emulateMedia({ reducedMotion: "reduce" })
  await p.waitForSelector("html[data-paused=true]")
  assert.equal(await screen.isVisible(), false)
  await p.close()
  const phone = await create({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 800 },
    reducedMotion: "no-preference",
  })
  await observe(phone)
  await phone.goto(url)
  await phone.waitForSelector("html[data-paused=false]")
  await phone.waitForFunction(()=>window.framesDrawn.fluid>1)
  const touchFluid=await phone.evaluate(()=>window.framesDrawn.fluidChanges)
  await phone.touchscreen.tap(240, 160)
  await phone.waitForFunction(before=>window.framesDrawn.fluidChanges>before,touchFluid)
  await phone.waitForFunction(() => window.framesDrawn.arcs >= 6)
  await checkFaceClear(phone)
  const consoleButtons = phone.locator(".hero .console button")
  assert.equal(await consoleButtons.count(), 4)
  for (const button of await consoleButtons.all()) {
    const box = await button.boundingBox()
    assert.ok(box.width >= 44 && box.height >= 44, "Hero controls require 44px touch targets")
  }
  await phone.getByRole("link", { name: "Explore games" }).tap()
  await phone.waitForURL("**/#games")
  await phone.waitForFunction(
    () => Math.abs(document.querySelector("#games").getBoundingClientRect().top - 72) < 10,
  )
  assert.equal(await phone.locator("[data-hover]").count(), 0)
  await phone.close()
  const still=await create({viewport:{width:390,height:800},reducedMotion:"reduce"})
  await observe(still)
  await still.goto(url)
  await still.waitForSelector("html[data-paused=true]")
  await still.waitForTimeout(200)
  const staticDraws=await still.evaluate(()=>window.framesDrawn.fluid)
  await still.mouse.move(220,160)
  await still.waitForTimeout(500)
  assert.equal(await still.evaluate(()=>window.framesDrawn.fluid),staticDraws,"Reduced motion must not animate the field")
  assert.equal(await still.locator("[data-spring]").count(),0)
  await still.close()
  console.log(
    "Clear hero face across themes, mouse trail, burst, hover easing, card tilt, idle suspension, focus, motion settings and touch checks passed",
  )
}
