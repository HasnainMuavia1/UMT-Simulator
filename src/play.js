import {outbreak} from './outbreak.js'
import {software} from './software.js'
import {state,texturesReady} from './surfaces.js'
import {blades} from './grass.js'
import {rendererPasses} from './render.js'
import {world,T,V,city,bake,PI} from './art.js'
import {buildings} from './buildings.js'
import {landscape,wave} from './landscape.js'
import {actors} from './actors.js'
import {atmosphere} from './air.js'
import {engine} from './engine.js'
import {places,circuit,gate,free,drivable,parking,footing,flooding,lots,clamp,nearest,navigator,roadDist,roads,paths,blocks,mosqueStop,inMosque,outsideFree,privateHall,inPrivateHall,masjidEntry,masjidLanding} from './world.js'
import {$,icon,meter,notify,mapDraw} from './ui.js'
function start(){
let survival
const canvas=$('view'),prefs={antialias:true,powerPreference:'high-performance'}
const gl=!new URLSearchParams(location.search).has('lite')&&canvas.getContext('webgl2',prefs)
const renderer=gl?new T.WebGLRenderer({canvas,context:gl,...prefs}):software(canvas)
const camera=new T.PerspectiveCamera(60,1,.045,740)
const nativeDpi=Math.min(1.5,devicePixelRatio,Math.max(1,Math.sqrt(2800000/(innerWidth*innerHeight))))
let display,dpi=nativeDpi
function size(){renderer.setPixelRatio(state.performance?Math.min(.83,dpi):dpi);renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.fov=survival?.active?(camera.aspect<.8?85:71):(camera.aspect<.8?72:60);camera.updateProjectionMatrix();display?.resize()}
size();addEventListener('resize',size)
buildings();landscape();const cast=actors();bake(city)
const sky=atmosphere(renderer,camera)
const lawn=renderer.software?null:blades()
const bays=places.map(p=>parking(p.x,p.z))
function atStop(x,z,p){
 if(mode!==2)return Math.hypot(x-p.x,z-p.z)<6.6
 const [a,b]=bays[p.i]
 return Math.hypot(x-a,z-b)<1.35
}
const drone={x:0,z:0,y:40,yaw:0},flightText=$('height')
let fineCount=0,lastFine=-12
function score(){$('record').textContent='Game fines · '+fineCount+'   /   Gate speed limit · 15 km/h   /   '+(gl?'WebGL 2':'Lightweight graphics')}
score()
display=rendererPasses(renderer,camera)
const player={x:-8,z:3,yaw:-.154,velocity:0}
let mode=1,cam=0,clock=0,weather=0,t=0,spin=0,tilt=0,dist=0,zoom=1,photo=false,route=[],routeTime=-2,focus=places[0],target=places[0],pathfinder,steer=0,swing=null,ground=0
const held={},found=new Set(),radius=()=>[.28,.42,1.29][mode],modeIcon=['walk','bike','car'],camLabel=['Follow camera','First person','Aerial view','Top view','Free flight · E up, Q down']
try{for(let id of JSON.parse(localStorage.getItem('umt.discover.1')||'[]'))if(places[id])found.add(id)}catch{}
function updateCount(){$('count').textContent=found.size+' / '+places.length}
updateCount()
let saiLift=0,inspecting=false,touring=false,leg=[],rest=0,stage=0,watch=null
function setGuide(active){
 touring=active;leg=[];rest=0;watch=null;stage=0
 $('tour').setAttribute('aria-pressed',String(active))
 $('tour').lastElementChild.textContent=active?'Stop tour':'Guided tour'
 if(active){
  clearKeys();cam=0;target=gate;warp(gate.sx,gate.sz,PI/2);spin=gate.yaw-PI/2
  notify('Guided tour · Steer or brake to take control')
 }
}
$('tour').onclick=()=>setGuide(!touring)
function resetView(){spin=tilt=0;zoom=1;swing=null}
const lookout=[.127,.028,.21,.23,.21,.19,.22,0,.055,0,.052,.14,.19,.096,.23,.18,.31,0,0,.15,0,0,.18,.1,0,.069,.14,-.045,.12,.195,.105,.095,.208,.16,.139,.154,.025,.021,0,.01,.01,.08]
function warp(x,z,yaw){
 inspecting=false;saiLift=0
 ;[player.x,player.z]=nearest(x,z,radius(),mode||survival?.active?outsideFree:free);player.yaw=yaw;player.velocity=0;dist=0;routeTime=-2;resetView()
}
function home(){setGuide(false);target=places[0];warp(-8,3,-.154);modeTo(1);cam=0;spin=-.064;tilt=.048}
let barefoot=false,lastBoundary=-10
function shoes(){
 const inside=mode===0&&inMosque(player.x,player.z)
 if(barefoot===inside)return
 barefoot=inside;cast.rides[0].barefoot(inside)
 document.body?.classList.toggle('mosque',inside)
 $('mosqueStatus').hidden=!inside
 if(inside)notify('Jamia Masjid · Shoes removed')
 else notify('Shoes back on')
}
function modeTo(i){
 if(i!==0&&inMosque(player.x,player.z)){notify('Walk outside before switching rides');return}
 inspecting=false
 if(cam===4)cam=0
 leg=[];mode=i;document.querySelectorAll('[data-mode]').forEach((b,k)=>{b.classList.toggle('selected',i===k);b.setAttribute('aria-pressed',String(i===k))})
 $('gear').innerHTML='<i>'+icon(modeIcon[mode])+'</i>'
 player.velocity=0;[player.x,player.z]=nearest(player.x,player.z,radius(),i||survival?.active?outsideFree:free)
 pathfinder=navigator(radius(),survival?.active);routeTime=-2;resetView()
}
modeTo(1);spin=-.064;tilt=.048
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>modeTo(+b.dataset.mode))
function changeCam(kind){
 inspecting=false
 if(survival?.active){
  cam=cam===0?1:0;swing=0;tilt=0
  survival.note(camLabel[cam]);return
 }
 cam=typeof kind==='number'?kind:(cam+1)%camLabel.length
 if(cam===4){setGuide(false);Object.assign(drone,{x:player.x,z:player.z,y:48,yaw:player.yaw});player.velocity=0}
 resetView();notify(camLabel[cam])
}
$('camera').onclick=changeCam
const times=['Day','Sunset','Night'],weathers=['Clear','Cloudy','Monsoon','Fog'],ts=['sun','sunset','moon'],ws=['sun','cloud','rain','fog']
function climate(){
 sky.set(clock,weather)
 if(survival?.active){world.fog.density=Math.max(world.fog.density,.0105);world.fog.color.lerp(new T.Color(0x856452),clock===2?.12:.25)}
 cast.umbrellas.forEach(p=>p.visible=weather===2)
 const b=$('weather')
 b.firstElementChild.innerHTML=icon(weather===0?ts[clock]:ws[weather])
 b.children[1].textContent=weathers[weather];b.children[3].textContent=times[clock]
 for(let [idx,id] of [[clock,'clocks'],[weather,'weathers']])Array.from($(id).children).forEach((b,i)=>{b.classList.toggle('selected',idx===i);b.setAttribute('aria-pressed',String(idx===i))})
}
for(let [labels,icons,id] of [[times,ts,'clocks'],[weathers,ws,'weathers']])labels.forEach((l,i)=>{let b=document.createElement('button');b.innerHTML='<i>'+icon(icons[i])+'</i>'+l;b.onclick=()=>{if(id==='clocks')clock=i;else weather=i;climate()};$(id).appendChild(b)})
climate()
function graphics(fast){
 state.performance=fast
 if(lawn)lawn.visible=!fast
 if(!renderer.software){
  renderer.shadowMap.enabled=!fast
  renderer.shadowMap.needsUpdate=true
  state.hasReflection.value=0
 }
 for(const [id,selected] of [['realistic',!fast],['fast',fast]]){
  $(id).classList.toggle('selected',selected)
  $(id).setAttribute('aria-pressed',String(selected))
 }
 dpi=nativeDpi;size()
}
$('realistic').onclick=()=>graphics(false)
$('fast').onclick=()=>graphics(true)
if(renderer.software){$('realistic').disabled=true;graphics(true)}
function showWeather(open){if(open&&survival?.active)survival.release();$('climate').hidden=!open;$('weather').setAttribute('aria-expanded',String(open))}
$('weather').onclick=()=>showWeather($('climate').hidden)
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#climate,#weather'))showWeather(false)})
const map=$('map'),menu=$('menu')
function clearKeys(){for(let k in held)held[k]=false;document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))}
function pause(d){clearKeys();showWeather(false);player.velocity=0;d.showModal()}
function select(p){
 const closed=survival?.active&&p===mosqueStop
 $('travel').disabled=$('route').disabled=!!closed
 focus=p;$('destination').textContent=p.name;$('description').textContent=closed?'The mosque is open for walking tours only. Exit Game Mode to visit.':p.note
 document.querySelectorAll('#list button').forEach(b=>b.classList.toggle('selected',+b.dataset.i===p.i))
 mapDraw(true,player,target,found,focus,closed?[]:pathfinder(player.x,player.z,p),survival?.active?survival.enemies:null)
}
function list(){
 let query=$('find').value.trim().toLowerCase(),count=0;$('list').replaceChildren()
 const rank=p=>p.name.toLowerCase().startsWith(query)||p.i===28&&/^(plain|plane|jet|aircraft|airplane|aeroplane)/.test(query)?0:p.name.toLowerCase().includes(query)?1:2
 for(let p of query?[...places].sort((a,b)=>rank(a)-rank(b)):places){
  let search=p.name+' '+p.note+({28:' aeroplane plane area plain area fighter jet aircraft airplane zero point',8:' boys gate blue metal male students',10:' main gate white car gate vehicle entrance',25:' girls gate blue metal female students',1:' ground lawn field',13:' UMT Grand Mosque Jamia Masjid mosque',9:' canteen food court',18:' plane area plain area',14:' SDT design textile',39:' neher canal'}[p.i]||'')+(p.i===12?' SST1 CB1 artificial intelligence AI':'')+(p.i===16?' CB2 SST2 SST-2 SST 2 SS 2 Cohort II':'')+(p.i===26?' happiness centre psychology':'')+(p.i===25?' female gate girls gate north gate 2':'')+(p.i===7?' c solar walking solar walkway':'')+(p.i===22?' SDT2 STD 2':'')
  if(!search.toLowerCase().includes(query))continue
  let button=document.createElement('button');button.dataset.i=p.i
  button.innerHTML='<b>'+(p.i+1)+'</b>'+p.name+'<small>'+(found.has(p.i)?'✓':Math.round(Math.hypot(player.x-p.x,player.z-p.z))+' m')+'</small>'
  button.onclick=()=>select(p);$('list').appendChild(button);count++
 }
 if(!count)$('list').textContent='No matching stops'
}
$('find').oninput=()=>{list();if($('list').firstElementChild?.dataset.i!==undefined)select(places[+$('list').firstElementChild.dataset.i])}
function openMap(){
 if(survival?.active)survival.release()
 if(menu.open)menu.close()
 pause(map);$('find').value='';list();select(target||places[0]);$('list').querySelector('.selected')?.scrollIntoView({block:'nearest'})
}
$('plan').onclick=e=>{
 let r=e.currentTarget.getBoundingClientRect(),x=(400-(e.clientX-r.left)*800/r.width)/2.27-16,z=((e.clientY-r.top)*840/r.height-412)/2.27+31
 let p=places.reduce((a,b)=>Math.hypot(b.x-x,b.z-z)<Math.hypot(a.x-x,a.z-z)?b:a)
 $('find').value='';list();select(p);$('list').querySelector('.selected')?.scrollIntoView({block:'nearest'})
}
for(let k of ['mini','progress','marker','openMap'])$(k).onclick=openMap
$('route').onclick=()=>{if(survival?.active&&focus===mosqueStop)return;inspecting=false;setGuide(false);if(cam===4)cam=0;target=focus;routeTime=-2;map.close();notify('Follow the blue route · '+target.name)}
function visit(p){
 if(survival?.active&&p===mosqueStop)return
 if(map.open)map.close();if(menu.open)menu.close()
 setGuide(false)
 // Arrive on the current ride. A camera without the rider in it would look like the ride had vanished.
 if(cam===3||cam===4)cam=0
 target=p
 if(mode===2&&p!==gate){
  // Cars arrive at the stop's bay, lined up with the road, with the camera facing the stop.
  const [x,z]=bays[p.i],aim=Math.atan2(x-p.x,z-p.z)
  let near=Infinity,yaw=0
  for(const line of roads){const d=roadDist(x,z,line);if(d<near){near=d;yaw=Math.atan2(line[0]-line[2],line[1]-line[3])}}
  if(Math.cos(yaw-aim)<0)yaw+=PI
  warp(x,z,yaw);spin=Math.atan2(Math.sin(aim-yaw),Math.cos(aim-yaw))
 }else{
  warp(p.sx,p.sz,p===gate?PI/2:p.yaw)
  // Keep the bicycle pointing straight down the drive, with both gates in view.
  if(p===gate)spin=p.yaw-PI/2
 }
 if(survival?.active){inspecting=true;tilt=0;survival.arrive();survival.note(p.name);return}
 inspecting=true
 tilt=cam===1?lookout[p.i]-.03:cam===0?lookout[p.i]*.5:0
 if(p===mosqueStop&&cam<2)tilt=cam===1?.257:mode===2?.343:.182
 if(p.i===16&&cam<2)tilt=cam===1?.368:mode===2?.492:.343
 if(p.i===15&&cam<2)tilt=cam===1?.245:mode===2?.363:.204
 if(p.i===11&&cam<2)tilt=cam===1?.315:mode===2?.47:.29
 if(p.i===12&&cam<2)tilt=cam===1?.292:mode===2?.33:.188
 notify(p.name)
}
$('travel').onclick=()=>visit(focus)
for(let [id,i] of [['jumpGate',10],['jumpGirls',25],['jumpBoys',8],['jumpJet',28]])$(id).onclick=()=>visit(places[i])
$('fly').onclick=()=>{menu.close();changeCam(4)}
let armed=0
$('restart').onclick=()=>{
 if(!armed){$('restart').textContent='Clear all progress?';armed=setTimeout(()=>{armed=0;$('restart').textContent='Restart game'},4000);return}
 clearTimeout(armed);armed=0;$('restart').textContent='Restart game'
 found.clear();updateCount();try{localStorage.removeItem('umt.discover.1')}catch{}
 fineCount=0;score();clock=weather=0;climate();menu.close();home();notify('New ride · Progress cleared')
}
$('help').onclick=()=>survival?.active?survival.pause():pause(menu)
$('home').onclick=()=>{menu.close();home()}
$('fromGate').onclick=()=>{menu.close();setGuide(false);cam=0;target=gate;warp(116,82,PI/2);modeTo(2);notify('Main Gate · Enter along the palms')}
$('resume').onclick=()=>menu.close()
for(let el of [menu,map]){el.querySelector('.close').onclick=()=>el.close();el.onclick=e=>{if(e.target===el&&e.offsetX<0)el.close()}}
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();menu.close()}catch{menu.close();notify('Use your browser’s full-screen control')}}
function setPhoto(on){photo=on;menu.close();$('hud').hidden=on;$('photoTools').hidden=!on;if(on)player.velocity=0}
$('photo').onclick=()=>setPhoto(true);$('closePhoto').onclick=()=>setPhoto(false)
$('shutter').onclick=()=>{
 display.draw()
 canvas.toBlob(blob=>{let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='UMT-Lahore-'+times[clock]+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)})
}
let ac,master,noiseGain,rainGain,motor,gain,thunder,on=false,lastBell=-10
function rainBed(rate){
 const len=rate*4,data=new Float32Array(len)
 let wash=0,hiss=0
 for(let i=0;i<len;i++){
  const w=Math.random()*2-1
  wash=wash*.992+w*.02
  hiss=hiss*.62+w*.38
  data[i]=wash*1.15+hiss*.22
 }
 for(let n=0;n<720;n++){
  let i=(Math.random()*len)|0,amp=.08+Math.random()**2*.7,life=(rate*(.004+Math.random()*.012))|0
  for(let k=0;k<life;k++){
   const u=k/life
   data[(i+k)%len]+=(Math.random()*2-1)*amp*Math.sin(u*Math.PI)*(1-u)
  }
 }
 let peak=0
 for(let v of data)peak=Math.max(peak,Math.abs(v))
 return {data,peak,len}
}
// Sound is on unless the rider mutes it. Browsers only allow audio after a tap or key press, so it starts with the first one.
let wanted=true;try{wanted=localStorage.getItem('umt.sound.1')!=='0'}catch{}
const showSound=()=>{$('audio').innerHTML=icon(wanted?'sound':'mute');$('audio').setAttribute('aria-pressed',String(wanted))}
function openAudio(){
 if(!ac){
  ac=new AudioContext();master=ac.createGain();master.connect(ac.destination)
  let buf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),stream=ac.createBufferSource(),arr=buf.getChannelData(0)
  for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1
  stream.buffer=buf;stream.loop=true;let low=ac.createBiquadFilter();low.frequency.value=900
  noiseGain=ac.createGain();stream.connect(low).connect(noiseGain).connect(master);stream.start()
  const shower=rainBed(ac.sampleRate),wet=ac.createBuffer(1,shower.len,ac.sampleRate),src=ac.createBufferSource()
  shower.data.forEach((v,i)=>wet.getChannelData(0)[i]=v/shower.peak*.9)
  src.buffer=wet;src.loop=true
  const high=ac.createBiquadFilter();high.type='highpass';high.frequency.value=420
  rainGain=ac.createGain();rainGain.gain.value=0
  src.connect(high).connect(rainGain).connect(master);src.start()
  let rumble=ac.createBiquadFilter();rumble.frequency.value=90;rumble.Q.value=.7
  thunder=ac.createGain();thunder.gain.value=0;stream.connect(rumble).connect(thunder).connect(master)
  motor=engine(ac,master)
 }
 if(!document.hidden&&ac.state!=='running')ac.resume()
}
function sound(next=!wanted){
 wanted=next;showSound();try{localStorage.setItem('umt.sound.1',wanted?'1':'0')}catch{}
 if(wanted)openAudio();on=wanted;if(master)master.gain.value=on?.34:0
}
function wakeSound(){
 if(!wanted||!globalThis.AudioContext||on&&ac.state==='running')return
 try{openAudio();on=survival?.active||!boarding();master.gain.value=on?.34:0}catch(e){console.warn('Sound unavailable',e)}
}
for(const type of ['pointerup','touchend','keydown','click'])document.addEventListener(type,e=>{if(!e.target.closest?.('#audio')&&!(e.key?.toLowerCase()==='f'&&!boarding()))wakeSound()},true)
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():on&&ac.resume()})
showSound()
function tone(f,vol,d,end=f,delay=0){
 if(!on)return
 let a=ac.createOscillator(),b=ac.createGain(),when=ac.currentTime+delay;a.frequency.setValueAtTime(f,when);a.frequency.exponentialRampToValueAtTime(end,when+d);b.gain.setValueAtTime(vol,when);b.gain.exponentialRampToValueAtTime(.0001,when+d);a.connect(b).connect(master);a.start(when);a.stop(when+d+.02)
}
function bell(){if(t-lastBell<.7)return;if(!on)sound(true);lastBell=t;if(mode===2){tone(320,.45,.52);tone(405,.34,.45)}else{tone(1890,.24,.93);tone(2520,.11,.6,2520,.14)}}
$('audio').onclick=()=>sound()
let drag=null,lastDrag=-3,tap
const picker=new T.Raycaster(),lotStops=[2,2,3,4,4,0,5,6,9,13,14,22,15,16,12,11,32,21,35,29,30,31,26,34,36]
function inspect(clientX,clientY){
 if(photo)return
 const r=canvas.getBoundingClientRect()
 picker.setFromCamera({x:2*(clientX-r.left)/r.width-1,y:1-2*(clientY-r.top)/r.height},camera)
 let hit=picker.intersectObjects(city.children,false).find(i=>!i.object.material.transparent)
 if(!hit)return
 let {x,z,y}=hit.point;x=-x
 let closest=Infinity,place
 for(let p of places){let d=Math.hypot(x-p.x,z-p.z);if(d<closest){place=p;closest=d}}
 const lot=lots.findIndex(([a,b,w,h])=>Math.abs(x-a)<w*.5+1&&Math.abs(z-b)<h*.5+1)
 if(Math.hypot(x+93.25,z-67.5)<7)place=places[28]
 else if(lot>=0&&y>.5)place=places[lotStops[lot]]
 else if(closest>10)return
 openMap();select(place);$('list').querySelector('.selected')?.scrollIntoView({block:'nearest'})
}
canvas.onpointerup=e=>{if(survival?.active)return;if(drag&&tap&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])<5)inspect(e.clientX,e.clientY)}
canvas.onpointerdown=e=>{if(survival?.active)return;if(e.button>0)return;canvas.setPointerCapture(e.pointerId);tap=[e.clientX,e.clientY];drag=[e.clientX,e.clientY,e.pointerId]}
canvas.onpointermove=e=>{if(survival?.active)return;if(!drag||drag[2]!==e.pointerId)return;let k=4/Math.min(innerWidth,875);spin+=(e.clientX-drag[0])*k;tilt=clamp(tilt-(e.clientY-drag[1])*k,-.48,barefoot?1.45:.73);drag=[e.clientX,e.clientY,e.pointerId];lastDrag=t}
canvas.onlostpointercapture=()=>{drag=null;lastDrag=t}
canvas.onwheel=e=>{if(survival?.active)return;zoom=clamp(zoom+e.deltaY*.0015,.6,2.5)}
for(let b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held[b.dataset.key]=true;b.classList.add('held')}
 b.onlostpointercapture=()=>{held[b.dataset.key]=false;b.classList.remove('held')}
}
const key=e=>({arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}[e.key.toLowerCase()]||e.key.toLowerCase())
const boarding=()=>{const gate=$('gate');return !!(gate&&!gate.hidden&&!document.documentElement?.classList.contains('onboarded'))}
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return
 if(boarding())return
 let k=key(e)
 if(map.open||menu.open){if(k==='m'&&map.open&&e.target!==$('find'))map.close();return}
 if(survival?.active&&!$('climate').hidden){
  if(k==='escape'||k==='t')showWeather(false)
  return
 }
 if(k==='z'&&!photo&&!e.repeat&&(!survival?.active||survival.fighting)){survival?.setMode(!survival.active);return}
 if(survival?.active)return survival.keydown(e)
 if(k==='escape'){if(photo)setPhoto(false);else if(!$('climate').hidden)showWeather(false);else{e.preventDefault();pause(menu)}return}
 if(e.target.tagName==='BUTTON'&&k==='enter')return
 if(['w','a','s','d',' '].includes(k))e.preventDefault()
 held[k]=true
 if(e.repeat)return
 if(k==='c')changeCam()
 if(photo)return
 if(k==='m')openMap()
 if(k==='f')sound()
 if(k==='h')bell()
 if(k==='r')home()
 if(k==='j')visit(places[28])
 if(k==='g')visit(gate)
 if(k==='v')changeCam(4)
 if(k==='p')setPhoto(true)
 if(['1','2','3'].includes(k))modeTo(+k-1)
})
addEventListener('keyup',e=>{if(survival?.active)held[e.key.toLowerCase()]=false;else if(!boarding())held[key(e)]=false});addEventListener('blur',clearKeys)
let parkHint=-10,previous=performance.now(),ui=-10,steps=0,fpsTime=0
function rotate(dx,dy){
 if(mode===0)player.yaw+=dx
 else spin+=dx
 tilt=clamp(tilt+dy,-.75,.76)
}
function step(dt){
 const fighting=survival?.active
 if(fighting)rotate((+!!held.arrowright-+!!held.arrowleft)*dt*2.45,(+!!held.arrowup-+!!held.arrowdown)*dt)

 const a=+!!held.w-+!!held.s,turn=+!!held.a-+!!held.d,r=radius()
 let {x,z,velocity:v,yaw}=player
 let road=roads.some(line=>roadDist(x,z,line)<.6),field=!(road||paths.some(line=>roadDist(x,z,line)<0))&&z>-40&&z<73&&x<24
 const wade=state.flood.value*flooding(x,z)
 let max=[fighting?(held.shift?8.35:5):held.shift?6.8:3.3,held.shift?12:8.2,held.shift?36:25][mode]*(field&&mode===2?.5:1)*(weather===2?.83:1)*(1-.5*wade)
 if(a||turn||touring)inspecting=false
 if(touring&&(a||turn||held[' ']))setGuide(false)
 const pass=(u,w)=>{
  if(barefoot&&inPrivateHall(u,w,r)){
   if(t-lastBoundary>2.5){lastBoundary=t;notify('Women’s prayer area · Private')}
   return false
  }
  if((mode!==0||fighting)&&inMosque(u,w,r)){
   if(t-lastBoundary>2.5){
    lastBoundary=t
    if(fighting)survival.note('Mosque · Tour only')
    else notify('Jamia Masjid · Switch to Walk to enter')
   }
   return false
  }
  return mode===2?drivable(u,w):free(u,w,r)
 }
 if(cam===4){
  v=0;drone.yaw-=turn*dt*1.45
  let speed=(held.shift?55:25)*dt*a,angle=drone.yaw+spin
  drone.x=clamp(drone.x-speed*Math.sin(angle),-152,138);drone.z=clamp(drone.z-speed*Math.cos(angle),-150,208)
  drone.y=clamp(drone.y+(+!!held.e-+!!held.q)*dt*23,3,220)
  if(drone.y<privateHall.roof+.25&&inPrivateHall(drone.x,drone.z,.25))drone.y=privateHall.roof+.25
  flightText.textContent=Math.round(drone.y)+' m'
 }else
 if(touring&&!photo){
  steer=0
  let desired=yaw
  if(t<rest){
   v=0
   if(watch&&Math.hypot(watch.x-x,watch.z-z)>.5)desired=Math.atan2(x-watch.x,z-watch.z)
  }else{
   watch=null
   if(!leg.length)leg=pathfinder(x,z,target)
   while(leg.length&&Math.hypot(leg[0][0]-x,leg[0][1]-z)<.001)leg.shift()
   if(leg.length){
    const ahead=leg[Math.min(4,leg.length-1)]
    desired=Math.atan2(x-ahead[0],z-ahead[1])
    const alignment=Math.max(0,Math.cos(desired-yaw))
    const cruise=Math.min(max,[3.3,6.15,9.3][mode])*alignment
    v+=clamp(cruise-v,-14*dt,7*dt)
    let remaining=v*dt
    while(remaining>.00001&&leg.length){
     let [u,w]=leg[0],len=Math.hypot(u-x,w-z)
     const f=Math.min(1,remaining/Math.max(.00001,len))
     let px=x+(u-x)*f,pz=z+(w-z)*f
     if(!pass(px,pz)){v=0;setGuide(false);notify('Route blocked · Take the controls');break}
     x=px;z=pz
     if(f===1)leg.shift()
     remaining-=len
    }
   }else if(!atStop(x,z,target)){v=0;setGuide(false);notify('Choose another approach on the map')}
  }
  const diff=Math.atan2(Math.sin(desired-yaw),Math.cos(desired-yaw))
  yaw+=clamp(diff*dt*5,-2.15*dt,2.15*dt)
 }else if(touring){v=0}
 else if(fighting&&mode===0){
  const speed=max*dt/Math.max(1,Math.hypot(a,turn)),side=turn*speed
  const tx=x-a*speed*Math.sin(yaw)+side*Math.cos(yaw),tz=z-a*speed*Math.cos(yaw)-side*Math.sin(yaw)
  if(pass(tx,z))x=tx
  if(pass(x,tz))z=tz
  v=Math.hypot(x-player.x,z-player.z)/Math.max(dt,.001)
 }else{
 let limit=a>0?max:a<0?-max*.46:0
 let accel=(!fighting&&held[' ']?28:v*a<0?14:a?(mode===2?Math.max(3.4,9-Math.max(0,Math.abs(v)-12)*.24):[13,6.2][mode]):[15,4.8,5.9][mode])
 v+=clamp((!fighting&&held[' ']?0:limit)-v,-accel*dt,accel*dt)
 steer+=(turn-steer)*Math.min(1,dt*11)
 yaw-=steer*dt*[2.62,2.05,1.59][mode]*(v<-.2&&mode>0?-1:1)/(1+Math.abs(v)*.024)
 // Game Mode: A and D steer the ride. Riding forward without steering turns it toward where you aim.
 if(fighting&&mode>0&&v>.5&&!turn){spin=Math.atan2(Math.sin(spin),Math.cos(spin));const d=spin*Math.min(1,dt*2.4);yaw+=d;spin-=d}
 // Move in short steps so a fast car cannot jump through a thin hedge or kerb in one frame.
 const hops=Math.max(1,Math.ceil(Math.abs(v)*dt/.3))
 for(let k=0;k<hops;k++){
  const tx=x-Math.sin(yaw)*v*dt/hops,tz=z-Math.cos(yaw)*v*dt/hops
  if(pass(tx,z)&&!cast.blocked(tx,z,r,x,z))x=tx
  if(pass(x,tz)&&!cast.blocked(x,tz,r,x,z))z=tz
 }
 if(!fighting&&mode===2&&Math.abs(v)>15/3.6&&Math.hypot(x-103,z-82)<5.4&&t-lastFine>10){
  lastFine=t;fineCount++;score();notify('Guard whistle · Slow down to 15 km/h · Game fine #'+fineCount)
  tone(2370,.27,.26,2640);tone(2590,.28,.3,2240,.26);v=Math.sign(v)*3.8
 }
 if(Math.abs(x-player.x)+Math.abs(z-player.z)<.15*Math.abs(v*dt))v=0
 }
 if(!fighting&&!drag&&t-lastDrag>1.25&&Math.abs(v)>.32&&!photo)tilt*=Math.exp(-dt*2.7)
 if(!fighting&&!drag&&t-lastDrag>1.1&&(Math.abs(v)>.3||turn)&&!photo)spin=Math.atan2(Math.sin(spin),Math.cos(spin))*Math.exp(-dt*4)
 dist+=dt*v
 Object.assign(player,{x,z,yaw,velocity:v});shoes()
 const model=cast.rides[mode]
 cast.rides.forEach((a,i)=>a.root.visible=i===mode&&cam!==1&&!photo)
 const surface=footing(x,z)-.11*state.flood.value*flooding(x,z)
 ground+=(surface-ground)*Math.min(1,dt*13)
 const approach=mode===0&&Math.abs(x-masjidEntry.x)<masjidEntry.half&&z>=masjidEntry.start&&z<masjidLanding+.5
 // Keep the camera damped, but plant the walker on each tread. The feet
 // begin to lift just before reaching a riser, also when walking backwards.
 let support=ground
 if(approach){
  support=surface
  if(z>masjidEntry.stairs-.2&&x<masjidEntry.x+masjidEntry.strip){
   const phase=(z-masjidEntry.stairs)/masjidEntry.tread
   const f=clamp((phase-Math.floor(phase)-.64)/.36,0,1)
   support+=(footing(x,z+.155)-surface)*f*f*(3-2*f)
  }
 }
 model.root.position.set(x,(barefoot||approach?0:.061)+support,z);model.root.rotation.order='YXZ'
 model.root.rotation.set(0,yaw,mode===1?-steer*v*.019:0)
 model.animate(dist,Math.min(1,Math.abs(v)))
 let viewYaw=yaw+spin,baseH=mode===2?1.41:1.61
 let length=(cam===0?[5.35,6,8.37][mode]:cam===1?0:16)*zoom
 let height=cam===1?baseH:cam===2?29*zoom:(mode===2?3.1:1.98)+(zoom-1)*1.4
 if(fighting&&cam===0){
  length=[3.15,4.75,6.8][mode];height=[1.92,2.17,2.84][mode]
 }
 let depth=length
 // The map edge is open ground. Only real obstacles pull the chase camera in.
 if(cam===0){
  const reach=angle=>{
   for(let k=length;k>.9;k-=.22){
    const u=x+k*Math.sin(angle),w=z+k*Math.cos(angle),h=baseH+(height-baseH)*k/length
    if(blocks.every(b=>b.h<=h||Math.abs(u-b.x)>=b.w+.2||Math.abs(w-b.z)>=b.d+.2))return k
   }
   return .85
  }
  // With a wall right behind, swing around to the nearest open side so the ride stays in view.
  const room=Math.min(length,[2.6,3.2,4.6][mode])
  let goal=0,best=reach(viewYaw)
  if(best<room)for(let k=1;k<=10&&best<room;k++)for(const side of (swing||0)<0?[-1,1]:[1,-1]){
   const d=reach(viewYaw+side*k*.3)
   if(d>best+.2){best=d;goal=side*k*.3}
   if(best>=room)break
  }
  if(fighting){
   goal=0
   for(let k=.4;k<length;k+=.19){
    const u=x+k*Math.sin(viewYaw),w=z+k*Math.cos(viewYaw)
    if(inMosque(u,w,.17)||blocks.some(b=>b.h>baseH&&Math.abs(u-b.x)<b.w+.13&&Math.abs(w-b.z)<b.d+.13)){length=Math.max(.03,k-.22);break}
   }
  }
  swing=swing===null?goal:swing+(goal-swing)*Math.min(1,dt*5)
  viewYaw+=swing;depth=fighting?length:reach(viewYaw)
 }
 if(cam===0&&barefoot){
  // Pull in before a thin door jamb or partition, even when the far end
  // of the camera boom happens to be clear on the other side of the wall.
  for(let k=.14;k<depth;k+=.12)if(!free(x+k*Math.sin(viewYaw),z+k*Math.cos(viewYaw),.14,baseH)){
   depth=Math.max(.02,k-.14);break
  }
 }
 if(!fighting&&cam<2)height+=ground
 if(!fighting&&inspecting&&target?.i===12&&cam===0)saiLift=mode===1?2.15:1.88
 else saiLift*=Math.exp(-dt*6)
 if(!fighting&&cam===0)height+=saiLift
 if(cam===0&&depth<(fighting&&mode===2?2.57:1.05))model.root.visible=false
 let pitch=cam===1?.03:cam===2?-1.01:mode===2?-.138:.006
 if(touring&&watch&&cam!==2&&watch!==gate)pitch+=.29*Math.min(1,Math.max(0,(rest-t)*2),Math.max(0,(3.4-rest+t)*2))
 if(cam===0){pitch-=clamp((zoom-1)*.12,0,.27);const pivot=baseH+(barefoot?ground:0);height=pivot+(height-pivot)*depth/length}
 let shoulder=0
 if(fighting){
  pitch=cam===1?-.025:[-.074,-.086,-.134][mode]
  pitch+=survival.recoil*.018
  height+=ground
  if(cam===0){
   shoulder=Math.min(.82,depth*.24)
   const cx=x+depth*Math.sin(viewYaw)-shoulder*Math.cos(viewYaw),cz=z+depth*Math.cos(viewYaw)+shoulder*Math.sin(viewYaw)
   if(inMosque(cx,cz,.17)||blocks.some(b=>b.h>height&&Math.abs(cx-b.x)<b.w+.16&&Math.abs(cz-b.z)<b.d+.16))shoulder=0
   height=Math.max(.55,height-Math.sin(tilt)*depth)
   depth*=Math.cos(tilt)
  }else height+=.012*Math.sin(dist*2.4)
 }
 camera.position.set(-x-depth*Math.sin(viewYaw)+shoulder*Math.cos(viewYaw),height,z+depth*Math.cos(viewYaw)+shoulder*Math.sin(viewYaw))
 camera.rotation.order='YXZ';camera.rotation.set(clamp(pitch+tilt,-1.49,barefoot?1.47:1.1),-viewYaw,0)
 if(cam===3){camera.position.set(-x,98*zoom,z);camera.rotation.set(-PI/2,-PI/2,0)}
 if(cam===4){camera.position.set(-drone.x,drone.y,drone.z);camera.rotation.set(clamp(-.55+tilt,-1.56,1.08),-drone.yaw-spin,0)}
 $('flyKeys').hidden=cam!==4
 camera.updateMatrixWorld()
 sky.update(t,dt,cam===4?drone:player,mode)
 if(fighting)survival.draw(dt,mode,cam)
 else cast.update(t,x,z,camera)
 wave(t)
 if(on){
  let storm=weather===2,phase=(t+3.72)%21.5-6.45
  noiseGain.gain.setTargetAtTime(storm?.045:.028+Math.abs(v)*.004,ac.currentTime,.25)
  rainGain.gain.setTargetAtTime(storm?(state.cover?.12:.52)+Math.sin(t*1.7)*.03:0,ac.currentTime,.4)
  thunder.gain.setTargetAtTime(storm&&phase>=0?Math.exp(-phase*.86)*(2.4+.59*Math.sin(phase*18)):0,ac.currentTime,.09)
  motor.update(Math.abs(v),mode===2?Math.abs(a):0,mode===2,dt,cam!==4);if(!fighting&&Math.random()<dt*.34&&weather!==2&&clock!==2){tone(1600,.036,.24,2900);tone(2000,.038,.17,3150,.18)}}
 if(fighting){
  if(t-ui>.075){
   ui=t
   const near=places.reduce((p,q)=>Math.hypot(q.x-x,q.z-z)<Math.hypot(p.x-x,p.z-z)?q:p)
   const arrival=places.find(p=>Math.abs(p.sx-x)<.8&&Math.abs(p.sz-z)<.8)
   $('where').lastElementChild.textContent=inspecting&&target?target.name:arrival?arrival.name:field&&Math.hypot(near.x-x,near.z-z)>13?'UMT Greens':near.name
   if(target&&atStop(x,z,target)){target=null;route=[]}
   if(routeTime+.4<t){routeTime=t;route=target?pathfinder(x,z,target):[]}
   mapDraw(false,player,target,found,focus,route,survival.enemies)
  }
  $('marker').hidden=true;return
 }
 if(photo||cam===4){$('marker').hidden=true;return}
 let here=null,closest=1e5
 for(let p of places){
  let d=Math.hypot(x-p.x,z-p.z)
  if(d<closest){here=p;closest=d}
  const reached=target===p&&atStop(x,z,p)
  if((d<6.6||reached&&touring)&&!found.has(p.i)){
   found.add(p.i);updateCount()
   try{localStorage.setItem('umt.discover.1',JSON.stringify([...found]))}catch{}
   notify(found.size===places.length?'Tour complete · All stops discovered':'Discovered · '+p.name)
   tone(660,.19,.4);tone(990,.15,.48,990,.14)
  }
  if(reached&&t>=rest){
   if(touring){
    stage++;watch=p;rest=t+(stage===1?.95:3.4);leg=[];player.velocity=0
    if(stage===circuit.length){setGuide(false);target=null;notify('Tour complete · All '+places.length+' stops')}
    else{
     target=places[circuit[stage]]
     $('tour').lastElementChild.textContent='Stop tour · '+stage+'/'+circuit.length
     notify(stage+' / '+circuit.length+' · '+p.name)
    }
    routeTime=-2;route=[]
    continue
   }
   if(inspecting||barefoot)continue
   if(mode===2&&d>=6.6){if(t-parkHint>5){parkHint=t;notify('Parked · Switch to Walk to visit '+p.name)};continue}
   const idx=circuit.indexOf(p.i)+1
   target=places[circuit.slice(idx).concat(circuit.slice(0,idx)).find(i=>!found.has(i))]||null;routeTime=-2;route=[]
  }
 }
 if(ui+.09<t){
  ui=t;meter(v,[7,12,36][mode])
  $('where').lastElementChild.textContent=barefoot?mosqueStop.name:inspecting&&target?target.name:closest<12?here.name:field?'UMT Greens':road?'Campus Drive':here.name
  if(routeTime+.27<t){routeTime=t;route=target?pathfinder(x,z,target):[]}
  mapDraw(false,player,target,found,focus,route)
 }
 const marker=$('marker')
 if(target&&t>=rest&&cam!==3&&!inspecting&&!barefoot){
  let d=Math.hypot(x-target.x,z-target.z)
  let pt=V(-target.x,5.4+Math.min(4,d*.045),target.z)
  if(target.i===12&&cam<2)pt.x+=Math.min(5.8,d*.47)
  if(target.i===0&&z>-46&&cam!==2&&innerWidth>735){pt.x+=Math.min(14,d*.32);pt.y=Math.min(16.8,d*.39)}
  pt.project(camera)
  let off=pt.z>1||Math.abs(pt.x)>.94||Math.abs(pt.y)>.86
  marker.hidden=false
  marker.classList.toggle('off',off)
  marker.firstElementChild.textContent=(mode===2&&!touring&&atStop(x,z,target)&&d>=6.6?'Walk · ':'')+target.name
  marker.lastElementChild.textContent=Math.round(d)+' m'
  if(off){
   let dx=target.x-x,dz=target.z-z
   let left=dx*Math.cos(viewYaw)-dz*Math.sin(viewYaw)>0
   marker.classList.toggle('left',left)
   const edge=innerWidth<700?Math.min(72,Math.max(58,innerWidth*.2)):77
   marker.style.transform='translate(-50%,-50%) translate('+(left?edge:innerWidth-edge)+'px,'+(innerHeight*(innerWidth<700?.34:.424))+'px)'
  }else{
   const edge=innerWidth<700?Math.min(72,Math.max(58,innerWidth*.2)):86,foot=innerWidth<700?220:137
   let py=clamp((1-pt.y)*innerHeight*.5,Math.min(innerWidth<700?108:145,innerHeight*.28),innerHeight-foot)
   marker.style.transform='translate(-50%,-50%) translate('+clamp((1+pt.x)*innerWidth*.5,edge,innerWidth-edge)+'px,'+py+'px)'

  }
 }else marker.hidden=true
}
function loop(now){
 let dt=Math.max(0,Math.min(.071,(now-previous)/1000));previous=now
 if(!menu.open&&!map.open&&!document.hidden){
  if(survival?.active&&!survival.fighting){
   if(!$('climate').hidden){
    t+=dt;sky.update(t,dt,player,mode);wave(t);display.draw()
   }
   fpsTime=now;steps=0;requestAnimationFrame(loop);return
  }
  t+=dt;step(dt);display.draw()
  if(++steps===75){if((now-fpsTime)>3600&&!renderer.software&&dpi>.73){dpi=Math.max(.73,dpi-.22);size()}steps=0;fpsTime=now}
 }
 requestAnimationFrame(loop)
}
const mailOk=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)&&v.length<=180
function finishBoard(){try{localStorage.setItem('umt.onboard.1','1')}catch{}document.documentElement?.classList.add('onboarded');const theme=document.querySelector('meta[name=theme-color]');if(theme)theme.content='#132539';$('gate').hidden=true;$('hud').inert=false;clearKeys();wakeSound()}
$('hud').inert=boarding()
$('join').onsubmit=async e=>{
 e.preventDefault()
 const email=$('mail').value.trim(),ok=mailOk(email)
 $('mailError').hidden=ok;$('mail').setAttribute('aria-invalid',String(!ok))
 if(!ok){$('mail').focus();return}
 $('joinBtn').disabled=true
 try{const res=await fetch('/api/onboard',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email}),signal:AbortSignal.timeout?.(5000)});if(res.status===400){$('mailError').hidden=false;$('joinBtn').disabled=false;return}}catch{}
 finishBoard()
}
cam=0;target=gate;warp(gate.sx,gate.sz,PI/2);spin=gate.yaw-PI/2;inspecting=true
fpsTime=performance.now();step(0);display.draw()
if(document.documentElement)survival=outbreak({canvas,camera,cast,player,held,clearKeys,rotate,changeCam,openMap,
 cycle:()=>modeTo((mode+1)%3),weather:()=>showWeather(true),
 audio:()=>({ctx:ac,master,enabled:wanted}),toggle:()=>sound(),
 transition(enabled){
  state.outbreak.value=+enabled;cast.staff(!enabled);pathfinder=navigator(radius(),enabled)
  setGuide(false);showWeather(false);drag=null;steer=0;player.velocity=0
  if(cam>1)cam=0
  if(mode===0){player.yaw+=spin;spin=0}
  tilt=0;swing=0;routeTime=-2;ui=-10
  if(enabled){target=null;inspecting=false;route=[];climate()}
  else{resetView();climate()}
  size()
 }})
requestAnimationFrame(loop)
const reveal=()=>{$('loading').hidden=true}
if(renderer.software)reveal();else Promise.race([texturesReady,new Promise(r=>setTimeout(r,6000))]).then(reveal)
}
try{start()}catch(e){$('status').textContent='Unable to open Campus Ride. Try a current browser. '+e.message;console.error(e)}
