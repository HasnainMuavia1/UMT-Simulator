import {T,PI,city,group,box,mesh,orb,rod,cyl,plaque,matte,paint,shade,halo,lit,darkGlass,cream,steel,white,flat} from './art.js'
import {solid} from './world.js'
const blue=0x115599,ink=0x163566,stone=0xd9c9af,teal=0x163b75,red=0xd74434
function wall(x,z,length,angle,banner=true){
 const p=group(city,x,0,z,angle)
 box(p,stone,0,1.36,0,length,2.72,.36)
 box(p,0xe8ddcd,0,2.76,0,length+.12,.15,.56)
 box(p,0x70614f,0,.17,0,length,.34,.45)
 const n=Math.round(length/3.55)
 for(let i=0;i<n;i++){
  let u=length*((i+.5)/n-.5)
  box(p,0xb8a58c,u,1.21,.193,.57,1.29,.075)
  orb(p,0xb8a58c,u,1.85,.195,.286,.38,.045)
  box(p,0x796856,u,1.24,.227,.48,1.23,.065)
  orb(p,0x796856,u,1.84,.211,.239,.332,.049)
  box(p,0xc8b699,u-length/(2*n),1.34,0,.22,2.71,.5)
  const wx=x+u*Math.cos(angle),wz=z-u*Math.sin(angle)
  solid(wx,wz,.51+Math.abs(Math.cos(angle))*length/n,length/n+.06,2.85)
 }
 if(banner){
  for(let i=0;i<=n;i++)box(p,steel,length*(i/n-.5),4.18,0,.079,3.1,.113)
  box(p,ink,0,4.46,0,length,2.77,.158)
  plaque(p,'UMT',length*.39,4.51,.108,length*.154,1.78,'#183673')
  plaque(p,'University of Management and Technology',-length*.079,4.49,.107,length*.73,1.71,'#183673')
  box(p,0xcca253,0,3.155,.104,length,.049,.07)
 }
}
function barrier(x,z){
 const p=group(city,x,0,z,PI/2)
 box(p,red,0,.207,0,1.4,.38,.63)
 box(p,red,0,.67,0,1.31,.59,.26)
 box(p,red,0,1.15,0,1.26,.105,.22)
 for(let u of [-.591,0,.591])box(p,red,u,1,0,.09,.28,.226)
 for(let u of [-.442,0,.442]){
  box(p,0xffe1ac,u,.808,0,.265,.054,.277)
  orb(p,0x6e3229,u,.463,0,.059,.059,.143)
 }
 for(let u of [-.51,.51])box(p,0xe95841,u,.23,0,.17,.44,.735)
 solid(x,z,.63,1.37,1.21)
}
function pedestrian(x,z,boys){
 const p=group(city,x,0,z,PI/2)
 const d=boys?2.38:2.13
 for(let s of [-1,1]){
  box(p,stone,s*(d+.61),1.43,0,1.23,2.86,1.03)
  solid(x,z-s*(d+.61),1.03,1.23,2.86)
  for(let v of [-1.89,1.33])box(p,blue,s*d,1.39,v,.15,2.78,.15)
  for(let j=0;j<15;j++)box(p,blue,s*d,1.33,1.28-j*.226,.06,2.66,.064)
  for(let j=0;j<=10;j++)box(p,blue,s*d,.16+j*.234,-.29,.089,.073,3.43)
  // Short fixed grille either side of the open pedestrian passage.
  for(let k=0;k<6;k++)box(p,blue,s*(d-.15*k),1.265,.77,.068,2.53,.066)
  for(let h of [.11,.66,1.24,1.77,2.46])box(p,blue,s*(d-.37),h,.79,.89,.091,.083)
  solid(x+.8,z-s*(d-.37),.16,.84,2.6)
  box(p,0xbfc5cc,s*(d-.86),.56,.46,.19,1.12,.58)
  box(p,steel,s*(d-.86),1.15,.48,.2,.126,.52)
  box(p,lit,s*(d-.86),1.159,.752,.15,.048,.028)
 }
 box(p,teal,0,2.98,-.35,2*d+2.77,.38,4.72)
 box(p,0x40567b,0,3.19,-.35,2*d+2.81,.06,4.77)
 box(p,lit,0,2.763,.06,2.53,.039,.153)
 box(p,blue,0,2.58,.76,2*d,.225,.16)
 plaque(p,boys?'BOYS GATE':'GIRLS GATE',0,2.97,2.03,3.54,.375,'#152f60')
 plaque(p,boys?'NORTH GATE 1':'NORTH GATE 2',0,2.97,-2.734,3.5,.364,'#152f60','#fff',PI)
 plaque(p,boys?'MALE STUDENTS':'FEMALE STUDENTS',d+.57,1.83,.562,1.11,.54,'#183789')
 shade(p,0,0,8,7)
}
export function street(){
 // Viewed from the street, local positive X is the viewer's left.
 // No bridge, canopy or overhead name sign across the car entrance.
 const p=group(city,103,0,82,PI/2)
 const enamel=matte(0xfdfefa,{metalness:.035,roughness:.49,emissive:0x171714})
 enamel.userData.enamel=true
 for(let s of [-1,1]){
  box(p,0xe0d5c0,s*5.18,1.52,0,.65,3.04,.91)
  box(p,white,s*5.18,3.07,0,.79,.16,1.05)
  box(p,steel,s*5.18,3.23,0,.41,.19,.42)
  box(p,lit,s*5.18,3.225,.219,.357,.129,.024)
  solid(103,82-s*5.18,.92,.69,3.32)
  // The white ribbed metal leaves stand open, showing their full height.
  const g=group(p,s*4.86,0,0,s*.966)
  const pl=(u,h,v,w,H,d)=>box(g,enamel,-s*u,h,v,w,H,d)
  pl(2.41,1.12,0,4.82,2.08,.105)
  for(let j=0;j<=32;j++){
   const u=.15*j
   pl(u,1.13,0,.046,2.047,.172)
   if(j%2===0){
    pl(u,2.52,0,.033,.82,.047)
    cyl(g,enamel,-s*u,2.967,0,.004,.049,.159,5)
   }
   if(j%2===0)solid(103+Math.sin(.966)*u,82-s*(4.86-Math.cos(.966)*u),.39,.39,3.05)
  }
  for(let h of [.147,2.15,2.722])pl(2.41,h,0,4.91,.076,.206)
  pl(.04,1.46,0,.129,2.91,.184);pl(4.78,1.47,0,.129,2.91,.176)
  // Approach-side curb and raised entry arm.
  for(let j=0;j<9;j++)box(p,j%2?0x272729:0xedb133,s*4.11,.116,-1-j*.65,.5,.227,.652)
  box(p,0xc34332,s*3.95,.54,-1.29,.5,1.08,.42)
  for(let j=0;j<11;j++)rod(p,j%2?white:0xba3426,[s*(3.95-j*.139),1.04+j*.392,-1.29],[s*(3.95-(j+1)*.139),1.04+(j+1)*.392,-1.29],.068)
  for(let j=0;j<3;j++){
   let k=s*(4.49+j*.51)
   box(p,j%2?0x252621:0xf1b33f,k,.544,3.41,.523,1.086,.39)
   box(p,j%2?0x252621:0xf1b33f,k,.132,3.41,.523,.264,.717)
  }
 }
 const booth=group(p,6.99,0,0)
 box(booth,0xd7c6ae,0,1.455,0,3.13,2.91,3.28);solid(103,75.01,3.28,3.13,2.91)
 box(booth,0xeae1ce,0,2.93,0,3.36,.19,3.56)
 for(let j of [0,-PI/2,PI]){
  let b=group(booth,0,0,0,j)
  box(b,steel,0,1.62,1.655,1.91,1.49,.1);box(b,darkGlass,0,1.62,1.714,1.79,1.37,.049)
  box(b,0xa3957e,0,.872,1.78,2.06,.12,.51);box(b,0xc7bdb2,0,1.62,1.755,.076,1.48,.067)
 }
 plaque(booth,'NOTICE',.55,1.84,1.766,.611,.35,'#e4e3dc','#182536')
 plaque(booth,'UMT',-1.257,1.813,1.678,.53,.69,'#1d3977')
 box(p,stone,9.014,1.41,0,1.29,2.82,.5)
 box(p,stone,-6.26,1.41,0,1.81,2.82,.5)
 for(let i=-6;i<=6;i++)flat(p,0xeae6d7,i*.55,.079,5.26,.305,2.66)
 for(let i of [8.78,11.32,13.56]){
  let b=group(p,i,0,4.66)
  cyl(b,0xd54932,0,.526,0,.102,.181,1.04);cyl(b,0xffbd55,0,.693,0,.137,.151,.18)
  box(b,0xb8432a,0,.079,0,.413,.155,.412)
 }
 shade(p,7,0,7,6)
 pedestrian(103,69.9,false);pedestrian(95,-48,true)
 wall(103,135,92,PI/2,true)
 for(let [z,len] of [[45,43],[1,45],[-34,19],[-81,58]])wall(100+z*.1,z,len,PI/2+.0997,Math.abs(z)>23)
 for(let z of [58,62,66,70,74,90,94,98,102,106,110,-34,-39,-43,-53,-58])barrier(Math.min(114,104.56+.11*z),z)
 for(let k=0;k<4;k++)rod(city,steel,[106,7.99+k*.311,112],[104,7.73+k*.311,54],.014,.014,4)
}
