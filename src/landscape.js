import {T,V,PI,tau,city,world,bake,group,box,mesh,orb,rod,cyl,plaque,flat,matte,paint,sign,shade,halo,lit,glass,darkGlass,sand,ivory,cream,umber,bark,blue,steel,white,green,pick,random,paving,footway,asphalt,grass} from './art.js'
import {sway} from './surfaces.js'
import {roads,paths,solid,minX,roadDist,crossing,KERB} from './world.js'
const yellow=0xfbbc39,dirt=0x885337
export const tube=matte(0x75daff,{emissive:0x364bff}),bluefloor=new T.MeshBasicMaterial({color:0x234bff,transparent:true,opacity:.35,depthWrite:false})
function strip([x,z,a,b,w],c,h){
 let len=Math.hypot(x-a,z-b),g=group(city,(x+a)/2,0,(z+b)/2,Math.atan2(a-x,b-z))
 flat(g,c,0,h,0,w,len+w*.51)
 return [g,len]
}
const concrete=0xa39d90,gutter=0x6f6d68
function drive(line,i){
 let [g,l]=strip(line,asphalt,.032+i*.0004),w=line[4],count=Math.floor(l)
 const at=(x,z)=>V(x,0,z).applyAxisAngle(V(0,1,0),g.rotation.y).add(g.position)
 for(let s of [-1,1]){
  let from=-1
  for(let k=0;k<=count;k++){
   const z=k+.5-l/2,p=at(s*w*.5,z),q=at(s*(w*.5+1.1),z)
   const open=k===count||crossing(p.x,p.z,i)||crossing(q.x,q.z,i)
   if(!open){
    box(g,k%2?0x3a3934:0xc79d4c,s*(w*.5+.06),.09,z,.17,.18,.985)
    // Concrete edging at the back, and a tooled joint across the slab every third metre.
    if(from<0)from=k
    if(k%3===0)box(g,0x77726a,s*(w*.5+1.02),KERB+.001,z,1.72,.004,.022).castShadow=false
   }else if(from>=0){
    const n=k-from,mid=from+n/2-l/2
    box(g,footway,s*(w*.5+1.05),KERB/2,mid,1.82,KERB,n)
    box(g,concrete,s*(w*.5+2),KERB/2+.006,mid,.13,KERB+.012,n)
    flat(g,gutter,s*(w*.5-.2),.0345+i*.0004,mid,.36,n)
    // Lowered ends, so the slab meets the crossing instead of stopping dead.
    for(const e of [-1,1]){
     const ramp=box(g,footway,s*(w*.5+1.05),KERB/2-.03,mid+e*(n/2+.42),1.9,.06,.92)
     ramp.rotation.x=e*.15
    }
    for(let d=from+7;d<k-3;d+=19){
     box(g,0x2b2c2c,s*(w*.5-.2),.037+i*.0004,d-l/2,.26,.01,.44)
     for(let b=-3;b<=3;b++)box(g,0x6a6c6e,s*(w*.5-.2),.042+i*.0004,d-l/2+b*.06,.24,.006,.026)
    }
    from=-1
   }
  }
 }
 if(w<7)return
 for(let z=2-l/2;z<l/2-1;z+=5){const p=at(0,z);if(!roads.some((r,j)=>j!==i&&roadDist(p.x,p.z,r)<1.5))flat(g,0xd8d4c6,0,.0525,z,.12,2.4)}
}
// Garden paths get a low concrete edge, open wherever another path or road joins.
function edging(line,i){
 const [x,z,a,b,w]=line,len=Math.hypot(x-a,z-b),g=group(city,(x+a)/2,0,(z+b)/2,Math.atan2(a-x,b-z))
 for(const s of [-1,1]){
  let from=-1
  for(let k=0;k<=Math.floor(len);k++){
   const p=V(s*(w*.5),0,k+.5-len/2).applyAxisAngle(V(0,1,0),g.rotation.y).add(g.position)
   const open=k===Math.floor(len)||roads.some(r=>roadDist(p.x,p.z,r)<2.2)||paths.some((r,j)=>j!==i&&roadDist(p.x,p.z,r)<.25)||Math.abs(p.x-28)<5&&p.z>-41&&p.z<77
   if(!open){if(from<0)from=k}
   else if(from>=0){const n=k-from;if(n>1)box(g,concrete,s*(w*.5),.045,from+n/2-len/2,.12,.09,n);from=-1}
  }
 }
}
const foliage=[0x346234,0x789343,0x4b6b35,0x96a64e,0x37572c,0x708647]
// Alpha-tested clusters built from broad leaves with midribs and twigs.
// Radial normals soften lighting between intersecting branches.
const leaves=paint(512,512,g=>{
 let seed=84,rand=()=>((seed=Math.imul(48271,seed)>>>0)/4294967296)
 for(let k=0;k<82;k++){
  let a=k*2.3999,r=60+155*rand(),x=256+r*Math.sin(a),y=253+r*Math.cos(a)
  g.strokeStyle='#57462b';g.lineWidth=1.8;g.beginPath();g.moveTo(258,296);g.lineTo(x,y);g.stroke()
  for(let j=0;j<31;j++){
   const f=rand()*6.28,d=rand()*45,h=13+rand()*21
   g.save();g.translate(x+Math.cos(f)*d,y+Math.sin(f)*d);g.rotate(f)
   g.fillStyle=['#718044','#354a26','#375027','#a7b966','#728940','#556c2b','#48652a'][Math.floor(rand()*7)]
   g.beginPath();g.moveTo(-3,0);g.bezierCurveTo(h*.35,-h*.39,h*.54,-h*.31,h,0);g.quadraticCurveTo(.59*h,.56*h,-3,0);g.fill()
   g.strokeStyle='#e6ecac77';g.lineWidth=.9;g.beginPath();g.moveTo(0,0);g.lineTo(h*.82,0);g.stroke();g.restore()
  }
 }
})
leaves.wrapS=leaves.wrapT=T.ClampToEdgeWrapping
const leafPaint=[0xe7f8dc,0xb4d0b8,0xfffbcf].map(c=>sway(matte(c,{map:leaves,alphaTest:.45,side:T.DoubleSide,roughness:.93}),.11))
const leafSheet=new T.PlaneGeometry(1,1,3,3)
let normals=leafSheet.attributes.normal
for(let i=0;i<normals.count;i++){let n=V(i%4-1.5,2.3-Math.floor(i/4),.63).normalize();normals.setXYZ(i,n.x,n.y,n.z)}
function cluster(g,x,y,z,r,n=5){
 for(let j=0;j<n;j++){
  let o=mesh(g,leafSheet,pick(leafPaint),x+(random()-.5)*r*.42,y+(random()-.5)*r*.36,z+(random()-.5)*r*.42)
  o.rotation.set((random()-.5)*1.37,j*2.4+random()*.43,random()*.8-.4,'YXZ')
  o.scale.set(r*(.93+.24*random()),r*(.81+random()*.37),1)
 }
}
function tree(x,z,h=7){
 const p=group(city,x,0,z)
 cyl(p,0x5c493c,0,h*.29,0,.137,.276,h*.58,10)
 for(let i=0;i<11;i++){
  const a=i*2.4,d=i?h*(.13+random()*.19):0,xx=d*Math.cos(a),zz=d*Math.sin(a),y=h*(i?.55+random()*.36:.92)
  rod(p,0x544335,[0,h*.28,0],[xx,y,zz],.115,.036,7)
  rod(p,0x694e37,[xx*.68,y*.79,zz*.68],[xx*.67,y+.7,zz*.61],.06,.022,6)
  cluster(p,xx,y,zz,h*(.37+random()*.19),5)
 }
 shade(p,0,0,h*1.26,h*1.41);solid(x,z,.6,.6,h*.52)
}
const palmLeaf=[0x326b38,0x448438,0x5b913e,0x759838,0x296342].map(c=>sway(matte(c,{side:T.DoubleSide}),.3))
function palm(x,z,H=6){
 let p=group(city,x,0,z,random()*tau)
 solid(x,z,.56,.56,H)
 cyl(p,0x725c40,0,H/2,0,.2,.29,H,10)
 for(let i=0;i<H;i+=.43)cyl(p,i<.6?0xe3d4b7:0x594631,0,i+.1,0,.33-i*.016,.28-i*.016,.19,9)
 for(let i=0;i<24;i++){
  let a=i*2.4,y=H+(i%3)*.19,l=H*(.46+random()*.32),rise=.21+.474*(i%3)+.23*random(),palm=group(p,0,y,0,a)
  const at=(t,f=0)=>[t*l, l*(rise*t-.968*t*t)-Math.abs(f)*.73, f+.15*Math.sin(t*4)]
  let vv=[],tri=(...pts)=>vv.push(...pts.flat())
  for(let m=0;m<29;m++){
   let t=m/29,t2=(m+1)/29,w=.018*l*(1-t*.84)
   tri(at(t,w),at(t,-w),at(t2,w),at(t2,w),at(t,-w),at(t2,-w))
   for(let s of [-1,1]){
    let ww=(.033+Math.sin(PI*t2)*.113)*l*s*(.86+.34*random())
    tri(at(t),at(t2),at(t+.071,ww),at(t),at(t+.071,ww),at(t+.05,ww*.92))
   }
  }
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vv,3));geo.computeVertexNormals()
  mesh(palm,geo,palmLeaf[(i%3+Math.floor(random()*2))%5])
 }
 shade(p,0,0,4,4)
}
function hedge(x,z,w,d){
 box(city,0x374928,x,.291,z,w*.79,.55,d*.79)
 let n=Math.min(18,Math.ceil(Math.max(w,d)))
 for(let i=0;i<n;i++){let t=(i+.5)/n-.5;cluster(city,x+(w>1?w*t:0),.52,z+(d>1?d*t:0),1.29,5)}
 shade(city,x,z,w+1,d+1)
}
function flowers(x,z,w){
 let p=group(city,x,0,z);box(p,ivory,0,.19,0,w,.34,1.07);box(p,dirt,0,.36,0,w-.12,.04,.95)
 for(let i=0;i<Math.ceil(w*4);i++){
  let a=(random()-.5)*(w-.32),b=(random()-.5)*.67
  orb(p,pick(foliage),a,.5,b,.33,.25,.27,2)
  orb(p,pick([0xfe655a,0xee3255,0xffb720,0xfff7b1,0xeb507b]),a,.71+random()*.11,b,.155,.14,.155,2)
 }
 solid(x,z,w,1.06,.76)
}
function bench(x,z,r=0){
 const p=group(city,x,0,z,r)
 for(let i=0;i<4;i++)box(p,0xbb6838,0,.49,i*.14-.21,2.26,.08,.118)
 for(let i=0;i<3;i++)box(p,0xaf5d32,0,.71+i*.145,.27,2.26,.12,.077)
 for(let s of [-1,1]){
  box(p,steel,s*.88,.55,.27,.076,1,.077)
  box(p,steel,s*.88,.23,-.2,.076,.48,.077)
  box(p,steel,s*.88,.43,.03,.102,.08,.62)
 }
 shade(p,0,0,3,1.55);solid(x,z,r===0?2.2:.6,r===0?.6:2.2,1.1)
}
function lamp(x,z,h=5.3){
 cyl(city,steel,x,h/2,z,.062,.107,h,8)
 cyl(city,steel,x,.43,z,.14,.23,.82,8)
 cyl(city,steel,x,h-.38,z,.24,.1,.18,8)
 cyl(city,lit,x,h,z,.29,.201,.62,8)
 cyl(city,steel,x,h+.43,z,.05,.44,.29,8)
 halo(x,h,z,4.6);solid(x,z,.23,.23,h)
}
const flags=[]
function flag(x,z,n){
 let pole=group(city,x,0,z)
 cyl(pole,0xd4c9b6,0,3.73,0,.039,.065,7.46)
 orb(pole,yellow,0,7.52,0,.105)
 cyl(pole,cream,0,.18,0,.28,.41,.35)
 const tex=paint(288,192,(g,w,h)=>{
 g.translate(w,0);g.scale(-1,1)
 let rect=(c,x=0,y=0,W=w,H=h)=>{g.fillStyle=c;g.fillRect(x,y,W,H)}
 let disc=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 let star=(x,y,r)=>{g.beginPath();for(let i=0;i<10;i++)g.lineTo(x+Math.sin(i*PI/5)*r*(i%2?.38:1),y-Math.cos(i*PI/5)*r*(i%2?.38:1));g.fillStyle='#fff';g.fill()}
 rect('#ffffff')
 if(n===0){rect('#00633e',63);disc('#fff',172,98,57);disc('#00633e',190,87,52);star(201,75,20)}
 if(n===1){rect('#e42230');disc('#fff',119,96,52);disc('#e42230',134,96,42);star(179,96,21)}
 if(n===2){rect('#0c3565');g.font='bold 74px Georgia';g.fillStyle='#fff';g.fillText('UMT',47,120)}
 if(n===3){rect('#148040',0,0,w,64);rect('#121620',0,128);rect('#e32631',0,0,68)}
 if(n===4){rect('#006859');disc('#eb2542',127,92,57)}
 if(n===5){rect('#16499d',0,0,96);rect('#ec3a32',192)}
 if(n===6){rect('#ef3424');star(62,53,25)}
 if(n===7){disc('#cf1536',144,96,53)}
 })
 let geo=new T.PlaneGeometry(2.16,1.34,12,3);geo.translate(1.08,0,0)
 let f=mesh(world,geo,matte(white,{map:tex,side:T.DoubleSide}),x,6.69,z);flags.push(f)
 solid(x,z,.43,.43)
}
export function wave(t){for(let f of flags){let a=f.geometry.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i);a.setZ(i,.17*x*Math.sin(4*x-t*3+f.position.x+.7*a.getY(i)));a.setY(i,(1.5-Math.floor(i/13))*1.34/3-.076*x+.05*x*Math.sin(x*2+t*2))}a.needsUpdate=true}}
function sports(){
 flat(city,0xc8b079,-1,.012,26,20.5,3.1)
 for(let s of [-1,1]){
  flat(city,white,-1+s*8.9,.018,26,.064,3)
  for(let i=-1;i<=1;i++)cyl(city,ivory,-1+s*9.62,.38,26+i*.14,.028,.028,.74,6)
  let p=group(city,-30+s*46,0,17,s*PI/2)
  for(let k of [-1,1]){
   rod(p,white,[k*2,0,0],[k*2,2.1,0],.047)
   rod(p,white,[k*2,2.1,0],[k*2,0,1.2],.04)
  }
  rod(p,white,[-2,2.1,0],[2,2.1,0],.05)
  for(let k=-8;k<=8;k++)rod(p,white,[k*.25,0,1.2],[k*.25,2.1,0],.01,.01,4)
  for(let j=1;j<=6;j++)rod(p,white,[-2,.3*j,1.2-.17*j],[2,.3*j,1.2-.17*j],.01,.01,4)
 }
 for(let [x,z] of [[-73,-36],[-88,61],[22,62],[22,-36]]){
  cyl(city,steel,x,9,z,.107,.21,18)
  for(let a=0;a<2;a++)for(let b=-1;b<=1;b++){
   box(city,steel,x+b*.7,17.6+a*.64,z,.66,.62,.36)
   box(city,lit,x+b*.7,17.6+a*.64,z,.56,.56,.39)
  }
  halo(x,18,z,7);solid(x,z,.44,.44,18)
 }
}
function shuttle(){
 const p=group(city,63,.05,75.38,PI/2),c=0x1266ac
 box(p,c,0,.63,0,1.78,.62,4.94)
 box(p,steel,0,.32,0,1.67,.16,4.9)
 box(p,white,0,2.48,0,1.99,.15,5.18)
 for(let i of [-1,1]){
  for(let z of [-2.34,-1.06,.2,1.45,2.34])box(p,steel,i*.84,1.69,z,.061,1.53,.063)
  for(let z of [-1.68,1.68]){
   cyl(p,steel,i*.881,.36,z,.339,.339,.201,18).rotation.z=PI/2
   cyl(p,white,i*.881,.36,z,.208,.208,.212,18).rotation.z=PI/2
  }
  box(p,lit,i*.61,.73,2.484,.414,.176,.031)
  box(p,white,i*.898,.816,0,.024,.057,4.82)
  plaque(p,'UMT    •    ELECTRIC SHUTTLE',.906*i,.615,0,2.41,.34,'#0a529a','#fff',i*PI/2)
 }
 for(let z of [-1.87,-.68,.53,1.71]){
  box(p,0x374b60,0,1.023,z,1.5,.18,.591)
  box(p,0x364a5d,0,1.32,z-.261,1.5,.57,.129)
 }
 box(p,darkGlass,0,1.713,2.359,1.66,1.28,.066)
 box(p,c,0,2.271,2.41,1.75,.293,.046)
 plaque(p,'UMT',0,2.294,2.454,1,.243)
 shade(p,0,0,3.7,7.6)
 solid(63,75.38,5.02,1.91,2.54)
}
function solar(){
 for(let x of [25.93,30.07])flat(city,paving,x,.049,17,3.79,116)
 for(let i=0;i<23;i++){
  let z=-36.5+i*5
  if([1,2,8,9,15,16,21,22].includes(i))continue
  box(city,dirt,28,.126,z,.94,.213,4.95)
  solid(28,z,1.24,4.95,.48)
  for(let j=0;j<8;j++){
   for(let side of [-1,1])box(city,j%2?0x252624:0xeab537,28+.531*side,.166,z+(j-3.5)*.619,.17,.256,.621)
   orb(city,j%2?0x688233:0x4f712c,28,.36,z+(j-3.5)*.62,.408,.294,.411,1)
   if(j%2===0)orb(city,0xd37d29,28,.59,z+(j-3.5)*.621,.116,.12,.107,2)
  }
 }

 for(let z of [-37,74]){
  box(city,white,28,3.66,z,8.14,.58,.16)
  for(let a of [0,PI])plaque(city,'C SOLAR',28,3.67,z+.11*Math.cos(a),3.31,.51,'#234773','#fff',a)
 }
 for(let i=0;i<24;i++){
  let z=-39+5*i
  if(i<23){
   box(city,0x546c7d,28,3.74,z+2.5,8.1,.16,5).rotation.z=-.088
   for(let j=-2;j<=2;j++)box(city,0x99a8a9,28+j,3.646-j*.088,z+2.5,.034,.055,5)
   for(let j=0;j<3;j++)box(city,0xb8c4c4,28,3.608,z+j*1.667,8,.072,.069).rotation.z=-.088
   for(let k=-2;k<=2;k++)box(city,0x6287a2,28+k,3.85-.088*k,z+2.5,.025,.025,5)
   box(city,white,28,3.87,z,8.1,.063,.11).rotation.z=-.088
   box(city,tube,29.45,3.39,z+2.5,.085,.09,4.96)
   flat(city,bluefloor,28,.06,z+2.5,5,5)
  }
  if([2,9,16,22].includes(i))continue
  for(let side of [-1,1]){
   const v=28+side*3.91
   box(city,steel,v,3.58-side*.344,z,.105,.235,5.1)
   box(city,steel,v,1.59-side*.172,z,.117,3.37-side*.344,.16)
   for(let j=0;j<7;j++){
    let at=t=>[v-side*2.55*(1-Math.cos(t*PI/2)),1.18+(2.33-side*.22)*Math.sin(t*PI/2),z]
    rod(city,steel,at(j/7),at((j+1)/7),.076)
   }
   solid(v,z,.235,.236,4)
  }
  if(i%4===0){plaque(city,'UMT',31.76,1.276,z,.77,1.23,'#184985','#ffffff',-PI/2);halo(28,3.26,z,2)}

 }
}
function kiosk(x,z,color=white){
 let p=group(city,x,0,z)
 for(let i of [-1,1])for(let j of [-1,1])rod(p,white,[i*2.15,0,j*2.15],[i*2.15,2.6,j*2.15],.042)
 cyl(p,color,0,3.18,0,.14,3.12,1.36,4).rotation.y=PI/4
 box(p,white,0,.48,0,3.2,.92,.91);box(p,blue,0,.93,0,3.4,.09,1.06)
 solid(x,z,3.48,1.09)
}
function table(x,z){
 cyl(city,umber,x,.87,z,.9,.9,.095)
 cyl(city,steel,x,.44,z,.124,.15,.87)
 for(let i=0;i<4;i++){let a=i*PI/2;let p=group(city,x+Math.sin(a)*1.21,0,z+Math.cos(a)*1.21,a)
 box(p,steel,0,.51,0,.47,.11,.47);box(p,steel,0,.78,.24,.47,.51,.06)
 for(let s of [-1,1])box(p,steel,s*.19,.25,0,.06,.5,.42)}
 solid(x,z,2.4,2.4,1.1)
}
// Footpath and yellow-black curb around the lawn, on the seam the grass meets the walks.
function greenRim(){
 const edge=z=>-98+(74-z)*.212
 const south=-39.55,north=72.2,east=24
 const amber=0xf2b434,ink=0x23231f
 for(let [x,z,x2,z2,pave] of [[edge(south),south,east,south,false],[east,south,east,north,false],[east,north,edge(north),north,false],[edge(north),north,edge(south),south,true]]){
  const dx=x2-x,dz=z2-z,len=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz),n=Math.max(1,Math.round(len))
  let ox=-dz/len,oz=dx/len,mx=(x+x2)/2,mz=(z+z2)/2
  if((mx+ox+36)*ox+(mz+oz-16)*oz<0){ox=-ox;oz=-oz}
  for(let i=0;i<n;i++){
   const t=(i+.5)/n
   box(city,i%2?ink:amber,x+dx*t,.15,z+dz*t,.48,.28,len/n+.04).rotation.y=yaw
  }
  if(pave)flat(group(city,mx+ox*.95,0,mz+oz*.95,yaw),paving,0,.034,0,1.6,len+.6)
 }
}
export function landscape(){
 flat(city,grass,0,0,0,820,820)
 // Main lawn, entrance court and sheltered walkway.
 for(let [x,z,w,d] of [[0,-66,83,53],[0,-45,148,10],[73,-85,8,48],[37,-20,17,60],[37,36,17,61],[65,50,42,49],[38,162,36,34],[-74,140,55,9],[-7,98,39,10],[83,-28,6,25]])flat(city,paving,x,.011,z,w,d)
 paths.forEach((r,i)=>{strip(r,paving,.015+i*.00031);edging(r,i)});roads.forEach(drive)
 greenRim();sports();solar();shuttle()
 // Covered parking beyond UMT Road.
 for(let i=0;i<3;i++){
  const z=6+i*21,x=122+.11*z
  box(city,steel,x,3.28,z,9.8,.161,19.9).rotation.z=.08
  for(let j=-9;j<=9;j++)box(city,0x344861,x+.06,3.373,z+j,9.75,.043,.93).rotation.z=.08
  for(let j of [-8,0,8])for(let k of [-1,1])box(city,steel,x+k*3.55,1.66,z+j,.141,3.32+.55*k,.16)
  for(let j=-3;j<=3;j++){
   let a=group(city,x,0,z+j*2.69,PI/2)
   box(a,pick([white,blue,0x707b82]),0,.691,0,1.84,.84,4.22)
   box(a,darkGlass,0,1.25,0,1.72,.68,2.61)
   box(a,white,0,1.62,0,1.79,.068,2.68)
   shade(a,0,0,3.27,5.7)
  }
 }
 for(let z of [38,48,59,89,118])tree(119,z,8.95)

 for(let side of [-1,1]){
  // Keep the view across the centre clear, like the December campus walk.
  for(let i=0;i<5;i++)flag(side*(24+i*3.35),-42.8,[0,2,1,3,4][i])
  for(let i=0;i<4;i++)lamp(side*(9+9.2*i),-48.5)
  for(let i=0;i<2;i++)flowers(side*(12+i*6.4),-47,5.6)
  palm(side*7.66,-46.3,7.26)
  for(let x of [14,22,30]){
   bench(side*x,-69)
   tree(side*x,-77,4.9)
   hedge(side*x,-79,5.8,1.3)
  }
 }
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
   let x=-7+s*(6+i*6.1)
   hedge(x,95.8,4.9,.92);flowers(x,94.6,4.7)
   if(i!==2)tree(x,98.6,4.42)
   lamp(x+1,92.32)
  }
  for(let i=0;i<2;i++)hedge(-74+s*(6+i*6),139.62,5.96,.87)
  palm(-74+s*10.33,139.98,9.21)
  lamp(-74+s*12.21,138.11)
  for(let z of [98,107,116,124,133]){
   const entrance=(s<0&&z===133)
   tree(entrance?-103.6:-74+s*24,z,7.33)
   hedge(entrance?-102.4:-74+s*21.4,z,1.12,6.22)
  }
 }
 // Yellow-and-black kerbs, low shrubs and angled road lights.
 for(let x=-98;x<91;x+=7.84){
  if(x>-88&&[-74,-36,-7,16,28,37,58,80].every(a=>Math.abs(a-x)>4.1)){
   palm(x,76.67,6.8+random()*1.4);hedge(x>65&&x<68?x+1.65:x,76.6,x>65&&x<68?4.24:7.54,1.44)
   tree(x,92,6.73+random()*1.78)
  }
 }
 for(let x=-96;x<97;x+=17.43){
  let p=group(city,x>76?x+5.28:x,0,77.54)
  let post=p.position.x
  cyl(p,steel,0,3.25,0,.055,.108,6.5)
  rod(p,steel,[0,6.3,0],[0,8.33,2.04],.073,.049)
  box(p,steel,0,8.37,2.3,.39,.147,.92)
  box(p,lit,0,8.28,2.37,.32,.051,.73);halo(post,8.28,79.95,3.5)
  solid(post,77.54,.21,.21,6.4)
  box(city,0x434443,x,.045,84.86,.5,.012,.34)
  for(let k=-4;k<=4;k++)box(city,0x151c1b,x+k*.048,.052,84.86,.026,.006,.29)
 }
 for(let x of [-7,28,79,-74])for(let i=-3;i<=3;i++)flat(city,0xdad9c9,x+i*.59,.066,82,.29,6.32)
 for(let i=0;i<17;i++){
  let z=-43+i*7,x=minX(z)+6.2
  if(z<60)tree(x,z,7+random()*3.6);hedge(x+1.03,z,1,6.7)
  if(i%2===0)lamp(x+1.4,z-2)
  if(i%3===1&&z<58)bench(x+3.3,z,-PI/2)
  if(i%2===1&&Math.abs(z-6)>5&&Math.abs(z+29)>6)tree(40.18,z,5.97)
  if(i%4===0)bench(23.5,z,PI/2)
 }
 for(let z of [-36,-20,-13,17,34,54,66]){
  palm(23,z,5.24+random()*1.84)
  hedge(23,z,1.2,4.3)
 }
 for(let x of [-69,-62,-46,-38]){palm(x,-46,5.6);tree(x,-53,7.43)}
 for(let x of [-82,-51,-28,8])bench(x,72.74)
 for(let x of [-59,52,-84.2]){
  let s=group(city,x,0,77.74,PI/2)
  box(s,steel,0,1.29,0,.061,2.58,.065)
  box(s,steel,0,2.35,0,1.02,1.19,.085)
  for(let a of [0,PI]){
   plaque(s,'SPEED LIMIT',0,2.11,.06*Math.cos(a),.94,.44,'#f6c444','#161919',a)
   plaque(s,'15',0,2.64,.06*Math.cos(a),.94,.54,'#f6c444','#171813',a)
  }
  solid(x,77.74,.2,.2,2.95)
 }
 for(let [x,z] of [[-20,-41],[21,-41],[33,15],[33,53],[-65,74],[55,88],[-91,125],[84,-12],[72,-62]]){
  cyl(city,0x205747,x,.48,z,.335,.28,.9,12)
  cyl(city,steel,x,.97,z,.36,.36,.09,12)
  plaque(city,'UMT',x,.68,z+.35,.37,.18,'#1a5a46','#ffffff');solid(x,z,.66,.66,1.3)
 }
 for(let z of [-77,-82,-92,-97])table(70.2,z)
 for(let z of [-32,-28,-24])table(84.6,z)
 for(let x of [-91,-96,-101])table(x,135.9)
 for(let z=-107;z<73;z+=14)lamp(96+.094*z,z===-23?-29:z)
 for(let z of [29,70])for(let j=0;j<14;j++)flat(city,white,46+j*2.8,.036,z,.08,5.2)
 for(let z of [151,176])for(let j=0;j<13;j++)flat(city,white,20+j*2.8,.036,z,.08,5.2)
 // Boundary and planting, keeping both entries and the exit open.
 const houses=[]
 for(let i=0;i<65;i++){
  let j=i%4,x=j===0?137:j===1?-182:random()*274-164,z=j===2?-156:j===3?221:random()*286-108
  let h=4+random()*10
  const wall=pick([0xad947f,0xbcab99,0xe8cfb5,0xc9b7a2])
  // Houses that run into each other tear their walls and windows apart.
  if(houses.some(o=>Math.abs(o[0]-x)<16.2&&Math.abs(o[1]-z)<15.4))continue
  houses.push([x,z])
  box(city,wall,x,h/2,z,15,h,14)
  box(city,trimColor,x,h,z,15.6,.24,14.7)
  box(city,0x847660,x-2.1,h+.83,z,3,1.7,2.7)
  if(j===0||j===1)for(let k=0;k<4;k++)box(city,darkGlass,x,h*.67,z-5+k*3.22,15.14,1.41,1.51)
  else for(let k=0;k<4;k++)box(city,darkGlass,x-5+k*3.22,h*.67,z,1.51,1.41,14.14)
 }
}
const trimColor=0x927563
