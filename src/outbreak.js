import {campaign,levels,weapons} from './survival.js'
import {combatArt} from './infected.js'
import {horror} from './horror.js'
import {world} from './art.js'
import {clamp,inMosque} from './world.js'
import {$,notify} from './ui.js'

const pad=n=>String(n).padStart(2,'0')
const saveKey='umt.outbreak.cleared'
export function outbreak({canvas,camera,cast,player,held,clearKeys,audio,toggle,transition,rotate,cycle,changeCam,openMap,weather}){
 const game=campaign(event),{s}=game
 const hud=$('combat'),panel=$('interlude')
 let art,sfx,cleared=0,noteUntil=0,look=null,paused=false,action=null,active=false
 try{cleared=clamp(parseInt(localStorage.getItem(saveKey))||0,0,levels.length)}catch{}
 function wake(){
  const {ctx,master}=audio()
  if(ctx&&!sfx)sfx=horror(ctx,master)
  sfx?.active(!paused)
 }
 function release(){
  look=null;clearKeys()
  $('stick').firstElementChild.style.transform=''
  if(document.pointerLockElement===canvas)document.exitPointerLock()
 }
 function lock(){
  if(document.pointerLockElement){document.exitPointerLock();return}
  try{canvas.requestPointerLock?.()?.catch(()=>note('Drag to aim'))}catch{note('Drag to aim')}
 }
 function setMode(enabled){
  if(enabled&&inMosque(player.x,player.z)){
   notify('Leave the mosque to start Game Mode');return
  }
  release();active=enabled;paused=false;s.phase='home';action=null
  panel.hidden=true;hud.hidden=!enabled
  world.userData.outbreak=enabled
  document.body.classList.toggle('playing',enabled)
  $('gameMode').setAttribute('aria-pressed',String(enabled))
  $('gameMode').lastElementChild.textContent=enabled?'Exit game':'Game Mode'
  if(art)art.root.visible=enabled
  transition(enabled)
  if(enabled)launch(cleared%levels.length)
  else sfx?.active(false)
 }
 function launch(i){
  release();paused=false;wake();panel.hidden=true
  if(!art)art=combatArt()
  for(const person of cast.people)person.root.visible=false
  game.start(i,{...player,yaw:-camera.rotation.y})
  art.reset(s)
  note(i===2?'Shotgun unlocked  ·  Press 3':'Watch all sides  ·  Hold fire to shoot',2.6)
 }
 function arrive(){
  if(!active)return
  game.relocate(player);art.reset(s)
 }
 $('survivalMenu').onclick=()=>{$('menu').close();setMode(true)}
 $('gameMode').onclick=()=>setMode(!active)
 $('leave').onclick=()=>setMode(false)
 $('proceed').onclick=()=>action?.()
 function show(label,heading,details,button,callback){
  release();panel.hidden=false
  $('chapter').textContent=label;$('result').textContent=heading;$('summary').textContent=details
  $('instructions').hidden=$('levelList').hidden=true
  $('proceed').textContent=button;$('choose').hidden=false;action=callback
  $('proceed').focus()
 }
 $('choose').onclick=()=>{
  show('Zombie survival','Select level','Start a wave at your current location.','Back',()=>{paused=false;pause()})
  $('choose').hidden=true
  const list=$('levelList');list.hidden=false;list.replaceChildren()
  levels.forEach((l,i)=>{
   const b=document.createElement('button')
   b.innerHTML='<b>'+pad(i+1)+'</b>'+l.count+' infected'+(i<cleared?' ✓':'')
   b.disabled=i>cleared;b.title=b.disabled?'Locked':l.count+' infected'
   b.onclick=()=>launch(i);list.appendChild(b)
  })
 }
 function resume(){
  paused=false;panel.hidden=true;clearKeys();wake()
 }
 function pause(){
  if(!active||s.phase!=='fight'||paused||$('map').open||!$('climate').hidden)return
  paused=true;sfx?.active(false)
  show('Level '+pad(s.level+1)+' / '+$('where').lastElementChild.textContent,'Paused','', 'Resume',resume)
  $('instructions').hidden=false
 }

 addEventListener('blur',pause)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})

 function note(text,length=1.35){$('combatNote').textContent=text;noteUntil=s.elapsed+length}
 function event(kind,e,head){
  sfx?.cue(kind,e,s)
  if(kind==='blast'||kind==='kill'||kind==='impact')art.effect(kind,e)
  if(kind==='kill'&&head&&s.elapsed>noteUntil)note('Headshot',.46)
  if(kind==='supply')note('Resupplied  ·  Health + frag')
  if(!['won','clear','lost'].includes(kind))return
  const lost=kind==='lost',won=kind==='won'
  $('choose').hidden=true
  if(!lost){
   cleared=Math.max(cleared,s.level+1)
   try{localStorage.setItem(saveKey,String(cleared))}catch{}
  }
  show('Level '+pad(s.level+1)+' / '+$('where').lastElementChild.textContent,lost?'You died':won?'You survived':'Level clear',
   (won?'All 10 levels cleared. ':'')+s.kills+' kills  ·  '+s.headshots+' headshots  ·  '+Math.ceil(s.elapsed)+'s',
   lost?'Retry level':won?'Play again':'Next level',()=>launch(lost?s.level:won?0:s.level+1))
  $('choose').hidden=true
 }
 function aim(dx,dy,touch=false){
  const sensitivity=touch?3.45/Math.min(innerWidth,850):.0028
  rotate(dx*sensitivity,-dy*sensitivity*.74)
 }
 const live=()=>active&&!paused&&s.phase==='fight'&&!$('map').open&&$('climate').hidden
 canvas.addEventListener('pointerdown',e=>{
  if(!live())return
  if(!document.pointerLockElement)canvas.setPointerCapture(e.pointerId)
  look=[e.pointerId,e.clientX,e.clientY]
  if(e.pointerType==='mouse'&&e.button===0)held.fire=held.tap=true
 })
 canvas.addEventListener('pointermove',e=>{
  if(!live()||document.pointerLockElement||look?.[0]!==e.pointerId)return
  aim(e.clientX-look[1],e.clientY-look[2],true);look=[e.pointerId,e.clientX,e.clientY]
 })
 document.addEventListener('mousemove',e=>{if(live()&&document.pointerLockElement===canvas)aim(e.movementX,e.movementY)})
 // Locked mouse events can be delivered without pointer events.
 document.addEventListener('mousedown',e=>{if(live()&&document.pointerLockElement===canvas&&e.button===0)held.fire=held.tap=true})
 addEventListener('mouseup',()=>{held.fire=false})
 for(const name of ['pointercancel','pointerup'])canvas.addEventListener(name,e=>{
  if(look?.[0]===e.pointerId){look=null;if(e.pointerType==='mouse')held.fire=false}
 })
 const stick=$('stick')
 function move(e){
  const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  const len=Math.hypot(x,y),k=38/Math.max(38,len)
  stick.firstElementChild.style.transform='translate('+x*k+'px,'+y*k+'px)'
  Object.assign(held,{a:x<-13,d:x>13,w:y<-13,s:y>13,shift:len>38})
 }
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);move(e)}
 stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))move(e)}
 stick.onlostpointercapture=()=>{stick.firstElementChild.style.transform='';for(const k of ['w','a','s','d','shift'])held[k]=false}
 $('shoot').onpointerdown=e=>{e.preventDefault();$('shoot').setPointerCapture(e.pointerId);held.fire=held.tap=true}
 $('shoot').onlostpointercapture=()=>held.fire=false
 $('swap').onclick=()=>game.equip((s.weapon+1)%(s.level>=2?3:2))
 $('load').onclick=game.reload;$('bomb').onclick=game.grenade
 function keydown(e){
  const k=e.key.toLowerCase()
  if(k==='escape'&&!e.repeat){
   e.preventDefault()
   if(paused)resume()
   else if(s.phase==='fight')pause()
   else setMode(false)
   return
  }
  if(!live())return
  if([' ','arrowup','arrowdown','arrowright','arrowleft','enter'].includes(k))e.preventDefault()
  held[k]=true
  if(e.repeat)return
  if(k===' ')held.tap=true
  if(k==='g')game.grenade()
  if(k==='r')game.reload()
  if(k==='f')toggle()
  if(k==='b')cycle()
  if(k==='q')rotate(Math.PI,0)
  if(k==='c')changeCam()
  if(k==='l')lock()
  if(k==='m'){release();openMap()}
  if(k==='t'){release();weather()}
  if(['1','2','3'].includes(k)){
   if(k==='3'&&s.level<2)note('Shotgun unlocks in level 3')
   else game.equip(+k-1)
  }
 }
 function draw(dt,mode,cam){
  if(!live())return
  if(!sfx&&audio().ctx)wake()
  const eye={x:-camera.position.x,z:camera.position.z,y:camera.position.y}
  if(Math.hypot(player.x-s.x,player.z-s.z)>6)arrive()
  game.update(dt,held,{...player,mode,eye,pitch:camera.rotation.x,yaw:-camera.rotation.y})
  held.tap=false;art.draw(s,dt,cam)
  if(live())sfx?.update(s)
  $('roundName').textContent='Level '+pad(s.level+1)+' / 10'
  $('tally').textContent=levels[s.level].count-s.kills+' infected left'
  $('hp').textContent=s.health;$('health').firstElementChild.style.width=s.health+'%'
  $('gunName').textContent=weapons[s.weapon].name
  $('bullets').textContent=pad(s.ammo[s.weapon]);$('mag').textContent=' / '+weapons[s.weapon].size
  $('explosives').textContent=s.grenades+' frag'
  $('combatNote').hidden=s.elapsed>=noteUntil
  $('hitmark').hidden=!s.hit;$('reloading').hidden=!s.reload
  $('hurt').style.opacity=Math.max(s.hurt*2,s.health<=30?.19+.09*Math.sin(s.elapsed*6):0)
  const arcs=[]
  for(const e of s.enemies){
   const d=Math.hypot(e.x-s.x,e.z-s.z)
   if(d>12)continue
   const a=Math.atan2(s.x-e.x,s.z-e.z)-s.yaw
   if(Math.cos(a)>.79)continue
   arcs.push('conic-gradient(from '+(a-.22)+'rad,transparent,rgba(255,58,26,'+Math.min(1,1.4-d/10)+') .22rad,transparent .44rad)')
  }
  $('bearing').style.background=arcs.join(',')
 }
 return {get active(){return active},get fighting(){return live()},get enemies(){return s.enemies},get recoil(){return s.recoil},draw,keydown,arrive,setMode,pause,release,note}
}
