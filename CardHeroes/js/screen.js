(function () {
  'use strict';
  const MANIFEST_URL = 'assets/manifest.json';
  let manifest = null;
  const assetMap = new Map();

  function loadManifest() {
    return fetch(MANIFEST_URL).then(r => r.json()).then(m => {
      manifest = m;
      m.assets.forEach(a => assetMap.set(a.id, a));
      return m;
    });
  }

  function asset(id) { return assetMap.get(id); }

  function placeholder(name, w, h) {
    const d = document.createElement('div');
    d.className = 'asset-placeholder';
    d.textContent = '[' + name + ']';
    if (w && h) { d.style.width = w + 'px'; d.style.height = h + 'px'; }
    return d;
  }

  function imgEl(id, cls) {
    const a = asset(id);
    if (!a) return placeholder(id, 48, 48);
    const img = document.createElement('img');
    img.className = cls || '';
    img.alt = a.name;
    img.src = a.path;
    img.onerror = function () {
      const ph = placeholder(a.name, a.size[0], a.size[1]);
      if (img.parentNode) img.parentNode.replaceChild(ph, img);
    };
    return img;
  }

  function frameEl(id, cls, inner) {
    const a = asset(id);
    const d = document.createElement('div');
    d.className = cls || '';
    if (a && a.slice) {
      const s = a.slice.join(' ');
      d.style.borderImage = 'url(' + a.path + ') ' + s + ' fill';
      d.style.borderStyle = 'solid';
      d.style.borderWidth = a.slice[0] + 'px';
      // fallback if missing
      const tester = new Image();
      tester.onerror = function () {
        d.style.borderImage = 'none';
        d.style.border = '2px solid #ffd36a';
        d.style.background = 'rgba(90,59,199,0.35)';
        const ph = placeholder(a.name, a.size[0], a.size[1]);
        ph.style.position = 'absolute';
        ph.style.right = '4px';
        ph.style.bottom = '4px';
        ph.style.fontSize = '9px';
        d.appendChild(ph);
      };
      tester.src = a.path;
    } else {
      d.style.border = '2px solid #ffd36a';
      d.style.background = 'rgba(90,59,199,0.35)';
    }
    if (inner) d.appendChild(inner);
    return d;
  }

  function build() {
    const root = document.getElementById('screen');
    root.innerHTML = '';

    // background
    const bg = document.createElement('div');
    bg.className = 'bg';
    const bgAsset = asset('Gl');
    if (bgAsset) {
      bg.style.backgroundImage = 'url(' + bgAsset.path + ')';
      const tester = new Image();
      tester.onerror = function () { bg.classList.add('bg-placeholder'); bg.textContent = '[' + bgAsset.name + ']'; };
      tester.src = bgAsset.path;
    }
    root.appendChild(bg);

    const water = document.createElement('div');
    water.className = 'water-fx';
    root.appendChild(water);
    const stream = document.createElement('div');
    stream.className = 'stream-fx';
    root.appendChild(stream);

    // top hud
    const hud = document.createElement('div');
    hud.className = 'hud-top';
    const avatarFrame = frameEl('frame_icon', 'avatar-frame');
    const avatarImg = imgEl('icon_avatar', 'avatar-img');
    avatarFrame.appendChild(avatarImg);
    const levelBadge = document.createElement('div');
    levelBadge.className = 'level-badge';
    levelBadge.textContent = '19';
    avatarFrame.appendChild(levelBadge);
    hud.appendChild(avatarFrame);

    const resources = document.createElement('div');
    resources.className = 'resources';
    const resData = [
      { icon: 'icon_coin', value: '3406', plus: true },
      { icon: 'icon_gem', value: '88\n682', plus: true },
      { icon: 'icon_key', value: '656', plus: false }
    ];
    resData.forEach(r => {
      const panel = frameEl('frame_hud', 'res-panel');
      const icon = imgEl(r.icon, 'res-icon');
      const val = document.createElement('div');
      val.className = 'res-value';
      val.innerHTML = r.value.replace('\n', '<br>');
      panel.appendChild(icon);
      panel.appendChild(val);
      if (r.plus) {
        const plus = document.createElement('div');
        plus.className = 'res-plus';
        plus.textContent = '+';
        panel.appendChild(plus);
      }
      resources.appendChild(panel);
    });
    hud.appendChild(resources);

    const settings = frameEl('frame_icon', 'settings-btn');
    settings.appendChild(imgEl('icon_settings', 'settings-icon'));
    hud.appendChild(settings);
    root.appendChild(hud);

    // battle pass
    const bp = frameEl('frame_bp', 'battle-pass');
    const bpTitle = document.createElement('div');
    bpTitle.className = 'bp-title';
    bpTitle.textContent = 'BATTLE PASS';
    const bpLevel = document.createElement('div');
    bpLevel.className = 'bp-level';
    bpLevel.textContent = '0';
    const bpRow = document.createElement('div');
    bpRow.className = 'bp-row';
    bpRow.appendChild(bpTitle);
    bpRow.appendChild(bpLevel);
    bp.appendChild(bpRow);
    const bpBar = document.createElement('div');
    bpBar.className = 'bp-bar';
    const bpFill = document.createElement('div');
    bpFill.className = 'bp-fill';
    bpBar.appendChild(bpFill);
    bp.appendChild(bpBar);
    const bpText = document.createElement('div');
    bpText.className = 'bp-text';
    bpText.textContent = '0/100';
    bp.appendChild(bpText);
    root.appendChild(bp);

    // right icon column
    const rightCol = document.createElement('div');
    rightCol.className = 'right-col';
    const rightItems = [
      { icon: 'icon_mail', label: 'NEWS', badge: '5' },
      { icon: 'icon_trophy', label: '', badge: '' },
      { icon: 'icon_chat', label: '', badge: '11' },
      { icon: 'icon_quest', label: '', badge: '4' },
      { icon: 'icon_sale', label: '9h 14m', badge: '' }
    ];
    rightItems.forEach(item => {
      const btn = frameEl('frame_icon', 'right-btn');
      const iconId = item.icon;
      btn.appendChild(imgEl(iconId, 'right-icon'));
      if (item.badge) {
        const b = document.createElement('div');
        b.className = 'badge';
        b.textContent = item.badge;
        btn.appendChild(b);
      }
      if (item.label) {
        const lbl = document.createElement('div');
        lbl.className = 'right-label';
        lbl.textContent = item.label;
        btn.appendChild(lbl);
      }
      rightCol.appendChild(btn);
    });
    root.appendChild(rightCol);

    // map nodes
    const nodesWrap = document.createElement('div');
    nodesWrap.className = 'nodes';
    const nodes = [
      { id: 'node_adventures', name: 'Adventures', cls: 'node-adventures', badge: '+' },
      { id: 'node_arena', name: 'Arena', cls: 'node-arena', badge: '11' },
      { id: 'node_clan_battle', name: 'Clan Battle', cls: 'node-clan', badge: '' },
      { id: 'node_tournament', name: 'Tournament', cls: 'node-tournament', badge: '2' },
      { id: 'node_championship', name: 'Championship', cls: 'node-championship', badge: '' },
      { id: 'node_extra', name: '', cls: 'node-extra', badge: '' }
    ];
    nodes.forEach(n => {
      const node = document.createElement('div');
      node.className = 'node ' + n.cls;
      const frame = frameEl('frame_node', 'node-frame');
      frame.appendChild(imgEl(n.id, 'node-img'));
      if (n.badge) {
        const b = document.createElement('div');
        b.className = 'badge';
        b.textContent = n.badge;
        frame.appendChild(b);
      }
      node.appendChild(frame);
      if (n.name) {
        const lbl = document.createElement('div');
        lbl.className = 'node-label';
        lbl.textContent = n.name;
        node.appendChild(lbl);
      }
      nodesWrap.appendChild(node);
    });
    root.appendChild(nodesWrap);

    // bottom nav
    const nav = document.createElement('div');
    nav.className = 'bottom-nav';
    const navItems = [
      { id: 'nav_shop', label: 'Shop', badge: '3' },
      { id: 'nav_cards', label: 'Cards', badge: '1' },
      { id: 'nav_main', label: 'Main', badge: '', active: true },
      { id: 'nav_inventory', label: 'Inventory', badge: '' },
      { id: 'nav_clan', label: 'Clan', badge: '' }
    ];
    navItems.forEach(item => {
      const tab = document.createElement('div');
      tab.className = 'nav-tab' + (item.active ? ' active' : '');
      const iconWrap = frameEl('frame_icon', 'nav-icon' + (item.id === 'nav_shop' ? ' nav-shop' : '') + (item.id === 'nav_cards' ? ' nav-cards' : ''));
      iconWrap.appendChild(imgEl(item.id, 'nav-img'));
      if (item.badge) {
        const b = document.createElement('div');
        b.className = 'badge';
        b.textContent = item.badge;
        iconWrap.appendChild(b);
      }
      tab.appendChild(iconWrap);
      const lbl = document.createElement('div');
      lbl.className = 'nav-label';
      lbl.textContent = item.label;
      tab.appendChild(lbl);
      nav.appendChild(tab);
    });
    root.appendChild(nav);
  }

  loadManifest().then(build).catch(err => {
    const root = document.getElementById('screen');
    root.textContent = 'Manifest load error: ' + err;
  });
})();
