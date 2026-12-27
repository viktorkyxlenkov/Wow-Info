document.documentElement.classList.remove('no-js');
document.documentElement.classList.add('js');

/* ===== Часы под гербом (как на WoW Prime) ===== */
const crestTime = document.getElementById('crestTime');
if (crestTime) {
  const tickClock = () => {
    const d = new Date();
    crestTime.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  };
  tickClock();
  setInterval(tickClock, 20000);
}

/* ===== Герой: переключатель эпох ===== */
const HERO = {
  midnight: 'Команда WoW объяснила перенос патча 12.2: Eclipse выйдет в середине февраля, а сезон 1 продлится до 2 февраля. Подробности и новые сроки — в обращении разработчиков.',
  forever: 'Blizzard анонсировала WoW: Forever — Hardcore стартует 4 февраля. Одна жизнь на персонажа, новые правила сезона и награды, которые можно забрать до финала. А 14 января — Fury of the Sunwell.'
};
const storyBtns = Array.from(document.querySelectorAll('.choice'));
const heroPitch = document.getElementById('heroPitch');
storyBtns.forEach((b) => b.addEventListener('click', () => {
  storyBtns.forEach((x) => x.classList.toggle('is-on', x === b));
  if (HERO[b.dataset.story]) heroPitch.textContent = HERO[b.dataset.story];
}));

/* ===== Атлас рубрик ===== */
const ATLAS = {
  up: { img: 'Img/home/keyart-midnight.jpg', pos: '50% 38%', num: '01 / 05 · 32 материала', title: 'Обновления Midnight',
    text: 'Eclipse, сезон 1, рейды и Mythic+: всё, что происходит с актуальной версией игры — с датами и ссылками на первоисточники.' },
  pa: { img: 'Img/home/xalatath.jpg', pos: '50% 16%', num: '02 / 05 · 48 материалов', title: 'Патчи и хотфиксы',
    text: 'Горячие исправления 21 декабря для Midnight, Mists of Pandaria, Season of Discovery и Hardcore — коротко о главном.' },
  cl: { img: 'Img/home/eversong.jpg', pos: '50% 50%', num: '03 / 05 · 26 материалов', title: 'Forever и Hardcore',
    text: 'WoW: Forever стартует 4 февраля: одна жизнь на персонажа, правила сезона и награды. Плюс Fury of the Sunwell 14 января.' },
  ev: { img: 'Img/home/silvermoon.jpg', pos: '50% 50%', num: '04 / 05 · 18 материалов', title: 'События и праздники',
    text: 'Зимний Покров с 25 декабря по 2 января, Торговый пост нового месяца и праздничные скидки до 50%.' },
  dg: { img: 'Img/home/wow-weekly.jpg', pos: '50% 45%', num: '05 / 05 · 12 выпусков', title: 'Дайджест недели',
    text: 'WoW Weekly № 51: Hardcore, финал сезона Midnight и Торговый пост. Коротко о датах января и наградах.' }
};
const aiBtns = Array.from(document.querySelectorAll('.ai'));
aiBtns.forEach((b) => b.addEventListener('click', () => {
  const d = ATLAS[b.dataset.key];
  if (!d) return;
  aiBtns.forEach((x) => x.classList.toggle('is-on', x === b));
  const img = document.getElementById('avImg');
  img.style.objectPosition = d.pos;
  img.src = d.img;
  document.getElementById('avNum').textContent = d.num;
  document.getElementById('avTitle').textContent = d.title;
  document.getElementById('avText').textContent = d.text;
}));

/* ===== Зал славы: переключатель периода ===== */
const LADDER = {
  week: [
    { pos: 1, icon: 'Img/icons/wow-midnight.svg', title: 'Eclipse перенесён на середину февраля — обращение команды WoW', sub: 'Обновления · 6 мин', rub: 'up', rubName: 'Midnight', views: '2 480' },
    { pos: 2, icon: 'Img/icons/trade-engineering.jpg', title: 'Горячие исправления 21 декабря: Midnight, Classic и Hardcore', sub: 'Патчи · 3 мин', rub: 'pa', rubName: 'Патчи', views: '1 510' },
    { pos: 3, icon: 'Img/icons/wow-forever.svg', title: 'Hardcore в WoW: Forever стартует 4 февраля', sub: 'Forever · 5 мин', rub: 'cl', rubName: 'Forever', views: '860' },
    { pos: 4, icon: 'Img/icons/inv-misc-gift-01.jpg', title: 'Зимний Покров: подарки под деревом с 25 декабря', sub: 'События · 4 мин', rub: 'ev', rubName: 'События', views: '380' },
    { pos: 5, icon: 'Img/icons/inv-misc-coin-01.jpg', title: 'Скидки до 50% до 5 января: питомцы, маунты и услуги', sub: 'Магазин · 2 мин', rub: 'sh', rubName: 'Магазин', views: '160' }
  ],
  month: [
    { pos: 1, icon: 'Img/icons/wow-forever.svg', title: 'Hardcore в WoW: Forever стартует 4 февраля', sub: 'Forever · 5 мин', rub: 'cl', rubName: 'Forever', views: '6 840' },
    { pos: 2, icon: 'Img/icons/wow-midnight.svg', title: 'Eclipse перенесён на середину февраля — обращение команды WoW', sub: 'Обновления · 6 мин', rub: 'up', rubName: 'Midnight', views: '5 920' },
    { pos: 3, icon: 'Img/icons/trade-engineering.jpg', title: 'Горячие исправления 21 декабря: Midnight, Classic и Hardcore', sub: 'Патчи · 3 мин', rub: 'pa', rubName: 'Патчи', views: '4 310' },
    { pos: 4, icon: 'Img/icons/inv-misc-book-09.jpg', title: 'WoW Weekly № 51: Hardcore, финал сезона Midnight и Торговый пост', sub: 'Дайджест · 7 мин', rub: 'dg', rubName: 'Дайджест', views: '2 050' },
    { pos: 5, icon: 'Img/icons/inv-misc-gift-01.jpg', title: 'Зимний Покров: подарки под деревом с 25 декабря', sub: 'События · 4 мин', rub: 'ev', rubName: 'События', views: '1 180' }
  ]
};
const RUBCOL = { up: 'c-up', pa: 'c-pa', cl: 'c-cl', ev: 'c-ev', sh: 'c-sh', dg: 'c-dg' };
const ladBody = document.getElementById('ladBody');
function renderLadder(period) {
  const rows = LADDER[period] || LADDER.week;
  ladBody.innerHTML = rows.map((r) => {
    const ic = r.icon.endsWith('.svg') ? '' : '';
    return '<tr' + (r.pos <= 3 ? ' class="top"' : '') + '>' +
      '<td class="pos">' + r.pos + '</td>' +
      '<td><span class="who"><img src="' + r.icon + '" alt="">' +
      '<span><b>' + r.title + '</b><small>' + r.sub + '</small></span></span></td>' +
      '<td><span class="rb ' + RUBCOL[r.rub] + '">' + r.rubName + '</span></td>' +
      '<td class="views">' + r.views + '</td></tr>';
  }).join('');
}
renderLadder('week');
const periodBtns = Array.from(document.querySelectorAll('.pill'));
periodBtns.forEach((b) => b.addEventListener('click', () => {
  periodBtns.forEach((x) => x.classList.toggle('is-on', x === b));
  renderLadder(b.dataset.period);
}));

/* ===== Возможности портала (табы) ===== */
const FEATS = {
  search: { lbl: 'Поиск по новостям', title: 'Найдите материал за секунду',
    list: ['Поиск по заголовку, рубрике и дате публикации', 'Подсветка совпадений прямо в ленте новостей', 'История запросов сохраняется в кабинете читателя'], btn: 'Открыть поиск' },
  cabinet: { lbl: 'Личный кабинет', title: 'Закладки и уведомления',
    list: ['Сохраняйте материалы в закладки и читайте позже', 'Уведомления о патчах, хотфиксах и событиях', 'Единый вход для форума и комментариев'], btn: 'Войти в кабинет' },
  forum: { lbl: 'Форум портала', title: 'Обсуждения без лишнего шума',
    list: ['Темы по рубрикам: патчи, эпохи, события', 'Гайды и билды от читателей портала', 'Жалобы и предложения — напрямую редакции'], btn: 'Перейти на форум' },
  rubrics: { lbl: 'Рубрики и разделы', title: 'Пять рубрик вместо ленты',
    list: ['Обновления Midnight и Патчи', 'Forever и Hardcore, События и Магазин', 'Дайджест недели WoW Weekly'], btn: 'Открыть атлас рубрик' },
  tags: { lbl: 'Теги и метки', title: 'Всё связано между собой',
    list: ['Метки #midnight, #eclipse, #hardcore, #forever', 'Переход по тегу собирает подборку материалов', 'Удобно следить за одной темой, а не за всем сразу'], btn: 'Смотреть темы недели' }
};
const featTabs = Array.from(document.querySelectorAll('.tab'));
const fLbl = document.getElementById('fLbl'), fTitle = document.getElementById('fTitle'), fList = document.getElementById('fList'), fBtn = document.getElementById('fBtn');
featTabs.forEach((b) => b.addEventListener('click', () => {
  const d = FEATS[b.dataset.feat];
  if (!d) return;
  featTabs.forEach((x) => x.classList.toggle('is-on', x === b));
  fLbl.textContent = d.lbl;
  fTitle.textContent = d.title;
  fList.innerHTML = d.list.map((t) => '<li>' + t + '</li>').join('');
  fBtn.textContent = d.btn;
  fBtn.setAttribute('href', b.dataset.feat === 'rubrics' ? '#atlas' : b.dataset.feat === 'forum' ? '#forum' : '#cab');
}));

/* ===== Обратный отсчёт до Eclipse ===== */
const TARGET = new Date('2027-02-15T00:00:00+03:00').getTime();
const cd = { d: document.getElementById('cdD'), h: document.getElementById('cdH'), m: document.getElementById('cdM'), s: document.getElementById('cdS') };
function pad(n) { return String(n).padStart(2, '0'); }
function tickCountdown() {
  let left = Math.max(0, TARGET - Date.now());
  const days = Math.floor(left / 86400000); left -= days * 86400000;
  const hours = Math.floor(left / 3600000); left -= hours * 3600000;
  const mins = Math.floor(left / 60000); left -= mins * 60000;
  const secs = Math.floor(left / 1000);
  cd.d.textContent = pad(days); cd.h.textContent = pad(hours); cd.m.textContent = pad(mins); cd.s.textContent = pad(secs);
}
tickCountdown();
setInterval(tickCountdown, 1000);

/* ===== Появление секций ===== */
const reveals = Array.from(document.querySelectorAll('.reveal'));
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.1 });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('is-in'));
}

/* ===== Мобильное меню ===== */
const burger = document.getElementById('burgerBtn');
const mnav = document.getElementById('mnav');
burger.addEventListener('click', () => {
  const open = mnav.classList.toggle('is-open');
  burger.setAttribute('aria-expanded', String(open));
});
mnav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
  mnav.classList.remove('is-open');
  burger.setAttribute('aria-expanded', 'false');
}));

/* ===== Поиск (переход к ленте) ===== */
document.getElementById('searchBtn').addEventListener('click', () => {
  document.getElementById('news').scrollIntoView({ behavior: 'smooth' });
  const main = document.querySelector('.news-main');
  if (main) {
    main.style.transition = 'box-shadow .4s';
    main.style.boxShadow = '0 0 0 2px rgba(233,201,138,.55)';
    setTimeout(() => { main.style.boxShadow = ''; }, 1400);
  }
});
