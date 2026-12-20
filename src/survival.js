import {blocks,outsideFree as free,nearest,footing,mosqueZones,inMosque} from './world.js'

// Each checkpoint starts with a full loadout. Angles are campus coordinates.
export const levels=[
 ['UMT Greens',-7,-10,-.17,12],
 ['Palm Drive',-15,82,1.57,18],
 ['South Block',-50,-35,3.06,24],
 ['Cricket Pitch',-13,26,1.57,30],
 ['Solar Crossing',24,-44,1.57,36],
 ['Zero Point',-99,82,-1.57,42],
 ['Library Walk',31,-27,1.53,48],
 ['South Drive',-94,31,-.21,54],
 ['Flag Area',-13,-31,2.84,60],
 ['Main Gate',97,82,1.57,75]
].map(([name,x,z,yaw,count])=>({name,x,z,yaw,count}))
export const weapons=[
 {name:'Pistol',size:15,delay:.24,reload:1.1,damage:56,range:52},
 {name:'Assault rifle',size:36,delay:.105,reload:1.55,damage:52,range:60},
 {name:'Shotgun',size:8,delay:.72,reload:1.95,damage:160,range:19}
]
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
const bearing=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z)

// Clip a segment against solid campus obstacles, including parked cars.
export function clear(a,b,pad=0,height=.95){
 const dx=b.x-a.x,dz=b.z-a.z
 for(let j=-mosqueZones.length;j<blocks.length;j++){
  const o=j<0?mosqueZones[j+mosqueZones.length]:blocks[j]
  if(o.h<=height)continue
  const x=o.x-a.x,z=o.z-a.z,w=o.w+pad,d=o.d+pad
  if(Math.abs(x)>w+Math.abs(dx)||Math.abs(z)>d+Math.abs(dz))continue
  if(!dx&&Math.abs(x)>=w||!dz&&Math.abs(z)>=d)continue
  const u=dx?(x-w)/dx:-Infinity,v=dx?(x+w)/dx:Infinity
  const s=dz?(z-d)/dz:-Infinity,t=dz?(z+d)/dz:Infinity
  if(Math.max(0,Math.min(u,v),Math.min(s,t))<Math.min(1,Math.max(u,v),Math.max(s,t)))return false
 }
 return true
}

// One local flood fill serves the entire horde. Only rebuild when the player
// changes grid cells. No diagonal corner cutting through buildings.
function pursuit(){
 const W=97,N=W*W,mid=(N-1)/2,dirs=[1,-1,W,-W]
 const floor=new Map(),next=new Int32Array(N),queue=new Int32Array(N)
 let x,z
 const index=p=>mid+Math.round(p.x)-x+(Math.round(p.z)-z)*W
 const point=i=>({x:x+i%W-48,z:z+Math.floor(i/W)-48})
 function refresh(p){
  if(x===Math.round(p.x)&&z===Math.round(p.z))return
  x=Math.round(p.x);z=Math.round(p.z);next.fill(-1)
  let n=0
  for(let r=0;r<=2&&!n;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
   const k=mid+i+j*W,q=point(k)
   if(free(q.x,q.z,.4)&&clear(p,q,.21,0)){next[k]=k;queue[n++]=k}
  }
  for(let h=0;h<n;h++){
   const i=queue[h]
   if(i<W||i>=N-W||i%W===0||i%W===W-1)continue
   for(const d of dirs){
    const j=i+d
    if(next[j]!==-1)continue
    const q=point(j),key=q.x+q.z*512
    if(!floor.has(key))floor.set(key,free(q.x,q.z,.4))
    if(!floor.get(key)){next[j]=-2;continue}
    next[j]=i;queue[n++]=j
   }
  }
 }
 function target(e,p){
  if(clear(e,p,.24,0))return p
  let i=index(e),best=null
  if(next[i]<0){
   i=dirs.map(d=>i+d).find(j=>next[j]>=0&&clear(e,point(j),.21,0))
   if(i==null)return null
   best=point(i)
  }
  for(let k=0;k<5;k++){
   if(next[i]===i)break
   i=next[i]
   const q=point(i)
   if(!clear(e,q,.21,0))break
   best=q
  }
  return best
 }
 return {refresh,target,reachable:q=>next[index(q)]>=0}
}

export function campaign(event=()=>{},random=Math.random){
 const field=pursuit()
 const s={phase:'home'}
 function start(level,loc=levels[level]){
  if(inMosque(loc.x,loc.z))return false
  const [x,z]=nearest(loc.x,loc.z,.27,free)
  Object.assign(s,{phase:'fight',level,x,z,yaw:loc.yaw,eye:null,pitch:-.035,health:100,
   enemies:[],bombs:[],grenades:level<3?3:5,kills:0,spawned:0,serial:0,headshots:0,
   weapon:1,ammo:weapons.map(w=>w.size),reload:0,cool:0,hurt:0,elapsed:0,steps:0,
   mode:0,velocity:0,nextSpawn:3.6,invincible:0,hit:0,recoil:0,bombDelay:0})
  field.refresh(s)
  for(let i=0;i<9+level;i++)spawn(true)
  event('start')
 }
 function spawn(opening=false){
  let q
  for(let i=0;i<96;i++){
   // Prefer streets and open paths on all sides. If a sector is blocked,
   // widen the search and let the pursuit field route around corners.
   const fan=[0,-.28,.39,-1.35,1.38,2.58,-2.46,.17,3.08]
   const sector=opening&&s.spawned<fan.length?fan[s.spawned]:s.serial*2.4
   const a=s.yaw+sector+(i===0?0:(random()-.5)*Math.min(6.28,i*.16))
   const d=opening&&s.spawned===0?12:opening&&s.spawned<3?15+random()*5:18+random()*11
   q={x:s.x-d*Math.sin(a),z:s.z-d*Math.cos(a)}
   if(!free(q.x,q.z,.42)||!field.reachable(q)||s.enemies.some(e=>distance(q,e)<1.15))continue
   if(i<(s.spawned<3?32:6)&&!clear(s,q,.24,0))continue
   s.spawned++
   const id=++s.serial
   const brute=s.level>=3&&id%9===0,fast=!brute&&id%5===0
   s.enemies.push({...q,id,brute,fast,scale:brute?1.33:fast?.94:1,hp:brute?270:fast?76:100,
    speed:(3.05+s.level*.14+random()*.8)*(fast?1.37:brute?.86:1),flank:id%3-1,charge:0,rest:0,yaw:a+Math.PI,
    stride:random()*6.28,wind:0,flash:0,stuck:0,ground:footing(q.x,q.z)})
   return
  }
 }
 function equip(i){
  if(s.phase!=='fight'||i===s.weapon||!weapons[i]||i===2&&s.level<2)return
  s.weapon=i;s.reload=0;s.cool=.19;event('equip')
  if(!s.ammo[i])reload()
 }
 function reload(){
  if(s.phase==='fight'&&!s.reload&&s.ammo[s.weapon]<weapons[s.weapon].size){
   s.reload=weapons[s.weapon].reload;event('reload')
  }
 }
 function damage(e,n,head=false){
  e.hp-=n;e.flash=.12;s.hit=.135
  if(e.hp<=0){
   s.kills++;if(head)s.headshots++
   s.enemies.splice(s.enemies.indexOf(e),1)
   event('kill',e,head)
   if(s.kills%12===0&&s.kills<levels[s.level].count){
    s.health=Math.min(100,s.health+18);s.grenades++;event('supply')
   }
  }else event('impact',e)
 }
 function fire(){
  const i=s.weapon,w=weapons[i]
  if(s.cool>0||s.reload||!s.ammo[i])return
  s.cool=w.delay;s.ammo[i]--;s.recoil=1;event('fire',i)
  const hits=[]
  for(const e of s.enemies){
   const eye=s.eye||s,d=distance(eye,e),off=Math.abs(angle(bearing(eye,e)-s.yaw))
   const h=(eye.y??1.6+footing(s.x,s.z))+Math.tan(s.pitch)*d-e.ground
   const spread=i===2?.24:.047
   if(d>w.range||off>spread+Math.atan2(.39*e.scale,d)||h<-.035*d||h>1.91*e.scale+.035*d||!clear(s,e)||!clear(eye,e))continue
   const head=h/e.scale>1.43&&h/e.scale<1.86&&off<Math.atan2(.21*e.scale,d)+.009
   hits.push({e,d,head,rank:d+off*30})
  }
  hits.sort((a,b)=>a.rank-b.rank)
  for(const {e,d,head} of hits.slice(0,i===2?6:1))damage(e,w.damage*(head?2.2:1)*(i===2&&d>12?.56:1),head)
  if(!s.ammo[i])reload()
 }
 function grenade(){
  if(s.phase!=='fight'||!s.grenades||s.bombDelay>0)return
  s.grenades--;s.bombDelay=.6
  s.bombs.push({x:s.x,z:s.z,y:footing(s.x,s.z)+1.45,vx:-Math.sin(s.yaw)*14,vz:-Math.cos(s.yaw)*14,vy:2+s.pitch*6,life:.86})
  event('throw')
 }
 function relocate(loc){
  if(inMosque(loc.x,loc.z))return false
  Object.assign(s,{x:loc.x,z:loc.z,yaw:loc.yaw,bombs:[],enemies:[],spawned:s.kills})
  field.refresh(s)
  for(let i=0;i<Math.min(9+s.level,levels[s.level].count-s.kills);i++)spawn(true)
  s.nextSpawn=s.elapsed+2.6
 }
 function update(dt,keys,pose){
  if(s.phase!=='fight')return
  s.elapsed+=dt
  for(const k of ['cool','invincible','hurt','hit','bombDelay'])s[k]=Math.max(0,s[k]-dt)
  s.recoil=Math.max(0,s.recoil-dt*7)
  if(s.reload>0&&(s.reload=Math.max(0,s.reload-dt))===0){s.ammo[s.weapon]=weapons[s.weapon].size;event('equip')}
  if(pose&&!inMosque(pose.x,pose.z)){
   const before=s.steps
   s.steps+=Math.min(1.6,distance(s,pose))
   Object.assign(s,pose)
   if(s.mode===0&&Math.floor(s.steps/1.95)>Math.floor(before/1.95))event('step')
  }
  field.refresh(s)
  if(keys.tap||keys.fire||keys[' '])fire()
  for(const b of [...s.bombs]){
   const q={x:b.x+b.vx*dt,z:b.z+b.vz*dt}
   b.life-=dt;b.vy-=11*dt;b.y+=b.vy*dt
   if(!free(q.x,q.z,.07,b.y)||!clear(b,q,0,b.y))b.life=0
   else Object.assign(b,q)
   if(b.life<=0||b.y<footing(b.x,b.z)+.15||s.enemies.some(e=>distance(b,e)<1.25)){
    s.bombs.splice(s.bombs.indexOf(b),1);event('blast',b)
    for(const e of [...s.enemies])if(distance(b,e)<8.6&&clear(b,e))damage(e,400)
   }
  }
  if(s.kills===levels[s.level].count){s.phase=s.level===levels.length-1?'won':'clear';event(s.phase);return}
  if(s.elapsed>=s.nextSpawn){
   const n=Math.min(levels[s.level].count-s.spawned,12+s.level*2-s.enemies.length,3+Math.floor(s.level*.65))
   for(let i=0;i<n;i++)spawn()
   s.nextSpawn=s.elapsed+(n>0?2.7-s.level*.11:.45)
  }
  for(const e of [...s.enemies]){
   e.flash=Math.max(0,e.flash-dt)
   const d=distance(s,e),target=field.target(e,s)
   if(!target||d>43||e.stuck>2.4){
    s.enemies.splice(s.enemies.indexOf(e),1);s.spawned--;spawn();continue
   }
   const reach=s.mode===2?2.18:s.mode===1?1.57:1.27*e.scale
   if(s.mode===2&&Math.abs(s.velocity)>5&&d<2.06&&clear(s,e)){
    damage(e,500);continue
   }
   e.rest=Math.max(0,e.rest-dt)
   e.charge=Math.max(0,e.charge-dt)
   if(!e.rest&&target===s&&d>reach+.4&&d<(e.fast?7:4.25)){
    e.charge=.5;e.rest=3.2;event('lunge',e)
   }
   // Peel away from the column before closing. Resolve separation below.
   const weave=target===s&&d>5&&d<16?e.flank*.48*Math.sin((d-5)*.285):0
   const a=bearing(e,target)+weave
   e.yaw+=angle(a-e.yaw)*Math.min(1,dt*11)
   if(d<reach&&clear(s,e)){
    e.wind+=dt
    if(e.wind>(e.charge?.13:.29)){
     e.wind=-.52
     if(!s.invincible){
      s.health=Math.max(0,s.health-(e.brute?26:e.fast?17:14));s.hurt=.44;s.hurtFrom=bearing(s,e);s.invincible=.48;event('hurt',e)
      if(!s.health){s.phase='lost';event('lost');return}
     }
    }
    continue
   }
   e.wind=0
   let dx=-Math.sin(a),dz=-Math.cos(a)
   for(const other of s.enemies){
    if(e===other)continue
    const gap=distance(e,other)
    if(gap<.85&&gap>.001){
     const repel=(.85-gap)*1.32/gap
     dx+=(e.x-other.x)*repel;dz+=(e.z-other.z)*repel
    }
   }
   const speed=e.speed*(e.charge?1.73:1)*(e.flash&&!e.brute?.39:1)*dt/Math.max(1,Math.hypot(dx,dz)),ox=e.x,oz=e.z
   if(free(e.x+dx*speed,e.z,.22))e.x+=dx*speed
   if(free(e.x,e.z+dz*speed,.22))e.z+=dz*speed
   const travel=Math.hypot(e.x-ox,e.z-oz)
   e.stuck=travel<dt*.24?e.stuck+dt:0
   e.stride+=travel*(e.fast?3.55:3.02);e.ground=footing(e.x,e.z)
  }
 }
 return {s,start,update,grenade,reload,equip,relocate}
}
