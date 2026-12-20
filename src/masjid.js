import {T,PI,tau,city,group,box,mesh,orb,cyl,rod,paint,flat,matte,plaque,halo} from './art.js'
import {solid,privateHall,masjidEntry,masjidFloor,masjidLanding} from './world.js'

// The compound faces Palm Drive. Local +z is towards the entrance.
export function grandMosque(){
 const lift=masjidFloor-.055,p=group(city,-7,lift,122,PI)
 boysApproach()
 // Raised plinth below the court, prayer hall and covered entrance.
 box(city,0xb9a992,-7,lift/2,122,39,lift+.07,36)
 box(city,0x414143,-7,(masjidFloor-.008)/2,(104+masjidLanding)/2,6,masjidFloor-.008,104-masjidLanding)
 const stone=0xf6edda,edge=0xfff7e6,bronze=0xd6af66,wood=0x714732,slate=0x36434b
 const gold=matte(0xffda77,{roughness:.49,metalness:.13,emissive:0x513812}),glass=matte(0x283b40,{roughness:.25,metalness:.18,emissive:0x181b1e})
 const lamp=matte(0xfff3d6,{emissive:0xffdb9c,emissiveIntensity:1.16})
 function wall(u,y,d,w,h,t,color=stone){
  box(p,color,u,y,d,w,h,t)
  solid(-7-u,122-d,w,t,h)
 }
 function arch(parent,x,y,z,w,h,depth,trim=bronze,band=.16,ratio=.665){
  const a=new T.Shape(),r=w*.373,k=r+band,top=h*.94,spring=h*ratio
  function up(s,r,top){s.lineTo(-r,spring);s.quadraticCurveTo(-r,top-h*.09,0,top);s.quadraticCurveTo(r,top-h*.09,r,spring);s.lineTo(r,0)}
  function extrude(s,c,d,t){mesh(parent,new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:22}),c,x,y,z+d-t)}
  a.moveTo(-w/2,0);a.lineTo(-r,0);up(a,r,top)
  a.lineTo(w/2,0);a.lineTo(w/2,h);a.lineTo(-w/2,h);a.closePath();extrude(a,stone,0,depth)
  const rim=new T.Shape()
  rim.moveTo(-k,0);up(rim,k,top+band);rim.lineTo(r,0);rim.lineTo(r,spring)
  rim.quadraticCurveTo(r,top-h*.09,0,top);rim.quadraticCurveTo(-r,top-h*.09,-r,spring);rim.lineTo(-r,0);rim.closePath()
  extrude(rim,trim,.055,.078)
 }
 function cap(x,y,z,r,h){
  const dome=new T.SphereGeometry(1,64,28,0,tau,0,PI/2)
  mesh(p,dome,matte(0xe1b656,{roughness:.47,metalness:.22,emissive:0x86500c}),x,y,z).scale.set(r,h,r)
  mesh(p,new T.CylinderGeometry(r*1.01,r*1.025,.21,56,1,true),bronze,x,y,z)
  cyl(p,gold,x,y+h+.34,z,.018,.089,.92)
  for(let j=0;j<3;j++)orb(p,gold,x,y+h+j*.18,z,.14-.034*j)
 }
 const lattice=paint(512,512,c=>{
  c.fillStyle='#755832';c.fillRect(0,0,512,512)
  for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){
   c.save();c.translate(i*64,j*64)
   for(let k=0;k<2;k++){
    c.strokeStyle='#edc987';c.lineWidth=3.5;c.strokeRect(-22,-22,44,44);c.rotate(PI/4)
   }
   c.restore()
  }
 })
 const screen=matte(0xffe1a2,{map:lattice,emissiveMap:lattice,emissive:0x271c0d})
 const marble=paint(768,768,c=>{
  c.fillStyle='#e9e6e0';c.fillRect(0,0,768,768)
  for(let i=0;i<130;i++){
   c.strokeStyle=i%2?'#988d8211':'#ffffff42';c.lineWidth=i%8+1
   c.beginPath()
   for(let j=0;j<170;j++)c.lineTo(j*5,i*13-730+j*3+Math.sin(j*.16+i)*13+Math.sin(j*1.3)*3)
   c.stroke()
  }
  c.strokeStyle='#aca69c';c.lineWidth=2
  for(let x=0;x<768;x+=192)for(let y=0;y<768;y+=192)c.strokeRect(x,y,192,192)
 })
 marble.repeat.set(5,7)
 const floor=matte(0xffffff,{map:marble,roughness:.39,emissiveMap:marble,emissive:0x413c33})
 flat(p,floor,0,.051,7,18.1,22.1)
 for(let k=-5;k<=5;k++)box(p,slate,0,.053,3.63+k*1.48,18,.003,.048)
 for(let side of [-1,1])box(p,slate,side*2.54,.055,14.52,.05,.004,7)
 function pot(x,z,s){
  const g=group(p,x,.059,z);g.scale.setScalar(s)
  cyl(g,0xa85f40,0,.24,0,.31,.206,.48);cyl(g,0xd48758,0,.46,0,.341,.34,.089)
  cyl(g,0x51382c,0,.5,0,.302,.3,.015)
  for(let j=0;j<12;j++){
   const a=j*2.4,h=.89+.13*(j%4)
   const v=group(g,0,.49,0,a)
   rod(v,0x476339,[0,0,0],[.27,h-.52,0],.015)
   orb(v,j%2?0x52753c:0x77984d,.285,h-.48,0,.29,.056,.109,1).rotation.z=.36-j*.058
  }
 }
 for(const s of [-1,1]){
  // Return walls leave a recessed, roofed washing area on both sides of the court.
  wall(s*16.02,5,5.85,6.98,10,20.3)
  box(p,edge,s*10.96,7.23,3.5,3.72,5.46,15.1)
  box(p,edge,s*10.66,4.43,3.5,4.39,.3,15.1)
  flat(p,floor,s*10.62,.054,3.51,4.34,15.3)
  box(p,slate,s*11.98,.071,3.41,.66,.04,14.64)
  for(let j=0;j<14;j++){
   const d=-3+j*.99
   box(p,stone,s*11.22,.24,d,.44,.38,.42)
   box(p,edge,s*11.22,.447,d,.49,.05,.47)
   rod(p,slate,[s*12.57,.89,d],[s*12.21,.89,d],.023)
   rod(p,slate,[s*12.21,.89,d],[s*12.21,.79,d],.026)
   orb(p,bronze,s*12.31,.94,d,.04,.036,.075)
  }
  solid(-7-s*11.38,118.5,1.1,14.72,.5)
  wall(s*8.48,5,14,8.08,10,6)
  // The street-facing wings are mainly plain plaster, with narrow vents.
  box(p,stone,s*12.05,5,16.5,14.94,10,1.03)
  box(p,stone,s*10.69,3.11,17.38,11.72,6.22,.86)
  box(p,0xcbba9a,s*10.68,6.23,17.67,11.82,.148,.61)
  box(p,slate,s*12.4,5.17,17.84,1.7,.36,.06)
  box(p,stone,s*6.18,4.91,17.93,3.44,9.82,.28)
  box(p,glass,s*6.18,2.2,18.11,2.44,4.4,.11)
  arch(p,s*6.18,0,18.31,3.55,6.51,.22,gold,.139,.826)
  box(p,slate,s*6.18,1.14,18.38,2.52,2.28,.083)
  for(let j=0;j<3;j++)box(p,j===1?0xccb990:edge,s*12.05,9.56+j*.17,16.95,15.04,.131,.47)
  for(let j=0;j<5;j++)box(p,wood,s*6.14,.08+j*.343,18.72,2.52,.045,.53)
  for(let j=-2;j<=2;j++)box(p,slate,s*6.14+j*.62,.76,18.74,.033,1.5,.55)
  solid(-7-s*6.14,103.55,3.18,1.24,6)
  const side=group(p,s*19.51,0,-.8,s*PI/2)
  for(let k=-3;k<=3;k++){
   if(k===0)continue
   box(side,glass,k*4.29,4,.05,3.14,7.57,.13)
   arch(side,k*4.29,.26,.34,4.29,8.45,.21,edge)
   box(side,stone,k*4.29,4.68,.29,3.49,.59,.16)
  }
  const steps=group(side,0,-lift,0)
  for(let k=0;k<17;k++){
   box(steps,stone,2-k*.24,.127+k*.218,.95,.27,.254+k*.218,1.9)
   for(const u of [0,1.86])rod(steps,slate,[2-k*.24,1.1+k*.218,u],[1.76-k*.24,1.318+k*.218,u],.035)
   if(k%2===0)rod(steps,slate,[2-k*.24,.15+k*.218,1.86],[2-k*.24,1.11+k*.218,1.86],.021)
  }
  solid(-7-s*20.49,122.8,2.05,4.1,4.65)
  const arcade=group(p,s*8.98,0,3.51,-s*PI/2)
  for(let j=-1;j<=1;j++){
   const u=j*5
   box(arcade,0x39373a,u,7.37,.11,4.97,4.59,.19)
   arch(arcade,u,5.18,.61,5,4.66,.43,edge,.093)
   box(arcade,screen,u,5.53,.58,3.89,.81,.117)
   box(arcade,bronze,u,5.98,.62,3.89,.062,.119)
   box(arcade,edge,u-2.27,2.35,.23,.46,4.7,.66)
   solid(-7-s*8.76,118.49+s*(u-2.27),.74,.46,5)
   box(arcade,edge,u,4.91,.35,5,.49,.68)
   pot(s*8.03,3.51+u-1.89,.95)
  }
  for(const d of [-3.08,10.05])pot(s*7.68,d,1.24)
  for(let j=0;j<2;j++)cap(s*13,10.03,10-j*10,1.63,1.31)
  for(let i=0;i<12;i++)box(p,edge,s*9.4,10.45,i*1.2-3,.3,.8,.68)
  box(p,edge,s*9.4,10.84,3.65,.36,.27,14)
  solid(-7-s*3.91,104.11,1.91,7.76)
  box(p,stone,s*3.86,5.31,15.64,1.75,10.62,3.31)
  box(p,0xb9a992,s*3.88,-lift/2,17.59,1.74,lift+.01,1.19)
  box(p,slate,s*3.04,.18,17.71,.05,.36,7.67)
  box(p,stone,s*3.07,2.33,15.63,1.62,4.66,1.15)
  solid(-7-s*3.07,106.37,1.62,1.15,5)
  box(p,0x484544,s*3.47,-lift/2,19.92,.935,lift+.025,4.18)
  solid(-7-s*3.47,101.97,.94,4.21,12.4+lift)
  halo(-7+s*4,2,100,4)
  // Wooden shoe cubbies line the entrance passage, outside the marble court.
  const rack=group(p,s*3.12,.06,18,-s*PI/2)
  box(rack,0x34261e,0,.663,0,5.46,1.326,.081)
  for(let i=0;i<=10;i++)box(rack,wood,-2.7+i*.54,.664,.216,.044,1.329,.42)
  for(let i=0;i<=4;i++)box(rack,wood,0,.032+i*.32,.216,5.46,.061,.46)
  for(let i=0;i<10;i++)for(let j=0;j<3;j++)if((i+j*7+s)%4===0)for(const v of [-1,1])
   orb(rack,j%2?0x252426:0x7c614c,-2.43+i*.54+.077*v,.13+.32*j,.237,.065,.061,.16,1)
  solid(-7-s*3.11,104,.88,5.56,1.36)
  // Low metal shelves beside the entry, as seen from the forecourt.
  for(let j=0;j<=4;j++)box(p,0x536166,s*4.43,.17+j*.42-lift,20.05,.62,.043,2.67)
  for(const v of [-1,1])for(let j=-1;j<=1;j++)box(p,slate,s*4.43+v*.293,.99-lift,20.05+1.3*j,.043,1.97,.042)
  solid(-7-s*4.43,101.95,.65,2.72,1.98)
  pot(s*2.1,15.13,1.03)
 }
 // Boys’ entrance. The tall recess contains a much lower square doorway.
 // The front band follows the rounded shoulders of the open portal.
 function portalBand(w,h,y,depth,front,material){
  const r=3,b=10.24,t=new T.Shape()
  t.moveTo(-w,y);t.lineTo(-w,b)
  t.bezierCurveTo(-w,h-.69,-2.47,h-.51,0,h)
  t.bezierCurveTo(2.47,h-.51,w,h-.69,w,b)
  t.lineTo(w,y);t.lineTo(r,y);t.lineTo(r,b)
  t.bezierCurveTo(r,11.11,2.04,11.32,0,11.76)
  t.bezierCurveTo(-2.04,11.32,-r,11.11,-r,b)
  t.lineTo(-r,y);t.closePath()
  mesh(p,new T.ExtrudeGeometry(t,{depth,curveSegments:26,bevelEnabled:false}),material,0,0,front-depth)
 }
 portalBand(3.91,12.62,0,7.93,21.93,stone)
 portalBand(3.92,12.63,-.48,.1,22.025,matte(0xffda76,{roughness:.61,emissive:0x745825}))
 box(p,stone,0,11.79,14.03,9.5,1.45,5.66)
 box(p,stone,0,12.49,13.84,9.59,.19,4.91)
 cap(0,12.61,15.73,3.77,3.23)
 box(p,stone,0,8.04,15.38,6.26,6.91,.72)
 box(p,edge,0,4.66,13.23,8.92,.21,5.26)
 arch(p,0,4.57,16.05,6.08,1.53,.29,stone,.021,.27)
 const landingDepth=122-masjidLanding-14.98
 flat(p,matte(0x595754,{roughness:.35,emissive:0x202024}),0,.057,14.98+landingDepth/2,6,landingDepth)
 for(let j=0;j<3;j++)box(p,slate,0,.058,15.36+j*1.71,5.96,.003,.013)
 for(const s of [-1,1])for(let j=0;j<3;j++){
  const pair=group(p,s*(1.11+j*.39),.064,19.84-.21*(j%2),s*(.16+j*.43))
  for(const k of [-1,1]){
   orb(pair,j===1?0x4e342c:0x241f1e,k*.069,.051,0,.06,.055,.145)
   orb(pair,0x151619,k*.069,.086,.042,.041,.031,.07)
  }
 }
 for(const s of [-1,1]){
  for(let j=0;j<4;j++)cyl(p,lamp,s*1.76,4.55,11.05+j*1.36,.078,.078,.064,14)
  const garden=group(p,0,-lift,0)
  box(garden,0x576f32,s*4.89,.05,25.9,3.06,.088,7.75)
  for(let j=0;j<4;j++){
   const x=s*(4.11+j*.65)
   orb(garden,0x405b25,x,.38,26.51,.46,.36,.39,1)
   for(let k=0;k<11;k++)orb(garden,k%2?0xfcd932:0xdaa71d,x+.35*Math.sin(k*2.4),.655+.08*Math.sin(k),26.5+.25*Math.cos(k*2.4),.084,.093,.086,1)
  }
 }
 // Glazed walk-through frame beyond the landing, before the marble court.
 const steel=matte(0xa2aaad,{metalness:.26,roughness:.5,emissive:0x383b40})
 const gate=group(p,0,.055,13.82)
 for(const s of [-1,1]){
  box(gate,steel,s*.777,1.146,0,.087,2.29,.59)
  box(gate,slate,s*.777,.054,0,.155,.108,.774)
  box(gate,slate,s*.777,1.15,.304,.058,2.26,.022)
  solid(-7-s*.777,108.18,.135,.692,masjidFloor+2.33)
  const fan=group(p,s*1.47,3.87,11.69)
  cyl(fan,slate,0,.338,0,.018,.018,.68)
  cyl(fan,slate,0,0,0,.133,.106,.131)
  for(let k=0;k<3;k++)box(group(fan,0,0,0,k*tau/3),slate,.368,0,0,.58,.028,.126).rotation.x=.13
 }
 box(gate,steel,0,2.21,0,1.57,.24,.51)
 box(gate,slate,0,2.104,.265,1.49,.036,.036)
 box(gate,0x476d78,-.47,2.23,.265,.186,.035,.017)
 for(const [d,w,words,y] of [[16.31,1.78,'اللهم افتح لي أبواب رحمتك',3.41],[11.33,3.06,'جامع مسجد',3.18]]){
  for(const v of [-1,1])box(p,slate,v*w*.266,(4.72+y)/2,d,.046,4.72-y,.061)
  box(p,0x171619,0,y,d,w,.85,.086)
  box(p,0xafa59b,0,y,d+.05,w-.166,.69,.029)
  box(p,0x342e23,0,y,d+.071,w-.22,.632,.016)
  plaque(p,words,0,y,d+.088,w-.266,.57,'#fff5ce','#292318')
 }
 // The yellow monitoring notice is a static prop.
 const sign=group(p,3.97,-lift,29.19)
 cyl(sign,0x829095,0,.794,0,.042,.055,1.59)
 box(sign,0x141820,0,1.969,0,1.33,1.16,.065)
 box(sign,0xe7ea6a,0,2.192,.037,1.293,.68,.024)
 const lens=group(sign,0,2.235,.061,-.01)
 box(lens,0x171c26,.054,.047,0,.62,.237,.044).rotation.z=-.263
 cyl(lens,0x171c26,.353,-.024,.025,.129,.129,.041,22).rotation.x=PI/2
 cyl(lens,0xe7ea6a,.353,-.024,.051,.079,.079,.016,22).rotation.x=PI/2
 rod(lens,0x171c26,[-.16,.037,0],[-.223,-.125,0],.042)
 rod(lens,0x171c26,[-.223,-.125,0],[-.413,-.194,0],.042)
 box(lens,0x171c26,-.419,-.164,0,.064,.24,.039)
 plaque(sign,'MONITORED BY',0,1.727,.052,1.281,.201,'#141820')
 plaque(sign,'VIDEO CAMERA',0,1.543,.052,1.281,.195,'#141820')
 plaque(p,'BOYS’ ENTRANCE',3.45,1.28,22.04,.81,.201)
 plaque(p,'WALK ONLY',3.45,1.087,22.04,.81,.18)
 // Through the court, the middle opening leads to the main prayer hall.
 for(const s of [-1,1]){
  wall(s*10.71,5.8,-4.23,17.59,11.6,.59)
  wall(s*19.29,5.8,-11.08,.42,11.6,13.64)
  for(let k=0;k<2;k++){
   const u=s*(5.49+2.41*k)
   box(p,glass,u,6.6,-3.85,2.15,3.95,.16)
   arch(p,u,4.79,-3.49,2.44,4.45,.28,edge,.08)
   box(p,glass,u,2.22,-3.83,2.14,4.43,.19)
   box(p,screen,u,5.21,-3.56,1.92,.79,.18)
  }
  box(p,edge,s*3.48,3.19,-3.48,1.59,6.38,.53)
  box(p,gold,s*4.08,3.28,-3.26,.31,6.55,.21)
  box(p,gold,s*3.21,6.47,-3.26,1.97,.31,.21)
  box(p,glass,s*2.36,1.87,-3.58,.87,3.7,.095)
  box(p,wood,s*1.89,1.88,-3.39,.14,3.76,.32)
  pot(s*3.37,-2.58,.83)
 }
 wall(0,5.8,-17.79,39,11.6,.42)
 box(p,glass,0,7.35,-4.02,5.91,7.36,.46)
 arch(p,0,0,-3.41,6.34,10.38,.31,gold,.328)
 box(p,edge,0,4.37,-3.5,5.39,1.37,.45)
 box(p,screen,0,5.44,-3.44,4.76,.806,.11)
 for(let j=-2;j<=2;j++)box(p,bronze,j*1.16,5.43,-3.346,.055,.89,.074)
 box(p,stone,0,10.91,-3.64,17.93,1.32,.595)
 for(let k=-19;k<=19;k++)box(p,edge,k*.46,12.03,-4,.289,.89,.6)
 box(p,stone,0,12.49,-4,18,.19,.66)
 // Right gallery. Opaque folded metal runs from jamb to jamb under
 // the soffit. Keep the private space closed to walking, routing and cameras.
 const b=privateHall,partition=group(p,-7-b.left,0,122-(b.front+b.back)/2,PI/2)
 const sheet=matte(0xa7b2af,{metalness:.36,roughness:.48,emissive:0x191c1b})
 const rim=matte(0x485b60,{metalness:.3,roughness:.48})
 const run=b.back-b.front
 solid((b.left+b.right)/2,(b.front+b.back)/2,b.right-b.left,run,b.ceiling)
 box(partition,sheet,0,2.356,0,run,4.71,.11)
 for(let j=0;j<9;j++){
  const v=run*((j+.5)/9-.5)
  box(partition,rim,v-run/18,2.35,.066,.059,4.67,.076)
  for(let k=-5;k<=5;k++){
   const u=v+k*run/108
   box(partition,sheet,u,1.28,.061,.039,2.39,.045)
   if(k%4===0)for(const y of [.19,2.36])orb(partition,rim,u,y,.092,.015)
  }
  box(partition,screen,v,3.48,.066,run/9-.11,1.78,.04)
 }
 for(const y of [.12,2.47,4.47])box(partition,rim,0,y,.077,run,.092,.08)
 plaque(partition,'WOMEN’S PRAYER AREA',-2.96,1.75,.12,2.1,.34,'#163e40')
 plaque(partition,'PRIVATE',-2.96,1.43,.12,1.39,.25,'#163e40','#ffe2a0')
 // Woven rows, a dark blue gallery rail, and a carved niche.
 const carpet=paint(512,512,c=>{
  c.fillStyle='#cba76c';c.fillRect(0,0,512,512)
  for(let i=0;i<512;i+=4){c.fillStyle=i%8?'#efd29459':'#a4825855';c.fillRect(i,0,2,512)}
  for(const y of [0,471]){
   c.fillStyle='#8b352d';c.fillRect(0,y,512,41)
   c.strokeStyle='#f1d9a1';c.lineWidth=3
   for(let i=0;i<16;i++){c.beginPath();c.moveTo(i*32,y+21);c.lineTo(i*32+16,y+7);c.lineTo(i*32+32,y+21);c.lineTo(i*32+16,y+35);c.closePath();c.stroke()}
  }
  c.fillStyle='#a08b55';c.fillRect(0,0,4,512);c.fillRect(252,0,4,512)
 })
 carpet.repeat.set(22,10)
 flat(p,matte(0xffffff,{map:carpet,emissiveMap:carpet,emissive:0x827460}),0,.056,-10.78,38.66,13.99)
 box(p,wood,0,2.22,-17.32,3.6,4.44,.5)
 box(p,screen,0,2.09,-17.01,2.31,4.08,.13)
 arch(p,0,0,-16.84,3.58,4.53,.17,bronze,.135)
 solid(-7,139.27,3.67,1.51,4.62)
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   const u=s*(4.21+3.8*j)
   box(p,edge,u,1.24,-17.35,.81,2.34,.42)
   for(let k=0;k<8;k++)box(p,slate,u,2.25-k*.047,-17.126,.66,.025,.014)
   box(p,slate,u,1.59,-17.114,.117,.052,.034)
   for(let k=0;k<5;k++)box(p,0x8a8679,u,.31+k*.046,-17.127,.67,.017,.023)
   solid(-7-u,139.35,.81,.54,2.47)
  }
  box(p,0x182c49,s*12.69,6.12,-11,13.6,2.11,12.91)
  box(p,edge,s*12.69,4.87,-11,13.81,.42,13.18)
  for(let j=0;j<8;j++){
   const u=s*(6.02+j*1.76)
   for(let i=-3;i<=3;i++){
    const d=-11+i*1.76
    box(p,edge,u,4.58,d,1.75,.22,.18)
    box(p,stone,u,4.57,d,.16,.21,1.79)
    if(i%2===0&&j%2===0)cyl(p,lamp,u+.44,4.59,d+.41,.119,.119,.054)
   }
  }
  for(const d of [-5.86,-15.71]){
   cyl(p,edge,s*6.35,5.71,d,.24,.31,11.39,20)
   solid(-7-s*6.35,122-d,.63,.63,11.5)
  }
 }
 // Timber pulpit beside the niche, wall clock and microphone.
 const pulpit=group(p,2.68,.063,-16.74)
 for(let i=0;i<3;i++)box(pulpit,wood,0,.095+i*.089,.81-.35*i,1.06,.19+i*.178,.357)
 box(pulpit,wood,0,1,-.13,1.06,1.9,.19)
 for(const side of [-1,1]){
  box(pulpit,0x9d6842,side*.53,.66,.33,.103,1.31,1.05)
  box(pulpit,wood,side*.53,1.33,.33,.159,.086,1.15)
 }
 solid(-9.68,138.26,1.2,1.52,2)
 rod(p,slate,[1.76,.06,-15.97],[1.76,1.38,-15.97],.021)
 rod(p,slate,[1.76,1.38,-15.97],[2.24,1.46,-16.44],.02)
 orb(p,slate,2.26,1.46,-16.45,.065)
 const clock=group(p,-3.09,3.45,-17.26,0)
 for(const [r,z,c] of [[.427,0,slate],[.378,.065,edge]])cyl(clock,c,0,0,z,r,r,.085,40).rotation.x=PI/2
 for(let i=0;i<12;i++){
  const a=tau*i/12
  box(clock,slate,.323*Math.sin(a),.323*Math.cos(a),.122,.017,.058,.017).rotation.z=-a
 }
 rod(clock,slate,[0,0,.133],[.22,.168,.133],.014)
 rod(clock,slate,[0,0,.133],[-.146,.099,.133],.023)
 // Ten-point gilt rosettes repeat on the coffered ceiling.
 const pattern=paint(512,512,c=>{
  c.fillStyle='#faf5e8';c.fillRect(0,0,512,512)
  c.translate(256,256);c.strokeStyle='#b88b47';c.lineWidth=6
  for(let j=0;j<10;j++){
   c.rotate(PI/5);c.beginPath()
   for(const [x,y] of [[0,-85],[-77,-154],[-63,-210],[0,-227],[63,-210],[77,-154],[0,-85]])c.lineTo(x,y)
   c.stroke()
  }
  c.strokeStyle='#cdbfa6';c.strokeRect(-248,-248,496,496)
 })
 pattern.repeat.set(8,7)
 const coffers=matte(0xffffff,{map:pattern,emissive:0x777366,emissiveMap:pattern,side:T.DoubleSide})
 for(const side of [-1,1]){
  flat(p,coffers,side*12.67,4.64,-11,13.71,13.05)
  for(let j=0;j<3;j++){
   const fan=group(p,side*8.29,4.06,-6.83-j*4.14)
   cyl(fan,edge,0,.307,0,.025,.025,.64)
   cyl(fan,edge,0,0,0,.169,.124,.143)
   for(let i=0;i<3;i++)box(group(fan,0,0,0,i*tau/3),edge,.455,0,0,.65,.036,.15).rotation.x=.146
  }
  box(p,bronze,side*5.89,5.43,-11,.24,.66,13.04)
  for(let j=0;j<25;j++)box(p,wood,side*5.738,5.43,-4.8-j*.52,.034,.26,.26).rotation.x=PI/4
 }
 // Set the square ceiling around the opening to the decorated dome.
 for(const side of [-1,1]){
  box(p,edge,0,5.12,-11+side*5.992,11.75,.99,1.43)
  box(p,bronze,0,5.46,-11+side*5.244,11.75,.56,.073)
  box(p,0x1d2d46,0,6.17,-11+side*5.797,11.75,.92,1)
 }
 const roof=new T.Shape()
 roof.moveTo(-19.5,-7);roof.lineTo(19.5,-7);roof.lineTo(19.5,7);roof.lineTo(-19.5,7);roof.closePath()
 const hole=new T.Path();hole.absarc(0,0,5.28,0,tau,true);roof.holes.push(hole)
 mesh(p,new T.ShapeGeometry(roof,48),matte(stone,{side:T.DoubleSide}),0,11.53,-11).rotation.x=-PI/2
 cap(0,11.59,-11,5.44,4.33)
 cap(9.7,11.59,-11,1.79,1.5)
 const vault=paint(1024,1024,c=>{
  c.fillStyle='#d9a372';c.fillRect(0,0,1024,1024);c.translate(512,512)
  for(const [r,w,color,n] of [[492,33,'#8c472c',72],[436,55,'#d9ae6a',64],[363,65,'#c88941',48],[292,33,'#59312b',48],[218,84,'#174379',24],[150,48,'#9c4a29',24],[84,83,'#263052',16]]){
   c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
   for(let j=0;j<n;j++){
    c.save();c.rotate(tau*j/n);c.translate(0,r)
    for(let k=0;k<2;k++){c.rotate(PI/4);c.strokeStyle=k?'#f2e5c1':'#322536';c.lineWidth=3;c.strokeRect(-w*.27,-w*.27,w*.54,w*.54)}
    c.restore()
   }
  }
  // Painted floral medallions radiate from the central star.
  for(const [radius,count,size] of [[456,36,19],[393,36,24],[326,36,21],[256,28,15],[180,24,12]]){
   for(let j=0;j<count;j++){
    c.save();c.rotate(tau*j/count);c.translate(0,radius)
    for(let petal=0;petal<8;petal++){
     c.rotate(PI/4);c.beginPath()
     c.moveTo(0,0)
     c.quadraticCurveTo(-size*.62,-size*.58,0,-size)
     c.quadraticCurveTo(size*.62,-size*.58,0,0)
     c.fillStyle=petal%2?'#712e22':'#833a26';c.fill()
     c.lineWidth=1.3;c.strokeStyle='#ffde93';c.stroke()
    }
    c.restore()
   }
  }
 })
 const bowl=new T.SphereGeometry(1,72,40,0,tau,0,PI/2),v=bowl.attributes.position
 for(let i=0;i<v.count;i++)bowl.attributes.uv.setXY(i,.5+.5*v.getX(i),.5+.5*v.getZ(i))
 mesh(p,bowl,matte(0xffffff,{side:T.BackSide,map:vault,emissiveMap:vault,emissive:0xe5c09e}),0,11.51,-11).scale.set(5.33,4.18,5.33)
 for(let k=0;k<30;k++)orb(p,lamp,5.23*Math.cos(k*tau/30),11.47,-11+5.23*Math.sin(k*tau/30),.065)
}

// Plan coordinates keep the paving surface, step edges and avatar in sync.
function boysApproach(){
 const a=masjidEntry,run=a.stairs-a.start,top=masjidFloor-a.steps*a.riser
 const stone=matte(0x303136,{roughness:.42,metalness:.12,emissive:0x14151a})
 // Concentric rings of granite setts with staggered joints and worn edges.
 const pavingMap=paint(1024,1024,c=>{
  let seed=61
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  c.fillStyle='#625d57';c.fillRect(0,0,1024,1024)
  for(let row=0;row<4;row++)for(let col=0;col<4;col++){
   c.save();c.translate(col*256+128,row*256+128)
   c.beginPath();c.rect(-128,-128,256,256);c.clip()
   for(let j=0;j<=10;j++){
    const r=j*17,n=Math.max(1,Math.round(tau*(r+8)/21)),da=tau/n,shift=rand()*da
    for(let i=0;i<n;i++){
     const a=shift+i*da,t=137+Math.floor(57*rand())
     c.beginPath();c.arc(0,0,r+16.6,a,a+da);c.arc(0,0,r+.25,a+da,a,true);c.closePath()
     c.fillStyle='rgb('+t+','+(t-5)+','+(t-10)+')';c.fill()
     c.lineWidth=.9;c.strokeStyle='#6b645d';c.stroke()
     c.beginPath();c.arc(0,0,r+1.2,a,a+da);c.strokeStyle='#fff9eb88';c.stroke()
    }
   }
   c.restore()
  }
  for(let i=0;i<94000;i++){
   c.fillStyle=i%2?'#fff4db40':'#2a261d29';c.fillRect(rand()*1024,rand()*1024,2,1)
  }
 })
 pavingMap.repeat.set(1,1.333)
 const rose=matte(0xc58678,{roughness:.64,emissive:0x442420}),trim=matte(0x985749,{emissive:0x31170f})
 // Shear in the vertical direction so the slab ends meet the stairs exactly.
 function incline(x,z,w,d,lo,hi,depth,material){
  const g=new T.BoxGeometry(w,depth,d),v=g.attributes.position
  for(let i=0;i<v.count;i++)v.setY(i,v.getY(i)+(hi-lo)*v.getZ(i)/d)
  g.computeVertexNormals()
  mesh(city,g,material,x,(lo+hi-depth)/2,z+d/2)
 }
 incline(a.x,a.start,2*a.half,run,a.base,top,top,matte(0xffffff,{map:pavingMap,emissiveMap:pavingMap,emissive:0x515051}))
 const trimStone=matte(0x656564,{emissive:0x26272a})
 const w=a.half+a.strip,cx=a.x+(a.strip-a.half)/2
 for(let i=0;i<a.steps;i++){
  const z=a.stairs+i*a.tread,h=top+(i+1)*a.riser
  box(city,stone,cx,h/2,z+a.tread/2,w,h,a.tread)
  box(city,trimStone,cx,h-.018,z-.013,w+.008,.036,.034)
  for(let j=0;j<3;j++)box(city,0x101115,cx,h+.001,z+.045+.017*j,w-.08,.002,.008)
 }
 incline(a.x+w/2,a.stairs,a.half-a.strip,masjidLanding-a.stairs,top,masjidFloor,masjidFloor,matte(0x767677,{emissive:0x29282a}))
 for(const s of [-1,1]){
  const edge=a.x+s*(a.half+.112)
  for(let j=0;j<20;j++){
   const d=run/20,z=a.start+d*j,h=a.base+a.slope*(z-a.start)+.134
   incline(edge,z,.224,d,h,h+a.slope*d,top+.18,j%2?0x282729:0xe7ad31)
  }
  solid(edge,a.start+run/2,.224,run,top+.16)
  // Three individual stone seats follow the slope. Twin pierced supports
  // keep the tops level while the bases follow the paving beneath them.
  const x=a.x+s*2.48
  for(let i=0;i<3;i++){
   const z=a.stairs-1.21-2.37*i,y=a.base+a.slope*(z-a.start)+.501
   for(const [dy,width,len,h,color] of [[-.104,.523,2.22,.048,rose],[-.069,.598,2.26,.024,trim],[-.032,.63,2.311,.05,rose]])
    box(city,color,x,y+dy,z,width,h,len)
   for(const e of [-1,1]){
    const q=z+e*.932,bottom=a.base+(q-a.start)*a.slope-.011,h=y-bottom-.12
    const leg=new T.Shape()
    leg.moveTo(-.272,0);leg.lineTo(-.133,0);leg.lineTo(-.133,h*.4)
    leg.quadraticCurveTo(-.133,h*.68,0,h*.85);leg.quadraticCurveTo(.133,h*.68,.133,h*.4)
    leg.lineTo(.133,0);leg.lineTo(.272,0);leg.lineTo(.272,h);leg.lineTo(-.272,h);leg.closePath()
    mesh(city,new T.ExtrudeGeometry(leg,{depth:.153,bevelEnabled:false,curveSegments:9}),rose,x,bottom,q-.0765)
    box(city,trim,x,bottom+h-.016,q,.559,.04,.187)
    for(const v of [-1,1]){
     box(city,trim,x+v*.2,bottom+.039,q,.146,.063,.177)
     cyl(city,rose,x+v*.21,bottom+h*.47,q-.067,.042,.056,h*.69,8)
    }
   }
   solid(x,z,.63,2.311,y)
  }
 }
}
