type Point = { x: number; y: number }
type Spark = Point & {
  dx: number
  dy: number
  start: number
  life: number
  size: number
  flare: boolean
}
type Shock = Point & { start: number; size: number }
type Sample = Point & { start: number }
const turn = Math.PI * 2

// A short history of real pointer samples makes the tail independent of monitor refresh rate.
export function attachParticles(canvas: HTMLCanvasElement, color: string) {
  const context = canvas.getContext("2d")
  if (!context) return
  const ctx = context
  const sparks: Spark[] = [],
    waves: Shock[] = [],
    trail: Sample[] = []
  let frame = 0,
    last = 0,
    width = 0,
    height = 0,
    hover = false
  let x = 0,
    y = 0,
    ringX = 0,
    ringY = 0,
    radius = 18,
    moved = -Infinity
  let touch: Point | null = null
  const glow = document.createElement("canvas")
  glow.width = glow.height = 96
  const brush = glow.getContext("2d")!
  const light = brush.createRadialGradient(48, 48, 0, 48, 48, 48)
  light.addColorStop(0, color + "a0")
  light.addColorStop(0.25, color + "4a")
  light.addColorStop(1, color + "00")
  brush.fillStyle = light
  brush.fillRect(0, 0, 96, 96)

  function resize() {
    width = innerWidth
    height = innerHeight
    const ratio = Math.min(devicePixelRatio, 1.5, Math.sqrt(3000000 / (width * height)))
    canvas.width = Math.ceil(width * ratio)
    canvas.height = Math.ceil(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.lineCap = "round"
  }
  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(render)
  }
  function emit(px: number, py: number, now: number, speed: number, angle: number, flare: boolean) {
    if (sparks.length >= 110) sparks.shift()
    sparks.push({
      x: px,
      y: py,
      start: now,
      dx: speed * Math.cos(angle),
      dy: speed * Math.sin(angle),
      life: flare ? 420 + Math.random() * 460 : 220 + Math.random() * 240,
      size: 0.5 + Math.random() * 1.3,
      flare,
    })
  }
  function burst(px: number, py: number, small = false) {
    const now = performance.now(),
      count = small ? 11 : 28
    if (waves.length >= 4) waves.shift()
    waves.push({ x: px, y: py, start: now, size: small ? 58 : 118 })
    for (let i = 0; i < count; i++)
      emit(
        px,
        py,
        now,
        (small ? 22 : 40) + (small ? 47 : 105) * Math.random(),
        (turn * (i + Math.random() * 0.8)) / count,
        true,
      )
    schedule()
  }
  function dialogOpen() {
    return !!document.querySelector('[role="dialog"][data-state="open"]')
  }
  function move(ev: PointerEvent) {
    if (dialogOpen()) {
      clear()
      return
    }
    if (ev.pointerType !== "mouse" && ev.pointerType !== "pen") {
      if (touch && Math.hypot(ev.clientX - touch.x, ev.clientY - touch.y) > 9) touch = null
      return
    }
    const now = performance.now(),
      px = ev.clientX,
      py = ev.clientY
    const distance = Math.hypot(x - px, y - py)
    if (now - moved > 190 || distance > 240) {
      trail.length = 0
      ringX = px
      ringY = py
    } else if (distance > 1.5) {
      const n = Math.min(7, Math.ceil(distance / 9))
      for (let i = 0; i < n; i++) {
        const t = (i + Math.random()) / n
        emit(
          x + (px - x) * t,
          y + (py - y) * t,
          now,
          6 + Math.random() * 22,
          turn * Math.random(),
          false,
        )
      }
    }
    hover = !!(ev.target as Element)?.closest?.('button,a,[role="button"],[role="tab"]')
    x = px
    y = py
    moved = now
    trail.push({ x, y, start: now })
    if (trail.length > 50) trail.shift()
    schedule()
  }
  function down(ev: PointerEvent) {
    if (ev.button !== 0 || !ev.isPrimary) return
    if (dialogOpen()) return
    const target = ev.target as Element
    if (target.closest(".motion-switch,.menu,[data-slot=sheet-trigger],[data-slot=dialog-close],[data-slot=sheet-close]")) return
    if (ev.pointerType === "touch") touch = { x: ev.clientX, y: ev.clientY }
    else burst(ev.clientX, ev.clientY)
  }
  function release(ev: PointerEvent) {
    if (ev.pointerType === "touch" && touch && ev.isPrimary) {
      if (!dialogOpen()) burst(ev.clientX, ev.clientY, true)
      touch = null
    }
  }
  function leave() {
    moved = -Infinity
    trail.length = 0
    touch = null
  }
  function clear() {
    cancelAnimationFrame(frame)
    frame = 0
    leave()
    waves.length = 0
    sparks.length = 0
    ctx.clearRect(0, 0, width, height)
  }
  function arc(px: number, py: number, r: number, angle: number, length: number) {
    ctx.beginPath()
    ctx.arc(px, py, r, angle, angle + length)
    ctx.stroke()
  }
  function line(a: number, b: number, c: number, d: number) {
    ctx.beginPath()
    ctx.moveTo(a, b)
    ctx.lineTo(c, d)
    ctx.stroke()
  }
  function render(now: number) {
    frame = 0
    if (dialogOpen()) {
      clear()
      return
    }
    const dt = Math.max(0, Math.min(50, now - last))
    last = now
    ctx.clearRect(0, 0, width, height)
    ctx.strokeStyle = ctx.fillStyle = color
    ctx.globalCompositeOperation = "lighter"
    const age = Math.max(0, now - moved)
    while (trail.length && now - trail[0].start > 190) trail.shift()
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1],
        b = trail[i]
      const intensity = Math.max(0, 1 - (now - b.start) / 190)
      ctx.globalAlpha = 0.15 * intensity
      ctx.lineWidth = 7 * intensity + 1
      line(a.x, a.y, b.x, b.y)
      ctx.globalAlpha = 0.78 * intensity
      ctx.lineWidth = 0.5 + 1.45 * intensity
      line(a.x, a.y, b.x, b.y)
    }
    if (age < 980) {
      const fade = Math.min(1, (980 - age) / 520)
      const follow = 1 - Math.exp(-dt / 55)
      ringX += (x - ringX) * follow
      ringY += (y - ringY) * follow
      radius += ((hover ? 25 : 15) - radius) * (1 - Math.exp(-dt / 85))
      ctx.globalAlpha = 0.2 * fade
      ctx.drawImage(glow, x - 56, y - 56, 112, 112)
      ctx.lineWidth = 1.15
      ctx.globalAlpha = fade * (hover ? 0.68 : 0.44)
      for (let i = 0; i < 4; i++)
        arc(ringX, ringY, radius, now * 0.0018 + (i * turn) / 4, hover ? 0.78 : 0.45)
      ctx.lineWidth = 0.75
      ctx.globalAlpha = 0.2 * fade
      arc(ringX, ringY, radius - 3, 0, turn)
    }
    for (let i = waves.length - 1; i >= 0; i--) {
      const wave = waves[i],
        t = Math.max(0, (now - wave.start) / 640)
      if (t >= 1) {
        waves.splice(i, 1)
        continue
      }
      const r = 6 + wave.size * (1 - (1 - t) ** 3)
      ctx.globalAlpha = 0.72 * (1 - t) ** 2
      ctx.drawImage(glow, wave.x - r, wave.y - r, 2 * r, 2 * r)
      ctx.lineWidth = 0.75 + 2 * (1 - t) ** 5
      arc(wave.x, wave.y, r, 0, turn)
      ctx.globalAlpha = 0.88 * (1 - t) ** 2
      for (let a = 0; a < 6; a++) arc(wave.x, wave.y, r * 0.78, t * 1.2 + (a * turn) / 6, 0.68)
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i],
        t = Math.max(0, (now - s.start) / s.life)
      if (t >= 1) {
        sparks.splice(i, 1)
        continue
      }
      const k = 1 - (1 - t) ** 3,
        px = s.x + k * s.dx,
        py = s.y + k * s.dy + (s.flare ? 15 : -10) * t * t
      const a = 1 - t
      ctx.globalAlpha = 0.9 * a
      ctx.lineWidth = s.size * (0.5 + 0.5 * a)
      line(px, py, px - s.dx * 0.15 * a * a, py - s.dy * 0.15 * a * a)
      if (s.size > 1.1) {
        ctx.drawImage(glow, px - 8, py - 8, 16, 16)
        ctx.globalAlpha = 0.7 * a
        ctx.fillStyle = "#ffffff"
        ctx.fillRect(px - 0.8, py - 0.8, 1.6, 1.6)
        ctx.fillStyle = color
      }
    }
    if (age < 980 || waves.length || sparks.length) schedule()
    else ctx.clearRect(0, 0, width, height)
  }
  const controller = new AbortController()
  const opts = { passive: true, signal: controller.signal }
  resize()
  window.addEventListener("resize", resize, opts)
  window.addEventListener("pointermove", move, opts)
  window.addEventListener("pointerdown", down, opts)
  window.addEventListener("pointerup", release, opts)
  window.addEventListener("pointercancel", leave, opts)
  window.addEventListener("blur", clear, opts)
  document.addEventListener("pointerleave", leave, opts)
  document.addEventListener("visibilitychange", clear, opts)
  return () => {
    controller.abort()
    clear()
    canvas.width = canvas.height = 1
  }
}
