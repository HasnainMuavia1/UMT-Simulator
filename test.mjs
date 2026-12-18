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
