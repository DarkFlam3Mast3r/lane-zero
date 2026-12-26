const path=require('node:path'),fs=require('node:fs'),{chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const en=process.argv[2]||'proof'
const here=path.resolve(__dirname,'..')
fs.mkdirSync(path.join(here,'checks'),{recursive:true})
const file=pathToFileURL(path.join(here,'dist/第零泳道.html')).href+'#studio'
async function pick(p,w,h,name,view,mood,clock,dpr=1,rot=0,pitch=0,prizeAge=null){
 await p.setViewportSize({width:w,height:h})
 let bytes=await p.evaluate(({view,mood,clock,w,h,dpr,rot,pitch,prizeAge})=>{
    const lane=window.lane
    lane.resolution(dpr)
    lane.shoot(view,mood,clock,rot,pitch,1,prizeAge)
    const cv=document.getElementById('pool')
    if(cv.width!==w*dpr||cv.height!==h*dpr)throw new Error('expected '+w*dpr+'x'+h*dpr+', got '+cv.width+'x'+cv.height)
    return cv.toDataURL('image/jpeg',dpr>1?.977:.925).slice(23)
 },{view,mood,clock,w,h,dpr,rot,pitch,prizeAge})
 fs.writeFileSync(path.resolve(here,name),Buffer.from(bytes,'base64'))
 console.log('Saved',name,Math.round(bytes.length*.75/1024)+' KiB')
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1920,height:1080}})
  p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,900))})
  p.on('pageerror',e=>console.error(e.stack))
  await p.goto(file)
  await p.waitForFunction(()=>window.lane?.ready,null,{timeout:65000})
  if(en==='extra'){
    await p.evaluate(()=>lane.prepare())
    const ready=await p.evaluate(()=>lane.prints())
    if(ready.length!==3||!ready.every(Boolean))throw new Error('The three instant prints did not develop')
    for(const dpr of [1,2]){
      await pick(p,1920,1080,dpr===1?'assets/fallback-soda.jpg':'dist/第零泳道-云海汽水.jpg',10,1,3.92,dpr,0,0,2.209)
      await pick(p,1920,1080,dpr===1?'assets/fallback-album.jpg':'dist/第零泳道-全班合影.jpg',11,1,3.034,dpr)
    }
    return
  }
  const items=[['day',0,0,.639],['sunset',0,1,4.25],['night',0,5,2.3],['room',5,1,37.05]]
  for(const [k,v,m,t] of items)await pick(p,1920,1080,(en==='ship'?'assets/fallback-':'checks/proof-')+k+'.jpg',v,m,t)
  if(en==='ship'){
    await pick(p,1920,1080,'dist/第零泳道-晴昼.jpg',0,0,.639,2)
    await pick(p,1920,1080,'dist/第零泳道-晚霞.jpg',0,1,4.25,2)
    await pick(p,1920,1080,'dist/第零泳道-星夜.jpg',0,5,2.3,2)
    await pick(p,1920,1080,'dist/第零泳道-星期八.jpg',5,1,37.05,2)
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
