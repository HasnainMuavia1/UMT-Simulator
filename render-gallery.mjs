import {createRequire} from 'module'
import {writeFileSync,mkdirSync} from 'node:fs'
import {build} from 'esbuild'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
global.document={createElement:()=>createCanvas(1,1)}
global.innerWidth=1620;global.innerHeight=900
const {outputFiles:[file]}=await build({stdin:{contents:['art','world','actors','buildings','landscape','software','air','surfaces'].map(n=>'export * from "./src/'+n+'.js"').join(';'),resolveDir:process.cwd()},write:false,format:'esm',bundle:true,loader:{'.jpg':'dataurl'}})
const b=await import('data:text/javascript;base64,'+Buffer.from(file.contents).toString('base64'))
b.buildings();b.landscape();const cast=b.actors();b.bake(b.city)
const w=+process.env.W||1440,h=Math.round(w*.5625),c=createCanvas(w,h),r=b.software(c,true)
r.setSize(w,h);const camera=new b.T.PerspectiveCamera(57,w/h,.045,740),sky=b.atmosphere(r,camera)
const poses={10:[117.7,1.61,82,1.34,.052],51:[-84.84,3.83,76.76,.738,.024],52:[-102,5.93,81.7,-.54,-.239],53:[-95,14.5,83.8,-.10,-.65],54:[117.9,2.34,88.2,1.01,.041],55:[116.8,2.45,80.1,1.56,.068],56:[-83,2.53,73.77,.99,.106],57:[-105,2.26,72.3,-1.19,.154],25:[115.3,1.95,71,1.47,.062],8:[104.2,1.72,-46.3,1.39,.06]}
mkdirSync('gallery',{recursive:true})
const ids=process.argv.length>2?process.argv.slice(2):[...b.places.map(p=>String(p.i)),'51','52','53','54','55','57','10_1','7_2','7_2_2','39_0_2','40_1','0_1','14_1']
for(let id of ids){
 let [n,k,l]=id.split('_').map(Number),p=b.places[n]
 const [x,y,z,a,u]=poses[n]||[p.sx,1.82,p.sz,p.yaw,[.13,.06,.23,.27,.24,.23,.23,0,0,.02,0,.15,.24,.13,.24,.19,.33,.035,.14,.16,.02,.05,.19,.12,0,.065,.145,.018,.12,.195,.137,.115,.134,.16,.139,.154,.02,.021,0,.01,.01,0][n]]
 camera.position.set(-x,y,z);camera.rotation.set(u,-a,0,'YXZ');camera.updateMatrixWorld()
 cast.rides.forEach(a=>a.root.visible=false);cast.umbrellas.forEach(a=>a.visible=l===2)
 sky.set(k||0,l||0);sky.update(7,0,{x,z,yaw:a},0);cast.update(7,x,z,camera);b.wave(7)
 const time=performance.now()
 r.render(b.world,camera)
 writeFileSync('gallery/'+id+'.jpg',c.toBuffer('image/jpeg',93));console.log(id,Math.round(performance.now()-time))
}
