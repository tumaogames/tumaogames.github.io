import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { Volume2, VolumeX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ClipBank, type Cue } from "@/lib/sounds"

type SoundSettings = { enabled:boolean; toggle:(trusted:boolean)=>void; confirm:()=>void }
const SoundContext=createContext<SoundSettings|null>(null)
const selector='a[href],button,[role="button"],[role="tab"]'
function control(target: EventTarget|null) {
  if (!(target instanceof Element)) return null
  const el=target.closest<HTMLElement>(selector)
  if (!el || el.closest("[data-sound-control]") || el.matches(":disabled,[aria-disabled=true]")) return null
  return el
}

export function SoundProvider({children}:{children:ReactNode}) {
  const [enabled,setEnabled]=useState(false)
  const opted=useRef(false), armed=useRef(false)
  const bank=useRef<ClipBank|null>(null)
  function stop(release=false) {
    bank.current?.stop(release)
    if(release) bank.current=null
  }
  function play(cue:Cue) {
    if(!opted.current || !armed.current || document.hidden) return
    try {
      if(!bank.current) bank.current=new ClipBank()
      bank.current.play(cue)
    } catch { /* Audio is optional. */ }
  }
  useEffect(()=>{
    try {
      const saved=localStorage.getItem("az-sound-enabled")==="on"
      opted.current=saved;setEnabled(saved)
    } catch { /* Preference is optional. */ }
    // A remembered preference cannot produce audio on a new document until another
    // genuine activation occurs. Hover alone never arms sound.
    const abort=new AbortController(), opts={signal:abort.signal,passive:true}
    function click(event:MouseEvent) {
      if(!event.isTrusted || !opted.current || document.hidden) return
      const el=control(event.target)
      if(!el) return
      armed.current=true
      if(el.dataset.sound==="confirm") return // actual success callback handles it
      if(el.getAttribute("aria-haspopup")==="dialog") {
        play(el.getAttribute("aria-expanded")==="true"?"close":"open")
      } else if(el.matches('[data-slot="dialog-close"],[data-slot="sheet-close"],[aria-label="Close"]')) {
        play("close")
      } else play("click")
    }
    function hover(event:PointerEvent) {
      if(!event.isTrusted || event.pointerType!=="mouse" || !opted.current || !armed.current) return
      const el=control(event.target)
      if(!el || (event.relatedTarget instanceof Element && el.contains(event.relatedTarget))) return
      play("hover")
    }
    function key(event:KeyboardEvent) {
      if(event.isTrusted && event.key==="Escape" &&
        document.querySelector('[role="dialog"][data-state="open"]')) play("close")
    }
    function silence() {
      armed.current=false
      stop(true)
    }
    function visibility() { if(document.hidden) silence() }
    document.addEventListener("click",click,{...opts,capture:true})
    document.addEventListener("pointerover",hover,opts)
    document.addEventListener("keydown",key,{...opts,capture:true})
    document.addEventListener("visibilitychange",visibility,opts)
    window.addEventListener("blur",silence,opts)
    window.addEventListener("pagehide",silence,opts)
    return ()=>{abort.abort();silence()}
  },[])
  function toggle(trusted:boolean) {
    if(!trusted) return
    const next=!opted.current
    opted.current=next
    armed.current=next
    if(!next) stop(true)
    setEnabled(next)
    try { localStorage.setItem("az-sound-enabled",next?"on":"off") } catch { /* optional */ }
  }
  return <SoundContext.Provider value={{enabled,toggle,confirm:()=>play("confirm")}}>{children}</SoundContext.Provider>
}
export function useSound() {
  const value=useContext(SoundContext)
  if(!value) throw new Error("Sound controls require SoundProvider")
  return value
}
export function SoundSwitch() {
  const {enabled,toggle}=useSound()
  return <Button type="button" variant="ghost" className="sound-switch" data-sound-control
    aria-label="Sound effects" aria-pressed={enabled} title={enabled?"Mute sound effects":"Enable sound effects"}
    onClick={e=>toggle(e.nativeEvent.isTrusted)}>
    {enabled?<Volume2 aria-hidden="true"/>:<VolumeX aria-hidden="true"/>}
    <span className="sound-label" aria-hidden="true">Sound effects</span>
  </Button>
}
