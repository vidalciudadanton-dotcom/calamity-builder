import { GAME_DATA } from '../data/gameData.js';
import { composeSkillTree } from '../data/skillTree.js';

const byId = (list, id) => (id ? list.find((item) => item.id === id) || null : null);

export function normalizeCurseLevel(rawLevel) {
  if (rawLevel === null || rawLevel === undefined || rawLevel === '') return null;
  const n = Math.floor(Number(rawLevel));
  if (!Number.isFinite(n)) return null;
  const minLv = GAME_DATA.meta.minCurseLevel ?? 1;
  const maxLv = GAME_DATA.meta.maxCurseLevel ?? 60;
  return Math.max(minLv, Math.min(maxLv, n));
}

export function getLevelBudget(curseLevel) {
  const startPts = GAME_DATA.meta.startingStatPoints ?? 5;
  const perLvStat = GAME_DATA.meta.statPointsPerLevel ?? 17;
  const perLvCp = GAME_DATA.meta.cursePointsPerLevel ?? 2;
  const baseStatVal = GAME_DATA.meta.baseStatValue ?? 1;
  const basePointsTotal = baseStatVal * GAME_DATA.stats.length; // 7
  const maxLv = GAME_DATA.meta.maxCurseLevel ?? 60;
  const maxLevelPoints = startPts + perLvStat * (maxLv - 1); // 1008
  const maxLevelRawSum = maxLevelPoints + basePointsTotal; // 1015

  if (curseLevel === null || curseLevel === undefined) {
    return {
      level: null,
      isLevelSet: false,
      availablePoints: null,
      rawSumAvailable: null,
      basePointsTotal,
      cursePointsEarned: null,
      maxLevel: maxLv,
      maxLevelPoints,
      maxLevelRawSum,
      perLevelStatPoints: perLvStat,
      perLevelCursePoints: perLvCp,
      startingPoints: startPts
    };
  }

  const level = normalizeCurseLevel(curseLevel);
  const levelUps = Math.max(0, level - 1);
  const availablePoints = startPts + perLvStat * levelUps;
  return {
    level,
    isLevelSet: true,
    levelUps,
    availablePoints,
    rawSumAvailable: availablePoints + basePointsTotal,
    basePointsTotal,
    cursePointsEarned: perLvCp * levelUps,
    maxLevel: maxLv,
    maxLevelPoints,
    maxLevelRawSum,
    perLevelStatPoints: perLvStat,
    perLevelCursePoints: perLvCp,
    startingPoints: startPts
  };
}

export function createEmptyBuild() {
  return {
    name: '',
    lifeMode: 'infinite',
    curseLevel: 1,
    gradeId: 'grade_4',
    clanId: null,
    pathId: null,
    techniqueId: null,
    specialId: null,
    sukunaFingers: 0,
    perks: [],
    flaws: [],
    weapons: [null, null],
    accessories: [null, null, null],
    clothingId: null,
    vanityMode: false,
    skillNodes: [],
    skillDiamonds: [],
    equippedVows: [],
    allocatedStats: {
      strength: 1,
      defense: 1,
      agility: 1,
      intelligence: 1,
      output: 1,
      barrier: 1,
      reserves: 1
    },
    vows: {
      ctDmg: 0,
      physDmg: 0,
      dr: 0,
      ceBonus: 0,
      bfFreq: 1.0
    },
    activeStatuses: [],
    toggles: {
      conditionalBuffs: true,
      infinityActive: false,
      daylightActive: false,
      vsSorcerer: false,
      vsLowHpPlayer: false
    },
    formula: { ...GAME_DATA.formulaDefaults }
  };
}

export function createDefaultBuild() {
  return {
    name: 'Gojo Limitless Burst',
    lifeMode: 'infinite',
    curseLevel: 60,
    gradeId: 'special_grade',
    clanId: 'gojo',
    pathId: 'sorcerer',
    techniqueId: 'limitless',
    specialId: 'six_eyes',
    sukunaFingers: 20,
    perks: ['saves_the_big_one'],
    flaws: ['glass_jaw'],
    weapons: ['kamutoke', null],
    accessories: ['jogos_fur_collar', 'hanamis_bud', null],
    clothingId: 'jogos_set',
    vanityMode: false,
    skillNodes: ['curse_root', 'technique_anchor', 'lim_red', 'lim_blue', 'lim_infinity', 'art_rct', 'def_root', 'def_clean_read', 'def_perfect_read'],
    skillDiamonds: ['lim_red_d1', 'art_rct_d1'],
    equippedVows: ['vow_unused_weapons_ct60', 'vow_three_word_chant_ce45'],
    allocatedStats: {
      strength: 1,
      defense: 62,
      agility: 51,
      intelligence: 1,
      output: 300,
      barrier: 300,
      reserves: 300
    },
    vows: {
      ctDmg: 0,
      physDmg: 0,
      dr: 0,
      ceBonus: 0,
      bfFreq: 1.0
    },
    activeStatuses: [],
    toggles: {
      conditionalBuffs: true,
      infinityActive: false,
      daylightActive: false,
      vsSorcerer: false,
      vsLowHpPlayer: false
    },
    formula: { ...GAME_DATA.formulaDefaults }
  };
}

function combineMultipliers(bonuses, mode) {
  if (mode === 'multiplicative') {
    return bonuses.reduce((acc, b) => acc * (1 + b), 1);
  }
  const sum = bonuses.reduce((acc, b) => acc + b, 0);
  return Math.max(0.1, 1 + sum);
}

export function calculateBuild(rawBuild) {
  const defaults = createEmptyBuild();
  const build = {
    ...defaults,
    ...rawBuild,
    curseLevel: rawBuild && Object.prototype.hasOwnProperty.call(rawBuild, 'curseLevel')
      ? normalizeCurseLevel(rawBuild.curseLevel)
      : defaults.curseLevel,
    clanId: rawBuild?.clanId || null,
    pathId: rawBuild?.pathId || null,
    techniqueId: rawBuild?.techniqueId || null,
    specialId: rawBuild?.specialId || null,
    clothingId: rawBuild?.clothingId || null,
    weapons: Array.isArray(rawBuild?.weapons)
      ? [rawBuild.weapons[0] || null, rawBuild.weapons[1] || null]
      : [null, null],
    accessories: Array.isArray(rawBuild?.accessories)
      ? [rawBuild.accessories[0] || null, rawBuild.accessories[1] || null, rawBuild.accessories[2] || null]
      : [null, null, null],
    perks: Array.isArray(rawBuild?.perks) ? [...new Set(rawBuild.perks)] : [],
    flaws: Array.isArray(rawBuild?.flaws) ? [...new Set(rawBuild.flaws)] : [],
    skillNodes: Array.isArray(rawBuild?.skillNodes) ? [...new Set(rawBuild.skillNodes)] : [],
    skillDiamonds: Array.isArray(rawBuild?.skillDiamonds) ? [...new Set(rawBuild.skillDiamonds)] : [],
    equippedVows: Array.isArray(rawBuild?.equippedVows) ? [...new Set(rawBuild.equippedVows)] : [],
    activeStatuses: Array.isArray(rawBuild?.activeStatuses) ? [...new Set(rawBuild.activeStatuses)] : [],
    allocatedStats: { ...defaults.allocatedStats, ...(rawBuild?.allocatedStats || {}) },
    vows: { ...defaults.vows, ...(rawBuild?.vows || {}) },
    toggles: { ...defaults.toggles, ...(rawBuild?.toggles || {}) },
    formula: { ...GAME_DATA.formulaDefaults, ...(rawBuild?.formula || {}) }
  };

  const grade = byId(GAME_DATA.grades, build.gradeId) || GAME_DATA.grades[0];
  const clan = byId(GAME_DATA.clans, build.clanId);
  const path = byId(GAME_DATA.paths, build.pathId);
  const technique = byId(GAME_DATA.techniques, build.techniqueId);
  const special = byId(GAME_DATA.specials, build.specialId);

  const isPD = build.lifeMode === 'permadeath';
  const specialMods = (special?.modifiers && (isPD ? special.modifiers.permadeath : special.modifiers.infinite)) || {};

  const hasCursedEnergy = path ? path.hasCursedEnergy : true;
  const allowsTechnique = path ? path.allowsTechnique : true;
  const allowsBlackFlash = path ? path.allowsBlackFlash : true;
  const hasRealTechnique = Boolean(technique && technique.id !== 'none');

  const selectedPerks = build.perks.map((id) => byId(GAME_DATA.perks, id)).filter(Boolean);
  const selectedFlaws = build.flaws.map((id) => byId(GAME_DATA.flaws, id)).filter(Boolean);
  const equippedWeapons = build.weapons.map((id) => byId(GAME_DATA.weapons, id));
  const primaryWeapon = equippedWeapons.find(Boolean) || null;
  const equippedAccessories = build.accessories.map((id) => byId(GAME_DATA.accessories, id));
  const clothing = byId(GAME_DATA.clothingSets, build.clothingId);
  const activeStatuses = build.activeStatuses.map((id) => byId(GAME_DATA.statusEffects, id)).filter(Boolean);

  // Árbol modular por capas (baseTree + techniqueTrees[techId] o heavenlyRestrictionTree)
  const skillTree = composeSkillTree(build);
  const activeNodeSet = new Set(build.skillNodes);
  const activeSkillNodes = build.skillNodes
    .map((id) => skillTree.nodeMap.get(id) || null)
    .filter(Boolean);
  const activeSkillDiamonds = build.skillDiamonds
    .map((id) => skillTree.diamonds.find((d) => d.id === id && activeNodeSet.has(d.parentId)) || null)
    .filter(Boolean);

  const activeVows = build.equippedVows
    .map((id) => byId(GAME_DATA.bindingVows.catalog, id))
    .filter(Boolean);

  // 1. Validaciones y Restricciones reales del juego
  const validations = [];
  if (special?.locksClan && clan && clan.id !== special.locksClan) {
    const reqClan = byId(GAME_DATA.clans, special.locksClan);
    validations.push({
      level: 'error',
      text: `${special.name} bloquea tu clan a ${reqClan ? reqClan.name : special.locksClan}.`
    });
  } else if (special?.locksClan && !clan) {
    const reqClan = byId(GAME_DATA.clans, special.locksClan);
    validations.push({
      level: 'warning',
      text: `${special.name} requiere elegir el clan ${reqClan ? reqClan.name : special.locksClan}.`
    });
  }
  if (special?.blocksPaths && path && special.blocksPaths.includes(path.id)) {
    validations.push({
      level: 'error',
      text: `${special.name} no es compatible con el Path "${path.name}".`
    });
  }
  if (path && !path.allowsTechnique && hasRealTechnique) {
    validations.push({
      level: 'error',
      text: `El Path "${path.name}" no permite equipar una Técnica Maldita.`
    });
  }

  for (const perk of selectedPerks) {
    if (perk.requires === 'cursed_energy' && !hasCursedEnergy) {
      validations.push({ level: 'error', text: `Perk "${perk.name}" requiere Energía Maldita.` });
    }
    if (perk.requires === 'technique' && !hasRealTechnique) {
      validations.push({ level: 'error', text: `Perk "${perk.name}" requiere tener una Técnica Maldita.` });
    }
    for (const conflictId of perk.conflicts) {
      if (build.flaws.includes(conflictId)) {
        const fl = byId(GAME_DATA.flaws, conflictId);
        validations.push({ level: 'error', text: `Conflicto: "${perk.name}" no puede combinarse con "${fl ? fl.name : conflictId}".` });
      }
    }
  }

  for (const flaw of selectedFlaws) {
    if (flaw.requires === 'cursed_energy' && !hasCursedEnergy) {
      validations.push({ level: 'warning', text: `Flaw "${flaw.name}" requiere Energía Maldita.` });
    }
    if (flaw.requires === 'technique' && !hasRealTechnique) {
      validations.push({ level: 'warning', text: `Flaw "${flaw.name}" requiere una Técnica Maldita.` });
    }
  }

  // 2. Presupuesto de puntos (20 base + hasta 10 por Flaws = 30 máx)
  const discountsApplied = [];
  const clanCost = clan ? clan.cost : 0;
  let pathCost = path ? path.cost : 0;
  if (path && clan?.discounts?.paths?.[path.id]) {
    const d = clan.discounts.paths[path.id];
    pathCost = Math.max(0, pathCost - d);
    discountsApplied.push(`${clan.name}: -${d} pts en ${path.name}`);
  }
  let techCost = technique ? technique.cost : 0;
  if (technique && clan?.discounts?.techniques?.[technique.id]) {
    const d = clan.discounts.techniques[technique.id];
    techCost = Math.max(0, techCost - d);
    discountsApplied.push(`${clan.name}: -${d} pts en ${technique.name}`);
  }
  const perksCost = selectedPerks.reduce((sum, p) => sum + p.cost, 0);
  const flawRefundRaw = selectedFlaws.reduce((sum, f) => sum + f.refund, 0);
  const flawRefundCapped = Math.min(GAME_DATA.meta.maxFlawRefund, flawRefundRaw);
  if (flawRefundRaw > GAME_DATA.meta.maxFlawRefund) {
    validations.push({
      level: 'warning',
      text: `Los Flaws suman +${flawRefundRaw} pts, pero el reembolso máximo en CALAMITY es +${GAME_DATA.meta.maxFlawRefund} pts (30 pts totales).`
    });
  }
  const totalBudget = GAME_DATA.meta.baseBuildPoints + flawRefundCapped;
  const spentTotal = clanCost + pathCost + techCost + perksCost;
  const remaining = totalBudget - spentTotal;
  if (remaining < 0) {
    validations.push({
      level: 'error',
      text: `Excedes el presupuesto por ${Math.abs(remaining)} puntos (${spentTotal}/${totalBudget}).`
    });
  }

  // 3. Topes, Investment Points (nivel exacto 1–60) y suma de los 7 Stats
  // Regla estricta: todas las stats empiezan en 1 por defecto (salvo cap 0 en Full HR).
  // Los bonos (+X) de clan, path, ropa, reliquias o vows NO consumen Investment Points.
  const stats = {};
  const gearStatTotals = {};
  for (const acc of equippedAccessories) {
    if (!acc || !acc.stats) continue;
    for (const [k, v] of Object.entries(acc.stats)) {
      gearStatTotals[k] = (gearStatTotals[k] || 0) + v;
    }
  }
  if (clothing && clothing.stats) {
    for (const [k, v] of Object.entries(clothing.stats)) {
      gearStatTotals[k] = (gearStatTotals[k] || 0) + v;
    }
  }

  const levelBudget = getLevelBudget(build.curseLevel);
  let statPointsSpent = 0;
  let rawStatSumCurrent = 0;
  const overCapStats = [];
  const belowMinStats = [];

  for (const st of GAME_DATA.stats) {
    let cap = grade.statCap;
    if (path?.capMultiplierStats && path.capMultiplierStats[st.id]) {
      cap = Math.round(grade.statCap * path.capMultiplierStats[st.id]);
    }
    if (path?.statCapsOverride && typeof path.statCapsOverride[st.id] === 'number') {
      cap = path.statCapsOverride[st.id];
    }

    const baseStart = cap === 0 ? 0 : (GAME_DATA.meta.baseStatValue ?? 1);
    const minBase = cap === 0 ? 0 : Math.max(baseStart, (path?.minBaseStats && path.minBaseStats[st.id]) || baseStart);
    const costToCap = Math.max(0, cap - baseStart);

    const parsedRaw = Math.floor(Number(build.allocatedStats[st.id] ?? baseStart));
    const allocated = Number.isFinite(parsedRaw) ? Math.max(0, parsedRaw) : baseStart;
    const isOverCap = allocated > cap;
    const isBelowMin = allocated < minBase;
    if (isOverCap) overCapStats.push({ id: st.id, label: st.label, allocated, cap });
    if (isBelowMin) belowMinStats.push({ id: st.id, label: st.label, allocated, minBase });

    const pointsSpent = Math.max(0, allocated - baseStart);
    statPointsSpent += pointsSpent;
    rawStatSumCurrent += allocated;

    const effectiveBase = Math.min(cap, allocated);
    const clanMod = (clan?.stats && clan.stats[st.id]) || 0;
    const pathMod = (path?.stats && path.stats[st.id]) || 0;
    const gearMod = gearStatTotals[st.id] || 0;
    const bonusMod = clanMod + pathMod + gearMod;
    const total = Math.max(0, effectiveBase + bonusMod);

    stats[st.id] = {
      id: st.id,
      label: st.label,
      short: st.short,
      color: st.color,
      baseStart,
      allocated,
      effectiveBase,
      pointsSpent,
      costToCap,
      clanMod,
      pathMod,
      gearMod,
      bonusMod,
      total,
      cap,
      minBase,
      isOverCap,
      isBelowMin,
      pctOfCap: cap > 0 ? Math.min(100, Math.round((effectiveBase / cap) * 100)) : 0
    };
  }

  const statPointsRemaining = levelBudget.isLevelSet
    ? levelBudget.availablePoints - statPointsSpent
    : null;
  const statPointsDeficit = statPointsRemaining !== null && statPointsRemaining < 0
    ? Math.abs(statPointsRemaining)
    : 0;
  const extraLevelsNeeded = statPointsDeficit > 0
    ? Math.ceil(statPointsDeficit / levelBudget.perLevelStatPoints)
    : 0;
  const requiredLevel = levelBudget.isLevelSet
    ? levelBudget.level + extraLevelsNeeded
    : null;
  const exceedsMaxLevel = requiredLevel !== null && requiredLevel > levelBudget.maxLevel;
  const maxStatsAtGradeCap = (() => {
    const costPerMax = Math.max(1, grade.statCap - 1);
    const pool = levelBudget.isLevelSet ? levelBudget.availablePoints : 0;
    const count = Math.floor(pool / costPerMax);
    const leftover = pool - count * costPerMax;
    return { costPerMax, count, leftover };
  })();

  const statBudget = {
    ...levelBudget,
    spent: statPointsSpent,
    rawSumCurrent: rawStatSumCurrent,
    remaining: statPointsRemaining,
    deficit: statPointsDeficit,
    extraLevelsNeeded,
    requiredLevel,
    exceedsMaxLevel,
    overCapStats,
    belowMinStats,
    maxStatsAtGradeCap,
    isValid: levelBudget.isLevelSet && statPointsDeficit === 0 && overCapStats.length === 0 && belowMinStats.length === 0
  };

  if (!levelBudget.isLevelSet) {
    validations.push({
      level: 'warning',
      text: 'Indica tu Curse Level exacto (1–60) en Statistics para validar los Investment Points.'
    });
  } else if (statPointsDeficit > 0) {
    validations.push({
      level: 'error',
      text: `Stats exceden el nivel ${levelBudget.level} por ${statPointsDeficit} Investment Points (gastas ${statPointsSpent} / ${levelBudget.availablePoints}; necesitas +${extraLevelsNeeded} nivel(es) → Lv ${requiredLevel}${exceedsMaxLevel ? ', supera el máx. Lv 60' : ''}).`
    });
  }
  for (const ov of overCapStats) {
    validations.push({
      level: 'error',
      text: `${ov.label} (${ov.allocated}) supera el tope de ${grade.name} (${ov.cap}).`
    });
  }
  for (const bm of belowMinStats) {
    validations.push({
      level: 'warning',
      text: `${bm.label} (${bm.allocated}) está por debajo del mínimo (${bm.minBase}).`
    });
  }

  // 4. Árbol de Habilidades Dinámico (Skill Tree)
  let cursePointsSpent = 0;
  let skillToolBonus = 0;
  let skillDrBonus = 0;
  let skillVsSorcererBonus = 0;
  let parryWindowBonus = 0;
  let hasRct = false;
  let barrierShred2x = false;

  for (const node of activeSkillNodes) {
    cursePointsSpent += node.cpCost || 0;
    if (node.reqStat && stats[node.reqStat.stat] && stats[node.reqStat.stat].total < node.reqStat.min) {
      validations.push({
        level: 'warning',
        text: `Nodo "${node.name}" pide ${node.reqStat.min} ${node.reqStat.stat.toUpperCase()} (tienes ${stats[node.reqStat.stat].total}).`
      });
    }
    const eff = node.effects || {};
    if (eff.cursedToolDmgBonus) skillToolBonus += eff.cursedToolDmgBonus;
    if (eff.hrDrBonus) skillDrBonus += eff.hrDrBonus;
    if (eff.vsSorcererBonus) skillVsSorcererBonus += eff.vsSorcererBonus;
    if (eff.parryWindowBonus) parryWindowBonus += eff.parryWindowBonus;
    if (eff.hasRct) hasRct = true;
    if (eff.barrierShred2x) barrierShred2x = true;
  }
  for (const d of activeSkillDiamonds) {
    cursePointsSpent += d.cpCost || 0;
  }

  // 5. Binding Vows (Catálogo equipado + ajuste manual opcional, respetando topes reales)
  let rawVowCtDmg = Number(build.vows.ctDmg || 0) / 100;
  let rawVowPhysDmg = Number(build.vows.physDmg || 0) / 100;
  let rawVowDr = Number(build.vows.dr || 0) / 100;
  let rawVowCeBonus = Number(build.vows.ceBonus || 0) / 100;
  let rawVowBfFreq = Math.max(1, Number(build.vows.bfFreq || 1));

  let vowHpPenalty = 0;
  let vowCePenalty = 0;
  let vowDmgTakenPenalty = 0;
  let vowSelfBleedPct = 0;
  let totalVowLinks = 0;
  let bfVowCount = 0;

  for (const vw of activeVows) {
    totalVowLinks += vw.linksEarned || 0;
    const e = vw.effects || {};
    if (e.ctDmg) rawVowCtDmg += e.ctDmg;
    if (e.physDmg) rawVowPhysDmg += e.physDmg;
    if (e.dr) rawVowDr += e.dr;
    if (e.ceBonus) rawVowCeBonus += e.ceBonus;
    if (e.bfFreqMult && e.bfFreqMult > 1) {
      bfVowCount += 1;
      rawVowBfFreq = Math.max(rawVowBfFreq, e.bfFreqMult);
    }
    if (e.hpPenalty) vowHpPenalty += e.hpPenalty;
    if (e.cePenalty) vowCePenalty += e.cePenalty;
    if (e.dmgTakenPenalty) vowDmgTakenPenalty += e.dmgTakenPenalty;
    if (e.selfBleedPctPerSec) vowSelfBleedPct += e.selfBleedPctPerSec;
  }

  if (bfVowCount > GAME_DATA.bindingVows.caps.maxBlackFlashVows) {
    validations.push({
      level: 'warning',
      text: `Límite real: solo hasta ${GAME_DATA.bindingVows.caps.maxBlackFlashVows} Binding Vows pueden otorgar frecuencia de Black Flash.`
    });
  }

  const vowCtDmg = Math.min(GAME_DATA.bindingVows.caps.ctDamageMax, Math.max(0, rawVowCtDmg));
  const vowPhysDmg = Math.min(0.75, Math.max(0, rawVowPhysDmg));
  const vowDr = Math.min(GAME_DATA.bindingVows.caps.damageReductionMax, Math.max(0, rawVowDr));
  const vowCeBonus = Math.max(0, rawVowCeBonus);
  const vowBfFreq = Math.min(GAME_DATA.bindingVows.caps.maxBlackFlashMultiplier, rawVowBfFreq);

  // 6. Vitales: HP, CE, DR y EHP
  const baseHp = grade.baseHp;
  const gorillaBonus = selectedPerks.some((p) => p.id === 'gorilla_build') ? 0.15 : 0;
  const maxHp = Math.max(20, Math.round(baseHp * (1 + gorillaBonus) * (1 - Math.min(0.75, vowHpPenalty))));

  let ceMult = 1;
  if (!hasCursedEnergy) {
    ceMult = 0;
  } else {
    if (path?.ceMultiplier) ceMult *= path.ceMultiplier;
    if (specialMods.ceBonus) ceMult *= (1 + specialMods.ceBonus);
    if (vowCeBonus > 0) ceMult *= (1 + vowCeBonus);
    if (vowCePenalty > 0) ceMult *= Math.max(0.1, 1 - vowCePenalty);
  }
  const cursedEnergyIndex = Math.round(stats.reserves.total * ceMult);
  const ceCostReduction = specialMods.ceCostReduction || 0;

  // Defensa y Daño Recibido
  const defK = Math.max(1, Number(build.formula.defenseMitigationK) || 250);
  const ownDefenseMitigation = stats.defense.total / (stats.defense.total + defK);
  let incomingMult = 1 - ownDefenseMitigation;
  incomingMult *= (1 - vowDr);
  if (skillDrBonus > 0) incomingMult *= (1 - skillDrBonus);
  if (build.toggles.infinityActive && technique?.id === 'limitless') {
    incomingMult *= (1 - 0.33);
  }

  let extraDmgTaken = vowDmgTakenPenalty;
  if (selectedFlaws.some((f) => f.id === 'glass_jaw')) extraDmgTaken += 0.10;
  if (selectedFlaws.some((f) => f.id === 'burns_in_the_sun') && build.toggles.daylightActive) extraDmgTaken += 0.25;
  for (const st of activeStatuses) {
    if (st.dmgTaken) extraDmgTaken += st.dmgTaken;
  }
  incomingMult *= (1 + extraDmgTaken);

  const effectiveHp = Math.round(maxHp / Math.max(0.15, incomingMult));
  const totalDrPct = Math.round((1 - incomingMult) * 100);

  // 7. Motor de Daño (Físico/Arma y Técnica Maldita)
  const f = build.formula;
  const hasAnyPhysSetup = Boolean(
    primaryWeapon ||
    stats.strength.effectiveBase > stats.strength.baseStart ||
    stats.strength.bonusMod > 0 ||
    vowPhysDmg > 0 ||
    activeSkillNodes.some((n) => n.branch === 'strength') ||
    selectedPerks.some((p) => p.modifiers.physAvgDmgBonus) ||
    Boolean(specialMods.physDmgBonus) ||
    (path && (path.cursedToolBonus > 0 || path.vsSorcererBonus > 0))
  );

  const weaponHasConfirmedDmg = Boolean(primaryWeapon?.cardStats && typeof primaryWeapon.cardStats.damage === 'number');
  const baseWeaponDmg = !hasAnyPhysSetup
    ? 0
    : weaponHasConfirmedDmg
      ? primaryWeapon.cardStats.damage
      : Number(f.baseWeaponDmgFallback || 35);
  const baseTechDmg = Number(f.baseTechniqueMoveDmg || 40);

  const strScale = 1 + stats.strength.total * Number(f.strengthScalingPerPoint || 0.005);
  const outScale = 1 + stats.output.total * Number(f.outputScalingPerPoint || 0.005);

  const physBonuses = [];
  const physNotes = [];
  if (primaryWeapon?.isCursedTool) {
    if (path?.id === 'barely_any_ce' && path.cursedToolBonus > 0) {
      physBonuses.push(path.cursedToolBonus);
      physNotes.push({ label: `${path.name} (Cursed Tool)`, val: path.cursedToolBonus, confirmed: true });
    }
    if (skillToolBonus > 0) {
      physBonuses.push(skillToolBonus);
      physNotes.push({ label: 'Skill Tree: Tool Master', val: skillToolBonus, confirmed: false });
    } else if (path?.id === 'no_cursed_energy' && path.cursedToolBonus > 0) {
      physBonuses.push(path.cursedToolBonus);
      physNotes.push({ label: 'No CE (bono base Cursed Tool)', val: path.cursedToolBonus, confirmed: false });
    }
  }
  if (build.toggles.vsSorcerer && (skillVsSorcererBonus > 0 || (path && path.vsSorcererBonus > 0))) {
    const val = skillVsSorcererBonus > 0 ? skillVsSorcererBonus : path.vsSorcererBonus;
    physBonuses.push(val);
    physNotes.push({ label: 'Skill Tree: Sorcerer Killer (vs Hechicero)', val, confirmed: false });
  }
  if (specialMods.physDmgBonus) {
    physBonuses.push(specialMods.physDmgBonus);
    physNotes.push({ label: `${special.name} (mov. físicos)`, val: specialMods.physDmgBonus, confirmed: true });
  }
  if (vowPhysDmg > 0) {
    physBonuses.push(vowPhysDmg);
    physNotes.push({ label: 'Binding Vows (Físico)', val: vowPhysDmg, confirmed: true });
  }

  const ctBonuses = [];
  const ctNotes = [];
  if (vowCtDmg > 0) {
    ctBonuses.push(vowCtDmg);
    ctNotes.push({ label: 'Binding Vows (CT, tope 75%)', val: vowCtDmg, confirmed: true });
  }
  if (special?.id === 'sukunas_vessel' && technique?.id === 'shrine') {
    const fingers = Math.max(0, Math.min(20, Number(build.sukunaFingers || 0)));
    const vesselBonus = fingers * 0.015;
    if (vesselBonus > 0) {
      ctBonuses.push(vesselBonus);
      ctNotes.push({ label: `Sukuna's Vessel (${fingers} dedos)`, val: vesselBonus, confirmed: true });
    }
  }

  const sharedBonuses = [];
  const sharedNotes = [];
  if (build.toggles.conditionalBuffs) {
    if (specialMods.conditionalDmg) {
      sharedBonuses.push(specialMods.conditionalDmg);
      sharedNotes.push({ label: specialMods.conditionalLabel, val: specialMods.conditionalDmg, confirmed: true });
    }
    for (const perk of selectedPerks) {
      if (perk.modifiers.conditionalDmg) {
        sharedBonuses.push(perk.modifiers.conditionalDmg);
        sharedNotes.push({ label: perk.modifiers.conditionalLabel, val: perk.modifiers.conditionalDmg, confirmed: true });
      }
      if (perk.modifiers.luckyAvgDmg) {
        sharedBonuses.push(perk.modifiers.luckyAvgDmg);
        sharedNotes.push({ label: 'Feeling Lucky (esperado)', val: perk.modifiers.luckyAvgDmg, confirmed: true });
      }
      if (perk.modifiers.conditionalCtDmg) {
        ctBonuses.push(perk.modifiers.conditionalCtDmg);
        ctNotes.push({ label: perk.modifiers.conditionalLabel, val: perk.modifiers.conditionalCtDmg, confirmed: true });
      }
    }
  }

  for (const perk of selectedPerks) {
    if (perk.modifiers.physAvgDmgBonus) {
      physBonuses.push(perk.modifiers.physAvgDmgBonus);
      physNotes.push({ label: `${perk.name} (promedio)`, val: perk.modifiers.physAvgDmgBonus, confirmed: true });
    }
  }

  if (selectedFlaws.some((fl) => fl.id === 'cant_finish_it') && build.toggles.vsLowHpPlayer) {
    sharedBonuses.push(-0.35);
    sharedNotes.push({ label: "Can't Finish It (<40% HP PvP)", val: -0.35, confirmed: true });
  }

  const calmResist = specialMods.terrifiedResist || 0;
  for (const st of activeStatuses) {
    let pVal = st.physDmg || 0;
    let cVal = st.ctDmg || 0;
    if (st.affectedByCalm && calmResist > 0) {
      pVal *= (1 - calmResist);
      cVal *= (1 - calmResist);
    }
    if (pVal !== 0) {
      physBonuses.push(pVal);
      physNotes.push({ label: `Estado: ${st.name}`, val: pVal, confirmed: true });
    }
    if (cVal !== 0) {
      ctBonuses.push(cVal);
      ctNotes.push({ label: `Estado: ${st.name}`, val: cVal, confirmed: true });
    }
  }

  const physMult = combineMultipliers([...physBonuses, ...sharedBonuses], f.stackingMode);
  const ctMult = combineMultipliers([...ctBonuses, ...sharedBonuses], f.stackingMode);

  const targetDef = Math.max(0, Number(f.targetDefense || 0));
  const soulPerceptionBypass = Boolean(primaryWeapon?.ignoresDefenseWithSoulPerception && specialMods.sskFullPower);
  const targetMitigation = soulPerceptionBypass ? 0 : targetDef / (targetDef + defK);
  const targetMitigationTech = targetDef / (targetDef + defK);

  const sparkless = selectedFlaws.some((fl) => fl.id === 'sparkless');
  const blackFlashAllowed = allowsBlackFlash && !sparkless;
  const baseBfChance = Number(f.blackFlashBaseChance || 0.05);
  const sparksMult = specialMods.blackFlashBoost ? 2.0 : 1.0;
  const bfChance = blackFlashAllowed ? Math.min(0.65, baseBfChance * vowBfFreq * sparksMult) : 0;
  const bfMult = Number(f.blackFlashMultiplier || 2.0);

  const physicalNormal = hasAnyPhysSetup ? baseWeaponDmg * strScale * physMult * (1 - targetMitigation) : 0;
  const physicalBlackFlash = hasAnyPhysSetup && blackFlashAllowed ? physicalNormal * bfMult : physicalNormal;
  const physicalAvg = hasAnyPhysSetup ? physicalNormal * (1 - bfChance) + physicalBlackFlash * bfChance : 0;

  const hasTech = allowsTechnique && hasRealTechnique;
  const techniqueNormal = hasTech ? baseTechDmg * outScale * ctMult * (1 - targetMitigationTech) : 0;
  const techniqueBlackFlash = hasTech && blackFlashAllowed ? techniqueNormal * bfMult : techniqueNormal;
  const techniqueAvg = hasTech ? techniqueNormal * (1 - bfChance) + techniqueBlackFlash * bfChance : 0;

  // 8. Desglose paso a paso para "Cómo se calcula"
  const vowPenaltySummary = [];
  if (vowHpPenalty > 0) vowPenaltySummary.push(`-${Math.round(vowHpPenalty * 100)}% HP Máx`);
  if (vowCePenalty > 0) vowPenaltySummary.push(`-${Math.round(vowCePenalty * 100)}% CE`);
  if (vowDmgTakenPenalty > 0) vowPenaltySummary.push(`+${Math.round(vowDmgTakenPenalty * 100)}% daño recibido`);
  if (vowSelfBleedPct > 0) vowPenaltySummary.push(`Sangrado ${vowSelfBleedPct}% HP/s`);

  const breakdown = {
    physical: hasAnyPhysSetup
      ? [
          {
            step: 1,
            label: primaryWeapon ? `Daño base (${primaryWeapon.name})` : 'Daño base físico (sin arma)',
            formula: weaponHasConfirmedDmg ? `${baseWeaponDmg.toFixed(1)} (carta confirmada)` : `${baseWeaponDmg.toFixed(1)} (fallback editable)`,
            value: baseWeaponDmg.toFixed(1),
            confirmed: weaponHasConfirmedDmg
          },
          {
            step: 2,
            label: `Escalado de Strength (${stats.strength.total} STR)`,
            formula: `1 + (${stats.strength.total} × ${(f.strengthScalingPerPoint * 100).toFixed(2)}%)`,
            value: `×${strScale.toFixed(3)}`,
            confirmed: false
          },
          {
            step: 3,
            label: `Modificadores (${f.stackingMode === 'additive' ? 'Aditivos' : 'Multiplicativos'})`,
            formula: [...physNotes, ...sharedNotes].length
              ? [...physNotes, ...sharedNotes].map((n) => `${n.label}: ${n.val >= 0 ? '+' : ''}${(n.val * 100).toFixed(1)}%`).join(' | ')
              : 'Sin bonos activos',
            value: `×${physMult.toFixed(3)}`,
            confirmed: true
          },
          {
            step: 4,
            label: soulPerceptionBypass ? 'Penetración Soul Split Katana + Soul Perception' : `Mitigación del objetivo (${targetDef} DEF)`,
            formula: soulPerceptionBypass ? 'Ignora mitigación de defensa (0% reducción)' : `1 - (${targetDef} / (${targetDef} + ${defK}))`,
            value: `×${(1 - targetMitigation).toFixed(3)}`,
            confirmed: soulPerceptionBypass
          },
          {
            step: 5,
            label: 'Black Flash (crítico esperado)',
            formula: blackFlashAllowed
              ? `${(bfChance * 100).toFixed(1)}% prob. (Vows ${vowBfFreq.toFixed(1)}x) × ${bfMult.toFixed(2)}x daño`
              : 'Deshabilitado (No CE o Flaw Sparkless)',
            value: `${physicalAvg.toFixed(1)} DMG prom.`,
            confirmed: !blackFlashAllowed
          }
        ]
      : [
          {
            step: 1,
            label: 'Sin arma ni Strength asignada',
            formula: 'Equipa un arma o asigna Strength para calcular daño físico.',
            value: '0.0',
            confirmed: true
          }
        ],
    technique: hasTech
      ? [
          {
            step: 1,
            label: `Daño base de habilidad (${technique.name})`,
            formula: `${baseTechDmg.toFixed(1)} (valor de prueba editable)`,
            value: baseTechDmg.toFixed(1),
            confirmed: false
          },
          {
            step: 2,
            label: `Escalado de Output (${stats.output.total} OUT)`,
            formula: `1 + (${stats.output.total} × ${(f.outputScalingPerPoint * 100).toFixed(2)}%)`,
            value: `×${outScale.toFixed(3)}`,
            confirmed: false
          },
          {
            step: 3,
            label: `Modificadores CT (${f.stackingMode === 'additive' ? 'Aditivos' : 'Multiplicativos'})`,
            formula: [...ctNotes, ...sharedNotes].length
              ? [...ctNotes, ...sharedNotes].map((n) => `${n.label}: ${n.val >= 0 ? '+' : ''}${(n.val * 100).toFixed(1)}%`).join(' | ')
              : 'Sin bonos activos',
            value: `×${ctMult.toFixed(3)}`,
            confirmed: true
          },
          {
            step: 4,
            label: `Mitigación del objetivo (${targetDef} DEF)`,
            formula: `1 - (${targetDef} / (${targetDef} + ${defK}))`,
            value: `×${(1 - targetMitigationTech).toFixed(3)}`,
            confirmed: false
          },
          {
            step: 5,
            label: 'Black Flash en Técnica (esperado)',
            formula: blackFlashAllowed
              ? `${(bfChance * 100).toFixed(1)}% prob. × ${bfMult.toFixed(2)}x daño`
              : 'Deshabilitado',
            value: `${techniqueAvg.toFixed(1)} DMG prom.`,
            confirmed: !blackFlashAllowed
          }
        ]
      : [
          {
            step: 1,
            label: 'Sin Técnica Maldita activa',
            formula: 'El Path o selección actual no usa Técnica Maldita.',
            value: '0.0',
            confirmed: true
          }
        ],
    vowsSummary: {
      activeCount: activeVows.length,
      totalLinks: totalVowLinks,
      ctDmgPct: Math.round(vowCtDmg * 100),
      physDmgPct: Math.round(vowPhysDmg * 100),
      drPct: Math.round(vowDr * 100),
      ceBonusPct: Math.round(vowCeBonus * 100),
      bfFreq: vowBfFreq,
      penalties: vowPenaltySummary
    }
  };

  return {
    build,
    skillTree,
    entities: {
      grade,
      clan,
      path,
      technique,
      special,
      primaryWeapon,
      equippedWeapons,
      equippedAccessories,
      clothing,
      selectedPerks,
      selectedFlaws,
      activeSkillNodes,
      activeSkillDiamonds,
      activeVows
    },
    skillTreeSummary: {
      nodeCount: activeSkillNodes.filter((n) => !n.isAnchor).length,
      diamondCount: activeSkillDiamonds.length,
      cursePointsSpent,
      hasRct,
      parryWindowBonus,
      barrierShred2x,
      skillToolBonus,
      skillDrBonus,
      skillVsSorcererBonus
    },
    vowsSummary: breakdown.vowsSummary,
    budget: {
      basePoints: GAME_DATA.meta.baseBuildPoints,
      flawRefundRaw,
      flawRefundCapped,
      totalBudget,
      spent: { clan: clanCost, path: pathCost, technique: techCost, perks: perksCost, total: spentTotal },
      remaining,
      isOverBudget: remaining < 0,
      discountsApplied
    },
    validations,
    stats,
    statBudget,
    vitals: {
      baseHp,
      maxHp,
      cursedEnergyIndex,
      ceCostReduction,
      vowDr,
      ownDefenseMitigation,
      totalDrPct,
      effectiveHp,
      firstHitDr: specialMods.firstHitDr || 0,
      vowHpPenalty,
      vowSelfBleedPct
    },
    damage: {
      baseWeaponDmg,
      weaponHasConfirmedDmg,
      baseTechDmg,
      physicalNormal,
      physicalBlackFlash,
      physicalAvg,
      techniqueNormal,
      techniqueBlackFlash,
      techniqueAvg,
      hasTech,
      hasAnyPhysSetup,
      blackFlashAllowed,
      bfChance,
      bfMult,
      soulPerceptionBypass,
      targetMitigationPct: Math.round(targetMitigation * 100)
    },
    breakdown
  };
}

export function compareBuilds(currentCalc, referenceCalc) {
  if (!referenceCalc) return null;
  const delta = (a, b) => Number((a - b).toFixed(1));
  const statDeltas = {};
  for (const st of GAME_DATA.stats) {
    statDeltas[st.id] = delta(currentCalc.stats[st.id].total, referenceCalc.stats[st.id].total);
  }
  return {
    maxHp: delta(currentCalc.vitals.maxHp, referenceCalc.vitals.maxHp),
    effectiveHp: delta(currentCalc.vitals.effectiveHp, referenceCalc.vitals.effectiveHp),
    cursedEnergyIndex: delta(currentCalc.vitals.cursedEnergyIndex, referenceCalc.vitals.cursedEnergyIndex),
    physicalAvg: delta(currentCalc.damage.physicalAvg, referenceCalc.damage.physicalAvg),
    techniqueAvg: delta(currentCalc.damage.techniqueAvg, referenceCalc.damage.techniqueAvg),
    totalDrPct: delta(currentCalc.vitals.totalDrPct, referenceCalc.vitals.totalDrPct),
    spentPoints: delta(currentCalc.budget.spent.total, referenceCalc.budget.spent.total),
    cursePointsSpent: delta(currentCalc.skillTreeSummary.cursePointsSpent, referenceCalc.skillTreeSummary.cursePointsSpent),
    vowCount: delta(currentCalc.vowsSummary.activeCount, referenceCalc.vowsSummary.activeCount),
    stats: statDeltas
  };
}
