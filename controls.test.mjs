// Run scene setup and input handlers in Node with a minimal DOM and a headless canvas.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
const noop=()=>{},fake=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop})
class El {
 constructor(){Object.assign(this,{dataset:{},children:[],value:'',style:{},classList:{add:noop,remove:noop,toggle:noop},parentElement:{style:{}},setAttribute:noop,scrollIntoView:noop})}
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
Object.assign(global,{innerWidth:360,innerHeight:240,devicePixelRatio:1,location:{search:'?lite'},requestAnimationFrame:noop,addEventListener:(k,fn)=>events[k]=fn,document:{createElement:()=>new El,getElementById:k=>els[k],querySelector:()=>new El,querySelectorAll:k=>k==='[data-mode]'?modes:k==='#list button'?els.list.children:[],addEventListener:noop}})
const instrument=readFileSync('src/play.js','utf8').replace('requestAnimationFrame(loop)\n}',`requestAnimationFrame(loop)
}`).replace('requestAnimationFrame(loop)\nconst reveal',`requestAnimationFrame(loop)
 globalThis.testGame={step(dt){t+=dt;step(dt)},get status(){return [touring,stage,target?.name,mode,cam,player.x,player.z,found.size]},player,cast,modeTo,setGuide,visit,places,lookout,home,drone};
const reveal`)
const {outputFiles:[file]}=await build({stdin:{contents:instrument,resolveDir:process.cwd()+'/src'},write:false,bundle:true,format:'esm',loader:{'.jpg':'dataurl'}})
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
g.modeTo(1)
press('v');press('m');assert.ok(els.map.open);assert.equal(els.list.children.length,42)
for(const [q,i] of [['boys gate',8],['girls gate',25],['plain area',28],['main gate',10],['1203',28]]){
 els.find.value=q;els.find.oninput()
 assert.equal(els.destination.textContent,g.places[i].name)
 assert.ok(els.placeRef.href.startsWith('https://'))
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
process.exit(0)
