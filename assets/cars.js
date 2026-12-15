(() => {
  'use strict';
  const cars=window.VICE_CARS || [], root=document.querySelector('[data-cars]');
  if(!root || !cars.length)return;
  const byId=id=>cars.find(c=>c.id===id);
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const money=n=>n==null?'—':'$'+n.toLocaleString('en-US');
  const rating=n=>n==null?'—':n.toFixed(1)+'/10';
  const image=c=>c.image?'<figure class="car-photo"><img src="'+esc(c.image)+'" alt="'+esc(c.name)+(c.illustration?' illustrative vehicle concept':' vehicle reference')+'" width="828" height="466"><figcaption>'+(c.illustration?'Illustrative vehicle concept · not a game screenshot':'Vehicle reference image · supplied screenshot')+'</figcaption></figure>':'<figure class="car-photo car-placeholder"><svg viewBox="0 0 200 100" aria-hidden="true"><path d="M18 64h9l13-23 35-7h45l32 13 25 6 8 11v12h-20a15 15 0 0 0-30 0H65a15 15 0 0 0-30 0H18z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="50" cy="76" r="11" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="150" cy="76" r="11" fill="none" stroke="currentColor" stroke-width="3"/></svg><figcaption>Verified GTA VI photo not available</figcaption></figure>';
  if(root.dataset.cars==='database'){
    const search=document.getElementById('car-search'), category=document.getElementById('car-class'),sort=document.getElementById('car-sort'),grid=document.getElementById('car-grid'), count=document.getElementById('car-count'),empty=document.getElementById('car-empty');
    const cards=new Map([...grid.children].map(el=>[el.dataset.id,el]));
    const update=()=>{
      const q=search.value.trim().toLowerCase();
      const filtered=cars.filter(c=>(!category.value||c.category===category.value)&&[c.name,c.make,c.category,c.realModel||''].join(' ').toLowerCase().includes(q));
      if(sort.value==='speed')filtered.sort((a,b)=>(b.speed??-1)-(a.speed??-1));
      if(sort.value==='fee')filtered.sort((a,b)=>(a.fee??Infinity)-(b.fee??Infinity));
      if(sort.value==='name')filtered.sort((a,b)=>a.name.localeCompare(b.name));
      for(const el of cards.values())el.hidden=true;
      for(const c of filtered){const el=cards.get(c.id);el.hidden=false;grid.append(el);}
      count.textContent=filtered.length+' of '+cars.length+' vehicles';
      empty.hidden=filtered.length>0;
    };
    document.querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{category.value=btn.dataset.category;update();}));search.addEventListener('input',update);category.addEventListener('change',update);sort.addEventListener('change',update);update();
  }else if(root.dataset.cars==='compare'){
    const a=document.getElementById('car-a'), b=document.getElementById('car-b'),out=document.getElementById('car-comparison');
    const query=new URLSearchParams(location.search);
    a.value=byId(query.get('a'))?query.get('a'):cars[0].id;
    b.value=byId(query.get('b'))?query.get('b'):cars.find(c=>c.id!==a.value && c.speed!=null && c.fee!=null).id;
    const fields=[['Manufacturer','make','text'],['Real-world design','realModel','text'],['Road score','roadScore','text'],['Off-road score','offroadScore','text'],['Class','category','text'],['Speed rating','speed','rating'],['Tested top speed','top','unknown'],['Acceleration','accel','rating'],['Road handling','handling','rating'],['Off-road handling','offroad','rating'],['Strength','strength','rating'],['Registration fee','fee','money'],['Sell value','sell','money'],['Tracker','tracker','text']];
    const render=()=>{
      const x=byId(a.value), y=byId(b.value);
      const top=c=>'<div>'+image(c)+'<h2><a href="'+esc(c.page)+'">'+esc(c.name)+'</a></h2><span class="car-tag">'+esc(c.category)+'</span></div>';
      function cell(v,type,win){
        const display=type==='rating'?rating(v):type==='money'?money(v):esc(v??'—');
        const bar=type==='rating' && v!=null?'<div class="rating-bar" aria-hidden="true"><span style="width:'+v*10+'%"></span></div>':'';
        return '<td'+(win?' class="winner"':'')+'>'+display+(win?' <span class="sr">(better)</span>':'')+bar+'</td>';
      }
      const rows=fields.map(([label,key,type])=>{
        const v=x[key],w=y[key],comparable=v!=null&&w!=null&&v!==w&&(type==='rating'||type==='money');
        return '<tr><th scope="row">'+label+'</th>'+cell(v,type,comparable&&(key==='fee'?v<w:v>w))+cell(w,type,comparable&&(key==='fee'?w<v:w>v))+'</tr>';
      }).join('');
      out.innerHTML='<section class="compare-wrap"><div class="compare-head">'+top(x)+top(y)+'</div><table class="compare-table"><thead><tr><th scope="col">Specification</th><th scope="col">'+esc(x.name)+'</th><th scope="col">'+esc(y.name)+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+(x.id===y.id?'<p>Choose a different second car to compare.</p>':'<p>Green highlights favor higher performance or sell value, or lower registration cost. Unknown figures are not ranked.</p>')+'</section>';
      try{const u=new URL(location.href);u.searchParams.set('a',a.value);u.searchParams.set('b',b.value);history.replaceState(null,'',u);}catch{}
    };
    a.addEventListener('change',render);b.addEventListener('change',render);
    document.getElementById('car-swap').addEventListener('click',()=>{const tmp=a.value;a.value=b.value;b.value=tmp;render();});render();
  }
})();
