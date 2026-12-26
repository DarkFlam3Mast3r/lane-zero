const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core')
const output=path.join(__dirname,'../checks')
fs.mkdirSync(output,{recursive:true})
const file=pathToFileURL(path.resolve(__dirname,'../dist/第零泳道.html')).href
async function journey(){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 const errors=[]
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,offline:true})
  p.on('pageerror',e=>errors.push(e.stack))
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|shader error|NaN/i.test(m.text()))errors.push(m.text().slice(0,3000))})
  p.on('request',r=>{if(/^(https?|wss?):/.test(r.url()))errors.push('Remote request '+r.url().slice(0,60))})
  await p.goto(file)
  await p.waitForFunction(()=>window.lane?.ready||window.failure,null,{timeout:55000})
  assert.equal(await p.evaluate(()=>window.failure),undefined)
  await p.keyboard.press('m')
  await p.waitForFunction(()=>lane.info().sound)
  await p.keyboard.press('v')
  await p.waitForFunction(()=>lane.info().tour)
  await p.evaluate(()=>{
    const a=window.trace={t:0,time:lane.info().time,begin:performance.now(),events:[],lines:[],frames:0,maxRain:0,done:false}
    function tick(){
      const m=lane.info(),s=document.querySelector('#say').textContent
      const id=[m.room?'class':'pool',m.view,m.mood].join('/')
      a.frames++;a.t=m.time-a.time
      if(!a.events.length||a.events.at(-1)[1]!==id)a.events.push([+a.t.toFixed(2),id])
      if(s&&!a.lines.includes(s))a.lines.push(s)
      a.maxRain=Math.max(a.maxRain,m.rainAmount)
      if(!m.tour){
        a.done=true;a.elapsed=(performance.now()-a.begin)/1000;a.last=m
      }else requestAnimationFrame(tick)
    }
    tick()
  })
  for(const t of [2.1,8.8,11.45,14.28,23.98,29.95,36.11,46.11,52.04]){
    await p.waitForFunction(t=>trace.t>=t||trace.done,t,{timeout:65000})
    const live=await p.evaluate(()=>[+trace.t.toFixed(2),trace.events.at(-1)[1]])
    console.log('Live',...live)
    await p.screenshot({path:path.join(output,'journey-'+Math.round(t*10)+'.jpg'),type:'jpeg',quality:89})
  }
  await p.waitForFunction(()=>trace.done,null,{timeout:45000})
  const result=await p.evaluate(()=>trace)
  fs.writeFileSync(path.join(output,'journey.json'),JSON.stringify(result,null,2))
  console.log(JSON.stringify(result))
  assert.equal(result.events[0][1],'class/5/1')
  assert(result.events.some(e=>e[1]==='pool/0/0'))
  assert(result.events.some(e=>e[1]==='pool/1/1'))
  assert(result.events.some(e=>e[1]==='pool/3/2'))
  assert(result.events.some(e=>e[1]==='class/6/1'))
  assert(result.maxRain>.75)
  assert.deepEqual(result.lines,['喂？','你还记得，放学以后约在哪儿吗？','我在楼上等你。'])
  assert.equal(result.last.room,true)
  assert.equal(result.last.mood,1)
  assert.equal(result.last.view,5)
  assert.equal(result.last.tour,false)
  assert.equal(result.last.sound,true)
  await p.keyboard.press('r')
  await p.waitForFunction(()=>lane.info().mood===1&&lane.info().room&&!lane.info().tour)
  await p.keyboard.press('m')
  assert.deepEqual(errors,[])
  console.log('PASS. End-to-end 55-second interactive show, captions, return path and live audio controls.')
 }finally{await browser.close()}
}
journey().catch(e=>{console.error(e);process.exitCode=1})