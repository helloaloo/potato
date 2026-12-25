/**
 * HelloAloo - main behaviour: preferences, i18n, navigation, overlays, sounds, checkout hook.
 * Exposes a tiny API (window.HelloAloo) used by contact.js.
 */
(() => {
  'use strict';

  const CFG = window.HELLOALOO_CONFIG;
  const TR = window.HELLOALOO_TRANSLATIONS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;

  /* ---------------- Preferences ---------------- */
  const STORAGE_KEY = 'helloaloo.preferences.v1';
  const DEFAULTS = { theme: 'light', lang: 'en', text: 'normal', animations: true, sound: false };
  const ALLOWED = { theme: ['light', 'dark', 'system'], lang: ['en', 'hing', 'hi', 'gu'], text: ['normal', 'large'] };

  const loadPrefs = () => {
    const p = { ...DEFAULTS };
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (raw && typeof raw === 'object') {
        for (const k of Object.keys(ALLOWED)) if (ALLOWED[k].includes(raw[k])) p[k] = raw[k];
        if (typeof raw.animations === 'boolean') p.animations = raw.animations;
        if (typeof raw.sound === 'boolean') p.sound = raw.sound;
      }
    } catch (e) { /* storage unavailable or corrupt: use defaults */ }
    return p;
  };
  const savePrefs = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); } catch (e) { /* ignore */ } };
  let prefs = loadPrefs();

  /* ---------------- Translation ---------------- */
  const vars = {
    price: CFG.pricePerKg,
    maxkg: CFG.maxOnlineQuantityKg, km: CFG.deliveryRadiusMetres / 1000,
    tmin: CFG.minDeliveryMinutes, tmax: CFG.maxDeliveryMinutes, email: CFG.email, year: new Date().getFullYear()
  };
  const t = (key) => {
    const s = (TR[prefs.lang] && TR[prefs.lang][key]) ?? TR.en[key] ?? key;
    return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  };
  const langHooks = [];

  const applyLang = () => {
    root.lang = prefs.lang === 'hing' ? 'hi-Latn' : prefs.lang;
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $$('[data-i18n-label]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nLabel)); });
    $$('[data-i18n-alt]').forEach((el) => { el.alt = t(el.dataset.i18nAlt); });
    $$('[data-var]').forEach((el) => { el.textContent = vars[el.dataset.var]; });
    $$('.err[data-key]').forEach((el) => { el.textContent = t(el.dataset.key); });
    updateSwitchStates();
    if (activePolicy) renderPolicy(activePolicy);
    langHooks.forEach((fn) => fn());
    requestAnimationFrame(movePill);
  };

  /* ---------------- Theme, text size, motion ---------------- */
  const darkMQ = matchMedia('(prefers-color-scheme: dark)');
  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const motionOn = () => prefs.animations && !reduceMQ.matches;

  const applyTheme = () => {
    const dark = prefs.theme === 'dark' || (prefs.theme === 'system' && darkMQ.matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#1B201C' : '#FFFBF2';
  };
  const applyText = () => { root.dataset.text = prefs.text; };
  const applyMotion = () => { root.dataset.motion = motionOn() ? 'on' : 'off'; setMascotMotion(); };
  darkMQ.addEventListener('change', applyTheme);
  reduceMQ.addEventListener('change', applyMotion);

  /* Static mascot fallback: freeze the first frame of the animated WebP at runtime (no extra file). */
  const stills = new WeakMap();
  const captureStill = (img) => {
    if (stills.has(img) || !img.naturalWidth) return;
    try {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0);
      stills.set(img, { live: img.currentSrc || img.src, still: c.toDataURL('image/png') });
    } catch (e) { /* canvas unavailable: keep animated image */ }
  };
  function setMascotMotion() {
    $$('img.mascot').forEach((img) => {
      const go = () => {
        captureStill(img);
        const s = stills.get(img);
        if (!s) return;
        const want = motionOn() ? s.live : s.still;
        if (img.src !== want) img.src = want;
      };
      if (img.complete) go(); else img.addEventListener('load', go, { once: true });
    });
  }
  // Capture frames as early as possible so a still exists even if motion is switched off later.
  $$('img.mascot').forEach((img) => {
    const cap = () => captureStill(img);
    if (img.complete) cap(); else img.addEventListener('load', cap, { once: true });
  });

  /* ---------------- Sound effects (Web Audio, only after a user action) ---------------- */
  let audioCtx = null;
  const NOTES = {
    product:[[420,.055],[840,.09]], switch:[[900,.042]], change:[[554,.052],[740,.075]], tap: [[660, .05]], open: [[523, .07], [784, .09]], close: [[784, .06], [523, .08]],
    success: [[659,.11],[988,.21]], error: [[240, .14]]
  };
  const sfx = (kind) => {
    if (!prefs.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      let at = audioCtx.currentTime;
      (NOTES[kind] || NOTES.tap).forEach(([freq, dur]) => {
        const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(freq,at);
        o.frequency.exponentialRampToValueAtTime(freq*(kind==='product'?1.28:.94),at+dur);
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(0.035, at + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(at); o.stop(at + dur + 0.02);
        at += dur * 0.8;
      });
    } catch (e) { /* audio unsupported */ }
  };
  document.addEventListener('click', (e) => { if (e.target.closest('a[href],#to-top')) sfx('tap'); });

  /* ---------------- Overlay manager (menu, settings, sheet, policy modal) ---------------- */
  const backdrop = $('#backdrop');
  let activeOverlay = null; let lastFocus = null; 
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), textarea, [tabindex]:not([tabindex="-1"])';

  const openOverlay = (el, trigger) => {
    if (activeOverlay === el) return;
    if (activeOverlay) closeOverlay(true);
    clearTimeout(el.hideTimer);
    activeOverlay = el;
    lastFocus = trigger || document.activeElement;
    el.hidden = false;
    backdrop.style.zIndex = el.dataset.z || '';
    el.setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
    // Force a reflow so the transition runs from the closed state.
    void el.offsetWidth;
    el.classList.add('open');
    backdrop.classList.add('show');
    if (el.id === 'mobile-menu') $('#menu-btn').setAttribute('aria-expanded', 'true');
    if (el.id !== 'mobile-menu') sfx(el.id==='sheet'?'product':'open');
    const first = $(FOCUSABLE, el);
    setTimeout(() => first && first.focus({ preventScroll: true }), 60);
  };

  const closeOverlay = (immediate = false, restoreFocus = true) => {
    const el = activeOverlay;
    if (!el) return;
    activeOverlay = null;
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    backdrop.classList.remove('show');
    document.body.classList.remove('locked');
    if (el.id === 'mobile-menu') $('#menu-btn').setAttribute('aria-expanded', 'false');
    else sfx('close');
    const done = () => { el.hidden = true; };
    if (immediate || !motionOn()) done(); else el.hideTimer = setTimeout(done, 420);
    if (restoreFocus && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  };

  backdrop.addEventListener('click', () => closeOverlay());
  document.addEventListener('keydown', (e) => {
    if (!activeOverlay) return;
    if (e.key === 'Escape') { e.preventDefault(); closeOverlay(); return; }
    if (e.key === 'Tab' && activeOverlay.id !== 'mobile-menu') {
      const items = $$(FOCUSABLE, activeOverlay).filter((n) => n.offsetParent !== null);
      if (!items.length) return;
      const first = items[0]; const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $$('[data-close]').forEach((b) => b.addEventListener('click', () => closeOverlay()));
  // Clicking outside the open mobile menu (on the header or page) closes it.
  document.addEventListener('click', (e) => {
    if (activeOverlay && activeOverlay.id === 'mobile-menu' && !e.target.closest('#mobile-menu, #menu-btn')) closeOverlay();
  });

  /* ---------------- Navigation ---------------- */
  const header = $('#site-header');
  const sections = ['potato', 'about-us', 'contact-us', 'help'].map((id) => document.getElementById(id)).filter(Boolean);
  const navLinks = $$('.nav-link');
  const menuLinks = $$('.menu-link');
  let currentId = 'potato';

  function movePill() {
    const pill = $('.nav-pill');
    const a = $('.nav-link.active');
    if (!pill) return;
    if (!a || !a.offsetWidth) { pill.style.opacity = 0; return; }
    pill.style.opacity = 1;
    pill.style.width = a.offsetWidth + 'px';
    pill.style.transform = `translateX(${a.offsetLeft}px)`;
  }
  const isCheckout=!!document.body.dataset.product;
  let activePolicy=null;
  let goTo;
  function homeNav(){
  const setActive = (id) => {
    currentId = id;
    [...navLinks, ...menuLinks].forEach((a) => {
      const on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    movePill();
  };
  const spy = () => {
    const probe = header.offsetHeight + window.innerHeight * 0.25;
    let id = sections[0].id;
    sections.forEach((s) => { if (s.getBoundingClientRect().top <= probe) id = s.id; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) id = sections[sections.length - 1].id;
    if (id !== currentId) setActive(id);
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      header.classList.toggle('scrolled', window.scrollY > 8);
      $('#to-top').classList.toggle('show', window.scrollY > 600);
      spy();
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { movePill(); onScroll(); });
  window.addEventListener('hashchange', onScroll);

  goTo = (hash) => {
    const target = document.getElementById(hash.replace('#', ''));
    if (!target) return;
    if (location.hash !== hash) location.hash = hash; // native scroll + history entry
    else target.scrollIntoView({ behavior: motionOn() ? 'smooth' : 'auto' });
  };

  // Mobile menu links: close first (releases the scroll lock), then navigate.
  menuLinks.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const hash = a.getAttribute('href');
    closeOverlay(true, false);
    requestAnimationFrame(() => goTo(hash));
  }));
  $('#menu-btn').addEventListener('click', () => {
    if (activeOverlay && activeOverlay.id === 'mobile-menu') closeOverlay(); else openOverlay($('#mobile-menu'), $('#menu-btn'));
  });
  $('#to-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: motionOn() ? 'smooth' : 'auto' }));
  window.addEventListener('load', () => { if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); } });

  /* ---------------- Scroll reveal ---------------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach((el) => io.observe(el));
  } else {
    $$('.reveal').forEach((el) => el.classList.add('in'));
  }

  setActive('potato');
  onScroll();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(movePill);
  }
  if(!isCheckout)homeNav();
  /* ---------------- Settings drawer ---------------- */
  const syncSettingsUI = () => {
    $$('.seg').forEach((g) => {
      const key = g.dataset.pref;
      $$('input', g).forEach((r) => { r.checked = r.value === prefs[key]; });
    });
    $$('[data-switch]').forEach((s) => s.setAttribute('aria-checked', String(prefs[s.dataset.switch])));
    updateSwitchStates();
  };
  function updateSwitchStates() {
    $$('[data-state-for]').forEach((el) => { el.textContent = t(prefs[el.dataset.stateFor] ? 'set.on' : 'set.off'); });
  }

  const brief = (cls, ms) => { if (!motionOn()) return; root.classList.add(cls); setTimeout(() => root.classList.remove(cls), ms); };

  const changePref = (key, value) => {
    prefs[key] = value;
    sfx(key==='lang'||key==='theme'?'change':'switch');
    savePrefs();
    if (key === 'theme') { brief('theme-anim', 450); applyTheme(); }
    else if (key === 'text') { applyText(); requestAnimationFrame(movePill); }
    else if (key === 'animations') { applyMotion(); }
    else if (key === 'lang') {
      if (motionOn()) { document.body.classList.add('swap'); setTimeout(() => { applyLang(); document.body.classList.remove('swap'); }, 180); }
      else applyLang();
    }
    syncSettingsUI();
  };

  $$('.seg').forEach((g) => g.addEventListener('change', (e) => { if (e.target.matches('input[type="radio"]')) changePref(g.dataset.pref, e.target.value); }));
  $$('[data-switch]').forEach((s) => s.addEventListener('click', () => changePref(s.dataset.switch, !prefs[s.dataset.switch])));
  $('#reset-prefs').addEventListener('click', () => {
    const langChanged = prefs.lang !== DEFAULTS.lang;
    prefs = { ...DEFAULTS };
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
    brief('theme-anim', 450);
    applyTheme(); applyText(); applyMotion();
    if (langChanged) applyLang();
    syncSettingsUI();
  });
  $('#settings-btn').addEventListener('click', (e) => openOverlay($('#settings'), e.currentTarget));

  /* ---------------- Policies ---------------- */
  if(isCheckout){
    window.HelloAloo = {t,sfx,motionOn,onLangChange:fn=>langHooks.push(fn)};
    applyTheme(); applyText(); applyMotion(); applyLang(); syncSettingsUI();
    return;
  }
  function renderPolicy(key) {
    $('#policy-title').textContent = t('pol.' + key);
    const body = $('#policy-body');
    body.textContent = '';
    for (let i = 1; TR.en['pol.' + key + '.p' + i]; i++) {
      const p = document.createElement('p');
      p.textContent = t('pol.' + key + '.p' + i);
      body.appendChild(p);
    }
    const note = document.createElement('p');
    note.className = 'draft';
    note.textContent = t('pol.draft');
    body.appendChild(note);
  }
  $$('[data-policy]').forEach((b) => b.addEventListener('click', (e) => {
    activePolicy = b.dataset.policy;
    renderPolicy(activePolicy);
    openOverlay($('#policy-modal'), e.currentTarget);
  }));

  /* ---------------- Order Now / checkout hook ---------------- */
  let closedTimer;
  function closedNotice(){
    let card=$('#closedNotice');
    if(!card){
      card=document.createElement('dialog');card.id='closedNotice';card.setAttribute('aria-label','Ordering closed');
      const style=document.createElement('style');
      style.textContent='#closedNotice{position:fixed;inset:0;margin:auto;text-align:center;border:0;background:#fffaf2;color:#ad1423;max-width:min(90vw,390px);padding:28px 24px;font:inherit;font-weight:800;font-size:1.3rem;border-radius:25px;box-shadow:0 16px 80px #0003}#closedNotice::backdrop{background:#14271e77;backdrop-filter:blur(10px)}#closedNotice small{display:block;font-size:1rem;margin-top:8px}';
      document.head.append(style);document.body.append(card);
    }
    card.textContent={en:'Ordering closed',hing:'Abhi ordering band hai',hi:'अभी ऑर्डर बंद हैं',gu:'હાલ ઓર્ડર બંધ છે'}[prefs.lang];
    const hours=document.createElement('small');hours.textContent='Regular hours · 11:00 AM – 9:00 PM IST';card.append(hours);
    if(!card.open)card.showModal();
    clearTimeout(closedTimer);closedTimer=setTimeout(()=>card.close(),3000);
  }
  let checkingOrder=false, shopMode=null, pendingMode=null;
  function readMode(){
    if(pendingMode)return pendingMode;
    pendingMode=fetch(CFG.ordersUrl,{method:'POST',body:JSON.stringify({action:'capabilities'}),credentials:'omit',signal:AbortSignal.timeout(11000)})
      .then(r=>r.json()).then(r=>{
       if(r.ok&&typeof r.ordering?.open==='boolean')shopMode={open:r.ordering.open,expires:Date.now()+Math.min(10000,r.ordering.next-r.serverTime)};
       return r;
      }).finally(()=>{pendingMode=null});
    return pendingMode;
  }
  async function startCheckout(id, trigger) {
    let available;
    if(window.DemoStore?.inHours&&!DemoStore.local){
      if(checkingOrder)return;
      if(!shopMode||shopMode.expires<=Date.now()){
        checkingOrder=true;
        trigger?.setAttribute('aria-busy','true');
        try{await readMode()}catch{}finally{checkingOrder=false;trigger?.removeAttribute('aria-busy')}
      }
      available=shopMode&&shopMode.expires>Date.now()?shopMode.open:DemoStore.inHours();
      if(!available)return closedNotice();
    }
    if(location.protocol==='file:'){alert('Open site/index.html with Live Server on localhost or 127.0.0.1 to place an order.');return;}
    const item = CFG.products[id];
    if (!item) return;
    if (window.DemoStore?.enabled && DemoStore.begin(id,available)) {
      location.assign(item.checkoutUrl);
      return;
    }
    $('#sheet-title').dataset.i18n = 'sheet.' + id;
    $('#sheet-title').textContent = t('sheet.' + id);
    $('#sheet-prod').src = item.image;
    openOverlay($('#sheet'), trigger);
  }
  // Warm the status request during product browsing without changing the ordering gate.
  function warmHours(){
    if(window.DemoStore?.inHours&&!DemoStore.local&&!document.hidden&&(!shopMode||shopMode.expires<=Date.now()))readMode().catch(()=>{});
  }
  window.addEventListener('pageshow',e=>{if(e.persisted)warmHours()});
  document.addEventListener('visibilitychange',warmHours);
  $$('[data-action="order"]').forEach(b=>{
    b.addEventListener('pointerenter',warmHours);
    b.addEventListener('focus',warmHours);
  });
  window.startCheckout = startCheckout;
  $$('[data-action="order"]').forEach((b) => b.addEventListener('click', (e) => startCheckout(e.currentTarget.dataset.product, e.currentTarget)));
  $('[data-action="sheet-contact"]').addEventListener('click', () => {
    closeOverlay(false, false);
    setTimeout(() => goTo('#contact-us'), motionOn() ? 120 : 0);
  });

  /* ---------------- Config-driven links ---------------- */
  const mail = $('#email-link'); if (mail) { mail.href = 'mailto:' + CFG.email; mail.textContent = CFG.email; }
  $$('.email-text').forEach((a) => { a.href = 'mailto:' + CFG.email; a.textContent = CFG.email; });
  const PR = window.HelloAlooPricing;
  const renderFees = () => {
    const row = (q, f) => `<tr><td>${q} ${typeof q==='number'?t('kg'):''}</td><td class="${f ? '' : 'free'}">${f ? '\u20B9' + f : t('free')}</td></tr>`;
    $('.fees tbody').innerHTML = Object.keys(CFG.delivery.charges).map(Number).sort((a, b) => a - b).map((g) => row(g / 1000, PR.getDeliveryCharge(g))).join('') + row(t('above5'), 0);
    $('#deal').hidden = !Object.keys(CFG.products).every((id) => ['online', 'cod'].every((m) => PR.calculateOrderTotal(id, 1000, m) === PR.calculateOrderTotal(id, 1500, m)));
  };
  if(document.createElement){
    const promo=document.createElement('button');
    promo.type='button';promo.className='haPromo';
    $('.picks').before(promo);
    const style=document.createElement('style');
    style.textContent='.haPromo{width:100%;box-sizing:border-box;display:flex;align-items:center;text-align:left;gap:clamp(12px,3vw,30px);padding:clamp(14px,3vw,26px);margin-bottom:22px;background:linear-gradient(113deg,#094733,#12734d);color:#fff;border:0;border-radius:24px;cursor:pointer;font:inherit;box-shadow:0 12px 32px #0d40221c}.haPromo img{width:clamp(54px,11vw,92px);filter:drop-shadow(0 5px 7px #031b1266);transition:transform .3s}.haPromo:hover img{transform:rotate(-7deg) scale(1.08)}.haPromo b,.haPromo small{display:block}.haPromo b{color:#ffdc80;font-size:clamp(1.04rem,3vw,1.45rem);line-height:1.32}.haPromo small{line-height:1.45;margin-top:5px;color:white}.haPromo span{flex:1;min-width:0}.haPromo svg{width:24px;flex:none}@media(prefers-reduced-motion:reduce){.haPromo:hover img{transform:none}}';
    document.head.append(style);
    const campaign=()=>{
      const [head,copy]={
       en:['Family pick · 2.5 kg for ₹50','Free delivery on all three varieties at this weight. See delivery charges.'],
       hing:['Family pack · 2.5 kg sirf ₹50','Is weight par teeno varieties ki delivery free. Charges dekho.'],
       hi:['फ़ैमिली पैक · 2.5 किलो ₹50 में','इस वजन पर तीनों किस्मों की डिलीवरी मुफ़्त। शुल्क देखें।'],
       gu:['ફેમિલી પૅક · 2.5 કિલો ₹50માં','આ વજન પર ત્રણેય જાતની ડિલિવરી મફત. ચાર્જ જુઓ.']
      }[prefs.lang];
      promo.innerHTML='<img src="assets/images/baby-aloo.webp" alt=""><span><b>'+head+'</b><small>'+copy+'</small><small>11 AM – 9 PM IST · Shahpur · 1 km</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12H21M14 5L21 12L14 19" stroke="currentColor" fill="none" stroke-width="2"/></svg>';
      promo.hidden=!Object.keys(CFG.products).every(id=>PR.calculateOrderTotal(id,2500,'cod')===50&&PR.getDeliveryCharge(2500)===0);
      promo.style.display=promo.hidden?'none':'flex';
    };
    campaign();langHooks.push(campaign);promo.onclick=()=>openOverlay($('#fees-modal'),promo);
  }
  langHooks.push(renderFees);
  $('#fees-open').addEventListener('click', (e) => openOverlay($('#fees-modal'), e.currentTarget));

  $$('[data-fees]').forEach(b=>b.onclick=()=>openOverlay($('#fees-modal'),b));
  // Don't advertise UPI until the merchant has enabled it.
  if(typeof location!=='undefined' && location.protocol==='https:' && location.href){
    readMode().then(r=>{
      if(r.ok&&r.upi===true){
       const updatePay=()=>{const tag=document.querySelector('[data-i18n="price.pay"]');if(tag)tag.textContent=t('price.pay')+' · UPI'};
       langHooks.push(updatePay);updatePay();
      }
     }).catch(()=>{});
  }
  const url=typeof location!=="undefined" && location.protocol==="https:" && location.href ? new URL("./",location.href).href : CFG.siteUrl;
  const message=()=> 'HelloAloo • '+t('hero.h1a')+' '+t('hero.h1b')+'\n'+t('pitch')+'\n'+url;
  $('#share-open').onclick=e=>{
    $('#wa').href='https://wa.me/?text='+encodeURIComponent(message());
    $('#native').hidden=!navigator.share;
    $('#manual').hidden=true;
    $('#copied').textContent='';
    openOverlay($('#share'),e.currentTarget);
  };
  function manual(value){
    $('#copied').textContent=t('manual');
    const area=$('#manual');
    area.hidden=false;
    area.value=value;
    area.select();
  }
  $('#native').onclick=async()=>{
    try {await navigator.share({title:'HelloAloo',text:t('pitch'),url});}
    catch(e){if(e.name!=='AbortError')manual(message());}
  };
  async function copy(value){
    try{
      await navigator.clipboard.writeText(value);
      $('#manual').hidden=true;
      $('#copied').textContent=t('copied');
      sfx('success');
    }catch{manual(value);}
  }
  $('#copylink').onclick=()=>copy(url);
  $('#copymsg').onclick=()=>copy(message());
  /* ---------------- Public API for contact.js ---------------- */
  window.HelloAloo = { t, sfx, motionOn, onLangChange: (fn) => langHooks.push(fn) };

  /* ---------------- Init ---------------- */
  applyTheme(); applyText(); applyMotion(); applyLang(); syncSettingsUI();
})();
