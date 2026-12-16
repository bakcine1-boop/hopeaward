(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- KST date helpers ---------- */
  const kstNow = () => new Date(Date.now() + 9 * 3600e3); // use UTC getters
  const kstDay = (d) => d.toISOString().slice(0, 10);
  const today = kstDay(kstNow());
  const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

  /* ---------- hero video ---------- */
  const v = $('.hero-video');
  if (v) {
    const portrait = window.matchMedia('(max-aspect-ratio: 4/5)').matches;
    const small = window.matchMedia('(max-width: 900px)').matches;
    v.src = portrait ? v.dataset.srcPt : (small ? v.dataset.srcSm : v.dataset.srcLg);
    v.muted = true;
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  }

  /* chapter label synced to the dissolve loop (7 scenes x 3.8s) */
  const chapters = [
    ['—', '여울을 지나 길이 되다'],
    ['01', '꿈을 향한 도전'],
    ['02', '함께하는 동행'],
    ['03', '함께 키우는 마을'],
    ['04', '생명존중 행복한 출생'],
    ['05', '내일을 여는 청년'],
    ['대상', '탄정(灘程)상'],
  ];
  const SEG = 3.8, bars = $$('.chapter-bars i'), cNo = $('.chapter-no'), cName = $('.chapter-name');
  let cur = -1;
  const tick = () => {
    if (v && v.duration) {
      const t = v.currentTime;
      const idx = Math.min(6, Math.floor((t + 0.6) / SEG) % 7);
      if (idx !== cur) {
        cur = idx;
        cName.style.opacity = 0;
        setTimeout(() => { cNo.textContent = chapters[idx][0]; cName.textContent = chapters[idx][1]; cName.style.opacity = 1; }, 250);
      }
      bars.forEach((b, i) => {
        const s = i * SEG, pr = Math.max(0, Math.min(1, (t - s) / SEG));
        b.style.setProperty('--p', pr.toFixed(3));
      });
    }
    requestAnimationFrame(tick);
  };
  if (bars.length) requestAnimationFrame(tick);

  /* ---------- D-day ---------- */
  const EVENT = '2026-12-29';
  const dd = dayDiff(today, EVENT);
  const ddEl = $('.js-dday');
  if (ddEl) {
    if (dd > 0) ddEl.textContent = 'D-' + dd;
    else if (dd === 0) { ddEl.textContent = 'D-DAY'; ddEl.nextElementSibling.textContent = '오늘 오전 11시'; }
    else { ddEl.parentElement.style.display = 'none'; }
  }

  /* ---------- nomination state ---------- */
  const NOM_END = '2026-12-15';
  const nomLeft = dayDiff(today, NOM_END);
  const st = $('.js-nom-status'), stTxt = $('.js-nom-text'), heroLbl = $('.js-hero-cta-label');
  if (nomLeft < 0) {
    if (st) st.classList.add('closed');
    if (stTxt) stTxt.textContent = '후보 추천 접수가 마감되었습니다';
    const mail = $('.js-mail'); if (mail) mail.style.display = 'none';
    if (heroLbl) heroLbl.textContent = '시상 분야 보기';
    $$('.js-nominate-cta').forEach(a => { a.setAttribute('href', '#awards'); if (a.classList.contains('nav-cta')) a.textContent = '시상 분야'; });
  } else if (stTxt) {
    stTxt.textContent = nomLeft === 0 ? '추천 접수 오늘 마감 · 12월 15일(화)' : `추천 접수 중 · 12월 15일(화) 마감 (D-${nomLeft})`;
    if (heroLbl) heroLbl.textContent = nomLeft === 0 ? '후보 추천 · 오늘 마감' : `후보 추천 · D-${nomLeft}`;
  }

  /* ---------- schedule steps ---------- */
  $$('.step').forEach(s => {
    const a = s.dataset.start, b = s.dataset.end;
    if (today > b) s.classList.add('done');
    else if (today >= a && today <= b) s.classList.add('now');
  });

  /* ---------- nav ---------- */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > window.innerHeight * 0.72);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const btn = $('.menu-btn'), mm = $('#mobile-menu');
  const setMenu = (open) => {
    btn.setAttribute('aria-expanded', open);
    mm.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  $$('a', mm).forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((es) => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('.reveal').forEach((el, i) => {
    const sib = el.parentElement ? [...el.parentElement.children].filter(c => c.classList.contains('reveal')).indexOf(el) : 0;
    el.style.transitionDelay = Math.min(sib, 6) * 80 + 'ms';
    io.observe(el);
  });

  /* ---------- parallax ---------- */
  const px = $$('.parallax');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (px.length && !reduce) {
    const run = () => {
      px.forEach(w => {
        const r = w.getBoundingClientRect();
        const prog = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        w.firstElementChild.style.setProperty('--py', (-8 - prog * 8).toFixed(2) + '%');
      });
      requestAnimationFrame(run);
    };
    requestAnimationFrame(run);
  }
})();
