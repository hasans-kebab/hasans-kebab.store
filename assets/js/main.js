/* Hasans Kebab – Startseite: Intro, Hintergrund-Video, Grill pausieren (Navigation, Status & Co. in common.js) */
(() => {
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Intro: einmal pro Besuch, danach kommt der Hero-Text rein ---------- */
  const skipIntro = reduce || html.classList.contains('intro-seen');
  setTimeout(() => html.classList.add('is-ready-page'), skipIntro ? 60 : 1700);

  /* ---------- Hintergrund-Video (eigene Fotos, lokal gehostet) ---------- */
  $$('video[data-video]').forEach((v) => {
    const base = v.dataset.video + (matchMedia('(max-aspect-ratio: 1/1)').matches ? '-hoch' : '-quer');
    v.poster = base + '.jpg';
    if (v.parentElement) v.parentElement.style.backgroundImage = `url('${base}.jpg')`;
    const saveData = navigator.connection && navigator.connection.saveData;
    if (reduce || saveData) return;
    v.src = base + (v.canPlayType('video/mp4; codecs="avc1.640028"') ? '.mp4' : '.webm');
    v.addEventListener('playing', () => v.classList.add('is-ready'), { once: true });
    let visible = false;
    const sync = () => (visible && !document.hidden ? v.play().catch(() => {}) : v.pause());
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(v);
    document.addEventListener('visibilitychange', sync);
  });

  /* ---------- Grill außerhalb des Bildschirms pausieren ---------- */
  const spits = $$('.spit');
  if (spits.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle('is-paused', !e.isIntersecting));
    }, { rootMargin: '100px 0px' });
    spits.forEach((s) => { s.classList.add('is-paused'); io.observe(s); });
  }

  /* ---------- Laufband nur bewegen, wenn sichtbar ---------- */
  const ticker = document.querySelector('.ticker__track');
  if (ticker) {
    new IntersectionObserver(([e]) => { ticker.style.animationPlayState = e.isIntersecting ? 'running' : 'paused'; }).observe(ticker);
  }
})();
