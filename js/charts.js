/* charts: 20 диаграмм из фигур по галереям ленты (названия и подсказки – из кода надстройки, Connect.cs, Radial.cs).
   Каждая нарисована теми же фигурами, что строит надстройка; растущие части помечены data-g. Фильтр по галереям гасит чужие
   плитки, на телефоне ещё и прокручивает ленту плиток. С движением – приём `wave`: плитки выходят волной (шаг 0,07 с), рисунок
   растёт вместе с плиткой; наведение перерисовывает плитку. Без движения всё нарисовано сразу. */
const tok = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

export const initCharts = ({ motionOn }) => {
  const chGridEl = document.getElementById('chGrid');
  if (!chGridEl) return;
  const INK = tok('--color-ink'), PAPER = tok('--color-paper'), OR = tok('--color-orange'), LINE = tok('--color-line-solid');
  const I45 = 'rgba(20,20,20,.45)', A40 = 'rgba(254,77,0,.4)';  /* полупрозрачные чернила и оранжевый – заливки внутри svg */
  const OUT = tok('--gsap-out'), POP = tok('--gsap-pop');
  const canHover = matchMedia('(hover: hover)');
  const smooth = pts => pts.map((p, i) => { if (!i) return `M${p}`; const a = pts[i - 2] || pts[i - 1], b = pts[i - 1], d = pts[i + 1] || p;
    return `C${[b[0] + (p[0] - a[0]) / 6, b[1] + (p[1] - a[1]) / 6]} ${[p[0] - (d[0] - b[0]) / 6, p[1] - (d[1] - b[1]) / 6]} ${p}`; }).join('');
  const growEls = root => [...root.querySelectorAll('[data-g]')];
  const grow = (tl, root, at) => growEls(root).forEach((el, i) => {
    const g = el.dataset.g, p = at + Math.min(i, 24) * .022;
    if (g === 'y') tl.fromTo(el, { scaleY: 0 }, { scaleY: 1, duration: .6, ease: OUT }, p);
    else if (g === 'x') tl.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: .55, ease: OUT }, p);
    else if (g === 's') tl.fromTo(el, { scale: 0 }, { scale: 1, duration: .35, ease: POP }, p);
    else if (g === 'd') tl.fromTo(el, { attr: { 'stroke-dasharray': '0 100' } }, { attr: { 'stroke-dasharray': el.dataset.v + ' 100' }, duration: .9, ease: 'power2.out' }, p);
    else tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: .35 }, p + .2);
  });
  /* ---- 5. charts: 20 диаграмм по галереям ленты (названия и подсказки – из кода надстройки), нарисованы фигурами
     во вьюбоксе 160 × 100; растущие части помечены data-g и вырастают той же функцией, что графики в proof ---- */
  const pol = (cx, cy, r, a) => [+(cx + r * Math.cos(a * Math.PI / 180)).toFixed(2), +(cy + r * Math.sin(a * Math.PI / 180)).toFixed(2)];
  const wedge = (cx, cy, r, a0, a1) => { const p = pol(cx, cy, r, a0), q = pol(cx, cy, r, a1); return `M${cx} ${cy}L${p}A${r} ${r} 0 0 1 ${q}Z`; };
  const fromPole = (cx, cy) => `style="transform-box:view-box;transform-origin:${cx}px ${cy}px"`;
  const arcR = (cx, cy, r, v, c, w) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" pathLength="100" stroke-dasharray="${v} 100" stroke-linecap="round" data-g="d" data-v="${v}"/>`;
  const rot = (cx, cy, inner) => `<g transform="rotate(-90 ${cx} ${cy})">${inner}</g>`;
  const trk = (cx, cy, r, w) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${LINE}" stroke-width="${w}"/>`;
  const txt = (x, y, s, t, a = 'middle', w = 600, c = INK) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" text-anchor="${a}" fill="${c}" data-g="f">${t}</text>`;
  const streamPaths = (T, x0, x1, cy, cols) => { const n = T[0].length, tot = T[0].map((_, i) => T.reduce((a, t) => a + t[i], 0)), xs = i => x0 + i / (n - 1) * (x1 - x0);
    let acc = tot.map(v => cy - v / 2); return T.map((t, k) => { const top = acc.map((y, i) => [xs(i), y]), next = acc.map((y, i) => y + t[i]), bot = next.map((y, i) => [xs(i), y]).reverse(); acc = next;
      return `<path data-g="s" d="${smooth(top)}L${smooth(bot).slice(1)}Z" fill="${cols[k]}"/>`; }).join(''); };
  const DIAG = [
    ['Круговые', 'Радиальная', 'В&nbsp;какие часы больше всего заказов', () => [14, 26, 38].map(r => `<circle cx="80" cy="50" r="${r}" fill="none" stroke="${LINE}" stroke-width=".8"/>`).join('')
      + [36, 28, 22, 32, 18, 38, 26, 30, 20, 34].map((L, i) => { const a = i * 36 - 90, p = pol(80, 50, 6, a), q = pol(80, 50, 6 + L, a);
        return `<path d="M${p}L${q}" stroke="${i === 5 ? OR : INK}" stroke-width="5" stroke-linecap="round" pathLength="100" stroke-dasharray="100 100" data-g="d" data-v="100"/>`; }).join('')],
    ['Круговые', 'Кольца', 'Какую часть плана выполнил каждый отдел', () => [37, 27, 17].map(r => trk(80, 50, r, 7)).join('') + rot(80, 50, [[37, 82, OR], [27, 64, INK], [17, 45, I45]].map(([r, v, c]) => arcR(80, 50, r, v, c, 7)).join(''))],
    ['Круговые', 'Роза', 'В&nbsp;какие месяцы спрос выше', () => [40, 30, 36, 22, 28, 18, 32, 26].map((r, i) => `<path data-g="s" ${fromPole(80, 50)} d="${wedge(80, 50, r, i * 45 - 90 + 1.5, i * 45 - 45 - 1.5)}" fill="${i ? INK : OR}"/>`).join('')],
    ['Круговые', 'KPI', 'Сколько процентов плана уже выполнено', () => trk(80, 50, 36, 10) + rot(80, 50, arcR(80, 50, 36, 72, OR, 10)) + txt(80, 57, 20, '72&nbsp;%')],
    ['Доли', 'Вафля', 'Сколько родителей из&nbsp;ста выбрали этот ответ', () => Array.from({ length: 100 }, (_, i) => { const c = i % 10, r = 9 - Math.floor(i / 10);
        return `<rect data-g="s" x="${14 + c * 9}" y="${5 + r * 9}" width="7.6" height="7.6" rx="1.4" fill="${i < 58 ? OR : LINE}"/>`; }).join('') + txt(108, 54, 20, '58&nbsp;%', 'start') + txt(108, 67, 8.5, 'родителей', 'start', 500)],
    ['Доли', 'Пиктограмма', 'Сколько человек из&nbsp;двадцати вернулись за&nbsp;покупкой', () => Array.from({ length: 20 }, (_, i) => { const x = 17 + (i % 10) * 14, y = i < 10 ? 22 : 58, c = i < 14 ? OR : LINE;
        return `<g data-g="s"><circle cx="${x}" cy="${y}" r="3.6" fill="${c}"/><rect x="${x - 4.5}" y="${y + 5.5}" width="9" height="13" rx="4" fill="${c}"/></g>`; }).join('')],
    ['Доли', 'Площади', 'Насколько один рынок больше другого', () => `<rect data-g="y" x="30" y="12" width="76" height="76" rx="2" fill="${INK}"/><rect data-g="y" x="114" y="74" width="14" height="14" rx="1.5" fill="${OR}"/>` + txt(68, 56, 16, '79', 'middle', 600, PAPER) + txt(121, 67, 9, '2,9')],
    ['Доли', 'Венн', 'Как&nbsp;пересекаются аудитории продуктов', () => `<circle data-g="s" cx="66" cy="40" r="27" fill="${OR}" fill-opacity=".6"/><circle data-g="s" cx="94" cy="40" r="27" fill="${INK}" fill-opacity=".35"/><circle data-g="s" cx="80" cy="64" r="27" fill="${INK}" fill-opacity=".18"/>`],
    ['Доли', 'Пузыри', 'Какие категории занимают больше места в&nbsp;бюджете', () => [[72, 50, 26, INK], [113, 38, 15, OR], [111, 72, 13, I45], [34, 34, 12, A40], [36, 68, 13, I45], [137, 60, 8, INK], [60, 88, 8, A40]].map(([x, y, r, c]) => `<circle data-g="s" cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')],
    ['Доли', 'Мекко', 'Какую долю занимает каждая компания в&nbsp;своём сегменте', () => { let x = 8; return [[52, [.45, .35, .2]], [38, [.3, .4, .3]], [30, [.5, .3, .2]], [20, [.25, .45, .3]]].map(([w, sh]) => { let y = 92; const o = sh.map((f, k) => { const h = f * 84 - 1.5; y -= h + 1.5; return `<rect data-g="y" x="${x}" y="${y + 1.5}" width="${w}" height="${h}" fill="${[INK, OR, I45][k]}"/>`; }).join(''); x += w + 2.5; return o; }).join(''); }],
    ['Сравнение', 'Буллет', 'Какие отделы выполнили план', (w = 160) => { const k = (w - 28) / 132; return [[22, 104, 120], [50, 76, 96], [78, 118, 110]].map(([y, v, p]) => `<rect data-g="f" x="14" y="${y - 7}" width="${w - 28}" height="14" rx="1.5" fill="${LINE}"/><rect data-g="x" x="14" y="${y - 3}" width="${v * k}" height="6" rx="1" fill="${INK}"/><rect data-g="s" x="${14 + p * k}" y="${y - 9}" width="3" height="18" rx="1" fill="${OR}"/>`).join(''); }],
    ['Сравнение', 'Леденцы', 'Кто лидирует по&nbsp;выручке', () => [112, 92, 74, 58, 40].map((v, i) => { const y = 14 + i * 18, c = i ? INK : OR; return `<rect data-g="x" x="22" y="${y - 1}" width="${v}" height="2" fill="${c}"/><circle data-g="s" cx="${22 + v}" cy="${y}" r="4.6" fill="${c}"/>`; }).join('')],
    ['Сравнение', 'Гантели', 'Как&nbsp;изменились продажи в&nbsp;каждом регионе', () => [[40, 112], [52, 96], [34, 120], [60, 84], [46, 130]].map(([a, b], i) => { const y = 14 + i * 18; return `<rect data-g="x" x="${a}" y="${y - 1}" width="${b - a}" height="2" fill="${I45}"/><circle data-g="s" cx="${a}" cy="${y}" r="4.6" fill="${I45}"/><circle data-g="s" cx="${b}" cy="${y}" r="4.6" fill="${OR}"/>`; }).join('')],
    ['Сравнение', 'Пирамида', 'Чем отличаются две аудитории по&nbsp;возрасту', () => [[20, 18], [30, 28], [40, 42], [50, 48], [58, 60], [64, 66]].map(([l, r], i) => { const y = 8 + i * 14; return `<rect data-g="x" style="transform-origin:100% 50%" x="${78 - l}" y="${y}" width="${l}" height="11" rx="1.5" fill="${INK}"/><rect data-g="x" x="82" y="${y}" width="${r}" height="11" rx="1.5" fill="${OR}"/>`; }).join('')],
    ['Время', 'Таймлайн', 'Как&nbsp;развивался проект от&nbsp;идеи до&nbsp;запуска', () => `<rect data-g="x" x="10" y="61" width="140" height="1.6" fill="${INK}"/>` + [[24, 66, OR], [86, 128, I45]].map(([a, b, c]) => `<rect data-g="x" x="${a}" y="34" width="${b - a}" height="9" rx="4.5" fill="${c}"/>`).join('')
      + [24, 52, 86, 112, 140].map((x, i) => `<circle data-g="s" cx="${x}" cy="62" r="4.2" fill="${i === 2 ? OR : INK}"/>` + txt(x, 80, 8, 2022 + i, 'middle', 500)).join('')],
    ['Время', 'Гант', 'Какие задачи идут параллельно и&nbsp;что уже готово', (vw = 160) => { const k = (vw - 20) / 140, X = x => +(10 + (x - 10) * k).toFixed(2);
      return [[10, 40], [30, 52], [56, 40], [80, 56], [104, 40]].map(([a, w], i) => `<rect data-g="x" x="${X(a)}" y="${8 + i * 15}" width="${+(w * k).toFixed(2)}" height="9" rx="2.5" fill="${i === 2 ? OR : INK}"/>`).join('')
      + `<path d="M${X(92)} 2V92" stroke="${OR}" stroke-width="1.2" stroke-dasharray="3 2" data-g="f"/><g transform="rotate(45 ${X(147)} 84)"><rect data-g="s" x="${X(147) - 4}" y="80" width="8" height="8" fill="${OR}"/></g>`; }],
    ['Время', 'Спираль', 'Как&nbsp;повторяются сезонные пики спроса', () => { const pts = []; for (let t = 0; t <= 6 * Math.PI; t += .2) pts.push(pol(80, 50, 3 + 2.25 * t, t * 180 / Math.PI - 90));
        return `<path d="M${pts.join('L')}" fill="none" stroke="${INK}" stroke-width="1.4" pathLength="100" stroke-dasharray="100 100" data-g="d" data-v="100"/>`
          + Array.from({ length: 12 }, (_, i) => { const t = 4 * Math.PI + i * Math.PI / 6, p = pol(80, 50, 3 + 2.25 * t, t * 180 / Math.PI - 90); return `<circle data-g="s" cx="${p[0]}" cy="${p[1]}" r="${1.6 + (i % 4) * .8}" fill="${OR}"/>`; }).join(''); }],
    ['Время', 'Поток', 'Как&nbsp;менялась структура выручки', (w = 160) => streamPaths([[10, 14, 20, 26, 22, 18, 24, 30], [16, 18, 14, 12, 18, 24, 20, 16], [8, 10, 14, 18, 16, 12, 10, 14]], 6, w - 6, 50, [INK, OR, I45])],
    ['Связи', 'Санкей', 'Откуда приходят деньги и&nbsp;куда уходят', (w = 160) => { const m = w / 2, e = w - 20; const k = .8, L = [[60, 4], [40, 4 + 48 + 12]], R = [[45, 4], [35, 4 + 36 + 6], [20, 4 + 36 + 6 + 28 + 6]], F = [[30, 20, 10], [15, 15, 10]];
        const oL = L.map(l => l[1]), oR = R.map(r => r[1]); let o = '';
        F.forEach((row, i) => row.forEach((v, j) => { const h = v * k, a = oL[i], b = oR[j]; oL[i] += h; oR[j] += h; o += `<path data-g="f" d="M20 ${a}C${m} ${a} ${m} ${b} ${e} ${b}L${e} ${b + h}C${m} ${b + h} ${m} ${a + h} 20 ${a + h}Z" fill="${i ? 'rgba(20,20,20,.2)' : 'rgba(254,77,0,.45)'}"/>`; }));
        return o + L.map(([v, y], i) => `<rect data-g="s" x="14" y="${y}" width="6" height="${v * k}" fill="${i ? INK : OR}"/>`).join('') + R.map(([v, y]) => `<rect data-g="s" x="${e}" y="${y}" width="6" height="${v * k}" fill="${INK}"/>`).join(''); }],
    ['Связи', 'Дуговая', 'Какие отделы чаще работают друг с&nbsp;другом', () => [[16, 64, 3, OR], [40, 112, 2.2, INK], [64, 88, 1.6, I45], [16, 136, 1.4, I45], [88, 136, 2.6, INK]].map(([a, b, w, c]) => `<path d="M${a} 80A${(b - a) / 2} ${(b - a) / 2 * .9} 0 0 1 ${b} 80" fill="none" stroke="${c}" stroke-width="${w}" pathLength="100" stroke-dasharray="100 100" data-g="d" data-v="100"/>`).join('')
      + [[16, 5], [40, 3.5], [64, 6], [88, 4], [112, 3], [136, 5]].map(([x, r]) => `<circle data-g="s" cx="${x}" cy="80" r="${r}" fill="${INK}"/>`).join('')]
  ];
  const chGrid = document.getElementById('chGrid'), chips = [...document.querySelectorAll('.ch__chip')];
  /* размер плитки по форме диаграммы: L – 2 × 2, квадратный вьюбокс; W – 2 × 1, рисуется заново шириной 336; места на 6 колонках */
  const TL = { 'Радиальная': 'L', 'Спираль': 'L', 'Буллет': 'W', 'Гант': 'W', 'Поток': 'W', 'Санкей': 'W' };
  const GA = ['1/1/span 2/span 2', '1/3', '1/4', '1/5', '1/6', '2/3', '2/4', '2/5', '2/6', '3/1', '3/2/auto/span 2', '3/4', '3/5', '3/6', '4/1', '4/2/auto/span 2', '4/5/span 2/span 2', '5/1/auto/span 2', '5/3/auto/span 2', '4/4'];
  chGrid.innerHTML = DIAG.map(([f, n, t, svg], i) => { const z = TL[n] || '', vb = z === 'L' ? '30 0 100 100' : z === 'W' ? '0 0 336 100' : '0 0 160 100';
    return `<figure class="tile${z ? ' tile--' + z : ''}" data-f="${f}" style="--ga:${GA[i]}"><svg viewBox="${vb}" aria-hidden="true">${z === 'W' ? svg(336) : svg()}</svg><p><b class="ui">${n}</b><span class="body-s">${t}</span></p></figure>`; }).join('');
  const tiles = [...chGrid.children];
  chips.forEach(c => c.addEventListener('click', () => {
    const f = c.dataset.f;
    chips.forEach(x => x.setAttribute('aria-pressed', x === c));
    tiles.forEach(t => t.classList.toggle('is-dim', !!f && t.dataset.f !== f));
    const first = tiles.find(t => !f || t.dataset.f === f);
    if (chGrid.scrollWidth > chGrid.clientWidth) chGrid.scrollTo({ left: first.offsetLeft, behavior: motionOn ? 'smooth' : 'auto' });
    if (motionOn) tiles.filter(t => !f || t.dataset.f === f).forEach((t, i) => { const tl = gsap.timeline({ delay: i * .05 }); grow(tl, t, 0); });
  }));
  if (!motionOn) return;
  /* волна: плитка выходит вместе со своим рисунком; transition у плитки – для фильтра, на время волны выключен */
  const wave = gsap.timeline({ paused: true, onComplete: () => gsap.set(tiles, { clearProps: 'opacity,transform,transition' }) });
  gsap.set(tiles, { transition: 'none' });
  tiles.forEach((t, i) => { wave.fromTo(t, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .6, ease: OUT }, i * .07); grow(wave, t, i * .07 + .1); });
  ScrollTrigger.create({ trigger: chGrid, start: 'top 80%', once: true, onEnter: () => wave.play() });
  tiles.forEach(t => t.addEventListener('mouseenter', () => { if (!canHover.matches || wave.isActive()) return; const tl = gsap.timeline(); grow(tl, t, 0); }));
};
