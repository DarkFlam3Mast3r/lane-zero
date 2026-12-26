// A side alcove just beyond the opening frame. This old machine sells time by the bottle.
const sodas=[
 {name:'晴昼',small:'青柠汽水',color:0x13bba9,ink:'#069482',sky:'#a0f4e7',type:'LIME'},
 {name:'晚霞',small:'蜜桃汽水',color:0xff6b47,ink:'#e63824',sky:'#ffd282',type:'PEACH'},
 {name:'星夜',small:'蓝莓汽水',color:0x465fdb,ink:'#4435b8',sky:'#a2caff',type:'BERRY'}
]
const sodaFace=[1296,248,(c,w,h,s,fill,dot,line,wave)=>{
 fill(0,0,w,h,'#fff9de')
 for(let x of [16,w-16])for(let y of [16,h-16])dot(x,y,5,'#598490')
 dot(142,114,74,'#f78040');dot(158,92,43,'#ffbc54')
 wave(45,148,199,3,9,16,'#fff9de')
 wave(45,180,199,3,9,12,'#058caa')
 s('云 海 汽 水',707,105,148,'#066089',900,'italic','"KaiTi","Kaiti SC","STKaiti",serif')
 s('Y U N H A I     /     S O D A     C L U B     1 9 8 7',696,207,28,'#137491',700)
 for(let k=0;k<3;k++)dot(1156+k*28,161-k*41,20-4*k,['#f65c39','#edb33d','#319dae'][k])
}]
const trayLabel=i=>[1152,98,(c,w,h,s,fill,dot,line,wave)=>{
 const a=sodas[i]
 fill(0,0,w,h,a.sky)
 fill(0,0,288,h,a.ink)
 s(a.name,149,52,66,paper,700)
 s(a.small,503,52,55,cobalt,700)
 for(let x of [761,825,889]){
    dot(x,49,26,'#0e4a60');dot(x,48,21,paper);dot(x,48,15,a.ink)
 }
 s('0.00',1037,52,59,a.ink,700,'normal','Consolas,monospace')
}]
const sodaNote=[490,282,(c,w,h,s,fill,dot,line,wave)=>{
 fill(0,0,w,h,paper);fill(7,7,w-14,h-14,carmine);fill(13,13,w-26,h-26,paper)
 s('仅 限 暑 假',245,68,61,carmine)
 s('按 颜 色 选 择 时 间',245,165,40,cobalt)
 s('1999 . 07 . 00',245,233,33,cobalt,500)
}]
const labelCan=i=>[288,376,(c,w,h,s,fill,dot,line,wave)=>{
 let a=sodas[i]
 fill(0,0,w,h,a.sky)
 dot(144,145,109,paper)
 dot(144,145,101,a.ink)
 s(a.name,144,148,75,paper)
 wave(0,280,w,3,11,12,paper);s(a.type,144,335,37,a.ink)
}]
const CAN=19
let machine,dispenserStart=-100,flavor=0
function glassSoda(g,x,y,z,i,tall=1,show=false){
 const p=group(g,x,y,z),color=sodas[i].color
 const shape=[[0,.004],[.045,.004],[.052,.014],[.052,.143],[.049,.158],[.024,.195],[.019,.214],[.02,.239],[.025,.244],[.026,.254],[.0,.255]]
 const body=new T.LatheGeometry(shape.map(([r,y])=>new T.Vector2(r,y)),show?32:12)
 solid(p,body,color,CAN)
 rod(p,[0,.25,0],[0,.271,0],.026,cream,CAN,.026,16)
 rod(p,[0,.253,0],[0,.257,0],.0265,red,CAN,.0265,16)
 rod(p,[0,.036,0],[0,.13,0],.053,cream,CAN,.053,16)
 rod(p,[0,.034,0],[0,.04,0],.0534,color,CAN,.0534,16)
 orb(p,.004,.089,.052,.027,.028,.003,color,CAN,9)
 rod(p,[-.032,.051,.042],[-.032,.146,.042],.003,white,LAMP,.003)
 line(p,[[-.032,.144,.042],[-.024,.166,.038],[-.015,.194,.021]],.003,white,LAMP,5,4)
 if(show)tag(p,0,.084,.054,.068,.09,'drink'+i,labelCan(i),1.056)
 p.scale.set(1,tall,1)
 return p
}
function pinwheel(g,x,y,z,r){
 rod(g,[x,y,z],[x,y+1.183,z],.013,0xdeb46c,WOOD)
 const pivot=active(group(g,x,y+1.131,z+.042,.26))
 for(let i=0;i<4;i++){
    let arm=group(pivot);arm.rotation.z=i*PI*.5+.6
    let folded=surface(9,9,(s,t)=>{
      let w=r*.53*s,wrap=t*PI
      return [w*(.06+1.21*cos(wrap)),r*s*(1.-.31*t),w*.72*sin(wrap)+r*.044*s]
    })
    solid(arm,folded,[0xff5343,0xffc63c,0x159deb,0x55d3ba][i],FABRIC)
 }
 orb(pivot,0,0,.034,.049,.049,.029,cream,PAINT)
 batch(pivot,true)
 stepFns.push(t=>{pivot.rotation.z=-t*1.26-.69*sin(1.41*t)-.38*sin(t*.241)})
}
function summerSoda(){
 const saved=seed
 const balcony=group(world)
 handrail(balcony,[9.537,.15,-.136],[9.537,.15,7.644],.97,9,0x4f8eb7,PAINT,3)
 handrail(balcony,[9.537,.15,7.644],[5.36,.15,7.644],.97,5,0x4f8eb7,PAINT,3)
 handrail(balcony,[7.397,.15,-.137],[9.537,.15,-.137],.97,3,0x4f8eb7,PAINT,3)
 const p=machine=group(world,7.622,.151,4.706,-1.133)
 const enamel=0x087baa,sea=0x5dded0,ice=0xe1f3df
 for(let x of [-.584,.584])for(let z of [-.294,.301]){
   block(p,x,.085,z,.177,.178,.176,deep,PAINT,.014)
   block(p,x,.034,z,.218,.066,.208,0x6c8592,PAINT)
 }
 block(p,0,.257,0,1.496,.276,.858,indigo,PAINT,.035)
 block(p,0,1.317,0,1.546,2.211,.871,enamel,PAINT,.071)
 block(p,0,1.348,.417,1.47,2.122,.14,ice,PAINT,.035)
 block(p,0,2.222,.5,1.389,.293,.066,enamel,PAINT,.027)
 tag(p,0,2.22,.538,1.331,.254,'sodaFace',sodaFace,1.732)
 block(p,0,1.468,.498,1.393,1.197,.068,0x265778,PAINT,.023)
 block(p,0,1.47,.534,1.337,1.156,.017,0x71bdd4,CAN)
 for(let i=0;i<3;i++){
   const y=1.796-i*.38
   block(p,0,y-.024,.586,1.326,.048,.134,white,PAINT)
   block(p,0,y-.048,.666,1.294,.1,.034,deep,PAINT,.012)
   tag(p,0,y-.049,.684,1.26,.084,'sodaShelf'+i,trayLabel(i),1.351)
   block(p,0,y+.268,.602,1.304,.011,.036,0xbafdff,GLOW)
   for(let j=-4;j<=4;j++){
     const bottle=glassSoda(p,.143*j,y,.602,i,(i+j)%3?.954:.898)
     bottle.rotation.y=.159*sin(j*2.93+i)
   }
 }
 for(let s of [-1,1]){
   block(p,s*.689,1.476,.59,.074,1.198,.239,0xd3f4ee,PAINT,.009)
   block(p,s*.639,1.48,.582,.017,1.156,.015,0xbafffb,LAMP)
   block(p,s*.636,1.48,.653,.009,1.157,.016,0xfcf7da,CHROME)
 }
 block(p,0,2.069,.591,1.389,.04,.24,ice,PAINT)
 block(p,0,.858,.585,1.389,.035,.24,ice,PAINT)
 glass(p,0,1.466,.676,1.328,1.15)
 block(p,0,.541,.493,1.377,.543,.057,enamel,PAINT,.027)
 block(p,-.211,.518,.539,.837,.312,.069,0x9cd3d4,PAINT,.036)
 block(p,-.211,.518,.579,.793,.267,.026,0x10304b,PAINT,.028)
 block(p,-.211,.535,.595,.764,.193,.013,0x204661,PAINT,.011)
 block(p,-.211,.386,.606,.766,.018,.061,metal,CHROME)
 tag(p,-.203,.54,.606,.308,.063,'sodaCollect',[640,136,(c,w,h,s,fill)=>{s('取　物　口',320,72,85,paper)}],.42)
 tag(p,.465,.476,.532,.38,.214,'sodaNote',sodaNote,.79).rotation.z=.066
 block(p,.457,.726,.552,.352,.117,.062,deep,PAINT,.015)
 block(p,.412,.725,.59,.182,.016,.013,0x252230,PAINT)
 orb(p,.573,.726,.593,.045,.044,.011,0xff7e4c,LAMP)
 for(let i=0;i<6;i++)block(p,-.016,.194+i*.011,.453,1.349,.006,.009,0x1e4e69,PAINT)
 for(let x of [-.778,.778])tag(p,x,1.338,0,.533,.694,'summer',memoryArt).rotation.y=Math.sign(x)*PI/2
 const bench=group(p,-1.97,0,-.023,-.082)
 for(let x of [-.698,.698])for(let z of [-.189,.189])rod(bench,[x,0,z],[x,.422,z],.025,metal,CHROME)
 for(let j of [-1,0,1])block(bench,0,.417,.192*j,1.949,.063,.169,0xf49e4d,WOOD,.01)
 for(let x of [-.698,.698]){
   rod(bench,[x,.403,-.189],[x,.814,-.229],.026,metal,CHROME)
   block(bench,x,.365,0,.071,.031,.529,deep,PAINT)
 }
 block(bench,0,.756,-.241,1.955,.192,.048,0xef9643,WOOD,.015)
 glassSoda(bench,-.324,.447,.001,0)
 glassSoda(bench,-.51,.447,.116,1)
 towel(bench,.387,.446,.05)
 pinwheel(bench,-.857,.003,0,.224)
 sandals(p,-1.513,.019,.639,.18)
 cluster(p,-2.954,0,-.087,.48,.54,.407,56)
 cluster(p,.863,0,.102,.503,.405,.568,59)
 bush(p,.986,-.064,.41,.424)
 cluster(p,.096,2.41,-.069,.726,.33,.338,62)
 trailing(p,-.686,2.474,.441,1.129,.81,-.575,true)
 trailing(p,.771,2.462,.388,1.03,.8,.684,true)
 for(let i=0;i<3;i++)trailing(p,.788,2.447,.049-.174*i,.63+i*.215,.82,.593,true)
 const prizes=sodas.map((_,i)=>batch(glassSoda(p,0,0,0,i,1,true),true))
 const sparkle=active(group(p))
 for(let j=0;j<19;j++){
   const a=TAU*j*.482
   const b=group(sparkle)
   let r=.012+(j%6)*.004
   loop(b,0,0,0,r,.0026,aqua,LAMP,TAU,13)
   orb(b,-r*.66,r*.64,.001,r*.219,r*.242,.002,white,GLOW,6)
   batch(b)
   b.userData.phase=a
 }
 stepFns.push(t=>{
   let d=t-dispenserStart
   const show=d>=0&&d<7.6&&!interior
   sparkle.visible=show
   for(let j=0;j<3;j++)prizes[j].visible=show&&j===flavor
   if(!show)return
   const b=prizes[flavor],k=ease(0,1.132,d),gone=ease(5.82,7.61,d)
   const narrow=ease(1.146,.516,cam.aspect)
   b.position.set(-.211-(.816-.382*narrow)*k,.473+k*(.746+.069*sin(3.11*d))+1.64*gone,.604+.922*k)
   b.rotation.set(.066*cos(d*2.02),TAU*k+.14*sin(d*1.75),PI*.49*(1.-k)+.104*sin(d*1.696))
   b.scale.setScalar((.786+.936*k)*(1.-gone))
   for(const x of sparkle.children){
     const j=x.userData.phase,h=(d*.741+j*.245)%1
     x.position.copy(b.position).add(vec(.239*sin(j+3.7*h),.146+h*1.444,.095*cos(j)))
     x.scale.setScalar(k*(1.-gone)*sin(h*PI))
   }
 })
 batch(p);batch(balcony)
 // The other end opens onto a narrow ledge over the clouds.
 const west=group(world)
 handrail(west,[-8.929,.15,2.189],[-8.929,.15,7.727],.97,7,0x4f8eb7,PAINT,3)
 handrail(west,[-8.929,.15,2.192],[-6.781,.15,2.192],.97,3,0x4f8eb7,PAINT,3)
 for(let i=0;i<5;i++)cluster(west,-8.778,.148,2.87+i*.968,.286,.556,.37+i*.021,35)
 batch(west)
 seed=saved
}
function buyDrink(i){
 if(view!==10){moveTo(10,2.33);return}
 if(i<0)i=(mood+1)%3
 flavor=i;dispenserStart=clock
 shift(i,2.454,.264)
 fx('tick',.25);fx('dew',-.146)
}
function bottleMessage(){
 if(interior||view!==10||passage||call||cinematic)return
 const d=clock-dispenserStart
 if(d>1.42&&d<5.41)indicator=['瓶盖里写着「再来一个夏天」。','瓶盖里写着「放学后，老地方」。','瓶盖里写着「再睡五分钟」。'][flavor]
}