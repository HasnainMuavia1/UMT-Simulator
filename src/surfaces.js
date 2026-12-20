import {fractures} from './decay.js'
import * as T from 'three'
// All texture files are local and inlined by the distribution build.
import asphaltScan from './scans/asphalt.jpg'
import aggregate from './scans/normal.jpg'
import dryScan from './scans/dry.jpg'
import lawnScan from './scans/lawn.jpg'

export const state={
 outbreak:{value:0},t:{value:0},rain:{value:0},night:{value:0},dusk:{value:0},grey:{value:0},
 wind:{value:.28},light:{value:new T.Color(0xd3e8fc)},mirror:{value:null},reflectMatrix:{value:new T.Matrix4()},
 hasReflection:{value:0},flood:{value:0}
}
let pending=0,settle=null
// Resolves when the ground scans are ready, so the first view never shows untextured black roads.
export const texturesReady=new Promise(done=>{settle=()=>{if(pending===0)done()}})
function load(url,normal=false){
 if(typeof Image==='undefined')return null
 const tex=new T.TextureLoader().load(url,()=>{pending--;settle()},undefined,()=>{pending--;settle()});pending++
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=16
 if(!normal)tex.colorSpace=T.SRGBColorSpace
 return tex
}
const turf=load(lawnScan),dust=load(dryScan),street=load(asphaltScan),grit=load(aggregate,true)
const common=`
varying vec3 vCampus;
uniform float uOutbreak,campusTime,uRain,uNight,uDusk,uGrey;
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
 Object.assign(shader.uniforms,{uOutbreak:state.outbreak,campusTime:state.t,uRain:state.rain,uNight:state.night,uDusk:state.dusk,uGrey:state.grey,uLight:state.light})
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
   float field=(1.-smoothstep(47.,64.,abs(lawn.x-34.)))*(1.-smoothstep(47.,60.,abs(lawn.y-14.)));
   float wear=field*(.35+.16*uOutbreak+.58*smoothstep(.37,.78,terrain(lawn*.13+noise21(lawn*.43)*.28)));
   thin=mix(thin,vec3(.28,.189,.093)*(.46+terrain(lawn*4.)),.43);
   diffuseColor.rgb*=mix(green,thin,clamp(worn*.64+wear,0.,1.))*(.76+.47*growth)*(.92+.17*noise21(lawn*17.));
   diffuseColor.rgb*=mix(vec3(1.),vec3(.58,.76,.69),uRain);
  `:kind==='road'?`
   vec2 p0=vCampus.xz;
   vec3 raw=texture2D(map,p0*.212).rgb*vec3(3.83,5.12,6.1);
   raw=mix(raw,vec3(.105,.102,.097),smoothstep(.13,.24,dot(raw,vec3(.3,.57,.13)))*.88);
   float value=dot(raw,vec3(.3,.57,.13));
   float patina=terrain(.32*p0);
   float repairs=smoothstep(.55,.565,terrain(.26*p0+.17*patina));
   float joint=smoothstep(.029,.002,abs(fract(p0.x*.224+.011*noise21(p0*3.))-.5));
   float groove=1.-smoothstep(.002,.015,abs(terrain(p0*.79+5.)-.36));
   diffuseColor.rgb*=mix(vec3(value),raw,.45)*(.68+patina*.54+repairs*.12)
         *(1.-.16*joint-.09*groove);
  `:`
   // Interlocking concrete pavers: running bond, worn edges, odd replacements and grime.
   vec2 p0=vCampus.xz;vec2 uv=p0*${kind==='walk'?'vec2(4.6,9.2)':'vec2(2.5,5.)'};
   uv.x+=step(1.,mod(floor(uv.y),2.))*.5;
   vec2 cellId=floor(uv),inBrick=min(fract(uv),1.-fract(uv)),px=fwidth(p0)*${kind==='walk'?'vec2(4.6,9.2)':'vec2(2.5,5.)'};
   float seen=1.-smoothstep(.18,.75,max(px.x,px.y));
   vec2 gap=smoothstep(vec2(0.),vec2(.035,.07)+px,inBrick);
   float grout=(1.-gap.x*gap.y)*seen;
   float bevel=(smoothstep(.02,.12,fract(uv.y))-smoothstep(.88,.98,fract(uv.y)))*seen;
   float lot=h21(cellId+3.1),tone=h21(cellId);
   float grime=terrain(p0*.43+9.),spots=smoothstep(.62,.8,noise21(p0*2.7+terrain(p0)*2.));
   vec3 ash=vec3(.43,.415,.385),clay=vec3(.43,.215,.15),sandy=vec3(.50,.45,.365);
   vec3 brick=${kind==='walk'?'mix(ash,clay,step(.71,lot)*.82)':'mix(sandy,ash,smoothstep(.25,.75,lot)*.7)'};
   brick*=mix(.95,.8+.36*tone,max(seen,.25));
   brick*=.9+.16*noise21(p0*61.)*seen+.08*bevel;
   brick*=mix(1.12,.72,smoothstep(.3,.72,grime))*(1.-.16*spots);
   brick=mix(brick,brick*vec3(.8,.92,.7),smoothstep(.55,.78,terrain(p0*.21+40.))*.5);
   diffuseColor.rgb=mix(brick,vec3(.13,.12,.1),grout*.72);
  `
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',code.replace('smoothstep(.029,.002,','1.-smoothstep(.002,.029,'))
  if(kind==='grass'){shader.uniforms.parched={value:dust||m.map}}
  else{
   Object.assign(shader.uniforms,{mirrorSurface:state.mirror,roughScan:{value:grit||m.map},reflectMatrix:state.reflectMatrix,hasReflection:state.hasReflection})
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',wetSpec+'\n#include <opaque_fragment>')
  }
  if(kind==='road'&&m.normalMap)shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vNormalMapUv=(modelMatrix*vec4(transformed,1.)).xz*.212;')
 }
 m.customProgramCacheKey=()=>kind+'-v3'
 return m
}
let cracks
export function stone(m){
 m.onBeforeCompile=shader=>{
  hook(shader,'uniform sampler2D fractures;')
  shader.uniforms.fractures={value:cracks??=fractures()}
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 uvStone=vec2(vCampus.x+vCampus.z,vCampus.y);
   float limestone=smoothstep(.34,.62,diffuseColor.r)*step(.56,diffuseColor.g/(diffuseColor.r+.001));
   float blockEdge=abs(fract(uvStone.y*1.28)-.5);
   float hazy=1.-smoothstep(.0,.012+fwidth(uvStone.y),blockEdge);
   float fine=noise21(uvStone*68.)*.118+terrain(uvStone*.46)*.183;
   float streak=terrain(uvStone*vec2(8.,.54)+.1*noise21(uvStone*17.));
   float falloff=1.-smoothstep(.05,2.13,vCampus.y);
   float grime=terrain(uvStone*vec2(.42,.186)+4.7);
   float soot=smoothstep(.44,.79,grime+.19*streak);
   diffuseColor.rgb*=1.-limestone*(.065*grime+.085*falloff*streak);
   if(uOutbreak>.5&&!(abs(vCampus.x-7.)<20.3&&vCampus.z>99.7&&vCampus.z<140.5)){
    float smoke=soot*(.31+.44*streak)*smoothstep(.14,2.,vCampus.y);
    vec2 face=vec2(vCampus.x+vCampus.z*.981,vCampus.y);
    vec2 cut=face/13.8+.018*vec2(grime,soot);
    vec3 relief=texture2D(fractures,cut).rgb;
    float split=1.-smoothstep(.23,.87,relief.r);
    float masonry=limestone*smoothstep(.15,1.1,vCampus.y);
    float chips=smoothstep(.64,.82,terrain(face*1.8)+.13*streak)*soot;
    vec3 plaster=mix(diffuseColor.rgb,vec3(.19,.138,.112)*(.55+streak),chips*masonry);
    diffuseColor.rgb=plaster*(1.-smoke)*mix(vec3(1.),relief*relief*1.16,masonry);
    diffuseColor.rgb*=1.-.57*split*masonry;
    // Shell holes punched through the walls: black inside, a pale chipped lip, soot streaking up.
    float shell=terrain(face*.21+vec2(7.,3.))+.1*relief.r;
    float breach=smoothstep(.745,.76,shell)*masonry*step(1.4,vCampus.y);
    float lip=(smoothstep(.7,.745,shell)-smoothstep(.745,.76,shell))*masonry;
    float scorch=smoothstep(.6,.74,terrain(vec2(face.x*.21+7.,face.y*.05+3.)))*masonry*smoothstep(1.,4.,vCampus.y);
    diffuseColor.rgb*=1.-.62*scorch*(.55+.45*streak);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.56,.5),lip*.55);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.01,.009),breach);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.71,.55,.48),falloff*soot);
   }
   diffuseColor.rgb*=mix(1.,.896+fine-.09*hazy-.20*falloff-(.06+.15*uRain)*streak,limestone)*(1.-uRain*(.13+.2*streak));
  `)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 posXZ=vec2(-vCampus.x,vCampus.z);
   float shelter=smoothstep(-52.,-57.,vCampus.z)*smoothstep(-67.,-63.,vCampus.z)*(1.-smoothstep(39.,42.,abs(vCampus.x)))*(1.-smoothstep(4.3,9.,vCampus.y));
   outgoingLight*=1.-.45*shelter;
   float fromRoof=41.7-vCampus.y;
   float facade=(1.-smoothstep(17.,19.,abs(posXZ.x+5.5)))*(1.-smoothstep(13.,15.,abs(posXZ.y-162.)));
   float wash=exp(-max(0.,fromRoof)*.52)*step(0.,fromRoof)*(.75+.23*sin((posXZ.x+posXZ.y)*2.42));
   outgoingLight+=facade*wash*(uNight+.35*uDusk)*vec3(1.36,.68,.26);
   #include <opaque_fragment>
  `.replace('smoothstep(-52.,-57.,vCampus.z)','(1.-smoothstep(-57.,-52.,vCampus.z))'))
 }
 m.customProgramCacheKey=()=>'stone-v3'
 return m
}
export function failingLights(m){
 m.onBeforeCompile=shader=>{
  hook(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   if(uOutbreak>.5){
    float bank=h21(floor((vCampus.xz+vec2(1.,2.))/vec2(5.64,4.)));
    float power=step(.53,bank);
    float drop=step(.67,sin(campusTime*1.9+bank*43.))*step(.32,sin(campusTime*16.+bank*53.));
    outgoingLight=mix(outgoingLight*.035,outgoingLight*vec3(1.,.46,.23),power*(1.-drop));
   }
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>'fluorescents'
}
export function windowGlass(m,bright){
 m.onBeforeCompile=shader=>{
  hook(shader,'uniform sampler2D damage;')
  shader.uniforms.damage={value:cracks??=fractures()}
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
   float flicker=.72+.14*sin(campusTime*8.+room*70.)+.14*sin(campusTime*17.3+win.x);
   float heat=uOutbreak*step(.77,room)*smoothstep(2.,5.,vCampus.y)*stripe*flicker;
   outgoingLight+=heat*vec3(5.1,.61,.065);
   if(uOutbreak>.5&&room<.77)outgoingLight*=.3;
   float fresnel=pow(1.-clamp(abs(dot(eye,worldN)),0.,1.),3.);
   outgoingLight=outgoingLight*vec3(.37,.57,.54)+reflection*(.15+.53*fresnel)+.036*blind*vec3(1.,.9,.7);
   outgoingLight+=(1.-.81*uOutbreak)*step(.45,room)*stripe*(uNight+uDusk*.4)*vec3(.81,.44,.17)*`+(bright?'1.1':'.56')+`;
   // SAI's blue curtain wall reflects the opposite solar roof and tree line.
   if(vCampus.z>98.5&&vCampus.z<101.56&&abs(vCampus.x+79.)<6.32&&vCampus.y>5.35){
    float roof=8.23+.15*sin(vCampus.x*1.7)+.21*noise21(grid*4.);
    float leaf=terrain(grid*1.4)+.17*noise21(grid*13.);
    float horizon=smoothstep(roof-.18,roof+.12,vCampus.y+1.85*(leaf-.5));
    vec3 cool=mix(vec3(.047,.067,.065)*(.42+.8*leaf),vec3(.201,.27,.298),horizon);
    cool*=.6+.45*smoothstep(5.4,16.,vCampus.y);
    cool*=1.-.28*step(.93,fract((vCampus.y-.84)/3.69));
    outgoingLight=mix(outgoingLight,cool,(1.-uNight)*(.61-.31*uOutbreak)*(1.-.65*uDusk));
    outgoingLight*=1.-uNight*.42;
   }
   if(uOutbreak>.5&&room>.48){
    vec3 breakage=texture2D(damage,grid*.16+room).rgb;
    float shard=1.-smoothstep(.36,.87,breakage.r);
    float hole=smoothstep(.61,.68,terrain(grid*1.52+room)+.19*shard);
    outgoingLight=mix(outgoingLight+shard*(.15+uNight*.03)*vec3(.6,.8,1.),vec3(.004,.003,.005),hole);
   }
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>bright?'window':'shadowglass'
 return m
}

// Leaves and fronds bend with the wind, harder in the monsoon gusts.
export function sway(m,reach){
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{campusTime:state.t,uWind:state.wind})
  shader.vertexShader='uniform float campusTime,uWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float lift=smoothstep(1.,7.,position.y)*uWind*`+reach.toFixed(3)+`;
   float gusty=.55+.45*sin(campusTime*.43+position.x*.03);
   transformed.x+=lift*gusty*(.7+.5*sin(campusTime*1.7+position.x*.31+position.z*.23)+.22*sin(campusTime*5.3+position.x*2.1+position.y*1.7));
   transformed.z+=lift*.5*sin(campusTime*1.3+position.z*.37)+lift*.16*sin(campusTime*6.1+position.z*2.3+position.y);
   transformed.y+=lift*.22*sin(campusTime*3.1+position.x*1.3+position.z*1.1);`)
 }
 m.customProgramCacheKey=()=>'sway-'+reach
 return m
}

// Clear-coat look for cars: the sky, horizon and ground are picked up along the panels.
export function lacquer(m,power){
 m.onBeforeCompile=shader=>{
  hook(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 coatN=inverseTransformDirection(normal,viewMatrix),toEye=normalize(cameraPosition-vCampus),bounce=reflect(-toEye,coatN);
   float above=smoothstep(-.06,.1,bounce.y+.03*noise21(bounce.xz*14.));
   float trees=smoothstep(.02,.2,bounce.y-.16*noise21(bounce.xz*7.+3.));
   vec3 scene=mix(vec3(.075,.07,.062)*(1.-.75*uNight),mix(vec3(.05,.065,.05)*(1.-.7*uNight),uLight*mix(1.,.62,smoothstep(.1,.9,bounce.y)),trees),above);
   scene+=uLight*.35*smoothstep(.55,.75,noise21(bounce.xz/(abs(bounce.y)+.35)*2.2))*above*(1.-uNight);
   float film=.055+.8*pow(1.-clamp(dot(coatN,toEye),0.,1.),3.6);
   outgoingLight+=scene*film*`+power.toFixed(2)+`;
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>'lacquer-'+power
 return m
}
