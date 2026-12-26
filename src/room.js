const roomLighting=[vec(1,.37,.443).normalize(),vec(1,.223,.31).normalize(),vec(1,.487,.267).normalize()]
function classroom(){
 if(schoolBuilt)return
 schoolBuilt=true
 const g=classSet,plaster=0xfff5d6,enamel=0x7bc0a7,green=0x347e7d,bluegray=0x56747a
 // Plaster and the familiar painted wainscot of an old primary school.
 function wall(x,z,width,rotation){
   let p=group(g,x,0,z,rotation)
   block(p,0,2.177,0,width,4.787,.334,plaster,STUCCO)
   block(p,0,.612,.172,width,1.508,.068,enamel,STUCCO)
   block(p,0,1.366,.187,width,.051,.067,green,PAINT)
   block(p,0,.057,.218,width,.151,.091,0x2b5458,PAINT)
   block(p,0,4.238,.184,width,.361,.183,0xf1ead4,STUCCO)
   block(p,0,4.012,.229,width,.059,.17,0xbac5aa,STUCCO)
   return p
 }
 wall(0,-5.655,11.862,0);wall(-5.743,.691,12.993,PI/2)
 wall(0,7.218,11.86,PI)
 block(g,0,4.677,.831,11.918,.365,13.261,plaster,STUCCO)
 // Old chalkboard, erasers, handwritten date and the last assignment
 const board=group(g,-1.047,2.187,-5.349)
 block(board,0,0,0,6.624,2.381,.154,0x83583c,PAINT,.027)
 block(board,0,0,.081,6.507,2.279,.062,0xc09462,PAINT,.016)
 tag(board,0,0,.119,6.365,2.19,'chalk',chalkboard,.658)
 block(board,0,-1.185,.134,6.71,.062,.251,0xab7252,PAINT,.014)
 block(board,0,-1.132,.252,6.71,.061,.024,wood,PAINT)
 for(let i=0;i<18;i++){
    let x=rn(-3.04,2.83)
    rod(board,[x,-1.135,.175],[x+rn(.034,.128),-1.135,.196],.011,choose([cream,0xffafa6,0xa1dac2,0xffeabe]),FABRIC,.01,6)
 }
 block(board,1.97,-1.098,.187,.237,.077,.094,0xbd6244,FABRIC,.02)
 block(board,1.97,-1.057,.187,.243,.039,.096,0x482b37,PAINT)
 block(board,0,1.524,-.018,5.12,.497,.083,0x7e5440,PAINT,.021)
 tag(board,0,1.524,.028,4.99,.424,'banner',campusSign)
 clockProp(g,2.892,3.33,-5.296,.352)
 tag(g,2.924,2.082,-5.433,.805,1.049,'schedule',examCard)
 tag(g,-4.944,2.106,-5.425,.684,.889,'calendar',wallCalendar)
 tag(g,-5.534,2.16,-3.93,.846,1.145,'schoolswim',memoryArt).rotation.y=PI/2
 // Spare door and peephole
 const door=group(g,4.041,0,-5.33)
 block(door,0,1.561,0,1.263,3.11,.14,0x29535a,PAINT,.014)
 block(door,0,1.539,.079,1.079,3.051,.082,0x518c83,PAINT,.029)
 block(door,0,2.057,.121,.894,1.296,.065,0x153c45,PAINT,.014)
 block(door,0,2.057,.159,.823,1.21,.012,0x78bcc3,LAMP)
 for(let i of [-1,0,1])block(door,.208*i,2.05,.176,.028,1.239,.042,green,PAINT)
 for(let y of [1.88,2.258])block(door,0,y,.177,.865,.025,.045,green,PAINT)
 orb(door,-.401,1.126,.219,.067,.067,.059,brass,CHROME)
 block(door,0,3.396,.085,.882,.299,.148,bluegray,PAINT,.064)
 tag(door,0,3.386,.167,.826,.236,'schoolExit',exitPrint,1.)
 block(door,0,.751,.124,.858,.554,.048,green,PAINT)
 for(let j=0;j<9;j++)block(door,0,.537+.051*j,.164,.791,.042,.036,0x4b887f,PAINT).rotation.x=.4
 // Windows, the light they cast, and the continuation of the outside corridor
 block(g,5.279,.392,.777,.286,1.038,12.765,enamel,STUCCO)
 block(g,5.274,.916,.77,.441,.11,12.912,0xffefba,PAINT,.014)
 block(g,5.308,4.323,.77,.41,.455,12.949,plaster,STUCCO)
 for(let i=0;i<5;i++){
   let z=6.997-i*3.09
   block(g,5.328,2.24,z,.407,4.805,.343,plaster,STUCCO)
   block(g,5.238,2.526,z,.246,3.248,.418,green,PAINT)
   if(i===4)continue
   block(g,5.241,3.429,z-1.545,.139,.09,3.061,green,PAINT)
   block(g,5.239,1.018,z-1.545,.148,.065,3.071,green,PAINT)
   block(g,5.238,2.516,z-1.545,.089,3.043,.073,green,PAINT)
   for(let j of [-.768,-2.287]){
    block(g,5.239,3.788,z+j,.066,.717,.041,green,PAINT)
    glass(g,5.297,3.757,z+j,1.496,.64,-PI/2)
   }
   rod(g,[4.97,4.049,z],[4.97,4.049,z-3.09],.019,brass,PAINT)
   const h=group(g,0,4.049-5.713,0)
   drape(h,4.91,z-.61,1.052,3.63,-PI/2,1.37+i*.76)
   drape(h,4.91,z-2.67,.764,3.094,-PI/2,.14+i)
 }
 block(g,6.756,-.317,.642,3.292,.421,16.211,porcelain,DECK)
 handrail(g,[8.183,-.097,-7.463],[8.183,-.097,8.58],1.31,10,green,PAINT,4)
 for(let j=0;j<4;j++)block(g,0,4.317,-4.54+j*3.117,11.76,.376,.364,0xf8ecd6,STUCCO)
 for(let j=0;j<3;j++)for(let x of [-3.471,1.717]){
    let z=-3.389+j*3.196
    for(let s of [-.773,.773])rod(g,[x+s,3.902,z],[x+s,4.628,z],.011,0x58625a,PAINT)
    block(g,x,3.907,z,2.122,.09,.268,0x85958a,PAINT,.029)
    for(let s of [-.069,.069])rod(g,[x-.994,3.849,z+s],[x+.994,3.849,z+s],.032,0xfffbd1,LAMP,.032,10)
 }
 ventilator(g,-1.047,-1.896);ventilator(g,-1.047,2.181)
 // Teacher's platform and a notebook
 block(g,-1.07,.071,-4.327,6.808,.187,2.02,0xa46337,PAINT,.018)
 block(g,-1.07,.159,-4.327,6.838,.052,2.035,0xd49559,PAINT)
 block(g,-1.328,.646,-3.926,1.991,.965,.79,0xa0633b,STUCCO,.026)
 block(g,-1.328,1.127,-3.926,2.144,.09,.887,0xe3a767,WOOD,.023)
 for(let i=0;i<6;i++){
   block(g,-1.911,1.212+i*.053,-3.918,.401,.049,.476,choose([0xe17c55,0x559caf,0xf8ce69,cream]),PAINT,.006).rotation.y=rn(-.045,.227)
 }
 // Straight rows break apart as they approach the missing wall.
 for(let k=0;k<4;k++)for(let j=0;j<3;j++){
   if(k===2&&j===2)continue
   const x=-4.28+j*1.674+rn(-.091,.136),z=-1.949+k*1.799+rn(-.091,.116)
   const m=desk(g,x,z,rn(-.05,.071))
   if(random()<.67)studyBook(m,rn(-.282,.183),rn(-.067,.067),.831,rn(-.232,.217))
   chair(g,x+rn(-.151,.101),z+rn(.437,.817),rn(-.259,.322))
 }
 const set=group(g,1.133,0,1.256,-.356)
 desk(set,0,0,.0,true,true)
 makeTV(set)
 chair(set,.863,.332,.77)
 floatingBalloon(props,1.72,.811,1.994)
 for(let i=0;i<4;i++){
   const p=group(props,3.426+(i%2)*.056,0,-1.968+i*1.837,.13)
   if(i===1||i===3){
     let levitate=group(p)
     if(i===1){desk(levitate,0,0,0,true);studyBook(levitate)}
     else chair(levitate,0,0,.47)
     batch(levitate,true)
     stepFns.push(t=>{
       if(!interior)return
       levitate.position.y=(i===1?1.41:.93)+.181*sin(.51*t+i*.261)
       levitate.rotation.set(.278*sin(.344*t)-.179,.133*t+i,.068+.245*cos(.443*t+i))
     })
   }else{
     desk(g,3.59,-1.999+i*1.803,-.082)
     chair(g,3.53,-1.349+i*1.817,-.1)
   }
 }
 for(let i=0;i<18;i++){
   const page=group(props)
   let w=.281*rn(.76,1.11),x=rn(-3.27,4.287),y=rn(.387,3.339),z=rn(-3.27,3.56)
   const paperGeo=surface(8,6,(s,v)=>[(s-.5)*w,sin(s*4.8+v)*w*.123,(v-.5)*w*1.36])
   solid(page,paperGeo,i%3?0xfff4cd:0xc8eddc,RULED)
   stepFns.push(t=>{
    if(!interior)return
    const d=t*.266+i*1.87
    page.position.set(x+.63*sin(d),y+.266*sin(d*1.59),z+.51*cos(d))
    page.rotation.set(.387*sin(d*1.46),d*.92,.532*cos(d+i)+.43)
   })
 }
 for(let i=0;i<5;i++){
   cluster(g,4.896,.044,-3.87+2.12*i,.294,.849,.51,52)
   trailing(g,4.928,4.12,-4.27+i*2.016,rn(1.,2.6),1.05,-PI/2,true)
 }
 cluster(g,-3.722,.187,-4.417,.65,.49,.70,87)
 cluster(g,2.707,.042,-4.867,.727,.494,.842,72)
 for(let i=0;i<6;i++)trailing(g,-4.387+.173*i,4.126,-5.212,rn(.895,2.63),.97,.04)
 for(let i=0;i<5;i++){
   const boat=paperFold(props,.31+.043*i,i===4)
   let x=.258-.537*i,z=3.733-.536*i
   stepFns.push(t=>{
    boat.position.set(x+sin(t*.431+i)*.261,.014+.009*cos(t*.88+i),z+.117*sin(t*.78+i*.51))
    boat.rotation.set(.061*sin(t*1.41+i),.517*i+.162*sin(t*.23+i),.061*sin(1.44*t+.9*i))
   })
 }
 lightsInAir(study,true);classAlbum()
 batch(classSet)
}
const recordPool=pass(`
 void main(){
   float aspect=viewport.x/viewport.y;
   vec2 p=(V-.5)*vec2(min(1.,1.778/aspect),min(1.,aspect/1.778))+.5;
   gl_FragColor=vec4(texture2D(rawLayer,p).rgb,1.);
 }
`)
function setInterior(value){
 if(value===interior)return
 if(value){
   classroom()
   if(frame>0&&!poolCapture){
     showPass(recordPool,lectureScreen)
     poolCapture=true
   }
 }
 interior=value
 onlineRoom.value=value?1:0
 study.visible=value
 for(let g of [world,hero,buoyant,stillLife,foliage,shutters,dustGroup,...shoal])g.visible=!value
 water.scale.set(value?1.66:1,1,value?1.22:1)
 water.position.set(value?1.4:.295,0,value?1.2:-6.955)
 for(let v of disturbances)v.z=-20
 shadowsDirty=true
}
