/* Techno Fact Academy — tiny client for the exam functions */
(function(){
const C=window.TFA_CONFIG||{};
const ready=!!(C.SUPABASE_URL&&C.SUPABASE_ANON_KEY);
async function rpc(fn,args){
  if(!ready)throw new Error('not_configured');
  const r=await fetch(C.SUPABASE_URL.replace(/\/$/,'')+'/rest/v1/rpc/'+fn,{
    method:'POST',
    headers:{'Content-Type':'application/json',apikey:C.SUPABASE_ANON_KEY,Authorization:'Bearer '+C.SUPABASE_ANON_KEY},
    body:JSON.stringify(args||{})
  });
  const txt=await r.text();let data=null;try{data=txt?JSON.parse(txt):null}catch(e){}
  if(!r.ok){const m=(data&&(data.message||data.hint))||('http_'+r.status);throw new Error(m)}
  return data;
}
window.TFA={ready,
  courses:()=>rpc('list_courses'),
  start:(course,level,nameAr,nameEn,email,gender)=>rpc('start_exam',{p_course:course,p_level:level,p_name_ar:nameAr,p_name_en:nameEn,p_email:email,p_gender:gender}),
  submit:(attempt,answers)=>rpc('submit_exam',{p_attempt:attempt,p_answers:answers}),
  verify:id=>rpc('verify_certificate',{p_id:id}),
  profile:id=>rpc('get_profile',{p_id:id})
};
/* download helper: renders a certificate element to PNG / PDF */
window.TFAExport=async function(el,kind,name){
  await document.fonts.ready;
  const canvas=await html2canvas(el,{scale:2.5,backgroundColor:null,logging:false,useCORS:true});
  let blob;
  if(kind==='pdf'){const{jsPDF}=window.jspdf;const pdf=new jsPDF({orientation:'landscape',unit:'mm',format:'a4'});pdf.setProperties({title:' '});pdf.addImage(canvas.toDataURL('image/jpeg',.95),'JPEG',0,0,297,210);blob=pdf.output('blob')}
  else blob=await new Promise(r=>canvas.toBlob(r,'image/png'));
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name+'.'+(kind==='pdf'?'pdf':'png');document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  return canvas;
};
})();
