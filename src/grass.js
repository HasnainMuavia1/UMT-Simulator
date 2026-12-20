import {T,world,random} from './art.js'
import {state} from './surfaces.js'
// Individual tapered blades in world-aligned patches. Each cell is stable while
// the sampling window advances with the camera. The outer ring fades into scans.
export function blades(){
 const g=new T.InstancedBufferGeometry(),n=innerWidth<780?40000:112000
 g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.31,.64,0,.31,.64,0,0,1,0],3))
 g.setIndex([0,1,2,2,1,3,2,3,4]);g.instanceCount=n
 let v=new Float32Array(4*n)
 for(let i=0;i<v.length;i+=4){v[i]=random();v[i+1]=random();v[i+2]=random();v[i+3]=random()}
 g.setAttribute('seed',new T.InstancedBufferAttribute(v,4))
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:state.t,wind:state.wind,night:state.night,rain:state.rain,grey:state.grey,dusk:state.dusk},
 vertexShader:`
 attribute vec4 seed;
 uniform float time,wind,night,rain,grey,dusk;
 varying vec3 blade;
 void main(){
  float sideLength=seed.w>.39?14.:30.;
  vec2 cell=seed.xy*sideLength-sideLength*.5;
  cell+=floor((cameraPosition.xz-cell)/sideLength+.5)*sideLength;
  vec2 p=vec2(-cell.x,cell.y);
  bool greens=(p.y<72.&&p.y>-39.&&p.x<22.&&p.x>-98.+(74.-p.y)*.212);
  bool strip=(p.x>-11.4&&p.x<9.45&&abs(p.y-26.)<1.59);
  bool lawnSide=p.x>-96.&&p.x< -39.&&p.y>86.5&&p.y<133.&&abs(p.y-90.)>1.9&&abs(p.y-126.)>1.9&&abs(p.x+74.)>2.42&&abs(p.x+48.)>1.63;
  bool field=(greens&&!(abs(p.x)<5.15&&p.y< -36.32))||lawnSide;
  float distance2=length(cell-cameraPosition.xz);
  if(!field||strip||distance2>15.92){gl_Position=vec4(2.,2.,2.,1.);blade=vec3(0.);return;}
  float growth=.5+.23*sin(cell.x*.61+sin(cell.y))+.21*cos(cell.y*.67+cos(.57*cell.x));
  float rnd=fract(seed.w*6.17);
  float h=(.036+rnd*.057)*(.41+.74*smoothstep(.07,.58,growth))*(1.-smoothstep(.31,.49,distance2/sideLength));
  float bank=min(min(p.x-(-98.+(74.-p.y)*.212),22.-p.x),min(p.y+39.,72.-p.y));
  if(greens)h*=(1.-rain)*(.23+.62*smoothstep(.32,.75,growth));
  float a=seed.z*6.28;
  float bend=position.y*position.y;
  vec2 offset=vec2(sin(a),cos(a))*(position.x*(.009+.011*rnd)+h*bend*.43);
  offset.x+=wind*bend*h*(.47+.39*sin(time*2.66+cell.x*.68+sin(cell.y)));
  vec3 pos=vec3(cell.x+offset.x,h*position.y-.0009,cell.y+offset.y);
  blade=mix(vec3(.083,.146,.022),vec3(.223,.32,.048),rnd);
  blade=mix(vec3(.223,.191,.063),blade,smoothstep(.23,.72,growth));
  blade*=(.57+.67*position.y)*(1.-night*.907)*(1.-.39*grey)*(1.-rain*.34);
  blade=mix(blade,blade*vec3(1.56,.79,.91),.68);
  blade*=mix(vec3(1.),vec3(.66,.43,.28),dusk);
  blade=mix(blade,vec3(.125,.176,.038)*(1.-night*.91)*(1.-.46*grey),smoothstep(4.9,13.,distance2)*.75);
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,fragmentShader:`varying vec3 blade;void main(){gl_FragColor=vec4(blade,1.);}`})
 let m=new T.Mesh(g,mat);m.scale.x=-1;m.frustumCulled=false;world.add(m)
 return m
}
