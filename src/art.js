import {surface,stone,windowGlass,failingLights} from './surfaces.js'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export {T}
export const PI=Math.PI,tau=2*PI,V=(...a)=>new T.Vector3(...a)
let seed=155
export const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(random()*a.length)]
export const world=new T.Scene,city=new T.Group
// Plan coordinates increase northward on x and westward on z.
// Convert to a right-handed 3D scene. Unreflect text in its own local plane.
world.scale.x=-1
world.add(city)
export function group(p,x=0,y=0,z=0,yaw=0){let g=new T.Group();g.position.set(x,y,z);g.rotation.y=yaw;p.add(g);return g}
export function paint(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;tex.wrapS=tex.wrapT=T.RepeatWrapping;return tex
}
export const matte=(color,options={})=>new T.MeshStandardMaterial({color,roughness:.89,...options})
const palette=new Map
export function material(color){if(color.isMaterial)return color;if(!palette.has(color))palette.set(color,matte(color));return palette.get(color)}
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,9),poly=new T.DodecahedronGeometry(1),ico=new T.IcosahedronGeometry(1),plane=new T.PlaneGeometry(),geos=new Map()
export function mesh(p,g,c,x=0,y=0,z=0){const m=new T.Mesh(g,material(c));m.position.set(x,y,z);p.add(m);m.castShadow=m.receiveShadow=true;return m}
export function box(p,c,x,y,z,w,h,d){const o=mesh(p,cube,c,x,y,z);o.scale.set(w,h,d);return o}
export function orb(p,c,x,y,z,w,h=w,d=w,type=0){let o=mesh(p,type===1?poly:type===2?ico:sphere,c,x,y,z);o.scale.set(w,h,d);return o}
export function cyl(p,c,x,y,z,rt,rb,h,n=12){let key=[rt/rb,n].join('_');if(!geos.has(key))geos.set(key,new T.CylinderGeometry(rt/rb,1,1,n));let m=mesh(p,geos.get(key),c,x,y,z);m.scale.set(rb,h,rb);return m}
export function rod(p,c,a,b,r,r2=r,n=8){let v=V(...a),d=V(...b).sub(v);v.addScaledVector(d,.5);let m=cyl(p,c,...v.toArray(),r2,r,d.length(),n);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m}
export function sign(p,c,x,y,z,w,h,angle=0){let o=mesh(p,plane,c,x,y,z);o.rotation.y=angle;o.scale.set(w,h,1);o.castShadow=false;return o}
export function flat(p,c,x,y,z,w,d,angle=0){let o=sign(p,c,x,y,z,w,d);o.rotation.order='YXZ';o.rotation.set(-PI/2,angle,0);return o}
export function plaque(p,txt,x,y,z,w,h,bg='#162e56',fg='#fff9e9',rot=0){
 let map=paint(768,Math.max(56,Math.round(768*h/w)),(g,W,H)=>{
 g.translate(W,0);g.scale(-1,1);g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.round(Math.min(H*.63,W*1.62/(txt.match(/[ء-ي]/)?txt.length*.59:txt.length)))+'px Arial';g.fillText(txt,W/2,H*.52,W*.93)})
 return sign(p,matte(0xffffff,{map,emissiveMap:map,emissive:0x606060}),x,y,z,w,h,rot)
}
export function gradient(shade){return paint(128,128,g=>{let f=g.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,shade);f.addColorStop(1,'transparent');g.fillStyle=f;g.fillRect(0,0,128,128)})}
const shadow=new T.MeshBasicMaterial({map:gradient('rgba(32,23,30,0.66)'),transparent:true,depthWrite:false})
export function shade(p,x,z,w,d,y=.072){return flat(p,shadow,x,y,z,w,d)}
// Bake static architecture into batches with per-vertex paint. Preserve custom materials.
export function bake(root){
 const buckets=new Map, colored=matte(0xffffff,{vertexColors:true})
 if(root===city)stone(colored)
 root.updateWorldMatrix(true,true)
 const inverse=root.matrixWorld.clone().invert()
 root.traverse(o=>{
  if(!o.isMesh)return
  let mat=o.material,solid=palette.get(mat.color?.getHex())===mat
  const key=(solid?'paint':mat.uuid)+o.castShadow
  if(!buckets.has(key))buckets.set(key,{mat:solid?colored:mat,cast:o.castShadow,arr:[]})
  const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld))
  if(solid){
   let col=new Float32Array(geo.attributes.position.count*3)
   for(let i=0;i<col.length;i+=3)mat.color.toArray(col,i)
   geo.setAttribute('color',new T.BufferAttribute(col,3))
  }
  if(!geo.attributes.uv)geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(geo.attributes.position.count*2),2))
  buckets.get(key).arr.push(geo)
 })
 root.clear()
 for(let {mat,cast,arr} of buckets.values()){
  let g=mergeGeometries(arr),o=mesh(root,g,mat);o.castShadow=cast;o.receiveShadow=!mat.isMeshBasicMaterial
  arr.forEach(a=>a.dispose())
 }
 return root
}
export const glowMap=gradient('#ffdfa0'),glowMat=new T.SpriteMaterial({map:glowMap,depthWrite:false,transparent:true,blending:T.AdditiveBlending}),lights=[]
// Lamp light on the ground: a hot centre under the head that falls away softly, like real street lighting.
const poolMap=paint(256,256,g=>{let f=g.createRadialGradient(128,128,0,128,128,128);f.addColorStop(0,'rgba(255,214,150,1)');f.addColorStop(.18,'rgba(255,200,130,.72)');f.addColorStop(.45,'rgba(255,184,112,.28)');f.addColorStop(.75,'rgba(255,170,100,.08)');f.addColorStop(1,'rgba(255,160,90,0)');g.fillStyle=f;g.fillRect(0,0,256,256)})
poolMap.wrapS=poolMap.wrapT=T.ClampToEdgeWrapping
export const pools=new T.MeshBasicMaterial({map:poolMap,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:0,fog:true})
export function halo(x,y,z,s=4){
 // Pole lamps from 4.3 m up light a patch of ground that grows with their height; floodlights a wide one.
 if(y>4.3&&y<12)flat(city,pools,x,.084,z,8+y*.9,8+y*.9)
 else if(y>=12)flat(city,pools,x,.086,z,30,30)
 let obj=new T.Sprite(glowMat);obj.position.set(x,y,z);obj.scale.setScalar(s);world.add(obj);lights.push(obj)}
export const lit=matte(0xfff2c5,{emissive:0xffc469}),glass=matte(0x26545c,{metalness:.12,roughness:.3,emissive:0xffbd62}),darkGlass=matte(0x163442,{metalness:.12,roughness:.25})
failingLights(lit);windowGlass(glass,true);windowGlass(darkGlass,false)
export const sand=0xeacb9f,ivory=0xffe2b4,cream=0xffebc9,umber=0x644033,bark=0x775544,blue=0x12355b,steel=0x263643,white=0xfff9eb,green=0x2a6444
export function pattern(kind){
 let map=paint(512,512,(g,w,h)=>{
 const grass=kind==='grass',road=kind==='road'
 g.fillStyle=grass?'#78aa45':road?'#77787a':'#bfa890';g.fillRect(0,0,w,h)
 if(!road&&!grass)for(let y=0;y<512;y+=32)for(let x=-(y%64);x<512;x+=64){
 let v=Math.floor(random()*19);g.fillStyle='rgb('+(220+v)+','+(197+v)+','+(171+v)+')';g.fillRect(x+1,y+1,62,30)
 g.fillStyle='#ffefdc';g.fillRect(x+1,y+1,62,1)}
 for(let i=0;i<56000;i++){
 g.fillStyle=random()>.5?'rgba(255,244,209,.12)':'rgba(29,32,45,.115)';g.fillRect(random()*w,random()*h,grass?2:1.5,grass?5:1.5)}
 })
 let mat=matte(0xffffff,{map})
 return surface(mat,kind)
}
export const grass=pattern('grass'),paving=pattern('stone'),asphalt=pattern('road'),footway=pattern('walk')
