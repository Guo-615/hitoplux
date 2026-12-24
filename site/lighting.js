(() => {
  const q = sel => document.querySelector(sel);
  const menu = q('.toggle');
  const nav = q('#links');
  function toggle(open) {
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('open',open);
  }
  menu.addEventListener('click',()=>toggle(!nav.classList.contains('open')));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && nav.classList.contains('open')){toggle(false);menu.focus()}
  });
  document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
  document.addEventListener('focusin',e=>{if(!e.target.closest('.top'))toggle(false)});
  matchMedia('(max-width:960px)').addEventListener('change',()=>toggle(false));
  const quote = q('[data-quote]');
  const form = q('#inq-form');
  const familyNames = {"canopy": "Canopy lights", "track": "Track lights", "parking": "Parking lights", "flood": "Floodlights", "street": "Street lights", "sports": "Stadium lights", "garden": "Garden lights", "highbays": "Highbays", "linear-highbays": "Linear highbays", "panels": "Panel lights"};
  if (quote) {
    function updateChoice() {
      const sku = q('#model').textContent.trim();
      const angle = q('#chips .on[data-angle]')?.dataset.angle;
      quote.href = 'HITOPLUX_inquiry.html?' + new URLSearchParams({family:quote.dataset.quote,model:sku,...(angle ? {beam:angle} : {})});
      for (const btn of document.querySelectorAll('.thumbs button,.watt-chips button')) {
        btn.setAttribute('aria-pressed',String(btn.classList.contains('on')));
      }
    }
    const gallery = q('#gallery');
    if(gallery){
      const stage=q('#stage'), prev=q('#gPrev'), next=q('#gNext');
      const shots=[...gallery.querySelectorAll('figure')];
      const thumbs=[...document.querySelectorAll('.thumbs button')];
      function selectView(item,fromGallery){
        stage.src=item.dataset.img;
        q('#cap').textContent=item.dataset.cap;
        thumbs.forEach(t=>t.classList.toggle('on', t.dataset.img===item.dataset.img));
        shots.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.img===item.dataset.img)));
        if(fromGallery){
          updateChoice();
          stage.alt=q('h1').textContent.trim()+' · '+item.dataset.cap;
          stage.setAttribute('tabindex','-1');
          stage.focus({preventScroll:true});
          q('#stageWrap').scrollIntoView({block:'center',behavior:'smooth'});
        }
      }
      thumbs.forEach(t=>t.addEventListener('click',()=>selectView(t,false)));
      shots.forEach(shot=>{
        shot.tabIndex=0;
        shot.setAttribute('role','button');
        shot.setAttribute('aria-label',shot.querySelector('figcaption').textContent);
        shot.setAttribute('aria-pressed',String(shot.dataset.img===stage.getAttribute('src')));
        shot.addEventListener('click',()=>selectView(shot,true));
        shot.addEventListener('keydown',e=>{
          if(e.key==='Enter'||e.key===' '){e.preventDefault();shot.click()}
        });
      });
      function navState(){
        prev.disabled=gallery.scrollLeft<2;
        next.disabled=gallery.scrollLeft+gallery.clientWidth>=gallery.scrollWidth-2;
      }
      function move(direction){
        const step=shots[1].offsetLeft-shots[0].offsetLeft;
        const count=Math.max(1,Math.round((gallery.clientWidth+16)/step));
        gallery.scrollBy({left:direction*step*count,behavior:'smooth'});
      }
      prev.addEventListener('click',()=>move(-1));
      next.addEventListener('click',()=>move(1));
      gallery.addEventListener('scroll',navState,{passive:true});
      new ResizeObserver(navState).observe(gallery);
      navState();
    }

    updateChoice();
    document.querySelectorAll('.watt-chips,.thumbs').forEach(group=>group.addEventListener('click',e=>{
      const btn = e.target.closest('button');
      if(!btn)return;
      updateChoice();
      if(btn.dataset.img){
        const img=q('#stage');
        img.alt=q('h1').textContent.trim()+' · '+btn.dataset.cap;
        img.animate([{opacity:.25,scale:'.98'},{opacity:1,scale:'1'}],{duration:350,easing:'ease-out'});
      }else{
        q('.readout').animate([{opacity:.55},{opacity:1}],{duration:300});
      }
    }));
  }
  if (form) {
    const param=new URLSearchParams(location.search);
    const family=familyNames[param.get('family')];
    if(typeof family==='string' && !form.elements.family.value) form.elements.family.value=family;
    const sku=param.get('model');
    if(param.get('family')==='canopy' && sku==='HL-SCL01-100XXX' && !form.elements.model.value){
      const cct=param.get('cct'), cri=param.get('cri'), battery=param.get('battery');
      const parts=[sku,'100 W','90°'];
      if(/^[0-9]{4}$/.test(cct) && +cct>=3000 && +cct<=6500) parts.push(cct+' K');
      if(['70','80'].includes(cri)) parts.push('Ra '+cri);
      if(battery==='yes') parts.push('Emergency battery');
      if(battery==='no') parts.push('No battery');
      const mountNames = {"side":"Side brackets","trim":"Flat trim frame","ceiling":"Surface bracket","hook":"Hook mount","cables":"Cable suspension","stem":"Pendant stem"};
      const mount = param.get('mount');
      if(Object.hasOwn(mountNames,mount)) parts.push(mountNames[mount]);
      form.elements.model.value=parts.join(' · ');
      form.elements.details.placeholder='Ceiling height, opening dimensions, target illuminance and project timeline…';
    }
    if(param.get('family')==='parking' && /^HL-PL01-(20|25|30|35|40)XXX$/.test(sku) && !form.elements.model.value){
      const cct=param.get('cct'),optic=param.get('optic');
      const parts=[sku,sku.slice(8,10)+' W'];
      if(['3000','4000','5700'].includes(cct)) parts.push(cct+' K');
      if(['T5','110'].includes(optic)) parts.push(optic==='T5'?'T5':'110°');
      form.elements.model.value=parts.join(' · ');
      if(!form.elements.app.value) form.elements.app.value='Car park';
      form.elements.details.placeholder='Mounting height, parking bay layout, target illuminance and project timeline…';
    }
    if(param.get('family')==='track' && sku==='HL-PL02-40XXX' && !form.elements.model.value){
      const beam=param.get('beam');
      form.elements.model.value=sku+' · 40 W · 3000 K'+(['15','24','38','60'].includes(beam)?' · '+beam+'°':'');
      if(!form.elements.app.value) form.elements.app.value='Retail / showroom';
      form.elements.details.placeholder='Track height, distance to display, target illuminance and project timeline…';
    }
    if(sku==='HL-LHB02-125XXX' && !form.elements.model.value){
      const beam=param.get('beam');
      form.elements.model.value=sku+' · 125 W'+(['60','90'].includes(beam)?' · '+beam+'°':'');
      form.elements.details.placeholder='Mounting height, ceiling temperature, target lux and layout…';
    }
    if(/^HL-(?:FL01|LHB01|GL01|SL01|SL02|SL04|GL02|GL03|SPL01|SPL02|SPL03|SPL04)-[0-9]{2,4}$/.test(sku) && !form.elements.model.value) form.elements.model.value=sku;
  }
})();

/* Use the same wheel response as the homepage. Touch and nested controls
   keep their native scrolling. Lenis runs its own frames outside the hero. */
(() => {
  if (typeof window.Lenis !== 'function' || window.__lenis) return;
  const scroll = new window.Lenis({
    lerp: 0.1,
    wheelMultiplier: 1,
    touchMultiplier: 1.35,
    smoothWheel: true,
    syncTouch: false,
    anchors: false,
    autoRaf: true,
    prevent: el => el.matches('dialog, textarea, select, .top nav.open'),
    virtualScroll: ({event, deltaX, deltaY}) => {
      if (event.type !== 'wheel') return true;
      return !event.defaultPrevented && !event.shiftKey &&
        Math.abs(deltaY) >= Math.abs(deltaX) && !document.querySelector('dialog[open]');
    }
  });
  window.__lenis = scroll;

  // Let the next interaction take over immediately, including a link to a
  // section, a keyboard jump, a gallery selection or a modal opening.
  function interrupt() {
    if (scroll.isScrolling === 'smooth') scroll.reset();
  }
  addEventListener('pointerdown', interrupt, {capture:true, passive:true});
  addEventListener('keydown', event => {
    if (['PageUp','PageDown','Home','End','ArrowUp','ArrowDown',' ','Tab','Enter'].includes(event.key)) interrupt();
  }, true);
  addEventListener('pagehide', interrupt);
  addEventListener('pageshow', () => scroll.resize());
})();
