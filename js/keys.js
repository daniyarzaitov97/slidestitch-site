/* keys: главные фишки крупно – «Изменение одной кнопкой», сетка, мм / px, замер, скругление, стили, переносы.
   Переключатель – из панели надстройки (подписи из GridPanel.cs, Units.cs, Connect.cs, ChartPanels.cs, StylesPanel.cs,
   TextTools.cs), слайд меняется на глазах. С движением – приём `key-autoplay`: громкое появление сцены, потом переключатель
   сам идёт по вариантам раз в 3 с, пока посетитель не нажмёт. Без движения – кадр «still» каждой фишки. */
import { HY, rp, U0, U1, AR } from './scenes.js?v=6';
const tok = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

export const initKeys = ({ motionOn }) => {
  if (!document.getElementById('keys')) return;
  const hasGsap = typeof gsap !== 'undefined';
  const PAPER = tok('--color-paper'), WH = tok('--color-white');
  const E = tok('--gsap-inout'), OUT = tok('--gsap-out'), POP = tok('--gsap-pop');

  /* «Изменение»: выручка 2021–2025, скобка от первого столбца к последнему; плашка – как считает надстройка (ChartArrows.ArrowText):
     % = +268, разница = +3 763, в год – среднегодовой рост за 4 периода = +38,5 %. «Обе» в надстройке пишется через точку – на сайте точки нет, два числа рядом */
  const REV = [1404, 1990, 2790, 3780, 5167], BX = i => 8 + i * 17, BH = v => v / 5167 * 54;
  const chgSlide = document.getElementById('chgSlide');
  chgSlide.innerHTML = `<p class="chg__t">Выручка, млн&nbsp;₽</p>
    ${REV.map((v, i) => `<i class="chg__bar${i === 4 ? ' or' : ''}" style="left:${BX(i)}%;height:${BH(v)}%"></i><span class="chg__y" style="left:${BX(i)}%;top:88%">${2021 + i}</span>`).join('')}
    ${REV.map((v, i) => `<span class="chg__v" style="left:${BX(i)}%;top:${84 - BH(v) + 2.5}%;color:${i === 4 ? WH : PAPER}">${v}</span>`).join('')}
    <i class="chg__l v" style="left:${BX(0) + 5}%;top:24%;height:${86 - BH(REV[0]) - 24 - 2}%"></i>
    <i class="chg__l h" style="left:${BX(0) + 5}%;top:24%;width:${BX(4) - BX(0)}%"></i>
    <i class="chg__l v e" style="left:${BX(4) + 5}%;top:24%;height:4%"></i>
    <i class="chg__arr" style="left:${BX(4) + 5.15}%;top:27.5%"></i>
    <span class="chg__pin" style="left:${(BX(0) + BX(4)) / 2 + 5}%;top:24%"><span class="chg__lab"><span>+268&nbsp;%</span><span style="opacity:0">+3763</span><span style="opacity:0">+3763 <span>+268&nbsp;%</span></span><span style="opacity:0">+38,5&nbsp;% в&nbsp;год</span></span></span>`;
  const chgVals = [...chgSlide.querySelectorAll('.chg__lab > span')], segBtns = [...document.querySelectorAll('#chgSeg button')];
  let chgK = 0;
  const setChg = k => {
    segBtns.forEach((b, i) => b.setAttribute('aria-checked', i === k));
    if (k === chgK) return;
    const a = chgVals[chgK], b = chgVals[k]; chgK = k;
    if (motionOn) { gsap.to(a, { opacity: 0, duration: .15 }); gsap.fromTo(b, { opacity: 0 }, { opacity: 1, duration: .2, delay: .08 }); gsap.fromTo(b.parentNode, { scale: .9 }, { scale: 1, duration: .35, ease: POP }); }
    else { a.style.opacity = 0; b.style.opacity = 1; }
  };
  segBtns.forEach((b, i) => b.addEventListener('click', () => setChg(i)));
  /* стрелки влево-вправо внутри переключателя – как у radiogroup */
  document.getElementById('chgSeg').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const k = (chgK + d + 4) % 4; setChg(k); segBtns[k].focus(); });

  /* ---- 6. keys: главные фишки крупно. Переключатель – из панели надстройки (подписи из GridPanel.cs, Units.cs, Connect.cs,
     StylesPanel.cs, TextTools.cs), слайд меняется на глазах. Разметка слайда после init = кадр «без движения» (still). ---- */
  const put = (el, v, anim, d = .8, delay = 0, ease = E) => {
    if (!el) return;
    if (anim && motionOn) gsap.to(el, { ...v, duration: d, delay, ease, overwrite: 'auto' });
    else Object.entries(v).forEach(([k, x]) => { if (hasGsap) gsap.set(el, { [k]: x }); else el.style[k] = x; });
  };
  const swap = (el, html, anim) => {
    if (!el || el.innerHTML === html) return;
    if (!(anim && motionOn)) { el.innerHTML = html; return; }
    gsap.timeline().to(el, { opacity: 0, y: -6, duration: .12 }).call(() => { el.innerHTML = html; }).fromTo(el, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .22 });
  };
  /* сетка: старт, ширина колонки, зазор – в % ширины слайда; «Растянуть» – поля 6 %, остальные – колонки 9 % от края или по центру */
  const GL = [[6, 13, 2], [6, 9, 2], [18, 9, 2], [30, 9, 2]], gx = (i, j) => GL[i][0] + j * (GL[i][1] + GL[i][2]);
  const GC = [['2,4', 'млрд&nbsp;₽'], ['+12&nbsp;%', 'за&nbsp;год'], ['38', 'проектов']];
  /* единицы (плашки – 14 % от края, чтобы подпись высоты не наезжала на плашку): фрейм 1920 px на слайд 33,867 см – 1 мм = 5,669 px; 127 мм = 720 px, 63,5 = 360, 12,7 = 72 (целые в обеих системах) */
  const UN = [{ w: '127&nbsp;мм', h: '63,5&nbsp;мм', g: '12,7&nbsp;мм', f1: '127', f2: '63,5', grp: 'Размер, мм' },
              { w: '720&nbsp;px', h: '360&nbsp;px', g: '72&nbsp;px', f1: '720', f2: '360', grp: 'Размер, px' }];
  /* радиус: пресеты ленты в мм (Connect.PresetsMm); во вьюбоксе 160 = 1920 px – 1 мм = 0,4724 */
  const RMM = [0, 4, 8, 10], RV = mm => mm * 5.6693 / 12;
  const HYW = HY[0].split(' '), HYH = HY[2].replace(/&nbsp;/g, ' ').split(' ');
  const SHORT = /^(в|во|к|ко|с|со|о|об|обо|у|и|а|но|на|за|из|от|до|по|не|ни|без|для|при|про|под|над|или|как|что)$/i;
  const KEY = {
    grid: { still: 0, html: () => Array.from({ length: 6 }, (_, j) => `<i class="kg-col" style="left:${gx(0, j)}%;width:13%"></i>`).join('')
        + `<b class="k-t kg-a" style="left:6%;top:9%">Итоги года</b>`
        + GC.map(([n, t], k) => `<div class="k-pl kg-c" style="left:${gx(0, 2 * k)}%;top:30%;width:28%;height:44%"><b>${n}</b><span>${t}</span></div>`).join(''),
      apply(r, i, anim) {
        r.querySelectorAll('.kg-col').forEach((c, j) => put(c, { left: gx(i, j) + '%', width: GL[i][1] + '%' }, anim));
        r.querySelectorAll('.kg-a').forEach(a => put(a, { left: gx(i, 0) + '%' }, anim, .8, .1));
        /* плашки догоняют колонки и «прилипают» к ним с маленьким отскоком */
        r.querySelectorAll('.kg-c').forEach((c, k) => put(c, { left: gx(i, 2 * k) + '%', width: (2 * GL[i][1] + GL[i][2]) + '%' }, anim, .7, .16 + k * .05, 'back.out(1.4)'));
      },
      intro: (tl, r) => tl.fromTo(r.querySelectorAll('.kg-col'), { scaleY: 0 }, { scaleY: 1, duration: .7, ease: OUT, stagger: .06 })
        .fromTo(r.querySelectorAll('.kg-a'), { opacity: 0 }, { opacity: 1, duration: .4 }, '-=.4')
        .fromTo(r.querySelectorAll('.kg-c'), { opacity: 0, yPercent: -24 }, { opacity: 1, yPercent: 0, duration: .6, ease: 'back.out(1.6)', stagger: .1 }, '-=.2') },
    units: { still: 0, html: () => `<b class="k-t" style="left:14%;top:9%">Выручка за&nbsp;год</b>
        <div class="k-pl" style="left:14%;top:30%;width:37.5%;height:30%"><b>2,4</b><span>млрд&nbsp;₽ выручки</span></div>
        <div class="k-pl" style="left:55.25%;top:30%;width:37.5%;height:30%"><b>+12&nbsp;%</b><span>к&nbsp;прошлому году</span></div>
        <i class="k-ln h ku-l" style="left:14%;top:25%;width:37.5%"></i><span class="pin ku-p" style="left:32.75%;top:25%"><span class="k-lab ku-w">${UN[0].w}</span></span>
        <i class="k-ln v ku-l" style="left:9%;top:30%;height:30%"></i><span class="pin ku-p ku-vh" style="left:9%;top:45%"><span class="k-lab ku-h">${UN[0].h}</span></span>
        <i class="k-ln h ku-l" style="left:51.5%;top:66%;width:3.75%"></i><span class="pin ku-p" style="left:53.375%;top:71.5%"><span class="k-lab ku-g">${UN[0].g}</span></span>`,
      apply(r, i, anim) { const u = UN[i]; [['.ku-w', u.w], ['.ku-h', u.h], ['.ku-g', u.g], ['.ku-f1', u.f1], ['.ku-f2', u.f2], ['.ku-grp', u.grp]].forEach(([q, v], k) => setTimeout(() => swap(r.querySelector(q), v, anim), anim && motionOn ? k * 40 : 0)); },
      intro: (tl, r) => tl.fromTo(r.querySelectorAll('.k-pl'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .6, ease: OUT, stagger: .1 })
        .fromTo(r.querySelectorAll('.ku-l.h'), { scaleX: 0 }, { scaleX: 1, duration: .5, ease: E, stagger: .1 })
        .fromTo(r.querySelectorAll('.ku-l.v'), { scaleY: 0 }, { scaleY: 1, duration: .5, ease: E }, '<')
        .fromTo(r.querySelectorAll('.ku-p'), { scale: 0 }, { scale: 1, duration: .35, ease: POP, stagger: .08 }, '-=.2') },
    measure: { still: 1, first: 0, then: 1, html: () => `<div class="k-pl km-a" style="left:9%;top:26%;width:34%;height:50%"><b>2,4</b><span>млрд&nbsp;₽ за&nbsp;квартал</span></div>
        <div class="sel km-a km-sel" style="left:9%;top:26%;width:34%;height:50%"><i></i><i></i><i></i><i></i></div>
        <div class="km-b" style="left:56%;top:39%;width:31%"><b class="k-t">Выручка</b><span>рост за&nbsp;пять лет</span></div>
        <i class="k-ln h km-l" style="left:43%;top:51%;width:13%"></i>
        <span class="pin km-p" style="left:49.5%;top:51%"><span class="k-lab km-v">249,6</span></span>`,
      /* 0 – без Alt; 1 – Alt: до соседней 249,6 px; 2 – Alt + →: фигура сдвигается на 0,6 px, расстояние целое – 249 */
      apply(r, i, anim) {
        const on = i > 0, x = i === 2 ? 9.03125 : 9;
        r.querySelectorAll('.km-a').forEach(a => put(a, { left: x + '%' }, anim, .3));
        put(r.querySelector('.km-l'), { left: (x + 34) + '%', width: (56 - x - 34) + '%', scaleX: on ? 1 : 0 }, anim, .45);
        put(r.querySelector('.km-p'), { scale: on ? 1 : 0 }, anim, .35, on ? .3 : 0, POP);
        swap(r.querySelector('.km-v'), i === 2 ? '249' : '249,6', anim);
        r.querySelector('.km-b').classList.toggle('is-t', on);
      },
      intro: (tl, r) => tl.fromTo(r.querySelectorAll('.k-pl, .km-b'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .6, ease: OUT, stagger: .12 })
        .fromTo(r.querySelector('.km-sel'), { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: .4, ease: OUT }).to({}, { duration: .4 }) },
    radius: { still: 2, html: () => `<svg class="kr-svg" viewBox="0 0 160 100" aria-hidden="true"><path class="kr-u"/><path class="kr-a"/></svg>
        <b class="k-t" style="left:11%;top:55%;color:#EFEEEB">Итоги года</b>
        <span class="pin" style="left:7.5%;top:11%"><span class="k-lab kr-l">8&nbsp;мм</span></span>`,
      st: { r: RV(8), t: 1 },
      draw(r) { const { r: rr, t } = this.st, U = U0.map((p, k) => [p[0] + (U1[k][0] - p[0]) * t, p[1]]);
        r.querySelector('.kr-u').setAttribute('d', rp(U, rr)); r.querySelector('.kr-a').setAttribute('d', rp(AR.map(p => [p[0] + (t - 1) * 18 * (p[0] > 120 ? 1 : .5), p[1]]), rr)); },
      apply(r, i, anim) {
        swap(r.querySelector('.kr-l'), RMM[i] ? RMM[i] + '&nbsp;мм' : '0', anim); swap(r.querySelector('.kr-f'), String(RMM[i]), anim);
        if (anim && motionOn) gsap.to(this.st, { r: RV(RMM[i]), duration: .6, ease: E, overwrite: 'auto', onUpdate: () => this.draw(r) });
        else { this.st.r = RV(RMM[i]); this.draw(r); }
      },
      /* громко: фигура растягивается, а радиус остаётся тем же */
      intro(tl, r) { const st = this.st; tl.fromTo(r.querySelector('.kr-svg'), { opacity: 0 }, { opacity: 1, duration: .4 })
        .fromTo(st, { t: 0 }, { t: 0, duration: .5, onUpdate: () => this.draw(r) })
        .to(st, { t: 1, duration: 1.2, ease: E, onUpdate: () => this.draw(r) }).to({}, { duration: .4 }); } },
    styles: { still: 1, first: 0, html: () => `<b class="k-t ks-h" style="left:7%;top:9%;font-size:6.4cqw;width:86%">Отчёт за&nbsp;квартал</b>
        <div class="ks-row" style="left:7%;top:50%;width:86%;height:38%">${[['24', 'апрель'], ['31', 'май'], ['38', 'июнь']].map(([n, m]) => `<div class="k-pl ks-c is-or"><b>${n}</b><span>${m}</span></div>`).join('')}</div>
`, side: () => `<div class="k-pan">
          <div class="k-tabs"><span class="ks-t">Текст</span><span class="ks-t on">Цвета</span></div>
          <div class="k-lists">
            <div class="k-list ks-tx" style="opacity:0"><span class="k-cap">Стили текста</span><span class="k-it on ks-st"><span>Заголовок</span><span>64</span></span><span class="k-it"><span>Подзаголовок</span><span>40</span></span><span class="k-it"><span>Текст</span><span>28</span></span></div>
            <div class="k-list ks-co"><span class="k-cap">Палитра</span><span class="k-it on"><i class="k-sw" style="background:#FE4D00"></i><span>Акцент</span><span class="ks-hex">FE4D00</span></span><span class="k-it"><i class="k-sw" style="background:#141414"></i><span>Чернила</span><span>141414</span></span><span class="k-it"><i class="k-sw" style="background:#DEDCD7"></i><span>Линия</span><span>DEDCD7</span></span><span class="k-up">Обновить везде (3)</span></div>
          </div>
        </div>`,
      /* 0 – вкладка «Текст»: заголовок получает стиль «Заголовок» (64 px); 1 – «Цвета»: «Акцент» стал оранжевым, «Обновить везде» перекрашивает три плашки */
      apply(sl, i, anim) {
        const r = sl.closest('.chg__fig');
        r.querySelectorAll('.ks-t').forEach((t, k) => t.classList.toggle('on', k === i));
        put(r.querySelector('.ks-tx'), { opacity: i ? 0 : 1 }, anim, .25); put(r.querySelector('.ks-co'), { opacity: i ? 1 : 0 }, anim, .25);
        put(r.querySelector('.ks-h'), { fontSize: '6.4cqw' }, anim, .6);
        swap(r.querySelector('.ks-hex'), i ? 'FE4D00' : '141414', anim);
        r.querySelector('.ks-co .k-sw').style.background = i ? '#FE4D00' : '#141414';
        r.querySelectorAll('.ks-c').forEach((c, k) => { if (anim && motionOn) gsap.delayedCall(.35 + k * .12, () => c.classList.toggle('is-or', !!i)); else c.classList.toggle('is-or', !!i); });
        if (i && anim && motionOn) gsap.fromTo(r.querySelector('.k-up'), { scale: 1 }, { scale: .92, duration: .1, yoyo: true, repeat: 1, delay: .2 });
      },
      intro: (tl, sl) => { const r = sl.closest('.chg__fig'); return tl.fromTo(r.querySelector('.k-pan'), { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: .6, ease: OUT })
        .fromTo(r.querySelectorAll('.ks-c'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .5, ease: OUT, stagger: .08 }, '<')
        .fromTo(r.querySelector('.ks-h'), { fontSize: '3.2cqw' }, { fontSize: '6.4cqw', duration: .8, ease: E }, '+=.3'); } },
    hyph: { still: 2, first: 0, html: () => `<b class="k-t" style="left:8%;top:9%">Итоги года</b>
        <div class="sel ky-box" style="left:8%;top:24%;width:60%"><i></i><i></i><i></i><i></i><p class="ky-p"></p></div>`,
      st: [1, 1], HC: [[0, 0], [1, 0], [1, 1]],
      render(r) { const [nb, hy] = this.st, p = r.querySelector('.ky-p');
        p.innerHTML = HYW.map((w, i) => `<span class="w">${hy ? HYH[i] : w}</span>` + (i === HYW.length - 1 ? '' : nb && (SHORT.test(w) || /^[%–]/.test(HYW[i + 1])) ? '&nbsp;' : ' ')).join('');
        r.querySelectorAll('.ky-b').forEach((b, k) => b.classList.toggle('on', !!this.st[k])); this.mark(r); },
      /* висячий предлог – короткое слово в конце строки, если после него обычный пробел */
      mark(r) { const ws = [...r.querySelectorAll('.ky-p .w')], nb = this.st[0];
        ws.forEach((a, i) => { const b = ws[i + 1]; a.classList.toggle('is-hang', !nb && !!b && SHORT.test(HYW[i]) && b.offsetTop > a.offsetTop + 2); }); },
      apply(r, i, anim) { if (i >= 0) this.st = this.HC[i].slice(); this.render(r); },
      /* громко: всё выключено – видно висящие предлоги; включаются кнопки; рамку тянут – текст перестраивается сам */
      intro(tl, r) { const box = r.querySelector('.ky-box'), set = i => KEYS.hyph.set(i, true);
        tl.fromTo(box, { opacity: 0 }, { opacity: 1, duration: .4 }).to({}, { duration: 1 })
          .call(() => set(1)).to({}, { duration: 1 }).call(() => set(2)).to({}, { duration: .6 })
          .to(box, { width: '44%', duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: 1, onUpdate: () => this.mark(r) }); } }
  };
  const KEYS = {};
  document.querySelectorAll('#keys .chg__slide[data-k]').forEach(sl => {
    const k = sl.dataset.k, K = KEY[k], art = sl.closest('.chg'), seg = art.querySelector('.seg'), btns = [...seg.querySelectorAll('button')];
    const radio = seg.getAttribute('role') === 'radiogroup', n = K.HC ? K.HC.length : btns.length;
    sl.innerHTML = K.html();
    /* меню фишки – рядом со слайдом, не на нём (итерация 6, правка владельца) */
    if (K.side) { const f = sl.closest('.chg__fig'); f.classList.add('has-side'); f.insertAdjacentHTML('beforeend', `<div class="k-side">${K.side()}</div>`); }
    const o = KEYS[k] = { K, sl, i: K.still, user: false, started: false, timer: null, intro: null, n };
    o.sync = () => btns.forEach((b, j) => radio ? b.setAttribute('aria-checked', j === o.i) : b.setAttribute('aria-pressed', !!K.st[j]));
    o.set = (i, anim) => { if (i >= 0) o.i = i; K.apply(sl, i, anim); o.sync(); };
    btns.forEach((b, j) => b.addEventListener('click', () => {
      o.user = true; if (o.timer) o.timer.kill(); if (o.intro && o.intro.progress() < 1) o.intro.progress(1);
      if (radio) o.set(j, true); else { K.st[j] = K.st[j] ? 0 : 1; o.set(-1, true); }
    }));
    if (radio) seg.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
      e.preventDefault(); const j = (o.i + d + n) % n; btns[j].click(); btns[j].focus(); });
  });
  /* кадр без движения – «still» каждой фишки (его же видно в ?static и при reduced-motion) */
  const keysStill = () => Object.values(KEYS).forEach(o => o.set(o.K.still, false));
  /* с движением: слайд в кадре – громкое появление, потом переключатель сам идёт по вариантам раз в 3 с,
     пока посетитель не нажмёт его сам; вне кадра всё на паузе */
  const keysMotion = () => Object.values(KEYS).forEach(o => {
    const K = o.K, first = K.first === undefined ? K.still : K.first;
    const next = () => { o.timer = gsap.delayedCall(3, () => { if (o.user) return; o.set((o.i + 1) % o.n, true); next(); }); };
    o.intro = gsap.timeline({ paused: true });
    o.set(first, false);
    K.intro(o.intro, o.sl);
    o.intro.call(() => { if (K.then !== undefined && !o.user) o.set(K.then, true); if (!o.user) next(); });
    ScrollTrigger.create({ trigger: o.sl, start: 'top 75%', end: 'bottom top', onToggle: st => {
      if (!st.isActive) { o.intro.pause(); if (o.timer) o.timer.pause(); return; }
      if (!o.started) { o.started = true; o.intro.play(); } else { if (o.intro.progress() < 1) o.intro.play(); if (o.timer) o.timer.resume(); }
    } });
  });

  keysStill();
  addEventListener('resize', () => KEY.hyph.mark(KEYS.hyph.sl));
  if (!motionOn) return;
  /* «Изменение»: столбцы растут, скобка рисуется, плашка выскакивает */
  const chgTl = gsap.timeline({ paused: true })
    .fromTo('#chgSlide .chg__bar', { scaleY: 0 }, { scaleY: 1, duration: .7, ease: OUT, stagger: .08 })
    .fromTo('#chgSlide .chg__v', { opacity: 0 }, { opacity: 1, duration: .3, stagger: .08 }, '-=.5')
    .fromTo('#chgSlide .chg__l.v:not(.e)', { scaleY: 0 }, { scaleY: 1, duration: .3, ease: 'none' })
    .fromTo('#chgSlide .chg__l.h', { scaleX: 0 }, { scaleX: 1, duration: .5, ease: 'none' })
    .fromTo('#chgSlide .chg__l.e', { scaleY: 0 }, { scaleY: 1, duration: .12, ease: 'none' })
    .fromTo('#chgSlide .chg__arr', { scale: 0 }, { scale: 1, duration: .25, ease: POP })
    .fromTo('#chgSlide .chg__lab', { scale: 0 }, { scale: 1, duration: .4, ease: POP }, '-=.55');
  ScrollTrigger.create({ trigger: chgSlide, start: 'top 75%', once: true, onEnter: () => chgTl.play() });
  keysMotion();
  stack();
};

/* приём `stack` (docs/motion.md): карточки липкие (CSS), накрываемая уходит в глубину – масштаб и затемнение по прокрутке,
   от входа следующей карточки в экран до её прилипания. Те же условия, что у CSS: шире 768 и выше 640 */
const stack = () => {
  const cards = [...document.querySelectorAll('#keys .chg')];
  const top = () => parseFloat(tok('--stack-top')) || 88, sc = parseFloat(tok('--stack-scale')) || .94;
  gsap.matchMedia().add('(min-width: 769px) and (min-height: 640px)', () => {
    cards.slice(0, -1).forEach((c, i) => gsap.fromTo(c, { scale: 1, '--cover': 0 }, { scale: sc, '--cover': .6, ease: 'none',
      scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: () => `top ${top()}px`, scrub: true } }));
  });
};
