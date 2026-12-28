import { GAME_DATA } from '../data/gameData.js';
import { composeSkillTree, travelLocations } from '../data/skillTree.js';
import { calculateBuild, compareBuilds, createDefaultBuild, createEmptyBuild, normalizeCurseLevel } from './calculator.js';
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

const BUILD_TABS = [
  { id: 'clan', label: 'Clan', next: 'path', nextLabel: 'Go to Path' },
  { id: 'path', label: 'Path', next: 'technique', nextLabel: 'Go to Technique' },
  { id: 'technique', label: 'Technique', next: 'perks', nextLabel: 'Go to Perks' },
  { id: 'perks', label: 'Perks', next: 'flaws', nextLabel: 'Go to Flaws' },
  { id: 'flaws', label: 'Flaws', next: null, nextLabel: 'Open Skill Tree' }
];

const state = {
  build: createDefaultBuild(),
  activeView: 'creator', // creator | inventory | skilltree | statistics | vows
  creatorTab: 'clan',
  activePresetId: 'gojo',
  invTab: 'all',
  invSearch: '',
  invRarity: 'all',
  invInspected: { type: 'weapon', id: 'kamutoke' },
  activeSlotTarget: null,
  compareId: null,
  savedBuilds: [],
  skillTree: {
    inspectedNodeId: 'technique_anchor',
    scale: 0.44,
    tx: 670,
    ty: -60
  }
};

const els = {
  mainViewTabs: document.getElementById('mainViewTabs'),
  mobileDock: document.getElementById('mobileDock'),
  budgetHeader: document.getElementById('budgetHeader'),
  budgetCounter: document.getElementById('budgetCounter'),
  budgetOf: document.getElementById('budgetOf'),
  budgetSegments: document.getElementById('budgetSegments'),
  budgetStatus: document.getElementById('budgetStatus'),
  quickFixes: document.getElementById('quickFixes'),
  headerCpSpent: document.getElementById('headerCpSpent'),
  headerVowCount: document.getElementById('headerVowCount'),
  presetChips: document.getElementById('presetChips'),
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
  return `<span class="delta-badge ${val > 0 ? 'pos' : 'neg'}">${val > 0 ? '+' : ''}${val}${suffix}</span>`;
}

function statLineHtml(statsObj) {
  if (!statsObj || !Object.keys(statsObj).length) return '';
  return `<div class="opt-stats">${Object.entries(statsObj)
    .map(([k, v]) => `<span class="${v > 0 ? 'stat-pos' : 'stat-neg'}">${v > 0 ? '+' : '−'}${Math.abs(v)} ${k.charAt(0).toUpperCase() + k.slice(1)}</span>`)
    .join('')}</div>`;
}

function octagonPoints(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 8; i += 1) {
    const angle = Math.PI / 8 + (i * Math.PI) / 4;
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
  const validNodeIds = new Set(calc.skillTree.nodes.map((n) => n.id));
  const beforeNodes = state.build.skillNodes.length;
  const beforeDiamonds = state.build.skillDiamonds.length;

  state.build.skillNodes = state.build.skillNodes.filter((id) => validNodeIds.has(id));
  const activeNodeSet = new Set(state.build.skillNodes);

  // Eliminar nodos huérfanos en cascada
  let changed = true;
  while (changed) {
    changed = false;
    for (const id of [...activeNodeSet]) {
      const n = calc.skillTree.nodeMap.get(id);
      if (n && n.requiresNodes.length && !n.requiresNodes.some((p) => activeNodeSet.has(p))) {
        activeNodeSet.delete(id);
        changed = true;
      }
    }
  }
  state.build.skillNodes = [...activeNodeSet];

  // Eliminar sub-nodos romboidales inválidos o cuyo padre ya no esté activo
  const validDiamondMap = new Map(calc.skillTree.diamonds.map((d) => [d.id, d]));
  state.build.skillDiamonds = state.build.skillDiamonds.filter((id) => {
    const d = validDiamondMap.get(id);
    return d && activeNodeSet.has(d.parentId);
  });

  if (state.skillTree.inspectedNodeId && !validNodeIds.has(state.skillTree.inspectedNodeId)) {
    state.skillTree.inspectedNodeId = calc.skillTree.isHR ? 'hr_predators_stride' : 'technique_anchor';
  }

  return {
    prunedNodes: beforeNodes - state.build.skillNodes.length,
    prunedDiamonds: beforeDiamonds - state.build.skillDiamonds.length
  };
}

function buildPlainTextSummary(calc) {
  const { entities, budget, skillTreeSummary, vowsSummary, stats, statBudget, damage } = calc;
  const lvText = statBudget.isLevelSet
    ? `Lv ${statBudget.level} (${statBudget.spent}/${statBudget.availablePoints} IP · ${
        statBudget.deficit > 0
          ? `Faltan ${statBudget.deficit}, +${statBudget.extraLevelsNeeded} lv -> Lv ${statBudget.requiredLevel}`
          : `Sobran ${statBudget.remaining}`
      })`
    : 'Sin nivel definido';
  const lines = [
    `CALAMITY Roblox Build: ${state.build.name || 'Sin nombre'}`,
    `Grade: ${entities.grade.name} (Cap ${entities.grade.statCap}) | ${lvText} | Life: ${state.build.lifeMode}`,
    `Creation Points: ${budget.spent.total} / ${budget.totalBudget} (${budget.remaining} left)`,
    `Clan: ${entities.clan?.name || 'None'}`,
    `Path: ${entities.path?.name || 'None'}`,
    `Technique: ${entities.technique?.name || 'None'}`,
    `Special: ${entities.special?.name || 'None'}`,
    `Perks: ${entities.selectedPerks.length ? entities.selectedPerks.map((p) => p.name).join(', ') : 'None'}`,
    `Flaws: ${entities.selectedFlaws.length ? entities.selectedFlaws.map((f) => f.name).join(', ') : 'None'}`,
    `Weapons: ${entities.equippedWeapons.filter(Boolean).map((w) => w.name).join(', ') || 'None'}`,
    `Skill Tree: ${skillTreeSummary.nodeCount} nodes (${skillTreeSummary.cursePointsSpent}${statBudget.isLevelSet ? `/${statBudget.cursePointsEarned}` : ''} CP)`,
    `Vows: ${vowsSummary.activeCount} active (CT +${vowsSummary.ctDmgPct}%, DR +${vowsSummary.drPct}%)`,
    `Stats Base (sum ${statBudget.rawSumCurrent}): ${GAME_DATA.stats.map((st) => `${st.short} ${stats[st.id].allocated}`).join(' | ')}`,
    `Stats Total (+bonos azul): ${GAME_DATA.stats.map((st) => `${st.short} ${stats[st.id].total}`).join(' | ')}`,
    `Est. Avg DMG -> Phys: ${damage.physicalAvg.toFixed(1)} | Tech: ${damage.techniqueAvg.toFixed(1)}`
  ];
  return lines.join('\n');
}

function renderAll() {
  saveCurrentBuild(state.build);
  const calc = calculateBuild(state.build);
  const compRef = getCompareCalculation();
  const diff = compRef ? compareBuilds(calc, compRef.calc) : null;

  renderHeaderAndStage(calc, compRef);

  if (state.activeView === 'creator') renderCreatorView(calc);
  else if (state.activeView === 'inventory') renderInventoryView(calc);
  else if (state.activeView === 'skilltree') renderSkillTreeView(calc);
  else if (state.activeView === 'statistics') renderStatisticsView(calc, diff, compRef);
  else if (state.activeView === 'vows') renderVowsView(calc);
  else if (state.activeView === 'travel') renderTravelView();
}

function renderHeaderAndStage(calc, compRef) {
  const { budget, skillTreeSummary, vowsSummary } = calc;

  // Nav desktop & dock móvil
  els.mainViewTabs.querySelectorAll('.nav-link').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === state.activeView);
  });
  els.mobileDock.querySelectorAll('.dock-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === state.activeView);
  });

  // Budget bar (.bar)
  els.budgetHeader.classList.toggle('over-budget', budget.isOverBudget);
  if (budget.isOverBudget) {
    els.budgetCounter.textContent = String(Math.abs(budget.remaining));
    els.budgetOf.textContent = `over ${budget.totalBudget}`;
    els.budgetStatus.textContent = `${Math.abs(budget.remaining)} point(s) over budget. Fix it:`;
  } else {
    els.budgetCounter.textContent = String(budget.remaining);
    els.budgetOf.textContent = `left of ${budget.totalBudget}`;
    els.budgetStatus.textContent = budget.remaining === 0
      ? 'Exact fit. Every point is spent.'
      : `${budget.spent.total} of ${budget.totalBudget} points spent.`;
  }

  const totalSegs = Math.max(20, Math.min(30, budget.totalBudget));
  els.budgetSegments.innerHTML = Array.from({ length: totalSegs }, (_, i) => {
    if (budget.isOverBudget) return '<span class="seg over"></span>';
    return `<span class="seg ${i < budget.spent.total ? 'spent' : ''}"></span>`;
  }).join('');

  // Quick-Fix chips cuando excede presupuesto
  if (budget.isOverBudget) {
    const fixes = [];
    const lastPerk = calc.entities.selectedPerks[calc.entities.selectedPerks.length - 1];
    if (lastPerk) {
      fixes.push(`<button type="button" class="fix-btn" data-fix-drop-perk="${lastPerk.id}">Drop ${escapeHtml(lastPerk.name)} (-${lastPerk.cost})</button>`);
    }
    const candidateFlaws = GAME_DATA.flaws
      .filter((f) => !state.build.flaws.includes(f.id))
      .slice(0, 2);
    for (const fl of candidateFlaws) {
      fixes.push(`<button type="button" class="fix-btn" data-fix-add-flaw="${fl.id}">Add ${escapeHtml(fl.name)} +${fl.refund}</button>`);
    }
    els.quickFixes.innerHTML = fixes.join('');
  } else {
    els.quickFixes.innerHTML = '';
  }

  els.headerCpSpent.textContent = `${skillTreeSummary.cursePointsSpent} CP`;
  els.headerVowCount.textContent = `${vowsSummary.activeCount} Vows`;

  if (document.activeElement !== els.buildNameInput) {
    els.buildNameInput.value = state.build.name || '';
  }
  els.selectGrade.value = state.build.gradeId;

  // Tira "Start from" con los 8 presets
  els.presetChips.innerHTML = GAME_DATA.presets
    .map(
      (p) => `
        <button type="button" class="preset-chip ${state.activePresetId === p.id ? 'active' : ''}" data-preset="${p.id}">
          ${iconTag(p.icon, p.name)}
          <span>${escapeHtml(p.name)}</span>
        </button>
      `
    )
    .join('');

  if (compRef) {
    els.compareStatusBadge.hidden = false;
    els.compareStatusBadge.textContent = `COMPARANDO VS: ${compRef.name.toUpperCase()}`;
  } else {
    els.compareStatusBadge.hidden = true;
  }
}

/* =========================================================
   VISTA 1: BUILD PLANNER (FIEL A calamityroblox.com)
   ========================================================= */
function renderCreatorView(calc) {
  const { entities, budget, validations, stats } = calc;
  const tab = state.creatorTab;
  const tabMeta = BUILD_TABS.find((t) => t.id === tab) || BUILD_TABS[0];

  const tabsHtml = BUILD_TABS.map((t) => {
    let badge = '';
    if (t.id === 'perks' && entities.selectedPerks.length) badge = `<span class="tab-count">${entities.selectedPerks.length}</span>`;
    if (t.id === 'flaws' && entities.selectedFlaws.length) badge = `<span class="tab-count">${entities.selectedFlaws.length}</span>`;
    return `<button type="button" class="tab-btn ${tab === t.id ? 'active' : ''}" data-creator-tab="${t.id}">${t.label}${badge}</button>`;
  }).join('');

  let cardsHtml = '';
  const clan = entities.clan;

  if (tab === 'clan') {
    cardsHtml = GAME_DATA.clans
      .map((c) => {
        const sel = state.build.clanId === c.id;
        const costHtml = c.cost === 0 ? 'Free' : `<span class="sq"></span>${c.cost}`;
        return `
          <button type="button" class="opt" aria-pressed="${sel}" data-pick="clan:${c.id}">
            ${iconTag(c.icon, c.name)}
            <div>
              <div class="opt-top">
                <h3 class="opt-title">${escapeHtml(c.name)}</h3>
                <span class="opt-cost">${costHtml}</span>
              </div>
              ${statLineHtml(c.stats)}
              <p class="opt-desc">${escapeHtml(c.notes)}</p>
            </div>
          </button>
        `;
      })
      .join('');
  } else if (tab === 'path') {
    cardsHtml = GAME_DATA.paths
      .map((p) => {
        const sel = state.build.pathId === p.id;
        const disc = clan?.discounts?.paths?.[p.id] || 0;
        const finalCost = Math.max(0, p.cost - disc);
        const costHtml = finalCost === 0 ? 'Free' : `<span class="sq"></span>${finalCost}`;
        return `
          <button type="button" class="opt" aria-pressed="${sel}" data-pick="path:${p.id}">
            ${iconTag(p.icon, p.name)}
            <div>
              <div class="opt-top">
                <h3 class="opt-title">${escapeHtml(p.name)}</h3>
                <span class="opt-cost">${costHtml}</span>
              </div>
              ${disc ? `<div class="opt-note">${disc} off for ${escapeHtml(clan.name)}</div>` : ''}
              ${statLineHtml(p.stats)}
              <p class="opt-desc">${escapeHtml(p.notes)}</p>
            </div>
          </button>
        `;
      })
      .join('');
  } else if (tab === 'technique') {
    cardsHtml = GAME_DATA.techniques
      .map((t) => {
        const sel = state.build.techniqueId === t.id;
        const disc = clan?.discounts?.techniques?.[t.id] || 0;
        const finalCost = Math.max(0, t.cost - disc);
        const costHtml = finalCost === 0 ? 'Free' : `<span class="sq"></span>${finalCost}`;
        const blocked = entities.path && !entities.path.allowsTechnique && t.id !== 'none';
        return `
          <button type="button" class="opt" aria-pressed="${sel}" data-pick="technique:${t.id}">
            ${iconTag(t.icon, t.name)}
            <div>
              <div class="opt-top">
                <h3 class="opt-title">${escapeHtml(t.name)}</h3>
                <span class="opt-cost ${blocked ? 'short' : ''}">${costHtml}</span>
              </div>
              ${disc ? `<div class="opt-note">${disc} off for ${escapeHtml(clan.name)}</div>` : ''}
              ${blocked ? `<div class="opt-warn">No disponible con ${escapeHtml(entities.path.name)}</div>` : ''}
              <p class="opt-desc">${escapeHtml(t.moves.join(', '))}</p>
            </div>
          </button>
        `;
      })
      .join('');
  } else if (tab === 'perks') {
    cardsHtml = GAME_DATA.perks
      .map((p) => {
        const sel = state.build.perks.includes(p.id);
        return `
          <button type="button" class="opt" aria-pressed="${sel}" data-toggle-perk="${p.id}">
            ${iconTag(p.icon, p.name)}
            <div>
              <div class="opt-top">
                <h3 class="opt-title">${escapeHtml(p.name)}</h3>
                <span class="opt-cost"><span class="sq"></span>${p.cost}</span>
              </div>
              <p class="opt-desc">${escapeHtml(p.desc)}</p>
            </div>
          </button>
        `;
      })
      .join('');
  } else if (tab === 'flaws') {
    cardsHtml = GAME_DATA.flaws
      .map((f) => {
        const sel = state.build.flaws.includes(f.id);
        return `
          <button type="button" class="opt" aria-pressed="${sel}" data-toggle-flaw="${f.id}">
            ${iconTag(f.icon, f.name)}
            <div>
              <div class="opt-top">
                <h3 class="opt-title">${escapeHtml(f.name)}</h3>
                <span class="opt-cost refund"><span class="sq"></span>+${f.refund}</span>
              </div>
              <p class="opt-desc">${escapeHtml(f.desc)}</p>
            </div>
          </button>
        `;
      })
      .join('');
  }

  // Starting stat changes netos (Clan + Path)
  const startingDeltas = GAME_DATA.stats
    .map((s) => ({ label: s.label, val: (stats[s.id].clanMod || 0) + (stats[s.id].pathMod || 0) }))
    .filter((d) => d.val !== 0);

  const nextBtnHtml = tabMeta.next
    ? `<button type="button" class="btn-go" data-creator-tab="${tabMeta.next}">${tabMeta.nextLabel}</button>`
    : `<button type="button" class="btn-go" data-view-jump="skilltree">${tabMeta.nextLabel}</button>`;

  els.viewRoot.innerHTML = `
    <div class="work-grid">
      <div>
        <div class="tabs" role="tablist">${tabsHtml}</div>
        <div class="pane">
          <div class="opts">${cardsHtml}</div>
          <div class="pane-foot">
            <span>Datos verificados del Trello oficial de CALAMITY · Life:
              <select id="selectLifeModeInline" class="field-input" style="padding:3px 6px;font-size:12px">
                <option value="infinite" ${state.build.lifeMode === 'infinite' ? 'selected' : ''}>Infinite Lives</option>
                <option value="permadeath" ${state.build.lifeMode === 'permadeath' ? 'selected' : ''}>Perma Death</option>
              </select>
              · Special:
              <select id="selectSpecialInline" class="field-input" style="padding:3px 6px;font-size:12px">
                <option value="" ${!state.build.specialId ? 'selected' : ''}>None</option>
                ${GAME_DATA.specials.map((sp) => `<option value="${sp.id}" ${state.build.specialId === sp.id ? 'selected' : ''}>${escapeHtml(sp.name)} (${sp.odds})</option>`).join('')}
              </select>
            </span>
            ${nextBtnHtml}
          </div>
        </div>
      </div>

      <aside class="build-aside">
        <h2>Your build</h2>
        <div class="kv-row"><span class="k">Clan</span><span class="v">${escapeHtml(entities.clan?.name || 'None')}</span><span class="p">${budget.spent.clan || 'Free'}</span></div>
        <div class="kv-row"><span class="k">Path</span><span class="v">${escapeHtml(entities.path?.name || 'None')}</span><span class="p">${budget.spent.path || 'Free'}</span></div>
        <div class="kv-row"><span class="k">Technique</span><span class="v">${escapeHtml(entities.technique?.name || 'None')}</span><span class="p">${budget.spent.technique || 'Free'}</span></div>
        <div class="kv-row"><span class="k">Special</span><span class="v">${escapeHtml(entities.special?.name || 'None')}</span><span class="p">Free</span></div>
        <div class="kv-row"><span class="k">Perks</span><span class="v">${entities.selectedPerks.length ? escapeHtml(entities.selectedPerks.map((p) => p.name).join(', ')) : 'None'}</span><span class="p">${budget.spent.perks || ''}</span></div>
        <div class="kv-row"><span class="k">Flaws</span><span class="v">${entities.selectedFlaws.length ? escapeHtml(entities.selectedFlaws.map((f) => f.name).join(', ')) : 'None'}</span><span class="p" style="color:var(--red)">${budget.flawRefundCapped ? `+${budget.flawRefundCapped}` : ''}</span></div>
        <div class="kv-row"><span class="k">Total</span><span class="v">${budget.spent.total} of ${budget.totalBudget} points</span><span class="p" style="color:${budget.isOverBudget ? 'var(--red)' : 'var(--gold)'}">${budget.remaining} left</span></div>

        <div class="starting-stats">
          <h3>Starting stat changes</h3>
          <div class="stat-delta-list">
            ${startingDeltas.length
              ? startingDeltas.map((d) => `<span class="stat-chip ${d.val > 0 ? 'stat-pos' : 'stat-neg'}">${d.val > 0 ? '+' : '−'}${Math.abs(d.val)} ${d.label}</span>`).join('')
              : '<span style="font-size:12px;color:var(--dim)">No starting stat modifiers.</span>'}
          </div>
        </div>

        ${validations.map((v) => `<div class="val-box ${v.level}">${escapeHtml(v.text)}</div>`).join('')}

        <div class="build-actions">
          <button type="button" class="btn-gold btn-lg" id="btnAsideShare">Copy build link</button>
          <button type="button" class="btn-ghost btn-lg" id="btnAsideCopyText">Copy as text</button>
          <button type="button" class="btn-plain" id="btnAsideReset">Start over</button>
        </div>
      </aside>
    </div>
  `;
}

/* =========================================================
   VISTA 2: INVENTORY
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
  const list = ref.type === 'weapon' ? GAME_DATA.weapons : ref.type === 'accessory' ? GAME_DATA.accessories : GAME_DATA.clothingSets;
  const it = list.find((x) => x.id === ref.id);
  return it ? { ...it, invType: ref.type } : null;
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

  const bodySlots = [
    ...entities.equippedAccessories.map((acc, idx) => ({ type: 'accessory', idx, kicker: `Accessory ${idx + 1}`, item: acc, fallback: 'assets/icons/accessory.svg' })),
    { type: 'clothing', idx: 0, kicker: state.build.vanityMode ? 'Clothing (Vanity)' : 'Clothing Set', item: entities.clothing, fallback: 'assets/icons/clothing.svg' },
    ...entities.equippedWeapons.map((w, idx) => ({ type: 'weapon', idx, kicker: `Weapon ${idx + 1}`, item: w, fallback: 'assets/icons/weapon.svg' }))
  ];

  const rikaUsed = entities.technique?.addsRikaStorage ? `${state.build.weapons.filter(Boolean).length}/10` : '0/10 (Rika)';

  els.viewRoot.innerHTML = `
    <div class="inventory-grid">
      <section class="panel-std">
        <div class="panel-head"><h2>Body</h2><span class="panel-sub">WHAT'S ON YOU</span></div>
        <div class="body-slots-grid">
          ${bodySlots.map((s) => {
            const r = s.item ? rarityObj(s.item.rarity) : null;
            const target = state.activeSlotTarget?.type === s.type && state.activeSlotTarget.index === s.idx;
            return `
              <div class="dashed-slot ${s.item ? 'equipped' : ''} ${target ? 'target' : ''}" data-slot-target="${s.type}:${s.idx}" style="--slot-border:${r ? r.border : ''}">
                ${iconTag(s.item ? s.item.icon : s.fallback, s.item ? s.item.name : s.kicker)}
                <span class="dashed-kicker">${escapeHtml(s.kicker)}</span>
                <span class="dashed-name">${s.item ? escapeHtml(s.item.name) : 'Empty'}</span>
                ${s.item ? `<button type="button" class="slot-remove" data-clear-slot="${s.type}:${s.idx}">×</button>` : ''}
              </div>
            `;
          }).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;padding-top:8px;border-top:1px solid var(--line);font-size:12px">
          <label style="cursor:pointer"><input type="checkbox" id="toggleVanity" ${state.build.vanityMode ? 'checked' : ''}> Vanity</label>
          <span class="panel-sub">STORED IN RIKA: ${escapeHtml(rikaUsed)}</span>
        </div>
      </section>

      <section class="panel-std">
        <div class="inv-subtabs">
          <button type="button" class="${state.invTab === 'all' ? 'btn-gold' : 'btn-ghost'}" data-inv-tab="all">All</button>
          <button type="button" class="${state.invTab === 'weapons' ? 'btn-gold' : 'btn-ghost'}" data-inv-tab="weapons">Weapons</button>
          <button type="button" class="${state.invTab === 'accessories' ? 'btn-gold' : 'btn-ghost'}" data-inv-tab="accessories">Accessories</button>
          <button type="button" class="${state.invTab === 'clothing' ? 'btn-gold' : 'btn-ghost'}" data-inv-tab="clothing">Clothes</button>
        </div>
        <div class="inv-toolbar">
          <input type="search" class="field-input" id="invSearchInput" value="${escapeHtml(state.invSearch)}" placeholder="Buscar arma, reliquia o ropa...">
          <select class="field-input" id="invRaritySelect">
            <option value="all" ${state.invRarity === 'all' ? 'selected' : ''}>Todas las rarezas</option>
            ${Object.values(GAME_DATA.rarities).map((r) => `<option value="${r.id}" ${state.invRarity === r.id ? 'selected' : ''}>${escapeHtml(r.label)}</option>`).join('')}
          </select>
        </div>
        <div class="inv-bag-grid">
          ${list.map((it) => {
            const r = rarityObj(it.rarity);
            const eq = (it.invType === 'weapon' && state.build.weapons.includes(it.id)) || (it.invType === 'accessory' && state.build.accessories.includes(it.id)) || (it.invType === 'clothing' && state.build.clothingId === it.id);
            const insp = inspected && inspected.invType === it.invType && inspected.id === it.id;
            return `
              <button type="button" class="bag-slot ${eq ? 'equipped' : ''} ${insp ? 'inspected' : ''}" data-inspect-item="${it.invType}:${it.id}" style="--slot-border:${r.border}">
                ${iconTag(it.icon, it.name)}
                <span class="bag-name">${escapeHtml(it.name)}</span>
                <span class="tag" style="color:${r.color};border-color:${r.border};font-size:9px">${r.label}</span>
              </button>
            `;
          }).join('') || '<p class="opt-desc">Sin resultados.</p>'}
        </div>
      </section>

      <aside class="panel-std">
        <div class="panel-head"><h2>Inspector</h2><span class="panel-sub">${list.length} ITEMS</span></div>
        ${inspected ? (() => {
          const r = rarityObj(inspected.rarity);
          const wStats = inspected.cardStats && inspected.cardStats.damage !== null
            ? `<div class="stat-delta-list"><span class="stat-chip stat-pos">DMG ${inspected.cardStats.damage}</span><span class="stat-chip">SPD ${inspected.cardStats.speed}</span><span class="stat-chip">RCH ${inspected.cardStats.reach}</span><span class="stat-chip">GB ${inspected.cardStats.guardBreak}</span></div>`
            : '';
          return `
            <div class="inspector-hero">
              ${iconTag(inspected.icon, inspected.name)}
              <div>
                <h3 style="margin:0;font-family:var(--game-font);font-size:17px">${escapeHtml(inspected.name)}</h3>
                <div style="display:flex;gap:4px;margin-top:3px">
                  <span class="tag" style="color:${r.color};border-color:${r.border}">${r.label}</span>
                  <span class="tag ${inspected.pendingConfirm ? 'tag-gold' : 'tag-good'}">${inspected.pendingConfirm ? 'Stats pendientes' : 'Confirmado'}</span>
                </div>
              </div>
            </div>
            <div class="inspector-sec"><h4>Source</h4><p class="opt-desc">${escapeHtml(inspected.source || 'Trello Oficial')}</p></div>
            ${wStats || inspected.stats ? `<div class="inspector-sec"><h4>Stats</h4>${wStats}${statLineHtml(inspected.stats)}</div>` : ''}
            <div class="inspector-sec"><h4>Notes</h4><p class="opt-desc">${escapeHtml(inspected.notes || '')}</p></div>
            <button type="button" class="${isEquipped ? 'btn-danger' : 'btn-go'} btn-lg" data-equip-inspected="${inspected.invType}:${inspected.id}">${isEquipped ? 'Unequip' : 'Equip'}</button>
          `;
        })() : '<p class="opt-desc">Selecciona un ítem.</p>'}
      </aside>
    </div>
  `;
}

/* =========================================================
   VISTA 3: SKILL TREE CONSTELACIÓN (BASE + TÉCNICA + HR)
   ========================================================= */
function toggleSkillNode(nodeId) {
  const calc = calculateBuild(state.build);
  const tree = calc.skillTree;
  const active = new Set(state.build.skillNodes);

  if (active.has(nodeId)) {
    active.delete(nodeId);
    // Cascada: desactivar cualquier descendiente que pierda sus prerequisitos (sin huérfanos)
    let changed = true;
    while (changed) {
      changed = false;
      for (const id of [...active]) {
        const n = tree.nodeMap.get(id);
        if (n && n.requiresNodes.length && !n.requiresNodes.some((p) => active.has(p))) {
          active.delete(id);
          changed = true;
        }
      }
    }
  } else {
    // Activar nodo y toda su cadena de ancestros necesaria
    const queue = [nodeId];
    while (queue.length) {
      const curr = queue.shift();
      if (active.has(curr)) continue;
      active.add(curr);
      const n = tree.nodeMap.get(curr);
      if (n && n.requiresNodes.length) {
        const hasAnyParent = n.requiresNodes.some((p) => active.has(p));
        if (!hasAnyParent) queue.push(n.requiresNodes[0]);
      }
    }
  }

  state.build.skillNodes = [...active];
  // Podar rombos huérfanos cuyo padre fue desactivado
  const dMap = new Map(tree.diamonds.map((d) => [d.id, d]));
  state.build.skillDiamonds = state.build.skillDiamonds.filter((id) => {
    const d = dMap.get(id);
    return d && active.has(d.parentId);
  });

  state.skillTree.inspectedNodeId = nodeId;
  renderAll();
}

function toggleSkillDiamond(diamondId) {
  const calc = calculateBuild(state.build);
  const d = calc.skillTree.diamonds.find((x) => x.id === diamondId);
  if (!d) return;
  const activeNodes = new Set(state.build.skillNodes);
  if (!activeNodes.has(d.parentId)) {
    // Activar primero el nodo padre si se pulsa un rombo directamente
    toggleSkillNode(d.parentId);
  }
  const idx = state.build.skillDiamonds.indexOf(diamondId);
  if (idx >= 0) state.build.skillDiamonds.splice(idx, 1);
  else state.build.skillDiamonds.push(diamondId);
  state.skillTree.inspectedNodeId = d.parentId;
  renderAll();
}

function renderSkillTreeView(calc) {
  const tree = calc.skillTree;
  const activeNodeSet = new Set(state.build.skillNodes);
  const activeDiamondSet = new Set(state.build.skillDiamonds);
  const { tx, ty, scale } = state.skillTree;
  const modeClass = scale < 0.72 ? 'mode-constellation' : 'mode-detail';

  const inspected = tree.nodeMap.get(state.skillTree.inspectedNodeId)
    || tree.nodeMap.get(tree.isHR ? 'hr_predators_stride' : 'technique_anchor')
    || tree.nodes[0];
  if (inspected) state.skillTree.inspectedNodeId = inspected.id;

  // 1. Anillo central Keystones
  const ringSvg = tree.keystoneRingDots
    .map((pt) => `<circle class="st-ring-dot" cx="${pt.x}" cy="${pt.y}" r="3.5" />`)
    .join('');

  // 2. Líneas principales (coordenadas exactas { x, y } de nodeMap)
  const edgesSvg = tree.edges
    .map((e) => {
      const a = tree.nodeMap.get(e.from);
      const b = tree.nodeMap.get(e.to);
      if (!a || !b) return '';
      const isActive = activeNodeSet.has(e.from) && activeNodeSet.has(e.to);
      return `<line class="st-edge ${isActive ? 'active' : ''}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" />`;
    })
    .join('');

  // 3. Sub-nodos romboidales (◇) y sus líneas rectas exactas desde { x, y } del padre
  const diamondsSvg = tree.diamonds
    .map((d) => {
      const p = tree.nodeMap.get(d.parentId);
      if (!p) return '';
      const isAct = activeDiamondSet.has(d.id) && activeNodeSet.has(d.parentId);
      const lineAct = isAct ? 'active' : '';
      return `
        <line class="st-d-edge ${lineAct}" x1="${p.x}" y1="${p.y}" x2="${d.x}" y2="${d.y}" />
        <g class="st-diamond ${isAct ? 'active' : ''}" data-skill-diamond="${d.id}" transform="translate(${d.x}, ${d.y})">
          <title>${escapeHtml(d.name)} (${d.cpCost} CP) — ${escapeHtml(d.desc)}</title>
          <polygon points="0,-8 8,0 0,8 -8,0" />
        </g>
      `;
    })
    .join('');

  // 4. Nodos principales (punto en Constelación + CUADRADO 36×36 con icono en Detalle)
  const nodesSvg = tree.nodes
    .map((n) => {
      const isAct = activeNodeSet.has(n.id);
      const isInsp = inspected?.id === n.id;
      const safeIcon = `./${(n.icon || 'assets/icons/skill-tree.svg').replace(/^\.\//, '')}`;
      const shortName = n.name.length > 22 ? `${n.name.slice(0, 20)}…` : n.name;
      return `
        <g class="st-node ${isAct ? 'active' : ''} ${isInsp ? 'inspected' : ''}" data-skill-node="${n.id}" transform="translate(${n.x}, ${n.y})">
          <title>${escapeHtml(n.name)} (${n.cpCost} CP · Lv ${n.reqLevel})</title>
          <g class="st-node-dot">
            <circle cx="0" cy="0" r="${n.isAnchor ? 6 : 4.2}" />
          </g>
          <g class="st-node-detail">
            ${isInsp ? `<rect class="node-sq-ring" x="-23" y="-23" width="46" height="46" />` : ''}
            <rect class="node-sq" x="-18" y="-18" width="36" height="36" />
            <image href="${escapeHtml(safeIcon)}" x="-12" y="-12" width="24" height="24" />
            <text class="node-label" y="32">${escapeHtml(shortName)}</text>
            <text class="node-cp" y="44">${n.isAnchor ? 'ANCHOR' : (isAct ? 'LEARNED' : `${n.cpCost} CP`)}</text>
          </g>
        </g>
      `;
    })
    .join('');

  // 5. Etiquetas grandes de constelación
  const labelsSvg = tree.labels
    .map(
      (l) =>
        `<text class="st-label" x="${l.x}" y="${l.y}" fill="${l.color}" font-size="${l.size}">${escapeHtml(l.text)}</text>`
    )
    .join('');

  const inspectedDiamonds = tree.diamonds.filter((d) => d.parentId === inspected?.id);
  const isInspLearned = inspected && activeNodeSet.has(inspected.id);
  const statOk = !inspected?.reqStat || calc.stats[inspected.reqStat.stat].total >= inspected.reqStat.min;

  els.viewRoot.innerHTML = `
    <div class="skilltree-grid">
      <section class="panel-std">
        <div class="st-branch-bar">
          <div class="st-branch-tabs">
            <label style="font-size:11.5px;color:var(--soft)">Técnica:</label>
            <select id="stTechniqueSelect" class="field-input" ${tree.isHR ? 'disabled' : ''}>
              <option value="" ${!state.build.techniqueId ? 'selected' : ''}>Ninguna</option>
              ${GAME_DATA.techniques.map((t) => `<option value="${t.id}" ${state.build.techniqueId === t.id ? 'selected' : ''}>${escapeHtml(t.name)}</option>`).join('')}
            </select>
            <label class="toggle-chip" title="Al activar Restricción Celestial se bloquean Curse/Technique/Flow/Black Flash y se reembolsan sus CP">
              <input type="checkbox" id="stHrToggle" ${tree.isHR ? 'checked' : ''}>
              <span>Restricción Celestial</span>
            </label>
          </div>
          <div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap">
            <span class="tag tag-gold">${calc.skillTreeSummary.nodeCount} nodos · ${calc.skillTreeSummary.diamondCount} ◇ · ${calc.skillTreeSummary.cursePointsSpent} CP</span>
            <button type="button" class="btn-ghost" id="btnStConstellation">Constelación</button>
            <button type="button" class="btn-ghost" id="btnStDetail">Detalle</button>
            <button type="button" class="btn-ghost" id="btnStZoomOut">−</button>
            <button type="button" class="btn-ghost" id="btnStZoomIn">+</button>
          </div>
        </div>

        <div class="st-viewport ${modeClass}" id="skillTreeViewport">
          <svg class="st-svg" id="skillTreeSvg">
            <g id="skillTreeGroup" transform="translate(${tx}, ${ty}) scale(${scale})">
              ${ringSvg}
              ${edgesSvg}
              <g class="st-diamonds-layer">${diamondsSvg}</g>
              ${nodesSvg}
              <g class="st-labels-layer">${labelsSvg}</g>
            </g>
          </svg>
        </div>

        <div class="st-bottom-bar">
          <div style="display:flex;gap:8px;align-items:center">
            <button type="button" class="btn-danger" id="btnRespecAll">Respec all</button>
            <span class="st-mode-pill" id="stModeLabel">${scale < 0.72 ? 'ZOOM: CONSTELACIÓN' : 'ZOOM: DETALLE'} (${Math.round(scale * 100)}%)</span>
          </div>
          <span class="panel-sub">Arrastra para mover · Rueda para zoom · Cuadrados = nodos · Rombos ◇ = mejoras</span>
        </div>
      </section>

      <aside class="panel-std">
        ${inspected ? `
          <div class="panel-head">
            <h2>${escapeHtml(inspected.name)}</h2>
            <span class="tag ${inspected.pendingConfirm ? 'tag-gold' : 'tag-good'}">${inspected.pendingConfirm ? 'PEND' : 'OK'}</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px">
            ${(inspected.tags || []).map((tg) => `<span class="tag">${escapeHtml(tg)}</span>`).join('')}
          </div>
          <div class="inspector-sec"><h4>What it does</h4><p class="opt-desc">${escapeHtml(inspected.desc)}</p></div>
          <div class="inspector-sec">
            <h4>What it needs</h4>
            <ul class="req-checklist">
              <li class="ok"><span>☑ Curse level ${inspected.reqLevel}</span><span>Plan</span></li>
              ${inspected.reqStat ? `<li class="${statOk ? 'ok' : 'missing'}"><span>${statOk ? '☑' : '☐'} ${inspected.reqStat.stat.toUpperCase()} ${inspected.reqStat.min}</span><span>tienes ${calc.stats[inspected.reqStat.stat].total}</span></li>` : ''}
              ${inspected.requiresNodes.map((pid) => {
                const pn = tree.nodeMap.get(pid);
                const ok = activeNodeSet.has(pid);
                return `<li class="${ok ? 'ok' : 'missing'}"><span>${ok ? '☑' : '☐'} ${escapeHtml(pn ? pn.name : pid)}</span><span>${ok ? 'learned' : 'locked'}</span></li>`;
              }).join('')}
              <li class="ok"><span>☑ ${inspected.cpCost} Curse Points</span><span>${isInspLearned ? 'spent' : 'cost'}</span></li>
            </ul>
          </div>
          ${inspectedDiamonds.length ? `
            <div class="inspector-sec">
              <h4>Sub-nodos Rombo (◇)</h4>
              ${inspectedDiamonds.map((d) => {
                const act = activeDiamondSet.has(d.id);
                return `<button type="button" class="ext-diamond-btn ${act ? 'active' : ''}" data-toggle-diamond="${d.id}"><span>◇ ${escapeHtml(d.name)}</span><span>${act ? 'ON' : `${d.cpCost} CP`}</span></button>`;
              }).join('')}
            </div>
          ` : ''}
          <button type="button" class="${isInspLearned ? 'btn-danger' : 'btn-go'} btn-lg" data-toggle-node="${inspected.id}">${isInspLearned ? `Unlearn (${inspected.cpCost} CP)` : `Learn ${inspected.cpCost} CP`}</button>
        ` : '<p class="opt-desc">Selecciona un nodo.</p>'}
      </aside>
    </div>
  `;

  attachSkillTreePanZoom();
}

function attachSkillTreePanZoom() {
  const viewport = document.getElementById('skillTreeViewport');
  const group = document.getElementById('skillTreeGroup');
  const modeLabel = document.getElementById('stModeLabel');
  if (!viewport || !group) return;

  const updateView = () => {
    const { tx, ty, scale } = state.skillTree;
    group.setAttribute('transform', `translate(${tx}, ${ty}) scale(${scale})`);
    const isConstellation = scale < 0.72;
    viewport.classList.toggle('mode-constellation', isConstellation);
    viewport.classList.toggle('mode-detail', !isConstellation);
    if (modeLabel) {
      modeLabel.textContent = `${isConstellation ? 'ZOOM: CONSTELACIÓN' : 'ZOOM: DETALLE'} (${Math.round(scale * 100)}%)`;
    }
  };

  let dragging = false;
  let moved = false;
  let sx = 0, sy = 0, ox = 0, oy = 0;

  viewport.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.st-node') || e.target.closest('.st-diamond')) return;
    dragging = true;
    moved = false;
    sx = e.clientX; sy = e.clientY;
    ox = state.skillTree.tx; oy = state.skillTree.ty;
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
    state.skillTree.tx = ox + dx;
    state.skillTree.ty = oy + dy;
    updateView();
  });

  viewport.addEventListener('pointerup', () => { dragging = false; });

  viewport.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = viewport.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const prev = state.skillTree.scale;
    const next = Math.max(0.28, Math.min(1.9, Number((prev * (e.deltaY < 0 ? 1.12 : 0.89)).toFixed(3))));
    const ratio = next / prev;
    state.skillTree.tx = mx - (mx - state.skillTree.tx) * ratio;
    state.skillTree.ty = my - (my - state.skillTree.ty) * ratio;
    state.skillTree.scale = next;
    updateView();
  }, { passive: false });

  viewport.querySelectorAll('.st-node').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (moved) return;
      e.stopPropagation();
      toggleSkillNode(el.dataset.skillNode);
    });
  });

  viewport.querySelectorAll('.st-diamond').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (moved) return;
      e.stopPropagation();
      toggleSkillDiamond(el.dataset.skillDiamond);
    });
  });

  document.getElementById('btnStConstellation')?.addEventListener('click', () => {
    state.skillTree.scale = 0.42;
    state.skillTree.tx = Math.round(viewport.clientWidth / 2 - 1200 * 0.42);
    state.skillTree.ty = Math.round(viewport.clientHeight / 2 - 900 * 0.42);
    updateView();
  });
  document.getElementById('btnStDetail')?.addEventListener('click', () => {
    state.skillTree.scale = 1.05;
    state.skillTree.tx = Math.round(viewport.clientWidth / 2 - 1200 * 1.05);
    state.skillTree.ty = Math.round(viewport.clientHeight / 2 - 580 * 1.05);
    updateView();
  });
  document.getElementById('btnStZoomIn')?.addEventListener('click', () => {
    state.skillTree.scale = Math.min(1.9, Number((state.skillTree.scale * 1.18).toFixed(2)));
    updateView();
  });
  document.getElementById('btnStZoomOut')?.addEventListener('click', () => {
    state.skillTree.scale = Math.max(0.28, Number((state.skillTree.scale / 1.18).toFixed(2)));
    updateView();
  });
  document.getElementById('btnRespecAll')?.addEventListener('click', () => {
    state.build.skillNodes = [];
    state.build.skillDiamonds = [];
    renderAll();
    showToast('Respec all completado: 0 nodos y 0 rombos activos');
  });

  document.getElementById('stTechniqueSelect')?.addEventListener('change', (e) => {
    state.build.techniqueId = e.target.value || null;
    const pruned = pruneInvalidSkillNodes();
    renderAll();
    if (pruned.prunedNodes || pruned.prunedDiamonds) {
      showToast(`Técnica cambiada: reembolsados ${pruned.prunedNodes} nodo(s) y ${pruned.prunedDiamonds} ◇`);
    }
  });

  document.getElementById('stHrToggle')?.addEventListener('change', (e) => {
    if (e.target.checked) {
      state.build.pathId = 'no_cursed_energy';
      state.build.techniqueId = null;
      state.skillTree.inspectedNodeId = 'hr_predators_stride';
    } else {
      state.build.pathId = 'sorcerer';
      state.skillTree.inspectedNodeId = 'technique_anchor';
    }
    const pruned = pruneInvalidSkillNodes();
    renderAll();
    showToast(
      e.target.checked
        ? `Restricción Celestial activada (reembolsados ${pruned.prunedNodes} nodos / ${pruned.prunedDiamonds} ◇)`
        : 'Restricción Celestial desactivada (rama Curse/Technique restaurada)'
    );
  });
}

function renderTravelView() {
  els.viewRoot.innerHTML = `
    <section class="panel-std">
      <div class="panel-head"><h2>Travel</h2><span class="panel-sub">SHRINES, RAIDS &amp; VEIL BOSSES</span></div>
      <div class="travel-grid">
        ${travelLocations.map((loc) => `
          <div class="opt" style="cursor:default;grid-template-columns:1fr">
            <div>
              <div class="opt-top">
                <h3 class="opt-title">${escapeHtml(loc.name)}</h3>
                <span class="tag tag-gold">${escapeHtml(loc.type)}</span>
              </div>
              <p class="opt-desc">${escapeHtml(loc.desc)}</p>
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

/* =========================================================
   VISTA 4: STATISTICS, COMPARADOR Y CÓMO SE CALCULA
   ========================================================= */
function renderStatisticsView(calc, diff, compRef) {
  const { vitals, damage, stats, statBudget, entities, breakdown, vowsSummary, skillTreeSummary } = calc;
  const fmt = (n) => Number(n).toLocaleString('es-ES');

  const renderSteps = (steps) => steps.map((st) => `
    <div class="breakdown-step">
      <div class="breakdown-top">
        <span>${st.step}. ${escapeHtml(st.label)} <span class="tag ${st.confirmed ? 'tag-good' : 'tag-gold'}">${st.confirmed ? 'OK' : 'PEND'}</span></span>
        <span style="font-family:var(--game-font);color:var(--gold)">${escapeHtml(st.value)}</span>
      </div>
      <div class="breakdown-formula">${escapeHtml(st.formula)}</div>
    </div>
  `).join('');

  const t = state.build.toggles;
  const f = state.build.formula;

  let statusClass = 'warning';
  let statusTitle = 'Nivel sin especificar';
  let statusBody = 'Indica tu Curse Level exacto (1–60) para calcular y validar tus Investment Points.';
  if (statBudget.isLevelSet) {
    if (statBudget.deficit > 0) {
      statusClass = 'error';
      statusTitle = `Build no válida · Faltan ${fmt(statBudget.deficit)} Investment Points`;
      statusBody = `Necesitas +${statBudget.extraLevelsNeeded} nivel(es) adicional(es) (→ Lv ${statBudget.requiredLevel}${statBudget.exceedsMaxLevel ? ', supera el máximo actual Lv 60' : ''}).`;
    } else if (statBudget.overCapStats.length > 0) {
      statusClass = 'error';
      statusTitle = `Build no válida · ${statBudget.overCapStats.length} stat(s) sobre el Stat Cap`;
      statusBody = statBudget.overCapStats.map((ov) => `${ov.label}: ${ov.allocated} > ${ov.cap}`).join(' · ');
    } else if (statBudget.belowMinStats.length > 0) {
      statusClass = 'warning';
      statusTitle = `Revisa mínimos (${statBudget.belowMinStats.length} stat(s))`;
      statusBody = statBudget.belowMinStats.map((bm) => `${bm.label}: ${bm.allocated} < ${bm.minBase}`).join(' · ');
    } else if (statBudget.remaining === 0) {
      statusClass = 'ok';
      statusTitle = 'Build válida · Ajuste exacto (0 pts sin gastar)';
      statusBody = `Todos los ${fmt(statBudget.availablePoints)} Investment Points del nivel ${statBudget.level} están asignados.`;
    } else {
      statusClass = 'ok';
      statusTitle = `Build válida · Sobran ${fmt(statBudget.remaining)} Investment Points`;
      statusBody = `Has gastado ${fmt(statBudget.spent)} de ${fmt(statBudget.availablePoints)} pts disponibles en nivel ${statBudget.level}.`;
    }
  }

  const gradeCap = entities.grade.statCap;
  const gradeCostToCap = Math.max(0, gradeCap - 1);
  const cpOver = statBudget.isLevelSet && skillTreeSummary.cursePointsSpent > statBudget.cursePointsEarned;

  els.viewRoot.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label"><span>Daño Físico</span>${diff ? formatDelta(diff.physicalAvg) : ''}</div>
        <div class="kpi-value">${damage.physicalAvg.toFixed(1)}</div>
        <div class="kpi-sub">Normal ${damage.physicalNormal.toFixed(1)} · BF ${damage.blackFlashAllowed ? damage.physicalBlackFlash.toFixed(1) : 'N/A'}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label"><span>Daño Técnica</span>${diff ? formatDelta(diff.techniqueAvg) : ''}</div>
        <div class="kpi-value">${damage.hasTech ? damage.techniqueAvg.toFixed(1) : '0.0'}</div>
        <div class="kpi-sub">${damage.hasTech ? `Normal ${damage.techniqueNormal.toFixed(1)} · BF ${damage.blackFlashAllowed ? damage.techniqueBlackFlash.toFixed(1) : 'N/A'}` : 'Sin Técnica'}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label"><span>HP Máx / EHP</span>${diff ? formatDelta(diff.effectiveHp) : ''}</div>
        <div class="kpi-value">${vitals.maxHp} <span style="font-size:15px;color:var(--soft)">(${vitals.effectiveHp})</span></div>
        <div class="kpi-sub">DR est.: ${vitals.totalDrPct}%</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label"><span>CE Index · CP</span>${diff ? formatDelta(diff.cursedEnergyIndex) : ''}</div>
        <div class="kpi-value">${vitals.cursedEnergyIndex} <span style="font-size:15px;color:var(--soft)">(${skillTreeSummary.cursePointsSpent}${statBudget.isLevelSet ? `/${statBudget.cursePointsEarned}` : ''} CP)</span></div>
        <div class="kpi-sub">${vitals.ceCostReduction > 0 ? `Six Eyes -${Math.round(vitals.ceCostReduction * 100)}% CE` : 'Coste CE estándar'}${cpOver ? ' · ⚠ Excede CP' : ''}</div>
      </div>
    </div>

    <div class="stats-layout">
      <section class="panel-std">
        <div class="panel-head">
          <h2>Statistics</h2>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn-ghost" id="btnResetStatsToOne" title="Poner las 7 stats base en 1">Todo a 1</button>
            <button type="button" class="btn-ghost" id="btnMaxStats" title="Repartir puntos disponibles hasta el Stat Cap">Auto-Max (Lv ${statBudget.isLevelSet ? statBudget.level : '?'})</button>
          </div>
        </div>

        <div class="level-budget-card">
          <div class="level-control-row">
            <div class="level-input-group">
              <label for="curseLevelInput">Curse Level (N)</label>
              <input type="number" id="curseLevelInput" class="stat-input-num level-num-input" data-curse-level-input min="1" max="60" placeholder="1–60" value="${statBudget.isLevelSet ? statBudget.level : ''}">
              <div class="level-quick-btns">
                <button type="button" class="btn-ghost btn-xs" data-set-level="1">Lv 1</button>
                <button type="button" class="btn-ghost btn-xs" data-set-level="30">Lv 30</button>
                <button type="button" class="btn-ghost btn-xs" data-set-level="60">Lv 60</button>
              </div>
            </div>
            <div class="level-meta-tags">
              <span class="tag tag-gold">${escapeHtml(entities.grade.name)} · Cap ${gradeCap} (${gradeCostToCap} pts)</span>
              <span class="tag ${cpOver ? 'tag-red' : ''}" title="Los Curse Points son exclusivos del Skill Tree y NO se suman a las stats">CP Skill Tree: ${skillTreeSummary.cursePointsSpent}/${statBudget.isLevelSet ? statBudget.cursePointsEarned : '—'}</span>
            </div>
          </div>

          <input type="range" class="level-slider" data-curse-level-slider min="1" max="60" step="1" value="${statBudget.isLevelSet ? statBudget.level : 1}" aria-label="Selector de Curse Level">

          <div class="ip-metrics-grid">
            <div class="ip-metric">
              <span class="ip-k">1. Disponibles ${statBudget.isLevelSet ? `(Lv ${statBudget.level})` : ''}</span>
              <strong class="ip-v">${statBudget.isLevelSet ? `${fmt(statBudget.availablePoints)} pts` : '—'}</strong>
              <span class="ip-sub">${statBudget.isLevelSet ? `5 + 17×(${statBudget.level}−1) · Bruta: ${fmt(statBudget.rawSumAvailable)}` : 'Ref. Lv 60: 1.008 pts (1.015 bruta)'}</span>
            </div>
            <div class="ip-metric">
              <span class="ip-k">2. Gastados Σ(stat−1)</span>
              <strong class="ip-v">${fmt(statBudget.spent)} pts</strong>
              <span class="ip-sub">Suma bruta base: ${fmt(statBudget.rawSumCurrent)}</span>
            </div>
            <div class="ip-metric">
              <span class="ip-k">3. Balance / Coste Cap</span>
              <strong class="ip-v ${statBudget.isLevelSet ? (statBudget.deficit > 0 ? 'stat-neg' : 'stat-pos') : ''}">
                ${statBudget.isLevelSet ? (statBudget.deficit > 0 ? `−${fmt(statBudget.deficit)} pts` : `+${fmt(statBudget.remaining)} libres`) : '—'}
              </strong>
              <span class="ip-sub">${statBudget.isLevelSet ? `${statBudget.maxStatsAtGradeCap.count} stats a ${gradeCap} + ${fmt(statBudget.maxStatsAtGradeCap.leftover)} sobrantes` : `1→${gradeCap} cuesta ${gradeCostToCap} pts`}</span>
            </div>
          </div>

          <div class="stat-val-banner ${statusClass}">
            <strong>${escapeHtml(statusTitle)}</strong>
            <div>${escapeHtml(statusBody)}</div>
          </div>
          <p class="ip-footnote">Todas las stats base empiezan en <strong>1</strong> (7 pts iniciales incluidos). Subir 1→${gradeCap} cuesta <strong>${gradeCostToCap} pts</strong>. Los bonos <span class="bonus-blue">+X</span> de clan, path, ropa o reliquias <strong>no cuentan</strong> en los Investment Points. Los Curse Points (<strong>2×(N−1)</strong>) son solo para el Skill Tree.</p>
        </div>

        ${GAME_DATA.stats.map((st) => {
          const s = stats[st.id];
          const isLockedZero = s.cap === 0;
          const bonusParts = [];
          if (s.clanMod !== 0) bonusParts.push(`Clan ${s.clanMod > 0 ? '+' : ''}${s.clanMod}`);
          if (s.pathMod !== 0) bonusParts.push(`Path ${s.pathMod > 0 ? '+' : ''}${s.pathMod}`);
          if (s.gearMod !== 0) bonusParts.push(`Equipo ${s.gearMod > 0 ? '+' : ''}${s.gearMod}`);
          const bonusText = s.bonusMod === 0
            ? 'Sin bonos'
            : `<span class="bonus-blue">${s.bonusMod > 0 ? '+' : ''}${s.bonusMod}</span>${bonusParts.length ? ` (${bonusParts.join(', ')})` : ''}`;

          return `
            <div class="stat-row ${s.isOverCap ? 'over-cap' : ''} ${s.isBelowMin ? 'below-min' : ''}">
              <div class="stat-row-top">
                <div class="stat-title-block">
                  <strong>${escapeHtml(s.label)}</strong>
                  <span class="stat-short-tag">${st.short}</span>
                  ${diff ? formatDelta(diff.stats[st.id]) : ''}
                  ${s.isOverCap ? `<span class="tag tag-red">EXCEDE CAP ${s.cap}</span>` : ''}
                  ${s.isBelowMin ? `<span class="tag tag-gold">MÍN ${s.minBase}</span>` : ''}
                </div>
                <div class="stat-controls">
                  <div class="stat-step-btns">
                    <button type="button" class="btn-ghost btn-xs" data-stat-step="${st.id}:-10" ${isLockedZero ? 'disabled' : ''}>−10</button>
                    <button type="button" class="btn-ghost btn-xs" data-stat-step="${st.id}:-1" ${isLockedZero ? 'disabled' : ''}>−1</button>
                    <input type="number" class="stat-input-num" data-stat-input="${s.id}" min="0" max="999" value="${s.allocated}" ${isLockedZero ? 'disabled' : ''} aria-label="Base ${escapeHtml(s.label)}">
                    <button type="button" class="btn-ghost btn-xs" data-stat-step="${st.id}:1" ${isLockedZero ? 'disabled' : ''}>+1</button>
                    <button type="button" class="btn-ghost btn-xs" data-stat-step="${st.id}:10" ${isLockedZero ? 'disabled' : ''}>+10</button>
                    <button type="button" class="btn-ghost btn-xs" data-stat-max="${st.id}" ${isLockedZero ? 'disabled' : ''} title="Subir hasta el tope del grado o puntos libres">Max</button>
                  </div>
                  <div class="stat-total-readout" title="Total efectivo (Base + Bonos)">
                    ${s.bonusMod !== 0 ? `<span class="bonus-blue">${s.bonusMod > 0 ? '+' : ''}${s.bonusMod}</span>` : ''}
                    <strong>${s.total}</strong><span style="color:var(--dim)">/${s.cap}</span>
                  </div>
                </div>
              </div>
              <div class="stat-bar-track"><div class="stat-bar-fill ${s.isOverCap ? 'over' : ''}" style="width:${s.pctOfCap}%"></div></div>
              <div class="stat-row-sub">
                <span>Base: <strong>${s.allocated}</strong> · Coste: <strong>${s.pointsSpent} pts</strong>${s.cap > 0 ? ` (${s.costToCap} máx.)` : ' (bloqueada por Path)'} · Bonos (no cuentan): ${bonusText}</span>
                <span>${s.pctOfCap}%</span>
              </div>
            </div>
          `;
        }).join('')}

        <div class="panel-head" style="margin-top:16px"><h2>Builds Guardadas</h2><span class="panel-sub">${compRef ? `VS: ${escapeHtml(compRef.name)}` : 'Comparador +/-'}</span></div>
        ${state.savedBuilds.length ? state.savedBuilds.map((entry) => {
          const isCmp = state.compareId === entry.id;
          const c = calculateBuild(entry.build);
          return `
            <div class="saved-item ${isCmp ? 'comparing' : ''}">
              <div>
                <div style="font-weight:700">${escapeHtml(entry.name)}</div>
                <div style="font-size:11.5px;color:var(--dim)">${c.statBudget.isLevelSet ? `Lv ${c.statBudget.level}` : 'Lv ?'} · ${escapeHtml(c.entities.clan?.name || 'None')} · ${escapeHtml(c.entities.technique?.name || 'None')} · ${c.statBudget.spent} IP · ${c.skillTreeSummary.cursePointsSpent} CP</div>
              </div>
              <div style="display:flex;gap:4px">
                <button type="button" class="btn-ghost" data-load-saved="${entry.id}">Cargar</button>
                <button type="button" class="${isCmp ? 'btn-gold' : 'btn-ghost'}" data-compare-saved="${entry.id}">${isCmp ? 'VS ON' : 'Comparar'}</button>
                <button type="button" class="btn-danger" data-delete-saved="${entry.id}">×</button>
              </div>
            </div>
          `;
        }).join('') : '<p class="opt-desc">Guarda builds arriba para compararlas.</p>'}
      </section>

      <aside class="panel-std">
        <div class="panel-head"><h2>Cómo se calcula</h2><span class="panel-sub">Auditoría</span></div>
        <div class="val-box warning" style="margin-top:0">
          <strong>Vows (${vowsSummary.activeCount}):</strong> CT +${vowsSummary.ctDmgPct}% · Físico +${vowsSummary.physDmgPct}% · DR +${vowsSummary.drPct}% · CE +${vowsSummary.ceBonusPct}% · BF ${vowsSummary.bfFreq.toFixed(1)}x
          ${vowsSummary.penalties.length ? `<div style="color:var(--red);margin-top:2px">Penalizaciones: ${escapeHtml(vowsSummary.penalties.join(' | '))}</div>` : ''}
        </div>

        <div class="audit-toggles">
          <label class="toggle-chip"><input type="checkbox" data-combat-toggle="conditionalBuffs" ${t.conditionalBuffs ? 'checked' : ''}> Buffs condicionales</label>
          <label class="toggle-chip"><input type="checkbox" data-combat-toggle="infinityActive" ${t.infinityActive ? 'checked' : ''}> Infinity (-33%)</label>
          <label class="toggle-chip"><input type="checkbox" data-combat-toggle="daylightActive" ${t.daylightActive ? 'checked' : ''}> Luz solar</label>
          <label class="toggle-chip"><input type="checkbox" data-combat-toggle="vsSorcerer" ${t.vsSorcerer ? 'checked' : ''}> Vs Hechicero</label>
          <label class="toggle-chip"><input type="checkbox" data-combat-toggle="vsLowHpPlayer" ${t.vsLowHpPlayer ? 'checked' : ''}> PvP &lt;40% HP</label>
        </div>

        <h4 style="margin:6px 0 4px;font-size:11px;text-transform:uppercase;color:var(--gold)">Daño Físico / Arma</h4>
        ${renderSteps(breakdown.physical)}

        <h4 style="margin:10px 0 4px;font-size:11px;text-transform:uppercase;color:var(--gold)">Daño de Técnica Maldita</h4>
        ${renderSteps(breakdown.technique)}

        <details style="margin-top:10px;border-top:1px solid var(--line);padding-top:8px">
          <summary style="cursor:pointer;font-size:12.5px;color:var(--gold);font-weight:600">Ajustar constantes pendientes</summary>
          <div class="formula-grid">
            <label class="formula-field"><span>Daño base CT</span><input class="field-input" type="number" data-formula-key="baseTechniqueMoveDmg" min="1" max="500" value="${f.baseTechniqueMoveDmg}"></label>
            <label class="formula-field"><span>Fallback Arma</span><input class="field-input" type="number" data-formula-key="baseWeaponDmgFallback" min="1" max="500" value="${f.baseWeaponDmgFallback}"></label>
            <label class="formula-field"><span>Escalado OUT</span><input class="field-input" type="number" data-formula-key="outputScalingPerPoint" step="0.001" value="${f.outputScalingPerPoint}"></label>
            <label class="formula-field"><span>Escalado STR</span><input class="field-input" type="number" data-formula-key="strengthScalingPerPoint" step="0.001" value="${f.strengthScalingPerPoint}"></label>
            <label class="formula-field"><span>DEF objetivo</span><input class="field-input" type="number" data-formula-key="targetDefense" step="10" value="${f.targetDefense}"></label>
            <label class="formula-field"><span>Constante DEF K</span><input class="field-input" type="number" data-formula-key="defenseMitigationK" step="10" value="${f.defenseMitigationK}"></label>
            <label class="formula-field"><span>Mult. BF (x)</span><input class="field-input" type="number" data-formula-key="blackFlashMultiplier" step="0.1" value="${f.blackFlashMultiplier}"></label>
            <label class="formula-field"><span>Apilamiento</span><select class="field-input" data-formula-key="stackingMode"><option value="additive" ${f.stackingMode === 'additive' ? 'selected' : ''}>Aditivo</option><option value="multiplicative" ${f.stackingMode === 'multiplicative' ? 'selected' : ''}>Multiplicativo</option></select></label>
          </div>
        </details>
      </aside>
    </div>
  `;
}

/* =========================================================
   VISTA 5: VOWS
   ========================================================= */
function renderVowsView(calc) {
  const vs = calc.vowsSummary;
  const v = state.build.vows;

  els.viewRoot.innerHTML = `
    <section class="panel-std">
      <div class="panel-head"><h2>Binding Vows</h2><span class="panel-sub">MAX 12 LINKS / VOW · CT CAP +75% · DR CAP +40% · BF 2.0X</span></div>

      <div class="vows-summary-bar">
        <span><strong>${vs.activeCount} activos</strong> · Links: ${vs.totalLinks} · CT +${vs.ctDmgPct}% · Físico +${vs.physDmgPct}% · DR +${vs.drPct}% · CE +${vs.ceBonusPct}% · BF ${vs.bfFreq.toFixed(1)}x</span>
        ${vs.penalties.length ? `<span class="tag tag-red">${escapeHtml(vs.penalties.join(' · '))}</span>` : '<span class="tag tag-good">Sin penalizaciones numéricas</span>'}
      </div>

      <div class="vows-grid">
        ${GAME_DATA.bindingVows.catalog.map((vw) => {
          const sel = state.build.equippedVows.includes(vw.id);
          return `
            <article class="opt ${sel ? 'selected' : ''}" aria-pressed="${sel}" data-toggle-vow="${vw.id}">
              ${iconTag('assets/icons/vow.svg', vw.name)}
              <div>
                <div class="opt-top">
                  <h3 class="opt-title">${escapeHtml(vw.name)}</h3>
                  <span class="opt-cost"><span class="sq"></span>${vw.linksEarned}</span>
                </div>
                <div style="display:flex;gap:4px;margin-top:3px">
                  <span class="tag">${escapeHtml(vw.trigger)}</span>
                  <span class="tag ${vw.pendingLinks ? 'tag-gold' : 'tag-good'}">${vw.pendingLinks ? 'Links pend' : 'Confirmado'}</span>
                </div>
                <div class="vow-split">
                  <div class="vow-half give"><span class="vow-half-kicker">Give Up</span>${escapeHtml(vw.giveUp)}</div>
                  <div class="vow-half ask"><span class="vow-half-kicker">Ask For</span>${escapeHtml(vw.askFor)}</div>
                </div>
                <div class="vow-penalty"><strong>Penalización:</strong> ${escapeHtml(vw.penaltyText)}</div>
              </div>
            </article>
          `;
        }).join('')}
      </div>

      <details class="panel-std" style="margin-bottom:14px">
        <summary style="cursor:pointer;font-family:var(--game-font);font-size:14px;color:var(--gold)">Ajuste manual adicional de Vows (Sliders)</summary>
        <div style="margin-top:10px">
          <div class="vow-slider-row"><label>Extra Daño CT (tope +75%)</label><strong>+${v.ctDmg}%</strong><input type="range" data-vow-field="ctDmg" min="0" max="75" step="5" value="${v.ctDmg}"></div>
          <div class="vow-slider-row"><label>Extra Daño Físico</label><strong>+${v.physDmg}%</strong><input type="range" data-vow-field="physDmg" min="0" max="75" step="5" value="${v.physDmg}"></div>
          <div class="vow-slider-row"><label>Extra DR (tope +40%)</label><strong>+${v.dr}%</strong><input type="range" data-vow-field="dr" min="0" max="40" step="5" value="${v.dr}"></div>
          <div class="vow-slider-row"><label>Extra CE</label><strong>+${v.ceBonus}%</strong><input type="range" data-vow-field="ceBonus" min="0" max="90" step="5" value="${v.ceBonus}"></div>
          <div class="vow-slider-row"><label>Frecuencia BF (tope 2.0x)</label><strong>${Number(v.bfFreq).toFixed(1)}x</strong><input type="range" data-vow-field="bfFreq" min="1" max="2" step="0.1" value="${v.bfFreq}"></div>
        </div>
      </details>

      <div class="panel-head"><h2>Status Effects</h2><span class="panel-sub">TRELLO OFICIAL</span></div>
      <div class="status-grid">
        ${GAME_DATA.statusEffects.map((st) => {
          const act = state.build.activeStatuses.includes(st.id);
          return `
            <button type="button" class="opt ${act ? 'selected' : ''}" aria-pressed="${act}" data-toggle-status="${st.id}">
              ${iconTag('assets/icons/vow.svg', st.name)}
              <div>
                <h3 class="opt-title">${escapeHtml(st.name)}</h3>
                <p class="opt-desc">${escapeHtml(st.desc)}</p>
              </div>
            </button>
          `;
        }).join('')}
      </div>
    </section>
  `;
}

/* =========================================================
   ACCIONES & EVENTOS
   ========================================================= */
function applyPreset(presetId) {
  const preset = GAME_DATA.presets.find((p) => p.id === presetId);
  if (!preset) return;
  const empty = createEmptyBuild();
  state.build = {
    ...empty,
    ...JSON.parse(JSON.stringify(preset.build)),
    allocatedStats: { ...empty.allocatedStats, ...(preset.build.allocatedStats || {}) }
  };
  state.activePresetId = presetId;
  state.skillTree.inspectedNodeId = null;
  pruneInvalidSkillNodes();
  renderAll();
  showToast(`Preset "${preset.name}" cargado`);
}

function equipItem(type, id) {
  state.activePresetId = null;
  if (type === 'clan') state.build.clanId = state.build.clanId === id ? null : id;
  else if (type === 'path') {
    state.build.pathId = state.build.pathId === id ? null : id;
    const activePath = GAME_DATA.paths.find((x) => x.id === state.build.pathId);
    if (activePath && !activePath.allowsTechnique) state.build.techniqueId = null;
    if (activePath?.id === 'no_cursed_energy') {
      state.build.allocatedStats.output = 0;
      state.build.allocatedStats.reserves = 0;
    } else {
      for (const st of GAME_DATA.stats) {
        if ((state.build.allocatedStats[st.id] ?? 0) === 0) state.build.allocatedStats[st.id] = 1;
      }
    }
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
    if (existing >= 0 && !state.activeSlotTarget) state.build.weapons[existing] = null;
    else {
      const idx = state.activeSlotTarget?.type === 'weapon' ? state.activeSlotTarget.index : (state.build.weapons[0] ? (state.build.weapons[1] ? 0 : 1) : 0);
      state.build.weapons[idx] = id;
      state.activeSlotTarget = null;
    }
  } else if (type === 'accessory') {
    const existing = state.build.accessories.indexOf(id);
    if (existing >= 0 && !state.activeSlotTarget) state.build.accessories[existing] = null;
    else {
      const idx = state.activeSlotTarget?.type === 'accessory' ? state.activeSlotTarget.index : (() => { const e = state.build.accessories.findIndex((x) => !x); return e >= 0 ? e : 0; })();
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
  state.activePresetId = null;
  const idx = arr.indexOf(id);
  if (idx >= 0) arr.splice(idx, 1);
  else arr.push(id);
}

function performFullBuildReset() {
  state.build = createEmptyBuild();
  state.activePresetId = null;
  state.activeSlotTarget = null;
  state.skillTree.inspectedNodeId = null;
  saveCurrentBuild(state.build);
  if (window.location.hash) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  renderAll();
  showToast('Build reiniciada por completo (Curse Level 1, stats base en 1 y 5 pts libres)');
}

async function copyShareLink() {
  const hash = encodeBuildToHash(state.build);
  const fullUrl = `${window.location.origin}${window.location.pathname}${hash}`;
  window.history.replaceState(null, '', hash);
  try {
    await navigator.clipboard.writeText(fullUrl);
    showToast('Enlace #build= copiado al portapapeles');
  } catch {
    showToast('Enlace #build= actualizado en la barra');
  }
}

async function copyAsText() {
  const txt = buildPlainTextSummary(calculateBuild(state.build));
  try {
    await navigator.clipboard.writeText(txt);
    showToast('Build copiada como texto');
  } catch {
    showToast('No se pudo acceder al portapapeles');
  }
}

function bindEvents() {
  const switchView = (e) => {
    const btn = e.target.closest('[data-view]');
    if (!btn) return;
    state.activeView = btn.dataset.view;
    renderAll();
  };
  els.mainViewTabs.addEventListener('click', switchView);
  els.mobileDock.addEventListener('click', switchView);

  els.buildNameInput.addEventListener('input', (e) => {
    state.build.name = e.target.value;
    saveCurrentBuild(state.build);
  });
  els.selectGrade.addEventListener('change', (e) => {
    state.build.gradeId = e.target.value;
    renderAll();
  });

  const openResetModal = () => {
    if (typeof els.resetConfirmDialog.showModal === 'function') els.resetConfirmDialog.showModal();
    else if (window.confirm('¿Reiniciar toda la build (todo vacío y stats en 0)?')) performFullBuildReset();
  };
  document.getElementById('btnResetBuild').addEventListener('click', openResetModal);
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
  document.getElementById('btnShareUrl').addEventListener('click', copyShareLink);
  document.getElementById('btnCopyText').addEventListener('click', copyAsText);
  document.getElementById('btnExportJson').addEventListener('click', () => {
    exportBuildAsJSON(state.build);
    showToast('Build exportada en JSON');
  });
  document.getElementById('inputImportJson').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      state.build = parseImportedJSON(await file.text());
      state.activePresetId = null;
      pruneInvalidSkillNodes();
      renderAll();
      showToast('Build importada correctamente');
    } catch (err) {
      showToast(`Error JSON: ${err.message}`);
    } finally {
      e.target.value = '';
    }
  });

  document.addEventListener('click', (e) => {
    if (e.target.id === 'btnAsideShare') { copyShareLink(); return; }
    if (e.target.id === 'btnAsideCopyText') { copyAsText(); return; }
    if (e.target.id === 'btnAsideReset') { openResetModal(); return; }

    const presetBtn = e.target.closest('[data-preset]');
    if (presetBtn) { applyPreset(presetBtn.dataset.preset); return; }

    const dropPerk = e.target.closest('[data-fix-drop-perk]');
    if (dropPerk) { toggleArray(state.build.perks, dropPerk.dataset.fixDropPerk); renderAll(); return; }
    const addFlaw = e.target.closest('[data-fix-add-flaw]');
    if (addFlaw) { toggleArray(state.build.flaws, addFlaw.dataset.fixAddFlaw); renderAll(); return; }

    const jump = e.target.closest('[data-view-jump]');
    if (jump) { state.activeView = jump.dataset.viewJump; renderAll(); return; }

    const cTab = e.target.closest('[data-creator-tab]');
    if (cTab) { state.creatorTab = cTab.dataset.creatorTab; renderCreatorView(calculateBuild(state.build)); return; }

    const pick = e.target.closest('[data-pick]');
    if (pick) { const [t, id] = pick.dataset.pick.split(':'); equipItem(t, id); return; }

    const perk = e.target.closest('[data-toggle-perk]');
    if (perk) { toggleArray(state.build.perks, perk.dataset.togglePerk); renderAll(); return; }
    const flaw = e.target.closest('[data-toggle-flaw]');
    if (flaw) { toggleArray(state.build.flaws, flaw.dataset.toggleFlaw); renderAll(); return; }

    const invTab = e.target.closest('[data-inv-tab]');
    if (invTab) { state.invTab = invTab.dataset.invTab; renderInventoryView(calculateBuild(state.build)); return; }
    const clearBtn = e.target.closest('[data-clear-slot]');
    if (clearBtn) {
      e.stopPropagation();
      const [t, iStr] = clearBtn.dataset.clearSlot.split(':');
      if (t === 'weapon') state.build.weapons[Number(iStr)] = null;
      if (t === 'accessory') state.build.accessories[Number(iStr)] = null;
      if (t === 'clothing') state.build.clothingId = null;
      renderAll();
      return;
    }
    const slotTarget = e.target.closest('[data-slot-target]');
    if (slotTarget) {
      const [t, iStr] = slotTarget.dataset.slotTarget.split(':');
      state.activeSlotTarget = { type: t, index: Number(iStr) };
      state.invTab = t === 'weapon' ? 'weapons' : t === 'accessory' ? 'accessories' : 'clothing';
      renderInventoryView(calculateBuild(state.build));
      return;
    }
    const insp = e.target.closest('[data-inspect-item]');
    if (insp) {
      const [t, id] = insp.dataset.inspectItem.split(':');
      state.invInspected = { type: t, id };
      renderInventoryView(calculateBuild(state.build));
      return;
    }
    const eq = e.target.closest('[data-equip-inspected]');
    if (eq) { const [t, id] = eq.dataset.equipInspected.split(':'); equipItem(t, id); return; }

    const stB = e.target.closest('[data-st-branch]');
    if (stB) {
      state.skillTree.branch = stB.dataset.stBranch;
      state.skillTree.inspectedNodeId = null;
      state.skillTree.tx = 0; state.skillTree.ty = 0; state.skillTree.scale = 1;
      renderSkillTreeView(calculateBuild(state.build));
      return;
    }
    const tNode = e.target.closest('[data-toggle-node]');
    if (tNode) { toggleSkillNode(tNode.dataset.toggleNode); return; }
    const tDiam = e.target.closest('[data-toggle-diamond]');
    if (tDiam) { toggleSkillDiamond(tDiam.dataset.toggleDiamond); return; }

    const vow = e.target.closest('[data-toggle-vow]');
    if (vow) { toggleArray(state.build.equippedVows, vow.dataset.toggleVow); renderAll(); return; }
    const status = e.target.closest('[data-toggle-status]');
    if (status) { toggleArray(state.build.activeStatuses, status.dataset.toggleStatus); renderAll(); return; }

    const lvBtn = e.target.closest('[data-set-level]');
    if (lvBtn) {
      state.build.curseLevel = normalizeCurseLevel(lvBtn.dataset.setLevel);
      renderAll();
      return;
    }
    const statStepBtn = e.target.closest('[data-stat-step]');
    if (statStepBtn) {
      const [statId, deltaStr] = statStepBtn.dataset.statStep.split(':');
      const delta = Number(deltaStr);
      const c = calculateBuild(state.build);
      const s = c.stats[statId];
      if (!s || s.cap === 0) return;
      const next = Math.max(s.baseStart, Math.min(s.cap, s.allocated + delta));
      state.build.allocatedStats[statId] = next;
      renderAll();
      return;
    }
    const statMaxBtn = e.target.closest('[data-stat-max]');
    if (statMaxBtn) {
      const statId = statMaxBtn.dataset.statMax;
      const c = calculateBuild(state.build);
      const s = c.stats[statId];
      if (!s || s.cap === 0) return;
      if (c.statBudget.isLevelSet) {
        const freeWithCurrent = Math.max(0, c.statBudget.availablePoints - (c.statBudget.spent - s.pointsSpent));
        state.build.allocatedStats[statId] = Math.max(s.baseStart, Math.min(s.cap, s.baseStart + freeWithCurrent));
      } else {
        state.build.allocatedStats[statId] = s.cap;
      }
      renderAll();
      return;
    }
    if (e.target.id === 'btnResetStatsToOne') {
      const c = calculateBuild(state.build);
      for (const st of GAME_DATA.stats) {
        state.build.allocatedStats[st.id] = c.stats[st.id].cap === 0 ? 0 : 1;
      }
      renderAll();
      showToast('Stats base reiniciadas a 1 (todos los Investment Points libres)');
      return;
    }
    if (e.target.id === 'btnMaxStats') {
      const c = calculateBuild(state.build);
      if (!c.statBudget.isLevelSet) {
        showToast('Indica primero tu Curse Level exacto (1–60) para repartir puntos');
        return;
      }
      let pool = c.statBudget.availablePoints;
      for (const st of GAME_DATA.stats) {
        const s = c.stats[st.id];
        if (s.cap === 0) {
          state.build.allocatedStats[st.id] = 0;
          continue;
        }
        const canAdd = Math.max(0, Math.min(s.costToCap, pool));
        state.build.allocatedStats[st.id] = s.baseStart + canAdd;
        pool -= canAdd;
      }
      renderAll();
      showToast(`Puntos de nivel ${c.statBudget.level} repartidos hasta el tope de ${c.entities.grade.name}`);
      return;
    }
    const loadS = e.target.closest('[data-load-saved]');
    if (loadS) {
      const entry = state.savedBuilds.find((b) => b.id === loadS.dataset.loadSaved);
      if (entry) { state.build = JSON.parse(JSON.stringify(entry.build)); state.activePresetId = null; pruneInvalidSkillNodes(); renderAll(); showToast(`"${entry.name}" cargada`); }
      return;
    }
    const cmpS = e.target.closest('[data-compare-saved]');
    if (cmpS) { state.compareId = state.compareId === cmpS.dataset.compareSaved ? null : cmpS.dataset.compareSaved; renderAll(); return; }
    const delS = e.target.closest('[data-delete-saved]');
    if (delS) {
      state.savedBuilds = deleteSavedBuild(delS.dataset.deleteSaved);
      if (state.compareId === delS.dataset.deleteSaved) state.compareId = null;
      renderAll();
      showToast('Build eliminada');
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'invSearchInput') { state.invSearch = e.target.value; renderInventoryView(calculateBuild(state.build)); return; }
    if (e.target.dataset?.curseLevelSlider !== undefined) {
      state.build.curseLevel = normalizeCurseLevel(e.target.value);
      renderAll();
      const slider = document.querySelector('[data-curse-level-slider]');
      if (slider) slider.focus();
      return;
    }
    if (e.target.dataset?.curseLevelInput !== undefined) {
      const raw = e.target.value;
      const selStart = e.target.selectionStart;
      state.build.curseLevel = raw === '' ? null : normalizeCurseLevel(raw);
      renderAll();
      const inp = document.getElementById('curseLevelInput');
      if (inp) {
        inp.focus();
        try { if (selStart !== null) inp.setSelectionRange(selStart, selStart); } catch {}
      }
      return;
    }
    const statKey = e.target.dataset?.statInput;
    if (statKey) {
      const raw = e.target.value;
      const parsed = Math.floor(Number(raw));
      state.build.allocatedStats[statKey] = raw === '' ? 1 : (Number.isFinite(parsed) ? Math.max(0, parsed) : 1);
      renderAll();
      const inp = document.querySelector(`[data-stat-input="${statKey}"]`);
      if (inp) {
        inp.focus();
        const len = inp.value.length;
        try { inp.setSelectionRange(len, len); } catch {}
      }
      return;
    }
    const vowField = e.target.dataset?.vowField;
    if (vowField) { state.build.vows[vowField] = Number(e.target.value || 0); renderAll(); return; }
    const fKey = e.target.dataset?.formulaKey;
    if (fKey && e.target.tagName === 'INPUT') { state.build.formula[fKey] = Number(e.target.value || 0); renderAll(); }
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'selectLifeModeInline') { state.build.lifeMode = e.target.value; renderAll(); return; }
    if (e.target.id === 'selectSpecialInline') { equipItem('special', e.target.value || null); return; }
    if (e.target.id === 'toggleVanity') { state.build.vanityMode = e.target.checked; renderAll(); return; }
    if (e.target.id === 'invRaritySelect') { state.invRarity = e.target.value; renderInventoryView(calculateBuild(state.build)); return; }
    const tKey = e.target.dataset?.combatToggle;
    if (tKey) { state.build.toggles[tKey] = e.target.checked; renderAll(); return; }
    const fKey = e.target.dataset?.formulaKey;
    if (fKey && e.target.tagName === 'SELECT') { state.build.formula[fKey] = e.target.value; renderAll(); }
  });

  window.addEventListener('hashchange', () => {
    const fromHash = decodeBuildFromHash(window.location.hash);
    if (fromHash) { state.build = fromHash; pruneInvalidSkillNodes(); renderAll(); showToast('Build cargada desde #build='); }
  });
}

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) { els.swStatus.textContent = 'Sin soporte SW'; return; }
  try {
    await navigator.serviceWorker.register('./sw.js');
    els.swStatus.textContent = 'PWA Offline lista (v6)';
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
