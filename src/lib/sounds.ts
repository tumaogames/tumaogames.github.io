// Original, local CC0 recordings. See portfolio-assets/sfx/SOURCE.md.
export type Cue = "hover" | "click" | "open" | "close" | "confirm"
const clips: Record<Cue, {file: string; volume: number}> = {
  hover: {file: "tick_001.ogg", volume: .12},
  click: {file: "click_001.ogg", volume: .24},
  open: {file: "open_001.ogg", volume: .21},
  close: {file: "close_001.ogg", volume: .20},
  confirm: {file: "confirmation_001.ogg", volume: .20},
}

// Nothing is fetched or constructed until an opted-in interaction requests a clip.
export class ClipBank {
  private bank = new Map<Cue,HTMLAudioElement>()
  private active?: HTMLAudioElement
  private lastHover = -Infinity
  private lastAction = -Infinity

  private pause(el: HTMLAudioElement) {
    el.pause()
    try { el.currentTime = 0 } catch { /* Not yet decoded. */ }
  }

  play(cue: Cue) {
    const now = performance.now()
    if (cue === "hover") {
      if (now - this.lastHover < 220 || now - this.lastAction < 180 ||
          (this.active && !this.active.paused && !this.active.ended)) return
      this.lastHover = now
    } else {
      if (cue === "click" && now - this.lastAction < 65) return
      this.lastAction = now
    }
    if (this.active) this.pause(this.active)
    let el = this.bank.get(cue)
    if (!el) {
      el = new Audio()
      el.preload = "none"
      el.volume = clips[cue].volume
      el.src = "portfolio-assets/sfx/" + clips[cue].file
      this.bank.set(cue, el)
    }
    this.active = el
    // Playback policies or unavailable media must never disrupt the actual UI action.
    try { void el.play().catch(() => {}) } catch { /* Optional feedback only. */ }
  }

  stop(release = false) {
    for (const el of this.bank.values()) {
      this.pause(el)
      if (release) {
        el.removeAttribute("src")
        el.load()
      }
    }
    if (release) this.bank.clear()
    this.active = undefined
    this.lastHover = this.lastAction = -Infinity
  }
}
