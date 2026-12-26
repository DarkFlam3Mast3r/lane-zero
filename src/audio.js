// Physical cues. Triggered only on demand. No recorded score or remote sound files.
// Each sound uses a direct signal and a short, decorrelated tiled-room response.
let audioOn=false,audioCtx,soundLab,lastChirp=-100
function createFoley(ctx){
 let seed=195668
 function r(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const sr=ctx.sampleRate,env=ctx.createGain(),room=ctx.createConvolver(),wet=ctx.createGain()
 const comp=ctx.createDynamicsCompressor()
 comp.threshold.value=-19;comp.knee.value=14;comp.ratio.value=3;comp.attack.value=.003;comp.release.value=.26
 const ir=ctx.createBuffer(2,floor(sr*4.51),sr),hiss=ctx.createBuffer(1,3*sr,sr)
 for(let ch=0;ch<2;ch++){
  let data=ir.getChannelData(ch),lp=0,h=0
  for(let i=0;i<data.length;i++){
    lp=.51*lp+.49*(2*r()-1)
    h=.78*h+.22*lp
    data[i]=(lp*.32+h*.68)*Math.pow(1-i/data.length,4.62)*clamp((i/sr-.011)*36.)
  }
  for(let i=0;i<16;i++){
    const t=.017+(i+r()*.56)*.011
    data[floor(t*sr)]+=4.3*exp(-t*9.33)*(r()>.5?1:-1)
  }
 }
 for(let i=0,a=hiss.getChannelData(0);i<a.length;i++)a[i]=r()*2-1
 room.buffer=ir;wet.gain.value=.774;env.gain.value=.905
 env.connect(room);room.connect(wet);wet.connect(comp);env.connect(comp);comp.connect(ctx.destination)
 function pan(node,d){
   if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=clamp(d,-1,1);node.connect(p);p.connect(env)}
   else node.connect(env)
 }
 function impact(start,f,endF,amp,decay,d=0,attack=.004,wave='sine'){
   const o=ctx.createOscillator(),v=ctx.createGain()
   o.type=wave;o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(endF,start+decay*.65)
   v.gain.setValueAtTime(.00001,start);v.gain.exponentialRampToValueAtTime(max(.0001,amp),start+attack)
   v.gain.exponentialRampToValueAtTime(.00001,start+decay)
   o.connect(v);pan(v,d);o.start(start);o.stop(start+decay+.019)
 }
 function shhh(start,f,q,amp,duration,d=0,attack=.008,finish=.53){
   const source=ctx.createBufferSource(),v=ctx.createGain(),filter=ctx.createBiquadFilter()
   source.buffer=hiss;source.loop=true;filter.type='bandpass';filter.Q.value=q
   filter.frequency.setValueAtTime(f,start);filter.frequency.exponentialRampToValueAtTime(max(57,f*finish),start+duration)
   v.gain.setValueAtTime(.00001,start)
   v.gain.linearRampToValueAtTime(amp,start+attack);v.gain.exponentialRampToValueAtTime(.00001,start+duration)
   source.connect(filter);filter.connect(v);pan(v,d);source.start(start,r()*2.9);source.stop(start+duration+.01)
 }
 function pearl(start,pan,size,weight=1){
   // A short expanding bubble, followed by the tiny capillary spray
   let base=(461+1432*r())/size,bend=1.113+.973*r()
   let amp=(.013+r()*.042)*weight,len=(.039+.056*r())*size
   impact(start,base,base*bend,amp,len,pan,.0028)
   impact(start+.0007,base*1.76,base*2.101,amp*.31,len*.67,pan,.003)
   shhh(start+.001,base*.816,2.17,amp*1.046,.159*size,pan,.003)
 }
 function splash(t,d,force){
   impact(t+.016,142,206,.039*force,.26,d,.013)
   shhh(t,427,.957,.238*force,.73,d,.026)
   shhh(t+.003,3168,1.722,.105*force,.813,d,.018)
   shhh(t+.082,1044,1.133,.13*force,1.41,d-.16,.067)
   shhh(t+.199,6643,.67,.036*force,1.31,d+.18,.117)
   for(let i=0;i<27;i++){
     const q=r(),at=t+.014+q*q*.931
     const x=d+(r()-.5)*.51
     pearl(at,x,(1.42-q*.68)*(.735+r()*.569),(.93-.35*q)*force)
     if(i%3===1)shhh(at+.01,2134+r()*2980,2.5,.05*force,.142,x,.002)
   }
 }
 function ringBell(start,f,amp,d,release=1){
   const tap=[1,1.009,1.453,2.07,2.72,3.141,4.166,4.738,5.93,6.16]
   for(let i=0;i<tap.length;i++){
     const hz=f*tap[i]
     impact(start,hz,hz*(.999+r()*.002),[1,.353,.24,.41,.28,.224,.16,.081,.07,.051][i]*amp,release*[1.486,1.67,1.07,1.306,.451,.74,.49,.381,.225,.56][i],d,.002)
   }
 }
 function paper(t,x,strength=1){
   shhh(t,884,.653,.068*strength,1.436,x,.214)
   shhh(t+.11,3815,1.42,.053*strength,1.52,x+.077,.089,1.17)
   for(let i=0;i<11;i++){
     let at=t+.053+r()*.398
     shhh(at,1356+r()*3422,1.19,.016*strength,.21+r()*.43,x-.18+.42*r(),.021)
   }
 }
 function foley(name,start,position=0){
  let d=position
  if(name==='drop')splash(start,d,.841)
  if(name==='dew'){
    for(let j=0;j<6;j++)pearl(start+pow(r(),1.8)*1.41,d+.28*(r()-.5),.691+r(),.308)
    shhh(start,885,1.16,.056,1.97,d,.137)
  }
  if(name==='fin'){
    shhh(start,242,.88,.22,3.673,d-.243,.737,.37)
    shhh(start+.12,893,1.6,.067,2.79,d+.3,.587)
    shhh(start+.15,566,.59,.071,2.69,d-.23,.907,2.1)
    for(let j=0;j<13;j++)pearl(start+1.61*r(),d+.49*(r()-.5),1.73+r(),.346)
  }else if(name==='tick'){
    impact(start,1143,638,.061,.069,d,.002)
    impact(start,452,413,.093,.116,d,.001)
    shhh(start+.008,2434,1.06,.094,.13,d)
    shhh(start+.046,1464,1.17,.074,.092,d)
  }else if(name==='ring'){
    for(let j=0;j<2;j++)for(let i=0;i<11;i++){
     const t=start+j*1.151+i*.052+r()*.003
     ringBell(t,(i%2?838:1031)+r()*4,.036,d+.21,i>=9?.882:.529)
     shhh(t,3894,1.71,.081,.13,d+.19)
     impact(t+.006,182,119,.036,.061,d+.21,.003)
    }
  }else if(name==='line'){
    shhh(start,1631,1.12,.156,.145)
    impact(start+.016,171,94,.103,.164)
    shhh(start+.053,1357,.817,.051,4.692,.0,.057)
    for(let i=0;i<2;i++)impact(start+.16,419+i*23,419+i*23,.025,.751,.011,.043)
    for(let j=0;j<15;j++)shhh(start+.13+r()*2.49,745+r()*6849,.69,.013,.116,.013,.001)
  }else if(name==='step'){
    for(let i=0;i<11;i++){
      const t=start+.491*i+r()*.054,x=i%2?.18:-.18
      shhh(t,267+r()*119,.78,.205,.311,x)
      shhh(t+.043,914+r()*417,1.16,.07,.191,x)
      impact(t,114+r()*22,54,.083,.287,x,.008)
      if(i<3)splash(t+.013,x,.314)
    }
  }else if(name==='bell'){
    for(let i=0;i<26;i++){
      const at=start+.0381*i+r()*.003
      ringBell(at,593+r()*5,.023,-.494,1.43)
      shhh(at,1819+r()*1024,2.413,.034,.13,-.43)
    }
  }else if(name==='tuner'){
    shhh(start+.043,2581,.48,.055,1.083,-.11,.119)
    shhh(start+.293,5127,.53,.102,.41,.027,.133)
    impact(start+.344,83,46,.116,.479)
    impact(start+.347,3916,2779,.028,.102,.056)
  }else if(name==='rain'){
    for(let k=0;k<20;k++){
      let at=start+.149*k+r()*.29
      shhh(at,1907+r()*7110,.867,.013,.558,r()*1.98-.99,.086,1.59)
      if(k%3===0)pearl(at+.09,r()*1.8-.9,1.97,.51)
    }
  }else if(name==='air'){
    shhh(start,195,.627,.129,5.734,d,.49,.58)
    shhh(start+.14,517,.813,.054,3.389,d-.1,.75,.511)
    shhh(start+.071,389,.61,.092,4.87,-d,.762,.739)
    shhh(start+.63,1964,1.963,.023,3.176,d*.85,1.18,1.52)
  }else if(name==='photo'){
    shhh(start,2635,.8,.122,.113)
    shhh(start+.072,1288,.77,.164,.136)
    impact(start+.051,202,92,.076,.084)
  }else if(name==='paper')paper(start,d)
 }
 return {env,foley}
}
function fx(name,pan=0){
 if(audioOn&&audioCtx&&audioCtx.state==='running')soundLab.foley(name,audioCtx.currentTime+.024,pan)
}
async function toggleAudio(){
 if(!audioCtx){
   const Audio=window.AudioContext||window.webkitAudioContext
   if(!Audio){toast('此浏览器无法播放音效');return}
   audioCtx=new Audio();soundLab=createFoley(audioCtx)
 }
 if(audioOn){
   audioOn=false;await audioCtx.suspend()
 }else{
   await audioCtx.resume()
   audioOn=audioCtx.state==='running'
   if(audioOn){fx(interior?'paper':'drop',-.179);fx('air',-.284)}
 }
 syncHud();toast(audioOn?'音效已开启':'静音')
}
let lastAir=-2.63,lastRain=-9,lastTimeSignal=-10
function sonicClock(){
 if(!audioOn||paused||document.hidden)return
 if(uniforms.rain.value>.37&&clock-lastRain>=2.95){
    lastRain=clock;fx('rain')
 }
 if(clock-lastAir>3.64){
   fx('air',.681*sin(clock*.241));lastAir=clock
 }
 if(call||passage||cinematic)return
 let mark=clock%33.
 if(!interior&&mark>=4.23&&mark<4.59&&clock-lastTimeSignal>3){fx('ring',.16);lastTimeSignal=clock}
 else if(interior&&mark>=25.21&&mark<25.55&&clock-lastTimeSignal>3){fx('bell');lastTimeSignal=clock}
 else if(clock-lastChirp>(interior?6.616:5.679)){
   fx(interior?'paper':'dew',sin(clock*.77)*.79);lastChirp=clock
 }
}
