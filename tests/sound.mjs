import assert from "node:assert/strict"

async function observeSound(p) {
  await p.addInitScript(()=>{
    const audit=window.soundAudit={attempts:[],resolved:[],rejected:[],nodes:[]}
    const play=HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play=function(...args) {
      if(!audit.nodes.includes(this)) audit.nodes.push(this)
      const url=this.src
      audit.attempts.push({url,volume:this.volume})
      return play.apply(this,args).then(()=>audit.resolved.push(url),e=>{
        audit.rejected.push(e.name);throw e
      })
    }
  })
}
const stats=p=>p.evaluate(()=>({attempts:window.soundAudit.attempts,resolved:window.soundAudit.resolved,
  rejected:window.soundAudit.rejected,active:window.soundAudit.nodes.filter(n=>!n.paused&&!n.ended).length}))
async function played(p,name) {
  await p.waitForFunction(filename=>window.soundAudit.resolved.some(u=>u.endsWith(filename)),name)
}
export async function checkSound(create,url) {
  const p=await create({viewport:{width:1366,height:800},reducedMotion:"reduce"})
  await observeSound(p)
  const requests=[]
  p.on("request",r=>{if(r.url().includes("/portfolio-assets/sfx/"))requests.push(r.url())})
  await p.goto(url)
  const toggle=p.getByRole("button",{name:"Sound effects"})
  assert.equal(await toggle.getAttribute("aria-pressed"),"false")
  await p.getByRole("link",{name:"Explore games"}).hover()
  await p.getByRole("link",{name:"Explore games"}).click()
  await p.waitForURL("**/#games")
  assert.equal((await stats(p)).attempts.length,0)
  assert.equal(requests.length,0)
  await toggle.focus()
  await toggle.press("Space")
  assert.equal(await toggle.getAttribute("aria-pressed"),"true")
  assert.equal((await stats(p)).attempts.length,0)
  const note=p.locator(".card-foot button").first()
  await note.hover()
  await played(p,"tick_001.ogg")
  const count=(await stats(p)).attempts.length
  const box=await note.boundingBox()
  await p.mouse.move(box.x+box.width/2,box.y+box.height/2,{steps:5})
  await p.waitForTimeout(260)
  assert.equal((await stats(p)).attempts.length,count,"Moving within a control must not retrigger hover")
  await note.click()
  await p.getByRole("dialog").waitFor()
  await played(p,"open_001.ogg")
  await p.keyboard.press("Escape")
  await p.getByRole("dialog").waitFor({state:"hidden"})
  await played(p,"close_001.ogg")
  await p.getByRole("link",{name:"Let\u2019s talk"}).click()
  await played(p,"click_001.ogg")
  await p.getByRole("button",{name:"Copy email"}).click()
  await p.getByRole("button",{name:"Copied"}).waitFor()
  await played(p,"confirmation_001.ogg")
  const actual=await stats(p)
  assert.ok(actual.attempts.every(a=>a.url.startsWith(url+"/portfolio-assets/sfx/") && a.volume<=.24))
  assert.equal(actual.rejected.length,0)
  // Explicit On is remembered, but a fresh document is silent until a trusted activation.
  requests.length=0
  await p.reload()
  await p.waitForFunction(()=>document.querySelector(".sound-switch").getAttribute("aria-pressed")==="true")
  await p.getByRole("link",{name:"Explore games"}).hover()
  await p.waitForTimeout(300)
  assert.equal((await stats(p)).attempts.length,0)
  assert.equal(requests.length,0)
  await p.getByRole("link",{name:"Explore games"}).click()
  await played(p,"click_001.ogg")
  await note.click()
  await p.getByRole("dialog").waitFor()
  await p.keyboard.press("Escape")
  await p.getByRole("dialog").waitFor({state:"hidden"})
  await toggle.click()
  assert.equal(await toggle.getAttribute("aria-pressed"),"false")
  assert.equal((await stats(p)).active,0)
  const muted=(await stats(p)).attempts.length
  await note.hover()
  await note.click()
  await p.getByRole("dialog").waitFor()
  await p.keyboard.press("Escape")
  await p.getByRole("dialog").waitFor({state:"hidden"})
  assert.equal((await stats(p)).attempts.length,muted)
  await p.reload()
  await p.waitForSelector(".sound-switch[aria-pressed=false]")
  assert.equal((await stats(p)).attempts.length,0)
  await p.close()

  const phone=await create({viewport:{width:320,height:800},isMobile:true,hasTouch:true})
  await observeSound(phone)
  await phone.goto(url)
  const mobileToggle=phone.getByRole("button",{name:"Sound effects"})
  const bounds=await mobileToggle.boundingBox()
  assert.ok(bounds.width>=44 && bounds.height>=44)
  await mobileToggle.tap()
  assert.equal(await mobileToggle.getAttribute("aria-pressed"),"true")
  await phone.getByRole("button",{name:"Open navigation"}).tap()
  await phone.getByRole("dialog").waitFor()
  await played(phone,"open_001.ogg")
  await phone.getByRole("button",{name:"Close"}).tap()
  await phone.getByRole("dialog").waitFor({state:"hidden"})
  await played(phone,"close_001.ogg")
  assert.ok(!(await stats(phone)).attempts.some(a=>a.url.endsWith("tick_001.ogg")))
  await phone.close()
  console.log("Local UI audio consent, real playback, five cues, keyboard/touch, hover gating, mute and reload passed")
}
