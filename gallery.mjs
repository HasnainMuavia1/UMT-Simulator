import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
const {outputFiles:[src]}=await build({stdin:{contents:"export * from './src/world.js';export * from './src/references.js'",resolveDir:process.cwd()},format:'esm',write:false,bundle:true})
const {places,refs,referencesFor}=await import('data:text/javascript;base64,'+Buffer.from(src.contents).toString('base64'))
const external=process.argv[2]
const groups=[
 ['Entrances',[10,25,8,17,34]],
 ['Zero Point',[28,18]],
 ['Buildings',[0,12,14,2,3,4,5,6,11,13,15,16,19,22,26,29]],
 ['Grounds & roads',[40,1,23,27,37,7,41,39,33]],
 ['Shops & services',[9,20,21,30,31,32,35,36,24,38]]
]
const extras={10:[['Approach along UMT Road',54],['View into Palm Drive',55],['Sunset','10_1']],28:[['Side profile',51],['View from the hedge',52],['From above',53],['Wing and tail',57]],7:[['Night','7_2'],['Monsoon at night','7_2_2']],39:[['Roadside runoff','39_0_2']],40:[['Evening','40_1']],0:[['Sunset','0_1']],14:[['Sunset','14_1']]}
const ordered=groups.flatMap(([group,ids])=>ids.map(i=>({...places[i],group})))
assert.deepEqual(ordered.map(p=>p.i).sort((a,b)=>a-b),places.map(p=>p.i))
const dir=external||'gallery'
mkdirSync(dir,{recursive:true})
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let n=0
function image(key,name,secondary=false){
 const filename=key+'.jpg',image=readFileSync(external?external+'/'+filename:'gallery/'+filename)
 n++
 return '<button class="shot" aria-label="Enlarge '+esc(name)+'"><img loading="lazy" width="1440" height="810" alt="'+esc(name)+'" src="'+(external?'data:image/jpeg;base64,'+image.toString('base64'):filename)+'">'+(secondary?'<span>'+esc(name)+'</span>':'')+'</button>'
}
function link([text,url]){return '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(text)+' ↗</a>'}
const cards=ordered.map(({i,name,group,note})=>{
 const references=referencesFor(i);assert.ok(references.length&&references.every(v=>v&&v[1].startsWith('https://')))
 const extra=extras[i]
 return '<article data-area="'+esc(group)+'" data-search="'+esc((name+' '+note+' '+(i===28?'plain area aircraft aeroplane airplane':'')).toLowerCase())+'">'+image(i,name)+'<div class="copy"><small>'+esc(group)+' &nbsp; / &nbsp; Map '+String(i+1).padStart(2,'0')+'</small><h2>'+esc(name)+'</h2><p>'+esc(note)+'</p>'+(extra?'<details class="angles"><summary>More views ('+extra.length+')</summary><div class="extras">'+extra.map(([t,k])=>image(k,t,true)).join('')+'</div></details>':'')+'<details><summary>Online references</summary><nav>'+references.map(link).join('')+'</nav></details></div></article>'
}).join('')
let html=`<!doctype html><html lang="en"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>UMT Lahore · Campus Ride gallery</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f4f3ed;color:#162f3f;font:16px/1.5 system-ui,sans-serif}header{background:#112e41;color:#fff;padding:39px 5vw 34px}header p{color:#d3e0ea;max-width:740px;margin:10px 0 0}header small{color:#f5ca69}h1,h2,p{margin:0}h1{font:normal clamp(34px,5.5vw,66px)/1.2 Georgia,serif;letter-spacing:-.03em;margin:8px 0}small{font-size:11px;font-weight:740;letter-spacing:.12em;text-transform:uppercase;color:#31695e}main{padding:25px 5vw 46px;max-width:1900px;margin:auto}#controls,#filters{display:flex;gap:7px;align-items:center;flex-wrap:wrap}#controls{justify-content:space-between;margin-bottom:16px}input,#filters button{font:inherit;border-radius:7px;padding:10px 14px;color:inherit;border:1px solid #bfc9c6;background:transparent}input{width:min(100%,320px);background:white}button,summary{cursor:pointer}#filters button{font-size:14px;padding:9px 13px;font-weight:560}#filters button.on{background:#164f48;color:white;border-color:#164f48}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,360px),1fr));gap:22px;align-items:start}article{background:#fff;border:1px solid #dddcd4;border-radius:10px;overflow:hidden}.shot{padding:0;width:100%;border:0;background:none;display:block;text-align:left;font:inherit;color:inherit}.shot img{width:100%;height:auto;display:block;cursor:zoom-in}.copy{padding:16px 20px}h2{font:normal 27px/1.15 Georgia,serif;margin:5px 0 10px}.copy p{font-size:15px;color:#435868;margin-bottom:14px}.copy details{font-size:14px;border-top:1px solid #e4e6e0;padding:10px 0 2px}summary{font-weight:620}details+details{margin-top:6px}nav{display:grid;gap:8px;margin:10px 0}a{color:#126364;text-underline-offset:3px}.extras{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding-top:10px}.extras span{font-size:12px}dialog{width:min(96vw,1600px);padding:0;border:0;background:#0d202e;color:white;border-radius:8px}dialog::backdrop{background:#08131ee6}dialog img{display:block;max-width:100%;max-height:80vh;margin:auto}dialog form{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 16px}dialog button{background:none;color:white;font:inherit;border:1px solid #839199;border-radius:6px;padding:6px 12px}#count{font-size:14px;margin:0 0 12px}footer{margin:28px 0 0;padding:22px 0;border-top:1px solid #bdc6c5}footer nav{grid-template-columns:repeat(auto-fill,minmax(255px,1fr));font-size:14px}
</style>
<header><small>Campus Ride &nbsp; / &nbsp; Lahore &nbsp; / &nbsp; Edition 03</small><h1>UMT in ${n} views</h1>
<p>Explore 42 stops in the 3D model. Select an image to enlarge it. The online links lead to photographs, videos and plans of the campus. Some show the surrounding area. Building dimensions, gate spacing and smaller paths are estimates.</p></header>
<main><div id="controls"><input id="q" placeholder="Search the campus" aria-label="Search the campus" type="search"><div id="filters">${['All',...groups.map(g=>g[0])].map((s,i)=>'<button class="'+(i?'':'on')+'" aria-pressed="'+!i+'">'+esc(s)+'</button>').join('')}</div></div><p id="count" aria-live="polite">42 stops</p><div class="grid">${cards}</div>
<footer><details><summary>All ${refs.length} reference links</summary><nav>${refs.map(link).join('')}</nav></details></footer></main>
<dialog><form method="dialog"><strong></strong><button>Close</button></form><img alt=""></dialog>
<script>
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
let group="All"
function filter(){
 let n=0
 for(const card of all("article")){
  card.hidden=!(group==="All"||card.dataset.area===group)||!card.dataset.search.includes($("#q").value.trim().toLowerCase())
  n+=Number(!card.hidden)
 }
 $("#count").textContent=n?n+(n===1?" stop":" stops"):"No matching stops. Try a shorter name or select All."
}
$("#q").oninput=filter
for(const b of all("#filters button"))b.onclick=()=>{group=b.textContent;for(const c of all("#filters button")){c.classList.toggle("on",b===c);c.setAttribute("aria-pressed",String(b===c))}filter()}
for(const s of all(".shot"))s.onclick=()=>{
 const im=s.querySelector("img"),dst=$("dialog img");dst.src=im.src;dst.alt=im.alt;$("dialog strong").textContent=im.alt;$("dialog").showModal()
}
$("dialog").onclick=e=>{if(e.target===$("dialog")||e.target===$("dialog img"))$("dialog").close()}
</script></html>`
writeFileSync(external?external+'/UMT-Campus-Gallery-v3.html':'gallery/index.html',html)
console.log('Gallery',ordered.length,'stops',n,'images',refs.length,'links')
