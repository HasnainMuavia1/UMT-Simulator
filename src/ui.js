import {refs} from './references.js'
import {roads,paths,lots,places,minX} from './world.js'
export const $=id=>document.getElementById(id)
const pathsSVG={
 sun:'M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2 M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z', sunset:'M2 17h20M6 21h12M6 14a6 6 0 0 1 12 0 M12 2v3M3 6l2 2m16-2-2 2',
 cam:'M3 6h4l2-3h6l2 3h4q1 0 1 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 1-2M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 menu:'M4 6h16M4 12h16M4 18h16',down:'M6 9l6 6 6-6',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',back:'M5 8l7 7 7-7',forward:'M5 16l7-7 7 7',
 mute:'M11 4 6 9H2v6h4l5 5zM16 10l5 5m0-5-5 5',sound:'M11 4 6 9H2v6h4l5 5zM15 8q4 4 0 8m3-11q7 7 0 14',
 pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 walk:'M15 4a1.6 1.6 0 1 1-3.2 0A1.6 1.6 0 1 1 15 4M6 12l1-4 5-1 4 5h3m-7-5-2 7 4 3 1 5m-5-8-2 5-3 2',
 bike:'M9 16.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0M23 16.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 16.5 9 9h7l3 7.5M9 9l3 7.5H5m7 0L16 9l-1-4h-3M7 7h4',
 car:'M3 11l2.2-5q.4-1 2-1h9.6q1.6 0 2 1l2.2 5M2 13q0-2 2-2h16q2 0 2 2v5H2zM4 18v2h2v-2m12 0v2h2v-2M5 14h2m10 0h2M3 10 1 9m20 1 2-1',
 expand:'M9 4H4v5m11-5h5v5m0 6v5h-5M4 15v5h5',flag:'M5 22V4q4-3 8 0t7 0v10q-4 3-8 0t-7 0',mouse:'M5 9a7 7 0 1 1 14 0v6a7 7 0 1 1-14 0ZM12 6v4',
 x:'M5 5l14 14M19 5 5 19',map:'M2 5 9 2l6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17',
 home:'M3 11l9-8 9 8v10h-6v-7H9v7H3Z',
 cloud:'M7 18a5 5 0 0 1-1-10 6 6 0 0 1 11 1 4.5 4.5 0 1 1 1 9Z',
 rain:'M5 14A5 5 0 0 1 6 5a6 6 0 0 1 11 1 4 4 0 0 1 2 8M8 12l-2 5m7-5-3 9m8-5-2 5',
 fog:'M4 9Q2 5 8 5q6-6 10 1 3 0 3 3M1 13h16m-11 4h16M3 21h14'
}
export const icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+pathsSVG[name]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
for(let i=0;i<=32;i++){let a=(i/32*240-120)*Math.PI/180,r=i%4?57:53;$('ticks').innerHTML+='<path stroke="#fff" opacity=".8" stroke-width="1.4" d="M'+(82+60*Math.sin(a))+' '+(82-60*Math.cos(a))+'L'+(82+r*Math.sin(a))+' '+(82-r*Math.cos(a))+'"/>'}
const len=66*Math.PI*4/3;$('fill').setAttribute('stroke-dasharray',len);$('fill').style.stroke='#ffd052';$('base').style.stroke='inherit';$('base').parentElement.style.stroke='#ffffff66'
export function meter(speed,max){
 $('speed').textContent=Math.round(Math.abs(speed)*3.6)
 $('fill').setAttribute('stroke-dashoffset',len*(1-Math.min(1,Math.abs(speed)/max+.012)))
}
let wait
export function notify(s){clearTimeout(wait);$('notification').textContent=s;$('notification').classList.add('show');wait=setTimeout(()=>$('notification').classList.remove('show'),2600)}
for(let [title,url] of refs){let a=document.createElement('a');a.textContent=title;a.href=url;a.target='_blank';a.rel='noopener noreferrer';document.querySelector('.refs').appendChild(a)}
export function mapDraw(big,player,target,found,focus,points){
 let can=$(big?'plan':'radar'),ctx=can.getContext('2d'),s=big?2.27:2.56,cx=big?400:189,cy=big?412:189
 let xx=x=>cx-s*(x-(big?-16:player.x)),zz=z=>cy+s*(z-(big?31:player.z))
 function circle(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
 function line(x,z,u,v,w,c){ctx.strokeStyle=c;ctx.lineWidth=w*s;ctx.beginPath();ctx.moveTo(xx(x),zz(z));ctx.lineTo(xx(u),zz(v));ctx.stroke()}
 ctx.fillStyle='#aec0b7';ctx.fillRect(0,0,800,840)
 for(let i=-250;i<240;i+=20){line(i,-200,i,250,1.6,'#d8dfd5');line(-250,i,240,i,1.6,'#d8dfd5')}
 ctx.fillStyle='#94c48b';ctx.beginPath();for(let [x,z] of [[-62,-122],[88,-134],[113,82],[116,190],[-139,190],[-107,82]])ctx.lineTo(xx(x),zz(z));ctx.closePath();ctx.fill()
 for(let [x,z,u,v,w] of paths)line(x,z,u,v,w,'#d1dfbd')
 for(let [x,z,u,v,w] of roads){line(x,z,u,v,w+1,'#86a89f');line(x,z,u,v,w,'#fdf6e7')}
 for(let [x,z,w,h] of lots.filter((p,i)=>i!==11)){
  ctx.fillStyle='#8e9ca5';ctx.fillRect(xx(x-w/2)+1,zz(z-h/2)+3,w*s,h*s)
  ctx.fillStyle='#f1d5ab';ctx.fillRect(xx(x-w/2),zz(z-h/2),w*s,h*s)
 }
 ctx.fillStyle='#f1d5ab';ctx.fillRect(xx(-6.8),zz(-55),13.6*s,8*s)
 line(28,-41,28,78,7,'#729dbd');line(-12,26,10,26,3,'#c2bd88')
 for(let i=-98;i<95;i+=7.9)circle(xx(i),zz(76),4.7,'#529864')
 for(let i=-33;i<59;i+=7)circle(xx(minX(i)+7),zz(i),4.8,'#529864')
 if(big){ctx.textAlign='center';ctx.fillStyle='#38724c';ctx.font='bold 17px Arial';ctx.fillText('UMT GREENS',xx(-43),zz(28))}
 if(points?.length){ctx.save();ctx.setLineDash([8,6]);ctx.strokeStyle='#14639e';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(xx(player.x),zz(player.z));for(let [x,z] of points)ctx.lineTo(xx(x),zz(z));ctx.stroke();ctx.restore()}
 line(103,77.3,103,86.7,2.7,'#fff')
 line(103,67.8,103,72,2.7,'#144d99');line(95,-50.5,95,-45.5,2.7,'#144d99')
 line(-90,62,-96,72,1.4,'#e5ecf1');line(-89,70,-98,64,1.1,'#e5ecf1')
 const highlight=big?focus:target
 for(let place of highlight?[...places.filter(p=>p!==highlight),highlight]:places){
  let x=xx(place.x),z=zz(place.z),selected=(big?focus:target)===place
  if(!big&&!selected){circle(x,z,6,'#fff');circle(x,z,4,found.has(place.i)?'#017665':'#284765');continue}
  let r=big?(selected?15:12):12
  if(selected)circle(x,z,r+5,'#ffd052')
  circle(x,z,r+1,'#fff');circle(x,z,r,selected?'#ffd052':found.has(place.i)?'#167b71':'#1d3f5c')
  ctx.textAlign='center';ctx.font='bold 16px Arial';ctx.fillStyle=selected?'#122033':'white';ctx.fillText(big?place.i+1:'•',x,z+5)
 }
 let a=xx(player.x),b=zz(player.z)
 ctx.save();ctx.translate(a,b);ctx.rotate(player.yaw);let ratio=big?.72:1
 ctx.scale(ratio,ratio);circle(0,0,24,'#1c68b832')
 ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(-15,16);ctx.lineTo(0,10);ctx.lineTo(15,16);ctx.closePath();ctx.fillStyle='#1365ca';ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.stroke();ctx.fill();ctx.restore()
 let q=big?53:37;circle(q,big?52:187,19,'#142e4b');ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 21px Arial';ctx.fillText('N',q,big?59:194)
}
