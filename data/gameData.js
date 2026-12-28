/**
 * CALAMITY (Roblox — Sushi Deluxe Studios)
 * Base de datos oficial/verificada (Early Access — Diciembre 2026).
 * Separada de la lógica para facilitar actualizaciones tras parches.
 *
 * NOTA: Cualquier estadística o constante no publicada oficialmente por el estudio
 * lleva `pendingConfirm: true` y nunca se inventa como dato oficial.
 */

export const GAME_DATA = {
  meta: {
    gameName: 'CALAMITY',
    studio: 'Sushi Deluxe Studios',
    version: 'Early Access (Dic 2026)',
    dataRevision: '2026-12-25',
    baseBuildPoints: 20,
    maxFlawRefund: 10,
    maxTotalBuildPoints: 30,
    baseStatValue: 1,
    startingStatPoints: 5,
    minCurseLevel: 1,
    maxCurseLevel: 60,
    statPointsPerLevel: 17,
    cursePointsPerLevel: 2,
    defaultWeaponSlots: 2,
    rikaExtraStorageSlots: 10,
    barelyAnyCeToolSlots: 5
  },

  /**
   * Rarezas basadas en las etiquetas oficiales del Trello de CALAMITY.
   * Los códigos HEX exactos del cliente Roblox están pendientes de confirmar;
   * los colores usados respetan exactamente el color oficial asignado en Trello.
   */
  rarities: {
    common: {
      id: 'common',
      label: 'Common',
      trelloColor: 'black_light',
      color: '#9ca3af',
      bg: 'rgba(156, 163, 175, 0.14)',
      border: 'rgba(156, 163, 175, 0.45)'
    },
    uncommon: {
      id: 'uncommon',
      label: 'Uncommon',
      trelloColor: 'green',
      color: '#4ade80',
      bg: 'rgba(74, 222, 128, 0.14)',
      border: 'rgba(74, 222, 128, 0.48)'
    },
    rare: {
      id: 'rare',
      label: 'Rare',
      trelloColor: 'blue',
      color: '#38bdf8',
      bg: 'rgba(56, 189, 248, 0.14)',
      border: 'rgba(56, 189, 248, 0.5)'
    },
    legendary: {
      id: 'legendary',
      label: 'Legendary',
      trelloColor: 'yellow_dark',
      color: '#facc15',
      bg: 'rgba(250, 204, 21, 0.14)',
      border: 'rgba(250, 204, 21, 0.55)'
    },
    special_grade: {
      id: 'special_grade',
      label: 'Special Grade',
      trelloColor: 'yellow_dark',
      color: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.16)',
      border: 'rgba(245, 158, 11, 0.6)'
    },
    mythic: {
      id: 'mythic',
      label: 'Mythic',
      trelloColor: 'purple',
      color: '#c084fc',
      bg: 'rgba(192, 132, 252, 0.16)',
      border: 'rgba(192, 132, 252, 0.62)'
    },
    boss_relic: {
      id: 'boss_relic',
      label: 'Boss Relic',
      trelloColor: 'red',
      color: '#f43f5e',
      bg: 'rgba(244, 63, 94, 0.16)',
      border: 'rgba(244, 63, 94, 0.65)'
    }
  },

  stats: [
    { id: 'strength', label: 'Strength', short: 'STR', color: '#f97316', desc: 'Escala el daño físico (M1, artes marciales y armas/cursed tools).' },
    { id: 'defense', label: 'Defense', short: 'DEF', color: '#22c55e', desc: 'Reduce el daño físico recibido.' },
    { id: 'agility', label: 'Agility', short: 'AGI', color: '#facc15', desc: 'Velocidad de movimiento y respuesta física.' },
    { id: 'intelligence', label: 'Intelligence', short: 'INT', color: '#e879f9', desc: 'Atributo de utilidad/intercambio en clanes.' },
    { id: 'output', label: 'Output', short: 'OUT', color: '#c084fc', desc: 'Escala el daño de Técnicas Malditas y desbloquea nodos del Skill Tree.' },
    { id: 'barrier', label: 'Barrier', short: 'BAR', color: '#60a5fa', desc: 'Estadística defensiva para barreras, dominios y guardia.' },
    { id: 'reserves', label: 'Reserves', short: 'RES', color: '#38bdf8', desc: 'Aumenta tu reserva máxima de Energía Maldita (CE).' }
  ],

  grades: [
    { id: 'grade_4', name: 'Grade 4', statCap: 50, baseHp: 100 },
    { id: 'grade_3', name: 'Grade 3', statCap: 100, baseHp: 120 },
    { id: 'grade_2', name: 'Grade 2', statCap: 150, baseHp: 145 },
    { id: 'semi_grade_1', name: 'Semi-Grade 1', statCap: 200, baseHp: 170 },
    { id: 'special_grade_1', name: 'Special Grade 1', statCap: 250, baseHp: 200 },
    { id: 'special_grade', name: 'Special Grade', statCap: 300, baseHp: 240 }
  ],

  lifeModes: [
    {
      id: 'infinite',
      name: 'Infinite Lives',
      desc: 'Vidas ilimitadas. Valores estándar en Specials.'
    },
    {
      id: 'permadeath',
      name: 'Perma Death',
      desc: '3 vidas máx., reencarnación tras nivel 20, reroll de Special cada 20 niveles y bonos mejorados en Specials.'
    }
  ],

  clans: [
    {
      id: 'no_lineage',
      name: 'No Lineage',
      cost: 0,
      rarity: 'common',
      icon: 'assets/icons/clan.svg',
      stats: {},
      expBonus: 0.10,
      discounts: {},
      notes: 'Gratis. +10% EXP y deja los 20 puntos intactos.'
    },
    {
      id: 'fujiwara',
      name: 'Fujiwara',
      cost: 2,
      rarity: 'uncommon',
      icon: 'assets/icons/clan.svg',
      stats: { barrier: 8, intelligence: 4, strength: -6 },
      discounts: {},
      notes: 'Enfocado en Barrier e Intelligence para usuarios de dominio.'
    },
    {
      id: 'sugawara',
      name: 'Sugawara',
      cost: 2,
      rarity: 'uncommon',
      icon: 'assets/icons/clan.svg',
      stats: { reserves: 10, output: 2, defense: -6 },
      discounts: {},
      notes: 'Mayor bono de Reserves por 2 puntos.'
    },
    {
      id: 'okkotsu',
      name: 'Okkotsu',
      cost: 2,
      rarity: 'uncommon',
      icon: 'assets/icons/clan-okkotsu.svg',
      stats: { reserves: 8, output: 4, intelligence: -6 },
      discounts: {},
      notes: 'Equilibrio barato de Reserves y Output.'
    },
    {
      id: 'itadori',
      name: 'Itadori',
      cost: 2,
      rarity: 'uncommon',
      icon: 'assets/icons/clan-itadori.svg',
      stats: { strength: 8, agility: 4, barrier: -6 },
      discounts: {},
      notes: 'Ideal para brawlers físicos o Shrine con presupuesto ajustado.'
    },
    {
      id: 'kugisaki',
      name: 'Kugisaki',
      cost: 2,
      rarity: 'uncommon',
      icon: 'assets/icons/clan.svg',
      stats: { strength: 6, output: 6, reserves: -6 },
      discounts: {},
      notes: 'Reparto híbrido Strength + Output.'
    },
    {
      id: 'fushiguro',
      name: 'Fushiguro',
      cost: 2,
      rarity: 'uncommon',
      icon: 'assets/icons/clan.svg',
      stats: { agility: 8, barrier: 4, strength: -6 },
      discounts: {},
      notes: 'Movilidad y Barrier económicos.'
    },
    {
      id: 'kamo',
      name: 'Kamo (Big Three)',
      cost: 5,
      costNote: '5 pts en Trello/Destructoid (6 pts en BloxWaypoint — pendiente de confirmar)',
      rarity: 'legendary',
      icon: 'assets/icons/clan-kamo.svg',
      stats: { output: 12, defense: 8, agility: -10, reserves: -6 },
      discounts: { techniques: { blood_manipulation: 3 } },
      notes: 'Descuenta Blood Manipulation en 3 puntos (10 → 7).'
    },
    {
      id: 'gojo',
      name: 'Gojo (Big Three)',
      cost: 6,
      rarity: 'mythic',
      icon: 'assets/icons/clan-gojo.svg',
      stats: { output: 12, reserves: 8, strength: -10, defense: -6 },
      discounts: { techniques: { limitless: 6 } },
      notes: 'Descuenta Limitless en 6 puntos (20 → 14). Bloqueado por Six Eyes.'
    },
    {
      id: 'zenin',
      name: "Zen'in (Big Three)",
      cost: 6,
      rarity: 'mythic',
      icon: 'assets/icons/clan-zenin.svg',
      stats: { strength: 12, agility: 8, reserves: -10, barrier: -6 },
      discounts: {
        techniques: { ten_shadows: 4, projection_sorcery: 3 },
        paths: { no_cursed_energy: 3, barely_any_ce: 2 }
      },
      notes: 'Descuenta Ten Shadows (-4), Projection Sorcery (-3), No CE (-3) y Barely Any CE (-2).'
    }
  ],

  paths: [
    {
      id: 'sorcerer',
      name: 'Sorcerer Path',
      cost: 0,
      rarity: 'common',
      icon: 'assets/icons/path.svg',
      allowsTechnique: true,
      hasCursedEnergy: true,
      allowsBlackFlash: true,
      stats: {},
      statCapsOverride: {},
      cursedToolBonus: 0,
      notes: 'Energía maldita estándar y acceso a Técnicas Malditas.'
    },
    {
      id: 'barely_any_ce',
      name: 'Barely Any Cursed Energy',
      cost: 4,
      costNote: '4 pts en Calamities.wiki (5 pts en BloxWaypoint — pendiente de confirmar)',
      rarity: 'rare',
      icon: 'assets/icons/path.svg',
      allowsTechnique: false,
      hasCursedEnergy: true,
      allowsBlackFlash: true,
      stats: { strength: 20, agility: 20, defense: 10 },
      statCapsOverride: { output: 25, reserves: 25 },
      cursedToolBonus: 0.15,
      ceMultiplier: 0.333,
      weaponSlots: 5,
      notes: 'Sin Técnica. +20 STR, +20 AGI, +10 DEF, Cursed Tools +15% daño, 5 herramientas, 1/3 CE, Output/Reserves tope 25.'
    },
    {
      id: 'overwhelming_ce',
      name: 'Overwhelming Cursed Energy',
      cost: 6,
      costNote: '6 pts en Calamities.wiki (8 pts en BloxWaypoint — pendiente de confirmar)',
      rarity: 'legendary',
      icon: 'assets/icons/path.svg',
      allowsTechnique: true,
      hasCursedEnergy: true,
      allowsBlackFlash: true,
      stats: {},
      minBaseStats: { output: 100, reserves: 100 },
      capMultiplierStats: { output: 1.5, reserves: 1.5 },
      statCapsOverride: { strength: 25, agility: 25, defense: 25 },
      cursedToolBonus: 0,
      notes: 'Conserva Técnica. Output y Reserves empiezan en 100 y suben +50% sobre el tope del grado (450 en Special Grade). STR/AGI/DEF fijos máx. 25.'
    },
    {
      id: 'no_cursed_energy',
      name: 'No Cursed Energy (Full HR)',
      cost: 11,
      rarity: 'mythic',
      icon: 'assets/icons/path.svg',
      allowsTechnique: false,
      hasCursedEnergy: false,
      allowsBlackFlash: false,
      stats: {},
      statCapsOverride: { output: 0, reserves: 0 },
      cursedToolBonus: 0.20,
      cursedToolBonusNote: '+20% nodo HR reportado en comunidad (pendiente de confirmar valor base del path)',
      vsSorcererBonus: 0.15,
      notes: 'Sin Técnica, sin CE, sin Sense ni Black Flash. Inmune a sure-hits/veils; Cursed Tools golpean mucho más fuerte.'
    }
  ],

  techniques: [
    {
      id: 'none',
      name: 'No Technique',
      cost: 0,
      rarity: 'common',
      icon: 'assets/icons/technique.svg',
      moves: ['Combate físico / Artes marciales / Armas'],
      domain: 'Ninguno',
      notes: 'Gratis. Obligatorio en caminos Heavenly Restriction sin técnica.'
    },
    {
      id: 'inverse',
      name: 'Inverse',
      cost: 3,
      rarity: 'common',
      icon: 'assets/icons/technique.svg',
      moves: ['Inversión de daño (golpes fuertes pegan suave, golpes débiles pegan fuerte)'],
      domain: 'No confirmado',
      notes: 'Técnica defensiva más económica.'
    },
    {
      id: 'cursed_energy_discharge',
      name: 'Cursed Energy Discharge',
      cost: 5,
      rarity: 'common',
      icon: 'assets/icons/technique.svg',
      moves: ['3 Flechas curvadas (tap)', 'Rayo cargado que bloquea carga CE 3s (hold)'],
      domain: 'No confirmado',
      notes: 'Árbol compacto y muy amigable para empezar.'
    },
    {
      id: 'boogie_woogie',
      name: 'Boogie Woogie',
      cost: 6,
      rarity: 'uncommon',
      icon: 'assets/icons/technique.svg',
      moves: ['Intercambio con Vibraslap', 'Swap con proyectiles', 'Finta'],
      domain: 'No confirmado',
      notes: 'Excelente utilidad y peleas en equipo.'
    },
    {
      id: 'disaster_flames',
      name: 'Disaster Flames',
      cost: 7,
      rarity: 'uncommon',
      icon: 'assets/icons/tech-flames.svg',
      moves: ['Fire Blast', 'Charged Volcano', 'Giant Fireball', 'Ember Insects', 'Maximum Meteor'],
      domain: 'Confirmado (detalles pendientes)',
      notes: 'Alto AoE y presión de quemadura.'
    },
    {
      id: 'blood_manipulation',
      name: 'Blood Manipulation',
      cost: 10,
      rarity: 'rare',
      icon: 'assets/icons/tech-blood.svg',
      moves: ['Blood Meteorite', 'Piercing Blood', 'Flowing Red Scale', 'Supernova'],
      domain: 'No confirmado',
      notes: 'Requiere gestión de medidor de sangre. 7 pts con clan Kamo.'
    },
    {
      id: 'projection_sorcery',
      name: 'Projection Sorcery',
      cost: 10,
      rarity: 'rare',
      icon: 'assets/icons/technique.svg',
      moves: ['Frame Rush', 'Frame Barrage', 'Dash-Punch', 'Ring Barrage'],
      domain: 'Time Cell Moon Palace (nombre por verificar)',
      notes: 'Alta velocidad en 24 frames. 7 pts con clan Zen\'in.'
    },
    {
      id: 'technique_extinguishment',
      name: 'Technique Extinguishment',
      cost: 13,
      rarity: 'legendary',
      icon: 'assets/icons/technique.svg',
      moves: ['Crosses of Light', "Jacob's Ladder", 'Vuelo/planeo', 'Unseal', 'Burnout anti-técnica'],
      domain: 'No confirmado',
      notes: 'Anula técnicas, Ten Shadows, votos y buffs enemigos.'
    },
    {
      id: 'curse_manipulation',
      name: 'Cursed Spirit Manipulation',
      cost: 15,
      rarity: 'legendary',
      icon: 'assets/icons/technique.svg',
      moves: ['Summon Curse', 'Absorber maldiciones (E)', 'Mini Uzumaki', 'Maximum Uzumaki'],
      domain: 'Ninguno',
      notes: 'Invoca maldiciones capturadas escaladas con tus stats.'
    },
    {
      id: 'copy_rika',
      name: 'Copy (Rika)',
      cost: 15,
      rarity: 'legendary',
      icon: 'assets/icons/rika.svg',
      moves: ['Summon Rika', 'Copiar técnicas enemigas', 'Pure Love (solo Vow)'],
      domain: 'Mutual Authentic Love',
      addsRikaStorage: true,
      notes: 'Añade 10 slots exclusivos de inventario en Rika.'
    },
    {
      id: 'ten_shadows',
      name: 'Ten Shadows',
      cost: 16,
      rarity: 'legendary',
      icon: 'assets/icons/tech-tenshadows.svg',
      moves: ['Divine Dogs', 'Nue', 'Great Serpent', 'Round Deer', 'Piercing Ox', 'Max Elephant', 'Flood', 'Toad', 'Mahoraga'],
      domain: 'Mencionado (nombre pendiente)',
      notes: 'Rituales de doma por shikigami. 12 pts con clan Zen\'in.'
    },
    {
      id: 'shrine',
      name: 'Shrine',
      cost: 18,
      rarity: 'mythic',
      icon: 'assets/icons/tech-shrine.svg',
      moves: ['Dismantle', 'Cleave', 'Web Dismantle', 'Fuga', 'World-Cutting Slash'],
      domain: 'Malevolent Shrine (con o sin barrera)',
      notes: 'Máxima sinergia con Sukuna\'s Vessel (+1.5% daño por dedo, hasta +30%).'
    },
    {
      id: 'limitless',
      name: 'Limitless',
      cost: 20,
      rarity: 'mythic',
      icon: 'assets/icons/tech-limitless.svg',
      moves: ['Reversal Red', 'Lapse Blue', 'Infinity (-33% daño recibido)', 'Teleport', 'Hollow Purple (200% Max)'],
      domain: 'Unlimited Void (incluye 0.2s pasiva)',
      notes: '14 pts con clan Gojo. Sinergia máxima con Six Eyes.'
    }
  ],

  /**
   * 8 presets rápidos inspirados en calamityroblox.com ("Start from").
   */
  presets: [
    {
      id: 'megumi',
      name: 'Megumi',
      icon: 'assets/icons/tech-tenshadows.svg',
      build: {
        name: 'Megumi Ten Shadows',
        curseLevel: 60,
        gradeId: 'special_grade',
        clanId: 'zenin',
        pathId: 'sorcerer',
        techniqueId: 'ten_shadows',
        specialId: 'prodigy',
        perks: [],
        flaws: [],
        weapons: ['katana', null],
        accessories: ['hanamis_bud', null, null],
        clothingId: 'black_gi',
        skillNodes: ['start', 'curse_root', 'technique_anchor', 'ts_dogs', 'ts_toad', 'ts_nue', 'ts_serpent'],
        equippedVows: [],
        allocatedStats: { output: 300, reserves: 300, strength: 51, defense: 111, agility: 201, barrier: 51, intelligence: 1 }
      }
    },
    {
      id: 'sukuna',
      name: 'Sukuna',
      icon: 'assets/icons/tech-shrine.svg',
      build: {
        name: 'Sukuna Shrine',
        curseLevel: 60,
        gradeId: 'special_grade',
        clanId: 'itadori',
        pathId: 'sorcerer',
        techniqueId: 'shrine',
        specialId: 'sukunas_vessel',
        sukunaFingers: 20,
        perks: [],
        flaws: [],
        weapons: ['kamutoke', null],
        accessories: ['jogos_fur_collar', null, null],
        clothingId: 'jogos_set',
        skillNodes: ['start', 'curse_root', 'technique_anchor', 'shr_dismantle', 'shr_cleave', 'shr_web', 'art_rct', 'shr_fuga'],
        equippedVows: ['vow_unused_weapons_ct60'],
        allocatedStats: { output: 300, reserves: 300, strength: 211, defense: 101, agility: 101, barrier: 1, intelligence: 1 }
      }
    },
    {
      id: 'yuta',
      name: 'Yuta',
      icon: 'assets/icons/rika.svg',
      build: {
        name: 'Yuta Copy (Rika)',
        curseLevel: 60,
        gradeId: 'special_grade',
        clanId: 'okkotsu',
        pathId: 'sorcerer',
        techniqueId: 'copy_rika',
        specialId: 'overwhelming_reserves',
        perks: ['my_best_friend'],
        flaws: [],
        weapons: ['katana', null],
        accessories: ['yutas_ring', 'hanamis_bud', null],
        clothingId: 'yutas_set',
        skillNodes: ['start', 'curse_root', 'technique_anchor', 'dyn_copy_rika_0', 'art_rct'],
        equippedVows: ['vow_unused_weapons_ct60', 'vow_three_word_chant_ce45'],
        allocatedStats: { output: 300, reserves: 300, strength: 51, defense: 111, agility: 51, barrier: 201, intelligence: 1 }
      }
    },
    {
      id: 'gojo',
      name: 'Gojo',
      icon: 'assets/icons/clan-gojo.svg',
      build: {
        name: 'Gojo Limitless',
        curseLevel: 60,
        gradeId: 'special_grade',
        clanId: 'gojo',
        pathId: 'sorcerer',
        techniqueId: 'limitless',
        specialId: 'six_eyes',
        perks: [],
        flaws: [],
        weapons: [null, null],
        accessories: ['blindfold', 'jogos_fur_collar', 'hanamis_bud'],
        clothingId: 'black_gi',
        skillNodes: ['start', 'curse_root', 'technique_anchor', 'lim_red', 'lim_blue', 'lim_infinity', 'lim_teleport', 'art_rct', 'lim_purple'],
        equippedVows: ['vow_unused_weapons_ct60'],
        allocatedStats: { output: 300, reserves: 300, strength: 1, defense: 62, agility: 51, barrier: 300, intelligence: 1 }
      }
    },
    {
      id: 'toji',
      name: 'Toji',
      icon: 'assets/icons/cursed-tool.svg',
      build: {
        name: 'Toji Heavenly Restriction',
        curseLevel: 60,
        gradeId: 'special_grade',
        clanId: 'zenin',
        pathId: 'no_cursed_energy',
        techniqueId: null,
        specialId: 'soul_perception',
        perks: ['seven_to_three', 'having_fun_now'],
        flaws: [],
        weapons: ['inverted_spear_of_heaven', 'soul_split_katana'],
        accessories: ['inventory_curse', 'cursed_tool_belt', null],
        clothingId: 'tojis_set',
        skillNodes: ['start', 'hr_predators_stride', 'hr_tool_master', 'hr_nothing_to_read', 'hr_thick_hide', 'hr_flesh_mends', 'hr_barrier_breaker', 'hr_sorcerer_killer'],
        equippedVows: [],
        allocatedStats: { output: 0, reserves: 0, strength: 300, defense: 300, agility: 300, barrier: 112, intelligence: 1 }
      }
    },
    {
      id: 'naoya',
      name: 'Naoya',
      icon: 'assets/icons/clan-zenin.svg',
      build: {
        name: 'Naoya Projection Sorcery',
        curseLevel: 60,
        gradeId: 'special_grade_1',
        clanId: 'zenin',
        pathId: 'sorcerer',
        techniqueId: 'projection_sorcery',
        specialId: 'locked_in',
        perks: ['50_meters_3_sec', 'seven_to_three'],
        flaws: [],
        weapons: ['tanto', null],
        accessories: [null, null, null],
        clothingId: 'naoyas_set',
        skillNodes: ['start', 'curse_root', 'technique_anchor', 'dyn_projection_sorcery_0', 'dyn_projection_sorcery_1', 'str_root', 'ma_rush'],
        equippedVows: [],
        allocatedStats: { output: 250, reserves: 151, strength: 250, defense: 112, agility: 250, barrier: 1, intelligence: 1 }
      }
    },
    {
      id: 'maki',
      name: 'Maki',
      icon: 'assets/icons/clan-zenin.svg',
      build: {
        name: 'Maki Soul Split HR',
        curseLevel: 60,
        gradeId: 'special_grade',
        clanId: 'zenin',
        pathId: 'no_cursed_energy',
        techniqueId: null,
        specialId: 'soul_perception',
        perks: ['gorilla_build', 'my_best_friend'],
        flaws: [],
        weapons: ['soul_split_katana', 'playful_cloud'],
        accessories: ['rect_glasses', 'cursed_tool_belt', null],
        clothingId: 'makis_set',
        skillNodes: ['start', 'hr_predators_stride', 'hr_tool_master', 'hr_thick_hide', 'hr_flesh_mends', 'hr_barrier_breaker'],
        equippedVows: [],
        allocatedStats: { output: 0, reserves: 0, strength: 300, defense: 300, agility: 300, barrier: 112, intelligence: 1 }
      }
    },
    {
      id: 'choso',
      name: 'Choso',
      icon: 'assets/icons/tech-blood.svg',
      build: {
        name: 'Choso Blood Manipulation',
        curseLevel: 60,
        gradeId: 'special_grade_1',
        clanId: 'kamo',
        pathId: 'sorcerer',
        techniqueId: 'blood_manipulation',
        specialId: 'rough_ce',
        perks: ['gorilla_build', 'late_punch'],
        flaws: ['old_wounds_reopen'],
        weapons: [null, null],
        accessories: ['chosos_vest', null, null],
        clothingId: 'chosos_set',
        skillNodes: ['start', 'curse_root', 'technique_anchor', 'dyn_blood_manipulation_0', 'dyn_blood_manipulation_1', 'def_root', 'def_clean_read'],
        equippedVows: [],
        allocatedStats: { output: 250, reserves: 250, strength: 151, defense: 250, agility: 112, barrier: 1, intelligence: 1 }
      }
    }
  ],

  specials: [
    {
      id: 'none',
      name: 'None',
      rarity: 'common',
      odds: '10%',
      icon: 'assets/icons/special.svg',
      locksClan: null,
      blocksPaths: [],
      desc: 'Sin rasgo innato. En Perma Death obtienes un reroll cada 20 niveles.',
      modifiers: { infinite: {}, permadeath: {} }
    },
    {
      id: 'onguard',
      name: 'Onguard',
      rarity: 'common',
      odds: '10%',
      icon: 'assets/icons/special.svg',
      locksClan: null,
      blocksPaths: [],
      desc: 'El primer golpe que recibes en cada combate hace 30% (50% PD) menos daño.',
      modifiers: {
        infinite: { firstHitDr: 0.30 },
        permadeath: { firstHitDr: 0.50 }
      }
    },
    {
      id: 'calm',
      name: 'Calm',
      rarity: 'common',
      odds: '10%',
      icon: 'assets/icons/special.svg',
      locksClan: null,
      blocksPaths: [],
      desc: 'Las penalizaciones de Terrified son 50% (70% PD) más débiles en ti.',
      modifiers: {
        infinite: { terrifiedResist: 0.50 },
        permadeath: { terrifiedResist: 0.70 }
      }
    },
    {
      id: 'curtain_call',
      name: 'Curtain Call',
      rarity: 'uncommon',
      odds: '8.33%',
      icon: 'assets/icons/special.svg',
      locksClan: null,
      blocksPaths: ['no_cursed_energy'],
      desc: 'Veils, Simple Domains y Domain Expansions alcanzan 15% (30% PD) más lejos.',
      modifiers: {
        infinite: { domainRangeBonus: 0.15 },
        permadeath: { domainRangeBonus: 0.30 }
      }
    },
    {
      id: 'vendetta',
      name: 'Vendetta',
      rarity: 'uncommon',
      odds: '8.33%',
      icon: 'assets/icons/special.svg',
      locksClan: null,
      blocksPaths: [],
      desc: 'Quien te derrotó por última vez recibe +8% (+12% PD) más daño de ti.',
      modifiers: {
        infinite: { conditionalDmg: 0.08, conditionalLabel: 'Vendetta (vs objetivo)' },
        permadeath: { conditionalDmg: 0.12, conditionalLabel: 'Vendetta PD (vs objetivo)' }
      }
    },
    {
      id: 'emotional',
      name: 'Emotional',
      rarity: 'uncommon',
      odds: '8.33%',
      icon: 'assets/icons/special.svg',
      locksClan: null,
      blocksPaths: ['no_cursed_energy'],
      desc: 'Cada parry recupera 1% (2% PD) de tu Energía Maldita.',
      modifiers: {
        infinite: { parryCeRestore: 0.01 },
        permadeath: { parryCeRestore: 0.02 }
      }
    },
    {
      id: 'locked_in',
      name: 'Locked In',
      rarity: 'rare',
      odds: '6.67%',
      icon: 'assets/icons/special.svg',
      locksClan: null,
      blocksPaths: [],
      desc: 'Zone nunca baja del 10% (15% PD) y se llena 15% (25% PD) más rápido.',
      modifiers: {
        infinite: { zoneFillBonus: 0.15 },
        permadeath: { zoneFillBonus: 0.25 }
      }
    },
    {
      id: 'electric_ce',
      name: 'Electric CE',
      rarity: 'rare',
      odds: '6.67%',
      icon: 'assets/icons/special.svg',
      locksClan: null,
      blocksPaths: ['no_cursed_energy'],
      desc: 'Puños con CE cargan Kamutoke; ataques físicos tienen 1% (3% PD) de invocar rayo de 5 (6 PD) daño.',
      modifiers: {
        infinite: { lightningProcChance: 0.01, lightningProcDmg: 5 },
        permadeath: { lightningProcChance: 0.03, lightningProcDmg: 6 }
      }
    },
    {
      id: 'rough_ce',
      name: 'Rough CE',
      rarity: 'rare',
      odds: '6.67%',
      icon: 'assets/icons/special.svg',
      locksClan: null,
      blocksPaths: ['no_cursed_energy'],
      desc: 'Puños con CE +5% (+6.5% PD) daño y +7% (+9% PD) postura; mov. físicos +6.5% (+8% PD) daño y +10% (+12% PD) postura.',
      modifiers: {
        infinite: { physDmgBonus: 0.065, fistDmgBonus: 0.05 },
        permadeath: { physDmgBonus: 0.08, fistDmgBonus: 0.065 }
      }
    },
    {
      id: 'chosen_by_sparks',
      name: 'Chosen by The Sparks',
      rarity: 'legendary',
      odds: '1.25%',
      icon: 'assets/icons/special.svg',
      locksClan: null,
      blocksPaths: ['no_cursed_energy', 'barely_any_ce'],
      desc: 'Los Black Flashes ocurren con mucha más frecuencia. Bloquea caminos sin/poca CE.',
      modifiers: {
        infinite: { blackFlashBoost: true },
        permadeath: { blackFlashBoost: true }
      }
    },
    {
      id: 'overwhelming_reserves',
      name: 'Overwhelming Reserves',
      rarity: 'legendary',
      odds: '1.25%',
      icon: 'assets/icons/special.svg',
      locksClan: null,
      blocksPaths: ['no_cursed_energy'],
      desc: '+40% (+60% PD) de Energía Maldita máxima.',
      modifiers: {
        infinite: { ceBonus: 0.40 },
        permadeath: { ceBonus: 0.60 }
      }
    },
    {
      id: 'soul_perception',
      name: 'Soul Perception',
      rarity: 'legendary',
      odds: '1.25%',
      icon: 'assets/icons/special.svg',
      locksClan: null,
      blocksPaths: [],
      desc: 'El daño infligido no se puede curar durante 4s (7s PD). Desbloquea todo el poder de Soul Split Katana (ignora mitigación).',
      modifiers: {
        infinite: { antiHealSeconds: 4, sskFullPower: true },
        permadeath: { antiHealSeconds: 7, sskFullPower: true }
      }
    },
    {
      id: 'prodigy',
      name: 'Prodigy',
      rarity: 'legendary',
      odds: '1.25%',
      icon: 'assets/icons/special.svg',
      locksClan: null,
      blocksPaths: [],
      desc: '+25% EXP de Maldición y Grado. Learn copia el siguiente ataque que te golpea (2 usos).',
      modifiers: {
        infinite: { expBonus: 0.25 },
        permadeath: { expBonus: 0.25 }
      }
    },
    {
      id: 'six_eyes',
      name: 'Six Eyes',
      rarity: 'mythic',
      odds: '0.25%',
      icon: 'assets/icons/special.svg',
      locksClan: 'gojo',
      blocksPaths: ['no_cursed_energy', 'barely_any_ce'],
      desc: 'Todo cuesta 40% (60% PD) menos CE; Sense alcanza +100% (+150% PD) y ve a través de Hide. Bloquea al clan Gojo.',
      modifiers: {
        infinite: { ceCostReduction: 0.40 },
        permadeath: { ceCostReduction: 0.60 }
      }
    },
    {
      id: 'sukunas_vessel',
      name: "Sukuna's Vessel",
      rarity: 'mythic',
      odds: '0.25%',
      icon: 'assets/icons/special.svg',
      locksClan: null,
      blocksPaths: ['no_cursed_energy'],
      desc: 'Al 20% HP despierta a Sukuna (cada 15m). Con técnica Shrine: +1.5% daño por dedo (hasta +30% a 20 dedos).',
      modifiers: {
        infinite: { shrinePerFinger: 0.015 },
        permadeath: { shrinePerFinger: 0.015 }
      }
    }
  ],

  perks: [
    { id: 'someones_watching', name: "Someone's Watching", cost: 1, icon: 'assets/icons/perk.svg', conflicts: [], requires: null, desc: 'Ves a través de paredes durante 4s a quien inicie combate contigo.', modifiers: {} },
    { id: 'eats_anything', name: 'Eats Anything', cost: 1, icon: 'assets/icons/perk.svg', conflicts: ['useless_when_hungry'], requires: null, desc: 'Hambre a la mitad de velocidad; cada comida cura 15% HP.', modifiers: {} },
    { id: 'learns_the_hard_way', name: 'Learns the Hard Way', cost: 2, icon: 'assets/icons/perk.svg', conflicts: ['bored_by_weaklings'], requires: null, desc: '+60% EXP al derrotar enemigos de grado superior.', modifiers: {} },
    { id: 'surprisingly_fast_walker', name: 'Surprisingly Fast Walker', cost: 2, icon: 'assets/icons/perk.svg', conflicts: [], requires: null, desc: 'Caminas un 40% más rápido.', modifiers: {} },
    { id: 'feeling_lucky', name: 'Feeling Lucky', cost: 2, icon: 'assets/icons/perk.svg', conflicts: [], requires: null, desc: '1/3 combates empiezas bien (+20% daño, +50% CE); 1/5 empiezas mal (-10% daño).', modifiers: { luckyAvgDmg: (0.20 / 3) - (0.10 / 5) } },
    { id: '50_meters_3_sec', name: '50 Meters in 3 Seconds', cost: 2, icon: 'assets/icons/perk.svg', conflicts: ['out_of_breath'], requires: null, desc: 'Primeros 3s de sprint +25% velocidad y sin coste de stamina (6s recarga).', modifiers: {} },
    { id: 'works_for_money', name: 'Works for Money', cost: 2, icon: 'assets/icons/perk.svg', conflicts: ['owes_mei_mei'], requires: null, desc: 'Cada maldición/usuario derrotado paga ¥60–¥700 según su grado.', modifiers: {} },
    { id: 'my_best_friend', name: 'My Best Friend', cost: 2, icon: 'assets/icons/perk.svg', conflicts: [], requires: null, desc: '+8% de daño cuando peleas a menos de 30 studs de un aliado.', modifiers: { conditionalDmg: 0.08, conditionalLabel: 'My Best Friend (en party)' } },
    { id: 'having_fun_now', name: 'Having Fun Now', cost: 3, icon: 'assets/icons/perk.svg', conflicts: [], requires: null, desc: 'Adrenaline se activa al 40% HP (en vez de 25%) y otorga +15% daño.', modifiers: { conditionalDmg: 0.15, conditionalLabel: 'Having Fun Now (Adrenaline)' } },
    { id: 'never_quite_empty', name: 'Never Quite Empty', cost: 3, icon: 'assets/icons/perk.svg', conflicts: ['leaks_ce'], requires: 'cursed_energy', desc: 'Al bajar de 10% CE en combate, recuperas 25% CE al instante (60s CD).', modifiers: {} },
    { id: 'waits_for_it', name: 'Waits for It', cost: 3, icon: 'assets/icons/perk.svg', conflicts: ['sloppy_guard'], requires: null, desc: 'Mantén guardia 1s sin ser golpeado y el próximo golpe no consume postura.', modifiers: {} },
    { id: 'seven_to_three', name: 'Seven to Three', cost: 3, icon: 'assets/icons/perk.svg', conflicts: [], requires: null, desc: 'Cada 7.º golpe con puños o arma hace +60% daño (~+8.57% promedio físico).', modifiers: { physAvgDmgBonus: 0.60 / 7 } },
    { id: 'gorilla_build', name: 'Gorilla Build', cost: 4, icon: 'assets/icons/perk.svg', conflicts: [], requires: null, desc: '+15% HP máximo, -50% knockback recibido, -5% velocidad de sprint.', modifiers: { hpBonus: 0.15 } },
    { id: 'too_stubborn_to_flinch', name: 'Too Stubborn to Flinch', cost: 4, icon: 'assets/icons/perk.svg', conflicts: ['glass_jaw'], requires: null, desc: 'Tras recibir 3 golpes seguidos, el 4.º no puede aturdirte ni derribarte (8s CD).', modifiers: {} },
    { id: 'saves_the_big_one', name: 'Saves the Big One', cost: 4, icon: 'assets/icons/perk.svg', conflicts: ['burns_out'], requires: 'technique', desc: 'Tras 8s en combate sin usar tu técnica, la siguiente es gratis y pega +30% más fuerte.', modifiers: { conditionalCtDmg: 0.30, conditionalLabel: 'Saves the Big One (1er cast)' } },
    { id: 'wont_stay_down', name: "Won't Stay Down", cost: 5, icon: 'assets/icons/perk.svg', conflicts: [], requires: null, desc: '1 vez por vida, un golpe letal no te tumba: 2s invulnerable y recuperas 25% HP.', modifiers: {} },
    { id: 'late_punch', name: 'Late Punch', cost: 5, icon: 'assets/icons/perk.svg', conflicts: [], requires: 'cursed_energy', desc: 'Cada 4.º golpe físico impacta de nuevo 0.5s después por 50% de daño (~+12.5% promedio físico).', modifiers: { physAvgDmgBonus: 0.50 / 4 } }
  ],

  flaws: [
    { id: 'bored_by_weaklings', name: 'Bored by Weaklings', refund: 1, icon: 'assets/icons/flaw.svg', conflicts: ['learns_the_hard_way'], requires: null, desc: 'Enemigos bajo tu grado dan 1/3 EXP; el resto -10% EXP.', modifiers: {} },
    { id: 'useless_when_hungry', name: 'Useless When Hungry', refund: 1, icon: 'assets/icons/flaw.svg', conflicts: ['eats_anything'], requires: null, desc: 'Hambre 50% más rápido; bajo 50% hambre haces -15% daño.', modifiers: { conditionalDmgPenalty: 0.15 } },
    { id: 'lost_your_glasses', name: 'Lost Your Glasses', refund: 1, icon: 'assets/icons/flaw.svg', conflicts: [], requires: 'cursed_energy', desc: 'Sin gafas equipadas, Sense (J) solo alcanza 1/3 de distancia.', modifiers: {} },
    { id: 'infamous', name: 'Infamous', refund: 1, icon: 'assets/icons/flaw.svg', conflicts: [], requires: null, desc: 'Pierdes reputación con clanes el doble de rápido y ganas la mitad.', modifiers: {} },
    { id: 'out_of_breath', name: 'Out of Breath', refund: 2, icon: 'assets/icons/flaw.svg', conflicts: ['50_meters_3_sec'], requires: null, desc: '-15% stamina; al agotarla no puedes correr ni hacer dash por 4s.', modifiers: {} },
    { id: 'old_wounds_reopen', name: 'Old Wounds Reopen', refund: 2, icon: 'assets/icons/flaw.svg', conflicts: [], requires: null, desc: 'Cualquier golpe ≥8% HP te hace sangrar y el sangrado te hace +30% daño.', modifiers: {} },
    { id: 'curses_love_you', name: 'Curses Love You', refund: 2, icon: 'assets/icons/flaw.svg', conflicts: [], requires: null, desc: 'Maldiciones y usuarios te detectan al doble de distancia y te priorizan.', modifiers: {} },
    { id: 'owes_mei_mei', name: 'Owes Mei Mei', refund: 2, icon: 'assets/icons/flaw.svg', conflicts: ['works_for_money'], requires: null, desc: '25% de todo el Yen que ganas va directo a Mei Mei.', modifiers: {} },
    { id: 'always_late', name: 'Always Late', refund: 3, icon: 'assets/icons/flaw.svg', conflicts: [], requires: null, desc: '-15% velocidad de sprint y +35% cooldown de dash.', modifiers: {} },
    { id: 'leaks_ce', name: 'Leaks Cursed Energy', refund: 3, icon: 'assets/icons/flaw.svg', conflicts: ['never_quite_empty'], requires: 'cursed_energy', desc: 'Sobre 50% CE pierdes 1.5% CE/s y te detectan 50% más lejos.', modifiers: {} },
    { id: 'sloppy_guard', name: 'Sloppy Guard', refund: 3, icon: 'assets/icons/flaw.svg', conflicts: ['waits_for_it'], requires: null, desc: 'El primer golpe al levantar guardia hace 2.5x daño de postura.', modifiers: {} },
    { id: 'burns_in_the_sun', name: 'Burns in the Sun', refund: 4, icon: 'assets/icons/flaw.svg', conflicts: [], requires: null, desc: 'A plena luz del día fuera de un Veil recibes +25% daño.', modifiers: { conditionalDmgTaken: 0.25 } },
    { id: 'glass_jaw', name: 'Glass Jaw', refund: 4, icon: 'assets/icons/flaw.svg', conflicts: ['too_stubborn_to_flinch'], requires: null, desc: 'Recibes +10% daño de todos los golpes y los golpes pesados te ralentizan 2.5s.', modifiers: { dmgTakenIncrease: 0.10 } },
    { id: 'sparkless', name: 'Sparkless', refund: 4, icon: 'assets/icons/flaw.svg', conflicts: [], requires: 'cursed_energy', desc: 'Nunca puedes acertar un Black Flash.', modifiers: { disablesBlackFlash: true } },
    { id: 'burns_out', name: 'Burns Out', refund: 4, icon: 'assets/icons/flaw.svg', conflicts: ['saves_the_big_one'], requires: 'technique', desc: 'Usar tu técnica 3 veces en 8s la bloquea durante 5s.', modifiers: {} },
    { id: 'cant_finish_it', name: "Can't Finish It", refund: 4, icon: 'assets/icons/flaw.svg', conflicts: [], requires: null, desc: 'Contra jugadores bajo 40% HP haces -35% daño (no afecta a maldiciones).', modifiers: { conditionalPvpPenalty: 0.35 } }
  ],

  weapons: [
    // Special Grade (6 oficiales en Trello)
    {
      id: 'kamutoke',
      name: 'Kamutoke',
      rarity: 'special_grade',
      category: 'Cursed Tool',
      isCursedTool: true,
      icon: 'assets/icons/cursed-tool.svg',
      source: 'Crafteo (Guild Base / Black Market) o drop de Sukuna Boss',
      pendingConfirm: false,
      cardStats: { damage: 51.5, speed: 33.5, reach: 6.5, guardBreak: 8, value: 25 },
      notes: 'Carta confirmada. Sangrado + rayo + Overcharge (AoE 3s). Sinergia con Electric CE.'
    },
    {
      id: 'soul_split_katana',
      name: 'Soul Split Katana',
      rarity: 'special_grade',
      category: 'Cursed Tool',
      isCursedTool: true,
      icon: 'assets/icons/cursed-tool.svg',
      source: 'Crafteo (Guild Base / Black Market) o drop de Maki Boss',
      pendingConfirm: true,
      cardStats: { damage: null, speed: null, reach: null, guardBreak: null },
      ignoresDefenseWithSoulPerception: true,
      notes: 'Stats exactos pendientes de confirmar. Con Soul Perception ignora mitigación de daño.'
    },
    {
      id: 'inverted_spear_of_heaven',
      name: 'Inverted Spear of Heaven',
      rarity: 'special_grade',
      category: 'Cursed Tool',
      isCursedTool: true,
      icon: 'assets/icons/cursed-tool.svg',
      source: 'Crafteo (Guild Base / Black Market) o drop de Toji Boss',
      pendingConfirm: true,
      cardStats: { damage: null, speed: null, reach: null, guardBreak: null },
      notes: 'Stats exactos pendientes de confirmar. Anula Infinity, contraataque y 3 habilidades.'
    },
    {
      id: 'chain_of_a_thousand_miles',
      name: 'Chain of a Thousand Miles',
      rarity: 'special_grade',
      category: 'Cursed Tool',
      isCursedTool: true,
      icon: 'assets/icons/cursed-tool.svg',
      source: 'Crafteo (Guild Base / Black Market) o drop de Toji Boss',
      pendingConfirm: true,
      cardStats: { damage: null, speed: null, reach: null, guardBreak: null },
      notes: 'Stats exactos pendientes de confirmar. Sinergia con Inverted Spear of Heaven.'
    },
    {
      id: 'playful_cloud',
      name: 'Playful Cloud',
      rarity: 'special_grade',
      category: 'Cursed Tool',
      isCursedTool: true,
      icon: 'assets/icons/cursed-tool.svg',
      source: 'Crafteo (Guild Base / Black Market) o drop de Toji Boss',
      pendingConfirm: true,
      cardStats: { damage: null, speed: null, reach: null, guardBreak: null },
      notes: 'Stats exactos pendientes de confirmar. Herramienta maldita puramente física.'
    },
    {
      id: 'dual_pistols',
      name: 'Dual Pistols',
      rarity: 'special_grade',
      category: 'Ranged',
      isCursedTool: false,
      icon: 'assets/icons/weapon.svg',
      source: 'Jujutsu High Weapons Store',
      pendingConfirm: true,
      cardStats: { damage: null, speed: null, reach: null, guardBreak: null },
      notes: 'Stats exactos pendientes de confirmar. Fuego sostenido en movimiento.'
    },
    // Rare (6 oficiales en Trello)
    {
      id: 'katana',
      name: 'Katana',
      rarity: 'rare',
      category: 'Melee',
      isCursedTool: false,
      icon: 'assets/icons/weapon.svg',
      source: 'Jujutsu High Weapons Store / Black Market / Crafteo',
      pendingConfirm: true,
      cardStats: { damage: null, speed: null, reach: null, guardBreak: null },
      notes: 'Stats exactos pendientes de confirmar. Espada cuerpo a cuerpo equilibrada.'
    },
    {
      id: 'tanto',
      name: 'Tanto',
      rarity: 'rare',
      category: 'Melee',
      isCursedTool: false,
      icon: 'assets/icons/weapon.svg',
      source: 'Jujutsu High Weapons Store / Black Market',
      pendingConfirm: true,
      cardStats: { damage: null, speed: null, reach: null, guardBreak: null },
      notes: 'Stats exactos pendientes de confirmar. Combos cortos muy rápidos.'
    },
    {
      id: 'rapier',
      name: 'Rapier',
      rarity: 'rare',
      category: 'Melee',
      isCursedTool: false,
      icon: 'assets/icons/weapon.svg',
      source: 'Jujutsu High Weapons Store',
      pendingConfirm: true,
      cardStats: { damage: null, speed: null, reach: null, guardBreak: null },
      notes: 'Stats exactos pendientes de confirmar.'
    },
    {
      id: 'glaive_staff',
      name: 'Glaive Staff',
      rarity: 'rare',
      category: 'Melee',
      isCursedTool: false,
      icon: 'assets/icons/weapon.svg',
      source: 'Jujutsu High Weapons Store',
      pendingConfirm: true,
      cardStats: { damage: null, speed: null, reach: null, guardBreak: null },
      notes: 'Stats exactos pendientes de confirmar. Cortes amplios y onda de empuje.'
    },
    {
      id: 'glock',
      name: 'Glock',
      rarity: 'rare',
      category: 'Ranged',
      isCursedTool: false,
      icon: 'assets/icons/weapon.svg',
      source: 'Jujutsu High Weapons Store / Black Market',
      pendingConfirm: true,
      cardStats: { damage: null, speed: null, reach: null, guardBreak: null },
      notes: 'Stats exactos pendientes de confirmar. Pistola estándar.'
    },
    {
      id: 'bow',
      name: 'Bow',
      rarity: 'rare',
      category: 'Ranged',
      isCursedTool: false,
      icon: 'assets/icons/weapon.svg',
      source: 'Jujutsu High Weapons Store / Black Market',
      pendingConfirm: true,
      cardStats: { damage: null, speed: null, reach: null, guardBreak: null },
      notes: 'Stats exactos pendientes de confirmar. Flechas rápidas y disparo cargado.'
    }
  ],

  accessories: [
    // Boss Relics (4 oficiales en Trello)
    {
      id: 'jogos_fur_collar',
      name: "Jogo's Fur Collar / Cape",
      rarity: 'boss_relic',
      slot: 'accessory',
      icon: 'assets/icons/accessory.svg',
      source: 'Jogo (Veil/Raid Boss)',
      pendingConfirm: false,
      stats: { output: 25, reserves: 16, barrier: -3 },
      notes: 'Confirmado (TreyexGaming): +25 Output, +16 Reserves, -3 Barrier, +1 warmth.'
    },
    {
      id: 'hanamis_bud',
      name: "Hanami's Bud",
      rarity: 'boss_relic',
      slot: 'accessory',
      icon: 'assets/icons/accessory.svg',
      source: 'Hanami (Raid Boss)',
      pendingConfirm: false,
      stats: { barrier: 28, reserves: 28 },
      notes: 'Confirmado (TreyexGaming): +28 Barrier, +28 Reserves.'
    },
    {
      id: 'chosos_vest',
      name: "Choso's Vest",
      rarity: 'boss_relic',
      slot: 'accessory',
      icon: 'assets/icons/accessory.svg',
      source: 'Choso (Veil/Raid Boss)',
      pendingConfirm: true,
      stats: {},
      notes: 'Reliquia de jefe (Trello). Stats numéricos pendientes de confirmar.'
    },
    {
      id: 'yutas_ring',
      name: "Yuta's Ring",
      rarity: 'boss_relic',
      slot: 'accessory',
      icon: 'assets/icons/accessory.svg',
      source: 'Yuta (Challenge Boss)',
      pendingConfirm: true,
      stats: {},
      notes: 'Reliquia de jefe (Trello). Stats numéricos pendientes de confirmar.'
    },
    // Rare (8 oficiales en Trello)
    { id: 'sack_mask', name: 'Sack Mask', rarity: 'rare', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'cracked_mask', name: 'Cracked Mask', rarity: 'rare', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'cursed_visor', name: 'Cursed Visor', rarity: 'rare', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'ivory_oni', name: 'Ivory Oni', rarity: 'rare', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'shadow_veil', name: 'Shadow Veil', rarity: 'rare', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'sealed_relic', name: 'Sealed Relic', rarity: 'rare', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'broken_shackles', name: 'Broken Shackles', rarity: 'rare', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'inventory_curse', name: 'Inventory Curse', rarity: 'rare', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    // Uncommon (11 oficiales en Trello)
    { id: 'cursed_tool_belt', name: 'Cursed Tool Belt', rarity: 'uncommon', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'respirator', name: 'Respirator', rarity: 'uncommon', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'sealing_headband', name: 'Sealing Headband', rarity: 'uncommon', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'hooded_poncho', name: 'Hooded Poncho', rarity: 'uncommon', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'fur_mantle', name: 'Fur Mantle', rarity: 'uncommon', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'shoulder_cape', name: 'Shoulder Cape', rarity: 'uncommon', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'sorcerers_cloak', name: "Sorcerer's Cloak", rarity: 'uncommon', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'exiles_cloak', name: "Exile's Cloak", rarity: 'uncommon', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'plate_carrier', name: 'Plate Carrier', rarity: 'uncommon', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'prayer_beads', name: 'Prayer Beads', rarity: 'uncommon', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'reinforced_gauntlets', name: 'Reinforced Gauntlets', rarity: 'uncommon', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    // Common (5 oficiales en Trello)
    { id: 'round_shades', name: 'Round Shades', rarity: 'common', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Gafas (evitan la penalización de Lost Your Glasses). Stats pendientes.' },
    { id: 'rect_glasses', name: 'Rect Glasses', rarity: 'common', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Gafas (evitan Lost Your Glasses). Stats pendientes.' },
    { id: 'blindfold', name: 'Blindfold', rarity: 'common', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Bloquea la visión pasiva de Six Eyes. Stats pendientes.' },
    { id: 'balaclava', name: 'Balaclava', rarity: 'common', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'stars_stripes_wrap', name: 'Stars and Stripes Wrap', rarity: 'common', slot: 'accessory', icon: 'assets/icons/accessory.svg', source: 'Trello Oficial', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' }
  ],

  clothingSets: [
    // Boss Relic Sets (8 oficiales en Trello)
    { id: 'makis_set', name: "Maki's Set", rarity: 'boss_relic', icon: 'assets/icons/clothing.svg', source: 'Maki Boss', pendingConfirm: true, stats: {}, notes: 'Set de Jefe (Trello). Stats pendientes de confirmar.' },
    { id: 'mei_meis_set', name: "Mei Mei's Set", rarity: 'boss_relic', icon: 'assets/icons/clothing.svg', source: 'Boss Relic (Trello)', pendingConfirm: true, stats: {}, notes: 'Set de Jefe (Trello). Stats pendientes de confirmar.' },
    { id: 'jogos_set', name: "Jogo's Set", rarity: 'boss_relic', icon: 'assets/icons/clothing.svg', source: 'Jogo Boss', pendingConfirm: true, stats: {}, notes: 'Set de Jefe (Trello). Stats pendientes de confirmar.' },
    { id: 'chosos_set', name: "Choso's Set", rarity: 'boss_relic', icon: 'assets/icons/clothing.svg', source: 'Choso Boss', pendingConfirm: true, stats: {}, notes: 'Set de Jefe (Trello). Stats pendientes de confirmar.' },
    { id: 'yutas_set', name: "Yuta's Set", rarity: 'boss_relic', icon: 'assets/icons/clothing.svg', source: 'Yuta Boss', pendingConfirm: true, stats: {}, notes: 'Set de Jefe (Trello). Stats pendientes de confirmar.' },
    { id: 'hanamis_set', name: "Hanami's Set", rarity: 'boss_relic', icon: 'assets/icons/clothing.svg', source: 'Hanami Boss', pendingConfirm: true, stats: {}, notes: 'Set de Jefe (Trello). Stats pendientes de confirmar.' },
    { id: 'naoyas_set', name: "Naoya's Set", rarity: 'boss_relic', icon: 'assets/icons/clothing.svg', source: 'Naoya Boss', pendingConfirm: true, stats: {}, notes: 'Set de Jefe (Trello). Stats pendientes de confirmar.' },
    { id: 'tojis_set', name: "Toji's Set", rarity: 'boss_relic', icon: 'assets/icons/clothing.svg', source: 'Toji Boss', pendingConfirm: true, stats: {}, notes: 'Set de Jefe (Trello). Stats pendientes de confirmar.' },
    // Rare Sets (8 oficiales en Trello)
    { id: 'black_gi', name: 'Black Gi', rarity: 'rare', icon: 'assets/icons/clothing.svg', source: 'Tailor / Drops', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'tactical_vest', name: 'Tactical Vest', rarity: 'rare', icon: 'assets/icons/clothing.svg', source: 'Tailor / Drops', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'combat_set', name: 'Combat Set', rarity: 'rare', icon: 'assets/icons/clothing.svg', source: 'Tailor / Drops', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'harness_shirt', name: 'Harness Shirt', rarity: 'rare', icon: 'assets/icons/clothing.svg', source: 'Tailor / Drops', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'torn_set', name: 'Torn Set', rarity: 'rare', icon: 'assets/icons/clothing.svg', source: 'Tailor / Drops', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'shredded_set', name: 'Shredded Set', rarity: 'rare', icon: 'assets/icons/clothing.svg', source: 'Tailor / Drops', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'wrapped_set', name: 'Wrapped Set', rarity: 'rare', icon: 'assets/icons/clothing.svg', source: 'Tailor / Drops', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' },
    { id: 'stained_set', name: 'Stained Set', rarity: 'rare', icon: 'assets/icons/clothing.svg', source: 'Tailor / Drops', pendingConfirm: true, stats: {}, notes: 'Stats pendientes de confirmar.' }
  ],

  bindingVows: {
    caps: {
      ctDamageMax: 0.75, // 75% total (60% máx por voto)
      ctDamagePerVowMax: 0.60,
      damageReductionMax: 0.40, // 40% total
      maxLinksPerVow: 12,
      maxBlackFlashMultiplier: 2.0,
      maxBlackFlashVows: 2
    },
    presets: [
      { id: 'ct_cap', label: 'Votos CT Máx (+75% CT)', ctDmg: 75, physDmg: 0, dr: 0, ceBonus: 0, bfFreq: 1.0 },
      { id: 'tank_cap', label: 'Votos Tanque (+40% DR)', ctDmg: 0, physDmg: 0, dr: 40, ceBonus: 0, bfFreq: 1.0 },
      { id: 'hybrid_meta', label: 'Híbrido (+45% CT / +20% DR / +45% CE)', ctDmg: 45, physDmg: 0, dr: 20, ceBonus: 45, bfFreq: 1.5 },
      { id: 'black_flash_2x', label: 'Black Flash x2 + 30% Físico', ctDmg: 0, physDmg: 30, dr: 15, ceBonus: 0, bfFreq: 2.0 }
    ],
    /**
     * Votos vinculantes equipables basados en las combinaciones reales documentadas
     * (Shrine -> Vows: Give Up -> Links -> Ask For).
     */
    catalog: [
      {
        id: 'vow_unused_weapons_ct60',
        name: 'Juramento de Arsenal (+60% CT)',
        trigger: 'Always',
        linksEarned: 10,
        linksSpent: 10,
        pendingLinks: true,
        giveUp: 'Renunciar a 6 armas que no usas (~+10 Links)',
        askFor: '+60% Daño de Técnica Maldita (tope por voto)',
        penaltyText: 'No puedes equipar las armas juradas (romperlo activa Vow Breaker).',
        effects: { ctDmg: 0.60 }
      },
      {
        id: 'vow_chant_ct15',
        name: 'Cántico "Phase" (+15% CT)',
        trigger: 'In a Fight (Sworn)',
        linksEarned: 2,
        linksSpent: 2,
        pendingLinks: true,
        giveUp: 'Cántico rápido "Phase" (+2 Links)',
        askFor: '+15% Daño de Técnica Maldita (completa el tope de 75%)',
        penaltyText: 'Requiere pronunciar el cántico al activar (Hold X + número).',
        effects: { ctDmg: 0.15 }
      },
      {
        id: 'vow_three_word_chant_ce45',
        name: 'Cántico de 3 Palabras (+45% CE)',
        trigger: 'In a Fight (Sworn)',
        linksEarned: 6,
        linksSpent: 5,
        pendingLinks: false,
        giveUp: 'Cántico de 3 palabras (~3s vulnerable, ~+6 Links)',
        askFor: '+45% Energía Maldita máxima (coste confirmado: 5 Links)',
        penaltyText: '3 segundos de casteo donde no puedes recibir golpes.',
        effects: { ceBonus: 0.45 }
      },
      {
        id: 'vow_hp10_dr20',
        name: 'Pacto de Sangre (-10% HP / +20% DR)',
        trigger: 'Always',
        linksEarned: 1,
        linksSpent: 1,
        pendingLinks: true,
        giveUp: 'Ceder 10% de HP máximo (+1 Link confirmado)',
        askFor: '+20% Reducción de Daño (DR)',
        penaltyText: '-10% HP máximo permanente mientras el voto esté activo.',
        effects: { dr: 0.20, hpPenalty: 0.10 }
      },
      {
        id: 'vow_bleed_dr20',
        name: 'Pacto de Hemorragia (+20% DR)',
        trigger: 'On and Off (Hold X)',
        linksEarned: 2,
        linksSpent: 2,
        pendingLinks: true,
        giveUp: 'Sangrado propio 1% HP/s (+2 Links confirmado)',
        askFor: '+20% Reducción de Daño (alcanza tope 40% con otro voto)',
        penaltyText: 'Pierdes 1% HP por segundo mientras mantienes X.',
        effects: { dr: 0.20, selfBleedPctPerSec: 1 }
      },
      {
        id: 'vow_oath_bf_double',
        name: 'Juramento de Chispas (Black Flash 2x)',
        trigger: 'In a Fight (Sworn)',
        linksEarned: 6,
        linksSpent: 6,
        pendingLinks: true,
        giveUp: 'Juramento "No huir del combate" + condición HP > 25%',
        askFor: 'Frecuencia de Black Flash x2 (tope real: 2 votos máx.)',
        penaltyText: 'Huir del combate rompe el voto (Vow Breaker: gran pérdida de HP).',
        effects: { bfFreqMult: 2.0 }
      },
      {
        id: 'vow_ce33_phys30',
        name: 'Sacrificio de Reserva (-33% CE / +30% Físico)',
        trigger: 'Always',
        linksEarned: 5,
        linksSpent: 5,
        pendingLinks: true,
        giveUp: 'Ceder 33% de tu Energía Maldita máxima (Links pendientes)',
        askFor: '+30% Daño Físico / Armas (tope físico pendiente)',
        penaltyText: '-33% Energía Maldita máxima.',
        effects: { physDmg: 0.30, cePenalty: 0.33 }
      },
      {
        id: 'vow_broken_arm_burst',
        name: 'Sacrificio Corporal (-Brazo Izq / +35% CT)',
        trigger: 'In a Fight (Sworn)',
        linksEarned: 4,
        linksSpent: 4,
        pendingLinks: true,
        giveUp: 'Romper brazo izquierdo (+4 Links confirmado)',
        askFor: '+35% Daño de Técnica Maldita',
        penaltyText: 'Penalización severa de extremidad (requiere RCT o Bathhouse).',
        effects: { ctDmg: 0.35 }
      },
      {
        id: 'vow_low_dr_glass_cannon',
        name: 'Filo Suicida (-15% DR / +40% Físico)',
        trigger: 'In a Fight (Sworn)',
        linksEarned: 6,
        linksSpent: 6,
        pendingLinks: true,
        giveUp: 'Reducir tu defensa (-15% DR / +15% daño recibido)',
        askFor: '+40% Daño Físico',
        penaltyText: 'Recibes +15% más de daño mientras el voto está activo.',
        effects: { physDmg: 0.40, dmgTakenPenalty: 0.15 }
      },
      {
        id: 'vow_exclusive_move',
        name: 'Voto de Técnica Suprema (Vow-Only Move)',
        trigger: 'In a Fight (Sworn)',
        linksEarned: 12,
        linksSpent: 12,
        pendingLinks: true,
        giveUp: 'Sacrificio máximo (12 Links: cántico + condición / extremidad)',
        askFor: 'Desbloquea 200% Hollow Purple / World-Cutting Slash / Pure Love / Black Flash Chain',
        penaltyText: 'Tope de 12 Links por voto; alto riesgo de interrupción o Vow Breaker.',
        effects: { unlocksVowMove: true }
      }
    ]
  },

  /**
   * Árbol de Habilidades DINÁMICO real de CALAMITY (Shrine -> Skill Tree).
   * Cambia automáticamente según tu Técnica Maldita o camino Heavenly Restriction,
   * más las ramas compartidas de Strength / Martial Arts y Defense / Guard Styles.
   */
  skillTreeBranches: {
    main: { id: 'main', label: 'Curse / Heavenly Restriction', color: '#ece9e2' },
    strength: { id: 'strength', label: 'Strength / Martial Arts', color: '#d4af5a' },
    defense: { id: 'defense', label: 'Defense / Guard Styles', color: '#a6a198' }
  },

  skillTreesByKey: {
    // RAMA REAL DE HEAVENLY RESTRICTION (verificada en captura in-game gameplay-skill-tree.webp)
    heavenly_restriction: {
      title: 'Heavenly Restriction',
      nodes: [
        {
          id: 'hr_predators_stride',
          name: "Predator's Stride",
          x: 270, y: 470, cpCost: 2, reqLevel: 5, reqStat: null, requiresNodes: [],
          tags: ['CURSE', 'HEAVENLY RESTRICTION', 'PASSIVE'],
          extensions: ['Chase', 'Sprinter'],
          pendingConfirm: true,
          desc: 'Primer nodo izquierdo de Heavenly Restriction. Mejora persecución y movilidad física (coste CP exacto pendiente).',
          effects: {}
        },
        {
          id: 'hr_thick_hide',
          name: 'Thick Hide',
          x: 610, y: 470, cpCost: 3, reqLevel: 5, reqStat: null, requiresNodes: [],
          tags: ['CURSE', 'HEAVENLY RESTRICTION', 'PASSIVE'],
          extensions: ['Stone Skin', 'Unmoved'],
          pendingConfirm: true,
          desc: 'Primer nodo derecho de Heavenly Restriction. Reportado ~10% reducción de daño físico (coste CP exacto pendiente).',
          effects: { hrDrBonus: 0.10 }
        },
        {
          id: 'hr_tool_master',
          name: 'Tool Master',
          x: 255, y: 340, cpCost: 4, reqLevel: 10, reqStat: null, requiresNodes: ['hr_predators_stride'],
          tags: ['CURSE', 'HEAVENLY RESTRICTION', 'PASSIVE'],
          extensions: ['Spear of Heaven', 'Chains'],
          pendingConfirm: true,
          desc: 'Maestría con herramientas malditas. Reportado +20% daño con Cursed Tools (coste CP exacto pendiente).',
          effects: { cursedToolDmgBonus: 0.20 }
        },
        {
          id: 'hr_flesh_mends',
          name: 'Flesh Mends',
          x: 625, y: 340, cpCost: 4, reqLevel: 12, reqStat: null, requiresNodes: ['hr_thick_hide'],
          tags: ['CURSE', 'HEAVENLY RESTRICTION', 'PASSIVE'],
          extensions: ['Regeneration', 'Limb Graft'],
          pendingConfirm: true,
          desc: 'Recuperación acelerada de cuerpo y extremidades sin Energía Maldita (prerequisito confirmado de Barrier Breaker).',
          effects: { hasRct: true }
        },
        {
          id: 'hr_nothing_to_read',
          name: 'Nothing To Read',
          x: 240, y: 205, cpCost: 4, reqLevel: 16, reqStat: null, requiresNodes: ['hr_tool_master'],
          tags: ['CURSE', 'HEAVENLY RESTRICTION', 'PASSIVE'],
          extensions: ["Hunter's Eye", 'Unseen'],
          pendingConfirm: true,
          desc: 'Vuelve tu presencia indetectable para Sense y Veils (coste CP exacto pendiente).',
          effects: {}
        },
        {
          id: 'hr_barrier_breaker',
          name: 'Barrier Breaker',
          x: 640, y: 205, cpCost: 5, reqLevel: 18, reqStat: null, requiresNodes: ['hr_flesh_mends'],
          tags: ['CURSE', 'HEAVENLY RESTRICTION', 'PASSIVE'],
          extensions: ['Walk Out', 'Barrier Crash', 'Null Body'],
          pendingConfirm: false,
          desc: 'Inside a domain nothing lands on you, and every hit you land on the caster wears their barrier down twice as fast. (Confirmado: Curse Lv 18, Flesh Mends, 5 CP).',
          effects: { barrierShred2x: true }
        },
        {
          id: 'hr_sorcerer_killer',
          name: 'Sorcerer Killer',
          x: 440, y: 95, cpCost: 6, reqLevel: 37, reqStat: null, requiresNodes: ['hr_nothing_to_read', 'hr_barrier_breaker'],
          tags: ['CURSE', 'HEAVENLY RESTRICTION', 'KEYSTONE'],
          extensions: ['Execute', 'Zero Mercy'],
          pendingConfirm: true,
          desc: 'Nodo cumbre confirmado en Curse Lv 37. Reportado +15% daño físico contra hechiceros (coste CP exacto pendiente).',
          effects: { vsSorcererBonus: 0.15 }
        }
      ]
    },

    // LIMITLESS (Trello oficial)
    limitless: {
      title: 'Limitless',
      nodes: [
        {
          id: 'lim_red',
          name: 'Reversal Red',
          x: 260, y: 465, cpCost: 3, reqLevel: 4, reqStat: { stat: 'output', min: 20 }, requiresNodes: [],
          tags: ['CURSE', 'LIMITLESS', 'MOVE'],
          extensions: ['Point Blank', 'Homing Red', 'Repulsion', 'Incantation (+80%)', 'Max Output: Red'],
          pendingConfirm: true,
          desc: 'Orbe de fuerza repulsiva que escala con Output. Incantation añade +80% daño y atraviesa guardia (coste CP exacto pendiente).',
          effects: {}
        },
        {
          id: 'lim_blue',
          name: 'Lapse Blue',
          x: 620, y: 465, cpCost: 3, reqLevel: 4, reqStat: { stat: 'output', min: 20 }, requiresNodes: [],
          tags: ['CURSE', 'LIMITLESS', 'MOVE'],
          extensions: ['Anchor', 'Pair', 'Crush Point', 'Blue on the Fist', 'Max Output: Blue'],
          pendingConfirm: true,
          desc: 'Atracción invisible que desequilibra y junta hasta 3 objetivos. Escala con Output (coste CP exacto pendiente).',
          effects: {}
        },
        {
          id: 'lim_infinity',
          name: 'Infinity',
          x: 245, y: 325, cpCost: 4, reqLevel: 14, reqStat: { stat: 'output', min: 50 }, requiresNodes: ['lim_red'],
          tags: ['CURSE', 'LIMITLESS', 'DEFENSIVE'],
          extensions: ['Maximum Output: Infinity Barrier (14 studs)'],
          pendingConfirm: false,
          desc: 'Puerta confirmada: Curse Lv 14 + 50 Output. Reduce daño recibido en ~33% consumiendo CE; Max Output detiene golpes y proyectiles.',
          effects: {}
        },
        {
          id: 'lim_teleport',
          name: 'Teleport',
          x: 635, y: 325, cpCost: 4, reqLevel: 14, reqStat: { stat: 'output', min: 50 }, requiresNodes: ['lim_blue'],
          tags: ['CURSE', 'LIMITLESS', 'MOBILITY'],
          extensions: ['Double Fold', 'Fold Behind', 'Long Fold', 'Fold Guard', 'Max: 3 Charges'],
          pendingConfirm: false,
          desc: 'Puerta confirmada: Curse Lv 14 + 50 Output. Teletransporte instantáneo escalado por Output.',
          effects: {}
        },
        {
          id: 'lim_rct',
          name: 'Reverse Cursed Technique',
          x: 440, y: 365, cpCost: 5, reqLevel: 15, reqStat: { stat: 'output', min: 55 }, requiresNodes: ['lim_red', 'lim_blue'],
          tags: ['CURSE', 'RECOVERY', 'PASSIVE'],
          extensions: ['Limb Regrowth'],
          pendingConfirm: true,
          desc: 'Permite curar HP y regenerar extremidades en combate (coste CP exacto pendiente).',
          effects: { hasRct: true }
        },
        {
          id: 'lim_purple',
          name: 'Hollow Purple',
          x: 440, y: 205, cpCost: 6, reqLevel: 24, reqStat: { stat: 'output', min: 100 }, requiresNodes: ['lim_infinity', 'lim_teleport'],
          tags: ['CURSE', 'LIMITLESS', 'ULTIMATE'],
          extensions: ['Quick Draw', 'Steady Hands', 'Omnidirectional', 'Erasure', '200% Purple (Vow)'],
          pendingConfirm: true,
          desc: 'Combina Red y Blue en masa imaginaria. Requiere Zone llena (coste CP y nivel exactos pendientes).',
          effects: {}
        },
        {
          id: 'lim_void',
          name: 'Unlimited Void (0.2s)',
          x: 440, y: 90, cpCost: 8, reqLevel: 30, reqStat: { stat: 'output', min: 150 }, requiresNodes: ['lim_purple'],
          tags: ['CURSE', 'LIMITLESS', 'DOMAIN'],
          extensions: ['0.2s Domain Feint (Passive)'],
          pendingConfirm: true,
          desc: 'Expansión de Dominio de Limitless. Finta de 0.2s congela en 40 studs (coste CP exacto pendiente).',
          effects: {}
        }
      ]
    },

    // SHRINE (Trello oficial)
    shrine: {
      title: 'Shrine',
      nodes: [
        {
          id: 'shr_dismantle',
          name: 'Dismantle',
          x: 260, y: 465, cpCost: 2, reqLevel: 2, reqStat: null, requiresNodes: [],
          tags: ['CURSE', 'SHRINE', 'MOVE'],
          extensions: ['Barrage (4 slashes)', 'Unseen', 'Open Wound (Bleed)', 'Sever', 'Cut Through', 'Max Output'],
          pendingConfirm: true,
          desc: 'Corte volador escalado con Output. Cut Through ignora bloqueos y parries (coste CP exacto pendiente).',
          effects: {}
        },
        {
          id: 'shr_cleave',
          name: 'Cleave',
          x: 620, y: 465, cpCost: 4, reqLevel: 12, reqStat: { stat: 'output', min: 45 }, requiresNodes: ['shr_dismantle'],
          tags: ['CURSE', 'SHRINE', 'MOVE'],
          extensions: ['Long Blitz', 'Return', 'Spiderweb', 'Ruin', 'Cleaving Fist', 'Max Output (-5% MaxHP)'],
          pendingConfirm: false,
          desc: 'Puerta confirmada: Curse Lv 12 + 45 Output. Dash invulnerable con múltiples cortes y guard break.',
          effects: {}
        },
        {
          id: 'shr_web',
          name: 'Web Dismantle',
          x: 245, y: 315, cpCost: 4, reqLevel: 16, reqStat: { stat: 'output', min: 65 }, requiresNodes: ['shr_dismantle'],
          tags: ['CURSE', 'SHRINE', 'MOVE'],
          extensions: ['Split Strands', 'Wide Weave', 'Cage', 'Snare', 'Lingering Web'],
          pendingConfirm: true,
          desc: 'Red de cortes cruzados (hasta 4 impactos por objetivo). Coste CP exacto pendiente.',
          effects: {}
        },
        {
          id: 'shr_rct',
          name: 'Reverse Cursed Technique',
          x: 635, y: 315, cpCost: 5, reqLevel: 15, reqStat: null, requiresNodes: ['shr_cleave'],
          tags: ['CURSE', 'RECOVERY', 'PASSIVE'],
          extensions: ['Limb Regrowth'],
          pendingConfirm: true,
          desc: 'Curación con energía inversa integrada en la progresión de Shrine (coste CP exacto pendiente).',
          effects: { hasRct: true }
        },
        {
          id: 'shr_fuga',
          name: 'Fuga (Furnace)',
          x: 310, y: 185, cpCost: 6, reqLevel: 24, reqStat: { stat: 'output', min: 100 }, requiresNodes: ['shr_web'],
          tags: ['CURSE', 'SHRINE', 'ULTIMATE'],
          extensions: ['Quick Loose', 'Swift Arrow', 'Firestorm (Anti-heal)', 'Implosion', 'Open (Domain)'],
          pendingConfirm: true,
          desc: 'Flecha de fuego explosiva. Requiere Zone llena; dentro de Malevolent Shrine cubre todo el dominio.',
          effects: {}
        },
        {
          id: 'shr_wcs',
          name: 'World-Cutting Slash',
          x: 570, y: 185, cpCost: 6, reqLevel: 28, reqStat: { stat: 'output', min: 120 }, requiresNodes: ['shr_cleave', 'shr_rct'],
          tags: ['CURSE', 'SHRINE', 'VOW / ULTIMATE'],
          extensions: ['Max Output (Sin cántico, 2x alcance)'],
          pendingConfirm: true,
          desc: 'Corte espacial hasta 250 studs. Ignora bloqueos, parries, barreras e Infinity.',
          effects: {}
        },
        {
          id: 'shr_domain',
          name: 'Malevolent Shrine',
          x: 440, y: 85, cpCost: 8, reqLevel: 30, reqStat: { stat: 'output', min: 150 }, requiresNodes: ['shr_fuga', 'shr_wcs'],
          tags: ['CURSE', 'SHRINE', 'DOMAIN'],
          extensions: ['Open Barrier', 'Closed Barrier'],
          pendingConfirm: true,
          desc: 'Expansión de Dominio con o sin barrera (coste CP exacto pendiente).',
          effects: {}
        }
      ]
    },

    // TEN SHADOWS (Trello oficial)
    ten_shadows: {
      title: 'Ten Shadows',
      nodes: [
        {
          id: 'ts_dogs',
          name: 'Divine Dogs',
          x: 265, y: 470, cpCost: 2, reqLevel: 2, reqStat: null, requiresNodes: [],
          tags: ['CURSE', 'TEN SHADOWS', 'SHIKIGAMI'],
          extensions: ['Full Summoning', 'Tracker', 'Shadow Bite (Bleed)', 'Flank'],
          pendingConfirm: true,
          desc: 'Invoca perro blanco y negro desde las sombras (coste CP exacto pendiente).',
          effects: {}
        },
        {
          id: 'ts_toad',
          name: 'Toad',
          x: 615, y: 470, cpCost: 2, reqLevel: 4, reqStat: null, requiresNodes: [],
          tags: ['CURSE', 'TEN SHADOWS', 'SHIKIGAMI'],
          extensions: ['Full Summoning (Shoulder Guard)'],
          pendingConfirm: true,
          desc: 'Atrae enemigos con su lengua hacia ti (coste CP exacto pendiente).',
          effects: {}
        },
        {
          id: 'ts_nue',
          name: 'Nue',
          x: 230, y: 345, cpCost: 3, reqLevel: 8, reqStat: null, requiresNodes: ['ts_dogs'],
          tags: ['CURSE', 'TEN SHADOWS', 'SHIKIGAMI'],
          extensions: ['Full Summoning', 'Flight (B)', 'Max Output: Chain Lightning'],
          pendingConfirm: true,
          desc: 'Ave eléctrica que aturde y permite volar fuera de combate (coste CP exacto pendiente).',
          effects: {}
        },
        {
          id: 'ts_serpent',
          name: 'Great Serpent',
          x: 440, y: 365, cpCost: 4, reqLevel: 12, reqStat: null, requiresNodes: ['ts_dogs', 'ts_toad'],
          tags: ['CURSE', 'TEN SHADOWS', 'RITUAL'],
          extensions: ['Constrictor', 'Burrower', 'Swallow', 'Venom Fangs', 'Max (+30% bite)'],
          pendingConfirm: true,
          desc: 'Requiere ritual de doma. Emerge bajo el enemigo y aplica veneno con mejora.',
          effects: {}
        },
        {
          id: 'ts_deer',
          name: 'Round Deer',
          x: 650, y: 345, cpCost: 4, reqLevel: 14, reqStat: null, requiresNodes: ['ts_toad'],
          tags: ['CURSE', 'TEN SHADOWS', 'RECOVERY'],
          extensions: ['Full Summoning (Heal 6s / Cancel CT 12s)', 'Max Output (+50% heal)'],
          pendingConfirm: true,
          desc: 'Requiere ritual. Cura 25% HP, limpia estados y cancela técnicas.',
          effects: { hasRct: true }
        },
        {
          id: 'ts_ox',
          name: 'Piercing Ox',
          x: 265, y: 215, cpCost: 5, reqLevel: 18, reqStat: null, requiresNodes: ['ts_nue', 'ts_serpent'],
          tags: ['CURSE', 'TEN SHADOWS', 'RITUAL'],
          extensions: ['Full Summoning', 'Max Output (Rompe muros)'],
          pendingConfirm: true,
          desc: 'Requiere ritual. Embestida que gana daño con la distancia.',
          effects: {}
        },
        {
          id: 'ts_elephant',
          name: 'Max Elephant + Flood',
          x: 615, y: 215, cpCost: 5, reqLevel: 20, reqStat: null, requiresNodes: ['ts_serpent', 'ts_deer'],
          tags: ['CURSE', 'TEN SHADOWS', 'RITUAL'],
          extensions: ['Big Splash (Soaked)', 'Aftershock', 'Shadow Pool (0 CE 8s)', 'Flood Beam'],
          pendingConfirm: true,
          desc: 'Requiere ritual. Aplica Soaked y desbloquea chorro de agua Flood.',
          effects: {}
        },
        {
          id: 'ts_mahoraga',
          name: 'Mahoraga',
          x: 440, y: 95, cpCost: 8, reqLevel: 30, reqStat: null, requiresNodes: ['ts_ox', 'ts_elephant'],
          tags: ['CURSE', 'TEN SHADOWS', 'KEYSTONE'],
          extensions: ['Adaptation Wheel'],
          pendingConfirm: true,
          desc: 'Shikigami supremo de Ten Shadows (requiere ritual de doma; coste exacto pendiente).',
          effects: {}
        }
      ]
    },

    // TRONCO COMPARTIDO: STRENGTH / MARTIAL ARTS
    strength_trunk: {
      title: 'Strength / Martial Arts',
      nodes: [
        {
          id: 'str_rush',
          name: 'Rush / High Kick Rush',
          x: 440, y: 470, cpCost: 2, reqLevel: 2, reqStat: null, requiresNodes: [],
          tags: ['STRENGTH', 'MARTIAL ARTS', 'MOVE'],
          extensions: ['Combo Extension'],
          pendingConfirm: true,
          desc: 'Entrada de Artes Marciales (≤3 CP confirmado). Requisitos exactos pendientes.',
          effects: {}
        },
        {
          id: 'str_hook',
          name: 'Hook Shot / Upkick',
          x: 270, y: 345, cpCost: 3, reqLevel: 5, reqStat: null, requiresNodes: ['str_rush'],
          tags: ['STRENGTH', 'MARTIAL ARTS', 'MOVE'],
          extensions: ['Launch Follow-up'],
          pendingConfirm: true,
          desc: 'Golpes lanzadores cuerpo a cuerpo (coste exacto pendiente).',
          effects: {}
        },
        {
          id: 'str_triple_kick',
          name: 'Triple Kick / Axe Kick',
          x: 610, y: 345, cpCost: 3, reqLevel: 6, reqStat: null, requiresNodes: ['str_rush'],
          tags: ['STRENGTH', 'MARTIAL ARTS', 'MOVE'],
          extensions: ['Slam Finisher'],
          pendingConfirm: true,
          desc: 'Combo de patadas (Triple Kick ≤3 CP confirmado).',
          effects: {}
        },
        {
          id: 'str_bullet_barrage',
          name: 'Bullet Barrage / Flurry',
          x: 270, y: 215, cpCost: 3, reqLevel: 10, reqStat: null, requiresNodes: ['str_hook'],
          tags: ['STRENGTH', 'MARTIAL ARTS', 'MOVE'],
          extensions: ['Drop Kick'],
          pendingConfirm: true,
          desc: 'Ráfaga rápida de golpes (Bullet Barrage ≤3 CP confirmado).',
          effects: {}
        },
        {
          id: 'str_divergent_fist',
          name: 'Divergent Fist',
          x: 440, y: 110, cpCost: 5, reqLevel: 18, reqStat: null, requiresNodes: ['str_bullet_barrage', 'str_triple_kick'],
          tags: ['STRENGTH', 'CURSED ENERGY', 'KEYSTONE'],
          extensions: ['Delayed Impact'],
          pendingConfirm: true,
          desc: 'Impacto doble de Energía Maldita tras golpe físico (requiere CE; coste exacto pendiente).',
          effects: {}
        }
      ]
    },

    // TRONCO COMPARTIDO: DEFENSE / GUARD STYLES & FLOW
    defense_trunk: {
      title: 'Defense / Guard Styles',
      nodes: [
        {
          id: 'def_clean_read',
          name: 'Clean Read',
          x: 440, y: 470, cpCost: 2, reqLevel: 2, reqStat: null, requiresNodes: [],
          tags: ['DEFENSE', 'GUARD STYLE', 'PASSIVE'],
          extensions: ['Guard Focus'],
          pendingConfirm: true,
          desc: 'Nodo base de Guard Styles & Flow (coste CP exacto pendiente).',
          effects: {}
        },
        {
          id: 'def_iron_guard',
          name: 'Iron Guard',
          x: 270, y: 340, cpCost: 3, reqLevel: 8, reqStat: null, requiresNodes: ['def_clean_read'],
          tags: ['DEFENSE', 'GUARD STYLE', 'PASSIVE'],
          extensions: ['Counter Kick'],
          pendingConfirm: true,
          desc: 'Refuerza la guardia y habilita contraataque (coste y cifras pendientes).',
          effects: {}
        },
        {
          id: 'def_perfect_read',
          name: 'Perfect Read',
          x: 610, y: 340, cpCost: 4, reqLevel: 12, reqStat: null, requiresNodes: ['def_clean_read'],
          tags: ['DEFENSE', 'FLOW', 'PASSIVE'],
          extensions: ['Kip-Up'],
          pendingConfirm: true,
          desc: 'Pasiva Flow reportada: ventana de parry +40% más larga (coste CP exacto pendiente).',
          effects: { parryWindowBonus: 0.40 }
        },
        {
          id: 'def_ghost_step',
          name: 'Ghost Step',
          x: 270, y: 205, cpCost: 4, reqLevel: 16, reqStat: null, requiresNodes: ['def_iron_guard'],
          tags: ['DEFENSE', 'MOBILITY', 'PASSIVE'],
          extensions: ['Evasive Step'],
          pendingConfirm: true,
          desc: 'Mejora evasión y posicionamiento defensivo (coste exacto pendiente).',
          effects: {}
        },
        {
          id: 'def_unbroken',
          name: 'Unbroken',
          x: 440, y: 105, cpCost: 5, reqLevel: 24, reqStat: null, requiresNodes: ['def_ghost_step', 'def_perfect_read'],
          tags: ['DEFENSE', 'GUARD STYLE', 'KEYSTONE'],
          extensions: ['Posture Recovery'],
          pendingConfirm: true,
          desc: 'Nodo cumbre defensivo de Guard Styles (coste y valores exactos pendientes).',
          effects: {}
        }
      ]
    }
  },

  statusEffects: [
    { id: 'refreshed', name: 'Refreshed (Bathhouse)', type: 'buff', physDmg: 0.06, ctDmg: 0, dmgTaken: 0, desc: '+6% daño físico, +15% reg. stamina.' },
    { id: 'bloodlust', name: 'Bloodlust', type: 'mixed', physDmg: 0.08, ctDmg: 0.08, dmgTaken: 0.06, desc: '+8% daño infligido, +6% daño recibido, curación al 85%.' },
    { id: 'unhinged', name: 'Unhinged', type: 'mixed', physDmg: 0.04, ctDmg: 0.04, dmgTaken: 0.04, desc: '+4% daño infligido, +4% daño recibido.' },
    { id: 'frozen_target', name: 'Objetivo Frozen', type: 'buff', physDmg: 0.30, ctDmg: 0.30, dmgTaken: 0, desc: 'El siguiente golpe contra un objetivo congelado hace +30% daño.' },
    { id: 'marked', name: 'Marked (sobre ti)', type: 'debuff', physDmg: 0, ctDmg: 0, dmgTaken: 0.15, desc: '+15% daño recibido de quien te marcó.' },
    { id: 'terrified', name: 'Terrified', type: 'debuff', physDmg: -0.10, ctDmg: -0.10, dmgTaken: 0, affectedByCalm: true, desc: '-10% daño infligido (reducido por Special Calm).' },
    { id: 'anemic', name: 'Anemic', type: 'debuff', physDmg: -0.20, ctDmg: -0.20, dmgTaken: 0, desc: '-20% daño infligido.' },
    { id: 'weakened', name: 'Weakened', type: 'debuff', physDmg: -0.25, ctDmg: -0.25, dmgTaken: 0, desc: '-25% daño infligido.' }
  ],

  /**
   * Parámetros de la fórmula marcados explícitamente como PENDIENTE DE CONFIRMAR.
   * El usuario puede auditarlos y editarlos en vivo desde el panel "Cómo se calcula".
   */
  formulaDefaults: {
    pendingConfirm: true,
    baseTechniqueMoveDmg: 40,       // Daño base de prueba de una habilidad de técnica
    baseWeaponDmgFallback: 35,      // Fallback si el arma seleccionada tiene stats pendientes de confirmar
    outputScalingPerPoint: 0.005,   // +0.5% por punto de Output (configurable, pendiente de confirmar)
    strengthScalingPerPoint: 0.005, // +0.5% por punto de Strength (configurable, pendiente de confirmar)
    defenseMitigationK: 250,        // Curva DEF / (DEF + K) (configurable, pendiente de confirmar)
    targetDefense: 100,             // Defensa del objetivo de prueba
    blackFlashBaseChance: 0.05,     // 5% base (configurable, pendiente de confirmar)
    blackFlashMultiplier: 2.0,      // 2.0x daño (configurable, pendiente de confirmar)
    stackingMode: 'additive'        // 'additive' | 'multiplicative' (pendiente de confirmar)
  }
};

/**
 * Construye dinámicamente el Árbol de Habilidades real para la build dada.
 * - Si el Path es Heavenly Restriction (no_cursed_energy / barely_any_ce): usa el árbol real HR.
 * - Si la Técnica tiene árbol verificado (limitless, shrine, ten_shadows): usa ese árbol.
 * - Para las otras 9 técnicas: genera el árbol desde sus `moves` reales + RCT + Keystone Lv 30.
 * - Si no hay Técnica ni HR: deja la rama principal vacía (con las ramas compartidas disponibles).
 */
export function getSkillTreeForBuild(build) {
  const pathId = build?.pathId || null;
  const techId = build?.techniqueId || null;
  const isHr = pathId === 'no_cursed_energy' || pathId === 'barely_any_ce';

  let mainTree;
  if (isHr) {
    mainTree = {
      key: 'heavenly_restriction',
      title: GAME_DATA.skillTreesByKey.heavenly_restriction.title,
      nodes: GAME_DATA.skillTreesByKey.heavenly_restriction.nodes.map((n) => ({ ...n, branch: 'main' })),
      emptyReason: null
    };
  } else if (techId && GAME_DATA.skillTreesByKey[techId]) {
    mainTree = {
      key: techId,
      title: GAME_DATA.skillTreesByKey[techId].title,
      nodes: GAME_DATA.skillTreesByKey[techId].nodes.map((n) => ({ ...n, branch: 'main' })),
      emptyReason: null
    };
  } else if (techId && techId !== 'none') {
    const tech = GAME_DATA.techniques.find((t) => t.id === techId);
    if (tech) {
      const moves = Array.isArray(tech.moves) ? tech.moves : [];
      const nodes = [];
      const count = Math.max(1, moves.length);
      const yStart = 470;
      const yStep = count > 1 ? Math.round(250 / Math.max(1, Math.ceil(count / 2))) : 0;

      moves.forEach((moveName, idx) => {
        const isLeft = idx % 2 === 0;
        const row = Math.floor(idx / 2);
        const x = moves.length === 1 ? 440 : isLeft ? 270 : 610;
        const y = Math.max(195, yStart - row * yStep);
        const prevIds = idx === 0 ? [] : idx === 1 ? [`dyn_${tech.id}_0`] : [`dyn_${tech.id}_${idx - 2}`];
        nodes.push({
          id: `dyn_${tech.id}_${idx}`,
          name: moveName,
          branch: 'main',
          x,
          y,
          cpCost: Math.min(6, 2 + Math.floor(idx / 2)),
          reqLevel: 2 + idx * 4,
          reqStat: idx >= 1 ? { stat: 'output', min: 20 + idx * 15 } : null,
          requiresNodes: prevIds,
          tags: ['CURSE', tech.name.toUpperCase(), 'MOVE'],
          extensions: ['Tier I Upgrade', 'Tier II Upgrade'],
          pendingConfirm: true,
          desc: `Movimiento real de ${tech.name}. Coste exacto en Curse Points y puerta de nivel/Output pendientes de confirmar.`,
          effects: {}
        });
      });

      const rctPrereq = nodes.length ? [nodes[0].id] : [];
      nodes.push({
        id: `dyn_${tech.id}_rct`,
        name: 'Reverse Cursed Technique',
        branch: 'main',
        x: 440,
        y: 340,
        cpCost: 5,
        reqLevel: 15,
        reqStat: { stat: 'output', min: 50 },
        requiresNodes: rctPrereq,
        tags: ['CURSE', 'RECOVERY', 'PASSIVE'],
        extensions: ['Limb Regrowth'],
        pendingConfirm: true,
        desc: 'Cura HP y regenera extremidades en combate (coste CP y nivel exactos pendientes de confirmar).',
        effects: { hasRct: true }
      });

      const lastMoveIds = nodes
        .filter((n) => !n.id.endsWith('_rct'))
        .slice(-2)
        .map((n) => n.id);
      nodes.push({
        id: `dyn_${tech.id}_keystone`,
        name: `${tech.name} Keystone (Lv 30)`,
        branch: 'main',
        x: 440,
        y: 95,
        cpCost: 6,
        reqLevel: 30,
        reqStat: { stat: 'output', min: 120 },
        requiresNodes: [...new Set([...lastMoveIds, `dyn_${tech.id}_rct`])],
        tags: ['CURSE', tech.name.toUpperCase(), 'KEYSTONE'],
        extensions: ['Maximum Output'],
        pendingConfirm: true,
        desc: `Keystone de alto impacto en Curse Level 30 para ${tech.name} (coste y efecto exactos pendientes de confirmar).`,
        effects: {}
      });

      mainTree = {
        key: tech.id,
        title: tech.name,
        nodes,
        emptyReason: null
      };
    } else {
      mainTree = {
        key: 'empty',
        title: 'Curse / Heavenly Restriction',
        nodes: [],
        emptyReason: 'Selecciona una Técnica Maldita o un Path de Heavenly Restriction en Creator para ver su árbol.'
      };
    }
  } else {
    mainTree = {
      key: 'empty',
      title: 'Curse / Heavenly Restriction',
      nodes: [],
      emptyReason: 'Selecciona una Técnica Maldita o un Path de Heavenly Restriction en Creator para desbloquear tu árbol principal.'
    };
  }

  const strength = {
    key: 'strength_trunk',
    title: GAME_DATA.skillTreesByKey.strength_trunk.title,
    nodes: GAME_DATA.skillTreesByKey.strength_trunk.nodes.map((n) => ({ ...n, branch: 'strength' })),
    emptyReason: null
  };

  const defense = {
    key: 'defense_trunk',
    title: GAME_DATA.skillTreesByKey.defense_trunk.title,
    nodes: GAME_DATA.skillTreesByKey.defense_trunk.nodes.map((n) => ({ ...n, branch: 'defense' })),
    emptyReason: null
  };

  return {
    width: 880,
    height: 570,
    main: mainTree,
    strength,
    defense,
    allNodes: [...mainTree.nodes, ...strength.nodes, ...defense.nodes]
  };
}
