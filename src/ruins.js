import {T,group,box,orb,rod,cyl,flat,bake,paint,plaque,matte} from './art.js'
import {blocks,roads,outsideFree,footing,inMosque} from './world.js'
import {state} from './surfaces.js'

// Game Mode only: the campus after the outbreak. Rubble at the feet of damaged
// buildings, burnt-out cars, abandoned checkpoints, blood and a red moon.
// Everything here is drawn only, so routes, tours and collisions are unchanged.
let seed=9071
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const nearMosque=(x,z)=>inMosque(x,z)||(Math.abs(x+7)<24&&z>95&&z<145)

function stain(dark){
 return paint(256,256,(g,w,h)=>{
  let s=31+dark*7
  const r=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
  for(let i=0;i<46;i++){
   const x=128+(r()-.5)*150*r(),y=128+(r()-.5)*150*r(),rad=4+r()*30*(1-Math.hypot(x-128,y-128)/140)
   g.fillStyle=`rgba(${dark?96:150},${dark?12:14},${dark?10:12},${.45+r()*.4})`
   g.beginPath();g.arc(x,y,Math.max(1,rad),0,6.283);g.fill()
  }
  // Flicks and droplets thrown outward.
  for(let i=0;i<70;i++){
   const a=r()*6.283,d=60+r()*62,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d
   g.fillStyle=`rgba(130,12,12,${.4+r()*.5})`;g.beginPath();g.arc(x,y,.8+r()*3.2,0,6.283);g.fill()
  }
 })
}
function trail(){
 return paint(128,512,(g,w,h)=>{
  let s=77
  const r=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
  for(let y=0;y<h;y+=2){
   const fade=1-y/h,x=64+Math.sin(y*.03)*14
   for(let k=0;k<3;k++){
    g.fillStyle=`rgba(110,12,11,${(.12+.3*r())*fade})`
    g.fillRect(x-18+k*12+r()*6,y,5+r()*8,3)
   }
  }
 })
}
export function ruins(root){
 const base=group(root),props=group(root)
 const stone=[0xcbb894,0x9a8f80,0x6d655b,0x8a4c37,0x3f3934,0xb3a890]
 const blood=matte(0xffffff,{map:stain(1),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,roughness:.35})
 const fresh=matte(0xffffff,{map:stain(0),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,roughness:.2})
 const drag=matte(0xffffff,{map:trail(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,roughness:.3})
 const ground=(x,z)=>footing(x,z)
 // A slumped heap of broken masonry with a slab or two and bent reinforcing bars.
 function heap(x,z,size,yaw){
  const y=ground(x,z),p=group(base,x,y,z,yaw)
  const n=8+Math.floor(size*6)
  for(let i=0;i<n;i++){
   const a=rand()*6.283,r=Math.sqrt(rand())*size,s=.12+rand()*.32*size
   const o=orb(p,stone[Math.floor(rand()*stone.length)],Math.cos(a)*r,s*.35*(1.2-r/size),Math.sin(a)*r,s*1.3,s*(.5+rand()*.5),s,1)
   o.rotation.set(rand()*3,rand()*3,rand()*3)
  }
  for(let i=0;i<1+size;i++){
   const slab=box(p,stone[i%2?1:5],(rand()-.5)*size,.2+rand()*.2,(rand()-.5)*size,.9+rand()*size,.14,.6+rand()*.5)
   slab.rotation.set((rand()-.5)*.9,rand()*3,(rand()-.5)*.7)
  }
  for(let i=0;i<3;i++){
   const sx=(rand()-.5)*size,sz=(rand()-.5)*size
   rod(p,0x5b3424,[sx,.1,sz],[sx+(rand()-.5)*.9,.6+rand()*.8,sz+(rand()-.5)*.9],.014,.014,5)
  }
 }
 // Facades of tall buildings shed debris along their feet, heavier at the corners.
 for(const b of blocks){
  if(b.h<6||Math.min(b.w,b.d)<3||nearMosque(b.x,b.z))continue
  const faces=[[1,0,b.w,b.d],[-1,0,b.w,b.d],[0,1,b.d,b.w],[0,-1,b.d,b.w]]
  for(const [fx,fz,reach,along] of faces){
   const count=Math.min(4,Math.floor(along/7))
   for(let i=0;i<count;i++){
    if(rand()<.3)continue
    const t=(rand()*2-1)*along*.9,out=reach+.6+rand()*.9
    const x=b.x+fx*out+(fz?t:0),z=b.z+fz*out+(fx?t:0)
    if(!outsideFree(x,z,.3)||nearMosque(x,z))continue
    heap(x,z,.8+rand()*1.4,rand()*6)
   }
  }
 }
 // Burnt-out cars left at the kerb, one on its side.
 const char=matte(0x1d1917,{roughness:.95}),rust=matte(0x5c3020,{roughness:.9}),soot=matte(0x0c0b0b,{roughness:1})
 function wreck(x,z,yaw,side){
  const y=ground(x,z),p=group(props,x,y,z,yaw)
  const body=group(p,0,side?.9:.05,0);if(side)body.rotation.x=Math.PI/2*.96
  box(body,char,0,.55,0,4.2,.62,1.75)
  box(body,rust,.2,.88,0,2.3,.08,1.6)
  box(body,soot,-.2,1.12,0,2,.52,1.52)
  for(const sx of [-1.35,1.3])for(const sz of [-.8,.8])cyl(body,0x252220,sx,.3,sz,.27,.27,.18,10).rotation.x=Math.PI/2
  box(body,rust,1.95,.5,0,.3,.36,1.6).rotation.z=.4
  if(!side)p.rotation.z=(rand()-.5)*.08
 }
 // Checkpoints: concrete barriers, sandbags, tape and a quarantine board.
 const concrete=matte(0xb1aca1),tape=matte(0xf1c21a,{emissive:0x302200}),bag=matte(0x8c7a58,{roughness:.97})
 function checkpoint(x,z,yaw){
  const y=ground(x,z),p=group(props,x,y,z,yaw)
  for(let i=-1;i<=1;i++){
   const b=group(p,i*2.1,0,(rand()-.5)*.4,(rand()-.5)*.25)
   box(b,concrete,0,.25,0,2,.5,.62);box(b,concrete,0,.68,0,2,.38,.3)
   box(b,0xb02a22,-.5,.6,.16,.45,.18,.01);box(b,0xb02a22,.5,.6,.16,.45,.18,.01)
  }
  for(let i=0;i<7;i++)orb(p,bag,-3.2+i*.5,.16,.9,.3,.15,.2)
  for(let i=0;i<5;i++)orb(p,bag,-3+i*.5,.42,.9,.29,.14,.2)
  for(const sx of [-4,4])cyl(p,0x3a3a38,sx,.55,-.6,.03,.04,1.1)
  const strip=box(p,tape,0,.95,-.6,8,.05,.01);strip.rotation.z=.02;strip.castShadow=false
  plaque(p,'QUARANTINE · NO ENTRY',0,1.45,.36,2.6,.42,'#8e1712','#fff3e0')
 }
 // Wrecks and checkpoints sit on the outer lanes of the main roads.
 const spots=[]
 roads.forEach((r,i)=>{
  if(spots.length>=11)return
  const [x1,z1,x2,z2,w]=r,len=Math.hypot(x2-x1,z2-z1)
  if(len<30)return
  const t=.25+rand()*.5,dx=(x2-x1)/len,dz=(z2-z1)/len,side=rand()<.5?-1:1
  const x=x1+(x2-x1)*t-dz*side*(w/2-1.3),z=z1+(z2-z1)*t+dx*side*(w/2-1.3)
  if(nearMosque(x,z))return
  spots.push([x,z,Math.atan2(dx,dz),i])
 })
 spots.forEach(([x,z,yaw,i],k)=>{
  if(k%3===2)checkpoint(x,z,yaw+Math.PI/2)
  else wreck(x,z,yaw+(rand()-.5)*.6,k%4===1)
 })
 // Fallen lamp posts and bent signs across the lawns.
 for(let i=0,tries=0;i<6&&tries<200;tries++){
  const x=rand()*190-95,z=rand()*220-80
  if(!outsideFree(x,z,1.5)||nearMosque(x,z))continue
  const y=ground(x,z),a=rand()*6.28
  rod(props,0x263643,[x,y+.12,z],[x+Math.cos(a)*5.2,y+.25,z+Math.sin(a)*5.2],.06,.1,8)
  box(props,0x263643,x+Math.cos(a)*5.4,y+.22,z+Math.sin(a)*5.4,.5,.2,.5)
  i++
 }
 // Old blood and drag marks on paths and lawns.
 for(let i=0,tries=0;i<70&&tries<600;tries++){
  const x=rand()*200-98,z=rand()*230-82
  if(!outsideFree(x,z,.4)||nearMosque(x,z))continue
  const y=ground(x,z)+.09
  const o=flat(base,blood,x,y,z,1.2+rand()*2.2,1.2+rand()*2.2,rand()*6.28);o.receiveShadow=true
  if(i%3===0){const a=rand()*6.28;flat(base,drag,x+Math.sin(a)*2.6,y+.002,z+Math.cos(a)*2.6,.9,5,a)}
  i++
 }
 bake(base);bake(props)
 // Fresh splatter where the infected fall, reused in a ring.
 const splats=Array.from({length:36},()=>{const o=flat(root,fresh,0,-50,0,1,1);o.visible=false;o.castShadow=false;return o})
 let next=0
 function splatter(x,z){
  if(nearMosque(x,z))return
  const o=splats[next++%splats.length],s=1.1+Math.random()*1.3
  o.position.set(x,footing(x,z)+.1,z);o.rotation.y=Math.random()*6.28;o.scale.set(s,s*(.7+Math.random()*.6),1);o.visible=true
 }
 // A swollen red moon over the campus at night.
 const moon=new T.Sprite(new T.SpriteMaterial({map:paint(256,256,g=>{
  const f=g.createRadialGradient(128,128,0,128,128,128)
  f.addColorStop(0,'rgba(255,120,90,1)');f.addColorStop(.2,'rgba(220,60,40,1)');f.addColorStop(.24,'rgba(160,30,24,.55)');f.addColorStop(.5,'rgba(120,16,12,.16)');f.addColorStop(1,'rgba(80,0,0,0)')
  g.fillStyle=f;g.fillRect(0,0,256,256)
  for(let i=0;i<14;i++){g.fillStyle='rgba(90,20,14,.28)';g.beginPath();g.arc(100+Math.sin(i*2.3)*20,108+Math.cos(i*1.7)*18,3+i%5*2,0,6.283);g.fill()}
 }),fog:false,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
 moon.scale.setScalar(120);root.add(moon)
 const toMoon=new T.Vector3(-73,71,53).normalize().multiplyScalar(420)
 function update(s){
  moon.visible=state.night.value>.5||state.dusk.value>.5
  moon.position.set(s.eye.x+toMoon.x,s.eye.y+toMoon.y,s.eye.z+toMoon.z)
  moon.material.opacity=state.night.value?1:.45
  // Fear drives the horror grade: low health, recent hits.
  root.parent.userData.fear=Math.min(1,Math.max(0,(55-s.health)/45)+s.hurt*1.4)
 }
 return {update,splatter}
}
