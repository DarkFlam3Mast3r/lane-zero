// Beyond the EXIT there is a second, smaller memory. Both rooms share the sky
// and water, but have their own floor, caster set, light direction and props.
const study=group(scene),classSet=group(study),props=group(study)
study.visible=false

let interior=false,schoolBuilt=false,television,deskBalloon
const lectureScreen=new T.WebGLRenderTarget(576,324,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false})
let poolCapture=false
const chalkboard=[2304,800,(c,w,h,s,fill,dot,line,wave)=>{
 const pale='#edffec',mint='#abeee0',yellow='#fff18d',pink='#ffa8a7'
 fill(0,0,w,h,'#15565a')
 for(let i=0;i<520;i++){
    let x=rn(-250,w),y=rn(0,h)
    c.globalAlpha=rn(.015,.051)
    line([[x,y],[x+rn(40,256),y+rn(-44,48)]],rn(12,94),choose(['#dae5c6','#112c36']))
 }
 c.globalAlpha=.9
 function handwriting(message,x,y,size,color=pale){
   let j=0
   for(let letter of message){
    c.save();c.translate(x+j*size*1.09,y+rn(-5,5));c.rotate(rn(-.103,.097))
    s(letter,0,0,size,color,400,'normal','"KaiTi","Kaiti SC","STKaiti",serif')
    c.restore();j++
   }
 }
 handwriting('七月零日',202,72,62)
 handwriting('星期八',224,149,56)
 handwriting('值日生',2138,83,61)
 handwriting('金鱼',2176,180,57,yellow)
 handwriting('放学以后，',789,229,121,pale)
 handwriting('去游泳吧。',891,398,132,yellow)
 c.save()
 c.translate(1799,304);c.rotate(-.20)
 let path=(start,curves,ink,width)=>{
   c.strokeStyle=ink;c.lineWidth=width;c.beginPath();c.moveTo(...start)
   for(let b of curves)c.bezierCurveTo(...b)
   c.stroke()
 }
 path([-128,0],[[-97,-69,13,-86,66,-5],[-3,81,-97,54,-128,0]],pink,8)
 path([59,0],[[95,-11,136,-68,179,-48],[115,3,167,11,174,59],[121,88,95,19,59,0]],pink,8)
 path([-42,-52],[[24,-131,31,-35,53,-25]],pink,6)
 dot(-84,-12,14,pale);dot(-89,-16,5,'#16565a')
 for(let j=0;j<3;j++)path([-53+j*25,-18],[[-18+j*25,-6,-26+j*25,8,-56+j*25,18]],pink,4)
 for(let j=0;j<3;j++){c.beginPath();c.arc(-151-j*36,-35-48*j,11+6*j,0,TAU);c.strokeStyle=pale;c.lineWidth=4;c.stroke()}
 c.restore()
 wave(41,621,w-82,10,26,6,mint);wave(41,692,w-82,10,19,5,mint)
 line([[289,549],[586,549],[521,633],[363,633],[289,549],[418,488],[474,547]],7,pale)
 line([[329,552],[549,552],[443,582],[329,552]],6,pale)
 for(let i=0;i<26000;i++){c.globalAlpha=rn(.049,.543);fill(rn(0,w),rn(0,h),rn(.5,2.9),rn(1,4.3),choose(['#afc7b2','#1f4d4a','#12333b']))}
 c.globalAlpha=1
}]
const examCard=[660,889,(c,w,h,s,fill,dot,line)=>{
 fill(0,0,w,h,'#f9efd2');fill(8,8,w-16,141,'#117e8c')
 s('作  息  时  间  表',330,77,57,paper)
 for(let i=0;i<7;i++){
  const y=199+i*96
  s(['早读','第一节','第二节','午休','第三节','游泳课','放学'][i],165,y,45,cobalt)
  s(['07:40','08:00','09:30','12:00','14:10','15:40','16:34'][i],462,y,49,i===6?carmine:cobalt)
  line([[32,y+46],[627,y+46]],3,'#98a3a2')
 }
}]
const exerciseBook=[571,773,(c,w,h,s,fill,dot,line,wave)=>{
 fill(0,0,w,h,'#bfe7d5');fill(10,0,16,h,'#448677')
 s('暑 假 作 业',w*.5,158,75,'#153d58',800)
 wave(75,298,441,5,10,5,'#187ea2')
 wave(75,332,441,5,10,5,'#187ea2')
 dot(267,457,71,'#efb04b')
 s('三年级   二班',287,634,38,'#124165',500)
 line([[120,680],[466,680]],3,'#124165')
}]
const wallCalendar=[620,821,(c,w,h,s,fill,dot,line,wave)=>{
 fill(0,0,w,h,paper);fill(0,0,w,144,'#cb3a29')
 s('一 九 九 九 年',310,75,65,paper)
 s('7',310,385,380,'#153966',700,'normal','Georgia')
 s('七 月',310,606,59,carmine)
 line([[52,681],[566,681]],5,carmine)
 s('暑　假　第　一　天',310,744,42,'#163859')
}]
const campusSign=[1848,184,(c,w,h,s,fill)=>{
 fill(0,0,w,h,'#fff3d5')
 s('好  好  学  习　　 天  天  向  上',w/2,98,115,'#c93022',800)
}]
const metalPaint=0x56828a,wood=0xe2a05b,teak=0xaf643b
function desk(parent,x,z,angle=0,open=true,light=false){
 const d=group(parent,x,0,z,angle)
 const beam=light?0x78abb1:metalPaint,slab=light?0xe1b067:wood
 block(d,0,.776,0,1.109,.069,.664,slab,WOOD,.028)
 block(d,0,.728,0,1.046,.061,.609,teak,WOOD,.012)
 block(d,0,.553,.019,1.,.035,.531,0x8f5435,STUCCO)
 for(let side of [-1,1]){
   block(d,.479*side,.636,0,.049,.195,.556,0xbe774b,PAINT)
   block(d,.457*side,.28,0,.048,.633,.062,beam,PAINT,.011)
   block(d,.458*side,.064,0,.059,.044,.584,beam,PAINT,.009)
   block(d,.458*side,.56,0,.05,.077,.547,beam,PAINT)
   block(d,.457*side,.752,0,.026,.024,.652,0xbf8959)
 }
 block(d,0,.33,-.024,.912,.047,.041,beam,PAINT)
 block(d,0,.627,-.254,.955,.166,.039,teak,WOOD)
 if(open){
   for(let i=0;i<3;i++)block(d,-.195,.586+i*.035,.061,.337,.031,.37,[0x49998e,0xf0edce,0xecac58][i]).rotation.y=.186*i
 }
 return d
}
function chair(parent,x,z,angle=0){
 const a=group(parent,x,0,z,angle)
 block(a,0,.441,0,.507,.043,.469,wood,WOOD,.013)
 for(let s of [-.195,.195]){
   rod(a,[s,-.047,-.181],[s,.425,-.148],.023,metalPaint,PAINT,.022,7)
   rod(a,[s,-.047,.214],[s,.903,.277],.023,metalPaint,PAINT,.022,7)
   rod(a,[s,.334,-.172],[s,.334,.212],.016,metalPaint,PAINT,.018,7)
 }
 block(a,0,.8,.248,.517,.196,.034,wood,WOOD,.014).rotation.x=.089
 return a
}
function studyBook(d,x=.15,z=.02,y=.831,angle=.25){
 const a=group(d,x,y,z,angle)
 block(a,0,0,0,.262,.032,.353,0xf6f1d4,PAINT,.002)
 tag(a,0,.017,0,.262,.353,'homework',exerciseBook).rotation.x=-PI/2
 return a
}
const crtMat=material(standardVertex,`
 uniform sampler2D memory;
 varying vec3 P,N;varying vec2 tex;
 float noise(vec2 p){return h21(vec2(floor(p.x),floor(p.y))+floor(t*16.));}
 void main(){
   vec2 p=tex*2.-1.;
   vec2 q=p*.5*(1.+.064*dot(p,p))+.5;
   float line=sin(t*1.1+tex.y*3.)*.005;
   vec2 pos=vec2(.128+q.x*.742+line+sin(t*.284)*.009, q.y);
   float bad=pow(.5+.5*sin(.846*t),29.)*.029;
   pos.x+=bad*noise(vec2(0.,p.y*49.));
   vec3 c=texture2D(memory,pos).rgb;
   c.r=texture2D(memory,pos+vec2(.0043,0.)).r;
   c.g=texture2D(memory,pos-vec2(.003,0.)).g;
   float tube=1.-smoothstep(.962,1.,max(abs(q.x-.5),abs(q.y-.5))*2.);
   float hum=sin(tex.y*841.)*.112+.813;
   float grain=noise(q*279.)-.5;
   vec3 image=(c*vec3(.964,1.182,1.073)+.142*grain)*hum*1.25;
   image+=vec3(.044,.092,.126)+.11*pow(max(0.,sin(t*2.-tex.y*8.)),13.);
   gl_FragColor=vec4(mix(vec3(.057,.106,.174),image,tube)+vec3(.029,.021,.017)*spell,1.);
 }
`,{memory:unit(lectureScreen.texture)})
function makeTV(parent){
 const p=group(parent,-.037,.812,.028,.01)
 television=p
 block(p,0,.358,0,.938,.674,.574,0x3f5258,PAINT,.052)
 block(p,0,.358,.293,.912,.653,.117,0xd7ccad,PAINT,.046)
 block(p,-.071,.364,.352,.704,.554,.053,0x263351,PAINT,.034)
 let pane=surface(24,18,(s,v)=>[-.069+(s-.5)*.673,.365+(v-.5)*.509,.383+.032*sin(s*PI)*sin(v*PI)])
 mesh(p,pane,crtMat,0,0,0,false)
 for(let x of [-.351,.351])block(p,x,.039,0,.122,.073,.469,0x282736,PAINT,.016)
 for(let i=0;i<2;i++){
  const y=.538-i*.151
  rod(p,[.361,y,.345],[.361,y,.409],.058,0x152f45,PAINT,.052,19)
  block(p,.361,y,.414,.013,.08,.022,0xc5c8af,PAINT,.002).rotation.z=i*.67-.349
 }
 for(let i=0;i<10;i++)block(p,.362,.101+i*.019,.353,.109,.009,.022,0x304256)
 for(let i=0;i<12;i++)block(p,.47,.281+i*.022,.027,.004,.011,.302,0x213244)
 orb(p,.366,.302,.364,.015,.015,.008,red,GLOW)
 for(let k of [-1,1]){
  rod(p,[0,.686,-.152],[k*.366,1.17,-.192],.009,metal,CHROME,.006,6)
  orb(p,k*.366,1.17,-.192,.017,.017,.017,0x6d725d,PAINT,6)
 }
 orb(p,0,.699,-.151,.134,.062,.124,0x262f42,PAINT)
 line(p,[[.364,.226,-.291],[.599,.108,-.163],[.637,-.419,-.039],[.75,-.788,.22],[1.1,-.92,.171]],.011,0x243243,PAINT,19)
}
function ventilator(parent,x,z){
 const g=group(parent,x,4.073,z)
 rod(g,[0,.057,0],[0,.474,0],.016,metalPaint,PAINT)
 const blades=active(group(g))
 orb(blades,0,0,0,.154,.093,.154,0x516a77,PAINT,16)
 for(let i=0;i<3;i++){
   let arm=group(blades,0,0,0,i*TAU/3)
   block(arm,.526,0,0,.921,.034,.172,0x8caa9d,PAINT,.017).rotation.x=.21
 }
 batch(blades,true)
 stepFns.push(t=>{if(interior)blades.rotation.y=-t*1.514+x})
}
const balloonVS=`
 varying vec3 P,N;
 void main(){
   P=(modelMatrix*vec4(position,1.)).xyz;N=normalize(mat3(modelMatrix)*normal);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`
const balloonMat=material(balloonVS,`
 varying vec3 P,N;
 void main(){
   vec3 n=normalize(N),e=normalize(cameraPosition-P);
   vec3 s=reflect(-e,n);
   float rim=pow(1.-abs(dot(n,e)),2.);
   float bands=smoothstep(.041,.078,dot(n,sun));
   vec3 c=mix(vec3(.77,.054,.101),vec3(1.34,.22,.058),bands);
   c+=vec3(.24,.05,.009)*smoothstep(-.59,.8,n.y);
   c*=byTime(vec3(1.,1.,1.),vec3(1.,.882,.827),vec3(.66,.67,.93));
   c+=vec3(.29,.21,.117)*rim+pow(sat(dot(s,normalize(vec3(.961,.602,-.091)))),36.)*vec3(.79,.56,.49);
   float panes=step(.973,s.x)*step(.05,abs(s.z-.094));
   c+=vec3(.62,.48,.38)*panes;
   gl_FragColor=vec4(haze(c,P),1.);
 }
`)
function floatingBalloon(parent,x,y,z){
 const p=group(parent,x,y,z)
 let geo=new T.SphereGeometry(.328,40,32)
 let attr=geo.attributes.position
 for(let i=0;i<attr.count;i++){
  let u=attr.getY(i)/.328,b=1.+.153*u-.356*sqJS(min(0,u))
  attr.setXYZ(i,attr.getX(i)*b,attr.getY(i)*1.26,attr.getZ(i)*b)
 }
 geo.computeVertexNormals()
 deskBalloon=mesh(p,geo,balloonMat,0,1.948,0)
 rod(p,[0,1.45,0],[0,1.536,0],.037,red,PAINT,.011,7)
 line(p,[[0,0,0],[.064,.43,.017],[-.023,1.07,.0],[0,1.53,0]],.004,cream,FABRIC,20,5)
 stepFns.push(t=>{
   p.rotation.z=-.145+.139*sin(.636*t)+.182*sin(4.92*(t-balloonTime))*exp(-max(t-balloonTime,0)*.67);p.rotation.x=.135*cos(.399*t)
 })
}
function sqJS(x){return x*x}
