import { useEffect, useRef, type RefObject } from "react"
import { Gamepad2, Download, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { MotionSwitch, spectra, useMotion } from "@/components/motion"
import { art, resume } from "@/data"

// Stable depth layers keep the idle sky composed when motion is paused.
function stars() {
  let seed = 42
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return Array.from({ length: 210 }, () => ({
    x: random(),
    y: random(),
    z: 0.15 + random() ** 2 * 0.85,
    phase: random() * Math.PI * 2,
  }))
}
function useScene(ref: RefObject<HTMLElement | null>, paused: boolean, color: string) {
  useEffect(() => {
    const scene = ref.current
    const canvas = scene?.querySelector("canvas")
    const ctx = canvas?.getContext("2d")
    if (!ctx || !canvas || !scene) return
    const sky = stars()
    let w = 1,
      h = 1,
      frame = 0,
      last = 0,
      time = 0,
      x = 0,
      y = 0,
      goalX = 0,
      goalY = 0
    let near = false,
      visible = false,
      boostAt = -Infinity,
      originX = 0,
      originY = 0
    function draw(now: number) {
      if (!ctx || !scene) return
      frame = 0
      const ms = now - last,
        dt = Math.min(0.05, Math.max(ms, 0) / 1000)
      const elapsed = now - boostAt
      const active = near || elapsed < 950 || Math.abs(goalX - x) + Math.abs(goalY - y) > 0.003
      if (!paused && visible && !document.hidden) frame = requestAnimationFrame(draw)
      if (!paused && ms < (active ? 13 : 32)) return
      last = now
      time += dt
      // Time-based easing gives a consistent response at 60 Hz and 120 Hz.
      const ease = 1 - Math.exp(-dt * 9)
      x += (goalX - x) * ease
      y += (goalY - y) * ease
      scene.style.setProperty("--dx", (x * 14).toFixed(2) + "px")
      scene.style.setProperty("--dy", (y * 9).toFixed(2) + "px")
      const boost =
        elapsed < 900 ? Math.sin((Math.PI * elapsed) / 900) * (1 - elapsed / 900) ** 2 : 0
      const mx = (goalX + 1) * w * 0.5,
        my = (goalY + 1) * h * 0.5
      const count = Math.min(sky.length, Math.ceil((w * h) / 4150) + 34)
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = ctx.strokeStyle = color
      ctx.lineWidth = 1
      const local: { x: number; y: number }[] = []
      for (let i = 0; i < count; i++) {
        const star = sky[i],
          z = star.z
        let px = star.x * w - x * z * 36 + Math.sin(time * 0.32 + star.phase) * 8
        let py = ((star.y + 1000 - time * 0.012 * z) % 1) * h - y * z * 30
        const dx = px - mx,
          dy = py - my
        const d = Math.max(1, Math.hypot(dx, dy))
        const field = near ? Math.max(0, 1 - d / 180) : 0
        px += ((dx - dy * 0.72) / d) * field * 29
        py += ((dy + dx * 0.72) / d) * field * 29
        const vx = (px - originX) * boost * z,
          vy = (py - originY) * boost * z
        px += vx * 0.62
        py += vy * 0.62
        const contrast = (0.18 + 0.53 * z) * (0.68 + 0.32 * Math.sin(star.phase + time * 1.3))
        const alpha = Math.min(0.96, contrast * (px < w * 0.46 ? 0.52 : 1) + field * 0.76 + boost)
        ctx.globalAlpha = alpha
        const radius = 0.4 + z * 1.25 + field
        ctx.beginPath()
        ctx.arc(px, py, radius, 0, Math.PI * 2)
        ctx.fill()
        if (boost > 0.003) {
          ctx.beginPath()
          ctx.moveTo(px, py)
          ctx.lineTo(px - vx * 0.39, py - vy * 0.39)
          ctx.stroke()
        } else if (z > 0.89) {
          const r = radius * 2.6
          ctx.globalAlpha = alpha * 0.58
          ctx.fillRect(px - r, py - 0.5, r * 2, 1)
          ctx.fillRect(px - 0.5, py - r, 1, r * 2)
        }
        if (field > 0 && local.length < 18) {
          for (const prev of local) {
            const distance = Math.hypot(px - prev.x, py - prev.y)
            if (distance > 94) continue
            ctx.globalAlpha = (1 - distance / 94) * field * 0.8
            ctx.beginPath()
            ctx.moveTo(px, py)
            ctx.lineTo(prev.x, prev.y)
            ctx.stroke()
          }
          local.push({ x: px, y: py })
        }
      }
    }
    function sync() {
      cancelAnimationFrame(frame)
      last = -100
      if (visible && !document.hidden) draw(performance.now())
    }
    const resize = new ResizeObserver(() => {
      w = scene.clientWidth
      h = scene.clientHeight
      const ratio = Math.min(1.5, devicePixelRatio, Math.sqrt(2400000 / (w * h)))
      canvas.width = w * ratio
      canvas.height = h * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      sync()
    })
    // Exclude the sticky header and anchor gap. At #games the hero is still geometrically
    // onscreen behind them, so a plain viewport observer would keep the sky rendering.
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting
        scene.dataset.inView = String(visible)
        if (!visible) reset()
        sync()
      },
      { rootMargin: "-88px 0px 0px" },
    )
    function reset() {
      goalX = goalY = 0
      near = false
    }
    function aim(e: PointerEvent) {
      if (!scene || !e.isPrimary || e.pointerType === "touch") return
      const box = scene.getBoundingClientRect()
      near = true
      goalX = (2 * (e.clientX - box.left)) / w - 1
      goalY = (2 * (e.clientY - box.top)) / h - 1
    }
    function launch(e: MouseEvent) {
      if (!scene || (e.target as Element).closest("button,a")) return
      const box = scene.getBoundingClientRect()
      originX = e.clientX - box.left
      originY = e.clientY - box.top
      boostAt = performance.now()
    }
    observer.observe(scene)
    resize.observe(scene)
    const abort = new AbortController(),
      options = { signal: abort.signal }
    document.addEventListener("visibilitychange", sync, options)
    if (!paused) {
      scene.addEventListener("pointermove", aim, options)
      scene.addEventListener("pointerleave", reset, options)
      scene.addEventListener("click", launch, options)
      window.addEventListener("blur", reset, options)
    }
    return () => {
      reset()
      abort.abort()
      observer.disconnect()
      resize.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [ref, paused, color])
}

// Keep the orbit behind the composition: no eye-tracking or articulated overlays.
function SceneOrbit() {
  return (
    <svg className="scene-orbit" viewBox="0 0 1536 1024" fill="none" stroke="currentColor" aria-hidden="true">
      <g transform="translate(946 464)" className="orbit">
        <circle
          className="bearing"
          r="497"
          strokeWidth="1.5"
          strokeDasharray="274 56 3 9 127 89 494 164"
        />
        <circle className="bearing reverse" r="512" strokeWidth="7" strokeDasharray="1 14" />
        <circle r="547" strokeWidth="1" strokeDasharray="455 212 6 32" />
      </g>
    </svg>
  )
}
export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const { tone, color, paused, setTone } = useMotion()
  useScene(ref, paused, color)
  return (
    <section
      id="home-section"
      className="hero"
      ref={ref}
      aria-labelledby="identity"
    >
      <div aria-hidden="true" className="scenery">
        <div className="pilot">
          <img src={art("pilot")} alt="" width="1536" height="1024" fetchPriority="high" />
          <SceneOrbit />
        </div>
        <div className="instrument">
          <span />
          <span />
          <span />
          <span />
        </div>
        <canvas />
      </div>
      <div className="wrap hero-grid">
        <div className="intro">
          <div className="status mono">
            <i />
            Available for work
          </div>
          <h1 id="identity" aria-label="Art Zolina III">
            Art
            <br />
            Zolina <span className="sr-only">III</span>
            <span className="third" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </h1>
          <p className="role">
            Game Developer <em>&amp;</em> Web Engineer
          </p>
          <p className="summary">
            I build original games and the web platform behind Tumaogames. Based in the Philippines
            with 10+ years in game and web development.
          </p>
          <div className="actions">
            <Button asChild size="lg" className="cta">
              <a href="#games">
                <Gamepad2 />
                Explore games
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="cta">
              <a download href={resume}>
                <Download />
                Download CV
              </a>
            </Button>
          </div>
        </div>
        <div className="console" role="group" aria-label="Scene controls">
          <ToggleGroup
            type="single"
            value={tone}
            onValueChange={(v) => {
              if (v) setTone(v)
            }}
            aria-label="Color theme"
            spacing={1}
          >
            {spectra.map(([name, clr]) => (
              <ToggleGroupItem key={name} value={name} title={name} aria-label={name + " theme"}>
                <span style={{ backgroundColor: clr }} />
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <MotionSwitch />
        </div>
      </div>
    </section>
  )
}
export function Location() {
  return (
    <span className="location mono">
      <MapPin /> Kalibo, Philippines
    </span>
  )
}
