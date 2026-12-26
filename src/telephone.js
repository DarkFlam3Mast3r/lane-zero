// Enamel telephone kiosk. The glazed door and porcelain handset are articulated separately.
let phoneDoor,handset
function telephone(){
 const g=group(architecture,boothPos.x,-.051,boothPos.z,-.756)
 const enamel=0xe72818,fire=0xdb1b14,shadow=0x74172a,hi=0xfe4921
 const w=1.456,r=w/2
 block(g,0,.022,0,w+.236,.18,w+.236,0x214666,STUCCO,.038)
 block(g,0,.154,0,w+.042,.123,w+.042,shadow,PAINT,.025)
 block(g,0,.218,0,w-.041,.052,w-.041,0xa65643,PAINT)
 block(g,0,2.969,0,w+.035,.142,w+.035,fire,PAINT,.033)
 block(g,0,2.876,0,w-.225,.085,w-.225,0xf8e4be,PAINT)
 block(g,0,2.827,0,.685,.024,.598,0xffe39d,GLOW,.009)
 for(let x of [-1,1])for(let z of [-1,1]){
   const post=group(g,x*(r-.06),0,z*(r-.06))
   block(post,0,1.54,0,.139,2.861,.143,enamel,PAINT,.018)
   block(post,0,.413,0,.178,.518,.177,fire,PAINT,.018)
   block(post,0,.681,0,.172,.048,.172,hi,PAINT,.009)
   block(post,0,2.512,0,.165,.12,.163,fire,PAINT,.019)
   block(post,0,1.571,.072*z,.054,1.763,.021,hi,PAINT,.008)
   block(post,.072*x,1.571,0,.021,1.763,.054,hi,PAINT,.008)
 }
 for(let i=0;i<4;i++){
   const wall=group(g,0,0,0,i*PI/2),face=group(wall,0,0,r-.05)
   block(face,0,2.522,0,1.45,.087,.133,fire,PAINT,.011)
   block(face,0,2.571,.01,1.465,.034,.14,hi,PAINT,.008)
   block(face,0,2.732,-.026,1.232,.332,.092,enamel,PAINT,.018)
   block(face,0,2.733,.025,1.163,.248,.023,shadow,PAINT,.008)
   tag(face,0,2.733,.039,1.129,.191,i%2?'kioskSide':'kiosk',i%2?sidePrint:phonePrint,1.4)
   for(let j of [-1,1])block(face,0,2.733+.109*j,.065,1.172,.023,.026,0xf6421b,PAINT,.007)
   if(i===2){
     block(face,0,1.352,0,1.225,2.289,.086,fire,PAINT)
     block(face,0,1.552,-.051,.739,1.656,.085,0xb12716,PAINT,.007)
     block(face,0,1.545,.05,.921,1.317,.031,shadow,PAINT,.012)
     block(face,0,1.545,.066,.876,1.258,.027,enamel,PAINT,.01)
     continue
   }
   // Door opens to the left, its mullions remain visible in the reflection.
   let f=face
   if(i===0){
     phoneDoor=active(group(face,-.591,0,.017,-.365))
     f=group(phoneDoor,.585,0,0)
     for(let y of [.53,1.4,2.25])rod(face,[-.598,y-.072,.073],[-.598,y+.072,.073],.026,brass,PAINT)
   }
   for(let x of [-1,1])block(f,x*.555,1.356,0,.085,2.211,.083,enamel,PAINT,.013)
   block(f,0,.45,0,1.168,.474,.092,fire,PAINT,.021)
   block(f,0,.452,.047,.992,.33,.03,shadow,PAINT,.017)
   block(f,0,.451,.065,.946,.285,.031,enamel,PAINT,.015)
   glass(f,0,1.573,.002,1.059,1.824)
   for(let j of [-1,1])block(f,j*.173,1.555,0,.031,1.81,.048,enamel,PAINT,.006)
   for(let j=0;j<=5;j++){
     let y=.691+j*.351
     block(f,0,y,0,1.135,j===0||j===5?.062:.032,.061,enamel,PAINT,.006)
     block(f,0,y+.016,.031,1.063,.009,.005,hi,PAINT)
   }
   if(i===0){
     block(f,.498,1.343,.05,.093,.474,.021,shadow,PAINT,.008)
     block(f,.498,1.347,.064,.076,.454,.018,brass,PAINT,.01)
     line(f,[[.5,1.178,.04],[.5,1.21,.134],[.499,1.461,.134],[.5,1.489,.043]],.022,metal,CHROME,20)
     for(let y of [1.146,1.538])orb(f,.496,y,.076,.011,.011,.006,metal,CHROME)
   }
 }
 // The curved crown is four quadrants of a shallow hipped dome.
 block(g,0,2.993,0,1.582,.07,1.584,shadow,PAINT,.016)
 block(g,0,3.045,0,1.627,.07,1.63,hi,PAINT,.016)
 for(let k=0;k<4;k++){
   let edge=group(g,0,3.07,0,k*PI/2)
   solid(edge,surface(8,13,(u,v)=>[(u-.5)*1.565*(1.-v),.24*sin(v*1.555),.7825*(1.-v)]),enamel,PAINT)
   line(edge,Array.from({length:8},(_,j)=>[.78*(1-j/7),.24*sin(j/7*1.555),.78*(1-j/7)]),.013,hi,PAINT,17,6)
   for(let j=-5;j<=5;j++)block(edge,j*.08,-.121,.757,.045,.038,.007,shadow)
 }
 block(g,0,3.319,0,.231,.032,.231,fire,PAINT,.012)
 orb(g,0,3.35,0,.068,.053,.068,0xffaf52,PAINT)
 // Push-button payphone, coin return, cradle and coiled cord
 const pay=group(g,-.075,1.571,-.331)
 block(pay,0,0,0,.682,.886,.346,0x183c3f,PAINT,.058)
 block(pay,0,.035,.073,.636,.755,.327,0x2b9d80,PAINT,.049)
 block(pay,.051,.207,.241,.388,.144,.029,0x123239,PAINT,.009)
 block(pay,.029,.213,.258,.282,.079,.011,0xaaf6a2,LAMP)
 block(pay,.047,.211,.266,.196,.009,.006,0x34583e)
 tag(pay,.056,-.044,.249,.231,.272,'buttons',buttonArt,.3)
 block(pay,.259,-.025,.239,.089,.212,.037,0xdce8bf,PAINT,.013)
 block(pay,.258,.002,.26,.012,.137,.006,0x273534)
 block(pay,.238,-.241,.243,.135,.067,.048,0xcb5822,PAINT,.01)
 block(pay,-.01,-.315,.227,.251,.062,.018,0x13304a)
 block(pay,-.01,-.322,.24,.228,.027,.017,metal,CHROME)
 block(pay,-.239,0,.201,.127,.441,.156,0x0d353c,PAINT,.018)
 handset=active(group(pay,-.232,.01,.303))
 line(handset,[[0,-.26,.025],[0,-.15,.043],[0,.156,.043],[0,.235,.023]],.039,0x152034,PAINT,17,12)
 for(let y of [-.264,.238]){
   rod(handset,[0,y,-.052],[0,y,.066],.082,0x0b2633,PAINT,.056,15)
   orb(handset,0,y,.06,.061,.068,.034,0x10303e,PAINT)
 }
 const cord=[]
 for(let i=0;i<=160;i++){
   let f=i/160
   cord.push([-.23-.156*sin(f*PI)+f*.13+.019*sin(i*1.5),-.298-.656*sin(f*PI),.317-.132*f+.021*cos(i*1.5)])
 }
 line(pay,cord,.009,0x122330,FLAT,211,5)
 block(g,0,1.058,-.278,1.116,.052,.574,0xbb8661,PAINT,.023)
 block(g,0,1.002,-.32,1.119,.055,.435,shadow,PAINT)
 tag(g,.438,1.73,-.537,.277,.341,'fees',phoneSticker,.54)
 tag(g,-.035,2.263,-.536,.624,.127,'city',placard,.22)
 for(let j=0;j<3;j++){
   block(g,.278,1.093+j*.024,-.242,.221,.021,.292,[0xf5cb60,0x399c9d,0xf1dfbf][j],FLAT).rotation.y=j*.08
 }
 // A wall light and the loose wire that goes nowhere.
 line(g,[[0,2.932,-.635],[0,2.14,-.758],[.12,.329,-.782],[.378,.146,-.989],[.48,-.09,-1.292]],.026,0x233746,FLAT,32)
}
