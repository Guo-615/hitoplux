(() => {
  const list = document.querySelector('#sections');
  const groups = Array.from(list.querySelectorAll('.category'));
  const search = document.querySelector('#search');
  const filters = Array.from(document.querySelectorAll('[data-filter]'));
  const picker = document.querySelector('#group-picker');
  const message = document.querySelector('.no-matches');
  const summary = document.querySelector('#summary');
  const normalize = str => str.toLowerCase().replace(/[^a-z0-9]/g,'');
  let selected = 'all';
  function display() {
    const terms = search.value.trim().toLowerCase().split(/\s+/).map(normalize).filter(Boolean);
    picker.value = selected;
    const searching = terms.length > 0;
    filters.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.filter === selected)));
    let total = 0, shownGroups = 0;
    for (const group of groups) {
      let visible = 0, final;
      const matchesGroup = selected === 'all' || selected === group.id;
      const groupLabel = group.querySelector('h2').textContent;
      for (const card of group.querySelectorAll('.product')) {
        const label = card.querySelector('h3').textContent;
        const index = normalize([groupLabel,label,card.dataset.models].join(' '));
        card.hidden = !matchesGroup || !terms.every(word => index.includes(word));
        card.classList.remove('final');
        if (!card.hidden){visible++;final=card;}
      }
      if(final)final.classList.add('final');
      group.classList.toggle('odd',visible%2===1);
      // Keep category-only rows in the directory, but never count them as search hits.
      group.hidden = !matchesGroup || (searching && !visible);
      if (!group.hidden) shownGroups++;
      total += visible;
    }
    summary.textContent = searching ? total+' '+(total===1?'result':'results') : '';
    message.hidden = shownGroups > 0;
  }
  function sync() {
    const url = new URL(location.href);
    for(const [key,value] of [['group', selected==='all'?'':selected],['q',search.value.trim()]]) {
      if(value)url.searchParams.set(key,value);
      else url.searchParams.delete(key);
    }
    try{history.replaceState(null,'',url.href)}catch{}
  }
  function restore() {
    const param = new URLSearchParams(location.search);
    const group = param.get('group');
    selected = groups.some(g=>g.id===group) ? group : 'all';
    search.value = param.get('q') || '';
    display();
  }
  filters.forEach(btn=>btn.addEventListener('click',()=>{
    selected=btn.dataset.filter;
    display();sync();
  }));
  picker.addEventListener('change',()=>{selected=picker.value;display();sync()});
  search.addEventListener('input',()=>{display();sync()});
  document.querySelector('#reset').addEventListener('click',()=>{
    selected='all';search.value='';display();sync();search.focus();
  });
  window.addEventListener('popstate',restore);
  restore();
})();
