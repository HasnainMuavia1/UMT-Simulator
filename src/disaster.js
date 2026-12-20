import {T,group,paint,box,flat,bake,glowMap,gradient} from './art.js'
import {outsideFree as free,footing,inMosque} from './world.js'

// Local effects are anchored to the plan, so the same fires are visible
// from the road, on the lawn and through the arcade.
const fires=[
 [101,78.8,0],[84,86.6,0],[63,71.7,0],[8,78.8,0],[-66,85,0],[-101,72,0],
 [16,-40,0],[-23,-40.6,0],[-55,-48,0],[32,26,0],[74,-64,0],[70,143,0],
 [34,-43.4,0],[-88,128,0],[-45,119,0],[5.5,-50.7,17.82],[-29,-53.8,15.54],
 [53,-69,18.34],[85,107,26.2],[46,-31,19.82],[-3,151,42.2],[-64,157,19.2]
]
// Rising turbulent fronts. Anchor each flame at its fuel source even when
// the viewer looks down. The translucent plume is sorted behind the core.
function flameSheet(parent,phase){
 const o=new T.Mesh(new T.PlaneGeometry(4.8,4.4),new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{clock:{value:phase}},
  vertexShader:`varying vec2 st;
   void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 st;
   uniform float clock;
   float hash(vec2 p){
    vec3 a=fract(p.xyx*vec3(.113,.173,.109));
    a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);
   }
   float noise(vec2 p){
    vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
   }
   void main(){
    float y=st.y,x=st.x-.5;
    vec2 p=st*vec2(6.2,3.9)-vec2(0.,clock*2.75);
    p.x+=noise(p*.79)*1.6+y*sin(clock*3.+y*9.);
    float n=.56*noise(p)+.29*noise(p*2.4)+.15*noise(p*5.9);
    float v=1.16-1.33*y-1.47*abs(x)+(n-.59)*1.5;
    float alpha=smoothstep(.06,.28,v)*(1.-smoothstep(.31,.49,abs(x)))*(1.-smoothstep(.77,.99,y));
    vec3 col=mix(vec3(1.1,.041,.003),vec3(3.7,.52,.015),smoothstep(.06,.5,v));
    col=mix(col,vec3(5.7,3.2,.53),smoothstep(.52,.97,v));
    gl_FragColor=vec4(col,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 o.position.y=1.97;o.renderOrder=2;parent.add(o);return o
}
function smokeMap(){
 return paint(256,256,c=>{
  let seed=62
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(let j=0;j<450;j++){
   const a=rand()*6.283,r=Math.sqrt(rand())*85,x=128+Math.sin(a)*r,y=128+Math.cos(a)*r
   const radius=8+rand()*31
   const grad=c.createRadialGradient(x,y,0,x,y,radius)
   grad.addColorStop(0,'rgba(255,255,255,'+(.18*(1-r/96))+')')
   grad.addColorStop(1,'rgba(255,255,255,0)')
   c.fillStyle=grad;c.fillRect(x-radius,y-radius,radius*2,radius*2)
  }
 })
}
export function disaster(root){
 const map=smokeMap(),burn=gradient('rgba(24,16,13,.95)'),debris=group(root)
 function sprite(parent,map,color,add=false){
  const o=new T.Sprite(new T.SpriteMaterial({map,color,depthWrite:false,transparent:true,blending:add?T.AdditiveBlending:T.NormalBlending}))
  parent.add(o);return o
 }
 const columns=fires.map(([x,z,y],i)=>{
  const base=group(root,x,y+.12,z)
  const smoke=Array.from({length:9},(_,k)=>sprite(base,map,k%2?0x242021:0x393636))
  const flame=flameSheet(base,i)
  const glow=sprite(base,glowMap,0xff5511,true);glow.position.y=1
  if(!y){
   flat(debris,new T.MeshBasicMaterial({map:burn,transparent:true,depthWrite:false}),x,.078,z,9,8)
   for(let k=0;k<17;k++){
    const a=k*2.42,r=.1+.092*k
    const o=box(debris,k%3?0x262226:0x523b34,x+Math.cos(a)*r,.14+Math.random()*.28,z+Math.sin(a)*r,.24+Math.random(),.22,.39)
    o.rotation.set(a*.32,a,.35)
   }
  }
  return {x,z,y,i,base,smoke,flame,glow}
 })
 for(let i=0;i<760;i++){
  const x=Math.random()*210-102,z=Math.random()*240-84
  if(!free(x,z,.12))continue
  const y=footing(x,z)+.081
  box(debris,[0x898275,0x362f2a,0x524739,0xb9afa0][i%4],x,y,z,.21,.012,.285).rotation.set(.04,i,.05)
 }
 bake(debris)
 const lights=[new T.PointLight(0xff4b12,0,17,1.8),new T.PointLight(0xff340c,0,15,1.8)]
 root.add(...lights)
 const dust=new T.BufferGeometry(),cloud=new T.BufferAttribute(new Float32Array(600*3),3)
 dust.setAttribute('position',cloud)
 const ash=new T.Points(dust,new T.PointsMaterial({size:.029,color:0xd6c1a3,transparent:true,depthWrite:false,opacity:.78}))
 ash.frustumCulled=false;root.add(ash)
 const near=group(root)
 for(let i=0;i<2;i++){
  const light=sprite(near,glowMap,0xff2814,true)
  light.scale.set(3,2.2,1);light.position.x=i?.54:-.54
 }
 function update(s){
  const t=s.elapsed
  for(const c of columns){
   c.distance=Math.hypot(c.x-s.x,c.z-s.z,c.y)
   c.base.visible=c.distance<116
   if(!c.base.visible)continue
   const a=t+c.i*3.79
   const intensity=1+.115*Math.sin(a*16)+.085*Math.sin(a*31)
   c.glow.scale.setScalar(intensity*6.7)
   c.glow.material.opacity=.45
   c.smoke.forEach((o,k)=>{
    const v=(a*.157+k/9)%1,r=4.2+11*v
    o.position.set(v*v*7+Math.sin(k*2+v*6)*.73,1+v*14,Math.cos(k+v*6)*v*2)
    o.scale.setScalar(r)
    o.material.rotation=k+v*1.4
    o.material.opacity=(1-v)*.93
   })
   c.flame.material.uniforms.clock.value=a
   c.flame.rotation.y=Math.atan2(s.eye.x-c.x,s.eye.z-c.z)
  }
  columns.sort((a,b)=>a.distance-b.distance)
  lights.forEach((l,i)=>{
   const c=columns[i];l.position.set(c.x,c.y+1.25,c.z)
   l.intensity=Math.max(0,1-c.distance/44)*(85+14*Math.sin(t*14+i)+10*Math.sin(t*31))
  })
  near.position.set(63,1.85,75.38);near.visible=Math.sin(t*6)>.42
  for(let i=0;i<cloud.count;i++){
   const x=s.x+((i*45.19+t*1.15)%29)-14.5,z=s.z+(i*3.847%31)-15.5+Math.sin(t+i)
   cloud.setXYZ(i,x,inMosque(x,z)?-1:10-((i*21.07+t*(.64+.3*Math.sin(i)))%10),z)
  }
  cloud.needsUpdate=true
 }
 return {update}
}
