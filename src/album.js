// These are photographs of this pool, printed from the same four fallback frames.
// A close-up should line up with the camera as it goes through the paper.
const photographs=[],printReady=[]
const pinboard=[2120,1112,(c,w,h,s,fill,dot,line,wave)=>{
 const writing='"KaiTi","Kaiti SC","STKaiti",serif'
 const chalk='#fffee0',butter='#ffe57e',coral='#ffb5a4',mint='#b1ece2'
 fill(0,0,w,h,'#124e4c')
 for(let i=0;i<640;i++){
   let x=rn(-140,w),y=rn(-10,h)
   c.globalAlpha=rn(.019,.072)
   line([[x,y],[x+rn(92,387),y+rn(-56,63)]],rn(2,61),choose(['#131c2f','#a4ebd6']))
 }
 c.globalAlpha=.95
 function word(str,x,y,size,color=chalk){
   let j=0
   for(const ch of str){
     c.save();c.translate(x+(j++-(str.length-1)/2)*size*1.143,y+rn(-3,3));c.rotate(rn(-.086,.086))
     s(ch,0,0,size,color,500,'normal',writing);c.restore()
   }
 }
 word('全班合影',1060,126,124,butter)
 word('三年二班',451,139,66,mint)
 word('暑期留念',1654,139,66,mint)
 wave(748,213,647,6,5,6,coral)
 word('数一数，大家都到齐了吗？',1060,944,56,chalk)
 wave(4,1034,2112,13,16,7,mint);wave(4,1075,2112,13,16,5,mint)
 const star=(x,y,r,color)=>{
   let a=[];for(let j=0;j<6;j++)a.push([x+r*sin(j*TAU*.4),y-r*cos(j*TAU*.4)])
   line(a,5,color)
 }
 star(141,151,42,coral);star(1905,155,39,butter);star(478,934,34,butter);star(1561,943,26,coral)
 for(let l of [0,1]){
   c.save()
   c.translate(l?1886:247,913);c.scale(l?-1:1,1)
   c.rotate(-.18);c.strokeStyle=l?butter:coral;c.lineWidth=6
   c.beginPath();c.ellipse(0,0,91,49,.045,0,TAU);c.stroke()
   dot(54,-9,9,chalk)
   line([[-88,0],[-146,-41],[-129,0],[-148,33],[-88,0]],6,l?butter:coral)
   for(let i=0;i<3;i++){
    c.beginPath();c.arc(113+i*37,-37-24*i,10+i*4,0,TAU);c.strokeStyle=mint;c.stroke()
   }
   c.restore()
 }
 for(let j=0;j<43040;j++){
   c.globalAlpha=rn(.031,.377)
   fill(rn(0,w),rn(0,h),rn(.5,2.58),rn(.41,2.35),choose(['#123b4a','#ffe8c1','#13483b']))
 }
 c.globalAlpha=1
}]
const printDate=i=>[824,106,(c,w,h,s,fill,dot,line)=>{
 const time=['16 : 34','18 : 47','00 : 16'][i]
 s('1999. 07. 00',233,53,57,'#315261',400,'italic','"KaiTi","Consolas",serif')
 s(time,633,53,55,'#a34931',400,'normal','"KaiTi","Consolas",serif')
}]
function memoryImage(card,i){
 const imageCanvas=document.createElement('canvas'),texture=new T.CanvasTexture(imageCanvas)
 const res=weak?576:1024
 imageCanvas.width=res;imageCanvas.height=res*9/16
 const g=imageCanvas.getContext('2d')
 g.fillStyle=['#91dbff','#fdb889','#3247a8'][i]
 g.fillRect(0,0,res,res*9/16)
 const base=stills[[0,1,3][i]]
 if(base){
   const image=new Image()
   let finish
   printReady.push(new Promise(resolve=>{finish=resolve}))
   image.onerror=()=>finish(false)
   image.onload=()=>{
     g.imageSmoothingQuality='high'
     g.drawImage(image,0,0,res,res*9/16)
     texture.needsUpdate=true;camDirty=true;finish(true)
   }
   image.src=base
 }
 texture.anisotropy=min(6,device.capabilities.getMaxAnisotropy())
 const photo=material(standardVertex,`
   uniform sampler2D historic;
   varying vec2 tex;varying vec3 P,N;
   void main(){
     vec3 v=normalize(cameraPosition-P);
     vec3 c=texture2D(historic,tex).rgb;
     vec3 tint=byTime(vec3(.954,.985,.951),vec3(1.,.902,.869),vec3(.894,.903,1.));
     vec3 vintage=mix(c,c*tint,.71)+vec3(.043,.027,.012);
     float up=smoothstep(.92,1.96,length(cameraPosition-P));
     float gloss=.022+.34*pow(1.-abs(dot(v,normalize(N))),4.);
     vec3 pixel=mix(c,vintage*.934+gloss,up);
     gl_FragColor=vec4(haze(pixel,P),1.);
   }
 `,{historic:unit(texture)},{side:T.DoubleSide})
 const pane=mesh(card,new T.PlaneGeometry(1.16,.6525),photo,0,.035,.013,false)
 pane.userData.index=i
 photographs.push(pane)
}
function classAlbum(){
 const saved=seed
 const p=group(study,-5.511,2.459,2.159,PI/2)
 block(p,0,0,0,4.666,2.46,.149,0x835238,WOOD,.023)
 block(p,0,0,.077,4.535,2.347,.048,0xe2b585,WOOD,.009)
 tag(p,0,0,.103,4.459,2.295,'classbook',pinboard,.84)
 block(p,0,-1.218,.132,4.661,.059,.274,0x9f623c,WOOD,.014)
 for(let s of [-1,1])for(let q of [-1,1])orb(p,2.289*s,1.185*q,.076,.023,.023,.009,metal,CHROME)
 const cord=x=>.443+.159*x*x/4.47
 line(p,Array.from({length:28},(_,j)=>{let x=-2.21+4.42*j/27;return [x,cord(x),.179]}),.009,0xdac79c,FABRIC,39,5)
 for(let j=0;j<3;j++){
    const x=(j-1)*1.433
    const card=group(p,x,cord(x)-.544,.176)
    card.rotation.z=[.079,-.032,-.067][j]
    block(card,0,0,0,1.26,.84,.019,0xfff9e8,FABRIC,.006)
    memoryImage(card,j)
    tag(card,0,-.345,.013,.948,.121,'printDate'+j,printDate(j),.65)
    const peg=group(p,x,cord(x)-.061,.191)
    peg.rotation.z=[.092,-.117,.053][j]
    block(peg,0,0,.031,.065,.223,.046,0xe8b578,WOOD,.01)
    block(peg,0,.009,-.014,.062,.188,.029,0xc0864c,WOOD,.011)
    for(let n of [-1,1])block(peg,0,n*.008,.053,.074,.006,.01,metal,CHROME)
    rod(peg,[-.045,0,.006],[.045,0,.006],.013,metal,CHROME)
 }
 for(let x of [-.847,-.696,-.563]){
   rod(p,[x,-1.177,.17],[x+.109,-1.177,.17],.012,x<-.71?white:0xffb897,FABRIC)
 }
 block(p,1.569,-1.142,.159,.301,.071,.138,0x284544,FABRIC,.008)
 block(p,1.569,-1.094,.159,.301,.031,.139,0x96633d,WOOD,.01)
 for(let x of [-2.209,2.209]){
   trailing(p,x,1.211,.162,1.27,.729,.042,true)
   cluster(p,x,-1.191,.201,.196,.116,.266,19)
 }
 for(let x of [-2.669,2.631])trailing(p,x,1.572,.115,1.97,.84,.236,true)
 batch(p)
 seed=saved
}
function photoApproach(i,amount){
 const card=photographs[i],q=card.getWorldQuaternion(new T.Quaternion())
 const center=card.getWorldPosition(vec()),out=vec(0,0,1).applyQuaternion(q)
 const finish=.697*min(1.,1.778/cam.aspect)
 return {p:center.addScaledVector(out,mix(1.37,finish,amount)),q,f:46.7}
}