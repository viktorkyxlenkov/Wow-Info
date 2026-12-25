/* WoW-Info — общее поведение портала */
(function () {
  'use strict';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const CLASS_COLORS = {
    'Паладин': '#f48cba',
    'Воин': '#c69b6d',
    'Маг': '#3fc7eb',
    'Шаман': '#3b8ee0',
    'Друид': '#ff7c0a',
    'Жрец': '#e8ecf5',
    'Разбойник': '#fff468',
    'Охотник': '#aad372',
    'Чернокнижник': '#8788ee',
    'Рыцарь смерти': '#d6556b',
    'Охотник на демонов': '#b06ce0'
  };

  const RANKS = {
    SSS: { name: 'Легенда', cls: 'sss' },
    SS: { name: 'Гранд-мастер', cls: 'ss' },
    S: { name: 'Гроссмейстер', cls: 's' },
    A: { name: 'Эксперт', cls: 'a' },
    B: { name: 'Ветеран', cls: 'b' },
    C: { name: 'Боец', cls: 'c' },
    D: { name: 'Новичок', cls: 'd' }
  };

  const LADDER = {
    crazy: [
      { name: 'Sinapsis', cls: 'Паладин', faction: 'Орда', race: 'Эльф крови', rank: 'SSS', key: '+275', extra: '1 000' },
      { name: 'Бустерок', cls: 'Паладин', faction: 'Альянс', race: 'Человек', rank: 'SSS', key: '+254', extra: '346' },
      { name: 'Нескофе', cls: 'Паладин', faction: 'Орда', race: 'Эльф крови', rank: 'SS', key: '+273', extra: '1 000' },
      { name: 'Козя', cls: 'Воин', faction: 'Альянс', race: 'Дворф', rank: 'SS', key: '+273', extra: '163' },
      { name: 'Клубника', cls: 'Паладин', faction: 'Альянс', race: 'Дреней', rank: 'SS', key: '+191', extra: '43' },
      { name: 'Астерия', cls: 'Маг', faction: 'Альянс', race: 'Ночной эльф', rank: 'S', key: '+184', extra: '120' },
      { name: 'Громобой', cls: 'Шаман', faction: 'Орда', race: 'Орк', rank: 'S', key: '+176', extra: '204' },
      { name: 'Тёмный Лист', cls: 'Друид', faction: 'Орда', race: 'Таурен', rank: 'A', key: '+165', extra: '88' },
      { name: 'Лунный Свет', cls: 'Жрец', faction: 'Альянс', race: 'Человек', rank: 'A', key: '+154', extra: '67' },
      { name: 'Вихрь', cls: 'Разбойник', faction: 'Орда', race: 'Нежить', rank: 'A', key: '+150', extra: '41' }
    ],
    hardmode: [
      { name: 'Рейнджер', cls: 'Охотник', faction: 'Альянс', race: 'Ночной эльф', rank: 'SSS', key: '+310', extra: '842' },
      { name: 'Каменный', cls: 'Воин', faction: 'Орда', race: 'Таурен', rank: 'SSS', key: '+298', extra: '720' },
      { name: 'Пламя', cls: 'Маг', faction: 'Орда', race: 'Нежить', rank: 'SS', key: '+281', extra: '665' },
      { name: 'Листопад', cls: 'Друид', faction: 'Альянс', race: 'Ночной эльф', rank: 'SS', key: '+264', extra: '530' },
      { name: 'Светоч', cls: 'Жрец', faction: 'Альянс', race: 'Человек', rank: 'SS', key: '+250', extra: '418' },
      { name: 'Клинок Тени', cls: 'Разбойник', faction: 'Орда', race: 'Эльф крови', rank: 'S', key: '+233', extra: '388' },
      { name: 'Молот', cls: 'Паладин', faction: 'Альянс', race: 'Дворф', rank: 'S', key: '+220', extra: '305' },
      { name: 'Пепел', cls: 'Чернокнижник', faction: 'Орда', race: 'Орк', rank: 'S', key: '+212', extra: '280' },
      { name: 'Буря', cls: 'Шаман', faction: 'Орда', race: 'Орк', rank: 'A', key: '+198', extra: '210' },
      { name: 'Мороз', cls: 'Рыцарь смерти', faction: 'Альянс', race: 'Человек', rank: 'A', key: '+187', extra: '176' }
    ]
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function newsTagClass(cat) {
    if (cat === 'update') return 'c-crazy';
    if (cat === 'patch') return 'c-hard';
    if (cat === 'classic') return 'c-classic';
    if (cat === 'shop') return 'c-shop';
    return 'c-neutral';
  }

  /* ===== Тост ===== */
  let toastTimer = null;
  function toast(message) {
    let el = $('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 2600);
  }
  window.wowiToast = toast;

  /* ===== Выпадающие меню ===== */
  function initDropdowns() {
    const drops = $$('.pv-drop');
    if (!drops.length) return;
    drops.forEach((drop) => {
      const btn = $('button', drop);
      const menu = $('.drop-menu', drop);
      if (!btn || !menu) return;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = btn.getAttribute('aria-expanded') === 'true';
        closeAllDrops();
        if (!open) {
          btn.setAttribute('aria-expanded', 'true');
          menu.hidden = false;
        }
      });
    });
    function closeAllDrops() {
      drops.forEach((drop) => {
        const btn = $('button', drop);
        const menu = $('.drop-menu', drop);
        if (btn) btn.setAttribute('aria-expanded', 'false');
        if (menu) menu.hidden = true;
      });
    }
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.pv-drop')) closeAllDrops();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllDrops();
    });
  }

  /* ===== Мобильное меню ===== */
  function initMobileMenu() {
    const menu = $('#mmenu');
    if (!menu) return;
    const openers = $$('[data-menu-open]');
    const closers = $$('[data-menu-close]', menu);
    function open() {
      menu.hidden = false;
      document.body.style.overflow = 'hidden';
      openers.forEach((b) => b.setAttribute('aria-expanded', 'true'));
    }
    function close() {
      menu.hidden = true;
      document.body.style.overflow = '';
      openers.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    }
    openers.forEach((b) => b.addEventListener('click', open));
    closers.forEach((b) => b.addEventListener('click', close));
    $$('a', menu).forEach((a) => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) close();
    });
  }

  /* ===== Заглушки для будущих ссылок ===== */
  function initSoonLinks() {
    $$('[data-soon]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        toast(el.getAttribute('data-soon') || 'Скоро откроем этот раздел');
      });
    });
  }

  /* ===== Герой: выбор мира ===== */
  function initHeroWorld() {
    const gate = $('.gate');
    if (!gate) return;
    const buttons = $$('[data-world]', gate);
    const pitches = $$('[data-pitch]', gate);
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = btn.getAttribute('data-world');
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        pitches.forEach((p) => { p.hidden = p.getAttribute('data-pitch') !== idx; });
        gate.setAttribute('data-active-world', idx);
      });
    });
  }

  /* ===== Перепись ===== */
  function initCensus() {
    const census = $('.census');
    if (!census) return;
    const buttons = $$('[data-pick]', census);
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });
    const timeEl = $('.census-time', census);
    if (timeEl) {
      const now = new Date();
      timeEl.textContent = 'обновлено в ' + now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    }
  }

  /* ===== Угли в герое ===== */
  function initMotes() {
    const host = $('.motes');
    if (!host) return;
    for (let i = 0; i < 16; i++) {
      const e = document.createElement('i');
      e.style.left = Math.round(Math.random() * 100) + '%';
      e.style.animationDuration = (6 + Math.random() * 7).toFixed(1) + 's';
      e.style.animationDelay = (-Math.random() * 9).toFixed(1) + 's';
      e.style.setProperty('--dx', Math.round((Math.random() * 120) - 60) + 'px');
      e.style.opacity = (0.4 + Math.random() * 0.5).toFixed(2);
      host.appendChild(e);
    }
  }

  /* ===== Кодекс ===== */
  function initCodex() {
    const focus = $('.pv-focus');
    if (!focus) return;
    const buttons = $$('[data-choice]');
    const screen = $('.pv-screen', focus);
    const place = $('.pv-place', focus);
    const title = $('.pv-caption h3', focus);
    const lead = $('.pv-lead', focus);
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-choice'));
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        const scene = btn.getAttribute('data-scene') || String(idx);
        if (screen) {
          screen.className = 'pv-screen pv-art art scene-' + scene;
        }
        if (place) place.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(buttons.length).padStart(2, '0');
        if (title) title.textContent = btn.getAttribute('data-title') || '';
        if (lead) lead.textContent = btn.getAttribute('data-lead') || '';
        const to = btn.getAttribute('data-to');
        if (to) focus.setAttribute('href', to);
      });
    });
  }

  /* ===== Ладдер ===== */
  function renderLadderRows(tbody, realm) {
    const rows = LADDER[realm] || LADDER.crazy;
    const limit = Number(tbody.getAttribute('data-limit') || rows.length);
    const list = rows.slice(0, limit);
    tbody.innerHTML = list.map((p, i) => {
      const rank = RANKS[p.rank] || RANKS.D;
      const color = CLASS_COLORS[p.cls] || '#9fb2d4';
      const initial = escapeHtml(p.name.charAt(0).toUpperCase());
      return '' +
        '<tr' + (i < 3 ? ' class="top"' : '') + '>' +
          '<td class="lad-pos">' + (i + 1) + '</td>' +
          '<td><span class="lad-who">' +
            '<span class="lad-avac"><span class="lad-ava" style="--cls:' + color + '">' + initial + '</span></span>' +
            '<span class="lad-char"><b>' + escapeHtml(p.name) + '</b>' +
              '<small>' + escapeHtml(p.cls) + ' · ' + escapeHtml(p.faction) + '</small>' +
            '</span>' +
          '</span></td>' +
          '<td class="lad-rank"><span class="rank-chip rank-chip-' + rank.cls + '">' + p.rank + '</span> ' +
            '<span class="lad-rank-name">' + rank.name + '</span></td>' +
          '<td class="lad-key">' + escapeHtml(p.key) + '</td>' +
          '<td class="lad-extra">' + escapeHtml(p.extra) + '</td>' +
        '</tr>';
    }).join('');
  }

  function renderPodium(root, realm) {
    const rows = (LADDER[realm] || LADDER.crazy).slice(0, 3);
    root.innerHTML = rows.map((p, i) => {
      const rank = RANKS[p.rank] || RANKS.D;
      const color = CLASS_COLORS[p.cls] || '#9fb2d4';
      const initial = escapeHtml(p.name.charAt(0).toUpperCase());
      return '' +
        '<div class="card podium-card p' + (i + 1) + '">' +
          '<span class="p-pos">#' + (i + 1) + ' · ' + rank.name + '</span>' +
          '<span class="lad-avac"><span class="lad-ava" style="--cls:' + color + '">' + initial + '</span></span>' +
          '<span class="p-name">' + escapeHtml(p.name) + '</span>' +
          '<span class="p-sub">' + escapeHtml(p.cls) + ' · ' + escapeHtml(p.faction) + '</span>' +
          '<span class="rank-chip rank-chip-' + rank.cls + '">' + p.rank + '</span>' +
          '<span class="p-key">' + escapeHtml(p.key) + '</span>' +
        '</div>';
    }).join('');
  }

  function initLadder() {
    const switches = $$('[data-ladder-realm]');
    const bodies = $$('[data-ladder]');
    const podiums = $$('[data-podium]');
    if (!switches.length && !bodies.length) return;

    function apply(realm) {
      switches.forEach((b) => {
        const on = b.getAttribute('data-ladder-realm') === realm;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-selected', String(on));
      });
      bodies.forEach((tb) => renderLadderRows(tb, realm));
      podiums.forEach((p) => renderPodium(p, realm));
    }

    let initial = 'crazy';
    if (bodies.length && bodies[0].getAttribute('data-default')) {
      initial = bodies[0].getAttribute('data-default');
    }
    switches.forEach((btn) => {
      btn.addEventListener('click', () => apply(btn.getAttribute('data-ladder-realm')));
    });
    apply(initial);
  }

  /* ===== Табы реалмов (мобильное сравнение) ===== */
  function initRealmTabs() {
    const tabs = $$('[data-realm-tab]');
    const panels = $$('[data-realm-panel]');
    if (!tabs.length) return;
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.getAttribute('data-realm-tab');
        tabs.forEach((t) => {
          const on = t === tab;
          t.classList.toggle('is-on', on);
          t.setAttribute('aria-selected', String(on));
        });
        panels.forEach((p) => { p.hidden = p.getAttribute('data-realm-panel') !== key; });
      });
    });
  }

  /* ===== Таймер события ===== */
  function initCountdown() {
    const blocks = $$('[data-countdown]');
    if (!blocks.length) return;

    function nextTarget() {
      const now = new Date();
      const target = new Date(now);
      target.setHours(20, 0, 0, 0);
      const daysUntilSunday = (7 - now.getDay()) % 7;
      target.setDate(now.getDate() + daysUntilSunday);
      if (target <= now) target.setDate(target.getDate() + 7);
      return target;
    }
    const target = nextTarget();

    function tick() {
      let diff = Math.max(0, target - new Date());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      blocks.forEach((block) => {
        const set = (k, v) => {
          const el = $('[data-t="' + k + '"]', block);
          if (el) el.textContent = String(v).padStart(2, '0');
        };
        set('d', d); set('h', h); set('m', m); set('s', s);
      });
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ===== Слайдер главной ===== */
  function initHeroSlider() {
    const section = $('.s1');
    if (!section) return;
    const slides = $$('.s1-slide', section);
    const thumbs = $$('.s1-thumb', section);
    if (!slides.length) return;
    const counter = $('.s1-count b', section);
    const DELAY = 5600;
    let current = 0;
    let timer = null;

    function restart() {
      clearInterval(timer);
      if (section.classList.contains('is-paused')) return;
      timer = setInterval(() => show(current + 1), DELAY);
    }

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle('is-active', i === current));
      thumbs.forEach((thumb, i) => {
        const on = i === current;
        if (on && thumb.classList.contains('is-active')) {
          thumb.classList.remove('is-active');
          void thumb.offsetWidth;
        }
        thumb.classList.toggle('is-active', on);
      });
      if (counter) counter.textContent = String(current + 1).padStart(2, '0');
      restart();
    }

    const prev = $('.s1-arrow.prev', section);
    const next = $('.s1-arrow.next', section);
    if (prev) prev.addEventListener('click', () => show(current - 1));
    if (next) next.addEventListener('click', () => show(current + 1));
    thumbs.forEach((thumb, i) => thumb.addEventListener('click', () => show(i)));

    section.addEventListener('mouseenter', () => {
      section.classList.add('is-paused');
      clearInterval(timer);
    });
    section.addEventListener('mouseleave', () => {
      section.classList.remove('is-paused');
      show(current);
    });
    document.addEventListener('keydown', (e) => {
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
    restart();
  }

  /* ===== Новости: фильтры и поиск ===== */
  function initNewsPage() {
    const grid = $('#newsGrid');
    if (!grid) return;
    const cards = $$('.news-card', grid);
    const filters = $$('[data-filter]');
    const search = $('[data-search]');
    const empty = $('#newsEmpty');
    const params = new URLSearchParams(location.search);
    const wanted = params.get('cat');
    const query = params.get('q');
    if (search && query) search.value = query;
    let activeFilter = wanted && filters.some((b) => b.getAttribute('data-filter') === wanted) ? wanted : 'all';
    filters.forEach((b) => b.classList.toggle('is-on', b.getAttribute('data-filter') === activeFilter));

    function apply() {
      const q = (search ? search.value : '').trim().toLowerCase();
      let visible = 0;
      cards.forEach((card) => {
        const cat = card.getAttribute('data-cat') || card.getAttribute('data-realm') || '';
        const matchFilter = activeFilter === 'all' || cat === activeFilter;
        const matchSearch = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
        const show = matchFilter && matchSearch;
        card.hidden = !show;
        if (show) visible++;
      });
      if (empty) empty.hidden = visible !== 0;
    }

    filters.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.getAttribute('data-filter') || 'all';
        filters.forEach((b) => b.classList.toggle('is-on', b === btn));
        apply();
      });
    });
    if (search) search.addEventListener('input', apply);
    apply();
  }

  /* ===== Страница статьи ===== */
  function initArticlePage() {
    const host = $('#article');
    if (!host) return;
    const news = window.WOWI_NEWS || [];
    if (!news.length) return;

    const params = new URLSearchParams(location.search);
    const id = Number(params.get('id'));
    const item = news.find((n) => n.id === id) || news[0];

    const tagLbl = newsTagClass(item.cat);
    document.title = item.title + ' — WoW-Info';

    const cover = $('#articleCover');
    if (cover) cover.className = 'article-cover art scene-' + item.scene;

    const coverGlyph = $('#articleGlyph');
    if (coverGlyph) coverGlyph.setAttribute('href', 'Img/icons.svg#' + item.glyph);

    const meta = $('#articleMeta');
    if (meta) {
      meta.innerHTML = '<span class="realm-lbl ' + tagLbl + '">' + escapeHtml(item.tag) + '</span>' +
        '<i>·</i><time>' + escapeHtml(item.date) + '</time>';
    }
    const title = $('#articleTitle');
    if (title) title.textContent = item.title;
    const lead = $('#articleLead');
    if (lead) lead.textContent = item.lead;

    const source = $('#articleSource');
    if (source) {
      if (item.source && item.source.url) {
        source.innerHTML = 'Источник: <a href="' + escapeHtml(item.source.url) + '" target="_blank" rel="noopener noreferrer">' +
          escapeHtml(item.source.name) + '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="Img/icons.svg#i-external"></use></svg></a>';
      } else {
        source.hidden = true;
      }
    }

    const body = $('#articleBody');
    if (body) {
      body.innerHTML = item.body.map((b) => {
        if (b.t === 'h') return '<h2>' + escapeHtml(b.text) + '</h2>';
        if (b.t === 'q') return '<blockquote>' + escapeHtml(b.text) + '</blockquote>';
        if (b.t === 'ul') return '<ul>' + b.items.map((li) => '<li>' + escapeHtml(li) + '</li>').join('') + '</ul>';
        return '<p>' + escapeHtml(b.text) + '</p>';
      }).join('');
    }

    const back = $('#articleBack');
    if (back) back.setAttribute('href', 'news.html');

    const related = $('#relatedGrid');
    if (related) {
      const others = news.filter((n) => n.id !== item.id).slice(0, 3);
      related.innerHTML = others.map((n) => {
        const lbl = newsTagClass(n.cat);
        return '<a class="related-item" href="article.html?id=' + n.id + '">' +
          '<span class="rel-art art scene-' + n.scene + '"></span>' +
          '<span><span class="realm-lbl ' + lbl + '">' + escapeHtml(n.tag) + '</span>' +
          '<b>' + escapeHtml(n.title) + '</b><small>' + escapeHtml(n.date) + '</small></span></a>';
      }).join('');
    }
  }

  /* ===== Магазин ===== */
  function initShop() {
    const grid = $('#shopGrid');
    if (!grid) return;
    const items = $$('.shop-item', grid);
    const filters = $$('[data-shop-filter]');
    const badge = $('[data-cart-count]');
    let cart = {};
    try { cart = JSON.parse(localStorage.getItem('wowi-cart') || '{}') || {}; } catch (e) { cart = {}; }

    function saveCart() {
      try { localStorage.setItem('wowi-cart', JSON.stringify(cart)); } catch (e) {}
    }
    function updateBadge() {
      const count = Object.keys(cart).filter((k) => cart[k]).length;
      if (badge) badge.textContent = String(count);
    }
    function syncButtons() {
      $$('[data-buy]', grid).forEach((btn) => {
        const id = btn.getAttribute('data-buy');
        const inCart = !!cart[id];
        btn.classList.toggle('is-in', inCart);
        btn.textContent = inCart ? 'В корзине ✓' : 'В корзину';
        btn.setAttribute('aria-pressed', String(inCart));
      });
    }

    items.forEach((item) => {
      const btn = $('[data-buy]', item);
      if (!btn) return;
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-buy');
        if (cart[id]) {
          delete cart[id];
          toast('Товар убран из корзины');
        } else {
          cart[id] = true;
          toast('Товар добавлен в корзину');
        }
        saveCart();
        syncButtons();
        updateBadge();
      });
    });

    filters.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-shop-filter');
        filters.forEach((b) => b.classList.toggle('is-on', b === btn));
        items.forEach((item) => {
          item.hidden = !(cat === 'all' || item.getAttribute('data-cat') === cat);
        });
      });
    });

    const clearCart = $('[data-cart-clear]');
    if (clearCart) {
      clearCart.addEventListener('click', () => {
        cart = {};
        saveCart();
        syncButtons();
        updateBadge();
        toast('Корзина очищена');
      });
    }

    syncButtons();
    updateBadge();
  }

  /* ===== Кабинет (демо-вход) ===== */
  function initCabinet() {
    const guest = $('[data-cab-guest]');
    const userView = $('[data-cab-user]');
    if (!guest || !userView) return;

    const tabs = $$('[data-cab-tab]');
    const forms = $$('[data-auth-form]');
    const msg = $('#cabMsg');
    const logout = $('[data-logout]');

    function setMsg(text, kind) {
      if (!msg) return;
      msg.textContent = text;
      msg.className = 'cab-msg' + (kind ? ' is-' + kind : '');
      msg.hidden = !text;
    }

    function readUser() {
      try { return JSON.parse(localStorage.getItem('wowi-user') || 'null'); } catch (e) { return null; }
    }
    function saveUser(u) {
      try { localStorage.setItem('wowi-user', JSON.stringify(u)); } catch (e) {}
    }

    function showUser(u) {
      guest.hidden = true;
      userView.hidden = false;
      const realmName = u.realm === 'hardmode' ? 'HARDMODE' : 'CRAZY FUN';
      const nameEl = $('[data-cab-name]', userView);
      const emailEl = $('[data-cab-email]', userView);
      const realmEl = $('[data-cab-realm]', userView);
      const avaEl = $('[data-cab-ava]', userView);
      if (nameEl) nameEl.textContent = u.name;
      if (emailEl) emailEl.textContent = u.email;
      if (realmEl) realmEl.textContent = realmName;
      if (avaEl) avaEl.textContent = u.name.charAt(0).toUpperCase();
    }

    function selectTab(target) {
      tabs.forEach((t) => t.classList.toggle('is-on', t.getAttribute('data-cab-tab') === target));
      forms.forEach((f) => { f.hidden = f.getAttribute('data-auth-form') !== target; });
      setMsg('', '');
    }
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => selectTab(tab.getAttribute('data-cab-tab')));
    });
    if (location.hash === '#register') selectTab('register');

    forms.forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const kind = form.getAttribute('data-auth-form');
        const data = new FormData(form);
        const email = String(data.get('email') || '').trim();
        const password = String(data.get('password') || '');

        if (!email || !password) {
          setMsg('Заполните почту и пароль.', 'err');
          return;
        }
        if (password.length < 6) {
          setMsg('Пароль должен быть не короче 6 символов.', 'err');
          return;
        }

        if (kind === 'register') {
          const name = String(data.get('name') || '').trim();
          const realm = String(data.get('realm') || 'crazy');
          if (!name) {
            setMsg('Укажите имя персонажа.', 'err');
            return;
          }
          const user = { name: name, email: email, realm: realm, created: new Date().toISOString() };
          saveUser(user);
          showUser(user);
          setMsg('Аккаунт создан. Добро пожаловать!', 'ok');
          toast('Регистрация завершена');
        } else {
          const saved = readUser();
          const user = saved && saved.email === email
            ? saved
            : { name: email.split('@')[0] || 'Игрок', email: email, realm: 'crazy', created: new Date().toISOString() };
          saveUser(user);
          showUser(user);
          setMsg('Вы вошли в личный кабинет.', 'ok');
          toast('Вход выполнен');
        }
      });
    });

    if (logout) {
      logout.addEventListener('click', () => {
        try { localStorage.removeItem('wowi-user'); } catch (e) {}
        userView.hidden = true;
        guest.hidden = false;
        setMsg('', '');
        toast('Вы вышли из кабинета');
      });
    }

    const existing = readUser();
    if (existing) showUser(existing);
  }

  /* ===== Копирование ===== */
  function initCopy() {
    $$('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const text = btn.getAttribute('data-copy');
        const done = () => toast('Скопировано в буфер обмена');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(() => toast('Не удалось скопировать'));
        } else {
          const ta = document.createElement('textarea');
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); done(); } catch (e) { toast('Не удалось скопировать'); }
          ta.remove();
        }
      });
    });
  }

  function init() {
    initDropdowns();
    initMobileMenu();
    initSoonLinks();
    initHeroWorld();
    initCensus();
    initMotes();
    initCodex();
    initLadder();
    initRealmTabs();
    initCountdown();
    initHeroSlider();
    initNewsPage();
    initArticlePage();
    initShop();
    initCabinet();
    initCopy();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
