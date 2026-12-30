(() => {
  'use strict';

  const STORAGE_KEY = 'cardflame-profile-v1';
  const DECK_SIZE = 30;
  const HAND_LIMIT = 10;
  const BOARD_LIMIT = 7;
  const MAX_ARTIFACTS = 2;
  const MAX_TRAPS = 3;
  const MAX_HEAT = 10;

  const $ = (id) => document.getElementById(id);
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const other = (side) => (side === 'player' ? 'enemy' : 'player');
  const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const esc = (str) => String(str == null ? '' : str).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  let uidSeq = 0;
  const uid = () => `u${++uidSeq}`;

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* ===== Фракции и лидеры ===== */

  const FACTIONS = {
    flame: { id: 'flame', name: 'Пламя', role: 'Агро', icon: '🔥', color: '#ff7a3c' },
    ash: { id: 'ash', name: 'Пепел', role: 'Контроль', icon: '🌫️', color: '#c2aede' },
    coal: { id: 'coal', name: 'Уголь', role: 'Защита и рамп', icon: '⛰️', color: '#b59a7c' },
    spark: { id: 'spark', name: 'Искра', role: 'Комбо и добор', icon: '✨', color: '#ffd75e' },
    neutral: { id: 'neutral', name: 'Нейтралы', role: 'Основа', icon: '⚙️', color: '#9eb2c9' }
  };

  const LEADERS = {
    flame: {
      id: 'flame', faction: 'flame', name: 'Калдор', title: 'Пламенный Молот', icon: '🔨',
      power: { name: 'Пламенный удар', cost: 2, desc: 'Наносит 1 урон вражескому герою.', effects: [{ type: 'damage', target: 'enemyHero', amount: 1 }] }
    },
    ash: {
      id: 'ash', faction: 'ash', name: 'Морвейн', title: 'Хранительница Пепла', icon: '🕯️',
      power: { name: 'Пепельное дыхание', cost: 2, desc: 'Восстанавливает 2 здоровья вашему герою.', effects: [{ type: 'heal', target: 'selfHero', amount: 2 }] }
    },
    coal: {
      id: 'coal', faction: 'coal', name: 'Грум', title: 'Угольный Бастион', icon: '🛡️',
      power: { name: 'Угольный панцирь', cost: 2, desc: 'Даёт вашему герою 2 брони.', effects: [{ type: 'armor', amount: 2 }] }
    },
    spark: {
      id: 'spark', faction: 'spark', name: 'Люма', title: 'Искра Идей', icon: '✨',
      power: { name: 'Вспышка Искр', cost: 2, desc: 'Наносит 1 урон случайному вражескому отряду. Если отрядов нет — вражескому герою.', effects: [{ type: 'damage', target: 'randomEnemyMinion', amount: 1 }] }
    }
  };

  const LEADER_IDS = ['flame', 'ash', 'coal', 'spark'];

  /* ===== Карты ===== */

  function unit(id, name, faction, cost, attack, health, opts = {}) {
    return Object.assign({
      id, name, faction, type: 'unit', cost, attack, health,
      rarity: 'common', keywords: [], text: '', icon: '⚔️', token: false
    }, opts);
  }

  function spell(id, name, faction, cost, opts = {}) {
    return Object.assign({
      id, name, faction, type: 'spell', cost, rarity: 'common', text: '', icon: '🔥', token: false
    }, opts);
  }

  const CARD_LIST = [
    /* --- Пламя --- */
    unit('flame_spark', 'Искровой новобранец', 'flame', 1, 2, 1, { keywords: ['charge'], text: 'Рывок.', icon: '🗡️' }),
    unit('flame_hound', 'Пламенный пёс', 'flame', 1, 1, 2, { battlecry: [{ type: 'damage', target: 'enemyHero', amount: 1 }], text: 'Клич: наносит 1 урон вражескому герою.', icon: '🐕' }),
    spell('flame_axe', 'Раскалённый топор', 'flame', 1, { target: 'anyMinion', spell: [{ type: 'damage', target: 'chosen', amount: 2 }], text: 'Наносит 2 урона выбранному отряду.', icon: '🪓' }),
    unit('flame_imp', 'Уголёк-бес', 'flame', 2, 3, 1, { keywords: ['charge'], text: 'Рывок.', icon: '👹' }),
    unit('flame_berserk', 'Огненный берсерк', 'flame', 2, 2, 1, { battlecry: [{ type: 'damage', target: 'enemyHero', amount: 2 }], text: 'Клич: наносит 2 урона вражескому герою.', icon: '😤' }),
    spell('flame_volley', 'Огненный залп', 'flame', 2, { target: 'anyEnemy', spell: [{ type: 'damage', target: 'chosen', amount: 2 }], text: 'Наносит 2 урона выбранному врагу — отряду или герою.', icon: '☄️' }),
    unit('flame_lava', 'Лава-голем', 'flame', 3, 3, 3, { battlecry: [{ type: 'damage', target: 'allEnemyMinions', amount: 1 }], text: 'Клич: наносит 1 урон всем вражеским отрядам.', icon: '🌋' }),
    unit('flame_dancer', 'Танцовщица пламени', 'flame', 2, 2, 2, { rarity: 'rare', battlecry: [{ type: 'buff', target: 'randomFriendlyOther', attack: 1, health: 1 }], text: 'Клич: даёт другому дружественному отряду +1/+1.', icon: '💃' }),
    unit('flame_duelist', 'Мастер клинка', 'flame', 3, 4, 2, { keywords: ['charge'], text: 'Рывок.', icon: '⚔️' }),
    spell('flame_ritual', 'Огненный ритуал', 'flame', 3, { rarity: 'rare', spell: [{ type: 'buff', target: 'allFriendlyMinions', attack: 1, health: 1 }], text: 'Даёт всем вашим отрядам +1/+1.', icon: '🕯️' }),
    unit('flame_pyro', 'Пиромант', 'flame', 4, 3, 4, { rarity: 'rare', battlecry: [{ type: 'damage', target: 'randomEnemyMinion', amount: 2 }], text: 'Клич: наносит 2 урона случайному вражескому отряду. Если отрядов нет — вражескому герою.', icon: '🧙' }),
    unit('flame_phoenix', 'Молодой феникс', 'flame', 4, 3, 3, { rarity: 'rare', deathrattle: [{ type: 'summon', cardId: 'flame_chick', count: 1 }], text: 'Предсмертный хрип: призывает Птенца Искры 2/1.', icon: '🦅' }),
    unit('flame_chick', 'Птенец Искры', 'flame', 1, 2, 1, { token: true, icon: '🐣' }),
    spell('flame_inferno', 'Инферно', 'flame', 5, { rarity: 'epic', spell: [{ type: 'damage', target: 'allEnemyMinions', amount: 3 }], text: 'Наносит 3 урона всем вражеским отрядам.', icon: '🔥' }),
    unit('flame_dragon', 'Калдор, Пламенный Дракон', 'flame', 6, 6, 5, { rarity: 'legendary', keywords: ['charge'], battlecry: [{ type: 'damage', target: 'enemyHero', amount: 2 }], text: 'Рывок. Клич: наносит 2 урона вражескому герою.', icon: '🐉' }),

    /* --- Пепел --- */
    unit('ash_acolyte', 'Пепельный послушник', 'ash', 1, 1, 2, { battlecry: [{ type: 'heal', target: 'selfHero', amount: 2 }], text: 'Клич: восстанавливает 2 здоровья вашему герою.', icon: '🙏' }),
    spell('ash_veil', 'Пепельная завеса', 'ash', 2, { spell: [{ type: 'damage', target: 'allEnemyMinions', amount: 1 }], text: 'Наносит 1 урон всем вражеским отрядам.', icon: '🌫️' }),
    unit('ash_wraith', 'Пепельный дух', 'ash', 2, 2, 3, { keywords: ['taunt'], text: 'Страж.', icon: '👻' }),
    spell('ash_decay', 'Тлен', 'ash', 2, { target: 'anyMinion', spell: [{ type: 'damage', target: 'chosen', amount: 3 }], text: 'Наносит 3 урона выбранному отряду.', icon: '💀' }),
    unit('ash_banshee', 'Банши пепла', 'ash', 3, 3, 2, { deathrattle: [{ type: 'draw', count: 1 }], text: 'Предсмертный хрип: берёт 1 карту.', icon: '🌀' }),
    unit('ash_serpent', 'Пепельный змей', 'ash', 3, 2, 4, { rarity: 'rare', battlecry: [{ type: 'draw', count: 1 }], text: 'Клич: берёт 1 карту.', icon: '🐍' }),
    spell('ash_corruption', 'Порча Пепла', 'ash', 2, { rarity: 'rare', target: 'enemyMinion', spell: [{ type: 'debuff', target: 'chosen', attack: -2, health: -2 }], text: 'Даёт выбранному вражескому отряду -2/-2.', icon: '🕸️' }),
    spell('ash_dust', 'Пыль в глаза', 'ash', 4, { rarity: 'rare', target: 'enemyMinion', spell: [{ type: 'destroy', target: 'chosen' }], text: 'Уничтожает выбранный вражеский отряд.', icon: '🌪️' }),
    unit('ash_reaper', 'Жнец пепла', 'ash', 4, 3, 4, { rarity: 'rare', battlecry: [{ type: 'drain', amount: 2 }], text: 'Клич: наносит 2 урона вражескому герою и восстанавливает 2 здоровья вашему герою.', icon: '⚰️' }),
    { id: 'ash_graveyard', name: 'Пепельное кладбище', faction: 'ash', type: 'artifact', cost: 3, rarity: 'rare', text: 'В конце вашего хода наносит 1 урон вражескому герою.', icon: '🪦', artifact: { trigger: 'endTurn', effects: [{ type: 'damage', target: 'enemyHero', amount: 1 }] } },
    spell('ash_storm', 'Пепельная буря', 'ash', 5, { rarity: 'epic', spell: [{ type: 'damage', target: 'allEnemyMinions', amount: 2 }, { type: 'heal', target: 'selfHero', amount: 3 }], text: 'Наносит 2 урона всем вражеским отрядам и восстанавливает 3 здоровья вашему герою.', icon: '🌩️' }),
    unit('ash_sentinel', 'Пепельный страж', 'ash', 5, 4, 6, { rarity: 'rare', keywords: ['taunt'], deathrattle: [{ type: 'summon', cardId: 'ash_golem', count: 1 }], text: 'Страж. Предсмертный хрип: призывает Пепельного голема 2/2 со Стражем.', icon: '🗿' }),
    unit('ash_golem', 'Пепельный голем', 'ash', 5, 2, 2, { token: true, keywords: ['taunt'], text: 'Страж.', icon: '🪨' }),
    unit('ash_titan', 'Костяной титан', 'ash', 7, 7, 7, { rarity: 'legendary', keywords: ['taunt'], battlecry: [{ type: 'destroy', target: 'randomEnemyMinion' }], text: 'Страж. Клич: уничтожает случайный вражеский отряд.', icon: '☠️' }),
    { id: 'ash_trap', name: 'Пепельная завеса', faction: 'ash', type: 'trap', cost: 2, rarity: 'rare', text: 'Тайна: когда враг выставляет отряд, наносит 2 урона этому отряду.', icon: '🪤', trap: { trigger: 'enemyPlayMinion', effects: [{ type: 'damage', target: 'chosen', amount: 2 }] } },

    /* --- Уголь --- */
    unit('coal_miner', 'Угольный рудокоп', 'coal', 1, 1, 3, { battlecry: [{ type: 'armor', amount: 1 }], text: 'Клич: даёт вашему герою 1 брони.', icon: '⛏️' }),
    spell('coal_shield', 'Угольный щит', 'coal', 2, { spell: [{ type: 'armor', amount: 4 }], text: 'Даёт вашему герою 4 брони.', icon: '🛡️' }),
    unit('coal_ram', 'Угольный таран', 'coal', 2, 1, 3, { keywords: ['taunt'], text: 'Страж.', icon: '🐏' }),
    unit('coal_cart', 'Вагонетка угля', 'coal', 2, 2, 3, { icon: '🛒' }),
    spell('coal_ramp', 'Раскалённая печь', 'coal', 3, { rarity: 'rare', spell: [{ type: 'ramp', amount: 1 }], text: 'Увеличивает ваш максимум Жара на 1.', icon: '🏭' }),
    unit('coal_guardian', 'Угольный голем', 'coal', 3, 2, 5, { keywords: ['taunt'], text: 'Страж.', icon: '🗿' }),
    unit('coal_smith', 'Кузнец', 'coal', 3, 2, 3, { battlecry: [{ type: 'armor', amount: 2 }], text: 'Клич: даёт вашему герою 2 брони.', icon: '🔨' }),
    spell('coal_break', 'Раскат молота', 'coal', 3, { target: 'enemyMinion', spell: [{ type: 'damage', target: 'chosen', amount: 3 }], text: 'Наносит 3 урона выбранному вражескому отряду.', icon: '⚒️' }),
    { id: 'coal_forge', name: 'Горн Кузнеца', faction: 'coal', type: 'artifact', cost: 3, rarity: 'rare', text: 'В начале вашего хода вы получаете 1 броню.', icon: '🔥', artifact: { trigger: 'startTurn', effects: [{ type: 'armor', amount: 1 }] } },
    unit('coal_wall', 'Угольная стена', 'coal', 4, 3, 7, { keywords: ['taunt'], text: 'Страж.', icon: '🧱' }),
    spell('coal_eruption', 'Извержение', 'coal', 4, { rarity: 'rare', spell: [{ type: 'damage', target: 'allMinions', amount: 2 }], text: 'Наносит 2 урона всем отрядам.', icon: '💥' }),
    spell('coal_avalanche', 'Обвал', 'coal', 5, { rarity: 'rare', target: 'enemyMinion', spell: [{ type: 'damage', target: 'chosen', amount: 3 }, { type: 'damage', target: 'enemyHero', amount: 2 }], text: 'Наносит 3 урона выбранному вражескому отряду и 2 урона вражескому герою.', icon: '🏔️' }),
    unit('coal_anvil', 'Грум, Угольный Бастион', 'coal', 6, 5, 7, { rarity: 'epic', keywords: ['taunt'], battlecry: [{ type: 'armor', amount: 5 }], text: 'Страж. Клич: даёт вашему герою 5 брони.', icon: '🛡️' }),
    { id: 'coal_trap', name: 'Угольная ловушка', faction: 'coal', type: 'trap', cost: 3, rarity: 'rare', text: 'Тайна: когда враг атакует вашего героя, наносит 2 урона всем отрядам врага.', icon: '🪤', trap: { trigger: 'enemyAttackHero', effects: [{ type: 'damage', target: 'allEnemyMinions', amount: 2 }] } },

    /* --- Искра --- */
    spell('spark_bolt', 'Искра', 'spark', 1, { target: 'friendlyMinion', spell: [{ type: 'buff', target: 'chosen', attack: 1, health: 1 }, { type: 'draw', count: 1 }], text: 'Даёт выбранному дружественному отряду +1/+1. Берёт 1 карту.', icon: '✨' }),
    unit('spark_apprentice', 'Ученик Искры', 'spark', 2, 2, 2, { battlecry: [{ type: 'draw', count: 1 }], text: 'Клич: берёт 1 карту.', icon: '🎓' }),
    unit('spark_golem', 'Искрящийся элементаль', 'spark', 2, 3, 2, { icon: '⚡' }),
    spell('spark_combo', 'Цепь Искр', 'spark', 2, { spell: [{ type: 'damage', target: 'enemyHero', amount: 1 }, { type: 'draw', count: 1 }], text: 'Наносит 1 урон вражескому герою. Берёт 1 карту.', icon: '🔗' }),
    unit('spark_clone', 'Искровой клон', 'spark', 2, 2, 2, { token: true, icon: '👤' }),
    spell('spark_mirror', 'Зеркальный образ', 'spark', 2, { spell: [{ type: 'summon', cardId: 'spark_clone', count: 1 }], text: 'Призывает Искрового клона 2/2.', icon: '🪞' }),
    unit('spark_tinker', 'Искровой механик', 'spark', 3, 2, 3, { battlecry: [{ type: 'draw', count: 1 }], text: 'Клич: берёт 1 карту.', icon: '🔧' }),
    { id: 'spark_engine', name: 'Искровой двигатель', faction: 'spark', type: 'artifact', cost: 4, rarity: 'rare', text: 'Каждый раз, когда вы разыгрываете заклинание, наносит 1 урон вражескому герою.', icon: '⚙️', artifact: { trigger: 'onSpell', effects: [{ type: 'damage', target: 'enemyHero', amount: 1 }] } },
    unit('spark_conduit', 'Проводник Искр', 'spark', 4, 3, 5, { rarity: 'rare', spellTrigger: [{ type: 'buff', target: 'self', attack: 1, health: 1 }], text: 'Каждый раз, когда вы разыгрываете заклинание, получает +1/+1.', icon: '🔌' }),
    spell('spark_surge', 'Прилив Искр', 'spark', 4, { rarity: 'epic', spell: [{ type: 'buff', target: 'allFriendlyMinions', attack: 2, health: 1 }, { type: 'draw', count: 1 }], text: 'Даёт всем вашим отрядам +2/+1. Берёт 1 карту.', icon: '🌊' }),
    spell('spark_overload', 'Перегрузка', 'spark', 4, { rarity: 'rare', spell: [{ type: 'damage', target: 'allEnemyMinions', amount: 2 }, { type: 'draw', count: 1 }], text: 'Наносит 2 урона всем вражеским отрядам. Берёт 1 карту.', icon: '💫' }),
    unit('spark_architect', 'Люма, Архитектор Искр', 'spark', 6, 5, 5, { rarity: 'legendary', battlecry: [{ type: 'draw', count: 2 }], text: 'Клич: берёт 2 карты.', icon: '🌟' }),
    { id: 'spark_trap', name: 'Ловушка Искр', faction: 'spark', type: 'trap', cost: 2, rarity: 'rare', text: 'Тайна: когда враг атакует вашего героя, вы получаете 4 брони и берёте 1 карту.', icon: '🪤', trap: { trigger: 'enemyAttackHero', effects: [{ type: 'armor', amount: 4 }, { type: 'draw', count: 1 }] } },

    /* --- Нейтралы --- */
    unit('n_squire', 'Оруженосец', 'neutral', 1, 2, 1, { icon: '🗡️' }),
    unit('n_pebble', 'Каменный големчик', 'neutral', 1, 1, 2, { keywords: ['taunt'], text: 'Страж.', icon: '🪨' }),
    unit('n_merchant', 'Странствующий торговец', 'neutral', 2, 2, 2, { battlecry: [{ type: 'draw', count: 1 }], text: 'Клич: берёт 1 карту.', icon: '🎒' }),
    unit('n_guard', 'Наёмный страж', 'neutral', 2, 1, 4, { keywords: ['taunt'], text: 'Страж.', icon: '🛡️' }),
    unit('n_brawler', 'Драчун из таверны', 'neutral', 3, 3, 3, { icon: '🥊' }),
    unit('n_healer', 'Кузнечный лекарь', 'neutral', 3, 2, 3, { battlecry: [{ type: 'heal', target: 'selfHero', amount: 3 }], text: 'Клич: восстанавливает 3 здоровья вашему герою.', icon: '💊' }),
    unit('n_knight', 'Рыцарь Пепельных врат', 'neutral', 4, 4, 4, { keywords: ['taunt'], text: 'Страж.', icon: '🏇' }),
    unit('n_ogre', 'Глупый огр', 'neutral', 4, 5, 4, { icon: '👹' }),
    unit('n_mage', 'Бродячий чародей', 'neutral', 5, 4, 5, { battlecry: [{ type: 'damage', target: 'enemyHero', amount: 2 }], text: 'Клич: наносит 2 урона вражескому герою.', icon: '🧙‍♂️' }),
    unit('n_dragon', 'Костяной дракон', 'neutral', 6, 6, 6, { rarity: 'rare', keywords: ['taunt'], text: 'Страж.', icon: '🐲' }),
    unit('n_giant', 'Древний голем', 'neutral', 8, 7, 8, { rarity: 'rare', keywords: ['taunt'], text: 'Страж.', icon: '🏔️' }),
    spell('n_armor', 'Крепкая броня', 'neutral', 3, { spell: [{ type: 'armor', amount: 3 }, { type: 'draw', count: 1 }], text: 'Даёт вашему герою 3 брони. Берёт 1 карту.', icon: '🔰' }),
    spell('n_meteor', 'Падающая звезда', 'neutral', 4, { rarity: 'rare', target: 'anyEnemy', spell: [{ type: 'damage', target: 'chosen', amount: 3 }], text: 'Наносит 3 урона выбранному врагу — отряду или герою.', icon: '🌠' }),
    { id: 'n_trap', name: 'Зеркальная печать', faction: 'neutral', type: 'trap', cost: 2, rarity: 'rare', text: 'Тайна: когда враг выставляет отряд, призывает Искрового клона 2/2.', icon: '🪞', trap: { trigger: 'enemyPlayMinion', effects: [{ type: 'summon', cardId: 'spark_clone', count: 1 }] } }
  ];

  const CARDS = {};
  CARD_LIST.forEach((card) => { CARDS[card.id] = card; });
  const ALL_CARDS = CARD_LIST.filter((card) => !card.token);
  const TOKEN_CARDS = CARD_LIST.filter((card) => card.token);
  void TOKEN_CARDS;

  const RARITY_LABEL = { common: 'Обычная', rare: 'Редкая', epic: 'Эпическая', legendary: 'Легендарная' };
  const TYPE_LABEL = { unit: 'Отряд', spell: 'Заклинание', artifact: 'Артефакт', trap: 'Ловушка' };

  const FACTION_TABS = [
    { id: 'all', name: 'Все', icon: '📚' },
    { id: 'flame', name: 'Пламя', icon: '🔥' },
    { id: 'ash', name: 'Пепел', icon: '🌫️' },
    { id: 'coal', name: 'Уголь', icon: '⛰️' },
    { id: 'spark', name: 'Искра', icon: '✨' },
    { id: 'neutral', name: 'Нейтралы', icon: '⚙️' }
  ];

  const STARTER_DECK = [
    'flame_spark', 'flame_spark', 'flame_hound', 'flame_hound', 'flame_axe', 'flame_axe',
    'n_squire', 'n_squire', 'n_pebble', 'n_pebble', 'spark_apprentice', 'spark_apprentice',
    'spark_bolt', 'spark_bolt', 'ash_acolyte', 'ash_acolyte', 'ash_decay', 'ash_decay',
    'coal_guardian', 'coal_guardian', 'n_brawler', 'n_brawler', 'flame_duelist', 'flame_duelist',
    'n_knight', 'n_knight', 'n_mage', 'n_mage', 'flame_dragon', 'n_giant'
  ];

  const AI_DECKS = {
    flame: {
      leader: 'flame', name: 'Калдор', title: 'Пламенный Молот',
      cards: [
        'flame_spark', 'flame_spark', 'flame_hound', 'flame_hound', 'flame_imp', 'flame_imp',
        'flame_axe', 'flame_axe', 'flame_volley', 'flame_volley', 'flame_berserk', 'flame_berserk',
        'flame_dancer', 'flame_dancer', 'flame_duelist', 'flame_duelist', 'flame_lava', 'flame_lava',
        'flame_ritual', 'flame_ritual', 'flame_pyro', 'flame_pyro', 'flame_phoenix', 'flame_phoenix',
        'flame_inferno', 'flame_inferno', 'n_squire', 'n_squire', 'flame_dragon', 'n_brawler'
      ]
    },
    coal: {
      leader: 'coal', name: 'Грум', title: 'Угольный Бастион',
      cards: [
        'coal_miner', 'coal_miner', 'coal_ram', 'coal_ram', 'coal_shield', 'coal_shield',
        'coal_cart', 'coal_cart', 'coal_guardian', 'coal_guardian', 'coal_smith', 'coal_smith',
        'coal_ramp', 'coal_ramp', 'coal_break', 'coal_break', 'coal_forge', 'coal_forge',
        'coal_wall', 'coal_wall', 'coal_eruption', 'coal_eruption', 'coal_avalanche', 'coal_avalanche',
        'coal_trap', 'coal_trap', 'n_pebble', 'n_pebble', 'coal_anvil', 'n_guard'
      ]
    },
    ash: {
      leader: 'ash', name: 'Морвейн', title: 'Хранительница Пепла',
      cards: [
        'ash_acolyte', 'ash_acolyte', 'ash_veil', 'ash_veil', 'ash_wraith', 'ash_wraith',
        'ash_decay', 'ash_decay', 'ash_banshee', 'ash_banshee', 'ash_serpent', 'ash_serpent',
        'ash_corruption', 'ash_corruption', 'ash_dust', 'ash_dust', 'ash_reaper', 'ash_reaper',
        'ash_graveyard', 'ash_graveyard', 'ash_storm', 'ash_storm', 'ash_sentinel', 'ash_sentinel',
        'ash_trap', 'ash_trap', 'n_healer', 'n_healer', 'ash_titan', 'n_pebble'
      ]
    },
    spark: {
      leader: 'spark', name: 'Люма', title: 'Искра Идей',
      cards: [
        'spark_bolt', 'spark_bolt', 'spark_apprentice', 'spark_apprentice', 'spark_golem', 'spark_golem',
        'spark_combo', 'spark_combo', 'spark_mirror', 'spark_mirror', 'spark_tinker', 'spark_tinker',
        'spark_engine', 'spark_engine', 'spark_conduit', 'spark_conduit', 'spark_surge', 'spark_surge',
        'spark_overload', 'spark_overload', 'spark_trap', 'spark_trap', 'n_merchant', 'n_merchant',
        'n_healer', 'n_healer', 'n_meteor', 'n_meteor', 'spark_architect', 'n_brawler'
      ]
    }
  };

  const TUTORIAL_ENEMY_DECK = [
    'n_squire', 'n_squire', 'n_pebble', 'n_pebble', 'coal_ram', 'coal_ram', 'n_guard', 'n_guard',
    'coal_miner', 'coal_miner', 'ash_acolyte', 'ash_acolyte', 'n_brawler', 'n_brawler',
    'coal_guardian', 'coal_guardian', 'ash_wraith', 'ash_wraith', 'n_healer', 'n_healer',
    'n_knight', 'n_knight', 'flame_hound', 'flame_hound', 'n_merchant', 'n_merchant',
    'n_mage', 'n_mage', 'n_ogre', 'coal_wall'
  ];

  const CAMPAIGN = [
    {
      title: 'Пепельные врата', place: 'Тлеющий пост',
      story: 'Дозорный Тлеющего поста проверяет каждого, кто несёт Искру. Докажите, что ваша колода — не просто горсть остывшего угля.',
      enemyName: 'Дозорный Тлеющего поста', enemyTitle: 'Страж врат', enemyLeader: 'coal', enemyHp: 30,
      enemyDeck: [
        'n_squire', 'n_squire', 'n_pebble', 'n_pebble', 'coal_miner', 'coal_miner', 'coal_ram', 'coal_ram',
        'flame_hound', 'flame_hound', 'ash_acolyte', 'ash_acolyte', 'coal_guardian', 'coal_guardian',
        'n_guard', 'n_guard', 'n_brawler', 'n_brawler', 'coal_smith', 'coal_smith', 'n_healer', 'n_healer',
        'ash_wraith', 'ash_wraith', 'n_knight', 'n_knight', 'coal_wall', 'coal_wall', 'n_ogre', 'coal_cart'
      ],
      reward: 'Открыт путь к Грохочущим горнам'
    },
    {
      title: 'Грохочущие горны', place: 'Кузня Люмы',
      story: 'Механикус Люма смешивает Искры с расплавленным металлом. Её комбо ходов непредсказуемы — не дайте ей накопить темп.',
      enemyName: 'Механикус Люма', enemyTitle: 'Искра Идей', enemyLeader: 'spark', enemyHp: 30,
      enemyDeck: [
        'spark_apprentice', 'spark_apprentice', 'spark_bolt', 'spark_bolt', 'spark_golem', 'spark_golem',
        'spark_combo', 'spark_combo', 'spark_mirror', 'spark_mirror', 'spark_tinker', 'spark_tinker',
        'spark_surge', 'spark_overload', 'spark_engine', 'n_squire', 'n_squire', 'n_merchant', 'n_merchant',
        'n_healer', 'n_healer', 'n_mage', 'n_mage', 'flame_axe', 'flame_axe', 'ash_decay', 'ash_decay',
        'n_brawler', 'n_meteor', 'spark_architect'
      ],
      reward: 'Открыт путь к Саду пепельных теней'
    },
    {
      title: 'Сад пепельных теней', place: 'Остывший сад',
      story: 'Здесь Искры гаснут без следа. Морвейн, Хранительница Пепла, ждёт достойного соперника — её контроль не прощает спешки.',
      enemyName: 'Морвейн', enemyTitle: 'Хранительница Пепла', enemyLeader: 'ash', enemyHp: 32,
      enemyDeck: AI_DECKS.ash.cards,
      reward: 'Открыт путь к Трону Первого Пламени'
    },
    {
      title: 'Трон Первого Пламени', place: 'Сердце Кузниц',
      story: 'У самого сердца Пепельных Кузниц пылает Первое Пламя. Калдор, Пламенный Молот, охраняет его и не знает пощады.',
      enemyName: 'Калдор', enemyTitle: 'Пламенный Молот', enemyLeader: 'flame', enemyHp: 36,
      enemyDeck: AI_DECKS.flame.cards,
      reward: 'Пепельные Кузницы признали в вас Картокузнеца Первого Пламени'
    }
  ];

  const RANK_TITLES = [
    { min: 0, name: 'Искра' },
    { min: 100, name: 'Уголь' },
    { min: 250, name: 'Пепел' },
    { min: 450, name: 'Пламя' },
    { min: 700, name: 'Первое Пламя' }
  ];

  const DRAFT_PICKS = 15;

  /* ===== Профиль ===== */

  function defaultProfile() {
    return {
      name: 'Картокузнец',
      sound: true,
      leader: 'flame',
      deck: STARTER_DECK.slice(),
      rating: 0,
      wins: 0,
      losses: 0,
      campaign: 0,
      draftWins: 0,
      tutorialDone: false
    };
  }

  function loadProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultProfile();
      const parsed = JSON.parse(raw);
      const base = defaultProfile();
      const merged = Object.assign(base, parsed && typeof parsed === 'object' ? parsed : {});
      if (!LEADERS[merged.leader]) merged.leader = 'flame';
      merged.rating = Math.max(0, Number(merged.rating) || 0);
      merged.campaign = Math.max(0, Math.min(CAMPAIGN.length, Number(merged.campaign) || 0));
      if (!Array.isArray(merged.deck)) merged.deck = STARTER_DECK.slice();
      merged.deck = merged.deck.filter((id) => CARDS[id] && !CARDS[id].token).slice(0, DECK_SIZE);
      return merged;
    } catch (err) {
      return defaultProfile();
    }
  }

  function saveProfile() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (err) {
      /* localStorage недоступен — играем без сохранения */
    }
  }

  let profile = loadProfile();
  let activeScreen = 'screen-hub';
  let forgeFilter = 'all';
  let draft = null;
  let battle = null;
  let bannerTimer = null;
  let lastBattleConfig = null;

  function rankTitle(rating) {
    let title = RANK_TITLES[0].name;
    RANK_TITLES.forEach((rank) => { if (rating >= rank.min) title = rank.name; });
    return title;
  }

  function countCopies(deck, cardId) {
    return deck.reduce((sum, id) => sum + (id === cardId ? 1 : 0), 0);
  }

  function maxCopies(card) {
    return card.rarity === 'legendary' ? 1 : 2;
  }

  function normalizeDeck(ids) {
    const out = [];
    const counts = {};
    const source = Array.isArray(ids) ? ids : [];
    source.forEach((id) => {
      const card = CARDS[id];
      if (!card || card.token || out.length >= DECK_SIZE) return;
      const max = maxCopies(card);
      if ((counts[id] || 0) >= max) return;
      counts[id] = (counts[id] || 0) + 1;
      out.push(id);
    });
    if (out.length < DECK_SIZE) {
      const fillerPool = ALL_CARDS.slice().sort((a, b) => {
        const ra = a.rarity === 'legendary' ? 1 : 0;
        const rb = b.rarity === 'legendary' ? 1 : 0;
        return ra - rb || a.cost - b.cost;
      });
      let progressed = true;
      while (out.length < DECK_SIZE && progressed) {
        progressed = false;
        for (const card of fillerPool) {
          if (out.length >= DECK_SIZE) break;
          const max = maxCopies(card);
          if ((counts[card.id] || 0) < max) {
            counts[card.id] = (counts[card.id] || 0) + 1;
            out.push(card.id);
            progressed = true;
          }
        }
      }
    }
    return out;
  }

  function buildRandomDeck() {
    const ids = [];
    const counts = {};
    let pool = shuffle(ALL_CARDS);
    let guard = 0;
    while (ids.length < DECK_SIZE && guard < 200) {
      guard += 1;
      if (!pool.length) pool = shuffle(ALL_CARDS);
      const card = pool.pop();
      const max = maxCopies(card);
      if ((counts[card.id] || 0) < max) {
        counts[card.id] = (counts[card.id] || 0) + 1;
        ids.push(card.id);
      }
    }
    return normalizeDeck(ids);
  }
  /* ===== Звук, тосты, модалки, эффекты ===== */

  const Sound = {
    ctx: null,
    ensure() {
      if (!profile.sound) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) this.ctx = new AC();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    tone(freq, dur, type = 'sine', gain = 0.04, delay = 0) {
      const ctx = this.ensure();
      if (!ctx) return;
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const node = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      node.gain.setValueAtTime(gain, start);
      node.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(node).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.03);
    },
    play(name) {
      if (!profile.sound) return;
      switch (name) {
        case 'click': this.tone(520, 0.06, 'triangle', 0.03); break;
        case 'card': this.tone(360, 0.09, 'triangle', 0.045); this.tone(540, 0.08, 'triangle', 0.03, 0.05); break;
        case 'attack': this.tone(150, 0.12, 'sawtooth', 0.05); this.tone(95, 0.16, 'square', 0.035, 0.03); break;
        case 'hit': this.tone(210, 0.08, 'square', 0.035); break;
        case 'damage': this.tone(110, 0.14, 'sawtooth', 0.05); break;
        case 'heal': this.tone(660, 0.14, 'sine', 0.04); this.tone(880, 0.16, 'sine', 0.03, 0.08); break;
        case 'power': this.tone(440, 0.12, 'triangle', 0.05); this.tone(660, 0.16, 'triangle', 0.04, 0.07); break;
        case 'turn': this.tone(330, 0.1, 'sine', 0.035); this.tone(440, 0.12, 'sine', 0.035, 0.08); break;
        case 'win': [523, 659, 784, 1047].forEach((freq, i) => this.tone(freq, 0.2, 'triangle', 0.05, i * 0.11)); break;
        case 'lose': [392, 330, 262].forEach((freq, i) => this.tone(freq, 0.24, 'sine', 0.045, i * 0.15)); break;
        default: this.tone(440, 0.06, 'sine', 0.03);
      }
    }
  };

  function toast(message) {
    const root = $('toast-root');
    if (!root) return;
    const node = document.createElement('div');
    node.className = 'toast';
    node.textContent = message;
    root.appendChild(node);
    while (root.children.length > 3) root.removeChild(root.firstChild);
    setTimeout(() => {
      node.classList.add('is-out');
      setTimeout(() => node.remove(), 320);
    }, 1900);
  }

  function openModal(innerHtml, staticModal) {
    const root = $('modal-root');
    if (!root) return;
    const noDismiss = staticModal ? ' data-no-dismiss="1"' : '';
    root.innerHTML = `<div class="modal-backdrop" data-modal-close="1"></div><div class="modal-panel" role="dialog" aria-modal="true"${noDismiss}>${innerHtml}</div>`;
    root.hidden = false;
  }

  function closeModal() {
    const root = $('modal-root');
    if (!root) return;
    root.hidden = true;
    root.innerHTML = '';
  }

  function spawnFx(text, kind, element) {
    const root = $('battle-fx');
    if (!root) return;
    const node = document.createElement('span');
    node.className = `fx-float fx-${kind || 'plain'}`;
    node.textContent = text;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    if (element && element.getBoundingClientRect) {
      const rect = element.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }
    x += (Math.random() - 0.5) * 26;
    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
    root.appendChild(node);
    setTimeout(() => node.remove(), 1000);
  }

  function unitEl(side, unitId) {
    return document.querySelector(`.unit-tile[data-unit-side="${side}"][data-unit-uid="${unitId}"]`);
  }

  function heroEl(side) {
    return document.querySelector(`.hero-portrait[data-hero-side="${side}"]`);
  }

  function showScreen(id) {
    activeScreen = id;
    document.querySelectorAll('.screen').forEach((screen) => {
      screen.classList.toggle('is-active', screen.id === id);
    });
    document.body.classList.toggle('in-battle', id === 'screen-battle');
    if (id === 'screen-hub') renderHub();
    else if (id === 'screen-forge') renderForge();
    else if (id === 'screen-campaign') renderCampaign();
    else if (id === 'screen-draft') renderDraft();
    else if (id === 'screen-battle') renderBattle();
  }

  function syncSoundButtons() {
    const btn = $('btn-sound-hub');
    if (btn) {
      btn.textContent = profile.sound ? '🔊' : '🔇';
      btn.title = profile.sound ? 'Звук включён' : 'Звук выключен';
    }
  }

  /* ===== Главный экран ===== */

  function renderHub() {
    syncSoundButtons();
    const box = $('hub-profile');
    if (box) {
      const leader = LEADERS[profile.leader];
      const rating = profile.rating;
      box.innerHTML = `
        <div class="profile-card__item"><b>${esc(rankTitle(rating))}</b><span>Ранг · ${rating}</span></div>
        <div class="profile-card__item"><b>${profile.wins} / ${profile.losses}</b><span>Победы / поражения</span></div>
        <div class="profile-card__item"><b>${esc(leader.name)}</b><span>Герой · ${FACTIONS[leader.faction].name}</span></div>
      `;
    }
    const deckReady = profile.deck.length === DECK_SIZE;
    const forgeBtn = $('go-forge');
    if (forgeBtn) {
      forgeBtn.textContent = deckReady ? `⚒ Кузница колоды (${profile.deck.length}/${DECK_SIZE})` : `⚒ Собрать колоду (${profile.deck.length}/${DECK_SIZE})`;
    }
    const lore = $('hub-lore');
    if (lore) {
      const lines = [
        'Пепельные Кузницы не остыли. Осколки Первого Пламени ждут Картокузнеца, способного сплавить их в боевую колоду.',
        'Каждая Искра помнит свой первый удар. Соберите колоду из 30 карт и докажите, что ваше пламя не погаснет.',
        'Четыре фракции — Пламя, Пепел, Уголь и Искра — спорят за право владеть Первым Пламенем. Ваш ход, Картокузнец.'
      ];
      lore.textContent = lines[Math.min(lines.length - 1, Math.floor(profile.wins / 3) % lines.length)];
    }
  }

  /* ===== Кузница колоды ===== */

  function deckCardHtml(card, inDeck, extraClass = '') {
    const fac = FACTIONS[card.faction];
    const stats = card.type === 'unit' ? `<span class="card-tile__stats">${card.attack}/${card.health}</span>` : '';
    return `
      <div class="card-tile faction-${card.faction} ${extraClass}">
        <span class="card-cost">${card.cost}</span>
        <span class="card-tile__icon">${card.icon || fac.icon}</span>
        <span class="card-tile__name">${esc(card.name)}</span>
        <span class="card-tile__meta"><span>${TYPE_LABEL[card.type]}</span>${stats}</span>
        <span class="card-tile__text">${esc(card.text || '')}</span>
        <span class="card-tile__rarity rarity-${card.rarity}">${RARITY_LABEL[card.rarity]} · ${fac.name}</span>
        ${inDeck}
      </div>`;
  }

  function renderForge() {
    const countEl = $('forge-deck-count');
    if (countEl) countEl.textContent = `${profile.deck.length} / ${DECK_SIZE}`;

    const leadersEl = $('forge-leaders');
    if (leadersEl) {
      leadersEl.innerHTML = LEADER_IDS.map((id) => {
        const l = LEADERS[id];
        const fac = FACTIONS[l.faction];
        const selected = profile.leader === id;
        return `<button class="leader-option ${selected ? 'is-selected' : ''}" type="button" data-leader="${id}" aria-pressed="${selected}">
          <span class="leader-option__icon">${l.icon}</span>
          <span><b>${esc(l.name)}</b><small>${esc(l.title)} · ${esc(l.power.name)} (${l.power.cost} Жара)</small></span>
        </button>`;
      }).join('');
    }

    const tabsEl = $('forge-tabs');
    if (tabsEl) {
      tabsEl.innerHTML = FACTION_TABS.map((tab) =>
        `<button class="tab ${forgeFilter === tab.id ? 'is-active' : ''}" type="button" data-forge-tab="${tab.id}">${tab.icon} ${esc(tab.name)}</button>`
      ).join('');
    }

    const gridEl = $('forge-grid');
    if (gridEl) {
      const cards = ALL_CARDS
        .filter((c) => forgeFilter === 'all' || c.faction === forgeFilter)
        .slice()
        .sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name, 'ru'));
      gridEl.innerHTML = cards.map((card) => {
        const copies = countCopies(profile.deck, card.id);
        const max = maxCopies(card);
        const actions = `
          <div class="card-tile__actions">
            <button class="card-tile__btn" type="button" data-deck-remove="${card.id}" aria-label="Убрать карту" ${copies <= 0 ? 'disabled' : ''}>−</button>
            <span class="card-tile__count">${copies}/${max}</span>
            <button class="card-tile__btn card-tile__btn--add" type="button" data-deck-add="${card.id}" aria-label="Добавить карту" ${(copies >= max || profile.deck.length >= DECK_SIZE) ? 'disabled' : ''}>+</button>
          </div>`;
        return `<div class="card-tile-wrap">${deckCardHtml(card, actions)}</div>`;
      }).join('');
    }
  }

  function addCardToDeck(cardId) {
    const card = CARDS[cardId];
    if (!card) return;
    if (profile.deck.length >= DECK_SIZE) {
      toast('Колода заполнена: 30 карт');
      return;
    }
    if (countCopies(profile.deck, cardId) >= maxCopies(card)) {
      toast(card.rarity === 'legendary' ? 'Легендарную карту можно взять только в 1 копии' : 'Не больше 2 копий одной карты');
      return;
    }
    profile.deck.push(cardId);
    saveProfile();
    Sound.play('click');
    renderForge();
  }

  function removeCardFromDeck(cardId) {
    const idx = profile.deck.lastIndexOf(cardId);
    if (idx < 0) return;
    profile.deck.splice(idx, 1);
    saveProfile();
    Sound.play('click');
    renderForge();
  }

  function openDeckModal() {
    const counts = {};
    profile.deck.forEach((id) => { counts[id] = (counts[id] || 0) + 1; });
    const ids = Object.keys(counts).sort((a, b) => CARDS[a].cost - CARDS[b].cost || CARDS[a].name.localeCompare(CARDS[b].name, 'ru'));
    const leader = LEADERS[profile.leader];
    const rows = ids.map((id) => {
      const c = CARDS[id];
      return `<div class="deck-modal-row"><span class="cost">${c.cost}</span><span class="name">${esc(c.name)}</span><span class="count">×${counts[id]}</span></div>`;
    }).join('');
    openModal(`
      <p class="modal-kicker">Колода Картокузнеца</p>
      <h3 class="modal-title">${esc(profile.deck.length)} / ${DECK_SIZE} карт</h3>
      <p class="modal-text">Герой-лидер: ${leader.icon} <b>${esc(leader.name)}</b> — ${esc(leader.title)}. Способность: «${esc(leader.power.name)}» (${leader.power.cost} Жара).</p>
      <div class="deck-modal-list">${rows || '<div class="modal-text">Колода пуста</div>'}</div>
      <div class="modal-actions">
        <button class="btn btn-gold" type="button" data-modal-close-btn="1">Готово</button>
      </div>
    `);
  }

  /* ===== Кампания ===== */

  function renderCampaign() {
    const progress = $('campaign-progress');
    if (progress) progress.textContent = `${profile.campaign} / ${CAMPAIGN.length}`;
    const list = $('campaign-list');
    if (!list) return;
    list.innerHTML = CAMPAIGN.map((mission, index) => {
      const done = index < profile.campaign;
      const unlocked = index <= profile.campaign;
      const status = done ? 'Пройдено ✓' : (unlocked ? 'Доступно' : 'Закрыто 🔒');
      const cls = done ? 'is-done' : (unlocked ? 'is-available' : 'is-locked');
      return `<button class="mission-card ${cls}" type="button" data-mission="${index}" ${unlocked ? '' : 'disabled'}>
        <span class="mission-num">${done ? '✓' : index + 1}</span>
        <span class="mission-info">
          <h3>${esc(mission.title)}</h3>
          <small>${esc(mission.place)} · ${esc(mission.enemyName)} (${mission.enemyHp} HP)</small>
          <p>${esc(mission.story)}</p>
        </span>
        <span class="mission-status">${status}</span>
      </button>`;
    }).join('');
  }

  function openMission(index) {
    const mission = CAMPAIGN[index];
    if (!mission) return;
    if (index > profile.campaign) {
      toast('Сначала пройдите предыдущую миссию');
      return;
    }
    if (profile.deck.length !== DECK_SIZE) {
      toast(`Соберите колоду из ${DECK_SIZE} карт в Кузнице`);
      showScreen('screen-forge');
      return;
    }
    const done = index < profile.campaign;
    openModal(`
      <p class="modal-kicker">Миссия ${index + 1} · ${esc(mission.place)}</p>
      <h3 class="modal-title">${esc(mission.title)}</h3>
      <p class="modal-text">${esc(mission.story)}</p>
      <p class="modal-reward">${esc(mission.enemyName)} · ${FACTIONS[LEADERS[mission.enemyLeader].faction].name} · ${mission.enemyHp} HP${done ? ' · уже пройдено' : ''}</p>
      <div class="modal-actions">
        <button class="btn btn-gold" type="button" data-modal-action="start-mission" data-mission-index="${index}">⚔ Начать бой</button>
        <button class="btn btn-ghost" type="button" data-modal-action="close">Отмена</button>
      </div>
    `);
  }

  /* ===== Драфт ===== */

  function startDraft() {
    const leaderOptions = shuffle(LEADER_IDS).slice(0, 3);
    draft = {
      phase: 'leader',
      step: 0,
      total: DRAFT_PICKS,
      leaderOptions,
      leaderId: null,
      options: [],
      deck: []
    };
    if (activeScreen === 'screen-draft') renderDraft();
  }

  function rollDraftOptions() {
    if (!draft) return;
    const pool = ALL_CARDS.slice();
    const opts = [];
    const leaderFaction = LEADERS[draft.leaderId].faction;
    const same = shuffle(pool.filter((card) => card.faction === leaderFaction));
    if (same.length) opts.push(same[0].id);
    const rest = shuffle(pool.filter((card) => !opts.includes(card.id)));
    while (opts.length < 3 && rest.length) opts.push(rest.pop().id);
    draft.options = shuffle(opts);
  }

  function renderDraft() {
    const progress = $('draft-progress');
    const body = $('draft-body');
    if (!body) return;
    if (!draft) {
      if (progress) progress.textContent = `0 / ${DRAFT_PICKS}`;
      body.innerHTML = '<p class="draft-copy">Нажмите «Драфт» в главном меню, чтобы начать.</p>';
      return;
    }
    if (draft.phase === 'leader') {
      if (progress) progress.textContent = 'Выбор героя';
      body.innerHTML = `
        <h3 class="draft-heading">Выберите героя-лидера</h3>
        <p class="draft-copy">Лидер определяет способность героя и одну из фракций, которая чаще будет попадаться в предложениях драфта.</p>
        <div class="leader-choices">
          ${draft.leaderOptions.map((id) => {
            const l = LEADERS[id];
            const fac = FACTIONS[l.faction];
            return `<button class="leader-choice" type="button" data-draft-leader="${id}">
              <span class="leader-choice__icon">${l.icon}</span>
              <span><b>${esc(l.name)} — ${esc(l.title)}</b><small>${fac.icon} ${esc(fac.name)} (${esc(fac.role)}). Способность «${esc(l.power.name)}»: ${esc(l.power.desc)}</small></span>
            </button>`;
          }).join('')}
        </div>
      `;
      return;
    }
    if (draft.phase === 'pick') {
      if (progress) progress.textContent = `${draft.step} / ${draft.total}`;
      const optionsHtml = draft.options.map((cardId, idx) => {
        const c = CARDS[cardId];
        const fac = FACTIONS[c.faction];
        return `<button class="draft-option faction-${c.faction}" type="button" data-draft-option="${idx}">
          <span class="card-cost">${c.cost}</span>
          <span class="draft-option__icon">${c.icon || fac.icon}</span>
          <small>${TYPE_LABEL[c.type]} · ${fac.name}</small>
          <b>${esc(c.name)}</b>
          ${c.type === 'unit' ? `<small>${c.attack} / ${c.health}</small>` : ''}
          <p>${esc(c.text || '')}</p>
          <span class="draft-option__pick">Взять ×2</span>
        </button>`;
      }).join('');
      body.innerHTML = `
        <h3 class="draft-heading">Выбор ${draft.step + 1} из ${draft.total}</h3>
        <p class="draft-copy">Возьмите одну из трёх карт — она войдёт в колоду в двух копиях. В колоде: ${draft.deck.length} / ${DECK_SIZE}.</p>
        <div class="draft-options">${optionsHtml}</div>
      `;
      return;
    }
    if (progress) progress.textContent = `${DRAFT_PICKS} / ${DRAFT_PICKS}`;
    const counts = {};
    draft.deck.forEach((id) => { counts[id] = (counts[id] || 0) + 1; });
    const summary = Object.keys(counts)
      .sort((a, b) => CARDS[a].cost - CARDS[b].cost)
      .map((id) => `<div class="draft-summary__item"><span>${CARDS[id].cost}</span><b>${esc(CARDS[id].name)}</b> ×${counts[id]}</div>`)
      .join('');
    const leader = LEADERS[draft.leaderId];
    body.innerHTML = `
      <h3 class="draft-heading">Колода драфта собрана!</h3>
      <p class="draft-copy">${leader.icon} ${esc(leader.name)} — ${esc(leader.title)}. 30 карт готовы к бою.</p>
      <div class="draft-summary">${summary}</div>
      <div class="draft-actions">
        <button class="btn btn-gold btn-wide" type="button" data-draft-go="1">⚔ В бой</button>
        <button class="btn btn-ghost" type="button" data-draft-redo="1">Начать драфт заново</button>
      </div>
    `;
  }
  /* ===== Боевой движок ===== */

  function createSide(leader, deckIds, hp, customName, customTitle) {
    return {
      leaderId: leader.id,
      hero: {
        name: customName || leader.name,
        title: customTitle || leader.title,
        icon: leader.icon,
        faction: leader.faction,
        hp,
        maxHp: hp,
        armor: 0
      },
      deck: deckIds.slice(),
      hand: [],
      board: [],
      artifacts: [],
      traps: [],
      maxHeat: 0,
      heat: 0,
      heroPowerUsed: false,
      fatigue: 0
    };
  }

  function startBattle(config) {
    const cfg = Object.assign({}, config);
    const playerLeader = LEADERS[cfg.playerLeader || profile.leader] || LEADERS.flame;
    const enemyLeader = LEADERS[cfg.enemyLeader || 'flame'] || LEADERS.flame;
    const playerDeck = shuffle(normalizeDeck(cfg.playerDeck || profile.deck));
    const enemyDeck = shuffle(normalizeDeck(cfg.enemyDeck || AI_DECKS.flame.cards));
    lastBattleConfig = cfg;
    battle = {
      mode: cfg.mode || 'ranked',
      config: cfg,
      player: createSide(playerLeader, playerDeck, cfg.playerHp || 30),
      enemy: createSide(enemyLeader, enemyDeck, cfg.enemyHp || 30, cfg.enemyName, cfg.enemyTitle),
      turn: 'player',
      turnNumber: 0,
      selected: null,
      pending: null,
      busy: true,
      over: false,
      winner: null
    };
    showScreen('screen-battle');
    drawOpening('player', 3);
    drawOpening('enemy', 4);
    renderBattle();
    startTurn('player');
  }

  function drawOpening(side, count) {
    const st = battle[side];
    for (let i = 0; i < count; i += 1) {
      if (!st.deck.length) break;
      st.hand.push({ uid: uid(), cardId: st.deck.pop() });
    }
  }

  function drawOne(side) {
    const st = battle[side];
    if (!st.deck.length) {
      st.fatigue += 1;
      spawnFx('Усталость', 'muted', heroEl(side));
      dealDamage({ kind: 'hero', side }, st.fatigue);
      return;
    }
    const cardId = st.deck.pop();
    if (st.hand.length >= HAND_LIMIT) {
      spawnFx('Рука переполнена', 'muted', heroEl(side));
      return;
    }
    st.hand.push({ uid: uid(), cardId });
  }

  function drawCards(side, count) {
    for (let i = 0; i < (count || 1); i += 1) drawOne(side);
  }

  function getUnit(side, unitId) {
    if (!battle || !battle[side]) return null;
    return battle[side].board.find((u) => u.uid === unitId) || null;
  }

  function getValidTargets(side, targetKind) {
    if (!battle) return [];
    const enemySide = other(side);
    const own = battle[side].board.filter((u) => !u.dead && u.health > 0).map((u) => ({ kind: 'unit', side, uid: u.uid }));
    const foes = battle[enemySide].board.filter((u) => !u.dead && u.health > 0).map((u) => ({ kind: 'unit', side: enemySide, uid: u.uid }));
    switch (targetKind) {
      case 'enemyMinion': return foes;
      case 'friendlyMinion': return own;
      case 'anyMinion': return own.concat(foes);
      case 'anyEnemy': return foes.concat([{ kind: 'hero', side: enemySide }]);
      case 'any': return own.concat(foes, [{ kind: 'hero', side }], [{ kind: 'hero', side: enemySide }]);
      default: return [];
    }
  }

  function canPlayCard(side, card, ignoreTurn) {
    if (!battle || battle.over || !card) return false;
    const st = battle[side];
    if (!ignoreTurn && (battle.turn !== side || battle.busy)) return false;
    if (card.cost > st.heat) return false;
    if (card.type === 'unit' && st.board.length >= BOARD_LIMIT) return false;
    if (card.type === 'artifact' && st.artifacts.length >= MAX_ARTIFACTS) return false;
    if (card.type === 'trap' && st.traps.length >= MAX_TRAPS) return false;
    if (card.target && getValidTargets(side, card.target).length === 0) return false;
    return true;
  }

  function summonUnit(side, cardId) {
    const st = battle[side];
    if (st.board.length >= BOARD_LIMIT) return null;
    const card = CARDS[cardId];
    if (!card) return null;
    const keywords = (card.keywords || []).slice();
    const unit = {
      uid: uid(),
      cardId,
      attack: card.attack || 0,
      health: card.health || 0,
      maxHealth: card.health || 0,
      canAttack: keywords.includes('charge'),
      keywords
    };
    st.board.push(unit);
    return unit;
  }

  function resolveEffectTargets(eff, side, source, chosen) {
    const enemySide = other(side);
    const own = battle[side].board.filter((u) => !u.dead && u.health > 0);
    const foes = battle[enemySide].board.filter((u) => !u.dead && u.health > 0);
    const desc = (s, u) => ({ kind: 'unit', side: s, uid: u.uid });
    switch (eff.target) {
      case 'chosen': return chosen ? [chosen] : [];
      case 'enemyHero': return [{ kind: 'hero', side: enemySide }];
      case 'selfHero': return [{ kind: 'hero', side }];
      case 'allEnemyMinions': return foes.map((u) => desc(enemySide, u));
      case 'allFriendlyMinions': return own.map((u) => desc(side, u));
      case 'allMinions': return own.map((u) => desc(side, u)).concat(foes.map((u) => desc(enemySide, u)));
      case 'self': return source && source.uid ? [desc(side, source)] : [];
      case 'randomEnemyMinion':
        if (foes.length) return [desc(enemySide, rand(foes))];
        return eff.type === 'damage' ? [{ kind: 'hero', side: enemySide }] : [];
      case 'randomFriendlyMinion':
        return own.length ? [desc(side, rand(own))] : [];
      case 'randomFriendlyOther': {
        const others = own.filter((u) => !source || u.uid !== source.uid);
        return others.length ? [desc(side, rand(others))] : [];
      }
      case 'randomEnemy': {
        const all = foes.map((u) => desc(enemySide, u)).concat([{ kind: 'hero', side: enemySide }]);
        return [rand(all)];
      }
      default: return [];
    }
  }

  function dealDamage(targetDesc, amount) {
    if (!battle || battle.over || amount <= 0) return;
    if (targetDesc.kind === 'hero') {
      const side = targetDesc.side;
      const hero = battle[side].hero;
      let remaining = amount;
      if (hero.armor > 0) {
        const absorbed = Math.min(hero.armor, remaining);
        hero.armor -= absorbed;
        remaining -= absorbed;
      }
      hero.hp = Math.max(0, hero.hp - remaining);
      spawnFx(`-${amount}`, 'damage', heroEl(side));
      Sound.play('damage');
    } else {
      const unit = getUnit(targetDesc.side, targetDesc.uid);
      if (!unit || unit.dead) return;
      unit.health -= amount;
      spawnFx(`-${amount}`, 'damage', unitEl(targetDesc.side, unit.uid));
      Sound.play('hit');
      if (unit.health <= 0) unit.dead = true;
    }
  }

  function applyEffect(eff, side, source, chosen) {
    const enemySide = other(side);
    switch (eff.type) {
      case 'damage': {
        resolveEffectTargets(eff, side, source, chosen).forEach((target) => dealDamage(target, eff.amount));
        break;
      }
      case 'heal': {
        resolveEffectTargets(eff, side, source, chosen).forEach((target) => {
          if (target.kind === 'hero') {
            const hero = battle[target.side].hero;
            const before = hero.hp;
            hero.hp = Math.min(hero.maxHp, hero.hp + eff.amount);
            if (hero.hp > before) {
              spawnFx(`+${hero.hp - before}`, 'heal', heroEl(target.side));
              Sound.play('heal');
            }
          } else {
            const unit = getUnit(target.side, target.uid);
            if (unit && !unit.dead) {
              const before = unit.health;
              unit.health = Math.min(unit.maxHealth, unit.health + eff.amount);
              if (unit.health > before) spawnFx(`+${unit.health - before}`, 'heal', unitEl(target.side, unit.uid));
            }
          }
        });
        break;
      }
      case 'buff':
      case 'debuff': {
        const atk = eff.attack || 0;
        const hp = eff.health || 0;
        resolveEffectTargets(eff, side, source, chosen).forEach((target) => {
          if (target.kind !== 'unit') return;
          const unit = getUnit(target.side, target.uid);
          if (!unit || unit.dead) return;
          unit.attack = Math.max(0, unit.attack + atk);
          unit.health += hp;
          if (hp > 0) unit.maxHealth += hp;
          else if (hp < 0) unit.maxHealth = Math.max(1, unit.maxHealth + hp);
          spawnFx(`${atk >= 0 ? '+' : ''}${atk}/${hp >= 0 ? '+' : ''}${hp}`, eff.type === 'debuff' ? 'damage' : 'buff', unitEl(target.side, unit.uid));
          if (unit.health <= 0) unit.dead = true;
        });
        Sound.play('buff');
        break;
      }
      case 'draw': {
        drawCards(side, eff.count || 1);
        break;
      }
      case 'summon': {
        for (let i = 0; i < (eff.count || 1); i += 1) summonUnit(side, eff.cardId);
        break;
      }
      case 'destroy': {
        resolveEffectTargets(eff, side, source, chosen).forEach((target) => {
          if (target.kind !== 'unit') return;
          const unit = getUnit(target.side, target.uid);
          if (unit && !unit.dead) {
            unit.health = 0;
            unit.dead = true;
            spawnFx('💀', 'damage', unitEl(target.side, unit.uid));
          }
        });
        break;
      }
      case 'armor': {
        battle[side].hero.armor += eff.amount;
        spawnFx(`+${eff.amount} 🛡`, 'buff', heroEl(side));
        Sound.play('buff');
        break;
      }
      case 'ramp': {
        const st = battle[side];
        const inc = eff.amount || 1;
        st.maxHeat = Math.min(MAX_HEAT, st.maxHeat + inc);
        st.heat = Math.min(st.maxHeat, st.heat + inc);
        spawnFx(`+${inc} к максимуму Жара`, 'buff', heroEl(side));
        Sound.play('power');
        break;
      }
      case 'drain': {
        dealDamage({ kind: 'hero', side: enemySide }, eff.amount);
        const hero = battle[side].hero;
        const before = hero.hp;
        hero.hp = Math.min(hero.maxHp, hero.hp + eff.amount);
        if (hero.hp > before) {
          spawnFx(`+${hero.hp - before}`, 'heal', heroEl(side));
          Sound.play('heal');
        }
        break;
      }
      default:
        break;
    }
  }

  function runEffects(effects, side, source, chosen) {
    if (!Array.isArray(effects)) return;
    effects.forEach((eff) => applyEffect(eff, side, source, chosen));
  }

  function cleanupDeaths() {
    if (!battle) return;
    let guard = 0;
    let found = true;
    while (found && guard < 40) {
      guard += 1;
      found = false;
      for (const side of ['player', 'enemy']) {
        const st = battle[side];
        const dead = st.board.filter((u) => u.health <= 0 || u.dead);
        if (!dead.length) continue;
        found = true;
        dead.forEach((unit) => {
          const idx = st.board.indexOf(unit);
          if (idx >= 0) st.board.splice(idx, 1);
          unit.dead = true;
          const card = CARDS[unit.cardId];
          if (card && card.deathrattle) runEffects(card.deathrattle, side, unit, null);
        });
      }
    }
  }

  function triggerSpellCast(side) {
    const st = battle[side];
    st.artifacts.forEach((artifact) => {
      const card = CARDS[artifact.cardId];
      if (card && card.artifact && card.artifact.trigger === 'onSpell') runEffects(card.artifact.effects, side, null, null);
    });
    st.board.slice().forEach((unit) => {
      if (unit.dead) return;
      const card = CARDS[unit.cardId];
      if (card && card.spellTrigger) runEffects(card.spellTrigger, side, unit, null);
    });
  }

  function checkTraps(ownerSide, trigger, triggerDesc) {
    if (!battle || battle.over) return false;
    const list = battle[ownerSide].traps;
    for (let i = 0; i < list.length; i += 1) {
      const trapCard = CARDS[list[i].cardId];
      if (trapCard && trapCard.trap && trapCard.trap.trigger === trigger) {
        list.splice(i, 1);
        toast(ownerSide === 'player' ? `Сработала тайна: ${trapCard.name}` : 'Сработала тайна противника!');
        spawnFx(ownerSide === 'player' ? '🪤 Тайна!' : '🪤 Тайна врага!', 'buff', heroEl(ownerSide));
        Sound.play('power');
        runEffects(trapCard.trap.effects, ownerSide, null, triggerDesc);
        return true;
      }
    }
    return false;
  }

  function resolvePlayedCard(side, handUid, chosenTarget) {
    if (!battle || battle.over) return false;
    const st = battle[side];
    const index = st.hand.findIndex((entry) => entry.uid === handUid);
    if (index < 0) return false;
    const card = CARDS[st.hand[index].cardId];
    if (!card) return false;
    if (card.cost > st.heat) {
      if (side === 'player') toast('Недостаточно Жара');
      return false;
    }
    if (card.type === 'unit' && st.board.length >= BOARD_LIMIT) {
      if (side === 'player') toast('Поле боя заполнено');
      return false;
    }
    if (card.type === 'artifact' && st.artifacts.length >= MAX_ARTIFACTS) {
      if (side === 'player') toast('Максимум 2 артефакта');
      return false;
    }
    if (card.type === 'trap' && st.traps.length >= MAX_TRAPS) {
      if (side === 'player') toast('Максимум 3 тайны');
      return false;
    }
    if (card.target && !chosenTarget) {
      if (getValidTargets(side, card.target).length === 0) {
        if (side === 'player') toast('Нет подходящей цели');
        return false;
      }
      if (side === 'player') {
        battle.pending = { uid: handUid, cardId: card.id };
        battle.selected = null;
        renderBattle();
        return false;
      }
      return false;
    }
    st.heat -= card.cost;
    st.hand.splice(index, 1);
    battle.selected = null;
    battle.pending = null;
    Sound.play('card');
    const isPlayer = side === 'player';
    if (card.type === 'unit') {
      const unit = summonUnit(side, card.id);
      if (unit) {
        spawnFx(card.icon || '⚔️', 'buff', unitEl(side, unit.uid));
        if (card.battlecry) runEffects(card.battlecry, side, unit, chosenTarget);
        cleanupDeaths();
        if (checkBattleEnd()) {
          renderBattle();
          return true;
        }
        if (!unit.dead) {
          if (checkTraps(other(side), 'enemyPlayMinion', { kind: 'unit', side, uid: unit.uid })) cleanupDeaths();
          if (checkBattleEnd()) {
            renderBattle();
            return true;
          }
        }
      }
    } else if (card.type === 'spell') {
      if (card.spell) runEffects(card.spell, side, null, chosenTarget);
      cleanupDeaths();
      if (checkBattleEnd()) {
        renderBattle();
        return true;
      }
      triggerSpellCast(side);
      cleanupDeaths();
      if (checkBattleEnd()) {
        renderBattle();
        return true;
      }
    } else if (card.type === 'artifact') {
      st.artifacts.push({ cardId: card.id, uid: uid() });
      if (isPlayer) toast(`Артефакт «${card.name}» выкован`);
    } else if (card.type === 'trap') {
      st.traps.push({ cardId: card.id, uid: uid() });
      if (isPlayer) toast('Тайна установлена');
    }
    renderBattle();
    return true;
  }

  function useHeroPower(side) {
    if (!battle || battle.over) return;
    if (battle.turn !== side) return;
    if (side === 'player' && battle.busy) return;
    const st = battle[side];
    const leader = LEADERS[st.leaderId];
    const power = leader.power;
    if (st.heroPowerUsed) {
      if (side === 'player') toast('Способность героя уже использована в этом ходу');
      return;
    }
    if (st.heat < power.cost) {
      if (side === 'player') toast('Недостаточно Жара');
      return;
    }
    st.heat -= power.cost;
    st.heroPowerUsed = true;
    Sound.play('power');
    runEffects(power.effects, side, null, null);
    cleanupDeaths();
    checkBattleEnd();
    renderBattle();
  }

  function performAttack(side, attacker, targetDesc) {
    if (!battle || battle.over || !attacker || !attacker.canAttack) return;
    const enemySide = other(side);
    attacker.canAttack = false;
    battle.selected = null;
    if (targetDesc.kind === 'hero') {
      if (checkTraps(enemySide, 'enemyAttackHero', { kind: 'unit', side, uid: attacker.uid })) {
        cleanupDeaths();
        if (checkBattleEnd()) {
          renderBattle();
          return;
        }
        if (attacker.dead || attacker.health <= 0 || battle[side].board.indexOf(attacker) < 0) {
          renderBattle();
          return;
        }
      }
      Sound.play('attack');
      spawnFx('⚔️', 'damage', heroEl(enemySide));
      dealDamage({ kind: 'hero', side: enemySide }, attacker.attack);
    } else {
      const target = getUnit(enemySide, targetDesc.uid);
      if (!target || target.dead) {
        renderBattle();
        return;
      }
      Sound.play('attack');
      spawnFx('⚔️', 'damage', unitEl(enemySide, target.uid));
      dealDamage({ kind: 'unit', side: enemySide, uid: target.uid }, attacker.attack);
      dealDamage({ kind: 'unit', side, uid: attacker.uid }, target.attack);
    }
    cleanupDeaths();
    checkBattleEnd();
    renderBattle();
  }

  function tryPlayerAttack(attackerId, targetDesc) {
    if (!battle || battle.over || battle.turn !== 'player' || battle.busy) return;
    const attacker = getUnit('player', attackerId);
    if (!attacker) return;
    if (!attacker.canAttack || attacker.attack <= 0) {
      toast('Этот отряд не может атаковать');
      return;
    }
    const taunts = battle.enemy.board.filter((u) => !u.dead && u.health > 0 && u.keywords.includes('taunt'));
    if (targetDesc.kind === 'hero') {
      if (taunts.length) {
        toast('Сначала уничтожьте отряды со Стражем 🛡');
        return;
      }
    } else if (targetDesc.kind === 'unit') {
      const target = getUnit('enemy', targetDesc.uid);
      if (!target || target.dead) return;
      if (taunts.length && !taunts.includes(target)) {
        toast('Сначала уничтожьте отряды со Стражем 🛡');
        return;
      }
    }
    performAttack('player', attacker, targetDesc);
  }

  function checkBattleEnd() {
    if (!battle) return true;
    if (battle.over) return true;
    const playerDead = battle.player.hero.hp <= 0;
    const enemyDead = battle.enemy.hero.hp <= 0;
    if (!playerDead && !enemyDead) return false;
    let winner = 'enemy';
    if (enemyDead && !playerDead) winner = 'player';
    else if (enemyDead && playerDead) winner = battle.turn === 'player' ? 'enemy' : 'player';
    finishBattle(winner);
    return true;
  }

  function finishBattle(winner) {
    if (!battle || battle.over) return;
    battle.over = true;
    battle.winner = winner;
    battle.selected = null;
    battle.pending = null;
    const cfg = battle.config || {};
    if (battle.mode === 'ranked') {
      const before = profile.rating;
      profile.rating = Math.max(0, profile.rating + (winner === 'player' ? 25 : -15));
      battle.lastDelta = profile.rating - before;
      if (winner === 'player') profile.wins += 1;
      else profile.losses += 1;
    } else if (battle.mode === 'draft') {
      if (winner === 'player') profile.draftWins += 1;
    } else if (battle.mode === 'campaign') {
      const idx = Number(cfg.missionIndex);
      if (winner === 'player' && Number.isFinite(idx) && profile.campaign === idx) {
        profile.campaign = Math.min(CAMPAIGN.length, idx + 1);
      }
    } else if (battle.mode === 'tutorial') {
      if (winner === 'player') profile.tutorialDone = true;
    }
    saveProfile();
    Sound.play(winner === 'player' ? 'win' : 'lose');
    setTimeout(() => {
      if (battle && battle.over) showBattleResult(winner);
    }, 650);
  }

  function triggerEndTurn(side) {
    const st = battle[side];
    st.artifacts.forEach((artifact) => {
      const card = CARDS[artifact.cardId];
      if (card && card.artifact && card.artifact.trigger === 'endTurn') runEffects(card.artifact.effects, side, null, null);
    });
    cleanupDeaths();
    return checkBattleEnd();
  }

  function startTurn(side) {
    if (!battle || battle.over) return;
    battle.turn = side;
    battle.turnNumber += 1;
    battle.selected = null;
    battle.pending = null;
    const st = battle[side];
    st.maxHeat = Math.min(MAX_HEAT, st.maxHeat + 1);
    st.heat = st.maxHeat;
    st.heroPowerUsed = false;
    st.board.forEach((unit) => { unit.canAttack = true; });
    st.artifacts.forEach((artifact) => {
      const card = CARDS[artifact.cardId];
      if (card && card.artifact && card.artifact.trigger === 'startTurn') runEffects(card.artifact.effects, side, null, null);
    });
    cleanupDeaths();
    if (checkBattleEnd()) {
      renderBattle();
      return;
    }
    battle.busy = side === 'enemy';
    drawCards(side, 1);
    cleanupDeaths();
    renderBattle();
    if (checkBattleEnd()) return;
    showTurnBanner(side);
    if (side === 'player') Sound.play('turn');
    else runEnemyTurn();
  }

  function endPlayerTurn() {
    if (!battle || battle.over || battle.turn !== 'player' || battle.busy) return;
    battle.selected = null;
    battle.pending = null;
    if (triggerEndTurn('player')) {
      renderBattle();
      return;
    }
    renderBattle();
    startTurn('enemy');
  }

  function aiPickTarget(side, targetKind) {
    const targets = getValidTargets(side, targetKind);
    if (!targets.length) return null;
    const enemySide = other(side);
    const score = (target) => {
      if (target.kind === 'hero') return target.side === enemySide ? 55 : 35;
      const unit = getUnit(target.side, target.uid);
      if (!unit) return 0;
      const base = unit.attack * 2 + unit.health;
      return base + (target.side === enemySide ? 12 : 0);
    };
    return targets.slice().sort((a, b) => score(b) - score(a))[0];
  }

  function chooseEnemyAction() {
    const side = 'enemy';
    const st = battle[side];
    const playable = st.hand.filter((entry) => canPlayCard(side, CARDS[entry.cardId], true));
    if (playable.length) {
      playable.sort((a, b) => CARDS[b.cardId].cost - CARDS[a.cardId].cost);
      const entry = playable[0];
      const card = CARDS[entry.cardId];
      let target = null;
      if (card.target) {
        target = aiPickTarget(side, card.target);
        if (!target) return { type: 'none' };
      }
      return { type: 'play', uid: entry.uid, target };
    }
    const leader = LEADERS[st.leaderId];
    const power = leader.power;
    if (!st.heroPowerUsed && st.heat >= power.cost) {
      let worthIt = true;
      if (power.effects.some((e) => e.type === 'heal')) {
        worthIt = st.hero.hp < st.hero.maxHp - 1 && (st.hero.hp <= 22 || st.heat >= power.cost + 2);
      }
      if (worthIt) return { type: 'power' };
    }
    const attackers = st.board.filter((u) => !u.dead && u.canAttack && u.attack > 0);
    if (attackers.length) {
      const playerSide = 'player';
      const playerTaunts = battle[playerSide].board.filter((u) => !u.dead && u.health > 0 && u.keywords.includes('taunt'));
      const attacker = attackers.slice().sort((a, b) => b.attack - a.attack)[0];
      if (playerTaunts.length) {
        const target = playerTaunts.slice().sort((a, b) => (a.health - b.health) || (a.attack - b.attack))[0];
        return { type: 'attack', attacker: attacker.uid, target: { kind: 'unit', side: playerSide, uid: target.uid } };
      }
      const enemies = battle[playerSide].board.filter((u) => !u.dead && u.health > 0);
      const killable = enemies.filter((u) => u.health <= attacker.attack);
      if (killable.length) {
        const best = killable.slice().sort((a, b) => (b.attack + b.health) - (a.attack + a.health))[0];
        const dies = attacker.health <= best.attack;
        const heroLow = battle[playerSide].hero.hp + battle[playerSide].hero.armor <= attacker.attack;
        if (heroLow || !dies || best.attack >= 3) {
          return { type: 'attack', attacker: attacker.uid, target: { kind: 'unit', side: playerSide, uid: best.uid } };
        }
      }
      const bigThreat = enemies.filter((u) => u.attack >= 4).sort((a, b) => b.attack - a.attack)[0];
      if (bigThreat && Math.random() < 0.65) {
        return { type: 'attack', attacker: attacker.uid, target: { kind: 'unit', side: playerSide, uid: bigThreat.uid } };
      }
      if (enemies.length && attacker.attack < 2 && Math.random() < 0.4) {
        const target = rand(enemies);
        return { type: 'attack', attacker: attacker.uid, target: { kind: 'unit', side: playerSide, uid: target.uid } };
      }
      return { type: 'attack', attacker: attacker.uid, target: { kind: 'hero', side: playerSide } };
    }
    return { type: 'none' };
  }

  async function runEnemyTurn() {
    if (!battle || battle.over) return;
    battle.busy = true;
    renderBattle();
    await wait(420);
    let guard = 0;
    while (battle && !battle.over && battle.turn === 'enemy' && guard < 40) {
      guard += 1;
      if (battle.over || battle.turn !== 'enemy') break;
      const action = chooseEnemyAction();
      if (!action || action.type === 'none') break;
      if (action.type === 'play') {
        const ok = resolvePlayedCard('enemy', action.uid, action.target);
        if (!ok) break;
        await wait(480);
      } else if (action.type === 'power') {
        useHeroPower('enemy');
        await wait(400);
      } else if (action.type === 'attack') {
        const attacker = getUnit('enemy', action.attacker);
        if (!attacker) break;
        if (action.target.kind === 'hero') {
          const taunts = battle.player.board.filter((u) => !u.dead && u.health > 0 && u.keywords.includes('taunt'));
          if (taunts.length) action.target = { kind: 'unit', side: 'player', uid: taunts[0].uid };
        } else {
          const target = getUnit('player', action.target.uid);
          if (!target || target.dead) continue;
        }
        performAttack('enemy', attacker, action.target);
        await wait(480);
      }
    }
    if (!battle || battle.over || battle.turn !== 'enemy') {
      if (battle) renderBattle();
      return;
    }
    if (triggerEndTurn('enemy')) {
      renderBattle();
      return;
    }
    renderBattle();
    await wait(280);
    if (battle && !battle.over) startTurn('player');
  }
  /* ===== Отрисовка боя ===== */

  function isPendingTarget(kind, side, unitId) {
    if (!battle || !battle.pending) return false;
    const card = CARDS[battle.pending.cardId];
    if (!card) return false;
    return getValidTargets('player', card.target).some((t) => {
      if (t.kind !== kind || t.side !== side) return false;
      return kind === 'hero' || t.uid === unitId;
    });
  }

  function isAttackTargetable(kind, side, unitId) {
    if (!battle || battle.over || battle.turn !== 'player' || battle.busy) return false;
    if (!battle.selected || battle.selected.type !== 'unit') return false;
    const attacker = getUnit('player', battle.selected.uid);
    if (!attacker || !attacker.canAttack || attacker.attack <= 0) return false;
    if (side !== 'enemy') return false;
    const taunts = battle.enemy.board.filter((u) => !u.dead && u.health > 0 && u.keywords.includes('taunt'));
    if (kind === 'hero') return taunts.length === 0;
    if (kind === 'unit') {
      const target = getUnit('enemy', unitId);
      if (!target || target.dead) return false;
      return taunts.length === 0 || taunts.includes(target);
    }
    return false;
  }

  function heroPanelHtml(side) {
    const st = battle[side];
    const hero = st.hero;
    const fac = FACTIONS[hero.faction] || FACTIONS.neutral;
    const isPlayer = side === 'player';
    const leader = LEADERS[st.leaderId];
    const power = leader.power;
    const canPower = isPlayer && !battle.over && battle.turn === 'player' && !battle.busy && !st.heroPowerUsed && st.heat >= power.cost;
    const targetable = !isPlayer && (isPendingTarget('hero', side) || isAttackTargetable('hero', side));
    const hpBlock = hero.armor > 0 ? `${hero.hp} <span class="armor">+${hero.armor}🛡</span>` : `${hero.hp}`;
    const meta = isPlayer ? `Жар ${st.heat}/${st.maxHeat}` : `Рука ${st.hand.length} · Колода ${st.deck.length}`;
    return `<div class="hero-panel hero-panel--${side} ${targetable ? 'is-targetable' : ''}" data-hero-panel="${side}">
      <div class="hero-portrait" data-hero-side="${side}">${hero.icon || fac.icon}</div>
      <div class="hero-info">
        <div class="hero-name">${esc(hero.name)} <small>${esc(hero.title)}</small></div>
        <div class="hero-meta">
          <span class="hero-hp ${hero.hp <= 10 ? 'is-low' : ''}">❤ ${hpBlock}</span>
          <span class="hero-extra-info">${meta}</span>
        </div>
      </div>
      ${isPlayer ? `<button class="hero-power ${canPower ? '' : 'is-disabled'}" data-action="hero-power" type="button" ${canPower ? '' : 'disabled'} title="${esc(power.desc)}">
        <span class="hero-power__cost">${power.cost}</span>
        <span class="hero-power__icon">⚡</span>
        <span class="hero-power__label">${esc(power.name)}</span>
      </button>` : ''}
    </div>`;
  }

  function extraHtml(side) {
    const st = battle[side];
    const parts = [];
    st.artifacts.forEach((artifact) => {
      const card = CARDS[artifact.cardId];
      if (card) parts.push(`<span class="extra-chip" title="${esc(card.text)}">⚙ ${esc(card.name)}</span>`);
    });
    st.traps.forEach((trap) => {
      const card = CARDS[trap.cardId];
      if (!card) return;
      if (side === 'player') parts.push(`<span class="extra-chip extra-chip--trap" title="${esc(card.text)}">🪤 ${esc(card.name)}</span>`);
      else parts.push('<span class="extra-chip extra-chip--trap extra-chip--secret" title="Тайна противника">🪤 Тайна</span>');
    });
    return parts.join('');
  }

  function unitHtml(side, unit) {
    const card = CARDS[unit.cardId];
    if (!card) return '';
    const fac = FACTIONS[card.faction] || FACTIONS.neutral;
    const taunt = unit.keywords && unit.keywords.includes('taunt');
    const selected = battle.selected && battle.selected.type === 'unit' && battle.selected.uid === unit.uid;
    const canAct = side === 'player' && battle.turn === 'player' && !battle.busy && !battle.over && unit.canAttack && unit.attack > 0;
    const targetable = isPendingTarget('unit', side, unit.uid) || isAttackTargetable('unit', side, unit.uid);
    const cls = [
      'unit-tile',
      `faction-${card.faction}`,
      taunt ? 'is-taunt' : '',
      selected ? 'is-selected' : '',
      canAct ? 'can-attack' : '',
      !unit.canAttack ? 'is-exhausted' : '',
      targetable ? 'is-targetable' : ''
    ].filter(Boolean).join(' ');
    return `<button class="${cls}" type="button" data-unit-side="${side}" data-unit-uid="${unit.uid}">
      ${taunt ? '<span class="unit-taunt">🛡</span>' : ''}
      <span class="unit-icon">${card.icon || fac.icon}</span>
      <span class="unit-name">${esc(card.name)}</span>
      <span class="unit-stat unit-atk">${unit.attack}</span>
      <span class="unit-stat unit-hp ${unit.health < unit.maxHealth ? 'is-hurt' : ''}">${unit.health}</span>
    </button>`;
  }

  function boardHtml(side) {
    const st = battle[side];
    if (!st.board.length) {
      return `<span class="board-empty">${side === 'enemy' ? 'Отряды противника' : 'Ваши отряды'}</span>`;
    }
    return st.board.map((unit) => unitHtml(side, unit)).join('');
  }

  function handCardHtml(entry) {
    const card = CARDS[entry.cardId];
    if (!card) return '';
    const playable = canPlayCard('player', card) && battle.turn === 'player' && !battle.busy && !battle.over;
    const isPending = battle.pending && battle.pending.uid === entry.uid;
    const selected = isPending || (battle.selected && battle.selected.type === 'hand' && battle.selected.uid === entry.uid);
    const cls = ['hand-card', `faction-${card.faction}`, playable ? 'is-playable' : '', selected ? 'is-selected' : ''].filter(Boolean).join(' ');
    return `<button class="${cls}" type="button" data-hand-uid="${entry.uid}">
      <span class="card-cost">${card.cost}</span>
      <span class="hand-card__icon">${card.icon || FACTIONS[card.faction].icon}</span>
      <span class="hand-card__name">${esc(card.name)}</span>
      <span class="hand-card__type">${TYPE_LABEL[card.type]}${card.type === 'unit' ? ` · ${card.attack}/${card.health}` : ''}</span>
      <span class="hand-card__text">${esc(card.text || '')}</span>
    </button>`;
  }

  function handHtml() {
    const hand = battle.player.hand;
    if (!hand.length) return '<span class="hand-empty">Рука пуста</span>';
    return hand.map(handCardHtml).join('');
  }

  function hintText() {
    if (!battle || battle.over) return '';
    if (battle.turn === 'enemy' || battle.busy) return 'Противник обдумывает ход…';
    if (battle.pending) {
      const card = CARDS[battle.pending.cardId];
      return `Выберите цель для «${card ? card.name : 'карты'}». Нажмите на карту ещё раз, чтобы отменить.`;
    }
    if (battle.selected && battle.selected.type === 'unit') {
      return 'Выберите вражеский отряд или героя для атаки';
    }
    return 'Разыграйте карту из руки или атакуйте врага';
  }

  function tutorialTipText() {
    const st = battle.player;
    if (battle.turn === 'enemy' || battle.busy) return 'Противник ходит. Отряды со Стражем 🛡 нужно атаковать первыми.';
    if (battle.pending) return 'Теперь нажмите на подсвеченную цель. Карты с выбором цели подсвечивают допустимые отряды и героев.';
    const hasPlayable = st.hand.some((entry) => canPlayCard('player', CARDS[entry.cardId], true));
    const hasAttackers = st.board.some((unit) => !unit.dead && unit.canAttack && unit.attack > 0);
    if (battle.turnNumber <= 1 && hasPlayable) return 'Нажмите на карту в руке, чтобы разыграть её. Каждая карта тратит Жар — он восстанавливается каждый ход.';
    if (hasAttackers) return 'Выберите свой отряд, затем цель атаки. После атаки отряд отдыхает до следующего хода.';
    if (hasPlayable) return 'У вас ещё остался Жар — разыграйте подходящую карту или используйте способность героя (⚡).';
    return 'Когда Жар закончится, нажмите «Завершить ход». В начале вашего следующего хода максимум Жара вырастет на 1.';
  }

  function renderBattle() {
    if (!battle) return;
    const enemyHero = $('enemy-hero');
    const playerHero = $('player-hero');
    const enemyExtra = $('enemy-extra');
    const playerExtra = $('player-extra');
    const enemyBoard = $('enemy-board');
    const playerBoard = $('player-board');
    const playerHand = $('player-hand');
    if (!enemyHero || !playerHero || !enemyBoard || !playerBoard || !playerHand) return;
    enemyHero.innerHTML = heroPanelHtml('enemy');
    playerHero.innerHTML = heroPanelHtml('player');
    if (enemyExtra) enemyExtra.innerHTML = extraHtml('enemy');
    if (playerExtra) playerExtra.innerHTML = extraHtml('player');
    enemyBoard.innerHTML = boardHtml('enemy');
    playerBoard.innerHTML = boardHtml('player');
    playerHand.innerHTML = handHtml();
    const deckCount = $('deck-count');
    if (deckCount) deckCount.textContent = String(battle.player.deck.length);
    const endBtn = $('end-turn');
    if (endBtn) {
      const myTurn = battle.turn === 'player' && !battle.busy && !battle.over;
      endBtn.disabled = !myTurn;
      endBtn.textContent = battle.over ? 'Бой окончен' : (battle.turn === 'player' ? 'Завершить ход' : 'Ход врага…');
    }
    const turnLabel = $('turn-label');
    if (turnLabel) {
      turnLabel.textContent = battle.over
        ? (battle.winner === 'player' ? 'Победа!' : 'Поражение')
        : (battle.turn === 'player' ? 'Ваш ход' : 'Ход врага');
    }
    const turnRound = $('turn-round');
    if (turnRound) turnRound.textContent = `Ход ${Math.max(1, Math.ceil(battle.turnNumber / 2))}`;
    const hint = $('battle-hint');
    if (hint) hint.textContent = hintText();
    const tip = $('tutorial-tip');
    if (tip) {
      const showTip = battle.mode === 'tutorial' && !battle.over;
      tip.hidden = !showTip;
      tip.textContent = showTip ? tutorialTipText() : '';
    }
    const surrenderBtn = $('btn-surrender');
    if (surrenderBtn) surrenderBtn.disabled = battle.over;
    const battleEl = $('battle');
    if (battleEl) battleEl.classList.toggle('is-targeting', Boolean(battle.pending));
  }

  function showTurnBanner(side) {
    const el = $('turn-banner');
    if (!el) return;
    el.textContent = side === 'player' ? 'ВАШ ХОД' : 'ХОД ВРАГА';
    el.className = `turn-banner is-show${side === 'enemy' ? ' turn-banner--enemy' : ''}`;
    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => {
      el.className = 'turn-banner';
    }, 1050);
  }

  /* ===== Итоги боя ===== */

  function showBattleResult(winner) {
    if (!battle) return;
    const mode = battle.mode;
    const win = winner === 'player';
    const cfg = battle.config || {};
    if (mode === 'ranked') {
      const delta = battle.lastDelta || 0;
      openModal(`
        <p class="modal-kicker">Рейтинговая арена</p>
        <h3 class="modal-title">${win ? 'Победа!' : 'Поражение'}</h3>
        <p class="modal-text">${win ? 'Противник повержен. Осколки Первого Пламени признают вашу силу.' : 'В этот раз пламя оказалось слабее. Попробуйте ещё раз или измените колоду.'}</p>
        <p class="modal-reward">Рейтинг: ${profile.rating} (${delta >= 0 ? '+' : ''}${delta}) · Ранг «${esc(rankTitle(profile.rating))}»</p>
        <div class="modal-actions">
          <button class="btn btn-gold" type="button" data-modal-action="rematch">Ещё дуэль</button>
          <button class="btn btn-ghost" type="button" data-modal-action="hub">В меню</button>
        </div>
      `, true);
      return;
    }
    if (mode === 'draft') {
      openModal(`
        <p class="modal-kicker">Драфт</p>
        <h3 class="modal-title">${win ? 'Победа в драфте!' : 'Драфт завершён'}</h3>
        <p class="modal-text">${win ? 'Собранная на ходу колода выдержала испытание. Вкус победы в драфте — особенный.' : 'В этот раз собранная колода не дотянула до победы. Попробуйте новый драфт.'}</p>
        <p class="modal-reward">Побед в драфте: ${profile.draftWins}</p>
        <div class="modal-actions">
          <button class="btn btn-gold" type="button" data-modal-action="new-draft">Новый драфт</button>
          <button class="btn btn-ghost" type="button" data-modal-action="hub">В меню</button>
        </div>
      `, true);
      return;
    }
    if (mode === 'campaign') {
      const idx = Number(cfg.missionIndex);
      const mission = CAMPAIGN[idx];
      if (win) {
        const nextIdx = idx + 1;
        const hasNext = nextIdx < CAMPAIGN.length;
        openModal(`
          <p class="modal-kicker">Кампания · Миссия ${idx + 1}</p>
          <h3 class="modal-title">${hasNext ? 'Миссия пройдена!' : 'Пепельные Кузницы покорены!'}</h3>
          <p class="modal-text">${esc(mission ? mission.reward : 'Путь Картокузнеца продолжается.')}</p>
          <p class="modal-reward">${hasNext ? `Открыта миссия «${esc(CAMPAIGN[nextIdx].title)}»` : 'Все миссии кампании пройдены'}</p>
          <div class="modal-actions">
            ${hasNext ? `<button class="btn btn-gold" type="button" data-modal-action="start-mission" data-mission-index="${nextIdx}">Следующая миссия</button>` : ''}
            <button class="btn btn-ghost" type="button" data-modal-action="campaign">К кампании</button>
            <button class="btn btn-ghost" type="button" data-modal-action="hub">В меню</button>
          </div>
        `, true);
      } else {
        openModal(`
          <p class="modal-kicker">Кампания · Миссия ${idx + 1}</p>
          <h3 class="modal-title">Поражение</h3>
          <p class="modal-text">${esc(mission ? mission.enemyName : 'Противник')} оказался сильнее. Измените колоду или попробуйте снова.</p>
          <div class="modal-actions">
            <button class="btn btn-gold" type="button" data-modal-action="rematch">Повторить бой</button>
            <button class="btn btn-ghost" type="button" data-modal-action="forge">Кузница колоды</button>
            <button class="btn btn-ghost" type="button" data-modal-action="hub">В меню</button>
          </div>
        `, true);
      }
      return;
    }
    if (mode === 'tutorial') {
      openModal(`
        <p class="modal-kicker">Обучение</p>
        <h3 class="modal-title">${win ? 'Обучение пройдено!' : 'Почти получилось!'}</h3>
        <p class="modal-text">${win ? 'Вы разобрались с Жаром, отрядами и атаками. Самое время собрать колоду и выйти на Рейтинговую арену.' : 'Тренировочный голем оказался крепким орешком. Попробуйте ещё раз — теперь вы знаете, как играть карты и атаковать.'}</p>
        <div class="modal-actions">
          ${win ? '' : '<button class="btn btn-gold" type="button" data-modal-action="rematch">Повторить обучение</button>'}
          <button class="btn ${win ? 'btn-gold' : 'btn-ghost'}" type="button" data-modal-action="forge">Кузница колоды</button>
          <button class="btn btn-ghost" type="button" data-modal-action="hub">В меню</button>
        </div>
      `, true);
    }
  }
  /* ===== Взаимодействие в бою ===== */

  function tryResolvePendingTarget(desc) {
    if (!battle || !battle.pending) return;
    const card = CARDS[battle.pending.cardId];
    if (!card) return;
    const valid = getValidTargets('player', card.target).some((t) => {
      if (t.kind !== desc.kind || t.side !== desc.side) return false;
      return desc.kind === 'hero' || t.uid === desc.uid;
    });
    if (!valid) {
      toast('Недопустимая цель');
      return;
    }
    const pendingUid = battle.pending.uid;
    battle.pending = null;
    resolvePlayedCard('player', pendingUid, desc);
  }

  function handleHandCardClick(handUid) {
    if (!battle || battle.over || battle.turn !== 'player' || battle.busy) return;
    const st = battle.player;
    const entry = st.hand.find((item) => item.uid === handUid);
    if (!entry) return;
    const card = CARDS[entry.cardId];
    if (!card) return;
    if (battle.pending && battle.pending.uid === handUid) {
      battle.pending = null;
      battle.selected = null;
      Sound.play('click');
      renderBattle();
      return;
    }
    if (battle.selected && battle.selected.type === 'hand' && battle.selected.uid === handUid) {
      battle.selected = null;
      renderBattle();
      return;
    }
    if (card.cost > st.heat) {
      toast('Недостаточно Жара');
      Sound.play('click');
      return;
    }
    if (card.type === 'unit' && st.board.length >= BOARD_LIMIT) {
      toast('Поле боя заполнено');
      return;
    }
    if (card.type === 'artifact' && st.artifacts.length >= MAX_ARTIFACTS) {
      toast('Максимум 2 артефакта');
      return;
    }
    if (card.type === 'trap' && st.traps.length >= MAX_TRAPS) {
      toast('Максимум 3 тайны');
      return;
    }
    if (card.target) {
      const targets = getValidTargets('player', card.target);
      if (!targets.length) {
        toast('Нет подходящей цели');
        return;
      }
      battle.pending = { uid: handUid, cardId: card.id };
      battle.selected = null;
      Sound.play('click');
      renderBattle();
      return;
    }
    resolvePlayedCard('player', handUid, null);
  }

  function handleUnitClick(side, unitId) {
    if (!battle || battle.over) return;
    if (battle.turn !== 'player' || battle.busy) {
      toast('Сейчас ход противника');
      return;
    }
    if (battle.pending) {
      if (isPendingTarget('unit', side, unitId)) {
        tryResolvePendingTarget({ kind: 'unit', side, uid: unitId });
      } else {
        toast(side === 'player' ? 'Эта карта не может выбрать свой отряд' : 'Эту цель выбрать нельзя');
      }
      return;
    }
    if (side === 'player') {
      const unit = getUnit('player', unitId);
      if (!unit) return;
      if (battle.selected && battle.selected.type === 'unit' && battle.selected.uid === unitId) {
        battle.selected = null;
        renderBattle();
        return;
      }
      if (unit.canAttack && unit.attack > 0) {
        battle.selected = { type: 'unit', uid: unitId };
        Sound.play('click');
        renderBattle();
      } else if (unit.attack <= 0) {
        toast('У отряда 0 атаки — он не может атаковать');
      } else {
        toast('Этот отряд уже атаковал или только что вышел на поле');
      }
      return;
    }
    if (battle.selected && battle.selected.type === 'unit') {
      tryPlayerAttack(battle.selected.uid, { kind: 'unit', side: 'enemy', uid: unitId });
    } else {
      toast('Сначала выберите свой отряд для атаки');
    }
  }

  function handleHeroClick(side) {
    if (!battle || battle.over) return;
    if (battle.turn !== 'player' || battle.busy) {
      toast('Сейчас ход противника');
      return;
    }
    if (battle.pending) {
      if (side === 'enemy' && isPendingTarget('hero', 'enemy')) {
        tryResolvePendingTarget({ kind: 'hero', side: 'enemy' });
      } else {
        toast(side === 'player' ? 'Эта карта не может выбрать вашего героя' : 'Эту цель выбрать нельзя');
      }
      return;
    }
    if (side === 'enemy' && battle.selected && battle.selected.type === 'unit') {
      tryPlayerAttack(battle.selected.uid, { kind: 'hero', side: 'enemy' });
    }
  }

  function confirmSurrender() {
    if (!battle || battle.over) return;
    openModal(`
      <p class="modal-kicker">Бой</p>
      <h3 class="modal-title">Сдаться?</h3>
      <p class="modal-text">Бой будет засчитан как поражение.</p>
      <div class="modal-actions">
        <button class="btn btn-gold" type="button" data-modal-action="close">Продолжить бой</button>
        <button class="btn btn-ghost" type="button" data-modal-action="surrender">Сдаться</button>
      </div>
    `);
  }

  /* ===== Запуск режимов ===== */

  function ensureDeck() {
    if (profile.deck.length !== DECK_SIZE) {
      toast(`Соберите колоду из ${DECK_SIZE} карт в Кузнице`);
      showScreen('screen-forge');
      return false;
    }
    return true;
  }

  function startRanked() {
    if (!ensureDeck()) return;
    const keys = Object.keys(AI_DECKS);
    let key = rand(keys);
    if (profile.rating >= 250 && Math.random() < 0.5) key = rand(['ash', 'spark', 'flame']);
    const ai = AI_DECKS[key];
    startBattle({
      mode: 'ranked',
      playerLeader: profile.leader,
      playerDeck: profile.deck.slice(),
      enemyLeader: ai.leader,
      enemyDeck: ai.cards.slice(),
      enemyName: ai.name,
      enemyTitle: ai.title
    });
  }

  function startTutorial() {
    if (!ensureDeck()) return;
    startBattle({
      mode: 'tutorial',
      playerLeader: profile.leader,
      playerDeck: profile.deck.slice(),
      enemyLeader: 'coal',
      enemyDeck: TUTORIAL_ENEMY_DECK.slice(),
      enemyHp: 15,
      enemyName: 'Тренировочный голем',
      enemyTitle: 'Учебная мишень'
    });
  }

  function startMission(index) {
    const mission = CAMPAIGN[index];
    if (!mission) return;
    if (index > profile.campaign) {
      toast('Миссия ещё закрыта');
      return;
    }
    if (!ensureDeck()) return;
    startBattle({
      mode: 'campaign',
      missionIndex: index,
      playerLeader: profile.leader,
      playerDeck: profile.deck.slice(),
      enemyLeader: mission.enemyLeader,
      enemyDeck: mission.enemyDeck.slice(),
      enemyHp: mission.enemyHp,
      enemyName: mission.enemyName,
      enemyTitle: mission.enemyTitle
    });
  }

  function startDraftBattle() {
    if (!draft || draft.phase !== 'ready' || draft.deck.length !== DECK_SIZE) {
      toast('Сначала соберите колоду драфта');
      return;
    }
    const enemyLeader = rand(LEADER_IDS);
    startBattle({
      mode: 'draft',
      playerLeader: draft.leaderId,
      playerDeck: draft.deck.slice(),
      enemyLeader,
      enemyDeck: buildRandomDeck(),
      enemyName: 'Соперник из Драфта',
      enemyTitle: 'Претендент'
    });
  }

  function handleModeClick(mode) {
    Sound.play('click');
    if (mode === 'campaign') {
      showScreen('screen-campaign');
      return;
    }
    if (mode === 'draft') {
      startDraft();
      showScreen('screen-draft');
      return;
    }
    if (mode === 'tutorial') {
      startTutorial();
      return;
    }
    if (mode === 'ranked') {
      startRanked();
    }
  }

  function handleModalAction(btn) {
    const action = btn.dataset.modalAction;
    if (action === 'close') {
      closeModal();
      return;
    }
    if (action === 'hub') {
      closeModal();
      showScreen('screen-hub');
      return;
    }
    if (action === 'forge') {
      closeModal();
      showScreen('screen-forge');
      return;
    }
    if (action === 'campaign') {
      closeModal();
      showScreen('screen-campaign');
      return;
    }
    if (action === 'rematch') {
      closeModal();
      if (lastBattleConfig) startBattle(lastBattleConfig);
      return;
    }
    if (action === 'new-draft') {
      closeModal();
      startDraft();
      showScreen('screen-draft');
      return;
    }
    if (action === 'start-mission') {
      const idx = Number(btn.dataset.missionIndex);
      closeModal();
      startMission(idx);
      return;
    }
    if (action === 'surrender') {
      closeModal();
      if (battle && !battle.over) {
        finishBattle('enemy');
        renderBattle();
      }
    }
  }

  /* ===== События ===== */

  const battleScreen = $('screen-battle');
  if (battleScreen) {
    battleScreen.addEventListener('click', (event) => {
      if (!battle || battle.over) return;
      if (event.target.closest('#btn-surrender')) {
        confirmSurrender();
        return;
      }
      if (event.target.closest('#end-turn')) {
        endPlayerTurn();
        return;
      }
      if (event.target.closest('[data-action="hero-power"]')) {
        useHeroPower('player');
        return;
      }
      const handBtn = event.target.closest('.hand-card');
      if (handBtn) {
        handleHandCardClick(handBtn.dataset.handUid);
        return;
      }
      const unitBtn = event.target.closest('.unit-tile');
      if (unitBtn) {
        handleUnitClick(unitBtn.dataset.unitSide, unitBtn.dataset.unitUid);
        return;
      }
      const heroPanel = event.target.closest('.hero-panel');
      if (heroPanel) {
        handleHeroClick(heroPanel.dataset.heroPanel);
        return;
      }
      if (battle.pending || battle.selected) {
        battle.pending = null;
        battle.selected = null;
        renderBattle();
      }
    });
  }

  document.addEventListener('click', (event) => {
    const modalActionBtn = event.target.closest('[data-modal-action]');
    if (modalActionBtn) {
      handleModalAction(modalActionBtn);
      return;
    }
    if (event.target.closest('[data-modal-close-btn]')) {
      closeModal();
      return;
    }
    if (event.target.closest('[data-modal-close]')) {
      if (!document.querySelector('.modal-panel[data-no-dismiss]')) closeModal();
      return;
    }
    const nav = event.target.closest('[data-nav]');
    if (nav) {
      Sound.play('click');
      showScreen(`screen-${nav.dataset.nav}`);
      return;
    }
    if (event.target.closest('#go-forge')) {
      Sound.play('click');
      showScreen('screen-forge');
      return;
    }
    const modeBtn = event.target.closest('[data-mode]');
    if (modeBtn) {
      handleModeClick(modeBtn.dataset.mode);
      return;
    }
    if (event.target.closest('#btn-sound-hub')) {
      profile.sound = !profile.sound;
      saveProfile();
      syncSoundButtons();
      if (profile.sound) Sound.play('click');
      return;
    }
    const leaderBtn = event.target.closest('[data-leader]');
    if (leaderBtn) {
      profile.leader = leaderBtn.dataset.leader;
      saveProfile();
      Sound.play('click');
      renderForge();
      return;
    }
    const tabBtn = event.target.closest('[data-forge-tab]');
    if (tabBtn) {
      forgeFilter = tabBtn.dataset.forgeTab;
      Sound.play('click');
      renderForge();
      return;
    }
    const removeBtn = event.target.closest('[data-deck-remove]');
    if (removeBtn) {
      removeCardFromDeck(removeBtn.dataset.deckRemove);
      return;
    }
    const addBtn = event.target.closest('[data-deck-add]');
    if (addBtn) {
      addCardToDeck(addBtn.dataset.deckAdd);
      return;
    }
    if (event.target.closest('#forge-show-deck')) {
      Sound.play('click');
      openDeckModal();
      return;
    }
    if (event.target.closest('#forge-reset')) {
      profile.deck = STARTER_DECK.slice();
      saveProfile();
      Sound.play('click');
      toast('Колода сброшена к стартовой');
      renderForge();
      return;
    }
    const missionBtn = event.target.closest('[data-mission]');
    if (missionBtn) {
      Sound.play('click');
      openMission(Number(missionBtn.dataset.mission));
      return;
    }
    const draftLeaderBtn = event.target.closest('[data-draft-leader]');
    if (draftLeaderBtn) {
      if (!draft) return;
      draft.leaderId = draftLeaderBtn.dataset.draftLeader;
      draft.phase = 'pick';
      draft.step = 0;
      draft.deck = [];
      rollDraftOptions();
      Sound.play('card');
      renderDraft();
      return;
    }
    const draftOptionBtn = event.target.closest('[data-draft-option]');
    if (draftOptionBtn) {
      if (!draft || draft.phase !== 'pick') return;
      const idx = Number(draftOptionBtn.dataset.draftOption);
      const cardId = draft.options[idx];
      if (!cardId) return;
      draft.deck.push(cardId, cardId);
      draft.step += 1;
      Sound.play('card');
      if (draft.step >= draft.total) {
        draft.phase = 'ready';
        draft.options = [];
      } else {
        rollDraftOptions();
      }
      renderDraft();
      return;
    }
    if (event.target.closest('[data-draft-go]')) {
      startDraftBattle();
      return;
    }
    if (event.target.closest('[data-draft-redo]')) {
      startDraft();
      renderDraft();
    }
  });

  /* ===== Старт ===== */

  function init() {
    saveProfile();
    renderHub();
    showScreen('screen-hub');
    const splash = document.getElementById('splash');
    if (splash) {
      const wait = Math.max(0, 900 - performance.now());
      setTimeout(() => {
        splash.classList.add('is-done');
        const removeSplash = () => splash.remove();
        splash.addEventListener('transitionend', removeSplash, { once: true });
        setTimeout(removeSplash, 800);
      }, wait);
    }
    if ('serviceWorker' in navigator &&
      (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  init();
})();
