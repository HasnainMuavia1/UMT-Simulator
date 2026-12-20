import {grandMosque} from './masjid.js'
import {street} from './street.js'
import {zeroPoint} from './zero.js'
import {T,PI,tau,city,group,box,mesh,orb,rod,cyl,plaque,matte,paint,sign,flat,shade,halo,lit,glass,darkGlass,sand,ivory,cream,umber,bark,blue,steel,white,green,pick,random} from './art.js'
import {solid,lots,saiEntry} from './world.js'
const gold=0xeeb343,trim=0xb18b69,shadow=0x986f51
const lattice=matte(0xffedd2,{map:paint(384,384,(c,w,h)=>{
 c.fillStyle='#261f1d';c.fillRect(0,0,w,h);c.strokeStyle='#594136';c.lineWidth=1.8
 for(let j=0;j<=12;j++)for(let i=0;i<=12;i++){c.save();c.translate(i*32,j*32);for(let a=0;a<2;a++){c.strokeRect(-12,-12,24,24);c.rotate(PI/4)}c.restore()}
})})
function extrude(p,shape,color,x,y,z,d){
 let geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:28})
 return mesh(p,geo,color,x,y,z-d)
}
// Each opening is cut through the wall, including the slightly returned shoulders of the horseshoe.
function portal(p,x,z,w,top,y,r,depth,body,stripe=0,band=.2,extension=.34){
 let a=PI+extension,b=-extension,foot=y-r*Math.sin(extension),span=Math.cos(extension)*r
 let s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(-w/2,top);s.lineTo(w/2,top);s.lineTo(w/2,0);s.lineTo(span,0);s.lineTo(span,foot)
 s.absarc(0,y,r,b,a,false);s.lineTo(-span,0);s.closePath()
 extrude(p,s,body,x,0,z,depth)
 if(stripe)for(let i=0;i<9;i++){
 let from=b+(a-b)*i/9,to=b+(a-b)*(i+1)/9+.0001
 let tile=new T.Shape();tile.absarc(0,0,r+band,from,to,false);tile.absarc(0,0,r-.012,to,from,true);tile.closePath()
 extrude(p,tile,i%2?stripe:ivory,x,y,z+.085,depth+.1)
 }
}
function column(p,x,z,height,r,clr=cream){
 cyl(p,clr,x,height/2,z,r*.91,r,height,18)
 for(let [h,rad,d] of [[.17,1.18,.34],[.41,1.07,.13],[height-.15,1.18,.3],[height-.45,1.06,.11]])cyl(p,clr,x,h,z,rad*r,rad*r,d,16)
}
function dome(p,x,y,z,r,h,c){
 let cap=new T.SphereGeometry(1,40,18,0,tau,0,PI*.5)
 mesh(p,cap,c,x,y,z).scale.set(r,h,r)
 cyl(p,c,x,y-.13,z,r*1.008,r*1.02,.28,40)
}
function arcade(){
 let p=group(city,0,0,-49)
 for(let x of [-24,24])shade(p,x,-10,56,26)
 shade(p,0,-6,24,22)
 const face=0xe7dcc8
 for(let s of [-1,1]){
  const side=group(p,s*6.72,0,-4.4,s*PI/2)
  portal(side,0,0,8.8,17.85,9.65,3.45,.48,face,umber,.66)
  for(let z of [0,-8.8])column(p,s*4.08,z+.1,8.75,.53,ivory)
  solid(s*5.55,-53.4,3.05,8.95,18)
 }
 for(let z of [0,-8.8]){
  portal(p,0,z,13.8,18,10.85,4.09,.82,face,0x4b3730,1.26,.44)
  for(let s of [-1,1])box(p,ivory,s*6.29,8.16,z+.076,1.22,16.32,.16)
  box(p,face,0,17.23,z+.09,13.8,1.67,.22)
  box(p,trim,0,16.37,z+.01,11.46,.067,.07)
 }
 box(p,ivory,0,17.74,-4.45,13.86,.62,9.08)
 dome(p,0,18.06,-4.41,4.04,3.84,0xeadfc7)
 for(let s of [-1,1]){
  for(let i=0;i<6;i++){
   let x=s*(6.9+2.82+5.64*i),front=-3.9
   box(p,face,x,11.8,-10,5.65,7.5,12.15)
   box(p,umber,x,15.62,-10,5.67,.28,12.6)
   box(p,lattice,x,12.35,front+.04,5.02,5.81,.19)
   for(let j of [-1,1]){
    box(p,ivory,x+j*2.55,12.34,front+.09,.165,5.94,.24)
    let cx=x+j*2.32
    column(p,cx,front,4.51,.20,ivory)
    solid(cx,-52.94,.43,.43,10)
   }
   box(p,trim,x,9.37,front+.06,5.49,.12,.15)
   portal(p,x,front+.01,5.64,9.26,5.5,2.24,.6,face,0,.2,.43)
   // recessed upper gallery
   box(p,0x98836e,x,5.35,-9.26,5.63,1.48,.2)
   for(let a=0;a<14;a++)box(p,steel,x-2.58+a*.394,5.03,-7.26,.034,1.09,.044)
   box(p,steel,x,5.57,-7.26,5.68,.071,.068)
   for(let k of [-7.54,-12.36]){
    rod(p,steel,[x-1.47,4.6,k],[x-1.47,3.88,k],.019)
    rod(p,steel,[x+1.47,4.6,k],[x+1.47,3.88,k],.019)
    box(p,steel,x,3.96,k,3.22,.1,.14)
    box(p,lit,x,3.898,k,3.2,.032,.13)
   }
   sculpt(p,x,-10.32,5.64,4.57,2.18,2.48,2.11,0xe7dfd1,.45)
   box(p,trim,x,4.48,-10.1,5.63,.24,6)
   box(p,darkGlass,x,7.03,-9,5.6,2.7,.1)
   box(p,0xd2b999,x,2.2,-15.65,5.64,4.4,.5)
   box(p,i%2?glass:darkGlass,x,2.2,-15.34,4.73,3.5,.25)
   box(p,ivory,x,2.12,-15.14,.11,3.72,.14)
   solid(x,-64.6,5.65,.55)
   let cx=x+2.81*s
   box(p,ivory,cx,1.82,-10,.55,3.64,.65)
   cyl(p,ivory,cx,3.8,-10,1,.38,1.28,4).rotation.y=PI/4
   solid(cx,-59,.65,.65)
   for(let zz of [-7.4,-13])box(p,lit,x,4.29,zz,3.8,.058,.12)
   if(i%2===1){
    box(p,0x875039,x,.33,-8.3,3.8,.64,1.05);box(p,cream,x,.66,-8.3,3.93,.14,1.15)
    for(let k=-1;k<=1;k++)orb(p,green,x+k,.95,-8.51,.55,.48,.38,1)
    solid(x,-57.3,3.95,1.25,1.22)
   }
   if(i%2===0)halo(x,4.15,-54,4)
  }
 }
 box(p,0x8f7866,0,10,-12.8,13.86,11,5)
 for(let k=-8;k<=8;k++)box(p,0x74584a,k*.53,11.9,-10.17,.075,4.47,.06)
 for(let k=0;k<4;k++)box(p,0x7b5d49,0,9.65+k*1.31,-10.15,9.32,.087,.09)
 for(let i=-2;i<=2;i++)box(p,glass,i*2.43,7.92,-10.19,2.27,3.1,.16)
 box(p,0xd5b78f,0,5.07,-8.9,13.8,1.95,.55)
 box(p,cream,0,4.08,-9,13.82,.23,.77)
 for(let x of [-2.9,2.9]){
  box(p,ivory,x,2.15,-13,.41,4.3,.51)
  box(p,steel,x,4.04,-9.64,.12,.135,5.31)
 }
 for(let x of [-3.6,3.6]){column(p,x,-9,4,.33);solid(x,-58,.7,.7)}
 box(p,lit,0,4,-11.4,4,.055,.12)
 for(let x of [-5.7,5.7]){box(p,lit,x,.14,.3,.64,.22,.22);halo(x,1,-48.5,5)}
}
function windowArch(p,x,y,z,w,h,c){
 let r=w/2,s=new T.Shape();s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,PI,false);s.closePath();extrude(p,s,c,x,y,z,.14)
}
function roofSolar(p,w,d,h){
 const boards=matte(0xa3acb7,{map:paint(256,256,g=>{g.fillStyle='#344461';g.fillRect(0,0,256,256);g.fillStyle='#7891a5';for(let i=0;i<256;i+=16){g.fillRect(i,0,i%64?1:3,256);g.fillRect(0,i,256,i%64?1:3)}})})
 for(let s of [-1,1])box(p,boards,0,h+.4,s*d*.23,w*.86,.12,d*.36).rotation.x=-.075
}
const fract=v=>v-Math.floor(v)
function academic(x,z,w,d,h,rot,label,style='plain'){
 const p=group(city,x,0,z,rot),front=d/2,high=style==='tower',heritage=style==='sen'||style==='lib'
 let wall=high?0xe4d8be:heritage?0xe6d3b9:0xe1d1ba
 box(p,wall,0,h/2,0,w,h,d)
 box(p,shadow,0,.29,0,w+.28,.58,d+.28)
 for(let [yy,over,col] of [[h-.36,.51,trim],[h,.81,umber],[h+.22,.66,ivory]])box(p,col,0,yy,0,w+over,.24,d+over)
 roofSolar(p,w,d,h)
 // Roofs carry the plastic water tanks and stair head-rooms seen across Lahore, and downpipes run down the corners.
 if(w>17){
  for(const [sx,sz] of [[1,1],[-1,-1]]){
   cyl(p,sx>0?0x1d2226:0x2f4f7a,sx*(w/2-1.1),h+.92,sz*(d/2-1.1),.55,.6,1.3,16)
   cyl(p,0x15191c,sx*(w/2-1.1),h+1.62,sz*(d/2-1.1),.2,.28,.12,12)
   box(p,0x6d6a64,sx*(w/2-1.1),h+.3,sz*(d/2-1.1),1.4,.12,1.4)
  }
 }
 if(w>24&&!high){
  box(p,wall,-(w/2-1.6),h+1.25,0,2.4,2.2,2.6)
  box(p,umber,-(w/2-1.6),h+2.4,0,2.7,.16,2.9)
 }
 for(const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]])cyl(p,0x8f877a,sx*(w/2+.08),h/2,sz*(d/2+.08),.075,.075,h,8)
 let floors=Math.floor(h/3.55)
 for(let j=0;j<4;j++){
  let depth=(j%2?w:d)/2,L=j%2?d:w,side=group(p,0,0,0,j*PI/2),n=Math.floor((L-1)/3.56)
  if(style==='sai'&&j===0)continue
  if(heritage&&j!==2){
   let spacing=L/(n+1)
   for(let i=1;i<=n;i++){
    let u=spacing*i-L/2
    if(j===0&&Math.abs(u)<5.1)continue
    let ww=(j===0?1.18:2.17)
    windowArch(side,u,2.7,depth+.12,ww,h-7.45,umber)
    windowArch(side,u,2.83,depth+.2,ww-.26,h-7.8,glass)
    for(let k=6;k<h-5.6;k+=3.3)box(side,steel,u,k,depth+.25,ww-.13,.12,.09)
    for(let a of [-.5,.5])windowArch(side,u+a,h-3.07,depth+.13,.52,1.37,steel)
   }
   box(side,trim,0,h-3.95,depth+.15,L,.17,.33)
  }else{
   for(let i=0;i<n;i++){
    let u=L*((i+.5)/n-.5)
    if(high&&(i===0||i===n-1)){box(side,glass,u,h*.53,depth+.17,2.36,h*.87,.4);for(let f=1;f<floors;f++)box(side,steel,u,f*h/floors,depth+.42,2.45,.16,.16);continue}
    for(let k=0;k<floors;k++){
     if(!j&&k<2&&Math.abs(u)<3)continue
     let v=(k+.54)*h/floors
     if((high||k===floors-1)&&j!==2){
      windowArch(side,u,v-1.05,depth+.1,1.94,2.45,trim)
      windowArch(side,u,v-.95,depth+.18,1.62,2.21,k%3===0?glass:darkGlass)
     }else{
      box(side,shadow,u,v,depth+.05,1.98,1.96,.12)
      box(side,random()<.46?glass:darkGlass,u,v,depth+.14,1.72,1.74,.12)
     }
     box(side,trim,u,v-1,depth+.16,2.16,.13,.37)
     box(side,steel,u,v,depth+.21,.072,1.73,.08)
     // Split AC condensers hang under some side windows. A position hash keeps the shared random sequence unchanged.
     if(!high&&j&&k>0&&fract(Math.sin(x*1.7+z*3.1+u*12.9+v*7.3+j*5.7)*43758.5)<.24){
      box(side,0xdcd8cd,u+.55,v-1.52,depth+.42,.86,.56,.34)
      cyl(side,0x3b3f42,u+.42,v-1.52,depth+.6,.19,.19,.02,12).rotation.x=PI/2
      box(side,0x9a958a,u+.55,v-1.84,depth+.3,.9,.05,.5)
     }
    }
   }
   if(high)for(let i=1;i<floors;i++)box(side,i%3?trim:umber,0,i*h/floors,depth+.18,L,.21,.4)
  }
 }
 if(style==='sai')return p
 if(heritage){
  box(p,ivory,0,h*.45,front+.47,11.4,h*.9,1.27)
  box(p,umber,0,h*.9,front+.57,11.99,.38,2)
  for(let i=-1;i<=1;i++){
   windowArch(p,i*2.46,2.96,front+1.21,2.23,h*.9-6,umber)
   windowArch(p,i*2.46,3.12,front+1.29,1.96,h*.9-6.32,glass)
   for(let j=0;j<4;j++)box(p,steel,i*2.46,4+j*2.46,front+1.39,2,.1,.08)
   box(p,steel,i*2.46,8.35,front+1.38,.075,10.3,.08)
  }
  for(let s of [-1,1]){
   for(let k=0;k<14;k++)box(p,sand,s*(2.4+k*.38),1.36-k*.094,front+2.62,.39,2.72-k*.188,2.59)
   for(let k=0;k<=13;k++)rod(p,steel,[s*(2.4+k*.38),2.6-k*.188,front+3.92],[s*(2.4+k*.38),3.61-k*.188,front+3.92],.035)
   rod(p,steel,[s*2.4,3.61,front+3.92],[s*7.54,1.06,front+3.92],.069)
   plaque(p,s>0?'UMT':'1990',s*4.67,8,front+1.19,1.55,8)
  }
  box(p,sand,0,2.72,front+2.6,4.72,.27,2.73)
  orb(p,lit,0,h*.9-1.58,front+1.15,.62,.62,.1)
  solid(x-d/2-1.88,z,3.9,15.7,3.8)
 }else{
  windowArch(p,0,0,front+.16,5,6.21,trim);windowArch(p,0,0,front+.24,4.44,5.92,darkGlass)
  for(let s of [-1,1])column(p,s*2.71,front+.44,5.42,.23)
  box(p,cream,0,5.52,front+.4,6.24,.24,1.41)
 }
 box(p,darkGlass,0,1.39,front+1.16,3.8,2.78,.24)
 for(let i=-2;i<=2;i++)box(p,ivory,i*.9,1.42,front+1.32,.08,2.81,.14)
 plaque(p,label,0,heritage?3.3:4,front+1.46,Math.max(4.7,label.length*.42),.95)
 shade(p,0,front,w*1.7,9)
 if(high){box(p,ivory,0,h+1,0,w*.77,2,d*.7);plaque(p,'UMT',0,h-1.67,front+.56,5,1.69)}
 return p
}
function cafe(x,z,w,label,rot=0){
 let p=group(city,x,0,z,rot)
 box(p,ivory,0,2.12,0,w,4.24,6)
 solid(x,z,Math.abs(rot)===PI/2?6:w,Math.abs(rot)===PI/2?w:6)
 for(let dir of [0,PI]){
  let s=group(p,0,0,0,dir)
  box(s,0x344452,0,2,3.08,w-.6,3.56,.2)
  box(s,glass,0,1.54,3.19,w-1.4,2.33,.09)
  for(let i=0;i<w-1;i++)box(s,i%2?0x144e62:0xfce4bd,i-w/2+1,3.24,3.77,1,.18,1.82).rotation.x=.2
  plaque(s,label,0,3.98,3.27,w*.8,.83)
 }
 box(p,umber,0,4.49,0,w+.33,.3,6.54)
}
function gates(x,z,rot,name){
 let p=group(city,x,0,z,rot)
 for(let s of [-1,1]){
  box(p,0x994f35,s*6.8,2.08,0,3,4.16,2.86);box(p,ivory,s*6.8,4.12,0,3.38,.23,3.24)
  box(p,darkGlass,s*6.8,2,0,3.05,1.52,2.93)
  solid(x,z+s*6.8,3,3)
  for(let i=0;i<6;i++){
   box(p,i%2?0x222633:gold,s*5.6,.42,i*.6+2,.52,.8,.6)
   box(p,steel,s*5,.97,i*.28,.09,1.94,.1)
  }
  for(let i=0;i<3;i++){
   cyl(p,0xee5425,s*4.53,.4,2+i*1.64,.095,.23,.74)
   cyl(p,white,s*4.53,.52,2+i*1.64,.126,.151,.11)
  }
 }
 box(p,0x284761,0,4.56,0,16.55,.72,2.18)
 for(let a of [0,PI])plaque(p,'UMT   |   '+name,0,4.56,Math.cos(a)*1.112,8.5,.658,'#113669','#fff',a)
}
export function buildings(){
 arcade();grandMosque()
 function block(i,h,r,label,style){let [x,z,w,d]=lots[i];solid(x,z,w,d,h);return academic(x,z,r===-PI/2?d:w,r===-PI/2?w:d,h,r,label,style)}
 block(0,18.4,0,'SOUTH BLOCK');block(1,16,0,'SOUTH');block(2,17,0,'CENTRE BLOCK')
 block(3,16,0,'NORTH');const north=block(4,18.4,0,'NORTH BLOCK')
 plaque(north,'ADMISSIONS',15.4,4,2,9,1.3,'#123765','#fff',PI/2)
 block(6,20,-PI/2,'LIBRARY')
 let sen=block(7,21.6,-PI/2,'SEN BUILDING','sen')
 box(sen,sand,0,23.12,0,26.5,2.7,26)
 for(let x=-11;x<=11;x+=2.2)box(sen,glass,x,23.17,13.07,1.72,1.61,.2)
 box(sen,umber,0,24.57,0,27.33,.26,26.93)
 for(let j=-1;j<=1;j+=2)rod(sen,steel,[j,24,0],[0,46,0],.083)
 for(let k=0;k<14;k++)rod(sen,white,[k%2?.9:-.9,24+k,0],[k%2?-.9:.9,25+k,0],.04)
 box(sen,lit,0,46,0,.24,.28,.24)
 designSchool();highRise()
 block(12,13.6,PI,'SCA')
 block(14,19.47,PI,'SAI','sai');saiFront()
 block(15,12.4,PI,'ADMINISTRATION');block(16,8,-PI/2,'HBL')
 diningHall();lawnLetters();services()
 cafe(79.2,-28,15,'SYMPOSIUM',PI/2)
 cafe(-96,140,12,'SYMPOSIUM CAFÉ',PI)
 street();zeroPoint();gates(-129,151,PI/2,'SOUTH GATE')
}
// Recessed cut-outs. Each scallop and each archivolt is modelled in relief.
function pointedCut(s,r,y,h,scallops=0){
 s.lineTo(r,y)
 if(!scallops){
  s.quadraticCurveTo(r,y+h*.62,0,y+h)
  s.quadraticCurveTo(-r,y+h*.62,-r,y)
 }else{
  for(let side of [1,-1])for(let j=0;j<scallops;j++){
   const i=side===1?j:scallops-j-1,a=i/scallops,b=(i+1)/scallops
   const x=t=>side*r*(1-.46*t*t-.18*t)
   s.quadraticCurveTo(x(a)+side*r*.10,y+h*(a+b)*.44,x(side===1?b:a),y+h*.80*(side===1?b:a))
   if(side===1&&j===scallops-1){s.quadraticCurveTo(.3*r,y+.97*h,0,y+h);s.quadraticCurveTo(-.3*r,y+.97*h,x(1)*-1,y+.8*h)}
  }
 }
 s.lineTo(-r,0)
}
function sculpt(p,x,z,w,top,start,r,h,c,d=.26,flutes=0,y=0){
 const s=new T.Shape();s.moveTo(-w*.5,0);s.lineTo(-w*.5,top);s.lineTo(w*.5,top);s.lineTo(w*.5,0)
 pointedCut(s,r,start,h,flutes);s.closePath()
 return extrude(p,s,c,x,y,z,d)
}
// SAI / Cohort 1. Local +z points into the forecourt, +x to the viewer’s left.
// The central bay projects past both wings. Its canopy shelters a raised lobby.
function saiFront(){
 const {x,z,rise,run,half,span,steps,landing,rampFront,rampBack}=saiEntry
 const p=group(city,x,0,z,PI)
 const stone=0xe6d9be,edge=0xf2e6cf,reveal=0x94836e,bronze=0x50403b,cap=0x443638,ink=0x252b30
 const pinLight=matte(0xfff6d6,{emissive:0xffc979,emissiveIntensity:.78})
 const mark=(u,d,w,l,h)=>solid(x-u,z-d,w,l,h)
 const beam=(u,y,d,w,h,t,c)=>box(p,c,u,y,d,w,h,t)
 const seam=(u,y,d,w,h,t=.04)=>beam(u,y,d,w,h,t,reveal)
 function brow(u,y,d,w,depth){
  beam(u,y-.19,d,w-.22,.29,depth-.2,bronze)
  beam(u,y,d,w,.14,depth,cap)
  beam(u,y+.092,d,w-.07,.054,depth-.06,0x87705d)
  for(let j=1;j<=Math.round(w/1.75);j++)cyl(p,pinLight,u-w/2+w*j/(Math.round(w/1.75)+1),y-.357,d+depth*.3,.053,.053,.025)
 }
 function surround(u,y,w,h,d){
  for(const s of [-1,1]){
   beam(u+s*(w/2+.085),y+h/2,d,w>.9?.16:.085,h,.19,edge)
   seam(u+s*(w/2+.012),y+h/2,d+.092,.024,h)
  }
  beam(u,y+h,d,w+.34,.14,.21,edge)
  beam(u,y-.025,d,w+.42,.14,.33,reveal)
  beam(u,y+.044,d,w+.37,.056,.38,stone)
 }
 function pointed(u,y,w,h,d){
  const r=w/2,start=h-w*.55
  beam(u,y+h/2,d,w+.04,h,.09,glass)
  beam(u,y+h/2,d+.066,.045,h-.04,.045,ink)
  for(let yy=y+.84;yy<y+start+.03;yy+=1.17)beam(u,yy,d+.068,w,.047,.062,ink)
  sculpt(p,u,d+.136,w+.07,h,start,r*.99,h-start-.014,bronze,.062,0,y)
  sculpt(p,u,d+.213,w+.16,h+.045,start+.036,r+.042,h-start,stone,.092,0,y)
  surround(u,y,w+.15,h+.12,d+.201)
 }
 function band(u,y,d,r,width,n){
  for(let j=0;j<n;j++){
   const a=j*PI/n,b=(j+1)*PI/n+.0001
   const q=new T.Shape()
   q.absarc(0,0,r+width,a,b,false);q.absarc(0,0,r,b,a,true);q.closePath()
   extrude(p,q,j%2?edge:0x62524c,u,y,d,.25)
   rod(p,bronze,[u+r*Math.cos(a),y+r*Math.sin(a),d+.004],[u+(r+width)*Math.cos(a),y+(r+width)*Math.sin(a),d+.004],.012)
  }
 }
 // Long horizontal cornices, shadowed roof returns and paired vertical lights.
 for(const s of [-1,1]){
  const u=s*11.65
  brow(u,19.89,.46,11.38,1.57);brow(u,16.28,.51,11.34,1.63)
  beam(u,1.1,.11,10.7,2.2,.28,0xc7b092)
  for(let k=0;k<18;k++)seam(u,2.2+k*.75,.018,10.6,.019)
  for(let j=0;j<2;j++){
   const a=s*(7.27+j*1.03)
   for(const [y,h] of [[2.96,5.06],[8.57,7.09],[16.66,2.43]]){
    windowArch(p,a,y-.08,.155,.68,h+.2,bronze)
    windowArch(p,a,y,.199,.56,h,glass)
    for(let b of [-1,1])beam(a+b*.333,y+h*.48,.253,.082,h-.19,.145,edge)
    band(a,y+h-.29,.292,.287,.112,7)
    for(let k=1;k<h-.36;k+=1.19)beam(a,y+k,.25,.56,.052,.06,ink)
   }
  }
  for(const y of [2.83,8.39])beam(s*7.81,y,.32,2.31,.17,.83,stone)
  for(const a of [10.04,12.83,15.43]){
   for(let j=0;j<3;j++){
    const v=9.02+j*3.61
    beam(a*s,v,.12,1.78,1.94,.17,reveal)
    beam(a*s,v,.224,1.55,1.68,.08,j%2?glass:darkGlass)
    beam(a*s,v,.283,.044,1.68,.06,ink)
    surround(a*s,v-.91,1.69,1.84,.275)
   }
   beam(a*s,17.8,.129,1.23,1.59,.2,glass)
   surround(a*s,17,1.28,1.64,.26)
   windowArch(p,a*s,1.79,.148,1.65,4.97,bronze)
   windowArch(p,a*s,1.93,.222,1.48,4.72,glass)
   band(a*s,5.91,.383,.759,.19,9)
   for(let k=1;k<4;k++)beam(a*s,1.9+k,.29,1.52,.06,.058,ink)
   beam(a*s,4.19,.29,.052,4.49,.058,ink)
   beam(a*s,1.83,.3,1.93,.16,.58,stone)
  }
 }
 // Three high pointed windows above the square recess of the main arch.
 beam(0,13.36,.94,12.57,16.21,1.88,stone)
 brow(0,21.57,1.63,13.16,3.63)
 pointed(0,17.62,2.47,2.92,1.94)
 for(const s of [-1,1]){
  const u=s*4.64
  pointed(u,16.41,2.17,3.96,1.94)
  beam(u,16.27,2.07,2.75,.28,.58,0xcbb494)
  beam(u,10.52,2.02,2.42,10.55,.34,reveal)
  windowArch(p,u,5.44,2.21,2.14,10.19,glass)
  for(const y of [8.6,11.83]){
   beam(u,y,2.27,2.12,.87,.18,stone)
   seam(u,y+.48,2.37,2.13,.066)
  }
  for(const y of [7.33,10.45,13.39])beam(u,y,2.26,2.16,.052,.08,ink)
  beam(u,10.43,2.247,.046,10.01,.052,ink)
  for(const j of [-1,1])beam(u+j*1.16,10.08,2.26,.177,9.83,.28,edge)
  band(u,14.55,2.49,1.063,.196,9)
 }
 // Thin mullions and a subdued geometric rosette behind the reflecting glass.
 beam(0,10.81,2.041,6.34,11.21,.28,reveal)
 windowArch(p,0,5.16,2.288,4.49,10.18,glass)
 for(let i=-1;i<=1;i++)beam(i*1.12,10.01,2.335,.048,9.71,.075,ink)
 for(let i=0;i<8;i++){
  const y=5.84+1.23*i
  beam(0,y,2.34,y>14?2.89:4.51,.06,.074,ink)
 }
 for(let i=0;i<16;i++){
  const point=j=>[1.85*Math.sin(j*PI/8),12.97+1.85*Math.cos(j*PI/8),2.408]
  rod(p,0x463e36,point(i),point(i+5),.018,.018,6)
 }
 band(0,13.14,2.77,2.227,.78,9)
 for(const s of [-1,1]){
  beam(s*3.23,10.87,2.43,.39,11.46,1.16,stone)
  beam(s*3.04,10.75,2.93,.086,11.16,.18,edge)
  const col=group(p,s*2.62,5.37,2.56)
  column(col,0,0,7.77,.37,stone)
  for(const h of [.23,.42,7.34,7.63])cyl(col,edge,0,h,0,.427,.427,.073,28)
 }
 beam(0,16.65,2.44,6.87,.61,1.13,stone)
 seam(0,16.31,2.98,6.38,.083)
 // Recessed glazed entry, lit soffit, and the sign on the front of the canopy.
 // A dark reveal and warm interior strips behind double glass doors.
 beam(0,3.32,.1,12.53,3.61,.19,0x322825)
 for(let k=-5;k<=5;k++){
  const u=k*1.12
  beam(u,3.03,.198,1.083,2.47,.05,Math.abs(k)>2?0x58413a:darkGlass)
  beam(u,4.405,.198,1.07,.394,.052,0x494445)
  beam(u,2.018,.243,1.066,.045,.05,0x8e8172)
  beam(u,3.11,.248,1.076,.065,.036,0x9b9385)
 }
 for(const s of [-1,1]){
  beam(s*2.89,3.17,.77,.35,2.9,1.47,stone)
  beam(s*4.68,3.3,.312,1.98,2.36,.12,bronze)
  for(let j=-5;j<=5;j++)beam(s*4.68+j*.164,3.26,.39,.069,2.35,.075,0x917056)
 }
 beam(0,4.32,1.35,6.21,.61,.42,0xb69d7f)
 plaque(p,'SCHOOL OF ARTIFICIAL INTELLIGENCE',0,4.29,1.58,2.79,.28,'#19223c','#ebdabd')
 for(let k=-2;k<=2;k++)beam(k*1.2,3.994,1.38,.57,.028,.068,lit)
 for(let k=-5;k<=5;k++)beam(k*1.12,3.37,.26,.058,3.34,.126,bronze)
 for(const u of [-1.16,-.14,.14,1.16])beam(u,2.79,.36,.047,.75,.079,0xc9aa72)
 beam(0,4.12,.26,12.61,.081,.14,bronze)
 beam(0,4.99,2.38,12.96,.33,4.9,0xc5ad90)
 beam(0,5.27,4.82,13.08,.38,.24,cap)
 beam(0,5.08,5.04,7.99,.8,.68,0x685448)
 beam(0,5.54,5.047,8.15,.14,.87,cap)
 beam(0,4.68,5.04,8.06,.082,.79,0x2f2523)
 for(const s of [-1,1]){
  beam(s*3.62,3.31,4.49,.57,3.42,.65,stone)
  beam(s*3.62,4.65,4.49,.76,.23,.83,edge)
  mark(s*3.62,4.49,.57,.65,4.77)
  beam(s*6.1,3.18,1.14,.46,3.49,2.24,stone)
  mark(s*6.1,1.14,.46,2.24,5)
 }
 for(let i=-3;i<=3;i++)for(const d of [1.36,3.52])cyl(p,lit,i*1.65,4.806,d,.15,.15,.041,16)
 const logo=paint(1024,328,c=>{
  c.fillStyle='#f5f5ee';c.fillRect(0,0,1024,328);c.translate(1024,0);c.scale(-1,1)
  c.fillStyle='#15274b';c.font='900 209px Arial';c.fillText('UMT',51,223,453)
  c.fillRect(529,54,5,172);c.font='500 198px Arial';c.fillText('S A I',570,222,392)
  c.font='bold 39px Arial';c.fillText('SCHOOL OF ARTIFICIAL INTELLIGENCE',59,288,908)
 })
 sign(p,matte(white,{map:logo,emissiveMap:logo,emissive:0x888c98}),0,5.082,5.401,2.36,.755)
 for(const u of [-.94,.94])box(p,lit,u,5.525,5.53,.19,.045,.12)
 // Walkable limestone stairs and the two opposing, gently sloped approaches.
 beam(0,rise/2,landing/2,half*2,rise,landing,stone)
 const tread=run/steps
 for(let i=0;i<steps;i++){
  const h=rise*(i+1)/steps,d=landing+run-(i+.5)*tread
  beam(0,h/2,d,half*2,h,tread+.002,0xc4ae90)
  beam(0,h-.018,d+.016,half*2+.015,.036,tread+.037,edge)
  seam(0,h-.052,d+tread/2+.008,half*2,.019,.017)
  for(let j=-3;j<=3;j++)seam(j*1.08,h+.002,d,.008,.003,tread)
 }
 for(const s of [-1,1]){
  const slope=Math.atan2(rise,span),length=Math.hypot(span,rise),u=s*(half+span/2)
  const deck=group(p,u,rise/2,(rampFront+rampBack)/2)
  deck.rotation.z=-s*slope
  box(deck,stone,0,-.12,0,length,.24,rampFront-rampBack)
  for(const b of [rampFront,rampBack]){
   box(deck,stone,0,.135,b-deck.position.z,length,.42,.16)
   box(deck,edge,0,.371,b-deck.position.z,length,.058,.19)
   mark(u,b,span,.16,rise+.4)
  }
  for(let i=-4;i<=4;i++)box(deck,reveal,i*length/10,.004,0,.016,.009,rampFront-rampBack)
  for(const a of [half+.34,half+span-.64])beam(s*a,.39,2.47,.24,.89,1.89,bronze)
  // The back of the ramps is closed, so a walker cannot step through the deck.
  mark(u,rampBack/2,span,rampBack,rise)
  mark(s*half,(landing+rampFront)/2,.11,landing-rampFront,rise)
  mark(s*half,landing+run/2,.115,run,rise)
  const handle=0x514f4a
  for(let i=0;i<=5;i++)rod(p,handle,[s*half,.13+rise*i/5,landing+run*(1-i/5)],[s*half,.94+rise*i/5,landing+run*(1-i/5)],.027)
  rod(p,handle,[s*half,.94,landing+run],[s*half,rise+.94,landing],.043)
 }
 shade(p,0,4,23,12,.063)
}

function designSchool(){
 const p=group(city,-74,0,164,PI),stone=0xe6d9c4,edge=0xfff5dd,ash=0xb7a58a,oak=0x54382e
 const relief=matte(0xfff0d9,{map:paint(512,512,c=>{
  c.fillStyle='#e7d5ba';c.fillRect(0,0,512,512)
  for(let i=0;i<9;i++)for(let j=0;j<9;j++){
   c.save();c.translate(i*64,j*64)
   for(let k=0;k<8;k++){
    c.rotate(PI/4);c.beginPath();c.moveTo(-22,-29);c.lineTo(0,-21);c.lineTo(22,-29)
    c.strokeStyle='#987956';c.lineWidth=4;c.stroke();c.translate(0,2);c.strokeStyle='#fff3da';c.lineWidth=2;c.stroke();c.translate(0,-2)
   }
   c.restore()
  }
 })})
 relief.map.repeat.set(1/5.7,1/5.7)
 relief.bumpMap=relief.map;relief.bumpScale=.145
 box(p,0xdac3a2,0,9.36,-1.5,53,18.72,34)
 solid(-74,165.5,53,34,19)
 roofSolar(p,52,34,18.8)
 for(let side of [-1,1]){
  const wing=group(p,side*17.5,0,0)
  for(let j=0;j<6;j++){
   let x=(j-2.5)*2.77
   box(wing,darkGlass,x,6.55,15.61,2.45,12.1,.16)
   for(let k=0;k<4;k++){box(wing,stone,x,k*3.17+1,15.78,2.48,1.12,.24);box(wing,steel,x,k*3.17+2.3,15.8,.06,1.8,.05)}
   sculpt(wing,x,17,2.8,13.68,10.41,1.16,2.79,edge,1.12,4)
  }
  for(let j of [-1,1]){
   const screen=group(wing,j*3.86,0,0)
   box(screen,oak,0,16.19,16.31,7.36,1.97,1.5)
   for(let k=-1.5;k<2;k++){
    windowArch(screen,k*1.66,15.61,17.12,1.26,1.32,darkGlass)
    for(let i=-3;i<=3;i++)box(screen,oak,k*1.66+.157*i,15.88,17.22,.046,.57,.08)
    box(screen,oak,k*1.66,15.06,16.34,.17,.65,.9)
   }
  }
  for(let j=-27;j<=27;j++)box(wing,oak,j*.286,14.28,17.27,.044,.65,.046)
  box(wing,oak,0,14.61,17.27,15.74,.058,.061)
  for(let y of [13.61,13.89,18.37,18.76])box(wing,edge,0,y,16,18.3,.21,2.86)
  for(let i=-5;i<=5;i++)for(let k=0;k<5;k++)box(p,glass,side*26.53,2.1+k*3.37,i*2.76-1,.22,1.98,1.5)
  for(let j=0;j<6;j++)box(wing,steel,(j-2.5)*2.76,19.55,11.9,2.71,.14,5.6).rotation.x=-.18
 }
 // Raised marble plinth, folded edges, central vestibule and recess.
 for(let i=0;i<6;i++){
  box(p,stone,0,.08*(i+1),21.54-i*.35,20,.16*(i+1),.39)
  box(p,edge,0,.16*(i+1),21.56-i*.35,20.14,.052,.41)
 }
 box(p,edge,0,.47,17.52,20,.987,4.56)
 box(p,0x3b3934,0,3.8,15.63,6.75,5.75,.21)
 windowArch(p,0,.96,15.85,3.2,4.41,darkGlass)
 for(let i=0;i<10;i++)for(let side of [-1,1]){
  box(p,0xdcc6a6,side*5.5,1.44+i*1.06,16,4.08,1.036,.77)
 }
 for(let i=0;i<4;i++){
  let x=(i-1.5)*3.35
  box(p,glass,x,8.51,16.49,3.05,2.94,.14)
  box(p,steel,x,8.46,16.59,.076,2.84,.064)
  sculpt(p,x,19.72,3.37,4.58,.62,1.51,3.27,edge,.48,3,6.78)
 }
 for(let i=0;i<=4;i++){
  let x=(i-2)*3.35
  box(p,stone,x,2.14,19.24,.83,2.39,.98)
  box(p,edge,x,2.16,19.74,.63,1.76,.081)
  box(p,stone,x,2.16,19.8,.45,1.57,.066)
  for(let y of [1.14,3.18,3.39])box(p,edge,x,y,19.25,.96,.148,1.12)
  for(let s of [-1,1]){let a=group(p,x+s*.194,3.33,19.39);column(a,0,0,4.16,.148,edge)}
 }
 box(p,edge,0,11.32,18.1,14.93,.61,3.4)
 box(p,0x454136,0,13.83,16.68,10,5.06,1.7)
 for(let j=-2;j<=2;j++){
  // Thin archivolts and central pointed crowns above the five windows.
  for(let s of [-1,1]){
   const pt=t=>[j*1.72+s*.833*(1-t*t),13.57+1.73*t*(1.24-.24*t),19.475]
   for(let i=0;i<12;i++)rod(p,ash,pt(i/12),pt((i+1)/12),.052,.052,6)
  }
  box(p,glass,j*1.72,12.68,17.56,1.61,1.9,.16)
  sculpt(p,j*1.72,19.38,1.74,4.52,1.91,.77,1.64,edge,.51,0,11.63)
 }
 for(let i=-2.5;i<=2.5;i++){
  let a=group(p,i*1.72,11.56,19.42);column(a,0,0,2.09,.101,edge)
 }
 for(let s of [-1,1])box(p,edge,s*5.81,13.68,18.26,3.06,4.18,2.26)
 box(p,edge,0,17.35,18.22,14.68,3.1,2.23)
 // Central framed pointed arch enclosing five lights above four cusped arches.
 sculpt(p,0,19.46,16.1,21.41,11.57,6.76,6.33,stone,2.36)
 sculpt(p,0,19.53,17.48,21.51,11.57,7.01,6.64,relief,.09)
 sculpt(p,0,19.67,16.25,18.92,11.57,7.61,7.04,edge,.18)
 sculpt(p,0,19.7,16.23,18.98,11.57,7.87,7.34,relief,.05)
 for(let j=0;j<3;j++){
  let w=17.67+j*.48,h=21.5+j*.24
  for(let s of [-1,1])box(p,j===1?stone:edge,s*w/2,h/2,18.24,.29,h,3.01+.21*j)
  box(p,j===1?ash:edge,0,h,18.25,w,.24,3.46+.26*j)
 }
 box(p,stone,0,22.19,17.2,19.74,.36,7.52)
 for(let s of [-1,1]){
  box(p,0x4a4134,s*2.92,1.54,17.47,.57,1.15,.57)
  for(let i=0;i<8;i++)rod(p,green,[s*2.92,1.78,17.47],[s*2.92+.32*Math.sin(i*5),2.64+.4*Math.sin(i),17.5+.37*Math.cos(i*5)],.07,.019,6)
 }
 solid(-74,146.2,19.3,4.72,22)
 solid(-74,143.37,20.1,2.11,.98)
}
// Cohort 2. The long side faces the Greens. Continuous corner glazing
// flanks four paired bays, with a shallow attic and split roof plant above.
function highRise(){
 const [cx,cz,width,depth]=lots[13],p=group(city,cx,0,cz,PI)
 const stone=0xe8dccc,brown=0x523e38,frame=0x423c3c,lip=0xb5997f
 box(p,stone,0,21,0,width,42,depth);solid(cx,cz,width,depth,42)
 for(let k=0;k<4;k++){
  const a=group(p,0,0,0,k*PI/2),d=(k%2?width:depth)/2,w=k%2?depth:width,step=w*.126
  for(let y=.8;y<42;y+=.92)box(a,0xc8b9a7,0,y,d+.008,w,.023,.03)
  for(const side of [-1,1]){
   const x=side*(w/2-2.06)
   box(a,frame,x,19.1,d+.12,3.65,37.8,.25)
   for(let floor=0;floor<10;floor++){
    const y=2.07+floor*3.74
    box(a,floor%3?darkGlass:glass,x,y,d+.265,3.43,3.48,.13)
    for(let j=-1;j<=1;j++)box(a,frame,x+j*1.18,y+.74,d+.36,1.2,.076,.11)
    box(a,brown,x,y+1.78,d+.26,3.88,.26,.46)
   }
   for(const u of [-1.72,-.57,.57,1.72])box(a,steel,x+u,19,d+.35,.068,37.5,.12)
   for(const u of [-1.73,1.73])column(group(a,x+u,35.53,d+.45),0,0,2.5,.16,stone)
   for(let j=0;j<13;j++)box(a,lip,side*(w/2-4.51),1.4+j*2.87,d+.09,.16,.163,.11)
  }
  for(let pair=0;pair<4;pair++){
   const y=4.81+pair*8.26
   for(let i=-1.5;i<2;i++){
    const x=i*step
    for(const dy of [0,4.23]){
     windowArch(a,x,y+dy,d+.16,step*.85,3.84,brown)
     windowArch(a,x,y+dy+.13,d+.23,step*.736,3.65,ivory)
     windowArch(a,x,y+dy+.17,d+.31,step*.636,3.44,dy?darkGlass:glass)
     for(const u of [-.109,.109])box(a,frame,x+u*step,y+dy+1.62,d+.35,.061,2.89,.083)
     box(a,frame,x,y+dy+2.32,d+.36,step*.63,.094,.093)
     box(a,lip,x,y+dy-.07,d+.39,step*.93,.18,.71)
    }
   }
   for(let i=-2;i<=2;i++)column(group(a,i*step,y+.02,d+.46),0,0,3.83,.142,stone)
   for(const dy of [0,4.04]){
    box(a,brown,0,y+dy-.19,d+.4,step*4.28,.32,1.03)
    box(a,lip,0,y+dy-.055,d+.5,step*4.33,.069,1.06)
   }
  }
  for(let i=-5;i<=5;i++){
   const x=i*w/11
   windowArch(a,x,38.55,d+.14,1.23,2.02,lip)
   windowArch(a,x,38.66,d+.22,.95,1.84,darkGlass)
   box(a,lit,x,41.54,d+.31,.36,.081,.43)
  }
  for(const y of [37.77,41.81]){
   box(a,brown,0,y,d,w+1.26,.38,1.4)
   box(a,lip,0,y+.19,d,w+1.33,.09,1.52)
  }
  box(a,darkGlass,0,2.1,d+.28,step*4.16,4.14,.42)
  for(let i=-5;i<=5;i++)box(a,steel,i*step*.411,2.01,d+.54,.08,3.96,.125)
  if(k<2){
   box(a,brown,0,3.74,d+1,9.6,.33,2.35)
   plaque(a,'SS2   •   COHORT 2',0,3.84,d+2.2,6.55,.72)
   for(let i=-3;i<=3;i++)cyl(a,lit,i*1.22,3.55,d+1.78,.104,.104,.079)
  }
 }
 for(const side of [-1,1]){
  box(p,stone,side*6.5,42.81,0,8,1.62,14)
  roofSolar(group(p,side*6.5,0,0),8,14,43.68)
 }
}
function diningHall(){
 // Service lane at the back. The front opens onto a narrow covered strip.
 let p=group(city,79,0,-88,-PI/2)
 const dark=0x332e2a,timber=0x583f32
 box(p,0xece7df,0,.016,0,30,.085,6.22)
 box(p,cream,0,2.16,-2.91,30,4.32,.18)
 box(p,0xf0ebdf,0,4.28,0,30,.28,6.19)
 box(p,0x705846,0,4.46,0,30.45,.17,6.43)
 solid(81.91,-88,.18,30,4.4)
 for(let s of [-1,1]){
  box(p,sand,s*14.9,2.1,0,.22,4.2,6.01)
  solid(79,-88+s*14.9,6,.22,4.3)
  box(p,steel,s*8,2.1,-2.78,12.8,3.92,.26)
  for(let j=0;j<25;j++)box(p,0x91857a,s*8,.26+j*.153,-3.09,12.77,.045,.18)
  box(p,0x4a3023,s*7.6,.76,-2.19,13.28,1.48,.86)
  solid(81.27,-88+s*7.6,1.14,13.32,1.61)
  for(let j=0;j<4;j++){
   let x=s*(2.87+j*3.18)
   box(p,0x241e1a,x,2.27,-2.39,2.69,2.41,.82)
   for(let row=0;row<3;row++){
    let y=1.68+row*.45
    box(p,0x88867c,x,y-.16,-1.94,2.54,.05,.35)
    for(let n=-5;n<=5;n++){
     let tint=pick([0x28736b,0x99391f,0xd57a22,0x762c16,0xaebdc9])
     cyl(p,tint,x+.215*n,y,-1.91,.049,.079,.264,6)
     cyl(p,0xf3dd9e,x+.215*n,y-.011,-1.91,.08,.083,.075,6)
    }
   }
   box(p,lit,x,3.8,-1.33,2.26,.091,.13)
   let u=s*(2.08+j*3.51)
   box(p,dark,u,.82,1.55,1.45,.095,1.13)
   box(p,steel,u,.42,1.55,.145,.83,.145)
   solid(77.42,-88+u,1.31,2.44,1.19)
   for(let a of [-1,1]){
    box(p,timber,u+a*.99,.53,1.55,.51,.116,.54)
    box(p,timber,u+a*1.26,.8,1.55,.07,.71,.54)
    for(let b of [-1,1])box(p,dark,u+a*.99,.28,1.55+.195*b,.45,.52,.066)
   }
  }
  for(let j=0;j<3;j++){
   let u=s*(3.01+j*5.63)
   box(p,dark,u,2.09,2.89,.33,4.19,.33)
   solid(76.11,-88+u,.35,.35,4.3)
   box(p,lit,u,3.81,4.1,1.35,.037,.14)
   cyl(p,0x75402f,u,.3,3.47,.35,.24,.58)
   for(let k=0;k<8;k++)orb(p,green,u+.16*Math.sin(k*4),.98,3.47+.17*Math.cos(k*4),.13,.5,.11,1).rotation.z=.62*Math.sin(k)
  }
 }
 for(let k=-6;k<=6;k++)for(let side of [-1,1])cyl(p,lit,k*2.28,4.09,side*1.36,.129,.129,.1,8)
 box(p,0x417566,0,3.94,4.3,29.95,.17,2.64).rotation.x=.111
 for(let i=0;i<66;i++)cyl(p,0x649986,(i-32.5)*.45,3.68,5.62,.226,.226,.083,10).rotation.x=PI/2
 plaque(p,'MAIN CAFETERIA',0,3.76,5.69,7.86,.79)
 plaque(p,'UMT   |   CAFETERIA',0,3.42,-3.15,5.4,.74,'#164487','#fff',PI)
 box(p,steel,14.26,1.44,5.52,.09,2.89,.09)
 box(p,cream,14.26,2.36,5.52,1.68,1.58,.09)
 plaque(p,'CAFETERIA',14.26,2.66,5.58,1.59,.77,'#153b98')
 plaque(p,'←',14.26,1.92,5.58,1.59,.72,'#153b98')
 solid(73.48,-73.74,.11,.11,3.1)
 shade(p,0,0,36,10)
}
function lawnLetters(){
 const p=group(city,21,.2,40,-PI/2),enamel=0xfffef9
 box(p,0x9c927c,0,-.104,0,8.51,.21,1.13)
 const u=new T.Shape();u.moveTo(-1.08,2.34);u.lineTo(-.56,2.34);u.lineTo(-.56,1)
 u.bezierCurveTo(-.56,.27,.56,.27,.56,1);u.lineTo(.56,2.34);u.lineTo(1.08,2.34);u.lineTo(1.08,1)
 u.bezierCurveTo(1.08,-.31,-1.08,-.31,-1.08,1);u.closePath()
 extrude(p,u,enamel,2.68,0,.25,.49)
 let m=new T.Shape();m.moveTo(-1.22,0)
 for(let [x,y] of [[-1.22,2.34],[-.56,2.34],[0,1.17],[.56,2.34],[1.22,2.34],[1.22,0],[.7,0],[.7,1.45],[.13,.37],[-.13,.37],[-.7,1.45],[-.7,0]])m.lineTo(x,y)
 m.closePath();extrude(p,m,enamel,0,0,.25,.49)
 box(p,enamel,-2.68,2.1,0,2.11,.48,.49);box(p,enamel,-2.68,.94,0,.54,1.9,.49)
 solid(21,40,1.13,8.5,2.6);shade(p,0,0,11,2,-.131)
}

function services(){
 // Column capitals, silver door pulls and broad dark treads from the opening gallery.
 const h=group(city,96.4,0,-23,-PI/2),stone=0xefece0
 box(h,stone,0,3.15,-.43,9.2,6.3,3.66)
 solid(96.83,-23,3.66,9.2,6.3)
 for(let s of [-1,1]){
  box(h,0x17222a,.748*s,2.28,1.42,1.48,3.61,.116)
  box(h,0x344141,.747*s,2.37,1.49,1.33,3.21,.036)
  rod(h,0xc1c6c6,[.174*s,1.79,1.57],[.174*s,2.68,1.57],.036)
  for(let k=0;k<2;k++){
   let u=s*(2.36+k*.78)
   column(h,u,2.4,4.38,.266,stone)
   box(h,white,u,4.26,2.4,.733,.24,.765)
   box(h,stone,u,.31,2.4,.782,.62,.783)
  }
  for(let k=0;k<5;k++)orb(h,0x406435,s*4,.72,k*.82,1.05,.741,.697,1)
 }
 box(h,stone,0,4.98,2.12,7.72,1.46,2.32)
 box(h,white,0,5.71,2.15,8.16,.182,2.79)
 plaque(h,'UMT',0,5.31,3.307,.87,.46,'#efeee9','#144284')
 plaque(h,'Happiness Center',0,4.79,3.303,5.29,.66,'#efeee9','#114589')
 for(let j=0;j<4;j++){
  box(h,0x585758,0,.069+j*.139,3.9-.37*j,5.77,.14,.39)
  box(h,white,0,.121+j*.139,4.103-.37*j,5.79,.043,.031)
 }
 solid(93.7,-23,2.84,7.02,.68)
 for(let s of [-1,1])solid(94,-23+s*2.76,1.15,1.64,4.4)
 halo(92.9,4.23,-23,2.36)
 // Two shops on the road behind the original academic wings.
 for(const [x,w,name,c] of [[66,9,'JUICE CORNER',0x27654b],[56,9,'PHOTOCOPY',0x1b3861],[46.6,9,'PRINT  &  BIND',0x253856]]){
  const p=group(city,x,0,-117.6)
  box(p,0xd9c9ae,0,1.83,0,w,3.66,4.12);solid(x,-117.6,w,4.12,3.66)
  box(p,0x302d2a,0,1.81,2.09,w-.45,2.89,.14)
  box(p,c,0,.58,2.47,w-.5,1.16,.77)
  box(p,0xcfbaa4,0,1.17,2.52,w-.33,.087,1.04)
  box(p,c,0,3.1,2.98,w+.26,.16,2.28).rotation.x=.2
  for(let j=-7;j<=7;j++)box(p,j%2?c:0xf3e7d5,j*.61,2.76,4.085,.618,.26,.068)
  plaque(p,name,0,3.53,4.134,w-.25,.79,x===66?'#1b623b':'#153b65','#fff')
  box(p,c,0,3.527,4.04,w,.8,.17);box(p,lit,0,2.87,2.57,6,.063,.154)
  if(x===66){
   for(let j=-3;j<=3;j++){
    box(p,0x815031,j,1.338,2.79,.967,.23,.48)
    for(let k=0;k<8;k++)orb(p,[0xf7b02c,0x9eb438,0xea6137,0xd13721][(j+3)%4],j-.31+.21*(k%4),1.536+.05*(k%2),2.64+.216*(k>>2),.113,.119,.113,1)
   }
   for(let j of [-3,2,3]){cyl(p,steel,j,1.44,2.34,.163,.23,.44);cyl(p,0xe7b833,j,1.88,2.34,.27,.161,.46);cyl(p,white,j,2.12,2.34,.26,.28,.057)}
  }else{
   for(let j of [-2.78,1.7]){
    box(p,0xb9bcb6,j,.65,3.53,1.05,1.3,.844)
    for(let k=0;k<4;k++)box(p,steel,j,.24+k*.239,3.97,.81,.052,.062)
    box(p,0xdce2df,j,1.48,3.49,1.11,.134,.83).rotation.x=-.29
    solid(x+j,-114.11,1.09,.87,1.55)
   }
   for(let k=0;k<6;k++)box(p,k%2?white:0x7dadd5,-.5,1.23+k*.052,2.75,.61,.047,.37)
  }
  solid(x,-115.08,8.56,.92,1.21);shade(p,0,2,10,6)
 }
 // Dark fridge, silver serving rim, and upholstered bench in the dining strip.
 const cafe=group(city,79,0,-88,-PI/2)
 box(cafe,0xb82020,0,1.21,-2.13,1.27,2.36,1.09)
 box(cafe,darkGlass,0,1.11,-1.556,1.071,1.78,.034)
 for(let k=0;k<4;k++)box(cafe,0xc9d3ce,0,.46+.386*k,-1.53,1.06,.038,.055)
 plaque(cafe,'COLD DRINKS',0,2.22,-1.535,1.16,.22,'#a11718')
 solid(81.13,-88,1.16,1.27,2.41)
 for(let s of [-1,1]){
  box(cafe,0xb4b8b4,s*7.6,1.498,-1.72,13.32,.079,.281)
  box(cafe,0x794332,s*14.51,.53,-.27,.631,.74,3.73)
  box(cafe,0x63392e,s*14.74,1.02,-.27,.23,.69,3.73)
 }
 // Two-storey ILM frontage as seen from the design school courtyard.
 const ilm=group(city,-43.3,0,155,PI),frame=0xf9ebd3,wood=0x532f20
 solid(-43.3,155,7.7,12,6.68)
 box(ilm,frame,0,3.35,-.47,7.7,6.7,11.06)
 for(const x of [-3.71,3.71])box(ilm,frame,x,3.35,5.5,.28,6.7,1)
 for(const [y,h] of [[6.55,.33],[3.81,.49]])box(ilm,frame,0,y,5.52,7.7,h,1.03)
 box(ilm,0x2f2423,0,5.22,5.1,7.15,2.36,.16)
 for(let i=-77;i<=77;i++){
  box(ilm,0x6e5549,i*.046,5.22,5.23,.017,2.4,.1)
  box(ilm,wood,i*.046,3.02,5.56,.023,1.04,.18)
 }
 // Cut the geometric perforations through the oversized metal letters.
 const screen=paint(1536,512,c=>{
  c.translate(1536,0);c.scale(-1,1);c.fillStyle='#986e5b'
  const bar=(x,y,a,b,w)=>{
   c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle='#986e5b';c.stroke()
  }
  bar(161,-12,112,535,123);bar(572,-15,507,532,107);bar(510,466,771,466,105)
  bar(975,538,975,-8,103);bar(961,11,1198,264,102);bar(1183,265,1280,0,101);bar(1271,-6,1465,542,110)
  c.globalCompositeOperation='destination-out'
  for(let i=0;i<140;i++)for(let j=0;j<48;j++){
   c.beginPath();c.arc(11*i+j%2*5,11*j,4.4,0,tau);c.fill()
  }
 })
 sign(ilm,matte(0xffffff,{map:screen,emissiveMap:screen,emissive:0x958480,alphaTest:.3,side:T.DoubleSide}),0,5.22,5.7,7.12,2.36)
 box(ilm,frame,1.04,2.19,5.69,5.05,1.51,.21)
 const slit=matte(0xffefcc,{emissive:0xffb04b,emissiveIntensity:1.08})
 for(let j=0;j<15;j++){
  const x=-.1+j*.175+(j>8?.18:0)
  box(ilm,0x9a7855,x,2.18,5.81,.098,1.15,.045)
  box(ilm,slit,x,1.96,5.84,.048,.72,.035)
 }
 box(ilm,0x302a27,1.04,.85,5.58,5.05,1.28,.16)
 for(let j=0;j<9;j++){
  box(ilm,0xb39979,j*.478-.75,1.11,5.683,.338,.204,.025)
  box(ilm,0x494341,j*.478-.75,1.11,5.703,.306,.172,.025)
 }
 const notice=paint(128,256,c=>{
  c.translate(128,0);c.scale(-1,1)
  c.fillStyle='#f0d6a9';c.fillRect(0,0,128,256)
  c.fillStyle='#543b2b';c.font='bold 22px Georgia';c.fillText('ILM',62,56)
  c.beginPath();c.arc(33,49,19,0,tau);c.fill()
  for(let i=0;i<17;i++)c.fillRect(12,85+i*8,100-i%5*4,3)
 })
 sign(ilm,matte(white,{map:notice,emissiveMap:notice,emissive:0xffd69b}),-1.13,.92,5.74,.5,1.02)
 for(let j of [-1,1]){
  const x=-2.52+j*.49
  box(ilm,wood,x,1.42,5.53,.975,2.29,.14)
  for(let k=0;k<21;k++)box(ilm,k%2?0x74432b:0x663721,x, .54+k*.086,5.612,.9,.05,.024).rotation.z=-j*.21
  box(ilm,0xc9a76c,-2.52+j*.068,1.43,5.66,.03,.63,.066)
 }
 for(let i=-3;i<=3;i++)box(ilm,lit,i,3.542,5.84,.085,.043,.09)
 for(let i=0;i<3;i++)box(ilm,0x332e32,0,.05+i*.11,5.9-i*.21,7.68,.105,1.47)
 for(const [x,y,r] of [[3.04,.48,.38],[3.22,.91,.24],[3.05,1.31,.19]]){
  cyl(ilm,wood,x,y/2,6.82,.023,.046,y)
  orb(ilm,0x496038,x,y,6.82,r,r*.61,r,1)
 }
 // Fan-laid grey setts and the narrow strip of turf before the black steps.
 const setts=paint(1536,1536,c=>{
  let seed=47
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  c.fillStyle='#ada69f';c.fillRect(0,0,1536,1536)
  for(let row=-1;row<=7;row++)for(let col=-1;col<=4;col++){
   const x=384*col+row%2*192,y=row*174
   for(let r=268;r>=10;r-=20){
    const step=PI/Math.floor(r*.127+.95),offset=rand()*step
    for(let a=0;a<PI+step;a+=step){
     const value=148+rand()*51
     c.fillStyle='rgb('+value+','+(value-6)+','+(value-11)+')'
     c.beginPath();c.arc(x,y,r,a-offset,a+step-offset)
     c.arc(x,y,Math.max(0,r-20),a+step-offset,a-offset,true);c.closePath();c.fill()
     c.strokeStyle='#756d69';c.lineWidth=1.5+rand()*1.3;c.stroke()
    }
   }
  }
  for(let i=0;i<76000;i++){
   c.fillStyle=i%2?'#342b272e':'#ffffff28';c.fillRect(rand()*1536,rand()*1536,2,3)
  }
 })
 flat(ilm,matte(0xffffff,{map:setts}),0,.038,12.1,7.67,11)
 box(ilm,0x657545,.99,.056,7.45,5.18,.035,1.59)
 let reception=group(city,-123,0,161,PI)
 box(reception,sand,0,1.88,0,5,3.76,5);solid(-123,161,5,5,3.76)
 box(reception,darkGlass,0,1.68,2.53,4.02,1.64,.12)
 box(reception,0x4b6368,0,3.83,0,5.66,.23,5.62)
 plaque(reception,'RECEPTION',0,3.15,2.58,4.03,.69)
 const bank=group(city,96.63,0,161,PI/2)
 box(bank,0x007d73,0,2.72,0,17.54,5.44,.18)
 for(let k=-4;k<=4;k++)box(bank,darkGlass,k*1.79,1.83,.119,1.67,3.42,.1)
 plaque(bank,'HBL',0,4.56,.128,6.19,1.57,'#007d73')
 plaque(bank,'ATM',-6.7,4.56,.228,2.32,.85,'#007d73')
 box(bank,0xbfc4c1,-6.7,1,.45,1.29,2,.64);box(bank,steel,-6.7,1.34,.785,.76,.56,.061)
 solid(97.06,167.7,.94,1.24,2.2)
 // Rooftop lettering over the admissions side. Alpha-cut so sky shows between characters.
 const letters=paint(768,205,(g,w,h)=>{g.translate(w,0);g.scale(-1,1);g.fillStyle='#1c3776';g.font='italic 900 203px Arial';g.fillText('U M T',47,181,684)})
 for(let u of [-3,0,3])box(city,steel,68,19.73,-84+u,.063,2.83,.066)
 sign(city,matte(0xffffff,{map:letters,alphaTest:.4,side:T.DoubleSide}),68.11,19.86,-84,10.7,2.94,PI/2)
 for(let z of [130,136,142,148,154,160]){
  box(city,white,105,.062,z,4.42,.034,.078)
 }
}
