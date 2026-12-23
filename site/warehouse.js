(() => {
  const gallery = document.querySelector('.warehouse');
  const photos = [...gallery.querySelectorAll('img')];
  let index = 0, timer, start, visible = false, paused = false, fading = false;

  function schedule() {
    clearTimeout(timer);
    if (visible && !paused && !document.hidden && !start) {
      timer = setTimeout(() => show(1), 5000);
    }
  }

  async function show(direction) {
    if (fading) return;
    fading = true;
    clearTimeout(timer);
    const next = (index + direction + photos.length) % photos.length;
    const outgoing = photos[index], incoming = photos[next];
    try {
      incoming.loading = 'eager';
      await incoming.decode();
      if (document.hidden || !visible) return;

      // Fade the top layer over an opaque photo so the background never flashes.
      outgoing.style.zIndex = '1';
      incoming.setAttribute('aria-hidden', 'false');
      outgoing.setAttribute('aria-hidden', 'true');
      index = next;
      const fade = outgoing.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 1600,
        easing: 'ease-in-out'
      });
      schedule();
      await fade.finished;
    } catch {
      // Keep the current photo in view and retry if the next file is unavailable.
      schedule();
    } finally {
      outgoing.style.removeProperty('z-index');
      fading = false;
    }
  }

  gallery.addEventListener('keydown', event => {
    if (event.key === ' ') {
      event.preventDefault();
      paused = !paused;
      schedule();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  gallery.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
    schedule();
  }, {passive:true});
  gallery.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX, dy = end.clientY - start.clientY;
    start = null;
    schedule();
    if (Math.abs(dx) > Math.max(40, Math.abs(dy))) show(dx < 0 ? 1 : -1);
  });
  gallery.addEventListener('touchcancel', () => {start = null; schedule()});
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    schedule();
  }, {threshold: .25}).observe(gallery);
})();
