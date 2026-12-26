// A sarasa veiltail lofted from independent dorsal, ventral and lateral profiles.
// The fins use pairs of spline rails. Their rippling rays and scalloped edges are
// part of the actual surface, visible both from underneath and from the side.
function profile(points,u){
  let q=clamp(u)*(points.length-1),i=min(points.length-2,floor(q)),t=q-i
  let a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[min(points.length-1,i+2)]
  return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)
}
function buildRyukin(detail=1){
 let parts=[[],[]]
 function add(geo,k,side=1,x=0,y=0,z=0){
   const att=geo.attributes.position,slots=new Float32Array(att.count*2)
   for(let i=0;i<att.count;i++){slots[i*2]=k;slots[i*2+1]=side}
   geo.setAttribute('part',new T.BufferAttribute(slots,2));geo.translate(x,y,z)
   geo.clearGroups();parts[k>=10?1:0].push(geo)
   return geo
 }
 const top=[-.006,.196,.351,.503,.611,.648,.637,.588,.511,.427,.341,.242,.177,.16,.155]
 const bottom=[-.065,-.221,-.342,-.413,-.463,-.495,-.49,-.427,-.354,-.264,-.185,-.098,-.04,.007,.014]
 const width=[.036,.205,.279,.342,.399,.421,.413,.367,.302,.25,.186,.125,.084,.057,.043]
 let surfaceBody=surface(detail?72:22,detail?56:14,(u,v)=>{
   let a=v*TAU, s=cos(a),h=sin(a)
   const d=profile(top,u),b=profile(bottom,u),w=profile(width,u)
   let x=1.075-2.17*u
   let y=(d+b)*.5+h*(d-b)*.5
   let z=w*s*(1.-.11*h)
   return [x,y,z]
 })
 // Recompute the normals analytically at the periodic seam.
 let norm=surfaceBody.attributes.normal
 for(let i=0;i<norm.count;i++)norm.setXYZ(i,-norm.getX(i),-norm.getY(i),-norm.getZ(i))
 add(surfaceBody,0)
 function pearl(k,side,x,y,z,a,b,c,angle=0){
   let geo=new T.SphereGeometry(1,detail?24:9,detail?16:6)
   geo.scale(a,b,c);geo.rotateY(angle)
   add(geo,k,side,x,y,z)
 }
 function stroke(k,side,path,r,n=14){
   let curve=new T.CatmullRomCurve3(path.map(p=>vec(...p)))
   add(new T.TubeGeometry(curve,detail?n:5,r,detail?7:4),k,side)
 }
 for(let d of [-1,1]){
   // A dark rim, golden limbus, curved pupil and two hard catchlights per eye.
   const x=.753,y=.081,z=.244
   let ball=(k,a,b,r,A,B,C)=>pearl(k,d,x+.33*r+a,y+b,(z+r-.34*a)*d,A,B,C,d*.335)
   if(detail){
     ball(1,0,0,.001,.113,.119,.054)
     ball(2,0,0,.024,.106,.109,.046)
     ball(3,.002,0,.031,.098,.1,.046)
   }
   ball(4,.014,.007,.045,.074,.079,.049)
   ball(5,.038,.043,.084,.024,.022,.012)
   if(detail){
     ball(5,-.029,-.023,.083,.008,.008,.005)
     ball(6,.027,-.034,.085,.027,.01,.003)
     pearl(1,d,.904,.097,d*.176,.026,.015,.013)
     let gill=[[.527,-.289,.257*d],[.443,-.202,.344*d],[.392,-.106,.379*d],[.402,.009,.383*d],[.458,.129,.37*d],[.532,.205,.341*d]]
     stroke(7,d,gill,.0071,21)
     stroke(8,d,gill.map(([x,y,z])=>[x-.018,y-.003,z]),.0096,21)
     stroke(7,d,[[1.081,-.048,0],[1.048,-.062,d*.064],[1.003,-.061,d*.131],[.941,-.037,.17*d]],.0087)
   }
 }
 pearl(9,1,1.046,-.028,0,.053,.033,.082)
 pearl(9,1,1.03,-.086,0,.052,.027,.086)
 const fin=(k,side,n,m,fn)=>add(surface(detail?n:max(6,floor(n*.36)),detail?m:max(4,floor(m*.33)),fn),k,side)
 // Two long forked caudal lobes, separated in depth like a pair of silk fans
 for(let d of [-1,1]){
  fin(10,d,48,52,(s,v)=>{
    const r=2*v-1,lobe=abs(r)
    let fan=sin(s*PI*.5)
    let length=1.034+.811*pow(lobe,1.68)+.071*sin(v*PI*5+.5)+.033*cos(v*PI*18)+.027*cos(v*PI*42)
    let X=-.932-.09*abs(r)-s*length
    let Y=.081+r*.083+fan*(r*(.642+.337*lobe)+.183*sin(s*4.55+.75)-.125*s)+.161*sin(PI*s)*(r+.49)
    Y+=s*s*(.054*sin(7.45*v+1.37)+.017*sin(59*v))
    let Z=(.018+fan*(.206+.25*pow(lobe,1.75))+.056*sin(PI*4*v+.8)*s)*d
    Z+=d*.029*sin(PI*36.*v)*s
    if(d<0){X+=s*.171;Y+=s*(.173+.048*r)}
    return [X,Y,Z]
  })
  // Pectoral
  fin(11,d,27,36,(s,v)=>{
    const q=sin(v*PI)
    let reach=.511+.247*sin(v*3.04)+.016*sin(51*v)
    return [.382-.172*v-s*reach,-.071-.122*v-s*(.637-.52*v+.095*q)+.086*sin(PI*s),d*(.242+.179*s+.346*sin(s*2.14)*(.83+.16*q)+.016*sin(v*42)*s)]
  })
  // Pelvic fins
  fin(12,d,21,18,(s,v)=>[-.066-.16*v-s*(.53+.21*v+.026*sin(v*33)),-.309+.064*v-s*(.441-.269*v+.087*sin(PI*v))+.039*sin(5*s),d*(.138+s*(.211+.038*sin(15*v)))])
 }
 // Banner-like dorsal
 fin(13,1,29,43,(s,v)=>{
   const y=profile(top,.27+v*.531)-.071
   return [.499-v*1.174-s*(.295+.183*v)+.016*sin(90*v)*s,y+s*(.417-.248*v+.074*sin(6.*v)+.016*sin(94*v)),.038*sin(v*6.28)*s+.019*s*sin(v*TAU*17)]
 })
 fin(14,1,16,20,(s,v)=>[-.487-.192*v-s*(.5+.038*v),-.062+.104*v-s*(.338-.198*v),.03*sin(v*9.13)*s])
 return parts.map(a=>mergeGeometries(a,false))
}
const fishVS=`
 attribute vec2 part;
 uniform float offset,tempo,pulse;
 varying vec2 tex;varying vec3 P,N,raw;varying float k;
 vec3 curve(vec3 p,float wave){
   float flex=1.-smoothstep(-2.88,.64,p.x);
   float tail=max(.18-p.x,0.);
   float bow=sin(wave*1.54+1.85*p.x);
   p.z+=bow*(.034+tail*.195)*(.39+.69*flex);
   p.y+=.032*sin(2.05*p.x+wave*.77)*tail;
   p.x+=tail*flex*.042*(1.+cos(3.08*wave+3.16*p.x));
   return p;
 }
 void main(){
   vec3 q=position;
   k=part.x;tex=uv;raw=q;
   float side=part.y;
   float time=t*tempo+offset+pulse*.72;
   if(k==10.){
     q.z+=.104*sin(2.14*time-uv.x*4.7+uv.y*5.221+side)*uv.x;
     q.y+=uv.x*uv.x*(.147*sin(time*1.183+uv.y*3.14159+side)-.158*cos(2.53*time-uv.x*3.71+uv.y*4.58));
     q.x+=.077*uv.x*sin(2.448*time+uv.y*5.65);
   }
   if(k==11.||k==12.){
     float fin=sin(2.58*time-uv.x*2.29+side*.39);
     q.z+=side*fin*uv.x*.188;q.y+=uv.x*.152*cos(2.58*time-uv.x*1.72);
     q.x+=.15*fin*uv.x;
   }
   if(k==13.||k==14.)q.z+=uv.x*.083*cos(time*2.1-2.63*uv.y);
   if(k==9.)q.y+=sign(q.y+.056)*.011*(sin(3.2*time)+.4+pulse);
   q=curve(q,time);
   vec3 n=normal;
   n.x-=n.z*cos(time*1.54+q.x*1.85)*.157;
   vec4 pos=modelMatrix*vec4(q,1.);
   P=pos.xyz;N=normalize(mat3(modelMatrix)*n);
   gl_Position=projectionMatrix*viewMatrix*pos;
 }
`
const fishFS=`
 uniform float variant,offset,pulse;
 varying vec2 tex;varying vec3 P,N,raw;varying float k;
 vec3 ivory=vec3(1.,.966,.866);
 vec3 scarlet=vec3(1.,.198,.058);
 vec3 honey=vec3(1.,.641,.114);
 vec3 crimson=vec3(.857,.071,.071);
 float gem(vec3 p){
   vec2 coord=vec2(p.x*1.07,p.y*.91+.12*p.z);
   vec4 n=texture2D(noiseTex,coord*.449+offset*.12);
   coord+=.254*(n.ra-.5)+.044*(texture2D(noiseTex,coord*2.7).ra-.5);
   float spotD=length((coord-vec2(.65,.362))*vec2(1.29,1.23))-.462;
   spotD=min(spotD,length((coord-vec2(-.232,.311))*vec2(.93,1.12))-.373);
   spotD=min(spotD,length((coord-vec2(-.776,.073))*vec2(.85,1.14))-.245);
   spotD=min(spotD,length((coord-vec2(.067,-.12))*vec2(1.4,1.))-.169);
   return 1.-smoothstep(-.021,.018,spotD);
 }
 void main(){
   vec3 normalView=normalize(N);
   vec3 eye=normalize(cameraPosition-P);
   float fres=1.-abs(dot(normalView,eye));
   float nl=dot(normalView,normalize(vec3(.51,.85,.26)));
   float ramp=.33*smoothstep(-.64,.96,nl)+.29*smoothstep(.026,.119,nl)+.36*smoothstep(.421,.662,nl);
   vec3 env=phase();
   vec3 col;float alpha=1.;
   if(k<.5){
     float red=gem(raw);
     if(variant>.5)red=variant<1.5?.986:0.;
     vec3 flesh=mix(vec3(.878,.105,.097),vec3(1.,.42,.063),.7*ramp+.37*sat((raw.y+.26)*1.6));
     vec3 cream=mix(vec3(.549,.563,.715),vec3(1.006,.986,.902),ramp);
     cream+=vec3(.132,.032,.014)*(1.-ramp);
     col=mix(cream,flesh,red);
     col+=vec3(.027,.072,.1)*max(-normalView.y,0.)*(1.-.53*red);
     float fleck=sat(1.-smoothstep(.25,.47,raw.x));
     vec2 st=vec2(raw.x-raw.y*.077,raw.y+.053*raw.x)*vec2(9.96,11.87);
     st.x+=.5*mod(floor(st.y),2.);
     vec2 cell=fract(st)-.5;float h=h21(floor(st));
     float radius=length(vec2(cell.x-.36,cell.y*.96));
     float filterScale=1.-smoothstep(.29,1.,fwidth(st.y));
     float band=(1.-smoothstep(.02,.123,abs(radius-.59)))*step(cell.x,.12);
     col*=1.-.106*band*fleck*filterScale;
     col+=vec3(1.,.82,.61)*fleck*(.121+.112*red)*filterScale*smoothstep(.43,.94,h)*(1.-smoothstep(.02,.48,radius));
     float twinkle=pow(max(0.,sin(h*310.+1.47*t)),16.);
     col+=vec3(.97,.83,.51)*fleck*twinkle*step(.718,h)*filterScale*(1.-smoothstep(.013,.239,length(cell)));
     col+=vec3(1.,.66,.39)*pow(sat(fres),3.31)*(.268+.44*ramp);
     float spec=pow(max(0.,dot(reflect(-eye,normalView),normalize(vec3(.4,.75,.553)))),64.);
     col+=vec3(1.,.91,.74)*smoothstep(.195,.79,spec)*.31;
     col*=byTime(vec3(1.08,1.,1.),vec3(1.139,.932,.921),vec3(1.003,.856,1.04));
     col*=mix(vec3(.846,.824,.959),vec3(1.),ramp);
     col+=vec3(.049,.073,.137)*abs(normalView.y-.66)*phase().z;
   }else if(k<9.5){
     if(k==1.)col=vec3(.49,.109,.091);
     else if(k==2.)col=vec3(.171,.037,.05);
     else if(k==3.)col=mix(honey,ivory,.46+.39*normalView.y);
     else if(k==4.)col=mix(vec3(.015,.013,.052),vec3(.141,.076,.1),(1.-smoothstep(-.66,-.17,normalView.y)));
     else if(k==5.)col=vec3(1.67,1.61,1.45);
     else if(k==6.)col=vec3(.737,.299,.13);
     else if(k==7.)col=vec3(.619,.242,.135);
     else if(k==8.)col=vec3(1.,.762,.413);
     else col=vec3(.984,.422,.292);
   }else{
     float rayCount=k==10.?39.:k==13.?23.:16.;
     float s=tex.x,v=tex.y;
     float rib=v*rayCount+.14*sin(s*5.+v*9.);
     float finRay=pow(.5+.5*cos(rib*TAU),6.)*(1.-smoothstep(.35,1.,fwidth(rib)));
     float spine=pow(.5+.5*cos(rib*TAU*.5),4.);
     float roll=sin(10.*v+4.*s+t*.78);
     float fade=smoothstep(.29,.957,s+.135*roll+.104*sin(v*25.));
     float border=min(v,1.-v);
     float edge=1.-smoothstep(.004,.027,border);
     float tip=1.-smoothstep(.002,.029,1.-s);
     float redEdge=1.-smoothstep(.029,.189,border);
     vec3 membrane=mix(crimson,vec3(1.,.554,.11),sat((1.-s)*.67+.311*roll+.34*spine));
     if(k==10.)membrane=mix(membrane,vec3(1.,.773,.456),.55*smoothstep(.21,.394,border));
     col=mix(membrane,ivory,.91*fade*(1.-redEdge*.67));
     col=mix(col,scarlet,.42*redEdge);
     if(variant>1.5)col=mix(col,ivory,.858);
     col+=vec3(.244,.252,.225)*finRay+vec3(.263,.206,.119)*(edge+tip*.78);
     col+=vec3(.052,.039,.004)*spine;
     col+=max(0.,roll)*.103;
     col*=byTime(vec3(1.045,1.,1.),vec3(1.144,.9,.897),vec3(1.198,.865,1.065));
     alpha=sat(.94-.47*s+.149*finRay+.235*edge+.095*spine);
   }
   col+=vec3(.24,.152,.066)*pulse;
   gl_FragColor=vec4(mix(col,haze(col,P),.312),alpha);
 }
`
let hero,shoal=[],fishTouch=-100
function fishSchool(){
 const templates=[buildRyukin(1),buildRyukin(0)]
 function spawn(major,size,variant,id){
   const pivot=group(scene),shape=templates[major?0:1]
   const slots={offset:unit(id),tempo:unit(major?.89:rn(1.19,1.9)),pulse:unit(0),variant:unit(variant)}
   for(let i=0;i<2;i++){
     let mat=material(fishVS,fishFS,slots,{side:T.DoubleSide,transparent:!!i,depthWrite:!i,forceSinglePass:true})
     let part=mesh(pivot,shape[i],mat,0,0,0,!i)
     part.renderOrder=i?5:0
     part.frustumCulled=false
   }
   pivot.scale.setScalar(size)
   pivot.userData.fins=slots
   return pivot
 }
 hero=spawn(true,1.342,0,.15)
 stepFns.push(t=>{
   const age=t-fishTouch
   const contact=age>=0?ease(0,1.26,age)*(1-ease(2.3,7.,age)):0
   const beat=age>=0?max(0,sin(age*2.031))*exp(-age*.69):0
   hero.userData.fins.pulse.value=beat
   hero.position.set(.013+.374*sin(t*.164-.193)+.104*sin(t*.311),5.519+.204*sin(t*.316+.32)-.96*contact,-3.543-1.024*sin(t*.197)+1.12*contact)
   hero.rotation.set(.112*cos(.41*t)-.147-.153*contact,-.292+.171*sin(t*.226-.21)-.61*contact,.058+.065*cos(t*.324+.41)-.137*contact+.11*beat,'YXZ')
 })
 const list=[
  [-2.71,2.471,-3.22,.287,0,1],[3.396,4.514,-4.716,.237,1,1],[3.71,3.031,-7.6,.235,2,1],
  [-3.54,2.25,-6.28,.231,1,-1],[1.633,3.386,-8.57,.188,0,-1],[3.442,1.054,-.743,.178,1,-1],
  [-1.426,.707,.34,.196,1,1],[-2.372,.445,-.697,.119,2,1],[-2.912,3.865,-7.8,.17,2,1],
  [-.616,2.14,-12.069,.152,1,-1],[.463,2.419,-12.541,.125,0,-1],[.116,1.952,-13.27,.095,1,-1]
 ]
 list.forEach(([x,y,z,scale,pattern,d],i)=>{
   let f=spawn(false,scale,pattern,(i+2)*.671)
   shoal.push(f)
   let speed=rn(.29,.498),phase=rn(.5,4.)
   stepFns.push(t=>{
    let a=t*speed+phase
    f.position.set(x+.68*sin(a*.727)+.193*sin(.29*a+.43),y+.183*sin(a*1.41),z+.336*cos(.59*a))
    f.rotation.set(.19*cos(a*.79),d===1?-.29+.363*sin(a*.904):PI+.237*sin(a*.816),.166*sin(a), 'YXZ')
   })
 })
}
