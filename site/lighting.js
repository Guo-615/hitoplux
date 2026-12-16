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
  const familyNames = {"flood": "Floodlights", "street": "Street lights", "sports": "Stadium lights", "tunnel": "Tunnel lights", "garden": "Garden lights", "highbays": "Highbays", "linear-highbays": "Linear highbays", "panels": "Panel lights", "working": "Working lights", "elevator": "Elevator panel lights"};
  if (quote) {
    function updateChoice() {
      const sku = q('#model').textContent.trim();
      quote.href = 'HITOPLUX_inquiry.html?' + new URLSearchParams({family:quote.dataset.quote,model:sku});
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
    if(/^HL-(?:FL01|LHB01|GL01|SL01|SL02|SL04|GL02|GL03|SPL01|SPL02|SPL03|SPL04)-[0-9]{2,4}$/.test(sku) && !form.elements.model.value) form.elements.model.value=sku;
  }
})();
