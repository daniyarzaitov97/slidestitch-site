/* buy: переключатель Windows / Mac – вкладки (role="tab"), стрелки влево-вправо, как у tablist. Без движения работает так же.
   Иллюстрация Mac «в работе» – приём `wip` (docs/motion.md): разметка = кадр без движения, с движением цикл играет,
   только пока открыта вкладка Mac и иллюстрация в кадре. */
const tok = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

const wip = () => {
  const r = document.getElementById('byWip');
  if (!r) return null;
  const q = s => r.querySelector(s);
  const b = q('.wip__b'), m = q('.wip__m'), lab = q('.wip__lab'), seam = q('.wip__seam'), cur = q('.wip__cur'), sel = q('.wip__b .sel');
  const E = tok('--gsap-inout'), POP = tok('--gsap-pop');
  /* старт: фигура в правом верхнем углу, курсор на ней; финал = кадр из разметки (фигура на месте, замер, стежок 60 %) */
  return gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1 })
    .set(b, { left: '66%', top: '8%', autoAlpha: 1 }).set(sel, { autoAlpha: 1 })
    .set(cur, { left: '80%', top: '22%', autoAlpha: 1 })
    .set(m, { scaleX: 0 }).set(lab, { scale: 0 }).set(seam, { width: '0%' })
    .to([b], { left: '58%', top: '40%', duration: 1.2, ease: E }, .4)
    .to(cur, { left: '72%', top: '54%', duration: 1.2, ease: E }, .4)
    .to(m, { scaleX: 1, duration: .3, ease: 'none' }, 1.75)
    .to(lab, { scale: 1, duration: .35, ease: POP }, 1.9)
    .to(cur, { left: '8%', top: '86%', duration: .9, ease: E }, 2.4)
    .to(seam, { width: '60%', duration: 1.8, ease: 'none' }, 3.3)
    .to(cur, { left: '68%', duration: 1.8, ease: 'none' }, 3.3)
    .to({}, { duration: 1 })
    .to([m, lab, seam, cur], { autoAlpha: 0, duration: .3 })
    .to(b, { autoAlpha: 0, duration: .3 }, '<')
    .set([m, lab, seam], { autoAlpha: 1 });
};

export const initBuy = ({ motionOn } = {}) => {
  const tabs = [...document.querySelectorAll('#buy [role="tab"]')];
  if (!tabs.length) return;
  const tl = motionOn ? wip() : null;
  let inView = false;
  const mac = document.getElementById('byMac');
  const sync = () => { if (!tl) return; (inView && mac.classList.contains('is-on')) ? tl.play() : tl.pause(); };
  const set = t => { tabs.forEach(x => {
    const on = x === t;
    x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
    document.getElementById(x.getAttribute('aria-controls')).classList.toggle('is-on', on);
  }); sync(); };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => set(t));
    t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
      e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; set(n); n.focus(); });
  });
  if (tl) ScrollTrigger.create({ trigger: '#byWip', start: 'top bottom', end: 'bottom top', onToggle: st => { inView = st.isActive; sync(); } });
};
