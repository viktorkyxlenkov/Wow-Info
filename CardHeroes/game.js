(() => {
  'use strict';

  const STORAGE_KEY = 'belforo-card-heroes-v1';
  const DECK_SIZE = 16;
  const BOARD_LIMIT = 5;
  const HAND_LIMIT = 10;
  const PLAYER_HP = 30;
  const CHEST_COST = 100;

  const RARITY_LABEL = {
    common: 'Обычная',
    rare: 'Редкая',
    epic: 'Эпическая',
    legendary: 'Легендарная'
  };

  const RARITY_COLOR = {
    common: '#b8c4d2',
    rare: '#7fc8f5',
    epic: '#b79bf5',
    legendary: '#ffd978'
  };

  const TYPE_LABEL = {
    minion: 'Существо',
    spell: 'Заклинание'
  };

  /* Живописные ассеты боя (оригинальные иллюстрации) */
  const ART = {
    arena: 'assets/art/arena-bg.svg',
    cardBack: 'assets/art/card-back.svg',
    heroKnight: 'assets/art/hero-knight.svg',
    heroLich: 'assets/art/hero-lich.svg',
    units: {
      paladin: 'assets/art/unit-paladin.svg',
      necro: 'assets/art/unit-necro.svg',
      archer: 'assets/art/unit-archer.svg',
      golem: 'assets/art/unit-golem.svg',
      dragon: 'assets/art/unit-dragon.svg',
      priestess: 'assets/art/unit-priestess.svg'
    },
    cards: {
      squire: 'assets/art/unit-paladin.svg',
      wolf: 'assets/art/unit-wolf.svg',
      shieldbearer: 'assets/art/unit-golem.svg',
      archer: 'assets/art/unit-archer.svg',
      cleric: 'assets/art/unit-priestess.svg',
      stone: 'assets/art/unit-golem.svg',
      firemage: 'assets/art/unit-necro.svg',
      knight: 'assets/art/unit-paladin.svg',
      griffin: 'assets/art/unit-dragon.svg',
      necro: 'assets/art/unit-necro.svg',
      rider: 'assets/art/unit-paladin.svg',
      frost: 'assets/art/unit-golem.svg',
      paladin: 'assets/art/unit-paladin.svg',
      dragon: 'assets/art/unit-dragon.svg',
      archmage: 'assets/art/unit-necro.svg',
      golem: 'assets/art/unit-golem.svg',
      skeleton: 'assets/art/unit-necro.svg',
      guard: 'assets/art/unit-golem.svg'
    }
  };

  function cardArtUrl(cardId) {
    return ART.cards[cardId] || null;
  }

  const CARD_LIST = [
    { id: 'squire', name: 'Оруженосец', type: 'minion', cost: 1, attack: 1, health: 2, rarity: 'common', icon: '⚔️', text: '', keywords: [] },
    { id: 'wolf', name: 'Лесной волк', type: 'minion', cost: 1, attack: 2, health: 1, rarity: 'rare', icon: '🐺', text: 'Рывок', keywords: ['charge'] },
    { id: 'shieldbearer', name: 'Щитоносец', type: 'minion', cost: 2, attack: 1, health: 4, rarity: 'common', icon: '🛡️', text: 'Провокация', keywords: ['taunt'] },
    { id: 'archer', name: 'Гоблин-лучник', type: 'minion', cost: 2, attack: 2, health: 2, rarity: 'common', icon: '🏹', text: 'Боевой клич: 1 урон герою врага.', keywords: [], battlecry: { type: 'heroDamage', amount: 1 } },
    { id: 'cleric', name: 'Целительница', type: 'minion', cost: 2, attack: 2, health: 2, rarity: 'common', icon: '✨', text: 'Боевой клич: восстановите 3 здоровья герою.', keywords: [], battlecry: { type: 'healHero', amount: 3 } },
    { id: 'stone', name: 'Каменный страж', type: 'minion', cost: 3, attack: 2, health: 5, rarity: 'common', icon: '🗿', text: 'Провокация', keywords: ['taunt'] },
    { id: 'firemage', name: 'Огненный маг', type: 'minion', cost: 3, attack: 3, health: 2, rarity: 'common', icon: '🔥', text: '', keywords: [] },
    { id: 'knight', name: 'Рыцарь короны', type: 'minion', cost: 4, attack: 4, health: 4, rarity: 'rare', icon: '🗡️', text: '', keywords: [] },
    { id: 'griffin', name: 'Грифон', type: 'minion', cost: 4, attack: 3, health: 4, rarity: 'rare', icon: '🦅', text: 'Рывок', keywords: ['charge'] },
    { id: 'necro', name: 'Некромант', type: 'minion', cost: 4, attack: 3, health: 3, rarity: 'rare', icon: '💀', text: 'Боевой клич: призвать скелета 1/1.', keywords: [], battlecry: { type: 'summon', token: 'skeleton' } },
    { id: 'rider', name: 'Всадник бури', type: 'minion', cost: 4, attack: 4, health: 3, rarity: 'rare', icon: '⚡', text: 'Рывок', keywords: ['charge'] },
    { id: 'frost', name: 'Ледяной элементаль', type: 'minion', cost: 5, attack: 4, health: 6, rarity: 'epic', icon: '❄️', text: 'Боевой клич: 1 урон всем отрядам врага.', keywords: [], battlecry: { type: 'aoeEnemy', amount: 1 } },
    { id: 'paladin', name: 'Паладин зари', type: 'minion', cost: 5, attack: 5, health: 5, rarity: 'epic', icon: '🌅', text: 'Провокация. Боевой клич: +4 здоровья герою.', keywords: ['taunt'], battlecry: { type: 'healHero', amount: 4 } },
    { id: 'dragon', name: 'Дракон-хранитель', type: 'minion', cost: 6, attack: 6, health: 6, rarity: 'epic', icon: '🐉', text: 'Провокация', keywords: ['taunt'] },
    { id: 'archmage', name: 'Архимаг', type: 'minion', cost: 7, attack: 7, health: 7, rarity: 'legendary', icon: '🔮', text: 'Боевой клич: 2 урона всем отрядам врага.', keywords: [], battlecry: { type: 'aoeEnemy', amount: 2 } },
    { id: 'golem', name: 'Древний голем', type: 'minion', cost: 8, attack: 8, health: 8, rarity: 'legendary', icon: '🏔️', text: 'Провокация', keywords: ['taunt'] },
    { id: 'skeleton', name: 'Скелет', type: 'minion', cost: 1, attack: 1, health: 1, rarity: 'common', icon: '🦴', text: '', keywords: [], token: true },
    { id: 'guard', name: 'Каменный защитник', type: 'minion', cost: 3, attack: 3, health: 3, rarity: 'common', icon: '🛡️', text: 'Провокация', keywords: ['taunt'], token: true },

    { id: 'lightning', name: 'Молния', type: 'spell', cost: 1, rarity: 'common', icon: '⚡', text: '2 урона выбранной цели врага.', target: 'enemyAny', spell: { type: 'damage', amount: 2 } },
    { id: 'bless', name: 'Благословение', type: 'spell', cost: 2, rarity: 'common', icon: '✨', text: 'Дайте дружественному отряду +2/+2.', target: 'friendlyMinion', spell: { type: 'buff', attack: 2, health: 2 } },
    { id: 'fireball', name: 'Огненный шар', type: 'spell', cost: 3, rarity: 'common', icon: '🔥', text: '4 урона выбранной цели врага.', target: 'enemyAny', spell: { type: 'damage', amount: 4 } },
    { id: 'prayer', name: 'Молитва света', type: 'spell', cost: 2, rarity: 'common', icon: '❤️', text: 'Восстановите 6 здоровья герою.', target: 'none', spell: { type: 'healHero', amount: 6 } },
    { id: 'insight', name: 'Тайные знания', type: 'spell', cost: 2, rarity: 'rare', icon: '📜', text: 'Возьмите 2 карты из колоды.', target: 'none', spell: { type: 'draw', amount: 2 } },
    { id: 'firerain', name: 'Огненный дождь', type: 'spell', cost: 4, rarity: 'rare', icon: '☄️', text: '2 урона всем отрядам врага.', target: 'none', spell: { type: 'aoeEnemy', amount: 2 } },
    { id: 'summonGuard', name: 'Призыв стража', type: 'spell', cost: 3, rarity: 'rare', icon: '🛡️', text: 'Призовите защитника 3/3 с провокацией.', target: 'none', spell: { type: 'summon', token: 'guard' } },
    { id: 'rage', name: 'Ярость битвы', type: 'spell', cost: 3, rarity: 'epic', icon: '⚔️', text: 'Дайте всем своим отрядам +1/+1.', target: 'none', spell: { type: 'buffAll', attack: 1, health: 1 } },
    { id: 'meteor', name: 'Метеор', type: 'spell', cost: 6, rarity: 'epic', icon: '🌠', text: '6 урона выбранной цели врага.', target: 'enemyAny', spell: { type: 'damage', amount: 6 } }
  ];

  const CARDS = Object.fromEntries(CARD_LIST.map((card) => [card.id, card]));
  const COLLECTION_CARDS = CARD_LIST.filter((card) => !card.token);

  const ENEMY_HEROES = [
    { name: 'Гоблин-вождь', title: 'Предводитель стаи', icon: '👺', art: 'assets/art/hero-goblin.svg', hp: 26, maxCost: 3 },
    { name: 'Тёмный следопыт', title: 'Охотник за головами', icon: '🏹', art: 'assets/art/unit-archer.svg', hp: 28, maxCost: 4 },
    { name: 'Ледяной страж', title: 'Хранитель севера', icon: '🧊', art: 'assets/art/unit-golem.svg', hp: 30, maxCost: 5 },
    { name: 'Архилич Мортар', title: 'Повелитель мёртвых', icon: '💀', art: 'assets/art/hero-lich.svg', hp: 32, maxCost: 6 },
    { name: 'Красный дракон', title: 'Древнее пламя', icon: '🐉', art: 'assets/art/unit-dragon.svg', hp: 34, maxCost: 7 },
    { name: 'Повелитель хаоса', title: 'Финальный босс', icon: '😈', art: 'assets/art/unit-necro.svg', hp: 36, maxCost: 8 }
  ];

  const TIPS = [
    'Разменивайте отряды выгодно: лучше убить сильного врага, чем просто ударить в героя.',
    'Провокация защищает героя — держите хотя бы один такой отряд на поле.',
    'Не тратьте всю ману на существ: заклинания могут решить исход боя.',
    'Рывок позволяет атаковать сразу в тот же ход, когда отряд вышел на поле.',
    'Каждый уровень открывает более сильных противников и больше золота за победу.'
  ];

  const $ = (id) => document.getElementById(id);

  function esc(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getCard(id) {
    return CARDS[id] || null;
  }

  function maxCopiesFor(card) {
    return card.rarity === 'legendary' ? 1 : 2;
  }

  function opponent(side) {
    return side === 'player' ? 'enemy' : 'player';
  }

  function xpForLevel(level) {
    return 60 + (level - 1) * 40;
  }

  function defaultCollection() {
    return {
      squire: 2,
      wolf: 1,
      shieldbearer: 2,
      archer: 1,
      cleric: 1,
      stone: 2,
      firemage: 1,
      knight: 1,
      griffin: 0,
      necro: 0,
      rider: 0,
      frost: 0,
      paladin: 0,
      dragon: 0,
      archmage: 0,
      golem: 0,
      lightning: 2,
      bless: 1,
      fireball: 2,
      prayer: 1,
      insight: 0,
      firerain: 0,
      summonGuard: 0,
      rage: 0,
      meteor: 0
    };
  }

  function defaultDeck() {
    return [
      'squire', 'squire', 'wolf', 'shieldbearer', 'shieldbearer', 'archer',
      'cleric', 'stone', 'stone', 'firemage', 'knight', 'lightning',
      'lightning', 'fireball', 'fireball', 'bless'
    ];
  }

  function defaultProfile() {
    return {
      level: 1,
      xp: 0,
      gold: 120,
      wins: 0,
      losses: 0,
      chestsOpened: 0,
      sound: true,
      clan: null,
      collection: defaultCollection(),
      deck: defaultDeck()
    };
  }

  function toInt(value, fallback) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.trunc(number) : fallback;
  }

  function sanitizeProfile(raw) {
    const defaults = defaultProfile();
    if (!raw || typeof raw !== 'object') {
      return defaults;
    }

    const profile = {
      level: Math.max(1, toInt(raw.level, defaults.level)),
      xp: Math.max(0, toInt(raw.xp, defaults.xp)),
      gold: Math.max(0, toInt(raw.gold, defaults.gold)),
      wins: Math.max(0, toInt(raw.wins, defaults.wins)),
      losses: Math.max(0, toInt(raw.losses, defaults.losses)),
      chestsOpened: Math.max(0, toInt(raw.chestsOpened, defaults.chestsOpened)),
      sound: raw.sound !== false,
      clan: typeof raw.clan === 'string' && raw.clan.trim() !== '' ? raw.clan.trim().slice(0, 24) : null,
      collection: { ...defaults.collection },
      deck: []
    };

    if (raw.collection && typeof raw.collection === 'object') {
      for (const card of COLLECTION_CARDS) {
        profile.collection[card.id] = Math.max(
          0,
          Math.min(maxCopiesFor(card), toInt(raw.collection[card.id], 0))
        );
      }
    }

    const sourceDeck = Array.isArray(raw.deck) ? raw.deck : [];
    const counts = {};
    const cleanedDeck = [];

    for (const id of sourceDeck) {
      const card = getCard(id);
      if (!card || card.token) {
        continue;
      }
      counts[id] = (counts[id] || 0) + 1;
      const limit = Math.min(maxCopiesFor(card), profile.collection[id] || 0);
      if (counts[id] <= limit) {
        cleanedDeck.push(id);
      }
    }

    profile.deck = cleanedDeck.length === DECK_SIZE ? cleanedDeck : defaults.deck.slice();
    return profile;
  }

  function loadProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return defaultProfile();
      }
      return sanitizeProfile(JSON.parse(raw));
    } catch (error) {
      return defaultProfile();
    }
  }

  function saveProfile() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (error) {
      // localStorage may be unavailable — game keeps working in memory
    }
  }

  let profile = loadProfile();
  let battle = null;
  let uidSeq = 1;
  let pendingFx = [];

  function nextUid() {
    uidSeq += 1;
    return uidSeq;
  }

  /* ===== Звук ===== */

  const Sound = {
    enabled: true,
    ctx: null,

    init() {
      this.enabled = profile.sound !== false;
      this.updateButtons();
    },

    updateButtons() {
      document.querySelectorAll('#btn-sound-menu, #btn-sound-collection').forEach((button) => {
        button.textContent = this.enabled ? '🔊' : '🔇';
        button.title = this.enabled ? 'Звук включён' : 'Звук выключен';
      });
    },

    toggle() {
      this.enabled = !this.enabled;
      profile.sound = this.enabled;
      saveProfile();
      this.updateButtons();
      if (this.enabled) {
        this.play('click');
      }
    },

    play(type) {
      if (!this.enabled) {
        return;
      }
      try {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) {
          return;
        }
        if (!this.ctx) {
          this.ctx = new AudioCtor();
        }
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        const ctx = this.ctx;
        const now = ctx.currentTime;

        const tone = (freq, duration, wave = 'sine', volume = 0.05, delay = 0, endFreq = null) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = wave;
          osc.frequency.setValueAtTime(freq, now + delay);
          if (endFreq !== null) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + delay + duration);
          }
          gain.gain.setValueAtTime(0.0001, now + delay);
          gain.gain.exponentialRampToValueAtTime(volume, now + delay + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + delay);
          osc.stop(now + delay + duration + 0.03);
        };

        switch (type) {
          case 'click':
            tone(520, 0.05, 'sine', 0.03);
            break;
          case 'card':
            tone(440, 0.08, 'triangle', 0.04, 0, 660);
            break;
          case 'summon':
            tone(300, 0.12, 'sine', 0.05, 0, 520);
            break;
          case 'attack':
            tone(200, 0.12, 'sawtooth', 0.05, 0, 90);
            break;
          case 'hit':
            tone(150, 0.1, 'square', 0.035, 0, 70);
            break;
          case 'spell':
            tone(640, 0.16, 'sine', 0.045, 0, 980);
            break;
          case 'heal':
            tone(520, 0.15, 'sine', 0.04, 0, 780);
            break;
          case 'turn':
            tone(320, 0.12, 'triangle', 0.045);
            break;
          case 'error':
            tone(170, 0.13, 'square', 0.04, 0, 120);
            break;
          case 'chest':
            tone(660, 0.12, 'triangle', 0.05, 0);
            tone(880, 0.12, 'triangle', 0.05, 0.1);
            tone(1100, 0.18, 'triangle', 0.05, 0.2);
            break;
          case 'win':
            tone(523, 0.16, 'triangle', 0.05, 0);
            tone(659, 0.16, 'triangle', 0.05, 0.13);
            tone(784, 0.16, 'triangle', 0.05, 0.26);
            tone(1047, 0.3, 'triangle', 0.055, 0.39);
            break;
          case 'lose':
            tone(330, 0.2, 'sine', 0.045, 0);
            tone(262, 0.22, 'sine', 0.045, 0.18);
            tone(196, 0.32, 'sine', 0.045, 0.36);
            break;
          default:
            break;
        }

        if (navigator.vibrate) {
          if (type === 'attack') {
            navigator.vibrate(18);
          } else if (type === 'hit' || type === 'error') {
            navigator.vibrate(12);
          } else if (type === 'win') {
            navigator.vibrate([20, 40, 30]);
          } else if (type === 'lose') {
            navigator.vibrate(55);
          }
        }
      } catch (error) {
        // звук и вибрация не критичны для игры
      }
    }
  };

  /* ===== Уведомления и окна ===== */

  function toast(message, kind = '') {
    const root = $('toast-root');
    if (!root) {
      return;
    }
    const node = document.createElement('div');
    node.className = `toast${kind ? ` toast--${kind}` : ''}`;
    node.textContent = message;
    root.appendChild(node);
    setTimeout(() => node.remove(), 2250);
  }

  function openModal(html, wide = false) {
    const root = $('modal-root');
    if (!root) {
      return;
    }
    root.innerHTML = `<div class="modal${wide ? ' modal--wide' : ''}">${html}</div>`;
    root.hidden = false;
  }

  function closeModal() {
    const root = $('modal-root');
    if (!root) {
      return;
    }
    root.hidden = true;
    root.innerHTML = '';
  }

  function openRules() {
    openModal(`
      <p class="modal__kicker">Как играть</p>
      <h2 class="modal__title">Правила боя</h2>
      <ul class="rules-list">
        <li><b>Цель:</b> снизить здоровье героя противника до нуля раньше, чем он победит вас.</li>
        <li><b>Мана:</b> каждый ход вы получаете +1 кристалл маны (максимум 10) и берёте одну карту из колоды.</li>
        <li><b>Отряды:</b> существа выходят на поле и атакуют один раз за ход. В первый ход после выхода отряд не может атаковать.</li>
        <li><b>Провокация:</b> пока на поле врага есть отряд с провокацией, атаковать можно только его.</li>
        <li><b>Рывок:</b> отряд с рывком может атаковать сразу в тот же ход.</li>
        <li><b>Боевой клич:</b> эффект срабатывает сразу при выходе отряда на поле.</li>
        <li><b>Заклинания:</b> выберите карту, затем цель (если она нужна). Заклинания с мгновенным эффектом применяются сразу.</li>
        <li><b>Награды:</b> за победу дают золото и опыт. Уровень открывает новых противников. Сундук за 100 золота даёт новую карту.</li>
      </ul>
      <div class="modal__actions">
        <button class="btn btn--gold" type="button" data-action="close-modal">Понятно</button>
      </div>
    `, true);
  }

  function openLocation(place) {
    Sound.play('click');
    if (place === 'castle') {
      openCastleModal();
    } else if (place === 'ring') {
      openRingModal();
    } else if (place === 'clan') {
      openClanModal();
    } else if (place === 'shop') {
      openShopModal();
    }
  }

  function openCastleModal() {
    const hero = getHeroData();
    const enemy = getEnemyHero(profile.level);
    const needed = xpForLevel(profile.level);
    openModal(`
      <p class="modal__kicker">Локация · Замок</p>
      <h2 class="modal__title">Замок Белфоро</h2>
      <p class="modal__text">${esc(hero.name)} — ${esc(hero.title)}. Здесь вы готовитесь к походам, собираете колоду и выбираете путь к следующей вершине.</p>
      <div class="reward-grid">
        <div class="reward-item"><strong>${profile.level}</strong><span>Уровень</span></div>
        <div class="reward-item"><strong>${profile.xp} / ${needed}</strong><span>Опыт</span></div>
      </div>
      <p class="modal__text">Следующий противник кампании: <b>${enemy.icon} ${esc(enemy.name)}</b> (${esc(enemy.title)}), здоровье ${enemy.hp}.</p>
      <div class="modal__actions">
        <button class="btn btn--ghost" type="button" data-action="close-modal">Назад</button>
        <button class="btn btn--ghost" type="button" data-action="castle-collection">🃏 Колода</button>
        <button class="btn btn--gold" type="button" data-action="castle-battle">⚔ В поход</button>
      </div>
    `);
  }

  function openRingModal() {
    const enemy = getEnemyHero(profile.level);
    openModal(`
      <p class="modal__kicker">Локация · Ринг</p>
      <h2 class="modal__title">Арена Ринг</h2>
      <p class="modal__text">Песок арены ждёт бойцов. На ринге вас встречает <b>${enemy.icon} ${esc(enemy.name)}</b> — ${esc(enemy.title)}.</p>
      <div class="reward-grid">
        <div class="reward-item"><strong>${profile.wins}</strong><span>Побед</span></div>
        <div class="reward-item"><strong>${profile.losses}</strong><span>Поражений</span></div>
      </div>
      <p class="modal__text">За победу на ринге дают золото и опыт. Поражение тоже приносит небольшой опыт.</p>
      <div class="modal__actions">
        <button class="btn btn--ghost" type="button" data-action="close-modal">Не сейчас</button>
        <button class="btn btn--gold" type="button" data-action="arena-battle">⚔ Выйти на ринг</button>
      </div>
    `);
  }

  function openClanModal() {
    if (profile.clan) {
      openModal(`
        <p class="modal__kicker">Локация · Клановый дом</p>
        <h2 class="modal__title">Клановый дом</h2>
        <div class="clan-banner">
          <span class="clan-banner__emblem">🛡️</span>
          <div>
            <div class="clan-banner__name">Клан «${esc(profile.clan)}»</div>
            <div class="clan-banner__meta">Уровень 1 · 1 участник · Основатель: ${esc(getHeroData().name)}</div>
          </div>
        </div>
        <p class="modal__text">Клановый дом — место встречи бойцов клана. Здесь хранятся общие трофеи, а стены помнят истории побед.</p>
        <div class="modal__actions">
          <button class="btn btn--danger" type="button" data-action="clan-leave">Покинуть клан</button>
          <button class="btn btn--gold" type="button" data-action="close-modal">Закрыть</button>
        </div>
      `);
      return;
    }

    openModal(`
      <p class="modal__kicker">Локация · Клановый дом</p>
      <h2 class="modal__title">Клановый дом</h2>
      <p class="modal__text">Вы пока не состоите в клане. Оснуйте собственный клан — он сохранится в вашем профиле и появится на карте.</p>
      <form class="clan-form" id="clan-form" autocomplete="off">
        <label for="clan-name-input">Название клана</label>
        <input id="clan-name-input" name="clan" type="text" maxlength="24" placeholder="Например, Стражи Рассвета" required>
        <div class="modal__actions">
          <button class="btn btn--ghost" type="button" data-action="close-modal">Отмена</button>
          <button class="btn btn--gold" type="submit">🛡️ Основать клан</button>
        </div>
      </form>
    `);
  }

  function openShopModal() {
    const canBuy = profile.gold >= CHEST_COST;
    openModal(`
      <p class="modal__kicker">Локация · Магазин</p>
      <h2 class="modal__title">Магазин торговца</h2>
      <p class="modal__text">В лавке пахнет старым пергаментом и золотом. Сундук героя содержит случайную карту, которой у вас ещё нет (или вторую копию).</p>
      <div class="chest-shop">
        <span class="chest-shop__icon">🎁</span>
        <div>
          <div class="chest-shop__name">Сундук героя</div>
          <div class="chest-shop__desc">Случайная карта · в кошельке ${profile.gold} 💰</div>
        </div>
      </div>
      <div class="modal__actions">
        <button class="btn btn--ghost" type="button" data-action="close-modal">Назад</button>
        <button class="btn btn--ghost" type="button" data-action="shop-collection">🃏 Колода</button>
        <button class="btn btn--purple" type="button" data-action="shop-chest"${canBuy ? '' : ' disabled'}>🎁 За ${CHEST_COST} 💰</button>
      </div>
      ${canBuy ? '' : `<p class="modal__text modal__text--small">Не хватает ${CHEST_COST - profile.gold} золота. Побеждайте на ринге, чтобы накопить на сундук.</p>`}
    `);
  }

  /* ===== Карта и отрисовка ===== */

  function cardHtml(card, extraClass = '') {
    const isSpell = card.type === 'spell';
    const stats = isSpell
      ? ''
      : `<div class="card__stats"><span class="card__attack">${card.attack}</span><span class="card__health">${card.health}</span></div>`;
    const typeIcon = isSpell ? '<span class="card__type-icon">✦</span>' : '';
    const text = card.text || (isSpell ? 'Заклинание.' : '');
    const artUrl = cardArtUrl(card.id);
    const artContent = artUrl
      ? `<img class="card__art-img" src="${artUrl}" alt="" draggable="false">`
      : `<span class="card__emoji">${card.icon}</span>`;
    const artClass = artUrl ? ' card__art--painted' : ' card__art--spell-art';

    return `<div class="card card--${card.rarity} card--${card.type}${extraClass ? ` ${extraClass}` : ''}">
      <div class="card__cost">${card.cost}</div>
      ${typeIcon}
      <div class="card__art${artClass}">${artContent}</div>
      <div class="card__name">${esc(card.name)}</div>
      <div class="card__type">${TYPE_LABEL[card.type]}</div>
      <div class="card__text">${esc(text)}</div>
      ${stats}
    </div>`;
  }

  function getHeroData() {
    return {
      name: 'Сэр Альдрик',
      title: 'Рыцарь ордена BelForo',
      icon: '🛡️'
    };
  }

  function getEnemyHero(level) {
    const index = (Math.max(1, level) - 1) % ENEMY_HEROES.length;
    const tier = Math.floor((Math.max(1, level) - 1) / ENEMY_HEROES.length);
    const base = ENEMY_HEROES[index];
    return {
      name: base.name,
      title: tier > 0 ? `${base.title} · круг ${tier + 1}` : base.title,
      icon: base.icon,
      art: base.art,
      hp: base.hp + tier * 8,
      maxCost: Math.min(9, base.maxCost + tier)
    };
  }

  function updateCurrencyUI() {
    const text = `💰 ${profile.gold}`;
    const menuGold = $('menu-gold');
    const collectionGold = $('collection-gold');
    if (menuGold) {
      menuGold.textContent = text;
    }
    if (collectionGold) {
      collectionGold.textContent = text;
    }
  }

  function showScreen(name) {
    document.querySelectorAll('.screen').forEach((screen) => {
      screen.classList.toggle('is-active', screen.id === `screen-${name}`);
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderMenu() {
    const hero = getHeroData();
    const needed = xpForLevel(profile.level);
    const percent = Math.min(100, Math.round((profile.xp / needed) * 100));
    const ownedUnique = COLLECTION_CARDS.filter((card) => (profile.collection[card.id] || 0) > 0).length;
    const totalCards = COLLECTION_CARDS.length;
    const enemy = getEnemyHero(profile.level);

    const status = $('map-status');
    if (status) {
      status.innerHTML = `
        <div class="map-status__hero">
          <span class="map-status__avatar"><img src="${ART.heroKnight}" alt="" draggable="false"></span>
          <div class="map-status__info">
            <div class="map-status__name">${esc(hero.name)} <span>⭐ Ур. ${profile.level}</span></div>
            <div class="map-status__xp">
              <div class="map-status__xp-fill" style="width:${percent}%"></div>
              <span>${profile.xp} / ${needed} опыта</span>
            </div>
          </div>
        </div>
        <div class="map-status__stats">
          <span title="Победы">🏆 <b>${profile.wins}</b></span>
          <span title="Поражения">💀 <b>${profile.losses}</b></span>
          <span title="Карты">🃏 <b>${ownedUnique}/${totalCards}</b></span>
        </div>
        <button class="btn btn--ghost btn--small map-status__rules" type="button" data-action="open-rules">❓ Правила</button>
      `;
    }

    const subCastle = $('node-castle-sub');
    const subRing = $('node-ring-sub');
    const subClan = $('node-clan-sub');
    const subShop = $('node-shop-sub');
    if (subCastle) {
      subCastle.textContent = `Кампания · ур. ${profile.level}`;
    }
    if (subRing) {
      subRing.textContent = `${enemy.icon} ${enemy.name}`;
    }
    if (subClan) {
      subClan.textContent = profile.clan ? `Клан «${profile.clan}»` : 'Кланы';
    }
    if (subShop) {
      subShop.textContent = `Сундук · ${CHEST_COST} 💰`;
    }

    const hint = $('map-hint');
    if (hint) {
      const tip = TIPS[(profile.wins + profile.losses) % TIPS.length];
      hint.textContent = `💡 ${tip}`;
    }

    updateCurrencyUI();
  }

  function countInDeck(cardId) {
    return profile.deck.filter((id) => id === cardId).length;
  }

  function renderCollection() {
    const grid = $('collection-grid');
    if (!grid) {
      return;
    }

    const sorted = [...COLLECTION_CARDS].sort((a, b) => {
      if (a.cost !== b.cost) {
        return a.cost - b.cost;
      }
      if (a.type !== b.type) {
        return a.type === 'minion' ? -1 : 1;
      }
      return a.name.localeCompare(b.name, 'ru');
    });

    grid.innerHTML = sorted.map((card) => {
      const owned = profile.collection[card.id] || 0;
      const inDeck = countInDeck(card.id);
      const limit = Math.min(maxCopiesFor(card), owned);
      const canAdd = owned > 0 && profile.deck.length < DECK_SIZE && inDeck < limit;
      const canRemove = inDeck > 0;

      return `<div class="collection-card${owned === 0 ? ' is-locked' : ''}">
        ${cardHtml(card)}
        <div class="collection-card__meta">
          <span>В колоде: <b>${inDeck}</b> / ${limit}</span>
          <span class="collection-card__owned">Есть: ${owned}</span>
        </div>
        <div class="collection-card__buttons">
          <button class="btn btn--ghost btn--small" type="button" data-collection-add="${card.id}"${canAdd ? '' : ' disabled'}>+ В колоду</button>
          <button class="btn btn--ghost btn--small" type="button" data-collection-remove="${card.id}"${canRemove ? '' : ' disabled'}>−</button>
        </div>
      </div>`;
    }).join('');

    renderDeckPanel();
    updateCurrencyUI();
  }

  function renderDeckPanel() {
    const panel = $('deck-panel');
    if (!panel) {
      return;
    }

    const counts = new Map();
    profile.deck.forEach((id) => counts.set(id, (counts.get(id) || 0) + 1));
    const entries = [...counts.entries()]
      .map(([id, count]) => ({ card: getCard(id), count }))
      .filter((entry) => entry.card)
      .sort((a, b) => a.card.cost - b.card.cost || a.card.name.localeCompare(b.card.name, 'ru'));

    const totalCost = entries.reduce((sum, entry) => sum + entry.card.cost * entry.count, 0);
    const average = entries.length > 0 ? (totalCost / profile.deck.length).toFixed(1) : '0.0';
    const isReady = profile.deck.length === DECK_SIZE;

    panel.innerHTML = `
      <h2 class="deck-panel__title">Колода <span>${profile.deck.length} / ${DECK_SIZE}</span></h2>
      <p class="deck-panel__note">Средняя стоимость: ${average} маны${isReady ? '' : '. Для боя нужно ровно 16 карт.'}</p>
      <ul class="deck-panel__list">
        ${entries.map((entry) => `<li><span>${entry.count}× ${esc(entry.card.name)}</span><b>${entry.card.cost} 💧</b></li>`).join('')}
      </ul>
      <div class="deck-panel__buttons">
        <button class="btn btn--gold" type="button" data-action="collection-battle"${isReady ? '' : ' disabled'}>⚔ В бой</button>
        <button class="btn btn--ghost btn--small" type="button" data-action="reset-deck">Стартовая колода</button>
        <button class="btn btn--ghost btn--small" type="button" data-action="back-menu">← В меню</button>
      </div>
    `;

    const mobileCount = $('mobile-deck-count');
    if (mobileCount) {
      mobileCount.textContent = `${profile.deck.length} / ${DECK_SIZE}`;
    }
    const mobileFightButton = $('mobile-fight-btn');
    if (mobileFightButton) {
      mobileFightButton.disabled = !isReady;
    }
  }

  function showMenu() {
    if (battle && battle.over) {
      battle = null;
    }
    renderMenu();
    showScreen('menu');
  }

  function showCollection() {
    renderCollection();
    showScreen('collection');
  }

  function addToDeck(cardId) {
    const card = getCard(cardId);
    if (!card) {
      return;
    }
    const owned = profile.collection[cardId] || 0;
    const inDeck = countInDeck(cardId);
    const limit = Math.min(maxCopiesFor(card), owned);
    if (owned <= 0) {
      toast('Эта карта ещё не открыта', 'error');
      return;
    }
    if (profile.deck.length >= DECK_SIZE) {
      toast(`В колоде уже ${DECK_SIZE} карт`, 'error');
      Sound.play('error');
      return;
    }
    if (inDeck >= limit) {
      toast('Достигнут лимит копий этой карты', 'error');
      Sound.play('error');
      return;
    }
    profile.deck.push(cardId);
    saveProfile();
    renderCollection();
    Sound.play('card');
  }

  function removeFromDeck(cardId) {
    const index = profile.deck.lastIndexOf(cardId);
    if (index < 0) {
      return;
    }
    profile.deck.splice(index, 1);
    saveProfile();
    renderCollection();
    Sound.play('click');
  }

  function resetDeck() {
    profile.deck = defaultDeck();
    saveProfile();
    renderCollection();
    Sound.play('click');
    toast('Колода сброшена к стартовой');
  }

  /* ===== Сундук ===== */

  function openChest() {
    if (profile.gold < CHEST_COST) {
      toast('Не хватает золота: нужно 100', 'error');
      Sound.play('error');
      return;
    }

    const candidates = COLLECTION_CARDS.filter((card) => (profile.collection[card.id] || 0) < maxCopiesFor(card));
    if (candidates.length === 0) {
      profile.gold += 30;
      saveProfile();
      renderMenu();
      toast('Все карты уже собраны! Получено 30 золота', 'gold');
      Sound.play('chest');
      return;
    }

    profile.gold -= CHEST_COST;

    const weights = { common: 55, rare: 27, epic: 13, legendary: 5 };
    const pool = [];
    candidates.forEach((card) => {
      const weight = weights[card.rarity] || 10;
      for (let i = 0; i < weight; i += 1) {
        pool.push(card);
      }
    });
    const card = pool[Math.floor(Math.random() * pool.length)] || candidates[0];
    profile.collection[card.id] = (profile.collection[card.id] || 0) + 1;
    profile.chestsOpened += 1;
    saveProfile();
    renderMenu();
    Sound.play('chest');

    const color = RARITY_COLOR[card.rarity] || '#b8c4d2';
    openModal(`
      <p class="modal__kicker">Сундук героя</p>
      <h2 class="modal__title">Новая карта!</h2>
      <div class="chest-reveal">
        ${cardHtml(card)}
        <div class="chest-reveal__name">${esc(card.name)}</div>
        <div class="chest-reveal__rarity" style="color:${color}">${RARITY_LABEL[card.rarity]} · теперь у вас ${profile.collection[card.id]} шт.</div>
      </div>
      <div class="modal__actions">
        <button class="btn btn--ghost" type="button" data-action="close-modal">Отлично</button>
        <button class="btn btn--gold" type="button" data-action="chest-again"${profile.gold >= CHEST_COST ? '' : ' disabled'}>Ещё сундук (100 💰)</button>
      </div>
    `);
  }

  /* ===== Бой: состояние ===== */

  function getEnemyDeck(maxCost) {
    const pool = COLLECTION_CARDS.filter((card) => card.cost <= maxCost);
    const deck = [];
    const counts = {};
    let guard = 600;

    while (deck.length < DECK_SIZE && guard > 0) {
      guard -= 1;
      const card = pool[Math.floor(Math.random() * pool.length)];
      if (!card) {
        break;
      }
      const max = maxCopiesFor(card);
      if ((counts[card.id] || 0) >= max) {
        continue;
      }
      counts[card.id] = (counts[card.id] || 0) + 1;
      deck.push(card.id);
    }

    for (const card of pool) {
      if (deck.length >= DECK_SIZE) {
        break;
      }
      const max = maxCopiesFor(card);
      while (deck.length < DECK_SIZE && (counts[card.id] || 0) < max) {
        counts[card.id] = (counts[card.id] || 0) + 1;
        deck.push(card.id);
      }
    }

    return shuffle(deck);
  }

  function createBattle() {
    const enemyHero = getEnemyHero(profile.level);
    const hero = getHeroData();

    battle = {
      over: false,
      busy: false,
      turn: 'player',
      round: 0,
      selectedCard: null,
      selectedAttackerUid: null,
      player: {
        side: 'player',
        name: hero.name,
        title: hero.title,
        icon: hero.icon,
        art: ART.heroKnight,
        hp: PLAYER_HP,
        maxHp: PLAYER_HP,
        mana: 0,
        maxMana: 0,
        deck: shuffle([...profile.deck]),
        hand: [],
        board: [],
        fatigue: 0
      },
      enemy: {
        side: 'enemy',
        name: enemyHero.name,
        title: enemyHero.title,
        icon: enemyHero.icon,
        art: enemyHero.art,
        hp: enemyHero.hp,
        maxHp: enemyHero.hp,
        mana: 0,
        maxMana: 0,
        deck: getEnemyDeck(enemyHero.maxCost),
        hand: [],
        board: [],
        fatigue: 0
      }
    };

    drawCards('player', 3);
    drawCards('enemy', 3);
    ensureOpeningPlayable('player');
    ensureOpeningPlayable('enemy');
    startTurn('player');
    return battle;
  }

  function ensureOpeningPlayable(side) {
    const state = battle[side];
    if (state.hand.some((entry) => {
      const card = getCard(entry.cardId);
      return card && card.cost <= 1;
    })) {
      return;
    }
    const cheapIndex = state.deck.findIndex((id) => {
      const card = getCard(id);
      return card && card.cost <= 1;
    });
    if (cheapIndex < 0) {
      return;
    }
    let replaceIndex = 0;
    state.hand.forEach((entry, index) => {
      const card = getCard(entry.cardId);
      const current = getCard(state.hand[replaceIndex].cardId);
      if (card && current && card.cost > current.cost) {
        replaceIndex = index;
      }
    });
    const cheapId = state.deck.splice(cheapIndex, 1)[0];
    const removed = state.hand.splice(replaceIndex, 1)[0];
    state.hand.push({ uid: nextUid(), cardId: cheapId });
    state.deck.push(removed.cardId);
    state.deck = shuffle(state.deck);
  }

  function startBattle() {
    if (profile.deck.length !== DECK_SIZE) {
      toast(`Для боя нужна колода из ${DECK_SIZE} карт`, 'error');
      showCollection();
      return;
    }
    closeModal();
    createBattle();
    showScreen('battle');
    renderBattle();
    Sound.play('turn');
    showTurnBanner('Ваш ход', false);
  }

  function drawCards(side, count) {
    const state = battle[side];
    for (let i = 0; i < count; i += 1) {
      if (state.deck.length === 0) {
        state.fatigue = (state.fatigue || 0) + 1;
        damageHero(side, state.fatigue);
        continue;
      }
      const cardId = state.deck.pop();
      if (state.hand.length >= HAND_LIMIT) {
        toast('Рука переполнена — карта сгорела');
        continue;
      }
      state.hand.push({ uid: nextUid(), cardId });
    }
  }

  function startTurn(side) {
    if (!battle) {
      return;
    }
    battle.turn = side;
    if (side === 'player') {
      battle.round = (battle.round || 0) + 1;
    }
    const state = battle[side];
    state.maxMana = Math.min(10, state.maxMana + 1);
    state.mana = state.maxMana;
    state.board.forEach((minion) => {
      minion.canAttack = true;
    });
    drawCards(side, 1);
    battle.selectedCard = null;
    battle.selectedAttackerUid = null;
  }

  function createMinion(card) {
    const keywords = Array.isArray(card.keywords) ? [...card.keywords] : [];
    return {
      uid: nextUid(),
      cardId: card.id,
      name: card.name,
      icon: card.icon,
      attack: card.attack,
      health: card.health,
      maxHealth: card.health,
      canAttack: keywords.includes('charge'),
      keywords,
      text: card.text || ''
    };
  }

  function findMinion(side, uid) {
    if (!battle) {
      return null;
    }
    return battle[side].board.find((minion) => minion.uid === uid) || null;
  }

  /* ===== Бой: эффекты ===== */

  function addFx(side, kind, uid, text, cls) {
    pendingFx.push({ side, kind, uid, text, cls });
  }

  function damageHero(side, amount) {
    if (!battle || amount <= 0) {
      return;
    }
    const state = battle[side];
    state.hp = Math.max(0, state.hp - amount);
    addFx(side, 'hero', null, `-${amount}`, 'damage');
    Sound.play('hit');
  }

  function healHero(side, amount) {
    const state = battle[side];
    const before = state.hp;
    state.hp = Math.min(state.maxHp, state.hp + amount);
    const healed = state.hp - before;
    if (healed > 0) {
      addFx(side, 'hero', null, `+${healed}`, 'heal');
      Sound.play('heal');
    }
  }

  function damageMinion(side, minion, amount) {
    if (!minion || amount <= 0) {
      return;
    }
    minion.health -= amount;
    addFx(side, 'minion', minion.uid, `-${amount}`, 'damage');
  }

  function buffMinion(minion, attack, health, side = null) {
    if (!minion) {
      return;
    }
    minion.attack += attack;
    minion.health += health;
    minion.maxHealth += health;
    addFx(side, 'minion', minion.uid, `+${attack}/+${health}`, 'buff');
  }

  function summonToken(side, tokenId) {
    const state = battle[side];
    const card = getCard(tokenId);
    if (!card || state.board.length >= BOARD_LIMIT) {
      return null;
    }
    const minion = createMinion(card);
    state.board.push(minion);
    return minion;
  }

  function cleanupDead() {
    if (!battle) {
      return;
    }
    ['player', 'enemy'].forEach((side) => {
      battle[side].board = battle[side].board.filter((minion) => minion.health > 0);
    });
  }

  function applyBattlecry(side, card) {
    if (!card.battlecry) {
      return;
    }
    const enemySide = opponent(side);
    const cry = card.battlecry;

    if (cry.type === 'healHero') {
      healHero(side, cry.amount);
    } else if (cry.type === 'heroDamage') {
      damageHero(enemySide, cry.amount);
    } else if (cry.type === 'aoeEnemy') {
      battle[enemySide].board.forEach((minion) => damageMinion(enemySide, minion, cry.amount));
    } else if (cry.type === 'summon') {
      summonToken(side, cry.token);
    }
  }

  function applySpellEffect(card, side, target) {
    const enemySide = opponent(side);
    const effect = card.spell;
    if (!effect) {
      return;
    }

    if (effect.type === 'damage') {
      if (target.kind === 'hero') {
        damageHero(target.side, effect.amount);
      } else {
        const minion = findMinion(target.side, target.uid);
        damageMinion(target.side, minion, effect.amount);
      }
    } else if (effect.type === 'buff') {
      const minion = findMinion(target.side, target.uid);
      buffMinion(minion, effect.attack, effect.health, target.side);
    } else if (effect.type === 'healHero') {
      healHero(side, effect.amount);
    } else if (effect.type === 'draw') {
      drawCards(side, effect.amount);
    } else if (effect.type === 'aoeEnemy') {
      battle[enemySide].board.forEach((minion) => damageMinion(enemySide, minion, effect.amount));
    } else if (effect.type === 'summon') {
      summonToken(side, effect.token);
    } else if (effect.type === 'buffAll') {
      battle[side].board.forEach((minion) => buffMinion(minion, effect.attack, effect.health, side));
    }
  }

  /* ===== Бой: валидация и разыгрывание ===== */

  function canPlayMinion(side, card) {
    const state = battle[side];
    return state.mana >= card.cost && state.board.length < BOARD_LIMIT;
  }

  function canCastNoTarget(card, side) {
    const state = battle[side];
    const enemyState = battle[opponent(side)];
    const effect = card.spell;
    if (!effect) {
      return false;
    }
    if (effect.type === 'summon') {
      return state.board.length < BOARD_LIMIT;
    }
    if (effect.type === 'buffAll') {
      return state.board.length > 0;
    }
    if (effect.type === 'aoeEnemy') {
      return enemyState.board.length > 0;
    }
    if (effect.type === 'draw') {
      return state.deck.length > 0;
    }
    if (effect.type === 'healHero') {
      return state.hp < state.maxHp;
    }
    return true;
  }

  function hasValidSpellTargets(card, side) {
    if (card.target === 'enemyAny') {
      return true;
    }
    if (card.target === 'friendlyMinion') {
      return battle[side].board.length > 0;
    }
    return false;
  }

  function isTargetValidFor(side, card, target) {
    if (!target) {
      return card.target === 'none';
    }
    const enemySide = opponent(side);
    if (card.target === 'enemyAny') {
      if (target.side !== enemySide) {
        return false;
      }
      if (target.kind === 'hero') {
        return true;
      }
      return Boolean(findMinion(enemySide, target.uid));
    }
    if (card.target === 'friendlyMinion') {
      if (target.side !== side || target.kind !== 'minion') {
        return false;
      }
      return Boolean(findMinion(side, target.uid));
    }
    return false;
  }

  function playMinionFromHand(side, handEntry, card) {
    if (!battle || !handEntry || !card) {
      return false;
    }
    const state = battle[side];
    const handIndex = state.hand.findIndex((entry) => entry.uid === handEntry.uid);
    if (handIndex < 0 || !canPlayMinion(side, card)) {
      return false;
    }
    state.hand.splice(handIndex, 1);
    state.mana -= card.cost;
    const minion = createMinion(card);
    state.board.push(minion);
    Sound.play('summon');
    applyBattlecry(side, card);
    return true;
  }

  function castSpell(side, handEntry, card, target) {
    if (!battle || !handEntry || !card) {
      return false;
    }
    const state = battle[side];
    const handIndex = state.hand.findIndex((entry) => entry.uid === handEntry.uid);
    if (handIndex < 0 || state.mana < card.cost) {
      return false;
    }
    if (!isTargetValidFor(side, card, target)) {
      return false;
    }
    if (card.target === 'none' && !canCastNoTarget(card, side)) {
      return false;
    }
    state.hand.splice(handIndex, 1);
    state.mana -= card.cost;
    Sound.play('spell');
    applySpellEffect(card, side, target);
    return true;
  }

  function getPlayerAttackTargets() {
    const enemyBoard = battle.enemy.board;
    const taunts = enemyBoard.filter((minion) => minion.keywords.includes('taunt'));
    if (taunts.length > 0) {
      const set = new Set(taunts.map((minion) => minion.uid));
      return { minions: set, hero: false, tauntBlocked: true };
    }
    return {
      minions: new Set(enemyBoard.map((minion) => minion.uid)),
      hero: true,
      tauntBlocked: false
    };
  }

  function getBattleTargetFlags() {
    const flags = {
      mode: null,
      enemyMinions: new Set(),
      friendlyMinions: new Set(),
      hero: false,
      tauntBlocked: false,
      dropzone: false
    };
    if (!battle || battle.over || battle.busy || battle.turn !== 'player') {
      return flags;
    }

    if (battle.selectedAttackerUid) {
      const attacker = findMinion('player', battle.selectedAttackerUid);
      if (attacker && attacker.canAttack && attacker.attack > 0) {
        const targets = getPlayerAttackTargets();
        flags.mode = 'attack';
        flags.enemyMinions = targets.minions;
        flags.hero = targets.hero;
        flags.tauntBlocked = targets.tauntBlocked;
        return flags;
      }
    }

    if (battle.selectedCard) {
      const entry = battle.player.hand.find((item) => item.uid === battle.selectedCard.uid);
      const card = entry ? getCard(entry.cardId) : null;
      if (card) {
        if (card.type === 'spell' && card.target === 'enemyAny') {
          flags.mode = 'spell';
          flags.hero = true;
          battle.enemy.board.forEach((minion) => flags.enemyMinions.add(minion.uid));
        } else if (card.type === 'spell' && card.target === 'friendlyMinion') {
          flags.mode = 'spell';
          battle.player.board.forEach((minion) => flags.friendlyMinions.add(minion.uid));
        } else if (card.type === 'minion' && battle.player.board.length < BOARD_LIMIT) {
          flags.dropzone = true;
        }
      }
    }

    return flags;
  }

  /* ===== Бой: анимации ===== */

  function showTurnBanner(text, isEnemy) {
    const banner = $('turn-banner');
    if (!banner) {
      return;
    }
    banner.textContent = text;
    banner.classList.remove('is-visible');
    banner.classList.toggle('turn-banner--enemy', Boolean(isEnemy));
    void banner.offsetWidth;
    banner.classList.add('is-visible');
  }

  function spawnBurst(target, variant) {
    const root = $('battle-fx');
    if (!root || !target) {
      return;
    }
    const rect = target.getBoundingClientRect();
    const burst = document.createElement('div');
    burst.className = `fx-burst fx-burst--${variant || 'damage'}`;
    burst.style.left = `${rect.left + rect.width / 2}px`;
    burst.style.top = `${rect.top + rect.height / 2}px`;
    burst.innerHTML = '<b></b><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>';
    root.appendChild(burst);
    setTimeout(() => burst.remove(), 780);
  }

  function flushFx() {
    if (pendingFx.length === 0) {
      return;
    }
    const queue = pendingFx;
    pendingFx = [];
    const root = $('battle-fx');
    if (!root) {
      return;
    }

    queue.forEach((fx) => {
      let target = null;
      if (fx.kind === 'hero') {
        target = document.querySelector(`.hero-panel[data-hero-side="${fx.side}"] .hero-panel__portrait`);
      } else {
        target = document.querySelector(`.minion[data-minion-uid="${fx.uid}"] .minion__portrait`);
      }
      if (!target) {
        return;
      }
      const rect = target.getBoundingClientRect();
      const span = document.createElement('span');
      span.className = `float-text float-text--${fx.cls || 'damage'}`;
      span.textContent = fx.text;
      span.style.left = `${rect.left + rect.width / 2}px`;
      span.style.top = `${rect.top + rect.height / 2}px`;
      root.appendChild(span);
      spawnBurst(target, fx.cls || 'damage');
      if (fx.kind === 'hero' && fx.cls === 'damage') {
        const battleEl = document.querySelector('.battle');
        if (battleEl) {
          battleEl.classList.remove('is-shaking');
          void battleEl.offsetWidth;
          battleEl.classList.add('is-shaking');
          setTimeout(() => battleEl.classList.remove('is-shaking'), 360);
        }
      }
      setTimeout(() => span.remove(), 950);
    });
  }

  async function animateAttack(attackerUid) {
    const element = document.querySelector(`.minion[data-minion-uid="${attackerUid}"]`);
    if (element) {
      element.classList.add('is-attacking');
    }
    await sleep(180);
  }

  /* ===== Бой: отрисовка ===== */

  function heroPanelHtml(side, flags, extraTarget = false) {
    const state = battle[side];
    const isEnemy = side === 'enemy';
    const percent = Math.max(0, Math.round((state.hp / state.maxHp) * 100));
    const crystals = [];
    for (let i = 1; i <= state.maxMana; i += 1) {
      crystals.push(`<span class="mana-crystal${i <= state.mana ? ' is-full' : ''}"></span>`);
    }
    const targetable = extraTarget || (isEnemy && flags.hero);
    const portrait = state.art
      ? `<img class="hero-panel__art" src="${state.art}" alt="" draggable="false">`
      : (isEnemy ? state.icon : '🛡️');
    return `<div class="hero-panel hero-panel--${side}${targetable ? ' is-target' : ''}" data-hero-side="${side}">
      <div class="hero-panel__portrait">${portrait}</div>
      <div class="hero-panel__info">
        <div class="hero-panel__name">${esc(state.name)}<span>${esc(state.title || '')}</span></div>
        <div class="hero-panel__meta">
          <div class="hp-bar">
            <div class="hp-bar__fill" style="width:${percent}%"></div>
            <div class="hp-bar__text">${state.hp} / ${state.maxHp}</div>
          </div>
        </div>
        <div class="mana-row">${crystals.join('')}<span class="mana-text">${state.mana}/${state.maxMana}</span></div>
      </div>
    </div>`;
  }

  function renderBoard(side, flags) {
    const board = $(`${side}-board`);
    if (!board) {
      return;
    }
    const state = battle[side];
    const isDropzone = side === 'player' && flags.dropzone;
    board.classList.toggle('is-dropzone', isDropzone);

    if (state.board.length === 0) {
      board.innerHTML = `<span class="board-row__empty">${side === 'enemy' ? 'Отряды противника' : (isDropzone ? 'Кликните сюда, чтобы выставить отряд' : 'Ваши отряды')}</span>`;
      return;
    }

    board.innerHTML = state.board.map((minion) => {
      const classes = ['minion', `minion--${side}`];
      const isPlayer = side === 'player';
      const ready = isPlayer && battle.turn === 'player' && !battle.busy && minion.canAttack && minion.attack > 0;
      const exhausted = side === battle.turn && !battle.busy && !minion.canAttack;
      const selected = isPlayer && battle.selectedAttackerUid === minion.uid;
      let target = false;
      let friendlyTarget = false;

      if (flags.mode === 'attack' && side === 'enemy' && flags.enemyMinions.has(minion.uid)) {
        target = true;
      } else if (flags.mode === 'spell') {
        if (side === 'enemy' && flags.enemyMinions.has(minion.uid)) {
          target = true;
        }
        if (side === 'player' && flags.friendlyMinions.has(minion.uid)) {
          friendlyTarget = true;
        }
      }

      if (ready) classes.push('is-ready');
      if (exhausted) classes.push('is-exhausted');
      if (selected) classes.push('is-selected');
      if (target) classes.push('is-target');
      if (friendlyTarget) classes.push('is-target-friendly');

      const taunt = minion.keywords.includes('taunt') ? '<span class="minion__taunt">провокация</span>' : '';
      const charge = minion.keywords.includes('charge') ? '<span class="minion__charge">⚡</span>' : '';
      const healthClass = minion.health < minion.maxHealth ? ' is-damaged' : '';
      const minionArt = cardArtUrl(minion.cardId);
      const portraitHtml = minionArt
        ? `<img class="minion__art" src="${minionArt}" alt="" draggable="false">`
        : minion.icon;

      return `<div class="${classes.join(' ')}" data-minion-uid="${minion.uid}" data-side="${side}" title="${esc(minion.text || '')}">
        ${taunt}${charge}
        <div class="minion__portrait">${portraitHtml}</div>
        <div class="minion__name">${esc(minion.name)}</div>
        <span class="minion__attack">${minion.attack}</span>
        <span class="minion__health${healthClass}">${minion.health}</span>
      </div>`;
    }).join('');
  }

  function renderBattle() {
    if (!battle) {
      return;
    }
    const flags = getBattleTargetFlags();

    $('battle-top').innerHTML = `${heroPanelHtml('enemy', flags)}
      <div class="battle-round"><span>Раунд</span><b>${battle.round || 1}</b></div>
      <div class="enemy-hand-info">
        <img class="enemy-hand-back" src="${ART.cardBack}" alt="" draggable="false">
        <span>В руке: <b>${battle.enemy.hand.length}</b> · Колода: <b>${battle.enemy.deck.length}</b></span>
      </div>`;

    const handHtml = battle.player.hand.map((entry) => {
      const card = getCard(entry.cardId);
      if (!card) {
        return '';
      }
      const playable = battle.turn === 'player' && !battle.busy && !battle.over && battle.player.mana >= card.cost;
      const selected = battle.selectedCard && battle.selectedCard.uid === entry.uid;
      const classes = ['hand__card'];
      if (playable) {
        classes.push('is-playable');
      } else {
        classes.push('is-disabled');
      }
      if (selected) {
        classes.push('is-selected');
      }
      return `<div class="${classes.join(' ')}" data-hand-uid="${entry.uid}">${cardHtml(card)}</div>`;
    }).join('');

    const canEnd = battle.turn === 'player' && !battle.busy && !battle.over;
    $('battle-bottom').innerHTML = `
      ${heroPanelHtml('player', flags)}
      <div class="hand">${handHtml || '<span class="board-row__empty">Карт в руке нет</span>'}</div>
      <div class="battle-controls">
        <div class="deck-info">Колода: <b>${battle.player.deck.length}</b> · Рука: <b>${battle.player.hand.length}</b></div>
        <button class="btn btn--end" type="button" data-action="end-turn"${canEnd ? '' : ' disabled'}>${battle.turn === 'player' ? 'Завершить ход' : 'Ход противника…'}</button>
      </div>
    `;

    renderBoard('enemy', flags);
    renderBoard('player', flags);
    updateBattleHint(flags);
    flushFx();
  }

  function updateBattleHint(flags) {
    const hint = $('battle-hint');
    if (!hint) {
      return;
    }
    let text = '';
    if (battle && !battle.over && battle.turn === 'player' && !battle.busy) {
      if (battle.selectedCard) {
        const entry = battle.player.hand.find((item) => item.uid === battle.selectedCard.uid);
        const card = entry ? getCard(entry.cardId) : null;
        if (card) {
          if (card.type === 'minion') {
            text = flags.dropzone ? 'Кликните по своему полю боя, чтобы выставить отряд' : 'На поле уже максимум отрядов';
          } else if (card.target === 'enemyAny') {
            text = 'Выберите цель врага для заклинания';
          } else if (card.target === 'friendlyMinion') {
            text = 'Выберите свой отряд для заклинания';
          }
        }
      } else if (battle.selectedAttackerUid) {
        text = flags.tauntBlocked ? 'У врага есть провокация — атакуйте только отряд с провокацией' : 'Выберите цель для атаки';
      }
    }
    hint.textContent = text;
    hint.classList.toggle('is-visible', Boolean(text));
  }

  /* ===== Бой: действия игрока ===== */

  function clearSelection() {
    if (!battle) {
      return;
    }
    battle.selectedCard = null;
    battle.selectedAttackerUid = null;
  }

  function onHandCardClick(uid) {
    if (!battle || battle.over || battle.busy || battle.turn !== 'player') {
      return;
    }
    const entry = battle.player.hand.find((item) => item.uid === uid);
    if (!entry) {
      return;
    }
    const card = getCard(entry.cardId);
    if (!card) {
      return;
    }
    if (battle.player.mana < card.cost) {
      toast('Недостаточно маны', 'error');
      Sound.play('error');
      return;
    }

    if (battle.selectedCard && battle.selectedCard.uid === uid) {
      clearSelection();
      Sound.play('click');
      renderBattle();
      return;
    }

    battle.selectedAttackerUid = null;

    if (card.type === 'spell' && card.target === 'none') {
      if (!canCastNoTarget(card, 'player')) {
        toast('Сейчас это заклинание не сработает', 'error');
        Sound.play('error');
        return;
      }
      clearSelection();
      if (castSpell('player', entry, card, null)) {
        cleanupDead();
        renderBattle();
        checkBattleEnd();
      }
      return;
    }

    if (card.type === 'minion') {
      if (battle.player.board.length >= BOARD_LIMIT) {
        toast('На поле уже 5 отрядов', 'error');
        Sound.play('error');
        return;
      }
      battle.selectedCard = { uid };
      Sound.play('click');
      renderBattle();
      return;
    }

    if (card.type === 'spell') {
      if (!hasValidSpellTargets(card, 'player')) {
        toast('Нет подходящей цели для заклинания', 'error');
        Sound.play('error');
        return;
      }
      battle.selectedCard = { uid };
      Sound.play('click');
      renderBattle();
    }
  }

  function onBoardClick(side) {
    if (!battle || battle.over || battle.busy || battle.turn !== 'player') {
      return;
    }
    if (side === 'player' && battle.selectedCard) {
      const entry = battle.player.hand.find((item) => item.uid === battle.selectedCard.uid);
      const card = entry ? getCard(entry.cardId) : null;
      if (card && card.type === 'minion') {
        if (!canPlayMinion('player', card)) {
          toast('На поле уже 5 отрядов', 'error');
          Sound.play('error');
          return;
        }
        clearSelection();
        if (playMinionFromHand('player', entry, card)) {
          cleanupDead();
          renderBattle();
          checkBattleEnd();
        }
        return;
      }
    }
    if (battle.selectedAttackerUid || battle.selectedCard) {
      clearSelection();
      renderBattle();
    }
  }

  function playPlayerSpell(entry, card, target) {
    if (!battle || battle.busy || battle.over) {
      return;
    }
    clearSelection();
    if (castSpell('player', entry, card, target)) {
      cleanupDead();
      renderBattle();
      checkBattleEnd();
    } else {
      Sound.play('error');
      renderBattle();
    }
  }

  function onHeroClick(side) {
    if (!battle || battle.over || battle.busy || battle.turn !== 'player') {
      return;
    }
    if (side === 'enemy') {
      if (battle.selectedAttackerUid) {
        const targets = getPlayerAttackTargets();
        if (!targets.hero) {
          toast('Сначала атакуйте отряд с провокацией', 'error');
          Sound.play('error');
          return;
        }
        tryPlayerAttack({ side: 'enemy', kind: 'hero' });
        return;
      }
      if (battle.selectedCard) {
        const entry = battle.player.hand.find((item) => item.uid === battle.selectedCard.uid);
        const card = entry ? getCard(entry.cardId) : null;
        if (card && card.type === 'spell' && card.target === 'enemyAny') {
          playPlayerSpell(entry, card, { side: 'enemy', kind: 'hero' });
        }
      }
      return;
    }

    if (battle.selectedCard || battle.selectedAttackerUid) {
      clearSelection();
      renderBattle();
    }
  }

  function onMinionClick(side, uid) {
    if (!battle || battle.over || battle.busy || battle.turn !== 'player') {
      return;
    }
    const minion = findMinion(side, uid);
    if (!minion) {
      return;
    }

    if (battle.selectedCard) {
      const entry = battle.player.hand.find((item) => item.uid === battle.selectedCard.uid);
      const card = entry ? getCard(entry.cardId) : null;
      if (card && card.type === 'spell') {
        if (card.target === 'enemyAny' && side === 'enemy') {
          playPlayerSpell(entry, card, { side: 'enemy', kind: 'minion', uid });
        } else if (card.target === 'friendlyMinion' && side === 'player') {
          playPlayerSpell(entry, card, { side: 'player', kind: 'minion', uid });
        } else {
          toast('Неподходящая цель для заклинания', 'error');
          Sound.play('error');
        }
      }
      return;
    }

    if (battle.selectedAttackerUid) {
      if (side === 'enemy') {
        const targets = getPlayerAttackTargets();
        if (!targets.minions.has(uid)) {
          toast('Сначала атакуйте отряд с провокацией', 'error');
          Sound.play('error');
          return;
        }
        tryPlayerAttack({ side: 'enemy', kind: 'minion', uid });
      } else {
        if (uid === battle.selectedAttackerUid) {
          clearSelection();
          renderBattle();
          return;
        }
        const own = findMinion('player', uid);
        if (!own) {
          return;
        }
        if (own.attack <= 0) {
          toast('Этот отряд не может атаковать', 'error');
          Sound.play('error');
          return;
        }
        if (!own.canAttack) {
          toast('Отряд уже атаковал или ещё не готов', 'error');
          Sound.play('error');
          return;
        }
        battle.selectedAttackerUid = uid;
        Sound.play('click');
        renderBattle();
      }
      return;
    }

    if (side === 'player') {
      if (minion.attack <= 0) {
        toast('Этот отряд не может атаковать', 'error');
        Sound.play('error');
        return;
      }
      if (!minion.canAttack) {
        toast('Отряд ещё не может атаковать', 'error');
        Sound.play('error');
        return;
      }
      battle.selectedAttackerUid = uid;
      Sound.play('click');
      renderBattle();
    }
  }

  function resolveCombat(attackerSide, attacker, target) {
    const defenderSide = opponent(attackerSide);
    attacker.canAttack = false;

    if (target.kind === 'hero') {
      damageHero(defenderSide, attacker.attack);
      return;
    }

    const defender = findMinion(defenderSide, target.uid);
    if (!defender) {
      return;
    }
    const attackDamage = attacker.attack;
    const retaliation = defender.attack;
    damageMinion(defenderSide, defender, attackDamage);
    if (retaliation > 0) {
      damageMinion(attackerSide, attacker, retaliation);
    }
  }

  async function tryPlayerAttack(target) {
    if (!battle || battle.over || battle.busy) {
      return;
    }
    const attacker = findMinion('player', battle.selectedAttackerUid);
    if (!attacker || !attacker.canAttack || attacker.attack <= 0) {
      clearSelection();
      renderBattle();
      return;
    }
    const targets = getPlayerAttackTargets();
    if (target.kind === 'hero') {
      if (!targets.hero) {
        toast('Сначала атакуйте отряд с провокацией', 'error');
        Sound.play('error');
        return;
      }
    } else if (!targets.minions.has(target.uid)) {
      toast('Сначала атакуйте отряд с провокацией', 'error');
      Sound.play('error');
      return;
    }

    battle.busy = true;
    battle.selectedAttackerUid = null;
    renderBattle();
    Sound.play('attack');
    await animateAttack(attacker.uid);
    resolveCombat('player', attacker, target);
    renderBattle();
    await sleep(340);
    cleanupDead();
    renderBattle();
    battle.busy = false;
    if (!checkBattleEnd()) {
      renderBattle();
    }
  }

  /* ===== Бой: ход противника ===== */

  function chooseEnemyAttack(attacker) {
    const player = battle.player;
    const taunts = player.board.filter((minion) => minion.keywords.includes('taunt'));

    if (taunts.length > 0) {
      const sorted = [...taunts].sort((a, b) => {
        const scoreA = (a.health <= attacker.attack ? 2 : 0) + (a.attack < attacker.health ? 1 : 0);
        const scoreB = (b.health <= attacker.attack ? 2 : 0) + (b.attack < attacker.health ? 1 : 0);
        return (scoreB - scoreA) || (a.health - b.health);
      });
      return { side: 'player', kind: 'minion', uid: sorted[0].uid };
    }

    const readyAttack = battle.enemy.board
      .filter((minion) => minion.canAttack && minion.attack > 0)
      .reduce((sum, minion) => sum + minion.attack, 0);

    if (player.hp <= attacker.attack || (player.board.length === 0 && player.hp <= readyAttack)) {
      return { side: 'player', kind: 'hero' };
    }

    let bestTarget = null;
    let bestScore = 2.5;
    for (const minion of player.board) {
      const canKill = minion.health <= attacker.attack;
      const willDie = minion.attack >= attacker.health;
      let score = 0;
      if (canKill) {
        score += 4 + minion.attack * 1.3 + (minion.keywords.includes('taunt') ? 1 : 0);
      } else {
        score -= 2;
      }
      if (willDie) {
        score -= 3;
      }
      if (minion.attack >= 5) {
        score += 1;
      }
      if (score > bestScore) {
        bestScore = score;
        bestTarget = minion;
      }
    }

    if (bestTarget) {
      return { side: 'player', kind: 'minion', uid: bestTarget.uid };
    }
    return { side: 'player', kind: 'hero' };
  }

  function chooseEnemyAction() {
    const enemy = battle.enemy;
    const player = battle.player;
    let best = null;

    for (const entry of enemy.hand) {
      const card = getCard(entry.cardId);
      if (!card || card.cost > enemy.mana) {
        continue;
      }
      let action = null;

      if (card.type === 'minion') {
        if (enemy.board.length >= BOARD_LIMIT) {
          continue;
        }
        let score = 10 + card.cost * 2;
        if (card.keywords.includes('taunt')) {
          score += 1.5;
        }
        if (card.keywords.includes('charge')) {
          score += 2;
        }
        if (card.battlecry) {
          if (card.battlecry.type === 'aoeEnemy') {
            score += player.board.length > 0 ? player.board.length * 1.5 : -8;
          }
          if (card.battlecry.type === 'healHero' && enemy.hp >= enemy.maxHp) {
            score -= 3;
          }
        }
        action = { uid: entry.uid, kind: 'minion', target: null, score };
      } else if (card.spell) {
        const effect = card.spell;
        if (effect.type === 'damage') {
          let bestTarget = { side: 'player', kind: 'hero' };
          let bestScore = effect.amount * 1.2;
          if (player.hp <= effect.amount) {
            bestTarget = { side: 'player', kind: 'hero' };
            bestScore = 1000;
          } else {
            for (const minion of player.board) {
              let score = 0;
              if (minion.health <= effect.amount) {
                score = 18 + minion.attack * 2 + card.cost;
              } else if (minion.attack >= 4) {
                score = 8;
              }
              if (score > bestScore) {
                bestScore = score;
                bestTarget = { side: 'player', kind: 'minion', uid: minion.uid };
              }
            }
          }
          action = { uid: entry.uid, kind: 'spell', target: bestTarget, score: bestScore };
        } else if (effect.type === 'buff') {
          if (enemy.board.length === 0) {
            continue;
          }
          const target = [...enemy.board].sort((a, b) => (b.attack + b.health) - (a.attack + a.health))[0];
          action = { uid: entry.uid, kind: 'spell', target: { side: 'enemy', kind: 'minion', uid: target.uid }, score: 12 + target.attack };
        } else if (effect.type === 'healHero') {
          if (enemy.hp >= enemy.maxHp - 2) {
            continue;
          }
          action = { uid: entry.uid, kind: 'spell', target: null, score: 9 + (enemy.maxHp - enemy.hp) * 0.4 };
        } else if (effect.type === 'draw') {
          if (enemy.hand.length >= 8 || enemy.deck.length === 0) {
            continue;
          }
          action = { uid: entry.uid, kind: 'spell', target: null, score: 8 };
        } else if (effect.type === 'aoeEnemy') {
          if (player.board.length === 0) {
            continue;
          }
          action = { uid: entry.uid, kind: 'spell', target: null, score: 11 + player.board.length * 3 };
        } else if (effect.type === 'summon') {
          if (enemy.board.length >= BOARD_LIMIT) {
            continue;
          }
          action = { uid: entry.uid, kind: 'spell', target: null, score: 11 };
        } else if (effect.type === 'buffAll') {
          if (enemy.board.length === 0) {
            continue;
          }
          action = { uid: entry.uid, kind: 'spell', target: null, score: 10 + enemy.board.length * 2.5 };
        }
      }

      if (action && (!best || action.score > best.score)) {
        best = action;
      }
    }

    if (best && best.score < 0) {
      return null;
    }
    return best;
  }

  async function enemyTurn() {
    if (!battle || battle.over) {
      return;
    }
    startTurn('enemy');
    Sound.play('turn');
    renderBattle();
    showTurnBanner('Ход противника', true);
    await sleep(720);
    if (battle.over) {
      return;
    }

    let guard = 30;
    while (guard > 0 && !battle.over) {
      guard -= 1;
      const action = chooseEnemyAction();
      if (!action) {
        break;
      }
      await sleep(420);
      if (battle.over) {
        return;
      }
      const entry = battle.enemy.hand.find((item) => item.uid === action.uid);
      if (!entry) {
        break;
      }
      const card = getCard(entry.cardId);
      if (!card) {
        break;
      }
      if (action.kind === 'minion') {
        playMinionFromHand('enemy', entry, card);
      } else {
        castSpell('enemy', entry, card, action.target || null);
      }
      cleanupDead();
      renderBattle();
      if (checkBattleEnd()) {
        return;
      }
      await sleep(280);
    }

    let attackGuard = 15;
    while (attackGuard > 0 && !battle.over) {
      attackGuard -= 1;
      const attacker = battle.enemy.board.find((minion) => minion.canAttack && minion.attack > 0);
      if (!attacker) {
        break;
      }
      const target = chooseEnemyAttack(attacker);
      battle.busy = true;
      renderBattle();
      Sound.play('attack');
      await animateAttack(attacker.uid);
      resolveCombat('enemy', attacker, target);
      renderBattle();
      await sleep(320);
      cleanupDead();
      renderBattle();
      if (checkBattleEnd()) {
        return;
      }
    }

    if (battle.over) {
      return;
    }
    await sleep(320);
    if (battle.over) {
      return;
    }
    battle.busy = false;
    startTurn('player');
    Sound.play('turn');
    renderBattle();
    showTurnBanner('Ваш ход', false);
  }

  async function endPlayerTurn() {
    if (!battle || battle.over || battle.busy || battle.turn !== 'player') {
      return;
    }
    clearSelection();
    battle.busy = true;
    renderBattle();
    await sleep(240);
    await enemyTurn();
  }

  /* ===== Бой: завершение ===== */

  function finishBattle(playerWon) {
    if (!battle || battle.over) {
      return;
    }
    battle.over = true;
    battle.busy = true;

    const gold = playerWon ? 60 + profile.level * 10 : 15;
    const xp = playerWon ? 45 + profile.level * 5 : 12;

    profile.gold += gold;
    profile.xp += xp;
    if (playerWon) {
      profile.wins += 1;
    } else {
      profile.losses += 1;
    }

    let leveledUp = 0;
    while (profile.xp >= xpForLevel(profile.level)) {
      profile.xp -= xpForLevel(profile.level);
      profile.level += 1;
      leveledUp += 1;
    }

    saveProfile();
    renderBattle();
    Sound.play(playerWon ? 'win' : 'lose');

    openModal(`
      <p class="modal__kicker">${playerWon ? 'Арена покорена' : 'Бой окончен'}</p>
      <h2 class="modal__title modal__title--${playerWon ? 'win' : 'lose'}">${playerWon ? 'Победа!' : 'Поражение'}</h2>
      <p class="modal__text">${playerWon
        ? 'Противник повержен. Награда зачислена в ваш профиль.'
        : 'Не в этот раз. Попробуйте другую тактику или усильте колоду.'}</p>
      ${leveledUp > 0 ? `<p class="modal__text" style="color:#ffe1a1;font-weight:600">Новый уровень: ${profile.level}! Впереди более сильные противники.</p>` : ''}
      <div class="reward-grid">
        <div class="reward-item"><strong>+${gold}</strong><span>Золото</span></div>
        <div class="reward-item"><strong>+${xp}</strong><span>Опыт</span></div>
      </div>
      <div class="modal__actions">
        <button class="btn btn--ghost" type="button" data-action="result-menu">В меню</button>
        <button class="btn btn--gold" type="button" data-action="result-rematch">Реванш</button>
      </div>
    `);
  }

  function checkBattleEnd() {
    if (!battle) {
      return true;
    }
    if (battle.over) {
      return true;
    }
    if (battle.enemy.hp <= 0) {
      finishBattle(true);
      return true;
    }
    if (battle.player.hp <= 0) {
      finishBattle(false);
      return true;
    }
    return false;
  }

  /* ===== События интерфейса ===== */

  $('btn-back-menu').addEventListener('click', () => {
    Sound.play('click');
    showMenu();
  });

  $('btn-sound-menu').addEventListener('click', () => Sound.toggle());
  $('btn-sound-collection').addEventListener('click', () => Sound.toggle());

  $('btn-surrender').addEventListener('click', () => {
    if (!battle || battle.over) {
      return;
    }
    Sound.play('click');
    openModal(`
      <p class="modal__kicker">Бой</p>
      <h2 class="modal__title">Сдаться?</h2>
      <p class="modal__text">Вы получите небольшой опыт и золото, но бой будет засчитан как поражение.</p>
      <div class="modal__actions">
        <button class="btn btn--ghost" type="button" data-action="close-modal">Продолжить бой</button>
        <button class="btn btn--danger" type="button" data-action="confirm-surrender">Сдаться</button>
      </div>
    `);
  });

  document.addEventListener('click', (event) => {
    const mapNode = event.target.closest('[data-place]');
    if (mapNode) {
      openLocation(mapNode.dataset.place);
      return;
    }

    const addButton = event.target.closest('[data-collection-add]');
    if (addButton) {
      addToDeck(addButton.dataset.collectionAdd);
      return;
    }

    const removeButton = event.target.closest('[data-collection-remove]');
    if (removeButton) {
      removeFromDeck(removeButton.dataset.collectionRemove);
      return;
    }

    const actionButton = event.target.closest('[data-action]');
    if (!actionButton) {
      return;
    }
    const action = actionButton.dataset.action;

    if (action === 'close-modal') {
      closeModal();
    } else if (action === 'result-menu') {
      closeModal();
      showMenu();
    } else if (action === 'result-rematch') {
      closeModal();
      startBattle();
    } else if (action === 'confirm-surrender') {
      closeModal();
      finishBattle(false);
    } else if (action === 'end-turn') {
      endPlayerTurn();
    } else if (action === 'collection-battle') {
      Sound.play('click');
      startBattle();
    } else if (action === 'reset-deck') {
      resetDeck();
    } else if (action === 'back-menu') {
      Sound.play('click');
      showMenu();
    } else if (action === 'chest-again') {
      Sound.play('click');
      openChest();
    } else if (action === 'open-rules') {
      Sound.play('click');
      openRules();
    } else if (action === 'castle-battle' || action === 'arena-battle') {
      Sound.play('click');
      closeModal();
      startBattle();
    } else if (action === 'castle-collection' || action === 'shop-collection') {
      Sound.play('click');
      closeModal();
      showCollection();
    } else if (action === 'shop-chest') {
      Sound.play('click');
      openChest();
    } else if (action === 'clan-leave') {
      Sound.play('click');
      profile.clan = null;
      saveProfile();
      closeModal();
      renderMenu();
      toast('Вы покинули клан');
    }
  });

  document.addEventListener('submit', (event) => {
    if (event.target.id !== 'clan-form') {
      return;
    }
    event.preventDefault();
    const input = $('clan-name-input');
    const name = input ? input.value.trim() : '';
    if (name.length < 2) {
      toast('Название клана должно быть не короче 2 символов', 'error');
      Sound.play('error');
      if (input) {
        input.focus();
      }
      return;
    }
    profile.clan = name.slice(0, 24);
    saveProfile();
    closeModal();
    renderMenu();
    Sound.play('chest');
    toast(`Клан «${profile.clan}» основан!`, 'gold');
  });

  $('screen-battle').addEventListener('click', (event) => {
    if (event.target.closest('button')) {
      return;
    }
    const handCard = event.target.closest('[data-hand-uid]');
    if (handCard) {
      onHandCardClick(Number(handCard.dataset.handUid));
      return;
    }
    const minionElement = event.target.closest('[data-minion-uid]');
    if (minionElement) {
      onMinionClick(minionElement.dataset.side, Number(minionElement.dataset.minionUid));
      return;
    }
    const heroElement = event.target.closest('[data-hero-side]');
    if (heroElement) {
      onHeroClick(heroElement.dataset.heroSide);
      return;
    }
    const boardElement = event.target.closest('[data-board-side]');
    if (boardElement) {
      onBoardClick(boardElement.dataset.boardSide);
    }
  });

  /* ===== PWA: установка на телефон и офлайн-режим ===== */

  let deferredInstallPrompt = null;
  const installButton = $('btn-install');
  const installHint = $('install-hint');

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    if (installButton) {
      installButton.hidden = false;
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (installButton) {
      installButton.hidden = true;
    }
    if (installHint) {
      installHint.hidden = true;
    }
    toast('Игра установлена на устройство', 'gold');
  });

  if (installButton) {
    installButton.addEventListener('click', async () => {
      if (!deferredInstallPrompt) {
        return;
      }
      Sound.play('click');
      deferredInstallPrompt.prompt();
      try {
        await deferredInstallPrompt.userChoice;
      } catch (error) {
        // пользователь мог закрыть системное окно
      }
      deferredInstallPrompt = null;
      installButton.hidden = true;
    });
  }

  const isIosDevice = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (isIosDevice && !isStandalone && installHint) {
    installHint.hidden = false;
    installHint.textContent = '📱 На iPhone: «Поделиться» → «На экран „Домой“» — игра запустится как приложение.';
  }

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  /* ===== Старт ===== */

  Sound.init();
  renderMenu();
  showScreen('menu');
})();
