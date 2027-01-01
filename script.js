// Ссылки на тарифы в GetCourse. Вставьте ссылку в кавычки: кнопка тарифа сразу поведёт на неё.
// Пока значение пустое, кнопка ведёт к форме заявки на сайте.
const TARIFF_LINKS = {
  'Старт': '',
  'Инвестор': '',
  'Премиум VIP': ''
};
const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/TG7THXXVF6';

// Add the label of the published link, never raw visitor parameters.
function withChecklistSource(lead) {
  if (typeof URLSearchParams !== 'function') return lead;
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return lead;
  const labels = new Map([
    ["max_1/channel", "MAX · Мои финансы"],
    ["max_2/channel", "MAX · Личные финансы с Ольгой Демьяновой"],
    ["max_3/channel", "MAX · Малое дело"],
    ["max_4/channel", "MAX · Cтиль, психология, быт · Womans"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  return channel ? { ...lead, 'Метка источника': channel } : lead;
}
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };

  // hero entrance
  safe(() => {
    $$('.band i').forEach((b, i) => b.style.setProperty('--i', i));
    $$('.hero__title .w > span').forEach((s, i) => s.style.setProperty('--i', i));
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('ready')));
  });
  setTimeout(() => root.classList.add('ready'), 1500);

  // sticky bar
  safe(() => {
    const bar = $('#bar'), hero = $('#top');
    if (!bar) return;
    if (!hero) { bar.classList.add('show'); return; }
    const f = () => bar.classList.toggle('show', hero.getBoundingClientRect().bottom < 80);
    addEventListener('scroll', f, { passive: true }); f();
  });

  // slow crossfade
  safe(() => {
    const s = $$('.slide'); if (reduce || s.length < 2) return;
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      s[i].classList.remove('on'); i = (i + 1) % s.length; s[i].classList.add('on');
    }, 6000);
  });

  // reveal (rAF on scroll, with stagger inside a group)
  safe(() => {
    const els = $$('[data-r]');
    els.forEach(el => {
      const sibs = $$('[data-r]', el.parentElement).filter(x => x.parentElement === el.parentElement);
      el.style.setProperty('--d', (Math.max(0, sibs.indexOf(el)) * 0.08) + 's');
    });
    let tick = false;
    const check = () => {
      tick = false;
      const vh = innerHeight;
      els.forEach(el => { if (!el.classList.contains('in') && el.getBoundingClientRect().top < vh * 0.94) el.classList.add('in'); });
    };
    const onS = () => { if (!tick) { tick = true; requestAnimationFrame(check); } };
    addEventListener('scroll', onS, { passive: true }); addEventListener('resize', onS);
    check(); setTimeout(check, 300);
  });

  // calc
  safe(() => {
    const M = $('#cM'), Y = $('#cY'), R = $('#cR'), N = $('#cName');
    if (!M) return;
    const fmt = n => Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ') + ' ₽';
    const yw = n => n + (n % 10 === 1 && n !== 11 ? ' год' : (n % 10 >= 2 && n % 10 <= 4 && (n < 10 || n > 20)) ? ' года' : ' лет');
    const rows = $('#rows'), sum = $('#sum'), txt = $('#sumTxt'), st = $('#stamp');
    let shown = 373750, raf;
    const tween = to => {
      cancelAnimationFrame(raf);
      const from = shown, t0 = performance.now();
      const step = t => {
        const p = Math.min(1, (t - t0) / (reduce ? 1 : 500));
        shown = from + (to - from) * (1 - Math.pow(1 - p, 3));
        sum.textContent = fmt(shown);
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const render = () => {
      const m = +M.value, y = +Y.value, rate = +R.value / 100 / 12;
      $('#oM').textContent = fmt(m); $('#oY').textContent = yw(y); $('#oR').textContent = R.value + ' %';
      let html = '', total = 0, interest = 0;
      for (let yr = 1; yr <= y; yr++) {
        const n = 12 * yr;
        interest = m * (+R.value / 100 / 12) * n * (n - 1) / 2;
        total = m * n + interest;
        html += `<tr class="new" style="--i:${yr - 1}"><td>${yr}</td><td>${fmt(m * n)}</td><td>${fmt(interest)}</td><td>${fmt(total)}</td></tr>`;
      }
      rows.innerHTML = html;
      const paid = m * 12 * y, name = N.value.trim();
      $('#cap').textContent = name ? 'Записи по счёту: ' + name : 'Записи по счёту';
      txt.textContent = '';
      const bold = s => { const e = document.createElement('b'); e.textContent = s; return e; };
      txt.append(name ? name + ', при' : 'При', ' взносе ' + fmt(m) + ' в месяц за ' + yw(y) + ' ваших денег будет ', bold(fmt(paid)), '. При допущении ', bold(R.value + ' %'), ' годовых доход за счёт процента от взноса - ', bold(fmt(interest)), '.');
      const bal = total;
      tween(bal);
    };
    [M, Y, R, N].forEach(e => e.addEventListener('input', render));
    [M, Y, R].forEach(e => e.addEventListener('change', () => {
      st.classList.remove('hit'); void st.getBoundingClientRect(); st.classList.add('hit');
    }));
    render();
  });

  // carousel
  safe(() => {
    const tr = $('#track'), bar = $('#progBar');
    if (!tr) return;
    const prog = () => {
      const max = tr.scrollWidth - tr.clientWidth, p = max > 0 ? tr.scrollLeft / max : 0;
      const w = bar.parentElement.clientWidth * 0.8;
      bar.style.marginLeft = (p * w) + 'px';
    };
    tr.addEventListener('scroll', prog, { passive: true }); prog();
    const step = () => tr.firstElementChild.getBoundingClientRect().width + 32;
    $('#prev').addEventListener('click', () => tr.scrollBy({ left: -step(), behavior: 'smooth' }));
    $('#next').addEventListener('click', () => tr.scrollBy({ left: step(), behavior: 'smooth' }));
    let down = false, sx = 0, sl = 0;
    tr.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = tr.scrollLeft; tr.style.scrollSnapType = 'none'; tr.style.cursor = 'grabbing'; });
    addEventListener('pointermove', e => { if (down) tr.scrollLeft = sl - (e.clientX - sx); });
    addEventListener('pointerup', () => { if (!down) return; down = false; tr.style.scrollSnapType = ''; tr.style.cursor = ''; });
  });

  // tier buttons set the form select
  $$('[data-tier]').forEach(a => {
    const link = (TARIFF_LINKS[a.dataset.tier] || '').trim();
    if (link) { a.href = link; a.target = '_blank'; a.rel = 'noopener'; return; }
    a.addEventListener('click', () => { const s = $('#tierSel'); if (s) s.value = a.dataset.tier; });
  });

  // phone mask (only when input looks like a phone)
  // Preserve the full value during typing and paste. Format a complete local number on blur.
  function leadPhoneValue(raw) {
    const s = String(raw || '').trim();
    if (!/^\+?[\d\s().–—-]+$/.test(s)) return '';
    const digits = s.replace(/\D/g, '');
    if (s.startsWith('+')) {
      if (digits.startsWith('7')) return digits.length === 11 ? s : '';
      return /^[1-9]\d{7,14}$/.test(digits) ? s : '';
    }
    if (/^[78]\d{10}$/.test(digits)) return '+7' + digits.slice(1);
    if (/^[349]\d{9}$/.test(digits)) return '+7' + digits;
    return '';
  }
  function finishLeadPhone(field) {
    const phone = leadPhoneValue(field.value);
    if (!phone) return;
    if (!phone.startsWith('+7')) return;
    const d = phone.replace(/\D/g, '');
    field.value = '+7 (' + d.slice(1, 4) + ') ' + d.slice(4, 7) + '-' + d.slice(7, 9) + '-' + d.slice(9);
  }
  document.querySelectorAll('#leadForm input[name="phone"]').forEach(field => {
    field.addEventListener('blur', () => finishLeadPhone(field));
  });

  // form
  const form = $('#leadForm');
  let leadPending = false;
  const leadFeedback = document.getElementById('leadFormStatus');
  function showLeadStatus(message, field, fallback) {
    if (!leadFeedback) return;
    leadFeedback.hidden = !message;
    leadFeedback.textContent = message;
    if (fallback) {
      const link = document.createElement('a');
      link.href = fallback.href;
      link.textContent = fallback.label;
      link.style.cssText = 'display:inline-block;padding:8px 0;color:inherit;text-decoration:underline;text-underline-offset:3px';
      if (link.protocol === 'https:') {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      leadFeedback.append(document.createElement('br'), link);
    }
    if (field) {
      field.setAttribute('aria-invalid', 'true');
      field.focus();
    }
  }
  form?.addEventListener('input', e => {
    e.target.removeAttribute('aria-invalid');
    if (!leadPending) showLeadStatus('');
  });
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const phoneInput = e.currentTarget.elements.namedItem('phone');
    const dial = leadPhoneValue(phoneInput.value);
    if (dial && !phoneInput.value.trim().startsWith('+')) phoneInput.value = dial;
    if (leadPending) return;
    const btn = form.querySelector('button[type="submit"]');
    const label = btn;
    const orig = label.textContent;
    const payload = Object.fromEntries(new FormData(form));
    if (payload._gotcha) return;
    const fields = form.elements;
    const contact = (payload.phone || '').trim();
    const validPhone = !!dial;
    payload.name = (payload.name || '').trim();
    if (!payload.name) return showLeadStatus('Укажите, как к вам обращаться.', fields.namedItem('name'));
    const username = contact.replace(/^(?:(?:https?:\/\/)?t\.me\/|@)/i, '').replace(/\/$/, '');
    const telegram = /^[a-z][a-z0-9_]{2,31}$/i.test(username);
    if (!validPhone && !telegram) {
      return showLeadStatus('Укажите полный номер телефона или имя пользователя Telegram, например @primer.', fields.namedItem('phone'));
    }
    payload.phone = contact;
    if (!fields.namedItem('consent').checked) {
      return showLeadStatus('Для отправки заявки отметьте согласие на обработку персональных данных.', fields.namedItem('consent'));
    }
    delete payload.consent;
    payload.comment = 'Тариф: ' + payload.tier;
    leadPending = true;
    btn.disabled = true;
    label.textContent = 'Отправляем…';
    showLeadStatus('');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {

      const response = await fetch(LEAD_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify(withChecklistSource(payload)),
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const receipt = await response.json();
      if (!receipt || receipt.ok !== true) throw new Error('No delivery confirmation');
    } catch (error) {
      const message = error.name === 'AbortError'
        ? 'Сервер не подтвердил получение заявки. Введённые данные остались в форме.'
        : 'Не удалось подтвердить отправку. Данные остались в форме. Попробуйте ещё раз.';
      showLeadStatus(message, null, null);
      return;
    } finally {
      clearTimeout(timeout);
      leadPending = false;
      label.textContent = orig;
      btn.disabled = false;
    }
    form.reset();
    try { ym(114668679, 'reachGoal', 'lead_submit'); } catch (e) {}
    showLeadStatus('Заявка отправлена.');
  });

  // cookie notice (Yandex Metrica is used; remembers that the notice was closed)
  const ck = $('#cookie');
  if (ck) {
    let seen = false;
    try { seen = localStorage.getItem('cookie_ok') === '1'; } catch (e) {}
    if (!seen) ck.hidden = false;
    $('#cookieOk').addEventListener('click', () => { ck.hidden = true; try { localStorage.setItem('cookie_ok', '1'); } catch (e) {} });
  }
})();
