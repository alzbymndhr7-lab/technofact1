'use strict';
Toys.add('sand',{title:'رمل',tip:'ارسم على الرمل. احفر نفس المكان أكثر من مرة لترى القاع.',tilt:true,start(c){
  const {W,H}=c,V=c.show(c.canvas()),cs=Math.max(2.6,Math.sqrt(W*H/230000)),gw=Math.ceil(W/cs)+1,gh=Math.ceil(H/cs)+1,N=gw*gh,h=new Float32Array(N);
  const r=Toys.rand(5),flat=()=>{for(let i=0;i<N;i++)h[i]=1;};flat();
  const S=Toys.shader(c,V,`uniform sampler2D S,B;uniform vec2 G;uniform float cs,desk,wf,wm,wet,t;
float ht(vec2 p){return texture(S,(p/cs+.5)/G).r;}
float front(float x){return wf+sin(x*.006+1.)*16.+sin(x*.017+wf*.004)*8.+sin(x*.041+2.)*3.;}
void main(){${Toys.PX}
 float H0=ht(p);vec2 e=vec2(cs*1.05,0);
 vec2 g=vec2(ht(p+e.xy)-ht(p-e.xy),ht(p+e.yx)-ht(p-e.yx));
 float rip=sin((p.y+18.*fbm(p/150.)*6.)*.085+p.x*.012);float dune=fbm(p/210.);
 vec2 mg=vec2(noise(p*.45+3.)-noise(p*.45+vec2(3.9,3.)),noise(p*.45+3.)-noise(p*.45+vec2(3.,3.9)));
 vec3 n=normalize(vec3(-g*5.2-mg*.16-vec2(.0,.045)*rip,1.));
 vec3 L=normalize(vec3(-.55,-.62,.72));float df=max(dot(n,L),0.)/L.z;
 float sh=0.;for(int i=1;i<=9;i++){float s=float(i)*cs*.95;sh=max(sh,ht(p-vec2(.66,.75)*s)-H0-float(i)*.052);}sh=smoothstep(.0,.13,sh);
 float gr=hash(floor(p*K));vec3 base=mix(vec3(.85,.70,.49),vec3(.93,.80,.60),dune);
 base*=.93+.14*gr;if(gr>.985)base*=.55;if(gr<.012)base*=1.22;
 float W0=0.;if(wet>0.){float fm=front(p.x)-wf+wm;W0=smoothstep(fm-10.,fm+14.,p.y)*wet;}
 base=mix(base,base*vec3(.60,.57,.55),W0);
 vec3 col=base*(.36+.68*df)*(1.-.5*sh);col*=.80+.20*clamp(H0,0.,1.2);
 float a=smoothstep(.07,.22,H0+(gr-.5)*.09);
 vec4 q;if(desk>.5)q=vec4(col*a,a);else{vec3 b=texture(B,p/R).rgb*(1.-.28*sh);q=vec4(mix(b,col,a),1);}
 float f=front(p.x),dp=p.y-f;if(wf<R.y+60.&&dp>-6.){float n1=fbm(p/26.+vec2(t*.3,-t*.5)),w1=fbm(p/38.+vec2(t*.25,t*.18)+1.3*n1),n2=1.-abs(w1*2.-1.);
  float foam=smoothstep(26.+20.*n1,0.,dp)*smoothstep(-5.,3.,dp)+smoothstep(.60,.72,n1)*smoothstep(190.,10.,dp)*.75;
  float wd=smoothstep(0.,150.,dp);vec3 wc=mix(vec3(.55,.77,.74),vec3(.10,.42,.50),wd);wc+=vec3(.10,.14,.13)*smoothstep(.86,1.,n2);
  float wa=smoothstep(-2.,4.,dp)*mix(.42,.88,wd);q=mix(q,vec4(wc,1),wa);q=mix(q,vec4(.97,.98,.96,1),clamp(foam,0.,1.)*.92);}
 o=q;}`);
  S.f('desk',c.desk?1:0);S.f('cs',cs);S.f('G',gw,gh);
  const B=c.desk?c.canvas(2,2):c.canvas(Math.round(W),Math.round(H));if(!c.desk){const g=B.getContext('2d');g.fillStyle='#1f6f78';g.fillRect(0,0,W,H);
    for(let y=0;y<H;y+=44)for(let x=0;x<W;x+=44){g.fillStyle=`hsl(186 ${50+r()*10}% ${25+r()*6}%)`;g.fillRect(x+1.5,y+1.5,41,41);}
    for(let i=0;i<Math.max(9,W*H/42000);i++){const x=30+r()*(W-60),y=c.pad.top+20+r()*(H-c.pad.top-c.pad.bottom-40),s=13+r()*15;g.save();g.translate(x,y);g.rotate(r()*7);
      if(r()<.5){g.fillStyle=['#e8734a','#f0a050','#d95b6a'][r()*3|0];g.beginPath();for(let k=0;k<=60;k++){const a=k/60*Math.PI*2,m=s*(.62+.42*Math.cos(a*5));g.lineTo(Math.cos(a)*m,Math.sin(a)*m);}g.fill();g.fillStyle='#fff6';for(let k=0;k<5;k++)for(let j=1;j<4;j++){g.beginPath();g.arc(Math.cos(k*1.2566)*s*.24*j,Math.sin(k*1.2566)*s*.24*j,1.5,0,7);g.fill();}}
      else{g.fillStyle='#f3e4d2';g.beginPath();g.moveTo(0,s*.7);for(let k=0;k<=24;k++){const a=Math.PI*(1.08+.84*k/24),m=s*(1+.06*Math.abs(Math.sin(k*1.6)));g.lineTo(Math.cos(a)*m,Math.sin(a)*m+s*.2);}g.closePath();g.fill();g.strokeStyle='#c99c86';g.lineWidth=1.6;for(let k=1;k<8;k++){const a=Math.PI*(1.08+.84*k/8);g.beginPath();g.moveTo(0,s*.62);g.lineTo(Math.cos(a)*s*.9,Math.sin(a)*s*.9+s*.2);g.stroke();}}
      g.restore();}}
  S.tex('B',B);
  let tool='finger',box=null,hot=0,wave=null,wf=H+200,wm=H+200,wet=0,sentWave=0;
  const grow=(x1,y1,x2,y2)=>{box=box?[Math.min(box[0],x1),Math.min(box[1],y1),Math.max(box[2],x2),Math.max(box[3],y2)]:[x1,y1,x2,y2];hot=1.1;};
  function dig(x,y,R,k){ // push sand out of the middle and onto the rim
    const cx=x/cs,cy=y/cs,O=R*1.75,x1=Math.max(0,Math.floor(cx-O)),x2=Math.min(gw-1,Math.ceil(cx+O)),y1=Math.max(0,Math.floor(cy-O)),y2=Math.min(gh-1,Math.ceil(cy+O));let m=0,w=0;
    for(let j=y1;j<=y2;j++)for(let i=x1;i<=x2;i++){const d=Math.hypot(i-cx,j-cy)/R;if(d<1){const t=Math.min(h[j*gw+i],k*(1-d*d));h[j*gw+i]-=t;m+=t;}else if(d<1.75)w+=Math.sin((d-1)/.75*Math.PI);}
    if(w)for(let j=y1;j<=y2;j++)for(let i=x1;i<=x2;i++){const d=Math.hypot(i-cx,j-cy)/R;if(d>=1&&d<1.75){const n=j*gw+i;h[n]=Math.min(1.9,h[n]+m/w*Math.sin((d-1)/.75*Math.PI));}}
    grow(x1-3,y1-3,x2+3,y2+3);}
  const P=new Map(),fr=(c.touch?18:19)/cs;
  function stroke(o,x,y){const dx=x-o.x,dy=y-o.y,l=Math.hypot(dx,dy);if(l<.01)return;const st=tool==='rake'?cs*1.1:fr*cs*.4,n=Math.floor((l+o.rest)/st);
    if(l>1.5){const k=Math.min(1,l/18);o.dx+=(dx/l-o.dx)*k;o.dy+=(dy/l-o.dy)*k;}
    for(let i=1;i<=n;i++){const t=(i*st-o.rest)/l,px=o.x+dx*t,py=o.y+dy*t;if(tool==='rake'){const q=Math.hypot(o.dx,o.dy)||1;for(let k=-3;k<=3;k++)dig(px-o.dy/q*k*11,py+o.dx/q*k*11,Math.max(1.5,4.6/cs),.085);}else dig(px,py,fr,.135);}
    o.rest=(l+o.rest)-n*st;o.x=x;o.y=y;}
  c.pointer((x,y,e)=>{P.set(e.pointerId,{x,y,rest:0,dx:1,dy:0});if(tool==='finger')for(let i=0;i<4;i++)dig(x,y,fr,.1);},(x,y,d,e)=>{const o=P.get(e.pointerId);if(d&&o)stroke(o,x,y);},(x,y,e)=>P.delete(e.pointerId));
  c.button('مشط',b=>{tool=tool==='rake'?'finger':'rake';b.textContent=tool==='rake'?'إصبع':'مشط';});
  const surf=()=>{if(!wave){wave={t:0};wm=H+200;c.wake();}};c.button('موجة',surf);
  function relax(gx,gy,k){let [a,b,q,d]=box;a=Math.max(0,a);b=Math.max(0,b);q=Math.min(gw-2,q);d=Math.min(gh-2,d);const T=.18;let mv=0;
    for(let j=b;j<=d;j++)for(let i=a;i<=q;i++){const n=j*gw+i;for(let s=0;s<2;s++){const m=s?n+gw:n+1,g=s?gy:gx,df=h[n]-h[m]+g;let t=0;if(df>T)t=Math.min(h[n],(df-T)*k);else if(df<-T)t=-Math.min(h[m],(-df-T)*k);if(t){h[n]-=t;h[m]+=t;mv+=t<0?-t:t;}}
      if(!gx&&!gy)for(let s=0;s<2;s++){const m=s?n+gw+1:n+gw,o=s?n:n+1,df=h[o]-h[m];let t=0;if(df>T*1.42)t=Math.min(h[o],(df-T*1.42)*k*.6);else if(df<-T*1.42)t=-Math.min(h[m],(-df-T*1.42)*k*.6);h[o]-=t;h[m]+=t;}}return mv;}
  c.frame((dt,t)=>{
    let gx=0,gy=0,slide=false;if(c.tilt.on){const z=v=>Math.abs(v)<.34?0:(v-Math.sign(v)*.34)*.42;gx=z(c.tilt.x);gy=z(c.tilt.y-.45);slide=!!(gx||gy);}
    if(slide){box=[0,0,gw,gh];hot=.6;}
    let up=false;if(box&&hot>0){hot-=dt;relax(gx,gy,.24);if(!slide)relax(0,0,.24);up=true;if(hot<=0)box=null;}
    if(wave){wave.t+=dt/5.2;const u=wave.t,q=u<.55?1-Math.pow(1-u/.55,2.2):1-Math.pow((u-.55)/.45,1.7);wf=H+60-(H*1.12+60)*q;wm=Math.min(wm,wf);wet=1;
      const j0=Math.max(0,Math.floor(wf/cs));for(let j=j0;j<gh;j++){const k=Math.min(1,dt*(1.2+Math.min(1,(j-j0)*cs/160)*3));for(let i=j*gw;i<j*gw+gw;i++)h[i]+=(1-h[i])*k;}up=true;if(u>=1){wave=null;wf=H+200;}}
    else if(wet>0)wet=Math.max(0,wet-dt/7);
    S.tex('S',h,{w:gw,h:gh});S.f('wf',wf);S.f('wm',wm);S.f('wet',wet);S.f('t',t%1000);S.draw();
    if(!up&&!wet&&!c.pointers.size)return c.tilt.on?120:false;});
  return{hit(x,y){return h[Math.min(gh-1,Math.round(y/cs))*gw+Math.min(gw-1,Math.round(x/cs))]>.12;},cmd(k){if(k==='rake')tool='rake';else if(k==='finger')tool='finger';else surf();},_h:h};
}});
