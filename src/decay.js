import * as T from 'three'

// Generate a seamless relief mask in metres once. Dark cores, chipped rims and
// discoloured runoff all follow the same fracture, including across tile edges.
export function fractures(){
 const c=document.createElement('canvas'),N=1536
 c.width=c.height=N
 const g=c.getContext('2d')
 let seed=618
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 g.fillStyle='#eeeeee';g.fillRect(0,0,N,N)
 function split(x,y,a,len,w,depth){
  const pts=[[x,y]]
  for(let i=0;i<len;i++){
   const dir=a+(rand()-.5)*1.98,step=4+rand()*15
   x+=Math.cos(dir)*step;y+=Math.sin(dir)*step
   pts.push([x,y])
   if(depth&&rand()<.108)split(x,y,a+(rand()<.5?-1:1)*(.5+rand()*.9),Math.max(4,(len-i)*.59),w*.49,depth-1)
   a+=(rand()-.5)*.42
  }
  for(const [scale,offset,color] of [[5,0,'#86746644'],[2,0,'#66584da0'],[1.1,.45,'#ffffff'],[1,0,'#130f0e']]){
   g.strokeStyle=color;g.lineCap='round'
   for(let j=1;j<pts.length;j++){
    const [x,y]=pts[j-1],[u,v]=pts[j],r=w*(1-j/pts.length*.92)*(.7+rand()*.6)
    g.lineWidth=Math.max(.45,r*scale)
    const dx=-N*Math.floor(x/N),dy=-N*Math.floor(y/N)
    const xs=x+dx,ys=y+dy
    for(const mx of xs<60?[0,N]:xs>N-60?[0,-N]:[0])for(const my of ys<60?[0,N]:ys>N-60?[0,-N]:[0]){
     g.beginPath();g.moveTo(xs+mx+offset*r,ys+my+r*offset)
     g.lineTo(u+dx+mx+offset*r,v+dy+my+r*offset);g.stroke()
     if(scale===1&&r>2&&rand()<.35){
      g.fillStyle='#372f2b';g.beginPath();g.moveTo(xs+mx,ys+my)
      g.lineTo(xs+mx+r*(rand()-.5)*4,ys+my+r*rand());g.lineTo(u+dx+mx,v+dy+my);g.fill()
     }
    }
   }
  }
 }
 for(let i=0;i<23;i++)split(rand()*N,rand()*N,rand()*6.28,22+rand()*65,3+rand()*7,2)
 const map=new T.CanvasTexture(c)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 return map
}

// Keep the hoist sewn to the pole, with separate, ragged strips at the fly.
export function tornCloth(tex,seed){
 const c=document.createElement('canvas')
 c.width=288;c.height=192
 const g=c.getContext('2d')
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 g.drawImage(tex.image,0,0);g.fillStyle='#49302866';g.fillRect(0,0,288,192)
 for(let j=0;j<1150;j++){
  g.fillStyle=rand()<.4?'#1f120f60':'#bd956636';g.fillRect(rand()*288,rand()*192,rand()*12,rand()*3)
 }
 g.globalCompositeOperation='destination-out';g.fillStyle='black'
 let reach=12
 for(let y=0;y<192;y++){
  if(rand()<.11)reach=12+rand()*77
  g.fillRect(288-reach-rand()*16,y,132,1)
 }
 for(let k=0;k<16;k++){
  let x=288,y=rand()*192
  g.beginPath();g.moveTo(x,y)
  const length=50+rand()*154
  for(let j=0;j<length;j+=6)g.lineTo(x-j,y+=rand()*5-2.5)
  g.lineTo(x,y+2+rand()*9);g.fill()
 }
 for(let i=0;i<34;i++){
  g.beginPath();g.ellipse(48+rand()*224,rand()*192,1+rand()*9,.5+rand()*4,rand()-.5,0,Math.PI*2);g.fill()
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
