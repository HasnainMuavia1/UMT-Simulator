import {T,V,world,city,PI,group,box,orb,cyl,rod,matte,mesh,shade,pick,random,steel,cream,blue,white,lit,glass,darkGlass,bake,plaque} from './art.js'
import {free,solid} from './world.js'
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
 let root=group(parent),b=group(root,0,.904,0),legs=[],arms=[]
 let scarf=!hero&&random()<.43,shirt=hero?honey:pick([0xc74333,0x265687,0x20655e,0xeab77d,0xad6686,0xe1e2ef,0x375567,0x6e4c8c,0x71b4ba,0x213957,0xf6f2e2])
 let pants=hero?navy:pick([0x19304a,0x44414c,0x754f46,0x364b5a,0x242030]),sk=hero?skin:pick([0x985430,0xc98554,0xba7041,0xd79967])
 jacket(b,hero,scarf,shirt,pants,sk);bake(b)
 for(let s of [-1,1]){
  let leg=group(root,s*.106,.914,0)
  cyl(leg,pants,0,-.235,0,.101,.088,.473,8);cyl(leg,pants,0,-.638,0,.089,.062,.411,8)
  box(leg,white,0,-.838,-.049,.139,.124,.269)
  legs.push(bake(leg))
  let arm=group(root,s*.224,1.406,0)
  rod(arm,shirt,[0,0,0],[s*.063,-.31,.031],.088,.074)
  rod(arm,hero||scarf?shirt:sk,[s*.063,-.31,.031],[s*.075,-.531,-.063],.069,.055)
  orb(arm,sk,s*.075,-.571,-.065,.054,.08,.064,1)
  arms.push(bake(arm))
 }
 let shadow=group(root);shade(shadow,0,0,1.28,1.17,.045)
 if(!hero)root.scale.setScalar(.9+random()*.142)
 return {root,animate:(t,strength=1)=>{b.position.y=.904+.041*strength*Math.abs(Math.sin(t*3.7))
  legs.forEach((g,i)=>{g.rotation.x=(i?1:-1)*.5*strength*Math.sin(t*3.7);arms[i].rotation.x=-g.rotation.x*.86})}}
}
const ruby=matte(0xe82024,{emissive:0xff2514,emissiveIntensity:.58})
function auto(parent,c,hero=false){
 let root=group(parent),p=group(root),wheels=[]
 shade(p,0,0,3.9,6.01,.05)
 box(p,tyre,0,.39,0,1.88,.29,4.15)
 box(p,c,0,.706,0,1.944,.551,4.25)
 box(p,c,0,1.04,.278,1.809,.32,3.038)
 box(p,darkGlass,0,1.304,.32,1.79,.572,2.21)
 for(let s of [-1,1]){
  box(p,darkGlass,0,1.293,.32+s*1.258,1.769,.124,.99).rotation.x=s===1?.73:-.73
  box(p,c,0,1.585,.352,1.837,.12,2.38)
  box(p,c,s*.892,1.31,.072,.079,.63,.103)
  box(p,c,s*.873,1.28,-.957,.096,.986,.098).rotation.x=.833
  box(p,c,s*.874,1.28,1.597,.1,.971,.13).rotation.x=-.833
  box(p,steel,s*.938,1.14,-.818,.37,.122,.2)
  box(p,ruby,s*.732,.834,2.134,.442,.162,.085)
  box(p,lit,s*.692,.818,-2.144,.48,.198,.086)
  for(let k of [-1,1]){
   box(p,chrome,s*.977,.921,.76*k+.22,.033,.043,.223)
   let wheel=group(root,s*.948,.349,k*1.39)
   for(let [color,r,t] of [[tyre,.345,.186],[chrome,.227,.204],[steel,.175,.213],[chrome,.073,.222]]){
    let m=cyl(wheel,color,0,0,0,r,r,t,hero?22:10);m.rotation.z=PI/2
   }
   if(hero)for(let i=0;i<3;i++)box(wheel,chrome,0,0,0,.22,.046,.398).rotation.x=PI*i/3
   wheels.push(hero?bake(wheel):wheel)
  }
 }
 box(p,steel,0,.777,-2.132,.91,.228,.068)
 box(p,white,0,.63,2.143,.565,.16,.043)
 if(hero){plaque(p,'LEA  1990',0,.629,2.17,.53,.144,'#eeefe2','#152e45');bake(p)}
 return {root,animate:t=>wheels.forEach(w=>w.rotation.x=-t/.345)}
}
// Gate staff in the dark OSSV uniform: shirt, trousers, belt and peaked cap.
function guard(x,z,yaw){
 const root=group(world,x,.02,z,yaw),p=group(root)
 const shirt=0x34383d,trousers=0x16181c,cap=0x121418,sk=0xc67d4e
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
 box(p,cap,0,1.73,-.13,.2,.022,.09)
 shade(p,0,0,1.15,1.05,.04)
 bake(p);solid(x,z,.42,.42,1.7)
}
export function actors(){
 const rides=[walker(world,true),cyclist(),auto(world,0xe85a32,true)]
 for(let j=0;j<12;j++){
  for(let [x,z] of [[47.4+j*2.8,29],[47.4+j*2.8,70],[21.4+j*2.8,151],[21.4+j*2.8,176]]){
   if((z===70&&x>75)||!free(x,z,1.6))continue
   let car=auto(city,pick([0xd9deda,0xb3c7ce,0x223847,0xf5f0de,0x6e3132]))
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
 // Outside each gate, facing the road. Main, Girls, Boys, South.
 for(let [x,z] of [[109.6,77.2],[111.4,85.7]])guard(x,z,-PI/2)
 for(let [x,z] of [[108.4,65.6],[108.4,74.2]])guard(x,z,-PI/2)
 for(let [x,z] of [[98.6,-52.4],[98.6,-43.6]])guard(x,z,-PI/2)
 for(let [x,z] of [[-133.2,143.2],[-133.2,158.8]])guard(x,z,PI/2)
 return {rides,umbrellas,blocked(x,z,r,ox,oz){
  for(const {root} of people){
   if(!root.visible)continue
   const p=root.position,d=(x-p.x)**2+(z-p.z)**2
   if(d<(r+.28)**2&&d<(ox-p.x)**2+(oz-p.z)**2)return true
  }
  return false
 },update(t,x,z,camera){
  for(let a of people){
   let k=(2*a.phase+t*a.speed)%2,r=1-Math.abs(k-1),px=a.x+a.dx*r,pz=a.z+a.dz*r
   a.root.visible=Math.hypot(px-x,pz-z)<85&&free(px,pz,.09)
   if(!a.root.visible)continue
   if(camera&&camera.position.y<3.3){
    let ax=-camera.position.x,az=camera.position.z,wx=x-ax,wz=z-az
    let u=Math.min(1,Math.max(0,((px-ax)*wx+(pz-az)*wz)/(wx*wx+wz*wz+.0001)))
    if(Math.hypot(px-ax-u*wx,pz-az-u*wz)<.6&&u<.8){a.root.visible=false;continue}
   }
   let d=Math.hypot(px-x,pz-z),s=Math.max(0,1-d/2.7)
   a.root.position.set(px+(px-x)/Math.max(.01,d)*s*1.43,.061,pz+(pz-z)/Math.max(.01,d)*s*1.43)
   a.root.rotation.y=Math.atan2(-a.dx,-a.dz)+(k>1?PI:0)
   a.animate(t*1.4+a.phase*6)
  }
 }}
}
