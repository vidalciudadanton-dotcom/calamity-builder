import { GAME_DATA } from '../data/gameData.js';

const byId = (list, id) => list.find((item) => item.id === id) || null;

export function createDefaultBuild() {
  return {
    name: 'Gojo Limitless Burst',
    lifeMode: 'infinite',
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
    allocatedStats: {
      output: 300,
      reserves: 250,
      strength: 50,
      defense: 150,
      agility: 150,
      barrier: 150,
      intelligence: 50
    },
    vows: {
      ctDmg: 60,
      physDmg: 0,
      dr: 20,
      ceBonus: 45,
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
  const defaults = createDefaultBuild();
  const build = {
    ...defaults,
    ...rawBuild,
    allocatedStats: { ...defaults.allocatedStats, ...(rawBuild.allocatedStats || {}) },
    vows: { ...defaults.vows, ...(rawBuild.vows || {}) },
    toggles: { ...defaults.toggles, ...(rawBuild.toggles || {}) },
    formula: { ...GAME_DATA.formulaDefaults, ...(rawBuild.formula || {}) }
  };

  const grade = byId(GAME_DATA.grades, build.gradeId) || GAME_DATA.grades[0];
  const clan = byId(GAME_DATA.clans, build.clanId) || GAME_DATA.clans[0];
  const path = byId(GAME_DATA.paths, build.pathId) || GAME_DATA.paths[0];
  const technique = byId(GAME_DATA.techniques, build.techniqueId) || GAME_DATA.techniques[0];
  const special = byId(GAME_DATA.specials, build.specialId) || GAME_DATA.specials[0];
  const isPD = build.lifeMode === 'permadeath';
  const specialMods = (special.modifiers && (isPD ? special.modifiers.permadeath : special.modifiers.infinite)) || {};

  const selectedPerks = (build.perks || []).map((id) => byId(GAME_DATA.perks, id)).filter(Boolean);
  const selectedFlaws = (build.flaws || []).map((id) => byId(GAME_DATA.flaws, id)).filter(Boolean);
  const equippedWeapons = (build.weapons || [null, null]).map((id) => (id ? byId(GAME_DATA.weapons, id) : null));
  const primaryWeapon = equippedWeapons.find(Boolean) || null;
  const equippedAccessories = (build.accessories || [null, null, null]).map((id) => (id ? byId(GAME_DATA.accessories, id) : null));
  const clothing = build.clothingId ? byId(GAME_DATA.clothingSets, build.clothingId) : null;
  const activeStatuses = (build.activeStatuses || []).map((id) => byId(GAME_DATA.statusEffects, id)).filter(Boolean);

  // 1. Validaciones y Restricciones reales del juego
  const validations = [];
  if (special.locksClan && clan.id !== special.locksClan) {
    const reqClan = byId(GAME_DATA.clans, special.locksClan);
    validations.push({
      level: 'error',
      text: `${special.name} bloquea tu clan a ${reqClan ? reqClan.name : special.locksClan}.`
    });
  }
  if (special.blocksPaths && special.blocksPaths.includes(path.id)) {
    validations.push({
      level: 'error',
      text: `${special.name} no es compatible con el Path "${path.name}".`
    });
  }
  if (!path.allowsTechnique && technique.id !== 'none') {
    validations.push({
      level: 'error',
      text: `El Path "${path.name}" no permite equipar una Técnica Maldita.`
    });
  }

  for (const perk of selectedPerks) {
    if (perk.requires === 'cursed_energy' && !path.hasCursedEnergy) {
      validations.push({ level: 'error', text: `Perk "${perk.name}" requiere Energía Maldita.` });
    }
    if (perk.requires === 'technique' && technique.id === 'none') {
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
    if (flaw.requires === 'cursed_energy' && !path.hasCursedEnergy) {
      validations.push({ level: 'warning', text: `Flaw "${flaw.name}" requiere Energía Maldita.` });
    }
    if (flaw.requires === 'technique' && technique.id === 'none') {
      validations.push({ level: 'warning', text: `Flaw "${flaw.name}" requiere una Técnica Maldita.` });
    }
  }

  // 2. Presupuesto de puntos (20 base + hasta 10 por Flaws = 30 máx)
  const discountsApplied = [];
  const clanCost = clan.cost;
  let pathCost = path.cost;
  if (clan.discounts?.paths?.[path.id]) {
    const d = clan.discounts.paths[path.id];
    pathCost = Math.max(0, pathCost - d);
    discountsApplied.push(`${clan.name}: -${d} pts en ${path.name}`);
  }
  let techCost = technique.cost;
  if (clan.discounts?.techniques?.[technique.id]) {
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

  // 3. Topes y suma de los 7 Stats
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

  for (const st of GAME_DATA.stats) {
    let cap = grade.statCap;
    if (path.capMultiplierStats && path.capMultiplierStats[st.id]) {
      cap = Math.round(grade.statCap * path.capMultiplierStats[st.id]);
    }
    if (path.statCapsOverride && typeof path.statCapsOverride[st.id] === 'number') {
      cap = path.statCapsOverride[st.id];
    }

    const minBase = (path.minBaseStats && path.minBaseStats[st.id]) || 0;
    const rawAlloc = Number(build.allocatedStats[st.id] ?? 0);
    const allocated = Math.max(minBase, Math.min(cap, Number.isFinite(rawAlloc) ? rawAlloc : 0));
    const clanMod = (clan.stats && clan.stats[st.id]) || 0;
    const pathMod = (path.stats && path.stats[st.id]) || 0;
    const gearMod = gearStatTotals[st.id] || 0;
    const total = Math.max(0, allocated + clanMod + pathMod + gearMod);

    stats[st.id] = {
      id: st.id,
      label: st.label,
      short: st.short,
      color: st.color,
      allocated,
      clanMod,
      pathMod,
      gearMod,
      total,
      cap,
      minBase,
      pctOfCap: cap > 0 ? Math.min(100, Math.round((total / cap) * 100)) : 0
    };
  }

  // 4. Binding Vows (con topes reales verificados)
  const vowCtDmg = Math.min(GAME_DATA.bindingVows.caps.ctDamageMax, Math.max(0, Number(build.vows.ctDmg || 0) / 100));
  const vowPhysDmg = Math.min(0.75, Math.max(0, Number(build.vows.physDmg || 0) / 100));
  const vowDr = Math.min(GAME_DATA.bindingVows.caps.damageReductionMax, Math.max(0, Number(build.vows.dr || 0) / 100));
  const vowCeBonus = Math.max(0, Number(build.vows.ceBonus || 0) / 100);
  const vowBfFreq = Math.min(GAME_DATA.bindingVows.caps.maxBlackFlashMultiplier, Math.max(1, Number(build.vows.bfFreq || 1)));

  // 5. Vitales: HP, CE, DR y EHP
  const baseHp = grade.baseHp;
  const gorillaBonus = selectedPerks.some((p) => p.id === 'gorilla_build') ? 0.15 : 0;
  const maxHp = Math.round(baseHp * (1 + gorillaBonus));

  // Energía Maldita relativa (índice basado en Reserves)
  let ceMult = 1;
  if (!path.hasCursedEnergy) {
    ceMult = 0;
  } else {
    if (path.ceMultiplier) ceMult *= path.ceMultiplier;
    if (specialMods.ceBonus) ceMult *= (1 + specialMods.ceBonus);
    if (vowCeBonus > 0) ceMult *= (1 + vowCeBonus);
  }
  const cursedEnergyIndex = Math.round(stats.reserves.total * ceMult);
  const ceCostReduction = specialMods.ceCostReduction || 0;

  // Defensa y Daño Recibido
  const defK = Math.max(1, Number(build.formula.defenseMitigationK) || 250);
  const ownDefenseMitigation = stats.defense.total / (stats.defense.total + defK);
  let incomingMult = 1 - ownDefenseMitigation;
  incomingMult *= (1 - vowDr);
  if (build.toggles.infinityActive && technique.id === 'limitless') {
    incomingMult *= (1 - 0.33);
  }

  let extraDmgTaken = 0;
  if (selectedFlaws.some((f) => f.id === 'glass_jaw')) extraDmgTaken += 0.10;
  if (selectedFlaws.some((f) => f.id === 'burns_in_the_sun') && build.toggles.daylightActive) extraDmgTaken += 0.25;
  for (const st of activeStatuses) {
    if (st.dmgTaken) extraDmgTaken += st.dmgTaken;
  }
  incomingMult *= (1 + extraDmgTaken);

  const effectiveHp = Math.round(maxHp / Math.max(0.15, incomingMult));
  const totalDrPct = Math.round((1 - incomingMult) * 100);

  // 6. Motor de Daño (Físico/Arma y Técnica Maldita)
  const f = build.formula;
  const weaponHasConfirmedDmg = primaryWeapon && primaryWeapon.cardStats && typeof primaryWeapon.cardStats.damage === 'number';
  const baseWeaponDmg = weaponHasConfirmedDmg ? primaryWeapon.cardStats.damage : Number(f.baseWeaponDmgFallback || 35);
  const baseTechDmg = Number(f.baseTechniqueMoveDmg || 40);

  const strScale = 1 + stats.strength.total * Number(f.strengthScalingPerPoint || 0.005);
  const outScale = 1 + stats.output.total * Number(f.outputScalingPerPoint || 0.005);

  // Modificadores físicos
  const physBonuses = [];
  const physNotes = [];
  if (primaryWeapon?.isCursedTool && path.cursedToolBonus > 0) {
    physBonuses.push(path.cursedToolBonus);
    physNotes.push({ label: `${path.name} (Cursed Tool)`, val: path.cursedToolBonus, confirmed: path.id === 'barely_any_ce' });
  }
  if (path.vsSorcererBonus && build.toggles.vsSorcerer) {
    physBonuses.push(path.vsSorcererBonus);
    physNotes.push({ label: 'HR Sorcerer Killer (vs Hechicero)', val: path.vsSorcererBonus, confirmed: false });
  }
  if (specialMods.physDmgBonus) {
    physBonuses.push(specialMods.physDmgBonus);
    physNotes.push({ label: `${special.name} (mov. físicos)`, val: specialMods.physDmgBonus, confirmed: true });
  }
  if (vowPhysDmg > 0) {
    physBonuses.push(vowPhysDmg);
    physNotes.push({ label: 'Binding Vow (Físico)', val: vowPhysDmg, confirmed: true });
  }

  // Modificadores de técnica
  const ctBonuses = [];
  const ctNotes = [];
  if (vowCtDmg > 0) {
    ctBonuses.push(vowCtDmg);
    ctNotes.push({ label: 'Binding Vow (CT, máx 75%)', val: vowCtDmg, confirmed: true });
  }
  if (special.id === 'sukunas_vessel' && technique.id === 'shrine') {
    const fingers = Math.max(0, Math.min(20, Number(build.sukunaFingers || 0)));
    const vesselBonus = fingers * 0.015;
    if (vesselBonus > 0) {
      ctBonuses.push(vesselBonus);
      ctNotes.push({ label: `Sukuna's Vessel (${fingers} dedos)`, val: vesselBonus, confirmed: true });
    }
  }

  // Modificadores compartidos (Perks, Specials condicionales, Estados, Flaws)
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

  // Perks de promedio físico (siempre activos)
  for (const perk of selectedPerks) {
    if (perk.modifiers.physAvgDmgBonus) {
      physBonuses.push(perk.modifiers.physAvgDmgBonus);
      physNotes.push({ label: `${perk.name} (promedio)`, val: perk.modifiers.physAvgDmgBonus, confirmed: true });
    }
  }

  // Flaws de penalización de daño
  if (selectedFlaws.some((fl) => fl.id === 'cant_finish_it') && build.toggles.vsLowHpPlayer) {
    sharedBonuses.push(-0.35);
    sharedNotes.push({ label: "Can't Finish It (<40% HP PvP)", val: -0.35, confirmed: true });
  }

  // Estados activos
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

  // Mitigación del objetivo (y bypass de Soul Split Katana + Soul Perception)
  const targetDef = Math.max(0, Number(f.targetDefense || 0));
  const soulPerceptionBypass = Boolean(primaryWeapon?.ignoresDefenseWithSoulPerception && specialMods.sskFullPower);
  const targetMitigation = soulPerceptionBypass ? 0 : targetDef / (targetDef + defK);
  const targetMitigationTech = targetDef / (targetDef + defK);

  // Black Flash
  const sparkless = selectedFlaws.some((fl) => fl.id === 'sparkless');
  const blackFlashAllowed = path.allowsBlackFlash && !sparkless;
  const baseBfChance = Number(f.blackFlashBaseChance || 0.05);
  const sparksMult = specialMods.blackFlashBoost ? 2.0 : 1.0; // estimación auditable
  const bfChance = blackFlashAllowed ? Math.min(0.65, baseBfChance * vowBfFreq * sparksMult) : 0;
  const bfMult = Number(f.blackFlashMultiplier || 2.0);

  const physicalNormal = baseWeaponDmg * strScale * physMult * (1 - targetMitigation);
  const physicalBlackFlash = blackFlashAllowed ? physicalNormal * bfMult : physicalNormal;
  const physicalAvg = physicalNormal * (1 - bfChance) + physicalBlackFlash * bfChance;

  const hasTech = path.allowsTechnique && technique.id !== 'none';
  const techniqueNormal = hasTech ? baseTechDmg * outScale * ctMult * (1 - targetMitigationTech) : 0;
  const techniqueBlackFlash = hasTech && blackFlashAllowed ? techniqueNormal * bfMult : techniqueNormal;
  const techniqueAvg = hasTech ? techniqueNormal * (1 - bfChance) + techniqueBlackFlash * bfChance : 0;

  // 7. Desglose paso a paso para el panel "Cómo se calcula"
  const breakdown = {
    physical: [
      {
        step: 1,
        label: primaryWeapon ? `Daño base (${primaryWeapon.name})` : 'Daño base físico (sin arma)',
        formula: weaponHasConfirmedDmg ? `${baseWeaponDmg.toFixed(1)} (carta confirmada)` : `${baseWeaponDmg.toFixed(1)} (fallback editable)`,
        value: baseWeaponDmg.toFixed(1),
        confirmed: Boolean(weaponHasConfirmedDmg)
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
          ? `${(bfChance * 100).toFixed(1)}% prob. × ${bfMult.toFixed(2)}x daño`
          : 'Deshabilitado (No CE o Flaw Sparkless)',
        value: `${physicalAvg.toFixed(1)} DMG prom.`,
        confirmed: !blackFlashAllowed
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
        ]
  };

  return {
    build,
    entities: { grade, clan, path, technique, special, primaryWeapon, equippedWeapons, equippedAccessories, clothing, selectedPerks, selectedFlaws },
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
    vitals: {
      baseHp,
      maxHp,
      cursedEnergyIndex,
      ceCostReduction,
      vowDr,
      ownDefenseMitigation,
      totalDrPct,
      effectiveHp,
      firstHitDr: specialMods.firstHitDr || 0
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
    stats: statDeltas
  };
}
