const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url'),fs=require('node:fs'),path=require('node:path')
fs.mkdirSync(path.join(__dirname,'../checks'),{recursive:true})
const file=path.resolve(__dirname,'../dist/第零泳道.html')
;(async()=>{
 const [name='look',w=1366,h=768,shots='0,0,1',type='']=process.argv.slice(2)
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 try{
  const touch=+w<600, pg=await browser.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:touch?1.5:1,isMobile:touch,hasTouch:touch})
  pg.on('pageerror',e=>console.log(e.stack))
  pg.on('console',m=>{if(!m.text().includes('GPU stall')) console.log(m.type(),m.text().slice(0,3500))})
  pg.on('request',r=>{if(r.url().startsWith('http'))console.log('network request',r.url().slice(0,50))})
  const start=Date.now()
  await pg.goto(pathToFileURL(file).href+(type==='live'?'':'#studio'))
  await pg.waitForFunction(()=>window.lane?.ready || window.failure,null,{timeout:20000})
  console.log('start',Date.now()-start,'ms')
  if(await pg.evaluate(()=>window.failure))throw new Error('scene failed')
  let n=0
  for(const shot of shots.split('/')){
   const args=shot.split(',').map(Number)
   if(type!=='live')await pg.evaluate(a=>window.lane.shoot(...a),args)
   else await pg.waitForTimeout(+args[0]*1000 || 500)
   await pg.waitForTimeout(130)
   const id=name+(n?'_'+n:'')
   await pg.screenshot({path:'checks/'+id+'.jpg',quality:96,type:'jpeg'})
   if(!n)console.log(await pg.evaluate(()=>window.lane.info()))
   n++
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
