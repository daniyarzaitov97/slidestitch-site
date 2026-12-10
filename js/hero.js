/* hero: колесо восьми главных фишек (приём `wheel`, docs/motion.md). Карточки стоят по большой дуге, низ каждой – на окружности;
   число карточек считается из радиуса и кратно числу сцен. Сцена (js/scenes.js) играет только у карточки на вершине.
   С движением: колесо выезжает снизу, медленно дрейфует (2,2°/с) и докручивается скоростью прокрутки; знак-стежок в H1
   поворачивается на 180° за высоту hero. Без движения – «Сетка» на вершине, у всех карточек ключевой кадр. */
import { SC, ORDER, mount, restCur, makeTl } from './scenes.js?v=7';

export const initHero = ({ motionOn, lenis }) => {
  const hub = document.getElementById('hub'), wheel = document.getElementById('wheel');
  if (!hub) return;
  let cards = [], step = 0, live = null, lastR = 0;
  const css = n => parseFloat(getComputedStyle(wheel).getPropertyValue(n));
  const build = () => {
    cards.forEach(c => c._tl && c._tl.kill());
    /* радиус задан через max() – читаем уже посчитанный: верх ступицы = R + высота карточки + 24 */
    const W = css('--wheel-w'), G = css('--wheel-g'), R = parseFloat(getComputedStyle(hub).top) - css('--wheel-card-h') - 24;
    lastR = R;
    const n = Math.round(2 * Math.PI * R / (W + G) / ORDER.length) * ORDER.length;
    step = 360 / n; live = null;
    hub.replaceChildren();
    cards = Array.from({ length: n }, (_, i) => {
      const k = ORDER[i % ORDER.length];
      const c = document.createElement('figure');
      c.className = 'wheel__card'; c.dataset.k = k; c.style.setProperty('--a', (i * step) + 'deg');
      c.innerHTML = `<div class="wheel__media" aria-hidden="true"></div><p class="ui">${SC[k].name}</p>`;
      c._sc = mount(c.firstElementChild, k);
      hub.append(c);
      return c;
    });
    cards.forEach(c => restCur(c._sc, c.dataset.k));
  };
  function arm() { cards.forEach(c => { c._tl = makeTl(c._sc, c.dataset.k); }); }
  build();
  /* окно сменило ширину – радиус другой, колесо пересобирается */
  const radiusNow = () => parseFloat(getComputedStyle(hub).top) - css('--wheel-card-h') - 24;
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (Math.abs(radiusNow() - lastR) > 1) { build(); if (motionOn) arm(); } }, 200); });
  if (!motionOn) { hub.style.transform = 'rotate(0deg)'; return; }

  const play = c => {
    const tl = c._tl, r = c._sc;
    const again = () => gsap.to(r, { opacity: 0, duration: .25, onComplete: () => { tl.restart(); gsap.to(r, { opacity: 1, duration: .3 }); } });
    tl.eventCallback('onComplete', () => { if (live === c) again(); });
    again();
  };
  const stop = c => {
    if (!c._tl) return;
    c._tl.eventCallback('onComplete', null);
    gsap.killTweensOf(c._sc, 'opacity'); gsap.set(c._sc, { opacity: 1 });
    c._tl.pause().progress(1);
  };
  const focus = angle => {
    const i = ((Math.round(-angle / step) % cards.length) + cards.length) % cards.length, c = cards[i];
    if (c === live) return;
    if (live) stop(live);
    live = c;
    if (c._tl) play(c);
  };
  arm();

  gsap.from(hub, { y: 260, duration: 1.6, ease: 'expo.out', delay: .25 });
  let angle = 0, vel = 0;
  if (lenis) lenis.on('scroll', e => { vel += e.velocity * .012; });
  gsap.ticker.add((t, dt) => {
    const d = dt / 1000;
    vel *= Math.pow(.04, d);
    angle -= (2.2 + vel) * d;
    hub.style.transform = `rotate(${angle}deg)`;
    focus(angle);
  });
  gsap.to('#heroMark', { rotation: 180, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: .5 } });
};
