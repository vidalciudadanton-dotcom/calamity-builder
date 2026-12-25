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

const state = {
  build: createDefaultBuild(),
  activeTab: 'clans',
  activeSlotTarget: null,
  searchQuery: '',
  rarityFilter: 'all',
  compareId: null,
  savedBuilds: [],
  skillTreeView: {
    scale: 1,
    tx: 0,
    ty: 0,
    inspectedNodeId: 'start'
  }
};

const els = {
  budgetHeader: document.getElementById('budgetHeader'),
  budgetCounter: document.getElementById('budgetCounter'),
  budgetSub: document.getElementById('budgetSub'),
  headerCpSpent: document.getElementById('headerCpSpent'),
  headerVowCount: document.getElementById('headerVowCount'),
  buildNameInput: document.getElementById('buildNameInput'),
  selectLifeMode: document.getElementById('selectLifeMode'),
  selectGrade: document.getElementById('selectGrade'),
  validationsBox: document.getElementById('validationsBox'),
  coreSlots: document.getElementById('coreSlots'),
  weaponSlots: document.getElementById('weaponSlots'),
  weaponCapacityMeta: document.getElementById('weaponCapacityMeta'),
  gearSlots: document.getElementById('gearSlots'),
  toggleVanity: document.getElementById('toggleVanity'),
  sukunaFingersBox: document.getElementById('sukunaFingersBox'),
  sukunaFingersVal: document.getElementById('sukunaFingersVal'),
  rangeSukunaFingers: document.getElementById('rangeSukunaFingers'),
  activeTraitsChips: document.getElementById('activeTraitsChips'),
  savedBuildsList: document.getElementById('savedBuildsList'),
  compareStatusBadge: document.getElementById('compareStatusBadge'),
  compareIndicator: document.getElementById('compareIndicator'),
  catalogTabs: document.getElementById('catalogTabs'),
  catalogToolbar: document.getElementById('catalogToolbar'),
  catalogSearch: document.getElementById('catalogSearch'),
  rarityFilters: document.getElementById('rarityFilters'),
  activeSlotBanner: document.getElementById('activeSlotBanner'),
  catalogContent: document.getElementById('catalogContent'),
  combatKpis: document.getElementById('combatKpis'),
  statBarsList: document.getElementById('statBarsList'),
  vowAuditStrip: document.getElementById('vowAuditStrip'),
  combatToggles: document.getElementById('combatToggles'),
  breakdownPhysical: document.getElementById('breakdownPhysical'),
  breakdownTechnique: document.getElementById('breakdownTechnique'),
  formulaInputs: document.getElementById('formulaInputs'),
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

function formatDelta(val, suffix = '') {
  if (val === null || val === undefined) return '';
  if (val === 0) return `<span class="delta-badge zero">±0${suffix}</span>`;
  const cls = val > 0 ? 'pos' : 'neg';
  const sign = val > 0 ? '+' : '';
  return `<span class="delta-badge ${cls}">${sign}${val}${suffix}</span>`;
}

function iconTag(src, alt) {
  const safeSrc = src ? `./${src.replace(/^\.\//, '')}` : FALLBACK_ICON;
  return `<img src="${escapeHtml(safeSrc)}" alt="${escapeHtml(alt)}" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_ICON}'">`;
}

function initStaticSelectors() {
  els.selectLifeMode.innerHTML = GAME_DATA.lifeModes
    .map((m) => `<option value="${m.id}">${escapeHtml(m.name)}</option>`)
    .join('');

  els.selectGrade.innerHTML = GAME_DATA.grades
    .map((g) => `<option value="${g.id}">${escapeHtml(g.name)} (Cap ${g.statCap} · ${g.baseHp} HP)</option>`)
    .join('');

  const filterButtons = [
    `<button type="button" class="rarity-pill active" data-rarity="all">Todas</button>`,
    ...Object.values(GAME_DATA.rarities).map(
      (r) =>
        `<button type="button" class="rarity-pill" data-rarity="${r.id}" style="--pill-color:${r.color};--pill-bg:${r.bg}">${escapeHtml(r.label)}</button>`
    )
  ];
  els.rarityFilters.innerHTML = filterButtons.join('');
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

function renderAll() {
  saveCurrentBuild(state.build);
  const calc = calculateBuild(state.build);
  const compRef = getCompareCalculation();
  const diff = compRef ? compareBuilds(calc, compRef.calc) : null;

  renderHeader(calc);
  renderLoadout(calc);
  renderCatalog(calc);
  renderStatsAndCombat(calc, diff, compRef);
  renderSavedBuilds();
}

function renderHeader(calc) {
  const { budget, skillTreeSummary, vowsSummary } = calc;
  els.budgetCounter.textContent = `${budget.remaining} LEFT OF ${budget.totalBudget}`;
  els.budgetSub.textContent = `${budget.spent.total} gastados · +${budget.flawRefundCapped} pts por Flaws`;
  els.budgetHeader.classList.toggle('over-budget', budget.isOverBudget);

  els.headerCpSpent.textContent = `${skillTreeSummary.cursePointsSpent} CP`;
  els.headerVowCount.textContent = `${vowsSummary.activeCount} activos`;

  if (document.activeElement !== els.buildNameInput) {
    els.buildNameInput.value = state.build.name || '';
  }
  els.selectLifeMode.value = state.build.lifeMode;
  els.selectGrade.value = state.build.gradeId;
  els.toggleVanity.checked = Boolean(state.build.vanityMode);
}

function renderLoadout(calc) {
  const { entities, validations } = calc;

  els.validationsBox.innerHTML = validations
    .map((v) => `<div class="val-item ${v.level}">${escapeHtml(v.text)}</div>`)
    .join('');

  const coreList = [
    { tab: 'clans', kicker: 'Clan', item: entities.clan, sub: `${calc.budget.spent.clan} pts` },
    { tab: 'paths', kicker: 'Path', item: entities.path, sub: `${calc.budget.spent.path} pts` },
    { tab: 'techniques', kicker: 'Técnica', item: entities.technique, sub: `${calc.budget.spent.technique} pts` },
    { tab: 'specials', kicker: 'Special', item: entities.special, sub: `${entities.special.odds} roll` }
  ];

  els.coreSlots.innerHTML = coreList
    .map((s) => {
      const r = rarityObj(s.item.rarity);
      return `
        <button type="button" class="equip-slot" data-open-tab="${s.tab}" style="--slot-border:${r.border}">
          ${iconTag(s.item.icon, s.item.name)}
          <span class="slot-text">
            <span class="slot-kicker">${s.kicker}</span>
            <span class="slot-name">${escapeHtml(s.item.name)}</span>
            <span class="slot-sub">${escapeHtml(s.sub)}</span>
          </span>
        </button>
      `;
    })
    .join('');

  const showFingers = entities.special.id === 'sukunas_vessel' && entities.technique.id === 'shrine';
  els.sukunaFingersBox.hidden = !showFingers;
  if (showFingers) {
    const fCount = Number(state.build.sukunaFingers || 0);
    els.rangeSukunaFingers.value = String(fCount);
    els.sukunaFingersVal.textContent = `${fCount} / 20 (+${(fCount * 1.5).toFixed(1)}%)`;
  }

  const extraCaps = [];
  if (entities.technique.addsRikaStorage) extraCaps.push('Stored in Rika: +10 slots');
  if (entities.path.weaponSlots) extraCaps.push(`Path: hasta ${entities.path.weaponSlots} tools`);
  els.weaponCapacityMeta.textContent = extraCaps.length ? extraCaps.join(' · ') : '2 slots activos';

  els.weaponSlots.innerHTML = [0, 1]
    .map((idx) => {
      const w = entities.equippedWeapons[idx];
      const r = w ? rarityObj(w.rarity) : null;
      const isTarget = state.activeSlotTarget?.type === 'weapon' && state.activeSlotTarget.index === idx;
      return `
        <div class="equip-slot ${isTarget ? 'active-target' : ''}" role="button" tabindex="0" data-slot-type="weapon" data-slot-index="${idx}" style="--slot-border:${r ? r.border : 'var(--border-strong)'}">
          ${iconTag(w ? w.icon : 'assets/icons/weapon.svg', w ? w.name : 'Vacío')}
          <span class="slot-text">
            <span class="slot-kicker">Arma ${idx + 1}</span>
            <span class="slot-name">${w ? escapeHtml(w.name) : 'Vacío'}</span>
            <span class="slot-sub">${w ? (w.cardStats.damage ? `${w.cardStats.damage} DMG` : 'Stats pendientes') : 'Clic para equipar'}</span>
          </span>
          ${w ? `<button type="button" class="slot-clear" data-clear-slot="weapon:${idx}" title="Quitar arma">×</button>` : ''}
        </div>
      `;
    })
    .join('');

  const accHtml = [0, 1, 2].map((idx) => {
    const acc = entities.equippedAccessories[idx];
    const r = acc ? rarityObj(acc.rarity) : null;
    const isTarget = state.activeSlotTarget?.type === 'accessory' && state.activeSlotTarget.index === idx;
    return `
      <div class="equip-slot ${isTarget ? 'active-target' : ''}" role="button" tabindex="0" data-slot-type="accessory" data-slot-index="${idx}" style="--slot-border:${r ? r.border : 'var(--border-strong)'}">
        ${iconTag(acc ? acc.icon : 'assets/icons/accessory.svg', acc ? acc.name : 'Accesorio')}
        <span class="slot-text">
          <span class="slot-kicker">Accesorio ${idx + 1}</span>
          <span class="slot-name">${acc ? escapeHtml(acc.name) : 'Vacío'}</span>
          <span class="slot-sub">${acc ? (acc.pendingConfirm ? 'Stats pendientes' : Object.entries(acc.stats).map(([k, v]) => `${v > 0 ? '+' : ''}${v} ${k.slice(0, 3).toUpperCase()}`).join(' ')) : 'Clic para equipar'}</span>
        </span>
        ${acc ? `<button type="button" class="slot-clear" data-clear-slot="accessory:${idx}" title="Quitar accesorio">×</button>` : ''}
      </div>
    `;
  });

  const cloth = entities.clothing;
  const clothR = cloth ? rarityObj(cloth.rarity) : null;
  const clothHtml = `
    <div class="equip-slot" role="button" tabindex="0" data-open-tab="clothing" style="--slot-border:${clothR ? clothR.border : 'var(--border-strong)'}">
      ${iconTag(cloth ? cloth.icon : 'assets/icons/clothing.svg', cloth ? cloth.name : 'Ropa')}
      <span class="slot-text">
        <span class="slot-kicker">Clothing Set${state.build.vanityMode ? ' (Vanity)' : ''}</span>
        <span class="slot-name">${cloth ? escapeHtml(cloth.name) : 'Sin set'}</span>
        <span class="slot-sub">${cloth ? 'Stats pendientes' : 'Clic para elegir'}</span>
      </span>
      ${cloth ? `<button type="button" class="slot-clear" data-clear-slot="clothing:0" title="Quitar ropa">×</button>` : ''}
    </div>
  `;

  els.gearSlots.innerHTML = [...accHtml, clothHtml].join('');

  const chips = [
    ...entities.selectedPerks.map(
      (p) => `<span class="chip chip-perk">${escapeHtml(p.name)} (-${p.cost}) <button type="button" data-toggle-perk="${p.id}" aria-label="Quitar ${escapeHtml(p.name)}">×</button></span>`
    ),
    ...entities.selectedFlaws.map(
      (f) => `<span class="chip chip-flaw">${escapeHtml(f.name)} (+${f.refund}) <button type="button" data-toggle-flaw="${f.id}" aria-label="Quitar ${escapeHtml(f.name)}">×</button></span>`
    ),
    ...entities.activeVows.map(
      (vw) => `<span class="chip chip-vow">${escapeHtml(vw.name)} <button type="button" data-toggle-vow="${vw.id}" aria-label="Quitar ${escapeHtml(vw.name)}">×</button></span>`
    )
  ];
  els.activeTraitsChips.innerHTML = chips.length
    ? chips.join('')
    : '<span class="slot-meta">Sin Perks, Flaws ni Binding Vows activos.</span>';
}

function matchesFilter(item) {
  const q = state.searchQuery.trim().toLowerCase();
  if (state.rarityFilter !== 'all' && item.rarity && item.rarity !== state.rarityFilter) {
    return false;
  }
  if (!q) return true;
  const haystack = `${item.name || ''} ${item.notes || ''} ${item.desc || ''} ${item.source || ''} ${(item.moves || []).join(' ')}`.toLowerCase();
  return haystack.includes(q);
}

function statPillsHtml(statsObj) {
  if (!statsObj || !Object.keys(statsObj).length) return '';
  return `<div class="item-stats-pills">${Object.entries(statsObj)
    .map(([k, v]) => {
      const cls = v > 0 ? 'pos' : 'neg';
      const label = k.slice(0, 3).toUpperCase();
      return `<span class="stat-pill ${cls}">${v > 0 ? '+' : ''}${v} ${label}</span>`;
    })
    .join('')}</div>`;
}

function renderCatalog(calc) {
  const tab = state.activeTab;
  els.catalogTabs.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });

  const hideToolbar = tab === 'vows' || tab === 'skilltree';
  els.catalogToolbar.hidden = hideToolbar;
  els.rarityFilters.hidden = tab === 'perks';

  if (state.activeSlotTarget && (tab === 'weapons' || tab === 'accessories')) {
    const label = state.activeSlotTarget.type === 'weapon'
      ? `Equipando en Arma ${state.activeSlotTarget.index + 1}`
      : `Equipando en Accesorio ${state.activeSlotTarget.index + 1}`;
    els.activeSlotBanner.hidden = false;
    els.activeSlotBanner.innerHTML = `<span>${label}</span><button type="button" class="btn-link" id="btnCancelSlotTarget">Cancelar</button>`;
  } else {
    els.activeSlotBanner.hidden = true;
  }

  if (tab === 'skilltree') {
    renderSkillTree(calc);
    return;
  }

  if (tab === 'vows') {
    renderVowsAndStatuses(calc);
    return;
  }

  const clan = calc.entities.clan;
  let html = '<div class="catalog-grid">';

  if (tab === 'clans') {
    html += GAME_DATA.clans.filter(matchesFilter)
      .map((c) => {
        const r = rarityObj(c.rarity);
        const sel = state.build.clanId === c.id;
        return `
          <article class="item-card ${sel ? 'selected' : ''}" data-pick="clan:${c.id}" style="--card-border:${r.border}">
            <div class="item-card-head">
              ${iconTag(c.icon, c.name)}
              <div>
                <h3 class="item-title">${escapeHtml(c.name)}</h3>
                <div class="item-badges">
                  <span class="rarity-badge" style="color:${r.color};background:${r.bg}">${r.label}</span>
                  <span class="cost-badge">${c.cost} pts</span>
                  ${c.costNote ? `<span class="pending-badge" title="${escapeHtml(c.costNote)}">Coste EA</span>` : ''}
                </div>
              </div>
            </div>
            ${statPillsHtml(c.stats)}
            <p class="item-desc">${escapeHtml(c.notes)}</p>
          </article>
        `;
      })
      .join('');
  } else if (tab === 'paths') {
    html += GAME_DATA.paths.filter(matchesFilter)
      .map((p) => {
        const r = rarityObj(p.rarity);
        const sel = state.build.pathId === p.id;
        const disc = clan.discounts?.paths?.[p.id] || 0;
        const finalCost = Math.max(0, p.cost - disc);
        return `
          <article class="item-card ${sel ? 'selected' : ''}" data-pick="path:${p.id}" style="--card-border:${r.border}">
            <div class="item-card-head">
              ${iconTag(p.icon, p.name)}
              <div>
                <h3 class="item-title">${escapeHtml(p.name)}</h3>
                <div class="item-badges">
                  <span class="rarity-badge" style="color:${r.color};background:${r.bg}">${r.label}</span>
                  <span class="cost-badge">${disc ? `<span class="strike">${p.cost}</span>` : ''}${finalCost} pts</span>
                  ${p.costNote ? `<span class="pending-badge" title="${escapeHtml(p.costNote)}">Coste EA</span>` : ''}
                </div>
              </div>
            </div>
            ${statPillsHtml(p.stats)}
            <p class="item-desc">${escapeHtml(p.notes)}</p>
          </article>
        `;
      })
      .join('');
  } else if (tab === 'techniques') {
    html += GAME_DATA.techniques.filter(matchesFilter)
      .map((t) => {
        const r = rarityObj(t.rarity);
        const sel = state.build.techniqueId === t.id;
        const disc = clan.discounts?.techniques?.[t.id] || 0;
        const finalCost = Math.max(0, t.cost - disc);
        return `
          <article class="item-card ${sel ? 'selected' : ''}" data-pick="technique:${t.id}" style="--card-border:${r.border}">
            <div class="item-card-head">
              ${iconTag(t.icon, t.name)}
              <div>
                <h3 class="item-title">${escapeHtml(t.name)}</h3>
                <div class="item-badges">
                  <span class="rarity-badge" style="color:${r.color};background:${r.bg}">${r.label}</span>
                  <span class="cost-badge">${disc ? `<span class="strike">${t.cost}</span>` : ''}${finalCost} pts</span>
                </div>
              </div>
            </div>
            <p class="item-desc"><strong>Movimientos:</strong> ${escapeHtml(t.moves.join(', '))}</p>
            <p class="item-desc"><strong>Dominio:</strong> ${escapeHtml(t.domain)} · ${escapeHtml(t.notes)}</p>
          </article>
        `;
      })
      .join('');
  } else if (tab === 'specials') {
    html += GAME_DATA.specials.filter(matchesFilter)
      .map((sp) => {
        const r = rarityObj(sp.rarity);
        const sel = state.build.specialId === sp.id;
        return `
          <article class="item-card ${sel ? 'selected' : ''}" data-pick="special:${sp.id}" style="--card-border:${r.border}">
            <div class="item-card-head">
              ${iconTag(sp.icon, sp.name)}
              <div>
                <h3 class="item-title">${escapeHtml(sp.name)}</h3>
                <div class="item-badges">
                  <span class="rarity-badge" style="color:${r.color};background:${r.bg}">${r.label}</span>
                  <span class="cost-badge">${escapeHtml(sp.odds)}</span>
                </div>
              </div>
            </div>
            <p class="item-desc">${escapeHtml(sp.desc)}</p>
          </article>
        `;
      })
      .join('');
  } else if (tab === 'perks') {
    const perks = GAME_DATA.perks.filter(matchesFilter);
    const flaws = GAME_DATA.flaws.filter(matchesFilter);
    html += `<div class="section-divider">Perks — Consumen Puntos (${perks.length})</div>`;
    html += perks
      .map((p) => {
        const sel = state.build.perks.includes(p.id);
        return `
          <article class="item-card ${sel ? 'selected' : ''}" data-toggle-perk="${p.id}" style="--card-border:rgba(74, 222, 128, 0.45)">
            <div class="item-card-head">
              ${iconTag(p.icon, p.name)}
              <div>
                <h3 class="item-title">${escapeHtml(p.name)}</h3>
                <div class="item-badges">
                  <span class="cost-badge">-${p.cost} pts</span>
                  ${p.requires ? `<span class="rarity-badge" style="color:#7dd3fc;background:rgba(56,189,248,0.14)">Req: ${p.requires}</span>` : ''}
                </div>
              </div>
            </div>
            <p class="item-desc">${escapeHtml(p.desc)}</p>
          </article>
        `;
      })
      .join('');

    html += `<div class="section-divider">Flaws — Reembolsan Puntos hasta +10 máx (${flaws.length})</div>`;
    html += flaws
      .map((f) => {
        const sel = state.build.flaws.includes(f.id);
        return `
          <article class="item-card ${sel ? 'selected' : ''}" data-toggle-flaw="${f.id}" style="--card-border:rgba(244, 63, 94, 0.5)">
            <div class="item-card-head">
              ${iconTag(f.icon, f.name)}
              <div>
                <h3 class="item-title">${escapeHtml(f.name)}</h3>
                <div class="item-badges">
                  <span class="cost-badge refund">+${f.refund} pts</span>
                  ${f.requires ? `<span class="rarity-badge" style="color:#fda4af;background:rgba(244,63,94,0.14)">Req: ${f.requires}</span>` : ''}
                </div>
              </div>
            </div>
            <p class="item-desc">${escapeHtml(f.desc)}</p>
          </article>
        `;
      })
      .join('');
  } else if (tab === 'weapons') {
    html += GAME_DATA.weapons.filter(matchesFilter)
      .map((w) => {
        const r = rarityObj(w.rarity);
        const sel = state.build.weapons.includes(w.id);
        const statsPills = w.cardStats.damage !== null
          ? `<div class="item-stats-pills">
               <span class="stat-pill pos">DMG ${w.cardStats.damage}</span>
               <span class="stat-pill">SPD ${w.cardStats.speed}</span>
               <span class="stat-pill">RCH ${w.cardStats.reach}</span>
               <span class="stat-pill">GB ${w.cardStats.guardBreak}</span>
             </div>`
          : '';
        return `
          <article class="item-card ${sel ? 'selected' : ''}" data-pick="weapon:${w.id}" style="--card-border:${r.border}">
            <div class="item-card-head">
              ${iconTag(w.icon, w.name)}
              <div>
                <h3 class="item-title">${escapeHtml(w.name)}</h3>
                <div class="item-badges">
                  <span class="rarity-badge" style="color:${r.color};background:${r.bg}">${r.label}</span>
                  <span class="cost-badge">${escapeHtml(w.category)}</span>
                  ${w.pendingConfirm ? '<span class="pending-badge">Pendiente</span>' : ''}
                </div>
              </div>
            </div>
            ${statsPills}
            <p class="item-desc"><strong>Fuente:</strong> ${escapeHtml(w.source)}</p>
            <p class="item-desc">${escapeHtml(w.notes)}</p>
          </article>
        `;
      })
      .join('');
  } else if (tab === 'accessories') {
    html += GAME_DATA.accessories.filter(matchesFilter)
      .map((a) => {
        const r = rarityObj(a.rarity);
        const sel = state.build.accessories.includes(a.id);
        return `
          <article class="item-card ${sel ? 'selected' : ''}" data-pick="accessory:${a.id}" style="--card-border:${r.border}">
            <div class="item-card-head">
              ${iconTag(a.icon, a.name)}
              <div>
                <h3 class="item-title">${escapeHtml(a.name)}</h3>
                <div class="item-badges">
                  <span class="rarity-badge" style="color:${r.color};background:${r.bg}">${r.label}</span>
                  ${a.pendingConfirm ? '<span class="pending-badge">Stats pendientes</span>' : '<span class="pill-confirmed">Confirmado</span>'}
                </div>
              </div>
            </div>
            ${statPillsHtml(a.stats)}
            <p class="item-desc">${escapeHtml(a.notes)}</p>
          </article>
        `;
      })
      .join('');
  } else if (tab === 'clothing') {
    html += GAME_DATA.clothingSets.filter(matchesFilter)
      .map((c) => {
        const r = rarityObj(c.rarity);
        const sel = state.build.clothingId === c.id;
        return `
          <article class="item-card ${sel ? 'selected' : ''}" data-pick="clothing:${c.id}" style="--card-border:${r.border}">
            <div class="item-card-head">
              ${iconTag(c.icon, c.name)}
              <div>
                <h3 class="item-title">${escapeHtml(c.name)}</h3>
                <div class="item-badges">
                  <span class="rarity-badge" style="color:${r.color};background:${r.bg}">${r.label}</span>
                  <span class="pending-badge">Stats pendientes</span>
                </div>
              </div>
            </div>
            <p class="item-desc"><strong>Fuente:</strong> ${escapeHtml(c.source)} · ${escapeHtml(c.notes)}</p>
          </article>
        `;
      })
      .join('');
  }

  html += '</div>';
  els.catalogContent.innerHTML = html;
}

/* ============================================================
   ÁRBOL DE HABILIDADES INTERACTIVO (SVG + ZOOM + PANEO)
   ============================================================ */
function toggleSkillNode(nodeId) {
  if (nodeId === 'start') return;
  const nodes = GAME_DATA.skillTree.nodes;
  const byNodeId = new Map(nodes.map((n) => [n.id, n]));
  const active = new Set(state.build.skillNodes);

  if (active.has(nodeId)) {
    // Al desactivar un nodo, desactivar también descendientes que ya no tengan padre activo
    active.delete(nodeId);
    let changed = true;
    while (changed) {
      changed = false;
      for (const id of [...active]) {
        if (id === 'start') continue;
        const n = byNodeId.get(id);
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
      const n = byNodeId.get(curr);
      if (n && n.requiresNodes.length) {
        const hasAnyParent = n.requiresNodes.some((p) => active.has(p));
        if (!hasAnyParent) queue.push(n.requiresNodes[0]);
      }
    }
  }

  state.build.skillNodes = [...active];
  state.skillTreeView.inspectedNodeId = nodeId;
  renderAll();
}

function renderSkillTree(calc) {
  const tree = GAME_DATA.skillTree;
  const activeSet = new Set(state.build.skillNodes);
  const byNodeId = new Map(tree.nodes.map((n) => [n.id, n]));
  const view = state.skillTreeView;
  const inspected = byNodeId.get(view.inspectedNodeId) || tree.nodes[0];
  const inspectedActive = activeSet.has(inspected.id);
  const inspectedBranch = tree.branches[inspected.branch];

  const legendHtml = Object.values(tree.branches)
    .map((b) => `<span class="legend-dot"><i style="background:${b.color}"></i>${escapeHtml(b.label)}</span>`)
    .join('');

  // Edges SVG
  const edgesSvg = [];
  for (const node of tree.nodes) {
    for (const parentId of node.requiresNodes) {
      const p = byNodeId.get(parentId);
      if (!p) continue;
      const isEdgeActive = activeSet.has(node.id) && activeSet.has(parentId);
      edgesSvg.push(
        `<line class="st-edge ${isEdgeActive ? 'active' : ''}" x1="${p.x}" y1="${p.y}" x2="${node.x}" y2="${node.y}" />`
      );
    }
  }

  // Nodes SVG
  const nodesSvg = tree.nodes
    .map((n) => {
      const b = tree.branches[n.branch] || tree.branches.core;
      const isActive = activeSet.has(n.id);
      const isInspected = inspected.id === n.id;
      const r = n.id === 'start' ? 24 : 18;
      const shortName = n.name.length > 22 ? `${n.name.slice(0, 20)}…` : n.name;
      return `
        <g class="st-node ${isActive ? 'active' : ''} ${isInspected ? 'inspected' : ''}" data-skill-node="${n.id}" transform="translate(${n.x}, ${n.y})">
          <title>${escapeHtml(n.name)} (${n.cpCost} CP · Lv ${n.reqLevel}) — ${escapeHtml(n.desc)}</title>
          ${isInspected ? `<circle class="node-ring" r="${r + 6}" />` : ''}
          <circle class="node-bg" r="${r}" stroke="${b.color}" />
          <text class="node-cp" y="4">${n.id === 'start' ? 'START' : `${n.cpCost}CP`}</text>
          <text y="${r + 14}">${escapeHtml(shortName)}</text>
        </g>
      `;
    })
    .join('');

  const reqParts = [`Curse Lv ${inspected.reqLevel}`, `${inspected.cpCost} Curse Points`];
  if (inspected.reqStat) reqParts.push(`${inspected.reqStat.min} ${inspected.reqStat.stat.toUpperCase()}`);

  els.catalogContent.innerHTML = `
    <div class="skilltree-shell">
      <div class="skilltree-topbar">
        <div class="skilltree-legend">${legendHtml}</div>
        <div class="skilltree-controls">
          <span class="cost-badge">${calc.skillTreeSummary.nodeCount} nodos · ${calc.skillTreeSummary.cursePointsSpent} CP</span>
          <button type="button" class="mini-btn" id="btnStZoomOut" title="Alejar">−</button>
          <button type="button" class="mini-btn" id="btnStZoomReset" title="Centrar vista">100%</button>
          <button type="button" class="mini-btn" id="btnStZoomIn" title="Acercar">+</button>
          <button type="button" class="mini-btn del" id="btnStClear" title="Vaciar nodos del árbol">Limpiar</button>
        </div>
      </div>

      <div class="skilltree-viewport" id="skillTreeViewport">
        <svg class="skilltree-svg" viewBox="0 0 ${tree.width} ${tree.height}" preserveAspectRatio="xMidYMid meet">
          <g id="skillTreeGroup" transform="translate(${view.tx}, ${view.ty}) scale(${view.scale})">
            ${edgesSvg.join('')}
            ${nodesSvg}
          </g>
        </svg>
      </div>

      <div class="skilltree-inspector">
        <div class="inspector-info">
          <h3 style="color:${inspectedBranch.color}">${escapeHtml(inspected.name)}</h3>
          <div class="inspector-meta">
            <span class="rarity-badge" style="color:${inspectedBranch.color};background:rgba(255,255,255,0.06)">${escapeHtml(inspectedBranch.label)}</span>
            <span class="cost-badge">${escapeHtml(reqParts.join(' · '))}</span>
            ${inspected.pendingConfirm ? '<span class="pending-badge">Coste/efectos pendientes de confirmar</span>' : '<span class="pill-confirmed">Confirmado</span>'}
          </div>
          <p class="item-desc">${escapeHtml(inspected.desc)}</p>
        </div>
        <div>
          ${
            inspected.id === 'start'
              ? '<span class="slot-meta">Nodo raíz siempre activo</span>'
              : `<button type="button" class="btn ${inspectedActive ? 'btn-danger' : 'btn-primary'}" data-toggle-inspected-node="${inspected.id}">${inspectedActive ? 'Desactivar nodo' : 'Activar nodo'}</button>`
          }
        </div>
      </div>
    </div>
  `;

  attachSkillTreePanZoom();
}

function attachSkillTreePanZoom() {
  const viewport = document.getElementById('skillTreeViewport');
  const group = document.getElementById('skillTreeGroup');
  if (!viewport || !group) return;

  const applyTransform = () => {
    const { tx, ty, scale } = state.skillTreeView;
    group.setAttribute('transform', `translate(${tx}, ${ty}) scale(${scale})`);
  };

  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let originTx = 0;
  let originTy = 0;

  viewport.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.st-node')) return;
    dragging = true;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    originTx = state.skillTreeView.tx;
    originTy = state.skillTreeView.ty;
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
    state.skillTreeView.tx = originTx + dx;
    state.skillTreeView.ty = originTy + dy;
    applyTransform();
  });

  viewport.addEventListener('pointerup', () => {
    dragging = false;
  });

  viewport.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.12 : -0.12;
      state.skillTreeView.scale = Math.max(0.55, Math.min(2.2, Number((state.skillTreeView.scale + delta).toFixed(2))));
      applyTransform();
    },
    { passive: false }
  );

  viewport.querySelectorAll('.st-node').forEach((nodeEl) => {
    nodeEl.addEventListener('mouseenter', () => {
      const id = nodeEl.dataset.skillNode;
      if (state.skillTreeView.inspectedNodeId !== id) {
        state.skillTreeView.inspectedNodeId = id;
        renderSkillTree(calculateBuild(state.build));
      }
    });
    nodeEl.addEventListener('click', (e) => {
      if (moved) return;
      e.stopPropagation();
      toggleSkillNode(nodeEl.dataset.skillNode);
    });
  });

  document.getElementById('btnStZoomIn')?.addEventListener('click', () => {
    state.skillTreeView.scale = Math.min(2.2, Number((state.skillTreeView.scale + 0.18).toFixed(2)));
    applyTransform();
  });
  document.getElementById('btnStZoomOut')?.addEventListener('click', () => {
    state.skillTreeView.scale = Math.max(0.55, Number((state.skillTreeView.scale - 0.18).toFixed(2)));
    applyTransform();
  });
  document.getElementById('btnStZoomReset')?.addEventListener('click', () => {
    state.skillTreeView.scale = 1;
    state.skillTreeView.tx = 0;
    state.skillTreeView.ty = 0;
    applyTransform();
  });
  document.getElementById('btnStClear')?.addEventListener('click', () => {
    state.build.skillNodes = ['start'];
    state.skillTreeView.inspectedNodeId = 'start';
    renderAll();
    showToast('Árbol de habilidades reiniciado');
  });
}

/* ============================================================
   BINDING VOWS (GIVE UP / ASK FOR) Y ESTADOS DE COMBATE
   ============================================================ */
function renderVowsAndStatuses(calc) {
  const v = state.build.vows;
  const vs = calc.vowsSummary;

  const vowCardsHtml = GAME_DATA.bindingVows.catalog
    .map((vw) => {
      const isSelected = state.build.equippedVows.includes(vw.id);
      return `
        <article class="vow-equip-card ${isSelected ? 'selected' : ''}" data-toggle-vow="${vw.id}">
          <div class="item-card-head">
            ${iconTag('assets/icons/vow.svg', vw.name)}
            <div>
              <h3 class="item-title">${escapeHtml(vw.name)}</h3>
              <div class="item-badges">
                <span class="cost-badge">${vw.linksEarned} Links</span>
                <span class="rarity-badge" style="color:#d8b4fe;background:rgba(168,85,247,0.16)">${escapeHtml(vw.trigger)}</span>
                ${vw.pendingLinks ? '<span class="pending-badge">Links Ask pendientes</span>' : '<span class="pill-confirmed">Links confirmados</span>'}
              </div>
            </div>
          </div>
          <div class="vow-split">
            <div class="vow-half give">
              <span class="vow-half-label">Give Up (Sacrificio)</span>
              ${escapeHtml(vw.giveUp)}
            </div>
            <div class="vow-half ask">
              <span class="vow-half-label">Ask For (Ventaja)</span>
              ${escapeHtml(vw.askFor)}
            </div>
          </div>
          <div class="vow-penalty-line"><strong>Penalización:</strong> ${escapeHtml(vw.penaltyText)}</div>
        </article>
      `;
    })
    .join('');

  const presetsHtml = GAME_DATA.bindingVows.presets
    .map((p) => `<button type="button" class="mini-btn" data-vow-preset="${p.id}">${escapeHtml(p.label)}</button>`)
    .join('');

  const statusesHtml = GAME_DATA.statusEffects
    .map((st) => {
      const active = state.build.activeStatuses.includes(st.id);
      return `
        <article class="item-card ${active ? 'selected' : ''}" data-toggle-status="${st.id}" style="--card-border:${st.type === 'buff' ? 'rgba(74,222,128,0.45)' : st.type === 'debuff' ? 'rgba(244,63,94,0.5)' : 'rgba(250,204,21,0.5)'}">
          <div class="item-card-head">
            ${iconTag('assets/icons/vow.svg', st.name)}
            <div>
              <h3 class="item-title">${escapeHtml(st.name)}</h3>
              <div class="item-badges">
                <span class="rarity-badge" style="color:#e2e8f0;background:rgba(255,255,255,0.08)">${st.type.toUpperCase()}</span>
                <span class="pill-confirmed">Trello Oficial</span>
              </div>
            </div>
          </div>
          <p class="item-desc">${escapeHtml(st.desc)}</p>
        </article>
      `;
    })
    .join('');

  els.catalogContent.innerHTML = `
    <div class="vows-layout">
      <div class="vows-summary-bar">
        <div>
          <strong>Binding Vows Activos: ${vs.activeCount}</strong>
          <span class="slot-meta"> · Total Links: ${vs.totalLinks} · CT +${vs.ctDmgPct}% (máx 75%) · DR +${vs.drPct}% (máx 40%) · BF ${vs.bfFreq.toFixed(1)}x</span>
        </div>
        ${
          vs.penalties.length
            ? `<span class="stat-pill neg">Penalizaciones: ${escapeHtml(vs.penalties.join(' · '))}</span>`
            : '<span class="stat-pill pos">Sin penalizaciones numéricas directas</span>'
        }
      </div>

      <div>
        <div class="slot-group-title">Equipar Binding Vows (Shrine · Give Up / Ask For)</div>
        <div class="vow-cards-grid">${vowCardsHtml}</div>
      </div>

      <details class="vow-card">
        <summary style="cursor:pointer;font-weight:800;font-size:0.8rem">Ajuste manual adicional de Vows (Sliders con topes reales)</summary>
        <div style="margin-top:10px">
          <div class="vow-presets">${presetsHtml}</div>
          <div class="vow-slider-row">
            <label for="vowCtDmg">Extra Daño CT manual (Tope global: +75%)</label>
            <strong>+${v.ctDmg}%</strong>
            <input type="range" id="vowCtDmg" data-vow-field="ctDmg" min="0" max="75" step="5" value="${v.ctDmg}">
          </div>
          <div class="vow-slider-row">
            <label for="vowPhysDmg">Extra Daño Físico manual</label>
            <strong>+${v.physDmg}%</strong>
            <input type="range" id="vowPhysDmg" data-vow-field="physDmg" min="0" max="75" step="5" value="${v.physDmg}">
          </div>
          <div class="vow-slider-row">
            <label for="vowDr">Extra Reducción de Daño manual (Tope global: +40%)</label>
            <strong>+${v.dr}%</strong>
            <input type="range" id="vowDr" data-vow-field="dr" min="0" max="40" step="5" value="${v.dr}">
          </div>
          <div class="vow-slider-row">
            <label for="vowCeBonus">Extra Energía Maldita manual</label>
            <strong>+${v.ceBonus}%</strong>
            <input type="range" id="vowCeBonus" data-vow-field="ceBonus" min="0" max="90" step="5" value="${v.ceBonus}">
          </div>
          <div class="vow-slider-row">
            <label for="vowBfFreq">Frecuencia Black Flash manual (Tope global: 2.0x)</label>
            <strong>${Number(v.bfFreq).toFixed(1)}x</strong>
            <input type="range" id="vowBfFreq" data-vow-field="bfFreq" min="1" max="2" step="0.1" value="${v.bfFreq}">
          </div>
        </div>
      </details>

      <div>
        <div class="slot-group-title">Estados de Combate Activos (Trello Oficial)</div>
        <div class="catalog-grid">${statusesHtml}</div>
      </div>
    </div>
  `;
}

function renderStatsAndCombat(calc, diff, compRef) {
  const { vitals, damage, stats, breakdown, vowsSummary, skillTreeSummary } = calc;

  els.compareIndicator.textContent = compRef ? `VS: ${compRef.name.toUpperCase()}` : 'TIEMPO REAL';
  els.compareStatusBadge.textContent = compRef ? `Comparando vs ${compRef.name}` : 'Sin comparar';

  els.combatKpis.innerHTML = `
    <div class="kpi-card highlight">
      <div class="kpi-label"><span>Daño Físico / Arma</span>${diff ? formatDelta(diff.physicalAvg) : ''}</div>
      <div class="kpi-value">${damage.physicalAvg.toFixed(1)}</div>
      <div class="kpi-sub">Normal: ${damage.physicalNormal.toFixed(1)} · BF: ${damage.blackFlashAllowed ? damage.physicalBlackFlash.toFixed(1) : 'N/A'}</div>
    </div>
    <div class="kpi-card highlight">
      <div class="kpi-label"><span>Daño Técnica Maldita</span>${diff ? formatDelta(diff.techniqueAvg) : ''}</div>
      <div class="kpi-value">${damage.hasTech ? damage.techniqueAvg.toFixed(1) : '—'}</div>
      <div class="kpi-sub">${damage.hasTech ? `Normal: ${damage.techniqueNormal.toFixed(1)} · BF: ${damage.blackFlashAllowed ? damage.techniqueBlackFlash.toFixed(1) : 'N/A'}` : 'Sin Técnica equipada'}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label"><span>HP Máximo / EHP</span>${diff ? formatDelta(diff.effectiveHp) : ''}</div>
      <div class="kpi-value">${vitals.maxHp} <span style="font-size:0.75rem;color:var(--text-muted)">(${vitals.effectiveHp} EHP)</span></div>
      <div class="kpi-sub">DR Total est.: ${vitals.totalDrPct}%${vitals.vowHpPenalty > 0 ? ` · Vow -${Math.round(vitals.vowHpPenalty * 100)}% HP` : ''}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label"><span>Índice CE · Tree CP</span>${diff ? formatDelta(diff.cursedEnergyIndex) : ''}</div>
      <div class="kpi-value">${vitals.cursedEnergyIndex} <span style="font-size:0.75rem;color:#d8b4fe">(${skillTreeSummary.cursePointsSpent} CP)</span></div>
      <div class="kpi-sub">${vitals.ceCostReduction > 0 ? `Six Eyes: -${Math.round(vitals.ceCostReduction * 100)}% coste CE` : 'Coste CE estándar'}${skillTreeSummary.hasRct ? ' · RCT ✓' : ''}</div>
    </div>
  `;

  els.statBarsList.innerHTML = GAME_DATA.stats
    .map((st) => {
      const s = stats[st.id];
      const modTotal = s.clanMod + s.pathMod + s.gearMod;
      const modStr = modTotal === 0 ? '±0' : `${modTotal > 0 ? '+' : ''}${modTotal}`;
      const statDelta = diff ? formatDelta(diff.stats[st.id]) : '';
      return `
        <div class="stat-row">
          <div class="stat-row-top">
            <span class="stat-label-wrap">
              <span class="stat-dot" style="background:${s.color}"></span>
              ${escapeHtml(s.label)}
              ${statDelta}
            </span>
            <span class="stat-numbers">
              <input type="number" class="stat-input-num" data-stat-input="${s.id}" min="${s.minBase}" max="${s.cap}" value="${s.allocated}" aria-label="Puntos base en ${s.label}">
              <strong>${s.total}</strong><span style="color:var(--text-dim)">/${s.cap}</span>
            </span>
          </div>
          <div class="stat-bar-track">
            <div class="stat-bar-fill" style="width:${s.pctOfCap}%;background:${s.color}"></div>
          </div>
          <div class="stat-row-sub">
            <span>Base: ${s.allocated} · Clan/Path/Gear: ${modStr}</span>
            <span>${s.pctOfCap}% del tope</span>
          </div>
        </div>
      `;
    })
    .join('');

  // Resumen de Vows & Skill Tree dentro del panel "Cómo se calcula"
  const treeTags = [];
  if (skillTreeSummary.hasRct) treeTags.push('RCT activo');
  if (skillTreeSummary.parryWindowBonus > 0) treeTags.push(`Parry +${Math.round(skillTreeSummary.parryWindowBonus * 100)}%`);
  if (skillTreeSummary.barrierShred2x) treeTags.push('Barrier Breaker 2x');
  if (skillTreeSummary.skillToolBonus > 0) treeTags.push(`Tool Master +${Math.round(skillTreeSummary.skillToolBonus * 100)}%`);
  if (skillTreeSummary.skillDrBonus > 0) treeTags.push(`Thick Hide +${Math.round(skillTreeSummary.skillDrBonus * 100)}% DR`);

  els.vowAuditStrip.innerHTML = `
    <div><strong>Binding Vows (${vowsSummary.activeCount}):</strong> CT +${vowsSummary.ctDmgPct}% · Físico +${vowsSummary.physDmgPct}% · DR +${vowsSummary.drPct}% · CE +${vowsSummary.ceBonusPct}% · BF ${vowsSummary.bfFreq.toFixed(1)}x</div>
    ${vowsSummary.penalties.length ? `<div style="color:#fda4af;margin-top:2px"><strong>Penalizaciones de Vows:</strong> ${escapeHtml(vowsSummary.penalties.join(' | '))}</div>` : ''}
    <div style="color:#c4b5fd;margin-top:2px"><strong>Skill Tree (${skillTreeSummary.cursePointsSpent} CP):</strong> ${treeTags.length ? escapeHtml(treeTags.join(' · ')) : 'Sin pasivas de combate activas'}</div>
  `;

  const t = state.build.toggles;
  els.combatToggles.innerHTML = `
    <label class="toggle-chip"><input type="checkbox" data-combat-toggle="conditionalBuffs" ${t.conditionalBuffs ? 'checked' : ''}> Buffs condicionales</label>
    <label class="toggle-chip"><input type="checkbox" data-combat-toggle="infinityActive" ${t.infinityActive ? 'checked' : ''}> Infinity (-33% daño)</label>
    <label class="toggle-chip"><input type="checkbox" data-combat-toggle="daylightActive" ${t.daylightActive ? 'checked' : ''}> Luz solar</label>
    <label class="toggle-chip"><input type="checkbox" data-combat-toggle="vsSorcerer" ${t.vsSorcerer ? 'checked' : ''}> Objetivo Hechicero</label>
    <label class="toggle-chip"><input type="checkbox" data-combat-toggle="vsLowHpPlayer" ${t.vsLowHpPlayer ? 'checked' : ''}> Jugador &lt;40% HP</label>
  `;

  const renderSteps = (steps) =>
    steps
      .map(
        (st) => `
      <div class="breakdown-step">
        <div class="breakdown-top">
          <span>${st.step}. ${escapeHtml(st.label)} <span class="${st.confirmed ? 'pill-confirmed' : 'pill-pending'}">${st.confirmed ? 'Confirmado' : 'Pendiente'}</span></span>
          <span style="font-family:var(--font-mono);color:var(--accent-gold)">${escapeHtml(st.value)}</span>
        </div>
        <div class="breakdown-formula">${escapeHtml(st.formula)}</div>
      </div>
    `
      )
      .join('');

  els.breakdownPhysical.innerHTML = renderSteps(breakdown.physical);
  els.breakdownTechnique.innerHTML = renderSteps(breakdown.technique);

  const f = state.build.formula;
  els.formulaInputs.innerHTML = `
    <label class="formula-field">
      <span>Daño base Técnica</span>
      <input type="number" data-formula-key="baseTechniqueMoveDmg" min="1" max="500" step="1" value="${f.baseTechniqueMoveDmg}">
    </label>
    <label class="formula-field">
      <span>Fallback Daño Arma</span>
      <input type="number" data-formula-key="baseWeaponDmgFallback" min="1" max="500" step="1" value="${f.baseWeaponDmgFallback}">
    </label>
    <label class="formula-field">
      <span>Escalado Output (%/pt)</span>
      <input type="number" data-formula-key="outputScalingPerPoint" min="0" max="0.05" step="0.001" value="${f.outputScalingPerPoint}">
    </label>
    <label class="formula-field">
      <span>Escalado Strength (%/pt)</span>
      <input type="number" data-formula-key="strengthScalingPerPoint" min="0" max="0.05" step="0.001" value="${f.strengthScalingPerPoint}">
    </label>
    <label class="formula-field">
      <span>Defensa objetivo</span>
      <input type="number" data-formula-key="targetDefense" min="0" max="450" step="10" value="${f.targetDefense}">
    </label>
    <label class="formula-field">
      <span>Constante DEF (K)</span>
      <input type="number" data-formula-key="defenseMitigationK" min="50" max="1000" step="10" value="${f.defenseMitigationK}">
    </label>
    <label class="formula-field">
      <span>Mult. Black Flash (x)</span>
      <input type="number" data-formula-key="blackFlashMultiplier" min="1" max="4" step="0.1" value="${f.blackFlashMultiplier}">
    </label>
    <label class="formula-field">
      <span>Apilamiento de bonos</span>
      <select data-formula-key="stackingMode">
        <option value="additive" ${f.stackingMode === 'additive' ? 'selected' : ''}>Aditivo (1 + Σ%)</option>
        <option value="multiplicative" ${f.stackingMode === 'multiplicative' ? 'selected' : ''}>Multiplicativo (Π(1+%))</option>
      </select>
    </label>
  `;
}

function renderSavedBuilds() {
  if (!state.savedBuilds.length) {
    els.savedBuildsList.innerHTML = '<div class="slot-meta">Guarda una build arriba para compararla (+ / -) en tiempo real.</div>';
    return;
  }

  els.savedBuildsList.innerHTML = state.savedBuilds
    .map((entry) => {
      const isCmp = state.compareId === entry.id;
      const c = calculateBuild(entry.build);
      return `
        <div class="saved-item ${isCmp ? 'comparing' : ''}">
          <div class="saved-info">
            <div class="saved-name">${escapeHtml(entry.name)}</div>
            <div class="saved-meta">${escapeHtml(c.entities.clan.name)} · ${escapeHtml(c.entities.technique.name)} · ${c.skillTreeSummary.cursePointsSpent} CP · ${c.vowsSummary.activeCount} Vows</div>
          </div>
          <div class="saved-btns">
            <button type="button" class="mini-btn" data-load-saved="${entry.id}">Cargar</button>
            <button type="button" class="mini-btn ${isCmp ? 'active' : ''}" data-compare-saved="${entry.id}">${isCmp ? 'Comparando' : 'Comparar'}</button>
            <button type="button" class="mini-btn del" data-delete-saved="${entry.id}" title="Eliminar">×</button>
          </div>
        </div>
      `;
    })
    .join('');
}

function equipItem(type, id) {
  if (type === 'clan') {
    state.build.clanId = id;
  } else if (type === 'path') {
    state.build.pathId = id;
    const p = GAME_DATA.paths.find((x) => x.id === id);
    if (p && !p.allowsTechnique) state.build.techniqueId = 'none';
  } else if (type === 'technique') {
    state.build.techniqueId = id;
  } else if (type === 'special') {
    state.build.specialId = id;
    const sp = GAME_DATA.specials.find((x) => x.id === id);
    if (sp && sp.locksClan) state.build.clanId = sp.locksClan;
  } else if (type === 'weapon') {
    const idx = state.activeSlotTarget?.type === 'weapon'
      ? state.activeSlotTarget.index
      : (state.build.weapons[0] ? (state.build.weapons[1] ? 0 : 1) : 0);
    state.build.weapons[idx] = id;
    state.activeSlotTarget = null;
  } else if (type === 'accessory') {
    const idx = state.activeSlotTarget?.type === 'accessory'
      ? state.activeSlotTarget.index
      : (() => {
          const empty = state.build.accessories.findIndex((x) => !x);
          return empty >= 0 ? empty : 0;
        })();
    state.build.accessories[idx] = id;
    state.activeSlotTarget = null;
  } else if (type === 'clothing') {
    state.build.clothingId = state.build.clothingId === id ? null : id;
  }
  renderAll();
}

function toggleArrayItem(arr, id) {
  const idx = arr.indexOf(id);
  if (idx >= 0) arr.splice(idx, 1);
  else arr.push(id);
}

function performFullBuildReset() {
  state.build = createEmptyBuild();
  state.activeSlotTarget = null;
  state.skillTreeView.inspectedNodeId = 'start';
  saveCurrentBuild(state.build);
  if (window.location.hash) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  renderAll();
  showToast('Build reiniciada por completo (equipo, árbol, Vows y URL limpiados)');
}

function bindEvents() {
  els.buildNameInput.addEventListener('input', (e) => {
    state.build.name = e.target.value;
    saveCurrentBuild(state.build);
  });

  els.selectLifeMode.addEventListener('change', (e) => {
    state.build.lifeMode = e.target.value;
    renderAll();
  });

  els.selectGrade.addEventListener('change', (e) => {
    state.build.gradeId = e.target.value;
    renderAll();
  });

  els.toggleVanity.addEventListener('change', (e) => {
    state.build.vanityMode = e.target.checked;
    renderAll();
  });

  els.rangeSukunaFingers.addEventListener('input', (e) => {
    state.build.sukunaFingers = Number(e.target.value);
    renderAll();
  });

  els.catalogTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    state.activeTab = btn.dataset.tab;
    state.activeSlotTarget = null;
    renderAll();
  });

  els.catalogSearch.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderCatalog(calculateBuild(state.build));
  });

  els.rarityFilters.addEventListener('click', (e) => {
    const pill = e.target.closest('.rarity-pill');
    if (!pill) return;
    state.rarityFilter = pill.dataset.rarity;
    els.rarityFilters.querySelectorAll('.rarity-pill').forEach((p) => p.classList.toggle('active', p === pill));
    renderCatalog(calculateBuild(state.build));
  });

  // Modal de Reiniciar Build
  document.getElementById('btnResetBuild').addEventListener('click', () => {
    if (typeof els.resetConfirmDialog.showModal === 'function') {
      els.resetConfirmDialog.showModal();
    } else if (window.confirm('¿Reiniciar toda la build (equipo, árbol de habilidades, Vows y enlace #build=)?')) {
      performFullBuildReset();
    }
  });

  document.getElementById('btnCancelReset').addEventListener('click', () => {
    els.resetConfirmDialog.close();
  });

  document.getElementById('btnConfirmReset').addEventListener('click', () => {
    els.resetConfirmDialog.close();
    performFullBuildReset();
  });

  els.resetConfirmDialog.addEventListener('click', (e) => {
    if (e.target === els.resetConfirmDialog) {
      els.resetConfirmDialog.close();
    }
  });

  // Delegación global de clics
  document.addEventListener('click', (e) => {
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

    const slotBtn = e.target.closest('[data-slot-type]');
    if (slotBtn) {
      const type = slotBtn.dataset.slotType;
      const index = Number(slotBtn.dataset.slotIndex);
      state.activeSlotTarget = { type, index };
      state.activeTab = type === 'weapon' ? 'weapons' : 'accessories';
      renderAll();
      return;
    }

    const openTab = e.target.closest('[data-open-tab], [data-jump-tab]');
    if (openTab) {
      state.activeTab = openTab.dataset.openTab || openTab.dataset.jumpTab;
      state.activeSlotTarget = null;
      renderAll();
      return;
    }

    if (e.target.id === 'btnCancelSlotTarget') {
      state.activeSlotTarget = null;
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
      toggleArrayItem(state.build.perks, perkEl.dataset.togglePerk);
      renderAll();
      return;
    }

    const flawEl = e.target.closest('[data-toggle-flaw]');
    if (flawEl) {
      toggleArrayItem(state.build.flaws, flawEl.dataset.toggleFlaw);
      renderAll();
      return;
    }

    const vowEl = e.target.closest('[data-toggle-vow]');
    if (vowEl) {
      toggleArrayItem(state.build.equippedVows, vowEl.dataset.toggleVow);
      renderAll();
      return;
    }

    const toggleInspected = e.target.closest('[data-toggle-inspected-node]');
    if (toggleInspected) {
      toggleSkillNode(toggleInspected.dataset.toggleInspectedNode);
      return;
    }

    const statusEl = e.target.closest('[data-toggle-status]');
    if (statusEl) {
      toggleArrayItem(state.build.activeStatuses, statusEl.dataset.toggleStatus);
      renderAll();
      return;
    }

    const presetEl = e.target.closest('[data-vow-preset]');
    if (presetEl) {
      const p = GAME_DATA.bindingVows.presets.find((x) => x.id === presetEl.dataset.vowPreset);
      if (p) {
        state.build.vows = { ctDmg: p.ctDmg, physDmg: p.physDmg, dr: p.dr, ceBonus: p.ceBonus, bfFreq: p.bfFreq };
        renderAll();
      }
      return;
    }

    const loadSaved = e.target.closest('[data-load-saved]');
    if (loadSaved) {
      const entry = state.savedBuilds.find((b) => b.id === loadSaved.dataset.loadSaved);
      if (entry) {
        state.build = JSON.parse(JSON.stringify(entry.build));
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
    const formulaKey = e.target.dataset?.formulaKey;
    if (formulaKey && e.target.tagName === 'INPUT') {
      state.build.formula[formulaKey] = Number(e.target.value || 0);
      renderAll();
    }
  });

  document.addEventListener('change', (e) => {
    const toggleKey = e.target.dataset?.combatToggle;
    if (toggleKey) {
      state.build.toggles[toggleKey] = e.target.checked;
      renderAll();
      return;
    }
    const formulaKey = e.target.dataset?.formulaKey;
    if (formulaKey && e.target.tagName === 'SELECT') {
      state.build.formula[formulaKey] = e.target.value;
      renderAll();
    }
  });

  document.getElementById('btnMaxStats').addEventListener('click', () => {
    const calc = calculateBuild(state.build);
    for (const st of GAME_DATA.stats) {
      state.build.allocatedStats[st.id] = calc.stats[st.id].cap;
    }
    renderAll();
    showToast('Stats ajustados al tope del Grado/Path actual');
  });

  document.getElementById('btnSaveBuild').addEventListener('click', () => {
    const entry = saveNamedBuild(state.build.name, state.build);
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
      showToast('Enlace compartible (#build=...) copiado al portapapeles');
    } catch {
      showToast('URL actualizada con #build=... (cópiala desde la barra)');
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
      const text = await file.text();
      state.build = parseImportedJSON(text);
      renderAll();
      showToast(`Build "${state.build.name}" importada`);
    } catch (err) {
      showToast(`Error al importar JSON: ${err.message}`);
    } finally {
      e.target.value = '';
    }
  });

  window.addEventListener('hashchange', () => {
    const fromHash = decodeBuildFromHash(window.location.hash);
    if (fromHash) {
      state.build = fromHash;
      renderAll();
      showToast('Build cargada desde enlace compartido');
    }
  });
}

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    els.swStatus.textContent = 'Sin soporte Service Worker';
    return;
  }
  try {
    await navigator.serviceWorker.register('./sw.js');
    els.swStatus.textContent = 'PWA Offline lista (v2)';
  } catch {
    els.swStatus.textContent = 'Modo local (SW requiere HTTPS/localhost)';
  }
}

function bootstrap() {
  initStaticSelectors();
  state.savedBuilds = loadSavedBuilds();
  const fromHash = decodeBuildFromHash(window.location.hash);
  state.build = fromHash || loadCurrentBuild();
  if (fromHash) {
    showToast('Build cargada desde enlace (#build=...)');
  }
  bindEvents();
  renderAll();
  registerServiceWorker();
}

bootstrap();
