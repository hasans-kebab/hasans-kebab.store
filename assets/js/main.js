/* Hasans Kebab – Startseite: Intro, wechselnde Gerichte im Kopf, Film, Grill pausieren (Rest in common.js) */
(() => {
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Intro: einmal pro Besuch, Antippen überspringt ---------- */
  const intro = $('.intro');
  const hero = $('.hero');
  const mitIntro = intro && !reduce && !html.classList.contains('intro-seen');
  const start = () => hero.classList.add('ist-bereit');
  if (mitIntro) {
    const t = setTimeout(start, 1550);
    intro.addEventListener('click', () => { clearTimeout(t); intro.classList.add('ist-weg'); start(); });
    intro.addEventListener('animationend', (e) => { if (e.animationName === 'intro-weg') intro.classList.add('ist-weg'); });
  } else {
    requestAnimationFrame(start);
  }

  /* ---------- Gerichte im Kopf durchwechseln ---------- */
  const dishes = $$('.hero__dish', hero);
  const tabs = $$('.hero__tab', hero);
  const pause = $('.hero__pause', hero);
  const farbe = $('meta[name="theme-color"]');
  let i = 0;
  const zeige = (n) => {
    i = (n + dishes.length) % dishes.length;
    dishes.forEach((d, k) => {
      d.classList.toggle('ist-aktiv', k === i);
      d.toggleAttribute('aria-hidden', false);
      if (k !== i) d.setAttribute('aria-hidden', 'true');
    });
    tabs.forEach((t, k) => t.setAttribute('aria-pressed', String(k === i)));
    // Die Farbe des Gerichts färbt Kopfzeile, Bühne und (am Handy) die Browserleiste
    document.body.dataset.welt = tabs[i].dataset.welt;
    farbe.content = getComputedStyle(document.body).getPropertyValue('--w-' + tabs[i].dataset.welt).trim();
  };
  const anhalten = (an) => {
    hero.classList.toggle('pausiert', an);
    pause.setAttribute('aria-label', an ? 'Wechsel fortsetzen' : 'Wechsel anhalten');
  };
  tabs.forEach((t, k) => {
    t.addEventListener('click', () => { zeige(k); anhalten(true); });
    // Der Ladebalken ist die Uhr: ist er voll, kommt das nächste Gericht
    t.addEventListener('animationend', (e) => { if (e.animationName === 'laden' && !reduce) zeige(k + 1); });
  });
  pause.addEventListener('click', () => anhalten(!hero.classList.contains('pausiert')));
  if (!reduce) setTimeout(() => hero.classList.add('laeuft'), mitIntro ? 2200 : 300);

  /* ---------- Suche: öffnet die Speisekarte mit dem Suchwort (nur im Browser, wird nicht übertragen) ---------- */
  const suche = $('#suche');
  const los = () => { const q = suche.value.trim(); location.href = 'speisekarte.html' + (q ? '#suche=' + encodeURIComponent(q) : ''); };
  suche.addEventListener('keydown', (e) => { if (e.key === 'Enter') los(); });
  $('.suche .btn').addEventListener('click', los);

  /* ---------- Nur bewegen, was man sieht ---------- */
  const sieht = (el, fn, rand = '0px') => new IntersectionObserver(([e]) => fn(e.isIntersecting), { rootMargin: rand }).observe(el);
  sieht(hero, (da) => hero.classList.toggle('ausserhalb', !da));
  $$('.spit').forEach((s) => sieht(s, (da) => s.classList.toggle('is-paused', !da), '100px'));

  /* ---------- Pommes fallen in den Döner, sobald er im Bild ist ---------- */
  const pom = $('.pom');
  const pomIO = new IntersectionObserver(([e]) => { if (e.isIntersecting) { pom.classList.add('faellt'); pomIO.disconnect(); } }, { threshold: .45 });
  pomIO.observe($('.pom__bild'));

  /* ---------- Film aus eigenen Fotos (lokal gehostet) ---------- */
  $$('video[data-video]').forEach((v) => {
    const base = v.dataset.video;
    v.parentElement.style.backgroundImage = `url('${base}.jpg')`;
    if (reduce || navigator.connection?.saveData) return;
    let da = false;
    const sync = () => {
      if (da && !document.hidden) {
        if (!v.src) v.src = base + (v.canPlayType('video/mp4; codecs="avc1.640028"') ? '.mp4' : '.webm');
        v.play().catch(() => {});
      } else v.pause();
    };
    sieht(v, (x) => { da = x; sync(); }, '200px');
    document.addEventListener('visibilitychange', sync);
  });
})();
