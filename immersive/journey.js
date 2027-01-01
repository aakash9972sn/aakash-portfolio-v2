(() => {
'use strict';
const $=s=>document.querySelector(s);
const chapters=[
 {label:'01 / 04 · ORIGIN',title:'From signal<br>to <em>system.</em>',desc:"I'm Aakash, an electronics engineering student at DTU. Scroll through the miniature world of silicon, logic and embedded systems.",name:'Silicon substrate',sub:'SILICON / CIRCUIT / SYSTEM',accent:'#bdf27b'},
 {label:'02 / 04 · DIGITAL',title:'Logic<br>becomes <em>design.</em>',desc:'RTL turns Boolean ideas into real hardware structures. My starting point: signed arithmetic, testbenches and learning the Vivado flow.',name:'Digital logic fabric',sub:'RTL / TESTBENCH / FPGA',accent:'#b6df86'},
 {label:'03 / 04 · ANALOG',title:'The art<br>of <em>amplification.</em>',desc:'Biasing, gain, frequency response and feedback make the small signals useful. I study circuits and verify their behaviour through analysis and simulation.',name:'Analog pathway',sub:'BIAS / GAIN / FEEDBACK',accent:'#f2ba7b'},
 {label:'04 / 04 · SYSTEMS',title:'Circuits<br>meet <em>the world.</em>',desc:'Interfaces, embedded controllers and connected systems turn electrical signals into useful experiences. Explore the projects and tools below.',name:'Embedded interface',sub:'SENSORS / INTERFACES / SYSTEMS',accent:'#8be0e2'}
];
const stage=$('#stage'), journey=$('.journey'), sticky=$('.sticky'), world=$('#world'), copy=$('.chapter-copy'), prev=$('#prev'), next=$('#next'), play=$('#play'), enter=$('#enter');
const buttons=[...document.querySelectorAll('[data-jump]')];
const viewMode=$('#view-mode');
viewMode.addEventListener('click',()=>{const model=stage.classList.toggle('model-view');viewMode.setAttribute('aria-pressed',String(model));viewMode.setAttribute('aria-label',model?'Switch to cinematic view':'Switch to live 3D model');viewMode.querySelector('b').textContent=model?'Cinema view':'3D model'});
const media=matchMedia('(prefers-reduced-motion: reduce)');
let chapter=0,progress=0,visualProgress=0,playing=false,playStart=0,playFrom=0,playFrame=0,visible=true,frame=0,drawTime=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
function setChapter(n){
 n=clamp(n,0,3);if(n===chapter&&stage.dataset.ready)return;
 chapter=n;stage.dataset.ready='1';stage.dataset.scene=String(n);
 const c=chapters[n];$('#eyebrow').textContent=c.label;$('#chapter-title').innerHTML=c.title;$('#chapter-desc').textContent=c.desc;$('#scene-name').textContent=c.name;$('#scene-sub').textContent=c.sub;
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
 prev.disabled=n===0;next.disabled=n===3;
 enter.innerHTML=(n===0?'Enter the journey':n===3?'Explore projects':'Continue the journey')+' <span aria-hidden="true">↓</span>';
 copy.classList.remove('swap');if(!media.matches){void copy.offsetWidth;copy.classList.add('swap')}
}
function range(){return Math.max(1,journey.offsetHeight-sticky.offsetHeight)}
function startY(){return Math.max(0,journey.offsetTop-document.querySelector(".mast").offsetHeight)}
function current(){return clamp((scrollY-startY())/range(),0,1)}
function setProgress(p){progress=clamp(p,0,1);if(!media.matches){const ff=progress*3-Math.floor(progress*3);stage.style.setProperty('--camera-x',((ff-.5)*5)+'%');stage.style.setProperty('--shot-zoom',String(1.06+.14*Math.sin(ff*Math.PI)))}else{stage.style.removeProperty('--camera-x');stage.style.removeProperty('--shot-zoom')}setChapter(Math.round(progress*3));$('#progress').style.width=(25+progress*75)+'%';if(media.matches){visualProgress=progress;draw(0)}}
function go(n){stopPlay();n=clamp(n,0,3);if(media.matches){setProgress(n/3);return}
 const y=startY()+range()*n/3;
 window.scrollTo({top:y,behavior:'smooth'});setProgress(n/3);
}
function sync(){if(!media.matches)setProgress(current())}
function stopPlay(){if(!playing)return;playing=false;cancelAnimationFrame(playFrame);play.setAttribute('aria-pressed','false');play.setAttribute('aria-label','Play guided journey');play.innerHTML='<span aria-hidden="true">▷</span> <b>Play</b>'}
function startPlay(){if(playing){stopPlay();return}if(media.matches)return;playing=true;playFrom=current();if(playFrom>=.99)playFrom=0;playStart=performance.now();play.setAttribute('aria-pressed','true');play.setAttribute('aria-label','Pause guided journey');play.innerHTML='<span aria-hidden="true">Ⅱ</span> <b>Pause</b>';const duration=16500*(1-playFrom);
 const tick=t=>{if(!playing)return;const f=clamp((t-playStart)/Math.max(100,duration),0,1);window.scrollTo({top:startY()+range()*lerp(playFrom,1,f),behavior:'instant'});if(f<1)playFrame=requestAnimationFrame(tick);else stopPlay()};playFrame=requestAnimationFrame(tick)
}
buttons.forEach(b=>b.addEventListener('click',()=>go(Number(b.dataset.jump))));prev.addEventListener('click',()=>go(chapter-1));next.addEventListener('click',()=>go(chapter+1));enter.addEventListener('click',()=>{if(chapter===3){stopPlay();$('#work').scrollIntoView({behavior:media.matches?'auto':'smooth'})}else go(chapter+1)});play.addEventListener('click',startPlay);
window.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',()=>{resize();sync()},{passive:true});['wheel','touchstart','pointerdown'].forEach(e=>window.addEventListener(e,ev=>{if(!ev.target.closest?.('#play'))stopPlay()},{passive:true}));window.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)&&e.target!==play)stopPlay()});
function motionChanged(){stopPlay();play.disabled=media.matches;play.title=media.matches?'Guided motion disabled by your system preference':'';if(media.matches){setProgress(chapter/3);cancelAnimationFrame(frame);frame=0;}else{sync();ensureFrame()}}
media.addEventListener?.('change',motionChanged);
const filters=[...document.querySelectorAll('[data-filter]')],cards=[...document.querySelectorAll('[data-category]')];filters.forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.filter;let n=0;cards.forEach(c=>{c.hidden=k!=='all'&&c.dataset.category!==k;if(!c.hidden)n++});filters.forEach(f=>f.setAttribute('aria-pressed',String(f===b)));$('#count').textContent=String(n).padStart(2,'0')+(n===1?' project':' projects')}));
/* Original 3D projection. Geometry is illustrative, not a device simulation. The
   camera traverses four stations on a single continuous circuit landscape. */
const ctx=world.getContext('2d'), boxes=[], traces=[], nodes=[], rand=(seed)=>{let x=Math.sin(seed*19.13)*43758.5453;return x-Math.floor(x)};
const centers=[0,790,1580,2370];
const palette=['#bdf27b','#b6df86','#f2ba7b','#8be0e2'];
const V=(x,y,z)=>({x,y,z});
function box(x,z,y,w,d,h,top,front,side,edge){
 const a=V(x-w/2,y,z-d/2),b=V(x+w/2,y,z-d/2),c=V(x+w/2,y,z+d/2),d0=V(x-w/2,y,z+d/2),at=V(a.x,y+h,a.z),bt=V(b.x,y+h,b.z),ct=V(c.x,y+h,c.z),dt=V(d0.x,y+h,d0.z);
 boxes.push({x,y,z,topY:y+h,layer:y<=12?0:1,faces:[
  {points:[a,b,bt,at],color:side,stroke:edge},
  {points:[b,c,ct,bt],color:front,stroke:edge},
  {points:[c,d0,dt,ct],color:front,stroke:edge},
  {points:[d0,a,at,dt],color:side,stroke:edge},
  {points:[at,bt,ct,dt],color:top,stroke:edge,top:true}
 ]});
}
function line(points,color,width=1,pulse=false,seed=1){traces.push({points,color,width,pulse,seed})}
for(let k=0;k<centers.length;k++){
 const x=centers[k], a=palette[k];
 box(x,0,-12,510,370,24,'#17352e','#0b211d','#102924','#36594b');
 box(x,0,12,486,346,3,'#204239','#1a342d','#1d3c33','#4c7160');
 for(let i=-7;i<=7;i++){line([V(x+i*30,16,-168),V(x+i*30,16,168)],'#78a78a24',.7);line([V(x-240,16,i*22),V(x+240,16,i*22)],'#78a78a24',.7)}
 for(let i=0;i<18;i++){let z=-150+i*17.5,side=i%2?-1:1;line([V(x+side*242,18,z),V(x+side*173,18,z),V(x+side*147,18,z*.65),V(x+side*82,18,z*.65)],a+'92',1.3,true,k*70+i);nodes.push({v:V(x+side*232,19,z),color:a})}
 for(let i=0;i<9;i++){const dx=-180+i*45,zz=i%2?-112:112;box(x+dx,zz,18,12,27,9,'#b6a278','#61593c','#81714a','#b9a77e')}
 if(k===0){
   box(x,0,18,182,149,28,'#1b2529','#0a1419','#16232a','#719783');
   box(x,0,47,125,101,7,'#5b8958','#1f3527','#374f34','#b7ea87');
   for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const xx=x+i*12,z=j*10;box(xx,z,54,9,8,2,(i+j)%3?'#83b275':'#a9d98e','#426d4c','#507f55','#98c78c66')}
   for(let i=-5;i<=5;i++){for(const s of [-1,1]){box(x+s*99,i*12,17,19,4,4,'#c3ad78','#675f42','#8c7952','#ddbd7e');box(x+i*15,s*83,17,5,20,4,'#c3ad78','#675f42','#8c7952','#ddbd7e')}}
 }else if(k===1){
   for(let r=-2;r<=2;r++)for(let c=-3;c<=3;c++){const xx=x+c*51,z=r*49;const high=(r+c+10)%3===0;box(xx,z,19,36,30,high?29:12,high?'#91ba64':'#365f42','#18382b','#284b34','#a7d47c');if(c<3)line([V(xx+18,21,z),V(xx+33,21,z),V(xx+33,21,z+8),V(xx+51-18,21,z+8)],a+'bb',1.8,true,(r+2)*9+c+3)}
 }else if(k===2){
   for(const dx of [-125,-43,43,125]){box(x+dx,0,18,55,64,14,'#513e36','#292d2b','#45352f','#ddab78');box(x+dx,0,32,44,53,25,'#9d7750','#5a3b2c','#6e4830','#f2ba7b');box(x+dx,0,57,30,36,6,'#e4b77b','#876040','#ae845e','#ffe0a9')}
   for(let i=0;i<3;i++){const p=[];for(let n=0;n<=64;n++){let q=n/64;p.push(V(x-220+q*440,70+Math.sin(q*Math.PI*4+i*.18)*32,-115+i*15))}line(p,a+(i===0?'ff':'58'),i===0?2.5:1,true,i+6)}
 }else{
   box(x-98,0,18,108,140,22,'#254d4d','#143c37','#173839','#91c8c0');
   for(let r=0;r<5;r++){const i=18+r*11;line([V(x-98-i,42,-i),V(x-98+i,42,-i),V(x-98+i,42,i),V(x-98-i,42,i),V(x-98-i,42,-i)],a+'bb',1.5,true,r+31)}
   box(x+86,0,18,131,100,24,'#254b49','#173632','#173b37','#8cded6');
   box(x+86,0,42,83,65,5,'#132629','#173a37','#1c413d','#8fd9da');
   for(let i=0;i<6;i++)box(x+51+i*14,-2,47,8,20+Math.sin(i*1.4)*10,3,'#8be0e2','#427a7a','#458989','#9bf3f1');
 }
 if(k<3){for(let i=0;i<8;i++){const z=-58+i*17;line([V(x+255,0,z),V(x+350,0,z),V(x+385,0,z+20),V(x+535,0,z+20)],a+'75',1.8,true,i+k*15)}}
}
let width=0,height=0,pixel=1;
function resize(){const r=world.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);pixel=Math.min(window.devicePixelRatio||1,1.6);world.width=Math.round(width*pixel);world.height=Math.round(height*pixel);if(ctx)ctx.setTransform(pixel,0,0,pixel,0,0);if(media.matches)draw(0)}
let tiltX=0,tiltY=0;
stage.addEventListener('pointermove',e=>{if(media.matches||e.pointerType==='touch')return;const r=stage.getBoundingClientRect();tiltX=(e.clientX-r.left)/r.width-.5;tiltY=(e.clientY-r.top)/r.height-.5});
stage.addEventListener('pointerleave',()=>{tiltX=0;tiltY=0});
function draw(t){
 if(!ctx||!width||!height)return;const mobile=width<710, u=visualProgress*3, a=Math.floor(u), f=u-a,cx=lerp(centers[Math.min(3,a)],centers[Math.min(3,a+1)],f);
 const yaw=-.37+Math.sin(u*.7)*.24+tiltX*.2, pitch=.58+Math.cos(u*.9)*.11+tiltY*.1, cos=Math.cos(yaw), sin=Math.sin(yaw), cp=Math.cos(pitch), sp=Math.sin(pitch);
 const cinematic=Math.sin(f*Math.PI);const scale=Math.min(width*(mobile?1.24:.69),height*1.05)*(1+.12*cinematic), dist=mobile?750:750, originX=width*(mobile?.51:.73), originY=height*(mobile?.265:.49);
 function project(v){const dx=v.x-cx,dz=v.z;const xx=dx*cos-dz*sin, zz=dx*sin+dz*cos, yy=v.y*cp-zz*sp, depth=zz*cp+v.y*sp;const den=dist+depth;if(den<75)return null;const s=scale/den;return{x:originX+xx*s,y:originY-yy*s,depth,s}}
 ctx.clearRect(0,0,width,height);
 const back=ctx.createRadialGradient(originX,originY,0,originX,originY,Math.max(width,height)*.7);const baseColors=['#3e6250','#3b6241','#624b37','#315b61'],midColors=['#183429','#1b3526','#352a24','#17373a'];
 back.addColorStop(0,baseColors[chapter]);back.addColorStop(.42,midColors[chapter]);back.addColorStop(1,'#071113');ctx.fillStyle=back;ctx.fillRect(0,0,width,height);
 ctx.save();ctx.globalAlpha=.32;ctx.strokeStyle='#52766c';ctx.lineWidth=.75;
 for(let i=-6;i<=6;i++){let z=i*60;let p=project(V(cx-950,-18,z)),q=project(V(cx+950,-18,z));if(p&&q){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}}
 for(let x=Math.floor((cx-1000)/60)*60;x<=cx+1000;x+=60){let p=project(V(x,-18,-350)),q=project(V(x,-18,350));if(p&&q){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}}ctx.restore();
 // Long substrate faces must be painted before foreground components.
 // A face-depth sort alone lets large slabs incorrectly hide a raised die.
 function polygon(face,p){
   ctx.beginPath();p.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath();
   ctx.fillStyle=face.color;
   if(face.top){
    const minY=Math.min(...p.map(v=>v.y)),maxY=Math.max(...p.map(v=>v.y));
    if(maxY>minY+.1){const grad=ctx.createLinearGradient(0,minY,0,maxY);grad.addColorStop(0,face.color);grad.addColorStop(1,face.color);ctx.fillStyle=grad}
   }
   ctx.fill();if(face.stroke){ctx.strokeStyle=face.stroke;ctx.lineWidth=.8;ctx.stroke()}
 }
 function drawBoxes(layer){
   const list=boxes.filter(o=>o.layer===layer&&Math.abs(o.x-cx)<820).map(o=>({o,center:project(V(o.x,o.y,o.z))})).filter(o=>o.center);
   list.sort((a,b)=>layer===0?(a.o.y-b.o.y)||(b.center.depth-a.center.depth): (a.o.y-b.o.y)||(b.center.depth-a.center.depth));
   for(const {o} of list){
    const sides=o.faces.slice(0,4).map(face=>({face,p:face.points.map(project)})).filter(v=>v.p.every(Boolean)).sort((a,b)=>b.p.reduce((s,p)=>s+p.depth,0)-a.p.reduce((s,p)=>s+p.depth,0));
    for(const v of sides)polygon(v.face,v.p);
    const top=o.faces[4], points=top.points.map(project);if(points.every(Boolean))polygon(top,points);
   }
 }
 drawBoxes(0);
 function paintTraces(elevated){for(const tr of traces){if((tr.points.some(p=>p.y>35))!==elevated)continue;if(Math.abs(tr.points[0].x-cx)>850)continue;let points=tr.points.map(project);if(points.some(p=>!p))continue;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=tr.color;ctx.lineWidth=tr.width;ctx.stroke();
 if(tr.pulse&&!media.matches){const phase=((t*.00026+rand(tr.seed))%1)*(points.length-1),i=Math.min(points.length-2,Math.floor(phase)),r=phase-i,p=points[i],q=points[i+1];if(p&&q){const x=lerp(p.x,q.x,r),y=lerp(p.y,q.y,r);ctx.beginPath();ctx.fillStyle=tr.color.slice(0,7);ctx.shadowColor=tr.color.slice(0,7);ctx.shadowBlur=9;ctx.arc(x,y,1.7,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0}}}}
 paintTraces(false);drawBoxes(1);paintTraces(true);
 for(const node of nodes){if(Math.abs(node.v.x-cx)>650)continue;const p=project(node.v);if(!p)continue;ctx.beginPath();ctx.fillStyle=node.color;ctx.arc(p.x,p.y,1.9,0,Math.PI*2);ctx.fill()}
 ctx.save();ctx.globalAlpha=.36;for(let i=0;i<55;i++){let x=rand(i*3+12)*width,y=rand(i*7+9)*height;ctx.fillStyle=i%3===0?palette[chapter]:'#b7d4bd';ctx.fillRect(x,y,i%9===0?2:1,i%9===0?2:1)}ctx.restore();
 const label=project(V(centers[0],58,0));
 if(label&&Math.abs(centers[0]-cx)<300){ctx.save();ctx.translate(label.x,label.y);ctx.rotate(-.18);ctx.fillStyle='#e3f9cc';ctx.font='700 '+Math.round(clamp(label.s*25,12,22))+'px Arial';ctx.textAlign='center';ctx.shadowBlur=9;ctx.shadowColor='#8ad565';ctx.fillText('AA',0,0);ctx.restore()}
 /* Cinematic lens overlay, intentionally quiet and subordinate to text. */
 ctx.save();ctx.strokeStyle='#c5ead733';ctx.lineWidth=1;const rr=mobile?Math.min(width*.41,height*.2):Math.min(width*.23,height*.34);ctx.beginPath();ctx.arc(originX,originY,rr,0,Math.PI*2);ctx.stroke();ctx.setLineDash([4,8]);ctx.beginPath();ctx.arc(originX,originY,rr+9,0,Math.PI*2);ctx.stroke();ctx.restore();
}
function render(t){frame=0;if(!visible||media.matches||document.hidden)return;visualProgress=lerp(visualProgress,progress,.12);if(t-drawTime>=30){draw(t);drawTime=t}ensureFrame()}
function ensureFrame(){if(!frame&&visible&&!media.matches&&!document.hidden)frame=requestAnimationFrame(render)}
if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)ensureFrame();else{cancelAnimationFrame(frame);frame=0;stopPlay()}},{threshold:.01}).observe(stage);
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;stopPlay()}else ensureFrame()});
setChapter(0);resize();sync();motionChanged();ensureFrame();
})();
