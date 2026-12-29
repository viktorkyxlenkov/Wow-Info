(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CardGameCore = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const MAX_HP = 20;
  const MAX_HAND = 5;
  const TURN_ENERGY = 3;
  const LOW_HP_THRESHOLD = MAX_HP * 0.3;

  const DEFAULT_CARD_POOL = [
    { name: 'Удар', cost: 1, attack: 3 },
    { name: 'Лёгкий клинок', cost: 1, attack: 2, effect: { type: 'draw', amount: 1 } },
    { name: 'Страж', cost: 2, attack: 4, effect: { type: 'heal', amount: 2 } },
    { name: 'Тёмный ритуал', cost: 2, attack: 3, effect: { type: 'damage', amount: 2 } },
    { name: 'Огненный шар', cost: 3, attack: 7 }
  ];

  function cloneCard(card) {
    const copy = {
      name: String(card && card.name !== undefined ? card.name : 'Карта'),
      cost: Math.max(0, Number(card && card.cost) || 0),
      attack: Math.max(0, Number(card && card.attack) || 0)
    };
    if (card && card.effect !== undefined) {
      copy.effect = card.effect;
    }
    return copy;
  }

  function makeDefaultDeck() {
    const deck = [];
    for (let i = 0; i < 20; i += 1) {
      deck.push(cloneCard(DEFAULT_CARD_POOL[i % DEFAULT_CARD_POOL.length]));
    }
    return deck;
  }

  function normalizeRng(rng) {
    return typeof rng === 'function' ? rng : Math.random;
  }

  function getRng(state) {
    return state && typeof state.rng === 'function' ? state.rng : Math.random;
  }

  function randomIndex(length, rng) {
    if (length <= 1) {
      return 0;
    }
    const value = Math.floor(rng() * length);
    return Math.max(0, Math.min(length - 1, value));
  }

  function shuffle(list, rng) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = randomIndex(i + 1, rng);
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  function isHealCard(card) {
    return Boolean(
      card &&
      card.effect &&
      typeof card.effect === 'object' &&
      card.effect.type === 'heal'
    );
  }

  function healAmount(card) {
    if (!isHealCard(card)) {
      return -1;
    }
    return Math.max(0, Number(card.effect.amount) || 0);
  }

  /**
   * Выбор карты для ИИ:
   * 1. Если HP ИИ ниже 30% и есть карта с лечением — выбрать самую сильную по лечению
   *    (при равенстве — с большей атакой).
   * 2. Иначе — карту с наибольшей атакой (при равенстве — первую по порядку).
   * 3. Если рука пуста — вернуть -1 (пропуск хода).
   */
  function selectAiCardIndex(hand, aiHp) {
    if (!Array.isArray(hand) || hand.length === 0) {
      return -1;
    }

    if (aiHp < LOW_HP_THRESHOLD) {
      let bestHealIndex = -1;
      let bestHealAmount = -1;
      let bestHealAttack = -1;

      for (let i = 0; i < hand.length; i += 1) {
        const card = hand[i];
        const amount = healAmount(card);
        if (amount < 0) {
          continue;
        }
        if (
          amount > bestHealAmount ||
          (amount === bestHealAmount && card.attack > bestHealAttack)
        ) {
          bestHealIndex = i;
          bestHealAmount = amount;
          bestHealAttack = card.attack;
        }
      }

      if (bestHealIndex !== -1) {
        return bestHealIndex;
      }
    }

    let bestIndex = 0;
    for (let i = 1; i < hand.length; i += 1) {
      if (hand[i].attack > hand[bestIndex].attack) {
        bestIndex = i;
      }
    }
    return bestIndex;
  }

  function ownerLabel(owner) {
    return owner === 'player' ? 'Игрок' : 'ИИ';
  }

  function hpKey(owner) {
    return owner === 'player' ? 'playerHp' : 'aiHp';
  }

  function addLog(state, message) {
    state.log.push(message);
  }

  function drawCards(state, owner, count) {
    const handKey = owner === 'player' ? 'playerHand' : 'aiHand';
    const deckKey = owner === 'player' ? 'playerDeck' : 'aiDeck';
    const discardKey = owner === 'player' ? 'playerDiscard' : 'aiDiscard';
    const hand = state[handKey];
    const deck = state[deckKey];
    const discard = state[discardKey];
    const rng = getRng(state);
    let drawn = 0;

    while (drawn < count && hand.length < MAX_HAND) {
      if (deck.length === 0) {
        if (discard.length === 0) {
          break;
        }
        deck.push.apply(deck, shuffle(discard.splice(0, discard.length), rng));
      }
      const card = deck.pop();
      if (!card) {
        break;
      }
      hand.push(card);
      drawn += 1;
    }

    return drawn;
  }

  function damageHero(state, target, amount) {
    const damage = Math.max(0, Number(amount) || 0);
    if (damage === 0) {
      return 0;
    }
    const key = hpKey(target);
    const before = state[key];
    state[key] = Math.max(0, before - damage);
    return before - state[key];
  }

  function healHero(state, target, amount) {
    const healing = Math.max(0, Number(amount) || 0);
    if (healing === 0) {
      return 0;
    }
    const key = hpKey(target);
    const before = state[key];
    state[key] = Math.min(MAX_HP, before + healing);
    return state[key] - before;
  }

  /**
   * Эффект карты применяется после её атаки.
   * effect может быть объектом { type: 'heal' | 'damage' | 'draw', amount }
   * или функцией (state, { owner, opponent, card }) => void.
   */
  function applyEffect(state, card, owner) {
    const effect = card.effect;
    if (!effect) {
      return;
    }

    const opponent = owner === 'player' ? 'ai' : 'player';

    if (typeof effect === 'function') {
      effect(state, { owner: owner, opponent: opponent, card: card });
      return;
    }

    if (typeof effect !== 'object') {
      return;
    }

    const amount = Math.max(0, Number(effect.amount) || 0);

    if (effect.type === 'heal' && amount > 0) {
      const healed = healHero(state, owner, amount);
      if (healed > 0) {
        addLog(state, ownerLabel(owner) + ' восстанавливает ' + healed + ' HP («' + card.name + '»).');
      }
    } else if (effect.type === 'damage' && amount > 0) {
      const dealt = damageHero(state, opponent, amount);
      if (dealt > 0) {
        addLog(state, '«' + card.name + '» наносит ещё ' + dealt + ' урона (' + ownerLabel(opponent) + ').');
      }
    } else if (effect.type === 'draw' && amount > 0) {
      const drawn = drawCards(state, owner, Math.floor(amount));
      if (drawn > 0) {
        addLog(state, ownerLabel(owner) + ' берёт карт: ' + drawn + ' («' + card.name + '»).');
      }
    }
  }

  function resolveOutcome(state) {
    if (state.status !== 'playing') {
      return state.status;
    }

    if (state.aiHp <= 0) {
      state.aiHp = 0;
      state.status = 'won';
      addLog(state, 'Победа! Здоровье ИИ достигло 0.');
    } else if (state.playerHp <= 0) {
      state.playerHp = 0;
      state.status = 'lost';
      addLog(state, 'Поражение! Здоровье игрока достигло 0.');
    }

    return state.status;
  }

  function createGame(options) {
    const settings = options && typeof options === 'object' ? options : {};
    const rng = normalizeRng(settings.rng);
    const playerDeckSource = Array.isArray(settings.playerDeck) ? settings.playerDeck : makeDefaultDeck();
    const aiDeckSource = Array.isArray(settings.aiDeck) ? settings.aiDeck : makeDefaultDeck();

    const state = {
      playerHp: MAX_HP,
      aiHp: MAX_HP,
      playerHand: [],
      aiHand: [],
      playerEnergy: TURN_ENERGY,
      turn: 1,
      log: [],
      status: 'playing',
      playerDeck: shuffle(playerDeckSource.map(cloneCard), rng),
      aiDeck: shuffle(aiDeckSource.map(cloneCard), rng),
      playerDiscard: [],
      aiDiscard: []
    };

    Object.defineProperty(state, 'rng', {
      value: rng,
      enumerable: false,
      writable: true,
      configurable: true
    });

    if (Array.isArray(settings.playerHand)) {
      state.playerHand = settings.playerHand.slice(0, MAX_HAND).map(cloneCard);
    } else {
      drawCards(state, 'player', MAX_HAND);
    }

    if (Array.isArray(settings.aiHand)) {
      state.aiHand = settings.aiHand.slice(0, MAX_HAND).map(cloneCard);
    } else {
      drawCards(state, 'ai', MAX_HAND);
    }

    addLog(state, 'Игра началась. Ход ' + state.turn + ': энергия игрока ' + state.playerEnergy + '.');
    return state;
  }

  function playCard(state, cardIndex) {
    if (!state || typeof state !== 'object') {
      throw new TypeError('playCard: state должен быть объектом');
    }

    if (state.status !== 'playing') {
      addLog(state, 'Игра уже завершена.');
      return state;
    }

    if (!Number.isInteger(cardIndex) || cardIndex < 0 || cardIndex >= state.playerHand.length) {
      addLog(state, 'Нельзя разыграть карту: неверный индекс ' + cardIndex + '.');
      return state;
    }

    const card = state.playerHand[cardIndex];

    if (card.cost > state.playerEnergy) {
      addLog(
        state,
        'Нельзя разыграть «' + card.name + '»: нужно ' + card.cost +
        ' энергии, доступно ' + state.playerEnergy + '.'
      );
      return state;
    }

    state.playerEnergy -= card.cost;
    state.playerHand.splice(cardIndex, 1);
    state.playerDiscard.push(card);

    const playerDamage = damageHero(state, 'ai', card.attack);
    addLog(
      state,
      'Игрок разыгрывает «' + card.name + '» за ' + card.cost +
      ' энергии и наносит ' + playerDamage + ' урона ИИ.'
    );

    applyEffect(state, card, 'player');

    if (resolveOutcome(state) !== 'playing') {
      return state;
    }

    if (state.aiHand.length === 0) {
      addLog(state, 'У ИИ нет карт — он пропускает ход.');
      return state;
    }

    const aiIndex = selectAiCardIndex(state.aiHand, state.aiHp);
    const aiCard = state.aiHand.splice(aiIndex, 1)[0];
    state.aiDiscard.push(aiCard);

    const aiDamage = damageHero(state, 'player', aiCard.attack);
    addLog(
      state,
      'ИИ разыгрывает «' + aiCard.name + '» и наносит ' + aiDamage + ' урона игроку.'
    );

    applyEffect(state, aiCard, 'ai');
    resolveOutcome(state);

    return state;
  }

  function endTurn(state) {
    if (!state || typeof state !== 'object') {
      throw new TypeError('endTurn: state должен быть объектом');
    }

    if (state.status !== 'playing') {
      addLog(state, 'Игра уже завершена.');
      return state;
    }

    state.turn += 1;
    state.playerEnergy = TURN_ENERGY;

    const playerDrawn = drawCards(state, 'player', MAX_HAND - state.playerHand.length);
    const aiDrawn = drawCards(state, 'ai', MAX_HAND - state.aiHand.length);

    addLog(
      state,
      'Ход ' + state.turn + ': энергия игрока восстановлена (' + state.playerEnergy +
      '). Игрок добрал ' + playerDrawn + ', ИИ добрал ' + aiDrawn + '.'
    );

    return state;
  }

  return {
    createGame: createGame,
    playCard: playCard,
    endTurn: endTurn,
    MAX_HP: MAX_HP,
    MAX_HAND: MAX_HAND,
    TURN_ENERGY: TURN_ENERGY,
    CARD_POOL: DEFAULT_CARD_POOL.map(cloneCard)
  };
});
