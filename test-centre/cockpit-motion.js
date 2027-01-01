(()=>{'use strict';const media=matchMedia('(hover:hover) and (pointer:fine)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');const home=document.querySelector('#screen-home'),heading=document.querySelector('.workspace-heading');if(!home)return;
let old=null;
function reset(el){if(el){el.style.removeProperty('--tiltX');el.style.removeProperty('--tiltY');el.style.removeProperty('--beamX');el.style.removeProperty('--beamY');}}
home.addEventListener('pointermove',e=>{if(!media.matches||reduce.matches||home.hidden)return;const node=e.target.closest('.cockpit-mode,.gate-card,.workspace-heading');if(old&&old!==node)reset(old);old=node;if(!node)return;const b=node.getBoundingClientRect();let x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;node.style.setProperty('--tiltX',((.5-y)*6).toFixed(2)+'deg');node.style.setProperty('--tiltY',((x-.5)*6).toFixed(2)+'deg');node.style.setProperty('--beamX',x*100+'%');node.style.setProperty('--beamY',y*100+'%');},{passive:true});
home.addEventListener('pointerleave',()=>{reset(old);reset(heading);old=null});
})();
