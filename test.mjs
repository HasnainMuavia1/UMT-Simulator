import {build} from 'esbuild'
import assert from 'node:assert/strict'
const noop=()=>{}
const fake=new Proxy({createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop})
global.document={createElement:()=>({getContext:()=>fake})}
const {outputFiles:[file]}=await build({stdin:{contents:`export * from './src/world.js';export * from './src/actors.js';export * from './src/buildings.js';export * from './src/art.js';export * from './src/landscape.js'`,resolveDir:process.cwd()},write:false,format:'esm',bundle:true,loader:{'.jpg':'dataurl'}})
const b=await import('data:text/javascript;base64,'+Buffer.from(file.contents).toString('base64'))
b.buildings();b.landscape()
const riders=b.actors();b.bake(b.city)
console.log('Batches',b.city.children.length,'triangles',b.city.children.reduce((sum,m)=>sum+m.geometry.attributes.position.count/3,0),'barriers',b.blocks.length)
for(const batch of b.city.children){batch.geometry.computeBoundingSphere();assert.ok(Number.isFinite(batch.geometry.boundingSphere.radius))}
for(let i=0;i<12;i++){b.wave(i);riders.update(i,0,-15);for(let m of riders.rides)m.animate(i)}
assert.equal(b.places.length,42)
assert.deepEqual([...b.circuit].sort((a,b)=>a-b),b.places.map(d=>d.i))
const gate=b.gate, sai=b.places[12]
assert.ok((sai.x-gate.sx)*Math.cos(gate.yaw)-(sai.z-gate.sz)*Math.sin(gate.yaw)<0,'SAI must be to the right')
assert.ok(-(sai.x-gate.sx)*Math.sin(gate.yaw)-(sai.z-gate.sz)*Math.cos(gate.yaw)>0,'SAI must be ahead')
assert.ok(b.lots[13][1]-b.lots[13][3]/2>140&&Math.abs(b.lots[13][0]+7)<3,'SS2 behind mosque')
assert.ok(b.lots[12][0]>-129&&b.lots[12][1]>153,'SCA on the left when entering South Gate')
assert.ok(b.free(76,163)&&b.free(37,121),'Clear land behind SAI and on the former tower site')
for(let z=99;z<=138;z+=.2)assert.ok(b.free(-7,z,.28),'Prayer hall aisle '+z)
for(let z=126.4;z<=139.4;z+=.2)assert.ok(!b.free(2,z,.28),'Private gallery closed '+z)
const m=b.masjidEntry
for(let z=m.start;z<m.stairs;z+=.1){
 assert.ok(b.free(m.x,z,.42),'Unobstructed approach between benches')
 assert.ok(b.footing(m.x,z+.05)>b.footing(m.x,z),'Approach climbs towards the mosque')
}
for(const side of [-1,1])for(const z of [94,96.42,98.8]){
 assert.ok(!b.free(m.x+2.5*side,z,.28),'Stone benches block movement')
}
let rises=0,previous=b.footing(m.x,m.stairs-.001)
for(let i=0;i<=150;i++){
 const z=m.stairs+i*.01,h=b.footing(m.x,z)
 if(h>previous+.01)rises++
 assert.ok(h>=previous-1e-6&&h-previous<.16)
 assert.ok(b.footing(m.x+2,z)-b.footing(m.x+2,z-.01)<.005,'Continuous side strip')
 previous=h
}
assert.equal(rises,3)
assert.equal(previous,b.masjidFloor)
assert.equal(previous,b.footing(m.x,133))
console.log('Masjid slope, benches, three steps and side strip passed')
const entry=b.saiEntry
for(const side of [-1,0,1]){
 let prev=0
 for(let i=0;i<=140;i++){
  const t=1-i/140
  const x=entry.x+side*t*(entry.span+entry.half+.6)
  const z=entry.z-(entry.rampFront+entry.rampBack)/2-(side?0:t*6.65)
  assert.ok(b.free(x,z,.42),'SAI entrance must be clear from approach '+side)
  const y=b.footing(x,z)
  assert.ok(y>=prev&&y-prev<.13,'continuous ascent at SAI')
  prev=y
 }
 assert.equal(prev,entry.rise)
}
console.log('SAI stair and both ramp approaches reach the landing')
assert.equal(b.drivable(103,69.9),false)
assert.equal(b.drivable(95,-48),false)
for(let x=92;x<=117;x+=.125)assert.ok(b.drivable(x,82),'White car gate at '+x)
assert.ok(b.places[8].z<b.places[25].z&&b.places[25].z<b.gate.z)
assert.ok(b.gate.z-b.places[25].z<b.places[25].z-b.places[8].z)
let n=0, vertices=0
for(let radius of [.28,.42,1.29]){
 const nav=b.navigator(radius)
 for(const dest of b.places){
  for(let other of b.places){
   let [x,z]=b.nearest(other.sx,other.sz,radius)
   const label=radius+' '+other.name+' -> '+dest.name
   assert.ok(b.free(x,z,radius),label+' spawn')
   const route=nav(x,z,dest)
   for(const [u,v] of route){
    assert.ok(Math.hypot(u-x,v-z)<=Math.SQRT2+.01,label+' jump')
    if(radius>.35)assert.ok(!b.inMosque(u,v,radius),label)
    assert.ok(b.free(u,v,radius),label+' collision'); if(radius>1)assert.ok(b.drivable(u,v),label+' off road')
    assert.ok(b.free((x+u)*.5,(v+z)*.5,radius),label+' midpoint collision')
    if(radius>1)for(let k=1;k<6;k++)assert.ok(b.drivable(x+(u-x)*k/6,z+(v-z)*k/6),label+' edge')
    x=u;z=v;vertices++
   }
   const [dx,dz]=radius>1?b.parking(dest.x,dest.z):[dest.x,dest.z];assert.ok(route.length&&Math.hypot(x-dx,z-dz)<(radius>1?1.3:6.6),label+' unreachable')
   n++
  }
 }
 console.log('Passed',radius,'m clearance at all stops')
}
console.log('Passed',n,'routes with',vertices,'points in the 3D model')
