// Lane Zero is one continuous walk. Offscreen room previews are made with the same
// live camera and lights, without fetching an image or loading another document.
const homeView=5,homeLight=1
const angles=[
 [-2.022,1.597,8.46,-.142,1.967,-5,54.5],
 [-.893,1.246,2.064,2.087,1.521,-1.698,49],
 [-.53,3.146,3.27,-.847,5.294,-4.23,43],
 [-.69,1.47,-.399,-.49,2.73,-12.8,51],
 [-1.98,1.51,6.882,-4.287,1.669,2.613,54],
 [-.486,1.383,5.991,1.434,1.732,-4.275,57],
 [.252,1.298,3.168,1.137,1.181,1.251,49],
 [.281,1.529,-.351,-.28,2.225,-5.23,57],
 [-1.13,.527,4.113,.447,.83,-5.411,54],
 [1.781,1.524,3.096,4.791,2.019,-.418,58],
 [3.526,1.396,6.93,7.136,1.41,4.131,44],
 [-1.765,2.021,2.739,-5.486,2.348,2.184,45]
]
const names=['第零泳道','无人接听','金鱼的午睡','向上离场','闭馆以后','星期八','电视里的夏天','最后一节课','贴着水面','窗外的座位','云海汽水','全班合影']
let routes=[0,1,2,8,4,3,10],schoolRoutes=[5,7,9,6,11]
const inClass=i=>[5,6,7,9,11].includes(i)
const album=['晴昼','晚霞','星夜']
const guideTime=[16*3600+34*60+11,18*3600+47*60+16,24*3600+16*60+34]
const sunTime=()=>guideTime[0]*uniforms.lighting.value.x+guideTime[1]*uniforms.lighting.value.y+guideTime[2]*uniforms.lighting.value.z-clock
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches&&!studio
const returnView=new T.WebGLRenderTarget(weak?760:1440,weak?428:810,{type:hdrType,depthBuffer:false})
const screenEntrance=unit(0)
let portal,portalReady=false,portalMood=-1
function addPortal(g){
 const mat=material(`
    varying vec2 tex;
    varying vec3 nd;
    void main(){
      tex=uv;
      vec4 pos=projectionMatrix*modelViewMatrix*vec4(position,1.);
      nd=pos.xyw;
      gl_Position=pos;
    }
 `,`
    uniform sampler2D nextRoom;
    uniform float approach;
    varying vec2 tex;
    varying vec3 nd;
    void main(){
      vec2 aperture=(tex-.5)*vec2(.366,.957)+.5;
      vec2 uv=mix(aperture,nd.xy/nd.z*.5+.5,approach);
      vec3 c=texture2D(nextRoom,clamp(uv,.001,.999)).rgb;
      vec3 light=byTime(vec3(1.31,1.39,1.27),vec3(1.61,1.18,.779),vec3(.631,1.135,1.579));
      gl_FragColor=vec4(mix(light,c,smoothstep(.0,.59,approach)),1.);
    }
 `,{nextRoom:unit(returnView.texture),approach:screenEntrance},{side:T.DoubleSide})
 portal=mesh(g,new T.PlaneGeometry(1.218,2.457),mat,0,1.213,-.012,false)
}
function fixedAngle(i){
 const a=angles[i].slice()
 const tall=ease(1.404,.48,cam.aspect)
 if(tall>0){
   const mobileFrames=[
    [-.762,1.232,8.28,.247,2.55,-4.8,73],
    [-.948,1.156,2.188,2.142,1.56,-1.665,67],
    [1.371,2.01,4.8,-.976,5.017,-3.527,82],
    [-1.979,1.556,-.211,-.52,2.592,-15.25,72],
    [-4.111,1.46,6.287,-5.106,1.932,2.27,64],
    [.991,1.312,5.891,.714,1.74,-3.57,73],
    [.023,1.339,3.545,1.06,1.184,1.386,67],
    [.37,1.641,.969,-.936,2.481,-5.331,68],
    [-.329,.52,4.107,.718,1.415,-4.48,72],
    [1.661,1.533,3.121,4.991,2.05,.086,74],
    [3.357,1.338,6.875,7.508,1.478,4.614,64],
    [1.142,2.077,2.061,-5.523,2.319,2.152,81]
   ]
   const r=mobileFrames[i]
   for(let k=0;k<7;k++)a[k]=mix(a[k],r[k],tall)
 }
 if(cam.aspect>2.)a[6]=max(48,a[6]-(cam.aspect-2)*4.)
 return a
}
const rigCam=new T.PerspectiveCamera()
function asRig(a){
 const p=vec().fromArray(a),target=vec().fromArray(a,3)
 rigCam.position.copy(p);rigCam.lookAt(target)
 return {p,q:rigCam.quaternion.clone(),f:a[6]}
}
function currentRig(){return {p:cam.position.clone(),q:cam.quaternion.clone(),f:cam.getEffectiveFOV()}}
function joinRig(a,b,k){
 return {p:a.p.clone().lerp(b.p,k),q:a.q.clone().slerp(b.q,k),f:mix(a.f,b.f,k)}
}
function adopt(a){
 cam.position.copy(a.p);cam.quaternion.copy(a.q)
 cam.fov=a.f;cam.zoom=1
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function pose(i){adopt(asRig(fixedAngle(i)))}
const grade=v=>vec(+(v===0),+(v===1),+(v===2))
let colorMix=null,call=null,passage=null,focus=null,cinematic=null,activeAction=null
let oldMood=0,indicator='',balloonTime=-100,answerNo=0
let lookX=0,lookY=0,lookDX=0,lookDY=0,magnify=1,zoomGoal=1,pixelX=0,pixelY=0
const pivotOffset=vec(),movement=vec(),keys=new Set()
function clearLook(){
 lookX=lookY=lookDX=lookDY=pixelX=pixelY=0
 magnify=zoomGoal=1;movement.set(0,0,0);pivotOffset.set(0,0,0)
 keys.clear()
}
function grades(m){
 mood=m;colorMix=null
 uniforms.lighting.value.copy(grade(m))
 uniforms.reflectedLighting.value.copy(grade(m))
 shadowsDirty=true
}
function shift(m=mood+1,seconds=2.61,lag=.31){
 mood=(m+3)%3
 colorMix={start:wall,seconds:reduced?.04:seconds,lag:reduced?0:lag,from:uniforms.lighting.value.clone(),fromWater:uniforms.reflectedLighting.value.clone(),to:grade(mood)}
 if(!studio)syncHud()
}
function advanceLight(){
 if(!colorMix)return
 const {start,seconds,lag,from,fromWater,to}=colorMix,age=wall-start
 uniforms.lighting.value.lerpVectors(from,to,ease(lag,lag+seconds,age))
 uniforms.reflectedLighting.value.lerpVectors(fromWater,to,ease(0,seconds,age))
 shadowsDirty=true
 if(age>=lag+seconds)colorMix=null
}
function moveTo(i,duration=1.65){
 if(i===undefined)return
 if(inClass(i)!==interior){through();return}
 clearLook();view=i
 focus={from:currentRig(),start:wall,d:reduced?.01:duration}
 if(!studio)syncHud()
}
function nextView(dir=1){
 const views=interior?schoolRoutes:routes
 moveTo(views[(views.indexOf(view)+dir+views.length)%views.length])
}
function focusRig(){
 const rig=asRig(fixedAngle(view))
 if(!focus)return rig
 let k=clamp((wall-focus.start)/focus.d)
 const moving=joinRig(focus.from,rig,smooth(k))
 moving.p.y+=sin(k*PI)*.089
 if(k>=1)focus=null
 return moving
}
function idleRig(dt){
 const a=focusRig()
 const cur=1-exp(-12.5*dt)
 lookX=mix(lookX,lookDX,cur);lookY=mix(lookY,lookDY,cur)
 magnify=mix(magnify,zoomGoal,cur)
 const f=paused||reduced?0:1
 let dirX=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0)
 let dirY=(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0)
 movement.x=clamp(movement.x+dirX*dt*1.38,interior?-1.2:-1.93,interior?1.2:1.93)
 movement.z=clamp(movement.z-dirY*dt*1.54,view===0?-3.44:interior?-.82:-1.76,view===0?.37:1.48)
 pivotOffset.lerp(movement,cur)
 a.p.add(pivotOffset.clone().applyQuaternion(a.q))
 a.p.y=clamp(a.p.y,.322,4.47)
 if(interior)a.p.z=clamp(a.p.z,-1.43,6.93)
 a.p.x+=f*(sin(.211*clock)*.035+pixelX*.061)
 a.p.y+=f*(sin(.397*clock)*.017+pixelY*.026)
 a.f=2*Math.atan(Math.tan(a.f*PI/360)/magnify)*180/PI
 a.q.multiply(new T.Quaternion().setFromEuler(new T.Euler(lookY+.00154*sin(.24*clock)*f,lookX+.00189*cos(.321*clock)*f,0,'YXZ')))
 adopt(a)
}
function updateWorld(){
 uniforms.t.value=clock
 for(const fn of stepFns)fn(clock)
}
function rememberPool(){
 if(poolCapture)return
 // The TV needs an image of the pool. Render into a texture without ever presenting that frame.
 pose(0);grades(0);updateWorld();lightScene();mirror()
 device.setRenderTarget(film);device.render(scene,cam)
 showPass(recordPool,lectureScreen)
 poolCapture=true
}
const transfer=pass(`
 void main(){gl_FragColor=texture2D(rawLayer,V);}
`)
function warmDoor(toMood){
 const saved=currentRig(),before=uniforms.lighting.value.clone(),waterColor=uniforms.reflectedLighting.value.clone()
 const m=mood,gradeTask=colorMix,level=phosphor.value,wasInside=interior
 classroom();setInterior(true);grades(toMood);pose(5);phosphor.value=0
 updateWorld()
 lightScene();mirror()
 device.setRenderTarget(film);device.render(scene,cam)
 showPass(transfer,returnView)
 setInterior(wasInside)
 adopt(saved);uniforms.lighting.value.copy(before);uniforms.reflectedLighting.value.copy(waterColor)
 mood=m;colorMix=gradeTask;phosphor.value=level;shadowsDirty=true;portalReady=true;portalMood=toMood
}
function stairPoint(d){
 return vec(-2.914+.31456656*d,-.33+clamp(d/.361,0,33)*.17+1.404,-8.65-.9492354*d)
}
function ascent(d){
 let p=stairPoint(d),goal=stairPoint(min(d+4.2,13.372))
 let close=ease(9.76,13.33,d)
 const axis=vec(-.0849,0,-.99639)
 if(d>9.8){
   let center=stairPoint(13.373)
   p.lerp(center.clone().addScaledVector(axis,d-13.373),close)
   goal.lerp(p.clone().addScaledVector(axis,2.227),close)
 }
 p.y+=.021*sin(d*7.)*(1.-close)
 return asRig([...p.toArray(),...goal.toArray(),54.7-6.1*close])
}
function tvApproach(amount){
 const center=television.localToWorld(vec(-.069,.365,.418)),out=vec(0,0,1).applyQuaternion(television.getWorldQuaternion(new T.Quaternion()))
 const p=center.clone().addScaledVector(out,mix(1.67,.122,amount))
 return asRig([...p.toArray(),...center.toArray(),48.])
}
function through(print=null){
 if(passage)return
 if(call)endCall(false)
 if(cinematic)endTour(false)
 if(paused&&!studio)togglePause(false)
 const entering=!interior
 if(entering)oldMood=mood
 const viaPrint=!entering&&Number.isInteger(print)&&!!photographs[print]
 const dest=entering?(mood===0?1:mood):viaPrint?print:oldMood
 focus=null;clearLook()
 passage={from:currentRig(),start:wall,entering,dest,print:viaPrint?print:null,prepared:false,changed:false}
 if(!studio){syncHud();fx(entering?'step':viaPrint?'photo':'tuner')}
}
function crossing(){
 if(!passage)return
 const p=passage,enter=p.entering
 let age=wall-p.start
 const duration=reduced?.58:enter?6.22:3.75
 let progress=age/duration
 if(!p.prepared){
    if(enter)warmDoor(p.dest)
    p.prepared=true
 }
 if(progress<1.){
   if(reduced){phosphor.value=ease(.01,.942,progress);return}
   let dest
   if(enter){
     let k=ease(0,.383,progress)
     let d=mix(-2.,13.221,ease(.339,1.111,progress)/ease(.339,1.111,1.))
     dest=joinRig(p.from,ascent(d),k)
     dest.p.y+=.312*sin(k*PI)
     screenEntrance.value=ease(.598,.986,progress)
     phosphor.value=.361*ease(.942,1.,progress)
   }else{
     const k=ease(.09,.648,progress)
     const zoom=ease(.564,1.043,progress)
     dest=joinRig(p.from,p.print==null?tvApproach(zoom):photoApproach(p.print,zoom),k)
     phosphor.value=.406*ease(.877,.999,progress)
     uniforms.spell.value=.89*ease(.69,.942,progress)
   }
   adopt(dest)
 }else{
   if(!p.changed){
     p.changed=true
     setInterior(enter);grades(p.dest);view=enter?5:0
     screenEntrance.value=0
     if(!studio){syncHud();if(enter)fx(`bell`)}
   }
   let k=ease(0,.86,age-duration)
   phosphor.value=(reduced?1.:.4)*(1.-k)
   uniforms.spell.value=.68*(1.-k)
   pose(view)
   if(k>=1)passage=null
 }
}
function endCall(ret=true){
 if(!call)return
 const previous=call.previous
 call=null;uniforms.ring.value=0;uniforms.spell.value=0
 if(ret)moveTo(previous,1.82)
}
function answer(){
 if(interior||passage)return
 if(call){endCall(true);return}
 if(cinematic)endTour(false)
 if(paused&&!studio)togglePause(false)
 call={start:wall,previous:view,number:answerNo++%3,shifted:false}
 moveTo(1,2.19)
 if(!studio)fx('ring')
}
const messages=[
 [[2.17,4.31,'喂？'],[4.9,7.77,'你还记得，放学以后约在哪儿吗？'],[8.21,11.61,'我在楼上等你。']],
 [[2.18,4.33,'是我。'],[4.87,7.96,'刚刚广播说，今天不闭馆了。'],[8.33,11.39,'你要不要再游一圈？']],
 [[2.31,5.08,'泳镜我帮你收好了。'],[5.47,8.47,'明年夏天，还是这个时间。'],[8.8,11.37,'别忘了。']]
]
function telephoneAction(){
 const age=call?wall-call.start:-1
 let ring=call?ease(0,.136,age)*(1-ease(1.24,1.72,age)):.34*ease(3.6,4.31,clock%19)*(1.-ease(6.24,7.,clock%19))
 uniforms.ring.value=interior?0:ring*(.61+.39*sin(wall*18.87))
 let open=call?ease(.453,2.06,age)*(1-ease(10.431,12.04,age)):0
 phoneDoor.rotation.y=-.365-1.099*open-.029*sin(clock*1.142)
 handset.rotation.z=.032*ring*sin(wall*38.)-.27*open
 handset.position.y=.01+.041*open
 if(!call)return
 uniforms.spell.value=ease(1.31,2.52,age)*(1-ease(7.7,10.13,age))
 if(!call.shifted&&age>1.83){
   call.shifted=true;shift(mood===2?0:2,2.23,2.74)
   ripple(boothPos.x-.17,boothPos.z+.83,1.39)
   if(!studio)fx('line')
 }
 for(const [begin,end,line] of messages[call.number])if(age>begin&&age<end)indicator=line
 if(age>=12.13)endCall()
}
function cancelTransit(){
 if(!passage)return
 passage=null;screenEntrance.value=0;uniforms.spell.value=phosphor.value=0
 view=interior?5:0;clearLook();pose(view);focus=null
}
