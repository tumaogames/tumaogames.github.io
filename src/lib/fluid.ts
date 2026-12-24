// Low-resolution, cell-unit incompressible fluid. Velocities live on staggered MAC faces:
// u(i,j) at (i,j+.5), v(i,j) at (i+.5,j); pressure/dye at cell centers.
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const speedLimit = 28

function sample(a: Float32Array, w: number, h: number, x: number, y: number) {
  x = clamp(x, 0, w - 1)
  y = clamp(y, 0, h - 1)
  const i = Math.floor(x), j = Math.floor(y)
  const k = Math.min(i + 1, w - 1), l = Math.min(j + 1, h - 1)
  const fx = x - i, fy = y - j
  return (a[j * w + i] * (1 - fx) + a[j * w + k] * fx) * (1 - fy)
    + (a[l * w + i] * (1 - fx) + a[l * w + k] * fx) * fy
}

export function fluidGrid(width: number, height: number) {
  const cell = Math.max(13, width / 82, height / 56)
  return [Math.max(8, Math.round(width / cell)), Math.max(8, Math.round(height / cell))] as const
}

export class FluidField {
  u: Float32Array
  v: Float32Array
  dye: Float32Array
  private uNext: Float32Array
  private vNext: Float32Array
  private dNext: Float32Array
  private pressure: Float32Array
  private pNext: Float32Array
  private divergence: Float32Array

  readonly w: number
  readonly h: number

  constructor(w: number, h: number) {
    if (!Number.isInteger(w) || !Number.isInteger(h) || w < 2 || h < 2 || w * h > 5000)
      throw new RangeError("Invalid fluid grid")
    this.w = w
    this.h = h
    this.u = new Float32Array((w + 1) * h)
    this.v = new Float32Array(w * (h + 1))
    this.dye = new Float32Array(w * h)
    this.uNext = new Float32Array(this.u.length)
    this.vNext = new Float32Array(this.v.length)
    this.dNext = new Float32Array(this.dye.length)
    this.pressure = new Float32Array(this.dye.length)
    this.pNext = new Float32Array(this.dye.length)
    this.divergence = new Float32Array(this.dye.length)
  }

  // Smooth, localized dye and bounded momentum/vorticity injection. The walls remain solid.
  impulse(nx: number, ny: number, fx: number, fy: number, dye = 0.7, swirl = 5) {
    if (![nx, ny, fx, fy, dye, swirl].every(Number.isFinite)) return
    const { w, h, u, v } = this, stride = w + 1
    const x = clamp(nx, 0, 1) * w, y = clamp(ny, 0, 1) * h
    fx = clamp(fx, -14, 14)
    fy = clamp(fy, -14, 14)
    swirl = clamp(swirl, -9, 9)
    const radius = Math.max(2.6, Math.min(5.5, Math.min(w, h) * 0.12))
    const decay = 2.8 / (radius * radius)
    for (let j = Math.max(0, Math.floor(y-radius)); j <= Math.min(h-1, Math.ceil(y+radius)); j++) {
      for (let i = Math.max(0, Math.floor(x-radius)); i <= Math.min(w-1, Math.ceil(x+radius)); i++) {
        const dx = i + .5 - x, dy = j + .5 - y
        const q = Math.exp(-(dx*dx + dy*dy)*decay)
        const k = j*w+i
        this.dye[k] = clamp(this.dye[k] + clamp(dye, 0, 1.5)*q, 0, 2)
      }
    }
    for (let j = Math.max(0, Math.floor(y-radius)); j <= Math.min(h-1, Math.ceil(y+radius)); j++) {
      for (let i = Math.max(1, Math.floor(x-radius)); i <= Math.min(w-1, Math.ceil(x+radius)); i++) {
        const dx = i-x, dy = j+.5-y, q = Math.exp(-(dx*dx+dy*dy)*decay)
        const k = j*stride+i
        u[k] = clamp(u[k] + (fx - swirl*dy/radius)*q, -speedLimit, speedLimit)
      }
    }
    for (let j = Math.max(1, Math.floor(y-radius)); j <= Math.min(h-1, Math.ceil(y+radius)); j++) {
      for (let i = Math.max(0, Math.floor(x-radius)); i <= Math.min(w-1, Math.ceil(x+radius)); i++) {
        const dx = i+.5-x, dy = j-y, q = Math.exp(-(dx*dx+dy*dy)*decay)
        const k = j*w+i
        v[k] = clamp(v[k] + (fy + swirl*dx/radius)*q, -speedLimit, speedLimit)
      }
    }
  }

  divergenceRms() {
    const {w,h,u,v} = this, s=w+1
    let sum=0
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
      const a=j*s+i,b=j*w+i
      const q=u[a+1]-u[a]+v[b+w]-v[b]
      sum+=q*q
    }
    return Math.sqrt(sum/(w*h))
  }

  // Solve the discrete pressure Poisson equation with Neumann walls. The divergence
  // and pressure gradient use the same face-to-cell stencil, not mismatched centered derivatives.
  project(iterations = 18) {
    const {w,h,u,v,divergence:d} = this, s=w+1
    let p=this.pressure, next=this.pNext
    p.fill(0)
    for(let j=0;j<h;j++){u[j*s]=0;u[j*s+w]=0}
    for(let i=0;i<w;i++){v[i]=0;v[h*w+i]=0}
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
      const a=j*s+i,k=j*w+i
      d[k]=u[a+1]-u[a]+v[k+w]-v[k]
    }
    for(let n=0;n<iterations;n++) {
      for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
        const k=j*w+i
        let sum=0,count=0
        if(i>0){sum+=p[k-1];count++}
        if(i<w-1){sum+=p[k+1];count++}
        if(j>0){sum+=p[k-w];count++}
        if(j<h-1){sum+=p[k+w];count++}
        next[k]=(sum-d[k])/count
      }
      const tmp=p;p=next;next=tmp
    }
    for(let j=0;j<h;j++) for(let i=1;i<w;i++) {
      const k=j*w+i;u[j*s+i]-=p[k]-p[k-1]
    }
    for(let j=1;j<h;j++) for(let i=0;i<w;i++) {
      const k=j*w+i;v[k]-=p[k]-p[k-w]
    }
    this.pressure=p;this.pNext=next
  }

  step(seconds: number) {
    if (!Number.isFinite(seconds) || seconds <= 0) return
    const dt=Math.min(1/24,seconds)
    const {w,h}=this,s=w+1
    this.project(14)
    const u=this.u,v=this.v,un=this.uNext,vn=this.vNext
    const drag=Math.exp(-dt*1.25)
    un.fill(0);vn.fill(0)
    // Semi-Lagrangian self-advection by backtracing through the projected velocity.
    for(let j=0;j<h;j++) for(let i=1;i<w;i++) {
      const k=j*s+i
      const vy=sample(v,w,h+1,i-.5,j+.5)
      un[k]=drag*sample(u,s,h,i-dt*u[k],j-dt*vy)
    }
    for(let j=1;j<h;j++) for(let i=0;i<w;i++) {
      const k=j*w+i
      const ux=sample(u,s,h,i+.5,j-.5)
      vn[k]=drag*sample(v,w,h+1,i-dt*ux,j-dt*v[k])
    }
    this.u=un;this.uNext=u;this.v=vn;this.vNext=v
    this.project()
    // Transport a passive dye scalar using the newly projected velocity, with dissipation.
    const fade=Math.exp(-dt*.82),d=this.dye,dn=this.dNext
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
      const k=j*w+i,a=j*s+i
      const ux=(this.u[a]+this.u[a+1])*.5,vy=(this.v[k]+this.v[k+w])*.5
      dn[k]=fade*sample(d,w,h,i-dt*ux,j-dt*vy)
    }
    this.dye=dn;this.dNext=d
  }
}
