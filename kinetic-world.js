import * as THREE from 'three';
const root=document.querySelector('.kinetic-journey');let canvas=document.querySelector('#world-canvas');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');const mobile=()=>innerWidth<701;
const chapters=[
 {title:['From a spark','to silicon.'],kicker:'01 / THE SUBSTRATE',desc:'An engineering journey through logic, matter, signals and the systems they become. Scroll to move through the world.',href:'#projects',action:'Explore projects',color:0xf5b66b},
 {title:['Logic made','physical.'],kicker:'02 / DIGITAL DOMAIN',desc:'Enter the silicon fabric: gates, arithmetic, and the architecture that turns bits into decisions.',href:'rtl-lab/signed-adder-explorer.html',action:'Enter RTL lab',color:0x56d5ff},
 {title:['Invisible','signals.'],kicker:'03 / ANALOG DOMAIN',desc:'Follow voltage and current through a world of traces, amplification and feedback.',href:'analog-circuit-analysis-design.html',action:'Explore analog',color:0xf6aa67},
 {title:['Systems','that connect.'],kicker:'04 / EMBEDDED DOMAIN',desc:'From an RF field to a digital identity. Explore readers, circuits and real system architecture.',href:'rfid-card-detection.html',action:'Open RFID study',color:0x71f0cc},
 {title:['Make it','work.'],kicker:'05 / LEARNING DOMAIN',desc:'Every idea goes through practice. Enter the GATE workspace, speech studio, figure tools and experiments.',href:'test-centre/',action:'Enter Test Centre',color:0xd6a7ff}
];
const copy=document.querySelector('#world-copy'),title=document.querySelector('#chapter-title'),kicker=document.querySelector('#chapter-kicker'),desc=document.querySelector('#chapter-desc'),open=document.querySelector('#chapter-open'),next=document.querySelector('#chapter-next'),nav=[...document.querySelectorAll('[data-scene]')],bar=document.querySelector('#world-progress'),mode=document.querySelector('#world-mode');
// Original scroll-indexed rendered film (frame sheet textures), with a genuine live 3D alternative.
const filmCanvas=document.querySelector('#film-canvas'),filmCtx=filmCanvas.getContext('2d',{alpha:false});
let film=false,filmManifest=null,filmSheets=new Map(),lastFilm=-1;
function sheet(index){if(index<0||index>=filmManifest.sheets.length)return null;if(filmSheets.has(index))return filmSheets.get(index);const img=new Image();img.decoding='async';img.src=filmManifest.sheets[index];filmSheets.set(index,img);return img;}
function fitFilm(){filmCanvas.width=Math.round(filmCanvas.clientWidth*Math.min(devicePixelRatio,1.5));filmCanvas.height=Math.round(filmCanvas.clientHeight*Math.min(devicePixelRatio,1.5));lastFilm=-1;}
addEventListener('resize',fitFilm);fitFilm();
function drawFilm(v){if(!filmManifest||!filmCtx)return false;const f=Math.round(v/4*(filmManifest.frames-1)),si=Math.floor(f/filmManifest.perSheet),im=sheet(si);sheet(si+1);sheet(si-1);if(!im?.complete||!im.naturalWidth)return false;if(lastFilm===f)return true;lastFilm=f;const {width:fw,height:fh,columns,perSheet}=filmManifest,slot=f%perSheet,sx=(slot%columns)*fw,sy=Math.floor(slot/columns)*fh,w=filmCanvas.width,h=filmCanvas.height,scale=Math.max(w/fw,h/fh),dw=fw*scale,dh=fh*scale;const dx=(w-dw)*(mobile()?.76:.56);filmCtx.drawImage(im,sx,sy,fw,fh,dx,(h-dh)/2,dw,dh);return true;}
function setFilm(on){film=!!on&&!!filmManifest;root.classList.toggle('film-active',film);mode.textContent=film?'FILM MODE / SWITCH TO LIVE 3D':(software?'LIVE 3D / SWITCH TO FILM':'LIVE 3D / SWITCH TO FILM');mode.setAttribute('aria-pressed',String(film));}
mode.addEventListener('click',()=>setFilm(!film));
fetch('art/film/manifest.json').then(r=>{if(!r.ok)throw Error('Film not built');return r.json()}).then(m=>{filmManifest=m;root.dataset.filmReady="true";sheet(0);if(!mobile()&&!reduce.matches)setFilm(true);else setFilm(false);}).catch(()=>{mode.textContent='LIVE 3D / SCROLL CONTROLLED';mode.disabled=true;});
let focused=0,progress=0,target=0,shown=0,changeTimer,entering=false,enterAt=0;
function label(i){if(i===shown)return;shown=i;const c=chapters[i];clearTimeout(changeTimer);copy.classList.add('swap');const apply=()=>{title.replaceChildren(document.createTextNode(c.title[0]),document.createElement('br'),Object.assign(document.createElement('em'),{textContent:c.title[1]}));kicker.textContent=c.kicker;desc.textContent=c.desc;open.innerHTML=c.action+' <span>↗</span>';open.href=c.href;next.innerHTML=(i===4?'All projects':'Next scene')+' <span>↓</span>';nav.forEach((b,j)=>j===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));copy.classList.remove('swap');};if(reduce.matches)apply();else changeTimer=setTimeout(apply,160);}
function goto(i){i=Math.max(0,Math.min(4,i));if(reduce.matches){target=progress=i;label(i);return}const r=root.getBoundingClientRect(),height=root.offsetHeight-innerHeight;scrollTo({top:scrollY+r.top+height*i/4,behavior:'smooth'});}
function enter(href){if(entering)return;if(reduce.matches||href.startsWith('#')){location.href=href;return;}entering=true;enterAt=performance.now();root.classList.add('world-entering');setTimeout(()=>location.href=href,420);}
open.addEventListener('click',e=>{const href=open.getAttribute('href');if(href.startsWith('#')||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();enter(href)});
nav.forEach((b,i)=>b.addEventListener('click',()=>goto(i)));next.addEventListener('click',()=>focused===4?document.querySelector('#projects').scrollIntoView({behavior:reduce.matches?'instant':'smooth'}):goto(focused+1));
function sync(){if(reduce.matches)return;const r=root.getBoundingClientRect();target=THREE.MathUtils.clamp(-r.top/Math.max(1,root.offsetHeight-innerHeight),0,1)*4;}
addEventListener('scroll',sync,{passive:true});addEventListener('resize',sync);sync();
let renderer,software=false,ctx;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;}catch(e){software=true;const newCanvas=canvas.cloneNode();canvas.replaceWith(newCanvas);canvas=newCanvas;ctx=canvas.getContext('2d',{alpha:false});}
const scene=new THREE.Scene();scene.background=new THREE.Color(0x091322);scene.fog=new THREE.FogExp2(0x091322,.016);
const camera=new THREE.PerspectiveCamera(42,1,.05,170);
const hemi=new THREE.HemisphereLight(0xc5e5ff,0x14201a,2.1);scene.add(hemi);const key=new THREE.DirectionalLight(0xffe1ba,3.4);key.position.set(6,13,8);scene.add(key);const rim=new THREE.DirectionalLight(0x77baff,2.5);rim.position.set(-7,7,-10);scene.add(rim);
const mats={};function material(color,metal=0.2,rough=.35,em=0){const k=[color,metal,rough,em].join('/');return mats[k]||=new THREE.MeshStandardMaterial({color,metalness:metal,roughness:rough,emissive:color,emissiveIntensity:em});}
const boxGeo=new THREE.BoxGeometry(1,1,1),cylGeo=new THREE.CylinderGeometry(1,1,1,software?20:64),ballGeo=new THREE.SphereGeometry(1,software?8:16,software?6:12);
function box(g,x,y,z,w,h,d,m){let o=new THREE.Mesh(boxGeo,m);o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o;}
function cyl(g,x,y,z,r,h,m){let o=new THREE.Mesh(cylGeo,m);o.position.set(x,y,z);o.scale.set(r,h,r);g.add(o);return o;}
function globe(g,x,y,z,r,m){let o=new THREE.Mesh(ballGeo,m);o.position.set(x,y,z);o.scale.setScalar(r);g.add(o);return o;}
function line(g,points,color,opacity=1){const geom=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));const l=new THREE.Line(geom,new THREE.LineBasicMaterial({color,transparent:opacity<1,opacity}));g.add(l);return l;}
function tube(g,points,r,m){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));let o=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(30,points.length*3),r,6,false),m);g.add(o);return o;}
function ring(g,r,y,color,w=.025){const o=new THREE.Mesh(new THREE.TorusGeometry(r,w,software?4:8,software?40:100),material(color,.3,.35,.55));o.rotation.x=Math.PI/2;o.position.y=y;g.add(o);return o;}
function circuit(g,n,color,extent=4.2,y=.17){const mat=material(color,.8,.25,.4);for(let i=0;i<n;i++){const a=(i%4)*Math.PI/2;let length=2.0+(i%7)*.23,off=(Math.floor(i/4)-n/8)*.44;const q=new THREE.Group();q.rotation.y=a;g.add(q);box(q,off,y,length/2+1,.032,.018,length,mat);box(q,off+.23,y,length+1,.48,.018,.033,mat);globe(q,off+.46,y,length+1,.055,mat);}}
function board(g,col){let c=material(0x183139,.7,.45),edge=material(col,.9,.22,.25);box(g,0,-.25,0,10,.65,10,c);box(g,0,.09,0,9.83,.08,9.83,material(0x203c4b,.45,.65));for(let i=-4.5;i<=4.5;i+=.5){line(g,[[i,.14,-4.8],[i,.14,4.8]],0x526c79,.2);line(g,[[-4.8,.14,i],[4.8,.14,i]],0x526c79,.2);}for(let side of [-1,1]){box(g,side*4.92,.16,0,.06,.04,9.8,edge);box(g,0,.16,side*4.92,9.8,.04,.06,edge);}circuit(g,32,col);ring(g,4.55,.18,col,.016);}
const groups=[],moving=[];for(let i=0;i<5;i++){let g=new THREE.Group();g.position.set((i%2===0?0:1.8),0,-i*17);scene.add(g);groups.push(g);board(g,chapters[i].color);let light=new THREE.PointLight(chapters[i].color,34,22,1.7);light.position.set(0,4,0);g.add(light);}
const gold=material(0xeeb36b,.85,.24,.25),silicon=material(0x253d56,.8,.27),dark=material(0x111c2f,.55,.32),cyan=material(0x69d9ff,.65,.2,.65),white=material(0xcbdde8,.65,.27);
{
 const g=groups[0],stack=new THREE.Group();g.add(stack);
 for(let i=0;i<5;i++){const r=2.88-i*.22;cyl(stack,0,.5+i*.42,0,r,.26,material(i%2?0x466986:0x203b55,.88,.23));ring(stack,r-.025,.65+i*.42,0xf5ba74,.032);}
 const die=new THREE.Group();die.position.y=3.15;die.rotation.y=.18;stack.add(die);
 box(die,0,0,0,3.8,.43,3.8,dark);box(die,0,.24,0,3.48,.06,3.48,gold);box(die,0,.32,0,3.16,.12,3.16,silicon);
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){let c=(i+j)%3===0?cyan:material(0x4c7d9d,.75,.25,.15);box(die,i*.40,.40,j*.40,.32,.14,.32,c);}
 for(let i=-6;i<=6;i++){for(const d of [-1,1]){box(die,d*1.94,0,i*.25,.42,.10,.09,gold);box(die,i*.25,0,d*1.94,.09,.10,.42,gold);}}
 moving.push({o:die,base:3.15,spin:.09});
 for(let r=3.2;r<4.7;r+=.6)ring(g,r,.3,0x8aaac5,.012);
}
{
 const g=groups[1];const lattice=new THREE.Group();g.add(lattice);for(let z=-2;z<=2;z++)for(let x=-2;x<=2;x++){const top=.6+((x*x+z*z)%4)*.2;box(lattice,x*1.05,top,z*1.05,.8,top*1.1,.8,dark);box(lattice,x*1.05,top+.37,z*1.05,.70,.09,.70,(x+z)%3===0?cyan:silicon);for(let j=0;j<3;j++)box(lattice,x*1.05-.3+j*.3,top+.44,z*1.05,.03,.025,.65,cyan);}
 const core=new THREE.Group();core.position.y=3.3;g.add(core);box(core,0,0,0,2.1,.48,2.1,white);box(core,0,.29,0,1.75,.17,1.75,cyan);box(core,0,.4,0,1.28,.11,1.28,dark);for(let i=-5;i<=5;i++){box(core,i*.15,0,-1.16,.06,.06,.35,gold);box(core,i*.15,0,1.16,.06,.06,.35,gold);}
 moving.push({o:core,base:3.3,spin:.14});for(let x=-2;x<=2;x++)line(g,[[x,1.3,-2.4],[x,2.25,0],[0,2.8,0]],0x87eaff,.44);
}
{
 const g=groups[2];const copper=material(0xf7a556,.75,.26,.6);for(let i=0;i<7;i++){let o=ring(g,1.65+i*.38,.38+i*.31,0xf4a66b,.046);o.rotation.x=Math.PI/2+.09*Math.sin(i);}
 const phase=new THREE.Group();phase.position.y=1.9;g.add(phase);const pts=[];for(let i=0;i<=96;i++){let x=(i/96-.5)*7.8;pts.push([x,Math.sin(i/96*Math.PI*6)*.78,.12*Math.cos(i*.18)]);}tube(phase,pts,.058,copper);for(let x=-3;x<=3;x++){box(g,x*1.12,.61,2.25,.34,.89,.8,material(0x244960,.5,.35));box(g,x*1.12,1.10,2.25,.35,.10,.82,gold);}
 moving.push({o:phase,base:1.9,spin:0});
}
{
 const g=groups[3],green=material(0x56eac4,.62,.25,.55);for(let i=0;i<6;i++){const o=ring(g,1.1+i*.48,.42+i*.48,0x58f1cc,.035);o.rotation.x=Math.PI/2;}
 const card=new THREE.Group();card.position.y=3;card.rotation.x=-.36;g.add(card);box(card,0,0,0,3.3,.18,2.2,material(0xd6e4e9,.5,.3));box(card,0,.11,0,3.07,.025,1.96,material(0x214258,.5,.3));for(let r=0;r<4;r++){let w=2.72-r*.18,d=1.63-r*.13;box(card,0,.15,d/2,w,.025,.03,gold);box(card,0,.15,-d/2,w,.025,.03,gold);box(card,w/2,.15,0,.03,.025,d,gold);box(card,-w/2,.15,0,.03,.025,d,gold);}box(card,0,.18,0,.37,.12,.4,green);moving.push({o:card,base:3,spin:.11});
}
{
 const g=groups[4];const violet=material(0xb59af9,.7,.25,.55);const book=new THREE.Group();g.add(book);for(let i=0;i<4;i++){let o=box(book,0,.7+i*.43,0,4.4-i*.32,.28,2.8-i*.18,i%2?dark:material(0x445475,.6,.3));o.rotation.y=i*.12;box(book,0,.87+i*.43,0,4.04-i*.32,.04,2.44-i*.18,white).rotation.y=i*.12;}
 const orb=new THREE.Group();orb.position.y=3.2;g.add(orb);let o=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05,software?1:2),new THREE.MeshStandardMaterial({color:0xbfa2ff,metalness:.6,roughness:.2,emissive:0x8458dd,emissiveIntensity:.4,wireframe:true}));orb.add(o);globe(orb,0,0,0,.65,violet);for(let i=0;i<3;i++){let rr=ring(orb,1.35+i*.13,0,0xdaacff,.022);rr.rotation.set(.5+i*.7,.4*i,.3);}
 moving.push({o:orb,base:3.2,spin:.25});
}
const floor=new THREE.Mesh(new THREE.PlaneGeometry(115,130),material(0x132335,.45,.72));floor.rotation.x=-Math.PI/2;floor.position.set(0,-.62,-34);scene.add(floor);
for(let i=0;i<4;i++){const a=groups[i].position,b=groups[i+1].position;for(let j=0;j<5;j++){let x=-2+j;line(scene,[[a.x+x,-.17,a.z-5],[a.x+x,-.17,a.z-8],[b.x+x,-.17,b.z+5]],0xc3a16a,.45);}}
const stars=[];let seed=103;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
for(let i=0;i<3200;i++)stars.push((rnd()-.5)*85,rnd()*18+1,-rnd()*100+14);const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(stars,3));const particles=new THREE.Points(sg,new THREE.PointsMaterial({size:.038,color:0xc0dbed,transparent:true,opacity:.56}));scene.add(particles);
let px=0,py=0;canvas.addEventListener('pointermove',e=>{px=(e.clientX/innerWidth-.5)*2;py=(e.clientY/innerHeight-.5)*2});canvas.addEventListener('pointerleave',()=>{px=0;py=0});
function resize(){let w=canvas.clientWidth,h=canvas.clientHeight;if(software){canvas.width=Math.round(w*Math.min(devicePixelRatio,1.25));canvas.height=Math.round(h*Math.min(devicePixelRatio,1.25));}else renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}addEventListener('resize',resize);resize();
const cameraPos=new THREE.Vector3(),look=new THREE.Vector3();const clock=new THREE.Clock();
// CPU projected 3D geometry fallback. The same camera and meshes are used;
// depth sorting, perspective, surface lighting and real raycasting survive a disabled GPU.
const vv=new THREE.Vector3(),normal=new THREE.Vector3(),light=new THREE.Vector3(.4,.85,.38).normalize(),worldNormal=new THREE.Matrix3(),projection=new THREE.Matrix4();
let lastSoft=0;
function renderSoftware(){
 const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);
 let bg=ctx.createRadialGradient(w*.70,h*.40,0,w*.70,h*.40,w*.75);bg.addColorStop(0,'#254259');bg.addColorStop(.48,'#11283a');bg.addColorStop(1,'#07101e');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 const faces=[],lines=[];const drawGroups=groups.filter((_,i)=>Math.abs(i-progress)<1.45);
 const project=(v,x,y,z,m)=>{v.set(x,y,z).applyMatrix4(m);const worldZ=v.z;v.applyMatrix4(projection);return [(v.x*.5+.5)*w,(-v.y*.5+.5)*h,v.z,worldZ]};
 for(const g of drawGroups){g.traverse(o=>{
 if(!o.visible)return;
 if(o.isLine){const a=o.geometry.attributes.position;if(!a)return;let p=[];for(let j=0;j<a.count;j++)p.push(project(vv,a.getX(j),a.getY(j),a.getZ(j),o.matrixWorld));if(p.every(v=>v[2]>-1&&v[2]<1))lines.push({p,c:'#8ebbc5',z:p.reduce((v,x)=>v+x[2],0)/p.length});return}
 if(!o.isMesh)return;
 const geo=o.geometry,a=geo.attributes.position,n=geo.attributes.normal,idx=geo.index;if(!a||!n)return;const color=o.material.color||new THREE.Color(0x7999aa),em=o.material.emissiveIntensity||0;worldNormal.getNormalMatrix(o.matrixWorld);
 const vertices=[];for(let j=0;j<a.count;j++)vertices.push(project(vv,a.getX(j),a.getY(j),a.getZ(j),o.matrixWorld));const num=idx?idx.count:a.count;
 const stride=3;
 for(let j=0;j<num;j+=stride){let ai=idx?idx.getX(j):j,bi=idx?idx.getX(j+1):j+1,ci=idx?idx.getX(j+2):j+2;let p=vertices[ai],q=vertices[bi],r=vertices[ci];if(!r||p[2]<-1||q[2]<-1||r[2]<-1||p[2]>1||q[2]>1||r[2]>1)continue;
 let cross=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);if(cross>=0||Math.abs(cross)<.5)continue;
 normal.set(n.getX(ai),n.getY(ai),n.getZ(ai)).applyMatrix3(worldNormal).normalize();const lighting=.32+.76*Math.max(0,normal.dot(light))+Math.min(.50,em*.35);const shade=(v)=>Math.min(255,Math.round(Math.pow(Math.max(0,v*lighting),1/2.2)*255));let c='rgb('+shade(color.r)+','+shade(color.g)+','+shade(color.b)+')';
 faces.push({p,q,r,z:(p[2]+q[2]+r[2])/3,c});
 }
 });}
 faces.sort((a,b)=>b.z-a.z);ctx.lineWidth=.7;for(const f of faces){ctx.beginPath();ctx.moveTo(f.p[0],f.p[1]);ctx.lineTo(f.q[0],f.q[1]);ctx.lineTo(f.r[0],f.r[1]);ctx.closePath();ctx.fillStyle=f.c;ctx.fill();ctx.strokeStyle=f.c;ctx.stroke();}
 ctx.lineWidth=1;ctx.globalAlpha=.48;for(const l of lines){ctx.beginPath();for(let i=0;i<l.p.length;i++){let p=l.p[i];if(i===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);}ctx.strokeStyle=l.c;ctx.stroke();}
 ctx.globalAlpha=1;
}

const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
canvas.addEventListener('click',e=>{const bounds=canvas.getBoundingClientRect();pointer.set((e.clientX-bounds.left)/bounds.width*2-1,-((e.clientY-bounds.top)/bounds.height)*2+1);ray.setFromCamera(pointer,camera);const obj=ray.intersectObject(groups[focused],true).find(x=>x.object.isMesh);if(obj&&focused>0)enter(chapters[focused].href);});
let visible=true,lastRendered=-100;addEventListener('resize',()=>lastRendered=-100);mode.addEventListener('click',()=>lastRendered=-100);new IntersectionObserver(es=>visible=es[0].isIntersecting).observe(root);
function frame(){requestAnimationFrame(frame);if(!visible)return;const t=clock.getElapsedTime();progress+= (target-progress)*(reduce.matches?1:.09);if(reduce.matches&&!film&&Math.abs(progress-lastRendered)<.0001)return;lastRendered=progress;groups.forEach((g,k)=>g.visible=Math.abs(k-progress)<1.8);const i=Math.min(4,Math.floor(progress)),j=Math.min(4,i+1);let u=progress-i;u=u*u*(3-2*u);const a=groups[i].position,b=groups[j].position;const x=THREE.MathUtils.lerp(a.x,b.x,u),z=THREE.MathUtils.lerp(a.z,b.z,u);const angle=-.32+progress*.22;
 const flight=entering?Math.min(1,(performance.now()-enterAt)/420):0;const dist=(mobile()?15.9:13.8)*(1-.56*flight),high=(mobile()?7.8:7.2)*(1-.36*flight);cameraPos.set(x+Math.sin(angle)*dist+(reduce.matches?0:px*.45),high+(reduce.matches?0:py*.22),z+Math.cos(angle)*dist);look.set(x-(mobile()?0:3.45),mobile()?-1.2:1.35,z);camera.position.copy(cameraPos);camera.lookAt(look);
 moving.forEach(({o,base,spin},k)=>{if(!reduce.matches){o.position.y=base+Math.sin(t*.75+k)*.15;o.rotation.y+=spin*.004}});
 focused=Math.round(progress);label(focused);bar.style.width=progress*25+'%';if(film){const ready=drawFilm(progress);root.classList.toggle('film-active',ready);if(ready)return;}if(software){if(t-lastSoft>1/30){lastSoft=t;renderSoftware();}}else renderer.render(scene,camera);
}
root.classList.add('world-ready');mode.textContent=software?'LIVE 3D / COMPATIBILITY MODE':'LIVE 3D / SCROLL CONTROLLED';frame();
