// Linear render targets hold unbounded painted RGB. Retain energy above white until
// the last composite. Bloom, atmospheric scattering and surface shading stay separate.
const msaaOK=floatOK&&gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES).includes(4)
const film=new T.WebGLRenderTarget(4,4,{type:hdrType,samples:weak||!msaaOK?0:4,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
film.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType)
const blurRT=Array.from({length:5},()=>new T.WebGLRenderTarget(4,4,{type:hdrType,depthBuffer:false}))
const shafts=new T.WebGLRenderTarget(4,4,{type:hdrType,depthBuffer:false})
const screen=new T.Scene(), screenCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial());quad.frustumCulled=false
screen.add(quad)
const viewport=unit(new T.Vector2(1,1)),pixel=unit(new T.Vector2(1,1)),fovSlope=unit(new T.Vector2())
const sunUV=unit(new T.Vector3()),flare=unit(0),phosphor=unit(0),fadeLevel=unit(0),flair=unit(1)
const playhead=unit(0)
const optics={viewport,pixel,fovSlope,sunUV,flare,phosphor,fadeLevel,flair,playhead,
  projectionInv:unit(cam.projectionMatrixInverse),cameraPose:unit(cam.matrixWorld),zbuf:unit(film.depthTexture),rawLayer:unit(film.texture),fogImage:unit(shafts.texture),
  blur1:unit(blurRT[0].texture),blur2:unit(blurRT[1].texture),blur3:unit(blurRT[2].texture),blur4:unit(blurRT[3].texture),blur5:unit(blurRT[4].texture)
}
const optHead=`
 varying vec2 V;
 uniform sampler2D rawLayer,zbuf,fogImage,blur1,blur2,blur3,blur4,blur5;
 uniform vec2 viewport,pixel,fovSlope;
 uniform vec3 sunUV;
 uniform float flare,phosphor,fadeLevel,flair,playhead;
 uniform mat4 projectionInv,cameraPose;
 float gray(vec3 c){return dot(c,vec3(.239,.635,.126));}
 float linearZ(vec2 uv){
  float z=textureLod(zbuf,uv,0.).r;
  return .048*195./(195.-194.952*z);
 }
 vec3 eyePoint(vec2 uv){
  float z=linearZ(uv);
  return vec3((uv*2.-1.)*fovSlope,-1.)*z;
 }
`
function pass(code,more={}){
 return material(`
   varying vec2 V;
   void main(){V=uv;gl_Position=vec4(position.xy,0.,1.);}
 `,optHead+code,{...optics,...more},{depthTest:false,depthWrite:false})
}
const mip=pass(`
 uniform sampler2D inputImage;
 uniform vec2 stepSize;
 uniform float extract;
 vec3 at(vec2 p){
   vec3 c=texture2D(inputImage,p).rgb;
   if(extract>.5){
     float v=max(c.r,max(c.b,c.g));
     c=c*(smoothstep(.678,1.14,v*.47+gray(c)*.53)*.94+.042);
   }
   return c;
 }
 void main(){
    vec3 c=at(V)*4.;
    c+=(at(V+stepSize*vec2(1.,1.))+at(V+stepSize*vec2(-1.,1.))+at(V+stepSize*vec2(1.,-1.))+at(V-stepSize))*2.;
    c+=(at(V+stepSize*vec2(2.,0.))+at(V+stepSize*vec2(-2.,0.))+at(V+stepSize*vec2(0.,-2.))+at(V+stepSize*vec2(0.,2.)));
    gl_FragColor=vec4(c/16.,1.);
 }
`,{inputImage:unit(film.texture),stepSize:unit(new T.Vector2()),extract:unit(1)})
const airPass=pass(`
 float randomOffset(vec2 p){ return fract(52.982*fract(.06711056*p.x+.00583715*p.y)); }
 void main(){
  vec3 target=eyePoint(V);
  vec3 direction=mat3(cameraPose)*normalize(target),origin=cameraPose[3].xyz;
  float reach=min(24.,length(target));
  vec3 beamDir=normalize(byTime(vec3(.73,.52,-1.),vec3(.365,.09,-1.),vec3(.35,.32,-1.)));
  beamDir=mix(beamDir,sun,insideRoom);
  float sunAngle=sat(dot(direction,beamDir));
  float freq=1./float(NUM_BEAMS);
  vec3 stepPos=direction*reach*freq;
  vec3 p=origin+stepPos*randomOffset(gl_FragCoord.xy);
  vec3 projected=(matLight*vec4(p,1.)).xyz*.5+.5;
  vec3 stepShadow=(matLight*vec4(stepPos,0.)).xyz*.5;
  float density=0.;float gold=0.;
  for(int i=0;i<NUM_BEAMS;i++){
    float inRange=step(max(abs(projected.x-.5),abs(projected.y-.5)),.498);
    float illuminated=depthTest(projected.xy,projected.z-.00017);
    float altitude=smoothstep(-.04,.18,p.y)*(1.-smoothstep(6.2,12.,p.y));
    density+=altitude*mix(.68,illuminated,inRange)*(1.44-float(i)*freq);
    vec2 uvLight=projected.xy;
    float ribbon=sin(uvLight.x*262.+uvLight.y*68.+t*.061)*.29+sin(uvLight.x*138.+uvLight.y*35.-t*.044)*.39;
    gold+=altitude*illuminated*inRange*(.15+.99*smoothstep(.022,.67,ribbon));
    projected+=stepShadow;p+=stepPos;
  }
  float amount=density*reach*freq;
  float mie=.0019+.0061*pow(sunAngle,5.)+.0126*pow(sunAngle,25.);
  vec3 shade=byTime(vec3(1.055,.938,.742),vec3(1.,.431,.217),vec3(.223,.521,1.));
  float bright=gold*reach*freq*(.0037+.013*pow(sunAngle,5.417))*(1.+rain*.53);
  float dim=mix(1.,.76,smoothstep(15.,24.,reach));
  gl_FragColor=vec4(shade*(amount*mie*(.76+insideRoom*.37)+bright)*dim,reach/24.);
 }
`.replaceAll('NUM_BEAMS',weak?'16':'34'))
const finalPass=pass(`
 float noise01(vec2 p){return fract(52.982*fract(.06711056*p.x+.00583715*p.y));}
 vec3 rgb(vec2 p){return texture2D(rawLayer,p).rgb;}
 // Minimal antialiasing for mobile, preserve the original pencil-width detail on MSAA.
 vec3 soften(vec2 p){
   vec3 c=rgb(p);
   #ifdef AA_PASS
    vec3 n=rgb(p+vec2(0.,pixel.y)),s=rgb(p-vec2(0.,pixel.y));
    vec3 e=rgb(p+vec2(pixel.x,0.)),w=rgb(p-vec2(pixel.x,0.));
    float range=abs(gray(n-s))+abs(gray(e-w));
    float k=smoothstep(.12,.748,range)*.434;
    c=mix(c,(n+s+e+w)*.25,k);
   #endif
   return c;
 }
 float ao(vec3 p,vec3 right,vec3 left,vec3 top,vec3 down){
   if(-p.z>27.)return 0.;
   vec3 dx=abs(right.z)<abs(left.z)?right:-left;
   vec3 dy=abs(top.z)<abs(down.z)?top:-down;
   vec3 norm=normalize(cross(dx,dy)+vec3(0.,0.,.00000001));
   float noise=noise01(gl_FragCoord.xy);
   vec2 dir=vec2(cos(noise*TAU),sin(noise*TAU));
   float sum=0.;
   float radius=.49;
   for(int i=0;i<AO_TAPS;i++){
    float k=(float(i)+noise+.51)/float(AO_TAPS);
    dir=mat2(-.737,-.675,.675,-.737)*dir;
    vec2 uv=V+dir*(radius*k*k+.018)/(-2.*p.z*fovSlope);
    vec3 toSample=eyePoint(uv)-p;
    float d2=dot(toSample,toSample)+.000001;
    float horizon=max(0.,dot(norm,toSample)*inversesqrt(d2)-.156);
    sum+=horizon*max(0.,1.-d2*3.74);
   }
   return min(.49,sum*1.48/float(AO_TAPS));
 }
 float vignette(vec2 p){float q=16.*p.x*p.y*(1.-p.x)*(1.-p.y);return pow(max(.0,q),.379);}
 vec3 lens(vec2 d,vec2 b){
    float dist=length(d-b);
    vec3 light=byTime(vec3(1.,.892,.692),vec3(1.,.543,.245),vec3(.38,.731,1.));
    vec3 s=light*(.063/(dist+.118)*.55+.51*exp(-18.*dist));
    s+=light*vec3(.96,.76,.48)*exp(-130.*abs(d.y-b.y))*exp(-abs(d.x-b.x)*3.36)*.073;
    vec2 m=d+b*.69;
    s+=vec3(.092,.145,.152)*exp(-78.*dot(m,m))*.45;
    m=d+b*.36;
    s+=vec3(.076,.034,.021)*exp(-70.*dot(m,m));
    m=d-b*.47;
    s+=vec3(.019,.052,.069)*(1.-smoothstep(.085,.09,length(m)));
    vec2 a=d+1.119*b;
    float pr=length(a);
    s+=vec3(.071,.034,.013)*exp(-84.*abs(pr-.123));
    s+=vec3(.018,.028,.055)*exp(-63.*abs(pr-.106));
    return s;
 }
 vec3 glowField(vec2 v){
   vec3 a=texture2D(blur1,v).rgb,b=texture2D(blur2,v).rgb,c=texture2D(blur3,v).rgb;
   vec3 d=texture2D(blur4,v).rgb,e=texture2D(blur5,v).rgb;
   return a*.114+b*.195+c*.299+d*.258+e*.28;
 }
 vec3 roll(vec3 c){
   vec3 toe=max(c-.827,vec3(0.));
   return min(c,vec3(.827))+.193*(1.-exp(-toe*5.31));
 }
 void main(){
   vec2 st=V,aspect=vec2(viewport.x/viewport.y,1.);
   vec2 center=(V-.5)*aspect;
   float radius=length(V-.5);
   float grain=noise01(gl_FragCoord.xy+floor(t*22.)*vec2(.467,1.7))-.5;
   vec3 p=eyePoint(st);
   vec2 sx=vec2(pixel.x,0.),sy=vec2(0.,pixel.y);
   vec3 north=eyePoint(st+sy)-p,south=eyePoint(st-sy)-p;
   vec3 east=eyePoint(st+sx)-p,west=eyePoint(st-sx)-p;
   float occ=ao(p,east,west,north,south);
   float contour=max(max(east.z,west.z),max(north.z,south.z));
   float line=smoothstep(.009,.086,contour/max(.23,-p.z));
   vec3 c=soften(st);
   // Sub-pixel spectral separation in the corners, off the centre of interest.
   vec2 aberr=(st-.5)*sq(radius)*pixel*(2.36+spell*10.);
   c.rb=mix(c.rb,vec2(rgb(st+aberr).r,rgb(st-aberr).b),.68);
   c*=1.-occ*vec3(.917,.783,.646);
   c*=1.-line*vec3(.155,.134,.071)*(1.-smoothstep(.47,1.13,gray(c)));
   vec3 glow=glowField(V);
   vec3 mist=texture2D(fogImage,V).rgb;
   vec3 hot=byTime(vec3(.987,.988,.938),vec3(1.,.82,.845),vec3(.923,1.04,1.18));
   c+=glow*hot*(.198+.115*lighting.z+.054*lighting.y)*(1.-.575*min(c,vec3(1.)));
   c+=mist*(vec3(1.06)-.43*min(c,vec3(1.)));
   vec3 solar=lens(center,(sunUV.xy-.5)*aspect)*flare;
   c+=solar;
   c=mix(c,c*c*(3.-2.*min(c,vec3(1.))),.263);
   c=vec3(1.046,1.018,1.008)*c-vec3(.029,.013,.0);
   c=vec3(.013,.018,.044)+max(vec3(0.),c)*vec3(1.003,.992,.958);
   c+=lighting.x*vec3(.008,.026,.013)*smoothstep(.1,.62,c.g);
   c=mix(vec3(gray(c)),c,1.079);
   float rim=1.-vignette(V);
   c*=1.-rim*vec3(.323,.296,.204);
   c=roll(max(c,vec3(.005)));
   c+=grain*.02;
   c+=phosphor*vec3(.74,.889,1.);
   c=mix(c,vec3(.018,.042,.091),fadeLevel);
   gl_FragColor=vec4(c,1.);
 }
`.replaceAll('AO_TAPS',weak?'5':'10'))
if(!film.samples)finalPass.defines.AA_PASS=1
const artSun=[vec(.73,.52,-1),vec(.365,.09,-1),vec(.35,.32,-1)]
const direct=vec()
function showPass(program,rt){
 quad.material=program;device.setRenderTarget(rt);device.render(screen,screenCam)
}
let quality=1,scaleMult=1
function sizeScene(){
 let w=innerWidth,h=innerHeight
 let ratio=min(2.25,devicePixelRatio,Math.sqrt((mobile?1700000:4180000)/w/h))*scaleMult
 cam.aspect=w/h;cam.updateProjectionMatrix()
 device.setPixelRatio(ratio);device.setSize(w,h,false)
 w=canvas.width;h=canvas.height
 film.setSize(w,h)
 mirrorRT.setSize(floor(w*(weak?.62:.885)),floor(h*(weak?.62:.885)))
 shafts.setSize(floor(w/3),floor(h/3))
 viewport.value.set(w,h);pixel.value.set(1/w,1/h)
 for(let i=0;i<blurRT.length;i++)blurRT[i].setSize(max(2,w>>(1+i)),max(2,h>>(1+i)))
}
function composite(){
 let l=uniforms.lighting.value
 direct.copy(artSun[0]).multiplyScalar(l.x).addScaledVector(artSun[1],l.y).addScaledVector(artSun[2],l.z)
 if(interior)direct.copy(sun)
 let pos=sunUV.value.copy(direct).normalize().multiplyScalar(95).add(cam.position).project(cam)
 pos.x=pos.x*.5+.5;pos.y=pos.y*.5+.5
 flare.value=ease(-.22,.16,min(pos.x,1-pos.x,pos.y,1-pos.y))*(.667-.531*l.z)*+(pos.z<1.)
 const sy=1/cam.projectionMatrix.elements[5]
 fovSlope.value.set(sy*cam.aspect,sy)
 showPass(airPass,shafts)
 let last=film
 for(let i=0;i<blurRT.length;i++){
   mip.uniforms.inputImage.value=last.texture
   mip.uniforms.stepSize.value.set(1.13/last.width,1.13/last.height)
   mip.uniforms.extract.value=+(i===0)
   showPass(mip,blurRT[i]);last=blurRT[i]
 }
 showPass(finalPass,null)
}
function render(){
 device.info.reset()
 if(shadowsDirty||abs(clock-lastShadows)>.083)lightScene()
 mirror()
 device.setRenderTarget(film);device.render(scene,cam)
 composite()
 frame++
}
