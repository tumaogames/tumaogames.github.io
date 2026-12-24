// One delegated listener covers newly filtered cards and gallery tabs.
export function attachHover() {
  let panel: HTMLElement | null = null,
    button: HTMLElement | null = null,
    frame = 0,
    x = 0,
    y = 0
  const controller = new AbortController()
  const opts = { signal: controller.signal, passive: true }
  function clear(element: HTMLElement | null) {
    if (!element) return
    element.removeAttribute("data-hover")
    for (const key of ["--pitch", "--yaw", "--x", "--y", "--mx", "--my"])
      element.style.removeProperty(key)
  }
  function reset() {
    cancelAnimationFrame(frame)
    frame = 0
    clear(panel)
    clear(button)
    panel = null
    button = null
  }
  function update() {
    frame = 0
    const a = panel?.getBoundingClientRect(),
      b = button?.getBoundingClientRect()
    if (panel && a) {
      const px = Math.max(0, Math.min(1, (x - a.left) / a.width))
      const py = Math.max(0, Math.min(1, (y - a.top) / a.height))
      const depth = panel.classList.contains("platform") ? 2 : 5
      panel.style.setProperty("--pitch", (1 - 2 * py) * depth + "deg")
      panel.style.setProperty("--yaw", (2 * px - 1) * depth + "deg")
      panel.style.setProperty("--x", px * 100 + "%")
      panel.style.setProperty("--y", py * 100 + "%")
      panel.dataset.hover = "true"
    }
    if (button && b) {
      button.style.setProperty("--mx", ((x - b.left) / b.width - 0.5) * 10 + "px")
      button.style.setProperty("--my", ((y - b.top) / b.height - 0.5) * 7 + "px")
      button.dataset.hover = "true"
    }
  }
  function pointer(e: PointerEvent) {
    if (e.pointerType !== "mouse" || !(e.target instanceof Element)) return
    const nextPanel = e.target.closest<HTMLElement>(".tile,.piece,.platform")
    const nextButton = e.target.closest<HTMLElement>(
      ".cta,.talk,.desktop-nav a,.mark,.link,.network",
    )
    if (panel !== nextPanel) {
      clear(panel)
      panel = nextPanel
    }
    if (button !== nextButton) {
      clear(button)
      button = nextButton
    }
    x = e.clientX
    y = e.clientY
    if (!frame && (panel || button)) frame = requestAnimationFrame(update)
  }
  // Keep the physical response visible after a short tap or a keyboard activation.
  const pulses = new Map<HTMLElement, number>()
  function activate(event: MouseEvent) {
    if (!(event.target instanceof Element)) return
    const target = event.target.closest<HTMLElement>("a,button")
    if (!target) return
    window.clearTimeout(pulses.get(target))
    target.dataset.cycle = "true"
    pulses.set(
      target,
      window.setTimeout(() => {
        delete target.dataset.cycle
        pulses.delete(target)
      }, 510),
    )
  }
  document.addEventListener("click", activate, { ...opts, capture: true })
  window.addEventListener("pointermove", pointer, opts)
  window.addEventListener("scroll", reset, opts)
  window.addEventListener("blur", reset, opts)
  document.addEventListener("pointerleave", reset, opts)
  document.addEventListener("visibilitychange", reset, opts)
  document.addEventListener("keydown", reset, opts)
  return () => {
    controller.abort()
    for (const [target, timer] of pulses) {
      window.clearTimeout(timer)
      delete target.dataset.cycle
    }
    pulses.clear()
    reset()
  }
}

export function attachEntrances() {
  const running = new Set<Animation>()
  const targets =
    ".section-heading, .platform, .about-copy, .contact .wrap, .game, .piece, .subpage > h1, .studio > div"
  function play(el: Element, frames: Keyframe[], duration: number, delay: number) {
    const animation = el.animate(frames, {
      duration,
      delay,
      easing: "cubic-bezier(.19,.85,.23,1)",
      fill: "backwards",
    })
    running.add(animation)
    animation.onfinish = animation.oncancel = () => running.delete(animation)
  }
  // Never hide content while waiting for the observer. Only tween elements entering the viewport.
  const observer = new IntersectionObserver(
    (entries) => {
      let index = 0
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        if (target.matches(":focus-within,:hover") || document.hidden) continue
        play(
          target,
          [
            { opacity: 0.22, translate: "0 24px" },
            { opacity: 1, translate: "0 0" },
          ],
          530,
          Math.min(index++, 4) * 58,
        )
      }
    },
    { threshold: 0.04 },
  )
  const track = (element: Element) => {
    if (element.matches(targets)) observer.observe(element)
    element.querySelectorAll(targets).forEach((el) => observer.observe(el))
  }
  const main = document.querySelector("main")!
  track(main)
  const additions = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) if (node instanceof Element) track(node)
      for (const node of record.removedNodes)
        if (node instanceof Element) {
          observer.unobserve(node)
          node.querySelectorAll(targets).forEach((el) => observer.unobserve(el))
        }
    }
  })
  additions.observe(main, { childList: true, subtree: true })
  return () => {
    additions.disconnect()
    observer.disconnect()
    running.forEach((a) => a.cancel())
    running.clear()
  }
}
