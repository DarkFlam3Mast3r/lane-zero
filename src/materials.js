// Pigment codes are packed into the secondary vertex stream to keep the static set in one draw call.
const FLAT=0,TILE=1,EDGE=2,STUCCO=3,CHROME=4,LAMP=5,PAINT=6,LEAF=7,FABRIC=8,GLOW=9,PEBBLE=10,DECK=11,LINE=12,FLORA=13,DARKTILE=14,GLASS=15,MARBLE=16,WOOD=17,RULED=18
const porcelain=0xf2f5e7,aqua=0x9ce6e7,blue=0x1174b2,deep=0x183659,indigo=0x092c59,
 cream=0xfff3d3,red=0xe63721,verm=0xfe572a,metal=0xb3cdde,white=0xfffff7,brass=0xedb86b
const pigmentShader=`
 vec2 flatUV(vec3 p,vec3 n){
   vec3 a=abs(n);
   return a.y>.72?p.xz:vec2(a.z>a.x?p.x:p.z,p.y);
 }
 vec3 bathroom(vec3 c,vec3 p,vec3 n,float size, float kind){
   vec2 surface=flatUV(p,n), cell=surface/size+vec2(.231,.0025);
   vec2 filterSize=min(fwidth(cell),vec2(1.));float fw=max(filterSize.x,filterSize.y);
   vec2 id=floor(cell), tile=fract(cell),dist=min(tile,1.-tile);
   float r=h21(id+3.);
   float border=.018+.005*step(12.,kind);
   vec2 seam=smoothstep(vec2(border)-filterSize*.55,vec2(border)+filterSize*.55,dist);
   float enamel=mix(seam.x*seam.y,.936,smoothstep(.45,.92,fw));
   vec4 grain=texture2D(noiseTex,surface*.44);
   vec3 tileColor=c*(.939+r*.072+.053*grain.g);
   if(kind<1.5||kind>13.5){
      if(p.y<1.40&&kind<1.5){
       tileColor=mix(vec3(.156,.661,.77),vec3(.627,.895,.886),.45+h21(id+6.)*.36)*(.95+grain.g*.07);
       if(p.y>1.195||p.y<.24)tileColor=vec3(.11,.423,.665)*(.86+.19*r);
      }
      if(kind>13.5)tileColor*=vec3(.73+.36*r,.85+r*.27,.91+h21(id)*.15);
   }
   vec3 grout=mix(c*vec3(.57,.68,.72),vec3(.89,.964,.926),.23);
   if(kind>13.5||kind==2.)grout=vec3(.77,.89,.91)*.83;
   float wear=(1.-smoothstep(.025,.115,min(dist.x,dist.y)))*(.5+grain.a);
   float sheen=(1.-smoothstep(.022,.06,dist.y))*step(.5,tile.y)*enamel;
   sheen+=.71*(1.-smoothstep(.019,.048,dist.x))*step(.5,tile.x)*enamel;
   tileColor=tileColor*(1.-.055*wear)+.109*sheen*(1.-fw);
   tileColor*=1.-.08*smoothstep(.62,.9,grain.b)*smoothstep(.3,.7,r);
   return mix(grout,tileColor,enamel);
 }
 vec3 paintLight(vec3 c,vec3 p,vec3 n,float kind){
  vec3 w=phase(),eye=normalize(cameraPosition-p);
  float nl=dot(n,sun),upness=n.y*.5+.5;
  float lam=nl>-.05?shadowAt(p+n*.008,.000082):0.;
  float lit=smoothstep(-.01,.082,nl)*lam;
  vec3 temp=byTime(vec3(.438,.627,.852),vec3(.542,.413,.674),vec3(.175,.275,.52));
  vec3 daylight=byTime(vec3(1.12,1.083,1.011),vec3(1.344,.838,.609),vec3(.429,.661,1.06));
  float q=.83+.17*max(0.,nl);
  vec3 direct=daylight*q;
  vec3 color=c*mix(temp*(.621+.308*upness+.095*n.x),direct,lit);
  color+=byTime(vec3(.019,.047,.12),vec3(.056,.026,.095),vec3(.019,.031,.079))*(1.-lit);
  float small=smoothstep(-.16,.7,p.y);
  color*=mix(.83,1.,small);
  float warm=smoothstep(.245,.661,c.r-c.g);
  color.r+=warm*c.r*(1.-lit)*(.371*w.x+.224*w.y+.185*w.z);
  color.b*=1.-warm*.183;
  float fres=1.-abs(dot(n,eye));
  if(kind==4.){
    vec3 refl=reflect(-eye,n);float h=refl.y;
    vec3 steel=mix(vec3(.115,.236,.353),vec3(.68,.935,.96),smoothstep(-.79,-.58,h));
    steel=mix(steel,vec3(.069,.192,.318),smoothstep(-.18,-.13,h));
    steel=mix(steel,vec3(1.,.992,.932),smoothstep(.07,.12,h));
    steel=mix(steel,vec3(.279,.54,.806),smoothstep(.24,.89,h));
    steel+=.26*pow(fres,3.)+.52*pow(max(0.,dot(refl,sun)),49.);
    color=mix(color,steel*byTime(vec3(.91,1.,1.05),vec3(1.,.803,.82),vec3(.45,.69,.96)),.93);
  }
  if(kind==7.||kind==13.){
    float back=smoothstep(.05,.85,-nl)*shadowAt(p-n*.01,.00041);
    float transmission=back*.42+.16;
    color=mix(color,c*daylight*vec3(1.31,1.14,.89),transmission);
    color+=vec3(.1,.09,.001)*fres*fres*lit;
  }
  if(kind==8.){
    color=mix(color,c*daylight,.36+.21*abs(nl));
    color+=daylight*pow(fres,3.)*.1;
  }
  if(kind==6.||kind==1.||kind==2.||kind==11.||kind==14.||kind==16.){
    float gloss=pow(max(dot(sun,reflect(-eye,n)),0.),50.);
    color+=daylight*lit*(gloss*.38+.034*pow(fres,3.));
  }
  float waterLight=exp(-max(p.y,0.)*.729)*(.74-n.y*.48);
  if(kind!=7.&&kind!=13.&&waterLight>.054){
    float focus=poolGlimmer(p.xz+p.y*vec2(.62,.817));
    vec3 aquaLight=byTime(vec3(.039,.286,.347),vec3(.29,.113,.125),vec3(.029,.31,.491));
    color+=waterLight*aquaLight*(.57+1.15*focus)*(1.-.56*lit);
  }
  vec3 diff=p-phone-vec3(0.,1.69,0.);
  float bulb=(1.-insideRoom)*exp(-1.16*length(diff))*(.1+1.65*w.z+.49*w.y+.82*ring);
  color+=vec3(1.,.518,.191)*bulb*(.25+.89*max(0.,dot(n,normalize(-diff))))*(.4+c*.6);
  if(kind==19.){
   float contour=.627+.319*abs(dot(n,eye))+.211*max(0.,n.y);
   color=mix(c*contour,color,.16)+vec3(.012,.064,.088);
   color+=vec3(.33,.392,.39)*smoothstep(.83,.95,dot(n,normalize(vec3(-.91,.397,-.12))));
   color*=1.+.088*w.z;
  }
  if(kind==5.||kind==9.)color=mix(color,c*(1.35+1.16*w.z+.55*w.y+ring*.31),kind==9.?.89:.27+.63*w.z+.34*w.y);
  return haze(color,p);
 }
`
const mural=material(`
 attribute vec4 ink;
 varying vec4 vInk;varying vec3 P,N;varying vec2 tex;
 void main(){
  tex=uv;vInk=ink;
  vec4 pos=modelMatrix*vec4(position,1.);
  float k=floor(ink.a+.5);
  if(k==7.||k==13.){
    float wind=(sin(1.35*t+pos.x*1.66+pos.z*.53+pos.y)*.67+cos(t*2.25+pos.z*2.+pos.y*2.35)*.33);
    pos.xz+=vec2(.043,.019)*wind*uv.y;
    pos.y+=.021*cos(wind*3.4)*uv.y;
  }
  P=pos.xyz;N=normalize(mat3(modelMatrix)*normal);
  gl_Position=projectionMatrix*viewMatrix*pos;
 }
`,pigmentShader+`
 varying vec4 vInk;varying vec3 P,N;varying vec2 tex;
 void main(){
   if(bounce>.5&&P.y<-.026)discard;
   vec3 n=normalize(N), c=vInk.rgb;
   if(!gl_FrontFacing)n=-n;
   float k=floor(vInk.a+.5);
   if(k==1.||k==2.||k==11.||k==14.){
     c=bathroom(c,P,n,k==1.?.20:k==11.?.38:k==14.?.119:.16,k);
   }else if(k==3.||k==6.||k==10.||k==16.){
      vec2 q=flatUV(P,n);
      vec4 base=texture2D(noiseTex,q*.215), streak=texture2D(noiseTex,q*vec2(1.19,.163));
      vec4 grain=texture2D(noiseTex,q*5.3);
      float scale=(k==3.||k==10.)?1.:.365;
      c*=1.+((base.b-.51)*.117+(grain.a-.5)*.14-(streak.r-.49)*.089)*scale;
      c=mix(c,vec3(.35,.431,.49),smoothstep(.53,.74,streak.a*grain.g)*.39*scale);
      if(k==10.)c*=.68+.51*base.r;
   }else if(k==17.){
      vec2 q=flatUV(P,n);
      vec4 stain=texture2D(noiseTex,q*vec2(.53,1.74));
      vec2 grain=texture2D(noiseTex,q*vec2(.74,9.61)+stain.xy*.058).rg;
      float vein=sin(q.y*159.+5.*stain.r+9.*stain.a)*.5+.5;
      c*=.92+.114*grain.x+.103*(grain.y-.5)+.048*vein;
      c=mix(c,c*vec3(.739,.573,.491),.441*smoothstep(.697,.89,grain.y));
    }else if(k==18.){
      float k=fract(tex.y*15.);
      float aa=clamp(15.*fwidth(tex.y),.001,.35);
      c*=1.-vec3(.26,.19,.06)*(1.-smoothstep(.009,.033+aa,abs(k-.5)))*(1.-aa*2.)*step(.056,tex.y)*step(tex.y,.848);
      c*=1.-vec3(.06,.31,.24)*(1.-smoothstep(.002,.008+fwidth(tex.x),abs(tex.x-.126)));
    }else if(k==7.||k==13.){
      c*=.745+tex.y*.38;
      c+=vec3(.046,.044,.016)*(1.-smoothstep(.018,.055,abs(tex.x-.5)));
      if(k==13.)c+=vec3(.08,.032,.05)*tex.y;
   }
   vec3 color=paintLight(c,P,n,k);
   gl_FragColor=vec4(color,1.);
 }
`,{}, {side:T.DoubleSide})
const glassMat=material(standardVertex,`
 varying vec2 tex;varying vec3 P,N;
 void main(){
   if(bounce>.5&&P.y<0.)discard;
   vec3 n=normalize(N),v=normalize(cameraPosition-P);
   float f=1.-abs(dot(n,v));
   float stripe=fract((P.x+.45*P.z-P.y*.44)*.83+.78);
   float flash=(step(.71,stripe)-step(.81,stripe)+step(.825,stripe)-step(.84,stripe))*.154;
   vec3 c=byTime(vec3(.635,.924,.97),vec3(1.,.724,.705),vec3(.239,.649,.946));
   gl_FragColor=vec4(c+flash,.115+f*f*.31+flash);
 }
`,{}, {side:T.DoubleSide,transparent:true,depthWrite:false})
function stain(geo,pig,k=0){
 const n=geo.attributes.position.count, data=new Float32Array(n*4),c=col(pig)
 for(let i=0;i<n;i++){data.set([c.r,c.g,c.b,k],i*4)}
 geo.setAttribute('ink',new T.BufferAttribute(data,4))
 return geo
}
function solid(g,geo,c=porcelain,k=0,x=0,y=0,z=0,cast=true){
 return mesh(g,stain(geo,c,k),mural,x,y,z,cast)
}
function block(g,x,y,z,w,h,d,c=porcelain,k=0,r=0){
 const geo=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
 return solid(g,geo,c,k,x,y,z)
}
function orb(g,x,y,z,rx,ry,rz,c,k=0,n=14){
 const geo=new T.SphereGeometry(1,n,max(6,floor(n*.62)))
 geo.scale(rx,ry,rz)
 return solid(g,geo,c,k,x,y,z)
}
function rod(g,a,b,r,c=metal,k=CHROME,r2=r,seg=10){
 const A=vec(...a),B=vec(...b),dir=B.clone().sub(A),p=A.add(B).multiplyScalar(.5)
 const m=solid(g,new T.CylinderGeometry(r2,r,dir.length(),seg),c,k,p.x,p.y,p.z)
 m.quaternion.setFromUnitVectors(up,dir.normalize())
 return m
}
function loop(g,x,y,z,r,tube,c=metal,k=CHROME,sweep=TAU,n=48){
 return solid(g,new T.TorusGeometry(r,tube,9,n,sweep),c,k,x,y,z)
}
function line(g,arr,r,c=metal,k=CHROME,n=18,m=8,closed=false){
 let spline=new T.CatmullRomCurve3(arr.map(a=>vec(...a)),closed)
 return solid(g,new T.TubeGeometry(spline,n,r,m,closed),c,k)
}
function panel(g,x,y,z,w,h,c,k=0,angle=0){
 let m=solid(g,new T.PlaneGeometry(w,h),c,k,x,y,z);m.rotation.y=angle;return m
}
function glass(g,x,y,z,w,h,angle=0){
 let m=mesh(g,new T.PlaneGeometry(w,h),glassMat,x,y,z,false)
 m.renderOrder=4;m.rotation.y=angle;return m
}
function surface(m,n,fn){
 let p=[],uv=[],idx=[]
 for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
   let s=i/m,t=j/n
   p.push(...fn(s,t));uv.push(s,t)
   if(i<m&&j<n){const a=j*(m+1)+i,b=a+m+1;idx.push(a,a+1,b,b,a+1,b+1)}
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
// Transform static strokes into the local space of their parent; leave articulated parts alone.
function batch(root,keep=false){
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert(),sets=[[],[]],trash=[]
 function gather(node){
  if(node!==root&&node.userData.animated)return
  if(node.material===mural){
    const geo=node.geometry.clone()
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,node.matrixWorld))
    const i=node.layers.isEnabled(1)?1:0
    if(!geo.index){
      let n=geo.attributes.position.count
      geo.setIndex(Array.from({length:n},(_,i)=>i))
    }
    geo.clearGroups()
    sets[i].push(geo);trash.push(node)
  }
  for(const child of node.children)gather(child)
 }
 gather(root)
 for(const node of trash){node.removeFromParent();node.geometry.dispose()}
 for(let i=0;i<2;i++)if(sets[i].length){
   const geometry=mergeGeometries(sets[i],false)
   mesh(root,geometry,mural,0,0,0,!!i)
   for(const g of sets[i])g.dispose()
 }
 if(keep)root.userData.animated=true
 return root
}
function active(g){g.userData.animated=true;return g}
