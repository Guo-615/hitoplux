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
    stage.alt='PIKO HL-PL01 · '+btn.dataset.cap;
    get('cap').textContent=btn.dataset.cap;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      stage.animate([{opacity:.5},{opacity:1}],{duration:230});
  }));
  const choices={};
  const groups=document.querySelectorAll('[data-choice]');
  const flux={20:'3,200',25:'4,000',30:'4,800',35:'5,600',40:'6,400'};
  function update(){
    const {power,cct,optic}=choices;
    const model='HL-PL01-'+power+'XXX';
    get('model').textContent=model;
    get('watts').textContent=power+' W';
    get('lumens').textContent=flux[power]+' lm';
    get('temperature').textContent=cct+' K';
    get('optic').textContent=optic==='T5'?'T5':'110°';
    const query=new URLSearchParams({family:'parking',model,cct,optic});
    document.querySelectorAll('[data-piko-enquiry]').forEach(a=>a.href='HITOPLUX_inquiry.html?'+query);
  }
  groups.forEach(group=>{
    const key=group.dataset.choice;
    choices[key]=group.querySelector('.on').value;
    const buttons=group.querySelectorAll('button');
    buttons.forEach(button=>button.addEventListener('click',()=>{
      buttons.forEach(b=>{
        b.classList.toggle('on',b===button);
        b.setAttribute('aria-pressed',String(b===button));
      });
      choices[key]=button.value;
      update();
    }));
  });
  update();
})();
