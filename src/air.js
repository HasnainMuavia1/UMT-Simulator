import {state} from './surfaces.js'
import {T,V,world,PI,group,box,mesh,matte,lit,glass,glowMat,pools,lights,grass,paving,asphalt,random} from './art.js'
import {tube,bluefloor} from './landscape.js'
export function atmosphere(renderer,camera){
 const sun=new T.DirectionalLight(0xffebd8,2.12),skyLight=new T.HemisphereLight(0xe1f2ff,0xffe6cf,1.76)
 world.add(sun,sun.target,skyLight)
 sun.castShadow=true
 const shadow=sun.shadow,dim=innerWidth<700?1536:3072
 Object.assign(shadow.camera,{left:-54,right:54,top:54,bottom:-54,near:.5,far:218});shadow.camera.updateProjectionMatrix()
 shadow.mapSize.set(dim,dim);shadow.normalBias=.026;shadow.bias=-.00022;shadow.radius=2
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 const C=c=>new T.Color(c)
 const uniforms={grey:state.grey,wind:state.wind,time:state.t,sky:{value:C(0x2487d9)},horizon:{value:C(0xfff6d6)},cloud:{value:C(0xffffff)},density:{value:.5},night:{value:0},dir:{value:V(0,0,0)}}
 const sky=mesh(world,new T.SphereGeometry(530,32,18),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,
 vertexShader:`varying vec3 v;
 void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 v;uniform vec3 sky,horizon,cloud,dir;uniform float time,density,night,grey,wind;
 float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
 float fb(vec2 uv){
  float total=0.;float w=.54;
  for(int k=0;k<6;k++){total+=w*n(uv);uv=mat2(1.62,1.29,-1.29,1.62)*uv+17.2;w*=.49;}
  return total;
 }
 void main(){
  vec3 r=normalize(v);float y=max(.0,r.y);float a=max(0.,dot(r,dir));
  vec2 uv=r.xz/(y+.10)*1.5+vec2(time*(.003+wind*.009),time*.002);
  vec2 flow=vec2(fb(.78*uv),fb(uv*.66+11.45));
  float f=fb(uv+.77*flow)+.12*fb(uv*3.9+flow-time*.004);
  float c=smoothstep(.84-density,1.01-density,f)*smoothstep(.011,.22,y);
  vec3 col=mix(horizon,sky,pow(clamp(y*1.89,0.,1.),.69));
  float rim=1.-smoothstep(.69-density,1.23-density,f);
  vec3 cloudLight=cloud*(.6+.68*rim+.34*flow.y+.22*pow(a,8.));
  col=mix(col,cloudLight,c*(.83+.16*grey));
  col+=cloud*(.14*pow(a,9.)+.47*pow(a,155.)+3.4*smoothstep(.99974,.99991,a))*(1.-grey*.92)*(1.-c*.76);
  float star=step(.9988,hash(floor(r.xz/(y+.09)*355.)))*night*smoothstep(.04,.44,y);
  gl_FragColor=vec4(col+star*(1.-c)*.65,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}))
 sky.frustumCulled=false;sky.castShadow=false;sky.renderOrder=-100
 world.fog=new T.FogExp2(0xdef1ff,.0048)
 let geo=new T.BufferGeometry(),drops=new Float32Array(3400*6)
 for(let i=0;i<drops.length;i+=6){drops[i]=random()*38-19;drops[i+1]=random()*27;drops[i+2]=random()*38-19}
 geo.setAttribute('position',new T.BufferAttribute(drops,3))
 let rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xc0e8fa,opacity:.24,transparent:true,depthWrite:false}));rain.frustumCulled=false;rain.userData.weather=true;world.add(rain)
 const splashes=new T.InstancedMesh(new T.RingGeometry(.83,1,14),new T.MeshBasicMaterial({color:0xe1f5ff,transparent:true,depthWrite:false,opacity:.32,side:T.DoubleSide}),640)
 splashes.userData.weather=true;splashes.frustumCulled=false;world.add(splashes)
 const dummy=new T.Object3D()
 const hits=Array.from({length:640},()=>[random()*28-14,random()*28-14,random()])
 const bolt=new T.HemisphereLight(0xbdcdff,0xa2b2ba,0);world.add(bolt)
 let headlights=new T.SpotLight(0xffebb0,132,24,.67,.65,1.45);world.add(headlights,headlights.target)
 const washes=[[-5,4,-45],[5,4,-45],[-7,5,96],[-74,6,136],[79,5,96]].map(v=>{
  const light=new T.PointLight(0xffc787,0,19,1.65)
  light.position.set(...v);world.add(light);return light
 })
 let birds=[]
 for(let i=0;i<10;i++){
  let p=group(world),w=[]
  for(let a of [-1,1]){
   let wing=group(p);let m=box(wing,0x394658,.33*a,0,0,.75,.047,.18);m.rotation.y=a*.26;m.castShadow=false
   w.push(wing)
  }
  birds.push({p,w})
 }
 // The shallow band of runoff follows the western kerb of South Drive.
 const runoff=group(world,-107+72*40/189,.077,10,-Math.atan(40/189))
 box(runoff,matte(0x628999,{roughness:.17}),-3.04,0,0,.97,.013,112).castShadow=false
 const gleams=Array.from({length:44},(_,i)=>{
  const glint=box(runoff,0xaac5cf,-3.04+.37*Math.sin(i*4.6),.014,0,.023,.005,.25+.19*Math.sin(i))
  glint.castShadow=false
  return glint
 })
 // Monsoon fills the Greens. The sheet sits inside the kerb and grades from a silty shore to a deep basin.
 const floodGeo=new T.BufferGeometry()
 {
  const south=-38.85,north=71.5,east=23.3,rows=26,cols=30,edge=z=>-98+(74-z)*.212+.85,pos=[],idx=[],stride=cols+1
  for(let j=0;j<=rows;j++){
   const z=south+(north-south)*j/rows,x0=edge(z)
   for(let i=0;i<=cols;i++)pos.push(x0+(east-x0)*i/cols,.09,z)
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const a=j*stride+i
   idx.push(a,a+stride,a+1,a+1,a+stride,a+stride+1)
  }
  floodGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  floodGeo.setIndex(idx);floodGeo.computeBoundingSphere()
 }
 const flood=new T.Mesh(floodGeo,new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{time:state.t,night:state.night,dusk:state.dusk,uLight:state.light,mirrorSurface:state.mirror,reflectMatrix:state.reflectMatrix,hasReflection:state.hasReflection},
  vertexShader:`uniform float time;varying vec3 vW;varying vec2 vL;
   void main(){
    float swell=sin(position.x*.085+time*.42)+sin(position.z*.055-time*.26)+.45*sin((position.x+position.z)*.04+time*.18);
    vec3 p=position;p.y+=.016*swell;vL=position.xz;
    vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
   }`,
  fragmentShader:`uniform float time,night,dusk,hasReflection;uniform vec3 uLight;uniform sampler2D mirrorSurface;uniform mat4 reflectMatrix;
   varying vec3 vW;varying vec2 vL;
   float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);}
   float swell(vec2 p){return .62*sin(dot(p,vec2(.045,.018))+time*.33)+.38*sin(dot(p,vec2(-.03,.05))-time*.24)+.22*sin(dot(p,vec2(.09,-.04))+time*.51);}
   float drop(vec2 p,float tm){
    vec2 cell=floor(p);float s=hash(cell);
    vec2 q=fract(p)-vec2(.32+.42*s,.28+.5*hash(cell+4.));
    float age=fract(tm+s*6.2);float d=abs(length(q)-age*.48);
    return exp(-d*d*70.)*(1.-age)*smoothstep(.02,.12,age);
   }
   void main(){
    float lx=vL.x,lz=vL.y,west=-98.+(74.-lz)*.212+.85;
    float shore=min(min(lx-west,23.3-lx),min(lz+38.85,71.5-lz));
    float heart=length((vL-vec2(-36.,16.))/vec2(58.,46.));
    float depth=smoothstep(1.02,.18,heart);
    float silt=noise(vL*.045)+.45*noise(vL*.11+3.);
    float e=.9,h=swell(vL);
    vec2 slope=(vec2(swell(vL+vec2(e,0.))-h,swell(vL+vec2(0.,e))-h)/e)*.55;
    float drip=drop(vL*.055,time*.28)+.45*drop(vL*.04+11.,time*.21);
    slope+=.012*vec2(drip);
    vec3 N=normalize(vec3(slope.x,1.,-slope.y));
    vec3 eye=normalize(cameraPosition-vW);
    float fres=pow(1.-clamp(dot(N,eye),0.,1.),4.);
    vec3 shoal=vec3(.34,.40,.24),canal=vec3(.16,.30,.30),basin=vec3(.05,.12,.16);
    vec3 body=mix(shoal,mix(canal,basin,smoothstep(.2,.72,depth)),smoothstep(.05,.55,depth));
    body=mix(body,body*vec3(1.12,.98,.78),silt*.22);
    body*=.9+.12*h+.04*drip;
    body=mix(body,body*vec3(.55,.72,.88),night*.7);
    body=mix(body,body*vec3(1.12,.7,.42),dusk*.4);
    vec4 rc=reflectMatrix*vec4(vW+vec3(slope.x,0.,-slope.y)*.6,1.);
    vec2 ruv=rc.xy/max(.01,rc.w)*.5+.5;
    float rim=smoothstep(0.,.08,min(min(ruv.x,ruv.y),min(1.-ruv.x,1.-ruv.y)));
    vec3 sky=mix(uLight,vec3(.62,.68,.7),.62);
    vec3 refl=mix(sky,texture2D(mirrorSurface,clamp(ruv,.004,.996)).rgb,rim*hasReflection);
    body=mix(body,refl,fres*(.35+.25*depth));
    float glint=pow(clamp(dot(N,normalize(eye+vec3(-.08,.92,.12))),0.,1.),80.);
    body+=vec3(.78,.84,.8)*glint*fres*.22;
    float alpha=smoothstep(0.,3.2,shore)*mix(.42,.9,smoothstep(.08,.5,depth));
    gl_FragColor=vec4(body,alpha);
    #include <colorspace_fragment>
   }`
 }))
 flood.userData.weather=true;flood.visible=false;flood.castShadow=flood.receiveShadow=false;flood.renderOrder=3;flood.frustumCulled=false;world.add(flood)
 let dark=false,wet=false,sunPos=V(),previous=V(999,999,999),lastShadow=0
 function set(clock,weather){
  dark=clock===2;wet=weather===2;const evening=clock===1,overcast=weather>0
  state.night.value=+dark;state.grey.value=+overcast;state.dusk.value=+evening;state.rain.value=+wet;state.wind.value=[.3,.59,1.24,.12][weather]
  let [top,bottom,cloud,hemi,earth,ambient,direct,sunTint]=dark?[0x09142d,0x354772,0x475274,0x95adff,0x7874ae,.83,.62,0xbdcfff]:evening?[0x4f6593,0xfba065,0xffd1b1,0xe5d7dc,0xf1bbb0,1.27,2.44,0xffaf68]:[0x08599d,0xafd3e8,0xf8f9fc,0xbadbf6,0xffe8cf,1.4,3.09,0xffefdd]
  if(overcast&&!dark){top=[0,0x799db8,0x526e89,0xa0b7bf][weather];bottom=wet?0xafbec5:0xdce6e9;cloud=wet?0x95a8bc:0xebeff3;ambient=wet?1.42:1.84;direct=wet?.23:.62}
  state.light.value.set(bottom);uniforms.sky.value.set(top);uniforms.horizon.value.set(bottom);uniforms.cloud.value.set(cloud)
  uniforms.density.value=[.205,.404,.573,.46][weather];uniforms.night.value=+dark
  sunPos.set(-73,evening?24:71,53);uniforms.dir.value.copy(sunPos).normalize()
  world.fog.color.set(bottom);world.fog.density=[.00335,.0068,.0135,.034][weather]
  skyLight.color.set(hemi);skyLight.groundColor.set(earth);skyLight.intensity=ambient
  sun.intensity=direct;sun.color.set(sunTint)
  glass.emissiveIntensity=dark?.094:evening?.074:.005;lit.emissiveIntensity=dark?2.9:evening?1.25:.17
  tube.emissiveIntensity=dark?3.4:.48;bluefloor.opacity=dark?.35:.019;glowMat.opacity=dark?.73:evening?.37:0
  for(let o of lights)o.visible=evening||dark
  for(let lamp of washes){lamp.visible=evening||dark;lamp.intensity=dark?68:22}
  pools.opacity=dark?.36:evening?.11:0
  for(let o of [asphalt,paving,grass]){o.color.set(0xffffff);o.roughness=wet&&o!==grass?.31:.92}
  rain.visible=wet;previous.setScalar(999)
 }
 function update(t,dt,player,mode){
  let {x,z,yaw}=player
  const sheltered=(rx,rz)=>(rx>73.5&&rx<82&&Math.abs(rz+88)<15)||(Math.abs(rx-103)<2.4&&Math.abs(rz-69.9)<2.7)||(Math.abs(rx-95)<2.4&&Math.abs(rz+48)<2.9)||(Math.abs(rx-28)<3.11&&rz>-39&&rz<76)||(Math.abs(rx)<41&&rz<-53&&rz>-65)||(Math.abs(rx)<6.8&&rz<-49&&rz>-53)||(Math.abs(rx+7)<4.7&&rz>100&&rz<108)
  state.cover=sheltered(x,z)
  runoff.visible=rain.visible=splashes.visible=flood.visible=wet
  const pulse=(t+3.72)%21.5
  bolt.intensity=wet?Math.max(0,1.1-Math.abs(pulse-5.4)*8)+Math.max(0,.57-Math.abs(pulse-5.67)*8):0
  sky.position.copy(camera.position);sky.position.x*=-1;uniforms.time.value=t
  if(previous.distanceToSquared(camera.position)>144||t-lastShadow>.095){
   let pos=V(x,0,z);sun.position.copy(pos).add(sunPos);sun.target.position.copy(pos)
   previous.copy(camera.position);renderer.shadowMap.needsUpdate=true;lastShadow=t
  }
  headlights.visible=mode>0&&(dark||wet)
  if(headlights.visible){headlights.position.set(x-Math.sin(yaw)*1.2,1,z-Math.cos(yaw)*1.2)
   headlights.target.position.set(x-Math.sin(yaw)*8,0,z-Math.cos(yaw)*8);headlights.intensity=mode===2?135:57}
  if(wet){
   gleams.forEach((g,i)=>{g.position.z=55.5-((i*17.67+t*(2.6+.4*Math.sin(i)))%111)})
   rain.position.set(0,Math.max(0,camera.position.y-19),0)
   const originX=-camera.position.x,originZ=camera.position.z
   for(let i=0;i<hits.length;i++){
    let [x0,z0,phase]=hits[i],age=(t*2.26+phase)%1
    let px=x0+Math.round((originX-x0)/28)*28,pz=z0+Math.round((originZ-z0)/28)*28
    const size=sheltered(px,pz)||age>.81?.00001:.014+age*.115
    dummy.position.set(px,.065,pz);dummy.rotation.x=-PI*.5;dummy.scale.set(size,size,size)
    dummy.updateMatrix();splashes.setMatrixAt(i,dummy.matrix)
   }
   splashes.instanceMatrix.needsUpdate=true
   for(let i=0;i<drops.length;i+=6){drops[i]-=dt*(2.1+.86*Math.cos(t*.94));drops[i]+=38*Math.round((originX-drops[i])/38);drops[i+2]+=38*Math.round((originZ-drops[i+2])/38)
    drops[i+1]=(drops[i+1]+27-(13+4*Math.sin(i))*dt)%27;const covered=sheltered(drops[i]+rain.position.x,drops[i+2]+rain.position.z)
    drops[i+3]=drops[i]+(covered?0:.043+.014*Math.cos(t*.94));drops[i+4]=drops[i+1]+(covered?0:.26+.11*Math.sin(i));drops[i+5]=drops[i+2]+(covered?0:.012)}
   geo.attributes.position.needsUpdate=true
  }
  birds.forEach(({p,w},i)=>{
   p.visible=!wet&&!dark;let u=t*.091+i*.144;p.position.set(-19+Math.sin(u)*40,23+Math.sin(i*7)*2.3+Math.cos(u*3)*3,-47-19*Math.sin(u*.54+i*.71))
   p.rotation.y=Math.sin(u);w[0].rotation.z=.48*Math.sin(t*4+i);w[1].rotation.z=-w[0].rotation.z
  })
 }
 return {set,update}
}
