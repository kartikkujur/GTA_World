(() => {
  'use strict';
  const cars = window.VICE_CARS || [];
  const picker = document.getElementById('compare-vehicles');
  if (!picker || cars.length < 2) return;
  const $ = id => document.getElementById(id);
  const byId = new Map(cars.map(car => [car.id, car]));
  const a = $('car-a'), b = $('car-b'), out = $('car-comparison');
  const status = $('compare-status'), hideEmpty = $('car-hide-empty');
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const known = v => v !== undefined && v !== null && v !== '';
  const money = n => known(n) ? '$' + Number(n).toLocaleString('en-US', {maximumFractionDigits: 2}) : '—';
  const number = n => known(n) ? Number(n).toLocaleString('en-US', {maximumFractionDigits: 2}) : '—';
  const rating = n => known(n) ? Number(n).toFixed(1) + '/10' : '—';
  const normalize = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const searchIndex = new Map(cars.map(c => [c.id, normalize([c.name,c.make,c.category,c.realModel].filter(Boolean).join(' '))]));
  const sorted = [...cars].sort((x,y) => x.name.localeCompare(y.name));
  const defaults = [cars[0].id, (cars.find(c => c.id !== cars[0].id && known(c.speed) && known(c.fee)) || cars[1]).id];
  const params = new URLSearchParams(location.search);
  let selectedA = byId.has(params.get('a')) ? params.get('a') : defaults[0];
  let selectedB = byId.has(params.get('b')) ? params.get('b') : (cars.find(c => c.id !== selectedA && known(c.speed) && known(c.fee)) || cars.find(c => c.id !== selectedA)).id;

  const updateList = (select, field, count, current) => {
    const query = field.value.trim().split(/\s+/).map(normalize).filter(Boolean);
    const matches = sorted.filter(c => query.every(term => searchIndex.get(c.id).includes(term)));
    const existing = byId.get(current);
    select.replaceChildren();
    if (existing && !matches.some(c => c.id === current)) {
      const opt = new Option(existing.name + ' (current selection)', existing.id);
      select.add(opt);
    }
    if (matches.length) {
      const group = document.createDocumentFragment();
      matches.forEach(c => group.append(new Option(c.name + ' · ' + c.category, c.id)));
      select.append(group);
    }
    select.value = current;
    count.textContent = query.length ? matches.length + (matches.length === 1 ? ' matching vehicle' : ' matching vehicles') + (matches.length ? ' — choose a match' : '') : cars.length + ' vehicles available';
    return matches;
  };
  function refreshLists(){
    updateList(a,$('car-search-a'),$('car-match-a'),selectedA);
    updateList(b,$('car-search-b'),$('car-match-b'),selectedB);
  }
  function shareUrl(){
    const url = new URL(location.href);
    url.hash = '';
    url.search = '';
    url.searchParams.set('a', selectedA);
    url.searchParams.set('b', selectedB);
    return url.toString();
  }
  function updateUrl(){
    try {
      const url = new URL(location.href);
      url.searchParams.set('a', selectedA);
      url.searchParams.set('b', selectedB);
      history.replaceState(null,'',url);
    } catch (_) {}
  }
  const image = c => c.image
    ? '<figure class="car-photo"><img src="'+esc(c.image)+'" alt="'+esc(c.name)+(c.illustration?' illustrative vehicle concept':' vehicle reference')+'" width="828" height="466" decoding="async"><figcaption>'+(c.illustration?'Illustrative vehicle concept · not a game screenshot':'Vehicle reference image · supplied screenshot')+'</figcaption></figure>'
    : '<figure class="car-photo car-placeholder"><span>Vehicle reference image not available</span></figure>';
  const fields = [
    ['Manufacturer','make','text'], ['Real-world design','realModel','text'],
    ['Class','category','text'], ['Speed rating','speed','rating'],
    ['Road score','roadScore','score'], ['Off-road score','offroadScore','score'],
    ['Tested top speed','top','text'], ['Acceleration','accel','rating'],
    ['Road handling','handling','rating'], ['Off-road handling','offroad','rating'],
    ['Strength','strength','rating'], ['Registration fee','fee','money'],
    ['Sell value','sell','money'], ['Tracker','tracker','text']
  ];
  const display = (value,type) => !known(value) ? '—' : type==='rating' ? rating(value) : type==='money' ? money(value) : type==='score' ? number(value) : esc(value);
  const numericType = type => ['rating','money','score'].includes(type);
  function cell(v,type,win){
    const bar = type==='rating' && Number.isFinite(v)
      ? '<div class="rating-bar" aria-hidden="true"><span style="width:'+Math.min(100,Math.max(0,v*10))+'%"></span></div>' : '';
    return '<td'+(win?' class="winner"':'')+'>'+display(v,type)+(win?' <span class="sr">(favorable reported value)</span>':'')+bar+'</td>';
  }
  function summaryCard(label,key,x,y,lower,formatter,unit){
    const v=x[key], w=y[key], both=Number.isFinite(v)&&Number.isFinite(w);
    let headline, detail, neutral='';
    if(x.id===y.id){ headline='Same car';detail='Choose another vehicle to compare.';neutral=' summary-neutral'; }
    else if(!both){ headline='Incomplete data';detail='Both reported values are needed.';neutral=' summary-neutral'; }
    else if(v===w){ headline='Tied';detail='Both: '+formatter(v);neutral=' summary-neutral'; }
    else{
      const lead=(lower?v<w:v>w)?x:y;
      const gap=Math.abs(v-w);
      headline=formatter(gap)+unit;
      detail=lead.name+(lower?' has a lower reported fee.':' has the higher reported value.');
    }
    return '<article class="compare-summary-card"><span class="summary-label">'+esc(label)+'</span><strong class="'+neutral.trim()+'">'+esc(headline)+'</strong><p>'+esc(detail)+'</p></article>';
  }
  function render(){
    const x=byId.get(selectedA),y=byId.get(selectedB);
    if(!x||!y)return;
    const head = c => '<div>'+image(c)+'<h2><a href="'+esc(c.page)+'">'+esc(c.name)+'</a></h2><span class="car-tag">'+esc(c.category)+'</span></div>';
    let omitted=0;
    const rows=fields.map(([label,key,type])=>{
      const v=x[key],w=y[key];
      if(hideEmpty.checked && !known(v)&&!known(w)){omitted++;return '';}
      const comparable=Number.isFinite(v)&&Number.isFinite(w)&&v!==w&&numericType(type);
      return '<tr><th scope="row">'+label+'</th>'+cell(v,type,comparable&&(key==='fee'?v<w:v>w))+cell(w,type,comparable&&(key==='fee'?w<v:w>v))+'</tr>';
    }).join('');
    const summary='<section class="compare-summary"><h3>At a glance</h3><div class="compare-summary-grid">'
      +summaryCard('Speed rating difference','speed',x,y,false,n=>n.toFixed(1),' points')
      +summaryCard('Road score difference','roadScore',x,y,false,number,' points')
      +summaryCard('Registration fee difference','fee',x,y,true,money,'')
      +'</div><p class="compare-summary-note">Differences are based on reported values in this database, not measured top speed or overall rankings.</p></section>';
    out.innerHTML='<section class="compare-wrap"><div class="compare-head">'+head(x)+head(y)+'</div>'+summary+'<table class="compare-table"><caption>Vehicle stats side by side</caption><thead><tr><th scope="col">Specification</th><th scope="col">'+esc(x.name)+'</th><th scope="col">'+esc(y.name)+'</th></tr></thead><tbody>'+rows+'</tbody></table><p class="compare-table-note">'+(x.id===y.id?'Choose a different second car for a useful comparison.':'Green highlights indicate higher reported numeric ratings or values, or lower registration fees. A dash means a value is not available; it is never treated as zero.')+(omitted?' '+omitted+' fields missing for both cars are hidden.':'')+'</p></section>';
  }
  function resetShare(){
    $('car-share-fallback').hidden=true;
    status.textContent='';
  }
  function changeSelection(){
    resetShare();
    render();
    updateUrl();
    status.textContent='Comparing '+byId.get(selectedA).name+' and '+byId.get(selectedB).name+'.';
  }
  function setupPicker(select,field,count,side){
    field.addEventListener('input',()=>updateList(select,field,count,side==='a'?selectedA:selectedB));
    field.addEventListener('keydown',event=>{
      if(event.key!=='Enter')return;
      event.preventDefault();
      const matches=updateList(select,field,count,side==='a'?selectedA:selectedB);
      if(matches.length===1){
        select.value=matches[0].id;
        select.dispatchEvent(new Event('change'));
      }else{select.focus();}
    });
    select.addEventListener('change',()=>{
      if(!byId.has(select.value))return;
      if(side==='a')selectedA=select.value;else selectedB=select.value;
      changeSelection();
    });
  }
  setupPicker(a,$('car-search-a'),$('car-match-a'),'a');
  setupPicker(b,$('car-search-b'),$('car-match-b'),'b');
  $('car-swap').addEventListener('click',()=>{
    [selectedA,selectedB]=[selectedB,selectedA];
    $('car-search-a').value='';$('car-search-b').value='';
    refreshLists();changeSelection();
  });
  hideEmpty.addEventListener('change',render);
  $('car-share').addEventListener('click', async()=>{
    const url=shareUrl();
    try {
      if(!navigator.clipboard || !navigator.clipboard.writeText)throw new Error('clipboard unavailable');
      await navigator.clipboard.writeText(url);
      $('car-share-fallback').hidden=true;
      status.textContent='Comparison link copied.';
    } catch (_) {
      const fallback=$('car-share-fallback'),field=$('car-share-url');
      fallback.hidden=false;field.value=url;field.focus();field.select();
      status.textContent='Select and copy the link below.';
    }
  });
  refreshLists();
  picker.hidden=false;
  render();
})();
