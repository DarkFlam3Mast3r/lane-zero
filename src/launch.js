let lastFrame=0,previousIndicator='',frameCount=0,frameTime=0,lastAdaptation=0,perfStart=0
const status=()=>({
 draws:device.info.render.calls,tris:device.info.render.triangles,frame,w:canvas.width,h:canvas.height,msaa:film.samples,scale:scaleMult,
 view,mood,room:interior,time:+clock.toFixed(3),location:cam.position.toArray().map(x=>+x.toFixed(3)),zoom:+magnify.toFixed(3),
 paused,sound:audioOn,rain:rainMode,rainAmount:uniforms.rain.value,passage:passage?.entering?'enter':passage?'exit':null,call:!!call,tour:!!cinematic
})
function studioShoot(i=0,m=0,t=0,x=0,y=0,zoom=1,prizeAge=null){
 clock=wall=t
 dispenserStart=i===10&&prizeAge!=null?t-prizeAge:-100
 if(i===10)flavor=m%3
 if(i===22){previewAt(t)}
 else{
   setInterior(inClass(i));view=i;grades(m%3);rainTarget=+(m>=3)
   pose(i)
   screenEntrance.value=uniforms.spell.value=phosphor.value=0
   cam.rotateY(x);cam.rotateX(y);cam.zoom=zoom;cam.updateProjectionMatrix()
   telephoneAction()
 }
 updateWorld();render()
}
function testAt(t){
 clock=wall=t;indicator=''
 previewAt(t);updateWorld();render()
 return indicator
}
function updateUi(){
 if(previousIndicator!==indicator){
  previousIndicator=indicator;caption.textContent=indicator
 }
 if(cinematic&&!document.body.classList.contains('clean')){
   const rem=clamp((wall-cinematic.start)/lengthOfTour)
   $('progress').textContent='00:'+String(floor(rem*lengthOfTour)).padStart(2,'0')+'　/　00:55'
 }
}
function adaptive(dt,now){
 if(studio||paused||screenshotting||sheet.open||now-lastAdaptation<4300||dt<.002||dt>.13)return
 frameCount++;frameTime+=dt
 if(frameCount>=106||frameTime>3.7){
   const avg=frameCount/frameTime,previous=scaleMult
   if(avg<27&&scaleMult>.61)scaleMult=max(.6,scaleMult*.824)
   else if(avg<42&&scaleMult>.82)scaleMult=max(.791,scaleMult*.911)
   else if(avg>57.5&&scaleMult<.94)scaleMult=min(1,scaleMult*1.08)
   if(abs(previous-scaleMult)>.016){sizeScene();lastAdaptation=now}
   frameCount=frameTime=0
 }
}
function playback(now){
 requestAnimationFrame(playback)
 const dt=lastFrame?clamp((now-lastFrame)/1000,0,.13):.016
 lastFrame=now
 if(guideOpened||document.hidden||screenshotting)return
 if(paused&&!camDirty&&!focus&&!passage&&!colorMix&&!keys.size&&!drag&&
   abs(magnify-zoomGoal)<.0004&&abs(lookDX-lookX)+abs(lookDY-lookY)<.00025&&pivotOffset.distanceToSquared(movement)<.000001)return
 adaptive(dt,now)
 if(!paused){clock+=dt;rainTarget=mix(rainTarget,rainMode?1:0,1-exp(-dt*1.51))}
 if(!paused||!cinematic&&!call&&!passage)wall+=dt
 uniforms.delta.value=dt
 indicator=''
 if(cinematic){
   let age=wall-cinematic.start
   previewAt(age)
   if(age>=lengthOfTour){endTour(false);showGui(4100)}
 }else{
   telephoneAction();advanceLight();bottleMessage()
   if(passage){
     crossing()
     if(!passage){syncHud();showGui(3300)}
   }else idleRig(dt)
 }
 updateWorld()
 render();updateUi();sonicClock();camDirty=false
}
async function boot(){
 await Promise.all(skyTextures.map(async tex=>{await tex.image.decode();tex.needsUpdate=true}))
 if(!studio)await new Promise(done=>requestAnimationFrame(done))
 hall();telephone();fishSchool()
 if(!studio)await new Promise(done=>requestAnimationFrame(done))
 greenhouse();closingTime();lanterns();updraft();summerSoda()
 batch(architecture);batch(foliage);batch(shutters)
 sizeScene()
 rememberPool()
 studioShoot(homeView,homeLight)
 if(!studio)await new Promise(done=>requestAnimationFrame(done))
 window.lane={ready:true,info:status}
 if(studio){
   window.lane.shoot=studioShoot;window.lane.at=testAt
   window.lane.resolution=k=>{scaleMult=k;sizeScene()}
   window.lane.hit=(x,y)=>hitAt(x,y)?.id
   window.lane.prepare=()=>warmDoor(1)
   window.lane.prints=()=>Promise.all(printReady)
   window.lane.inspect={gl,cam,scene,film,createFoley,tourCaptions,soundCues,poolCut}
   for(const id of ['load','hud','present','say','toast'])$(id).hidden=true
 }else{
   bindUi();requestAnimationFrame(playback)
 }
 document.body.classList.add('ok')
}
boot().catch(e=>{console.error(e.stack);stillMode(e.message)})