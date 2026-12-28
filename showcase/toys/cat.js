'use strict';
const Cat=window.Cat={
  coats:{black:['#1d1c22','#121116','#5d5a68','#f2c94c','#3a3842'],ginger:['#dd8a3c','#b76a28','#7a4214','#79a85a','#f6dcb8'],gray:['#8a8f98','#6b7078','#3f434a','#e0b04a','#e9ebee']},
  pose:{
    stand:{hx:-33,hy:-44,sx:27,sy:-45,nx:51,ny:-67,ha:0,f1x:29,f1y:0,f2x:23,f2y:0,b1x:-33,b1y:0,b2x:-39,b2y:0,lg:1,ta:-2.5,tc:.16,eye:1,hr:18,sr:16},
    sit:{hx:-15,hy:-21,sx:7,sy:-46,nx:17,ny:-75,ha:0,f1x:15,f1y:0,f2x:9,f2y:0,b1x:7,b1y:0,b2x:1,b2y:0,lg:.92,ta:2.9,tc:-.42,eye:1,hr:21,sr:15},
    sleep:{hx:-22,hy:-18,sx:12,sy:-15,nx:27,ny:-14,ha:.30,f1x:30,f1y:0,f2x:22,f2y:0,b1x:-2,b1y:0,b2x:-8,b2y:0,lg:.5,ta:2.75,tc:-.50,eye:0,hr:19,sr:16},
    crouch:{hx:-29,hy:-31,sx:25,sy:-22,nx:46,ny:-32,ha:.1,f1x:34,f1y:0,f2x:27,f2y:0,b1x:-22,b1y:0,b2x:-28,b2y:0,lg:.78,ta:-3.0,tc:.05,eye:1.15,hr:18,sr:15},
    rise:{hx:-31,hy:-38,sx:27,sy:-56,nx:49,ny:-76,ha:-.2,f1x:54,f1y:-46,f2x:49,f2y:-38,b1x:-62,b1y:-8,b2x:-56,b2y:-2,lg:1,ta:2.7,tc:.06,eye:1.15,hr:17,sr:15},
    fall:{hx:-29,hy:-56,sx:25,sy:-46,nx:47,ny:-54,ha:.2,f1x:42,f1y:-8,f2x:35,f2y:-4,b1x:-44,b1y:-24,b2x:-38,b2y:-18,lg:1,ta:-2.1,tc:.10,eye:1.2,hr:17,sr:15},
    held:{hx:-7,hy:-28,sx:2,sy:-82,nx:15,ny:-99,ha:-.1,f1x:21,f1y:-52,f2x:14,f2y:-48,b1x:12,b1y:12,b2x:2,b2y:17,lg:1,ta:1.75,tc:-.10,eye:1.3,hr:18,sr:15}},
  draw(g,p,o){
    const [C,D,OL,EY,LT]=Cat.coats[o.coat]||Cat.coats.black,t=o.t||0,parts=[];
    const cap=(x1,y1,r1,x2,y2,r2,f)=>parts.push(()=>{const a=Math.atan2(y2-y1,x2-x1),d=Math.hypot(x2-x1,y2-y1)||.01,b=Math.acos(Math.max(-1,Math.min(1,(r1-r2)/d)));g.beginPath();g.arc(x1,y1,r1,a+b,a-b);g.arc(x2,y2,r2,a-b,a+b);g.closePath();return f;});
    const leg=(x,y,fx,fy,l1,l2,s,r,f)=>{fy-=4;l1*=p.lg;l2*=p.lg;let dx=fx-x,dy=fy-y,d=Math.hypot(dx,dy)||.01;const m=l1+l2-.5;if(d>m){fx=x+dx/d*m;fy=y+dy/d*m;dx=fx-x;dy=fy-y;d=m;}
      const q=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-q*q)),kx=x+dx/d*q-s*dy/d*h,ky=Math.min(y+dy/d*q+s*dx/d*h,o.air?99:-5);
      cap(x,y,r,kx,ky,r*.66,f);cap(kx,ky,r*.66,fx,fy,4.6,f);parts.push(()=>{g.beginPath();g.ellipse(fx+3,fy+.4,7.4,4.2,0,0,7);return f;});};
    // tail
    let a=p.ta,x=p.hx-p.hr*.62,y=p.hy-p.hr*(p.hy>-26?-.45:.35);const fl=p.hy>-26&&!o.air;for(let i=0;i<9;i++){const w=Math.sin(t*2.1-i*.55)*.07*(o.wag||1),nx=x+Math.cos(a)*8.6,ny=fl?Math.min(-5,y+Math.sin(a)*8.6):y+Math.sin(a)*8.6;cap(x,y,5.4-i*.13,nx,ny,5.3-i*.13,C);x=nx;y=ny;a+=p.tc+w;}
    leg(p.sx-2,p.sy+7,p.f2x,p.f2y,22,22,1,8,D);leg(p.hx+3,p.hy+4,p.b2x,p.b2y,23,24,-1,11,D);
    cap(p.hx,p.hy,p.hr,p.sx,p.sy,p.sr,C);cap(p.hx+4,p.hy+4,p.hr-2,p.sx-6,p.sy+4,p.sr-1,C);
    leg(p.hx,p.hy+3,p.b1x,p.b1y,23,24,-1,13,C);leg(p.sx,p.sy+6,p.f1x,p.f1y,22,22,1,9,C);
    cap(p.sx+1,p.sy-1,p.sr-2,p.nx-3,p.ny+3,10.5,C);
    const hx=p.nx,hy=p.ny,hd=f=>{g.translate(hx,hy);g.rotate(p.ha);f();g.rotate(-p.ha);g.translate(-hx,-hy);};
    const ear=(s,f)=>parts.push(()=>{g.beginPath();hd(()=>{g.moveTo(s*14.5+2,-4);g.quadraticCurveTo(s*15+2,-19,s*12.5+2+(o.flick&&s>0?3:0),-24);g.quadraticCurveTo(s*6+2,-20,s*2+2,-11);g.closePath();});return f;});
    ear(-1,C);ear(1,C);parts.push(()=>{g.beginPath();hd(()=>g.ellipse(2,0,17,14.2,0,0,7));return C;});
    g.lineJoin='round';for(const q of parts){q();g.strokeStyle=OL;g.lineWidth=2.6;g.stroke();}
    for(const q of parts){g.fillStyle=q();g.fill();}
    // coat marks
    if(o.coat!=='black'){g.strokeStyle=D;g.lineWidth=3.4;g.lineCap='round';for(let i=0;i<5;i++){const k=.12+i*.19,bx=p.hx+(p.sx-p.hx)*k,by=p.hy+(p.sy-p.hy)*k-p.hr+4;g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx-3,by+6,bx-1,by+11);g.stroke();}hd(()=>{for(const s of [-4,2,8]){g.beginPath();g.moveTo(s,-12.5);g.lineTo(s+(s-2)*-.1,-7.5);g.stroke();}});}
    hd(()=>{
      g.fillStyle=o.coat==='black'?'#6b4a52':'#e9a9a0';for(const s of [-1,1]){g.beginPath();g.moveTo(s*12+2,-8);g.lineTo(s*11.8+2,-19);g.lineTo(s*5.4+2,-12.5);g.fill();}
      if(o.coat!=='black'){g.fillStyle=LT;g.beginPath();g.ellipse(4,6.6,8.6,5.6,0,0,7);g.fill();}
      const L=o.look||[0,0],e=Math.max(0,p.eye*(o.blink?0:1));
      for(const s of [-1,1]){const ex=3+s*7.2,ey=-1;if(e<.25){g.strokeStyle=o.coat==='black'?'#a39fb0':OL;g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.arc(ex,ey-1.5,3.8,.35,Math.PI-.35);g.stroke();continue;}
        g.save();g.beginPath();g.ellipse(ex,ey,4.7,4.9*Math.min(1.15,e),0,0,7);g.fillStyle=EY;g.fill();g.clip();g.fillStyle='#0b0a0d';g.beginPath();g.ellipse(ex+L[0]*2.1,ey+L[1]*1.7,o.hunt?3.4:2.1,4.2,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(ex+L[0]*2+1.1,ey-1.7,1.05,0,7);g.fill();g.restore();}
      g.fillStyle='#d98a8a';g.beginPath();g.moveTo(1.6,4.2);g.lineTo(5.6,4.2);g.lineTo(3.6,6.4);g.fill();
      g.strokeStyle=o.coat==='black'?'#a39fb0':OL;g.lineWidth=1.1;g.beginPath();g.moveTo(3.6,6.4);g.quadraticCurveTo(2.6,9,0,8.4);g.moveTo(3.6,6.4);g.quadraticCurveTo(4.6,9,7.2,8.4);g.stroke();
      g.lineWidth=.8;g.globalAlpha=.75;for(const s of [-1,1])for(const k of [-1,1]){g.beginPath();g.moveTo(3.6+s*8,6+k);g.lineTo(3.6+s*21,5+k*3.6);g.stroke();}g.globalAlpha=1;});
  }};
Toys.add('cat',{title:'قطة',tip:'اضغط في أي مكان فتلحقك القطة. امسكها واحملها، أو اتركها تنام.',tilt:true,start(c){
  const {W,H}=c,sc=c.desk?1:Math.min(1.25,Math.max(.8,W/900)),floor=H-c.pad.bottom-(c.desk?0:Math.max(26,H*.05));
  let plats=[{id:'floor',x1:0,x2:W,y:floor}];
  if(!c.desk)room();
  function room(){const k=c.show(c.canvas()),g=k.getContext('2d'),r=Toys.rand(9);g.scale(c.dpr,c.dpr);const T=c.pad.top,nar=W<700;
    g.fillStyle='#d8c7ac';g.fillRect(0,0,W,H);g.fillStyle='#d0bd9f';for(let x=0;x<W;x+=56)g.fillRect(x,0,26,H);
    const fl=floor-10;g.fillStyle='#f0e6d3';g.fillRect(0,fl-24,W,24);g.fillStyle='#9a6b43';g.fillRect(0,fl,W,H);g.fillStyle='#85592f';for(let y=fl+16;y<H;y+=22)g.fillRect(0,y,W,2);
    const wx=nar?W*.08:W*.36,ww=nar?W*.42:W*.24,wy=T+H*.05,wh=H*(nar?.2:.34);g.fillStyle='#f7f0e2';g.fillRect(wx-12,wy-12,ww+24,wh+24);g.fillStyle='#8fbfd6';g.fillRect(wx,wy,ww,wh);g.save();g.beginPath();g.rect(wx,wy,ww,wh);g.clip();
    g.fillStyle='#fff';for(const [a,b,s] of [[.3,.32,.09],[.42,.28,.11],[.54,.34,.08]]){g.beginPath();g.arc(wx+ww*a,wy+wh*b,ww*s,0,7);g.fill();}g.fillStyle='#6e9a63';g.beginPath();g.ellipse(wx+ww*.3,wy+wh,ww*.36,wh*.26,0,Math.PI,0);g.fill();g.fillStyle='#5b8552';g.beginPath();g.ellipse(wx+ww*.78,wy+wh,ww*.3,wh*.36,0,Math.PI,0);g.fill();g.restore();
    g.fillStyle='#f7f0e2';g.fillRect(wx+ww/2-4,wy,8,wh);g.fillRect(wx,wy+wh/2-4,ww,8);
    const shelf=(x,y,w)=>{g.fillStyle='#0002';g.fillRect(x+6,y+12,w-6,8);g.fillStyle='#7a4f2c';g.fillRect(x,y,w,13);g.fillStyle='#5c3a1e';g.fillRect(x+w*.14,y+13,8,18);g.fillRect(x+w*.82,y+13,8,18);plats.push({id:'s'+plats.length,x1:x+6,x2:x+w-6,y});};
    const books=(x,y,n)=>{for(let i=0;i<n;i++){const w=9+r()*9,h=34+r()*22;g.fillStyle=['#8d2f2b','#2f4a66','#c08a3a','#476350','#e6d9bf','#5a3b57'][r()*6|0];g.fillRect(x,y-h,w,h);g.fillStyle='#fff5';g.fillRect(x+2,y-h+7,w-4,2.5);x+=w+1;}};
    const sy1=wy+wh+(nar?H*.1:H*.09);
    if(nar){shelf(W*.52,sy1-H*.07,W*.44);books(W*.76,sy1-H*.07,4);shelf(W*.04,sy1+H*.1,W*.46);}
    else{shelf(W*.68,T+H*.27,W*.26);books(W*.84,T+H*.27,7);shelf(W*.62,T+H*.52,W*.2);shelf(W*.06,T+H*.36,W*.22);books(W*.07,T+H*.36,6);plats.push({id:'sill',x1:wx-8,x2:wx+ww+8,y:wy+wh+10});g.fillStyle='#f7f0e2';g.fillRect(wx-22,wy+wh+10,ww+44,12);}
    // armchair
    const aw=Math.min(210,W*.44),ax=nar?W*.5:W*.1,ay=floor-2;const R=(x,y,w,h,q,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,q);g.fill();};R(ax+14,ay-8,10,12,2,'#4c2f1a');R(ax+aw-24,ay-8,10,12,2,'#4c2f1a');
    R(ax+aw*.08,ay-aw*.72,aw*.84,aw*.62,22,'#3f6a62');R(ax+aw*.12,ay-aw*.34,aw*.76,aw*.2,10,'#55857b');R(ax,ay-aw*.46,aw*.2,aw*.42,16,'#345a53');R(ax+aw*.8,ay-aw*.46,aw*.2,aw*.42,16,'#345a53');R(ax+aw*.05,ay-aw*.18,aw*.9,aw*.13,8,'#3a635b');
    plats.push({id:'chair',x1:ax+aw*.2,x2:ax+aw*.8,y:ay-aw*.33});
    // yarn
    const yx=nar?W*.22:W*.52,yr=15;g.fillStyle='#b5423c';g.beginPath();g.arc(yx,floor-yr+4,yr,0,7);g.fill();g.strokeStyle='#8c2f2a';g.lineWidth=1.6;for(let i=0;i<5;i++){g.beginPath();g.arc(yx-10+i*5,floor-yr+4,yr*.8,-1.1,1.1);g.stroke();}g.strokeStyle='#b5423c';g.lineWidth=2.4;g.beginPath();g.moveTo(yx+8,floor+1);g.bezierCurveTo(yx+40,floor-6,yx+50,floor+14,yx+92,floor+6);g.stroke();}
  const BW=300,BH=290,K=c.canvas(BW*c.dpr*1.1|0,BH*c.dpr*1.1|0),g=K.getContext('2d'),q=K.width/BW;K.style.cssText=`position:absolute;left:0;top:0;width:${BW}px;height:${BH}px;will-change:transform`;c.show(K);
  const cat={x:W*(c.desk?.75:.4),y:floor,vx:0,vy:0,dir:1,on:plats[0],st:'sit',t:2,ph:0};let P=Object.assign({},Cat.pose.sit),cur={x:W/2,y:H/2,m:0},coat='black',blink=3,held=null,gone=false,zs=[],T=0,love=0;
  const rnd=(a,b)=>a+Math.random()*(b-a),set=(s,t)=>{cat.st=s;cat.t=t;};
  const under=(x,y)=>{let b=null;for(const p of plats)if(x>=p.x1&&x<=p.x2&&p.y>=y-1&&(!b||p.y<b.y))b=p;return b;};
  function jumpTo(x,y,run){const g0=2100,up=Math.max(26,cat.y-y+34);cat.vy=-Math.sqrt(2*g0*up);const t=-cat.vy/g0+Math.sqrt(2*Math.max(2,up-(cat.y-y))/g0);cat.vx=(x-cat.x)/t;if(Math.abs(cat.vx)>10)cat.dir=Math.sign(cat.vx);cat.on=null;cat.goal=y;set('air',9);}
  function walk(x,fast){const p=cat.on;if(!p)return;cat.tx=Math.max(p.x1+22,Math.min(p.x2-22,x));cat.fast=fast;set('walk',9);}
  function think(){const r=Math.random(),near=plats.filter(p=>p!==cat.on&&p.x2-p.x1>50&&Math.abs(p.y-cat.y)<Math.max(330,H*(p.file?.5:.36))),fl=near.filter(p=>p.file),others=fl.length&&Math.random()<.75?fl:near;
    if(cat.st==='sleep'){set('sit',rnd(1.5,3));return;}
    if(r<(fl.length?.46:.30)&&others.length){const p=others[Math.random()*others.length|0];const x=Math.max(p.x1+25,Math.min(p.x2-25,cat.x+rnd(-190,190)));cat.leap={x,y:p.y,id:p.id};const from=Math.max(cat.on.x1+22,Math.min(cat.on.x2-22,x+(x<cat.x?1:-1)*rnd(40,110)));walk(from,false);return;}
    if(r<.66)walk(cat.x+rnd(-1,1)*Math.min(420,W*.5));else if(r<.78)set('lick',rnd(3,5));else if(r<.89)set('sleep',rnd(14,34));else set('sit',rnd(2,6));}
  function chase(x,y){if(!cat.on||held)return;cat.leap=null;const up=cat.y-y;
    const p=plats.filter(o=>x>o.x1&&x<o.x2&&o.y>=y-30).sort((a,b)=>a.y-b.y)[0];
    if(p&&p!==cat.on&&Math.abs(p.y-cat.y)<H*.62){const from=x+(x<cat.x?1:-1)*70;if(cat.on.x1<from&&cat.on.x2>from){cat.leap={x:Math.max(p.x1+26,Math.min(p.x2-26,x)),y:p.y,id:p.id};walk(from,true);return;}if(p.y>cat.y+20){cat.leap={x:Math.max(p.x1+26,Math.min(p.x2-26,x)),y:p.y,id:p.id};walk(x<cat.x?cat.on.x1:cat.on.x2,true);return;}}
    cat.pounce=up>30&&up<230?{x,y}:null;walk(x-(x<cat.x?-1:1)*46,true);}
  const over=(x,y)=>{const lx=(x-cat.x)/sc,ly=(y-cat.y)/sc;return lx>-58&&lx<66&&ly<6&&ly>(cat.st==='sleep'?-46:-100);};
  c.pointer((x,y)=>{cur={x,y,m:T};if(over(x,y)){held={x,y,moved:0,t:T};return;}chase(x,y);},
    (x,y,d)=>{cur.x=x;cur.y=y;cur.m=T;if(held&&d){held.moved+=Math.hypot(x-held.x,y-held.y);cat.vx=cat.vx*.6+(x-held.x)*24;cat.vy=cat.vy*.6+(y-held.y)*24;held.x=x;held.y=y;if(held.moved>14&&cat.st!=='held'){set('held',99);cat.on=null;}}else if(d&&Math.random()<.06)chase(x,y);},
    ()=>{if(!held)return;if(cat.st==='held'){cat.vx=Math.max(-900,Math.min(900,cat.vx));cat.vy=Math.max(-900,Math.min(600,cat.vy));set('air',9);cat.goal=null;}else{love=2.6;if(cat.st!=='sleep')set('sit',4);}held=null;});
  c.button('لونها',()=>{const k=Object.keys(Cat.coats);coat=k[(k.indexOf(coat)+1)%k.length];c.wake();});c.button('نامي',()=>{if(cat.on)set('sleep',40);c.wake();});
  let gust=0,dc=0;
  c.frame((dt,t)=>{T=t;if(gone){K.style.opacity=0;return 600;}K.style.opacity=1;
    cat.t-=dt;blink-=dt;if(blink<-.13)blink=rnd(2,6);love=Math.max(0,love-dt);let pose=Cat.pose.sit,o={t,coat,air:!cat.on},ease=11,run=false;
    if(cat.on){const p=plats.find(q=>q.id===cat.on.id&&cat.x>=q.x1-8&&cat.x<=q.x2+8);
      if(!p||p.y<cat.y-140||p.y>cat.y+60){cat.on=null;cat.vx=0;cat.vy=0;cat.goal=null;if(cat.st!=='held')set('air',9);}else{if(cat.on!==p){cat.x+=p.id===cat.on.id&&p.wx!==undefined?p.wx-cat.on.wx:0;cat.on=p;}cat.y=p.y;}}
    if(cat.st==='held'&&held){cat.x+=(held.x-cat.dir*4*sc-cat.x)*Math.min(1,dt*22);cat.y+=(held.y+84*sc-cat.y)*Math.min(1,dt*22);pose=Object.assign({},Cat.pose.held);const s=Math.sin(t*5)*4-Math.max(-30,Math.min(30,cat.vx*.03*cat.dir));pose.hx+=s;pose.b1x+=s*2;pose.b2x+=s*1.7;o.wag=4;cat.vx*=.9;cat.vy*=.9;}
    else if(!cat.on){cat.vy+=2100*dt;const oy=cat.y;cat.x+=cat.vx*dt;cat.y+=cat.vy*dt;if(cat.x<30||cat.x>W-30){cat.x=Math.max(30,Math.min(W-30,cat.x));cat.vx*=-.3;}
      pose=cat.vy<-120?Cat.pose.rise:Cat.pose.fall;ease=16;if(cat.vy>0)for(const p of plats)if(cat.x>=p.x1&&cat.x<=p.x2&&oy<=p.y+1&&cat.y>=p.y&&(cat.goal==null||p.y>=cat.goal-6)){cat.y=p.y;cat.on=p;cat.vx=0;cat.vy=0;set('land',.28);break;}
      if(cat.y>floor){cat.y=floor;cat.on=plats[0];set('land',.28);}}
    else if(cat.st==='land'){pose=Cat.pose.crouch;ease=22;if(cat.t<0)set('sit',rnd(1,3));}
    else if(cat.st==='ready'){pose=Object.assign({},Cat.pose.crouch);pose.hx+=Math.sin(t*26)*2.4;o.hunt=1;o.wag=3;if(cat.t<0){const l=cat.leap||cat.pounce;cat.leap=cat.pounce=null;if(l){jumpTo(l.x,l.y);if(l.id===undefined)cat.goal=null;}else set('sit',1);}}
    else if(cat.st==='walk'){const d=cat.tx-cat.x,v=(cat.fast?330:78)*sc;if(Math.abs(d)<5||Math.abs(d)<v*dt){if(cat.leap||cat.pounce){const l=cat.leap||cat.pounce;if(Math.abs(l.x-cat.x)>4)cat.dir=Math.sign(l.x-cat.x);set('ready',cat.fast?.35:.6);}else set('sit',rnd(1.5,4));}
      else{cat.dir=Math.sign(d);cat.x+=cat.dir*v*dt;run=cat.fast;const per=run?.36:.86;cat.ph+=dt/per;pose=Object.assign({},Cat.pose.stand);ease=run?30:24;const du=run?.42:.62,A=v/sc*per*du/2,off=run?{f1:.0,f2:.12,b1:.5,b2:.62}:{b1:0,f1:.25,b2:.5,f2:.75};
        for(const k in off){const u=(cat.ph+off[k])%1;let x,y;if(u<du){x=A*(1-2*u/du);y=0;}else{const s=(u-du)/(1-du);x=-A+2*A*(.5-.5*Math.cos(s*Math.PI));y=-Math.sin(s*Math.PI)*(run?17:9);}pose[k+'x']+=x;pose[k+'y']=y;}
        const b=Math.sin(cat.ph*Math.PI*(run?2:4));pose.hy+=b*(run?6:1.3);pose.sy-=b*(run?5:1.1);pose.ny+=b*(run?2:1.6);if(run){pose.hy+=5;pose.sy+=5;pose.nx+=6;pose.ny+=13;pose.ta=-3.05;pose.tc=.03;o.hunt=1;}}}
    else if(cat.st==='sleep'){pose=Object.assign({},Cat.pose.sleep);const b=Math.sin(t*1.7);pose.hr+=b*.9;pose.hy-=b*.8;pose.sy-=b*.6;pose.ny-=b*.5;o.wag=.3;ease=4;if(Math.random()<dt*.7)zs.push({x:30,y:-34,a:0});if(cat.t<0)think();}
    else if(cat.st==='lick'){pose=Object.assign({},Cat.pose.sit);const b=Math.sin(t*9);pose.f1x=27;pose.f1y=-58+b*4;pose.nx+=3;pose.ny+=5+b*1.6;pose.ha=.22+b*.08;pose.eye=.1;if(cat.t<0)think();}
    else{o.flick=Math.sin(t*1.3)>.985;if(cat.t<0)think();}
    if(love>0&&cat.st!=='sleep'){pose=Object.assign({},pose);pose.eye=0;pose.ny-=2+Math.sin(t*22)*.6;pose.ha=-.12;}
    // the mouse is worth chasing now and then
    if(c.desk&&cat.on&&T-cur.m<.4&&(cat.st==='sit'||cat.st==='walk'&&!cat.fast)&&Math.abs(cur.x-cat.x)<420&&Math.abs(cur.y-cat.y)<260&&T>dc){dc=T+rnd(6,18);if(Math.random()<.6)chase(cur.x,cur.y);}
    const e=1-Math.exp(-dt*ease);for(const k in P)P[k]+=(pose[k]-P[k])*e;
    const lx=(cur.x-cat.x)*cat.dir-P.nx,ly=cur.y-cat.y-P.ny,ld=Math.hypot(lx,ly)||1;o.look=T-cur.m<6?[lx/ld*Math.min(1,ld/90),ly/ld*Math.min(1,ld/90)]:[.2,0];o.blink=blink<0;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,K.width,K.height);g.setTransform(q*sc,0,0,q*sc,K.width/2,K.height-q*62);
    if(cat.on){g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(0,0,cat.st==='sit'||cat.st==='lick'?34:48,4.5,0,0,7);g.fill();}
    g.save();g.scale(cat.dir,1);Cat.draw(g,P,o);g.restore();
    zs=zs.filter(z=>(z.a+=dt*.45)<1);for(const z of zs){g.globalAlpha=Math.sin(z.a*Math.PI);g.font=`700 ${11+z.a*9}px sans-serif`;g.lineWidth=3;g.strokeStyle='#fff';g.fillStyle='#3b3a45';const X=cat.dir*z.x+Math.sin(z.a*7)*5,Y=z.y-z.a*42;g.strokeText('z',X,Y);g.fillText('z',X,Y);}g.globalAlpha=1;
    K.style.transform=`translate(${(cat.x-BW/2).toFixed(1)}px,${(cat.y-BH+62).toFixed(1)}px)`;
    if(!c.desk||held||!cat.on)return;return cat.st==='sleep'?90:cat.st==='sit'?33:undefined;});
  return{hit:(x,y)=>!gone&&over(x,y),cursor(x,y){cur.x=x;cur.y=y;cur.m=T;},
    windows(w){gone=w.hide;plats=[{id:'floor',x1:0,x2:W,y:floor},...w.list];},
    cmd(k){if(Cat.coats[k])coat=k;else if(cat.on)set('sleep',40);c.wake();},
    shake(){if(cat.on&&T-gust>1.5){gust=T;cat.on=null;cat.vy=-760;cat.vx=rnd(-260,260);cat.goal=null;set('air',9);c.wake();}},_cat:cat,_set:set,_chase:chase};
}});
