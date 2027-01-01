'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const form=$('figure-form'),status=$('figure-status'),ref=$('figure-reference'),preview=$('figure-preview'),dl=$('figure-download'),promptInput=$('figure-prompt');
 const presets=[...document.querySelectorAll('[data-preset]')];
 const blockInputs=[1,2,3].map(n=>$('block-label-'+n));
 const clearRef=$('figure-clear-reference');
 const validTypes=['image/png','image/jpeg','image/webp'];
 let resultUrl=null, resultSvg=null, busy=false;
 const svgBtn=$('figure-svg'),zoom=$('figure-zoom'),fit=$('figure-fit');
 const config=[$('figure-title-input'),$('figure-layout'),$('figure-style')];
 function report(message,kind='info'){status.textContent=message;status.dataset.kind=kind}
 function updateCount(){$('figure-count').textContent=promptInput.value.length+' / 1000'}
 function setBusy(value){
  busy=value;
  preview.setAttribute('aria-busy',String(value));form.setAttribute('aria-busy',String(value));
  for(const control of [$('figure-submit'),$('figure-template'),promptInput,ref,clearRef,...presets,...blockInputs,...config])control.disabled=value;
  dl.disabled=value||!resultUrl;svgBtn.disabled=value||!resultSvg;zoom.disabled=fit.disabled=value||!resultUrl;
  $('figure-submit').querySelector('span').textContent=value?'Generating…':'Generate / edit with Gemini';
 }
 function bytesAsData(file){
  return new Promise((resolve,reject)=>{
   const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Could not read image.'));
   reader.readAsDataURL(file);
  });
 }
 function show(url,caption,kind,svg=null){
  resultUrl=url;resultSvg=svg;
  const img=document.createElement('img');img.alt=caption||'Generated educational diagram';img.src=url;
  preview.replaceChildren(img);$('figure-caption').textContent=caption||'Figure preview';
  $('figure-kind').textContent=kind;dl.disabled=busy;svgBtn.disabled=busy||!resultSvg;zoom.disabled=fit.disabled=busy;zoom.value=100;applyZoom();
 }
 function checkReference(){
  const file=ref.files?.[0];clearRef.hidden=!file;
  return !file||(validTypes.includes(file.type)&&file.size<=5*1024*1024);
 }
 ref.addEventListener('change',()=>{
  if(!checkReference()){report('Choose PNG, JPEG or WebP images up to 5 MB.','error');return;}
  if(ref.files?.length)report('Reference attached. Only the Gemini workflow uploads this file.');
 });
 clearRef.addEventListener('click',()=>{ref.value='';checkReference();report('Reference cleared.');ref.focus()});
 async function submit(event){
  event.preventDefault();if(busy)return;
  const prompt=promptInput.value.trim();
  if(prompt.length<8){report('Please enter a descriptive prompt of at least 8 characters.','error');promptInput.focus();return;}
  const file=ref.files?.[0];
  if(!checkReference()){report('Use PNG, JPEG or WebP images up to 5 MB.','error');ref.focus();return;}
  setBusy(true);report('Requesting image from the configured Gemini backend…');
  try{
   const response=await fetch((window.API_BASE_URL||'')+'/api/ai/image',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({prompt,referenceDataUrl:file?await bytesAsData(file):null}),
    signal:AbortSignal.timeout(95000)
   });
   const body=await response.json().catch(()=>({}));
   if(!response.ok)throw Error(body.error||'Image generation is not available.');
   if(!/^data:image\/(?:png|jpeg|webp);base64,/.test(body.imageDataUrl||''))throw Error('Image API did not return a valid image.');
   show(body.imageDataUrl,'AI-generated or AI-edited illustration. Review scientific accuracy.','Gemini output');
   report('Image generated. Review and download when ready.','success');
  }catch(e){
   report((e.name==='TimeoutError'?'Image request timed out.':(e.message||'Image generation unavailable.'))+' The local template remains available.','error');
  }finally{setBusy(false)}
 }
 form.addEventListener('submit',submit);
 promptInput.addEventListener('input',()=>{updateCount();presets.forEach(b=>b.setAttribute('aria-pressed','false'))});
 presets.forEach(b=>{
  b.setAttribute('aria-pressed','false');
  b.addEventListener('click',()=>{
   promptInput.value=b.dataset.preset;updateCount();
   const labels=b.dataset.blocks.split('|');blockInputs.forEach((input,i)=>input.value=labels[i]||'');
   presets.forEach(p=>p.setAttribute('aria-pressed',String(p===b)));
   report('Example loaded. Edit the prompt or block labels to fit your figure.');
  });
 });
 const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 function applyZoom(){const value=Number(zoom.value);$('figure-zoom-label').textContent=value+'%';const image=preview.querySelector('img');if(image){image.style.width=value+'%';image.style.maxWidth='none';image.style.flex='0 0 auto';}preview.classList.toggle('is-zoomed',value>100);}
 zoom.addEventListener('input',applyZoom);fit.addEventListener('click',()=>{zoom.value=100;applyZoom();preview.scrollTo({top:0,left:0});});
 function template(){
  if(busy)return;
  const labels=blockInputs.map((input,i)=>input.value.trim()||['Input','Processing','Output'][i]);
  const vertical=$('figure-layout').value==='vertical',style=$('figure-style').value,W=vertical?800:1280,H=vertical?1000:720;
  const palette=style==='dark'?{bg:'#102239',ink:'#edf5ff',muted:'#adc6de',box:'#223e59',stroke:'#86c8f6'}:style==='print'?{bg:'#fff',ink:'#111',muted:'#555',box:'#fff',stroke:'#111'}:{bg:'#fff',ink:'#18344c',muted:'#4d6785',box:'#e7f2fb',stroke:'#367ca7'};
  const title=$('figure-title-input').value.trim()||'Illustrative block diagram';const boxes=vertical?[{x:220,y:210,w:360,h:140},{x:220,y:420,w:360,h:140},{x:220,y:630,w:360,h:140}]:[120,490,860].map(x=>({x,y:277,w:300,h:147}));
  const font=(word,b)=>Math.min(31,Math.max(16,Math.floor((b.w-35)/(Math.max(word.length,8)*.60))));
  const blocks=boxes.map((b,i)=>'<rect x="'+b.x+'" y="'+b.y+'" width="'+b.w+'" height="'+b.h+'" rx="13" fill="'+palette.box+'" stroke="'+palette.stroke+'" stroke-width="3"/><text x="'+(b.x+b.w/2)+'" y="'+(b.y+b.h/2+9)+'" font-size="'+font(labels[i],b)+'" font-weight="700" fill="'+palette.ink+'" text-anchor="middle">'+esc(labels[i])+'</text>').join('');
  const arrows=boxes.slice(0,-1).map((b,i)=>{const next=boxes[i+1],v=vertical?[b.x+b.w/2,b.y+b.h+9,next.x+next.w/2,next.y-12]:[b.x+b.w+10,b.y+b.h/2,next.x-12,next.y+next.h/2];return '<path d="M'+v[0]+' '+v[1]+'L'+v[2]+' '+v[3]+'" fill="none" stroke="'+palette.stroke+'" stroke-width="4" marker-end="url(#arrow)"/>'}).join('');
  const tf=Math.min(40,Math.floor((W-80)/(Math.max(title.length,14)*.56)));
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" font-family="Arial,sans-serif"><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="'+palette.stroke+'"/></marker></defs><rect width="'+W+'" height="'+H+'" fill="'+palette.bg+'"/><text x="'+W/2+'" y="90" text-anchor="middle" font-size="'+tf+'" font-weight="700" fill="'+palette.ink+'">'+esc(title)+'</text><text x="'+W/2+'" y="132" text-anchor="middle" font-size="20" fill="'+palette.muted+'">Local editable block diagram</text>'+blocks+arrows+'<text x="'+W/2+'" y="'+(H-85)+'" text-anchor="middle" font-size="18" fill="'+palette.muted+'">Illustrative template — verify engineering connections</text></svg>';
  show('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),'Offline editable '+(vertical?'vertical':'horizontal')+' block diagram; not a verified electrical schematic.','Offline template · '+W+' × '+H,svg);
  report('Offline template created. PNG and editable SVG are available; no AI request or upload.','success');
 }
 svgBtn.addEventListener('click',()=>{if(busy||!resultSvg)return;const u=URL.createObjectURL(new Blob([resultSvg],{type:'image/svg+xml'}));const a=document.createElement('a');a.download='aakash-diagram.svg';a.href=u;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});
 $('figure-template').addEventListener('click',template);
 dl.addEventListener('click',()=>{
  if(busy||!resultUrl)return;
  const img=new Image();img.onload=()=>{
   const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
   canvas.getContext('2d').drawImage(img,0,0);
   const a=document.createElement('a');a.download='aakash-figure-'+Date.now()+'.png';a.href=canvas.toDataURL('image/png');a.click();
  };
  img.onerror=()=>report('Could not prepare PNG. Try generating a new figure.','error');
  img.src=resultUrl;
 });
 updateCount();
})();
