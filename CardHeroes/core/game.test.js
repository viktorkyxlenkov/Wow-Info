'use strict';

const core = typeof require === 'function' ? require('./game.js') : globalThis.CardGameCore;
const createGame = core.createGame;
const playCard = core.playCard;
const endTurn = core.endTurn;

const tests = [];

function test(name, fn) {
  tests.push({ name: name, fn: fn });
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Assertion failed');
  }
}

function assertEqual(actual, expected, message) {
  if (!Object.is(actual, expected)) {
    throw new Error((message || 'assertEqual') + ': ожидалось ' + expected + ', получено ' + actual);
  }
}

function card(name, cost, attack, effect) {
  const result = { name: name, cost: cost, attack: attack };
  if (effect !== undefined) {
    result.effect = effect;
  }
  return result;
}

function makeCards(count, prefix) {
  const list = [];
  for (let i = 1; i <= count; i += 1) {
    list.push(card((prefix || 'Карта') + ' ' + i, 1, 1));
  }
  return list;
}

/* ===== createGame ===== */

test('createGame создаёт состояние по правилам', function () {
  const state = createGame({ rng: function () { return 0; } });

  assertEqual(state.playerHp, 20, 'playerHp');
  assertEqual(state.aiHp, 20, 'aiHp');
  assertEqual(state.playerEnergy, 3, 'playerEnergy');
  assertEqual(state.turn, 1, 'turn');
  assertEqual(state.status, 'playing', 'status');
  assert(Array.isArray(state.log) && state.log.length > 0, 'log должен быть непустым массивом');
  assertEqual(state.playerHand.length, 5, 'стартовая рука игрока');
  assertEqual(state.aiHand.length, 5, 'стартовая рука ИИ');

  state.playerHand.forEach(function (item) {
    assert(typeof item.name === 'string' && item.name.length > 0, 'у карты должно быть имя');
    assert(typeof item.cost === 'number', 'у карты должна быть стоимость');
    assert(typeof item.attack === 'number', 'у карты должна быть атака');
    assert(item.effect === undefined || typeof item.effect === 'object' || typeof item.effect === 'function', 'effect опционален');
  });
});

test('createGame соблюдает лимит руки 5 карт', function () {
  const state = createGame({
    playerDeck: makeCards(8, 'P'),
    aiDeck: makeCards(8, 'A'),
    rng: function () { return 0; }
  });

  assertEqual(state.playerHand.length, 5);
  assertEqual(state.aiHand.length, 5);
});

/* ===== playCard: урон и энергия ===== */

test('playCard списывает здоровье ИИ и энергию, затем ИИ отвечает картой', function () {
  const state = createGame({
    playerHand: [card('Удар', 1, 4)],
    aiHand: [card('Ответ', 2, 3)],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0; }
  });

  const returned = playCard(state, 0);

  assert(returned === state, 'playCard возвращает тот же объект state');
  assertEqual(state.aiHp, 16, 'атака игрока сразу вычитается из здоровья ИИ');
  assertEqual(state.playerEnergy, 2, 'энергия списывается на стоимость карты');
  assertEqual(state.playerHp, 17, 'ИИ разыграл случайную карту и нанёс урон');
  assertEqual(state.playerHand.length, 0, 'карта убрана из руки игрока');
  assertEqual(state.aiHand.length, 0, 'карта убрана из руки ИИ');
  assertEqual(state.status, 'playing', 'бой продолжается');
  assert(state.log.some(function (line) { return line.indexOf('Удар') !== -1; }), 'лог содержит сыгранную карту');
  assert(state.log.some(function (line) { return line.indexOf('Ответ') !== -1; }), 'лог содержит ответ ИИ');
});

test('карта не разыгрывается при недостатке энергии', function () {
  const state = createGame({
    playerHand: [card('Дорогая', 4, 10), card('Дешёвая', 1, 2)],
    aiHand: [],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0; }
  });
  const logLength = state.log.length;

  playCard(state, 0);

  assertEqual(state.playerEnergy, 3, 'энергия не тратится при отказе');
  assertEqual(state.aiHp, 20, 'урон не проходит');
  assertEqual(state.playerHp, 20, 'ИИ не получает ход');
  assertEqual(state.playerHand.length, 2, 'рука не меняется');
  assert(state.log.length > logLength, 'в лог добавлена причина отказа');

  playCard(state, 1);

  assertEqual(state.playerEnergy, 2, 'энергия списалась за дешёвую карту');
  assertEqual(state.aiHp, 18, 'урон от дешёвой карты прошёл');
  assertEqual(state.playerHand.length, 1, 'дешёвая карта убрана из руки');
});

test('некорректный индекс карты не меняет состояние', function () {
  const state = createGame({
    playerHand: [card('А', 1, 3)],
    aiHand: [card('Б', 1, 2)],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0; }
  });

  playCard(state, 5);
  playCard(state, -1);
  playCard(state, 1.5);

  assertEqual(state.playerEnergy, 3);
  assertEqual(state.aiHp, 20);
  assertEqual(state.playerHp, 20);
  assertEqual(state.playerHand.length, 1);
  assertEqual(state.aiHand.length, 1);
});

test('энергия корректно тратится на несколько карт и не уходит в минус', function () {
  const state = createGame({
    playerHand: [card('Раз', 2, 3), card('Два', 1, 2), card('Три', 1, 5)],
    aiHand: [],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0; }
  });

  playCard(state, 0);
  assertEqual(state.playerEnergy, 1);
  assertEqual(state.aiHp, 17);

  playCard(state, 0);
  assertEqual(state.playerEnergy, 0);
  assertEqual(state.aiHp, 15);
  assertEqual(state.playerHand.length, 1);

  playCard(state, 0);
  assertEqual(state.playerEnergy, 0, 'энергия не стала отрицательной');
  assertEqual(state.aiHp, 15, 'карта без энергии не нанесла урон');
  assertEqual(state.playerHand.length, 1, 'карта осталась в руке');
});

/* ===== endTurn ===== */

test('endTurn восстанавливает 3 энергии, увеличивает turn и добирает руки до 5 карт', function () {
  const state = createGame({
    playerHand: [card('Старт', 1, 2), card('Старт 2', 1, 2)],
    aiHand: [card('Ответ', 1, 1)],
    playerDeck: makeCards(8, 'P'),
    aiDeck: makeCards(8, 'A'),
    rng: function () { return 0; }
  });

  playCard(state, 0);
  assertEqual(state.playerEnergy, 2);
  assertEqual(state.playerHand.length, 1);
  assertEqual(state.aiHand.length, 0);
  assertEqual(state.playerHp, 19);

  const returned = endTurn(state);

  assert(returned === state, 'endTurn возвращает тот же state');
  assertEqual(state.turn, 2);
  assertEqual(state.playerEnergy, 3);
  assertEqual(state.playerHand.length, 5, 'рука игрока пополнена до лимита');
  assertEqual(state.aiHand.length, 5, 'рука ИИ пополнена до лимита');
  assert(state.log.some(function (line) { return line.indexOf('Ход 2') !== -1; }), 'лог содержит новый ход');

  endTurn(state);
  assertEqual(state.turn, 3);
  assertEqual(state.playerHand.length, 5, 'лимит руки не превышается');
  assertEqual(state.aiHand.length, 5, 'лимит руки ИИ не превышается');
});

test('endTurn добирает карты из сброса, если колода опустела', function () {
  const state = createGame({
    playerHand: [card('Круговорот', 1, 2)],
    aiHand: [],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0; }
  });

  playCard(state, 0);
  assertEqual(state.playerHand.length, 0);
  assertEqual(state.playerDiscard.length, 1);

  endTurn(state);
  assertEqual(state.playerHand.length, 1, 'сыгранная карта вернулась из сброса в руку');
  assertEqual(state.playerHand[0].name, 'Круговорот');
});

/* ===== победа и поражение ===== */

test('победа: здоровье ИИ обнуляется, ИИ не отвечает', function () {
  const state = createGame({
    playerHand: [card('Решающий', 1, 25)],
    aiHand: [card('Ответ', 1, 5)],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0; }
  });

  playCard(state, 0);

  assertEqual(state.aiHp, 0, 'здоровье ИИ ограничено нулём');
  assertEqual(state.status, 'won');
  assertEqual(state.playerHp, 20, 'ИИ не успевает ответить после смерти');
  assertEqual(state.aiHand.length, 1, 'ИИ не разыгрывал карту');
  assert(state.log.some(function (line) { return line.indexOf('Победа') !== -1; }), 'лог содержит победу');

  const turnBefore = state.turn;
  const energyBefore = state.playerEnergy;
  endTurn(state);

  assertEqual(state.turn, turnBefore, 'после победы ход не меняется');
  assertEqual(state.playerEnergy, energyBefore, 'после победы энергия не сбрасывается');
  assertEqual(state.status, 'won');
});

test('поражение: здоровье игрока обнуляется после ответа ИИ', function () {
  const state = createGame({
    playerHand: [card('Слабая', 1, 2)],
    aiHand: [card('Сокрушающая', 1, 25)],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0; }
  });

  playCard(state, 0);

  assertEqual(state.aiHp, 18, 'урон игрока прошёл до ответа ИИ');
  assertEqual(state.playerHp, 0, 'здоровье игрока ограничено нулём');
  assertEqual(state.status, 'lost');
  assertEqual(state.aiHand.length, 0);
  assert(state.log.some(function (line) { return line.indexOf('Поражение') !== -1; }), 'лог содержит поражение');

  const turnBefore = state.turn;
  endTurn(state);
  assertEqual(state.turn, turnBefore, 'после поражения ход не меняется');
  assertEqual(state.status, 'lost');
});

test('точное равенство урона здоровью считается победой или поражением', function () {
  const winState = createGame({
    playerHand: [card('Точный', 1, 5)],
    aiHand: [card('Ответ', 1, 1)],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0; }
  });
  winState.aiHp = 5;
  playCard(winState, 0);
  assertEqual(winState.aiHp, 0);
  assertEqual(winState.status, 'won');

  const loseState = createGame({
    playerHand: [card('Точный', 1, 1)],
    aiHand: [card('Ответ', 1, 4)],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0; }
  });
  loseState.playerHp = 4;
  playCard(loseState, 0);
  assertEqual(loseState.playerHp, 0);
  assertEqual(loseState.status, 'lost');
  assertEqual(loseState.aiHp, 19);
});

/* ===== эффекты и случайность ИИ ===== */

test('эффекты карт: лечение, дополнительный урон и добор с учётом лимита руки', function () {
  const healState = createGame({
    playerHand: [card('Страж', 1, 2, { type: 'heal', amount: 3 })],
    aiHand: [],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0; }
  });
  healState.playerHp = 15;
  playCard(healState, 0);
  assertEqual(healState.aiHp, 18);
  assertEqual(healState.playerHp, 18, 'лечение сработало после атаки');

  const damageState = createGame({
    playerHand: [card('Ритуал', 1, 2, { type: 'damage', amount: 3 })],
    aiHand: [],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0; }
  });
  playCard(damageState, 0);
  assertEqual(damageState.aiHp, 15, 'атака 2 + эффект 3');

  const drawState = createGame({
    playerHand: [
      card('Знание', 1, 1, { type: 'draw', amount: 2 }),
      card('В руке 1', 1, 1),
      card('В руке 2', 1, 1),
      card('В руке 3', 1, 1),
      card('В руке 4', 1, 1)
    ],
    aiHand: [],
    playerDeck: [card('Новая', 1, 1)],
    aiDeck: [],
    rng: function () { return 0; }
  });
  playCard(drawState, 0);
  assertEqual(drawState.playerHand.length, 5, 'рука не превышает лимит 5');
  assertEqual(drawState.playerDeck.length, 0, 'карта добрана из колоды');
});

test('ИИ ниже 30% HP сначала лечит, даже если есть карта с летальным уроном', function () {
  const state = createGame({
    playerHand: [card('Тычок', 1, 1)],
    aiHand: [
      card('Убийца', 1, 10),
      card('Лекарь', 1, 2, { type: 'heal', amount: 4 }),
      card('Меч', 1, 5)
    ],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0; }
  });
  state.aiHp = 5;
  state.playerHp = 3;

  playCard(state, 0);

  assertEqual(state.aiHp, 8, 'ИИ получил 1 урон, затем вылечил 4 HP');
  assertEqual(state.playerHp, 1, 'ИИ сыграл лечебную карту с атакой 2, а не летального убийцу');
  assertEqual(state.status, 'playing', 'игрок выжил');
  assertEqual(state.aiHand.length, 2);
  assert(state.aiHand.some(function (item) { return item.name === 'Убийца'; }), 'карта с высоким уроном осталась в руке');
  assert(state.aiHand.some(function (item) { return item.name === 'Меч'; }));
  assert(state.log.some(function (line) { return line.indexOf('Лекарь') !== -1; }), 'лог содержит лечебную карту');
});

test('ИИ при здоровье ровно 30% не лечится, а играет карту с наибольшей атакой', function () {
  const state = createGame({
    playerHand: [card('Тычок', 1, 1)],
    aiHand: [
      card('Лечение', 1, 1, { type: 'heal', amount: 5 }),
      card('Слабая', 1, 2),
      card('Мощная', 2, 9)
    ],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0; }
  });
  state.aiHp = 7;
  state.playerHp = 20;

  playCard(state, 0);

  assertEqual(state.aiHp, 6, 'после урона у ИИ ровно 30% HP (6 из 20)');
  assertEqual(state.playerHp, 11, 'ИИ сыграл карту с наибольшей атакой (9)');
  assertEqual(state.status, 'playing');
  assertEqual(state.aiHand.length, 2);
  assert(state.aiHand.some(function (item) { return item.name === 'Лечение'; }), 'лечебная карта не использована');
  assert(state.aiHand.some(function (item) { return item.name === 'Слабая'; }));
  assert(state.log.some(function (line) { return line.indexOf('Мощная') !== -1; }));
});

test('ИИ ниже 30% HP без лечебной карты играет карту с наибольшей атакой', function () {
  const state = createGame({
    playerHand: [card('Тычок', 1, 1)],
    aiHand: [card('Слабая', 1, 2), card('Мощная', 3, 8), card('Средняя', 1, 5)],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0; }
  });
  state.aiHp = 5;
  state.playerHp = 20;

  playCard(state, 0);

  assertEqual(state.aiHp, 4);
  assertEqual(state.playerHp, 12, 'выбрана карта с атакой 8');
  assertEqual(state.aiHand.length, 2);
  assert(state.aiHand.some(function (item) { return item.name === 'Слабая'; }));
  assert(state.aiHand.some(function (item) { return item.name === 'Средняя'; }));
  assert(state.log.some(function (line) { return line.indexOf('Мощная') !== -1; }));
});

test('ИИ при нескольких лечебных картах выбирает карту с самым сильным лечением', function () {
  const state = createGame({
    playerHand: [card('Тычок', 1, 1)],
    aiHand: [
      card('Малое лечение', 1, 9, { type: 'heal', amount: 2 }),
      card('Сильное лечение', 2, 1, { type: 'heal', amount: 5 }),
      card('Обычная', 1, 3)
    ],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0; }
  });
  state.aiHp = 5;
  state.playerHp = 20;

  playCard(state, 0);

  assertEqual(state.aiHp, 9, '4 HP после урона + 5 лечения');
  assertEqual(state.playerHp, 19, 'сыграна лечебная карта с атакой 1');
  assertEqual(state.aiHand.length, 2);
  assert(state.aiHand.some(function (item) { return item.name === 'Малое лечение'; }));
  assert(state.aiHand.some(function (item) { return item.name === 'Обычная'; }));
  assert(state.log.some(function (line) { return line.indexOf('Сильное лечение') !== -1; }));
});

test('ИИ с пустой рукой пропускает ход', function () {
  const state = createGame({
    playerHand: [card('Удар', 1, 3)],
    aiHand: [],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0; }
  });

  playCard(state, 0);

  assertEqual(state.aiHp, 17);
  assertEqual(state.playerHp, 20, 'ИИ не нанёс урон');
  assertEqual(state.status, 'playing');
  assert(state.log.some(function (line) { return line.indexOf('пропускает ход') !== -1; }), 'в логе отмечен пропуск хода');
});

test('выбор ИИ не зависит от rng: всегда берётся карта с максимальной атакой', function () {
  const lowRng = createGame({
    playerHand: [card('Игрок', 1, 1)],
    aiHand: [card('A', 1, 1), card('B', 1, 2), card('C', 1, 3)],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0; }
  });
  playCard(lowRng, 0);
  assertEqual(lowRng.playerHp, 17, 'выбрана карта C с атакой 3');
  assert(lowRng.aiHand.some(function (item) { return item.name === 'A'; }));
  assert(lowRng.aiHand.some(function (item) { return item.name === 'B'; }));

  const highRng = createGame({
    playerHand: [card('Игрок', 1, 1)],
    aiHand: [card('A', 1, 1), card('B', 1, 2), card('C', 1, 3)],
    playerDeck: [],
    aiDeck: [],
    rng: function () { return 0.99; }
  });
  playCard(highRng, 0);
  assertEqual(highRng.playerHp, 17, 'выбор не зависит от rng');
  assert(highRng.aiHand.some(function (item) { return item.name === 'A'; }));
  assert(highRng.aiHand.some(function (item) { return item.name === 'B'; }));
});

/* ===== Запуск тестов ===== */

function runTests() {
  const results = [];
  let passed = 0;
  let failed = 0;

  tests.forEach(function (item) {
    try {
      item.fn();
      results.push({ name: item.name, passed: true });
      passed += 1;
    } catch (error) {
      results.push({ name: item.name, passed: false, error: error.message });
      failed += 1;
    }
  });

  return { passed: passed, failed: failed, total: tests.length, results: results };
}

if (typeof globalThis !== 'undefined') {
  globalThis.runCardGameTests = runTests;
}

if (typeof module !== 'undefined' && typeof require === 'function' && require.main === module) {
  const summary = runTests();
  summary.results.forEach(function (item) {
    if (item.passed) {
      console.log('PASS — ' + item.name);
    } else {
      console.log('FAIL — ' + item.name + ': ' + item.error);
    }
  });
  console.log('\nИтого: ' + summary.passed + ' passed, ' + summary.failed + ' failed (всего ' + summary.total + ')');
  if (summary.failed > 0) {
    process.exitCode = 1;
  }
}
