// A single-shot, interruptible walk. Shots are functions of elapsed time so they
// can also be rendered offline frame by frame without coupling animation to FPS.
const lengthOfTour=55,poolCut=12.29
const tourCaptions=[
 [20.92,22.52,'喂？'],[23.212,26.662,'你还记得，放学以后约在哪儿吗？'],[27.668,30.36,'我在楼上等你。']
].map(([a,b,words])=>[a+poolCut,b+poolCut,words])
const poolCues=[
 [.48,'tick',-.43],[1.04,'drop',-.11],[2.31,'paper',-.6],[4.87,'drop',.68],
 [7.07,'fin',-.21],[10.72,'fin',.3],[12.41,'paper',-.61],[14.5,'fin',-.63],[16.81,'drop',.074],
 [18.16,'ring',.21],[20.42,'tick',-.11],[21.33,'line',-.03],[23.48,'dew',.457],[26.05,'dew',-.413],
 [28.47,'tick',.48],[29.53,'fin',-.26],[30.72,'step',0],[34.47,'paper',.29]
]
const soundCues=[
 [.49,'bell',-.39],[2.06,'paper',-.19],[3.21,'dew',.61],[5.181,'paper',.49],
 [7.098,'tick',-.31],[8.91,'tuner',.11],[11.049,'tuner',-.05],[12.03,'dew',.1],
 ...poolCues.map(([at,cue,pan])=>[at+poolCut,cue,pan]),
 [48.06,'bell',-.37],[49.79,'paper',.4],[51.1,'dew',-.21],[52.45,'drop',.3],[53.6,'paper',-.64]
]
const sweep=(i,j,k)=>joinRig(asRig(fixedAngle(i)),asRig(fixedAngle(j)),k)
function startTour(){
 if(passage)cancelTransit()
 if(call)endCall(false)
 if(!studio&&paused)togglePause(false)
 clearLook()
 const initial=currentRig()
 cinematic={start:wall,from:initial,space:interior,previous:view,light:mood,mark:-1}
 if(!portalReady||portalMood!==1)warmDoor(1)
 setInterior(true)
 colorMix=null;view=homeView;focus=null
 if(!studio){syncHud();showGui()}
}
function endTour(reset=true){
 if(!cinematic)return
 const snapshot=cinematic
 cinematic=null;focus=null;clearLook();screenEntrance.value=0
 uniforms.spell.value=phosphor.value=uniforms.ring.value=0
 phoneDoor.rotation.y=-.36;handset.rotation.z=0;handset.position.y=.01
 if(reset){
  grades(snapshot.light);view=snapshot.previous;setInterior(snapshot.space);pose(view)
 }else{
   if(inClass(view)!==interior)view=interior?5:0
   shift(mood,1.,0);focus={from:currentRig(),start:wall,d:1.62}
 }
 if(!studio)syncHud()
}
function cinemaTime(a,b,f,w=f){
 const l=uniforms.lighting.value,r=uniforms.reflectedLighting.value
 const target=grade(a).lerp(grade(b),f)
 if(!l.equals(target))shadowsDirty=true
 l.copy(target)
 r.copy(grade(a).lerp(grade(b),w))
 mood=f<.52?a:b
}
function previewAt(time){
 // Negative local time is the classroom prologue. Zero is the cut through the TV.
 const s=time-poolCut
 if(!portalReady||portalMood!==1)warmDoor(1)
 const room=s<0||s>=35.7
 setInterior(room)
 function e(a,b){return ease(a,b,s)}
 let a
 if(s<0){
   if(time<5){
     view=homeView;a=asRig(fixedAngle(homeView))
     a.p.x-=.114*ease(0,5,time);a.f-=2.5*ease(0,5,time)
   }else if(time<8.75){
     view=6;const first=asRig(fixedAngle(homeView))
     first.p.x-=.114;first.f-=2.5
     a=joinRig(first,tvApproach(0),ease(5,8.75,time))
   }else{
     view=6;a=tvApproach(ease(10.422,12.348,time))
   }
 }else if(s<5.2){
   a=asRig(fixedAngle(0));a.p.z-=.266*e(0,5.2)
   a.p.y+=.029*sin(s*1.671)
   a.f-=1.32*e(0,5.2);view=0
 }else if(s<11.1){
   view=2;a=sweep(0,2,e(5.2,11.1))
   a.p.z-=.266*(1.-e(5.2,11.1))
   a.f-=1.32*(1.-e(5.2,11.1))
   a.p.x-=.269*sin(PI*e(5.2,11.1))
 }else if(s<13.7){
   view=2;a=asRig(fixedAngle(2));a.p.x+=.284*e(11.1,13.7)
 }else if(s<18.3){
   view=8;a=sweep(2,8,e(13.7,18.3));a.p.x+=.284*(1.-e(13.7,18.3))
 }else if(s<21.7){
   view=1;a=sweep(8,1,e(18.3,21.7))
 }else if(s<27.3){
   view=1;a=asRig(fixedAngle(1))
   a.f-=5.7*e(21.7,25.43)*(1.-e(25.43,27.3))
 }else if(s<30.4){
   view=3;a=sweep(1,3,e(27.3,30.4))
 }else if(s<35.7){
   view=3;let k=e(30.4,32.47)
   let d=mix(-2.,13.258,e(32.191,36.1)/ease(32.191,36.1,35.7))
   a=joinRig(asRig(fixedAngle(3)),ascent(d),k)
 }else{
   view=homeView;a=asRig(fixedAngle(homeView))
   const k=e(35.7,lengthOfTour-poolCut)
   a.p.x+=.098*sin(PI*k);a.p.y+=.024*sin(PI*k)
   a.f-=1.7*sin(PI*k)
 }
 if(room)cinemaTime(homeLight,homeLight,0)
 else if(s<13.7)cinemaTime(0,1,e(8.58,13.7),e(8.13,12.94))
 else cinemaTime(1,2,e(24.21,28.42),e(21.41,24.65))
 uniforms.spell.value=.834*e(19.8,22.38)*(1.-e(26.29,27.9))+.79*e(-1.42,-.07)*(1.-e(0,.85))
 uniforms.ring.value=e(17.91,18.47)*(1-e(20.12,20.63))*(.68+.32*sin(s*15.711))
 const open=e(19.483,21.76)*(1-e(27.17,29.65))
 phoneDoor.rotation.y=-.365-1.099*open-.029*sin(clock*1.142)
 handset.rotation.z=-.27*open;handset.position.y=.01+.041*open
 screenEntrance.value=e(33.012,35.696)*(1.-e(35.7,35.78))
 phosphor.value=.368*e(35.32,35.695)*(1-e(35.7,36.58))+.464*e(-.51,-.002)*(1-e(0,.75))
 if(!studio&&cinematic&&time<1.571&&cinematic.space)a=joinRig(cinematic.from,a,ease(0,1.571,time))
 adopt(a)
 for(const [a,b,text] of tourCaptions)if(time>a&&time<b)indicator=text
 if(cinematic&&time>cinematic.mark){
  for(let [at,cue,pan] of soundCues){
    if(at>cinematic.mark&&at<=time){
     if(!studio)fx(cue,pan)
     if(cue==='drop')ripple(-.56+pan*2.2,1.856,.879)
    }
  }
  cinematic.mark=time
 }
}