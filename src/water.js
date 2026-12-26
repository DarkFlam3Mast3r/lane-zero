// A small, periodic ray-density atlas. Forward-splat rays through two uneven wave trains
// to create caustic folds. RG carries the slopes, B density, A the height signal.
function rayAtlas(N=512){
 const NN=N*N, dx=new Float32Array(NN),dy=dx.slice(),h=dx.slice(),energy=dx.slice()
 const s=Float32Array.from({length:N},(_,i)=>sin(TAU*i/N))
 for(let k=0;k<37;k++){
   const a=rn(0,TAU),lambda=k<4?rn(2,5):k<23?rn(6,12):rn(12,22)
   const fx=Math.round(cos(a)*lambda),fy=Math.round(sin(a)*lambda),ph=floor(rn(0,N)),gain=pow(7/lambda,.8)
   for(let j=0,i=0;j<N;j++){
     let v=ph+j*fy
     for(let x=0;x<N;x++,i++,v+=fx){
       let q=s[(v+N/4)&(N-1)]*gain/lambda
       h[i]+=s[v&(N-1)]*gain
       dx[i]+=q*fx;dy[i]+=q*fy
     }
   }
 }
 for(let j=0;j<N;j++)for(let x=0;x<N;x++){
   let i=j*N+x,a=j*N+(x+1)%N,b=(j+1)%N*N+x,c=(j+1)%N*N+(x+1)%N
   for(let n=0;n<3;n++)for(let m=0;m<3;m++){
     let u=n/3,v=m/3
     const sample=arr=>mix(mix(arr[i],arr[a],u),mix(arr[b],arr[c],u),v)
     let X=x+u+sample(dx)*2.22,Y=j+v+sample(dy)*2.22
     let A=floor(X),B=floor(Y),C=(A+1)&(N-1),D=((B+1)&(N-1))*N
     let tx=X-A,ty=Y-B;A&=N-1;B=(B&(N-1))*N
     energy[A+B]+=(1-tx)*(1-ty);energy[C+B]+=tx*(1-ty)
     energy[A+D]+=(1-tx)*ty;energy[C+D]+=tx*ty
   }
 }
 let data=new Uint8Array(4*NN)
 for(let i=0;i<NN;i++){
   let a=i%N,b=floor(i/N)
   let blur=energy[i]*.5+.125*(energy[b*N+(a+1)%N]+energy[b*N+(a+N-1)%N]+energy[(i+N)%NN]+energy[(i+NN-N)%NN])
   data.set([clamp(.5+dx[i]*.065)*255,clamp(.5+dy[i]*.065)*255,clamp((blur-4.8)/23)*255,clamp(.5+h[i]*.054)*255],4*i)
 }
 return tiling(new T.DataTexture(data,N,N))
}
const mirrorCam=new T.PerspectiveCamera(),waterMatrix=new T.Matrix4()
const hdrType=floatOK?T.HalfFloatType:T.UnsignedByteType
const mirrorRT=new T.WebGLRenderTarget(2,2,{type:hdrType,minFilter:T.LinearFilter})
const dropCount=7,disturbances=Array.from({length:dropCount},()=>new T.Vector4(0,0,-20,0))
const waterValues={slopes:unit(rayAtlas()),lookingGlass:unit(mirrorRT.texture),mirrorView:unit(waterMatrix),taps:unit(disturbances)}
let dropCursor=0
function ripple(x,z,strength=1){disturbances[dropCursor++%dropCount].set(x,z,clock,strength)}
const waterShader=material(`
 varying vec3 P;
 uniform sampler2D slopes;
 void main(){
   P=(modelMatrix*vec4(position,1.)).xyz;
   P.y=.0165*sin(3.18*P.x+2.45*P.z+t*.898)+.0113*cos(P.x*1.95-P.z*4.52-t*1.314)+.005*sin(P.x*6.31+P.z*6.5+t*2.13);
   P.y*=mix(1.,.343,insideRoom);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`,`
 `+pearlField+`
 uniform sampler2D lookingGlass,slopes;
 uniform mat4 mirrorView;
 uniform vec4 taps[7];
 varying vec3 P;
 float thin(float x,float a){return 1.-smoothstep(a,a+.002+fwidth(x)*.91,abs(x));}
 float boxDist(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
 float flurry(vec2 p){
   vec4 m=texture2D(noiseTex,p*.492+vec2(t*.023,t*.012));
   vec2 q=p*.236+.078*(m.ga-.5);
   float a=texture2D(slopes,q+vec2(.0118,-.0244)*t).b;
   float b=texture2D(slopes,q.yx*1.31+vec2(-.023,.0134)*t+.63).b;
   return a*.66+b*.44+a*b*.68;
 }
 vec3 bottom(vec3 p,vec3 through,float shadow,vec3 eye){
    float depth=1.63;
    float along=-depth/through.y;
    vec3 ground=p+through*along;
    vec2 uv=ground.xz;
    bool wall=false;
    if(ground.x<-4.53||ground.x>5.12){
      along=((ground.x<0.?-4.53:5.12)-p.x)/through.x;ground=p+along*through;
      uv=ground.zy;wall=true;
    }
    vec2 cell=uv*6.38+vec2(.07,.11);
    vec2 fw=min(vec2(.9),fwidth(cell));
    vec2 part=fract(cell),edge=min(part,1.-part);
    vec2 cut=smoothstep(.023-fw*.6,.023+fw*.6,edge);
    float grout=mix(cut.x*cut.y,.91,smoothstep(.3,.8,max(fw.x,fw.y)));
    float seed=h21(floor(cell));
    vec3 tiles=mix(vec3(.285,.816,.892),vec3(.652,.938,.936),.22+.57*seed);
    tiles=mix(vec3(.13,.60,.75),tiles,grout);
    float lane=abs(mod(uv.x+.674,2.36)-1.18);
    float mark=1.-smoothstep(.103,.123,lane);
    mark=max(mark,thin(uv.y-1.773,.093)*(1.-step(.543,lane)));
    if(!wall)tiles=mix(tiles,vec3(.049,.316,.529),mark*(.71+.25*grout)*step(uv.y,1.91));
    if(wall)tiles*=.79;
    float scatter=flurry(ground.xz+ground.y*.64);
    float led=phase().z;
    vec3 base=tiles*byTime(vec3(.69,.943,1.),vec3(1.14,.672,.738),vec3(.109,.392,.777));
    base*=.446+.533*shadow;
    base+=scatter*byTime(vec3(.61,.96,.96),vec3(.96,.681,.486),vec3(.06,.476,.736))*(.27+.61*shadow);
    return mix(base,byTime(vec3(.012,.59,.786),vec3(.137,.341,.67),vec3(.014,.217,.474)),.177+.18*sat(along/4.));
 }
 void main(){
   vec2 p=P.xz;
   vec3 eye=normalize(cameraPosition-P);
   float farWater=smoothstep(4.,27.,distance(cameraPosition,P));
   vec4 low=texture2D(noiseTex,p*.174+vec2(t*.0152,.017*t));
   vec4 a=texture2D(slopes,p*vec2(.213,.269)+vec2(t*.0141,-t*.0199)+.048*low.ra);
   vec4 b=texture2D(slopes,p.yx*vec2(.397,.284)+vec2(t*.0245,t*.0171)-.077*low.bg);
   vec4 c=texture2D(slopes,p*vec2(.634,.925)+vec2(t*.033,-t*.0191)+a.aa*.036);
   vec2 tilt=((a.rg-.5)*.116+(b.gr-.5)*.077+(c.rg-.5)*.041+(low.rg-.5)*.086);
   float rings=0.;
   if(rain>.001){
    vec2 cell=floor(p/.623);
    float age=rainAge(cell);
    vec2 d=fract(p/.623)-centerOfRain(cell);
    float len=length(d);
    float u=len-.31*(1.-age/.318);
    float a=smoothstep(0.,.149,age)*(1.-smoothstep(.317,.356,age))*rain;
    tilt+=.064*d/(len+.007)*sin(u*51.)*a*exp(-12.*abs(u));
    rings+=a*(thin(u,.0063)+thin(u-.074,.004)*.36)*.433;
   }
   for(int i=0;i<7;i++){
     float age=t-taps[i].z;
     if(age<0.||age>5.)continue;
     vec2 dir=p-taps[i].xy;float d=length(dir);
     float u=d-age*1.35;
     float strength=taps[i].w*exp(-1.27*age)*exp(-sq(4.*u+.47));
     tilt+=dir/(d+.003)*.166*sin(35.*u)*strength;
     rings+=strength*(thin(u,.008)+thin(u+.175,.004)*.48);
   }
   vec2 q=p-phone.xz;
   q=mat2(.905,-.424,.424,.905)*q;
   float kiosk=boxDist(q,vec2(.84));
   float steps=boxDist(mat2(.905,-.426,.426,.905)*(p-vec2(-2.648,-9.13)),vec2(.97,.52));
   float sides=min(min(p.x+4.53,5.12-p.x),4.49-p.y);
   float obstacle=min(min(kiosk,sides),steps);
   float wave=obstacle+.053*sin(12.*p.x+7.*p.y+1.94*t)+.017*sin(8.*p.y-2.25*t);
   float edge=(.79*thin(wave-.021,.013)+.46*thin(wave-.097,.006))*smoothstep(.183,.58,a.a);
   tilt+=.06*sin(30.*wave-3.*t)*exp(-5.*abs(obstacle));
   tilt*=(1.-.414*farWater)*(1.-.66*insideRoom);
   vec3 n=normalize(vec3(tilt.x,1.,tilt.y));
   float fres=pow(sat(1.-dot(n,eye)),3.7);
   vec4 proj=mirrorView*vec4(P.x,0.,P.z,1.);
   vec2 reflected=proj.xy/proj.w*.5+.5;
   vec2 shake=tilt*vec2(.159,.352)*(1.-.39*farWater);
   shake.y+=.0014*sin(11.*p.y+1.76*t)+.001*sin(18.*p.x-t);
   vec2 uv=clamp(reflected+shake,.002,.998);
   vec3 reflection=texture2D(lookingGlass,uv).rgb;
   reflection=reflection*vec3(.879,.986,1.019)+vec3(-.009,.038,.048);
   float shadow=shadowAt(P,.00012);
   vec3 ray=refract(-eye,n,.748);
   vec3 under=bottom(P,ray,shadow,eye);
   if(insideRoom>.5){
      vec2 floorCoord=(p+ray.xz*.185)*2.136;
      vec2 b=abs(fract(floorCoord)-.5);
      float joint=smoothstep(.473,.501,max(b.x,b.y));
      vec3 tile=mix(vec3(.17,.378,.428),vec3(.72,.811,.737),mod(floor(floorCoord.x)+floor(floorCoord.y),2.));
      tile*=.943+h21(floor(floorCoord))*.105;
      under=(tile*(1.-.191*joint)*(.39+.61*shadow)+vec3(.16,.35,.34)*flurry(p)*(.22+.63*shadow))*byTime(vec3(.96,1.,1.1),vec3(1.23,.812,.688),vec3(.29,.469,.76));
      edge=0.;obstacle=5.;kiosk=5.;
   }
   float amount=.151+.851*fres+.104*farWater+.12*smoothstep(.07,.46,1.-eye.y);
   amount+=.179*insideRoom+.14*exp(-1.19*abs(kiosk))+.25*spell;
   vec3 color=mix(under,reflection,clamp(amount,.0,.956));
   color*=1.-.303*exp(-6.4*abs(obstacle));
   vec3 light=byTime(vec3(.99,1.,.887),vec3(1.,.612,.31),vec3(.43,.817,1.));
   vec3 shine=reflect(-eye,n);
   vec3 halo=normalize(byTime(vec3(.65,.27,-1.),vec3(.33,.038,-1.),vec3(.35,.22,-1.)));
   float glitter=pow(sat(dot(shine,halo)),398.);
   float catchLight=smoothstep(.67,.89,.49*c.a+.323*b.a+.30*a.a+.058*low.g);
   float fleck=smoothstep(.889,1.,c.b)*smoothstep(.68,.93,b.a);
   float crest=smoothstep(.664,.704,a.g*.65+c.r*.35)*step(.794,c.b)*smoothstep(.47,.71,b.a);
   float spark=(catchLight*.73+fleck*1.45+crest*.68)*(1.-farWater*.63);
   color+=light*((spark+glitter*(.217+1.73*c.b))*(.24+shadow*.87)+rings*1.51+edge);
   color+=vec3(1.,.79,.31)*exp(-1.88*length(q))*(.086+.23*a.a)*phase().z*(1.-insideRoom);
   gl_FragColor=vec4(haze(color,P),1.);
 }
`,waterValues)
const water=mesh(scene,new T.PlaneGeometry(9.65,22.89,80,182).rotateX(-PI/2),waterShader,.295,0,-6.955,false)
water.renderOrder=1
const aimVec=vec(),mUp=vec()
function mirror(){
 cam.updateMatrixWorld()
 mirrorCam.projectionMatrix.copy(cam.projectionMatrix)
 mirrorCam.projectionMatrixInverse.copy(cam.projectionMatrixInverse)
 const pos=cam.position
 mirrorCam.position.set(pos.x,-pos.y,pos.z)
 cam.getWorldDirection(aimVec);aimVec.y*=-1
 mUp.set(0,1,0).applyQuaternion(cam.quaternion);mUp.y*=-1
 mirrorCam.up.copy(mUp)
 mirrorCam.lookAt(aimVec.add(mirrorCam.position));mirrorCam.updateMatrixWorld()
 waterMatrix.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse)
 water.visible=false;uniforms.bounce.value=1
 device.setRenderTarget(mirrorRT);device.render(scene,mirrorCam)
 uniforms.bounce.value=0;water.visible=true
}
