/* features: нарисованная лента SlideStitch (иконки – assets/img/ribbon, подписи и подсказки – из кода надстройки).
   Наведение, фокус или нажатие на кнопку – описание слева; у главных кнопок – и сцена на слайде, меню кнопки справа.
   С движением лента сама проходит по главному (приём `tour`): курсор едет к кнопке следующей фишки, жмёт её, слайд проигрывает
   сцену; идёт, только пока окно в кадре. Без движения – сцена «Сетка», ключевой кадр, наведение всё так же работает. */
import { SC, ORDER, mount, restCur, makeTl } from './scenes.js?v=6';

const tok = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
/* предлоги и короткие слова не висят в конце строки подсказки */
const nb = s => s.replace(/(^|[\s(«])([а-яёА-ЯЁ]{1,2}|без|для|при|под|над|про)\s/g, '$1$2\u00A0').replace(/(^|[\s(«])([а-яёА-ЯЁ]{1,2}|без|для|при|под|над|про)\s/g, '$1$2\u00A0').replace(/ – /g, '\u00A0– ');

export const initFeatures = ({ motionOn }) => {
  const hasGsap = typeof gsap !== 'undefined';
  const E = tok('--gsap-inout'), OUT = tok('--gsap-out');
  if (!document.getElementById('win')) return;
  /* ---- 3. features: нарисованная лента SlideStitch. Сама проходит по главному (курсор жмёт кнопку – слайд показывает),
     наведение или нажатие на любую кнопку показывает подсказку, а у главных кнопок – и сцену на слайде ---- */
  const win = document.getElementById('win'), rb = document.getElementById('rb'), tip = document.getElementById('rbTip');
  const slide = document.getElementById('stageSlide'), stName = document.getElementById('stageName'), prog = document.getElementById('stageProg');
  const rbCur = document.getElementById('rbCur');
  const rbBtns = [...rb.querySelectorAll('.rb-b')];
  const mainBtn = k => rb.querySelector(`.rb-b[data-f="${k}"][data-main]`);
  const narrow = matchMedia('(max-width: 768px)'), canHover = matchMedia('(hover: hover)');
  let fk = null, ftl = null, progTw = null, touring = motionOn, inView = false, resumeT = 0, tourTw = null;
  /* имя кнопки остаётся доступным, когда подпись спрятана (узкое окно) */
  rbBtns.forEach(b => { if (!b.hasAttribute('aria-label')) b.setAttribute('aria-label', b.dataset.name || b.textContent.trim()); });
  /* лента влезает в окно, как у Office: столбики по порядку data-fit теряют подписи; на телефоне лента прокручивается, как настоящая */
  const fitCols = [...rb.querySelectorAll('[data-fit]')].sort((a, b) => a.dataset.fit - b.dataset.fit);
  const fitRb = () => {
    fitCols.forEach(c => c.classList.remove('is-ico'));
    if (narrow.matches) return;
    for (const c of fitCols) { if (rb.scrollWidth <= rb.clientWidth) break; c.classList.add('is-ico'); }
  };
  /* панель справа от слайда, как панель задач PowerPoint: иконка и имя кнопки, что она делает */
  const tipName = tip.querySelector('b'), tipText = tip.querySelector('.pane__text'), tipIco = tip.querySelector('img');
  const showTip = (b, animate) => {
    rbBtns.forEach(x => x.classList.toggle('is-tip', x === b));
    tipName.textContent = b.dataset.name || b.textContent.trim();
    tipText.textContent = nb(b.dataset.tip);
    const img = b.querySelector('img');
    tipIco.hidden = !img; if (img) tipIco.src = img.getAttribute('src');
    if (animate && hasGsap) gsap.fromTo(tip, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .35, ease: OUT, overwrite: true });
  };
  const scrollTo = (b, animate) => { if (rb.scrollWidth > rb.clientWidth) rb.scrollTo({ left: b.offsetLeft - 24, behavior: animate ? 'smooth' : 'auto' }); };
  /* сцена на слайде */
  const setScene = k => {
    if (k === fk) return false;
    fk = k;
    rbBtns.forEach(b => b.classList.toggle('is-on', b.dataset.f === k));
    stName.innerHTML = SC[k].name;
    if (ftl) ftl.kill();
    const r = mount(slide, k); restCur(r, k);
    ftl = motionOn ? makeTl(r, k) : null;
    /* меню фишки (стили, «Изменение») – не на слайде, а справа от него; таймлайн уже держит ссылки на его элементы */
    const fm = document.getElementById('ftMenu'), pan = r.querySelector('.p-pan');
    fm.replaceChildren();
    if (pan) { ['right', 'top', 'width', 'height'].forEach(x => pan.style.removeProperty(x)); fm.append(pan); }
    /* меню ушло со слайда – плашки «Стилей» занимают его место */
    const row = r.querySelector('.p-row'); if (row) row.style.width = '86%';
    return true;
  };
  const playScene = () => {
    if (!ftl) return;
    ftl.eventCallback('onComplete', () => { if (touring) tourNext(); else gsap.delayedCall(.8, () => { if (!touring && ftl) playScene(); }); });
    ftl.restart(); if (!inView) ftl.pause();
    if (progTw) progTw.kill();
    progTw = gsap.fromTo(prog, { scaleX: 0 }, { scaleX: 1, duration: ftl.duration(), ease: 'none' }); if (!inView) progTw.pause();
  };
  /* тур: курсор едет к главной кнопке следующей фишки, жмёт её – слайд показывает фишку */
  const tourNext = () => {
    const k = ORDER[(ORDER.indexOf(fk) + 1) % ORDER.length], b = mainBtn(k);
    scrollTo(b, true);
    const go = () => {
      const w = win.getBoundingClientRect(), br = b.getBoundingClientRect();
      tourTw = gsap.timeline()
        .to(rbCur, { opacity: 1, duration: .2 })
        .to(rbCur, { x: br.left - w.left + br.width * .55, y: br.top - w.top + Math.min(br.height * .6, 40), duration: .9, ease: E }, '<')
        .to(rbCur, { scale: .82, duration: .08, yoyo: true, repeat: 1 })
        .add(() => { showTip(b, true); setScene(k); playScene(); });
    };
    narrow.matches || rb.scrollWidth > rb.clientWidth ? gsap.delayedCall(.45, go) : go();
  };
  /* пользователь сам: тур стоит, курсор тура прячется */
  const takeOver = b => {
    touring = false; clearTimeout(resumeT);
    if (tourTw) tourTw.kill();
    if (hasGsap) gsap.to(rbCur, { opacity: 0, duration: .2 });
    showTip(b, motionOn);
    if (b.dataset.f && setScene(b.dataset.f)) playScene();
  };
  const resume = delay => {
    clearTimeout(resumeT);
    if (!motionOn) return;
    resumeT = setTimeout(() => { touring = true; showTip(mainBtn(fk), true); }, delay);  /* следующая фишка – когда текущая сцена доиграет */
  };
  rbBtns.forEach(b => {
    b.addEventListener('mouseenter', () => { if (canHover.matches) takeOver(b); });
    b.addEventListener('focus', () => takeOver(b));
    b.addEventListener('click', () => { takeOver(b); if (!canHover.matches) resume(12000); });
  });
  rb.addEventListener('mouseleave', () => { if (canHover.matches) resume(2500); });
  /* чип в hero: прокрутка к ленте (якорь) и сразу его фишка на слайде; тур вернётся сам */
  document.querySelectorAll('.hero__tools [data-go]').forEach(a => a.addEventListener('click', () => { const b = mainBtn(a.dataset.go); if (!b) return; takeOver(b); resume(15000); }));

  fitRb(); addEventListener('resize', fitRb);
  setScene(ORDER[0]); showTip(mainBtn(ORDER[0]), false);
  if (!motionOn) return;
  /* тур и сцена идут, только пока окно в кадре; группы ленты проявляются слева направо */
  let started = false;
  ScrollTrigger.create({ trigger: win, start: 'top 80%', end: 'bottom top', onToggle: s => {
    inView = s.isActive;
    const all = [ftl, progTw, tourTw].filter(Boolean);
    if (!inView) { all.forEach(t => t.pause()); return; }
    if (!started) { started = true; playScene(); } else all.forEach(t => t.progress() < 1 && t.resume());
  } });
  gsap.from('#rb .rb-g', { opacity: 0, duration: .5, stagger: .05, delay: .35, scrollTrigger: { trigger: win, start: 'top 85%', once: true } });
};
