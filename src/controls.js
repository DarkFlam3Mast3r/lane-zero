const hud=$('hud'),sheet=$('guide'),caption=$('say')
let manualHidden=false,hideJob,toastJob,screenshotting=false
let camDirty=true,guideOpened=false
const pointers=new Map(),pickRay=new T.Raycaster(),mouse=new T.Vector2(),plane=new T.Plane(up,0)
let drag=null,pinch=null
function toast(text,delay=1530){
 if(studio)return
 $('toast').textContent=text;$('toast').classList.add('up')
 clearTimeout(toastJob);toastJob=setTimeout(()=>$('toast').classList.remove('up'),delay)
}
function showGui(delay=4140){
 if(studio||manualHidden||sheet.open)return
 document.body.classList.remove('clean')
 clearTimeout(hideJob)
 hideJob=setTimeout(()=>{
  if(sheet.open||document.activeElement?.matches('#hud button,#present button')||(matchMedia('(hover:hover)').matches&&document.querySelector('#hud button:hover,#present button:hover'))){showGui(1410);return}
  document.body.classList.add('clean')
 },delay)
}
function silenceHint(){
 $('hint').classList.remove('seen')
}
function syncHud(){
 if(studio)return
 const presenting=!!(cinematic||passage)
 const row=$('present'),top=$('buttons')
 if(presenting&&$('sound').parentElement!==row){
   row.insertBefore($('sound'),$('cancel'));row.insertBefore($('pause'),$('cancel'))
 }else if(!presenting&&$('sound').parentElement!==top){
   top.prepend($('sound'));top.insertBefore($('pause'),$('photo'))
 }
 hud.inert=presenting;row.inert=!presenting
 $('place').textContent=interior?'七月零日':'第零泳道'
 $('viewText').textContent=view===0?'云上泳馆':names[view]
 const list=interior?schoolRoutes:routes
 $('num').textContent=String(list.indexOf(view)+1).padStart(2,'0')+'　'
 $('sound').classList.toggle('play',audioOn)
 $('sound').setAttribute('aria-pressed',String(audioOn))
 $('sound').setAttribute('aria-label',(audioOn?'关闭音效':'开启音效')+' · M')
 $('pause').classList.toggle('still',paused)
 $('pause').setAttribute('aria-label',(paused?'恢复':'暂停')+' · 空格')
 $('rain').hidden=interior
 $('exit').querySelector('span').textContent=interior?'走进电视':'回到教室'
 canvas.setAttribute('aria-label',interior?'第零泳道，放学后的教室。点旧电视进入泳馆，按问号查看操作。':'第零泳道，云上的泳馆。点电话亭接听，点楼梯回教室，按问号查看操作。')
 $('time').querySelector('use').setAttribute('href',['#sun','#set','#moon'][mood])
 $('time').setAttribute('aria-label',album[(mood+1)%3]+' · T')
 for(let btn of $('period').children)btn.classList.toggle('selected',+btn.dataset.sky===mood)
 document.body.classList.toggle('inTransit',!!passage)
 document.body.classList.toggle('playing',!!cinematic)
 $('progress').textContent=cinematic?'放映中':passage?'穿行中':''
}
function resetRig(){
 if(cinematic)endTour(false)
 if(passage)cancelTransit()
 if(call)endCall(false)
 clearLook();focus=null
 if(rainMode)setRain(false)
 oldMood=0;view=homeView;setInterior(true);grades(homeLight);pose(view)
 if(!studio){syncHud();showGui();toast('回到三年二班')}
}
function togglePause(force){
 paused=typeof force==='boolean'?force:!paused
 if(paused&&audioOn)audioCtx?.suspend()
 if(!paused&&audioOn)audioCtx?.resume()
 if(!studio){syncHud();toast(paused?'时间停住了':'继续')}
 camDirty=true
}
function showSheet(){
 if(sheet.open){sheet.close();return}
 if(cinematic||passage)return
 silenceHint();guideOpened=true;keys.clear();sheet.showModal();$('dismiss').focus()
 if(audioOn)audioCtx?.suspend()
}
function unpin(){
 manualHidden=false;showGui()
}
function toggleHidden(){
 manualHidden=!manualHidden
 if(manualHidden){
  document.activeElement?.blur();document.body.classList.add('clean');clearTimeout(hideJob);silenceHint()
 }else showGui()
}
function restoreMotion(){
 if(paused)togglePause(false)
}
function stopShowing(){
 if(cinematic)endTour(false)
 if(passage)cancelTransit()
 if(call)endCall(false)
 syncHud();showGui();camDirty=true
}
function hitAt(x,y){
 mouse.x=(x/innerWidth)*2-1;mouse.y=1-(y/innerHeight)*2
 pickRay.setFromCamera(mouse,cam)
 const ray=pickRay.ray,found=[]
 function hit(name,p,r){
  const t=ray.intersectSphere(new T.Sphere(p,r),vec())
  if(t)found.push({id:name,d:t.distanceTo(ray.origin),pos:t})
 }
 function box(name,center,size,ry=0){
  const inverse=new T.Matrix4().makeRotationY(ry).setPosition(center).invert()
  const local=ray.clone().applyMatrix4(inverse)
  const t=local.intersectBox(new T.Box3().setFromCenterAndSize(vec(),vec(...size)),vec())
  if(t)found.push({id:name,d:t.distanceTo(local.origin),pos:center})
 }
 if(interior){
   const photo=pickRay.intersectObjects(photographs,false)[0]
   if(photo)found.push({id:'picture',index:photo.object.userData.index,pos:photo.point,d:photo.distance})
   box('album',vec(-5.511,2.459,2.159),[.229,2.476,4.7])
   box('tv',vec(1.016,1.15,1.434),[1.49,1.62,.916],-.346)
   box('tv',vec(4.041,1.674,-5.12),[1.436,3.59,.427])
   box('chalk',vec(-1.047,2.187,-5.181),[6.538,2.58,.13])
   hit('clock',vec(2.892,3.33,-5.205),.445)
   hit('balloon',deskBalloon.getWorldPosition(vec()),.478)
   box('wind',vec(4.936,2.268,.681),[.63,3.34,12.59])
 }else{
   const inverse=machine.matrixWorld.clone().invert(),localRay=ray.clone().applyMatrix4(inverse)
   const drinkHit=localRay.intersectBox(new T.Box3(vec(-.79,0,-.44),vec(.79,2.478,.698)),vec())
   if(drinkHit)found.push({id:'soda',flavor:drinkHit.y>.894&&drinkHit.y<2.087?clamp(floor((2.082-drinkHit.y)/.38),0,2):-1,d:drinkHit.distanceTo(localRay.origin),pos:drinkHit})
   box('phone',boothPos.clone().setY(1.604),[1.676,3.44,1.72],-.756)
   const p=vec(),q=vec()
   if(ray.distanceSqToSegment(stairPoint(1.03).add(vec(0,-.923,0)),stairPoint(13.28).add(vec(0,-.58,0)),p,q)<1.16&&q.distanceTo(ray.origin)<37)found.push({id:'stairs',d:p.distanceTo(ray.origin),pos:q})
   box('stairs',vec(1.291,6.63,-21.347),[1.906,3.815,1.293],.086)
   hit('goldfish',hero.position,1.119*hero.scale.x)
   hit('goldfish',hero.localToWorld(vec(-1.887,.146,0)),1.027*hero.scale.x)
   for(const f of shoal)hit('goldfish',f.position,max(.144,1.47*f.scale.x))
   hit('clock',vec(-5.14,3.046,2.932),.502)
   hit('life',vec(-5.14,1.99,2.96),.51)
   box('life',vec(-3.09,.411,5.06),[.89,.92,.927])
   for(let b of littleBoats)hit('boat',b.position,.241)
 }
 if(found.length)return found.sort((a,b)=>a.d-b.d)[0]
 let p=ray.intersectPlane(plane,vec())
 if(p&&p.x>(interior?-5.6:leftX)&&p.x<(interior?5.15:rightX)&&p.z>(interior?-5.42:poolBack)&&p.z<(interior?7:poolFront))
    return {id:'water',pos:p}
 return null
}
function interact(x,y){
 if(passage||cinematic){showGui(3580);return}
 const hit=hitAt(x,y)
 if(!hit){if(manualHidden)unpin();else showGui();return}
 const spot=hit.pos
 let id=hit.id
 if(call&&id!=='phone'){endCall(false)}
 restoreMotion()
 switch(id){
 case 'phone':answer();break
 case 'soda':buyDrink(hit.flavor);break
 case 'clock':fx('tick');shift();toast(album[mood]);break
 case 'goldfish':
   fishTouch=clock;fx('fin',mouse.x)
   if(view!==2)moveTo(2,2.51);else moveTo(0,2.42)
   break
 case 'life':fx('tick');moveTo(view===4?0:4);break
 case 'water':
   ripple(spot.x,spot.z,1.137);fx('drop',mouse.x*.83);break
 case 'boat':
   ripple(spot.x,spot.z,1.3);fx('paper',mouse.x);moveTo(view===8?0:8,1.89);break
 case 'stairs':case 'tv':through();break
 case 'balloon':balloonTime=clock;fx('bell',mouse.x);shift();break
 case 'picture':
   if(view===11)through(hit.index);else{fx('paper');moveTo(11,2.22)}
   break
 case 'album':fx('paper');moveTo(view===11?5:11,2.22);break
 case 'chalk':fx('paper');moveTo(view===7?5:7);break
 case 'wind':fx('paper');moveTo(view===9?5:9);break
 }
 camDirty=true
}
function startDrag(e){
 if(e.button!==0||sheet.open)return
 silenceHint();showGui();canvas.setPointerCapture(e.pointerId)
 const p={x:e.clientX,y:e.clientY}
 pointers.set(e.pointerId,p)
 if(pointers.size===1){
  drag={initial:p,now:p,id:e.pointerId,travel:0,invalid:!!passage||!!cinematic}
  canvas.classList.add('down')
 }else if(pointers.size===2){
   let [a,b]=[...pointers.values()]
   pinch={dist:max(8,Math.hypot(a.x-b.x,a.y-b.y)),initial:zoomGoal}
   if(drag)drag.invalid=true
 }
}
function pointerMotion(e){
 const x=e.clientX,y=e.clientY
 if(!pointers.has(e.pointerId)){
  if(e.pointerType==='mouse'&&!sheet.open&&!cinematic&&!passage){
   pixelX=x/innerWidth-.5;pixelY=.5-y/innerHeight
   const hit=hitAt(x,y)
   canvas.classList.toggle('point',!!hit&&hit.id!=='water')
  }
  return
 }
 pointers.set(e.pointerId,{x,y})
 if(cinematic||passage)return
 if(pointers.size===2&&pinch){
   let [a,b]=[...pointers.values()]
   zoomGoal=clamp(pinch.initial*Math.hypot(a.x-b.x,a.y-b.y)/pinch.dist,.69,2.81)
 }else if(pointers.size===1&&drag&&drag.id===e.pointerId&&!pinch){
   const dx=x-drag.now.x,dy=y-drag.now.y
   drag.travel+=Math.hypot(dx,dy);drag.now={x,y}
   let rate=cam.getEffectiveFOV()/innerHeight*PI/180*1.14
   lookDX=clamp(lookDX+dx*rate,-1.03,1.069)
   lookDY=clamp(lookDY+dy*rate,-.928,.82)
 }
 camDirty=true
}
function endDrag(e,canceled=false){
 pointers.delete(e.pointerId)
 if(pointers.size===0){
   if(!canceled&&drag&&!drag.invalid&&drag.travel<8)interact(e.clientX,e.clientY)
   drag=null;pinch=null;canvas.classList.remove('down')
 }
}
async function full(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else if(document.fullscreenEnabled)await document.documentElement.requestFullscreen()
  else toast('可在浏览器菜单中切换全屏')
 }catch{toast('此窗口暂不支持全屏')}
}
function downloadImage(){
 if(screenshotting)return
 screenshotting=true;fx('photo')
 const factor=scaleMult
 let scale=min(2.54,max(1,(weak?1920:3200)/max(canvas.width,canvas.height)))
 const n=max(1,min(4096/max(canvas.width,canvas.height),scale))
 try{
   scaleMult*=n;sizeScene();mistScale.value=canvas.height
   render()
   const name='第零泳道_'+names[view]+'_'+album[mood]+'_'+String(floor(clock*10)).padStart(5,'0')+'.png'
   canvas.toBlob(blob=>{
     if(!blob){toast('当前无法存图');return}
     const link=document.createElement('a'),url=URL.createObjectURL(blob)
     link.href=url;link.download=name;document.body.append(link);link.click();link.remove()
     setTimeout(()=>URL.revokeObjectURL(url),30000)
     toast('已导出无界面画面')
   },'image/png')
 }finally{
   scaleMult=factor;sizeScene();mistScale.value=canvas.height;camDirty=true;screenshotting=false;render()
 }
}
function goTime(next){
 if(cinematic||passage||call)stopShowing()
 shift(next);fx('tick')
 toast(album[mood]);camDirty=true
}
function handBack(i){
 if(cinematic||passage||call)stopShowing()
 if(i!=null)moveTo(i)
 camDirty=true
}
function bindUi(){
 const on=(id,fn)=>$(id).addEventListener('click',e=>{
   e.currentTarget.blur();silenceHint();showGui();fn();camDirty=true
 })
 on('rain',switchRain);on('time',()=>goTime());on('sound',toggleAudio);on('help',showSheet);on('full',full)
 on('prev',()=>{handBack();nextView(-1)});on('next',()=>{handBack();nextView(1)})
 on('exit',through);on('tour',startTour);on('cancel',stopShowing);on('pause',()=>togglePause())
 on('photo',downloadImage)
 on('backIn',showSheet);on('dismiss',showSheet)
 for(let button of $('period').children)button.onclick=()=>{sheet.close();goTime(+button.dataset.sky)}
 sheet.addEventListener('close',()=>{
   guideOpened=false;showGui();canvas.focus({preventScroll:true});camDirty=true
   if(audioOn&&!paused)audioCtx.resume()
 })
 sheet.addEventListener('click',e=>{
   let b=sheet.getBoundingClientRect()
   if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)sheet.close()
 })
 window.addEventListener('pointermove',()=>showGui(),{passive:true})
 canvas.addEventListener('pointerdown',startDrag)
 canvas.addEventListener('pointermove',pointerMotion)
 canvas.addEventListener('pointerup',e=>endDrag(e))
 canvas.addEventListener('pointercancel',e=>endDrag(e,true))
 canvas.addEventListener('wheel',e=>{
   e.preventDefault()
   if(passage||cinematic)return
   zoomGoal=clamp(zoomGoal*exp(-e.deltaY*(e.deltaMode===1?.053:.0012)),.69,2.81)
   camDirty=true;silenceHint()
 },{passive:false})
 window.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return
   const key=e.key.toLowerCase(),code=e.code
   if(sheet.open){if(key==='?')sheet.close();return}
   if(key==='tab'){unpin();return}
   if((key===' '||key==='enter')&&document.activeElement?.tagName==='BUTTON')return
   if(['KeyW','KeyA','KeyS','KeyD'].includes(code)){
     keys.add(code);e.preventDefault();camDirty=true;return
   }
   if(e.repeat)return
   if(key==='escape'){stopShowing();unpin();return}
   const map={
    ' ':()=>togglePause(),t:()=>goTime(),g:switchRain,m:toggleAudio,p:downloadImage,h:toggleHidden,f:full,
    v:()=>cinematic?endTour(false):startTour(),r:resetRig,e:()=>passage?stopShowing():through(),
    arrowright:()=>{handBack();nextView(1)},arrowleft:()=>{handBack();nextView(-1)},
    '?':showSheet,'/':showSheet,enter:()=>interior?through():answer()
   }
   const list=interior?schoolRoutes:routes
   if(/^[1-7]$/.test(key)&&list[+key-1]!=null)map[key]=()=>handBack(list[+key-1])
   if(map[key]){
     e.preventDefault();silenceHint()
     if(key!=='h')showGui()
     map[key]();camDirty=true
   }
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',()=>{keys.clear();pointers.clear();drag=pinch=null;canvas.classList.remove('down')})
 window.addEventListener('resize',()=>{sizeScene();camDirty=true})
 document.addEventListener('fullscreenchange',()=>{
    $('full').setAttribute('aria-label',(document.fullscreenElement?'退出全屏':'全屏')+' · F')
 })
 if(!document.fullscreenEnabled)$('full').hidden=true
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){if(audioOn)audioCtx.suspend();lastFrame=0;keys.clear()}
   else if(audioOn&&!paused&&!sheet.open)audioCtx.resume()
 })
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();toast('正在恢复画面…',5000)})
 canvas.addEventListener('webglcontextrestored',()=>location.reload())
 $('hint').classList.add('seen')
 setTimeout(()=>$('hint').classList.remove('seen'),6200)
 syncHud();showGui(8050)
}
