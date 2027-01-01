(()=>{
const filters=[...document.querySelectorAll('[data-filter]')], projects=[...document.querySelectorAll('[data-category]')];filters.forEach(b=>b.addEventListener('click',()=>{let count=0;projects.forEach(p=>{p.hidden=b.dataset.filter!=='all'&&p.dataset.category!==b.dataset.filter;if(!p.hidden)count++});filters.forEach(f=>f.setAttribute('aria-pressed',String(f===b)));document.getElementById('project-count').textContent=count+(count===1?' project':' projects')}));
})();
