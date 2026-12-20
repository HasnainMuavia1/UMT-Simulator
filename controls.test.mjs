// Run scene setup and input handlers in Node with a minimal DOM and a headless canvas.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
const noop=()=>{},fake=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop})
class El {
 constructor(){Object.assign(this,{dataset:{},children:[],value:'',style:{},classList:{add:noop,remove:noop,toggle:noop},parentElement:{style:{}},setAttribute:noop,scrollIntoView:noop,addEventListener:noop,removeEventListener:noop,focus:noop,setPointerCapture:noop,hasPointerCapture:()=>false,getBoundingClientRect:()=>({left:0,top:0,width:1,height:1})})}
 getContext(t){return t==='2d'?fake:null}
 get firstElementChild(){return this.children[0]??new El}
 get lastElementChild(){return this.children.at(-1)??new El}
 appendChild(c){this.children.push(c)}
 replaceChildren(){this.children=[]}
 querySelector(){return new El}
 showModal(){this.open=true}
 close(){this.open=false}
}
const els={},events={}
for(const [,k] of readFileSync('src/page.html','utf8').matchAll(/id="([^"]+)"/g))els[k]=new El
els.gate.hidden=true
els.weather.children=Array.from({length:5},()=>new El)
const modes=[0,1,2].map(mode=>Object.assign(new El,{dataset:{mode}}))
Object.assign(global,{innerWidth:360,innerHeight:240,devicePixelRatio:1,location:{search:'?lite'},requestAnimationFrame:noop,addEventListener:(k,fn)=>events[k]=fn,document:{createElement:()=>new El,getElementById:k=>els[k],querySelector:()=>new El,querySelectorAll:k=>k==='[data-mode]'?modes:k==='#list button'?els.list.children:[],addEventListener:noop,documentElement:new El,body:new El,getAnimations:()=>[]}})
const instrument=readFileSync('src/play.js','utf8').replace('requestAnimationFrame(loop)\n}',`requestAnimationFrame(loop)
}`).replace('requestAnimationFrame(loop)\nconst reveal',`requestAnimationFrame(loop)
 globalThis.testGame={step(dt){t+=dt;step(dt)},get status(){return [touring,stage,target?.name,mode,cam,player.x,player.z,found.size]},player,cast,warp,camera,get barefoot(){return barefoot},modeTo,setGuide,visit,places,lookout,home,drone};
const reveal`)
const {outputFiles:[file]}=await build({stdin:{contents:instrument,resolveDir:process.cwd()+'/src'},write:false,bundle:true,format:'esm',loader:{'.jpg':'dataurl','.mp3':'dataurl'}})
await import('data:text/javascript;base64,'+Buffer.from(file.contents).toString('base64'))
const g=global.testGame
assert.ok(g,els.status.textContent)
assert.equal(g.lookout.length,g.places.length)
assert.equal(g.status[2],'Main Gate')
assert.equal(els.marker.hidden,true)
events.keydown({key:'w',target:{},preventDefault:noop})
for(let i=0;i<54;i++)g.step(.05)
events.keyup({key:'w'})
assert.ok(g.player.x<103,'Straight through on the first ride')
function press(key){const e={key,target:{tagName:'BODY'},preventDefault:noop};events.keydown(e);events.keyup(e)}
for(const m of [0,1,2])for(let p of g.places){
 g.modeTo(m);g.visit(p);g.step(.016)
 assert.equal(g.status[3],m,'keeps the ride at '+p.name);assert.equal(g.status[4],0)
 assert.ok(g.cast.rides[m].root.visible,'ride '+m+' visible at '+p.name)
 if(m<2)assert.ok(Math.hypot(g.player.x-p.sx,g.player.z-p.sz)<.02,'spawn at '+p.name)
}
function advance(n){
 events.keydown({key:'w',target:{},preventDefault:noop})
 for(let j=0;j<n;j++)g.step(.05)
 events.keyup({key:'w'})
}
g.modeTo(1);g.warp(-7,98,Math.PI);advance(32)
assert.ok(g.player.z>99&&g.player.z<99.59,'Bicycle stops outside')
g.modeTo(0);advance(30)
assert.ok(g.player.z>102&&g.barefoot)
const walker=g.cast.rides[0]
assert.ok(walker.root.position.y>.85,'Walk up to the raised landing')
assert.equal(walker.feet.length,2)
assert.ok(walker.feet.every(o=>o.visible)&&walker.shoes.every(o=>!o.visible))
press('2');press('3');assert.equal(g.status[3],0)
advance(170)
assert.ok(g.player.z>129&&g.barefoot,'Main entrance leads through the court and into the prayer hall')
g.player.yaw=-Math.PI/2;advance(72)
assert.ok(g.player.x<-.28&&g.player.x>-.6,'Opaque partition blocks entry')
g.player.yaw=Math.PI/2;g.step(.05)
assert.ok(-g.camera.position.x<0,'Follow camera stays outside the partition')
press('v')
Object.assign(g.drone,{x:3,y:3,z:131});g.step(.05)
assert.ok(g.camera.position.y>11.6,'Free camera stays above the private wing')
g.modeTo(0);g.warp(-7,102,0);advance(30)
assert.ok(!g.barefoot&&walker.feet.every(o=>!o.visible)&&walker.shoes.every(o=>o.visible))
assert.ok(walker.root.position.y<.45,'Descend steps and slope')
console.log('Mosque entry, shoes, walking, private area and cameras passed')
g.modeTo(1)
press('v');press('m');assert.ok(els.map.open);assert.equal(els.list.children.length,42)
for(const [q,i] of [['boys gate',8],['girls gate',25],['plain area',28],['main gate',10],['1203',28],['mosque',13],['SCA',15],['SS2',16],['SST 2',16],['Cohort 2',16]]){
 els.find.value=q;els.find.oninput()
 assert.equal(els.destination.textContent,g.places[i].name)
}
els.find.value='jet';els.find.oninput();els.travel.onclick();assert.equal(g.status[2],g.places[28].name)
for(const b of [...els.weathers.children,...els.clocks.children]){b.onclick();g.step(.033)}
els.weathers.children[0].onclick();els.clocks.children[0].onclick()
press('g');assert.equal(g.status[2],'Main Gate')
els.fromGate.onclick()
events.keydown({key:'w',target:{},preventDefault:noop})
for(let n=0;n<50;n++)g.step(.05)
events.keyup({key:'w'})
assert.ok(g.player.x<100,'White gate transit')
assert.ok(els.record.textContent.includes('fines · 1'))
els.restart.onclick();els.restart.onclick();assert.equal(g.status[7],0)
console.log('Camera, menu, climate, search, driving through white gate, restart passed.')
for(const i of [2,0,1]){
 g.modeTo(i);g.setGuide(true)
 let n=0,last=0,next=0
 for(;g.status[0]&&n<30000;n++){
  g.step(.06)
  if(next!==g.status[1]){next=g.status[1];last=n}
  if(n-last>1900)break
 }
 console.log('Tour result',n,g.status,els.notification.textContent)
 assert.equal(g.status[0],false);assert.equal(g.status[2],undefined);assert.equal(g.status[7],42)
}
console.log('All three guided tours completed.')
// Game Mode: A must go left and D right, on foot and on both rides, as outside Game Mode.
{
 g.setGuide(false);g.modeTo(0);g.warp(82,82,Math.PI/2)
 els.gameMode.onclick();g.step(.016)
 const hold=(keys,n)=>{for(const key of keys)events.keydown({key,target:{tagName:'BODY'},preventDefault:noop});for(let j=0;j<n;j++)g.step(.03);for(const key of keys)events.keyup({key})}
 for(const m of [0,1,2]){
  g.modeTo(m);g.warp(82,82,Math.PI/2);g.step(.016)
  const {x,z,yaw}=g.player,right=[-Math.cos(yaw),Math.sin(yaw)]
  hold(['w','a'],m?70:12)
  const side=(g.player.x-x)*right[0]+(g.player.z-z)*right[1]
  assert.ok(side<-.05,'A goes left in Game Mode on ride '+m+' ('+side.toFixed(2)+')')
  g.warp(82,82,Math.PI/2);g.step(.016)
  hold(['w','d'],m?70:12)
  const side2=(g.player.x-82)*right[0]+(g.player.z-82)*right[1]
  assert.ok(side2>.05,'D goes right in Game Mode on ride '+m+' ('+side2.toFixed(2)+')')
  assert.ok(Math.hypot(g.player.x-82,g.player.z-82)>.8,'ride '+m+' moves in Game Mode')
 }
 els.gameMode.onclick()
 console.log('Game Mode steering passed on foot, bicycle and car')
}
process.exit(0)
