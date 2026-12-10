/* Мини-сцены функций SlideStitch (фирменный приём, docs/design-system.md → Принятые решения, п. 3; приём `scene` в docs/motion.md).
   Перенесено из concepts/b.html. Сцена – маленький HTML-слайд: координаты – % слайда, размеры – cqw, поэтому одинакова на любой
   ширине карточки. Разметка сцены = ключевой кадр (его видно в ?static и при reduced-motion); таймлайн проигрывает фишку.
   Одни и те же сцены – в колесе hero и (позже) на слайде ленты features. */
const tok = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const CUR = '<svg class="cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 8.2-6.2 1.5L9.6 19z"/></svg>';
/* скругление многоугольника: у каждой вершины – отрезок r к соседям и квадратичная кривая через вершину;
   при r = 0 строка той же формы, поэтому GSAP плавно тянет атрибут d */
const f2 = q => q[0].toFixed(2) + ' ' + q[1].toFixed(2);
const rp = (pts, r) => pts.map((p, i) => {
  const step = q => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), k = Math.min(r, L / 2) / L; return [p[0] + dx * k, p[1] + dy * k]; };
  const a = step(pts[(i - 1 + pts.length) % pts.length]), b = step(pts[(i + 1) % pts.length]);
  return (i ? 'L' : 'M') + f2(a) + 'Q' + f2(p) + ' ' + f2(b);
}).join('') + 'Z';
const U0 = [[12, 18], [62, 18], [62, 40], [80, 40], [80, 72], [12, 72]];  /* объединённая фигура, вьюбокс 160×100 */
const U1 = [[12, 18], [74, 18], [74, 40], [98, 40], [98, 72], [12, 72]];  /* она же после растяжения */
const AR = [[112, 30], [132, 30], [132, 20], [150, 45], [132, 70], [132, 60], [112, 60]];  /* стрелка */
const RR = 4;  /* радиус во вьюбоксе: 4 из 160 = 48 px при фрейме 1920 */
const WAF = Array.from({ length: 50 }, (_, i) => `<i${i < 29 ? ' class="f"' : ''}></i>`).join('');
const HY = [
  'Выручка компании за отчётный год выросла на 12 % и превысила план. Подробный отчёт о результатах – в приложении к презентации.',
  'Выручка компании за&nbsp;отчётный год выросла на&nbsp;12&nbsp;% и&nbsp;превысила план. Подробный отчёт о&nbsp;результатах&nbsp;– в&nbsp;приложении к&nbsp;презентации.',
  'Вы&shy;руч&shy;ка ком&shy;па&shy;нии за&nbsp;от&shy;чёт&shy;ный год вы&shy;рос&shy;ла на&nbsp;12&nbsp;% и&nbsp;пре&shy;вы&shy;си&shy;ла план. Под&shy;роб&shy;ный от&shy;чёт о&nbsp;ре&shy;зуль&shy;та&shy;тах&nbsp;– в&nbsp;при&shy;ло&shy;же&shy;нии к&nbsp;пре&shy;зен&shy;та&shy;ции.'
];
const SC = {
  grid: { name: 'Сетка как в&nbsp;Figma', html: `
    <i class="g-col" style="left:8%"></i><i class="g-col" style="left:22.33%"></i><i class="g-col" style="left:36.67%"></i><i class="g-col" style="left:51%"></i><i class="g-col" style="left:65.33%"></i><i class="g-col" style="left:79.67%"></i>
    <b class="sc-xl" style="left:8%;top:10%">Итоги года</b>
    <div class="pl g-p" style="left:8%;top:30%;width:26.67%;height:46%"><b class="sc-xl">2,4</b><span class="sc-s">млрд ₽ выручки</span></div>
    <div class="pl g-p" style="left:36.67%;top:30%;width:26.67%;height:46%"><b class="sc-xl">+12 %</b><span class="sc-s">к&nbsp;прошлому году</span></div>
    <div class="pl g-p g-p3" style="left:65.33%;top:30%;width:26.67%;height:46%"><b class="sc-xl">38</b><span class="sc-s">проектов</span></div>
    <div class="row" style="left:8%;bottom:7%"><span class="key k-alt">Alt</span><span class="key k-g">G</span></div>
    <div style="left:80%;top:56%">${CUR}</div>` },
  units: { name: 'Миллиметры или пиксели', html: `
    <i class="u-dw" style="left:14%;top:22%;width:24.38%"></i>
    <div class="pin u-wl" style="left:26.19%;top:22%"><span class="lab"><span><span class="u-n1">468</span>&nbsp;<span class="u-u"><span class="ua" style="opacity:0">мм</span><span class="ub">px</span></span></span></span></div>
    <i class="u-dh" style="left:9%;top:30%;height:40%"></i>
    <div class="pin" style="left:9%;top:50%"><span class="lab"><span><span class="u-n2">480</span>&nbsp;<span class="u-u"><span class="ua" style="opacity:0">мм</span><span class="ub">px</span></span></span></span></div>
    <div class="pl u-p" style="left:14%;top:30%;width:24.38%;height:40%"><b class="sc-xl">2,4</b><span class="sc-s">млрд ₽ выручки</span></div>
    <div class="m-b" style="left:56%;top:36%"><b class="sc-xl">Выручка</b><span class="sc-m">рост за&nbsp;пять лет</span></div>
    <div class="row" style="left:8%;bottom:7%">
      <span class="sc-ui u-seg"><span class="sc-ui__b u-mm">мм</span><span class="sc-ui__b u-px" style="background:var(--color-accent);color:var(--color-fg-on-accent)">px</span></span>
      <span class="sc-ui"><span>Ширина</span><span class="sc-ui__f u-f"><span class="u-fv">468</span><span class="u-fx" style="opacity:0"><i>(</i><i>1</i><i>9</i><i>2</i><i>0</i><i>-</i><i>4</i><i>8</i><i>)</i><i>/</i><i>4</i></span></span></span>
    </div>
    <div style="left:60%;top:88%">${CUR}</div>` },
  measure: { name: 'Замер на&nbsp;Alt', html: `
    <div class="pl m-a" style="left:9%;top:26%;width:34%;height:50%"><b class="sc-xl">2,4</b><span class="sc-s">млрд ₽ за&nbsp;квартал</span></div>
    <div class="m-b" style="left:56%;top:40%"><b class="sc-xl">Выручка</b><span class="sc-m">рост за&nbsp;пять лет</span></div>
    <div class="sel m-sel" style="left:9%;top:26%;width:34%;height:50%"><i></i><i></i><i></i><i></i></div>
    <i class="ln v m-v" style="left:26%;top:0;height:26%"></i>
    <div class="pin" style="left:26%;top:13%"><span class="lab m-vl">312</span></div>
    <i class="ln h m-h" style="left:43%;top:51%;width:13%"></i>
    <div class="pin" style="left:49.5%;top:51%"><span class="lab m-hl"><span class="v1" style="opacity:0">249,6</span><span class="v2">250</span></span></div>
    <div class="row" style="right:5%;bottom:7%"><span class="key on k-alt">Alt</span><span class="key k-arr">→</span></div>
    <div style="left:80%;top:46%">${CUR}</div>` },
  spacing: { name: 'Отступы числом', html: `
    <b class="sc-l" style="left:8%;top:8%">Команда проекта</b>
    <div class="pl s-c" style="left:8%;top:24%;width:18%;height:44%"><b class="sc-m">Анна</b><span class="sc-s">дизайн</span></div>
    <div class="pl s-c" style="left:31%;top:24%;width:18%;height:44%"><b class="sc-m">Борис</b><span class="sc-s">аналитика</span></div>
    <div class="pl s-c" style="left:54%;top:24%;width:18%;height:44%"><b class="sc-m">Вера</b><span class="sc-s">тексты</span></div>
    <div class="pl s-c" style="left:77%;top:24%;width:18%;height:44%"><b class="sc-m">Глеб</b><span class="sc-s">графика</span></div>
    <i class="ln h s-g" style="left:26%;top:72%;width:5%"></i><i class="ln h s-g" style="left:49%;top:72%;width:5%"></i><i class="ln h s-g" style="left:72%;top:72%;width:5%"></i>
    <div class="pin s-gl" style="left:28.5%;top:79%"><span class="lab">96</span></div><div class="pin s-gl" style="left:51.5%;top:79%"><span class="lab">96</span></div><div class="pin s-gl" style="left:74.5%;top:79%"><span class="lab">96</span></div>
    <div class="sc-ui" style="left:8%;bottom:6%"><span>Между</span><span class="sc-ui__f t-f"><s class="ph" style="opacity:0">–</s><span class="ty"><i>9</i><i>6</i></span></span><span>px</span></div>
    <div style="left:24%;top:90%">${CUR}</div>` },
  radius: { name: 'Скругление сложных фигур', html: `
    <svg class="r-svg" viewBox="0 0 160 100" aria-hidden="true"><path class="r-u" d="${rp(U1, RR)}"/><path class="r-a" d="${rp(AR, RR)}"/></svg>
    <b class="sc-l" style="left:11%;top:56%;color:var(--color-paper)">Итоги года</b>
    <div class="pin" style="left:7.5%;top:11%"><span class="lab r-lab">48</span></div>
    <div class="row" style="left:8%;bottom:6%">
      <span class="sc-ui"><span>Радиус</span><span class="sc-ui__f t-f"><s class="ph" style="opacity:0">0</s><span class="ty"><i>4</i><i>8</i></span></span></span>
      <span class="sc-ui is-btn on r-keep">Держать радиус</span>
    </div>
    <div style="left:44%;top:89%">${CUR}</div>` },
  styles: { name: 'Стили текста и&nbsp;цвета', html: `
    <b class="sc-xl p-h" style="left:7%;top:9%">Отчёт<br>за&nbsp;квартал</b>
    <div class="p-row" style="left:7%;top:46%;width:50%;height:42%">
      <div class="pl p-c" style="background:var(--color-accent);color:var(--color-fg-on-accent)"><b class="sc-l">24</b><span class="sc-s">апрель</span></div>
      <div class="pl p-c" style="background:var(--color-accent);color:var(--color-fg-on-accent)"><b class="sc-l">31</b><span class="sc-s">май</span></div>
      <div class="pl p-c" style="background:var(--color-accent);color:var(--color-fg-on-accent)"><b class="sc-l">38</b><span class="sc-s">июнь</span></div>
    </div>
    <div class="p-pan" style="right:5%;top:7%;width:34%;height:86%">
      <span class="sc-s">Стили текста</span>
      <span class="p-it is-sel p-st"><span>Заголовок</span><span>32</span></span>
      <span class="p-it"><span>Текст</span><span>14</span></span>
      <span class="sc-s">Стили цвета</span>
      <span class="p-it p-sw"><i class="sw" style="background:var(--color-accent)"></i><span>Акцент</span><span class="p-hex"><span class="x1" style="opacity:0">141414</span><span class="x2">FE4D00</span></span></span>
      <span class="p-it"><i class="sw" style="background:var(--color-line)"></i><span>Линия</span><span>DEDCD7</span></span>
      <span class="p-btn">Обновить везде (3)</span>
    </div>
    <div style="left:80%;top:88%">${CUR}</div>` },
  hyph: { name: 'Переносы и&nbsp;предлоги', html: `
    <b class="sc-xl" style="left:8%;top:9%">Итоги года</b>
    <div class="sel y-box" style="left:8%;top:24%;width:52%"><i></i><i></i><i></i><i></i>
      <div class="y-t"><p class="y1" style="opacity:0">${HY[0]}</p><p class="y2" style="opacity:0">${HY[1]}</p><p class="y3">${HY[2]}</p></div>
    </div>
    <div class="row" style="left:8%;bottom:6%"><span class="sc-ui is-btn on y-b1">Висячие предлоги</span><span class="sc-ui is-btn on y-b2">Переносы</span></div>
    <div style="left:60%;top:40%">${CUR}</div>` },
  diagrams: { name: '20 диаграмм из&nbsp;фигур', html: `
    <svg class="d-ring" style="left:8%;top:7%;width:20%" viewBox="0 0 40 40" aria-hidden="true">
      <circle class="tr" cx="20" cy="20" r="17"/><circle class="tr" cx="20" cy="20" r="12"/><circle class="tr" cx="20" cy="20" r="7"/>
      <circle class="d-arc or" cx="20" cy="20" r="17" pathLength="100" stroke-dasharray="82 100" transform="rotate(-90 20 20)"/>
      <circle class="d-arc" cx="20" cy="20" r="12" pathLength="100" stroke-dasharray="64 100" transform="rotate(-90 20 20)"/>
      <circle class="d-arc" cx="20" cy="20" r="7" pathLength="100" stroke-dasharray="45 100" transform="rotate(-90 20 20)"/>
    </svg>
    <b class="sc-xl d-tx" style="left:31%;top:14%">82 %</b><span class="sc-s d-tx" style="left:31%;top:24%">плана выполнено</span>
    <div class="d-waf" style="left:54%;top:9%;width:38%;height:27%">${WAF}</div>
    <div class="d-lol" style="left:8%;top:48%;width:36%;height:26%"><i class="d-st or" style="width:88%"></i><i class="d-st" style="width:70%"></i><i class="d-st" style="width:56%"></i><i class="d-st" style="width:38%"></i></div>
    <div class="d-gan" style="left:54%;top:48%;width:38%;height:26%"><i style="margin-left:0;width:30%"></i><i class="or" style="margin-left:18%;width:34%"></i><i style="margin-left:34%;width:28%"></i><i style="margin-left:52%;width:40%"></i></div>
    <div class="row" style="left:8%;bottom:6%"><span class="sc-ui is-btn d-b1">Круговые</span><span class="sc-ui is-btn d-b2">Доли</span><span class="sc-ui is-btn d-b3">Сравнение</span><span class="sc-ui is-btn d-b4">Время</span></div>
    <div style="left:50%;top:90%">${CUR}</div>` },
  change: { name: '«Изменение» одной кнопкой', html: `
    <b class="sc-l" style="left:7%;top:6%">Выручка, млн&nbsp;₽</b>
    <span class="sc-ui is-btn on c-ui" style="left:40%;top:5%">Изменение</span>
    <i class="c-bar" style="left:8%;bottom:16%;width:8%;height:14.1%"></i><i class="c-bar" style="left:19%;bottom:16%;width:8%;height:20%"></i><i class="c-bar" style="left:30%;bottom:16%;width:8%;height:28%"></i><i class="c-bar" style="left:41%;bottom:16%;width:8%;height:38%"></i><i class="c-bar" style="left:52%;bottom:16%;width:8%;height:52%"></i>
    <span class="sc-s c-yr" style="left:8%;top:86%;width:8%">2021</span><span class="sc-s c-yr" style="left:19%;top:86%;width:8%">2022</span><span class="sc-s c-yr" style="left:30%;top:86%;width:8%">2023</span><span class="sc-s c-yr" style="left:41%;top:86%;width:8%">2024</span><span class="sc-s c-yr" style="left:52%;top:86%;width:8%">2025</span>
    <i class="c-l v c-l1" style="left:11.8%;top:24%;height:44%"></i>
    <i class="c-l h c-l2" style="left:11.8%;top:24%;width:44.2%"></i>
    <i class="c-l v c-l3" style="left:55.8%;top:24%;height:5%"></i>
    <i class="c-arr" style="left:56%;top:28.5%"></i>
    <div class="pin" style="left:34%;top:24%"><span class="lab c-lab"><span class="c1">+<span class="c-n">268</span>&nbsp;%</span><span class="c2" style="opacity:0">+3763</span><span class="c3" style="opacity:0">+38,5&nbsp;% в&nbsp;год</span></span></div>
    <div class="p-pan c-pan" style="right:4%;top:5%;width:30%;height:90%">
      <span class="sc-s">Число</span>
      <span class="p-it is-sel c-o1"><span>Проценты</span></span>
      <span class="p-it c-o2"><span>Разница</span></span>
      <span class="p-it c-o3"><span>В&nbsp;год</span></span>
      <span class="sc-s">Вид</span>
      <span class="p-it is-sel"><span>Скобка</span></span>
      <span class="p-it"><span>Прямая</span></span>
      <span class="p-btn c-def">Стиль по&nbsp;умолчанию</span>
    </div>
    <div style="left:80%;top:88%">${CUR}</div>` }
};
/* порядок – как владелец назвал главные фишки; «Отступы» живут только на ленте (кнопка «Между») */
const ORDER = ['grid', 'units', 'measure', 'radius', 'styles', 'hyph', 'diagrams', 'change'];
/* курсор в ключевом кадре – там же, где его оставляет таймлайн */
const REST = { grid: ['.g-p3', .6, .6], units: ['.u-f', .85, .8], measure: ['.m-b', 1.06, .42], spacing: ['.t-f', .85, .8], radius: ['.r-keep', .85, .8],
  styles: ['.p-btn', .7, .8], hyph: ['.y-box', 1, .5], diagrams: ['.d-b4', .85, .8], change: ['.c-def', .7, .8] };

/* таймлайны сцен: от «до» к ключевому кадру (он же разметка); всё через fromTo, чтобы перезапуск честно возвращал «до» */
/* цвета и кривые – из токенов (styles/tokens.css): GSAP тянет цвет между двумя числами, var() ему не подходит */
const INK = tok('--color-ink'), PAPER = tok('--color-paper'), OR = tok('--color-orange'), WH = tok('--color-white'), LINE = tok('--color-line-solid'),
  SEL = tok('--color-paper-16'), NOSEL = tok('--color-paper-0'), NOOR = tok('--color-accent-0');
const E = tok('--gsap-inout'), OUT = tok('--gsap-out'), POP = tok('--gsap-pop');
const aim = (root, el, fx = .5, fy = .5) => { /* точка элемента в % слайда: offset* не видят поворот карточки */
  let x = el.offsetWidth * fx, y = el.offsetHeight * fy, n = el;
  while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  return { left: x / root.offsetWidth * 100 + '%', top: y / root.offsetHeight * 100 + '%' };
};
const click = (tl, q) => tl.fromTo(q('.cur'), { scale: 1 }, { scale: .82, duration: .08, yoyo: true, repeat: 1 });
const hold = (tl, el, from) => tl.fromTo(el, from, { ...from, duration: .01 }, 0);  /* состояние «до» в момент 0 */
const typeIn = (tl, q, qa) => tl.to(q('.ph'), { opacity: 0, duration: .08 }, '+=.15').to(qa('.ty i'), { opacity: 1, duration: .01, stagger: .18 }, '+=.05');
const SCENE_TL = {
  grid(tl, q, qa, r) {
    const cur = q('.cur').parentNode, P = [...qa('.g-p')], L0 = [10, 38.5, 63.5], W0 = [24, 28, 27], L1 = [8, 36.67, 65.33];
    hold(tl, qa('.g-col'), { scaleY: 0 });
    P.forEach((p, i) => hold(tl, p, { left: L0[i] + '%', width: W0[i] + '%' }));
    tl.fromTo(cur, { left: '72%', top: '16%' }, { left: '72%', top: '16%', duration: .4 })
      .fromTo([q('.k-alt'), q('.k-g')], { backgroundColor: NOSEL, color: INK }, { backgroundColor: INK, color: PAPER, duration: .12, stagger: .14 })
      .to(qa('.g-col'), { scaleY: 1, duration: .7, ease: OUT, stagger: .06 }, '<.15')
      .to([q('.k-alt'), q('.k-g')], { backgroundColor: NOSEL, color: INK, duration: .12 }, '+=.2');
    /* фигуры прилипают к колонкам */
    P.forEach((p, i) => {
      tl.to(cur, { ...aim(r, p, .6, .6), duration: .55, ease: E }, '+=.2');
      click(tl, q);
      tl.to(p, { left: L1[i] + '%', width: '26.67%', duration: .45, ease: 'back.out(2)' });
    });
    tl.to({}, { duration: 2 });
  },
  units(tl, q, qa, r) {
    const cur = q('.cur').parentNode, n1 = q('.u-n1'), n2 = q('.u-n2'), fv = q('.u-fv');
    const num = (el, v) => tl.fromTo(el, { textContent: v }, { textContent: v, duration: .01 }, 0);
    hold(tl, q('.u-mm'), { backgroundColor: OR, color: WH }); hold(tl, q('.u-px'), { backgroundColor: NOOR, color: PAPER });
    hold(tl, qa('.ua'), { opacity: 1 }); hold(tl, qa('.ub'), { opacity: 0 }); hold(tl, qa('.u-fx i'), { opacity: 0 }); hold(tl, q('.u-fx'), { opacity: 1 });
    hold(tl, [q('.u-p'), q('.u-dw')], { width: '35.42%' }); hold(tl, q('.u-wl'), { left: '31.71%' });
    num(n1, 120); num(n2, 85); num(fv, 120);
    /* 680 × 480 px при фрейме 1920 – это 120 × 85 мм на слайде 338,7 мм */
    tl.fromTo(cur, { left: '70%', top: '40%' }, { ...aim(r, q('.u-px'), .7, .7), duration: .9, ease: E }, '+=.5');
    click(tl, q);
    tl.to(q('.u-px'), { backgroundColor: OR, color: WH, duration: .15 }).to(q('.u-mm'), { backgroundColor: NOOR, color: PAPER, duration: .15 }, '<')
      .to(qa('.ua'), { opacity: 0, duration: .15 }, '<').to(qa('.ub'), { opacity: 1, duration: .15 }, '<')
      .to([n1, fv], { textContent: 680, snap: { textContent: 1 }, duration: .7, ease: 'power2.out' }, '<')
      .to(n2, { textContent: 480, snap: { textContent: 1 }, duration: .7, ease: 'power2.out' }, '<')
      .to(cur, { ...aim(r, q('.u-f'), .85, .8), duration: .6, ease: E }, '+=.6');
    click(tl, q);
    /* в поле можно считать */
    tl.to(fv, { opacity: 0, duration: .1 }).to(qa('.u-fx i'), { opacity: 1, duration: .01, stagger: .09 })
      .to(q('.u-fx'), { opacity: 0, duration: .12 }, '+=.5').fromTo(fv, { opacity: 0 }, { opacity: 1, duration: .12 }, '<')
      .to([n1, fv], { textContent: 468, snap: { textContent: 1 }, duration: .6, ease: 'power2.out' }, '<')
      .to([q('.u-p'), q('.u-dw')], { width: '24.38%', duration: .6, ease: E }, '<').to(q('.u-wl'), { left: '26.19%', duration: .6, ease: E }, '<')
      .to({}, { duration: 2 });
  },
  measure(tl, q, qa, r) {
    const cur = q('.cur').parentNode;
    tl.fromTo(cur, { left: '80%', top: '88%' }, { ...aim(r, q('.m-a'), .55, .55), duration: .9, ease: E });
    click(tl, q);
    tl.fromTo(q('.m-sel'), { opacity: 0 }, { opacity: 1, duration: .15 })
      .fromTo(q('.k-alt'), { backgroundColor: NOSEL, color: INK }, { backgroundColor: INK, color: PAPER, duration: .12 }, '+=.4')
      .fromTo(q('.m-v'), { scaleY: 0 }, { scaleY: 1, duration: .5, ease: OUT }, '<.1')
      .fromTo(q('.m-vl'), { scale: 0 }, { scale: 1, duration: .35, ease: POP }, '<.15')
      .to(cur, { ...aim(r, q('.m-b'), 1.06, .42), duration: .7, ease: E }, '+=.3')
      .fromTo(q('.m-h'), { scaleX: 0 }, { scaleX: 1, duration: .45, ease: OUT }, '-=.15')
      .fromTo(q('.m-hl'), { scale: 0 }, { scale: 1, duration: .35, ease: POP }, '<.15')
      .fromTo(q('.m-hl .v1'), { opacity: 1 }, { opacity: 0, duration: .12 }, '+=.8')
      .fromTo(q('.m-hl .v2'), { opacity: 0 }, { opacity: 1, duration: .12 }, '<')
      .fromTo(q('.k-arr'), { backgroundColor: NOSEL, color: INK }, { backgroundColor: INK, color: PAPER, duration: .1, yoyo: true, repeat: 1, repeatDelay: .15 }, '<-.05')
      .to({}, { duration: 2 });
  },
  spacing(tl, q, qa, r) {
    const cur = q('.cur').parentNode, L0 = [8, 28, 53, 74], L1 = [8, 31, 54, 77], G0 = [26, 46, 71], G1 = [26, 49, 72], W0 = [2, 7, 3];
    const P0 = [27, 49.5, 72.5], P1 = [28.5, 51.5, 74.5], N0 = [38, 134, 58];
    hold(tl, q('.ph'), { opacity: 1 }); hold(tl, qa('.ty i'), { opacity: 0 });
    tl.fromTo(cur, { left: '72%', top: '50%' }, { ...aim(r, q('.t-f'), .85, .8), duration: .9, ease: E });
    click(tl, q);
    typeIn(tl, q, qa).add('go', '+=.4');
    qa('.s-c').forEach((c, i) => tl.fromTo(c, { left: L0[i] + '%' }, { left: L1[i] + '%', duration: .8, ease: E }, 'go'));
    qa('.s-g').forEach((l, i) => tl.fromTo(l, { left: G0[i] + '%', width: W0[i] + '%' }, { left: G1[i] + '%', width: '5%', duration: .8, ease: E }, 'go'));
    qa('.s-gl').forEach((p, i) => tl.fromTo(p, { left: P0[i] + '%' }, { left: P1[i] + '%', duration: .8, ease: E }, 'go'));
    qa('.s-gl .lab').forEach((n, i) => tl.fromTo(n, { textContent: N0[i] }, { textContent: 96, snap: { textContent: 1 }, duration: .8, ease: E }, 'go'));
    tl.to({}, { duration: 2.2 });
  },
  radius(tl, q, qa, r) {
    const cur = q('.cur').parentNode;
    hold(tl, q('.r-u'), { attr: { d: rp(U0, 0) } }); hold(tl, q('.r-a'), { attr: { d: rp(AR, 0) } });
    hold(tl, q('.ph'), { opacity: 1 }); hold(tl, qa('.ty i'), { opacity: 0 }); hold(tl, q('.r-lab'), { scale: 0 });
    hold(tl, q('.r-keep'), { backgroundColor: INK, color: PAPER });
    tl.fromTo(cur, { left: '70%', top: '40%' }, { ...aim(r, q('.t-f'), .85, .8), duration: .9, ease: E });
    click(tl, q);
    typeIn(tl, q, qa)
      /* скругляются и объединённая фигура, и стрелка – с вогнутыми углами */
      .to(q('.r-u'), { attr: { d: rp(U0, RR) }, duration: .6, ease: 'back.out(1.6)' }, '+=.35')
      .to(q('.r-a'), { attr: { d: rp(AR, RR) }, duration: .6, ease: 'back.out(1.6)' }, '<.08')
      .to(q('.r-lab'), { scale: 1, duration: .35, ease: POP }, '<.1')
      .to(cur, { ...aim(r, q('.r-keep'), .85, .8), duration: .7, ease: E }, '+=.4');
    click(tl, q);
    /* тянем фигуру – радиус тот же */
    tl.to(q('.r-keep'), { backgroundColor: OR, color: WH, duration: .15 })
      .to(q('.r-u'), { attr: { d: rp(U1, RR) }, duration: 1.1, ease: E }, '+=.3')
      .to({}, { duration: 2 });
  },
  styles(tl, q, qa, r) {
    const cur = q('.cur').parentNode;
    tl.fromTo(cur, { left: '30%', top: '70%' }, { ...aim(r, q('.p-st'), .3, .8), duration: .9, ease: E });
    click(tl, q);
    tl.fromTo(q('.p-st'), { backgroundColor: NOSEL }, { backgroundColor: SEL, duration: .15 })
      .fromTo(q('.p-h'), { scale: .62 }, { scale: 1, duration: .55, ease: OUT }, '<')
      .to(cur, { ...aim(r, q('.p-sw .sw'), .8, .9), duration: .6, ease: E }, '+=.4');
    click(tl, q);
    tl.fromTo(q('.p-sw .sw'), { backgroundColor: INK }, { backgroundColor: OR, duration: .2 })
      .fromTo(q('.x1'), { opacity: 1 }, { opacity: 0, duration: .15 }, '<')
      .fromTo(q('.x2'), { opacity: 0 }, { opacity: 1, duration: .15 }, '<')
      .fromTo(q('.p-btn'), { opacity: 0, yPercent: 30 }, { opacity: 1, yPercent: 0, duration: .35, ease: OUT }, '+=.1')
      .to(cur, { ...aim(r, q('.p-btn'), .7, .8), duration: .6, ease: E }, '+=.3');
    click(tl, q);
    tl.fromTo(qa('.p-c'), { backgroundColor: INK, color: PAPER }, { backgroundColor: OR, color: WH, duration: .3, stagger: .12 })
      .to({}, { duration: 2 });
  },
  hyph(tl, q, qa, r) {
    const cur = q('.cur').parentNode, box = q('.y-box'), edge = aim(r, box, 1, .5);
    hold(tl, q('.y1'), { opacity: 1 }); hold(tl, [q('.y2'), q('.y3')], { opacity: 0 });
    hold(tl, [q('.y-b1'), q('.y-b2')], { backgroundColor: INK, color: PAPER }); hold(tl, box, { width: '52%' });
    tl.fromTo(cur, { left: '70%', top: '40%' }, { ...aim(r, q('.y-b1'), .85, .8), duration: .9, ease: E }, '+=.7');
    click(tl, q);
    tl.to(q('.y-b1'), { backgroundColor: OR, color: WH, duration: .15 }).to(q('.y1'), { opacity: 0, duration: .3 }, '<').to(q('.y2'), { opacity: 1, duration: .3 }, '<.1')
      .to(cur, { ...aim(r, q('.y-b2'), .85, .8), duration: .6, ease: E }, '+=1');
    click(tl, q);
    tl.to(q('.y-b2'), { backgroundColor: OR, color: WH, duration: .15 }).to(q('.y2'), { opacity: 0, duration: .3 }, '<').to(q('.y3'), { opacity: 1, duration: .3 }, '<.1')
      /* тянем край рамки: строки и переносы перестраиваются сами – это живой текст с мягкими переносами */
      .to(cur, { ...edge, duration: .6, ease: E }, '+=.8')
      .to(box, { width: '38%', duration: 1, ease: E }, '+=.15').to(cur, { left: '46%', duration: 1, ease: E }, '<')
      .to(box, { width: '62%', duration: 1.2, ease: E }).to(cur, { left: '70%', duration: 1.2, ease: E }, '<')
      .to(box, { width: '52%', duration: .8, ease: E }).to(cur, { left: '60%', duration: .8, ease: E }, '<')
      .to({}, { duration: 1.6 });
  },
  diagrams(tl, q, qa, r) {
    const cur = q('.cur').parentNode, arcs = [...qa('.d-arc')], sts = [...qa('.d-st')];
    const DA = arcs.map(a => a.getAttribute('stroke-dasharray')), SW = sts.map(s => s.style.width);  /* до того, как hold их обнулит */
    arcs.forEach(a => hold(tl, a, { attr: { 'stroke-dasharray': '0 100' } }));
    hold(tl, qa('.d-tx'), { opacity: 0 }); hold(tl, qa('.d-waf i.f'), { backgroundColor: LINE });
    sts.forEach(s => hold(tl, s, { width: '0%' })); hold(tl, qa('.d-gan i'), { scaleX: 0 });
    tl.fromTo(cur, { left: '60%', top: '40%' }, { left: '60%', top: '40%', duration: .3 });
    const pick = (b, anim) => {
      tl.to(cur, { ...aim(r, q(b), .85, .8), duration: .55, ease: E }, '+=.25'); click(tl, q);
      tl.fromTo(q(b), { backgroundColor: INK, color: PAPER }, { backgroundColor: OR, color: WH, duration: .1, yoyo: true, repeat: 1, repeatDelay: .3 });
      anim();
    };
    pick('.d-b1', () => { arcs.forEach((a, i) => tl.to(a, { attr: { 'stroke-dasharray': DA[i] }, duration: .9, ease: 'power2.out' }, i ? '<.1' : '<'));
      tl.to(qa('.d-tx'), { opacity: 1, duration: .3 }, '<.3'); });
    pick('.d-b2', () => tl.to(qa('.d-waf i.f'), { backgroundColor: INK, duration: .1, stagger: .02 }, '<'));
    pick('.d-b3', () => sts.forEach((s, i) => tl.to(s, { width: SW[i], duration: .6, ease: OUT }, i ? '<.08' : '<')));
    pick('.d-b4', () => tl.to(qa('.d-gan i'), { scaleX: 1, duration: .6, ease: OUT, stagger: .1 }, '<'));
    tl.to({}, { duration: 2 });
  },
  change(tl, q, qa, r) {
    const cur = q('.cur').parentNode, o = [q('.c-o1'), q('.c-o2'), q('.c-o3')], c = [q('.c1'), q('.c2'), q('.c3')];
    hold(tl, q('.c-ui'), { backgroundColor: INK, color: PAPER }); hold(tl, q('.c-pan'), { opacity: 0, xPercent: 8 });
    hold(tl, o[0], { backgroundColor: SEL }); hold(tl, [o[1], o[2]], { backgroundColor: NOSEL });
    hold(tl, c[0], { opacity: 1 }); hold(tl, [c[1], c[2]], { opacity: 0 });
    tl.fromTo(qa('.c-bar'), { scaleY: 0 }, { scaleY: 1, duration: .7, ease: OUT, stagger: .08 })
      .fromTo(cur, { left: '40%', top: '60%' }, { ...aim(r, q('.c-ui'), .8, .8), duration: .8, ease: E }, '-=.2');
    click(tl, q);
    tl.to(q('.c-ui'), { backgroundColor: OR, color: WH, duration: .15 })
      .to(q('.c-pan'), { opacity: 1, xPercent: 0, duration: .4, ease: OUT }, '<')
      .fromTo(q('.c-l1'), { scaleY: 0 }, { scaleY: 1, duration: .3, ease: 'none' }, '+=.1')
      .fromTo(q('.c-l2'), { scaleX: 0 }, { scaleX: 1, duration: .45, ease: 'none' })
      .fromTo(q('.c-l3'), { scaleY: 0 }, { scaleY: 1, duration: .12, ease: 'none' })
      .fromTo(q('.c-arr'), { scale: 0 }, { scale: 1, duration: .25, ease: POP })
      .fromTo(q('.c-lab'), { scale: 0 }, { scale: 1, duration: .35, ease: POP }, '-=.55')
      .fromTo(q('.c-n'), { textContent: 0 }, { textContent: 268, snap: { textContent: 1 }, duration: .9, ease: 'power2.out' }, '<');
    /* число в плашке: проценты → разница → рост в год → снова проценты */
    [1, 2, 0].forEach((k, j) => {
      tl.to(cur, { ...aim(r, o[k], .4, .7), duration: .5, ease: E }, '+=.6'); click(tl, q);
      tl.to(o[j], { backgroundColor: NOSEL, duration: .12 }).to(o[k], { backgroundColor: SEL, duration: .12 }, '<')
        .to(c[j], { opacity: 0, duration: .15 }, '<').to(c[k], { opacity: 1, duration: .15 }, '<');
    });
    tl.to(cur, { ...aim(r, q('.c-def'), .7, .8), duration: .6, ease: E }, '+=.4'); click(tl, q);
    tl.fromTo(q('.c-def'), { backgroundColor: OR, color: WH }, { backgroundColor: PAPER, color: INK, duration: .12, yoyo: true, repeat: 1 })
      .to({}, { duration: 1.8 });
  }
};
/* сцена в контейнере: разметка = ключевой кадр; курсор ставится в точку конца таймлайна; таймлайн – только с движением */
const mount = (box, k) => { box.innerHTML = `<div class="sc">${SC[k].html}</div>`; return box.firstElementChild; };
const restCur = (r, k) => { const [sel, fx, fy] = REST[k]; Object.assign(r.querySelector('.cur').parentNode.style, aim(r, r.querySelector(sel), fx, fy)); };
const makeTl = (r, k) => { const tl = gsap.timeline({ paused: true }); SCENE_TL[k](tl, s => r.querySelector(s), s => r.querySelectorAll(s), r); tl.progress(1); return tl; };

export { SC, ORDER, mount, restCur, makeTl, HY, rp, U0, U1, AR };
