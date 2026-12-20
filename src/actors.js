import {T,V,world,city,PI,group,box,orb,cyl,rod,matte,mesh,shade,pick,random,steel,cream,blue,white,lit,glass,darkGlass,bake,plaque} from './art.js'
import {state,lacquer} from './surfaces.js'
import {blocks,free,solid,footing,flooding,masjidFloor} from './world.js'
const skin=0xc67d4e,hair=0x231e24,navy=0x182843,honey=0xb56e27,tyre=0x161b21,chrome=0xadc3c6,seat=0x43322d
export function cyclist(){
 const root=group(world),body=group(root),wheels=[],pedals=[]
 const frame=0x25555f
 shade(body,0,0,1.2,2.65,.05)
 for(let s of [-1,1]){
  let w=group(root,0,.37,s*.592)
  for(let [r,t,c] of [[.325,.046,tyre],[.294,.018,chrome],[.324,.006,0xe2bb87]]){
   let m=mesh(w,new T.TorusGeometry(r,t,9,40),c)
   m.rotation.y=PI/2
   if(t<.01)m.position.x=.046
  }
  for(let i=0;i<18;i++){
   let a=i*PI/9;rod(w,chrome,[i%2?.044:-.044,0,0],[0,.297*Math.sin(a),.297*Math.cos(a)],.004,.004,4)
  }
  rod(w,steel,[-.09,0,0],[.09,0,0],.053)
  orb(w,honey,0,.245,0,.019,.016,.055)
  wheels.push(bake(w))
  rod(body,frame,[s*.083,.37,.594],[s*.041,.41,0],.023)
  rod(body,frame,[s*.083,.37,.594],[s*.044,.89,.185],.022)
  rod(body,tyre,[s*.075,.37,-.59],[s*.075,.75,-.48],.027)
  rod(body,chrome,[s*.075,.61,-.52],[0,.86,-.445],.018)
  rod(body,tyre,[s*.105,.379,.6],[s*.105,.38,.005],.011)
 }
 const tube=(a,b,r,c=frame)=>rod(body,c,a,b,r)
 tube([0,.4,0],[0,1.02,.22],.047);tube([0,.405,0],[0,.79,-.46],.05)
 tube([0,.9,.18],[0,.865,-.45],.038);tube([0,.76,-.462],[0,1.06,-.421],.038)
 tube([0,1.05,-.419],[0,1.104,-.55],.03,tyre);tube([-.35,1.104,-.55],[.35,1.104,-.55],.022,tyre)
 orb(body,tyre,0,1.02,.207,.144,.047,.21)
 orb(body,0xfb3a21,0,.86,.298,.056,.042,.03)
 orb(body,0xb9d1d0,0,1.045,-.56,.068,.063,.071)
 let torso=group(body,0,1.07,.188);torso.rotation.x=-.47
 jacket(torso,true,false,honey,navy,skin,true)
 for(let s of [-1,1]){
  tube([s*.206,1.49,-.03],[s*.315,1.23,-.217],.092,honey)
  tube([s*.315,1.23,-.217],[s*.303,1.11,-.52],.072,honey)
  orb(body,navy,s*.307,1.106,-.539,.079,.073,.093)
  let g=group(root),thigh=cyl(g,navy,0,0,0,.092,.115,1,10),shin=cyl(g,0x273a53,0,0,0,.066,.092,1,10),knee=orb(g,navy,0,0,0,.094,.097,.094)
  let foot=group(g)
  box(foot,white,0,0,0,.14,.052,.278);box(foot,tyre,0,-.036,0,.132,.04,.19)
  orb(foot,white,0,.039,0,.079,.064,.147);box(foot,0x116e8b,0,.049,.119,.126,.068,.054)
  let crank=cyl(g,steel,0,0,0,.022,.022,1,8)
  const segment=(m,a,b)=>{m.position.copy(a).lerp(b,.5);m.scale.y=a.distanceTo(b);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())}
  pedals.push(t=>{
   let ankle=V(s*.17,.475+s*.18*Math.cos(t),.06+s*.18*Math.sin(t))
   let hip=V(.14*s,1.103,.186)
   let bend=Math.sqrt(Math.max(.003,.455**2-hip.distanceToSquared(ankle)/4))
   let k=hip.clone().lerp(ankle,.5).addScaledVector(V(.062*s,hip.z-ankle.z,ankle.y-hip.y).normalize(),bend)
   segment(thigh,hip,k);segment(shin,k,ankle);knee.position.copy(k)
   foot.position.copy(ankle).add(V(0,-.061,-.05))
   segment(crank,V(s*.112,.38,0),foot.position.clone().add(V(0,-.04,0)))
  })
 }
 bake(body)
 return {root,animate:t=>{wheels.forEach(w=>w.rotation.x=-t/.37);pedals.forEach(f=>f(t*1.53+.85))}}
}
function jacket(p,hero,scarf,shirt,pants,sk,helmet=false){
 orb(p,pants,0,.04,0,.201,.14,.15)
 let torso=cyl(p,shirt,0,.317,0,.23,.197,.496,10);torso.scale.z*=.67
 orb(p,shirt,0,.54,0,.263,.112,.143)
 orb(p,sk,0,.661,-.02,.089,.153,.089)
 let head=group(p,0,.794,-.032);if(helmet)head.rotation.x=.46
 orb(head,sk,0,-.012,-.014,.137,.169,.14)
 orb(head,sk,0,-.035,-.154,.032,.032,.04,1)
 for(let s of [-1,1]){
  orb(head,sk,s*.132,-.012,.004,.028,.043,.032)
  orb(head,0xfff4d7,s*.056,.002,-.143,.026,.015,.009)
  orb(head,hair,s*.055,.003,-.152,.011,.013,.007)
  rod(head,hair,[s*.028,.033,-.151],[s*.078,.038,-.127],.007,.005,5)
  rod(head,0x8d4838,[0,-.084,-.145],[s*.038,-.075,-.139],.0055,.005,5)
 }
 orb(head,hair,0,.085,.012,.159,.13,.155,1)
 orb(head,hair,0,.022,.073,.147,.132,.09,1)
 if(scarf){
  orb(head,shirt,0,.04,.044,.178,.203,.16)
  orb(p,shirt,0,.63,.069,.22,.21,.155,1)
  cyl(p,shirt,0,.016,0,.191,.258,.48).scale.z*=.79
 }
 if(hero){
  orb(p,0xe68b14,0,.564,.109,.24,.157,.151)
  if(helmet){
   orb(head,0x143351,0,.105,.006,.178,.149,.188)
   orb(head,0x2a556b,0,.119,-.021,.18,.131,.194)
   for(let s of [-1,1]){
    orb(head,0x102536,s*.075,.205,.018,.028,.057,.13)
    rod(head,navy,[s*.147,.07,.092],[s*.121,-.12,-.07],.013)
   }
   box(head,0xff6041,0,.064,.187,.108,.024,.02)
  }else{orb(head,navy,0,.133,.007,.177,.083,.168);orb(head,navy,0,.083,-.155,.169,.018,.121)}
 }
 if(hero||random()>.41){
  for(let s of [-1,1]){rod(p,navy,[s*.165,.584,.035],[s*.142,.26,.174],.04);rod(p,navy,[s*.154,.584,.038],[s*.147,.354,-.102],.036)}
  let bag=hero?0x15435d:pick([0x753c32,0x223248,0x235766])
  orb(p,bag,0,.324,.182,.218,.272,.134,1)
  box(p,bag,0,.31,.214,.363,.354,.157)
  if(hero){
   box(p,navy,0,.222,.302,.319,.173,.056);box(p,0x336580,0,.206,.322,.306,.114,.04)
   box(p,0xecac56,0,.286,.335,.283,.013,.007)
   box(p,0xe6a454,0,.419,.309,.072,.072,.012).rotation.z=PI/4
   for(let s of [-1,1])box(p,navy,s*.16,.39,.284,.034,.185,.036)
   cyl(p,0x69c9d9,.195,.251,.158,.034,.046,.19);cyl(p,white,.195,.359,.16,.033,.033,.039)
  }
 }
}
function walker(parent,hero=false){
 let root=group(parent),b=group(root,0,.904,0),legs=[],arms=[],shoes=[],feet=[]
 let scarf=!hero&&random()<.43,shirt=hero?honey:pick([0xc74333,0x265687,0x20655e,0xeab77d,0xad6686,0xe1e2ef,0x375567,0x6e4c8c,0x71b4ba,0x213957,0xf6f2e2])
 let pants=hero?navy:pick([0x19304a,0x44414c,0x754f46,0x364b5a,0x242030]),sk=hero?skin:pick([0x985430,0xc98554,0xba7041,0xd79967])
 jacket(b,hero,scarf,shirt,pants,sk);bake(b)
 for(let s of [-1,1]){
  let leg=group(root,s*.106,.914,0)
  cyl(leg,pants,0,-.235,0,.101,.088,.473,8);cyl(leg,pants,0,-.638,0,.089,.062,.411,8)
  if(!hero)box(leg,white,0,-.838,-.049,.139,.124,.269)
  legs.push(bake(leg))
  if(hero){
   const shoe=group(leg),foot=group(leg)
   box(shoe,white,0,-.83,-.038,.138,.107,.216)
   orb(shoe,white,0,-.851,-.133,.071,.047,.085)
   box(shoe,0xc4c7c7,0,-.885,-.063,.144,.029,.284)
   for(let j=0;j<3;j++)box(shoe,0xc3c9ce,0,-.777,-.03-j*.032,.08,.008,.012)
   shoes.push(bake(shoe))
   orb(foot,sk,0,-.846,.01,.058,.057,.076)
   orb(foot,sk,0,-.864,-.065,.062,.037,.105)
   for(let j=0;j<5;j++)orb(foot,sk,s*(j-2)*.023,-.881,-.174+j*.008,.016-j*.001,.016,.024)
   feet.push(bake(foot));foot.visible=false
  }
  let arm=group(root,s*.224,1.406,0)
  rod(arm,shirt,[0,0,0],[s*.063,-.31,.031],.088,.074)
  rod(arm,hero||scarf?shirt:sk,[s*.063,-.31,.031],[s*.075,-.531,-.063],.069,.055)
  orb(arm,sk,s*.075,-.571,-.065,.054,.08,.064,1)
  arms.push(bake(arm))
 }
 let shadow=group(root);shade(shadow,0,0,1.28,1.17,.045)
 if(!hero)root.scale.setScalar(.9+random()*.142)
 return {root,shoes,feet,barefoot(inside){
  for(const part of shoes)part.visible=!inside
  for(const part of feet)part.visible=inside
 },animate:(t,strength=1)=>{
  if(hero)for(const arm of arms)arm.visible=!state.outbreak.value
  b.position.y=.904+.041*strength*Math.abs(Math.sin(t*3.7))
  legs.forEach((g,i)=>{g.rotation.x=(i?1:-1)*.5*strength*Math.sin(t*3.7);arms[i].rotation.x=-g.rotation.x*.86})}}
}
// Modern saloon: body and glasshouse are lofted through cross-sections, so panels curve in both directions.
const AXLE=1.36
const curve=(keys,z)=>{
 if(z<=keys[0][0])return keys[0][1]
 for(let i=1;i<keys.length;i++)if(z<=keys[i][0]){
  const [a,u]=keys[i-1],[b,v]=keys[i],p=keys[i-2]||keys[i-1],n=keys[i+1]||keys[i],t=(z-a)/(b-a),h=b-a
  const m=(v-p[1])/(b-p[0]||1)*h,k=(n[1]-u)/(n[0]-a||1)*h
  return (2*t**3-3*t*t+1)*u+(t**3-2*t*t+t)*m+(3*t*t-2*t**3)*v+(t**3-t*t)*k
 }
 return keys.at(-1)[1]
}
function loft(from,to,steps,around,point,closed){
 const pos=[],idx=[],n=around+1
 for(let i=0;i<=steps;i++){
  // Sections bunch up at the nose and tail, where the surface turns fastest.
  const z=from+(to-from)*(.5-.5*Math.cos(PI*i/steps))
  for(let j=0;j<=around;j++)pos.push(...point(z,j/around),z)
 }
 for(let i=0;i<steps;i++)for(let j=0;j<around;j++){const a=i*n+j;idx.push(a,a+1,a+n,a+n,a+1,a+n+1)}
 if(closed)for(const [row,z,flip] of [[0,from,0],[steps,to,1]]){
  const base=pos.length/3;let y=0
  for(let j=0;j<=around;j++){const k=(row*n+j)*3;pos.push(pos[k],pos[k+1],z);y+=pos[k+1]/n}
  pos.push(0,y,z+(flip?.03:-.03))
  for(let j=0;j<around;j++)flip?idx.push(base+j,base+j+1,base+n):idx.push(base+j+1,base+j,base+n)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g
}
const WIDE=[[-2.2,.66],[-2.1,.79],[-1.9,.875],[-1.36,.925],[0,.915],[1.3,.94],[1.85,.9],[2.1,.82],[2.22,.7]]
const DECK=[[-2.2,.66],[-2.08,.735],[-1.75,.81],[-1.1,.89],[-.4,.95],[.8,.97],[1.6,1.0],[2.05,1.0],[2.22,.93]]
const SILL=[[-2.2,.36],[-2.05,.26],[-1.4,.2],[1.4,.2],[2.05,.27],[2.22,.42]]
const CROWN=[[-1.12,.86],[-.75,1.08],[-.3,1.31],[.15,1.425],[.6,1.445],[1.05,1.39],[1.5,1.24],[1.85,1.07],[2.0,.98]]
const bend=(v,e)=>Math.sign(v)*Math.abs(v)**e
const bodyAt=(z,f)=>{
 const a=f*2*PI,w=curve(WIDE,z),top=curve(DECK,z),low=curve(SILL,z),y=Math.sin(a)
 // The flank tucks in under a shoulder line and again at the sill.
 return [bend(Math.cos(a),.42)*w*(1-.07*Math.max(0,y)**3-.05*Math.max(0,-y)**2),(top+low)/2+bend(y,.62)*(top-low)/2]
}
const glassAt=(z,f,grow=0)=>{
 const a=f*PI,w=curve(WIDE,z)*.9,top=curve(CROWN,z),base=.84,up=Math.sin(a)**.72
 return [bend(Math.cos(a),.5)*w*(1-.29*up*(top-base)/.6)*(1+grow),base+(top-base)*up+grow*.2]
}
let body,cabin,rails,arch
const gloss=new Map,paintwork=c=>{if(!gloss.has(c))gloss.set(c,lacquer(matte(c,{roughness:.3,metalness:.25,side:T.DoubleSide}),.85));return gloss.get(c)}
const tint=lacquer(matte(0x0a0f14,{roughness:.12,metalness:.2,side:T.DoubleSide}),1.25)
const led=matte(0xf4f8ff,{emissive:0xdfeaff,emissiveIntensity:.95}),tail=matte(0xff2a22,{emissive:0xff1a10,emissiveIntensity:.95})
const shut=matte(0x0c0f12,{side:T.DoubleSide})
function auto(parent,c,hero=false){
 body??=loft(-2.2,2.22,34,44,bodyAt,true);cabin??=loft(-1.1,1.98,24,22,(z,f)=>glassAt(z,f))
 rails??=[.135,.865].map(f=>{
  const path=[];for(let i=0;i<=18;i++){const z=-1.06+3*i/18,[x,y]=glassAt(z,f,.012);path.push(V(x,y,z))}
  return new T.TubeGeometry(new T.CatmullRomCurve3(path),28,.026,6)
 })
 arch??=new T.CircleGeometry(.425,26,-.12,PI+.24)
 const coat=paintwork(c),dark=0x0e1114
 let root=group(parent),p=group(root),wheels=[]
 shade(p,0,0,3.5,5.9,.05)
 mesh(p,body,coat);mesh(p,cabin,tint);for(const g of rails)mesh(p,g,coat)
 box(p,dark,0,.3,0,1.66,.12,3.5)
 // Nose: one slim light blade, deep-set lamps and a low intake.
 box(p,led,0,.612,-2.222,1.16,.022,.03)
 box(p,dark,0,.45,-2.185,.98,.1,.06);box(p,0x2a3036,0,.4,-2.21,.8,.012,.07)
 // Tail: full-width light bar, dark diffuser and plate recess.
 box(p,tail,0,.83,2.245,1.26,.036,.03);box(p,dark,0,.48,2.2,1.16,.15,.09)
 box(p,dark,0,.66,2.236,.62,.17,.025);box(p,white,0,.66,2.25,.54,.13,.012)
 rod(p,coat,[-.62,1.015,2.07],[.62,1.015,2.07],.022,.022,8)
 for(let s of [-1,1]){
  const front=group(p,s*.755,.625,-2.105,s*-.62);box(front,led,0,.012,-.02,.2,.03,.05);
  const rear=group(p,s*.79,.832,2.135,s*.75);box(rear,tail,0,0,.012,.24,.036,.05)
  box(p,dark,s*.865,.255,0,.07,.1,2.0)
  for(const z of [-.62,.4,1.2])box(p,dark,s*.906,.62,z,.012,.4,.008)
  for(const z of [.2,1.0])box(p,0xb9c0c6,s*.912,.79,z,.014,.018,.17)
  const [bx,by]=glassAt(.42,s>0?.1:.9,.004);rod(p,dark,[s*.83,.86,.42],[bx*.9,by+.02,.42],.026,.02,6)
  rod(p,dark,[s*.82,.93,-.62],[s*.95,.975,-.64],.016);orb(p,coat,s*1.0,.995,-.62,.095,.055,.062)
  for(let k of [-1,1]){
   const a=mesh(p,arch,shut,s*.95,.35,k*AXLE);a.rotation.y=s*PI/2
   let wheel=group(root,s*.862,.35,k*AXLE)
   for(let [color,r,t] of [[tyre,.35,.2],[0x15181b,.262,.208]]){let m=cyl(wheel,color,0,0,0,r,r,t,hero?30:14);m.rotation.z=PI/2}
   for(let i=0;i<5;i++)for(const e of hero?[-.16,.16]:[0]){
    const q=i*1.2566+e;box(wheel,0xc3c9ce,0,.145*Math.cos(q),.145*Math.sin(q),.222,.235,hero?.026:.06).rotation.x=q
   }
   const cap=cyl(wheel,0xc3c9ce,0,0,0,.048,.048,.228,12);cap.rotation.z=PI/2
   if(hero){const rim=mesh(wheel,new T.TorusGeometry(.254,.011,6,30),0xc3c9ce,s*.104,0,0);rim.rotation.y=PI/2}
   wheels.push(hero?bake(wheel):wheel)
  }
 }
 if(hero){plaque(p,'LEA  1990',0,.66,2.258,.5,.12,'#eeefe2','#152e45');bake(p)}
 return {root,animate:t=>wheels.forEach(w=>w.rotation.x=-t/.35)}
}
// Gate staff in the dark OSSV uniform: shirt, trousers, belt and peaked cap.
function gateGuard(x,z,yaw,entrance=false){
 const root=group(world,x,entrance?masjidFloor:.02,z,yaw),p=group(root)
 const shirt=entrance?0x243450:0x34383d,trousers=0x16181c,cap=entrance?0xbd202f:0x121418,sk=0xc67d4e
 for(let s of [-1,1]){
  cyl(p,trousers,s*.1,.46,0,.1,.086,.88,8)
  box(p,0x0e0f12,s*.1,.07,.05,.15,.09,.28)
  box(p,shirt,s*.2,1.4,0,.14,.07,.16)
  rod(p,shirt,[s*.16,1.36,-.02],[s*.14,.78,-.04],.068,.052)
  orb(p,sk,s*.14,.72,-.05,.048,.066,.048)
 }
 let torso=cyl(p,shirt,0,1.18,0,.22,.19,.5,10);torso.scale.z*=.7
 box(p,0x101216,0,.96,0,.4,.07,.2)
 box(p,0xc6a24a,0,.96,-.1,.05,.045,.016)
 box(p,0xd4b15a,.09,1.26,-.12,.055,.07,.014)
 orb(p,sk,0,1.58,-.01,.12,.145,.12)
 orb(p,0x1c1816,0,1.7,-.01,.132,.07,.13)
 cyl(p,cap,0,1.76,0,.148,.155,.07,10)
 if(entrance){
  orb(p,cap,.034,1.796,0,.162,.06,.148)
  box(p,0xd0b365,0,1.761,-.148,.036,.044,.009)
  box(p,white,-.045,1.173,-.161,.072,.102,.011)
  for(const side of [-1,1])rod(p,0x121622,[side*.096,1.427,-.12],[-.045,1.21,-.162],.008)
 }else box(p,cap,0,1.73,-.13,.2,.022,.09)
 shade(p,0,0,1.15,1.05,.04)
 const height=1.7+root.position.y
 bake(p);solid(x,z,.42,.42,height)
 const barrier=blocks[blocks.length-1]
 return visible=>{root.visible=visible;barrier.h=visible?height:0}
}
export function actors(){
 const rides=[walker(world,true),cyclist(),auto(world,0x1d4f94,true)]
 for(let j=0;j<12;j++){
  for(let [x,z] of [[47.4+j*2.8,29],[47.4+j*2.8,70],[21.4+j*2.8,151],[21.4+j*2.8,176]]){
   if((z===70&&x>75)||!free(x,z,1.6))continue
   let car=auto(city,pick([0xd5d8d8,0x8d979d,0x1d2b38,0xeeede6,0x6d1f24]))
   car.root.position.set(x,.049,z);solid(x,z,2,4.35,1.64)
  }
 }
 const people=[]
 function scatter(n,x,z,u,v,width){
  const dist=Math.hypot(u-x,v-z)
  for(let i=0;i<n;i++){
   let f=(random()-.5)*width,x0=x+f*(v-z)/dist,z0=z-f*(u-x)/dist
   let npc=walker(world)
   people.push({...npc,x:x0,z:z0,dx:u-x,dz:v-z,phase:(i+random())/n,speed:(.87+random()*.6)/dist})
  }
 }
 scatter(12,-58,-44,20,-44,2.6);scatter(11,1,-88,1,-36,4)
 scatter(6,25.94,-37,25.94,72,1.26);scatter(6,30.06,-37,30.06,72,1.28);scatter(10,-97,74,25,74,2.2)
 scatter(13,-96,90,93,90,2);scatter(5,37,-40,37,66,2.1)
 scatter(6,-49,126,-98,126,1.7);scatter(6,74,-102,74,-54,1.2)
 scatter(4,4,-37,16,-26,4);scatter(3,-14,-26,-18,-38,3)
 scatter(4,-73,6,-26,10,14);scatter(3,4,34,-46,56,12)
 let umbrellas=[]
 for(let i=0;i<people.length;i+=2){
  let o=group(people[i].root)
  const cover=pick([blue,honey,0xb4253a,0x387370])
  const arc=(t,j)=>[.75*Math.sin(t*1.26)*Math.cos(j*PI/5),2.34-.49*(1-Math.cos(t*1.26)),.75*Math.sin(t*1.26)*Math.sin(j*PI/5)]
  for(let j=0;j<10;j++){
   let panel=[]
   for(let k=0;k<5;k++){
    let a=k/5,b=(k+1)/5
    panel.push(...arc(a,j),...arc(b,j+1),...arc(b,j),...arc(a,j),...arc(a,j+1),...arc(b,j+1))
    rod(o,0x433e43,arc(a,j),arc(b,j),.006,.006,3)
   }
   let g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(panel,3));g.computeVertexNormals();mesh(o,g,cover)
  }
  orb(o,steel,0,2.35,0,.035)
  rod(o,steel,[.23,1.23,-.14],[0,2.32,0],.014)
  umbrellas.push(bake(o))
 }
 const guards=[],guard=(x,z,a)=>guards.push(gateGuard(x,z,a))
 guards.push(gateGuard(-8.38,104.84,-.48,true),gateGuard(-5.51,105.17,.64,true))
 // Outside each gate, facing the road. Main, Girls, Boys, South.
 for(let [x,z] of [[109.6,77.2],[111.4,85.7]])guard(x,z,-PI/2)
 for(let [x,z] of [[108.4,65.6],[108.4,74.2]])guard(x,z,-PI/2)
 for(let [x,z] of [[98.6,-52.4],[98.6,-43.6]])guard(x,z,-PI/2)
 for(let [x,z] of [[-133.2,143.2],[-133.2,158.8]])guard(x,z,PI/2)
 return {rides,umbrellas,people,staff(visible){for(const show of guards)show(visible)},blocked(x,z,r,ox,oz){
  for(const {root} of people){
   if(!root.visible)continue
   const p=root.position,d=(x-p.x)**2+(z-p.z)**2
   if(d<(r+.28)**2&&d<(ox-p.x)**2+(oz-p.z)**2)return true
  }
  return false
 },update(t,x,z,camera){
  for(let a of people){
   let k=(2*a.phase+t*a.speed)%2,r=1-Math.abs(k-1),px=a.x+a.dx*r,pz=a.z+a.dz*r
   a.root.visible=Math.hypot(px-x,pz-z)<85&&free(px,pz,.09)&&!(state.flood.value&&flooding(px,pz)>0)
   if(!a.root.visible)continue
   if(camera&&camera.position.y<3.3){
    let ax=-camera.position.x,az=camera.position.z,wx=x-ax,wz=z-az
    let u=Math.min(1,Math.max(0,((px-ax)*wx+(pz-az)*wz)/(wx*wx+wz*wz+.0001)))
    if(Math.hypot(px-ax-u*wx,pz-az-u*wz)<.6&&u<.8){a.root.visible=false;continue}
   }
   let d=Math.hypot(px-x,pz-z),s=Math.max(0,1-d/2.7)
   a.root.position.set(px+(px-x)/Math.max(.01,d)*s*1.43,.061+footing(px,pz),pz+(pz-z)/Math.max(.01,d)*s*1.43)
   a.root.rotation.y=Math.atan2(-a.dx,-a.dz)+(k>1?PI:0)
   a.animate(t*1.4+a.phase*6)
  }
 }}
}
