(function () {
  'use strict';
  const MANIFEST_URL = 'assets/manifest.json';
  const DATA_URL = 'card-data.json';

  let manifest = null;
  const assetMap = new Map();
  let cardEl = null;
  let orbEls = {};

  function loadManifest() {
    return fetch(MANIFEST_URL).then(r => r.json()).then(m => {
      manifest = m;
      m.assets.forEach(a => assetMap.set(a.id, a));
      return m;
    });
  }

  function asset(id) { return assetMap.get(id); }

  function placeholder(name) {
    const d = document.createElement('div');
    d.className = 'asset-placeholder';
    d.textContent = '[' + name + ']';
    return d;
  }

  function applyImage(el, id) {
    const a = asset(id);
    if (!a) { el.appendChild(placeholder(id)); return; }
    el.style.backgroundImage = 'url(' + a.path + ')';
    const tester = new Image();
    tester.onerror = function () { el.classList.add('is-placeholder'); el.appendChild(placeholder(a.name)); };
    tester.src = a.path;
  }

  function makeOrb(key, num) {
    const cfg = manifest.card.orbs[key];
    const el = document.createElement('div');
    el.className = 'ch-card__orb ch-card__orb--' + key;
    el.style.left = cfg.x + '%';
    el.style.top = cfg.y + '%';
    el.style.width = cfg.size + '%';
    el.style.height = cfg.size + '%';
    const orbIdMap = { mana: 'mana_orb', attack: 'attack_orb', health: 'health_orb', ruby: 'ruby_gem' };
    applyImage(el, orbIdMap[key]);
    if (key !== 'ruby') {
      const n = document.createElement('div');
      n.className = 'ch-card__num ch-card__num--' + key;
      n.textContent = num;
      el.appendChild(n);
    }
    return el;
  }

  function animateNum(el) {
    el.classList.remove('is-animating');
    void el.offsetWidth;
    el.classList.add('is-animating');
  }

  function buildCard(data) {
    const root = document.getElementById('card-root');
    root.innerHTML = '';

    cardEl = document.createElement('div');
    cardEl.className = 'ch-card';
    cardEl.style.setProperty('--card-w', '280px');

    const art = document.createElement('div');
    art.className = 'ch-card__layer ch-card__art';
    applyImage(art, 'card_art');
    cardEl.appendChild(art);

    const frame = document.createElement('div');
    frame.className = 'ch-card__layer ch-card__frame';
    applyImage(frame, 'frame_gold');
    cardEl.appendChild(frame);

    orbEls.mana = makeOrb('mana', data.mana);
    orbEls.attack = makeOrb('attack', data.attack);
    orbEls.health = makeOrb('health', data.health);
    orbEls.ruby = makeOrb('ruby', '');
    cardEl.appendChild(orbEls.mana);
    cardEl.appendChild(orbEls.attack);
    cardEl.appendChild(orbEls.health);
    cardEl.appendChild(orbEls.ruby);

    const plate = document.createElement('div');
    plate.className = 'ch-card__nameplate';
    applyImage(plate, 'nameplate');
    const name = document.createElement('div');
    name.className = 'ch-card__name';
    name.textContent = data.name;
    plate.appendChild(name);
    cardEl.appendChild(plate);

    // interactions
    cardEl.addEventListener('click', function () {
      cardEl.classList.toggle('is-selected');
    });

    root.appendChild(cardEl);

    // expose update function
    window.updateCardStats = function (stats) {
      if (stats.mana !== undefined) {
        const el = orbEls.mana.querySelector('.ch-card__num');
        el.textContent = stats.mana;
        animateNum(el);
      }
      if (stats.attack !== undefined) {
        const el = orbEls.attack.querySelector('.ch-card__num');
        el.textContent = stats.attack;
        animateNum(el);
      }
      if (stats.health !== undefined) {
        const el = orbEls.health.querySelector('.ch-card__num');
        const old = parseInt(el.textContent, 10);
        el.textContent = stats.health;
        animateNum(el);
        if (stats.health < old) {
          cardEl.classList.add('is-damaged');
          setTimeout(() => cardEl.classList.remove('is-damaged'), 400);
        }
      }
    };
  }

  Promise.all([loadManifest(), fetch(DATA_URL).then(r => r.json())])
    .then(([m, data]) => buildCard(data))
    .catch(err => {
      const root = document.getElementById('card-root');
      root.textContent = 'Error: ' + err;
    });
})();
