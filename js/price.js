/* Цена (docs/sales.md): 490 ₽ до 31 декабря включительно, с 1 января 690 ₽ – смена в 00:00 по Москве (UTC+3), сама.
   Разметка показывает цену до смены: [data-price] – текущая цена, [data-until] – всё, что верно только до 1 января
   (зачёркнутая цена на кнопках, строки «до 31 декабря»), data-aria-next – подпись кнопки после смены.
   После смены: цена 690 ₽, [data-until] прячется. Если страница открыта в момент смены – переключится без перезагрузки.
   Это только витрина: сумму к оплате считает сервер по тому же правилу.
   Проверка: ?now=2027-01-01T00:00:00%2B03:00 – представить, что сейчас эта дата. */
const SWITCH = Date.parse('2027-01-01T00:00:00+03:00');
const NEXT = '690 ₽';

const apply = () => {
  document.querySelectorAll('[data-price]').forEach(el => { el.textContent = NEXT; });
  document.querySelectorAll('[data-until]').forEach(el => { el.hidden = true; });
  document.querySelectorAll('[data-aria-next]').forEach(el => el.setAttribute('aria-label', el.dataset.ariaNext));
};

export const initPrice = () => {
  const q = new URLSearchParams(location.search).get('now');
  const now = (q && Date.parse(q)) || Date.now();
  if (now >= SWITCH) { apply(); return; }
  const left = SWITCH - now;
  if (left < 864e5) setTimeout(apply, left);
};
