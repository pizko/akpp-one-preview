/* АКПП-ONE — сцена «сборка коробки» и слайдер первого экрана. */
(function () {
  'use strict';
  var doc = document, NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function easeInOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  /* ---------- SVG-примитивы ---------- */
  function el(tag, attrs, parent) {
    var e = doc.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function f(n) { return Math.round(n * 10) / 10; }
  // зубчатый контур: n зубьев, внешний радиус ro, радиус впадин ri
  function gearD(cx, cy, n, ro, ri) {
    var d = '', step = Math.PI * 2 / n;
    for (var i = 0; i < n; i++) {
      var a = i * step, p = [
        [ri, a], [ro, a + step * .18], [ro, a + step * .45], [ri, a + step * .63]
      ];
      p.forEach(function (q, j) { d += (i === 0 && j === 0 ? 'M' : 'L') + f(cx + q[0] * Math.cos(q[1])) + ' ' + f(cy + q[0] * Math.sin(q[1])); });
    }
    return d + 'Z';
  }
  function circleD(cx, cy, r) { return 'M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0Z'; }

  var svg = $('[data-gb]');
  var parts = [];
  // part: группа, которая «прилетает» на место
  function part(cx, cy, opt, parent) {
    var g = el('g', { 'class': 'part' }, parent || svg);
    var inner = el('g', opt && opt.spin ? { 'class': 'spin ' + opt.spin } : {}, g);
    parts.push({ g: g, cx: cx, cy: cy, order: opt && opt.order || 0 });
    return inner;
  }

  function build() {
    var CY = 380;
    // корпус: колокол, основной картер, хвостовик
    var house = part(600, 380, { order: 9 });
    el('path', { 'class': 's', d: 'M110 140 Q70 140 70 190 L70 570 Q70 620 110 620 L400 620 L430 570 L1000 570 L1010 460 L1130 460 Q1150 460 1150 440 L1150 320 Q1150 300 1130 300 L1010 300 L1000 190 L430 190 L400 140 Z' }, house);
    el('path', { 'class': 's2 dash', d: 'M420 196 L420 564 M1004 200 L1004 560 M90 380 H1170' }, house);
    // болты фланцев
    var bolts = part(600, 380, { order: 10 });
    [160, 240, 320, 440, 520, 600].forEach(function (y) { el('circle', { 'class': 's2', cx: 420, cy: y, r: 6 }, bolts); });
    [230, 330, 430, 530].forEach(function (y) { el('circle', { 'class': 's2', cx: 1004, cy: y, r: 5 }, bolts); });
    [120, 200, 280, 360].forEach(function (x) { el('circle', { 'class': 's2', cx: x, cy: 140, r: 5 }, bolts); el('circle', { 'class': 's2', cx: x, cy: 620, r: 5 }, bolts); });

    // вал
    var shaft = part(700, CY, { order: 0 });
    el('rect', { 'class': 'f', x: 240, y: CY - 11, width: 925, height: 22, rx: 4 }, shaft);
    for (var x = 1110; x < 1160; x += 8) el('line', { 'class': 's2', x1: x, y1: CY - 11, x2: x, y2: CY + 11 }, shaft);

    // гидротрансформатор
    var tc = part(245, CY, { spin: 'spin-cw', order: 1 });
    el('circle', { 'class': 'f', cx: 245, cy: CY, r: 158 }, tc);
    el('circle', { 'class': 's2 dash', cx: 245, cy: CY, r: 146 }, tc);
    el('circle', { 'class': 's', cx: 245, cy: CY, r: 112 }, tc);
    for (var i = 0; i < 30; i++) {
      var a = i * Math.PI * 2 / 30, a2 = a + .32;
      el('path', { 'class': 's2', d: 'M' + f(245 + 62 * Math.cos(a)) + ' ' + f(CY + 62 * Math.sin(a)) + ' Q' + f(245 + 100 * Math.cos(a + .12)) + ' ' + f(CY + 100 * Math.sin(a + .12)) + ' ' + f(245 + 140 * Math.cos(a2)) + ' ' + f(CY + 140 * Math.sin(a2)) }, tc);
    }
    el('circle', { 'class': 'f', cx: 245, cy: CY, r: 46 }, tc);
    el('path', { 'class': 'fr2', d: gearD(245, CY, 20, 40, 34) }, tc);
    for (i = 0; i < 6; i++) { a = i * Math.PI / 3; el('circle', { 'class': 's2', cx: f(245 + 130 * Math.cos(a)), cy: f(CY + 130 * Math.sin(a)), r: 5 }, tc); }

    // планетарные ряды
    function planetary(cx, rRing, rSun, rPl, order) {
      var ring = part(cx, CY, { order: order + .6 });
      el('path', { 'class': 'f', 'fill-rule': 'evenodd', d: circleD(cx, CY, rRing + 14) + gearD(cx, CY, Math.round(rRing / 2.6), rRing - 8, rRing) }, ring);
      var orbit = el('g', { 'class': 'orbit' }, svg);
      orbit.style.transformOrigin = cx + 'px ' + CY + 'px';
      var orbitR = rSun + rPl - 2;
      for (var k = 0; k < 3; k++) {
        var a = -Math.PI / 2 + k * Math.PI * 2 / 3, px = cx + orbitR * Math.cos(a), py = CY + orbitR * Math.sin(a);
        var pl = part(px, py, { spin: 'spin-ccw', order: order + .2 + k * .1 }, orbit);
        el('path', { 'class': 'f', d: gearD(px, py, Math.round(rPl / 2.4), rPl, rPl - 7) }, pl);
        el('circle', { 'class': 's2', cx: f(px), cy: f(py), r: 7 }, pl);
      }
      var sun = part(cx, CY, { spin: 'spin-fast', order: order });
      el('path', { 'class': 'f', d: gearD(cx, CY, Math.round(rSun / 2.2), rSun, rSun - 7) }, sun);
      el('circle', { 'class': 'fr', cx: cx, cy: CY, r: 9 }, sun);
    }
    planetary(560, 116, 34, 40, 2);
    planetary(866, 92, 28, 31, 5);

    // пакет фрикционов
    for (i = 0; i < 7; i++) {
      var disc = part(706 + i * 9, CY, { order: 3.5 + i * .12 });
      el('rect', { 'class': i % 2 ? 's' : 'fr', x: 704 + i * 9, y: 236, width: 4.5, height: 288, rx: 2 }, disc);
    }

    // выходная шестерня
    var out = part(1076, CY, { spin: 'spin-cw', order: 7 });
    el('path', { 'class': 'f', d: gearD(1076, CY, 18, 52, 45) }, out);
    el('circle', { 'class': 's', cx: 1076, cy: CY, r: 18 }, out);

    // гидроблок с каналами и соленоидами
    var vb = part(710, 625, { order: 8 });
    el('rect', { 'class': 'f', x: 470, y: 586, width: 480, height: 78, rx: 6 }, vb);
    el('path', { 'class': 's2', d: 'M490 606 H620 V640 H700 V606 H780 M800 606 H930 M490 646 H580 M720 646 H930 M640 620 V660' }, vb);
    for (i = 0; i < 4; i++) {
      var sol = part(540 + i * 110, 690, { order: 8.4 + i * .1 });
      el('rect', { 'class': 's', x: 518 + i * 110, y: 672, width: 44, height: 36, rx: 8 }, sol);
      el('rect', { 'class': 'fr', x: 532 + i * 110, y: 708, width: 16, height: 8, rx: 2 }, sol);
    }
    var pan = part(710, 735, { order: 8.9 });
    el('path', { 'class': 's dash', d: 'M455 724 L470 744 H950 L965 724' }, pan);

    // подписи — появляются после сборки, ведут на услуги
    var L = el('g', { 'class': 'lbl' }, svg);
    [
      ['Гидротрансформатор', 'https://akpp-one.ru/uslugi/remont-gidrotransformatorov/', [245, 236], [150, 92], 'start'],
      ['Планетарный ряд', 'https://akpp-one.ru/uslugi/remont-akpp/', [560, 266], [470, 92], 'start'],
      ['Пакет фрикционов', 'https://akpp-one.ru/uslugi/remont-akpp/', [724, 240], [790, 140], 'start'],
      ['Гидроблок', 'https://akpp-one.ru/uslugi/remont-gidroblokov/', [930, 620], [1010, 712], 'start']
    ].forEach(function (d) {
      var a = el('a', { href: d[1] }, L);
      el('polyline', { points: d[2][0] + ',' + d[2][1] + ' ' + d[2][0] + ',' + (d[3][1] + 8) + ' ' + (d[3][0] - 10) + ',' + (d[3][1] + 8) }, a);
      el('circle', { cx: d[2][0], cy: d[2][1], r: 4 }, a);
      var t = el('text', { x: d[3][0], y: d[3][1] + 14 }, a);
      t.textContent = d[0];
    });

    // разброс: детерминированный, чтобы картинка была одинаковой при каждой загрузке
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    var maxOrder = 0;
    parts.forEach(function (p) {
      if (p.order >= 9) { // корпус и болты: чуть смещены и повёрнуты, «раскрыты»
        p.dx = (rnd() - .5) * 160; p.dy = -60 - rnd() * 80; p.rot = (rnd() - .5) * 30; p.sc = .82;
      } else { // остальные детали: в случайной точке сцены, не за её краями
        p.dx = 90 + rnd() * 1020 - p.cx; p.dy = 70 + rnd() * 620 - p.cy;
        p.rot = (rnd() - .5) * 240; p.sc = .5 + rnd() * .4;
      }
      p.ph = rnd() * 6.28;
      if (p.order > maxOrder) maxOrder = p.order;
    });
    parts.forEach(function (p) { p.k = p.order / maxOrder; });
    return L;
  }

  var labels = build();

  /* ---------- сцена: прокрутка ---------- */
  var hero = $('[data-hero]'), frame = $('[data-frame]'), hint = $('[data-hint]');
  var assembled = -1, lit = true, t0 = performance.now();

  function setAssembly(a, time) {
    var drift = a < .999 ? (1 - a) : 0;
    parts.forEach(function (p) {
      var local = easeInOut(clamp((a - p.k * .55) / .45));
      var inv = 1 - local;
      var fx = drift ? Math.sin(time / 1400 + p.ph) * 10 * inv : 0, fy = drift ? Math.cos(time / 1700 + p.ph) * 8 * inv : 0;
      var s = p.sc + (1 - p.sc) * local;
      p.g.setAttribute('transform',
        'translate(' + f(p.cx + p.dx * inv + fx) + ' ' + f(p.cy + p.dy * inv + fy) + ') rotate(' + f(p.rot * inv) + ') scale(' + Math.round(s * 1000) / 1000 + ') translate(' + -p.cx + ' ' + -p.cy + ')');
      p.g.style.opacity = (.55 + .45 * local).toFixed(3);
    });
    svg.classList.toggle('is-run', a >= .999);
  }

  function progress() {
    var r = hero.getBoundingClientRect(), span = r.height - window.innerHeight;
    return span > 0 ? clamp(-r.top / span) : 1;
  }

  var raf = 0, inView = true, lastP = -1;
  function frameTick(now) {
    raf = 0;
    var p = progress();
    var a = clamp(p / .6);
    if (a < .999 || p !== lastP || assembled !== a) setAssembly(a, now);
    assembled = a; lastP = p;
    labels.style.opacity = clamp((p - .6) / .08).toFixed(3);
    hint.style.opacity = (1 - clamp(p / .08)).toFixed(3);
    if (!lit && p >= .8) setLit(true);
    else if (lit && p < .76) setLit(false);
    if (inView && a < .999) raf = requestAnimationFrame(frameTick); // медленный дрейф деталей, пока коробка не собрана
  }
  function request() { if (!raf) raf = requestAnimationFrame(frameTick); }

  /* ---------- слайдер ---------- */
  var SLIDES = [
    { kicker: 'Москва, две мастерские', title: 'Ремонт АКПП, вариаторов и DSG в Москве', lead: 'Институтский проезд и Никулинская улица. Ежедневно 9:00–21:00. Первичная диагностика бесплатно.' },
    { kicker: 'Перед ремонтом', title: 'Бесплатная диагностика коробки', lead: 'Компьютерная и механическая. После неё называем стоимость и срок — до начала работ.' },
    { kicker: 'Оплата', title: 'Рассрочка 0% до 12 месяцев', lead: 'Ремонт коробки можно разбить на платежи без процентов и переплат.' }
  ];
  var SLIDE_MS = 6500;
  var copy = $('.hero__copy'), kicker = $('[data-kicker]'), title = $('[data-title]'), lead = $('[data-lead]');
  var photos = $$('[data-photos] img'), tabs = $$('.tab'), pauseBtn = $('[data-pause]');
  var cur = 0, timer = 0, userPaused = reduce, focusIn = false, pageVis = !doc.hidden;
  hero.style.setProperty('--slide-ms', SLIDE_MS + 'ms');

  function playing() { return lit && !userPaused && !focusIn && pageVis; }
  function schedule() {
    clearTimeout(timer);
    hero.classList.toggle('is-playing', lit && !userPaused);
    hero.classList.toggle('is-paused', !playing());
    if (playing()) timer = setTimeout(function () { go(cur + 1); }, SLIDE_MS);
  }
  function restartBar() {
    var b = tabs[cur].querySelector('i'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  }
  function go(n, instant) {
    n = (n + SLIDES.length) % SLIDES.length;
    if (n === cur && !instant) { schedule(); return; }
    photos[cur].classList.remove('is-on'); tabs[cur].classList.remove('is-on'); tabs[cur].setAttribute('aria-pressed', 'false');
    cur = n;
    photos[cur].classList.add('is-on'); tabs[cur].classList.add('is-on'); tabs[cur].setAttribute('aria-pressed', 'true');
    var s = SLIDES[cur];
    function apply() { kicker.textContent = s.kicker; title.textContent = s.title; lead.textContent = s.lead; copy.classList.remove('is-swap'); }
    if (instant || reduce) apply(); else { copy.classList.add('is-swap'); setTimeout(apply, 320); }
    restartBar(); schedule();
  }
  function setLit(on) {
    lit = on;
    frame.classList.toggle('is-lit', on);
    if (!on && cur !== 0) go(0, true);
    if (on) restartBar();
    schedule();
  }
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { go(i); }); });
  $('[data-prev]').addEventListener('click', function () { go(cur - 1); });
  $('[data-next]').addEventListener('click', function () { go(cur + 1); });
  pauseBtn.addEventListener('click', function () {
    userPaused = !userPaused;
    pauseBtn.setAttribute('aria-pressed', String(userPaused));
    pauseBtn.setAttribute('aria-label', userPaused ? 'Включить автопереключение' : 'Остановить автопереключение');
    if (!userPaused) restartBar();
    schedule();
  });
  var ctrl = $('[data-ctrl]');
  ctrl.addEventListener('focusin', function () { focusIn = true; schedule(); });
  ctrl.addEventListener('focusout', function (e) { if (!ctrl.contains(e.relatedTarget)) { focusIn = false; restartBar(); schedule(); } });
  doc.addEventListener('visibilitychange', function () { pageVis = !doc.hidden; if (pageVis) restartBar(); schedule(); });
  // свайп по фото на телефоне
  var stage = $('[data-stage]'), sx = null, sy = null;
  stage.style.touchAction = 'pan-y';
  stage.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; } });
  stage.addEventListener('pointerup', function (e) {
    if (sx === null || !lit) { sx = null; return; }
    var dx = e.clientX - sx, dy = e.clientY - sy; sx = sy = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) go(cur + (dx < 0 ? 1 : -1));
  });


  /* ---------- карусель марок: бесшовная лента ---------- */
  $$('.marquee__track').forEach(function (t) {
    var items = Array.prototype.slice.call(t.children);
    items.forEach(function (a) { var c = a.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; t.appendChild(c); });
  });

  /* ---------- форма заявки (тот же приёмник, что у akpp-one.ru) ---------- */
  var form = $('[data-form]');
  if (form) {
    var API = 'https://deltamoscow.ru/cms/api/bookings';
    var note = $('[data-note]', form), qEl = $('[data-captcha-q]', form), capA = 0, capB = 0;
    function newCap() { capA = 1 + Math.floor(Math.random() * 9); capB = 1 + Math.floor(Math.random() * 9); qEl.textContent = capA + ' + ' + capB + ' = ?'; }
    function say(m, ok) { note.textContent = m; note.className = 'form__note ' + (ok ? 'ok' : 'err'); }
    function bad(field, m) { field.classList.add('is-bad'); field.focus(); say(m, false); }
    newCap();
    form.addEventListener('input', function (e) { e.target.classList.remove('is-bad'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.website.value) return;
      var name = form.name.value.trim(), phone = form.phone.value.trim();
      if (!name) return bad(form.name, 'Укажите имя.');
      if (phone.replace(/\D/g, '').length < 10) return bad(form.phone, 'Укажите телефон, например +7 999 123-45-67.');
      if (parseInt(form.captcha.value, 10) !== capA + capB) { newCap(); form.captcha.value = ''; return bad(form.captcha, 'Неверный ответ в проверке. Решите новый пример.'); }
      if (!form.consent.checked) return bad(form.consent, 'Подтвердите согласие на обработку данных.');
      var car = form.car.value.trim(), msg = form.message.value.trim();
      var comment = [car ? 'Авто: ' + car : '', msg, 'Страница: превью нового дизайна (GitHub)'].filter(Boolean).join('\n');
      var btn = $('button[type=submit]', form), label = $('span', btn);
      btn.disabled = true; label.textContent = 'Отправляем…';
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: { site: 'akpp', name: name, phone: phone, comment: comment, consent: true, source: 'site-form', status: 'new' } }) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); newCap(); say('Заявка отправлена. Перезвоним в течение 15 минут в рабочее время.', true); })
        .catch(function () { say('Заявка не отправилась. Позвоните: +7 (495) 128-50-55.', false); })
        .then(function () { btn.disabled = false; label.textContent = 'Отправить заявку'; });
    });
  }

  /* ---------- запуск ---------- */
  if (reduce) {
    setAssembly(1, 0); labels.style.opacity = 1; hint.hidden = true;
    pauseBtn.hidden = true; schedule();
  } else {
    setLit(false);
    setAssembly(0, t0);
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { inView = en[0].isIntersecting; if (inView) request(); }).observe(hero);
    request();
  }
})();
