/* tab: маленькое промо играет, пока видно; нажатие – то же промо крупно в <dialog> с той же секунды (Esc и фон закрывают).
   С движением: слова «Одна» и «вкладка» выходят из-за видео по прокрутке (приём `words`), маркеры рамки выделения
   появляются по одному. Без движения видео стоит на постере, всё видно. */
export const initTab = ({ motionOn }) => {
  const btn = document.getElementById('tabVideo'), player = document.getElementById('player');
  if (!btn || !player) return;
  const tv = btn.querySelector('video'), pv = player.querySelector('video');
  const lazy = v => { if (v.dataset.src) { v.src = v.dataset.src; v.removeAttribute('data-src'); } };
  let inView = false;
  btn.addEventListener('click', () => {
    lazy(pv); tv.pause();
    if (tv.currentTime) pv.currentTime = tv.currentTime;
    player.showModal(); pv.play().catch(() => {});
  });
  document.getElementById('playerX').addEventListener('click', () => player.close());
  player.addEventListener('click', e => { if (e.target === player) player.close(); });
  player.addEventListener('close', () => { pv.pause(); if (motionOn && inView) tv.play().catch(() => {}); });
  if (!motionOn) return;

  ScrollTrigger.create({ trigger: btn, start: 'top bottom', end: 'bottom top',
    onToggle: s => { inView = s.isActive; if (inView) { lazy(tv); if (!player.open) tv.play().catch(() => {}); } else tv.pause(); } });
  const words = gsap.utils.toArray('#tab .tab__word');
  if (words.length) gsap.fromTo(words, { x: i => i ? -120 : 120, opacity: 0 }, { x: 0, opacity: 1, ease: 'none',
    scrollTrigger: { trigger: btn, start: 'top 92%', end: 'top 50%', scrub: .5 } });
  gsap.from('#tab .sel-frame i', { scale: 0, duration: .4, ease: getComputedStyle(document.documentElement).getPropertyValue('--gsap-pop').trim(),
    stagger: .06, delay: .5, scrollTrigger: { trigger: btn, start: 'top 85%', once: true } });
};
