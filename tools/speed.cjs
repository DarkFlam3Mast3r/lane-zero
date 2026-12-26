const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url'),path=require('node:path')
const [w=1440,h=810,n=140]=process.argv.slice(2).map(Number)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
 try{
  const p=await browser.newPage({viewport:{width:w,height:h}})
  p.on('pageerror',e=>console.log(e.stack));p.on('console',m=>console.log(m.text().slice(0,1800)))
  const t=Date.now()
  await p.goto(pathToFileURL(path.resolve(__dirname,'../dist/第零泳道.html')).href)
  await p.waitForFunction(()=>window.lane?.ready||window.failure,null,{timeout:30000})
  console.log('ready',Date.now()-t)
  await p.waitForTimeout(1100)
  console.log(await p.evaluate(n=>new Promise(resolve=>{
   let list=[],last=performance.now()
   let begin=window.lane.info().frame
   function tick(now){
    if(list.length>n){
      let time=list.reduce((a,b)=>a+b,0), sorted=list.slice().sort((a,b)=>a-b)
      resolve({fps:1000*(window.lane.info().frame-begin)/time,median:sorted[Math.floor(n*.5)],p95:sorted[Math.floor(n*.95)],...window.lane.info()})
    }else{
      list.push(now-last);last=now;requestAnimationFrame(tick)
    }
   }
   requestAnimationFrame(tick)
  }),n))
 }finally{await browser.close()}
})()
