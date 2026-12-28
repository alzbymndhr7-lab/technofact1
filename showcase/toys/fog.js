'use strict';
Toys.add('fog',{title:'زجاج مغبّش',tip:'امسح البخار لترى ما خلف الزجاج. يعود وحده بعد قليل.',tilt:true,start(c){
  const {W,H}=c,V=c.show(c.canvas()),fs=.5,F=c.canvas(Math.ceil(W*fs),Math.ceil(H*fs)),D=c.canvas(Math.round(W*c.dpr),Math.round(H*c.dpr));
  const f=F.getContext('2d'),d=D.getContext('2d');d.scale(c.dpr,c.dpr);f.scale(fs,fs);
  const cover=(img,w,h)=>{const k=c.canvas(w,h),g=k.getContext('2d'),iw=img.width,ih=img.height,s=Math.max(w/iw,h/ih);g.drawImage(img,(w-iw*s)/2,(h-ih*s)/2,iw*s,ih*s);return k;};
  function city(){const k=c.canvas(Math.round(W*c.dpr),Math.round(H*c.dpr)),g=k.getContext('2d'),r=Toys.rand(77);g.scale(c.dpr,c.dpr);
    let q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#141d38');q.addColorStop(.55,'#4a4668');q.addColorStop(.75,'#c98561');q.addColorStop(1,'#26233a');g.fillStyle=q;g.fillRect(0,0,W,H);
    g.fillStyle='#f6ecd2';g.beginPath();g.arc(W*.76,H*.2,Math.min(W,H)*.045,0,7);g.fill();
    [['#4b4768',.46,.17,0],['#2f3052',.56,.22,.35],['#171a33',.68,.26,.62]].forEach(([col,b,v,lit],L)=>{for(let x=-20;x<W;){const w=(46+r()*70)*(1+L*.25),t=H*(b-r()*v);g.fillStyle=col;g.fillRect(x,t,w,H);if(r()<.3)g.fillRect(x+w*.45,t-26,3,26);
      if(lit)for(let y=t+14;y<H*.93;y+=17+L*4)for(let i=x+9;i<x+w-12;i+=15+L*4)if(r()<lit*.95){g.fillStyle=['#ffd27a','#ffb65c','#ffe9b8','#9fd0ff'][r()*4|0];g.globalAlpha=.55+r()*.45;g.fillRect(i,y,6+L*2,8+L*2);g.globalAlpha=1;}x+=w+(L?3:0);}});
    g.fillStyle='#10131f';g.fillRect(0,H*.9,W,H*.1);for(let i=0;i<W/26;i++){const x=r()*W,y=H*(.905+r()*.07);g.fillStyle=r()<.5?'#ff5a4a':'#fff0c4';g.globalAlpha=.9;g.beginPath();g.arc(x,y,2.6+r()*2.5,0,7);g.fill();g.globalAlpha=.22;g.fillRect(x-2,y,4,H*.05);g.globalAlpha=1;}
    return k;}
  const bg=c.bg?cover(c.bg,Math.round(W*c.dpr),Math.round(H*c.dpr)):c.desk?null:city();
  const S=Toys.shader(c,V,`uniform sampler2D F,D,B,M;uniform float hasB,desk;
void main(){${Toys.PX}vec2 u=p/R;float a=texture(F,u).a;vec4 d=texture(D,u);
 float n=fbm(p/90.),m=hash(floor(p*K));float cell=noise(p*.55)*.5+noise(p*1.3)*.5;
 float fog=smoothstep(.02,.95,a+(cell-.5)*.28*(1.-abs(a*2.-1.)));
 vec3 mist=vec3(.79,.83,.87);vec3 bl=hasB>.5?texture(M,u).rgb:mist;
 vec3 fc=mix(bl,mist,.40+.18*n);fc*=.94+.07*cell+.03*m;
 float al=desk>.5?fog*(hasB>.5?1.:.94):1.;vec3 col=desk>.5?fc:mix(texture(B,u).rgb,fc,fog);
 vec4 o4=vec4(col*al,al);
 float e=smoothstep(.45,.62,d.a);if(e>0.){vec2 nn=d.rg/max(d.a,.01)*2.-1.;float r2=dot(nn,nn);
  vec2 q=clamp(u-nn*vec2(.10,.16),0.,1.);vec3 dc=hasB>.5?texture(B,vec2(q.x,q.y)).rgb:vec3(.62,.70,.78);
  dc=dc*(1.08-.55*r2*smoothstep(-.6,.9,-nn.y))+vec3(.95)*smoothstep(.34,.06,length(nn-vec2(-.42,-.5)))*.75+vec3(.25)*smoothstep(.35,.95,nn.y)*r2;
  o4=mix(o4,vec4(clamp(dc,0.,1.),1),e*(hasB>.5?1.:.8));}
 o=o4;}`);
  S.f('desk',c.desk?1:0);S.f('hasB',bg?1:0);
  if(bg){S.tex('B',bg);const s=c.canvas(Math.ceil(W/10),Math.ceil(H/10)),g=s.getContext('2d');g.drawImage(bg,0,0,s.width,s.height);const s2=c.canvas(s.width,s.height),g2=s2.getContext('2d');g2.filter='blur(2.4px)';g2.drawImage(s,-3,-3,s.width+6,s.height+6);S.tex('M',s2);}
  else{const k=c.canvas(2,2);S.tex('B',k);S.tex('M',k);}
  // drop sprite: red/green hold the surface normal
  const Z=c.canvas(64,64),z=Z.getContext('2d'),im=z.createImageData(64,64);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const a=(x-31.5)/30,b=(y-31.5)/30,r=Math.hypot(a,b),i=(y*64+x)*4;im.data[i]=127+a*127;im.data[i+1]=127+b*127;im.data[i+2]=0;im.data[i+3]=255*Math.min(1,Math.max(0,(1.03-r)*9));}z.putImageData(im,0,0);
  let drops=[],add=0,water=0,idle=0,dirty=true,spont=4;const BR=c.touch?27:30;
  const fill=a=>{f.globalCompositeOperation='source-over';f.clearRect(0,0,W,H);f.fillStyle=`rgba(255,255,255,${a})`;f.fillRect(0,0,W,H);};fill(1);
  for(let i=0;i<Math.min(150,W*H/9000);i++)drops.push({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*Math.random()*3.4,v:0});
  const erase=(x1,y1,x2,y2,w,soft)=>{f.globalCompositeOperation='destination-out';f.lineCap='round';f.strokeStyle='#000';for(const [k,a] of soft?[[1.12,.35],[.96,.55],[.8,1]]:[[1,.9]]){f.globalAlpha=a;f.lineWidth=w*k;f.beginPath();f.moveTo(x1,y1);f.lineTo(x2,y2+.01);f.stroke();}f.globalAlpha=1;dirty=true;};
  const pos=new Map();
  function wipe(x1,y1,x2,y2){erase(x1,y1,x2,y2,BR*2,true);const l=Math.hypot(x2-x1,y2-y1);water+=l;
    drops=drops.filter(o=>{const t=Math.max(0,Math.min(1,((o.x-x1)*(x2-x1)+(o.y-y1)*(y2-y1))/(l*l||1)));if(Math.hypot(o.x-x1-t*(x2-x1),o.y-y1-t*(y2-y1))<BR*.9){water+=o.r*7;return false;}return true;});
    while(water>30){water-=30;const s=Math.random()<.5?-1:1,a=Math.atan2(y2-y1,x2-x1)+s*Math.PI/2;let px=x2+Math.cos(a)*BR*.98,py=y2+Math.sin(a)*BR*.98;if(Math.sin(a)<-.3&&Math.random()<.75){px=x2+(Math.random()-.5)*BR;py=y2+BR;}drops.push({x:px,y:py,r:2.2+Math.random()*3.9,v:0});}
    if(drops.length>520)drops.splice(0,drops.length-520);idle=0;}
  c.pointer((x,y,e)=>{pos.set(e.pointerId,[x,y]);wipe(x,y,x,y);},(x,y,down,e)=>{const q=pos.get(e.pointerId);if(!down||!q)return;wipe(q[0],q[1],x,y);pos.set(e.pointerId,[x,y]);},(x,y,e)=>{const q=pos.get(e.pointerId);if(q)drops.push({x:q[0],y:q[1]+BR,r:8.5,v:20});pos.delete(e.pointerId);});
  function blow(x,y,s){f.globalCompositeOperation='source-over';const g=f.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');f.fillStyle=g;f.fillRect(0,0,W,H);dirty=true;c.wake();}
  let mic=null;
  c.button('غبّش الكل',()=>{fill(1);dirty=true;c.wake();});
  if(!c.desk&&window===window.top&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)c.button('انفخ',async b=>{if(mic)return;try{const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}),a=new AudioContext(),n=a.createAnalyser();n.fftSize=1024;a.createMediaStreamSource(s).connect(n);mic={s,a,n,d:new Uint8Array(512)};b.textContent='انفخ على المايك';c.wake();}catch{b.textContent='المايك مرفوض';setTimeout(()=>b.textContent='انفخ',2500);}});
  let gx=0,gy=1;
  c.frame(dt=>{
    idle+=dt;const tl=Math.hypot(c.tilt.x,c.tilt.y);if(c.tilt.on&&tl>.15){gx+=(c.tilt.x/tl-gx)*.1;gy+=(c.tilt.y/tl-gy)*.1;}
    if(mic){mic.n.getByteFrequencyData(mic.d);let s=0;for(let i=1;i<14;i++)s+=mic.d[i];if(s/13>150)blow(W/2,H*.62,Math.max(W,H)*.42);}
    add+=dt;const step=c.desk?.7:.32;if(add>step){add=0;f.globalCompositeOperation='lighter';f.fillStyle='rgba(255,255,255,.0079)';f.fillRect(0,0,W,H);dirty=true;}
    spont-=dt;if(spont<0&&idle<90){spont=3+Math.random()*7;drops.push({x:Math.random()*W,y:Math.random()*H*.5,r:8+Math.random()*3,v:10});}
    let moving=false;
    for(const o of drops){if(o.dead)continue;if(o.r>7.2||o.v>6){moving=true;const tv=Math.max(0,o.r-5)*34;o.v+=(tv-o.v)*Math.min(1,dt*3);if(Math.random()<dt*2.5)o.v*=.25;
        const ox=o.x,oy=o.y;o.w=(o.w||0)+(Math.random()-.5)*dt*9;o.w*=.95;o.x+=(gx*o.v+o.w*o.v*.3)*dt;o.y+=gy*o.v*dt;
        if(Math.hypot(o.x-ox,o.y-oy)>.05){erase(ox,oy,o.x,o.y,o.r*1.7);o.tr=(o.tr||0)+Math.hypot(o.x-ox,o.y-oy);if(o.tr>9+Math.random()*26){o.tr=0;const r=.9+Math.random()*o.r*.24;drops.push({x:ox-gx*o.r+(Math.random()-.5)*2,y:oy-gy*o.r,r,v:0,fresh:.4});o.r=Math.cbrt(Math.max(1,o.r**3-r**3*1.6));}}
        for(const q of drops)if(q!==o&&!q.dead&&!(q.fresh>0)&&Math.hypot(q.x-o.x,q.y-o.y)<o.r+q.r*.6){if(q.r>o.r)continue;q.dead=1;o.r=Math.min(15,Math.cbrt(o.r**3+q.r**3));}
        if(o.x<-20||o.y<-20||o.x>W+20||o.y>H+20)o.dead=1;}
      if(o.fresh>0)o.fresh-=dt;else if(o.r<1.6&&!o.v)o.r-=dt*.012;if(o.r<.7)o.dead=1;}
    drops=drops.filter(o=>!o.dead);
    d.clearRect(0,0,W,H);for(const o of drops){const s=Math.min(1.5,1+o.v*.0022),r=o.r;if(o.v>8){d.save();d.translate(o.x,o.y);d.rotate(Math.atan2(gy,gx)-Math.PI/2);d.drawImage(Z,-r,-r*s*1.15,r*2,r*2*s);d.restore();}else d.drawImage(Z,o.x-r,o.y-r,r*2,r*2);}
    if(dirty)S.tex('F',F);dirty=false;S.tex('D',D);S.draw();
    if(c.pointers.size||moving||mic)return;return idle>150&&c.desk?1500:idle>4?160:undefined;});
  const px=c.canvas(1,1).getContext('2d',{willReadFrequently:true});
  return{hit(x,y){px.clearRect(0,0,1,1);px.drawImage(F,x*fs,y*fs,1,1,0,0,1,1);return px.getImageData(0,0,1,1).data[3]>90;},cmd(){fill(1);dirty=true;c.wake();},end(){if(mic){mic.s.getTracks().forEach(t=>t.stop());mic.a.close();}}};
}});
