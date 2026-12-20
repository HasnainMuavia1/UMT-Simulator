import {T,world,city,asphalt,paving,footway,grass} from './art.js'
import {state} from './surfaces.js'

// One linear colour buffer with depth for contact shading, a soft glow from the
// brightest lights, then sharpening and the film response.
export function rendererPasses(renderer,camera){
 if(!renderer.isWebGLRenderer)return {draw:()=>renderer.render(world,camera),resize(){}}
 const compact=innerWidth<820, quadScene=new T.Scene(),quadCamera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const useHDR=renderer.extensions.has('EXT_color_buffer_float')
 const type=useHDR?T.HalfFloatType:T.UnsignedByteType
 // Multisampling smooths the edges of buildings, poles and wires, where the
 // screen-space filter alone left stair steps.
 const msaa=()=>state.performance||compact?0:Math.min(4,renderer.capabilities.maxSamples||0)
 const main=new T.WebGLRenderTarget(1,1,{type,samples:msaa(),depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
 const mirror=new T.WebGLRenderTarget(2,2,{type,depthBuffer:true}),other=new T.PerspectiveCamera()
 const soft={type,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter}
 const glowA=new T.WebGLRenderTarget(2,2,soft),glowB=new T.WebGLRenderTarget(2,2,soft),haloA=new T.WebGLRenderTarget(2,2,soft),haloB=new T.WebGLRenderTarget(2,2,soft)
 state.mirror.value=mirror.texture
 const vertexShader=`
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`
 // Bright pass: four filtered taps cover the 4x4 block under each glow pixel.
 const bright=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader,
  uniforms:{src:{value:main.texture},texel:{value:new T.Vector2},threshold:{value:1}},
  fragmentShader:`varying vec2 vUv;uniform sampler2D src;uniform vec2 texel;uniform float threshold;
  vec3 tap(vec2 o){vec3 c=min(texture2D(src,vUv+o*texel).rgb,vec3(24.));float l=max(dot(c,vec3(.2126,.7152,.0722)),1e-4);
   return c*smoothstep(0.,threshold,l-threshold)/(1.+l*.06);}
  void main(){gl_FragColor=vec4(.25*(tap(vec2(-1.,-1.))+tap(vec2(1.,-1.))+tap(vec2(-1.,1.))+tap(vec2(1.,1.))),1.);}`})
 // Nine-tap Gaussian in five filtered fetches.
 const blur=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader,
  uniforms:{src:{value:null},dirStep:{value:new T.Vector2}},
  fragmentShader:`varying vec2 vUv;uniform sampler2D src;uniform vec2 dirStep;
  void main(){
   vec3 c=texture2D(src,vUv).rgb*.227;
   c+=(texture2D(src,vUv+dirStep*1.385).rgb+texture2D(src,vUv-dirStep*1.385).rgb)*.316;
   c+=(texture2D(src,vUv+dirStep*3.231).rgb+texture2D(src,vUv-dirStep*3.231).rgb)*.0703;
   gl_FragColor=vec4(c,1.);
  }`})
 const U={outbreak:{value:0},fear:{value:0},time:state.t,uColor:{value:main.texture},uDepth:{value:main.depthTexture},uGlow:{value:glowA.texture},uHalo:{value:haloA.texture},glow:{value:0},sharpen:{value:.32},aaMix:{value:.73},texel:{value:new T.Vector2},zNear:{value:camera.near},zFar:{value:camera.far},dark:state.night,evening:state.dusk,wet:state.rain,overcast:state.grey}
 const finish=new T.ShaderMaterial({
 uniforms:U,depthTest:false,depthWrite:false,vertexShader,
 fragmentShader:`
 varying vec2 vUv;uniform sampler2D uColor,uDepth,uGlow,uHalo;
 uniform float zNear,zFar,dark,evening,wet,overcast,outbreak,glow,sharpen,aaMix,fear,time;uniform vec2 texel;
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
  vec2 lens=(vUv-.5)*dot(vUv-.5,vUv-.5)*(.012+.02*fear)*outbreak;
  // Game Mode: a cheap lens splits colour at the edges, harder when hurt.
  if(outbreak>.5){col.r=texture2D(uColor,vUv+lens).r;col.b=texture2D(uColor,vUv-lens).b;}
  float center=viewDepth(vUv);
  vec2 pixel=texel;
  vec3 up=texture2D(uColor,vUv+vec2(0.,pixel.y)).rgb,rt=texture2D(uColor,vUv+vec2(pixel.x,0.)).rgb;
  vec3 dn=texture2D(uColor,vUv-vec2(0.,pixel.y)).rgb,lt=texture2D(uColor,vUv-vec2(pixel.x,0.)).rgb;
  vec2 dir=vec2(luma(dn)-luma(up),luma(rt)-luma(lt));
  float sharp=length(dir);
  dir=dir/(sharp+.001)*pixel*.59;
  vec3 aa=.5*(texture2D(uColor,vUv+dir).rgb+texture2D(uColor,vUv-dir).rgb);
  float edge=smoothstep(.034,.26,sharp);
  // Luma-only sharpening on texture detail, held back on hard edges and capped to avoid halos.
  float lc=luma(col),ln=.25*(luma(up)+luma(dn)+luma(lt)+luma(rt));
  float detail=clamp(sharpen*(1.-edge)*(lc-ln)/max(ln,.03),-.22,.22);
  col*=1.+detail;
  col=mix(col,aa,aaMix*edge);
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
   col*=1.-min(.37,ao*.061)*(1.-.35*dark);
  }
  // Glow: a tight core and a wide halo around lamps, lit windows, wet glints and the sun.
  vec3 bloom=texture2D(uGlow,vUv).rgb*.55+texture2D(uHalo,vUv).rgb*.45;
  col+=bloom*glow*mix(vec3(1.),vec3(1.05,.98,.9),dark);
  // Grade: white balance, filmic curve, then split toning in perceptual space.
  float day=(1.-dark)*(1.-evening);
  vec3 balance=mix(mix(vec3(1.025,1.,.965),vec3(1.07,.99,.91),evening),vec3(.96,.98,1.04),dark);
  balance=mix(balance,mix(vec3(.985,1.,1.008),vec3(.95,.985,1.04),dark),wet);
  col*=balance*(.98+.14*dark+.04*evening+.1*wet);
  col=max(vec3(0.),col);
  vec3 film=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14),softer=col/(1.+col*.62);
  col=mix(softer,film,.72);
  // Foliage and lawn lean olive, the way they do under a hazy sun.
  float lush=max(0.,col.g-max(col.r,col.b));
  col+=lush*vec3(.26,-.08,.02)*(1.-dark);
  vec3 c=sqrt(clamp(col,0.,1.));
  float l=luma(c);
  // Contrast: a gentle S-curve, a touch firmer on clear days.
  c=mix(c,c*c*(3.-2.*c),.22+.1*day*(1.-overcast)+.06*evening);
  // Vibrance: lift muted colours more than vivid ones so skin, brick and signs stay natural.
  float chroma=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
  float vib=mix(.2,.06,wet)*(1.-dark)+.08*evening;
  c=mix(vec3(l),c,1.+vib*(1.-smoothstep(.05,.45,chroma)));
  // Split toning: cool shadows and warm highlights by day, violet shade and amber light at sunset.
  vec3 shadowTint=mix(mix(vec3(-.01,.002,.016),vec3(-.004,-.006,.026),evening),vec3(-.006,.002,.006),wet);
  vec3 lightTint=mix(mix(vec3(.016,.007,-.016),vec3(.034,.008,-.032),evening),vec3(.004),max(wet,dark));
  c+=(1.-l)*(1.-l)*shadowTint+l*l*lightTint;
  c=mix(vec3(l),c,mix(1.06,.92,wet));
  // Night: dim areas fall to a moonlit blue while lamplight keeps its warmth.
  float dim=1.-smoothstep(.06,.42,l);
  c=mix(c,vec3(l)*vec3(.72,.86,1.12),dark*dim*.6);
  c+=dark*vec3(.004,.007,.016)*(1.-l);
  c*=1.-(.3+.14*dark)*dot(vUv-.5,vUv-.5);
  if(outbreak>.5){
   // Sickly green shade, rust-coloured light, crushed blacks and heavy grain.
   vec3 cool=mix(vec3(.72,.97,.9),vec3(1.1,.97,.84),smoothstep(.38,.92,l));
   c=mix(vec3(l),c,.74-.2*fear)*cool;
   c=max(vec3(0.),(c-mix(.075,.018,dark))*mix(1.07,1.32,dark));
   float rim2=dot(vUv-.5,vUv-.5);
   c*=1.-(.52+.3*fear)*rim2;
   // Heartbeat: the frame darkens and reddens at the edges in a double pulse.
   float beat=pow(max(0.,sin(time*7.8)),12.)+.6*pow(max(0.,sin(time*7.8-.9)),12.);
   c=mix(c,vec3(.22,.0,.0),clamp(fear*(.35+.45*beat)*smoothstep(.06,.32,rim2),0.,.85));
   // A failing exposure flicker and grain that thickens in the dark.
   c*=1.-.035*step(.93,hash(vec2(floor(time*14.),3.)));
   c+=(rand-.5)*(.03+.03*(1.-l));
  }
  col=max(c,vec3(0.))*max(c,vec3(0.));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(rand-.5)*.006;
 }`})
 const q=new T.Mesh(new T.PlaneGeometry(2,2),finish);q.frustumCulled=false;quadScene.add(q)
 const pass=(material,target)=>{q.material=material;renderer.setRenderTarget(target);renderer.render(quadScene,quadCamera)}
 let size=new T.Vector2(),last=-1,eye=new T.Vector3(999,999,999)
 function resize(){
  renderer.getDrawingBufferSize(size)
  const samples=msaa()
  if(main.samples!==samples){main.dispose();main.samples=samples}
  main.setSize(size.x,size.y);U.texel.value.set(1/size.x,1/size.y)
  U.aaMix.value=samples?.4:.73
  mirror.setSize(Math.max(4,Math.floor(size.x*.43)),Math.max(4,Math.floor(size.y*.43)))
  const qw=Math.max(2,size.x>>2),qh=Math.max(2,size.y>>2)
  glowA.setSize(qw,qh);glowB.setSize(qw,qh);haloA.setSize(Math.max(2,qw>>1),Math.max(2,qh>>1));haloB.setSize(Math.max(2,qw>>1),Math.max(2,qh>>1))
  bright.uniforms.texel.value.set(1/size.x,1/size.y)
  last=-1
 }
 resize()
 function glowPasses(){
  const dark=state.night.value,dusk=state.dusk.value,wet=state.rain.value
  // At night only lamps, windows and their reflections pass; by day just the sun and hot glints.
  const threshold=dark?.62:dusk?1.25:wet?1.4:2.1
  U.glow.value=state.outbreak.value?.5:dark?1.15:dusk?.6:.32
  bright.uniforms.threshold.value=useHDR?threshold:Math.min(.82,threshold)
  pass(bright,glowA)
  const w=glowA.width,h=glowA.height
  blur.uniforms.src.value=glowA.texture;blur.uniforms.dirStep.value.set(1/w,0);pass(blur,glowB)
  blur.uniforms.src.value=glowB.texture;blur.uniforms.dirStep.value.set(0,1/h);pass(blur,glowA)
  blur.uniforms.src.value=glowA.texture;blur.uniforms.dirStep.value.set(2/haloA.width,0);pass(blur,haloB)
  blur.uniforms.src.value=haloB.texture;blur.uniforms.dirStep.value.set(0,2/haloA.height);pass(blur,haloA)
  q.material=finish
 }
 function draw(){
  U.outbreak.value=world.userData.outbreak?1:0
  U.fear.value+=((world.userData.outbreak?world.userData.fear||0:0)-U.fear.value)*.12
  const t=state.t.value
  if(!state.performance&&state.rain.value>.001&&(last<0||eye.distanceToSquared(camera.position)>2.25||t-last>(compact?.085:.04))){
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
  // The performance setting keeps the sharpening but skips the glow passes.
  if(state.performance){U.glow.value=0;U.sharpen.value=.2}
  else{glowPasses();U.sharpen.value=.32}
  pass(finish,null)
 }
 return {draw,resize}
}
