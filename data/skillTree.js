/**
 * CALAMITY (Roblox — Sushi Deluxe Studios)
 * Arquitectura modular del Árbol de Habilidades (Constelación fiel a capturas in-game).
 *
 * Capas:
 *  - baseTree: START, anillo Keystones, Strength (Martial Arts, Blade Arts),
 *    Defense (Guard Styles), Curse -> Technique, Flow -> bucle Black Flash, Arts y New Shadow Style.
 *  - techniqueTrees[techniqueId]: sub-árbol superior acoplado directamente al nodo `Technique`.
 *  - heavenlyRestrictionTree: sub-árbol exclusivo de Restricción Celestial (oculta/bloquea Curse/Technique/Flow/Black Flash).
 *
 * NOTA: Todos los costes, iconos o nombres no legibles directamente en las capturas
 * están marcados explícitamente con `pendingConfirm: true`.
 */

import { GAME_DATA } from './gameData.js';

export const TREE_WIDTH = 2400;
export const TREE_HEIGHT = 1800;
export const START_POS = { x: 1200, y: 1020 };
export const TECHNIQUE_POS = { x: 1200, y: 660 };

/**
 * Helper para crear un nodo principal cuadrado con sus sub-nodos romboidales (◇).
 */
function mkNode(opts) {
  return {
    id: opts.id,
    name: opts.name,
    branch: opts.branch || 'base',
    x: opts.x,
    y: opts.y,
    icon: opts.icon || 'assets/icons/skill-tree.svg',
    cpCost: opts.cpCost ?? 2,
    reqLevel: opts.reqLevel ?? 1,
    reqStat: opts.reqStat || null,
    requiresNodes: opts.requiresNodes || [],
    isAnchor: Boolean(opts.isAnchor),
    pendingConfirm: opts.pendingConfirm !== undefined ? opts.pendingConfirm : true,
    tags: opts.tags || [],
    desc: opts.desc || 'Efecto y coste exactos pendientes de confirmar.',
    effects: opts.effects || {},
    diamonds: Array.isArray(opts.diamonds) ? opts.diamonds : []
  };
}

/**
 * Anillo decorativo de Keystones (16 ranuras alrededor de START, como en la captura 1).
 */
export const keystoneRingDots = Array.from({ length: 16 }, (_, i) => {
  const angle = (i * Math.PI * 2) / 16 - Math.PI / 2;
  const r = 195;
  return {
    x: Math.round(START_POS.x + Math.cos(angle) * r),
    y: Math.round(START_POS.y + Math.sin(angle) * r)
  };
});

/**
 * Capa 1: baseTree (estructura verificada directamente en las 2 capturas adjuntas).
 */
export const baseTree = {
  nodes: [
    // === NÚCLEO ===
    mkNode({
      id: 'start',
      name: 'START',
      branch: 'core',
      x: 1200,
      y: 1020,
      icon: 'assets/icons/app-icon.svg',
      cpCost: 0,
      reqLevel: 1,
      isAnchor: true,
      pendingConfirm: false,
      tags: ['CORE', 'SHRINE'],
      desc: 'Nodo central del Shrine Skill Tree. Desde aquí nacen Curse, Strength y Defense.'
    }),

    // === TRONCO STRENGTH (Suroeste -> Martial Arts + Blade Arts) ===
    mkNode({
      id: 'str_root',
      name: 'Strength',
      branch: 'strength',
      x: 960,
      y: 1150,
      icon: 'assets/icons/clan-itadori.svg',
      cpCost: 1,
      reqLevel: 1,
      requiresNodes: ['start'],
      pendingConfirm: true,
      tags: ['STRENGTH', 'TRUNK'],
      desc: 'Entrada a las ramas físicas: Martial Arts (izquierda) y Blade Arts (abajo).'
    }),

    // Martial Arts (abanico izquierdo-suroeste visible en captura 1)
    mkNode({
      id: 'ma_rush',
      name: 'Rush',
      branch: 'martial_arts',
      x: 780,
      y: 1180,
      icon: 'assets/icons/clan-itadori.svg',
      cpCost: 2,
      reqLevel: 2,
      requiresNodes: ['str_root'],
      pendingConfirm: true,
      tags: ['STRENGTH', 'MARTIAL ARTS'],
      desc: 'Arte marcial básica (≤3 CP confirmado).',
      diamonds: [
        { id: 'ma_rush_d1', name: 'Swift Entry', cpCost: 1, dx: -52, dy: -22, pendingConfirm: true, desc: 'Sub-nodo pendiente de confirmar.' },
        { id: 'ma_rush_d2', name: 'Heavy Follow', cpCost: 1, dx: -52, dy: 22, pendingConfirm: true, desc: 'Sub-nodo pendiente de confirmar.' }
      ]
    }),
    mkNode({
      id: 'ma_hook',
      name: 'Hook Shot',
      branch: 'martial_arts',
      x: 700,
      y: 1090,
      icon: 'assets/icons/clan-itadori.svg',
      cpCost: 2,
      reqLevel: 4,
      requiresNodes: ['str_root'],
      pendingConfirm: true,
      tags: ['STRENGTH', 'MARTIAL ARTS'],
      desc: 'Golpe de gancho físico (pendiente confirmar coste CP).',
      diamonds: [
        { id: 'ma_hook_d1', name: 'Angle Cut', cpCost: 1, dx: -48, dy: -24, pendingConfirm: true, desc: 'Sub-nodo pendiente de confirmar.' }
      ]
    }),
    mkNode({
      id: 'ma_upkick',
      name: 'Upkick',
      branch: 'martial_arts',
      x: 640,
      y: 1000,
      icon: 'assets/icons/clan-itadori.svg',
      cpCost: 2,
      reqLevel: 6,
      requiresNodes: ['ma_hook'],
      pendingConfirm: true,
      tags: ['STRENGTH', 'MARTIAL ARTS'],
      desc: 'Patada ascendente lanzadora (pendiente confirmar coste CP).'
    }),
    mkNode({
      id: 'ma_triple_kick',
      name: 'Triple Kick',
      branch: 'martial_arts',
      x: 600,
      y: 1235,
      icon: 'assets/icons/clan-itadori.svg',
      cpCost: 3,
      reqLevel: 8,
      requiresNodes: ['ma_rush'],
      pendingConfirm: true,
      tags: ['STRENGTH', 'MARTIAL ARTS'],
      desc: 'Combo de tres patadas (≤3 CP confirmado en guías).',
      diamonds: [
        { id: 'ma_triple_d1', name: 'Spinning Finisher', cpCost: 1, dx: -52, dy: 0, pendingConfirm: true, desc: 'Sub-nodo pendiente de confirmar.' }
      ]
    }),
    mkNode({
      id: 'ma_axe_kick',
      name: 'Axe Kick',
      branch: 'martial_arts',
      x: 545,
      y: 1140,
      icon: 'assets/icons/clan-itadori.svg',
      cpCost: 3,
      reqLevel: 10,
      requiresNodes: ['ma_hook'],
      pendingConfirm: true,
      tags: ['STRENGTH', 'MARTIAL ARTS'],
      desc: 'Patada descendente de ruptura (pendiente confirmar coste CP).'
    }),
    mkNode({
      id: 'ma_bullet_barrage',
      name: 'Bullet Barrage',
      branch: 'martial_arts',
      x: 455,
      y: 1295,
      icon: 'assets/icons/clan-itadori.svg',
      cpCost: 3,
      reqLevel: 12,
      requiresNodes: ['ma_triple_kick'],
      pendingConfirm: true,
      tags: ['STRENGTH', 'MARTIAL ARTS'],
      desc: 'Ráfaga de golpes rápidos (≤3 CP confirmado).',
      diamonds: [
        { id: 'ma_barrage_d1', name: 'Extra Flurry', cpCost: 1, dx: -46, dy: -26, pendingConfirm: true, desc: 'Sub-nodo pendiente de confirmar.' },
        { id: 'ma_barrage_d2', name: 'Guard Pressure', cpCost: 1, dx: -46, dy: 26, pendingConfirm: true, desc: 'Sub-nodo pendiente de confirmar.' }
      ]
    }),
    mkNode({
      id: 'ma_flurry',
      name: 'Flurry',
      branch: 'martial_arts',
      x: 430,
      y: 1410,
      icon: 'assets/icons/clan-itadori.svg',
      cpCost: 3,
      reqLevel: 14,
      requiresNodes: ['ma_bullet_barrage'],
      pendingConfirm: true,
      tags: ['STRENGTH', 'MARTIAL ARTS'],
      desc: 'Cadena continua de impactos cuerpo a cuerpo (pendiente confirmar).'
    }),
    mkNode({
      id: 'ma_drop_kick',
      name: 'Drop Kick',
      branch: 'martial_arts',
      x: 685,
      y: 1355,
      icon: 'assets/icons/clan-itadori.svg',
      cpCost: 3,
      reqLevel: 12,
      requiresNodes: ['ma_rush'],
      pendingConfirm: true,
      tags: ['STRENGTH', 'MARTIAL ARTS'],
      desc: 'Patada voladora con retroceso (pendiente confirmar).'
    }),
    mkNode({
      id: 'ma_divergent_fist',
      name: 'Divergent Fist',
      branch: 'martial_arts',
      x: 330,
      y: 1335,
      icon: 'assets/icons/perk.svg',
      cpCost: 5,
      reqLevel: 18,
      requiresNodes: ['ma_bullet_barrage'],
      pendingConfirm: true,
      tags: ['STRENGTH', 'CURSED ENERGY', 'MARTIAL ARTS'],
      desc: 'Impacto doble de Energía Maldita retrasado (pendiente confirmar coste).'
    }),

    // Blade Arts (abanico inferior-izquierdo visible en captura 1; nombres exactos pendientes)
    mkNode({
      id: 'ba_quick_draw',
      name: 'Quick Draw',
      branch: 'blade_arts',
      x: 910,
      y: 1310,
      icon: 'assets/icons/weapon.svg',
      cpCost: 2,
      reqLevel: 5,
      requiresNodes: ['str_root'],
      pendingConfirm: true,
      tags: ['STRENGTH', 'BLADE ARTS'],
      desc: 'Nodo de Blade Arts visible en constelación (nombre y coste exactos pendientes de confirmar).',
      diamonds: [
        { id: 'ba_qd_d1', name: 'Fast Sheathe', cpCost: 1, dx: -44, dy: 24, pendingConfirm: true, desc: 'Sub-nodo pendiente de confirmar.' }
      ]
    }),
    mkNode({
      id: 'ba_overhead',
      name: 'Overhead Cut',
      branch: 'blade_arts',
      x: 1005,
      y: 1390,
      icon: 'assets/icons/weapon.svg',
      cpCost: 3,
      reqLevel: 9,
      requiresNodes: ['ba_quick_draw'],
      pendingConfirm: true,
      tags: ['STRENGTH', 'BLADE ARTS'],
      desc: 'Rama Blade Arts (nombre exacto y coste pendientes de confirmar).'
    }),
    mkNode({
      id: 'ba_lunge',
      name: 'Blade Lunge',
      branch: 'blade_arts',
      x: 840,
      y: 1470,
      icon: 'assets/icons/weapon.svg',
      cpCost: 3,
      reqLevel: 12,
      requiresNodes: ['ba_quick_draw'],
      pendingConfirm: true,
      tags: ['STRENGTH', 'BLADE ARTS'],
      desc: 'Rama Blade Arts (nombre exacto y coste pendientes de confirmar).'
    }),
    mkNode({
      id: 'ba_sever',
      name: 'Severing Arc',
      branch: 'blade_arts',
      x: 1075,
      y: 1515,
      icon: 'assets/icons/cursed-tool.svg',
      cpCost: 4,
      reqLevel: 18,
      requiresNodes: ['ba_overhead'],
      pendingConfirm: true,
      tags: ['STRENGTH', 'BLADE ARTS'],
      desc: 'Rama Blade Arts avanzada (nombre exacto y coste pendientes de confirmar).'
    }),

    // === TRONCO DEFENSE -> GUARD STYLES (Sureste, bucle geométrico en captura 1) ===
    mkNode({
      id: 'def_root',
      name: 'Defense',
      branch: 'defense',
      x: 1440,
      y: 1150,
      icon: 'assets/icons/path.svg',
      cpCost: 1,
      reqLevel: 1,
      requiresNodes: ['start'],
      pendingConfirm: true,
      tags: ['DEFENSE', 'TRUNK'],
      desc: 'Entrada a Guard Styles y pasivas defensivas.'
    }),
    mkNode({
      id: 'def_clean_read',
      name: 'Clean Read',
      branch: 'guard_styles',
      x: 1560,
      y: 1245,
      icon: 'assets/icons/path.svg',
      cpCost: 2,
      reqLevel: 4,
      requiresNodes: ['def_root'],
      pendingConfirm: true,
      tags: ['DEFENSE', 'GUARD STYLES'],
      desc: 'Nodo base de Guard Styles (pendiente confirmar coste exacto).',
      diamonds: [
        { id: 'def_cr_d1', name: 'Calm Stance', cpCost: 1, dx: 48, dy: -22, pendingConfirm: true, desc: 'Sub-nodo pendiente de confirmar.' }
      ]
    }),
    mkNode({
      id: 'def_iron_guard',
      name: 'Iron Guard',
      branch: 'guard_styles',
      x: 1490,
      y: 1385,
      icon: 'assets/icons/path.svg',
      cpCost: 3,
      reqLevel: 8,
      requiresNodes: ['def_clean_read'],
      pendingConfirm: true,
      tags: ['DEFENSE', 'GUARD STYLES'],
      desc: 'Refuerza guardia y reduce daño de postura (pendiente confirmar).'
    }),
    mkNode({
      id: 'def_counter_kick',
      name: 'Counter Kick',
      branch: 'guard_styles',
      x: 1715,
      y: 1220,
      icon: 'assets/icons/clan-itadori.svg',
      cpCost: 3,
      reqLevel: 10,
      requiresNodes: ['def_clean_read'],
      pendingConfirm: true,
      tags: ['DEFENSE', 'GUARD STYLES'],
      desc: 'Contraataque tras bloqueo perfecto (pendiente confirmar).'
    }),
    mkNode({
      id: 'def_perfect_read',
      name: 'Perfect Read',
      branch: 'guard_styles',
      x: 1620,
      y: 1475,
      icon: 'assets/icons/perk.svg',
      cpCost: 4,
      reqLevel: 14,
      requiresNodes: ['def_iron_guard'],
      pendingConfirm: true,
      tags: ['DEFENSE', 'GUARD STYLES', 'PASSIVE'],
      desc: 'Pasiva Flow reportada: ventana de parry +40% más larga.',
      effects: { parryWindowBonus: 0.40 },
      diamonds: [
        { id: 'def_pr_d1', name: 'Wide Window', cpCost: 2, dx: 0, dy: 46, pendingConfirm: true, desc: 'Sub-nodo pendiente de confirmar.' }
      ]
    }),
    mkNode({
      id: 'def_kip_up',
      name: 'Kip-Up',
      branch: 'guard_styles',
      x: 1840,
      y: 1320,
      icon: 'assets/icons/perk.svg',
      cpCost: 3,
      reqLevel: 12,
      requiresNodes: ['def_counter_kick'],
      pendingConfirm: true,
      tags: ['DEFENSE', 'GUARD STYLES'],
      desc: 'Recuperación rápida tras derribo (pendiente confirmar).'
    }),
    mkNode({
      id: 'def_ghost_step',
      name: 'Ghost Step',
      branch: 'guard_styles',
      x: 1825,
      y: 1455,
      icon: 'assets/icons/perk.svg',
      cpCost: 4,
      reqLevel: 16,
      requiresNodes: ['def_kip_up', 'def_perfect_read'],
      pendingConfirm: true,
      tags: ['DEFENSE', 'GUARD STYLES'],
      desc: 'Evasión defensiva avanzada (pendiente confirmar).'
    }),
    mkNode({
      id: 'def_unbroken',
      name: 'Unbroken',
      branch: 'guard_styles',
      x: 1685,
      y: 1580,
      icon: 'assets/icons/path.svg',
      cpCost: 5,
      reqLevel: 24,
      requiresNodes: ['def_perfect_read', 'def_ghost_step'],
      pendingConfirm: true,
      tags: ['DEFENSE', 'GUARD STYLES', 'KEYSTONE'],
      desc: 'Nodo cumbre defensivo (pendiente confirmar coste y cifras).'
    }),

    // === TRONCO CURSE -> TECHNIQUE (Oculto/bloqueado en Full Heavenly Restriction) ===
    mkNode({
      id: 'curse_root',
      name: 'Curse',
      branch: 'curse',
      x: 1200,
      y: 860,
      icon: 'assets/icons/technique.svg',
      cpCost: 0,
      reqLevel: 1,
      requiresNodes: ['start'],
      isAnchor: true,
      pendingConfirm: false,
      tags: ['CURSE', 'TRUNK'],
      desc: 'Tronco de Energía Maldita. Bloqueado en No Cursed Energy (Heavenly Restriction).'
    }),
    mkNode({
      id: 'technique_anchor',
      name: 'Technique',
      branch: 'curse',
      x: 1200,
      y: 660,
      icon: 'assets/icons/technique.svg',
      cpCost: 0,
      reqLevel: 1,
      requiresNodes: ['curse_root'],
      isAnchor: true,
      pendingConfirm: false,
      tags: ['CURSE', 'TECHNIQUE', 'ANCHOR'],
      desc: 'Punto de acople del sub-árbol de tu Técnica Maldita, Flow/Black Flash, Arts y New Shadow Style.'
    }),

    // === FLOW -> BUCLE HEXAGONAL BLACK FLASH (Izquierda de Technique, capturas 1 y 2) ===
    mkNode({
      id: 'flow_root',
      name: 'Flow',
      branch: 'flow',
      x: 840,
      y: 650,
      icon: 'assets/icons/special.svg',
      cpCost: 2,
      reqLevel: 3,
      requiresNodes: ['technique_anchor'],
      pendingConfirm: true,
      tags: ['CURSE', 'FLOW'],
      desc: 'Inicio del bucle de Energía Maldita y Flow (captura 2).',
      diamonds: [
        { id: 'flow_d1', name: 'CE Efficiency', cpCost: 1, dx: 0, dy: 46, pendingConfirm: true, desc: 'Sub-nodo pendiente de confirmar.' }
      ]
    }),
    mkNode({
      id: 'flow_reinforcement',
      name: 'Reinforcement',
      branch: 'flow',
      x: 760,
      y: 530,
      icon: 'assets/icons/special.svg',
      cpCost: 2,
      reqLevel: 6,
      requiresNodes: ['flow_root'],
      pendingConfirm: true,
      tags: ['CURSE', 'FLOW'],
      desc: 'Refuerzo de Energía Maldita en el bucle de Flow (nombre exacto en captura parcialmente borroso).'
    }),
    mkNode({
      id: 'flow_sense',
      name: 'Sense',
      branch: 'flow',
      x: 680,
      y: 695,
      icon: 'assets/icons/special.svg',
      cpCost: 2,
      reqLevel: 6,
      requiresNodes: ['flow_root'],
      pendingConfirm: true,
      tags: ['CURSE', 'FLOW'],
      desc: 'Percepción de maldiciones y usuarios con J (nombre exacto en captura pendiente).'
    }),
    mkNode({
      id: 'flow_output_ctrl',
      name: 'Output Control',
      branch: 'flow',
      x: 590,
      y: 500,
      icon: 'assets/icons/special.svg',
      cpCost: 3,
      reqLevel: 10,
      requiresNodes: ['flow_reinforcement'],
      pendingConfirm: true,
      tags: ['CURSE', 'FLOW'],
      desc: 'Control de Output en el bucle hexagonal (pendiente confirmar).'
    }),
    mkNode({
      id: 'flow_focus',
      name: 'Focus',
      branch: 'flow',
      x: 560,
      y: 650,
      icon: 'assets/icons/special.svg',
      cpCost: 3,
      reqLevel: 10,
      requiresNodes: ['flow_sense'],
      pendingConfirm: true,
      tags: ['CURSE', 'FLOW'],
      desc: 'Acelera concentración y carga de energía (pendiente confirmar).'
    }),
    mkNode({
      id: 'flow_zone',
      name: 'The Zone',
      branch: 'flow',
      x: 470,
      y: 560,
      icon: 'assets/icons/perk.svg',
      cpCost: 4,
      reqLevel: 14,
      requiresNodes: ['flow_output_ctrl', 'flow_focus'],
      pendingConfirm: true,
      tags: ['CURSE', 'FLOW', 'BLACK FLASH'],
      desc: 'Conecta el bucle Flow con Black Flash (captura 2).',
      diamonds: [
        { id: 'flow_zone_d1', name: 'Zone Hold', cpCost: 2, dx: 0, dy: -46, pendingConfirm: true, desc: 'Sub-nodo pendiente de confirmar.' }
      ]
    }),
    mkNode({
      id: 'bf_black_flash',
      name: 'Black Flash',
      branch: 'black_flash',
      x: 340,
      y: 445,
      icon: 'assets/icons/perk.svg',
      cpCost: 5,
      reqLevel: 18,
      requiresNodes: ['flow_zone'],
      pendingConfirm: true,
      tags: ['CURSE', 'BLACK FLASH'],
      desc: 'Rama superior izquierda Black Flash visible en capturas 1 y 2.',
      diamonds: [
        { id: 'bf_d1', name: 'Sparks', cpCost: 2, dx: -44, dy: -24, pendingConfirm: true, desc: 'Sub-nodo pendiente de confirmar.' }
      ]
    }),
    mkNode({
      id: 'bf_black_sparks',
      name: 'Black Sparks',
      branch: 'black_flash',
      x: 195,
      y: 400,
      icon: 'assets/icons/perk.svg',
      cpCost: 5,
      reqLevel: 24,
      requiresNodes: ['bf_black_flash'],
      pendingConfirm: true,
      tags: ['CURSE', 'BLACK FLASH', 'PASSIVE'],
      desc: 'Mejora de chispas negras visible en el extremo izquierdo (coste exacto pendiente).'
    }),

    // === ARTS (Derecha de Technique, captura 2) ===
    mkNode({
      id: 'art_veil',
      name: 'Veil',
      branch: 'arts',
      x: 1580,
      y: 705,
      icon: 'assets/icons/accessory.svg',
      cpCost: 2,
      reqLevel: 2,
      requiresNodes: ['technique_anchor'],
      pendingConfirm: true,
      tags: ['CURSE', 'ARTS'],
      desc: 'Permite alzar un Veil sobre Cursed Grounds (visible abajo a la derecha en captura 2).'
    }),
    mkNode({
      id: 'art_rct',
      name: 'Reverse Cursed Technique',
      branch: 'arts',
      x: 1620,
      y: 590,
      icon: 'assets/icons/perk.svg',
      cpCost: 5,
      reqLevel: 15,
      requiresNodes: ['technique_anchor'],
      pendingConfirm: true,
      tags: ['CURSE', 'ARTS', 'RECOVERY'],
      desc: 'Curación de HP y regeneración de extremidades (confirmado en Arts, captura 2).',
      effects: { hasRct: true },
      diamonds: [
        { id: 'art_rct_d1', name: 'Output Heal', cpCost: 2, dx: 48, dy: -22, pendingConfirm: true, desc: 'Sub-nodo pendiente de confirmar.' },
        { id: 'art_rct_d2', name: 'Regrow Limbs', cpCost: 2, dx: 48, dy: 22, pendingConfirm: true, desc: 'Sub-nodo pendiente de confirmar.' }
      ]
    }),
    mkNode({
      id: 'art_fbe',
      name: 'Falling Blossom Emotion',
      branch: 'arts',
      x: 1580,
      y: 495,
      icon: 'assets/icons/path.svg',
      cpCost: 4,
      reqLevel: 16,
      requiresNodes: ['technique_anchor'],
      pendingConfirm: true,
      tags: ['CURSE', 'ARTS', 'BIG THREE'],
      desc: 'Técnica antidominio exclusiva de los Big Three Clans (Gojo/Zenin/Kamo).'
    }),
    mkNode({
      id: 'art_hwb',
      name: 'Hollow Wicker Basket',
      branch: 'arts',
      x: 1665,
      y: 430,
      icon: 'assets/icons/path.svg',
      cpCost: 4,
      reqLevel: 16,
      requiresNodes: ['art_fbe'],
      pendingConfirm: true,
      tags: ['CURSE', 'ARTS', 'ANTI-DOMAIN'],
      desc: 'Barrera antidominio visible junto a Falling Blossom Emotion en captura 2.'
    }),
    mkNode({
      id: 'art_da',
      name: 'Domain Amplification',
      branch: 'arts',
      x: 1515,
      y: 365,
      icon: 'assets/icons/technique.svg',
      cpCost: 5,
      reqLevel: 20,
      requiresNodes: ['art_hwb'],
      pendingConfirm: true,
      tags: ['CURSE', 'ARTS', 'ANTI-CT'],
      desc: 'Neutraliza técnicas como Infinity al golpear (visible en captura 2).'
    }),

    // === NEW SHADOW STYLE (Diagonal noreste, capturas 1 y 2) ===
    mkNode({
      id: 'nss_simple_domain',
      name: 'Simple Domain',
      branch: 'new_shadow_style',
      x: 1790,
      y: 350,
      icon: 'assets/icons/weapon.svg',
      cpCost: 4,
      reqLevel: 14,
      requiresNodes: ['art_hwb'],
      pendingConfirm: true,
      tags: ['NEW SHADOW STYLE', 'ANTI-DOMAIN'],
      desc: 'Anula golpes seguros de dominio dentro de tu círculo (captura 2).',
      diamonds: [
        { id: 'nss_sd_d1', name: 'Wide Circle', cpCost: 2, dx: 48, dy: 0, pendingConfirm: true, desc: 'Sub-nodo pendiente de confirmar.' }
      ]
    }),
    mkNode({
      id: 'nss_core',
      name: 'New Shadow Style',
      branch: 'new_shadow_style',
      x: 1875,
      y: 250,
      icon: 'assets/icons/weapon.svg',
      cpCost: 5,
      reqLevel: 18,
      requiresNodes: ['nss_simple_domain'],
      pendingConfirm: true,
      tags: ['NEW SHADOW STYLE', 'BLADE'],
      desc: 'Estilo de espada New Shadow Style visible en la diagonal noreste (capturas 1 y 2).'
    }),
    mkNode({
      id: 'nss_hazy_moon',
      name: 'Hazy Moon',
      branch: 'new_shadow_style',
      x: 1965,
      y: 165,
      icon: 'assets/icons/weapon.svg',
      cpCost: 4,
      reqLevel: 22,
      requiresNodes: ['nss_core'],
      pendingConfirm: true,
      tags: ['NEW SHADOW STYLE', 'MOVE'],
      desc: 'Movimiento avanzado de New Shadow Style (captura 2).'
    }),
    mkNode({
      id: 'nss_evening_moon',
      name: 'Evening Moon Sword Drawing',
      branch: 'new_shadow_style',
      x: 2050,
      y: 95,
      icon: 'assets/icons/cursed-tool.svg',
      cpCost: 5,
      reqLevel: 26,
      requiresNodes: ['nss_hazy_moon'],
      pendingConfirm: true,
      tags: ['NEW SHADOW STYLE', 'ULTIMATE'],
      desc: 'Desenvaine automático dentro de Simple Domain (captura 2).'
    })
  ],
  /**
   * Etiquetas grandes que aparecen en modo Constelación (zoom alejado).
   */
  labels: [
    { text: 'Keystones', x: 1030, y: 1005, color: '#ecc278', size: 17 },
    { text: 'Keystones', x: 1370, y: 1005, color: '#ecc278', size: 17 },
    { text: 'Keystones', x: 1200, y: 1185, color: '#ecc278', size: 17 },
    { text: 'Strength', x: 1040, y: 1110, color: '#f6f1e9', size: 22 },
    { text: 'Martial Arts', x: 700, y: 1235, color: '#d0c8bd', size: 18 },
    { text: 'Blade Arts', x: 1005, y: 1455, color: '#d0c8bd', size: 18 },
    { text: 'Defense', x: 1375, y: 1110, color: '#f6f1e9', size: 22 },
    { text: 'Guard Styles', x: 1625, y: 1310, color: '#d0c8bd', size: 18 },
    { text: 'Curse', x: 1200, y: 825, color: '#f6f1e9', size: 22, curseOnly: true },
    { text: 'Technique', x: 1200, y: 632, color: '#f6f1e9', size: 20, curseOnly: true },
    { text: 'Flow', x: 840, y: 615, color: '#d0c8bd', size: 19, curseOnly: true },
    { text: 'Black Flash', x: 350, y: 390, color: '#f6f1e9', size: 21, curseOnly: true },
    { text: 'Arts', x: 1685, y: 540, color: '#d0c8bd', size: 20, curseOnly: true },
    { text: 'New Shadow Style', x: 1860, y: 200, color: '#f6f1e9', size: 18, curseOnly: true }
  ]
};

/**
 * Capa 2: techniqueTrees[techniqueId]
 * Sub-árbol superior acoplado directamente a `technique_anchor` (1200, 660).
 */
export const techniqueTrees = {
  // Replicando la silueta exacta de la captura 2 (Ten Shadows)
  ten_shadows: [
    mkNode({
      id: 'ts_dogs',
      name: 'Divine Dogs',
      branch: 'technique',
      x: 1200,
      y: 530,
      icon: 'assets/icons/tech-tenshadows.svg',
      cpCost: 2,
      reqLevel: 2,
      requiresNodes: ['technique_anchor'],
      pendingConfirm: true,
      tags: ['TEN SHADOWS', 'SHIKIGAMI'],
      desc: 'Invoca al perro blanco y negro desde las sombras.',
      diamonds: [
        { id: 'ts_dogs_d1', name: 'Full Summoning', cpCost: 1, dx: -52, dy: 0, pendingConfirm: true, desc: 'Mantiene ambos perros activos.' },
        { id: 'ts_dogs_d2', name: 'Shadow Bite', cpCost: 1, dx: 52, dy: 0, pendingConfirm: true, desc: 'Aplica sangrado.' }
      ]
    }),
    mkNode({
      id: 'ts_serpent',
      name: 'Great Serpent',
      branch: 'technique',
      x: 1030,
      y: 420,
      icon: 'assets/icons/tech-tenshadows.svg',
      cpCost: 4,
      reqLevel: 12,
      requiresNodes: ['ts_dogs'],
      pendingConfirm: true,
      tags: ['TEN SHADOWS', 'RITUAL'],
      desc: 'Emerge bajo el objetivo y lo apresa (requiere ritual).',
      diamonds: [
        { id: 'ts_serp_d1', name: 'Venom Fangs', cpCost: 1, dx: -48, dy: 0, pendingConfirm: true, desc: 'La mordida aplica Poison.' }
      ]
    }),
    mkNode({
      id: 'ts_deer',
      name: 'Round Deer',
      branch: 'technique',
      x: 1095,
      y: 315,
      icon: 'assets/icons/perk.svg',
      cpCost: 4,
      reqLevel: 14,
      requiresNodes: ['ts_serpent'],
      pendingConfirm: true,
      tags: ['TEN SHADOWS', 'RECOVERY'],
      desc: 'Cura 25% HP y limpia estados negativos.',
      effects: { hasRct: true }
    }),
    mkNode({
      id: 'ts_ox',
      name: 'Piercing Ox',
      branch: 'technique',
      x: 965,
      y: 255,
      icon: 'assets/icons/tech-tenshadows.svg',
      cpCost: 5,
      reqLevel: 18,
      requiresNodes: ['ts_serpent'],
      pendingConfirm: true,
      tags: ['TEN SHADOWS', 'RITUAL'],
      desc: 'Embestida que escala su daño con la distancia recorrida.'
    }),
    mkNode({
      id: 'ts_elephant',
      name: 'Max Elephant',
      branch: 'technique',
      x: 1065,
      y: 175,
      icon: 'assets/icons/tech-tenshadows.svg',
      cpCost: 5,
      reqLevel: 20,
      requiresNodes: ['ts_deer', 'ts_ox'],
      pendingConfirm: true,
      tags: ['TEN SHADOWS', 'RITUAL'],
      desc: 'Aplasta desde el cielo y aplica Soaked.',
      diamonds: [
        { id: 'ts_ele_d1', name: 'Shadow Pool', cpCost: 2, dx: -52, dy: 0, pendingConfirm: true, desc: '0 coste CE durante 8s.' },
        { id: 'ts_ele_d2', name: 'Flood', cpCost: 2, dx: 52, dy: 0, pendingConfirm: true, desc: 'Chorro de agua sin invocar.' }
      ]
    }),
    mkNode({
      id: 'ts_mahoraga',
      name: 'Mahoraga',
      branch: 'technique',
      x: 1020,
      y: 70,
      icon: 'assets/icons/tech-tenshadows.svg',
      cpCost: 8,
      reqLevel: 30,
      requiresNodes: ['ts_elephant'],
      pendingConfirm: true,
      tags: ['TEN SHADOWS', 'KEYSTONE'],
      desc: 'Shikigami supremo con rueda de adaptación (requiere ritual).'
    }),
    mkNode({
      id: 'ts_nue',
      name: 'Nue',
      branch: 'technique',
      x: 1325,
      y: 410,
      icon: 'assets/icons/tech-tenshadows.svg',
      cpCost: 3,
      reqLevel: 8,
      requiresNodes: ['ts_dogs'],
      pendingConfirm: true,
      tags: ['TEN SHADOWS', 'SHIKIGAMI'],
      desc: 'Ave eléctrica que aturde y permite volar (tecla B).'
    }),
    mkNode({
      id: 'ts_toad',
      name: 'Toad',
      branch: 'technique',
      x: 1410,
      y: 305,
      icon: 'assets/icons/tech-tenshadows.svg',
      cpCost: 3,
      reqLevel: 10,
      requiresNodes: ['ts_nue'],
      pendingConfirm: true,
      tags: ['TEN SHADOWS', 'SHIKIGAMI'],
      desc: 'Atrae enemigos con la lengua.'
    }),
    mkNode({
      id: 'ts_rabbit',
      name: 'Rabbit Escape',
      branch: 'technique',
      x: 1495,
      y: 205,
      icon: 'assets/icons/tech-tenshadows.svg',
      cpCost: 3,
      reqLevel: 14,
      requiresNodes: ['ts_toad'],
      pendingConfirm: true,
      tags: ['TEN SHADOWS', 'UTILITY'],
      desc: 'Enjambre evasivo de conejos de sombra.'
    })
  ],

  limitless: [
    mkNode({
      id: 'lim_red',
      name: 'Reversal Red',
      branch: 'technique',
      x: 1070,
      y: 495,
      icon: 'assets/icons/tech-limitless.svg',
      cpCost: 3,
      reqLevel: 4,
      reqStat: { stat: 'output', min: 20 },
      requiresNodes: ['technique_anchor'],
      pendingConfirm: true,
      tags: ['LIMITLESS', 'MOVE'],
      desc: 'Orbe repulsivo que escala con Output.',
      diamonds: [
        { id: 'lim_red_d1', name: 'Incantation (+80%)', cpCost: 2, dx: -52, dy: 0, pendingConfirm: true, desc: 'Cántico de 1.5s: +80% daño y atraviesa guardia.' },
        { id: 'lim_red_d2', name: 'Max Output Red', cpCost: 2, dx: 0, dy: -48, pendingConfirm: true, desc: 'Explosión 1.6x más grande.' }
      ]
    }),
    mkNode({
      id: 'lim_blue',
      name: 'Lapse Blue',
      branch: 'technique',
      x: 1330,
      y: 495,
      icon: 'assets/icons/tech-limitless.svg',
      cpCost: 3,
      reqLevel: 4,
      reqStat: { stat: 'output', min: 20 },
      requiresNodes: ['technique_anchor'],
      pendingConfirm: true,
      tags: ['LIMITLESS', 'MOVE'],
      desc: 'Atracción invisible que junta hasta 3 objetivos.',
      diamonds: [
        { id: 'lim_blue_d1', name: 'Crush Point', cpCost: 2, dx: 52, dy: 0, pendingConfirm: true, desc: 'Estampa a los objetivos contra el suelo.' }
      ]
    }),
    mkNode({
      id: 'lim_infinity',
      name: 'Infinity',
      branch: 'technique',
      x: 1050,
      y: 345,
      icon: 'assets/icons/clan-gojo.svg',
      cpCost: 4,
      reqLevel: 14,
      reqStat: { stat: 'output', min: 50 },
      requiresNodes: ['lim_red'],
      pendingConfirm: false,
      tags: ['LIMITLESS', 'DEFENSIVE'],
      desc: 'Puerta confirmada: Curse Lv 14 + 50 Output. Reduce ~33% daño consumiendo CE.',
      diamonds: [
        { id: 'lim_inf_d1', name: 'Max Infinity Barrier', cpCost: 3, dx: -56, dy: 0, pendingConfirm: true, desc: 'Barrera de 14 studs.' }
      ]
    }),
    mkNode({
      id: 'lim_teleport',
      name: 'Teleport',
      branch: 'technique',
      x: 1350,
      y: 345,
      icon: 'assets/icons/clan-gojo.svg',
      cpCost: 4,
      reqLevel: 14,
      reqStat: { stat: 'output', min: 50 },
      requiresNodes: ['lim_blue'],
      pendingConfirm: false,
      tags: ['LIMITLESS', 'MOBILITY'],
      desc: 'Puerta confirmada: Curse Lv 14 + 50 Output. Teletransporte instantáneo.'
    }),
    mkNode({
      id: 'lim_purple',
      name: 'Hollow Purple',
      branch: 'technique',
      x: 1200,
      y: 215,
      icon: 'assets/icons/tech-limitless.svg',
      cpCost: 6,
      reqLevel: 24,
      reqStat: { stat: 'output', min: 100 },
      requiresNodes: ['lim_infinity', 'lim_teleport'],
      pendingConfirm: true,
      tags: ['LIMITLESS', 'ULTIMATE'],
      desc: 'Masa imaginaria que borra todo a su paso (requiere Zone llena).',
      diamonds: [
        { id: 'lim_purp_d1', name: 'Quick Draw', cpCost: 2, dx: -54, dy: 0, pendingConfirm: true, desc: 'Combina Red y Blue en mitad de tiempo.' },
        { id: 'lim_purp_d2', name: '200% Purple (Vow)', cpCost: 2, dx: 54, dy: 0, pendingConfirm: true, desc: 'Versión incantation 2x alcance.' }
      ]
    }),
    mkNode({
      id: 'lim_void',
      name: 'Unlimited Void (0.2s)',
      branch: 'technique',
      x: 1200,
      y: 85,
      icon: 'assets/icons/tech-limitless.svg',
      cpCost: 8,
      reqLevel: 30,
      reqStat: { stat: 'output', min: 150 },
      requiresNodes: ['lim_purple'],
      pendingConfirm: true,
      tags: ['LIMITLESS', 'DOMAIN'],
      desc: 'Expansión de Dominio de Limitless (finta 0.2s pasiva).'
    })
  ],

  shrine: [
    mkNode({
      id: 'shr_dismantle',
      name: 'Dismantle',
      branch: 'technique',
      x: 1070,
      y: 495,
      icon: 'assets/icons/tech-shrine.svg',
      cpCost: 2,
      reqLevel: 2,
      requiresNodes: ['technique_anchor'],
      pendingConfirm: true,
      tags: ['SHRINE', 'MOVE'],
      desc: 'Corte volador escalado con Output.',
      diamonds: [
        { id: 'shr_dis_d1', name: 'Cut Through', cpCost: 2, dx: -54, dy: 0, pendingConfirm: true, desc: 'Ignora bloqueos y parries.' },
        { id: 'shr_dis_d2', name: 'Open Wound', cpCost: 1, dx: 0, dy: -46, pendingConfirm: true, desc: 'Aplica sangrado.' }
      ]
    }),
    mkNode({
      id: 'shr_cleave',
      name: 'Cleave',
      branch: 'technique',
      x: 1330,
      y: 495,
      icon: 'assets/icons/tech-shrine.svg',
      cpCost: 4,
      reqLevel: 12,
      reqStat: { stat: 'output', min: 45 },
      requiresNodes: ['shr_dismantle'],
      pendingConfirm: false,
      tags: ['SHRINE', 'MOVE'],
      desc: 'Puerta confirmada: Curse Lv 12 + 45 Output. Blitz invulnerable con múltiples cortes.',
      diamonds: [
        { id: 'shr_clv_d1', name: 'Spiderweb', cpCost: 2, dx: 54, dy: 0, pendingConfirm: true, desc: 'Telaraña de cortes en 16 studs.' }
      ]
    }),
    mkNode({
      id: 'shr_web',
      name: 'Web Dismantle',
      branch: 'technique',
      x: 1060,
      y: 345,
      icon: 'assets/icons/tech-shrine.svg',
      cpCost: 4,
      reqLevel: 16,
      reqStat: { stat: 'output', min: 65 },
      requiresNodes: ['shr_dismantle'],
      pendingConfirm: true,
      tags: ['SHRINE', 'MOVE'],
      desc: 'Red de cortes cruzados (hasta 4 impactos por objetivo).'
    }),
    mkNode({
      id: 'shr_fuga',
      name: 'Fuga (Furnace)',
      branch: 'technique',
      x: 1085,
      y: 205,
      icon: 'assets/icons/tech-flames.svg',
      cpCost: 6,
      reqLevel: 24,
      reqStat: { stat: 'output', min: 100 },
      requiresNodes: ['shr_web'],
      pendingConfirm: true,
      tags: ['SHRINE', 'ULTIMATE'],
      desc: 'Flecha ígnea masiva (requiere Zone llena).'
    }),
    mkNode({
      id: 'shr_wcs',
      name: 'World-Cutting Slash',
      branch: 'technique',
      x: 1335,
      y: 265,
      icon: 'assets/icons/tech-shrine.svg',
      cpCost: 6,
      reqLevel: 28,
      reqStat: { stat: 'output', min: 120 },
      requiresNodes: ['shr_cleave'],
      pendingConfirm: true,
      tags: ['SHRINE', 'VOW / ULTIMATE'],
      desc: 'Corte espacial hasta 250 studs que ignora Infinity y bloqueos.'
    }),
    mkNode({
      id: 'shr_domain',
      name: 'Malevolent Shrine',
      branch: 'technique',
      x: 1200,
      y: 85,
      icon: 'assets/icons/tech-shrine.svg',
      cpCost: 8,
      reqLevel: 30,
      reqStat: { stat: 'output', min: 150 },
      requiresNodes: ['shr_fuga', 'shr_wcs'],
      pendingConfirm: true,
      tags: ['SHRINE', 'DOMAIN'],
      desc: 'Expansión de Dominio con o sin barrera.'
    })
  ]
};

/**
 * Capa 3: heavenlyRestrictionTree
 * Se acopla sobre START cuando el jugador activa Restricción Celestial.
 */
export const heavenlyRestrictionTree = [
  mkNode({
    id: 'hr_predators_stride',
    name: "Predator's Stride",
    branch: 'heavenly_restriction',
    x: 1030,
    y: 740,
    icon: 'assets/icons/cursed-tool.svg',
    cpCost: 2,
    reqLevel: 5,
    requiresNodes: ['start'],
    pendingConfirm: true,
    tags: ['HEAVENLY RESTRICTION', 'PASSIVE'],
    desc: 'Rama izquierda de Heavenly Restriction (captura in-game).',
    diamonds: [
      { id: 'hr_ps_d1', name: 'Chase', cpCost: 1, dx: -52, dy: 0, pendingConfirm: true, desc: 'Sub-nodo pendiente de confirmar.' }
    ]
  }),
  mkNode({
    id: 'hr_thick_hide',
    name: 'Thick Hide',
    branch: 'heavenly_restriction',
    x: 1370,
    y: 740,
    icon: 'assets/icons/path.svg',
    cpCost: 3,
    reqLevel: 5,
    requiresNodes: ['start'],
    pendingConfirm: true,
    tags: ['HEAVENLY RESTRICTION', 'PASSIVE'],
    desc: 'Reportado ~10% reducción de daño físico (coste CP exacto pendiente).',
    effects: { hrDrBonus: 0.10 }
  }),
  mkNode({
    id: 'hr_tool_master',
    name: 'Tool Master',
    branch: 'heavenly_restriction',
    x: 1015,
    y: 590,
    icon: 'assets/icons/weapon.svg',
    cpCost: 4,
    reqLevel: 10,
    requiresNodes: ['hr_predators_stride'],
    pendingConfirm: true,
    tags: ['HEAVENLY RESTRICTION', 'PASSIVE'],
    desc: 'Reportado +20% daño con Cursed Tools (coste CP exacto pendiente).',
    effects: { cursedToolDmgBonus: 0.20 },
    diamonds: [
      { id: 'hr_tm_d1', name: 'Spear of Heaven', cpCost: 2, dx: -56, dy: 0, pendingConfirm: true, desc: 'Sub-nodo pendiente de confirmar.' }
    ]
  }),
  mkNode({
    id: 'hr_flesh_mends',
    name: 'Flesh Mends',
    branch: 'heavenly_restriction',
    x: 1385,
    y: 590,
    icon: 'assets/icons/perk.svg',
    cpCost: 4,
    reqLevel: 12,
    requiresNodes: ['hr_thick_hide'],
    pendingConfirm: true,
    tags: ['HEAVENLY RESTRICTION', 'PASSIVE'],
    desc: 'Recuperación acelerada de extremidades sin CE (prereq. confirmado de Barrier Breaker).',
    effects: { hasRct: true }
  }),
  mkNode({
    id: 'hr_nothing_to_read',
    name: 'Nothing To Read',
    branch: 'heavenly_restriction',
    x: 1000,
    y: 435,
    icon: 'assets/icons/special.svg',
    cpCost: 4,
    reqLevel: 16,
    requiresNodes: ['hr_tool_master'],
    pendingConfirm: true,
    tags: ['HEAVENLY RESTRICTION', 'PASSIVE'],
    desc: 'Inmune a detección de Sense y Veils.'
  }),
  mkNode({
    id: 'hr_barrier_breaker',
    name: 'Barrier Breaker',
    branch: 'heavenly_restriction',
    x: 1400,
    y: 435,
    icon: 'assets/icons/cursed-tool.svg',
    cpCost: 5,
    reqLevel: 18,
    requiresNodes: ['hr_flesh_mends'],
    pendingConfirm: false,
    tags: ['HEAVENLY RESTRICTION', 'PASSIVE'],
    desc: 'Confirmado: Inside a domain nothing lands on you, and every hit wears their barrier down twice as fast. (Lv 18, Flesh Mends, 5 CP).',
    effects: { barrierShred2x: true },
    diamonds: [
      { id: 'hr_bb_d1', name: 'Walk Out', cpCost: 2, dx: 56, dy: -26, pendingConfirm: true, desc: 'Sub-nodo visible en captura.' },
      { id: 'hr_bb_d2', name: 'Barrier Crash', cpCost: 2, dx: 56, dy: 0, pendingConfirm: true, desc: 'Sub-nodo visible en captura.' },
      { id: 'hr_bb_d3', name: 'Null Body', cpCost: 2, dx: 56, dy: 26, pendingConfirm: true, desc: 'Sub-nodo visible en captura.' }
    ]
  }),
  mkNode({
    id: 'hr_sorcerer_killer',
    name: 'Sorcerer Killer',
    branch: 'heavenly_restriction',
    x: 1200,
    y: 285,
    icon: 'assets/icons/cursed-tool.svg',
    cpCost: 6,
    reqLevel: 37,
    requiresNodes: ['hr_nothing_to_read', 'hr_barrier_breaker'],
    pendingConfirm: true,
    tags: ['HEAVENLY RESTRICTION', 'KEYSTONE'],
    desc: 'Nodo cumbre confirmado en Curse Lv 37. Reportado +15% daño físico contra hechiceros.',
    effects: { vsSorcererBonus: 0.15 }
  })
];

/**
 * Ubicaciones confirmadas para la pestaña Travel (Shrines, Raids y Veil Bosses).
 */
export const travelLocations = [
  { name: 'Jujutsu Tech Gate', type: 'Shrine / Hub', desc: 'Shrine inicial (E), misiones por teléfono (N) y evaluación de grado.' },
  { name: 'Cursed Warehouse', type: 'Raid Boss', desc: 'Raid de 10 oleadas. Jefe final: Hanami (dropea Hanami\'s Bud).' },
  { name: 'The Old Mine / Black Market', type: 'Hub / Veil Boss', desc: 'Mercado negro subterráneo, banco compartido y zona de Jogo.' },
  { name: 'Veil Boss: Toji Fushiguro', type: 'Veil Boss', desc: 'Usa Journal Locate o Sense (J). Dropea Inverted Spear, Playful Cloud y Chain.' },
  { name: 'Veil Boss: Choso', type: 'Veil Boss', desc: 'Regenera HP en combate. Dropea Choso\'s Vest y set.' },
  { name: 'Challenge Boss: Naoya / Yuta / Maki', type: 'Challenge Boss', desc: 'Jefes de desafío listados en el Journal (Yuta\'s Ring, Soul Split Katana).' }
];

/**
 * Generador dinámico para las otras 9 técnicas que no tienen mapa detallado en las capturas.
 */
function generateTechniqueNodes(techId) {
  const tech = GAME_DATA.techniques.find((t) => t.id === techId);
  if (!tech || tech.id === 'none') return [];
  const moves = Array.isArray(tech.moves) ? tech.moves : [];
  const nodes = [];

  moves.forEach((moveName, idx) => {
    const col = moves.length === 1 ? 0 : idx % 2 === 0 ? -1 : 1;
    const row = Math.floor(idx / 2);
    const x = TECHNIQUE_POS.x + col * 145;
    const y = TECHNIQUE_POS.y - 135 - row * 125;
    const reqs = idx === 0 ? ['technique_anchor'] : idx === 1 ? [`dyn_${tech.id}_0`] : [`dyn_${tech.id}_${idx - 2}`];
    nodes.push(
      mkNode({
        id: `dyn_${tech.id}_${idx}`,
        name: moveName,
        branch: 'technique',
        x,
        y,
        icon: tech.icon || 'assets/icons/technique.svg',
        cpCost: Math.min(6, 2 + Math.floor(idx / 2)),
        reqLevel: 2 + idx * 4,
        reqStat: idx >= 1 ? { stat: 'output', min: 20 + idx * 15 } : null,
        requiresNodes: reqs,
        pendingConfirm: true,
        tags: [tech.name.toUpperCase(), 'MOVE'],
        desc: `Movimiento de ${tech.name}. Coste CP exacto y posición en el grafo pendientes de confirmar.`
      })
    );
  });

  if (nodes.length) {
    const last = nodes.slice(-2).map((n) => n.id);
    nodes.push(
      mkNode({
        id: `dyn_${tech.id}_keystone`,
        name: `${tech.name} Keystone`,
        branch: 'technique',
        x: TECHNIQUE_POS.x,
        y: Math.max(85, nodes[nodes.length - 1].y - 130),
        icon: tech.icon || 'assets/icons/technique.svg',
        cpCost: 6,
        reqLevel: 30,
        reqStat: { stat: 'output', min: 120 },
        requiresNodes: last,
        pendingConfirm: true,
        tags: [tech.name.toUpperCase(), 'KEYSTONE'],
        desc: `Keystone de Curse Level 30 para ${tech.name} (coste y efecto pendientes).`
      })
    );
  }
  return nodes;
}

/**
 * Compone el grafo final combinando baseTree + techniqueTrees[techId] o heavenlyRestrictionTree.
 */
export function composeSkillTree(build) {
  const pathId = build?.pathId || null;
  const techId = build?.techniqueId || null;
  const isFullHR = pathId === 'no_cursed_energy';
  const isPartialHR = pathId === 'barely_any_ce';
  const isHR = isFullHR || isPartialHR;

  const curseBranches = new Set(['curse', 'flow', 'black_flash', 'arts', 'new_shadow_style']);

  let nodes = baseTree.nodes.filter((n) => {
    if (isFullHR && curseBranches.has(n.branch)) return false;
    if (isPartialHR && (n.id === 'technique_anchor' || n.branch === 'flow' || n.branch === 'black_flash' || n.branch === 'new_shadow_style')) return false;
    return true;
  });

  let labels = baseTree.labels.filter((l) => {
    if (isHR && l.curseOnly) return false;
    return true;
  });

  let activeTechTitle = 'None';
  let techNodes = [];

  if (isHR) {
    activeTechTitle = isFullHR ? 'Heavenly Restriction (No CE)' : 'Heavenly Restriction (Barely Any CE)';
    nodes = [...nodes, ...heavenlyRestrictionTree];
    labels = [
      ...labels,
      { text: 'Heavenly Restriction', x: 1200, y: 225, color: '#ecc278', size: 22 }
    ];
  } else if (techId && techId !== 'none') {
    const techObj = GAME_DATA.techniques.find((t) => t.id === techId);
    activeTechTitle = techObj ? techObj.name : techId;
    techNodes = techniqueTrees[techId] || generateTechniqueNodes(techId);
    nodes = [...nodes, ...techNodes];
  }

  // Mapa rápido y aristas garantizando que ambos extremos existen
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const edges = [];
  for (const n of nodes) {
    for (const parentId of n.requiresNodes) {
      if (nodeMap.has(parentId)) {
        edges.push({ from: parentId, to: n.id });
      }
    }
  }

  // Mapa de sub-nodos romboidales (◇) con coordenadas absolutas { x, y }
  const diamonds = [];
  for (const n of nodes) {
    for (const d of n.diamonds || []) {
      diamonds.push({
        ...d,
        parentId: n.id,
        x: n.x + d.dx,
        y: n.y + d.dy
      });
    }
  }

  return {
    width: TREE_WIDTH,
    height: TREE_HEIGHT,
    isHR,
    isFullHR,
    activeTechTitle,
    nodes,
    nodeMap,
    edges,
    diamonds,
    labels,
    keystoneRingDots
  };
}
