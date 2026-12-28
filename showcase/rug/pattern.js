// Original carpet design, drawn in code.
function drawRug(){
  const W=2048,H=1366,c=document.createElement('canvas');c.width=W;c.height=H;
  const g=c.getContext('2d'),RED='#9c1b20',DRED='#6d1118',NAVY='#171d3a',CREAM='#e6d5b2',GOLD='#b98a4a',ROSE='#c4605a',TEAL='#4d6b70',BR='#5d3a2a';
  let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647,T=Math.PI*2;
  const dot=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,T);g.fill();};
  function flower(x,y,r,n,a,b,d,rot=0){
    g.save();g.translate(x,y);g.rotate(rot);
    for(let k=0;k<2;k++){g.fillStyle=k?b:a;const q=k?r*.62:r;
      for(let i=0;i<n;i++){g.save();g.rotate((i+k*.5)/n*T);g.beginPath();g.ellipse(q*.62,0,q*.42,q*Math.min(.32,2/n),0,0,T);g.fill();g.restore();}}
    dot(0,0,r*.27,d);dot(0,0,r*.12,a);g.restore();}
  function palmette(x,y,r,rot,a,b,d){
    g.save();g.translate(x,y);g.rotate(rot);
    for(const [q,f] of [[1,a],[.74,b],[.46,d]]){g.fillStyle=f;g.beginPath();g.moveTo(0,r*q);
      g.bezierCurveTo(r*q*1.15,r*q*.6,r*q*.8,-r*q*.5,0,-r*q*1.15);g.bezierCurveTo(-r*q*.8,-r*q*.5,-r*q*1.15,r*q*.6,0,r*q);g.fill();}
    for(const m of [-1,1]){g.fillStyle=a;g.beginPath();g.ellipse(m*r*.95,r*.55,r*.5,r*.17,m*-.8,0,T);g.fill();}
    dot(0,r*.1,r*.16,a);g.restore();}
  function leaf(x,y,l,rot,f){g.save();g.translate(x,y);g.rotate(rot);g.fillStyle=f;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.5,-l*.32,l,0);g.quadraticCurveTo(l*.5,l*.2,0,0);g.fill();g.restore();}
  const frame=(i,f)=>{g.fillStyle=f;g.fillRect(i,i,W-2*i,H-2*i);};
  const quad=f=>{for(const a of [1,-1])for(const b of [1,-1]){g.save();g.translate(W/2,H/2);g.scale(a,b);f();g.restore();}};
  // walk evenly along the four sides at inset i
  function walk(i,step,f){
    for(const [n,len,ox,oy,dx,dy,r] of [[0,W-2*i,i,i,1,0,0],[1,H-2*i,W-i,i,0,1,T/4],[2,W-2*i,W-i,H-i,-1,0,T/2],[3,H-2*i,i,H-i,0,-1,-T/4]]){
      let k=Math.round(len/step);k+=k%2;for(let j=0;j<k;j++)f(ox+dx*len*j/k,oy+dy*len*j/k,j,r,len/k);}}
  frame(0,DRED);frame(14,CREAM);frame(18,NAVY);frame(22,RED);
  walk(36,26,(x,y,j)=>j%2?dot(x,y,5,GOLD):flower(x,y,10,6,CREAM,ROSE,NAVY));
  frame(50,CREAM);frame(55,NAVY);
  const mid=124;
  g.lineWidth=4;g.strokeStyle=GOLD;
  walk(mid,96,(x,y,j,r,l)=>{g.save();g.translate(x,y);g.rotate(r);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.3,(j%2?-1:1)*62,l*.7,(j%2?-1:1)*62,l,0);g.stroke();
    const m=j%2?-1:1;leaf(l*.5,m*46,30,m*-.5,TEAL);leaf(l*.5,m*46,30,Math.PI+m*.5,TEAL);flower(l*.5,-m*40,13,6,ROSE,CREAM,RED);g.restore();});
  walk(mid,96,(x,y,j,r)=>{if(j%2)palmette(x,y,31,r,CREAM,RED,GOLD);else{dot(x,y,43,GOLD);dot(x,y,39,DRED);flower(x,y,36,8,CREAM,ROSE,NAVY);}});
  frame(193,CREAM);frame(198,RED);
  walk(212,26,(x,y,j)=>j%2?dot(x,y,5,NAVY):flower(x,y,10,6,CREAM,GOLD,NAVY));
  frame(226,CREAM);frame(231,NAVY);frame(238,RED);
  const FW=W/2-238,FH=H/2-238;
  g.save();g.beginPath();g.rect(238,238,W-476,H-476);g.clip();
  // field
  const inMed=(x,y,p=0)=>x/(470+p)+y/(345+p)<1, inCor=(x,y)=>Math.hypot((FW-x)/390,(FH-y)/280)<1.12;
  const pts=[];for(let t=0;t<4000&&pts.length<62;t++){const x=R()*FW,y=R()*FH;if(inMed(x,y,60)||inCor(x,y)||y<22&&x<640)continue;
    if(pts.every(p=>Math.hypot(p[0]-x,p[1]-y)>62))pts.push([x,y,R(),R()]);}
  quad(()=>{g.lineWidth=3.5;
    pts.forEach((p,i)=>{let b=null,d=1e9;for(let j=0;j<i;j++){const q=pts[j],e=Math.hypot(q[0]-p[0],q[1]-p[1]);if(e<d){d=e;b=q;}}
      if(b&&d<190){g.strokeStyle=BR;g.beginPath();g.moveTo(p[0],p[1]);const nx=(b[1]-p[1])*.35,ny=(p[0]-b[0])*.35;g.quadraticCurveTo((p[0]+b[0])/2+nx,(p[1]+b[1])/2+ny,b[0],b[1]);g.stroke();
        const a=Math.atan2(b[1]-p[1],b[0]-p[0]);leaf(p[0],p[1],46,a+.7,TEAL);leaf(p[0],p[1],40,a-1,GOLD);}});
    pts.forEach((p,i)=>{const k=i%4;if(k===0)palmette(p[0],p[1],25,p[2]*T,CREAM,NAVY,ROSE);
      else if(k===1)flower(p[0],p[1],27,8,NAVY,CREAM,RED,p[3]);else if(k===2)flower(p[0],p[1],22,6,CREAM,ROSE,NAVY,p[3]);else flower(p[0],p[1],18,7,GOLD,CREAM,NAVY,p[3]);});});
  // corners
  quad(()=>{const sh=(k)=>{g.beginPath();g.moveTo(FW+20,FH+20);for(let i=0;i<=120;i++){const a=i/120*T/4,m=k*(1+.055*Math.abs(Math.sin(a*14))-.02);g.lineTo(FW-Math.cos(a)*400*m,FH-Math.sin(a)*290*m);}g.lineTo(FW+20,FH-300*k);g.closePath();};
    sh(1.05);g.fillStyle=NAVY;g.fill();sh(1.02);g.fillStyle=GOLD;g.fill();sh(1);g.fillStyle=CREAM;g.fill();
    const L=[[60,60,44],[165,52,30],[262,42,24],[340,28,17],[52,150,28],[44,226,19],[150,140,28],[235,115,20],[110,205,17],[305,85,13]];
    g.strokeStyle=BR;g.lineWidth=3.5;L.slice(1).forEach(l=>{g.beginPath();g.moveTo(FW-60,FH-60);g.quadraticCurveTo(FW-l[0]*.4-60,FH-l[1]-10,FW-l[0],FH-l[1]);g.stroke();leaf(FW-l[0],FH-l[1],l[2]*1.7,l[0],TEAL);});
    L.forEach((l,i)=>i%3===1?palmette(FW-l[0],FH-l[1],l[2],-.8,NAVY,RED,CREAM):flower(FW-l[0],FH-l[1],l[2],8,i%2?NAVY:RED,i%2?ROSE:GOLD,NAVY));});
  // medallion
  const step=(a,b,n)=>{g.beginPath();for(let q=0;q<4;q++)for(let i=0;i<n;i++){const t=i/n,t2=(i+1)/n,sx=[1,-1,-1,1][q],sy=[1,1,-1,-1][q],od=q%2;
      const P=od?[[t*a,(1-t)*b],[t2*a,(1-t)*b]]:[[(1-t)*a,t*b],[(1-t)*a,t2*b]];
      const w=od?[[t*0+(t)*a,(1-t)*b],[t2*a,(1-t)*b]]:P;w.forEach(p=>g.lineTo(sx*p[0],sy*p[1]));}g.closePath();};
  g.save();g.translate(W/2,H/2);
  for(const m of [-1,1]){g.save();g.translate(m*545,0);g.rotate(m*T/4);palmette(0,0,64,0,CREAM,NAVY,RED);flower(0,6,20,8,CREAM,GOLD,NAVY);g.restore();}
  for(const [a,b,f] of [[486,362,CREAM],[474,352,NAVY],[462,342,CREAM],[454,335,NAVY]]){step(a,b,16);g.fillStyle=f;g.fill();}
  g.restore();
  quad(()=>{g.strokeStyle=GOLD;g.lineWidth=3;for(const [x,y,r] of [[355,28,22],[285,82,19],[225,135,20],[140,190,20],[60,235,22],[395,0,14],[0,290,16],[205,190,10],[320,58,9],[95,228,10]]){
      g.beginPath();g.moveTo(x*.55,y*.55);g.quadraticCurveTo(x*.9,y*.6,x,y);g.stroke();leaf(x,y,r*1.6,.6,TEAL);leaf(x,y,r*1.6,-2.2,TEAL);flower(x,y,r,8,r%2?ROSE:RED,CREAM,NAVY);}});
  g.save();g.translate(W/2,H/2);
  const lobe=(a,b,n,k)=>{g.beginPath();for(let i=0;i<=240;i++){const t=i/240*T,m=1+k*Math.abs(Math.cos(t*n/2));g.lineTo(Math.cos(t)*a*m,Math.sin(t)*b*m);}g.closePath();};
  lobe(206,166,12,.17);g.fillStyle=GOLD;g.fill();lobe(199,160,12,.17);g.fillStyle=CREAM;g.fill();
  for(let i=0;i<12;i++){const a=i/12*T;leaf(Math.cos(a)*105,Math.sin(a)*88,62,a+.35,TEAL);flower(Math.cos(a)*178,Math.sin(a)*143,i%2?17:22,7,i%2?NAVY:RED,ROSE,CREAM);}
  lobe(100,86,8,.16);g.fillStyle=NAVY;g.fill();flower(0,0,96,12,RED,CREAM,GOLD);flower(0,0,48,8,DRED,ROSE,NAVY);
  g.restore();g.restore();
  // yarn: knots and long uneven dye bands
  const im=g.getImageData(0,0,W,H),d=im.data;let band=0;
  for(let y=0;y<H;y++){band=band*.93+(Math.random()-.5)*.05;for(let x=0;x<W;x++){const i=(y*W+x)*4,k=.93+band+((x>>1)+(y>>1)&1)*.06+(Math.random()-.5)*.13;d[i]*=k;d[i+1]*=k;d[i+2]*=k;}}
  g.putImageData(im,0,0);return c;
}
