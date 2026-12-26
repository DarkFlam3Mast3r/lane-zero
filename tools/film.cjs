const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core'),{spawn,spawnSync}=require('node:child_process'),{once}=require('node:events')
const [tag='test',W='1280',H='720',rate='30',span='55',begin='0']=process.argv.slice(2)
const width=+W,height=+H,fps=+rate,duration=+span,start=+begin,frames=Math.round(duration*fps)
const folder=path.resolve(__dirname,'../checks'),sound=path.join(folder,tag+'-fx.wav'),movie=path.join(folder,tag+'.mp4')
fs.mkdirSync(folder,{recursive:true})
if(!/^[\w-]+$/.test(tag))throw new Error('Invalid name')
async function foley(p){
 let pcm=await p.evaluate(async()=>{
  const ctx=new OfflineAudioContext(2,48000*55,48000)
  const lab=window.lane.inspect.createFoley(ctx)
  const cues=window.lane.inspect.soundCues
  for(const [at,cue,pan] of cues)lab.foley(cue,at,pan)
  for(let k=0;k<15;k++)lab.foley('air',.03+3.597*k,.82*Math.sin(k*2.718))
  for(let k=0;k<3;k++)lab.foley('rain',window.lane.inspect.poolCut+20.569+k*2.842,0)
  const audio=await ctx.startRendering()
  let l=audio.getChannelData(0),r=audio.getChannelData(1)
  const a=new Int16Array(l.length*2)
  for(let i=0;i<l.length;i++){
    a[i*2]=Math.max(-32767,Math.min(32767,Math.round(l[i]*32760)))
    a[2*i+1]=Math.max(-32767,Math.min(32767,Math.round(r[i]*32760)))
  }
  const b=new Uint8Array(a.buffer)
  let chunks=[]
  for(let i=0;i<b.length;i+=49152)chunks.push(btoa(String.fromCharCode(...b.subarray(i,i+49152))))
  return chunks.join('')
 })
 const wav=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','s16le','-ar','48000','-ac','2','-i','pipe:0','-af','volume=2.02,alimiter=limit=0.85:level=disabled:latency=1,afade=t=in:ss=0:d=0.34,afade=t=out:st=54:d=0.95','-c:a','pcm_s16le',sound],{input:Buffer.from(pcm,'base64'),windowsHide:true})
 if(wav.status)throw new Error(wav.stderr.toString())
}
async function main(){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 let proc
 try{
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
  p.on('pageerror',e=>console.log('error',e.stack))
  p.on('console',m=>{if(m.type()==='error'||!m.text().includes('GPU stall'))console.log(m.text().slice(0,1900))})
  const t=Date.now()
  await p.goto(pathToFileURL(path.resolve(__dirname,'../dist/第零泳道.html')).href+'#studio')
  await p.waitForFunction(()=>window.lane?.ready||window.failure,null,{timeout:55000})
  if(await p.evaluate(()=>window.failure))throw new Error('Failed to start renderer')
  await p.evaluate(()=>lane.prepare())
  console.log('prewarmed',Date.now()-t,'ms',await p.evaluate(()=>lane.info()))
  const fromWav=process.argv[8]
  if(fromWav){
    if(!/^[\w-]+$/.test(fromWav))throw new Error('Invalid audio name')
    const wav=path.join(folder,fromWav+'-fx.wav')
    if(wav!==sound)fs.copyFileSync(wav,sound)
  }else await foley(p)
  console.log('audio ready',Date.now()-t,'ms')
  await p.evaluate(({width,height})=>{
   const frame=document.createElement('canvas')
   frame.width=width; frame.height=height
   const g=frame.getContext('2d',{alpha:false,willReadFrequently:false})
   const pool=document.getElementById('pool')
   const ease=(a,b,s)=>{let k=Math.max(0,Math.min(1,(s-a)/(b-a)));return k*k*(3-2*k)}
   const lines=window.lane.inspect.tourCaptions
   window.sceneFrame=(time,level)=>{
     window.lane.at(time)
     g.drawImage(pool,0,0,width,height)
     g.save()
     g.scale(height/1080,height/1080)
     const w=width*1080/height
     g.textAlign='center';g.textBaseline='middle'
     g.shadowColor='rgba(3,13,45,.94)';g.shadowBlur=9;g.shadowOffsetY=1.5
     for(const [a,b,text] of lines)if(time>=a&&time<=b){
       g.globalAlpha=ease(a,a+.337,time)*(1-ease(b-.39,b,time))
       let tint=g.createRadialGradient(w/2,944,0,w/2,944,380)
       tint.addColorStop(0,'rgba(0,14,39,.49)');tint.addColorStop(1,'rgba(0,12,29,0)')
       g.save();g.translate(w/2,944);g.scale(1,.197);g.translate(-w/2,-944)
       g.fillStyle=tint;g.fillRect(w/2-400,544,800,800);g.restore()
       g.font='600 32px "SimSun",serif';g.letterSpacing='4px'
       g.fillStyle='#fffeef';g.fillText(text,w/2,944)
     }
     if(time>.38&&time<4.49){
       const opacity=ease(.38,1.24,time)*(1-ease(3.41,4.49,time))
       g.globalAlpha=.944*opacity;g.fillStyle='#fffef6'
       g.font='600 51px "SimSun",serif';g.letterSpacing='15px';g.fillText('第零泳道',w*.5+8,821+15*(1-opacity))
       g.font='500 14px Consolas,monospace';g.letterSpacing='5px';g.fillText('1999.07.00    /    LANE ZERO',w/2,877+21*(1-opacity))
     }
     g.globalAlpha=Math.max(1-ease(0,.56,time),ease(53.78,55.,time))
     g.fillStyle='#041731';g.shadowBlur=0;g.fillRect(0,0,w,1080);g.restore()
     return frame.toDataURL('image/jpeg',level).slice(23)
   }
  },{width,height})
  const preview=width<1600
  const args=['-y','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-framerate',String(fps),'-i','pipe:0','-ss',String(start),'-t',String(duration),'-i',sound,
    '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-c:v','libx264','-threads',preview?'4':'6','-preset',preview?'veryfast':'fast','-crf',preview?'18':'17','-maxrate',preview?'12M':'24M','-bufsize',preview?'24M':'42M','-g',String(2*fps),'-tune','animation','-c:a','aac','-b:a','192k','-movflags','+faststart','-metadata','title=第零泳道 · LANE ZERO','-t',String(duration),movie]
  proc=spawn('ffmpeg',args,{stdio:['pipe','ignore','inherit'],windowsHide:true})
  const done=once(proc,'close')
  proc.stdin.on('error',err=>{if(err.code!=='EPIPE')console.error(err)})
  let begun=Date.now(),last=begun
  for(let i=0;i<frames;i++){
    if(proc.exitCode!=null)throw new Error('Encoder exited early: '+proc.exitCode)
    let data=await p.evaluate(({s,q})=>window.sceneFrame(s,q),{s:start+i/fps,q:preview?.928:.963})
    if(!proc.stdin.write(Buffer.from(data,'base64')))await once(proc.stdin,'drain')
    if(Date.now()-last>13000||i===frames-1){
     console.log(i+1+'/'+frames,((i+1)*1000/(Date.now()-begun)).toFixed(2)+' f/s')
     last=Date.now()
    }
  }
  proc.stdin.end()
  let [code]=await done
  if(code!==0)throw new Error('ffmpeg exit '+code)
  console.log('Saved '+movie,'elapsed',Date.now()-t)
 }finally{if(proc?.stdin?.writable)proc.stdin.end();await browser.close()}
}
main().catch(e=>{console.error(e.stack);process.exitCode=1})
