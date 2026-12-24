import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { attachParticles } from "@/lib/particles"
import { attachHover, attachEntrances } from "@/lib/tweens"

export const spectra = [
  ["Ice", "#56f4f2"],
  ["Violet", "#c2a1ff"],
  ["Amber", "#ffb565"],
]
type Settings = {
  tone: string
  color: string
  paused: boolean
  setTone: (tone: string) => void
  toggle: () => void
}
const MotionContext = createContext<Settings | null>(null)
export function useMotion() {
  const settings = useContext(MotionContext)
  if (!settings) throw new Error("Motion controls require MotionProvider")
  return settings
}
export function MotionProvider({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [tone, setTone] = useState("Ice")
  const [paused, setPaused] = useState(true)
  const color = spectra.find(([n]) => tone === n)?.[1] ?? spectra[0][1]
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)")
    const reset = () => setPaused(media.matches)
    reset()
    try {
      const saved = sessionStorage.getItem("az-tone")
      if (saved && spectra.some(([name]) => name === saved)) setTone(saved)
      if (sessionStorage.getItem("az-motion") === "paused") setPaused(true)
    } catch {
      /* Storage can be unavailable in a local file preview. */
    }
    media.addEventListener("change", reset)
    return () => media.removeEventListener("change", reset)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.spectrum = tone
    document.documentElement.dataset.paused = String(paused)
  }, [paused, tone])
  useEffect(() => {
    if (!paused && canvas.current) return attachParticles(canvas.current, color)
  }, [paused, color])
  useEffect(() => {
    if (paused) return
    const disposeHover = attachHover(),
      disposeEntrances = attachEntrances()
    return () => {
      disposeHover()
      disposeEntrances()
    }
  }, [paused])
  function choose(value: string) {
    setTone(value)
    try {
      sessionStorage.setItem("az-tone", value)
    } catch {
      /* optional preference */
    }
  }
  function toggle() {
    setPaused(!paused)
    try {
      sessionStorage.setItem("az-motion", paused ? "on" : "paused")
    } catch {
      /* optional preference */
    }
  }
  return (
    <MotionContext.Provider value={{ tone, color, paused, setTone: choose, toggle }}>
      {children}
      <canvas ref={canvas} aria-hidden="true" className="pointer-fx" width="1" height="1" />
    </MotionContext.Provider>
  )
}
export function MotionSwitch() {
  const { paused, toggle } = useMotion()
  const label = paused ? "Play motion" : "Pause motion"
  return (
    <Button
      size="icon"
      className="motion-switch"
      variant="ghost"
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      {paused ? <Play /> : <Pause />}
    </Button>
  )
}
