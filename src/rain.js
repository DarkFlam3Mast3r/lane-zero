// Reverse rain. In each cell a ripple contracts, a pearl of water lifts out of its
// centre, then it accelerates into the sky. The two shaders share the same clock.
let rainMode=false,rainTarget=0
const pearlField=`
 vec3 poolPlane(vec2 p){
  float h=.0165*sin(3.18*p.x+2.45*p.y+t*.898)+.0113*cos(p.x*1.95-p.y*4.52-t*1.314)+.005*sin(p.x*6.31+p.y*6.5+t*2.13);
  return vec3(p.x,h*mix(1.,.343,insideRoom),p.y);
 }
 vec2 centerOfRain(vec2 cell){
   return .318+.364*vec2(h21(cell+11.),h21(cell-18.));
 }
 float rainAge(vec2 cell){
   return fract(t*(.247+.118*h21(cell+5.))+h21(cell+.564));
 }
`
const beadShader=material(`
 attribute vec2 cell;
 varying vec2 tex;
 varying float lit,age,seed;
 `+pearlField+`
 void main(){
   tex=uv;
   vec2 coords=(cell+centerOfRain(cell))*.623;
   vec3 p=poolPlane(coords);
   age=rainAge(cell);seed=h21(cell+.116);
   float rise=sat((age-.318)/.682);
   float ok=step(.316,age)*(1.-smoothstep(.887,1.,age));
   float side=.16*sin(7.434*seed+rise*4.521)+.22;
   p+=vec3(side*rise+.035*sin(rise*4.61+seed)*rise,(rise*5.497+rise*rise*1.94)*mix(1.,.61,insideRoom),rise*.157);
   float size=.009+.012*seed;
   float width=1.+.21*sin(4.161*t+seed*91.5);
   float stretch=1.18+rise*(2.5+3.861*seed);
   vec4 projected=viewMatrix*vec4(p,1.);
   float px=clamp(-projected.z*.062,1.,1.735);
   projected.x+=position.x*size*px*width+position.y*.007*rise;
   projected.y+=position.y*stretch*size*px;
   gl_Position=projectionMatrix*projected;
   lit=ok*rain*mix(.32,1.,shadowAt(p,.00024))*(.34+.66*seed);
 }
`,`
 varying vec2 tex;
 varying float lit,age,seed;
 void main(){
    vec2 p=tex*2.-1.;
    float r=length(p*vec2(1.-p.y*.39,.952));
    if(r>.98||lit<.008)discard;
    float shine=smoothstep(.38,.85,p.y)+exp(-27.*sq(length(p-vec2(-.36,.52))));
    vec3 c=byTime(vec3(.742,1.22,1.369),vec3(1.294,.958,.76),vec3(.639,1.227,1.589));
    c+=.83*shine;
    gl_FragColor=vec4(c,lit*(.596+.46*shine)*(1.-smoothstep(.65,1.,r)));
 }
`,{}, {transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
function updraft(){
 const geo=new T.InstancedBufferGeometry(),a=new T.PlaneGeometry(1,1),cells=[]
 geo.index=a.index
 geo.setAttribute('position',a.attributes.position);geo.setAttribute('uv',a.attributes.uv)
 for(let i=-7;i<=7;i++)for(let j=-29;j<=6;j++){
    let x=(i+.5)*.623-2.18,z=(j+.5)*.623+1.63
    if(abs(x)<1.001&&abs(z)<1.006)continue
    cells.push(i,j)
 }
 geo.setAttribute('cell',new T.InstancedBufferAttribute(new Float32Array(cells),2))
 geo.instanceCount=cells.length/2
 const cloud=mesh(dustGroup,geo,beadShader,0,0,0,false)
 cloud.frustumCulled=false;cloud.renderOrder=7
 stepFns.push(t=>{
   uniforms.rain.value=interior?0:max(uniforms.spell.value,rainTarget)
   cloud.visible=uniforms.rain.value>.012
 })
}
function switchRain(){
 if(interior)return
 if(paused)togglePause(false)
 setRain(!rainMode)
 if(rainMode)fx('drop')
 toast(rainMode?'雨正往天上落':'雨停了')
}
function setRain(on){
 rainMode=on
 $('rain').setAttribute('aria-pressed',String(rainMode))
 $('rain').classList.toggle('on',rainMode)
 $('rain').setAttribute('aria-label',rainMode?'停雨 · G':'让雨倒流 · G')
}
