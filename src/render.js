import {T,world,city,asphalt,paving,footway,grass} from './art.js'
import {state} from './surfaces.js'

// One linear colour buffer with depth for contact shading, then the film response.
export function rendererPasses(renderer,camera){
 if(!renderer.isWebGLRenderer)return {draw:()=>renderer.render(world,camera),resize(){}}
 const compact=innerWidth<820, quadScene=new T.Scene(),quadCamera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const useHDR=renderer.extensions.has('EXT_color_buffer_float')
 const type=useHDR?T.HalfFloatType:T.UnsignedByteType
 const main=new T.WebGLRenderTarget(1,1,{type,samples:0,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
 const mirror=new T.WebGLRenderTarget(2,2,{type,depthBuffer:true}),other=new T.PerspectiveCamera()
 state.mirror.value=mirror.texture
 const U={uColor:{value:main.texture},uDepth:{value:main.depthTexture},texel:{value:new T.Vector2},zNear:{value:camera.near},zFar:{value:camera.far},dark:state.night,evening:state.dusk,wet:state.rain}
 const finish=new T.ShaderMaterial({
 uniforms:U,depthTest:false,depthWrite:false,vertexShader:`
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 vUv;uniform sampler2D uColor,uDepth;
 uniform float zNear,zFar,dark,evening,wet;uniform vec2 texel;
 float viewDepth(vec2 a){
  float z=texture2D(uDepth,a).x;
  return zNear*zFar/(zFar-(zFar-zNear)*z);
 }
 float hash(vec2 p){return fract(52.982*(fract(.06711056*p.x+.00583715*p.y)));}
 float occlusion(vec2 a,float center,float span){
  float delta=(center-viewDepth(a))/span;
  return smoothstep(.07,.58,delta)*(1.-smoothstep(.8,3.,abs(delta)));
 }
 float luma(vec3 c){return dot(c,vec3(.25,.62,.13));}
 void main(){
  vec3 col=texture2D(uColor,vUv).rgb;
  float rand=hash(gl_FragCoord.xy);
  float center=viewDepth(vUv);
  vec2 pixel=texel;
  vec3 up=texture2D(uColor,vUv+vec2(0.,pixel.y)).rgb,rt=texture2D(uColor,vUv+vec2(pixel.x,0.)).rgb;
  vec3 dn=texture2D(uColor,vUv-vec2(0.,pixel.y)).rgb,lt=texture2D(uColor,vUv-vec2(pixel.x,0.)).rgb;
  vec2 dir=vec2(luma(dn)-luma(up),luma(rt)-luma(lt));
  float sharp=length(dir);
  dir=dir/(sharp+.001)*pixel*.59;
  vec3 aa=.5*(texture2D(uColor,vUv+dir).rgb+texture2D(uColor,vUv-dir).rgb);
  col=mix(col,aa,.73*smoothstep(.034,.26,sharp));
  if(center<115.){
   float span=clamp(.025*center,.08,.95);
   float radius=clamp(.52/(texel.y*center),3.,24.);
   float ao=0.;float angle=rand*3.14159;
   vec2 axis=vec2(sin(angle),cos(angle));
   for(int i=0;i<6;i++){
    vec2 r=axis*texel*radius*(.09+float(i)*.173);
    float a=occlusion(vUv+r,center,span),b=occlusion(vUv-r,center,span);
    ao+=a+b;
    axis=mat2(-.737,.676,-.676,-.737)*axis;
   }
   col*=1.-min(.37,ao*.061);
  }
  vec3 flare=vec3(0.);
  vec2 k=vec2(1.,0.);
  for(int i=0;i<10;i++){
   k=mat2(-.737,.676,-.676,-.737)*k;
   vec3 bright=texture2D(uColor,vUv+k*texel*(1.1+float(i)*1.38)).rgb;
   flare+=max(vec3(0.),bright-.78)/(1.+float(i)*.44);
  }
  col+=min(vec3(.38),flare)*(.075+.26*dark+.14*evening);
  // Grade: white balance, filmic curve, then split toning in perceptual space.
  float day=(1.-dark)*(1.-evening);
  vec3 balance=mix(mix(vec3(1.03,1.,.955),vec3(1.06,.985,.93),evening),vec3(.97,.985,1.03),dark);
  balance=mix(balance,mix(vec3(.985,1.,1.005),vec3(.95,.985,1.04),dark),wet);
  col*=balance*(.96+.36*dark+.06*evening+.1*wet);
  col=max(vec3(0.),col);
  vec3 film=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14),soft=col/(1.+col*.62);
  col=mix(soft,film,.72);
  // Foliage and lawn lean olive, the way they do under a hazy sun.
  float lush=max(0.,col.g-max(col.r,col.b));
  col+=lush*vec3(.3,-.1,.02);
  vec3 c=sqrt(clamp(col,0.,1.));
  float l=luma(c);
  c=mix(c,c*c*(3.-2.*c),.2+.06*day);
  c+=(1.-l)*(1.-l)*mix(vec3(-.008,.002,.014),vec3(-.004,.002,.006),wet)+l*l*mix(vec3(.014,.006,-.014),vec3(.004,.004,.004),max(wet,dark));
  c=mix(vec3(l),c,mix(1.08,.92,wet));
  c*=1.-.34*dot(vUv-.5,vUv-.5);
  col=c*c;
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(rand-.5)*.006;
 }`})
 const q=new T.Mesh(new T.PlaneGeometry(2,2),finish);q.frustumCulled=false;quadScene.add(q)
 let size=new T.Vector2(),last=-1,eye=new T.Vector3(999,999,999)
 function resize(){
  renderer.getDrawingBufferSize(size)
  main.setSize(size.x,size.y);U.texel.value.set(1/size.x,1/size.y)
  mirror.setSize(Math.max(4,Math.floor(size.x*.43)),Math.max(4,Math.floor(size.y*.43)))
  last=-1
 }
 resize()
 function draw(){
  const t=state.t.value
  if(state.rain.value>.001&&(last<0||eye.distanceToSquared(camera.position)>2.25||t-last>(compact?.085:.04))){
   eye.copy(camera.position);other.copy(camera)
   other.position.y=.07-camera.position.y
   other.rotation.set(-camera.rotation.x,camera.rotation.y,0,'YXZ')
   other.updateMatrixWorld()
   state.reflectMatrix.value.multiplyMatrices(other.projectionMatrix,other.matrixWorldInverse)
   const hide=city.children.filter(o=>[grass,paving,footway,asphalt].includes(o.material)||o.material.transparent)
   const drops=world.children.filter(o=>o.userData.weather&&o.visible)
   for(let o of [...hide,...drops])o.visible=false
   renderer.setRenderTarget(mirror);renderer.render(world,other)
   for(let o of [...hide,...drops])o.visible=true
   state.hasReflection.value=1;last=t
  }
  renderer.setRenderTarget(main);renderer.render(world,camera)
  renderer.setRenderTarget(null);renderer.render(quadScene,quadCamera)
 }
 return {draw,resize}
}
