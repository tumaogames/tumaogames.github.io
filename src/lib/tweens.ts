import { spring, advanceSpring, settled, type Spring } from "@/lib/spring"

// One delegated pointer listener and one RAF for all current/returning interactions.
// The analytic oscillator drives decoration, while keyboard/touch remain CSS-native.
type HoverState = { el: HTMLElement; kind: "panel" | "button"; a: Spring; b: Spring; lift: Spring }
export function attachHover() {
  let panel: HTMLElement | null = null, button: HTMLElement | null = null
  let frame=0,last=0,x=0,y=0,dirty=false
  const states=new Map<HTMLElement,HoverState>()
  const controller=new AbortController()
  const opts={signal:controller.signal,passive:true}
  const clamp=(v:number)=>Math.max(0,Math.min(1,v))
  function clear(el: HTMLElement) {
    el.removeAttribute("data-hover")
    el.removeAttribute("data-spring")
    for (const k of ["--pitch","--yaw","--lift","--x","--y","--mx","--my"]) el.style.removeProperty(k)
    states.delete(el)
  }
  function reset() {
    cancelAnimationFrame(frame);frame=0;last=0;dirty=false
    for(const el of states.keys()) clear(el)
    panel=null;button=null
  }
  function retire(el: HTMLElement|null) {
    if(!el) return
    const state=states.get(el)
    el.removeAttribute("data-hover")
    if(state) state.a.target=state.b.target=state.lift.target=0
  }
  function target(el: HTMLElement,kind:HoverState["kind"]) {
    let state=states.get(el)
    if(!state) {
      // Bound returning elements even when the cursor moves quickly across a dense gallery.
      if(states.size>=8) {
        const old=[...states.keys()].find(e=>e!==panel && e!==button)
        if(old) clear(old)
      }
      state={el,kind,a:spring(),b:spring(),lift:spring()}
      states.set(el,state)
    }
    el.dataset.hover="true"
    el.dataset.spring="true"
    const rect=el.getBoundingClientRect()
    if(rect.width<=0 || rect.height<=0) return
    const px=clamp((x-rect.left)/rect.width),py=clamp((y-rect.top)/rect.height)
    if(kind==="panel") {
      const depth=el.classList.contains("platform")?1.6:3
      state.a.target=(1-2*py)*depth
      state.b.target=(2*px-1)*depth
      state.lift.target=el.classList.contains("platform")?0:-3
      el.style.setProperty("--x",px*100+"%")
      el.style.setProperty("--y",py*100+"%")
    } else {
      // Move the icon/decorative child, not the actionable button's hit area.
      state.a.target=(px-.5)*8
      state.b.target=(py-.5)*6
    }
  }
  function update(now:number) {
    frame=0
    const dt=last?Math.min(.05,(now-last)/1000):1/60;last=now
    if(dirty) {
      dirty=false
      if(panel?.isConnected) target(panel,"panel")
      if(button?.isConnected) target(button,"button")
    }
    let moving=false
    for(const [el,s] of states) {
      if(!el.isConnected){clear(el);continue}
      for(const axis of [s.a,s.b,s.lift]) advanceSpring(axis,dt)
      if(s.kind==="panel") {
        el.style.setProperty("--pitch",s.a.value.toFixed(3)+"deg")
        el.style.setProperty("--yaw",s.b.value.toFixed(3)+"deg")
        el.style.setProperty("--lift",s.lift.value.toFixed(3)+"px")
      } else {
        el.style.setProperty("--mx",s.a.value.toFixed(3)+"px")
        el.style.setProperty("--my",s.b.value.toFixed(3)+"px")
      }
      const still=!settled(s.a)||!settled(s.b)||!settled(s.lift)
      if(still) moving=true
      else if(el!==panel && el!==button) clear(el)
    }
    if(moving||dirty) frame=requestAnimationFrame(update)
    else last=0
  }
  function pointer(e: PointerEvent) {
    if(e.pointerType!=="mouse" || !(e.target instanceof Element)) return
    const nextPanel=e.target.closest<HTMLElement>(".tile,.piece,.platform")
    const nextButton=e.target.closest<HTMLElement>(".cta,.talk,.desktop-nav a,.mark,.link,.network")
    if(panel!==nextPanel){retire(panel);panel=nextPanel}
    if(button!==nextButton){retire(button);button=nextButton}
    x=e.clientX;y=e.clientY;dirty=true
    if(!frame&&(panel||button||states.size)) frame=requestAnimationFrame(update)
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
            { translate: "0 12px" },
            { translate: "0 0" },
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
  function focus(event: FocusEvent) {
    if(!(event.target instanceof Element)) return
    for(const animation of running) {
      const target=(animation.effect as KeyframeEffect|null)?.target
      if(target?.contains(event.target)) animation.cancel()
    }
  }
  document.addEventListener("focusin",focus)
  return () => {
    document.removeEventListener("focusin",focus)
    additions.disconnect()
    observer.disconnect()
    running.forEach((a) => a.cancel())
    running.clear()
  }
}
