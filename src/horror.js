// Spatial effects share Campus Ride's master mute and audio context.
export function horror(ctx,master){
 const out=ctx.createGain(),limit=ctx.createDynamicsCompressor()
 limit.threshold.value=-12;limit.ratio.value=5
 out.connect(limit).connect(master)
 const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 function voice(shape,f,end,dur,volume,delay=0,pan=0,cut=0,attack=.006){
  const time=ctx.currentTime+delay,env=ctx.createGain(),stereo=ctx.createStereoPanner()
  stereo.pan.value=pan
  const src=shape==='noise'?ctx.createBufferSource():ctx.createOscillator()
  if(shape==='noise'){src.buffer=noise;src.loop=true}
  else{
   src.type=shape;src.frequency.setValueAtTime(f,time)
   src.frequency.exponentialRampToValueAtTime(end,time+dur)
  }
  if(cut){
   const filter=ctx.createBiquadFilter()
   filter.type=shape==='noise'?'bandpass':'lowpass'
   filter.frequency.setValueAtTime(cut,time)
   filter.frequency.exponentialRampToValueAtTime(cut*.43,time+dur)
   filter.Q.value=shape==='noise'?.74:2
   src.connect(filter).connect(env)
  }else src.connect(env)
  env.gain.setValueAtTime(0,time);env.gain.linearRampToValueAtTime(volume,time+attack)
  env.gain.exponentialRampToValueAtTime(.0001,time+dur)
  env.connect(stereo).connect(out)
  src.start(time,shape==='noise'?Math.random()*2:0);src.stop(time+dur+.02)
 }
 const hiss=(cut,d,v,delay=0,pan=0,attack=.003)=>voice('noise',1,1,d,v,delay,pan,cut,attack)
 function cue(kind,i,s){
  switch(kind){
   case 'fire':{
    const k=[1,.87,1.6][i]
    hiss(3300,.17*k,1.3);hiss(670,.56*k,1.9);hiss(1250,.65*k,.42,.095,-.43);hiss(875,.85*k,.22,.19,.51)
    voice('triangle',172/k,38,.38*k,1.1);hiss(5230,.12,.28,.17,.51);break
   }
   case 'blast':
    voice('sine',125,22,1.67,1.55);hiss(1500,.98,2.2);hiss(256,2.74,3.2,.04);hiss(3400,1.7,.48,.23,.32);break
   case 'throw':hiss(1800,.4,.43);hiss(6320,.1,.53,.12);break
   case 'impact':case 'kill':hiss(823,.23,.64);voice('triangle',116,44,.18,.33);break
   case 'step':hiss(310,.21,.51);hiss(2400,.16,.086,.03);break
   case 'lunge':{
    const pan=Math.sin(Math.atan2(s.x-i.x,s.z-i.z)-s.yaw)
    const pitch=i.fast?187:i.brute?78:123
    for(const f of [pitch,pitch*.51,pitch*1.026])voice('sawtooth',f,f*.36,.72,.175,0,pan,1020,.08)
    hiss(1840,.68,.36,.02,pan,.08)
    for(let j=0;j<5;j++)hiss(572-j*47,.125,.37,j*.076,pan)
    break
   }
   case 'hurt':voice('sawtooth',125,31,.41,.47,0,0,440);hiss(504,.39,.86);break
   case 'reload':hiss(1600,.22,.47);hiss(4580,.15,.34,.15);hiss(1200,.27,.64,.64);break
   case 'equip':hiss(2900,.18,.41);hiss(1570,.105,.61,.086);break
   case 'supply':voice('sine',570,590,.28,.16);voice('sine',870,925,.39,.16,.08);break
   case 'lost':case 'start':voice('sawtooth',88,29,2.7,.51,0,0,186,.12);hiss(231,2.8,.6);break
   case 'won':case 'clear':
    for(const [i,n] of [110,165,220,277,330].entries())voice('triangle',n,n,2.7,.37,i*.15,0,0,.065)
  }
 }
 // Far-off sounds of a campus that has fallen: screams, a siren, metal, whispering.
 function distant(kind){
  const pan=Math.random()*1.6-.8
  if(kind===0){
   const f=700+Math.random()*350
   for(const r of [1,1.013,.497])voice('sawtooth',f*r,f*r*.42,1.6+Math.random()*.6,.05,0,pan,2300,.12)
   hiss(2600,1.4,.08,0,pan,.1)
  }else if(kind===1){
   for(let i=0;i<4;i++){voice('sine',620,790,.95,.045,i*1.9,pan,0,.4);voice('sine',790,620,.95,.045,i*1.9+.95,pan,0,.3)}
  }else if(kind===2){
   voice('triangle',190,52,.9,.32,0,pan,900);hiss(2100,.5,.35,0,pan);hiss(5200,1.3,.07,.05,pan,.01)
   voice('triangle',140,47,.7,.16,.32,pan,700)
  }else{
   for(let j=0;j<9;j++)hiss(2400+Math.random()*1500,.18+Math.random()*.2,.11,j*.17+Math.random()*.1,pan*1.2,.06)
  }
 }
 let growl=0,beat=0,drone=0,last=0,omen=6
 function update(s){
  if(s.elapsed<=last){growl=beat=drone=0;omen=s.elapsed+6}last=s.elapsed
  if(s.elapsed>=omen){omen=s.elapsed+9+Math.random()*13;distant(Math.floor(Math.random()*4))}
  if(s.elapsed>=drone){
   drone=s.elapsed+4.8
   for(const f of [49,49.65,73.4,103.7])voice('triangle',f,f*.986,9,.092,0,0,0,2.47)
   hiss(407,8,.22,0,-.25,2.2)
   voice('sawtooth',289,236,5,.029,1,.57,460,1.25)
  }
  if(s.elapsed>=beat&&s.health<=40){
   beat=s.elapsed+.72
   for(const i of [0,.17])voice('sine',88,38,.31,.54,i)
  }
  if(s.elapsed>=growl&&s.enemies.length){
   let nearest=Infinity,pan=0
   for(const e of s.enemies){
    const x=s.x-e.x,z=s.z-e.z,d=Math.hypot(x,z)
    if(d>=nearest)continue
    nearest=d;pan=Math.sin(Math.atan2(x,z)-s.yaw)
   }
   growl=s.elapsed+.52+Math.min(1.85,nearest*.109)+Math.random()*.48
   const v=.5/(1+nearest*.122),f=71+Math.random()*42
   for(const ratio of [1,1.042,.497])voice('sawtooth',f*ratio,f*ratio*.52,1.27,v*.51,0,pan,670,.19)
   hiss(945,1.25,v*.92,.08,pan,.26)
   for(let j=0;j<8;j++)hiss(580-j*32,.15,v*.68,.12+j*.066,pan)
  }
 }
 function active(enabled){out.gain.setTargetAtTime(+enabled,ctx.currentTime,.027)}
 return {cue,update,active}
}
