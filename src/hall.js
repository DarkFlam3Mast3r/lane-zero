// An open-air public bath. The back of the building never touches the ground.
const architecture=group()
const leftX=-4.53,rightX=5.12,poolFront=4.49,poolBack=-18.4
function buoy(g,x,y,z,r=.46,angle=.22){
 const o=group(g,x,y,z)
 o.rotation.z=angle
 loop(o,0,0,0,r*.78,r*.211,0xf13b1a,PAINT,TAU,56)
 for(let i=0;i<4;i++){
  let arc=loop(o,0,0,0,r*.78,r*.221,cream,FABRIC,.42,10)
  arc.rotation.z=i*PI/2-.21
 }
 let path=[]
 for(let i=0;i<28;i++){
  let a=i*TAU/28,l=r*(1.035+.071*sin(2*a)**2)
  path.push([l*cos(a),l*sin(a)-.032,.012*sin(a*5.)])
 }
 line(o,path,.011,0xffedd4,FABRIC,64,6,true)
 for(let i=0;i<4;i++){
   let a=i*PI/2,b=group(o,r*.891*cos(a),r*.891*sin(a),0);b.rotation.z=a
   block(b,0,0,0,r*.33,.044,.048,cream,FABRIC,.012)
   for(let j of [-1,1])block(b,0,0,j*.0245,r*.31,.014,.003,red,PAINT)
 }
 return o
}
function ladder(g,x,z,y=.19,w=.74,ry=0,height=.69){
 const ladder=group(g,x,y,z,ry)
 for(let side of [-w/2,w/2]){
  let p=group(ladder,side,0,0)
  const points=[[0,-.05,.386],[0,.21,.386],[0,height-.125,.292],[0,height,.116],[0,height,-.145],[0,height-.122,-.335],[0,.25,-.41],[0,-1.19,-.41]]
  line(p,points,.037,metal,CHROME,38,12)
  rod(p,[0,-.01,.386],[0,.028,.386],.096,metal,CHROME,.082,20)
  rod(p,[0,.028,.386],[0,.045,.386],.062,deep,PAINT,.05,20)
  rod(p,[0,-.73,-.38],[0,-.73,.01],.026)
  for(let j of [-1,1])rod(p,[.068*j,0,.386],[.068*j,.041,.386],.009)
 }
 for(let i=0;i<5;i++){
   block(ladder,0,.122-.263*i,-.392,w,.039,.112,metal,CHROME,.013)
   block(ladder,0,.145-.263*i,-.39,w*.835,.012,.087,0x114367,PAINT)
 }
 return ladder
}
function starter(g,x,z,n=0,ry=0){
 const a=group(g,x,.13,z,ry)
 block(a,0,.075,0,.558,.138,.55,porcelain,TILE,.015)
 block(a,0,.313,0,.449,.432,.47,0xecf7ed,PAINT,.019)
 block(a,0,.564,0,.735,.106,.735,0x348cca,PAINT,.021)
 block(a,0,.623,0,.711,.021,.711,0x1258a3,PAINT,.011)
 tag(a,0,.334,.237,.33,.35,'start'+n,poolNumber(n))
 let l=tag(a,.226,.334,0,.33,.35,'start'+n,poolNumber(n));l.rotation.y=PI/2
 let r=tag(a,-.226,.334,0,.33,.35,'start'+n,poolNumber(n));r.rotation.y=-PI/2
 line(a,[[-.238,.394,-.227],[-.238,.30,-.419],[.238,.30,-.419],[.238,.394,-.227]],.019,metal,CHROME,16)
 return a
}
function handrail(g,a,b,h=.89,n=6,paint=metal,k=CHROME,bars=2){
 const A=vec(...a),B=vec(...b)
 for(let i=0;i<=n;i++){
   let p=A.clone().lerp(B,i/n)
   rod(g,p.toArray(),[p.x,p.y+h,p.z],.021,paint,k)
   rod(g,p.toArray(),[p.x,p.y+.041,p.z],.045,paint,k,.042)
 }
 for(let i=1;i<=bars;i++){
   let y=i*h/bars
   rod(g,[A.x,A.y+y,A.z],[B.x,B.y+y,B.z],i===bars?.03:.011,paint,k)
 }
}
function hall(){
 const g=architecture
 for(let s of [-1,1]){
  const x=s<0?leftX:rightX
  block(g,x+s*2.3,-.29,-6.08,4.6,.864,27.88,0xe6f1ed,DECK)
  block(g,x+s*.087,.149,-6.08,.183,.068,27.88,aqua,EDGE)
  block(g,x+s*.394,.149,-6.08,.04,.024,27.88,blue,PAINT)
  block(g,x+s*.26,.16,-6.08,.152,.014,27.88,0x418baf)
  for(let i=0;i<207;i++)block(g,x+s*.264,.171,6.8-.11*i,.156,.018,.085,0xf1f2dc)
  const arr=s<0?[2.18,-3.34,-9.32,-15.28]:[-.11,-6.51,-12.91,-19.31]
  const px=x+s*.61
  for(let j=0;j<arr.length;j++){
   let pz=arr[j],w=j?.732:1.15,d=j?.98:1.23,base=group(g,px,0,pz)
   block(base,0,3.21,0,w,7.01,d,0xf3f7ed,TILE)
   block(base,0,.263,0,w+.044,.203,d+.044,blue,DARKTILE)
   block(base,0,1.435,0,w+.024,.057,d+.024,porcelain,PAINT)
   block(base,0,1.468,0,w+.017,.018,d+.017,blue)
   block(base,0,6.216,0,w+.281,.452,d+.23,0xacc9dc,STUCCO)
   block(base,0,6.017,0,w+.157,.068,d+.16,0x8fbecd,PAINT)
   for(let k of [-1,1]){
    rod(base,[k*(w/2+.012),.37,d/2+.011],[k*(w/2+.012),6.02,d/2+.011],.017,0x76a6ae,PAINT)
   }
   if(s===-1&&j===0){
     const front=d/2
     clockProp(base,0,3.046,front+.113,.408)
     block(base,0,3.046,front+.016,.13,.13,.228,0x34648c,PAINT)
     block(base,0,2.409,front+.048,.15,.086,.161,deep,PAINT,.012)
     line(base,[[0,2.399,front+.041],[0,2.324,front+.211],[0,2.384,front+.261]],.018)
     buoy(base,-.012,1.988,front+.165,.463,-.20)
     const sign=tag(base,.025,.966,front+.008,.616,.784,'warning',warningArt)
     sign.rotation.z=-.028
     tag(base,w/2+.008,1.81,.04,.905,.216,'depth',depthArt).rotation.y=PI/2
     tag(base,w/2+.008,2.544,-.03,.647,.83,'summer',memoryArt).rotation.y=PI/2
   }
   if(s===1&&j===0){
     tag(base,0,1.97,d/2+.009,.66,.841,'warning',warningArt)
     tag(base,0,2.59,d/2+.009,.961,.233,'depth',depthArt)
     tag(base,-w/2-.006,2.17,.015,.711,.89,'summer',memoryArt).rotation.y=-PI/2
     block(base,0,1.03,d/2+.016,.075,.1,.104,deep,PAINT)
   }
   if(j>0){
     tag(base,-s*(w/2+.008),1.84,0,.637,.155,'depth',depthArt).rotation.y=-s*PI/2
     if((s===1&&j===2)||(s===-1&&j===1)){
       let mount=group(base,-s*(w/2+.14),1.996,0,-s*PI/2)
       buoy(mount,0,0,0,.4,.37)
     }
     if(s===1&&j===3)tag(base,0,2.436,d/2+.006,.57,.604,`3marker`,poolNumber(3))
   }
   if(j<arr.length-1){
    const next=arr[j+1],mid=(pz+next)*.5,len=pz-next
    handrail(g,[px+s*1.632,.162,pz],[px+s*1.632,.162,next],.97,4,0x6495b1,PAINT,3)
    block(g,px+s*1.665,.282,mid,.228,.294,len,0xddeceb,STUCCO)
    rod(g,[px,5.74,pz],[px,5.74,next],.041,metal,CHROME)
    block(g,px,6.54,mid,1.23,.59,len+.31,0xe0eeef,STUCCO)
    block(g,px+s*.8,6.92,mid,4.11,.266,len+.34,0xe3f6ed,STUCCO)
    for(let f=0;f<5;f++){
     block(g,px+s*.6,6.75,pz-.2-f*len/5,3.3,.32,.076,0x4091b8,PAINT)
    }
    block(g,px-s*.668,6.226,mid,.089,.134,len+.3,0x4888a7,PAINT)
    block(g,px-s*.715,6.109,mid,.058,.075,len+.3,0xdff9fb,LAMP)
    rod(g,[px-s*.521,4.685,pz],[px-s*.521,4.685,next],.012,0x386080,PAINT)
   }
  }

 }
 // Covered end of the pool
 block(g,.25,-.22,poolFront+2.122,10.12,.754,4.245,0xeff3ea,DECK)
 block(g,.285,.142,poolFront+.115,9.65,.108,.23,0xd9f6ed,EDGE)
 block(g,.295,.142,poolFront+.366,9.68,.068,.26,0x275472,EDGE)
 for(let i=0;i<155;i++)block(g,-4.474+i*.062,.181,poolFront+.366,.043,.02,.235,0xe6ede1)
 block(g,.1,.151,poolFront+.537,9.73,.033,.057,blue,PAINT)
 block(g,.45,6.93,5.28,16.3,.37,6.1,0xd8eced,STUCCO)
 block(g,.17,6.476,2.56,12.644,.735,.73,0xe0efed,STUCCO)
 handrail(g,[-7.42,.137,-19.45],[-5.32,.137,-19.45],.94,2)
 handrail(g,[5.61,.137,-19.45],[8.39,.137,-19.45],.94,2)
 // A few starting blocks and submerged ladders
 ladder(g,1.204,poolFront,.192,.69,.0,.725)
 ladder(g,leftX,-1.57,.176,.65,PI*-.5)
 ladder(g,rightX,-4.1,.176,.7,PI*.5)
 ladder(g,rightX,-13.5,.176,.68,PI*.5)
 starter(g,-3.09,poolFront+.544,0)
 starter(g,leftX-.59,-5.358,0,-PI/2)
 starter(g,rightX+.594,-7.996,1,PI/2)
 starter(g,rightX+.594,-10.557,2,PI/2)
 // The impossible staircase, tangible steps and twin hand rails leading to a single unconnected door
 const rise=group(g,-2.914,-.33,-8.65,-.32)
 const n=34,d=.361,h=.17,w=1.87
 for(let i=0;i<n;i++){
   let y=i*h,z=-i*d
   block(rise,0,y-.112,z,w,.233,d+.012,0xe6f5f1,STUCCO)
   block(rise,0,y+.001,z,w+.052,.046,d+.03,0xfdfaed,PAINT)
   block(rise,0,y-.034,z+d/2+.01,w,.024,.015,0x459bcc,PAINT)
 }
 let landing=(n-1)*h,end=-(n-1)*d
 block(rise,0,landing-.107,end-.98,w+.055,.253,1.98,0xe0f3ef,STUCCO)
 for(let side of [-1,1]){
   const x=side*(w*.5-.067)
   handrail(rise,[x,.016,0],[x,landing+.016,end],.856,11,0xd1eff3,PAINT,2)
   handrail(rise,[x,landing+.016,end],[x,landing+.016,end-1.853],.856,2,0xd1eff3,PAINT,2)
 }
 const threshold=group(rise,0,landing+.015,end-1.46,.405)
 for(let x of [-.67,.67])block(threshold,x,1.242,0,.117,2.484,.19,0xf6ffff,PAINT)
 block(threshold,0,2.465,0,1.447,.119,.191,0xfff8e6,PAINT)
 block(threshold,0,2.67,0,.91,.26,.118,0xe6f6f0,PAINT)
 tag(threshold,0,2.67,.067,.862,.246,'exit',exitPrint,.97)
 addPortal(threshold)
 const leaf=group(threshold,-.613,0,0,-1.955)
 block(leaf,.612,1.21,0,1.215,2.4,.086,0xb2d7df,PAINT,.02)
 block(leaf,.612,1.72,.047,.928,1.026,.014,0x68b2cf,GLASS)
 orb(leaf,1.115,1.04,.104,.065,.06,.069,brass,PAINT)
}
