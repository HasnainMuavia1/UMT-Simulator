import {masjidFloor} from './world.js'
import {state} from './surfaces.js'
import {monsoon,wake,rider} from './monsoon.js'
import {T,V,world,PI,group,box,mesh,matte,lit,glass,glowMat,pools,lights,grass,paving,footway,asphalt,random} from './art.js'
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
 const uniforms={grey:state.grey,wind:state.wind,time:state.t,sky:{value:C(0x2487d9)},horizon:{value:C(0xfff6d6)},cloud:{value:C(0xffffff)},density:{value:.5},night:{value:0},storm:state.rain,flash:{value:0},dir:{value:V(0,0,0)}}
 const sky=mesh(world,new T.SphereGeometry(530,32,18),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,
 vertexShader:`varying vec3 v;
 void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 v;uniform vec3 sky,horizon,cloud,dir;uniform float time,density,night,grey,wind,storm,flash;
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
  if(storm>.5){
   // A low, unbroken deck: dark bellies rolling over a paler horizon.
   float roll=fb(uv*.42+flow*.5-time*.006),belly=smoothstep(.28,.82,roll*.75+f*.3);
   vec3 deck=mix(horizon*.4,horizon*.88,belly);
   col=mix(horizon,deck,smoothstep(.015,.4,y));
   col+=flash*horizon*(.35+1.5*belly*belly);
  }
  float star=step(.9988,hash(floor(r.xz/(y+.09)*355.)))*night*smoothstep(.04,.44,y);
  gl_FragColor=vec4(col+star*(1.-c)*.65,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}))
 sky.frustumCulled=false;sky.castShadow=false;sky.renderOrder=-100
 world.fog=new T.FogExp2(0xdef1ff,.0048)
 const bolt=new T.HemisphereLight(0xbdcdff,0xa2b2ba,0);world.add(bolt)
 const showers=renderer.software?null:monsoon(renderer,camera)
 let headlights=new T.SpotLight(0xffebb0,132,24,.67,.65,1.45);world.add(headlights,headlights.target)
 const washes=[[-5,4,-45],[5,4,-45],[-7,4.31,101.6],[-74,6,136],[79,3.78,96.2],[-43.8,2.68,147.7]].map(v=>{
  const light=new T.PointLight(0xffc787,0,19,1.65)
  light.position.set(...v);world.add(light);return light
 })
 const hall=new T.PointLight(0xffefd4,48,22,1.6)
 hall.position.set(-7,4.2+masjidFloor,133);world.add(hall)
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
 box(runoff,matte(0x6d6650,{roughness:.17}),-3.04,0,0,.97,.013,112).castShadow=false
 const gleams=Array.from({length:44},(_,i)=>{
  const glint=box(runoff,0xb3b3a4,-3.04+.37*Math.sin(i*4.6),.014,0,.023,.005,.25+.19*Math.sin(i))
  glint.castShadow=false
  return glint
 })
 // Monsoon fills the Greens. The sheet sits inside the kerb and grades from a silty shore to a deep basin.
 const floodGeo=new T.BufferGeometry()
 {
  const south=-38.85,north=71.5,east=23.3,rows=26,cols=30,edge=z=>-98+(74-z)*.212+.85,pos=[],idx=[],stride=cols+1
  for(let j=0;j<=rows;j++){
   const z=south+(north-south)*j/rows,x0=edge(z)
   for(let i=0;i<=cols;i++)pos.push(x0+(east-x0)*i/cols,.2,z)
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
  uniforms:{time:state.t,night:state.night,dusk:state.dusk,uLight:state.light,mirrorSurface:state.mirror,reflectMatrix:state.reflectMatrix,hasReflection:state.hasReflection,wake:{value:wake},rider:{value:rider}},
  vertexShader:`uniform float time;varying vec3 vW;varying vec2 vL;
   void main(){
    float swell=sin(position.x*.085+time*.42)+sin(position.z*.055-time*.26)+.45*sin((position.x+position.z)*.04+time*.18);
    vec3 p=position;p.y+=.007*swell;vL=position.xz;
    vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
   }`,
  fragmentShader:`uniform float time,night,dusk,hasReflection;uniform vec3 uLight;uniform sampler2D mirrorSurface;uniform mat4 reflectMatrix;uniform vec4 wake[12],rider;
   varying vec3 vW;varying vec2 vL;
   float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);}
   float swell(vec2 p){return .62*sin(dot(p,vec2(.045,.018))+time*.33)+.38*sin(dot(p,vec2(-.03,.05))-time*.24)+.22*sin(dot(p,vec2(.09,-.04))+time*.51);}
   // Slope of the expanding ring left by one raindrop per cell and beat.
   vec2 rings(vec2 p,float tm){
    vec2 cell=floor(p);float s=hash(cell),beat=tm+s*9.,n=floor(beat),age=fract(beat);
    vec2 q=fract(p)-.3-.4*vec2(hash(cell+n*1.7),hash(cell.yx+n*2.3+5.));
    float d=length(q),front=d-age*.3;
    return q/(d+.02)*sin(front*62.)*exp(-front*front*420.)*(1.-age)*(1.-age);
   }
   void main(){
    float lx=vL.x,lz=vL.y,west=-98.+(74.-lz)*.212+.85;
    float shore=min(min(lx-west,23.3-lx),min(lz+38.85,71.5-lz));
    float heart=length((vL-vec2(-36.,16.))/vec2(58.,46.));
    float depth=smoothstep(1.02,.18,heart);
    float silt=noise(vL*.045)+.45*noise(vL*.11+3.);
    float e=.9,h=swell(vL);
    vec2 slope=(vec2(swell(vL+vec2(e,0.))-h,swell(vL+vec2(0.,e))-h)/e)*.55;
    float away=distance(cameraPosition,vW),near=1.-smoothstep(6.,24.,away);
    vec2 pelt=rings(vL*1.7,time*1.5)+rings(vL*2.6+7.3,time*1.8)+.8*rings(vL*4.1+2.1,time*2.1);
    // Beyond the reach of single rings the rain reads as a fine, shivering stipple.
    vec2 stipple=vec2(noise(vL*7.+time*vec2(3.1,-2.3)),noise(vL*7.+31.-time*vec2(2.6,3.3)))-.5;
    slope+=pelt*.8*near+stipple*(.05+.05*(1.-near));
    for(int i=0;i<12;i++){
     vec2 to=vL-wake[i].xy;float age=time-wake[i].z;
     if(age<0.||age>4.5)continue;
     float d=length(to),front=d-.15-age*.95;
     slope+=to/(d+.05)*sin(front*9.)*exp(-front*front*5.-age*1.05)*wake[i].w*.9;
    }
    vec3 N=normalize(vec3(slope.x,1.,-slope.y));
    vec3 eye=normalize(cameraPosition-vW);
    float fres=pow(1.-clamp(dot(N,eye),0.,1.),3.2);
    vec3 shoal=vec3(.27,.235,.135),canal=vec3(.205,.18,.112),basin=vec3(.135,.122,.082);
    vec3 body=mix(shoal,mix(canal,basin,smoothstep(.2,.72,depth)),smoothstep(.05,.55,depth));
    body=mix(body,body*vec3(1.12,.98,.78),silt*.22);
    body*=.92+.08*h+clamp(dot(slope,vec2(.5,.8))*.9,-.2,.34);
    // The water's own colour is unlit, so at night it must fall with the light or it glows.
    body*=mix(vec3(1.),vec3(.12,.15,.21),night);
    body=mix(body,body*vec3(1.12,.7,.42),dusk*.4);
    vec4 rc=reflectMatrix*vec4(vW+vec3(slope.x,0.,-slope.y)*.9,1.);
    vec2 ruv=rc.xy/max(.01,rc.w)*.5+.5;
    float rim=smoothstep(0.,.08,min(min(ruv.x,ruv.y),min(1.-ruv.x,1.-ruv.y)));
    vec3 sky=uLight*.82;
    vec3 refl=mix(sky,texture2D(mirrorSurface,clamp(ruv,.004,.996)).rgb,rim*hasReflection);
    body=mix(body,refl,clamp(.07+fres*(.62+.2*depth),0.,.86));
    float glint=pow(clamp(dot(N,normalize(eye+vec3(-.08,.92,.12))),0.,1.),80.);
    body+=vec3(.78,.84,.8)*glint*fres*.22;
    // Broken foam and a soft contact shadow where the wheels or legs enter the water.
    vec2 rel=vL-rider.xy;float along=abs(rel.x*sin(rider.z)+rel.y*cos(rider.z)),across=rel.x*cos(rider.z)-rel.y*sin(rider.z);
    float hull=length(vec2(across,max(0.,along-rider.w)));
    float foam=(1.-smoothstep(.07,.3,hull))*smoothstep(.35,.75,noise(vL*13.-time*1.4)+.25*noise(vL*31.));
    body*=1.-.35*(1.-smoothstep(.1,.75,hull));
    body=mix(body,uLight*.95,foam*.62);
    float alpha=smoothstep(0.,.35,shore)*mix(.8,.96,smoothstep(0.,.4,depth));
    gl_FragColor=vec4(body,alpha);
    #include <colorspace_fragment>
   }`
 }))
 flood.userData.weather=true;flood.visible=false;flood.castShadow=flood.receiveShadow=false;flood.renderOrder=3;flood.frustumCulled=false;world.add(flood)
 let dark=false,wet=false,sunPos=V(),previous=V(999,999,999),lastShadow=0
 function set(clock,weather){
  dark=clock===2;wet=weather===2;const evening=clock===1,overcast=weather>0
  state.night.value=+dark;state.grey.value=+overcast;state.dusk.value=+evening;state.rain.value=+wet;state.flood.value=+(wet&&!renderer.software);state.wind.value=[.3,.59,1.24,.12][weather]
  let [top,bottom,cloud,hemi,earth,ambient,direct,sunTint]=dark?[0x050b1a,0x26304a,0x363d52,0x8ea3cf,0x6f6a80,.58,.55,0xb4c6ee]:evening?[0x5c82a8,0xf7bd8a,0xffc793,0xc6c2d2,0xe0ab86,1.3,3.3,0xffa860]:[0x2f74b5,0xd3dcdb,0xfffaf2,0xb4d2f0,0xd8b48c,1.12,3.75,0xffe3bd]
  if(overcast&&!dark){top=[0,0x799db8,0x526e89,0xa0b7bf][weather];bottom=wet?0x9ca7aa:0xdce6e9;cloud=wet?0x8b969c:0xebeff3;ambient=wet?1.3:1.84;direct=wet?.23:.62}
  state.light.value.set(bottom);uniforms.sky.value.set(top);uniforms.horizon.value.set(bottom);uniforms.cloud.value.set(cloud)
  uniforms.density.value=[.205,.404,.573,.46][weather];uniforms.night.value=+dark
  sunPos.set(-73,evening?24:71,53);uniforms.dir.value.copy(sunPos).normalize()
  world.fog.color.set(bottom);world.fog.density=[.00335,.0068,.0135,.034][weather]
  skyLight.color.set(hemi);skyLight.groundColor.set(earth);skyLight.intensity=ambient
  sun.intensity=direct;sun.color.set(sunTint)
  glass.emissiveIntensity=dark?.094:evening?.074:.005;lit.emissiveIntensity=dark?2.9:evening?1.25:.17
  tube.emissiveIntensity=dark?3.4:.48;bluefloor.opacity=dark?.35:.019;glowMat.opacity=dark?.73:evening?.37:0
  for(let o of lights)o.visible=evening||dark
  for(const lamp of washes){
   lamp.visible=evening||dark||lamp.position.x===79||lamp.position.x===-7
   lamp.userData.watts=lamp.intensity=lamp.position.x===79?(dark?27:13):lamp.position.x===-7?(dark?24:12):(dark?68:22)*(lamp.position.x===-43.8?.15:1)
   lamp.color.set(0xffc787)
  }
  pools.opacity=dark?.5:evening?.14:0
  for(let o of [asphalt,paving,footway,grass]){o.color.set(0xffffff);o.roughness=wet&&o!==grass?.31:.92}
  previous.setScalar(999)
 }
 function update(t,dt,player,mode){
  let {x,z,yaw}=player
  if(state.outbreak.value){
   for(const [i,lamp] of washes.entries()){
    if(lamp.position.x===-7)continue
    const power=Math.sin(t*1.75+i*11)>.58&&Math.sin(t*16+i*3.1)>.12
    lamp.intensity=lamp.userData.watts*(power?.036:.61+.19*Math.sin(t*4.7+i))
    lamp.color.set(i%3===0?0xff3918:0xffb776)
   }
   for(const [i,l] of lights.entries())l.visible=(dark||state.dusk.value===1)&&(Math.abs(l.position.x+7)<5&&l.position.z===100||i%3!==1&&(Math.sin(t*1.3+i*3)<.6||Math.sin(t*13+i)>.31))
   pools.opacity=dark?.105:.02
   tube.emissiveIntensity=dark?(Math.sin(t*1.7)>.65&&Math.cos(t*17)<0?.08:1.34):.22
  }
  const sheltered=(rx,rz)=>(rx>73.5&&rx<82&&Math.abs(rz+88)<15)||(Math.abs(rx-103)<2.4&&Math.abs(rz-69.9)<2.7)||(Math.abs(rx-95)<2.4&&Math.abs(rz+48)<2.9)||(Math.abs(rx-28)<3.11&&rz>-39&&rz<76)||(Math.abs(rx)<41&&rz<-53&&rz>-65)||(Math.abs(rx)<6.8&&rz<-49&&rz>-53)||(Math.abs(rx+7)<5.1&&rz>100&&rz<111)||(Math.abs(rx+7)>8.43&&Math.abs(rx+7)<19.5&&rz>=111&&rz<126)||(Math.abs(rx+7)<19.5&&rz>125.6&&rz<140)
  state.cover=sheltered(x,z)
  runoff.visible=flood.visible=wet
  showers?.update(t,dt,player,mode,wet,state.cover)
  const pulse=(t+3.72)%21.5
  bolt.intensity=wet?Math.max(0,1.1-Math.abs(pulse-5.4)*8)+Math.max(0,.57-Math.abs(pulse-5.67)*8):0
  uniforms.flash.value=bolt.intensity
  sky.position.copy(camera.position);sky.position.x*=-1;uniforms.time.value=t
  if(previous.distanceToSquared(camera.position)>144||t-lastShadow>.095){
   let pos=V(x,0,z);sun.position.copy(pos).add(sunPos);sun.target.position.copy(pos)
   previous.copy(camera.position);renderer.shadowMap.needsUpdate=true;lastShadow=t
  }
  headlights.visible=mode>0&&(dark||wet)
  if(headlights.visible){const nose=mode===2?2.45:1.2;headlights.position.set(x-Math.sin(yaw)*nose,mode===2?.75:1,z-Math.cos(yaw)*nose)
   headlights.target.position.set(x-Math.sin(yaw)*(nose+6.8),0,z-Math.cos(yaw)*(nose+6.8));headlights.intensity=mode===2?74:40}
  if(wet){
   gleams.forEach((g,i)=>{g.position.z=55.5-((i*17.67+t*(2.6+.4*Math.sin(i)))%111)})
  }
  birds.forEach(({p,w},i)=>{
   p.visible=!wet&&!dark;let u=t*.091+i*.144;p.position.set(-19+Math.sin(u)*40,23+Math.sin(i*7)*2.3+Math.cos(u*3)*3,-47-19*Math.sin(u*.54+i*.71))
   p.rotation.y=Math.sin(u);w[0].rotation.z=.48*Math.sin(t*4+i);w[1].rotation.z=-w[0].rotation.z
  })
 }
 return {set,update}
}
