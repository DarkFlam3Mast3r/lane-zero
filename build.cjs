const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild')
const here=__dirname
const license=path.resolve(path.dirname(require.resolve('three')),'../LICENSE')
const read=s=>fs.readFileSync(path.resolve(here,s),'utf8')
const source='engine materials cards hall telephone garden keepsakes soda fish motes rain water optics school album room audio story tour controls launch'.split(' ')
const url='https://darkflam3mast3r.github.io/lane-zero/'
const sharing=`<link rel="preload" href="assets/fallback-room.jpg" as="image" fetchpriority="high">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:title" content="第零泳道 · 星期八">
<meta property="og:description" content="七月零日。放学后的教室里，旧电视还在播放一座空无一人的泳馆。">
<meta property="og:image" content="${url}assets/fallback-room.jpg">
<meta property="og:image:width" content="1920">
<meta property="og:image:height" content="1080">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image">`
function asset(name,online){
 if(online)return 'assets/'+name
 const mime=name.endsWith('.png')?'png':'jpeg'
 return 'data:image/'+mime+';base64,'+fs.readFileSync(path.join(here,'assets',name)).toString('base64')
}
function pack(extra='',online=false){
 const src=source.map(s=>read('src/'+s+'.js')).join('\n')+'\n'+extra
 const code=esbuild.buildSync({stdin:{contents:src,resolveDir:here,sourcefile:'dream.js'},bundle:true,write:false,legalComments:'inline',target:'es2020',minify:true}).outputFiles[0].text.replace(/[ \t]+$/gm,'')
 return read('src/shell.html')
   .replace('<!--page-meta-->',online?sharing:'')
   .replace('/*copyright*/',()=>read(license))
   .replace(/@asset\(([^)]+)\)/g,(_,name)=>asset(name,online))
   .replace('/*program*/',()=>code.replace(/<\/script/ig,'<\\/script'))
}
module.exports=pack
if(require.main===module){
 fs.mkdirSync(path.join(here,'dist'),{recursive:true})
 for(const online of [false,true]){
   const html=pack('',online),file=online?'index.html':'dist/第零泳道.html'
   fs.writeFileSync(path.join(here,file),html)
   console.log(file+' · '+(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB')
 }
}