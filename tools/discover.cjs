const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const file=pathToFileURL(path.resolve(__dirname,'../dist/第零泳道.html')).href
const output=path.resolve(__dirname,'../checks')
fs.mkdirSync(output,{recursive:true})
async function check(){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 try{
  const errors=[]
  for(const mobile of [false,true]){
    const width=mobile?390:1152,height=mobile?844:648
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,offline:true,reducedMotion:mobile?'reduce':'no-preference'})
    p.on('pageerror',e=>errors.push(e.stack));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,3000))})
    const status=()=>p.evaluate(()=>window.lane.info())
    const wait=async(n=300)=>p.waitForTimeout(n)
    const watch=expr=>p.waitForFunction(expr,null,{timeout:32000})
    const key=async k=>{await p.keyboard.press(k);await wait(90)}
    const click=(x,y)=>mobile?p.touchscreen.tap(x,y):p.mouse.click(x,y)
    const snap=n=>p.screenshot({path:path.join(output,'found-'+(mobile?'small-':'')+n+'.jpg'),type:'jpeg',quality:94})
    await p.goto(file);await watch(()=>window.lane?.ready||window.failure)
    assert.equal(await p.evaluate(()=>window.failure),undefined)
    assert.equal((await status()).paused,mobile)
    await wait(1300)
    assert.equal((await status()).view,5)
    assert.equal((await status()).mood,1)
    if(mobile)await p.locator('#exit').tap()
    else await key('e')
    await watch(()=>!lane.info().room&&!lane.info().passage)
    if(mobile)await p.locator('#prev').tap()
    else await key('7')
    await wait(mobile?300:2021)
    await snap('machine');assert.equal((await status()).view,10)
    if(mobile){
      await click(198,400)
      await wait(2020)
      await snap('tap')
      assert.equal((await status()).mood,1)
    }else{
      for(const [tone,y] of [[1,266],[2,346],[0,190]]){
        await click(710,y)
        await wait(1989)
        await snap('fizz'+tone)
        console.log('bottle',tone,(await status()).mood,await p.locator('#say').textContent())
        assert.equal((await status()).mood,tone)
        assert.match(await p.locator('#say').textContent(),/瓶盖/)
      }
    }
    for(let i of mobile?[0,1,2]:[2]){
      await key('e')
      await watch(()=>lane.info().room&&!lane.info().passage)
      await key('5')
      await wait(mobile?360:2178)
      assert.equal((await status()).view,11)
      await snap('album'+i)
      const x=(mobile?[114,195,276]:[238,570,858])[i]
      await click(x,mobile?410:277);await wait(200)
      console.log('photo',i,(await status()).passage)
      assert.equal((await status()).passage,'exit')
      if(!mobile){await wait(2862);await snap('zoom')}
      await watch(()=>!lane.info().room&&!lane.info().passage)
      assert.equal((await status()).mood,i)
      await snap('return'+i)
    }
    await p.close()
  }
  assert.deepEqual(errors,[])
  console.log('PASS. Vending machine, three photographs and accessible transitions.')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})