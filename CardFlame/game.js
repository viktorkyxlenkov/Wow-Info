/* Cardflame — Пламя Карт: каркас, меню и профиль (офлайн) */

const STORAGE_KEY = 'cardflame-rpg-v1';
const SCREENS = ['hub', 'hero', 'arena', 'clan', 'deck', 'campaign', 'settings'];

const DEFAULT_PROFILE = {
  version: 1,
  name: 'Картокузнец',
  level: 1,
  xp: 0,
  xpNext: 100,
  rank: 'Искра',
  rating: 0,
  wins: 0,
  losses: 0,
  gold: 100,
  crystals: 10,
  stats: {
    health: 20,
    attack: 1,
    magic: 1
  },
  clan: null,
  settings: {
    sound: true,
    music: true
  }
};

let profile = loadProfile();
let currentScreen = 'hub';
let toastTimer = 0;

function cloneDefault() {
  return JSON.parse(JSON.stringify(DEFAULT_PROFILE));
}

function pickNumber(value, fallback, min) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.round(value));
}

function mergeProfile(raw) {
  const base = cloneDefault();
  if (!raw || typeof raw !== 'object') return base;

  if (typeof raw.name === 'string' && raw.name.trim()) {
    base.name = raw.name.trim().slice(0, 24);
  }
  base.level = pickNumber(raw.level, base.level, 1);
  base.xp = pickNumber(raw.xp, base.xp, 0);
  base.xpNext = pickNumber(raw.xpNext, base.xpNext, 1);
  if (typeof raw.rank === 'string' && raw.rank.trim()) base.rank = raw.rank.trim().slice(0, 24);
  base.rating = pickNumber(raw.rating, base.rating, 0);
  base.wins = pickNumber(raw.wins, base.wins, 0);
  base.losses = pickNumber(raw.losses, base.losses, 0);
  base.gold = pickNumber(raw.gold, base.gold, 0);
  base.crystals = pickNumber(raw.crystals, base.crystals, 0);

  if (raw.stats && typeof raw.stats === 'object') {
    base.stats.health = pickNumber(raw.stats.health, base.stats.health, 1);
    base.stats.attack = pickNumber(raw.stats.attack, base.stats.attack, 0);
    base.stats.magic = pickNumber(raw.stats.magic, base.stats.magic, 0);
  }

  if (raw.clan && typeof raw.clan === 'object' && typeof raw.clan.name === 'string') {
    base.clan = {
      name: raw.clan.name.slice(0, 32),
      role: typeof raw.clan.role === 'string' ? raw.clan.role.slice(0, 24) : 'Боец'
    };
  }

  if (raw.settings && typeof raw.settings === 'object') {
    base.settings.sound = raw.settings.sound !== false;
    base.settings.music = raw.settings.music !== false;
  }

  return base;
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefault();
    return mergeProfile(JSON.parse(raw));
  } catch (error) {
    console.warn('Не удалось прочитать профиль из localStorage', error);
    return cloneDefault();
  }
}

function saveProfile() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.warn('Не удалось сохранить профиль в localStorage', error);
  }
}

function setText(selector, value) {
  document.querySelectorAll(selector).forEach((el) => {
    el.textContent = String(value);
  });
}

function renderProfile() {
  setText('[data-bind="name"]', profile.name);
  setText('[data-bind="level"]', profile.level);
  setText('[data-bind="xp"]', profile.xp);
  setText('[data-bind="xpNext"]', profile.xpNext);
  setText('[data-bind="rank"]', profile.rank);
  setText('[data-bind="rating"]', profile.rating);
  setText('[data-bind="wins"]', profile.wins);
  setText('[data-bind="losses"]', profile.losses);
  setText('[data-bind="gold"]', profile.gold);
  setText('[data-bind="crystals"]', profile.crystals);
  setText('[data-bind="statHealth"]', profile.stats.health);
  setText('[data-bind="statAttack"]', profile.stats.attack);
  setText('[data-bind="statMagic"]', profile.stats.magic);

  const xpPercent = Math.max(0, Math.min(100, Math.round((profile.xp / profile.xpNext) * 100)));
  document.querySelectorAll('[data-bind-style="xpFill"]').forEach((el) => {
    el.style.width = xpPercent + '%';
  });

  const title = document.getElementById('profile-title');
  if (title) title.textContent = `${profile.rank} · Рейтинг ${profile.rating}`;

  document.querySelectorAll('[data-setting]').forEach((input) => {
    const key = input.dataset.setting;
    if (key in profile.settings) input.checked = !!profile.settings[key];
  });
}

function showToast(text) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = text;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2600);
}

function getScreenFromHash() {
  const id = window.location.hash.replace(/^#/, '');
  return SCREENS.includes(id) ? id : 'hub';
}

function showScreen(id) {
  const target = SCREENS.includes(id) ? id : 'hub';
  currentScreen = target;

  document.querySelectorAll('.screen').forEach((screen) => {
    screen.classList.toggle('is-active', screen.id === 'screen-' + target);
  });

  const inner = document.querySelector('#screen-' + target + ' .screen__inner');
  if (inner) inner.scrollTop = 0;

  renderProfile();
}

function goTo(id) {
  if (!SCREENS.includes(id)) return;
  if (getScreenFromHash() === id) {
    showScreen(id);
    return;
  }
  window.location.hash = '#' + id;
}

function openResetModal() {
  const modal = document.getElementById('modal-reset');
  if (!modal) return;
  modal.hidden = false;
  const cancel = modal.querySelector('[data-action="close-reset"]');
  if (cancel) cancel.focus();
}

function closeResetModal() {
  const modal = document.getElementById('modal-reset');
  if (!modal) return;
  modal.hidden = true;
}

function resetProgress() {
  profile = cloneDefault();
  saveProfile();
  closeResetModal();
  renderProfile();
  showToast('Прогресс сброшен');
  if (getScreenFromHash() !== 'hub') {
    window.location.hash = '#hub';
  } else {
    showScreen('hub');
  }
}

document.addEventListener('click', (event) => {
  const gotoEl = event.target.closest('[data-goto]');
  if (gotoEl) {
    goTo(gotoEl.dataset.goto);
    return;
  }

  const actionEl = event.target.closest('[data-action]');
  if (actionEl) {
    const action = actionEl.dataset.action;
    if (action === 'open-reset') {
      openResetModal();
      return;
    }
    if (action === 'close-reset') {
      closeResetModal();
      return;
    }
    if (action === 'confirm-reset') {
      resetProgress();
      return;
    }
  }

  const soonEl = event.target.closest('[data-soon]');
  if (soonEl) {
    showToast(soonEl.dataset.soon || 'Скоро');
    return;
  }

  const modal = document.getElementById('modal-reset');
  if (modal && !modal.hidden && event.target === modal) closeResetModal();
});

document.addEventListener('change', (event) => {
  const input = event.target.closest('[data-setting]');
  if (!input) return;
  const key = input.dataset.setting;
  if (!(key in profile.settings)) return;
  profile.settings[key] = !!input.checked;
  saveProfile();
  const labels = { sound: 'Звук', music: 'Музыка' };
  showToast(`${labels[key] || 'Настройка'}: ${input.checked ? 'вкл' : 'выкл'}`);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const modal = document.getElementById('modal-reset');
  if (modal && !modal.hidden) closeResetModal();
});

window.addEventListener('hashchange', () => {
  showScreen(getScreenFromHash());
});

function init() {
  renderProfile();
  showScreen(getScreenFromHash());
  document.documentElement.classList.add('is-ready');
}

init();
