// Hand-lettered objects are canvas maps on real surfaces. Text remains sharp up close.
const posterCache=new Map()
function print(w,h,draw){
 const src=document.createElement('canvas');src.width=w;src.height=h
 const x=src.getContext('2d')
 x.lineJoin='round';x.lineCap='round'
 const rect=(a,b,d,e,c)=>{x.fillStyle=c;x.fillRect(a,b,d,e)}
 const dot=(a,b,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,TAU);x.fill()}
 const write=(s,a,b,size,c='#13457b',weight=700,style='normal',family='"Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif')=>{
  x.textAlign='center';x.textBaseline='middle';x.fillStyle=c
  x.font=style+' '+weight+' '+size+'px '+family;x.fillText(s,a,b)
 }
 const drawLine=(arr,width,c)=>{
   x.lineWidth=width;x.strokeStyle=c;x.beginPath();arr.forEach(([i,j],n)=>n?x.lineTo(i,j):x.moveTo(i,j));x.stroke()
 }
 const wave=(a,b,l,n,amp,width,c)=>{
   let arr=[]
   for(let i=0;i<=80;i++)arr.push([a+i/80*l,b+sin(i/80*TAU*n)*amp])
   drawLine(arr,width,c)
 }
 draw(x,w,h,write,rect,dot,drawLine,wave)
 const tex=new T.CanvasTexture(src)
 tex.anisotropy=min(8,device.capabilities.getMaxAnisotropy())
 return tex
}
function tag(g,x,y,z,w,h,key,draw,glow=0){
 const id=key+'_'+glow
 let mat=posterCache.get(id)
 if(!mat){
  const ink=Array.isArray(draw)?print(...draw):draw
  mat=material(standardVertex,pigmentShader+`
   varying vec2 tex;varying vec3 P,N;
   uniform sampler2D label;
   uniform float glow;
   void main(){
    if(bounce>.5&&P.y<-.01)discard;
    vec4 pix=texture2D(label,tex);
    if(pix.a<.36)discard;
    vec3 c=paintLight(pix.rgb,P,normalize(N),0.);
    float e=(.16+.31*phase().y+.734*phase().z+.18*ring)*glow;
    c=mix(c,pix.rgb*(1.04+.269*phase().z+.26*ring),min(e,1.));
    gl_FragColor=vec4(c,1.);
   }
  `,{label:unit(ink),glow:unit(glow)},{side:T.DoubleSide,polygonOffset:true,polygonOffsetUnits:-1,polygonOffsetFactor:-1})
  posterCache.set(id,mat)
 }
 return mesh(g,new T.PlaneGeometry(w,h),mat,x,y,z,false)
}
const cobalt='#16457d', carmine='#dc3323',paper='#fffae5',ocean='#0676a2'
const clockPrint=[768,768,(c,w,h,s,fill,dot,line)=>{
 dot(384,384,384,'#fffbe7');dot(384,384,369,'#f8f4db')
 for(let i=0;i<60;i++){
  let a=i*PI/30,d=sin(a),e=-cos(a),r=i%5?332:299
  line([[384+356*d,384+356*e],[384+r*d,384+r*e]],i%5?4:12,'#103658')
  if(i%5===0)s(''+(i===0?12:i/5),384+d*241,390+e*242,76,'#0e2a52',800,'normal','Arial,sans-serif')
 }
 s('S  U  M  M  E  R',384,257,19,'#32608a',600)
 s('防  水',384,510,21,'#41647c')
 dot(384,384,28,'#113459')
}]
const phonePrint=[1280,214,(c,w,h,s,fill,dot,line)=>{
 fill(0,0,w,h,'#fff4cd')
 s('T E L E P H O N E',w/2,h/2+7,123,'#391c28',800,'normal','Georgia,serif')
}]
const sidePrint=[1024,174,(c,w,h,s,fill,dot,line)=>{
 fill(0,0,w,h,'#fff4cd')
 s('公　用　电　话',w/2,h/2+6,112,'#371826',800)
}]
const warningArt=[540,685,(c,w,h,s,fill,dot,line,wave)=>{
 fill(0,0,w,h,paper)
 fill(0,0,w,66,cobalt);s('云 海 市 · 少 年 游 泳 馆',270,34,30,paper)
 const a=270,b=252
 dot(a,b,152,carmine);dot(a,b,126,paper)
 dot(337,280,22,cobalt)
 line([[148,190],[214,193],[281,251],[296,266]],31,cobalt)
 line([[172,225],[214,193]],17,cobalt)
 line([[271,260],[314,319],[358,342]],14,cobalt)
 wave(172,325,179,3,10,8,ocean)
 line([[178,159],[360,345]],28,carmine)
 s('禁止跳水',270,473,88,carmine,900)
 s('N O   D I V I N G',270,553,40,cobalt,900)
 fill(22,600,496,3,cobalt);s('闭馆后请勿独自下水',270,637,33,cobalt,500)
 for(let x of [16,w-16])for(let y of [16,h-16])dot(x,y,6,'#95acb4')
}]
const depthArt=[950,228,(c,w,h,s,fill,dot,line)=>{
 fill(0,0,w,h,'#f2f7de')
 fill(9,9,w-18,h-18,'#126eb0');fill(15,15,w-30,h-30,'#f2f7de')
 s('水 深',150,97,67);s('DEPTH',147,159,30)
 s('0.00',515,123,188,cobalt,800,'normal','Arial,sans-serif')
 s('m',821,147,94,cobalt)
}]
function poolNumber(n){
 return [480,500,(c,w,h,s,fill,dot,line,wave)=>{
  fill(0,0,w,h,'#f7f5d9');s(''+n,w*.5,250,410,'#12569a',900,'normal','Arial,sans-serif')
  wave(110,445,260,4,7,8,'#176798')
 }]
}
const phoneSticker=[364,436,(c,w,h,s,fill,dot,line)=>{
 fill(0,0,w,h,'#ffefd4');fill(0,0,w,82,carmine)
 s('市 内 通 话',w/2,42,38,paper)
 s('每次  0.20  元',w/2,137,42,'#232b48')
 line([[16,185],[348,185]],3,'#28435e')
 for(let [i,t] of ['提起听筒，投入硬币','听到拨号音后再拨号','无人接听，请按退币键'].entries())s(t,w/2,225+i*54,27,'#243250',500)
 s('急 救  1 2 0',182,398,32,carmine)
}]
const buttonArt=[530,624,(c,w,h,s,fill,dot,line)=>{
 fill(0,0,w,h,'#11273b')
 for(let i=0;i<12;i++){
   let x=i%3*172+12,y=floor(i/3)*152+15
   fill(x,y,156,140,'#90b9bf');fill(x+4,y+4,147,118,'#edebe0')
   s('123456789*0#'[i],x+79,y+66,98,'#193558',800,'normal','Arial,sans-serif')
 }
}]
const memoryArt=[576,735,(c,w,h,s,fill,dot,line,wave)=>{
 fill(0,0,w,h,paper)
 fill(18,18,w-36,h-36,'#7ed9ea')
 fill(18,337,w-36,380,'#168ccb')
 dot(413,156,88,'#fffabf')
 for(let k=0;k<5;k++)dot(58+k*48,192+sin(k*2)*10,rn(25,50),'#fffddd')
 for(let i=0;i<7;i++)wave(31,358+i*48,w-62,8,7,4,i%2?'#b3ffff':'#4db7df')
 c.save();c.translate(251,431);c.rotate(-.24);c.scale(1,.64)
 dot(0,0,153,'#fff7d9');dot(0,0,80,'#168ccb')
 for(let j=0;j<4;j++){c.beginPath();c.arc(0,0,116,j*PI/2-.2,j*PI/2+.4);c.strokeStyle='#fd4e2b';c.lineWidth=73;c.stroke()}
 c.restore()
 s('暑 假 泳 班',288,86,65,'#024c92',900)
 s('7.01 — 8.31',291,610,65,paper)
 s('报 名 处 　←　 一  楼',290,677,25,paper,700)
}]
const placard=[1200,235,(c,w,h,s,fill,dot,line,wave)=>{
 fill(0,0,w,h,'#0c61a0')
 wave(40,93,143,2.3,12,9,paper);wave(40,128,143,2.3,12,9,paper)
 s('云  海  市  少  年  游  泳  馆',704,91,72,paper)
 s('Y U N H A I    ·    M U N I C I P A L    P O O L',706,177,32,paper,500)
}]
const exitPrint=[735,210,(c,w,h,s,fill,dot,line)=>{
 fill(0,0,w,h,'#199c82')
 s('出  口',257,87,94,paper)
 s('E X I T',258,163,34,paper)
 line([[463,105],[655,105]],19,paper);line([[586,40],[660,105],[586,170]],19,paper)
}]
const lostPrint=[700,194,(c,w,h,s,fill)=>{
 fill(0,0,w,h,cobalt);s('失 物 招 领',350,75,83,paper)
 s('L O S T   &   F O U N D',350,149,31,paper,500)
}]
function clockProp(parent,x,y,z,r,ry=0){
 const g=group(parent,x,y,z,ry)
 rod(g,[0,0,-.08],[0,0,.064],r,deep,PAINT,r,52)
 loop(g,0,0,.078,r*.935,r*.065,0x275772,PAINT)
 loop(g,0,0,.075,r*.993,r*.016,metal,CHROME)
 tag(g,0,0,.086,1.82*r,1.82*r,'poolclock',clockPrint,.14)
 let hands=[]
 for(let k=0;k<3;k++){
   let arm=active(group(g,0,0,.098+k*.009)),len=r*[.47,.71,.79][k]
   block(arm,0,len*.416,0,r*[.057,.032,.015][k],len*1.16,.006,k===2?red:0x112c4a,FLAT)
   if(k===2)orb(arm,0,-len*.15,.001,.024,.024,.006,red)
   hands.push(arm)
 }
 orb(g,0,0,.13,.032,.032,.016,red,PAINT)
 stepFns.push(t=>{
   let seconds=sunTime()
   hands.forEach((a,i)=>a.rotation.z=-TAU*(i===2?floor(seconds):seconds)/[43200,3600,60][i])
 })
 return g
}
