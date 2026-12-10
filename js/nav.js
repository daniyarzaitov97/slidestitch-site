/* Шапка: полоса меню раскрывается в панель (Esc и ссылка закрывают; ?menu=open – для съёмки), над секцией
   с data-surface="dark" полоса светлеет (приём `bar-tone`, docs/motion.md). */
export const initNav = () => {
  const bar = document.getElementById('bar'), btn = document.getElementById('menuBtn'), panel = document.getElementById('menuPanel');
  if (!bar) return;
  const set = open => { bar.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open); panel.inert = !open; };
  panel.inert = true;
  btn.addEventListener('click', () => set(!bar.classList.contains('is-open')));
  panel.querySelectorAll('a').forEach(a => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  if (new URLSearchParams(location.search).get('menu') === 'open') set(true);
  const darks = [...document.querySelectorAll('[data-surface="dark"]')];
  const tone = () => {
    const y = bar.getBoundingClientRect().top + bar.offsetHeight / 2;
    bar.classList.toggle('is-light', darks.some(d => { const r = d.getBoundingClientRect(); return r.top <= y && r.bottom > y; }));
  };
  addEventListener('scroll', tone, { passive: true });
  addEventListener('resize', tone);
  tone();
};
