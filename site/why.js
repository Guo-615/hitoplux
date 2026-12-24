(() => {
  const choices = [...document.querySelectorAll('.choices details')];
  const views = document.querySelectorAll('.fixture-images img');
  choices.forEach((choice, index) => {
    choice.addEventListener('toggle', () => {
      if (!choice.open) return;
      views.forEach((view, i) => view.setAttribute('aria-hidden', String(i !== index)));
    });
  });
})();

(() => {
  const route=document.querySelector('.journey');
  const modes=[...document.querySelectorAll('.map-toggle button')];
  const buttons=[...route.querySelectorAll('.station-open')];
  const modal=document.querySelector('.process-dialog');
  const sections=[...modal.querySelectorAll('.order-stage')];
  const title=modal.querySelector('#process-title');
  let index=0;
  function setView(kind){
    route.dataset.map=kind;
    modes.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===(kind==='supply'?1:0))));
    buttons.forEach(btn=>btn.setAttribute('aria-label',btn.dataset.label+' · '+(kind==='supply'?'Supply chain':'Quality checks')));
  }
  setView('quality');
  modes.forEach((btn,i)=>btn.addEventListener('click',()=>setView(i?'supply':'quality')));
  function stage(i){
    const kind=route.dataset.map;
    const group=sections.filter(el=>el.dataset.kind===kind);
    index=(i+group.length)%group.length;
    const cur=group[index];
    sections.forEach(el=>{el.hidden=el!==cur});
    title.textContent=(kind==='supply'?'Supply chain':'Quality checks')+'  /  '+cur.dataset.title;
    modal.querySelector('.process-nav span').textContent='0'+(index+1)+'  /  04';
    modal.scrollTop=0;
  }
  buttons.forEach((control,i)=>control.addEventListener('click',()=>{stage(i);modal.showModal()}));
  function navigable(dialog,move){
    dialog.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();move(e.key==='ArrowLeft'?-1:1);
      }
    });
    dialog.addEventListener('click',e=>{
      const r=dialog.getBoundingClientRect();
      if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
    });
  }
  modal.querySelectorAll('.process-nav button').forEach((btn,i)=>btn.addEventListener('click',()=>stage(index+(i?1:-1))));
  navigable(modal,d=>stage(index+d));

  // Coordinates are in the local axes of each isometric platform.
  function ramp(t,a,b){
    const x=Math.min(1,Math.max(0,(t-a)/(b-a)));
    return x*x*(3-2*x);
  }
  function shift(el,x,y,z=0){
    el.setAttribute('transform','translate('+(.9*(x-y))+' '+(.435*(x+y)-z)+')');
  }
  function roll(hubs,angle){
    for(const hub of hubs)hub.setAttribute('transform','rotate('+angle+')');
  }
  function fade(el,alpha){el.setAttribute('opacity',alpha);}
  const scenes=buttons.map(btn=>btn.querySelector('.scene svg'));
  const drivers=scenes.map((svg,i)=>{
    const piece=key=>svg.querySelector('.'+key);
    const hubs=svg.querySelectorAll('.hub');
    if(i===0){
      const docks=[37,59].map(x=>[piece('shutter'+x),piece('pallet'+(x+1))]);
      return time=>docks.forEach(([shutter,load],lane)=>{
        const p=(time/4000+.5*lane+.11)%1;
        shift(shutter,0,0,17.5*(ramp(p,0,.17)-ramp(p,.54,.73)));
        const travel=ramp(p,.10,.98);
        shift(load,0,-9+46*travel);
        fade(load,ramp(p,.115,.23)-ramp(p,.73,.94));
      });
    }
    if(i===1){
      // Only the two tines pass beneath the carton. The mast and carriage stay in front.
      const truck=piece('forklift'),forks=piece('forks'),tines=piece('fork-tines'),box=piece('rack-carton');
      return time=>{
        const p=(time/8000+.265)%1;
        // The two approach curves join only while the vehicle is off the apron.
        const approach=1-ramp(p,-.115,.375);
        const departure=ramp(p,.515,1.10);
        const offset=113*approach+119*departure;
        const height=12*ramp(p,.38,.515);
        const y=34*ramp(p,.03,.315);
        shift(truck,offset-25,0);
        shift(forks,0,0,height);
        shift(tines,offset-25,0,height);
        roll(hubs,(offset-25)*180/(Math.PI*6));
        shift(box,119*departure,y,Math.max(0,height-.95));
        fade(box,ramp(p,0,.085)*(1-ramp(p,.83,.974)));
        const visibility=ramp(p,0,.05)-ramp(p,.9,1);
        fade(truck,visibility);
        fade(tines,visibility);
      };
    }
    if(i===2){
      const belt=piece('belt'),sensor=piece('sensor'),test=piece('readout'),tick=piece('result');
      return time=>{
        // The pad pitch is exactly 33 units. At each seam an identical pad takes over.
        const p=(time*3/8000+.38)%1;
        shift(belt,33*(p-1),0);
        const underHead=Math.min(p,1-p);
        shift(sensor,0,0,-4.5*(1-ramp(underHead,.11,.30)));
        fade(test,1-ramp(underHead,.08,.17));
        fade(tick,ramp(p,.04,.13)-ramp(p,.57,.76));
      };
    }
    const body=piece('truck-body'),lane=piece('lane-dashes'),truck=piece('truck');
    const verge=piece('verge-marks'),lamps=[piece('lamp0'),piece('lamp1')];
    return time=>{
      // Tracking view. Road markings pass the cab and the wheels roll without reversing.
      const p=time/8000;
      const distance=228*p;
      shift(lane,-(distance%19),0);
      shift(verge,-(distance%19),0);
      lamps.forEach((lamp,n)=>{
        const x=101-((distance+n*57+9)%114);
        shift(lamp,x,0);
        fade(lamp,ramp(x,2,16)-ramp(x,84,98));
      });
      const drift=3.3*Math.sin(p*2*Math.PI-.6);
      shift(truck,drift,0);
      roll(hubs,1620*p+drift*180/(Math.PI*8));
      shift(body,0,0,.36*Math.sin(p*10*Math.PI)+.14*Math.sin(p*18*Math.PI));
    };
  });
  const visible=new Set();
  let animFrame=0,elapsed=0,previous;
  function advance(now){
    if(previous!==undefined)elapsed=(elapsed+Math.min(100,now-previous))%8000;
    previous=now;
    for(const i of visible)drivers[i](elapsed);
    animFrame=requestAnimationFrame(advance);
  }
  function updatePlayback(){
    if(visible.size && !document.hidden && !document.querySelector('dialog[open]')){
      if(!animFrame)animFrame=requestAnimationFrame(advance);
    }else{
      cancelAnimationFrame(animFrame);
      animFrame=0;
      previous=undefined;
    }
  }
  const inView=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const i=scenes.indexOf(entry.target);
      if(entry.isIntersecting)visible.add(i);
      else visible.delete(i);
    }
    updatePlayback();
  });
  scenes.forEach((scene,i)=>{drivers[i](0);inView.observe(scene)});
  document.addEventListener('visibilitychange',updatePlayback);
  const dialogs=new MutationObserver(updatePlayback);
  document.querySelectorAll('dialog').forEach(d=>dialogs.observe(d,{attributes:true,attributeFilter:['open']}));



  const strip=document.querySelector('.patent-strip');
  const cards=[...strip.querySelectorAll('.patent')];
  const controls=document.querySelectorAll('.shelf-controls button');
  const status=document.querySelector('.shelf-status');
  const doc=document.querySelector('.patent-dialog');
  let current=0;
  const pad=n=>String(n).padStart(2,'0');
  function calc(){
    const step=cards[1].offsetLeft-cards[0].offsetLeft;
    const n=Math.max(1,Math.floor((strip.clientWidth+step-cards[0].offsetWidth+1)/step));
    const first=Math.min(cards.length-n,Math.round(strip.scrollLeft/step));
    return {step,n,first};
  }
  function syncShelf(){
    const {first,n}=calc();
    controls[0].disabled=strip.scrollLeft<=1;
    controls[1].disabled=strip.scrollLeft>=strip.scrollWidth-strip.clientWidth-1;
    status.textContent=pad(first+1)+'–'+pad(first+n)+' / '+cards.length;
  }
  function slide(delta){
    const {first,step,n}=calc();
    strip.scrollTo({left:(first+delta*n)*step,behavior:'smooth'});
  }
  controls.forEach((b,i)=>b.addEventListener('click',()=>slide(i?1:-1)));
  strip.addEventListener('scroll',syncShelf,{passive:true});
  new ResizeObserver(syncShelf).observe(strip);
  syncShelf();
  function openDoc(i){
    current=(i+cards.length)%cards.length;
    const card=cards[current],name=card.querySelector('strong').textContent;
    doc.querySelector('h3').textContent=name;
    const meta=[card.querySelector('.patent-type').textContent,card.querySelector('.patent-no').textContent,card.dataset.granted];
    doc.querySelectorAll('dd').forEach((dd,n)=>dd.textContent=meta[n]);
    doc.querySelectorAll('a').forEach(a=>a.href=card.href);
    const img=doc.querySelector('img');
    img.src=card.href;img.alt=name+' · '+meta[1];
    doc.querySelector('.doc-controls span').textContent=pad(current+1)+' / '+cards.length;
    doc.scrollTop=0;
  }
  cards.forEach((link,i)=>link.addEventListener('click',e=>{
    if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||!doc.showModal)return;
    e.preventDefault();openDoc(i);doc.showModal();
  }));
  doc.querySelectorAll('.doc-controls button').forEach((b,i)=>b.addEventListener('click',()=>openDoc(current+(i?1:-1))));
  navigable(doc,d=>openDoc(current+d));

  const viewer = document.querySelector('.viewer');
  if (!viewer.showModal) return;
  const frame = viewer.querySelector('.cert-image');
  const zoomBtn = frame.querySelector('button');
  function zoom(enlarge) {
    zoomBtn.setAttribute('aria-pressed',String(enlarge));
    zoomBtn.setAttribute('aria-label',enlarge ? 'Zoom out' : 'Zoom in');
    frame.scrollTo(0,0);
  }
  zoomBtn.addEventListener('click',ev=>{
    const rect = zoomBtn.getBoundingClientRect();
    const x = ev.detail ? (ev.clientX-rect.left)/rect.width : .5;
    const y = ev.detail ? (ev.clientY-rect.top)/rect.height : .5;
    const enlarge = zoomBtn.getAttribute('aria-pressed')==='false';
    zoom(enlarge);
    if(enlarge) frame.scrollTo(x*frame.scrollWidth-frame.clientWidth/2,y*frame.scrollHeight-frame.clientHeight/2);
  });
  document.querySelectorAll('.certificate').forEach(link => {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const name = link.querySelector('strong').firstChild.textContent.trim();
      viewer.querySelector('h3').textContent = name;
      viewer.querySelector('img').src = link.href;
      viewer.querySelector('img').alt = name + ' management system certificate for Shenzhen Hitoplux Optoelectronic Co., Ltd.';
      viewer.querySelector('a').href = link.href;
      viewer.showModal();
      zoom(false);
    });
  });
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const r = viewer.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) viewer.close();
  });
})();

