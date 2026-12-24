// Analytic underdamped oscillator x'' + 2*zeta*omega*x' + omega^2*(x-target)=0.
export type Spring = { value: number; velocity: number; target: number }
export function spring(value=0): Spring { return {value, velocity:0, target:value} }

export function advanceSpring(s: Spring, dt: number, omega=23, zeta=.82) {
  if(dt<=0 || !Number.isFinite(dt)) return
  const t=Math.min(dt,.05), decay=zeta*omega, wd=omega*Math.sqrt(1-zeta*zeta)
  const p=s.value-s.target, q=(s.velocity+decay*p)/wd
  const c=Math.cos(wd*t),sn=Math.sin(wd*t),e=Math.exp(-decay*t)
  s.value=s.target+e*(p*c+q*sn)
  s.velocity=e*((-decay*p+wd*q)*c+(-wd*p-decay*q)*sn)
  if(Math.abs(s.value-s.target)<.002 && Math.abs(s.velocity)<.02) {
    s.value=s.target;s.velocity=0
  }
}
export const settled = (s: Spring) => s.value===s.target && s.velocity===0
