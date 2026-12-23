(() => {
  const get = id => document.getElementById(id);
  const stage=get('stage');
  const preview=get('stageWrap');
  const tabs=[...document.querySelectorAll('.thumbs button')];
  tabs.forEach(btn=>btn.addEventListener('click',()=>{
    tabs.forEach(b=>{
      b.classList.toggle('on',b===btn);
      b.setAttribute('aria-pressed',String(b===btn));
    });
    preview.dataset.view=btn.dataset.view;
    const next=btn.querySelector('img').getAttribute('src');
    if(stage.getAttribute('src')!==next)stage.src=next;
    stage.alt='SITO HL-PL02 · '+btn.dataset.cap;
    get('cap').textContent=btn.dataset.cap;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      stage.animate([{opacity:.5},{opacity:1}],{duration:230});
  }));

  const buttons=[...document.querySelectorAll('#angles button')];
  const names={15:'narrow spot',24:'spot',38:'flood',60:'wide flood'};
  const distance=get('distance');
  let angle=24;
  function update(){
    const metres=Number(distance.value);
    const slope=Math.tan(angle*Math.PI/360);
    get('diameter').textContent=(2*metres*slope).toFixed(2)+' m';
    get('distance-label').textContent=metres.toFixed(1)+' m';
    distance.setAttribute('aria-valuetext',metres.toFixed(1)+' metres');
    const y=29+147*(1-metres/6);
    const radius=(176-y)*slope;
    const left=210-radius,right=210+radius;
    get('cone').setAttribute('d','M210 '+y+'L'+right+' 176H'+left+'Z');
    get('footprint').setAttribute('rx',radius*1.17);
    get('footprint').setAttribute('ry',Math.max(3,radius*.18));
    get('measurement').setAttribute('d','M'+left+' 186v8m0 -4H'+right+'m0 -4v8');
    get('fixture').setAttribute('transform','translate(0 '+(y-29)+')');
  }
  buttons.forEach(btn=>btn.addEventListener('click',()=>{
    angle=Number(btn.value);
    buttons.forEach(b=>{
      b.classList.toggle('on',b===btn);
      b.setAttribute('aria-pressed',String(b===btn));
    });
    get('beam-label').textContent=angle+'° '+names[angle];
    const query=new URLSearchParams({family:'track',model:'HL-PL02-40XXX',beam:angle});
    document.querySelectorAll('[data-sito-enquiry]').forEach(a=>a.href='HITOPLUX_inquiry.html?'+query);
    update();
  }));
  distance.addEventListener('input',update);
  update();
})();

(() => {
  const preview = document.querySelector('.rail-preview');
  const image = preview.querySelector('img');
  const link = preview.querySelector('a');
  const buttons = preview.querySelectorAll('button');
  buttons.forEach(button => button.addEventListener('click', () => {
    buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    link.href = image.src = 'pl02-assets/' + button.dataset.src;
    image.alt = button.dataset.alt;
  }));
  preview.querySelector('figcaption').hidden = false;
})();
