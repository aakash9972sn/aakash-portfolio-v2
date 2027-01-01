(() => {
  const scenes = {rtl:['01 / 03','Digital design','Signed arithmetic, testbenches and the path from RTL to FPGA.','RTL'],analog:['02 / 03','Analog circuits','Bias, gain, feedback and simulation-led circuit learning.','ANA'],embedded:['03 / 03','Embedded systems','Interfaces, data collection and connected system architecture.','SPI']};
  const stage=document.querySelector('#stage'), sceneButtons=[...document.querySelectorAll('[data-scene]')];
  for(const button of sceneButtons) button.addEventListener('click',()=>{
    const key=button.dataset.scene, scene=scenes[key]; if(!scene)return;
    stage.dataset.focus=key;
    for (const item of sceneButtons)item.setAttribute('aria-pressed',String(item===button));
    for(const [id,value] of [['scene-index',scene[0]],['scene-title',scene[1]],['scene-text',scene[2]],['chip-label',scene[3]]]) document.getElementById(id).textContent=value;
  });
  const filters=[...document.querySelectorAll('[data-filter]')], cards=[...document.querySelectorAll('[data-category]')];
  for(const button of filters)button.addEventListener('click',()=>{
    const key=button.dataset.filter; let count=0;
    for(const card of cards){card.hidden=key!=='all'&&card.dataset.category!==key;if(!card.hidden)count++}
    for(const f of filters)f.setAttribute('aria-pressed',String(f===button));
    document.getElementById('project-count').textContent=count+' '+(count===1?'project':'projects');
  });
  const theme=document.getElementById('theme'); let dark=false;
  try{dark=localStorage.getItem('portfolio-v2-theme')==='dark'}catch{}
  function updateTheme(){document.body.classList.toggle('dark',dark);theme.setAttribute('aria-pressed',String(dark));theme.querySelector('span').textContent=dark?'Light':'Dark';theme.setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme')}
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer=window.matchMedia('(hover: hover) and (pointer: fine)');
  const visual=stage.querySelector('.chip-view');
  if(visual){
    visual.addEventListener('pointermove',e=>{
      if(reduceMotion.matches || !finePointer.matches)return;
      const r=visual.getBoundingClientRect();
      stage.style.setProperty('--tilt-x', ((e.clientY-r.top)/r.height-.5)*-18+'deg');
      stage.style.setProperty('--tilt-z', ((e.clientX-r.left)/r.width-.5)*24+'deg');
    });
    const reset=()=>{stage.style.removeProperty('--tilt-x');stage.style.removeProperty('--tilt-z')};
    visual.addEventListener('pointerleave',reset);visual.addEventListener('pointercancel',reset);
    reduceMotion.addEventListener?.('change',reset);
  }
  if(!reduceMotion.matches && 'IntersectionObserver' in window){
    document.body.classList.add('motion-ready');
    const targets=[...document.querySelectorAll('.section-heading,.project,.portrait,.about>div:last-child,.tools>a')];
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('reveal');observer.unobserve(entry.target)}
    },{threshold:.12});
    targets.forEach((el,i)=>{el.style.setProperty('--reveal-delay',((i%3)*.075)+'s');observer.observe(el)});
  }
  updateTheme();theme.addEventListener('click',()=>{dark=!dark;updateTheme();try{localStorage.setItem('portfolio-v2-theme',dark?'dark':'light')}catch{}});
})();
