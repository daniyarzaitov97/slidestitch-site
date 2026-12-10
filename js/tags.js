/* more: 22 тега-кнопки «А ещё вот это всё». Подсказка – по наведению мыши, фокусу с клавиатуры или касанию.
   Открыта одна за раз. Мышь: курсор можно перевести с тега на подсказку (мостик ::before + задержка закрытия).
   Касание: первое открывает, второе закрывает, другой тег переключает; касание мимо и Escape закрывают.
   Фокус открывает подсказку, только если он с клавиатуры (:focus-visible), – иначе касание открыло бы её фокусом и тут же закрыло кликом.
   Подсказка над тегом на --tip-gap; если сверху не хватает места до полосы меню – снизу; по горизонтали не выходит за поля страницы.
   Инструкция «Наведите…» или «Нажмите…» – по (hover: hover) и по последнему способу ввода (гибридные устройства).
   Работает и без движения: это не появление, а интерфейс. */
const tok = n => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n)) || 0;
const HINT = { hover: 'Наведите на то, что заинтересовало.', tap: 'Нажмите на то, что заинтересовало.' };

export const initTags = () => {
  const list = document.getElementById('tgList');
  if (!list) return;
  const items = [...list.querySelectorAll('.tg__it')];
  const hint = document.getElementById('tgHint');
  const canHover = matchMedia('(hover: hover)');
  let cur = null, closeT = 0, touchMode = !canHover.matches;

  const setHint = touch => { touchMode = touch; if (hint) hint.textContent = touch ? HINT.tap : HINT.hover; };
  setHint(touchMode);
  canHover.addEventListener('change', () => setHint(!canHover.matches));
  addEventListener('pointerdown', e => { const t = e.pointerType !== 'mouse'; if (t !== touchMode) setHint(t); }, true);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && touchMode && canHover.matches) setHint(false); }, { passive: true });

  const place = it => {
    const b = it.querySelector('.tg__b').getBoundingClientRect(), tip = it.querySelector('.tg__tip');
    const L = it.getBoundingClientRect(), vw = document.documentElement.clientWidth;
    const gap = tok('--tip-gap'), m = tok('--page-margin'), top = tok('--bar-top') + tok('--bar-h') + gap;
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    const x = Math.min(Math.max(b.left + b.width / 2 - tw / 2, m), vw - m - tw);
    let y = b.top - gap - th, side = 'top';
    if (y < top) { y = b.bottom + gap; side = 'bottom'; }
    tip.dataset.side = side;
    tip.style.left = `${x - L.left}px`;
    tip.style.top = `${y - L.top}px`;
  };
  const open = it => {
    clearTimeout(closeT);
    if (cur === it) return;
    if (cur) cur.classList.remove('is-open');
    cur = it; it.classList.add('is-open'); place(it);
  };
  const close = (it = cur) => { clearTimeout(closeT); if (!it) return; it.classList.remove('is-open'); if (cur === it) cur = null; };
  const later = it => { clearTimeout(closeT); closeT = setTimeout(() => close(it), 160); };

  items.forEach(it => {
    const btn = it.querySelector('.tg__b');
    it.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(it); });
    it.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !btn.matches(':focus-visible')) later(it); });
    btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) open(it); });
    it.addEventListener('focusout', e => { if (!it.contains(e.relatedTarget) && !it.matches(':hover')) close(it); });
    /* клик мышью – подсказка уже открыта наведением; касание, перо и Enter / пробел – переключают */
    btn.addEventListener('click', e => {
      if (e.pointerType === 'mouse') { open(it); return; }
      cur === it ? close(it) : open(it);
    });
  });
  document.addEventListener('pointerdown', e => { if (cur && !cur.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && cur) close(); });
  addEventListener('resize', () => { if (cur) place(cur); });
};
