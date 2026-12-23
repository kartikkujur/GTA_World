(() => {
  'use strict';
  const root=document.querySelector('[data-cars="database"]');
  const cars=window.VICE_CARS||[];
  if(!root||!cars.length)return;
  const $=id=>document.getElementById(id), grid=$('car-grid');
  const search=$('car-search'),category=$('car-class'),sort=$('car-sort'),budget=$('car-budget'),knownSpeed=$('car-known-speed');
  const count=$('car-count'),empty=$('car-empty'),tray=$('db-shortlist'),names=$('db-shortlist-cars'),trayCount=$('db-shortlist-count'),compare=$('db-compare');
  const cards=new Map([...grid.children].map(el=>[el.dataset.id,el]));
  const byId=new Map(cars.map(c=>[c.id,c]));
  const selected=new Set();
  const pickButtons=new Map();
  const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const index=new Map(cars.map(c=>[c.id,normalize([c.name,c.make,c.category,c.realModel].filter(Boolean).join(' '))]));
  const numeric=v=>typeof v==='number'&&Number.isFinite(v);
  const high=(x,y,key)=>(numeric(y[key])?y[key]:-Infinity)-(numeric(x[key])?x[key]:-Infinity);
  const low=(x,y,key)=>(numeric(x[key])?x[key]:Infinity)-(numeric(y[key])?y[key]:Infinity);

  function updateTray(){
    const ids=[...selected];
    tray.hidden=ids.length===0;
    names.replaceChildren();
    for(const id of ids){
      const car=byId.get(id),chip=document.createElement('button');
      chip.type='button';chip.className='db-chip';
      chip.textContent=car.name+' ×';
      chip.setAttribute('aria-label','Remove '+car.name+' from comparison');
      chip.addEventListener('click',()=>{selected.delete(id);updateTray();pickButtons.get(id)?.focus()});
      names.append(chip);
    }
    trayCount.textContent=ids.length===1?'1 of 2 selected — choose one more':'2 of 2 selected';
    compare.disabled=ids.length!==2;
    for(const [id,btn] of pickButtons){
      const active=selected.has(id);
      btn.textContent=active?'✓ Selected for comparison':'Select for comparison';
      btn.setAttribute('aria-pressed',String(active));
      btn.setAttribute('aria-label',(active?'Remove ':'Select ')+byId.get(id).name+(active?' from comparison':' for comparison'));
      btn.disabled=ids.length>=2&&!active;
    }
  }
  function update(){
    const terms=search.value.trim().split(/\s+/).map(normalize).filter(Boolean);
    const cap=budget.value===''?null:Number(budget.value);
    const filtered=cars.filter(c=>cards.has(c.id)&&(!category.value||c.category===category.value)
      && terms.every(t=>index.get(c.id).includes(t))
      && (!knownSpeed.checked||numeric(c.speed))
      && (cap===null||(numeric(c.fee)&&c.fee<=cap)));
    if(sort.value==='speed')filtered.sort((a,b)=>high(a,b,'speed')||a.name.localeCompare(b.name));
    if(sort.value==='fee')filtered.sort((a,b)=>low(a,b,'fee')||a.name.localeCompare(b.name));
    if(sort.value==='road')filtered.sort((a,b)=>high(a,b,'roadScore')||a.name.localeCompare(b.name));
    if(sort.value==='offroad')filtered.sort((a,b)=>high(a,b,'offroadScore')||a.name.localeCompare(b.name));
    if(sort.value==='name')filtered.sort((a,b)=>a.name.localeCompare(b.name));
    for(const el of cards.values())el.hidden=true;
    const frag=document.createDocumentFragment();
    for(const c of filtered){const el=cards.get(c.id);el.hidden=false;frag.append(el);}
    grid.append(frag);
    count.textContent=filtered.length+' of '+cars.length+' vehicles';
    empty.hidden=filtered.length>0;
    document.querySelectorAll('[data-category]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.category===category.value)));
  }
  for(const c of cars){
    const card=cards.get(c.id);
    if(!card)continue;
    const btn=document.createElement('button');
    btn.type='button';btn.className='db-pick';btn.setAttribute('aria-pressed','false');
    btn.addEventListener('click',()=>{
      if(selected.has(c.id))selected.delete(c.id);
      else if(selected.size<2)selected.add(c.id);
      updateTray();
    });
    card.querySelector('.car-card-body').append(btn);
    pickButtons.set(c.id,btn);
  }
  document.querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{category.value=btn.dataset.category;update()}));
  search.addEventListener('input',update);
  [category,sort,budget,knownSpeed].forEach(el=>el.addEventListener('change',update));
  $('car-reset').addEventListener('click',()=>{
    search.value='';category.value='';sort.value='featured';budget.value='';knownSpeed.checked=false;update();search.focus();
  });
  $('db-clear').addEventListener('click',()=>{selected.clear();updateTray()});
  compare.addEventListener('click',()=>{
    if(selected.size!==2)return;
    const [a,b]=selected;
    const link=new URL('gta-6-car-comparison.html',location.href);
    link.searchParams.set('a',a);link.searchParams.set('b',b);link.hash='compare-vehicles';
    location.href=link.href;
  });
  // Guide links can preselect a class and sort. Unsupported values are ignored.
  const q=new URLSearchParams(location.search);
  if ([...category.options].some(o=>o.value===q.get('class')))category.value=q.get('class');
  if ([...sort.options].some(o=>o.value===q.get('sort')))sort.value=q.get('sort');
  $('db-selection-help').hidden=false;
  updateTray();
  update();
})();
