import assert from "node:assert/strict"
import { FluidField, fluidGrid } from "../src/lib/fluid.ts"
import { spring, advanceSpring, settled } from "../src/lib/spring.ts"

const mass=f=>f.dye.reduce((sum,x)=>sum+x,0)
function center(f) {
  let sum=0,m=0
  for(let j=0;j<f.h;j++) for(let i=0;i<f.w;i++) {
    const d=f.dye[j*f.w+i];sum+=d*i;m+=d
  }
  return sum/m
}
function walls(f) {
  for(let j=0;j<f.h;j++) {
    assert.equal(f.u[j*(f.w+1)],0)
    assert.equal(f.u[j*(f.w+1)+f.w],0)
  }
  for(let i=0;i<f.w;i++) {
    assert.equal(f.v[i],0)
    assert.equal(f.v[f.h*f.w+i],0)
  }
}
const zero=new FluidField(18,12)
zero.step(1/30)
assert.equal(mass(zero),0)
assert.equal(zero.divergenceRms(),0)
for(const [w,h] of [[8,8],fluidGrid(390,650),fluidGrid(1366,616),fluidGrid(1920,820)]) {
  const f=new FluidField(w,h)
  f.impulse(.4,.5,10,2,1.05,5)
  const before=f.divergenceRms(),initialX=center(f),initialMass=mass(f)
  f.project(25)
  const after=f.divergenceRms()
  assert.ok(after < before*.7, "Pressure projection must reduce divergence")
  walls(f)
  for(let i=0;i<20;i++) f.step(1/30)
  assert.ok(Math.abs(center(f)-initialX)>.06,"Dye must move under the projected velocity")
  for(let i=0;i<100;i++) f.step(1/30)
  assert.ok(mass(f)<initialMass*.35,"Passive dye decays without input")
  assert.ok([...f.u,...f.v,...f.dye].every(Number.isFinite))
  walls(f)
  console.log("Fluid grid",w,h,"projection",before.toFixed(4),"->",after.toFixed(4),"mass decay",Math.round(100*mass(f)/initialMass)+"% remaining")
}
const values=[]
for(const hz of [30,60,120]) {
  const s=spring();s.target=4
  for(let i=0;i<hz/2;i++)advanceSpring(s,1/hz)
  values.push(s.value)
  for(let i=0;i<hz;i++)advanceSpring(s,1/hz)
  assert.ok(settled(s))
  s.target=0
  for(let i=0;i<hz;i++)advanceSpring(s,1/hz)
  assert.ok(settled(s))
}
assert.ok(Math.max(...values)-Math.min(...values)<.003,"Spring response must be frame-rate independent")
console.log("Fluid and analytic spring numerical checks passed")
