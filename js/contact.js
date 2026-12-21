/**
 * HelloAloo - contact form (Web3Forms). Contact enquiries only.
 * Three visible fields (name, phone, message) + hidden honeypot/backend fields.
 */
(() => {
  'use strict';

  const CFG = window.HELLOALOO_CONFIG;
  const { t, sfx, motionOn, onLangChange } = window.HelloAloo;
  const $ = (s, r = document) => r.querySelector(s);

  const form = $('#contact-form');
  const success = $('#form-success');
  const sendBtn = $('#send-btn');
  const statusEl = $('#form-status');
  const nameEl = $('#f-name');
  const phoneEl = $('#f-phone');
  const msgEl = $('#f-message');
  const countEl = $('#count');
  let sending = false;

  /* ---------- Validators: return a translation key, or '' when valid ---------- */
  const cleanName = (v) => v.replace(/\s+/g, ' ').trim();
  const validators = {
    name(v) {
      v = cleanName(v);
      if (!v) return 'e.name1';
      // Letters from any script (English, Hindi, Gujarati), combining marks, spaces and . ' -
      if (v.length < 2 || v.length > 60 || !/^[\p{L}\p{M}][\p{L}\p{M}\s.'\u2019-]*$/u.test(v)) return 'e.name2';
      return '';
    },
    phone(v) {
      if (!v) return 'e.ph1';
      return /^[6-9]\d{9}$/.test(v) ? '' : 'e.ph2';
    },
    message(v) {
      v = v.trim();
      if (!v) return 'e.m1';
      return v.length < 10 ? 'e.m2' : '';
    }
  };
  const inputs = { name: nameEl, phone: phoneEl, message: msgEl };

  function setError(field, key) {
    const wrap = form.querySelector(`[data-field="${field}"]`);
    const err = $('#err-' + field);
    const input = inputs[field];
    wrap.classList.toggle('invalid', Boolean(key));
    input.setAttribute('aria-invalid', key ? 'true' : 'false');
    if (key) { err.dataset.key = key; err.textContent = t(key); } else { delete err.dataset.key; err.textContent = ''; }
    return key;
  }
  const validateField = (field) => setError(field, validators[field](inputs[field].value));

  /* ---------- Phone: digits only, handles pasted +91 / 91 / 0 prefixes ---------- */
  const normalizePhone = (raw) => {
    let d = raw.replace(/\D/g, '');
    if (d.length > 10) {
      if (d.startsWith('91')) d = d.slice(2);
      else if (d.startsWith('0')) d = d.slice(1);
    }
    return d.slice(0, 10);
  };
  phoneEl.addEventListener('input', () => {
    const n = normalizePhone(phoneEl.value);
    if (n !== phoneEl.value) phoneEl.value = n;
    if (phoneEl.closest('.field').classList.contains('invalid')) validateField('phone');
  });

  /* ---------- Name / message behaviour ---------- */
  nameEl.addEventListener('blur', () => { nameEl.value = cleanName(nameEl.value); validateField('name'); });
  nameEl.addEventListener('input', () => { if (nameEl.closest('.field').classList.contains('invalid')) validateField('name'); });
  phoneEl.addEventListener('blur', () => validateField('phone'));
  msgEl.addEventListener('blur', () => validateField('message'));
  msgEl.addEventListener('input', () => {
    countEl.textContent = `${msgEl.value.length}/${msgEl.maxLength}`;
    if (msgEl.closest('.field').classList.contains('invalid')) validateField('message');
  });

  /* ---------- Status + loading ---------- */
  function setStatus(key, isError) {
    statusEl.textContent = key ? t(key) : '';
    statusEl.dataset.key = key || '';
    statusEl.classList.toggle('error', Boolean(isError));
  }
  function setLoading(on) {
    sending = on;
    sendBtn.disabled = on;
    sendBtn.classList.toggle('loading', on);
    sendBtn.setAttribute('aria-busy', String(on));
    $('.send-label', sendBtn).textContent = t(on ? 'form.sending' : 'form.send');
    sendBtn.dataset.sending = on ? '1' : '';
  }

  /* ---------- Submit ---------- */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return; // prevent duplicate submissions

    const keys = Object.keys(inputs).map((f) => [f, validateField(f)]);
    const firstBad = keys.find(([, k]) => k);
    if (firstBad) {
      setStatus('form.fix', true);
      sfx('error');
      keys.filter(([, k]) => k).forEach(([f]) => {
        const w = form.querySelector(`[data-field="${f}"]`);
        if (motionOn()) { w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); }
      });
      inputs[firstBad[0]].focus();
      return;
    }
    if (form.elements.botcheck.checked) return; // honeypot filled: silently drop bot submissions

    setStatus('');
    setLoading(true);
    const w3 = CFG.web3forms;
    const payload = {
      access_key: w3.accessKey,
      name: cleanName(nameEl.value),
      phone: '+91 ' + phoneEl.value,
      message: msgEl.value.trim(),
      subject: w3.subject,
      from_name: w3.fromName,
      botcheck: ''
    };

    try {
      const res = await fetch(w3.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      let data = null;
      try { data = await res.json(); } catch (err) { /* non-JSON response */ }
      if (res.ok && data && data.success === true) {
        showSuccess();
      } else {
        setStatus('form.srv', true); // keep entered data so the user can retry
        sfx('error');
      }
    } catch (err) {
      setStatus('form.net', true);
      sfx('error');
    } finally {
      setLoading(false);
    }
  });

  function showSuccess() {
    form.reset();
    ['name', 'phone', 'message'].forEach((f) => setError(f, ''));
    countEl.textContent = `0/${msgEl.maxLength}`;
    setStatus('');
    form.hidden = true;
    success.hidden = false;
    success.focus({ preventScroll: true });
    sfx('success');
  }
  $('#again-btn').addEventListener('click', () => {
    success.hidden = true;
    form.hidden = false;
    nameEl.focus();
  });

  // Keep dynamic text in sync when the language changes.
  onLangChange(() => {
    if (statusEl.dataset.key) statusEl.textContent = t(statusEl.dataset.key);
    $('.send-label', sendBtn).textContent = t(sendBtn.dataset.sending ? 'form.sending' : 'form.send');
  });
})();
