// The corner at the south end of the palm drive. Local +Z is the jet's nose.
// Reconstructed from the university front and side views and the overhead plan.
import {T,PI,tau,V,city,group,box,mesh,orb,rod,cyl,plaque,matte,paint,sign,shade,halo,lit,steel,white,green,flat,random,pick} from './art.js'
import {solid} from './world.js'
const silver=0xd1d6d5, panel=0xb5bfbe, edge=0x77828a, wheel=0x242630, ink=0x242a32, roundel=0x10533d
const metal=matte(silver,{roughness:.53,metalness:.14,side:T.DoubleSide})
const smoked=matte(0x463e39,{metalness:.28,roughness:.16})
const shrub=matte(0xffffff,{map:paint(256,256,(c,w,h)=>{
 c.fillStyle='#36522b';c.fillRect(0,0,w,h)
 let seed=2308,r=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 for(let i=0;i<8900;i++){
  c.fillStyle=['#293d1c','#4a6429','#92a24c','#637c38','#3b5620','#b1ba6e'][Math.floor(6*r())]
  c.beginPath();c.ellipse(w*r(),h*r(),.8+r()*2,2+r()*4,PI*r(),0,tau);c.fill()
 }
})})
function shell(p,sections,mat){
 const v=[],idx=[],n=48
 for(const [z,r,h,y=0] of sections){
  for(let j=0;j<n;j++){let f=tau*j/n;v.push(Math.sin(f)*r,y+h*Math.cos(f),z)}
 }
 for(let k=0;k<sections.length-1;k++)for(let i=0;i<n;i++){
  let a=n*k+i,b=n*k+(i+1)%n;idx.push(a,a+n,b,b,a+n,b+n)
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals()
 mesh(p,geo,mat)
}
// Loft tapered, swept airfoils between root, mid-span and tip sections.
function wing(p,side,rows,fin=false){
 let a=[],idx=[],n=20
 for(let [x,y,lead,trail,t] of rows){
  for(let i=0;i<n;i++){
   let q=i*tau/n,u=.5-.5*Math.cos(q),dy=t*Math.sin(q)*(1.34-u*.87)
   a.push(...(fin?[dy,x,lead+(trail-lead)*u]:[side*x,y+dy,lead+(trail-lead)*u]))
  }
 }
 for(let k=0;k<rows.length-1;k++)for(let i=0;i<n;i++){
  let j=n*k+i,b=n*k+(i+1)%n;idx.push(j,b,b+n,j,b+n,j+n)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(side<0||fin?idx.reverse():idx);g.computeVertexNormals()
 mesh(p,g,metal)
}
function leg(p,x,z,y,r){
 const dir=x===0?1:Math.sign(x)
 rod(p,edge,[x*.79,y+1.39,z-.15],[x-.12*dir,y,z],.086)
 rod(p,steel,[x*.63,y+1.09,z-.54],[x-.13*dir,y+.24,z],.044)
 rod(p,ink,[x-.175*dir,y,z],[x+.09*dir,y,z],.077)
 const w=group(p,x,y,z)
 mesh(w,new T.TorusGeometry(r*.72,r*.28,10,32),wheel).rotation.y=PI/2
 for(let [rad,depth,col] of [[.55,.53,edge],[.42,.57,steel],[.26,.63,panel],[.11,.7,ink]])
  cyl(w,col,0,0,0,r*rad,r*rad,r*depth,18).rotation.z=PI/2
 for(let j=0;j<7;j++)orb(w,0x9ea3a1,dir*r*.306,Math.sin(j*tau/7)*r*.33,Math.cos(j*tau/7)*r*.33,.022,.022,.022,2)
}
function jet(parent){
 const p=group(parent,0,3.64,0);p.rotation.x=-.195
 shell(p,[[-5.96,.51,.49,.14],[-5.7,.56,.53,.13],[-4.61,.64,.61,.1],[-2.42,.785,.75,.025],[.16,.874,.889],[2.38,.85,.854,.02],[4.46,.75,.784,.025],[5.34,.716,.716,.01],[5.57,.685,.67,.014],[5.645,.631,.62,.014],[5.628,.571,.57,.012],[5.5,.548,.556,.012],[4.79,.497,.516,.012]],metal)
 const intake=group(p,0,.01,5.59)
 cyl(intake,0x10141e,0,0,-.79,.509,.51,.04,42).rotation.x=PI/2
 orb(intake,panel,0,0,-.36,.071,.572,.369)
 box(intake,edge,0,0,-.52,.109,1.04,.56)
 for(let k of [-5.96,-5.66,-4.66,4.64,5.41]){
  let ring=mesh(p,new T.TorusGeometry(k<0?k===-5.96?.518:k===-5.66?.572:.65:k>5?.712:.76,.012,5,40),edge,0,k<0?.13:.02,k);ring.scale.y=k===4.64?1.038:1
 }
 cyl(p,ink,0,.14,-5.955,.5,.5,.03,36).rotation.x=PI/2
 // Long two-seat canopy, with individual hoops and a sloping windscreen.
 orb(p,panel,0,.735,1.51,.575,.501,2.24)
 orb(p,smoked,0,.794,1.63,.523,.517,1.86)
 for(let z of [.52,1.56,2.78]){
  let r=Math.sqrt(1-((z-1.63)/1.86)**2)
  let arch=mesh(p,new T.TorusGeometry(.525*r,.042,8,24,PI),z===1.56?ink:silver,0,.79,z);arch.rotation.x=-.12
 }
 for(let s of [-1,1]){
  rod(p,silver,[s*.46,.875,.12],[s*.46,.858,3.1],.054)
  wing(p,s,[[.49,-.014,2.26,-1.81,.204],[1.7,-.082,1.16,-2.13,.172],[3.9,-.21,-.7,-2.99,.094],[4.94,-.292,-1.57,-3.26,.053],[5.13,-.3,-1.87,-3.16,.013],[5.17,-.306,-2.1,-2.99,.002]])
  wing(p,s,[[.01,1.14,-4.35,-5.91,.086],[2.04,1.09,-5.71,-6.42,.034],[2.17,1.09,-5.94,-6.36,.001]])
  for(let j of [1.56,2.42,3.44])rod(p,edge,[s*j,.124-.053*j,2.62-j*.864],[s*j,.122-.053*j,-1.26-j*.38],.017)
  rod(p,edge,[s*2.21,-.057,-1.85],[s*4.84,-.24,-2.92],.01)
  for(let y of [-1,1]){
   const badge=group(p,s*3.94,-.224+.093*y,-1.74)
   badge.rotation.z=-s*.048
   cyl(badge,roundel,0,0,0,.442,.442,.026,30)
   cyl(badge,white,0,.016*y,0,.291,.291,.016,30)
  }
  cyl(p,roundel,.744*s,.14,-2.76,.354,.354,.054,32).rotation.z=PI/2
  cyl(p,white,.775*s,.14,-2.76,.223,.223,.018,32).rotation.z=PI/2
  box(p,panel,s*1.61,-.59,.34,.083,.91,.73).rotation.z=s*.18
  box(p,ink,s*1.96,-.215,.23,1.09,.13,.78)
  leg(p,2.07*s,.21,-1.68,.413)
  const serial=paint(512,180,(g,w,h)=>{
   g.translate(w,0);g.scale(-1,1);g.fillStyle='#1a2128';g.font='900 150px Arial';g.textAlign='center';g.fillText('1203',w*.5,145)
   g.clearRect(0,83,w,5)
  })
  let mark=sign(p,matte(0xffffff,{map:serial,alphaTest:.42}),s*.782,.131,4.054,1.12,.423,s*PI/2)
  mark.rotation.order='YXZ';mark.rotation.y-=s*.078;mark.rotation.x=-.14
  orb(p,ink,s*.685,.31,4.93,.052,.048,.051)
  rod(p,steel,[s*.52,.53,2.33],[s*1.26,.86,2.41],.024,.006)
 }
 wing(p,1,[[.37,0,-2.69,-5.82,.105],[1.56,0,-4.08,-6.12,.086],[2.67,0,-5.06,-6.14,.057],[2.76,0,-5.21,-6.12,.004]],true)
 box(p,roundel,0,2.28,-5.45,.152,.45,.68)
 for(let s of [-1,1]){
  orb(p,white,s*.082,2.27,-5.46,.009,.158,.158)
  orb(p,roundel,s*.094,2.32,-5.41,.008,.148,.148)
 }
 leg(p,0,4.05,-1.57,.258)
 box(p,edge,.167,-.84,4.73,.058,.278,1.29).rotation.x=-.022
 for(let s of [-1,1]){
  cyl(parent,0xdfdbcb,2.07*s,.823,.532,.404,.435,1.646,24)
  cyl(parent,0xb5ae9e,2.07*s,1.63,.532,.437,.435,.084,24)
  cyl(parent,0xbcb2a3,2.07*s,.084,.532,.509,.56,.16,24)
 }
 cyl(parent,0xbbaf98,0,.42,-4.83,.414,.56,.84)
 rod(parent,steel,[0,.64,-4.83],[0,2.49,-4.83],.067)
 for(let z of [-4.8,.45,4.1])shade(parent,0,z,z===.45?10:3.6,z===.45?7:4.5)
}
function topiary(p){
 const line=(x1,z1,x2,z2)=>{
  const x=(x1+x2)/2,z=(z1+z2)/2,d=Math.hypot(x2-x1,z2-z1),q=group(p,x,0,z,Math.atan2(x2-x1,z2-z1))
  box(q,shrub,0,.42,0,.43,.772,d+.24)
  for(let i=0;i<d*6;i++)orb(q,shrub,(random()-.5)*.13,.756,(i+.5)/6-d/2,.222,.12,.165,1)
  shade(q,0,0,.94,d+.62)
 }
 // Read from the road in the reflected world.
 for(let s of [-1,1]){
  line(2.47+s*.84,-1.25,2.47+s*.84,.73);line(2.47+s*.84,.73,2.47+s*.53,1.12)
  line(s*.86,1.19,s*.86,-1.16);line(s*.86,-1.16,0,.36)
 }
 line(1.94,1.12,3,1.12);line(-3.55,-1.18,-1.51,-1.18);line(-2.53,-1.18,-2.53,1.2)
}
export function zeroPoint(){
 let x=-93.25,z=67.5,a=-.59,p=group(city,x,0,z,a)
 jet(p)
 const loc=(u,v)=>[x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v]
 for(let s of [-1,1])solid(...loc(s*2.07,.532),.93,.93,2.19)
 solid(...loc(0,-4.83),1,1,2.57)
 topiary(group(p,0,.012,8.27))
 for(let u=-3;u<=3;u++)solid(...loc(u,8.27),1.57,2.29,.9)
 const plinth=group(p,0,0,6.53)
 box(plinth,0x222b31,0,.55,0,1.36,1.08,.84)
 box(plinth,0x171e23,0,1.123,0,1.45,.106,1.06).rotation.x=.43
 box(plinth,0x939798,0,1.201,0,1.15,.033,.741).rotation.x=.43
 plaque(plinth,'1203',0,1.239,.044,.7,.29,'#959996','#282d30').rotation.x=-1.14
 solid(...loc(0,6.53),1.35,1.22,1.45)
 // Kerb and planting at the bend. The road and southern side remain open.
 for(let i=0;i<21;i++){
  const b=-1.03+i*.101
  box(p,i%2?0x26282a:0xeabb32,5.38*Math.sin(b),.105,5.56+5.38*Math.cos(b),.56,.21,.23).rotation.y=b
  for(let j=0;j<4;j++)orb(p,pick([0x577a36,0x80953d,0x526a25]),4.99*Math.sin(b+j*.024),.16,5.56+4.99*Math.cos(b+j*.024),.12,.2,.112,2)
 }
 for(let s of [-1,1]){
  const u=5.67*s
  for(let k=0;k<4;k++)orb(p,shrub,u,.58+k*.47,3.43,1.01-k*.178,.46,.88-k*.132,1)
  for(let i=0;i<87;i++)orb(p,pick([0xb32462,0xec4597,0xed97c1,0xf9babb,0x5c8529]),u+random()*1.8-.9,1.1+random()*1.3,3.1+random()*.89,.145,.169,.147,2)
  solid(...loc(u,3.43),1.55,1.7,2.21)
 }
 const arm=group(city,-91,0,77.06)
 box(arm,0xb23128,0,.57,0,.59,1.14,.48)
 for(let j=0;j<10;j++)rod(arm,j%2?white:0xbc3129,[0,1+j*.411,.21*j],[0,1+(j+1)*.411,.21*(j+1)],.053)
 solid(-91,77.06,.64,.48,1.35)
 halo(-93,1.12,72,2.1)
}
