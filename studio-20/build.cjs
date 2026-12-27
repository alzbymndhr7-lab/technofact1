const fs=require('fs')
eval(fs.readFileSync('dist/data.js','utf8')+';global.list=sites')
for(let s of [null,...global.list]){
const p=s?s.id+'/':'',base=s?'../':'./'
fs.mkdirSync('dist/'+p,{recursive:true})
fs.writeFileSync('dist/'+p+'index.html',`<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${s?s.name+' | '+s.type:'تكنو فاكت | معرض المواقع'}</title><link rel="stylesheet" href="${base}main.css"><body data-id="${s?.id||''}"><main></main><script src="${base}data.js"></script><script src="${base}app.js"></script></body></html>`)
}
