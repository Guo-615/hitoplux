(() => {
  const q = selector => document.querySelector(selector);
  const thumbs = [...document.querySelectorAll('.thumbs [data-src]')];
  const stage = q('#stage'), viewer = q('.viewer'), large = viewer.querySelector('img');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const film = q('#installation-video'), panel = q('.film-stage'), filmThumb = q('.film-thumb');
  const photo = q('#stageWrap'), failure = q('.film-error');
  let index = 0;
  function mediaMode(isFilm, position, caption) {
    film.autoplay = isFilm;
    if (!isFilm) film.pause();
    panel.hidden = !isFilm;
    photo.hidden = isFilm;
    select(filmThumb,isFilm);
    thumbs.forEach((button,i)=>select(button,!isFilm && i===index));
    q('#cap').textContent = caption;
    q('#count').textContent = [position,thumbs.length+1].map(n=>String(n).padStart(2,'0')).join(' / ');
  }
  function startFilm() {
    mediaMode(true,1,'Installation video · 02:06');
    if (film.error) { failure.hidden=true; film.load(); }
    if (film.ended) film.currentTime=0;
    // Native controls remain available if autoplay is blocked.
    film.play().catch(()=>{ if(film.error) failure.hidden=false; });
  }
  film.addEventListener('error',()=>{ failure.hidden=false; });
  film.addEventListener('playing',()=>{ if(panel.hidden) film.pause(); else failure.hidden=true; });
  filmThumb.addEventListener('click',startFilm);
  film.muted = true;
  startFilm();
  window.addEventListener('pagehide',()=>film.pause());
  window.addEventListener('pageshow',e=>{ if(e.persisted && !panel.hidden && film.muted) startFilm(); });
  const zoom = q('.zoom-image'), area = q('.zoom-area');
  function magnify(open,x=.5,y=.5) {
    zoom.setAttribute('aria-pressed',String(open));
    zoom.setAttribute('aria-label',open ? 'Zoom out' : 'Zoom in');
    area.scrollLeft = open ? zoom.offsetWidth*x - area.clientWidth/2 : 0;
    area.scrollTop = open ? zoom.offsetHeight*y - area.clientHeight/2 : 0;
  }
  zoom.onclick = e => {
    if(zoom.getAttribute('aria-pressed')==='true') magnify(false);
    else if(e.detail) magnify(true,e.offsetX/zoom.clientWidth,e.offsetY/zoom.clientHeight);
    else magnify(true);
  };
  function select(button, selected) {
    button.classList.toggle('on',selected);
    button.setAttribute('aria-pressed',String(selected));
  }
  function view(i) {
    index = (i + thumbs.length) % thumbs.length;
    const current = thumbs[index];
    mediaMode(false,index+2,current.getAttribute('aria-label'));
    stage.src = current.dataset.src;
    stage.alt = current.dataset.desc;
    if (viewer.open) {
      magnify(false);
      large.src = stage.src;
      large.alt = stage.alt;
      viewer.querySelector('span').textContent = q('#cap').textContent + ' · ' + q('#count').textContent;
    } else if (!reduce.matches) stage.animate([{opacity:.35},{opacity:1}],{duration:270});
  }
  thumbs.forEach((button,i) => button.addEventListener('click',()=>view(i)));
  photo.onclick = () => { viewer.showModal(); view(index); };
  viewer.querySelector('.close').onclick = () => viewer.close();
  viewer.querySelector('[aria-label="Previous view"]').onclick = () => view(index-1);
  viewer.querySelector('[aria-label="Next view"]').onclick = () => view(index+1);
  viewer.onclick = e => {if(e.target===viewer) viewer.close()};
  viewer.onkeydown = e => {
    if (e.key==='ArrowRight') view(index+1);
    if (e.key==='ArrowLeft') view(index-1);
  };
  const cct=q('#cct');
  function update(){
    const cri=q('[data-choice=cri] .on').value;
    const battery=q('[data-choice=battery] .on').value;
    q('#temperature').value = cct.value + ' K';
    cct.setAttribute('aria-valuetext',cct.value+' kelvin');
    q('#cri').textContent = 'Ra '+cri;
    q('#battery').textContent = battery==='yes' ? 'Yes' : 'No';
    const params=new URLSearchParams({family:'canopy',model:'HL-SCL01-100XXX',cct:cct.value,cri,battery});
    document.querySelectorAll('[data-canopy]').forEach(a=>a.href='HITOPLUX_inquiry.html?'+params);
  }
  cct.addEventListener('input',update);
  document.querySelectorAll('[data-choice]').forEach(group=>{
    group.addEventListener('click',e=>{
      const chosen=e.target.closest('button');
      if(!chosen) return;
      group.querySelectorAll('button').forEach(btn=>select(btn,chosen===btn));
      if(group.dataset.choice==='drawing'){
        const img=q('.dims .range-media img');
        q('.dims .range-media a').href=img.src='scl01-assets/'+chosen.value+'.png';
        img.alt='Front and side views '+chosen.textContent.toLowerCase()+', 400 × 400 × 80 mm';
      } else update();
    });
  });
  update();
  window.addEventListener('pageshow',update);
})();
