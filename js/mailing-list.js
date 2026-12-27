// mailing-list.js — "Join the list" panel, posts signups to Kit

(() => {
  const openBtn  = document.getElementById('btn-join');
  const modal    = document.getElementById('join-modal');
  const closeBtn = document.getElementById('join-close');
  const form     = document.getElementById('join-form');
  const email    = document.getElementById('join-email');
  const submit   = document.getElementById('join-submit');
  const msg      = document.getElementById('join-msg');
  if (!openBtn || !modal || !form) return;

  function setMsg(text, kind) {
    msg.textContent = text;
    msg.className = kind || '';
  }

  function open() {
    if (typeof SFX !== 'undefined') SFX.panelOpen();
    modal.classList.remove('hidden');
    form.classList.remove('hidden');
    setMsg('');
    setTimeout(() => email.focus(), 50);
  }

  function close() {
    modal.classList.add('hidden');
    openBtn.focus();
  }

  openBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) close();
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const value = email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setMsg('Please enter a valid email address.', 'error');
      email.focus();
      return;
    }

    submit.disabled = true;
    submit.textContent = 'SENDING…';
    setMsg('');

    try {
      const body = new FormData();
      body.append('email_address', value);
      const res  = await fetch(form.action, {
        method: 'POST',
        body,
        headers: { Accept: 'application/json' },
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.status !== 'failed') {
        form.reset();
        form.classList.add('hidden');
        setMsg("You're in! ✦ Check your inbox to confirm your subscription.", 'success');
      } else {
        setMsg('Something went wrong. Please try again.', 'error');
      }
    } catch {
      // Network or browser issue: fall back to Kit's own page in a new tab
      form.submit();
      setMsg('Finishing your signup in a new tab…', 'success');
    } finally {
      submit.disabled = false;
      submit.textContent = 'SUBSCRIBE';
    }
  });
})();
