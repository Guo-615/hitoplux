(() => {
  const buttons = document.querySelectorAll('[data-sheet]');
  if (!buttons.length) return;
  let selected;
  const dialog = document.createElement('dialog');
  dialog.className = 'sheet-dialog';
  dialog.setAttribute('aria-labelledby', 'sheet-title');
  dialog.innerHTML = `
    <button type="button" class="sheet-close" aria-label="Close dialog">
      <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M17 3L3 17"/></svg>
    </button>
    <header><div><p class="kicker">Product datasheet</p>
      <h2 id="sheet-title"></h2><p class="sheet-file"></p></div><img alt=""></header>
    <form>
      <p class="sheet-intro">Enter your details to download the PDF now.</p>
      <label>Full name<input name="name" autocomplete="name" maxlength="100" required autofocus></label>
      <label>Work email<input name="email" type="email" autocomplete="email" maxlength="254" required></label>
      <label>Company<input name="company" autocomplete="organization" maxlength="150" required></label>
      <label>Country / Region <span>(optional)</span><input name="country" autocomplete="country-name" maxlength="90"></label>
      <p class="sheet-privacy">HITOPLUX stores your details and the requested model to provide this file and follow up about this product. For privacy requests, contact <a href="mailto:sales@hitoplux.com">sales@hitoplux.com</a>.</p>
      <p class="sheet-error" role="alert" hidden></p>
      <button class="btn" type="submit"><span>Download PDF</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>
      </button>
    </form>
    <section hidden class="sheet-done">
      <h3 tabindex="-1">Your datasheet is ready.</h3>
      <p>If the download didn’t start, use the link below.</p>
      <a class="btn">Download again ↓</a>
    </section>`;
  document.body.append(dialog);
  const get = sel => dialog.querySelector(sel);
  const form = get('form'), submit = get('[type=submit]'), error = get('.sheet-error');
  const done = get('.sheet-done'), retry = get('.sheet-done a');
  const productImage = document.querySelector('#stage').src;
  let url;
  buttons.forEach(btn => btn.addEventListener('click', () => {
    selected = btn.dataset;
    get('h2').textContent = 'HL-' + selected.sheet;
    get('.sheet-file').textContent = 'PDF  ·  ' + selected.size + ' MB';
    get('img').src = selected.preview || productImage;
    dialog.showModal();
  }));
  get('.sheet-close').onclick = () => dialog.close();
  dialog.onclose = () => {
    if (url) {
      const oldUrl = url;
      setTimeout(() => URL.revokeObjectURL(oldUrl), 60000);
      url = null;
      form.reset();
    }
    form.hidden = false;
    done.hidden = error.hidden = true;
  };
  for (const input of form.querySelectorAll('input')) {
    input.oninput = () => input.setCustomValidity('');
  }
  form.onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled) return;
    for (const input of form.querySelectorAll('input')) {
      input.value = input.value.trim();
      if (input.required && !input.value) {
        input.setCustomValidity('Please fill in this field.');
        input.reportValidity();
        return;
      }
    }
    if (!form.reportValidity()) return;
    error.hidden = true;
    const {sheet, filename} = selected;
    const data = Object.fromEntries(new FormData(form));
    const controller = new AbortController();
    const cancel = () => controller.abort();
    dialog.addEventListener('close', cancel, {once:true});
    const timeout = setTimeout(cancel, 180000);
    submit.disabled = true;
    get('[type=submit] span').textContent = 'Preparing PDF…';
    let message = 'Download unavailable. Please try again or contact sales@hitoplux.com.';
    try {
      const response = await fetch('https://hitoplux-datasheets.wodeyy0615.chatgpt.site/api/datasheet', {
        method:'POST', signal:controller.signal, headers:{'Content-Type':'text/plain;charset=UTF-8'},
        body:JSON.stringify({...data, sheet})
      });
      if (response.status === 400) message = 'Please check your name, company and email address.';
      if (response.status === 429) message = 'Too many requests. Please wait a few minutes and try again.';
      if (!response.ok || response.headers.get('content-type')?.split(';')[0] !== 'application/pdf') throw Error();
      const blob = await response.blob();
      if (await blob.slice(0,5).text() !== '%PDF-') throw Error();
      if (controller.signal.aborted || !dialog.open) return;
      url = URL.createObjectURL(blob);
      retry.href = url;
      retry.download = filename || sheet + '-TDS.pdf';
      form.hidden = true;
      done.hidden = false;
      get('h3').focus();
      retry.click();
    } catch {
      if (dialog.open) {
        error.textContent = message;
        error.hidden = false;
      }
    } finally {
      clearTimeout(timeout);
      dialog.removeEventListener('close', cancel);
      submit.disabled = false;
      get('[type=submit] span').textContent = 'Download PDF';
    }
  };
})();
