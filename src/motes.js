// Bubbles, dust, wake particles and sparkles. A point's world radius, not the
// screen resolution, determines its apparent diameter.
const dustGroup=group(),mistScale=unit(760),heroSnout=unit(vec())
const sparkVS=`
 attribute vec4 data;
 varying vec4 seed4;
 varying vec3 vp;
 uniform float pixelHeight;
 uniform vec3 mouth;
 uniform vec4 taps[7];
 uniform float room;
 void main(){
   float size=data.x;
   float f=data.y,w=data.w;
   float k=data.z;
   float opacity=1.;
   vec3 p=position;
   if(k==0.){
     p+=vec3(.34*sin(t*.397+f*513.),.24*sin(t*.73+w*312.),.315*cos(t*.37+f*21.));
     opacity=(.283+.713*pow(.5+.5*sin(t*1.77+f*472.),3.))*(.71+.53*phase().z);
   }else if(k==1.){
     float time=fract(f+t*(.043+.029*w));
     p.y=time*6.58;
     p.x+=.319*sin(time*7.+w*123.)+.212*sin(t*.46);
     p.z+=.45*cos(time*6.71+w*65.);
     opacity=smoothstep(.0,.031,time)*(1.-smoothstep(.79,1.,time));
   }else if(k==2.){
     float age=fract(f+t*.311);
     p=mouth+vec3(.085+.352*sin(2.678*age)+age*w*.225,.035+age*1.665,.044+.17*cos(11.*age+w*133.));
     opacity=smoothstep(0.,.089,age)*(1.-smoothstep(.51,.98,age));
     size*=.51+.58*age;
   }else if(k==3.){
     p.y+=.031*sin(t*1.771+w*123.);
     p.xz+=.085*vec2(sin(t*1.687+f*274.),cos(t*1.87+f*71.));
     opacity=pow(.5+.5*sin(t*(1.5+2.14*w)+f*224.),17.);
   }else if(k==4.){
     vec4 tap=taps[int(data.y)];
     float age=t-tap.z;
     vec2 direction=vec2(cos(position.z),sin(position.z));
     p=vec3(tap.x,.03,tap.y);
     p.y+=(position.x*age-3.97*age*age)*tap.w;
     p.xz+=direction*age*position.y;
     opacity=step(0.,age)*step(.001,p.y)*(1.-smoothstep(.19,.56,age));
   }else{
     float time=fract(t*.28+f);
     p.xz+=time*vec2(.61,.54)*sin(w*524.);
     p.y+=time*2.;
     opacity=sin(time*PI)*(.07+.93*max(spell,ring));
   }
   if(bounce>.5)opacity*=.56;
   vec4 eye=viewMatrix*vec4(p,1.);
   float projected=size*pixelHeight*projectionMatrix[1][1]/max(.15,-eye.z);
   opacity*=smoothstep(.52,1.6,-eye.z);
   float px=clamp(projected,1.46,148.);
   gl_PointSize=px;gl_Position=projectionMatrix*eye;
   seed4=vec4(f,k,opacity,w);vp=p;
 }
`
const sparkFS=`
 varying vec4 seed4;
 varying vec3 vp;
 void main(){
   if(seed4.z<.01)discard;
   float k=seed4.y;
   vec2 p=gl_PointCoord*2.-1.;
   float r=length(p);
   if(r>1.)discard;
   vec3 c=vec3(1.,.981,.828);float a=seed4.z;
   if(k==1.||k==2.){
     // Iridescent thin-film rims. A reflected window and a second, weaker glint.
     float e=sqrt(max(0.,1.-r*r));
     float b=pow(r,6.);
     float l=atan(p.y,p.x);
     vec3 interference=.54+.46*cos(12.*e+vec3(.4,2.43,4.57)+.63*l+t*.34+seed4.w*9.);
     c=mix(vec3(.587,.92,1.),vec3(1.)+.562*interference,b+.36);
     float band=(1.-smoothstep(.026,.106,abs(r-.795)))*smoothstep(.05,.72,-p.y)*.62;
     float glint=exp(-sq(length(p-vec2(.38,-.604)))*60.)+.91*exp(-sq(length(p-vec2(.677,-.4)))*186.);
     glint+=exp(-sq(length(p-vec2(-.438,.572)))*45.)*.71;
     c+=glint*.895;
     a*=min(1.,.024+.501*b+.263*band+1.54*glint)*(1.-smoothstep(.873,1.,r));
   }else if(k==3.||k==5.){
     vec2 q=abs(p);
     float ray=exp(-min(q.x,q.y)*31.)*(1.-r);
     c=byTime(vec3(2.09,1.957,1.648),vec3(2.084,1.486,.793),vec3(.964,1.864,2.628));
     a*=clamp(1.12*ray+exp(-r*r*25.)+.127*exp(-4.*r),0.,1.);
   }else if(k==4.){
     c=vec3(.96,1.73,1.993);a*=.72*smoothstep(.99,.431,r);
   }else{
     c=byTime(vec3(1.56,1.56,1.22),vec3(1.653,1.262,.86),vec3(.893,1.67,1.842));
     a*=.62*(1.-smoothstep(.09,.83,r))+.21*exp(-5.1*r);
   }
   gl_FragColor=vec4(c,a);
 }
`
function lightsInAir(g,isRoom=false){
 const data=[],positions=[]
 function add(p,r,k,f=random()){positions.push(...p);data.push(r,f,k,random())}
 for(let i=0;i<(weak?241:424);i++)add([rn(-5.6,5.6),rn(.08,6.6),rn(isRoom?-9:-16,6)],rn(.007,.031),0)
 for(let i=0;i<(isRoom?19:48);i++){
  let s=rn(.019,.088)*(i%8===0?2.13:1)
  add([rn(-4.54,4.34),0,rn(isRoom?-5:-12,5)],s,1)
 }
 if(!isRoom)for(let i=0;i<8;i++)add([0,0,0],rn(.024,.072),2,i/8)
 for(let i=0;i<142;i++)add([rn(-4.23,4.98),.052,rn(isRoom?-6:-16,4.35)],rn(.034,.138),3)
 for(let j=0;j<7;j++)for(let i=0;i<16;i++)add([rn(.53,1.9),rn(.341,1.36),i*2.4],rn(.007,.024),4,j)
 if(!isRoom)for(let i=0;i<29;i++)add([boothPos.x+rn(-.88,.88),rn(.017,.611),boothPos.z+rn(-.86,.86)],rn(.027,.094),5)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('data',new T.Float32BufferAttribute(data,4))
 const mat=material(sparkVS,sparkFS.replace('smoothstep(.99,.431,r)','(1.-smoothstep(.431,.99,r))'),{pixelHeight:mistScale,mouth:heroSnout,taps:unit(disturbances),room:unit(+isRoom)},{transparent:true,depthWrite:false})
 const air=new T.Points(geo,mat)
 air.frustumCulled=false;air.renderOrder=8;g.add(air)
}
function lanterns(){
 lightsInAir(dustGroup)
 stepFns.push(t=>{
   hero.updateMatrixWorld()
   heroSnout.value.set(1.081,-.061,.0).applyMatrix4(hero.matrixWorld)
   mistScale.value=canvas.height
 })
}
