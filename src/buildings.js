import {street} from './street.js'
import {zeroPoint} from './zero.js'
import {T,PI,tau,city,group,box,mesh,orb,rod,cyl,plaque,matte,paint,sign,shade,halo,lit,glass,darkGlass,sand,ivory,cream,umber,bark,blue,steel,white,green,pick,random} from './art.js'
import {solid,lots} from './world.js'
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
function academic(x,z,w,d,h,rot,label,style='plain'){
 const p=group(city,x,0,z,rot),front=d/2,high=style==='tower',heritage=style==='sen'||style==='lib'
 let wall=high?0xe4d8be:heritage?0xe6d3b9:0xe1d1ba
 box(p,wall,0,h/2,0,w,h,d)
 box(p,shadow,0,.29,0,w+.28,.58,d+.28)
 for(let [yy,over,col] of [[h-.36,.51,trim],[h,.81,umber],[h+.22,.66,ivory]])box(p,col,0,yy,0,w+over,.24,d+over)
 roofSolar(p,w,d,h)
 let floors=Math.floor(h/3.55)
 for(let j=0;j<4;j++){
  let depth=(j%2?w:d)/2,L=j%2?d:w,side=group(p,0,0,0,j*PI/2),n=Math.floor((L-1)/3.56)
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
    }
   }
   if(high)for(let i=1;i<floors;i++)box(side,i%3?trim:umber,0,i*h/floors,depth+.18,L,.21,.4)
  }
 }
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
 if(style!=='sai')plaque(p,label,0,heritage?3.3:4,front+1.46,Math.max(4.7,label.length*.42),.95)
 shade(p,0,front,w*1.7,9)
 if(high){box(p,ivory,0,h+1,0,w*.77,2,d*.7);plaque(p,'UMT',0,h-1.67,front+.56,5,1.69)}
 return p
}
function mosque(){
 const p=group(city,-7,0,122,PI),alabaster=0xefe4cb,brass=matte(0xefbb49,{metalness:.24,roughness:.43})
 shade(p,0,14,53,22)
 function pointed(x,z,w,h,d,edge){
  const s=new T.Shape(),r=w*.36
  s.moveTo(-w/2,0);s.lineTo(-w/2,h);s.lineTo(w/2,h);s.lineTo(w/2,0);s.lineTo(r,0);s.lineTo(r,h*.69);s.quadraticCurveTo(r,h*.86,0,h*.95);s.quadraticCurveTo(-r,h*.86,-r,h*.69);s.lineTo(-r,0);s.closePath()
  extrude(p,s,alabaster,x,0,z,d)
  const band=new T.Shape();let k=r+.41
  band.moveTo(-k,0);band.lineTo(-k,h*.69);band.quadraticCurveTo(-k,h*.88,0,h*.987);band.quadraticCurveTo(k,h*.88,k,h*.69);band.lineTo(k,0);band.lineTo(r,0);band.lineTo(r,h*.69);band.quadraticCurveTo(r,h*.86,0,h*.95);band.quadraticCurveTo(-r,h*.86,-r,h*.69);band.lineTo(-r,0);band.closePath();extrude(p,band,edge,x,0,z+.06,.085)
 }
 box(p,alabaster,0,5.8,-11,39,11.6,14);solid(-7,133,39,14)
 for(let s of [-1,1]){
  box(p,alabaster,s*14.25,5,6,10.5,10,21);solid(-7+s*14.25,116,10.5,21)
  box(p,alabaster,s*7,5,14,5,10,6);solid(-7+s*7,108,5,6)
  for(let i=0;i<3;i++){
   let x=s*(7.66+4*i)
   windowArch(p,x,.5,17.02,3.58,7.93,0xdcb467);windowArch(p,x,.5,17.19,2.93,7.55,darkGlass)
   for(let v of [-1,1])box(p,0xdcb467,x+v*1.65,3.71,17.3,.22,7.38,.25)
   for(let k=0;k<4;k++)box(p,0xddd2bd,x,.12*k,.02*k+17.88-k*.16,3.08,.22,.41)
   box(p,alabaster,x,5.21,17.26,2.74,.53,.13)
  }
  let side=group(p,s*19.5,0,-.8,s*PI/2)
  for(let k=-3;k<=3;k++){
   windowArch(side,k*4.29,.6,.14,3.15,7.92,trim)
   windowArch(side,k*4.29,.75,.26,2.7,7.34,glass)
   box(side,alabaster,k*4.29,5.4,.33,3,.48,.2)
  }
  for(let j=0;j<3;j++)pointed(s*(3+j*3.2),-3.8,3.13,8,.4,0xe5c183)
  for(let j=0;j<2;j++)dome(p,s*13,10.04,9-j*9,1.69,1.45,brass)
  for(let j=0;j<3;j++){box(p,alabaster,s*14.2,9.7+j*.21,6,11+j*.22,.18,21.4+j*.22)}
  for(let i=0;i<12;i++)box(p,alabaster,s*9.4,10.45,i*1.2-3,.3,.8,.68)
  box(p,alabaster,s*9.4,10.84,3.65,.36,.27,14)
  solid(-7+4.1*s,104,1.3,8)
  halo(-7+s*4,2,100,5)
 }
 pointed(0,21.5,9.55,12.4,7.5,gold)
 box(p,alabaster,0,11.5,15,10.8,2.58,9)
 pointed(0,-3.71,5.66,9,.5,gold)
 box(p,darkGlass,0,2.3,-3.76,4,4.6,.18)
 dome(p,0,12.77,14.7,3.25,2.52,brass);dome(p,0,11.56,-11,5.34,4.69,brass)
 dome(p,9.6,11.61,-11,1.73,1.62,brass)
 for(let i=-8;i<=8;i++)box(p,alabaster,1.04*i,12.02,-4,.73,.81,.41)
 box(p,alabaster,0,12.4,-4,18,.22,.51)
 box(p,0xede3d3,0,.012,9,20,.09,26)
 for(let k=-5;k<=5;k++){box(p,0xb8916f,k*1.45,.065,4,.04,.007,14);box(p,0xb8916f,0,.065,4+k*1.38,17,.007,.04)}
 for(let x of [-6,6])for(let i=0;i<7;i++){let z=22+i*.96;cyl(p,0xb24c30,x,.32,z,.36,.24,.58);orb(p,green,x,.84,z,.4,.49,.4,1)}
 box(p,blue,5.31,1.53,25.5,1.38,1.6,.1);plaque(p,'MASJID',5.31,1.6,25.6,1.3,.52)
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
 arcade();mosque()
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
 block(12,17.9,PI,'SCA')
 block(14,26,PI,'SAI','sai')
 let sai=group(city,79,0,115,PI)
 // The striped arch is the north bay, the first frontage on the right inside the Main Gate.
 const door=group(sai,-11,0,0)
 box(door,0xede0c6,0,10.3,13.86,10,20.6,1.4)
 windowArch(door,0,1,14.66,7.5,18.65,glass)
 for(let i=0;i<6;i++)box(door,steel,0,2.8+2.59*i,14.79,7.62,.083,.21)
 for(let x of [-2.56,-1.28,0,1.28,2.56])box(door,steel,x,9.47,14.86,.067,15.8,.12)
 for(let i=0;i<16;i++){
  let a=i*PI/8,b=(i+1)*PI/8,l=i%2?1.34:2.82,r=i%2?2.82:1.34
  rod(door,lit,[l*Math.sin(a),15.63+l*Math.cos(a),14.96],[r*Math.sin(b),15.63+r*Math.cos(b),14.96],.052)
 }
 for(let [y,w] of [[18.7,33.5],[21,27],[24.6,32]])box(sai,umber,0,y,13.87,w,.39,.66)
 for(let side of [1]){
   box(sai,0xeadfc7,side*10.81,9.7,13.69,11.35,17.5,.59)
   for(let floor=0;floor<4;floor++){
    for(let j=0;j<3;j++){
     let u=side*(7.4+j*3.32),v=2+3.53*floor
     windowArch(sai,u,v-.1,14.035,2.12,3.15,0xb79c7d)
     windowArch(sai,u,v,14.14,1.84,2.95,glass)
     box(sai,steel,u,v+1.39,14.18,.055,2.84,.056)
     box(sai,steel,u,v+1.96,14.18,1.83,.056,.074)
     box(sai,ivory,u,v-.13,14.19,2.19,.17,.41)
    }
   }
   for(let i=0;i<6;i++)windowArch(sai,side*(2.97+2.17*i),21.34,14.01,.76,2.4,glass)
 }
 portal(door,0,15.1,10.15,20.64,15.63,3.61,.3,0xeadecb,0x594135,.93)
 plaque(door,'SAI   |   SCHOOL OF ARTIFICIAL INTELLIGENCE',0,3.2,15.26,8,.72)
 solid(90,100.5,10.2,2.5)
 block(15,17.2,PI,'ADMINISTRATION');block(16,8,-PI/2,'HBL')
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
function highRise(){
 const p=group(city,37,0,121,PI),stone=0xece2d3,brown=0x634f43
 box(p,stone,0,21,0,32,42,36);solid(37,121,32,36,42)
 for(let k=0;k<4;k++){
  let a=group(p,0,0,0,k*PI/2),d=k%2?16:18,w=k%2?36:32
  for(let y=.6;y<42;y+=.86)box(a,0xcdc3b4,0,y,d+.01,w,.026,.052)
  for(let s of [-1,1]){
   let x=s*(w/2-2.56)
   windowArch(a,x,1,d+.22,4.33,37.55,brown)
   windowArch(a,x,1,d+.38,3.89,37.23,darkGlass)
   for(let j=0;j<19;j++)box(a,steel,x,1.56+1.89*j,d+.46,3.86,.077,.09)
   for(let u of [-.93,.93])box(a,steel,x+u,19.6,d+.46,.092,37.11,.08)
  }
  for(let j=0;j<4;j++){
   let y=1.06+j*9.08
   for(let i=-1.5;i<2;i++){
    let x=i*3.56
    for(let dy of [0,4.36]){
     windowArch(a,x,y+dy,d+.24,2.76,3.76,brown)
     windowArch(a,x,y+dy+.08,d+.33,2.38,3.48,dy?glass:darkGlass)
     box(a,steel,x,y+dy+1.49,d+.41,.079,2.83,.12)
     box(a,brown,x,y+dy-.07,d+.46,2.88,.21,.73)
    }
    for(let s of [-1,1])column(group(a,x+s*1.51,y+4.33,d+.53),0,0,2.59,.128,stone)
   }
   box(a,brown,0,y+4.14,d+.48,15.68,.5,1.11)
   box(a,brown,0,y+8.69,d+.36,15.68,.33,.84)
  }
  for(let i=-5;i<=5;i++){
   windowArch(a,i*2.58,38.86,d+.12,1.09,1.76,darkGlass)
   box(a,lit,i*2.6,41.55,d+.24,.36,.081,.43)
  }
  for(let h of [37.77,41.81])box(a,brown,0,h,d,w+.91,.29,.98)
 }
 box(p,stone,0,42.89,0,23,2,24);roofSolar(p,23,25,44)
 box(p,darkGlass,0,2.13,18.95,6.73,4.3,.26)
 plaque(p,'SST 2    •    COHORT 2',0,4.37,19.18,7.09,.67)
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
 let ilm=group(city,-115,0,171,PI)
 box(ilm,0xe7daca,0,4.76,0,15,9.52,12);solid(-115,171,15,12,9.52)
 for(let j=0;j<4;j++){
  const side=group(ilm,0,0,0,j*PI/2),d=j%2?7.5:6
  for(let k=-2;k<=2;k++)for(let f=0;f<3;f++){
   let y=1.64+3.11*f
   box(side,0xa69684,2.26*k,y,d+.11,1.77,1.99,.21)
   box(side,glass,2.26*k,y,d+.24,1.53,1.83,.096)
   box(side,steel,k*2.26,y,d+.32,.056,1.86,.09)
  }
 }
 box(ilm,umber,0,9.54,0,15.65,.28,12.65)
 box(ilm,0xeadcc2,0,3.32,6.78,6,.34,2.36)
 for(let s of [-1,1])column(ilm,s*2.53,7.43,3.24,.174)
 box(ilm,darkGlass,0,1.45,6.36,3,2.9,.1)
 plaque(ilm,'ILM OFFICE',0,3.43,8,5.41,.778)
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
