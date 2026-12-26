// Run from studio-20 with Node 18+. No dependencies.
const fs = require('node:fs')
const read = p => fs.readFileSync('dist/'+p,'utf8')
const dataURI = (p,mime) => 'data:'+mime+';base64,'+fs.readFileSync('dist/'+p).toString('base64')
const css = read('main.css').replace(/url\((Noto[^)]+\.ttf)\)/g,(_,f)=>'url('+dataURI(f,'font/ttf')+')')
const rows = read('data.js').split('`')[1].split('\n')
if(rows.length!==20) throw Error('Check data.js format before exporting')
for (const [i,row] of rows.entries()) {
 const id=row.split('|')[0]
 if(!/^[a-z]+$/.test(id))throw Error('Invalid ID')
 const media = ['h'+i,'p'+(3*i),'p'+(3*i+1),'p'+(3*i+2)].map(n=>dataURI('img/'+n+'.webp','image/webp'))
 const js = read('app.js').replace(/^const img=.*$/m,()=> 'const img=(_,j)=>media[j===undefined?0:j+1]')
   .replaceAll('href="../"','href="../index.html"')
 const html = read(id+'/index.html')
   .replace(/<link rel="stylesheet"[^>]+>/,()=>'<style>'+css+'</style>')
   .replace(/<script[\s\S]*<\/script>/,()=>'<script>const media='+JSON.stringify(media)+';\n'+read('data.js')+'\n'+js+'\n</script>')
 const dir='standalone/'+id
 fs.mkdirSync(dir,{recursive:true})
 fs.writeFileSync(dir+'/index.html',html)
}
fs.copyFileSync('NOTO-LICENSE.txt','standalone/NOTO-LICENSE.txt')
