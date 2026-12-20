import {T,group,box,orb,cyl,rod,shade,bake,matte,world,glowMap,flat} from './art.js'
import {weapons} from './survival.js'
import {nearest,footing,outsideFree} from './world.js'

const lit=(c,v=2)=>matte(c,{emissive:c,emissiveIntensity:v})
const amber=lit(0xff5410,5),red=lit(0xff1907,4),spark=lit(0xffb745,5)
const steel=0x3e4a50,black=0x161a20,rubber=0x23282d
import {mesh} from './art.js'
import {state} from './surfaces.js'
import textureURL from './infected.jpg'
import {disaster} from './disaster.js'
import {ruins} from './ruins.js'

// Surface-of-section meshes. Each ring describes height, width, depth and
// fore/aft displacement. Curved UVs use the face and fabric atlas on the front.
let atlas
function section(parent,material,rings,uvBox,n=14,face=false){
 const verts=[],uv=[],index=[]
 const [u0,v0,du,dv]=uvBox
 const y0=rings[0][0],span=rings.at(-1)[0]-y0
 for(const [j,[y,w,d,offset=0]] of rings.entries()){
  const t=(y-y0)/span
  for(let i=0;i<=n;i++){
   const a=(i/n-.5)*Math.PI*2,sn=Math.sin(a),cs=Math.cos(a)
   let x=w*sn,z=offset-d*cs
   if(face&&cs>0){
    const nose=Math.exp(-sn*sn*39-72*(t-.46)**2)
    const sockets=Math.exp(-((Math.abs(sn)-.42)**2)*52-340*(t-.605)**2)
    z+=.013*sockets-.036*nose
   }
   const front=cs>0
   const u=front?.5+.49*sn:.94+.03*cs
   verts.push(x,y,z)
   uv.push(u0+du*u,1-(v0+dv*(1-t)))
   if(i&&j){
    const k=j*(n+1)+i
    index.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals()
 return mesh(parent,g,material)
}
const templates=new Map()
function body(type){
 if(!atlas&&typeof Image!=='undefined'){
  atlas=new T.TextureLoader().load(textureURL)
  atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=8
 }
 const root=new T.Group()
 function bone(parent,name,...args){const b=group(parent,...args);b.name=name;return b}
 const torso=bone(root,'torso',0,.91,0),head=bone(torso,'skull',0,.68,-.079)
 const bald=type===1||type===4,light=type===1||type===2
 const flesh=matte(0xfaf8ee,{map:atlas,roughness:.81})
 const cloth=matte([0xdaebe0,0xafb7bd,0xe7b7a3,0xb79c87,0x818c96][type],{map:atlas})
 const skin=bald?0x947c70:0x837661,denim=type%2?0x383739:0x292e33
 const u=light?.505:.005
 section(torso,cloth,[[-.068,.174,.119],[.038,.178,.128],[.075,.187,.12],[.11,.169,.114],[.15,.174,.127],[.24,.17,.115],[.34,.198,.14],[.424,.222,.15],[.495,.24,.119],[.524,.212,.103],[.585,.097,.08],[.59,.058,.067]],[u,.504,.489,.49],24)
 cyl(torso,skin,0,.61,-.031,.082,.093,.163,12).rotation.x=-.29
 if(type===4){
  for(const side of [-1,1])box(torso,black,.133*side,.389,0,.067,.374,.268).rotation.z=-side*.21
  for(let i=-1;i<2;i++)box(torso,0x4c483e,i*.122,.21,-.124,.107,.142,.051)
 }
 section(head,flesh,[[-.106,.031,.038,-.064],[-.086,.064,.063,-.045],[-.048,.088,.093,-.026],[-.013,.099,.111,-.008],[.029,.11,.123],[.053,.112,.119],[.072,.111,.114],[.09,.115,.126],[.115,.118,.127],[.145,.108,.116],[.17,.094,.097],[.191,.063,.078],[.208,.006,.007]], [bald?.579:.113,.006,bald?.348:.307,.482],32,true)
 const hair=0x211d1a
 if(!bald){
  orb(head,hair,0,.151,.025,.132,.095,.146,1)
  orb(head,hair,0,.065,.082,.119,.139,.085,1)
  for(let j=0;j<22;j++){
   const a=j*2.4
   rod(head,hair,[Math.sin(a)*.087,.196,.078*Math.cos(a)],[Math.sin(a+.19)*.145,.132+.062*Math.sin(j*7),Math.cos(a)*.153],.043,.003,5)
  }
 }
 for(const side of [-1,1]){
  orb(head,skin,side*.111,.035,-.005,.022,.045,.027)
  orb(head,type===3?red:amber,side*(bald?.048:.041),.082,-.106,.011,.006,.009)
 }
 bake(head)
 shade(root,0,0,1.72,1.33,.04)
 for(const side of [-1,1]){
  const hip=bone(root,'hip'+side,side*.095,.91,0),knee=bone(hip,'knee'+side,0,-.432,0)
  const pant=matte(denim,{map:atlas})
  section(hip,pant,[[-.466,.073,.08],[-.42,.083,.092],[-.38,.082,.079],[-.34,.077,.088],[-.24,.092,.098],[-.14,.105,.112],[.018,.11,.125],[.045,.088,.091]],[.514,.634,.097,.338])
  section(knee,pant,[[-.4,.052,.071],[-.345,.068,.069],[-.319,.06,.074],[-.292,.072,.082],[-.191,.078,.085,.018],[-.122,.08,.089,.018],[-.059,.073,.08],[.025,.08,.083]],[.82,.614,.146,.337])
  orb(knee,black,0,-.37,-.044,.073,.074,.156,1)
  box(knee,0x393630,0,-.423,-.05,.137,.029,.278)
  for(let j=0;j<4;j++)box(knee,0x635e51,0,-.321,-.077-j*.018,.069,.011,.009)
  bake(knee)
  const shoulder=bone(torso,'shoulder'+side,side*.218,.486,0),arm=bone(shoulder,'arm'+side,0,-.313,0)
  section(shoulder,cloth,[[-.326,.061,.063],[-.255,.078,.084],[-.225,.074,.078],[-.208,.083,.088],[-.15,.076,.077],[-.047,.091,.096],[.023,.088,.094],[.069,.064,.069],[.077,.009,.014]],[u+.016,.569,.117,.334])
  const armSkin=matte(bald?0xe7d6ca:0xbec1a9,{map:atlas})
  section(arm,armSkin,[[-.27,.038,.038],[-.214,.043,.042],[-.123,.056,.059],[-.056,.065,.066],[.026,.057,.056]],[.645,.032,.161,.068])
  orb(arm,skin,0,-.297,0,.057,.084,.037,1)
  for(let j=-2;j<=2;j++){
   const end=-.43+.01*j*j
   rod(arm,skin,[j*.018,-.317,0],[j*.03,end+.031,-.017],.014,.011,6)
   rod(arm,skin,[j*.03,end+.031,-.017],[j*.03,end,-.043],.012,.005,5)
  }
  bake(arm)
 }
 return root
}
function infected(type){
 if(!templates.has(type))templates.set(type,body(type))
 const root=templates.get(type).clone(),part=name=>root.getObjectByName(name)
 const torso=part('torso'),head=part('skull')
 const limbs=[-1,1].map(side=>({side,hip:part('hip'+side),knee:part('knee'+side),shoulder:part('shoulder'+side),arm:part('arm'+side)}))
 function pose(e,death=0){
  const a=e.stride,sw=Math.sin(a),hit=e.flash*2.5
  const attack=e.charge?Math.sin(e.charge*5):Math.max(0,e.wind)*3.2
  const bob=.875+.064*Math.abs(sw)-.12*attack
  root.position.set(e.x,.046+e.ground+death*.12,e.z)
  root.rotation.set(death*1.53,e.yaw,death*.21,'YXZ')
  root.scale.setScalar(e.scale)
  torso.position.y=bob
  torso.rotation.set(-.29-.28*attack+hit+.049*Math.cos(a*2),.21*sw,.093*Math.cos(a)+.07*Math.sin(e.id))
  head.rotation.set(.22+.085*Math.sin(a*2),-.186*sw,.17*Math.sin(a*.47+e.id))
  for(const {side,hip,knee,shoulder,arm} of limbs){
   hip.position.y=bob+.015
   hip.rotation.x=.26+side*.73*sw-death*.16
   knee.rotation.x=-.27-1.02*Math.max(0,side*Math.cos(a))
   shoulder.rotation.set(.76-side*.79*sw+attack*.72+Math.sin(e.id+side)*.33,0,side*(.19+.19*attack))
   arm.rotation.x=.68+side*.28*Math.sin(a+.8)+(e.fast?.32:0)-.46*attack
  }
 }
 return {root,pose}
}
function firearm(parent,i){
 const g=group(parent),pistol=i===0,pump=i===2
 const body=pump?0x664631:steel,length=pistol?.27:pump?.76:.62
 box(g,black,0,-.035,0,.084,.122,.29)
 box(g,body,0,.026,0,.088,.071,.3)
 box(g,rubber,0,-.119,.065,.079,.163,.112).rotation.x=-.27
 box(g,black,0,.065,0,.065,.014,.28)
 for(let j=0;j<9;j++)box(g,steel,0,.077,.121-j*.029,.073,.011,.016)
 for(const side of [-1,1]){
  box(g,black,side*.033,.09,.114,.016,.043,.027)
  box(g,amber,side*.033,.097,.129,.007,.007,.004)
  box(g,steel,side*.042,.012,.066,.009,.02,.075)
  for(let j=0;j<6;j++)box(g,black,side*.044,.041,.13-j*.01,.004,.036,.005)
 }
 box(g,black,0,.087,-.123,.012,.031,.014)
 box(g,amber,0,.094,-.114,.008,.01,.004)
 if(!pistol){
  box(g,black,0,-.038,.254,.082,.092,.265)
  box(g,rubber,0,-.08,.338,.1,.2,.13)
  rod(g,steel,[0,.018,-.132],[0,.018,-length],.021,.021)
  rod(g,black,[0,.018,-length],[0,.018,-length-.074],.031)
  box(g,black,0,.067,-length+.08,.017,.091,.024)
  if(!pump){
   box(g,black,0,-.144,-.083,.063,.218,.098).rotation.x=.2
   for(let j=0;j<10;j++)box(g,rubber,0,.004,-.161-j*.032,.094,.11,.026)
   for(let side of [-1,1])box(g,black,side*.042,.112,.008,.012,.078,.081)
   box(g,steel,0,.154,.008,.094,.014,.081)
   orb(g,red,0,.117,.01,.005)
  }else{
   rod(g,black,[0,-.027,-.126],[0,-.027,-.704],.019)
   for(let j=0;j<12;j++)box(g,j%2?body:0x885634,0,-.026,-.264-j*.019,.084,.069,.018)
  }
 }
 // Gloved hands and cuffs.
 for(const side of [-1,1]){
  const z=side>0&&!pistol?-.34:.056,y=side>0&&!pistol?-.072:-.129
  rod(g,0x39443d,[side*.16,-.28,.34],[side*.054,y,z],.084,.058)
  orb(g,rubber,side*.043,y,z,.063,.065,.101,1)
  for(let k=-1;k<=2;k++)orb(g,black,side*.059,y+.028,z+k*.032,.031,.038,.018,1)
 }
 bake(g)
 return g
}

export function combatArt(){
 const root=group(world),rack=group(root),hand=group(rack)
 const scene=disaster(root),ruin=ruins(root)
 const guns=weapons.map((w,i)=>firearm(hand,i))
 const torch=new T.SpotLight(0xe3faff,64,36,.48,.75,1.55)
 root.add(torch,torch.target)
 const fire=new T.PointLight(0xff7a31,0,9),blast=new T.PointLight(0xff5314,0,16)
 root.add(fire,blast)
 const rim=new T.PointLight(0xb7dfff,.62,1.85)
 rack.add(rim);rim.position.set(.28,.36,-.38)
 const sleeves=group(rack)
 for(const side of [-1,1]){
  const a=[side*.211,-.04,0],b=[side*.16-.13,-.31,-.079]
  rod(sleeves,0xb56e27,a,b,.101,.083)
  orb(sleeves,0xb56e27,...a,.105,.1,.107)
  orb(sleeves,0x39443d,...b,.085,.082,.091)
 }
 bake(sleeves)
 const muzzle=group(hand)
 for(let i=0;i<7;i++)orb(muzzle,i%2?amber:spark,0,0,0,.023,.025,.158,2).rotation.set(Math.sin(i)*.61,Math.cos(i)*.71,0)
 bake(muzzle)
 const pool=[],corpses=[],fx=[],flares=[],bombs=[]
 function glow(p,size,color){
  const o=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,transparent:true,opacity:.78,blending:T.AdditiveBlending,depthWrite:false}))
  o.scale.setScalar(size);p.add(o);return o
 }
 for(let i=0;i<4;i++){
  const obj=group(root),light=new T.PointLight(0xff210c,16,12)
  if(i<2)obj.add(light)
  cyl(obj,red,0,.18,0,.04,.05,.34)
  const halo=glow(obj,5,0xff2b18);halo.position.y=.4
  flat(obj,new T.MeshBasicMaterial({map:glowMap,color:0xff2415,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),0,.09,0,7,7)
  flares.push({obj,light,halo})
 }
 // Windblown cinders from the flare canisters, batched into one draw.
 const sparks=new T.BufferGeometry(),vertices=new T.BufferAttribute(new Float32Array(3*156),3)
 sparks.setAttribute('position',vertices)
 const embers=new T.Points(sparks,new T.PointsMaterial({color:0xff6821,transparent:true,size:.036,depthWrite:false,blending:T.AdditiveBlending}))
 embers.frustumCulled=false;root.add(embers)
 const burst=group(root)
 const flashCore=glow(burst,12,0xff8328)
 const plumes=Array.from({length:32},(_,i)=>{
  const puff=glow(burst,1,0xff7915)
  puff.material.blending=T.NormalBlending
  const a=i*2.4,r=.3+Math.random()*1.9
  puff.position.set(Math.sin(a)*r,Math.random()*2.5-.4,Math.cos(a)*r)
  return puff
 })
 let flash=0
 function reset(s){
  for(const p of pool){p.owner=null;p.root.visible=false}
  corpses.length=0;flash=0;fx.forEach(f=>f.life=0)
  flares.forEach(({obj},i)=>{
   const a=s.yaw+(i%2?1:-1)*(i<2?.52:2.44)
   const [x,z]=nearest(s.x-Math.sin(a)*13,s.z-Math.cos(a)*13,.62,outsideFree)
   obj.position.set(x,.05+footing(x,z),z)
  })
 }
 function effect(kind,e){
  if(kind==='kill'){
   const p=pool.find(p=>p.owner===e)
   if(p)corpses.push({p,e,time:0})
  ruin.splatter(e.x,e.z)
  }
  if(kind==='blast'){flash=.85;blast.position.set(e.x,footing(e.x,e.z)+1,e.z);burst.position.copy(blast.position)}
  if(!['blast','kill','impact'].includes(kind))return
  for(let i=0;i<(kind==='blast'?32:7);i++){
   let f=fx.find(f=>f.life<=0)
   if(!f){f={obj:orb(root,spark,0,0,0,.025,.025,.065,2)};fx.push(f)}
   const k=kind==='blast'?19:5
   f.obj.position.set(e.x,footing(e.x,e.z)+1.35,e.z);f.life=k*.031
   f.v=new T.Vector3((Math.random()-.5)*k,Math.random()*k*.6,(Math.random()-.5)*k)
  }
 }
 function draw(s,dt,cam){
  scene.update(s,dt);ruin.update(s)
  torch.intensity=state.night.value?78:state.grey.value?13:3
  // The torch stutters when the infected are close.
  let close=Infinity
  for(const e of s.enemies)close=Math.min(close,Math.hypot(e.x-s.x,e.z-s.z))
  if(close<10&&Math.sin(s.elapsed*37+Math.sin(s.elapsed*11)*4)>.55+close*.05)torch.intensity*=.08
  rack.visible=cam===1||s.mode===0
  sleeves.visible=cam===0
  rim.intensity=state.night.value?1.25:.78
  for(const e of s.enemies){
   let p=pool.find(p=>p.owner===e)
   if(!p){
    const type=e.brute?4:e.fast?3:e.id%3
    p=pool.find(p=>!p.owner&&p.type===type)
    if(!p){p={...infected(type),type};pool.push(p);root.add(p.root)}
    p.root.visible=true;p.owner=e
   }
   p.pose(e)
  }
  for(const p of pool)if(p.owner&&!s.enemies.includes(p.owner)&&!corpses.some(c=>c.p===p)){p.owner=null;p.root.visible=false}
  for(const c of [...corpses]){
   c.time+=dt;c.p.pose(c.e,Math.min(1,c.time*2.7))
   if(c.time>.85){c.p.root.visible=false;c.p.owner=null;corpses.splice(corpses.indexOf(c),1)}
  }
  for(const f of fx){
   f.obj.visible=(f.life-=dt)>0
   if(f.obj.visible){f.v.y-=14*dt;f.obj.position.addScaledVector(f.v,dt)}
  }
  while(bombs.length<s.bombs.length)bombs.push(orb(root,amber,0,0,0,.098,.128,.098,1))
  bombs.forEach((o,i)=>{const b=s.bombs[i];o.visible=!!b;if(b)o.position.set(b.x,b.y,b.z)})
  flash=Math.max(0,flash-dt)
  const age=.85-flash
  blast.intensity=380*Math.exp(-age*9)*(flash>0)
  burst.visible=flash>0;burst.scale.setScalar(.24+Math.sqrt(age)*1.56)
  flashCore.material.opacity=Math.max(0,1-age*3.4)
  if(flash)plumes.forEach((p,i)=>{
   p.scale.setScalar(3+age*3)
   p.material.opacity=flash
   p.material.color.set(i%2?0xff6308:0xffcb52).lerp(new T.Color(0x272b2c),Math.min(1,age*age*9+i*.009))
  })
  flares.forEach(({light,halo},i)=>{light.intensity=38+8*Math.cos(s.elapsed*23+i);halo.material.opacity=light.intensity/52})
  for(let i=0;i<vertices.count;i++){
   const origin=flares[i%4].obj.position,t=(s.elapsed*(.82+(i%5)*.12)+i*1.633)%4.85
   vertices.setXYZ(i,origin.x+t*(.44+.46*Math.sin(i))+Math.sin(t*3+i)*.16,origin.y+.37+t,origin.z+t*Math.cos(i*2)*.38)
  }
  vertices.needsUpdate=true
  const y=s.eye.y
  const pitch=s.pitch
  rack.position.set(s.x,y,s.z);rack.rotation.set(pitch,s.yaw,0,'YXZ')
  torch.position.set(0,.09,-1.53).applyQuaternion(rack.quaternion).add(rack.position)
  torch.target.position.set(0,-.42,-7).applyQuaternion(rack.quaternion).add(rack.position)
  const load=Math.sin(Math.PI*s.reload/weapons[s.weapon].reload)
  const scale=Math.min(1,innerWidth/innerHeight*1.36)
  hand.position.set(-.185*scale+.009*Math.sin(s.steps*1.31),-.213-.18*load+.005*Math.sin(s.elapsed*2),-.576+s.recoil*.055)
  hand.rotation.set(.055+s.recoil*.117+.49*load,-.15*scale,.71*load)
  if(cam===0&&s.mode===0){
   rack.position.y=footing(s.x,s.z)+1.47
   hand.position.set(-.13,-.037-.12*load,-.42+s.recoil*.06)
   hand.rotation.y=-.035
  }
  guns.forEach((o,i)=>o.visible=i===s.weapon)
  muzzle.visible=s.recoil>.51
  muzzle.position.set(0,.02,[-.276,-.814,-.954][s.weapon])
  fire.intensity=muzzle.visible?17:0
  fire.position.set(0,.13,-1.3).applyQuaternion(rack.quaternion).add(rack.position)
  if(cam===0)fire.position.y=footing(s.x,s.z)+1.52
 }
 return {root,reset,effect,draw}
}
