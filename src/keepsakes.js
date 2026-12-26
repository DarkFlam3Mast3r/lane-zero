// Ordinary things, left at closing time.
const buoyant=group(), stillLife=group()
function sandals(g,x,y,z,angle=.31,summer=0xff6246){
 const pair=group(g,x,y,z,angle)
 for(let s of [-1,1]){
  let a=group(pair,s*.112,0,s*.041,s*.297)
  const shape=new T.Shape()
  shape.moveTo(.005,-.168);shape.bezierCurveTo(-.069,-.167,-.081,-.107,-.071,-.037)
  shape.bezierCurveTo(-.062,.038,-.096,.131,-.04,.155);shape.bezierCurveTo(.02,.189,.094,.158,.089,.087)
  shape.bezierCurveTo(.084,.015,.066,-.058,.073,-.099);shape.quadraticCurveTo(.072,-.169,.005,-.168)
  function foam(base,d,c){
   const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:.004,bevelSize:.004,bevelSegments:2,curveSegments:7})
   geo.rotateX(-PI/2)
   if(s===-1)geo.scale(-1,1,1)
   const m=solid(a,geo,c,PAINT,0,base,0)
   return m
  }
  foam(.004,.016,summer);foam(.02,.006,cream)
  const band=(u,v,dh=0)=>[-.079*cos(PI*u),.021+(.077+dh)*sin(PI*u),-.113+.099*v+.004*sin(u*PI)]
  solid(a,surface(12,3,band),summer,PAINT)
  for(let i=0;i<2;i++)solid(a,surface(12,1,(u,v)=>band(u,.233+.381*i+v*.147,.0023)),cream,FLAT)
 }
 return pair
}
function towel(g,x,y,z){
 let o=group(g,x,y,z,-.056)
 const path=new T.CatmullRomCurve3([vec(0,.02,-.245),vec(0,.017,-.085),vec(0,.017,.201),vec(0,.015,.343),vec(0,-.026,.411),vec(0,-.156,.413),vec(0,-.274,.404)])
 function point(u,f,raise=0){
   let p=path.getPointAt(f),s=sin(u*PI*5.2+f*.86)
   p.x=(u-.5)*.266-.029*f
   p.y+=.008+.006*s+raise*clamp(1-f*1.09);p.z+=(.012*s+raise)*ease(.43,.72,f)
   return p.toArray()
 }
 solid(o,surface(20,23,(u,v)=>point(u,v)),0xffefd1,FABRIC)
 for(let j of [.039,.104,.868,.921]){
   solid(o,surface(20,2,(u,v)=>point(u,j+.018*v,.0018)),0xd97744,FABRIC)
 }
 for(let j=0;j<15;j++){
    const a=point(j/14,1)
    rod(o,a,[a[0]+rn(-.007,.007),a[1]-rn(.013,.027),a[2]+rn(-.003,.004)],.0021,cream,FABRIC,.0015,5)
 }
 return o
}
function goggles(g,x,y,z,angle=-.209){
 const p=group(g,x,y,z,angle)
 for(let i of [-1,1]){
   let oval=group(p,i*.044,0,0,-i*.038)
   orb(oval,0,.012,0,.04,.012,.028,0xffffd9,FABRIC)
   orb(oval,0,.022,0,.036,.019,.026,0x202754,PAINT)
   orb(oval,0,.029,0,.028,.014,.022,0x0a5474,PAINT)
   line(oval,[[-.021,.036,.003],[-.012,.042,.009],[.007,.042,.012]],.002,0x89eef2,GLOW,5,4)
   block(oval,.042*i,.018,0,.018,.017,.022,0xea6338,PAINT,.004)
 }
 line(p,[[-.021,.022,0],[0,.028,0],[.022,.022,0]],.005,0xee8154,PAINT,7)
 for(let j of [-1,1])line(p,[[-.09,.014,0],[-.129,.008,-.064],[-.11,.013,-.135],[.035,.009,-.113+j*.034],[.141,.012,-.136],[.106,.011,-.016],[.087,.014,0]],.0056,0x153655,FABRIC,26,6)
 return p
}
function corks(){
 // Each section is a group of floats on one common rope with a slow swell.
 const lane=group(buoyant,3.847,.001,-7.498,.024)
 rod(lane,[0,0,-10.68],[0,0,10.487],.014,0xcdede3,FABRIC,.014,5)
 for(let i=0;i<94;i++){
   const z=-10.54+i*.224
   const c=(i<20||i>79)?(i%2?0xef4428:0xfefdde):(floor(i/4)%2?0x399cda:0xfffcee)
   rod(lane,[0,0,z-.092],[0,0,z+.092],.061,c,PAINT,.061,12)
   for(let k of [-1,1])rod(lane,[0,0,z+k*.078],[0,0,z+k*.054],.068,c,PAINT,.068,10)
 }
 let puck=group(buoyant,4.097,.002,3.322)
 buoy(puck,0,0,0,.514,.26).rotation.x=PI/2
 batch(lane);batch(puck)
 stepFns.push(t=>{
   lane.position.y=.011*sin(1.33*t)+.004
   lane.rotation.z=.046*sin(1.67*t)
   lane.position.x=3.862+.041*sin(t*.92)
   puck.position.z=3.322+.127*sin(t*.36)
   puck.position.x=4.016+.133*sin(t*.32)
   puck.position.y=.039+.034*sin(1.61*t)
   puck.rotation.set(.046*sin(1.51*t),.316+.27*sin(.37*t),.089*sin(1.763*t))
 })
}
function paperFold(g,scale=1,pattern=0){
 const geo=new T.BufferGeometry(),pos=[],norm=[],uv=[],ink=[]
 function face(A,B,C,c){
   pos.push(...A,...B,...C)
   let n=vec(...B).sub(vec(...A)).cross(vec(...C).sub(vec(...A))).normalize()
   let a=col(c)
   for(let j=0;j<3;j++){norm.push(...n.toArray());ink.push(a.r,a.g,a.b,FABRIC)}
   uv.push(0,0,.5,1,1,0)
 }
 for(let s of [-1,1]){
   const A=[-.5,.24,0],B=[.5,.24,0],C=[-.24,-.03,.112*s],D=[.24,-.03,.112*s],E=[0,.128,.147*s],F=[0,.396,0]
   const c=pattern?0xffc557:0xffeebf
   face(A,C,E,c);face(C,D,E,0xfff6e7);face(D,B,E,c);face(C,F,D,0xfff6dd)
   face(A,E,[0,.146,.151*s],0xe27d50);face(B,E,[0,.146,.151*s],0xe27d50)
 }
 for(const [key,data,num] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['ink',ink,4]])geo.setAttribute(key,new T.Float32BufferAttribute(data,num))
 let m=mesh(g,geo,mural)
 m.scale.setScalar(scale)
 return m
}
let littleBoats=[]
function toys(){
 for(let [i,[x,z,size]] of [[-1.88,3.323,.496],[-1.14,2.46,.359],[-2.46,-2.262,.403],[1.418,-7.491,.397]].entries()){
  const boat=paperFold(buoyant,size,i===1)
  littleBoats.push(boat)
  stepFns.push(t=>{
    boat.position.set(x+.199*sin(.346*t+i*3.4),.02+.018*sin(1.87*t+i),z+.125*cos(.46*t+i*1.55))
    boat.rotation.set(.079*sin(1.37*t+i),.47*sin(t*.257+i*3.94)+.72*i-.136,.076*sin(2.1*t+i*.85))
  })
 }
}
function closingTime(){
 const g=stillLife
 sandals(g,-1.193,.164,5.175,-.337)
 towel(g,-3.199,.765,5.036)
 goggles(g,-3.106,.794,5.083,-.25).scale.setScalar(1.26)
 const bench=group(g,6.132,0,-3.398,-PI/2+.021)
 for(let z of [-.19,.19])for(let x of [-.726,.726]){
   rod(bench,[x,.159,z],[x,.57,z],.027);rod(bench,[x,.155,z],[x,.191,z],.046,deep,PAINT)
 }
 for(let y of [-.19,0,.19])block(bench,0,.561,y,1.956,.064,.163,0xf4be78,PAINT,.016)
 for(let x of [-.726,.726])rod(bench,[x,.173,-.18],[x,1.069,-.216],.028)
 for(let j of [.833,1.019])block(bench,0,j,-.217,1.95,.151,.067,0xe3ab66,PAINT,.015)
 block(bench,-.336,.636,0,.416,.086,.276,0xfff9da,FABRIC,.039)
 block(bench,-.364,.692,.021,.375,.046,.253,0x538baa,FABRIC,.026)
 const bag=group(bench,.35,.59,0,.23)
 block(bag,0,.152,0,.372,.309,.293,0x254774,FABRIC,.06)
 block(bag,0,.137,.142,.307,.197,.065,0x355a8c,FABRIC,.027)
 block(bag,.074,.167,.176,.091,.041,.004,0xffefcd,FABRIC)
 for(let s of [-1,1])line(bag,[[-.127,.26,.091*s],[-.103,.39,.041*s],[.081,.402,.053*s],[.134,.246,.1*s]],.012,0xf5a65a,FABRIC,17,6)
 // Washed-out lane markers; their colours are stronger in the water.
 corks();toys()
 batch(stillLife)
}
