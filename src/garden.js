// Summer planted itself in the vacant building.
const foliage=group(),shutters=group(),keepsakes=group()
const greens=[0x159c75,0x229d63,0x56af48,0x93c731,0x5fb626,0x56ab47,0x257c4c]
function blade(g,X,Y,Z,d,len,width,color,fold=.24,curve=.21,garden=true,lean=0){
 let v=vec(...d).normalize()
 let right=vec(0,0,1).cross(v).normalize()
 if(abs(v.z)>.91)right.set(v.y+.51,v.x+.128,0).normalize()
 right.applyAxisAngle(v,lean)
 let norm=vec().crossVectors(v,right).normalize()
 const geo=surface(2,garden?5:3,(a,f)=>{
   let s=a*2-1
   let shape=garden?pow(max(sin(PI*pow(f,.716)),0),.721)*(.82+.18*sin(PI*f*3)):pow(max(sin(PI*f),0),.6)
   let p=v.clone().multiplyScalar(len*f)
     .addScaledVector(right,s*width*shape)
     .addScaledVector(norm,width*fold*abs(s)*shape+.045*len*sin(f*PI))
   p.y-=len*curve*f*f
   if(garden&&f<.21)p.y+=.43*width*abs(s)*sin(f*PI*1.8)
   return p.toArray()
 })
 return solid(g,geo,color,LEAF,X,Y,Z)
}
function ipomoea(g,x,y,z,r,color,ry=0){
 const o=group(g,x,y,z,ry);o.rotation.x=rn(-.46,.16);o.rotation.z=rn(-1,1)
 const bloom=surface(20,5,(a,f)=>{
    const theta=a*TAU,lobe=.915+.085*sin(5*theta)
    const w=r*(.144+.198*f+.658*f*f*f)*lobe
    return [w*cos(theta),w*sin(theta),r*(.827*f+.116*sin(5*theta)*f*f)]
 })
 solid(o,bloom,color,FLORA)
 for(let j=0;j<5;j++){
   let a=j*TAU/5+.342
   let lobe=surface(1,3,(u,t)=>[r*(.16+.59*t)*cos(a+(u-.5)*(.18-.109*t)),r*(.16+.59*t)*sin(a+(u-.5)*(.18-.109*t)),r*(.52+.415*t)])
   solid(o,lobe,0xffebff,FLORA)
 }
 orb(o,0,0,.442*r,.258*r,.248*r,.217*r,cream,FLORA,8)
 orb(o,0,0,.651*r,.082*r,.088*r,.056*r,0xffb548,FLORA,7)
}
function trailing(g,x,y,z,length,scale=1,swivel=0,flowers=true){
 const v=group(g,x,y,z,swivel)
 let freq=rn(.77,1.88),phase=rn(-.5,2.96),a=rn(.02,.19),b=rn(.084,.171)
 const vine=t=>[a*sin(5*t*freq+phase)+.18*t*sin(phase*2),-t*length,b*cos(t*8.61+phase)+t*.123]
 const points=Array.from({length:11},(_,i)=>vine(i/10))
 line(v,points,.008*scale,0x558b49,FLAT,13,4)
 const n=floor(length*9.54/scale)
 for(let j=0;j<n;j++){
  let t=(j+rn(0,.71))/n,p=vine(t),l=rn(.132,.263)*scale*(1.-.4*t*t),side=j%2?1:-1
  blade(v,...p,[side*rn(.39,1.18),rn(-1.22,.15),rn(.133,1.1)],l,l*rn(.337,.611),choose(greens),.43,rn(.06,.33),true,rn(-.885,.885))
  if(flowers&&random()<.106&&j>0)ipomoea(v,p[0]+.036*side,p[1],p[2]+.06,l*.535,choose([0x5680ff,0x7e88f9,0xbc8bdc,0x7785f3]),side*.376)
 }
 return v
}
function cluster(g,x,y,z,w,d,h,count,floral=true){
 const o=group(g,x,y,z)
 for(let i=0;i<count;i++){
   let a=rn(0,TAU),r=rn(0,1),x=cos(a)*w*r,z=sin(a)*d*r,b=rn(-1,1),l=rn(.47,1.18)*h*(1.-r*.4)
   let tip=[cos(a)*.56+b,.84-r*.5,sin(a)*.68]
   let k=choose(greens),s=rn(.05,.256)
   blade(o,x,0,z,tip,l,l*s,k,.38,rn(.036,.48),false,rn(-1.41,1.47))
   if(i%3===0)blade(o,x,0,z,[-b,.86+r*.3,sin(a)],l*.83,l*.056,0xb2cf37,.33,.16,false,.6)
 }
 if(floral)for(let i=0;i<count*.16;i++){
   const x=rn(-w,w),z=rn(-d,d),l=h*rn(.56,1.06),size=rn(.041,.083)
   rod(o,[x,0,z],[x+.041,l,z],.005,0x448a53,FLAT,.003,4)
   const a=group(o,x+.041,l,z,rn(-.87,1.02))
   a.rotation.x=rn(-1.36,-.31);a.rotation.z=rn(0,PI)
   let pigment=choose([0xffffe1,0xfffff3,0xfff2c1,0xffc23d])
   for(let j=0;j<7;j++){
    let angle=j*TAU/7
    let petal=surface(2,3,(u,t)=>[size*(u-.5)*.567*sin(2.9*t),size*t,size*(.181*sin(t*4.12)-.214*t)])
    let m=solid(a,petal,pigment,FLORA)
    m.rotation.z=angle
   }
   orb(a,0,0,.005,size*.243,size*.243,size*.123,0xffaf18,FLORA,6)
 }
}
function bush(g,x,y,z,r,tint=0x6e96ff){
 const o=group(g,x,y,z)
 cluster(o,0,0,0,r,r,.755*r,36,false)
 for(let i=0;i<39;i++){
  let b=i/39*1.63,a=i*2.39996
  let p=vec(cos(a)*sin(b),cos(b),sin(a)*sin(b)),q=p.clone().multiplyScalar(r*.51)
  q.y+=r*.52
  let f=group(o,q.x,q.y,q.z)
  f.quaternion.setFromUnitVectors(vec(0,0,1),p)
  let color=choose([tint,0x8ba9ff,0xbbcdfc,0xd4cefc,0x768fdc])
  for(let j=0;j<4;j++){
    let petal=surface(2,2,(u,v)=>[r*.188*(u-.5)*sin(2.385*v),r*.207*v,-r*.061*v+abs(u-.5)*.036])
    let m=solid(f,petal,color,FLORA);m.rotation.z=j*PI/2
  }
 }
}
const curtain=material(`
 varying vec2 tex;varying vec3 P; varying float crease;
 uniform float phaseOffset;
 void main(){
  tex=uv;
  float s=uv.x,v=1.-uv.y;
  vec3 p=position;
  float a=phaseOffset+s*3.417;
  float wave=sin(t*.91+a-3.74*v)*.52+.48*cos(t*1.52+a*.62-5.177*v);
  float fold=s*TAU*5.66+sin(s*17.)*.62-.573*v+.71*wave;
  float flutes=sin(fold)*.105+sin(fold*2.16+.8)*.024;
  p.z+=flutes*(1.+.64*v)+v*(.52+.37*wave)+sin(v*PI)*(.33+.291*cos(t*1.4+a-2.*v));
  p.y+=.083*sin(fold)*v*v+.215*v*v*(.62+.51*wave)+.061*v*s;
  p.x+=(.43*wave-.134)*v+.17*sin(s*PI)*v;
  crease=.6*sin(fold-.6)+.25*sin(fold*2.+.55);
  vec4 world=modelMatrix*vec4(p,1.);
  P=world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
 }
`,`
 varying vec2 tex;varying vec3 P;varying float crease;
 void main(){
   vec3 normal=normalize(cross(dFdx(P),dFdy(P)));
   float nd=abs(dot(normal,sun));
   float light=.51+.26*crease+.248*nd;
   vec3 base=byTime(vec3(.89,1.,1.026),vec3(1.14,.831,.744),vec3(.405,.687,.979));
   vec3 shade=byTime(vec3(.467,.692,.959),vec3(.729,.485,.68),vec3(.083,.24,.6));
   float hem=1.-smoothstep(.005,.006,abs(tex.y-.057));
   hem+=.5*(1.-smoothstep(.001,.002,abs(tex.y-.071)));
   float strong=1.-smoothstep(.007,.021,min(min(tex.x,1.-tex.x),min(tex.y,1.-tex.y)));
   float weft=texture2D(noiseTex,vec2(tex.x*9.,tex.y*1.4)).r;
   vec3 c=mix(shade,base,light+.161)+.052*weft;
   c=mix(c,c*vec3(.58,.83,.964),hem);
   float see=abs(dot(normal,normalize(cameraPosition-P)));
   gl_FragColor=vec4(haze(c,P),.486+.27*strong+.144*hem+.262*(1.-see)+.066*crease);
 }
`,{phaseOffset:unit(0)},{side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true})
function drape(g,x,z,w,h,angle,phase){
 const p=group(g,x,5.713,z,angle)
 for(let j=0;j<9;j++){
   loop(p,(j/8-.5)*w,.009,0,.066,.009,cream,PAINT,TAU,10).rotation.y=PI/2
 }
 let curtainGeo=new T.PlaneGeometry(w,h,68,24)
 curtainGeo.translate(0,-h*.5-.05,0)
 const cloth=mesh(p,curtainGeo,curtain,0,0,0,false);cloth.renderOrder=2
 cloth.onBeforeRender=()=>{curtain.uniforms.phaseOffset.value=phase;curtain.uniformsNeedUpdate=true}
}
function greenhouse(){
 const g=foliage
 // Dense ivy at the margins, with a few unpaired tendrils.
 for(let s of [-1,1]){
   const x=s<0?-5.14:5.73,z=s<0?2.18:-.11
   for(let j=0;j<9;j++){
     const d=j/8
     trailing(g,x+d*1.32-.66,6.07,z+.687,1.25+1.43*abs(d-.5)+rn(-.28,.28),1.06)
   }
   for(let i=0;i<14;i++){
    const r=rn(0,1),u=rn(-.41,.41)
    const y=s<0?3.984:5.86
    let d=s<0?i<7?-1:1:i%2?1:-1
    if((s>0&&i%3===0)||(s<0&&d<0&&i%2===0)){
       trailing(g,x+d*.538+rn(-.116,.133),y,z+.723+u*.3,rn(1.637,2.879),rn(.81,1.244),d*.178)
    }
   }
   for(let i=0;i<16;i++){
     let pos=z-.55-rn(.1,15.61)
     trailing(g,x-s*.663,6.099,pos,rn(.48,2.09),rn(.86,1.22),-s*PI/2,i%4===0)
   }
   for(let j=0;j<3;j++){
    let pos=z-5.983*j
    cluster(g,x,.159,pos+.78,.686,.229,.513,64)
    cluster(g,x-s*.43,.164,pos+.18,.221,.736,.38,37)
    if(j===0||j===2){
     const flower=group(g,x+s*.63,.165,pos+.53)
     bush(flower,0,0,0,.461)
     bush(flower,-.306,.023,.119,.343)
    }
   }
 }
 // A handful of blossoms sit in the grout of the starting platform.
 cluster(g,-4.359,.176,5.056,.473,.517,.528,79)
 cluster(g,-3.816,.17,4.764,.478,.267,.326,37)
 cluster(g,1.338,.17,5.77,.607,.267,.411,38)
 bush(g,-4.273,.175,5.041,.392);bush(g,-4.524,.177,5.294,.471)
 // The breeze runs lengthwise rather than in perfect unison.
 drape(shutters,5.69,-1.89,2.21,4.493,-PI/2,1.027)
 drape(shutters,5.69,-5.399,1.129,4.956,-PI/2,2.331)
 drape(shutters,5.69,-8.38,2.315,4.508,-PI/2,5.646)
 drape(shutters,-5.12,.474,1.86,4.227,PI/2,2.623)
 drape(shutters,-5.13,-6.394,2.675,4.8,PI/2,2.995)
 // A small sprout found its way on to the roof.
 const crown=group(g,boothPos.x,3.04,boothPos.z,-.756)
 for(let i=0;i<5;i++)trailing(crown,.607+rn(-.075,.166),.055,.796-rn(0,.323),rn(.319,.82),.51,.51,i%2===0)
 cluster(crown,.63,.083,.64,.179,.217,.266,31)
}
