import {build} from 'esbuild'
import assert from 'node:assert/strict'
const noop=()=>{}
const fake=new Proxy({createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop})
global.document={createElement:()=>({getContext:()=>fake})}
const {outputFiles:[file]}=await build({stdin:{contents:`
 export * from './src/survival.js'
 export * from './src/world.js'
 export * from './src/actors.js'
 export * from './src/buildings.js'
 export * from './src/landscape.js'
`,resolveDir:process.cwd()},write:false,format:'esm',bundle:true,loader:{'.jpg':'dataurl','.mp3':'dataurl'}})
const {campaign,levels,weapons,clear,buildings,landscape,actors,outsideFree:free,solid,places,inMosque,mosqueStop}=await import('data:text/javascript;base64,'+Buffer.from(file.contents).toString('base64'))
buildings();landscape();actors()
let seed=123
const events=[]
const game=campaign(kind=>events.push(kind),()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296))
const {s}=game,dt=.04
game.start(0)
game.equip(2)
assert.equal(s.weapon,1)
game.update(dt,{fire:true})
assert.equal(s.ammo[1],35)
game.reload()
for(let i=0;i<41;i++)game.update(dt,{})
assert.equal(s.ammo[1],36)
game.equip(0)
assert.equal(s.weapon,0)
for(let i=0;i<900&&s.phase==='fight';i++)game.update(dt,{})
assert.equal(s.phase,'lost')
game.start(2);game.equip(2)
assert.equal(s.weapon,2)
game.grenade();game.grenade()
assert.equal(s.grenades,2)
for(let i=0;i<27;i++)game.update(dt,{})
assert.ok(events.includes('blast'))
assert.ok(s.kills>0)
assert.equal(levels.length,10)
// A deterministic player aims at the closest visible head and uses only
// normal inputs and magazine limits. This checks spawns, routes and endings.
for(const [index,level] of levels.entries()){
 game.start(index)
 assert.equal(s.spawned,9+index)
 for(let i=0;i<2500&&s.phase==='fight';i++){
  const dist=e=>Math.hypot(s.x-e.x,s.z-e.z)
  const target=s.enemies.filter(e=>clear(s,e)).sort((a,b)=>dist(a)-dist(b))[0]
  if(target){
   s.yaw=Math.atan2(s.x-target.x,s.z-target.z)
   s.pitch=Math.atan2(1.63*target.scale+target.ground-1.6,dist(target))
   if(s.reload&&dist(target)<7)game.grenade()
  }
  game.update(dt,{fire:!!target})
  assert.equal(s.kills+s.enemies.length,s.spawned)
  assert.ok(s.enemies.every(e=>free(e.x,e.z,.21)))
  assert.ok(s.ammo[s.weapon]>=0&&s.ammo[s.weapon]<=weapons[s.weapon].size)
 }
 console.log(level.name,s.phase,s.kills,s.health,Math.round(s.elapsed)+'s')
 assert.equal(s.kills,level.count)
 assert.equal(s.phase,index===9?'won':'clear')
}
// Moving to another outdoor stop must repopulate the chase without granting
// extra supplies, losing progress, or spawning an enemy inside a wall.
game.start(0)
game.update(dt,{fire:true})
game.grenade()
for(let i=0;i<27;i++)game.update(dt,{})
const progress=[s.kills,s.health,s.grenades,...s.ammo]
for(const p of places.filter(p=>p!==mosqueStop)){
 game.relocate({x:p.sx,z:p.sz,yaw:p.yaw})
 assert.ok(s.enemies.length>0,p.name)
 assert.ok(s.enemies.every(e=>free(e.x,e.z,.21)),p.name)
 assert.deepEqual([s.kills,s.health,s.grenades,...s.ammo],progress,p.name)
 game.update(dt,{})
 assert.equal(s.spawned,s.enemies.length+s.kills)
}
console.log('Travel during a wave passed at all',places.length-1,'outdoor stops')
game.start(0,{x:-32,z:12,yaw:0})
const quadrants=new Set(s.enemies.map(e=>Math.floor((Math.atan2(e.x-s.x,e.z-s.z)+Math.PI)*2/Math.PI)%4))
assert.equal(quadrants.size,4)
solid(0,0,1,3,3)
assert.equal(clear({x:-2,z:0},{x:2,z:0}),false)
console.log('Survival, loss, retry, grenades, weapons, cover and victory passed.')

let blast
const check=campaign((event,pos)=>{if(event==='blast')blast=pos})
const court={x:-7,z:116,yaw:Math.PI}
assert.equal(check.start(0,court),false)
assert.equal(check.s.phase,'home')
check.start(0,{...court,z:98})
assert.equal(check.relocate(court),false)
assert.equal(clear(check.s,court,0,8),false)
check.grenade()
for(let i=0;i<300;i++){
 check.update(dt,{},court)
 assert.equal(check.s.z,98)
 for(const e of [...check.s.enemies,...check.s.bombs])assert.ok(!inMosque(e.x,e.z))
}
assert.ok(blast&&!inMosque(blast.x,blast.z))
console.log('Mosque excludes combat, pursuit and projectiles')
