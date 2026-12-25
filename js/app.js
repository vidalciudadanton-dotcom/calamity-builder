import { GAME_DATA } from '../data/gameData.js';
import { calculateBuild, compareBuilds, createDefaultBuild, createEmptyBuild } from './calculator.js';
import {
  decodeBuildFromHash,
  deleteSavedBuild,
  encodeBuildToHash,
  exportBuildAsJSON,
  loadCurrentBuild,
  loadSavedBuilds,
  parseImportedJSON,
  saveCurrentBuild,
  saveNamedBuild
} from './storage.js';

const FALLBACK_ICON = './assets/icons/fallback.svg';

const CREATOR_STEPS = [
  { id: 'life', num: 1, label: 'Life' },
  { id: 'special', num: 2, label: 'Special' },
  { id: 'clan', num: 3, label: 'Clan' },
  { id: 'path', num: 4, label: 'Path' },
  { id: 'technique', num: 5, label: 'Technique' },
  { id: 'perks', num: 6, label: 'Perks' },
  { id: 'flaws', num: 7, label: 'Flaws' }
];

const state = {
  build: createDefaultBuild(),
  activeView: 'creator', // creator | inventory | skilltree | statistics | vows
  creatorStep: 'technique',
  invTab: 'all', // all | weapons | accessories | clothing
  invSearch: '',
  invRarity: 'all',
  invInspected: { type: 'weapon', id: 'kamutoke' },
  activeSlotTarget: null, // { type: 'weapon'|'accessory'|'clothing', index: number }
  compareId: null,
  savedBuilds: [],
  skillTree: {
    branch: 'main', // main | strength | defense
    inspectedNodeId: null,
    scale: 1,
    tx: 0,
    ty: 0
  }
};

const els = {
  mainViewTabs: document.getElementById('mainViewTabs'),
  budgetHeader: document.getElementById('budgetHeader'),
  budgetCounter: document.getElementById('budgetCounter'),
  budgetOf: document.getElementById('budgetOf'),
  budgetSegments: document.getElementById('budgetSegments'),
  headerCpSpent: document.getElementById('headerCpSpent'),
  headerVowCount: document.getElementById('headerVowCount'),
  compareStatusBadge: document.getElementById('compareStatusBadge'),
  buildNameInput: document.getElementById('buildNameInput'),
  selectGrade: document.getElementById('selectGrade'),
  viewRoot: document.getElementById('viewRoot'),
  resetConfirmDialog: document.getElementById('resetConfirmDialog'),
  toast: document.getElementById('toast'),
  swStatus: document.getElementById('swStatus')
};

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 2600);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function rarityObj(id) {
  return GAME_DATA.rarities[id] || GAME_DATA.rarities.common;
}

function iconTag(src, alt) {
  const safeSrc = src ? `./${src.replace(/^\.\//, '')}` : FALLBACK_ICON;
  return `<img src="${escapeHtml(safeSrc)}" alt="${escapeHtml(alt)}" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_ICON}'">`;
}

function formatDelta(val, suffix = '') {
  if (val === null || val === undefined) return '';
  if (val === 0) return `<span class="delta-badge zero">±0${suffix}</span>`;
  const cls = val > 0 ? 'pos' : 'neg';
  const sign = val > 0 ? '+' : '';
  return `<span class="delta-badge ${cls}">${sign}${val}${suffix}</span>`;
}

function statPillsHtml(statsObj) {
  if (!statsObj || !Object.keys(statsObj).length) return '';
  return `<div class="stat-pills">${Object.entries(statsObj)
    .map(([k, v]) => {
      const cls = v > 0 ? 'pos' : 'neg';
      return `<span class="stat-pill ${cls}">${v > 0 ? '+' : ''}${v} ${k.slice(0, 3).toUpperCase()}</span>`;
    })
    .join('')}</div>`;
}

function octagonPoints(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 8; i += 1) {
    const angle = (Math.PI / 8) + (i * Math.PI) / 4;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(' ');
}

function diamondPoints(cx, cy, r) {
  return `${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`;
}

function getCompareCalculation() {
  if (!state.compareId) return null;
  const saved = state.savedBuilds.find((b) => b.id === state.compareId);
  if (!saved) {
    state.compareId = null;
    return null;
  }
  return { name: saved.name, calc: calculateBuild(saved.build) };
}

function pruneInvalidSkillNodes() {
  const calc = calculateBuild(state.build);
  const validIds = new Set(calc.skillTree.allNodes.map((n) => n.id));
  state.build.skillNodes = state.build.skillNodes.filter((id) => validIds.has(id));
  if (state.skillTree.inspectedNodeId && !validIds.has(state.skillTree.inspectedNodeId)) {
    state.skillTree.inspectedNodeId = null;
  }
}

function renderAll() {
  saveCurrentBuild(state.build);
  const calc = calculateBuild(state.build);
  const compRef = getCompareCalculation();
  const diff = compRef ? compareBuilds(calc, compRef.calc) : null;

  renderHeader(calc, compRef);

  if (state.activeView === 'creator') renderCreatorView(calc);
  else if (state.activeView === 'inventory') renderInventoryView(calc);
  else if (state.activeView === 'skilltree') renderSkillTreeView(calc);
  else if (state.activeView === 'statistics') renderStatisticsView(calc, diff, compRef);
  else if (state.activeView === 'vows') renderVowsView(calc);
}

function renderHeader(calc, compRef) {
  const { budget, skillTreeSummary, vowsSummary } = calc;

  els.mainViewTabs.querySelectorAll('.shrine-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === state.activeView);
  });

  els.budgetCounter.textContent = String(budget.remaining);
  els.budgetOf.textContent = `LEFT OF ${budget.totalBudget}`;
  els.budgetHeader.classList.toggle('over-budget', budget.isOverBudget);

  const filledCount = Math.min(20, Math.round((budget.spent.total / Math.max(1, budget.totalBudget)) * 20));
  els.budgetSegments.innerHTML = Array.from({ length: 20 }, (_, i) => {
    if (budget.isOverBudget) return '<span class="points-seg over"></span>';
    return `<span class="points-seg ${i < filledCount ? 'filled' : ''}"></span>`;
  }).join('');

  els.headerCpSpent.textContent = String(skillTreeSummary.cursePointsSpent);
  els.headerVowCount.textContent = `${vowsSummary.activeCount} Vows`;

  if (compRef) {
    els.compareStatusBadge.hidden = false;
    els.compareStatusBadge.textContent = `VS: ${compRef.name}`;
  } else {
    els.compareStatusBadge.hidden = true;
  }

  if (document.activeElement !== els.buildNameInput) {
    els.buildNameInput.value = state.build.name || '';
  }
  els.selectGrade.value = state.build.gradeId;
}

/* =========================================================
   VISTA 1: CREATOR (FIEL A calamity-roblox-character-creation.webp)
   ========================================================= */
function renderCreatorView(calc) {
  const { entities, budget, validations } = calc;
  const step = state.creatorStep;

  const railHtml = CREATOR_STEPS.map(
    (s) => `
      <button type="button" class="step-btn ${step === s.id ? 'active' : ''}" data-creator-step="${s.id}">
        <span class="step-num">${s.num}</span>
        <span>${s.label}</span>
      </button>
    `
  ).join('');

  let cardsHtml = '';
  const clan = entities.clan;

  if (step === 'life') {
    cardsHtml = GAME_DATA.lifeModes
      .map((m) => {
        const sel = state.build.lifeMode === m.id;
        return `
          <article class="shrine-card ${sel ? 'selected' : ''}" data-pick-life="${m.id}">
            <div class="card-head">
              ${iconTag('assets/icons/path.svg', m.name)}
              <div>
                <h3 class="card-title">${escapeHtml(m.name)}</h3>
                <div class="card-badges"><span class="shrine-tag">0 PTS</span></div>
              </div>
            </div>
            <p class="card-desc">${escapeHtml(m.desc)}</p>
          </article>
        `;
      })
      .join('');
  } else if (step === 'special') {
    cardsHtml = GAME_DATA.specials
      .map((sp) => {
        const r = rarityObj(sp.rarity);
        const sel = state.build.specialId === sp.id;
        return `
          <article class="shrine-card ${sel ? 'selected' : ''}" data-pick="special:${sp.id}" style="--card-border:${r.border}">
            <div class="card-head">
              ${iconTag(sp.icon, sp.name)}
              <div>
                <h3 class="card-title">${escapeHtml(sp.name)}</h3>
                <div class="card-badges">
                  <span class="shrine-tag" style="color:${r.color};border-color:${r.border}">${r.label}</span>
                  <span class="shrine-tag tag-gold">${escapeHtml(sp.odds)}</span>
                </div>
              </div>
            </div>
            <p class="card-desc">${escapeHtml(sp.desc)}</p>
          </article>
        `;
      })
      .join('');
  } else if (step === 'clan') {
    cardsHtml = GAME_DATA.clans
      .map((c) => {
        const r = rarityObj(c.rarity);
        const sel = state.build.clanId === c.id;
        return `
          <article class="shrine-card ${sel ? 'selected' : ''}" data-pick="clan:${c.id}" style="--card-border:${r.border}">
            <div class="card-head">
              ${iconTag(c.icon, c.name)}
              <div>
                <h3 class="card-title">${escapeHtml(c.name)}</h3>
                <div class="card-badges">
                  <span class="shrine-tag" style="color:${r.color};border-color:${r.border}">${r.label}</span>
                  <span class="shrine-tag tag-gold">${c.cost} PTS</span>
                  ${c.costNote ? `<span class="shrine-tag tag-pending" title="${escapeHtml(c.costNote)}">COSTE EA</span>` : ''}
                </div>
              </div>
            </div>
            ${statPillsHtml(c.stats)}
            <p class="card-desc">${escapeHtml(c.notes)}</p>
          </article>
        `;
      })
      .join('');
  } else if (step === 'path') {
    cardsHtml = GAME_DATA.paths
      .map((p) => {
        const r = rarityObj(p.rarity);
        const sel = state.build.pathId === p.id;
        const disc = clan?.discounts?.paths?.[p.id] || 0;
        const finalCost = Math.max(0, p.cost - disc);
        return `
          <article class="shrine-card ${sel ? 'selected' : ''}" data-pick="path:${p.id}" style="--card-border:${r.border}">
            <div class="card-head">
              ${iconTag(p.icon, p.name)}
              <div>
                <h3 class="card-title">${escapeHtml(p.name)}</h3>
                <div class="card-badges">
                  <span class="shrine-tag" style="color:${r.color};border-color:${r.border}">${r.label}</span>
                  <span class="shrine-tag tag-gold">${disc ? `<span class="strike">${p.cost}</span>` : ''}${finalCost} PTS</span>
                  ${p.costNote ? `<span class="shrine-tag tag-pending" title="${escapeHtml(p.costNote)}">COSTE EA</span>` : ''}
                </div>
              </div>
            </div>
            ${statPillsHtml(p.stats)}
            <p class="card-desc">${escapeHtml(p.notes)}</p>
          </article>
        `;
      })
      .join('');
  } else if (step === 'technique') {
    cardsHtml = GAME_DATA.techniques
      .map((t) => {
        const r = rarityObj(t.rarity);
        const sel = state.build.techniqueId === t.id;
        const disc = clan?.discounts?.techniques?.[t.id] || 0;
        const finalCost = Math.max(0, t.cost - disc);
        return `
          <article class="shrine-card ${sel ? 'selected' : ''}" data-pick="technique:${t.id}" style="--card-border:${r.border}">
            <div class="card-head">
              ${iconTag(t.icon, t.name)}
              <div>
                <h3 class="card-title">${escapeHtml(t.name)}</h3>
                <div class="card-badges">
                  <span class="shrine-tag" style="color:${r.color};border-color:${r.border}">${r.label}</span>
                  <span class="shrine-tag tag-gold">${disc ? `<span class="strike">${t.cost}</span>` : ''}${finalCost} PTS</span>
                </div>
              </div>
            </div>
            <p class="card-desc"><strong>Moves:</strong> ${escapeHtml(t.moves.join(', '))}</p>
            <p class="card-desc">${escapeHtml(t.notes)}</p>
          </article>
        `;
      })
      .join('');
  } else if (step === 'perks') {
    cardsHtml = GAME_DATA.perks
      .map((p) => {
        const sel = state.build.perks.includes(p.id);
        return `
          <article class="shrine-card ${sel ? 'selected' : ''}" data-toggle-perk="${p.id}" style="--card-border:rgba(120,170,123,0.45)">
            <div class="card-head">
              ${iconTag(p.icon, p.name)}
              <div>
                <h3 class="card-title">${escapeHtml(p.name)}</h3>
                <div class="card-badges">
                  <span class="shrine-tag tag-gold">-${p.cost} PTS</span>
                  ${p.requires ? `<span class="shrine-tag">REQ: ${escapeHtml(p.requires)}</span>` : ''}
                </div>
              </div>
            </div>
            <p class="card-desc">${escapeHtml(p.desc)}</p>
          </article>
        `;
      })
      .join('');
  } else if (step === 'flaws') {
    cardsHtml = GAME_DATA.flaws
      .map((f) => {
        const sel = state.build.flaws.includes(f.id);
        return `
          <article class="shrine-card ${sel ? 'selected' : ''}" data-toggle-flaw="${f.id}" style="--card-border:rgba(201,68,68,0.5)">
            <div class="card-head">
              ${iconTag(f.icon, f.name)}
              <div>
                <h3 class="card-title">${escapeHtml(f.name)}</h3>
                <div class="card-badges">
                  <span class="shrine-tag tag-confirmed">+${f.refund} PTS</span>
                  ${f.requires ? `<span class="shrine-tag tag-danger">REQ: ${escapeHtml(f.requires)}</span>` : ''}
                </div>
              </div>
            </div>
            <p class="card-desc">${escapeHtml(f.desc)}</p>
          </article>
        `;
      })
      .join('');
  }

  const showFingers = entities.special?.id === 'sukunas_vessel' && entities.technique?.id === 'shrine';

  els.viewRoot.innerHTML = `
    <div class="step-rail" role="tablist" aria-label="Pasos del creador">${railHtml}</div>
    <div class="creator-grid">
      <section class="shrine-panel">
        <div class="panel-head">
          <h2>${escapeHtml(CREATOR_STEPS.find((s) => s.id === step)?.label || '')}</h2>
          <span class="panel-sub">Step ${CREATOR_STEPS.find((s) => s.id === step)?.num || 1} of 7 · Clic para seleccionar / quitar</span>
        </div>
        <div class="creator-cards">${cardsHtml}</div>
      </section>

      <aside class="shrine-panel">
        <div class="panel-head">
          <h2>Your build</h2>
          <span class="panel-sub">${budget.spent.total} OF ${budget.totalBudget} SPENT</span>
        </div>
        <div class="build-summary-list">
          <div class="summary-row"><span>Life</span><strong>${escapeHtml(state.build.lifeMode === 'permadeath' ? 'PERMA DEATH' : 'INFINITE LIVES')}</strong></div>
          <div class="summary-row"><span>Special</span><strong>${escapeHtml(entities.special ? entities.special.name : 'NONE')}</strong></div>
          <div class="summary-row"><span>Clan</span><strong>${escapeHtml(entities.clan ? entities.clan.name : 'NONE')}</strong></div>
          <div class="summary-row"><span>Path</span><strong>${escapeHtml(entities.path ? entities.path.name : 'NONE')}</strong></div>
          <div class="summary-row"><span>Technique</span><strong>${escapeHtml(entities.technique ? entities.technique.name : 'NONE')}</strong></div>
          <div class="summary-row"><span>Perks</span><strong>${entities.selectedPerks.length ? escapeHtml(entities.selectedPerks.map((p) => p.name).join(', ')) : 'NONE'}</strong></div>
          <div class="summary-row"><span>Flaws</span><strong>${entities.selectedFlaws.length ? escapeHtml(entities.selectedFlaws.map((f) => f.name).join(', ')) : 'NONE'}</strong></div>
          <div class="summary-row"><span>Tree Active</span><strong>${escapeHtml(calc.skillTree.main.title)}</strong></div>
        </div>

        ${showFingers ? `
          <div class="inline-slider-box">
            <div class="inline-slider-head">
              <span>Dedos de Sukuna</span>
              <strong>${state.build.sukunaFingers} / 20 (+${(state.build.sukunaFingers * 1.5).toFixed(1)}%)</strong>
            </div>
            <input type="range" id="rangeSukunaFingers" min="0" max="20" step="1" value="${state.build.sukunaFingers}">
          </div>
        ` : ''}

        ${budget.discountsApplied.length ? `<div class="validations-list">${budget.discountsApplied.map((d) => `<div class="val-box" style="border-color:var(--olive-border);background:rgba(79,125,82,0.16);color:#cfe8d1">${escapeHtml(d)}</div>`).join('')}</div>` : ''}

        ${validations.length ? `<div class="validations-list">${validations.map((v) => `<div class="val-box ${v.level}">${escapeHtml(v.text)}</div>`).join('')}</div>` : ''}

        <div style="margin-top:12px;display:flex;gap:6px">
          <button type="button" class="shrine-btn shrine-btn-olive" style="flex:1" data-view-jump="skilltree">Abrir Skill Tree</button>
          <button type="button" class="shrine-btn" style="flex:1" data-view-jump="inventory">Inventario</button>
        </div>
      </aside>
    </div>
  `;
}

/* =========================================================
   VISTA 2: INVENTORY (FIEL A gameplay-inventory.webp)
   ========================================================= */
function getInventoryCatalog() {
  const weapons = GAME_DATA.weapons.map((w) => ({ ...w, invType: 'weapon' }));
  const accessories = GAME_DATA.accessories.map((a) => ({ ...a, invType: 'accessory' }));
  const clothing = GAME_DATA.clothingSets.map((c) => ({ ...c, invType: 'clothing' }));
  if (state.invTab === 'weapons') return weapons;
  if (state.invTab === 'accessories') return accessories;
  if (state.invTab === 'clothing') return clothing;
  return [...weapons, ...accessories, ...clothing];
}

function findInvItem(ref) {
  if (!ref) return null;
  if (ref.type === 'weapon') {
    const it = GAME_DATA.weapons.find((x) => x.id === ref.id);
    return it ? { ...it, invType: 'weapon' } : null;
  }
  if (ref.type === 'accessory') {
    const it = GAME_DATA.accessories.find((x) => x.id === ref.id);
    return it ? { ...it, invType: 'accessory' } : null;
  }
  if (ref.type === 'clothing') {
    const it = GAME_DATA.clothingSets.find((x) => x.id === ref.id);
    return it ? { ...it, invType: 'clothing' } : null;
  }
  return null;
}

function renderInventoryView(calc) {
  const { entities } = calc;
  const q = state.invSearch.trim().toLowerCase();
  const list = getInventoryCatalog().filter((it) => {
    if (state.invRarity !== 'all' && it.rarity !== state.invRarity) return false;
    if (!q) return true;
    return `${it.name} ${it.notes || ''} ${it.source || ''} ${it.category || ''}`.toLowerCase().includes(q);
  });

  const inspected = findInvItem(state.invInspected) || list[0] || null;
  const isEquipped = inspected
    ? (inspected.invType === 'weapon' && state.build.weapons.includes(inspected.id)) ||
      (inspected.invType === 'accessory' && state.build.accessories.includes(inspected.id)) ||
      (inspected.invType === 'clothing' && state.build.clothingId === inspected.id)
    : false;

  const rikaUsed = entities.technique?.addsRikaStorage ? `${state.build.weapons.filter(Boolean).length}/10` : '0/10 (Requiere Rika)';

  const bodySlots = [
    ...entities.equippedAccessories.map((acc, idx) => ({
      type: 'accessory',
      idx,
      kicker: `Accessory ${idx + 1}`,
      item: acc,
      fallbackIcon: 'assets/icons/accessory.svg'
    })),
    {
      type: 'clothing',
      idx: 0,
      kicker: state.build.vanityMode ? 'Clothing (Vanity)' : 'Clothing Set',
      item: entities.clothing,
      fallbackIcon: 'assets/icons/clothing.svg'
    },
    ...entities.equippedWeapons.map((w, idx) => ({
      type: 'weapon',
      idx,
      kicker: `Weapon ${idx + 1}`,
      item: w,
      fallbackIcon: 'assets/icons/weapon.svg'
    }))
  ];

  const bodySlotsHtml = bodySlots
    .map((s) => {
      const r = s.item ? rarityObj(s.item.rarity) : null;
      const isTarget = state.activeSlotTarget?.type === s.type && state.activeSlotTarget.index === s.idx;
      return `
        <div class="dashed-slot ${s.item ? 'equipped' : ''} ${isTarget ? 'target' : ''}" data-slot-target="${s.type}:${s.idx}" style="--slot-border:${r ? r.border : ''}">
          ${iconTag(s.item ? s.item.icon : s.fallbackIcon, s.item ? s.item.name : s.kicker)}
          <span class="dashed-kicker">${escapeHtml(s.kicker)}</span>
          <span class="dashed-name">${s.item ? escapeHtml(s.item.name) : 'Empty'}</span>
          ${s.item ? `<button type="button" class="slot-remove" data-clear-slot="${s.type}:${s.idx}" title="Quitar">×</button>` : ''}
        </div>
      `;
    })
    .join('');

  const bagHtml = list
    .map((it) => {
      const r = rarityObj(it.rarity);
      const eq =
        (it.invType === 'weapon' && state.build.weapons.includes(it.id)) ||
        (it.invType === 'accessory' && state.build.accessories.includes(it.id)) ||
        (it.invType === 'clothing' && state.build.clothingId === it.id);
      const isInsp = inspected && inspected.invType === it.invType && inspected.id === it.id;
      return `
        <button type="button" class="bag-slot ${eq ? 'equipped' : ''} ${isInsp ? 'inspected' : ''}" data-inspect-item="${it.invType}:${it.id}" style="--slot-border:${r.border}">
          ${iconTag(it.icon, it.name)}
          <span class="bag-name">${escapeHtml(it.name)}</span>
          <span class="shrine-tag" style="color:${r.color};border-color:${r.border};font-size:0.55rem">${r.label}</span>
        </button>
      `;
    })
    .join('');

  const rarityOptions = [
    `<option value="all" ${state.invRarity === 'all' ? 'selected' : ''}>Todas las rarezas</option>`,
    ...Object.values(GAME_DATA.rarities).map(
      (r) => `<option value="${r.id}" ${state.invRarity === r.id ? 'selected' : ''}>${escapeHtml(r.label)}</option>`
    )
  ].join('');

  const inspectorHtml = inspected
    ? (() => {
        const r = rarityObj(inspected.rarity);
        const weaponStats = inspected.cardStats && inspected.cardStats.damage !== null
          ? `<div class="stat-pills">
               <span class="stat-pill pos">DMG ${inspected.cardStats.damage}</span>
               <span class="stat-pill">SPD ${inspected.cardStats.speed}</span>
               <span class="stat-pill">RCH ${inspected.cardStats.reach}</span>
               <span class="stat-pill">GB ${inspected.cardStats.guardBreak}</span>
             </div>`
          : '';
        return `
          <div class="inspector-hero">
            ${iconTag(inspected.icon, inspected.name)}
            <div>
              <h3 style="margin:0;font-size:0.95rem">${escapeHtml(inspected.name)}</h3>
              <div class="card-badges">
                <span class="shrine-tag" style="color:${r.color};border-color:${r.border}">${r.label}</span>
                ${inspected.pendingConfirm ? '<span class="shrine-tag tag-pending">STATS PENDIENTES</span>' : '<span class="shrine-tag tag-confirmed">CONFIRMADO</span>'}
              </div>
            </div>
          </div>
          <div class="inspector-section">
            <h4>Source</h4>
            <p class="card-desc">${escapeHtml(inspected.source || 'Trello Oficial')}</p>
          </div>
          ${weaponStats || inspected.stats ? `<div class="inspector-section"><h4>Stats</h4>${weaponStats}${statPillsHtml(inspected.stats)}</div>` : ''}
          <div class="inspector-section">
            <h4>Notes</h4>
            <p class="card-desc">${escapeHtml(inspected.notes || 'Sin notas adicionales.')}</p>
          </div>
          <button type="button" class="shrine-btn ${isEquipped ? 'shrine-btn-danger' : 'shrine-btn-olive'} shrine-btn-lg" data-equip-inspected="${inspected.invType}:${inspected.id}">
            ${isEquipped ? 'Unequip' : 'Equip'}
          </button>
        `;
      })()
    : '<p class="card-desc">Selecciona un ítem de la cuadrícula para inspeccionarlo.</p>';

  els.viewRoot.innerHTML = `
    <div class="inventory-grid">
      <section class="shrine-panel">
        <div class="panel-head">
          <h2>Body</h2>
          <span class="panel-sub">WHAT'S ON YOU</span>
        </div>
        <div class="body-slots-grid">${bodySlotsHtml}</div>
        <div class="body-footer-row">
          <label class="vanity-label">
            <input type="checkbox" id="toggleVanity" ${state.build.vanityMode ? 'checked' : ''}>
            <span>Vanity</span>
          </label>
          <span class="panel-sub">STORED IN RIKA: ${escapeHtml(rikaUsed)}</span>
        </div>
      </section>

      <section class="shrine-panel">
        <div class="inv-subtabs">
          <button type="button" class="shrine-btn ${state.invTab === 'all' ? 'shrine-btn-olive' : ''}" data-inv-tab="all">All</button>
          <button type="button" class="shrine-btn ${state.invTab === 'weapons' ? 'shrine-btn-olive' : ''}" data-inv-tab="weapons">Weapons</button>
          <button type="button" class="shrine-btn ${state.invTab === 'accessories' ? 'shrine-btn-olive' : ''}" data-inv-tab="accessories">Accessories</button>
          <button type="button" class="shrine-btn ${state.invTab === 'clothing' ? 'shrine-btn-olive' : ''}" data-inv-tab="clothing">Clothes</button>
        </div>
        <div class="inv-toolbar">
          <input type="search" class="shrine-search" id="invSearchInput" value="${escapeHtml(state.invSearch)}" placeholder="Buscar arma, reliquia o ropa...">
          <select class="shrine-select-compact" id="invRaritySelect">${rarityOptions}</select>
        </div>
        ${state.activeSlotTarget ? `<div class="val-box warning" style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center"><span>Equipando en ${escapeHtml(state.activeSlotTarget.type)} ${state.activeSlotTarget.index + 1}</span><button type="button" class="btn-link" id="btnCancelSlotTarget">Cancelar</button></div>` : ''}
        <div class="inv-bag-grid">${bagHtml || '<p class="card-desc">No hay ítems que coincidan con el filtro.</p>'}</div>
      </section>

      <aside class="shrine-panel">
        <div class="panel-head">
          <h2>Inspector</h2>
          <span class="panel-sub">${list.length} SPACES</span>
        </div>
        ${inspectorHtml}
      </aside>
    </div>
  `;
}

/* =========================================================
   VISTA 3: SKILL TREE DINÁMICO (FIEL A gameplay-skill-tree.webp)
   ========================================================= */
function getActiveBranchObject(tree) {
  if (state.skillTree.branch === 'strength') return tree.strength;
  if (state.skillTree.branch === 'defense') return tree.defense;
  return tree.main;
}

function toggleSkillNode(nodeId) {
  const calc = calculateBuild(state.build);
  const branchObj = getActiveBranchObject(calc.skillTree);
  const byNode = new Map(branchObj.nodes.map((n) => [n.id, n]));
  const active = new Set(state.build.skillNodes);

  if (active.has(nodeId)) {
    active.delete(nodeId);
    // Desactivar descendientes que pierdan todos sus prerequisitos
    let changed = true;
    while (changed) {
      changed = false;
      for (const id of [...active]) {
        const n = byNode.get(id);
        if (n && n.requiresNodes.length && !n.requiresNodes.some((p) => active.has(p))) {
          active.delete(id);
          changed = true;
        }
      }
    }
  } else {
    // Activar nodo y prerequisitos necesarios si faltan
    const queue = [nodeId];
    while (queue.length) {
      const curr = queue.shift();
      if (active.has(curr)) continue;
      active.add(curr);
      const n = byNode.get(curr);
      if (n && n.requiresNodes.length) {
        for (const p of n.requiresNodes) {
          if (!active.has(p)) queue.push(p);
        }
      }
    }
  }

  state.build.skillNodes = [...active];
  state.skillTree.inspectedNodeId = nodeId;
  renderAll();
}

function renderSkillTreeView(calc) {
  const tree = calc.skillTree;
  const activeBranch = getActiveBranchObject(tree);
  const activeSet = new Set(state.build.skillNodes);
  const byNode = new Map(activeBranch.nodes.map((n) => [n.id, n]));

  let inspected = byNode.get(state.skillTree.inspectedNodeId) || activeBranch.nodes[0] || null;
  if (inspected) state.skillTree.inspectedNodeId = inspected.id;

  const edgesSvg = [];
  const extSvg = [];
  for (const node of activeBranch.nodes) {
    for (const parentId of node.requiresNodes) {
      const p = byNode.get(parentId);
      if (!p) continue;
      const edgeActive = activeSet.has(node.id) && activeSet.has(parentId);
      edgesSvg.push(`<line class="st-edge ${edgeActive ? 'active' : ''}" x1="${p.x}" y1="${p.y}" x2="${node.x}" y2="${node.y}" />`);
    }
    // Mini-nodos romboidales (◇) de extensiones como en gameplay-skill-tree.webp
    const exts = Array.isArray(node.extensions) ? node.extensions.slice(0, 3) : [];
    const side = node.x <= 440 ? -1 : 1;
    exts.forEach((extName, i) => {
      const ex = node.x + side * 66;
      const ey = node.y + (i - (exts.length - 1) / 2) * 26;
      extSvg.push(`<line class="st-ext-edge" x1="${node.x + side * 24}" y1="${node.y}" x2="${ex - side * 8}" y2="${ey}" />`);
      extSvg.push(`<polygon class="st-ext-diamond" points="${diamondPoints(ex, ey, 7)}"><title>${escapeHtml(extName)}</title></polygon>`);
    });
  }

  const nodesSvg = activeBranch.nodes
    .map((n) => {
      const isAct = activeSet.has(n.id);
      const isInsp = inspected?.id === n.id;
      const shortName = n.name.length > 22 ? `${n.name.slice(0, 20)}…` : n.name;
      return `
        <g class="st-node ${isAct ? 'active' : ''} ${isInsp ? 'inspected' : ''}" data-skill-node="${n.id}">
          <title>${escapeHtml(n.name)} (${n.cpCost} CP · Lv ${n.reqLevel})</title>
          ${isInsp ? `<polygon class="node-oct-ring" points="${octagonPoints(n.x, n.y, 33)}" />` : ''}
          <polygon class="node-oct" points="${octagonPoints(n.x, n.y, 26)}" />
          <text class="node-cp" x="${n.x}" y="${n.y + 4}">${isAct ? 'LEARNED' : `${n.cpCost} CP`}</text>
          <text class="node-label" x="${n.x}" y="${n.y + 44}">${escapeHtml(shortName)}</text>
        </g>
      `;
    })
    .join('');

  const { tx, ty, scale } = state.skillTree;

  const inspectorHtml = inspected
    ? (() => {
        const isLearned = activeSet.has(inspected.id);
        const prereqOk = inspected.requiresNodes.every((id) => activeSet.has(id));
        const statOk = !inspected.reqStat || calc.stats[inspected.reqStat.stat].total >= inspected.reqStat.min;
        return `
          <div class="panel-head">
            <div>
              <h2>${escapeHtml(inspected.name)}</h2>
              <div class="card-badges" style="margin-top:4px">
                ${(inspected.tags || []).map((tg) => `<span class="shrine-tag">${escapeHtml(tg)}</span>`).join('')}
                ${inspected.pendingConfirm ? '<span class="shrine-tag tag-pending">PENDIENTE</span>' : '<span class="shrine-tag tag-confirmed">CONFIRMADO</span>'}
              </div>
            </div>
          </div>

          <div class="inspector-section">
            <h4>What it does</h4>
            <p class="card-desc">${escapeHtml(inspected.desc)}</p>
          </div>

          <div class="inspector-section">
            <h4>What it needs</h4>
            <ul class="req-checklist">
              <li class="ok"><span>☑ Curse level ${inspected.reqLevel}</span><span>Plan</span></li>
              ${inspected.reqStat ? `<li class="${statOk ? 'ok' : 'missing'}"><span>${statOk ? '☑' : '☐'} ${inspected.reqStat.stat.toUpperCase()} ${inspected.reqStat.min}</span><span>tienes ${calc.stats[inspected.reqStat.stat].total}</span></li>` : ''}
              ${inspected.requiresNodes.map((pid) => {
                const pn = byNode.get(pid);
                const ok = activeSet.has(pid);
                return `<li class="${ok ? 'ok' : 'missing'}"><span>${ok ? '☑' : '☐'} ${escapeHtml(pn ? pn.name : pid)}</span><span>${ok ? 'learned' : 'locked'}</span></li>`;
              }).join('')}
              <li class="ok"><span>☑ ${inspected.cpCost} Curse Points</span><span>${isLearned ? 'spent' : 'cost'}</span></li>
            </ul>
          </div>

          ${(inspected.extensions && inspected.extensions.length) ? `
            <div class="inspector-section">
              <h4>Extensions</h4>
              <ul class="ext-list">${inspected.extensions.map((ex) => `<li>${escapeHtml(ex)}</li>`).join('')}</ul>
            </div>
          ` : ''}

          <button type="button" class="shrine-btn ${isLearned ? 'shrine-btn-danger' : 'shrine-btn-olive'} shrine-btn-lg" data-toggle-node="${inspected.id}">
            ${isLearned ? `Unlearn (${inspected.cpCost} CP)` : `Learn ${inspected.cpCost} CP`}
          </button>
          ${!prereqOk && !isLearned ? '<p class="card-desc" style="margin-top:6px;color:var(--gold)">Al pulsar Learn se activarán también sus nodos previos.</p>' : ''}
        `;
      })()
    : `
      <div class="panel-head"><h2>Skill Inspector</h2><span class="panel-sub">VACÍO</span></div>
      <p class="card-desc">No hay nodos en esta rama todavía. Ve a <strong>Creator</strong> y elige una Técnica Maldita o un Path de Heavenly Restriction para cargar su árbol real.</p>
      <button type="button" class="shrine-btn shrine-btn-olive shrine-btn-lg" style="margin-top:10px" data-view-jump="creator">Ir al Creator</button>
    `;

  els.viewRoot.innerHTML = `
    <div class="skilltree-grid">
      <section class="shrine-panel">
        <div class="st-branch-bar">
          <div class="st-branch-tabs">
            <button type="button" class="shrine-btn ${state.skillTree.branch === 'main' ? 'shrine-btn-olive' : ''}" data-st-branch="main">${escapeHtml(tree.main.title)}</button>
            <button type="button" class="shrine-btn ${state.skillTree.branch === 'strength' ? 'shrine-btn-olive' : ''}" data-st-branch="strength">Strength / Martial Arts</button>
            <button type="button" class="shrine-btn ${state.skillTree.branch === 'defense' ? 'shrine-btn-olive' : ''}" data-st-branch="defense">Defense / Guard Styles</button>
          </div>
          <div style="display:flex;gap:4px;align-items:center">
            <span class="shrine-tag tag-gold">${calc.skillTreeSummary.nodeCount} Nodos · ${calc.skillTreeSummary.cursePointsSpent} CP</span>
            <button type="button" class="shrine-btn" id="btnStZoomOut" title="Alejar">−</button>
            <button type="button" class="shrine-btn" id="btnStZoomReset" title="Centrar">100%</button>
            <button type="button" class="shrine-btn" id="btnStZoomIn" title="Acercar">+</button>
          </div>
        </div>

        <div class="st-viewport" id="skillTreeViewport">
          ${activeBranch.nodes.length
            ? `<svg class="st-svg" viewBox="0 0 ${tree.width} ${tree.height}" preserveAspectRatio="xMidYMid meet">
                 <g id="skillTreeGroup" transform="translate(${tx}, ${ty}) scale(${scale})">
                   ${edgesSvg.join('')}
                   ${extSvg.join('')}
                   ${nodesSvg}
                 </g>
               </svg>`
            : `<div class="st-empty-msg">
                 <strong>${escapeHtml(activeBranch.emptyReason || 'Rama sin nodos')}</strong>
                 <button type="button" class="shrine-btn shrine-btn-olive" data-view-jump="creator">Elegir Técnica o Heavenly Restriction</button>
               </div>`}
        </div>

        <div class="st-bottom-bar">
          <button type="button" class="shrine-btn shrine-btn-danger" id="btnRespecAll">Respec all</button>
          <span class="panel-sub">Arrastra para mover · Rueda/botones para zoom · Toca nodo para aprender</span>
        </div>
      </section>

      <aside class="shrine-panel">
        ${inspectorHtml}
      </aside>
    </div>
  `;

  attachSkillTreePanZoom();
}

function attachSkillTreePanZoom() {
  const viewport = document.getElementById('skillTreeViewport');
  const group = document.getElementById('skillTreeGroup');
  if (!viewport || !group) return;

  const applyTransform = () => {
    const { tx, ty, scale } = state.skillTree;
    group.setAttribute('transform', `translate(${tx}, ${ty}) scale(${scale})`);
  };

  let dragging = false;
  let moved = false;
  let sx = 0;
  let sy = 0;
  let ox = 0;
  let oy = 0;

  viewport.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.st-node')) return;
    dragging = true;
    moved = false;
    sx = e.clientX;
    sy = e.clientY;
    ox = state.skillTree.tx;
    oy = state.skillTree.ty;
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
    state.skillTree.tx = ox + dx;
    state.skillTree.ty = oy + dy;
    applyTransform();
  });

  viewport.addEventListener('pointerup', () => {
    dragging = false;
  });

  viewport.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const d = e.deltaY < 0 ? 0.12 : -0.12;
      state.skillTree.scale = Math.max(0.55, Math.min(2.2, Number((state.skillTree.scale + d).toFixed(2))));
      applyTransform();
    },
    { passive: false }
  );

  viewport.querySelectorAll('.st-node').forEach((nodeEl) => {
    nodeEl.addEventListener('click', (e) => {
      if (moved) return;
      e.stopPropagation();
      toggleSkillNode(nodeEl.dataset.skillNode);
    });
    nodeEl.addEventListener('mouseenter', () => {
      const id = nodeEl.dataset.skillNode;
      if (state.skillTree.inspectedNodeId !== id) {
        state.skillTree.inspectedNodeId = id;
        renderSkillTreeView(calculateBuild(state.build));
      }
    });
  });

  document.getElementById('btnStZoomIn')?.addEventListener('click', () => {
    state.skillTree.scale = Math.min(2.2, Number((state.skillTree.scale + 0.18).toFixed(2)));
    applyTransform();
  });
  document.getElementById('btnStZoomOut')?.addEventListener('click', () => {
    state.skillTree.scale = Math.max(0.55, Number((state.skillTree.scale - 0.18).toFixed(2)));
    applyTransform();
  });
  document.getElementById('btnStZoomReset')?.addEventListener('click', () => {
    state.skillTree.scale = 1;
    state.skillTree.tx = 0;
    state.skillTree.ty = 0;
    applyTransform();
  });
  document.getElementById('btnRespecAll')?.addEventListener('click', () => {
    state.build.skillNodes = [];
    renderAll();
    showToast('Respec all completado: 0 nodos activos');
  });
}

/* =========================================================
   VISTA 4: STATISTICS, COMPARADOR Y CÓMO SE CALCULA
   ========================================================= */
function renderStatisticsView(calc, diff, compRef) {
  const { vitals, damage, stats, breakdown, vowsSummary, skillTreeSummary } = calc;

  const statRowsHtml = GAME_DATA.stats
    .map((st) => {
      const s = stats[st.id];
      const modTotal = s.clanMod + s.pathMod + s.gearMod;
      const modStr = modTotal === 0 ? '±0' : `${modTotal > 0 ? '+' : ''}${modTotal}`;
      return `
        <div class="stat-row">
          <div class="stat-row-top">
            <span class="stat-label-wrap">${escapeHtml(s.label)} ${diff ? formatDelta(diff.stats[st.id]) : ''}</span>
            <span class="stat-numbers">
              <input type="number" class="stat-input-num" data-stat-input="${s.id}" min="${s.minBase}" max="${s.cap}" value="${s.allocated}">
              <strong>${s.total}</strong><span style="color:var(--text-dim)">/${s.cap}</span>
            </span>
          </div>
          <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${s.pctOfCap}%"></div></div>
          <div class="stat-row-sub">
            <span>Base: ${s.allocated} · Clan/Path/Gear: ${modStr}</span>
            <span>${s.pctOfCap}%</span>
          </div>
        </div>
      `;
    })
    .join('');

  const savedHtml = state.savedBuilds.length
    ? state.savedBuilds
        .map((entry) => {
          const isCmp = state.compareId === entry.id;
          const c = calculateBuild(entry.build);
          return `
            <div class="saved-item ${isCmp ? 'comparing' : ''}">
              <div>
                <div class="saved-name">${escapeHtml(entry.name)}</div>
                <div class="saved-meta">${escapeHtml(c.entities.clan?.name || 'NONE')} · ${escapeHtml(c.entities.technique?.name || 'NONE')} · ${c.skillTreeSummary.cursePointsSpent} CP · ${c.vowsSummary.activeCount} Vows</div>
              </div>
              <div class="saved-btns">
                <button type="button" class="shrine-btn" data-load-saved="${entry.id}">Cargar</button>
                <button type="button" class="shrine-btn ${isCmp ? 'shrine-btn-olive' : ''}" data-compare-saved="${entry.id}">${isCmp ? 'VS ON' : 'Comparar'}</button>
                <button type="button" class="shrine-btn shrine-btn-danger" data-delete-saved="${entry.id}">×</button>
              </div>
            </div>
          `;
        })
        .join('')
    : '<p class="card-desc">Guarda builds con el botón "Guardar" arriba para activar el comparador (+ / -).</p>';

  const renderSteps = (steps) =>
    steps
      .map(
        (st) => `
          <div class="breakdown-step">
            <div class="breakdown-top">
              <span>${st.step}. ${escapeHtml(st.label)} <span class="shrine-tag ${st.confirmed ? 'tag-confirmed' : 'tag-pending'}">${st.confirmed ? 'OK' : 'PEND'}</span></span>
              <span style="font-family:var(--font-mono);color:var(--gold)">${escapeHtml(st.value)}</span>
            </div>
            <div class="breakdown-formula">${escapeHtml(st.formula)}</div>
          </div>
        `
      )
      .join('');

  const t = state.build.toggles;
  const f = state.build.formula;

  els.viewRoot.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label"><span>Daño Físico / Arma</span>${diff ? formatDelta(diff.physicalAvg) : ''}</div>
        <div class="kpi-value">${damage.physicalAvg.toFixed(1)}</div>
        <div class="kpi-sub">Normal: ${damage.physicalNormal.toFixed(1)} · BF: ${damage.blackFlashAllowed ? damage.physicalBlackFlash.toFixed(1) : 'N/A'}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label"><span>Daño Técnica</span>${diff ? formatDelta(diff.techniqueAvg) : ''}</div>
        <div class="kpi-value">${damage.hasTech ? damage.techniqueAvg.toFixed(1) : '0.0'}</div>
        <div class="kpi-sub">${damage.hasTech ? `Normal: ${damage.techniqueNormal.toFixed(1)} · BF: ${damage.blackFlashAllowed ? damage.techniqueBlackFlash.toFixed(1) : 'N/A'}` : 'Sin Técnica equipada'}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label"><span>HP Máx / EHP</span>${diff ? formatDelta(diff.effectiveHp) : ''}</div>
        <div class="kpi-value">${vitals.maxHp} <span style="font-size:0.78rem;color:var(--text-muted)">(${vitals.effectiveHp})</span></div>
        <div class="kpi-sub">DR est.: ${vitals.totalDrPct}%${vitals.vowHpPenalty > 0 ? ` · Vow -${Math.round(vitals.vowHpPenalty * 100)}% HP` : ''}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label"><span>CE Index · Tree CP</span>${diff ? formatDelta(diff.cursedEnergyIndex) : ''}</div>
        <div class="kpi-value">${vitals.cursedEnergyIndex} <span style="font-size:0.78rem;color:var(--gold)">(${skillTreeSummary.cursePointsSpent} CP)</span></div>
        <div class="kpi-sub">${vitals.ceCostReduction > 0 ? `Six Eyes -${Math.round(vitals.ceCostReduction * 100)}% CE` : 'Coste CE estándar'}${skillTreeSummary.hasRct ? ' · RCT ✓' : ''}</div>
      </div>
    </div>

    <div class="stats-layout">
      <section class="shrine-panel">
        <div class="panel-head">
          <h2>Statistics</h2>
          <button type="button" class="btn-link" id="btnMaxStats">Max al Grado</button>
        </div>
        <div class="stat-bars-list">${statRowsHtml}</div>

        <div class="panel-head" style="margin-top:16px">
          <h2>Builds Guardadas &amp; Comparador</h2>
          <span class="panel-sub">${compRef ? `VS: ${escapeHtml(compRef.name)}` : 'SIN COMPARAR'}</span>
        </div>
        <div class="saved-list">${savedHtml}</div>
      </section>

      <aside class="shrine-panel">
        <div class="panel-head">
          <h2>Cómo se calcula</h2>
          <span class="panel-sub">AUDITORÍA</span>
        </div>

        <div class="val-box" style="border-color:var(--line-base);background:var(--bg-slot);margin-bottom:8px">
          <strong>Vows (${vowsSummary.activeCount}):</strong> CT +${vowsSummary.ctDmgPct}% · Físico +${vowsSummary.physDmgPct}% · DR +${vowsSummary.drPct}% · CE +${vowsSummary.ceBonusPct}% · BF ${vowsSummary.bfFreq.toFixed(1)}x
          ${vowsSummary.penalties.length ? `<div style="color:#f3b2b2;margin-top:2px">Penalizaciones: ${escapeHtml(vowsSummary.penalties.join(' | '))}</div>` : ''}
        </div>

        <div class="audit-toggles">
          <label class="toggle-chip"><input type="checkbox" data-combat-toggle="conditionalBuffs" ${t.conditionalBuffs ? 'checked' : ''}> Buffs condicionales</label>
          <label class="toggle-chip"><input type="checkbox" data-combat-toggle="infinityActive" ${t.infinityActive ? 'checked' : ''}> Infinity (-33%)</label>
          <label class="toggle-chip"><input type="checkbox" data-combat-toggle="daylightActive" ${t.daylightActive ? 'checked' : ''}> Luz solar</label>
          <label class="toggle-chip"><input type="checkbox" data-combat-toggle="vsSorcerer" ${t.vsSorcerer ? 'checked' : ''}> Vs Hechicero</label>
          <label class="toggle-chip"><input type="checkbox" data-combat-toggle="vsLowHpPlayer" ${t.vsLowHpPlayer ? 'checked' : ''}> PvP &lt;40% HP</label>
        </div>

        <h4 style="margin:6px 0 4px;font-size:0.66rem;letter-spacing:0.1em;text-transform:uppercase;color:var(--gold)">Daño Físico / Arma</h4>
        <div class="breakdown-list">${renderSteps(breakdown.physical)}</div>

        <h4 style="margin:8px 0 4px;font-size:0.66rem;letter-spacing:0.1em;text-transform:uppercase;color:var(--gold)">Daño de Técnica Maldita</h4>
        <div class="breakdown-list">${renderSteps(breakdown.technique)}</div>

        <details style="border-top:1px solid var(--line-dim);padding-top:8px">
          <summary style="cursor:pointer;font-size:0.74rem;font-weight:700;color:var(--gold)">Ajustar constantes pendientes de confirmar</summary>
          <div class="formula-grid">
            <label class="formula-field"><span>Daño base Técnica</span><input type="number" data-formula-key="baseTechniqueMoveDmg" min="1" max="500" step="1" value="${f.baseTechniqueMoveDmg}"></label>
            <label class="formula-field"><span>Fallback Arma</span><input type="number" data-formula-key="baseWeaponDmgFallback" min="1" max="500" step="1" value="${f.baseWeaponDmgFallback}"></label>
            <label class="formula-field"><span>Escalado OUT (%/pt)</span><input type="number" data-formula-key="outputScalingPerPoint" min="0" max="0.05" step="0.001" value="${f.outputScalingPerPoint}"></label>
            <label class="formula-field"><span>Escalado STR (%/pt)</span><input type="number" data-formula-key="strengthScalingPerPoint" min="0" max="0.05" step="0.001" value="${f.strengthScalingPerPoint}"></label>
            <label class="formula-field"><span>DEF objetivo</span><input type="number" data-formula-key="targetDefense" min="0" max="450" step="10" value="${f.targetDefense}"></label>
            <label class="formula-field"><span>Constante DEF (K)</span><input type="number" data-formula-key="defenseMitigationK" min="50" max="1000" step="10" value="${f.defenseMitigationK}"></label>
            <label class="formula-field"><span>Mult. Black Flash</span><input type="number" data-formula-key="blackFlashMultiplier" min="1" max="4" step="0.1" value="${f.blackFlashMultiplier}"></label>
            <label class="formula-field"><span>Apilamiento</span><select data-formula-key="stackingMode"><option value="additive" ${f.stackingMode === 'additive' ? 'selected' : ''}>Aditivo (1+Σ%)</option><option value="multiplicative" ${f.stackingMode === 'multiplicative' ? 'selected' : ''}>Multiplicativo</option></select></label>
          </div>
        </details>
      </aside>
    </div>
  `;
}

/* =========================================================
   VISTA 5: VOWS (GIVE UP / ASK FOR) + ESTADOS
   ========================================================= */
function renderVowsView(calc) {
  const vs = calc.vowsSummary;
  const v = state.build.vows;

  const cardsHtml = GAME_DATA.bindingVows.catalog
    .map((vw) => {
      const sel = state.build.equippedVows.includes(vw.id);
      return `
        <article class="vow-card ${sel ? 'selected' : ''}" data-toggle-vow="${vw.id}">
          <div class="card-head">
            ${iconTag('assets/icons/vow.svg', vw.name)}
            <div>
              <h3 class="card-title">${escapeHtml(vw.name)}</h3>
              <div class="card-badges">
                <span class="shrine-tag tag-gold">${vw.linksEarned} LINKS</span>
                <span class="shrine-tag">${escapeHtml(vw.trigger)}</span>
                ${vw.pendingLinks ? '<span class="shrine-tag tag-pending">LINKS PEND</span>' : '<span class="shrine-tag tag-confirmed">CONFIRMADO</span>'}
              </div>
            </div>
          </div>
          <div class="vow-split">
            <div class="vow-half give"><span class="vow-half-kicker">Give Up</span>${escapeHtml(vw.giveUp)}</div>
            <div class="vow-half ask"><span class="vow-half-kicker">Ask For</span>${escapeHtml(vw.askFor)}</div>
          </div>
          <div class="vow-penalty"><strong>Penalización:</strong> ${escapeHtml(vw.penaltyText)}</div>
        </article>
      `;
    })
    .join('');

  const statusesHtml = GAME_DATA.statusEffects
    .map((st) => {
      const act = state.build.activeStatuses.includes(st.id);
      return `
        <article class="shrine-card ${act ? 'selected' : ''}" data-toggle-status="${st.id}">
          <div class="card-head">
            ${iconTag('assets/icons/vow.svg', st.name)}
            <div>
              <h3 class="card-title">${escapeHtml(st.name)}</h3>
              <div class="card-badges"><span class="shrine-tag">${st.type.toUpperCase()}</span><span class="shrine-tag tag-confirmed">TRELLO</span></div>
            </div>
          </div>
          <p class="card-desc">${escapeHtml(st.desc)}</p>
        </article>
      `;
    })
    .join('');

  els.viewRoot.innerHTML = `
    <section class="shrine-panel">
      <div class="panel-head">
        <h2>Binding Vows</h2>
        <span class="panel-sub">MAX 12 LINKS / VOW · CT CAP +75% · DR CAP +40% · BF MAX 2.0X</span>
      </div>

      <div class="vows-summary-bar">
        <span><strong>${vs.activeCount} activos</strong> · Total Links: ${vs.totalLinks} · CT +${vs.ctDmgPct}% · Físico +${vs.physDmgPct}% · DR +${vs.drPct}% · CE +${vs.ceBonusPct}% · BF ${vs.bfFreq.toFixed(1)}x</span>
        ${vs.penalties.length ? `<span class="shrine-tag tag-danger">${escapeHtml(vs.penalties.join(' · '))}</span>` : '<span class="shrine-tag tag-confirmed">Sin penalizaciones numéricas</span>'}
      </div>

      <div class="vows-grid">${cardsHtml}</div>

      <details class="shrine-panel" style="margin-bottom:14px">
        <summary style="cursor:pointer;font-size:0.78rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase">Ajuste manual adicional de Vows (Sliders)</summary>
        <div style="margin-top:10px">
          <div class="vow-slider-row"><label>Extra Daño CT (tope global +75%)</label><strong>+${v.ctDmg}%</strong><input type="range" data-vow-field="ctDmg" min="0" max="75" step="5" value="${v.ctDmg}"></div>
          <div class="vow-slider-row"><label>Extra Daño Físico</label><strong>+${v.physDmg}%</strong><input type="range" data-vow-field="physDmg" min="0" max="75" step="5" value="${v.physDmg}"></div>
          <div class="vow-slider-row"><label>Extra DR (tope global +40%)</label><strong>+${v.dr}%</strong><input type="range" data-vow-field="dr" min="0" max="40" step="5" value="${v.dr}"></div>
          <div class="vow-slider-row"><label>Extra CE</label><strong>+${v.ceBonus}%</strong><input type="range" data-vow-field="ceBonus" min="0" max="90" step="5" value="${v.ceBonus}"></div>
          <div class="vow-slider-row"><label>Frecuencia Black Flash (tope 2.0x)</label><strong>${Number(v.bfFreq).toFixed(1)}x</strong><input type="range" data-vow-field="bfFreq" min="1" max="2" step="0.1" value="${v.bfFreq}"></div>
        </div>
      </details>

      <div class="panel-head"><h2>Status Effects</h2><span class="panel-sub">TRELLO OFICIAL</span></div>
      <div class="status-grid">${statusesHtml}</div>
    </section>
  `;
}

/* =========================================================
   ACCIONES Y EVENTOS
   ========================================================= */
function equipItem(type, id) {
  if (type === 'clan') {
    state.build.clanId = state.build.clanId === id ? null : id;
  } else if (type === 'path') {
    state.build.pathId = state.build.pathId === id ? null : id;
    const p = GAME_DATA.paths.find((x) => x.id === id);
    if (p && !p.allowsTechnique) state.build.techniqueId = null;
    pruneInvalidSkillNodes();
  } else if (type === 'technique') {
    state.build.techniqueId = state.build.techniqueId === id ? null : id;
    pruneInvalidSkillNodes();
  } else if (type === 'special') {
    state.build.specialId = state.build.specialId === id ? null : id;
    const sp = GAME_DATA.specials.find((x) => x.id === id);
    if (sp && sp.locksClan && state.build.specialId === id) state.build.clanId = sp.locksClan;
  } else if (type === 'weapon') {
    const existing = state.build.weapons.indexOf(id);
    if (existing >= 0 && !state.activeSlotTarget) {
      state.build.weapons[existing] = null;
    } else {
      const idx = state.activeSlotTarget?.type === 'weapon'
        ? state.activeSlotTarget.index
        : (state.build.weapons[0] ? (state.build.weapons[1] ? 0 : 1) : 0);
      state.build.weapons[idx] = id;
      state.activeSlotTarget = null;
    }
  } else if (type === 'accessory') {
    const existing = state.build.accessories.indexOf(id);
    if (existing >= 0 && !state.activeSlotTarget) {
      state.build.accessories[existing] = null;
    } else {
      const idx = state.activeSlotTarget?.type === 'accessory'
        ? state.activeSlotTarget.index
        : (() => {
            const empty = state.build.accessories.findIndex((x) => !x);
            return empty >= 0 ? empty : 0;
          })();
      state.build.accessories[idx] = id;
      state.activeSlotTarget = null;
    }
  } else if (type === 'clothing') {
    state.build.clothingId = state.build.clothingId === id ? null : id;
    state.activeSlotTarget = null;
  }
  renderAll();
}

function toggleArray(arr, id) {
  const idx = arr.indexOf(id);
  if (idx >= 0) arr.splice(idx, 1);
  else arr.push(id);
}

function performFullBuildReset() {
  state.build = createEmptyBuild();
  state.activeSlotTarget = null;
  state.skillTree.inspectedNodeId = null;
  state.skillTree.branch = 'main';
  saveCurrentBuild(state.build);
  if (window.location.hash) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  renderAll();
  showToast('Build reiniciada por completo (todo vacío y stats en 0)');
}

function bindEvents() {
  els.mainViewTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.shrine-tab');
    if (!btn) return;
    state.activeView = btn.dataset.view;
    renderAll();
  });

  els.buildNameInput.addEventListener('input', (e) => {
    state.build.name = e.target.value;
    saveCurrentBuild(state.build);
  });

  els.selectGrade.addEventListener('change', (e) => {
    state.build.gradeId = e.target.value;
    renderAll();
  });

  document.getElementById('btnResetBuild').addEventListener('click', () => {
    if (typeof els.resetConfirmDialog.showModal === 'function') {
      els.resetConfirmDialog.showModal();
    } else if (window.confirm('¿Reiniciar toda la build (todo vacío y stats en 0)?')) {
      performFullBuildReset();
    }
  });
  document.getElementById('btnCancelReset').addEventListener('click', () => els.resetConfirmDialog.close());
  document.getElementById('btnConfirmReset').addEventListener('click', () => {
    els.resetConfirmDialog.close();
    performFullBuildReset();
  });
  els.resetConfirmDialog.addEventListener('click', (e) => {
    if (e.target === els.resetConfirmDialog) els.resetConfirmDialog.close();
  });

  document.getElementById('btnSaveBuild').addEventListener('click', () => {
    const entry = saveNamedBuild(state.build.name || 'Build sin nombre', state.build);
    state.savedBuilds = loadSavedBuilds();
    renderAll();
    showToast(`Build "${entry.name}" guardada`);
  });

  document.getElementById('btnShareUrl').addEventListener('click', async () => {
    const hash = encodeBuildToHash(state.build);
    const fullUrl = `${window.location.origin}${window.location.pathname}${hash}`;
    window.history.replaceState(null, '', hash);
    try {
      await navigator.clipboard.writeText(fullUrl);
      showToast('Enlace #build= copiado al portapapeles');
    } catch {
      showToast('Enlace #build= actualizado en la barra de direcciones');
    }
  });

  document.getElementById('btnExportJson').addEventListener('click', () => {
    exportBuildAsJSON(state.build);
    showToast('Build exportada en JSON');
  });

  document.getElementById('inputImportJson').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      state.build = parseImportedJSON(await file.text());
      pruneInvalidSkillNodes();
      renderAll();
      showToast(`Build "${state.build.name || 'Importada'}" cargada`);
    } catch (err) {
      showToast(`Error JSON: ${err.message}`);
    } finally {
      e.target.value = '';
    }
  });

  document.addEventListener('click', (e) => {
    const jump = e.target.closest('[data-view-jump]');
    if (jump) {
      state.activeView = jump.dataset.viewJump;
      renderAll();
      return;
    }
    const stepBtn = e.target.closest('[data-creator-step]');
    if (stepBtn) {
      state.creatorStep = stepBtn.dataset.creatorStep;
      renderCreatorView(calculateBuild(state.build));
      return;
    }
    const lifeEl = e.target.closest('[data-pick-life]');
    if (lifeEl) {
      state.build.lifeMode = lifeEl.dataset.pickLife;
      renderAll();
      return;
    }
    const pickEl = e.target.closest('[data-pick]');
    if (pickEl) {
      const [type, id] = pickEl.dataset.pick.split(':');
      equipItem(type, id);
      return;
    }
    const perkEl = e.target.closest('[data-toggle-perk]');
    if (perkEl) {
      toggleArray(state.build.perks, perkEl.dataset.togglePerk);
      renderAll();
      return;
    }
    const flawEl = e.target.closest('[data-toggle-flaw]');
    if (flawEl) {
      toggleArray(state.build.flaws, flawEl.dataset.toggleFlaw);
      renderAll();
      return;
    }
    const invTab = e.target.closest('[data-inv-tab]');
    if (invTab) {
      state.invTab = invTab.dataset.invTab;
      renderInventoryView(calculateBuild(state.build));
      return;
    }
    const clearBtn = e.target.closest('[data-clear-slot]');
    if (clearBtn) {
      e.stopPropagation();
      const [type, idxStr] = clearBtn.dataset.clearSlot.split(':');
      const idx = Number(idxStr);
      if (type === 'weapon') state.build.weapons[idx] = null;
      if (type === 'accessory') state.build.accessories[idx] = null;
      if (type === 'clothing') state.build.clothingId = null;
      renderAll();
      return;
    }
    const slotTarget = e.target.closest('[data-slot-target]');
    if (slotTarget) {
      const [type, idxStr] = slotTarget.dataset.slotTarget.split(':');
      state.activeSlotTarget = { type, index: Number(idxStr) };
      state.invTab = type === 'weapon' ? 'weapons' : type === 'accessory' ? 'accessories' : 'clothing';
      renderInventoryView(calculateBuild(state.build));
      return;
    }
    if (e.target.id === 'btnCancelSlotTarget') {
      state.activeSlotTarget = null;
      renderInventoryView(calculateBuild(state.build));
      return;
    }
    const inspectEl = e.target.closest('[data-inspect-item]');
    if (inspectEl) {
      const [type, id] = inspectEl.dataset.inspectItem.split(':');
      state.invInspected = { type, id };
      renderInventoryView(calculateBuild(state.build));
      return;
    }
    const eqBtn = e.target.closest('[data-equip-inspected]');
    if (eqBtn) {
      const [type, id] = eqBtn.dataset.equipInspected.split(':');
      equipItem(type, id);
      return;
    }
    const stBranch = e.target.closest('[data-st-branch]');
    if (stBranch) {
      state.skillTree.branch = stBranch.dataset.stBranch;
      state.skillTree.inspectedNodeId = null;
      state.skillTree.tx = 0;
      state.skillTree.ty = 0;
      state.skillTree.scale = 1;
      renderSkillTreeView(calculateBuild(state.build));
      return;
    }
    const toggleNodeBtn = e.target.closest('[data-toggle-node]');
    if (toggleNodeBtn) {
      toggleSkillNode(toggleNodeBtn.dataset.toggleNode);
      return;
    }
    const vowEl = e.target.closest('[data-toggle-vow]');
    if (vowEl) {
      toggleArray(state.build.equippedVows, vowEl.dataset.toggleVow);
      renderAll();
      return;
    }
    const statusEl = e.target.closest('[data-toggle-status]');
    if (statusEl) {
      toggleArray(state.build.activeStatuses, statusEl.dataset.toggleStatus);
      renderAll();
      return;
    }
    if (e.target.id === 'btnMaxStats') {
      const calc = calculateBuild(state.build);
      for (const st of GAME_DATA.stats) state.build.allocatedStats[st.id] = calc.stats[st.id].cap;
      renderAll();
      showToast('Stats ajustados al tope del Grado/Path actual');
      return;
    }
    const loadSaved = e.target.closest('[data-load-saved]');
    if (loadSaved) {
      const entry = state.savedBuilds.find((b) => b.id === loadSaved.dataset.loadSaved);
      if (entry) {
        state.build = JSON.parse(JSON.stringify(entry.build));
        pruneInvalidSkillNodes();
        renderAll();
        showToast(`Build "${entry.name}" cargada`);
      }
      return;
    }
    const cmpSaved = e.target.closest('[data-compare-saved]');
    if (cmpSaved) {
      const id = cmpSaved.dataset.compareSaved;
      state.compareId = state.compareId === id ? null : id;
      renderAll();
      return;
    }
    const delSaved = e.target.closest('[data-delete-saved]');
    if (delSaved) {
      const id = delSaved.dataset.deleteSaved;
      state.savedBuilds = deleteSavedBuild(id);
      if (state.compareId === id) state.compareId = null;
      renderAll();
      showToast('Build eliminada');
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'invSearchInput') {
      state.invSearch = e.target.value;
      renderInventoryView(calculateBuild(state.build));
      return;
    }
    if (e.target.id === 'rangeSukunaFingers') {
      state.build.sukunaFingers = Number(e.target.value);
      renderAll();
      return;
    }
    const statKey = e.target.dataset?.statInput;
    if (statKey) {
      state.build.allocatedStats[statKey] = Number(e.target.value || 0);
      renderAll();
      return;
    }
    const vowField = e.target.dataset?.vowField;
    if (vowField) {
      state.build.vows[vowField] = Number(e.target.value || 0);
      renderAll();
      return;
    }
    const fKey = e.target.dataset?.formulaKey;
    if (fKey && e.target.tagName === 'INPUT') {
      state.build.formula[fKey] = Number(e.target.value || 0);
      renderAll();
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'toggleVanity') {
      state.build.vanityMode = e.target.checked;
      renderAll();
      return;
    }
    if (e.target.id === 'invRaritySelect') {
      state.invRarity = e.target.value;
      renderInventoryView(calculateBuild(state.build));
      return;
    }
    const tKey = e.target.dataset?.combatToggle;
    if (tKey) {
      state.build.toggles[tKey] = e.target.checked;
      renderAll();
      return;
    }
    const fKey = e.target.dataset?.formulaKey;
    if (fKey && e.target.tagName === 'SELECT') {
      state.build.formula[fKey] = e.target.value;
      renderAll();
    }
  });

  window.addEventListener('hashchange', () => {
    const fromHash = decodeBuildFromHash(window.location.hash);
    if (fromHash) {
      state.build = fromHash;
      pruneInvalidSkillNodes();
      renderAll();
      showToast('Build cargada desde enlace compartido');
    }
  });
}

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    els.swStatus.textContent = 'Sin soporte SW';
    return;
  }
  try {
    await navigator.serviceWorker.register('./sw.js');
    els.swStatus.textContent = 'PWA Offline lista (v3)';
  } catch {
    els.swStatus.textContent = 'Modo local';
  }
}

function bootstrap() {
  els.selectGrade.innerHTML = GAME_DATA.grades
    .map((g) => `<option value="${g.id}">${escapeHtml(g.name)} (Cap ${g.statCap} · ${g.baseHp} HP)</option>`)
    .join('');

  state.savedBuilds = loadSavedBuilds();
  const fromHash = decodeBuildFromHash(window.location.hash);
  state.build = fromHash || loadCurrentBuild();
  pruneInvalidSkillNodes();
  bindEvents();
  renderAll();
  registerServiceWorker();
}

bootstrap();
