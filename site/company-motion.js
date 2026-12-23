(() => {
  const body = document.body;
  // Keep content visible by default. Only the first approach from below plays.
  const pending = new Map();
  const campus = document.querySelector('.campus-frame');
  campus?.classList.add('wide');
  const counters = new Map();
  function watch(selector, effect, wait = 0, gap = 0) {
    document.querySelectorAll(selector).forEach((el, i) => {
      pending.set(el, {effect, wait: wait + i * gap});
    });
  }
  // Both pages use the same first-visit timing and counter lifecycle.
  watch('main h2', 'heading', 65);
  watch('.copy > p:not(.kicker),.cta-grid p:not(.kicker)', 'copy', 110);
  watch('.copy > .link,.cta-grid .btn', 'copy', 160);
  if (body.classList.contains('why')) {
    watch('.opening .wrap', 'intro');
    watch('.opening > img', 'optics');
    watch('.evidence ul', 'rule');
    watch('.evidence li', 'number', 30, 80);
    watch('.chapter .kicker,.cta-sec .kicker', 'copy');
    watch('.design-figures,.sport-proof h3,.supply > p', 'copy', 110);
    watch('.regions > div', 'copy', 30, 75);
    watch('.assembly,.fixture', 'photo', 50);
    watch('.portfolio-head', 'copy', 55);
    watch('.patent-strip','photo',60);
    watch('.cert-list', 'photo', 30);
    watch('.lab-view > div', 'photo', 20, 100);
    watch('.lab-view figcaption', 'copy', 105, 70);
    watch('.map-toggle,.lab-note,.support h3', 'copy', 90);
    watch('.journey','route');
    watch('.location-img', 'photo', 25, 110);
    watch('.supply article h3,.supply article p,.supply article .link', 'copy', 110);
    watch('.pitch-pair > div', 'photo', 25, 110);
  } else {
    watch('.intro .pair', 'intro');
    watch('.campus', 'campus');
    watch('.figures', 'rule');
    watch('.figures li', 'number', 30, 80);
    watch('.block .kicker', 'copy');
    watch('.lab .lede,.tests h3,.tests p', 'copy', 110);
    watch('.network li', 'copy', 25, 80);
    watch('.optical,.quality .photo,.warehouse', 'photo', 50);
    watch('.tests .photo', 'photo', 20, 100);
    watch('.projects a', 'photo', 25, 110);
  }

  function count(el, start) {
    const strong = el.querySelector('strong');
    const node = strong.firstChild;
    const raw = node.data;
    strong.setAttribute('aria-label',strong.textContent);
    counters.set(node, {raw, start, value:parseInt(raw,10), suffix:raw.replace(/^\d+/, '')});
  }
  function finish() {
    body.querySelectorAll('[data-enter]').forEach(el => el.removeAttribute('data-enter'));
    for (const [node, {raw}] of counters) node.data = raw;
    counters.clear();
  }
  let frame = 0, previous = Math.max(0, scrollY), check = true;
  function request() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(render);
  }
  function changed() { check = true; request(); }
  function render(now) {
    frame = 0;
    const y = Math.max(0, scrollY);
    const back = y < previous;
    previous = y;
    if (back) finish();
    if (check) {
      check = false;
      const edge = innerHeight;
      if (campus && !back && y > 36 && !campus.classList.contains('expand')) {
        if (campus.getBoundingClientRect().bottom > 80) campus.dataset.enter = 'expand';
        campus.classList.add('expand');
      }
      const positions = Array.from(pending, ([el, item]) => [el, item, el.getBoundingClientRect()]);
      for (const [el, {effect, wait}, rect] of positions) {
        const inset = effect === 'number' ? 80 : effect === 'rule' ? 55 : 0;
        if (rect.top > edge - inset && !el.matches(':focus-within')) {
          if (inset && rect.top <= edge) el.classList.add('await-entry');
          else el.classList.remove('await-entry');
          continue;
        }
        el.classList.remove('await-entry');
        pending.delete(el);
        if (back || rect.bottom < 80 || el.matches(':focus-within')) continue;
        const delay = innerWidth <= 820 ? wait * .45 : wait;
        el.style.setProperty('--wait', delay + 'ms');
        el.dataset.enter = effect;
        if (effect === 'number') count(el, now + delay);
      }
    }
    for (const [node, {raw, start, value, suffix}] of counters) {
      const t = Math.max(0, Math.min(1, (now - start) / 1100));
      const label = t === 1 ? raw : Math.round(value * (1 - (1-t)**3)) + suffix;
      if (node.data !== label) node.data = label;
      if (t === 1) counters.delete(node);
    }
    if (counters.size) request();
  }
  addEventListener('scroll', changed, {passive:true});
  addEventListener('resize', changed);
  addEventListener('pageshow', changed);
  document.addEventListener('toggle', changed, true);
  document.addEventListener('focusin', event => {
    event.target.closest('[data-enter]')?.removeAttribute('data-enter');
    changed();
  });
  document.addEventListener('visibilitychange', () => document.hidden ? finish() : changed());
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(changed);
    document.querySelectorAll('main > section,.evidence').forEach(el => ro.observe(el));
  }
  document.fonts?.ready.then(changed);
  request();
})();
