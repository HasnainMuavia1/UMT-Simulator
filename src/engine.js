// The car engine, built from real recordings (CC0, Freesound; see README):
// a 1985 Ford Mustang V8 idling, a Maserati GranTurismo V8 cruising and a BMW M6 under load,
// each cut into a seamless loop. The loops are crossfaded and pitched with rpm, rpm follows
// the real speed through five gears, and the starter is a real crank and catch.
import idleUrl from './sound/engine-idle.mp3'
import midUrl from './sound/engine-mid.mp3'
import highUrl from './sound/engine-high.mp3'
import startUrl from './sound/engine-start.mp3'

// Gear tops in m/s (the car reaches 25 m/s, or 36 with Shift).
const gears=[0,6,12,19,27,37]
// Each loop: file, loop start and end in seconds, and the rpm it was recorded at.
const layers=[[idleUrl,.25,3.1867,900],[midUrl,.25,2.6261,2200],[highUrl,.25,1.694,3600]]
const ramp=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)))

export function engine(ctx,master){
 const out=ctx.createGain();out.gain.value=0;out.connect(master)
 const amp=v=>{const g=ctx.createGain();g.gain.value=v;return g}
 const filter=(type,f,q=.7)=>{const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b}
 const decode=url=>fetch(url).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>ctx.decodeAudioData(b,ok,no)))
 // Engine bus: a touch of saturation under load, a tone filter that opens with rpm and throttle.
 const shaper=ctx.createWaveShaper(),curve=new Float32Array(1024)
 for(let i=0;i<1024;i++){const x=i/511.5-1;curve[i]=Math.tanh(x*1.6)/Math.tanh(1.6)}
 shaper.curve=curve
 const drive=amp(1),tone=filter('lowpass',2400,.5),punch=filter('peaking',95,.9),engineGain=amp(0)
 punch.gain.value=3
 drive.connect(shaper).connect(tone).connect(punch).connect(engineGain).connect(out)
 const voices=layers.map(([url,a,b,ref])=>{
  const g=amp(0),v={g,ref,src:null};g.connect(drive)
  decode(url).then(buf=>{const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;s.loopStart=a;s.loopEnd=b
   s.connect(g);s.start(0,a+Math.random()*(b-a));v.src=s}).catch(()=>{})
  return v
 })
 let starter=null;decode(startUrl).then(b=>starter=b).catch(()=>{})
 // Tyres on asphalt and wind at speed.
 const len=ctx.sampleRate*2,nb=ctx.createBuffer(1,len,ctx.sampleRate),data=nb.getChannelData(0)
 for(let i=0;i<len;i++)data[i]=Math.random()*2-1
 const noise=()=>{const s=ctx.createBufferSource();s.buffer=nb;s.loop=true;s.start(0,Math.random()*1.5);return s}
 const roar=filter('lowpass',480,.6),roarGain=amp(0);noise().connect(roar).connect(roarGain).connect(out)
 const wind=filter('bandpass',1300,.5),windGain=amp(0);noise().connect(wind).connect(windGain).connect(out)
 function pop(){
  const t=ctx.currentTime,s=noise(),b=filter('bandpass',700+Math.random()*900,1.4),g=amp(0)
  s.connect(b).connect(g).connect(out)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+.06);s.stop(t+.1)
 }
 let rpm=900,gear=1,last=0,throttle=0,shift=0,popAt=0,on=false,quiet=9,wake=0
 function update(speed,pedal,active,dt,heard=true){
  const now=ctx.currentTime
  if(!active){out.gain.setTargetAtTime(0,now,.12);on=false;quiet+=dt;rpm=900;gear=1;return}
  if(!on){
   on=true
   // A fresh start (not just a camera change): crank the starter, then the engine catches.
   if(quiet>1.5&&starter&&heard){const s=ctx.createBufferSource();s.buffer=starter;s.connect(out);s.start();wake=now+1.15;rpm=900}
   quiet=0
  }
  out.gain.setTargetAtTime(heard?1:0,now,.08)
  const accel=dt>0?(speed-last)/dt:0;last=speed
  const want=Math.max(pedal>0?1:0,Math.min(1,Math.max(0,accel/5)))
  throttle+=(want-throttle)*Math.min(1,dt*(want>throttle?8:3.5))
  // Gear from speed, with a little hysteresis so it does not hunt.
  while(gear<5&&speed>gears[gear]+.4)gear++,shift=.22
  while(gear>1&&speed<gears[gear-1]-.8)gear--
  const span=gears[gear]-gears[gear-1],frac=Math.max(0,Math.min(1.08,(speed-gears[gear-1])/span))
  let target=speed<.4?900+throttle*1900:1800+frac*4500+throttle*300
  if(shift>0){shift-=dt;target*=.7}
  rpm+=(target-rpm)*Math.min(1,dt*(target>rpm?4.5:6))
  // Crossfade the three recordings by rpm (equal power), each pitched from where it was recorded.
  const w=[1-ramp(rpm,1150,1900),ramp(rpm,1150,1900)*(1-ramp(rpm,2900,3800)),ramp(rpm,2900,3800)]
  voices.forEach((v,i)=>{
   v.g.gain.setTargetAtTime(Math.sqrt(w[i]),now,.06)
   if(v.src)v.src.playbackRate.setTargetAtTime(Math.max(.6,Math.min(2.2,rpm/v.ref)),now,.04)
  })
  const high=Math.min(1,rpm/6500),starting=now<wake
  drive.gain.setTargetAtTime(.9+.9*throttle,now,.05)
  tone.frequency.setTargetAtTime(1300+throttle*3800+high*3500,now,.06)
  engineGain.gain.setTargetAtTime(starting?0:(.9+.45*throttle)*(.75+.4*high)*(shift>0?.72:1)*.78,now,starting?.02:.12)
  roarGain.gain.setTargetAtTime(Math.min(.06,speed*.0026),now,.2)
  windGain.gain.setTargetAtTime(Math.min(.035,speed*speed*.00005),now,.2)
  // Lifting off at high revs crackles through the exhaust.
  if(throttle<.15&&rpm>3400&&now>popAt&&Math.random()<dt*6){popAt=now+.07;pop()}
 }
 return {update}
}
