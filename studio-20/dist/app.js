const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],main=$('main'),s=sites.find(e=>e.id===document.body.dataset.id)
const img=(i,j)=> (s?'../':'')+'img/'+(j===undefined?'h'+i:'p'+(i*3+j))+'.webp'
const money=n=>Number(n.toFixed(2)).toLocaleString('en-US')+' د.أ'
const html=(arr,fn)=>arr.map(fn).join('')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function gallery(){
 document.body.className='gallery'
 const cats=['الكل',...new Set(sites.map(a=>a.cat))]
 main.innerHTML=`<header><strong><i>✳</i> تكنو فاكت</strong><span>معرض المواقع</span><a href="#list">تصفّح الكل (٢٠)</a></header>
 <section id="feature"></section>
 <section id="list"><div class="row"><h2>استكشف المواقع</h2><input id="search" type="search" placeholder="ابحث عن موقع أو نشاط" aria-label="البحث"></div>
 <nav>${html(cats,(c,i)=>'<button data-c="'+i+'">'+c+'</button>')}</nav><div id="grid"></div></section>
 <footer>تكنو فاكت　 /　 ٢٠ تجربة تفاعلية · جميع الأسماء والأسعار لأغراض العرض</footer>`
 const picks=[0,3,4,8,16];let active=0,cat=0
 function feature(){
 let a=sites[picks[active]]
 $('#feature').innerHTML=`<img src="${img(a.i)}" alt="${a.type}"><div class="focus"><small>اختيار المعرض　 /　 ${a.type}</small><h1>${a.name}</h1><p>${a.line}</p><a class="primary" href="${a.id}/">افتح الموقع</a></div><div class="pager">${html(picks,(n,j)=>'<button aria-label="'+sites[n].name+'" aria-pressed="'+(active===j)+'"><img src="'+img(n)+'" alt=""></button>')}</div>`
 all('.pager button').forEach((b,j)=>b.onclick=()=>{active=j;feature()})
 }
 function grid(){
 all('nav button').forEach((b,j)=>b.setAttribute('aria-pressed',cat===j))
 const clean=x=>x.normalize('NFD').replace(/[ـً-ٟ]/g,'').toLowerCase()
 const found=sites.filter(a=>(!cat||a.cat===cats[cat])&&clean([a.name,a.type,a.cat,a.id,a.items].join(' ')).includes(clean($('#search').value.trim())))
 $('#grid').innerHTML=html(found,a=>`<a href="${a.id}/" style="--tone:${a.palette[2]}"><img loading="lazy" src="${img(a.i)}" alt=""><div><small>${a.type}</small><h3>${a.name}</h3></div></a>`)||'<p>ما لقينا نتائج. جرّب كلمة ثانية.</p>'
 }
 all('nav button').forEach((b,j)=>b.onclick=()=>{cat=j;grid()});$('#search').oninput=grid
 feature();grid()
}
function store(){
 const {i,id,name,type,line,desc,action,items,option,opts,palette,style,mark}=s
 const [bg,fg,accent]=palette
 const booking=[13,14,15,16,17,18].includes(i),mall=i===2,one=[1,7,9,11,12,17,19].includes(i)
 const listName=mall?'مساري':booking?'حجوزاتي':'السلّة',saveName=mall?'أضف للمسار':booking?'أضف للحجوزات':'أضف للسلّة'
 const special={7:'عبارة الكيكة',9:'رسالة الإهداء',10:'حرفان على العلبة',19:'اسم الأليف'}[i]
 const amount={15:'أيام الإيجار',16:'المسافرون',17:'الليالي'}[i]||'الكمية'
 const timing=booking&&![15,17].includes(i),date=new Date(),today=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
 let basket=[],chosen=0,variant=0,qty=1
 try{basket=JSON.parse(localStorage['tf_'+id]||'[]')}catch{}
 document.body.className='shop '+style+' '+id+(one?' light':'')
 document.body.style.cssText='--bg:'+bg+';--fg:'+fg+';--a:'+accent+';--ink:'+([1,7,9,11,12,17,19].includes(i)?'#fff':'#161511')
 if(i===0)document.body.style.setProperty('--ink','#220d04')
 main.innerHTML=`<header><a class="brand" href="#top"><i>${mark}</i>${name}</a><a class="galleryLink" href="../">المعرض</a><a class="menuLink" href="#catalog">${action}</a><button id="bag">${listName} <b></b></button></header>
 <section id="top"><div class="visual"><img src="${img(i)}" alt="${type}"></div><canvas></canvas>
 <div class="copy"><small>${type}</small><h1>${name}</h1><h2>${line}</h2><p>${desc}</p><a class="primary" href="#catalog">${action}</a></div>
 <div class="strip">${html(items,([n],j)=>`<button data-j="${j}"><img src="${img(i,j)}" alt=""><span>${n}</span></button>`)}</div></section>
 <section id="catalog"><small>${name}　 /　 ${type}</small><h2>${action}</h2>
 <div class="choices">${html(items,([n,d,p],j)=>`<button data-j="${j}"><img src="${img(i,j)}" alt=""><strong>${n}</strong><span>${d}</span>${mall?'':'<b>'+money(+p)+'</b>'}</button>`)}</div>
 <div class="configure"><div class="product"><img alt=""><span id="note"></span></div>
 <form id="order"><h2></h2><p id="details"></p>
 <label>${option}</label><div class="options">${html(opts,([n],j)=>'<button type="button" data-v="'+j+'">'+n+'</button>')}</div>
 ${special?`<label>${special} · اختياري<input id="personal" maxlength="${i===10?2:40}" placeholder="اكتب هنا"></label>`:''}
 ${booking?`<label>${i===17?'تاريخ الوصول':i===15?'تاريخ الاستلام':'التاريخ'}<input type="date" min="${today}" value="${today}" required id="day"></label>`:''}
 ${timing?`<label>الوقت<select id="time"><option>10:00</option><option>13:00</option><option>16:00</option><option>18:00</option></select></label>`:''}
 ${i===11?'<label>عرض المساحة عندك بالسنتيمتر<input type="number" min="1" max="9999" id="room"></label>':''}
 ${i===18?'<label>نسبة الدفعة الأولى<input id="down" type="range" min="5" max="80" value="20" step="5"></label>':''}
 ${!mall&&(!booking||[15,16,17].includes(i))?`<div class="row"><label>${amount}</label><div class="counter"><button type="button" id="less">−</button><b id="num">1</b><button type="button" id="more">+</button></div></div>`:''}
 <p id="extra" aria-live="polite"></p><div class="row total"><strong id="price"></strong><button class="primary">${saveName}</button></div>
 </form></div></section>
 <footer><a href="../">معرض تكنو فاكت</a>　 /　 نموذج تجريبي · لا تُرسل طلبات أو حجوزات فعلية</footer>
 <dialog><button class="close" aria-label="إغلاق">×</button><div id="inside"></div></dialog>`
 const dialog=$('dialog'),inside=$('#inside'),val=k=>$(k)?.value||''
 function cost(){let p=+items[chosen][2],v=opts[variant][1];return v.startsWith('x')?p*Number(v.slice(1))*qty:p*qty+(+v)*(i===15?1:qty)}
const hints=[
 ['خفيف','حار','نار'],['استلام من العبدلي','استلام من الصويفية'],null,['أسود','فضي','أزرق'],['صندوق واحد','أكياس منفصلة'],['بدون سكّر','وسط','حلو'],['عجينة رفيعة','عجينة سميكة'],null,['للاستخدام الشخصي','تغليف هدية'],null,null,null,['رباط أبيض','رباط أسود'],null,null,null,null,null,null,null
 ][i]
 let detail=i===3?2:0
 if(hints){
 let extras=document.createElement('div')
 extras.innerHTML='<label>'+({0:'درجة الحرارة',1:'الفرع',3:'اللون',4:'التعبئة',5:'السكّر',6:'العجينة',8:'تقديم العطر',12:'الرباط'})[i]+'</label><div class="options">'+html(hints,(v,j)=>'<button type="button" data-opt="'+j+'">'+v+'</button>')+'</div>'
 $('.options').after(extras)
 all('[data-opt]').forEach((b,j)=>b.onclick=()=>{detail=j;refresh()})
 }
 function refresh(){
 all('[data-opt]').forEach((b,j)=>b.setAttribute('aria-pressed',j===detail))
 if(i===3)$('.product img').style.filter=['grayscale(1) brightness(.64)','grayscale(1) brightness(1.32)','none'][detail]
 if(i===6)$('.product img').style.transform='scale('+[.8,.9,1][variant]+') rotate('+(variant*16)+'deg)'
 if(i===0)$('.product img').style.filter='saturate('+(1+.25*detail)+')'
 if(i===8)$('.product img').style.transform='scale('+[.86,.94,1][variant]+')'

 const [n,d]=items[chosen]
 all('[data-v]').forEach((b,j)=>b.setAttribute('aria-pressed',j===variant))
 all('.choices button').forEach((b,j)=>b.setAttribute('aria-pressed',j===chosen))
 $('#order h2').textContent=n;$('#details').textContent=d
 if($('#num'))$('#num').textContent=qty
 $('#price').textContent=mall?'':money(cost())
 $('#note').textContent=val('#personal')
 const end=new Date((val('#day')||today)+'T12:00:00');end.setDate(end.getDate()+qty)
 const space=+val('#room')-[210,110,85][chosen],pct=+val('#down')
 $('#extra').textContent=({
 0:['صوص جمر المدخّن','شيدر مضاعف وصوص جمر','صلصة الثوم والليمون'][chosen],
 1:'منتجات عناية فقط · الاستلام من الفرع المختار',
 2:'المسار يرتّب المحطات من الأرضي للأعلى',
 3:[['٢٥٦ جيجا · ٨ جيجا رام','٥١٢ جيجا · ١٢ جيجا رام'],['٦ ساعات · شحن سلكي','٨ ساعات · شحن لاسلكي'],['٥ أيام · ٤٠ مم','٧ أيام · ٤٤ مم']][chosen][variant],
 4:'الوزن الكلّي '+([1,2,5][variant]*qty)+' كغم',
 5:'عدد جرعات القهوة في الكوب '+(variant+1),
 6:'تكفي تقريباً '+([2,3,5][variant]*qty)+' أشخاص',
 7:'تكفي '+(6*(variant+1)*qty)+' ضيوف',
 8:['المقدمة فلفل وردي · القلب أرز · القاعدة عود','المقدمة برتقال · القلب عنبر · القاعدة فانيلا','المقدمة ليمون · القلب ورد · القاعدة مسك'][chosen],
 11:val('#room')?(space<0?'تحتاج عرض إضافي '+-space+' سم':'المساحة المتبقية '+space+' سم'):'',
 12:'طول القدم التقريبي '+[24,24.5,25,26,26.5,27.5,28][variant]+' سم',
 14:'سعر الحصة ضمن الباقة '+money(cost()/[1,4,8][variant]),
 15:'تاريخ الإرجاع '+end.toLocaleDateString('ar-JO'),
 16:'لكل مسافر '+money(cost()/qty),
 17:'تاريخ المغادرة '+end.toLocaleDateString('ar-JO'),
 18:'دفعة أولى '+pct+'٪ · '+money(cost()*pct/100)
 })[i]||''
 }
 function fly(from,to,section){
 if(reduced){section.scrollIntoView();return}
 let start=from.getBoundingClientRect(),end=to.getBoundingClientRect()
 let goal=Math.min(document.documentElement.scrollHeight-innerHeight,section.getBoundingClientRect().top+scrollY-20)
 const clone=from.cloneNode()
 Object.assign(clone.style,{position:'fixed',zIndex:12,width:start.width+'px',height:start.height+'px',left:start.left+'px',top:start.top+'px',borderRadius:'18px',pointerEvents:'none',boxShadow:'0 20px 80px #0004'})
 document.body.append(clone)
 let xx=end.left-start.left,yy=end.top+scrollY-goal-start.top
 clone.style.transformOrigin='top left'
 const move=clone.animate([{transform:'none'},{transform:'translate('+xx+'px,'+yy+'px) scale('+end.width/start.width+','+end.height/start.height+')',opacity:1,offset:.82},{transform:'translate('+xx+'px,'+yy+'px) scale('+end.width/start.width+','+end.height/start.height+')',opacity:0}],{easing:'cubic-bezier(.23,.7,.22,1)',duration:800})
 move.onfinish=()=>clone.remove()
 window.scrollTo({top:goal,behavior:'smooth'})
 }
 function pick(j){
 chosen=j
 $('.product img').src=img(i,j);$('.product img').alt=items[j][0]
 $('.product').animate?.([{opacity:.35,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:reduced?0:480})
 refresh()
 }
 all('[data-j]').forEach(b=>b.onclick=()=>{pick(+b.dataset.j);fly(b.querySelector('img'),$('.product img'),$('.configure'))})
 all('[data-v]').forEach(b=>b.onclick=()=>{variant=+b.dataset.v;refresh()})
 if($('#more')){$('#more').onclick=()=>{qty=Math.min(qty+1,30);refresh()};$('#less').onclick=()=>{qty=Math.max(qty-1,1);refresh()}}
 $('#order').oninput=refresh
 function persist(){
 $('#bag b').textContent=basket.length
 try{localStorage['tf_'+id]=JSON.stringify(basket)}catch{}
 }
 function show(){
 inside.innerHTML='<h2>'+listName+'</h2>'
 basket.forEach(({j,info,price},k)=>{
 let row=document.createElement('div');row.className='entry'
 row.innerHTML=`<img src="${img(i,j)}" alt=""><div><strong>${items[j][0]}</strong><p></p>${mall?'':money(price)}</div><button>حذف</button>`
 row.querySelector('p').textContent=info
 row.querySelector('button').onclick=()=>{basket.splice(k,1);persist();show()}
 inside.append(row)
 })
 if(basket.length){
 let bottom=document.createElement('div')
 bottom.innerHTML=(mall?'':`<h3>${i===18?'قيمة العقارات':'المجموع'}　${money(basket.reduce((a,b)=>a+b.price,0))}</h3>`)+
 '<p>محاكاة فقط، دون دفع أو إرسال بيانات.</p><button class="primary">'+(mall?'اعرض خطتي':booking?'تأكيد الحجز التجريبي':'تأكيد الطلب التجريبي')+'</button>'
 inside.append(bottom)
 bottom.querySelector('button').onclick=()=>{
 if(mall){inside.innerHTML='<h2>خطة زيارتي</h2>'+html(basket,r=>'<p>'+items[r.j][0]+' · '+items[r.j][1]+'</p>')+'<button class="primary">تعديل المسار</button>';inside.querySelector('button').onclick=show;return}
 inside.innerHTML='<h2>اكتملت التجربة</h2><p>لم يتم إرسال أي بيانات أو خصم أي مبلغ.</p><button class="primary">العودة</button>';inside.querySelector('button').onclick=()=>dialog.close();basket=[];persist()
 }
 }else{inside.innerHTML+='<p>ما في اختيارات لسه.</p><button class="primary">'+action+'</button>';inside.querySelector('button').onclick=()=>{dialog.close();$('#catalog').scrollIntoView()}}
 if(!dialog.open)dialog.showModal()
 }
 $('#bag').onclick=show;$('.close').onclick=()=>dialog.close()
 $('#order').onsubmit=e=>{
 e.preventDefault()
 const info=[mall?items[chosen][1]:'',opts[variant][0],hints?.[detail],val('#personal'),val('#day'),val('#time'),$('#num')?amount+' '+qty:'',i===18?$('#extra').textContent:''].filter(Boolean).join(' · ')
 if(mall)basket=basket.filter(r=>r.j!==chosen)
 basket.push({j:chosen,info,price:cost()})
 if(mall)basket.sort((a,b)=>a.j-b.j)
 persist();show()
 }
 pick(0);persist();if(!reduced)animate(i,accent)
}
function animate(i,accent){
 const c=$('canvas'),g=c.getContext('2d'),v=$('.visual img'),section=$('#top')
 let w,h,dx=0,dy=0,x=0,y=0,running=false
 function resize(){w=c.width=c.clientWidth;h=c.height=c.clientHeight}
 resize();addEventListener('resize',resize)
 section.onpointermove=section.onpointerdown=e=>{dx=e.clientX/w-.5;dy=e.clientY/h-.5}
 section.onpointerleave=()=>{dx=dy=0}
 const particles=Array.from({length:46},()=>[Math.random(),Math.random(),Math.random(),Math.random()])
 function frame(t){
 if(!running)return
 let scroll=Math.min(1,scrollY/h)
 x+=(dx-x)*.07;y+=(dy-y)*.07
 v.style.transform='scale('+(1.067+scroll*.14+.012*Math.sin(t/1700))+') translate('+x*4+'%,'+y*4+'%)'
 g.clearRect(0,0,w,h);g.strokeStyle=g.fillStyle=accent
 for(const [a,b,z,d] of particles){
 let px=w*a+Math.sin(t/2400+9*d)*19+x*z*35,py=h*((b+1-(t/33000*(z+.23))%1)%1)
 let r=1+z*2
 g.globalAlpha=(.4+.32*Math.sin(9*a+t/970))*(document.body.classList.contains('light')?.53:1)
 g.save();g.translate(px,py);g.beginPath()
 if([1,17,19].includes(i)){g.arc(0,0,r*3,0,7);g.stroke()}
 else if([4,9,7].includes(i)){g.rotate(t/1900+z*9);g.ellipse(0,0,r*1.2,r*2.7,0,0,7);g.fill()}
 else if([3,12,14,15].includes(i)){g.rotate(i===15?-.09:-.65);g.fillRect(0,0,10+r*7,1)}
 else if([8,10,2].includes(i)){g.rotate(t/1400);g.fillRect(-r*2,0,r*4,1);g.fillRect(0,-r*2,1,r*4)}
 else if([0,6,5].includes(i)){g.rotate(.35);g.fillStyle=z>.5?'#ff9e42':'#ffdc85';g.ellipse(0,0,r*.55,r*1.65,0,0,7);g.fill()}
 else {g.arc(0,0,r*.65,0,7);g.fill()}
 g.restore()
 }
 requestAnimationFrame(frame)
 }
 new IntersectionObserver(([e])=>{if(e.isIntersecting&&!running){running=true;requestAnimationFrame(frame)}else if(!e.isIntersecting)running=false}).observe(section)
}
s?store():gallery()
