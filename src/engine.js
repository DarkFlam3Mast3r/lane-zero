// 第零泳道 · world coordinates in metres, Y is up. Colour design is in display space.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const {sin,cos,pow,abs,exp,sqrt,floor,max,min,PI}=Math, TAU=2*PI
const $=s=>document.getElementById(s), vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), up=vec(0,1,0)
const mix=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>min(b,max(a,x)),smooth=t=>(t=clamp(t))*t*(3-2*t)
const ease=(a,b,x)=>smooth((x-a)/(b-a)), col=x=>new T.Color().setHex(x,T.LinearSRGBColorSpace)
let seed=214701
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const rn=(a=0,b=1)=>mix(a,b,random()),choose=a=>a[floor(random()*a.length)]
const studio=location.hash==='#studio'
const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1&&innerWidth<800
const canvas=$('pool'), scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.048,195)
const device=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
device.setClearColor(0x97cdfe,1)
device.outputColorSpace=T.LinearSRGBColorSpace
device.info.autoReset=false
const gl=device.getContext(),floatOK=!!gl.getExtension('EXT_color_buffer_float')
const weak=mobile||device.capabilities.maxTextureSize<8192
const unit=value=>({value})
let clock=0,wall=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches&&!studio,frame=0
let view=0,mood=0
const stepFns=[], gardenFns=[], afterFns=[]
const world=new T.Group()
scene.add(world)
function group(parent=world,x=0,y=0,z=0,ry=0){
 const g=new T.Group()
 g.position.set(x,y,z);g.rotation.y=ry;parent?.add(g);return g
}
function mesh(parent,geo,material,x=0,y=0,z=0,cast=true){
 const m=new T.Mesh(geo,material)
 parent.add(m);m.position.set(x,y,z)
 if(cast)m.layers.enable(1)
 return m
}
function tiling(tex){
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}
// Periodic, octave-summed value noise. Four independently seeded fields.
function fields(n=256){
 const pixels=new Uint8Array(n*n*4), a=new Float32Array(n*n)
 for(let ch=0;ch<4;ch++){
  a.fill(.5)
  for(let cells=4;cells<=n;cells*=2){
   const w=Float32Array.from({length:cells*cells},()=>rn(-1,1))
   const gain=.36*pow(cells/4,-.71)
   for(let y=0;y<n;y++){
    const v=y*cells/n,j=floor(v),b=smooth(v-j)
    for(let x=0;x<n;x++){
     const u=x*cells/n,i=floor(u),h=smooth(u-i),k=(i+1)%cells,j1=(j+1)%cells
     a[y*n+x]+=gain*mix(mix(w[j*cells+i],w[j*cells+k],h),mix(w[j1*cells+i],w[j1*cells+k],h),b)
    }
   }
  }
  for(let i=0;i<a.length;i++)pixels[4*i+ch]=clamp(a[i])*255
 }
 return tiling(new T.DataTexture(pixels,n,n))
}
const skyTextures=['noon','dusk','night'].map(id=>new T.Texture($(id)))
const shadowRes=weak?1536:3072
const shadeRT=new T.WebGLRenderTarget(shadowRes,shadowRes,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
shadeRT.depthTexture=new T.DepthTexture(shadowRes,shadowRes,T.UnsignedIntType)
const lamp=new T.OrthographicCamera(-12.5,12.5,12.5,-12.5,.4,75)
lamp.layers.set(1)
const lightOrigin=vec(0,1,-1.4),sun=vec(.73,.88,-.53).normalize()
const lightMatrix=new T.Matrix4(),depthOnly=new T.MeshDepthMaterial({side:T.DoubleSide})
depthOnly.colorWrite=false
const boothPos=vec(2.18,0,-1.63)
const onlineRoom=unit(0)
const uniforms={insideRoom:onlineRoom,rain:unit(0),
 t:unit(0), delta:unit(0), lighting:unit(vec(1,0,0)), reflectedLighting:unit(vec(1,0,0)),
 bounce:unit(0), noiseTex:unit(fields()), noonTex:unit(skyTextures[0]), duskTex:unit(skyTextures[1]),nightTex:unit(skyTextures[2]),
 sun:unit(sun), matLight:unit(lightMatrix), depthLight:unit(shadeRT.depthTexture), phone:unit(boothPos),ring:unit(0),
 spell:unit(0),wake:unit(0),muteMotion:unit(0)
}
let shadowsDirty=true,lastShadows=-10
const sunPalette=[vec(.745,.566,-1.).normalize(),vec(.4,.35,-.89).normalize(),vec(.32,.77,-.77).normalize()]
function lightScene(){
 const l=uniforms.lighting.value
 const sources=interior?roomLighting:sunPalette
 sun.copy(sources[0]).multiplyScalar(l.x).addScaledVector(sources[1],l.y).addScaledVector(sources[2],l.z).normalize()
 lamp.position.copy(lightOrigin).addScaledVector(sun,35);lamp.lookAt(lightOrigin);lamp.updateMatrixWorld()
 lightMatrix.multiplyMatrices(lamp.projectionMatrix,lamp.matrixWorldInverse)
 scene.overrideMaterial=depthOnly
 device.setRenderTarget(shadeRT);device.render(scene,lamp)
 scene.overrideMaterial=null
 shadowsDirty=false;lastShadows=clock
}
const common=`
 uniform float rain,insideRoom,t,delta,bounce,ring,spell,wake,muteMotion;
 uniform vec3 lighting,reflectedLighting,phone,sun;
 uniform sampler2D noiseTex,noonTex,duskTex,nightTex,depthLight;
 uniform mat4 matLight;
 #define PI 3.14159265
 #define TAU 6.28318531
 float sat(float x){return clamp(x,0.,1.);}
 float sq(float x){return x*x;}
 float h21(vec2 p){
   vec3 p3=fract(vec3(p.xyx)*vec3(.11369,.13787,.10997));
   p3+=dot(p3,p3.yzx+19.19);
   return fract((p3.x+p3.y)*p3.z);
 }
 vec3 phase(){return mix(lighting,reflectedLighting,bounce);}
 vec3 byTime(vec3 a,vec3 b,vec3 c){vec3 l=phase();return a*l.x+b*l.y+c*l.z;}
 vec3 air(){return byTime(vec3(.64,.892,1.),vec3(1.,.604,.585),vec3(.131,.34,.60));}
 vec3 haze(vec3 color,vec3 p){
  float d=length(cameraPosition-p);
  float k=max(d-4.,0.);
  vec3 c=mix(byTime(vec3(.19,.52,.96),vec3(.721,.292,.574),vec3(.056,.162,.47)),air(),smoothstep(5.,48.,d));
  return mix(color,c,1.-exp(-.0081*k-.00021*k*k));
 }
 float depthTest(vec2 uv,float z){return step(z,textureLod(depthLight,uv,0.).r);}
 float shadowAt(vec3 p,float bias){
   vec3 q=(matLight*vec4(p,1.)).xyz*.5+.5;
   float border=max(abs(q.x-.5),abs(q.y-.5));
   if(border>.498||q.z>=1.||q.z<0.)return 1.;
   float z=q.z-bias;
   vec2 d=vec2(.000202,.000097);
   float a=depthTest(q.xy+d,z)+depthTest(q.xy-d,z)+depthTest(q.xy+vec2(d.y,-d.x),z)+depthTest(q.xy+vec2(-d.y,d.x),z);
   return mix(.25*a,1.,smoothstep(.45,.498,border));
 }
 float poolGlimmer(vec2 p){
   vec2 g=p*.30;
   vec4 a=texture2D(noiseTex,g+vec2(.014,.033)*t);
   vec4 b=texture2D(noiseTex,g.yx+vec2(.027,-.014)*t+.084*a.gr);
   float e=abs(a.r+b.g-1.);
   float k=abs(b.r+a.a-1.);
   return exp2(-43.*e)+.58*exp2(-47.*k);
 }
`
function material(vertexShader,fragmentShader,extras={},settings={}){
 return new T.ShaderMaterial({uniforms:{...uniforms,...extras},vertexShader:common+vertexShader,fragmentShader:common+fragmentShader,...settings})
}
const standardVertex=`
 varying vec2 tex;varying vec3 P,N;
 void main(){
   vec4 world=modelMatrix*vec4(position,1.);
   P=world.xyz; N=normalize(mat3(modelMatrix)*normal);tex=uv;
   gl_Position=projectionMatrix*viewMatrix*world;
 }
`
// The painted plates live on the sky dome. The astronomical elements are analytic.
const skyShader=material(`
 varying vec3 ray;
 void main(){
  ray=position;
  vec4 projected=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
  gl_Position=projected.xyww;
 }
`,`
 varying vec3 ray;
 vec3 plate(vec2 uv){
   vec3 l=phase(), c=vec3(0.);
   if(l.x>.0001)c+=textureLod(noonTex,uv,0.).rgb*l.x;
   if(l.y>.0001)c+=textureLod(duskTex,uv,0.).rgb*l.y;
   if(l.z>.0001)c+=textureLod(nightTex,uv,0.).rgb*l.z;
   return c;
 }
 vec3 planet(vec3 c,vec3 d,float visible){
   vec3 axis=normalize(vec3( .371,.335,-1.));
   vec3 h=normalize(cross(axis,vec3(0,1,0))),v=cross(h,axis);
   vec2 p=vec2(dot(h,d),dot(v,d))/.119;
   p=mat2(.944,-.33,.33,.944)*p;
   float r=length(p),z=sqrt(max(0.,1.-r*r));
   float fringe=fwidth(r)+.001;
   float disc=1.-smoothstep(1.-fringe,1.+fringe,r);
   vec3 n=vec3(p,z);
   float lit=dot(n,normalize(vec3(.9,.25,.37)));
   vec4 q=texture2D(noiseTex,p*.54+vec2(z*.25,.2));
   float bands=sin(p.y*18.+q.g*2.)*.052+sin(p.y*121.+q.r*4.)*.044+q.a*.12;
   float s=.15+.65*smoothstep(-.15,.58,lit)+bands;
   vec3 tint=byTime(vec3(.72,1.,1.),vec3(1.,.86,.67),vec3(.52,.95,1.));
   vec3 face=mix(c*.84,tint,s);
   face+=tint*pow(1.-z,3.1)*.49;
   float a=length(p*vec2(.53,3.9));
   float stripe=smoothstep(.71,.72,a)*(1.-smoothstep(.955,.96,a));
   stripe*=.43+.23*sin(120.*a)+.22*sin(182.*a);
   stripe+=.72*(1.-smoothstep(.002,.014,abs(a-.988)))+.49*(1.-smoothstep(.002,.014,abs(a-.677)));
   stripe*=mix(1.-disc,1.,step(p.y,0.));
   float mist=.075*exp(-max(r-1.,0.)*6.);
   float f=visible*(.39+.32*phase().z);
   c=mix(c,face,f*disc);
   return c+tint*(stripe*.7+mist)*f;
 }
 void main(){
   vec3 d=normalize(ray);
   float az=atan(d.x,-d.z);
   float alt=asin(clamp(d.y,-1.,1.));
   float longitude=(az-.113)/1.85+.486+.008*sin(t*.017);
   // Three periods around the horizon, with the central composition undisturbed.
   // Cross-fade just the two extreme strips rather than reflecting cloud formations.
   const float repeatArc=.956;
   longitude-=sign(az)*(.5*TAU/1.85-1.5*repeatArc)*smoothstep(.972,.5*TAU,abs(az));
   vec2 uv=vec2(mod(longitude,repeatArc),alt/.756+.116);
   vec2 coords=vec2(uv.x,uv.y<.0?-uv.y*.57:uv.y);
   vec3 c=plate(clamp(coords,.001,.999));
   if(uv.x<1.-repeatArc){
     vec3 tail=plate(clamp(coords+vec2(repeatArc,0.),.001,.999));
     float u=smoothstep(.001,1.-repeatArc-.001,uv.x);
     c=mix(tail,c,u);
   }
   c*=1.-.063*phase().x;
   vec3 top=byTime(vec3(.023,.188,.648),vec3(.094,.038,.33),vec3(.003,.014,.089));
   float clampedTop=smoothstep(.843,1.092,uv.y);
   vec3 cloudless=byTime(vec3(.034,.289,.814),vec3(.249,.105,.367),vec3(.023,.067,.209));
   float border=smoothstep(.367,.455,abs(uv.x-.5));
   c=mix(c,cloudless,border*smoothstep(.51,.979,uv.y)*.61);
   c=mix(c,top,clampedTop);
   c=mix(c,air(),(1.-smoothstep(-.37,.018,uv.y))*.84);
   float veil=texture2D(noonTex,clamp(uv,.001,.999)).r;
   c=planet(c,d,(1.-smoothstep(.14,.68,veil))*smoothstep(.8,.96,-d.z+.08));
   vec3 halo=normalize(byTime(vec3(.654,.457,-1.),vec3(.333,.033,-1.),vec3(.37,.31,-1.)));
   float l=max(dot(d,halo),0.);
   c+=byTime(vec3(.187,.145,.096),vec3(.24,.15,.052),vec3(.02,.04,.092))*pow(l,12.);
   c+=byTime(vec3(1.7,1.57,1.3),vec3(1.,.612,.22),vec3(0.))*pow(l,930.);
   vec2 st=vec2(az,alt)*135.;
   vec2 id=floor(st);
   float sparkle=smoothstep(.958,.9999,h21(id));
   sparkle*=exp(-length(fract(st)-.5)*14.)*(.63+.35*sin(h21(id)*7733.+t*1.8));
   c+=vec3(.78,.91,1.)*sparkle*phase().z*3.*smoothstep(.03,.31,d.y);
   if(phase().z>.001){
     for(int ix=0;ix<3;ix++){
       float seq=t*.088+float(ix)*.362;
       float ft=fract(seq);
       vec2 center=vec2(.41-.084*float(ix)-.37*ft,.514+.036*float(ix)-ft*.197);
       center+=vec2(.43,.22)*(h21(vec2(float(ix),floor(seq)))-.5);
       vec2 u=vec2(az,alt)-center;
       vec2 b=mat2(.883,-.469,.469,.883)*u;
       float spike=exp(-abs(b.y)*1520.)*exp(-abs(b.x)*16.)*smoothstep(-.001,.0008,b.x);
       float head=exp(-length(b)*513.);
       c+=vec3(.776,1.05,1.26)*(head*1.68+spike)*phase().z*smoothstep(0.,.13,ft)*(1.-smoothstep(.51,.91,ft));
     }
   }
   gl_FragColor=vec4(c,1.);
 }
`,{}, {side:T.BackSide,depthWrite:false})
const dome=mesh(scene,new T.SphereGeometry(82,48,26),skyShader,0,0,0,false)
dome.frustumCulled=false;dome.renderOrder=-500
