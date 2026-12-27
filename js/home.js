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

/* ===== Герой: переключатель реалмов ===== */
const HERO = {
  crazy: 'Классы и таланты Легиона, охотник на демонов и ключи Mythic+. Начните в героическом T10 и доберитесь до ранга SSS.',
  hardmode: 'Начните с первого уровня. Собирайте перки, впитывайте экипировку, становитесь сильнее и проверяйте сборку в подземельях Mythic+.'
};
const storyBtns = Array.from(document.querySelectorAll('.choice'));
const heroPitch = document.getElementById('heroPitch');
storyBtns.forEach((b) => b.addEventListener('click', () => {
  storyBtns.forEach((x) => x.classList.toggle('is-on', x === b));
  if (HERO[b.dataset.story]) heroPitch.textContent = HERO[b.dataset.story];
}));

/* ===== Кодекс мира: 8 глав ===== */
const ATLAS = {
  cadastre: { img: 'Img/home/silvermoon.jpg', pos: '50% 50%', num: '01 / 08 · Земельный кадастр', title: 'Земельный кадастр',
    text: 'Фермы, шахты, лесопилки и таверны — на торгах. Доход с владений приносит земельные метки, маунтов, питомцев и звание.' },
  wedding: { img: 'Img/home/wow-weekly.jpg', pos: '50% 45%', num: '02 / 08 · Свадьбы', title: 'Свадьбы',
    text: 'Свадьбы персонажей: звание, кольцо для переноса и +5% опыта тому, кто рядом с молодожёнами.' },
  ladder: { img: 'Img/home/keyart-midnight.jpg', pos: '50% 38%', num: '03 / 08 · Ладдер', title: 'Ладдер',
    text: 'Ранги от D до SSS, Mythic+, заточка, перки и время в игре — весь личный прогресс в одной таблице.' },
  db: { img: 'Img/home/xalatath.jpg', pos: '50% 16%', num: '04 / 08 · База знаний', title: 'База знаний',
    text: 'Предметы, НПС, задания и заклинания сервера — быстрый поиск по миру WoW-Info.' },
  voices: { img: 'Img/home/eversong.jpg', pos: '50% 50%', num: '05 / 08 · Голоса Азерота', title: 'Голоса Азерота',
    text: '26 000+ реплик полной русской озвучки ключевых персонажей и событий.' },
  newbie: { img: 'Img/home/silvermoon.jpg', pos: '50% 45%', num: '06 / 08 · Путь новичка', title: 'Путь новичка',
    text: '22 задания для старта на HARDMODE — знакомство с перками, экономикой и механиками сезона.' },
  crucible: { img: 'Img/home/xalatath.jpg', pos: '50% 24%', num: '07 / 08 · Горнило', title: 'Горнило',
    text: 'Сезонные испытания, рейтинги и награды для сильнейших игроков обоих реалмов.' },
  addons: { img: 'Img/home/keyart-midnight.jpg', pos: '50% 50%', num: '08 / 08 · Аддоны', title: 'Аддоны',
    text: 'ElvUI, Details!, Bartender4 и другие сборки, адаптированные под WoW-Info.' }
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

/* ===== Зал славы: переключатель реалма ===== */
const LADDER = {
  crazy: [
    { pos: 1, icon: 'Img/icons/wow-midnight.svg', name: 'Арктанис', sub: 'Паладин · Орда', rank: 'sss', rankName: 'Легенда', key: '+275', extra: '1 000' },
    { pos: 2, icon: 'Img/icons/wow-forever.svg', name: 'Лунарис', sub: 'Друид · Альянс', rank: 'sss', rankName: 'Легенда', key: '+254', extra: '1 000' },
    { pos: 3, icon: 'Img/icons/inv-misc-rune-01.jpg', name: 'Ксалата', sub: 'Жрица · Орда', rank: 'ss', rankName: 'Гранд-мастер', key: '+231', extra: '870' },
    { pos: 4, icon: 'Img/icons/trade-engineering.jpg', name: 'Громобой', sub: 'Воин · Орда', rank: 'ss', rankName: 'Гранд-мастер', key: '+218', extra: '640' },
    { pos: 5, icon: 'Img/icons/inv-misc-book-09.jpg', name: 'Тихий_Клинок', sub: 'Разбойник · Альянс', rank: 's', rankName: 'Гроссмейстер', key: '+196', extra: '512' }
  ],
  hardmode: [
    { pos: 1, icon: 'Img/icons/wow-forever.svg', name: 'Ветеран', sub: 'Охотник · Орда', rank: 'sss', rankName: 'Легенда', key: '+240', extra: '10' },
    { pos: 2, icon: 'Img/icons/inv-misc-rune-01.jpg', name: 'Скиталец', sub: 'Шаман · Альянс', rank: 'ss', rankName: 'Гранд-мастер', key: '+222', extra: '10' },
    { pos: 3, icon: 'Img/icons/trade-engineering.jpg', name: 'Кровавый_Рёв', sub: 'Воин · Орда', rank: 'ss', rankName: 'Гранд-мастер', key: '+205', extra: '9' },
    { pos: 4, icon: 'Img/icons/wow-midnight.svg', name: 'Тень_Луны', sub: 'Друид · Альянс', rank: 's', rankName: 'Гроссмейстер', key: '+188', extra: '8' },
    { pos: 5, icon: 'Img/icons/inv-misc-gift-01.jpg', name: 'Уголёк', sub: 'Маг · Орда', rank: 'a', rankName: 'Эксперт', key: '+164', extra: '7' }
  ]
};
const ladBody = document.getElementById('ladBody');
function renderLadder(realm) {
  const rows = LADDER[realm] || LADDER.crazy;
  ladBody.innerHTML = rows.map((r) => (
    '<tr' + (r.pos <= 3 ? ' class="top"' : '') + '>' +
    '<td class="pos">' + r.pos + '</td>' +
    '<td><span class="who"><img src="' + r.icon + '" alt="">' +
    '<span><b>' + r.name + '</b><small>' + r.sub + '</small></span></span></td>' +
    '<td><span class="rk-chip ' + r.rank + '">' + r.rank.toUpperCase() + '</span><small class="rkn">' + r.rankName + '</small></td>' +
    '<td class="key">' + r.key + '</td>' +
    '<td class="extra">' + r.extra + '</td></tr>'
  )).join('');
}
renderLadder('crazy');
const ladderBtns = Array.from(document.querySelectorAll('.pill'));
ladderBtns.forEach((b) => b.addEventListener('click', () => {
  ladderBtns.forEach((x) => x.classList.toggle('is-on', x === b));
  renderLadder(b.dataset.ladder);
}));

/* ===== Награды за верность (табы) ===== */
const REWARDS = {
  vote: { lbl: 'Голосование · MMOTOP', title: 'Рулетка за голоса',
    list: ['Один голос — одно вращение, копится до семи', '7 дней подряд — плюсом тройной жетон мастерства', 'Камни улучшения и удачи, осколки, эмблемы льда', 'Редкий приз на CRAZY FUN — Dragon Orb 7 уровня'],
    btn: 'Голосовать', href: '#community' },
  chest: { lbl: 'Сундук припасов · 7 дней подряд', title: 'Сундук припасов',
    list: ['Открывается за 7 дней голосования подряд', 'Тройной жетон мастерства и камни улучшения', 'Осколки и эмблемы льда для покупок в магазине', 'Редкий шанс на питомца или маунта сезона'],
    btn: 'Открыть награды', href: '#rewards' },
  shards: { lbl: 'Осколки и камни', title: 'Камни улучшения и удачи',
    list: ['Камни улучшения повышают уровень предметов', 'Камни удачи увеличивают шанс редкой добычи', 'Осколки падают в Mythic+ и на мировых боссах', 'Обмениваются у Хранителя наград'],
    btn: 'Смотреть магазин', href: '#rewards' },
  badges: { lbl: 'Эмблемы Mythic', title: 'Эмблемы Mythic и льда',
    list: ['Эмблема Mythic — валюта магазина рангов', 'Эмблемы льда — награда за голосование и события', 'Рецепты самоцветов, глифы и диадемы рангов', 'Копятся в личном кабинете без срока сгорания'],
    btn: 'К рангам', href: '#ladder' },
  orb: { lbl: 'Редкий приз · CRAZY FUN', title: 'Dragon Orb 7 уровня',
    list: ['Главный приз рулетки голосования', 'Шанс выпадения растёт с серией голосов', 'Даёт редкого дракона-компаньона', 'Выдаётся один раз на аккаунт'],
    btn: 'Крутить рулетку', href: '#community' }
};
const featTabs = Array.from(document.querySelectorAll('.tab'));
const fLbl = document.getElementById('fLbl'), fTitle = document.getElementById('fTitle'), fList = document.getElementById('fList'), fBtn = document.getElementById('fBtn');
featTabs.forEach((b) => b.addEventListener('click', () => {
  const d = REWARDS[b.dataset.feat];
  if (!d) return;
  featTabs.forEach((x) => x.classList.toggle('is-on', x === b));
  fLbl.textContent = d.lbl;
  fTitle.textContent = d.title;
  fList.innerHTML = d.list.map((t) => '<li>' + t + '</li>').join('');
  fBtn.textContent = d.btn;
  fBtn.setAttribute('href', d.href);
}));

/* ===== Обратный отсчёт до мирового события (воскресенье, 20:00) ===== */
const now = new Date();
const eventAt = new Date(now.getTime());
eventAt.setDate(now.getDate() + ((7 - now.getDay()) % 7));
eventAt.setHours(20, 0, 0, 0);
if (eventAt.getTime() <= now.getTime()) eventAt.setDate(eventAt.getDate() + 7);
const EVENT_TS = eventAt.getTime();
const ev = { d: document.getElementById('evD'), h: document.getElementById('evH'), m: document.getElementById('evM'), s: document.getElementById('evS') };
function pad(n) { return String(n).padStart(2, '0'); }
function tickEvent() {
  let left = Math.max(0, EVENT_TS - Date.now());
  const days = Math.floor(left / 86400000); left -= days * 86400000;
  const hours = Math.floor(left / 3600000); left -= hours * 3600000;
  const mins = Math.floor(left / 60000); left -= mins * 60000;
  const secs = Math.floor(left / 1000);
  ev.d.textContent = pad(days); ev.h.textContent = pad(hours); ev.m.textContent = pad(mins); ev.s.textContent = pad(secs);
}
tickEvent();
setInterval(tickEvent, 1000);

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

/* ===== Поиск (переход к хроникам) ===== */
document.getElementById('searchBtn').addEventListener('click', () => {
  document.getElementById('news').scrollIntoView({ behavior: 'smooth' });
  const main = document.querySelector('.news-main');
  if (main) {
    main.style.transition = 'box-shadow .4s';
    main.style.boxShadow = '0 0 0 2px rgba(233,201,138,.55)';
    setTimeout(() => { main.style.boxShadow = ''; }, 1400);
  }
});
