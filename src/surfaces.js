import * as T from 'three'
// All texture files are local and inlined by the distribution build.
import asphaltScan from './scans/asphalt.jpg'
import aggregate from './scans/normal.jpg'
import dryScan from './scans/dry.jpg'
import lawnScan from './scans/lawn.jpg'

export const state={
 t:{value:0},rain:{value:0},night:{value:0},dusk:{value:0},grey:{value:0},
 wind:{value:.28},light:{value:new T.Color(0xd3e8fc)},mirror:{value:null},reflectMatrix:{value:new T.Matrix4()},
 hasReflection:{value:0}
}
function load(url,normal=false){
 if(typeof Image==='undefined')return null
 const tex=new T.TextureLoader().load(url)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8
 if(!normal)tex.colorSpace=T.SRGBColorSpace
 return tex
}
const turf=load(lawnScan),dust=load(dryScan),street=load(asphaltScan),grit=load(aggregate,true)
const common=`
varying vec3 vCampus;
uniform float campusTime,uRain,uNight,uDusk,uGrey;
uniform vec3 uLight;
float h21(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise21(vec2 p){
 vec2 k=floor(p),t=fract(p);t=t*t*(3.-2.*t);
 return mix(mix(h21(k),h21(k+vec2(1,0)),t.x),mix(h21(k+vec2(0,1)),h21(k+1.),t.x),t.y);
}
float terrain(vec2 p){return .58*noise21(p)+.27*noise21(p*2.31+1.7)+.15*noise21(p*6.72);}
`
function hook(shader,extra=''){
 Object.assign(shader.uniforms,{campusTime:state.t,uRain:state.rain,uNight:state.night,uDusk:state.dusk,uGrey:state.grey,uLight:state.light})
 shader.vertexShader='varying vec3 vCampus;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  vCampus=(modelMatrix*vec4(transformed,1.)).xyz;`)
 shader.fragmentShader=common+extra+'\n'+shader.fragmentShader
}
const roadFrag=`
uniform sampler2D mirrorSurface,roughScan;
uniform mat4 reflectMatrix;
uniform float hasReflection;
vec2 ring(vec2 p,float tm){
 vec2 cell=floor(p);float s=h21(cell);
 vec2 q=fract(p)-.25-.5*vec2(s,h21(cell+3.2));
 float age=fract(tm+s*16.);
 float dr=length(q)-age*.34;
 return q/(length(q)+.01)*cos(142.*dr)*exp(-abs(dr)*42.)*(1.-age);
}`
const wetSpec=`
 if(uRain>.001){
  vec2 streetUV=vCampus.xz;
  float waterLevel=smoothstep(.34,.58,terrain(streetUV*.45)+.18*noise21(streetUV*3.)-.065);
  vec2 waves=ring(streetUV*1.31,campusTime*1.66)+ring(streetUV*2.17+6.2,campusTime*1.92);
  vec4 rc=reflectMatrix*vec4(vCampus.x,.035,vCampus.z,1.);
  vec2 ruv=rc.xy/max(.01,rc.w)*.5+.5;
  vec2 bump=texture2D(roughScan,streetUV*.28).rg-.5;
  vec2 drift=vec2(noise21(streetUV*8.+campusTime*.71),noise21(streetUV*5.-campusTime*.56))-.5;
  ruv+=waves*.016+(drift*.022+bump*.066)*mix(1.,.25,waterLevel);
  float edge=smoothstep(.0,.08,min(min(ruv.x,ruv.y),min(1.-ruv.x,1.-ruv.y)));
  vec3 refl=mix(uLight*.48,texture2D(mirrorSurface,clamp(ruv,.005,.995)).rgb,edge*hasReflection);
  float grazing=1.-clamp(normalize(cameraPosition-vCampus).y,0.,1.);
  float sheen=.06+.32*waterLevel+.37*pow(grazing,4.);
  float covered=max((1.-smoothstep(2.2,3.,abs(vCampus.x+28.)))*step(-39.,vCampus.z)*step(vCampus.z,76.),(1.-smoothstep(39.,41.,abs(vCampus.x)))*step(-65.,vCampus.z)*step(vCampus.z,-53.));
  outgoingLight=mix(outgoingLight*.69,refl,uRain*sheen*(1.-.82*covered));
  outgoingLight+=uRain*(.04+waterLevel*.25)*length(waves)*uLight;
 }
`
export function surface(m,kind){
 if(kind==='grass'&&turf)m.map=turf
 if(kind==='road'&&street){
  m.map=street;m.normalMap=grit;m.normalScale=new T.Vector2(.53,.53)
 }
 m.onBeforeCompile=shader=>{
  hook(shader,kind==='grass'?'uniform sampler2D parched;':roadFrag)
  const code=kind==='grass'?`
   vec2 lawn=vCampus.xz;
   vec2 uvA=lawn*.356;
   vec2 uvB=mat2(.8,-.6,.6,.8)*lawn*.289;
   float growth=terrain(lawn*.096+26.4);
   float mottled=.69*growth+.31*noise21(lawn*.58);
   float worn=1.-smoothstep(.18,.49,mottled);
   vec3 green=mix(texture2D(map,uvA).rgb,texture2D(map,uvB).rgb,smoothstep(.25,.73,growth));
   vec3 thin=texture2D(parched,lawn*.331+.12).rgb;
   green*=vec3(.43,.91,.61);
   thin=thin*vec3(2.54,3.28,4.1)+vec3(.024,.022,.014);
   diffuseColor.rgb*=mix(green,thin,worn*.73)*(.76+.47*growth)*(.92+.17*noise21(lawn*17.));
   diffuseColor.rgb*=mix(vec3(1.),vec3(.58,.76,.69),uRain);
  `:kind==='road'?`
   vec2 p0=vCampus.xz;
   vec3 raw=texture2D(map,p0*.212).rgb*vec3(3.83,5.12,6.1);
   float value=dot(raw,vec3(.3,.57,.13));
   float patina=terrain(.32*p0);
   float repairs=smoothstep(.55,.565,terrain(.26*p0+.17*patina));
   float joint=smoothstep(.029,.002,abs(fract(p0.x*.224+.011*noise21(p0*3.))-.5));
   float groove=1.-smoothstep(.002,.015,abs(terrain(p0*.79+5.)-.36));
   diffuseColor.rgb*=mix(vec3(value),raw,.45)*(.68+patina*.54+repairs*.12)
         *(1.-.22*joint-.35*groove);
  `:`
   vec2 p0=vCampus.xz;vec2 uv=p0*vec2(2.6,4.7);
   uv.x+=step(1.,mod(floor(uv.y),2.))*.5;
   vec2 tile=min(fract(uv),1.-fract(uv))/max(fwidth(uv),vec2(.001));
   float grout=1.-smoothstep(.1,1.3,min(tile.x,tile.y));
   vec3 tileCol=texture2D(map,p0*.26).rgb;
   diffuseColor.rgb*=mix(vec3(.49,.437,.354),tileCol,.28)*(.83+.13*h21(floor(uv))+.13*terrain(p0*.59))*(1.-grout*.23);
  `
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',code.replace('smoothstep(.029,.002,','1.-smoothstep(.002,.029,'))
  if(kind==='grass'){shader.uniforms.parched={value:dust||m.map}}
  else{
   Object.assign(shader.uniforms,{mirrorSurface:state.mirror,roughScan:{value:grit||m.map},reflectMatrix:state.reflectMatrix,hasReflection:state.hasReflection})
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',wetSpec+'\n#include <opaque_fragment>')
  }
  if(kind==='road'&&m.normalMap)shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vNormalMapUv=(modelMatrix*vec4(transformed,1.)).xz*.212;')
 }
 m.customProgramCacheKey=()=>kind+'-v2'
 return m
}
export function stone(m){
 m.onBeforeCompile=shader=>{
  hook(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 uvStone=vec2(vCampus.x+vCampus.z,vCampus.y);
   float limestone=smoothstep(.34,.62,diffuseColor.r)*step(.56,diffuseColor.g/(diffuseColor.r+.001));
   float blockEdge=abs(fract(uvStone.y*1.28)-.5);
   float hazy=1.-smoothstep(.0,.012+fwidth(uvStone.y),blockEdge);
   float fine=noise21(uvStone*68.)*.118+terrain(uvStone*.46)*.183;
   float streak=terrain(uvStone*vec2(8.,.54)+.1*noise21(uvStone*17.));
   float falloff=1.-smoothstep(.05,2.13,vCampus.y);
   diffuseColor.rgb*=mix(1.,.896+fine-.09*hazy-.20*falloff-(.06+.15*uRain)*streak,limestone);
  `)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 posXZ=vec2(-vCampus.x,vCampus.z);
   float shelter=smoothstep(-52.,-57.,vCampus.z)*smoothstep(-67.,-63.,vCampus.z)*(1.-smoothstep(39.,42.,abs(vCampus.x)))*(1.-smoothstep(4.3,9.,vCampus.y));
   outgoingLight*=1.-.45*shelter;
   float fromRoof=41.7-vCampus.y;
   float facade=(1.-smoothstep(17.,19.,abs(posXZ.x-37.)))*(1.-smoothstep(18.,20.,abs(posXZ.y-121.)));
   float wash=exp(-max(0.,fromRoof)*.52)*step(0.,fromRoof)*(.75+.23*sin((posXZ.x+posXZ.y)*2.42));
   outgoingLight+=facade*wash*(uNight+.35*uDusk)*vec3(1.36,.68,.26);
   #include <opaque_fragment>
  `.replace('smoothstep(-52.,-57.,vCampus.z)','(1.-smoothstep(-57.,-52.,vCampus.z))'))
 }
 m.customProgramCacheKey=()=>'stone-v2'
 return m
}
export function windowGlass(m,bright){
 m.onBeforeCompile=shader=>{
  hook(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 worldN=inverseTransformDirection(normal,viewMatrix);
   vec3 eye=normalize(cameraPosition-vCampus),ray=reflect(-eye,worldN);
   float env=smoothstep(-.24,.31,ray.y+.043*noise21(ray.xz*41.));
   float canopy=noise21(ray.xz*18.+ray.y*5.)*.27+.10*noise21(ray.xz*94.);
   float glint=smoothstep(.045,.25,ray.y+.065-canopy);
   vec3 reflection=mix(vec3(.028,.054,.049)*(.5+canopy),uLight*vec3(.59,.85,.95),glint);
   reflection+=.05*uLight*terrain(ray.xz*24.+ray.y*8.);
   vec2 grid=vec2(vCampus.x+vCampus.z,vCampus.y);
   float shadeBlind=step(.52,h21(floor(grid/vec2(2.47,3.33))));
   float blind=shadeBlind*smoothstep(.45,.49,fract(grid.y*.3))*(.66+.34*sin(grid.y*57.));
   vec2 win=vec2(vCampus.x+vCampus.z,vCampus.y);
   float room=h21(floor(win/vec2(3.4,3.6)));
   float stripe=1.-.17*step(.56,fract(win.y*6.42));
   float fresnel=pow(1.-clamp(abs(dot(eye,worldN)),0.,1.),3.);
   outgoingLight=outgoingLight*vec3(.37,.57,.54)+reflection*(.15+.53*fresnel)+.036*blind*vec3(1.,.9,.7);
   outgoingLight+=step(.45,room)*stripe*(uNight+uDusk*.4)*vec3(.81,.44,.17)*`+(bright?'1.1':'.56')+`;
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>bright?'window':'shadowglass'
 return m
}
