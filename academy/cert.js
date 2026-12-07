/* Techno Fact Academy — certificate renderer (shared by index.html and verify.html) */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T=[
{n:'ملكي كحلي',f:'royal',bg:'#0f1a2e',ink:'#f3e6c4',ac:'#d6b25e',sig:'#f3e6c4',ft:"'Aref Ruqaa'",fn:"'Aref Ruqaa'",fe:'Cinzel'},
{n:'كلاسيكي عاجي',f:'classic',bg:'#fbf7ee',ink:'#221d16',ac:'#8a6a2c',sig:'#1b2f6b',ft:"'Aref Ruqaa'",fn:'Amiri',fe:'Cinzel'},
{n:'أزرق دبلوماسي',f:'classic',bg:'#ffffff',ink:'#0e1f3d',ac:'#1f3f8f',sig:'#0e1f3d',ft:'Amiri',fn:"'Aref Ruqaa'",fe:'Cinzel'},
{n:'زمرّدي',f:'classic',bg:'#f5faf6',ink:'#11261d',ac:'#0f5a43',sig:'#11261d',ft:"'Reem Kufi'",fn:'Amiri',fe:'Cinzel'},
{n:'آرت ديكو أسود',f:'deco',bg:'#131313',ink:'#f1e3bf',ac:'#d4af37',sig:'#f1e3bf',ft:"'Reem Kufi'",fn:"'Aref Ruqaa'",fe:'Cinzel'},
{n:'آرت ديكو عاجي',f:'deco',bg:'#fdf8ec',ink:'#26200f',ac:'#9b7a2f',sig:'#1b2f6b',ft:"'Reem Kufi'",fn:'Amiri',fe:'Cinzel'},
{n:'شريط أزرق ملكي',f:'band',bg:'#ffffff',ink:'#141a2b',ac:'#1a3a8a',sig:'#1a3a8a',ft:"'Reem Kufi'",fn:'Amiri',fe:"'Cormorant Garamond'"},
{n:'شريط عنّابي',f:'band',bg:'#fffdf9',ink:'#2a1418',ac:'#6e1a2c',sig:'#2a1418',ft:'Amiri',fn:"'Aref Ruqaa'",fe:'Cinzel'},
{n:'شريط تقني',f:'band',bg:'#f8fbfc',ink:'#0d2229',ac:'#0b6e8a',sig:'#0d2229',ft:"'Reem Kufi'",fn:'Amiri',fe:"'Cormorant Garamond'"},
{n:'ورق مالي أخضر',f:'guil',bg:'#f7f4ea',ink:'#1b2a20',ac:'#2c5a3e',sig:'#1b2f6b',ft:"'Aref Ruqaa'",fn:'Amiri',fe:'Cinzel'},
{n:'ورق مالي أزرق',f:'guil',bg:'#f5f7fb',ink:'#101b33',ac:'#1e3d7a',sig:'#101b33',ft:'Amiri',fn:"'Aref Ruqaa'",fe:'Cinzel'},
{n:'ورق مالي خمري',f:'guil',bg:'#fbf6f3',ink:'#2a1015',ac:'#7a1e2e',sig:'#2a1015',ft:"'Aref Ruqaa'",fn:'Amiri',fe:'Cinzel'},
{n:'بسيط أنيق',f:'mini',bg:'#ffffff',ink:'#1a1a1a',ac:'#1a1a1a',sig:'#1b2f6b',ft:"'Reem Kufi'",fn:'Amiri',fe:"'Cormorant Garamond'"},
{n:'بسيط ذهبي',f:'mini',bg:'#fffdf8',ink:'#211c12',ac:'#a8822f',sig:'#211c12',ft:'Amiri',fn:"'Aref Ruqaa'",fe:'Cinzel'},
{n:'ملكي خمري',f:'royal',bg:'#3a0f19',ink:'#f5e4c8',ac:'#d9b264',sig:'#f5e4c8',ft:"'Aref Ruqaa'",fn:'Amiri',fe:'Cinzel'},
{n:'ملكي زمرّدي',f:'royal',bg:'#0b2a21',ink:'#efe5c6',ac:'#cfae5c',sig:'#efe5c6',ft:'Amiri',fn:"'Aref Ruqaa'",fe:'Cinzel'},
{n:'ديكو ليلي أزرق',f:'deco',bg:'#0b1024',ink:'#e6ecff',ac:'#9db4ff',sig:'#e6ecff',ft:"'Reem Kufi'",fn:'Amiri',fe:'Cinzel'},
{n:'فحمي وذهبي',f:'classic',bg:'#f3f2ef',ink:'#222222',ac:'#2b2b2b',sig:'#1b2f6b',ft:"'Reem Kufi'",fn:"'Aref Ruqaa'",fe:'Cinzel'},
{n:'كحلي وفضّي',f:'royal',bg:'#121a2a',ink:'#e9edf3',ac:'#c3cad6',sig:'#e9edf3',ft:"'Reem Kufi'",fn:'Amiri',fe:'Cinzel'},
{n:'عاجي وردي',f:'classic',bg:'#fbf5f2',ink:'#2c1a1e',ac:'#8c3b4a',sig:'#2c1a1e',ft:"'Aref Ruqaa'",fn:'Amiri',fe:"'Cormorant Garamond'"},
{n:'شريط ذهبي فاخر',f:'band',bg:'#14130f',ink:'#f2e7cc',ac:'#c9a24a',sig:'#f2e7cc',ft:"'Aref Ruqaa'",fn:'Amiri',fe:'Cinzel'},
{n:'غيلوشي بنفسجي',f:'guil',bg:'#f7f5fb',ink:'#1e1630',ac:'#4b2e83',sig:'#1e1630',ft:'Amiri',fn:"'Aref Ruqaa'",fe:'Cinzel'},
{n:'بسيط كحلي',f:'mini',bg:'#ffffff',ink:'#0f1830',ac:'#1c2f66',sig:'#0f1830',ft:'Amiri',fn:'Amiri',fe:"'Cormorant Garamond'"},
{n:'ديكو زمرّدي',f:'deco',bg:'#0d2a24',ink:'#f0e6c8',ac:'#d1b061',sig:'#f0e6c8',ft:"'Reem Kufi'",fn:"'Aref Ruqaa'",fe:'Cinzel'}
];

let uid=0;
/* frame drawings — 1123 x 794 */
function corner(ac){return `<path d="M0 0h96M0 0v96" stroke="${ac}" stroke-width="4" fill="none"/><path d="M14 14h58M14 14v58" stroke="${ac}" stroke-width="1.4" fill="none"/><path d="M22 22c30 0 40 10 40 40c0-30 10-40 40-40" stroke="${ac}" stroke-width="1.4" fill="none" transform="translate(-10 -10)"/><rect x="24" y="24" width="12" height="12" transform="rotate(45 30 30)" fill="${ac}"/>`}
function corners(ac,inset){const c=corner(ac);return [[inset,inset,0],[1123-inset,inset,90],[1123-inset,794-inset,180],[inset,794-inset,270]].map(([x,y,r])=>`<g transform="translate(${x} ${y}) rotate(${r})">${c}</g>`).join('')}
function frame(t){
  const a=t.ac,i=++uid;
  if(t.f==='classic')return `<rect x="22" y="22" width="1079" height="750" fill="none" stroke="${a}" stroke-width="6"/><rect x="36" y="36" width="1051" height="722" fill="none" stroke="${a}" stroke-width="1.2"/><rect x="44" y="44" width="1035" height="706" fill="none" stroke="${a}" stroke-width=".6" stroke-dasharray="2 5"/>${corners(a,36)}`;
  if(t.f==='royal')return `<defs><radialGradient id="rg${i}" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient></defs><rect width="1123" height="794" fill="url(#rg${i})"/><rect x="20" y="20" width="1083" height="754" fill="none" stroke="${a}" stroke-width="2"/><rect x="30" y="30" width="1063" height="734" fill="none" stroke="${a}" stroke-width="7"/><rect x="44" y="44" width="1035" height="706" fill="none" stroke="${a}" stroke-width="1"/>${corners(a,44)}<g fill="${a}" opacity=".9">${[...Array(9)].map((_,k)=>`<circle cx="${401+k*40}" cy="30" r="2.6"/><circle cx="${401+k*40}" cy="764" r="2.6"/>`).join('')}</g>`;
  if(t.f==='deco'){let rays='';for(let k=0;k<19;k++){const ang=Math.PI*(k/18);rays+=`<line x1="561" y1="20" x2="${561+Math.cos(ang)*120}" y2="${20+Math.sin(ang)*60}" stroke="${a}" stroke-width="1" opacity=".55"/>`}
    const st=`M24 70V24h46M24 92V40M40 24h52`;
    return `${rays}<path d="M40 24H1083V40H1099V754H1083V770H40V754H24V40H40Z" fill="none" stroke="${a}" stroke-width="2.5"/><path d="M58 42H1065V58H1081V736H1065V752H58V736H42V58H58Z" fill="none" stroke="${a}" stroke-width="1"/>${[[0,0,1,1],[1123,0,-1,1],[1123,794,-1,-1],[0,794,1,-1]].map(([x,y,sx,sy])=>`<g transform="translate(${x} ${y}) scale(${sx} ${sy})"><path d="M60 60h70M60 60v70M72 72h40M72 72v40" stroke="${a}" stroke-width="2" fill="none"/><path d="M60 60l26 26" stroke="${a}" stroke-width="1.5"/></g>`).join('')}<path d="M461 774h200M501 780h120" stroke="${a}" stroke-width="1.5"/>`}
  if(t.f==='band'){let lines='';for(let k=-10;k<60;k++)lines+=`<line x1="${1003}" y1="${k*16}" x2="${1123}" y2="${k*16+120}" stroke="#fff" stroke-opacity=".08" stroke-width="5"/>`;
    return `<rect x="1003" y="0" width="120" height="794" fill="${a}"/><clipPath id="cb${i}"><rect x="1003" y="0" width="120" height="794"/></clipPath><g clip-path="url(#cb${i})">${lines}</g><rect x="992" y="0" width="4" height="794" fill="${a}" opacity=".5"/><rect x="24" y="24" width="954" height="746" fill="none" stroke="${a}" stroke-width="1.2" opacity=".6"/><circle cx="1063" cy="120" r="30" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.5"/><circle cx="1063" cy="120" r="22" fill="none" stroke="#fff" stroke-opacity=".35"/><path d="M1063 104l4.7 9.6 10.6 1.5-7.6 7.4 1.8 10.5-9.5-5-9.5 5 1.8-10.5-7.6-7.4 10.6-1.5z" fill="#fff" fill-opacity=".8"/>`}
  if(t.f==='guil'){let g='';for(let k=0;k<44;k++){g+=`<ellipse cx="561" cy="397" rx="${150+k*11}" ry="${70+k*7}" transform="rotate(${k*8.2} 561 397)" fill="none" stroke="${a}" stroke-width=".55"/>`}
    let edge='';for(let k=0;k<90;k++){const x=40+k*11.6;edge+=`<path d="M${x} 30q5.8 -10 11.6 0t11.6 0" stroke="${a}" fill="none" stroke-width=".9"/><path d="M${x} 764q5.8 10 11.6 0" stroke="${a}" fill="none" stroke-width=".9"/>`}
    const ros=(x,y)=>`<g transform="translate(${x} ${y})">${[...Array(12)].map((_,k)=>`<ellipse rx="26" ry="9" transform="rotate(${k*15})" fill="none" stroke="${a}" stroke-width=".8"/>`).join('')}<circle r="5" fill="${a}"/></g>`;
    return `<g opacity=".11">${g}</g><rect x="18" y="18" width="1087" height="758" fill="none" stroke="${a}" stroke-width="3"/><rect x="46" y="46" width="1031" height="702" fill="none" stroke="${a}" stroke-width="1"/>${edge}${ros(46,46)}${ros(1077,46)}${ros(1077,748)}${ros(46,748)}`}
  /* mini */
  return `<rect x="40" y="40" width="1043" height="714" fill="none" stroke="${a}" stroke-width="1"/><path d="M40 40h180L40 160Z" fill="${a}" opacity=".9"/><path d="M1083 754H903l180-120Z" fill="${a}" opacity=".9"/><path d="M40 176L244 40" stroke="${a}" stroke-width="1"/><path d="M1083 618L879 754" stroke="${a}" stroke-width="1"/>`;
}

/* seals */
function goldSeal(){const i=++uid;let pts='';const N=36;for(let k=0;k<N*2;k++){const r=k%2?58:66,an=Math.PI*k/N;pts+=`${(70+Math.sin(an)*r).toFixed(1)},${(70-Math.cos(an)*r).toFixed(1)} `}
  return `<svg class="gold" viewBox="0 0 140 190" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gg${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e39a"/><stop offset=".45" stop-color="#c99a2e"/><stop offset=".7" stop-color="#f0d27a"/><stop offset="1" stop-color="#9c721c"/></linearGradient><path id="gp${i}" d="M70 70m-38 0a38 38 0 1 1 76 0a38 38 0 1 1 -76 0"/></defs>
  <path d="M48 110l-14 74 18-12 10 18 12-72z" fill="#9c1b2b"/><path d="M92 110l14 74-18-12-10 18-12-72z" fill="#b8263a"/>
  <polygon points="${pts}" fill="url(#gg${i})" stroke="#8a6416" stroke-width=".8"/><circle cx="70" cy="70" r="50" fill="none" stroke="#8a6416" stroke-width="1.2"/><circle cx="70" cy="70" r="46" fill="url(#gg${i})" stroke="#fff6cf" stroke-opacity=".6"/>
  <text font-family="Georgia,serif" font-size="10.5" font-weight="700" fill="#6b4c10" letter-spacing="2.2"><textPath href="#gp${i}" startOffset="0">★ EXCELLENCE ★ ACHIEVEMENT</textPath></text>
  <circle cx="70" cy="70" r="27" fill="none" stroke="#6b4c10" stroke-width=".8"/><text x="70" y="66" text-anchor="middle" font-family="Georgia,serif" font-size="11" font-weight="700" fill="#5a3f0b">★ ★ ★</text><text x="70" y="82" text-anchor="middle" font-family="Georgia,serif" font-size="14" font-weight="700" fill="#5a3f0b">${new Date().getFullYear()}</text></svg>`}
let sigSeed='a';
function rnd(seed){let x=0;for(const ch of seed)x=(x*31+ch.charCodeAt(0))>>>0;x=x||7;return()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296}}
const SIGF=["'Herr Von Muellerhoff'","'Mrs Saint Delafield'","'Monsieur La Doulaise'"];
function sigHtml(name,txt,src,ink){
  if(src)return `<div class="s"><img src="${src}" alt=""></div>`;
  const clean=(name||'').replace(/^(م\.|د\.|أ\.|المهندس|الدكتور)\s*/,'');
  const word=(txt||'').trim()||clean;
  const r=rnd(word+'|'+sigSeed);const ar=/[\u0600-\u06FF]/.test(word);
  const fam=ar?"'Aref Ruqaa'":SIGF[Math.floor(r()*SIGF.length)];
  const size=ar?34+r()*6:(fam.includes('Herr')?58:fam.includes('Mrs')?50:46)+r()*8;
  const rot=-(4+r()*8),sk=-(6+r()*12);
  const p=(a,b)=>(a+r()*(b-a)).toFixed(1);
  /* flourishes in a 240x96 box: under-swoosh that loops back, a cross-stroke, a dot */
  const y=p(64,74);
  const swoosh=`M${p(14,40)} ${p(58,70)} C${p(60,90)} ${p(80,92)}, ${p(150,190)} ${p(50,60)}, ${p(206,228)} ${p(44,54)} S${p(150,170)} ${p(70,80)}, ${p(96,120)} ${y}`;
  const loop=`M${p(40,70)} ${p(20,34)} c${p(-22,-12)} ${p(18,26)}, ${p(-6,4)} ${p(40,48)}, ${p(14,24)} ${p(16,26)}`;
  const slash=`M${p(150,170)} ${p(30,40)} q${p(20,30)} ${p(-6,6)} ${p(40,56)} ${p(-12,-4)}`;
  const k=r();
  return `<div class="s"><div class="sg"><div class="w" style="font-family:${fam};font-size:${size.toFixed(0)}px;transform:translateX(-50%) rotate(${rot.toFixed(1)}deg) skewX(${sk.toFixed(1)}deg)">${esc(word)}</div>
  <svg viewBox="0 0 240 96" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" opacity=".9" transform="rotate(${(rot/2).toFixed(1)} 120 60)">
  <path d="${swoosh}" stroke-width="1.9"/><path d="${swoosh}" stroke-width=".7" transform="translate(1.5 1.2)" opacity=".6"/>
  ${k>.35?`<path d="${loop}" stroke-width="1.5"/>`:''}${k<.7?`<path d="${slash}" stroke-width="1.6"/>`:''}
  <circle cx="${p(196,226)}" cy="${p(22,34)}" r="1.8" fill="${ink}" stroke="none"/></g></svg></div></div>`}

function tfEmblem(c){return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><polygon points="60,5 107.6,32.5 107.6,87.5 60,115 12.4,87.5 12.4,32.5" fill="none" stroke="${c}" stroke-width="3.2" stroke-linejoin="round"/><polygon points="60,13 100.6,36.5 100.6,83.5 60,107 19.4,83.5 19.4,36.5" fill="none" stroke="${c}" stroke-width="1" opacity=".7"/><g fill="${c}"><path d="M33 33h54v10H65v44H55V43H33z"/><path d="M65 55h19v9H65z"/><circle cx="21" cy="33" r="3"/><circle cx="97" cy="64.5" r="3"/><circle cx="60" cy="99" r="3"/><circle cx="95.5" cy="38" r="2.2"/><path d="M81 19l1.6 4.4 4.4 1.6-4.4 1.6L81 31l-1.6-4.4L75 25l4.4-1.6z"/></g><g fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"><path d="M33 38H26l-4 -4"/><path d="M84 59.5h8l4 4"/><path d="M60 87v9"/><path d="M87 38h6"/></g></svg>`}
const SITE='https://alzbymndhr7-lab.github.io/technofact1/';
const LEVELS=[null,
  {ar:'سهل',en:'Basic',grade:'مقبول',egrade:'Pass',hours:10},
  {ar:'متوسط',en:'Intermediate',grade:'جيد',egrade:'Good',hours:25},
  {ar:'صعب',en:'Advanced',grade:'جيد جداً',egrade:'Very Good',hours:35},
  {ar:'محترف',en:'Professional',grade:'ممتاز',egrade:'Excellent',hours:50}];
/* one template per track, so every field looks the same */
const TRACK_TPL={programming:0,web:6,data:10,ai:16,security:4,networks:8,office:2,design:19,engineering:9,mobile:7,cloud:18,business:13};
const TRACKS={programming:['البرمجة','Programming'],web:['تطوير الويب','Web Development'],data:['علوم البيانات','Data Science'],ai:['الذكاء الاصطناعي','Artificial Intelligence'],security:['الأمن السيبراني','Cybersecurity'],networks:['الشبكات والسحابة','Networks and Cloud'],office:['المكتبي والأعمال','Office and Business'],design:['التصميم والمونتاج','Design and Media'],engineering:['البرامج الهندسية','Engineering Software'],mobile:['تطبيقات الموبايل','Mobile Apps']};
const pad=n=>String(n).padStart(2,'0');
const fAr=d=>d.toLocaleDateString('ar-JO-u-nu-latn',{day:'numeric',month:'long',year:'numeric'});
const fEn=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
function qrImg(text){try{const q=qrcode(0,'M');q.addData(text);q.make();return q.createDataURL(4,0)}catch(e){return ''}}
function verifyUrl(id){return SITE+'academy/verify.html?id='+encodeURIComponent(id)}

/* c = verify_certificate() result */
function certHtml(c){
  const t=T[TRACK_TPL[c.track]??0],L=LEVELS[c.level]||LEVELS[1],f=c.gender==='f',d=new Date(c.issued_at);
  const tr=TRACKS[c.track]||['',''];
  const qr=qrImg(verifyUrl(c.id));
  sigSeed='a';const s1=sigHtml('أحمد الزعبي','A. Al-Zoubi','',t.sig);sigSeed='d';const s2=sigHtml('أحمد الزعبي','Ahmad Zoubi','',t.sig);
  return `<div class="cert ${t.f}" style="--cbg:${t.bg};--cink:${t.ink};--cac:${t.ac};--csig:${t.sig};--ft:${t.ft},serif;--fn:${t.fn},serif;--fe:${t.fe},serif;--fa:Amiri,serif">
  <svg class="frm" viewBox="0 0 1123 794" xmlns="http://www.w3.org/2000/svg">${frame(t)}</svg>
  <div class="cin">
    <div class="c-head"><div class="c-logo tf">${tfEmblem(t.ac)}</div><div class="c-org"><b>أكاديمية تكنو فاكت</b><i>TECHNO FACT ACADEMY</i></div></div>
    <div class="c-title">شهادة اجتياز امتحان مستوى</div><div class="c-etitle">CERTIFICATE OF PROFICIENCY</div>
    <div class="c-line">تشهد أكاديمية تكنو فاكت بأنّ ${f?'المتدرّبة':'المتدرّب'}<em>This is to certify that</em></div>
    <div class="c-name">${esc(c.name_ar)}</div><div class="c-ename">${esc(c.name_en)}</div>
    <div class="c-rule"></div>
    <div class="c-line" style="margin-top:2px">${f?'قد اجتازت':'قد اجتاز'} امتحان المستوى «${L.ar}» في<em>has passed the ${L.en} level examination in</em></div>
    <div class="c-course">${esc(c.course_ar)}</div><div class="c-ecourse">${esc(c.course_en)}</div>
    <div class="c-det">بنسبة ${c.score}% وبتقدير «${L.grade}»، بما يعادل ${L.hours} ${L.hours<=10?'ساعات':'ساعة'} تدريبية، وذلك بتاريخ ${fAr(d)}.
      <em>with a score of ${c.score}% and a grade of “${L.egrade}”, equivalent to ${L.hours} training hours, on ${fEn(d)}.</em></div>
    <span class="c-track">المسار: ${tr[0]} · Track: ${tr[1]}</span>
    <div class="c-foot">
      <div class="c-sig">${s1}<hr><b>أحمد الزعبي</b><small>المدرّب · Trainer</small></div>
      <div class="c-seals one">${goldSeal()}</div>
      <div class="c-sig">${s2}<hr><b>أحمد الزعبي</b><small>مدير الأكاديمية · Academy Director</small></div>
    </div>
    <div class="c-contact">${qr?`<img class="c-qr" src="${qr}" alt="">`:''}<div><b>موقع تكنو فاكت</b> · <span dir="ltr">alzbymndhr7-lab.github.io/technofact1</span> · <span dir="ltr">Ahmedzouib065@gmail.com</span> · <span dir="ltr">+962 79 158 7603</span> · عمّان / الأردن
      <small>رقم الشهادة <span dir="ltr">${esc(c.id)}</span> — امسح الرمز للتحقق من صحة الشهادة · Scan to verify</small></div></div>
  </div></div>`;
}
window.TFCert={certHtml,LEVELS,TRACKS,TRACK_TPL,verifyUrl,esc};
})();
