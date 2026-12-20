import {T,world} from './art.js'
import {state} from './surfaces.js'
import {flooding} from './world.js'
// Rain is drawn on the GPU around the camera: near streaks, distant curtains and
// ground splashes. Only tyre spray and the wake trail are tracked on the CPU.
const noise=`
 float h1(float n){return fract(sin(n*91.345)*47453.5453);}
 float h2(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}`
// Plan-space footprints of the covered walks, matching the sheltered test in air.js.
const roof=`
 bool roofed(vec2 p){
  return abs(p.x-28.)<4.1&&p.y>-39.&&p.y<76.
   ||abs(p.x)<41.&&p.y<-53.&&p.y>-65.
   ||p.x>73.5&&p.x<82.&&abs(p.y+88.)<15.
   ||abs(p.x-103.)<2.4&&abs(p.y-69.9)<2.7
   ||abs(p.x-95.)<2.4&&abs(p.y+48.)<2.9
   ||abs(p.x)<6.8&&p.y<-49.&&p.y>-53.
   ||abs(p.x+7.)<5.1&&p.y>100.&&p.y<111.
   ||abs(p.x+7.)>8.43&&abs(p.x+7.)<19.5&&p.y>=111.&&p.y<126.
   ||abs(p.x+7.)<19.5&&p.y>125.6&&p.y<140.;
 }`
export const wake=Array.from({length:12},()=>new T.Vector4(0,0,-99,0))
// Plan position, heading and half length of whatever is wading.
export const rider=new T.Vector4(999,999,0,.1)
export function monsoon(renderer,camera){
 const compact=innerWidth<820,parts=[]
 const gust={value:new T.Vector2()},drift={value:new T.Vector2()},pixel={value:.001}
 const shared={time:state.t,night:state.night,uLight:state.light,gust,drift,pixel}
 function quads(count,vertexShader,fragmentShader){
  const g=new T.InstancedBufferGeometry(),seeds=new Float32Array(count*4)
  g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,2,1,3])
  for(let i=0;i<seeds.length;i++)seeds[i]=Math.random()
  g.setAttribute('seed',new T.InstancedBufferAttribute(seeds,4));g.instanceCount=count
  return add(new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:shared,vertexShader,fragmentShader})))
 }
 function add(m){m.frustumCulled=false;m.castShadow=m.receiveShadow=false;m.userData.weather=true;m.visible=false;m.renderOrder=6;world.add(m);parts.push(m);return m}
 // Falling drops, stretched by a short exposure and leaning with the gusts.
 quads(compact?5200:15000,`
  attribute vec4 seed;uniform float time,pixel;uniform vec2 gust,drift;varying vec3 drop;${roof}
  void main(){
   float span=seed.w<.4?11.:34.,tall=seed.w<.4?9.:19.,k=fract(seed.w*17.3);
   float speed=7.4+2.9*k;
   vec3 p;
   p.xz=mod(seed.xz*span+drift*(.8+.4*k)-cameraPosition.xz+span*.5,span)-span*.5+cameraPosition.xz;
   p.y=mod(seed.y*tall-time*speed-cameraPosition.y+tall*.42,tall)-tall*.42+cameraPosition.y;
   vec3 dir=normalize(vec3(gust.x,-speed,gust.y)),eye=p-cameraPosition;
   float d=length(eye);
   if(p.y<.05||roofed(vec2(-p.x,p.z))&&p.y<4.2){gl_Position=vec4(2.,2.,2.,1.);drop=vec3(0.);return;}
   float fine=.0021+.0016*k,w=max(fine,d*pixel*.62);
   vec3 side=normalize(cross(dir,eye));
   float len=speed*(.022+.014*k);
   drop=vec3(position.xy,min(1.,fine/w*2.1)*smoothstep(.35,1.5,d)*(1.-smoothstep(span*.36,span*.5,length(eye.xz)))*(.35+.65*fract(k*5.7)));
   gl_Position=projectionMatrix*viewMatrix*vec4(p+side*position.x*w-dir*position.y*len,1.);
  }`,`
  uniform vec3 uLight;uniform float night;varying vec3 drop;
  void main(){
   float a=(1.-abs(drop.x))*smoothstep(0.,.16,drop.y)*(1.-smoothstep(.45,1.,drop.y))*drop.z;
   gl_FragColor=vec4(mix(uLight,vec3(1.),.42)*(1.-.45*night),a*(.62-.2*night));
  }`)
 // Crowns thrown up where drops land. Every cycle picks a new spot.
 quads(compact?520:1500,`
  attribute vec4 seed;uniform float time;varying vec3 crown;varying float pick;${noise}${roof}
  void main(){
   float span=seed.w<.5?9.:22.,beat=time*(2.5+seed.z*1.3)+seed.y*40.,n=floor(beat),age=fract(beat);
   vec2 spot=vec2(h2(vec2(seed.x*311.,n)),h2(vec2(n+3.7,seed.y*277.)))*span;
   vec2 p=mod(spot-cameraPosition.xz+span*.5,span)-span*.5+cameraPosition.xz;
   float d=distance(p,cameraPosition.xz);
   if(roofed(vec2(-p.x,p.y))||d>span*.5){gl_Position=vec4(2.,2.,2.,1.);crown=vec3(0.);pick=0.;return;}
   float size=.028+.05*seed.z;
   vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
   crown=vec3(position.xy,age);pick=(seed.x+n)*(1.);
   gl_Position=projectionMatrix*viewMatrix*vec4(vec3(p.x,-p.x>-98.+(74.-p.y)*.212+.85&&p.x>-23.3&&p.y>-38.85&&p.y<71.5?.205:.075,p.y)+right*position.x*size+vec3(0.,position.y*size*1.5,0.),1.);
  }`,`
  uniform vec3 uLight;uniform float night;varying vec3 crown;varying float pick;${noise}
  void main(){
   float a=0.,t=crown.z;
   for(int i=0;i<5;i++){
    float f=float(i),r=h1(pick+f*2.3);
    vec2 q=vec2((f-2.)*.42*t+(r-.5)*.2,(1.3+1.4*r)*t*(1.-t)*1.15);
    vec2 e=(crown.xy-q)*vec2(1.,.8);a+=exp(-dot(e,e)*(110.+90.*r));
   }
   a+=.8*exp(-crown.x*crown.x*5.-crown.y*26.)*(1.-smoothstep(0.,.35,t));
   gl_FragColor=vec4(mix(uLight,vec3(1.),.5)*(1.-.5*night),min(1.,a)*(1.-t)*.6);
  }`)
 // Sheets of heavier rain crossing the middle distance.
 for(const [radius,rows,strength] of [[15,9,.16],[29,6,.2],[54,3.6,.26]]){
  const cells=Math.round(radius*6.283*(radius<20?13:radius<40?8:5))
  const m=new T.Mesh(new T.CylinderGeometry(1,1,1,48,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...shared,radius:{value:radius},cells:{value:cells},rows:{value:rows},strength:{value:strength}},
   vertexShader:`uniform float radius;varying vec3 w;
    void main(){w=vec3(position.x*radius,position.y*34.+12.,position.z*radius);gl_Position=projectionMatrix*viewMatrix*vec4(w.x+cameraPosition.x,w.y,w.z+cameraPosition.z,1.);}`,
   fragmentShader:`uniform float time,radius,cells,rows,strength,night;uniform vec2 gust;uniform vec3 uLight;varying vec3 w;${noise}
    float lane(vec2 p){
     vec2 c=floor(p),f=fract(p);float x0=mod(c.x,cells),x1=mod(c.x+1.,cells);f=f*f*(3.-2.*f);
     return mix(mix(h2(vec2(x0,c.y)),h2(vec2(x1,c.y)),f.x),mix(h2(vec2(x0,c.y+1.)),h2(vec2(x1,c.y+1.)),f.x),f.y);
    }
    float broad(vec2 p){
     vec2 c=floor(p),f=fract(p);float x0=mod(c.x,12.),x1=mod(c.x+1.,12.);f=f*f*(3.-2.*f);
     return mix(mix(h2(vec2(x0,c.y)),h2(vec2(x1,c.y)),f.x),mix(h2(vec2(x0,c.y+1.)),h2(vec2(x1,c.y+1.)),f.x),f.y);
    }
    void main(){
     float turn=atan(w.z,w.x)/6.28318+.5,lean=dot(normalize(vec2(-w.z,w.x)),gust)*.11;
     float u=turn+lean*w.y/(6.283*radius);
     float s=lane(vec2(u*cells,w.y*rows*.13+time*rows*1.15));
     float veil=broad(vec2(turn*12.+time*.22,w.y*.06+time*.35));
     float a=(smoothstep(.5,.98,s)*.85+.22)*(.3+1.1*veil*veil);
     a*=strength*(1.-smoothstep(17.,28.,w.y));
     gl_FragColor=vec4(mix(uLight,vec3(1.),.2)*(1.-.4*night),a);
    }`}))
  add(m);m.renderOrder=5
 }
 // Water lifted off the tyres.
 const count=compact?110:240,drops=Array.from({length:count},()=>({life:0,x:0,y:-9,z:0,u:0,v:0,w:0})),spots=new Float32Array(count*3).fill(-9)
 const sprayGeo=new T.BufferGeometry();sprayGeo.setAttribute('position',new T.BufferAttribute(spots,3))
 const spray=add(new T.Points(sprayGeo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...shared,tall:{value:800}},
  vertexShader:`uniform float tall;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=position.y<0.?0.:clamp(.034*tall/-v.z,1.,14.);}`,
  fragmentShader:`uniform vec3 uLight;uniform float night;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(uLight,vec3(1.),.35)*(1.-.5*night),(1.-smoothstep(.1,1.,d))*.42);}`})))
 let next=0,owed=0,mark=0,slot=0
 const size=new T.Vector2()
 return {update(t,dt,player,mode,wet,sheltered){
  for(const p of parts)p.visible=wet
  if(!wet)return
  const g=1+.5*Math.sin(t*.43)+.32*Math.sin(t*1.13+1.2)
  gust.value.set(1.9*g,.75*Math.sin(t*.31)*g);drift.value.addScaledVector(gust.value,dt)
  renderer.getDrawingBufferSize(size);pixel.value=2*Math.tan(camera.fov*Math.PI/360)/size.y;spray.material.uniforms.tall.value=size.y
  rider.set(player.yaw===undefined?999:player.x,player.z,player.yaw||0,mode===1?.8:.14)
  const v=player.velocity||0,speed=Math.abs(v),way=Math.sign(v),sx=Math.sin(player.yaw),sz=Math.cos(player.yaw),grounded=player.yaw!==undefined&&!sheltered
  if(grounded&&speed>1.1){
   owed=Math.min(30,owed+dt*speed*[2.5,9,20][mode])
   for(;owed>=1;owed--){
    const d=drops[next=(next+1)%count],side=mode===2?(Math.random()<.5?-.9:.9):(Math.random()-.5)*.09,back=(mode===2?1.5:mode===1?.75:.1)*way
    d.life=.3+Math.random()*.35;d.x=player.x+sx*back+sz*side;d.z=player.z+sz*back-sx*side;d.y=.08+Math.random()*.1
    const kick=speed*(.1+Math.random()*.28)*way,out=(Math.random()-.5)*(mode===2?1.9:.7)
    d.u=sx*kick+sz*out;d.w=sz*kick-sx*out;d.v=.5+Math.random()*Math.min(2.6,speed*.3)
   }
  }
  drops.forEach((d,i)=>{
   if(d.life>0){d.life-=dt;d.v-=9.8*dt;d.x+=d.u*dt;d.y+=d.v*dt;d.z+=d.w*dt}
   spots[i*3]=d.x;spots[i*3+1]=d.life>0&&d.y>.03?d.y:-9;spots[i*3+2]=d.z
  })
  sprayGeo.attributes.position.needsUpdate=true
  if(flooding(player.x,player.z)>0&&grounded&&t-mark>(speed>.4?.26:1.6)){mark=t;wake[slot=(slot+1)%wake.length].set(player.x,player.z,t,speed>.4?Math.min(1,.45+speed*.09):.14)}
 }}
}
