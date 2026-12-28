# CALAMITY (Roblox) — Notas de Investigación y Verificación de Datos (`DATA_NOTES.md`)

> **Juego verificado:** **CALAMITY [EARLY ACCESS]** en Roblox, desarrollado por **Sushi Deluxe Studios** (Place ID `113191753203169` / EA `86116326628319`, Universe `10771959469`). RPG de acción inspirado en *Jujutsu Kaisen*, lanzado en Early Access el **16 de diciembre de 2026**.  
> **No confundir con:** Terraria Calamity Mod ni *Auras of Calamity*.  
> **Fecha de verificación:** 25 de diciembre de 2026.

---

## 1. Fuentes Oficiales y de Comunidad Verificadas

| Fuente | URL | Tipo | Qué aporta |
|---|---|---|---|
| **Trello Oficial de CALAMITY** | https://trello.com/b/K8NvypWm/calamity | Oficial (Trello Team: Kagtsel, Tide, Garchomp, lizzie47, Eternum) | Clanes, Specials (con probabilidades y valores de Perma Death), Paths, Perks, Flaws, Técnicas Malditas, Armas, Accesorios, Ropa, Grados/HP, Efectos de Estado, Heridas y etiquetas de Rareza. |
| **Discord Oficial** | https://discord.gg/calamitygame | Oficial | Anuncios y notas de parche de Sushi Deluxe Studios. |
| **Grupo Oficial de Roblox** | https://www.roblox.com/communities/819859458/Sushi-Deluxe-Studios | Oficial | Juego y pases oficiales. |
| **Destructoid (Tier List & Tables)** | https://www.destructoid.com/calamity-tier-list/ | Guía comunitaria | Costes exactos en puntos de todos los Perks (17) y Flaws (16), conflictos/incompatibilidades y descuentos de clanes. |
| **BloxWaypoint** | https://bloxwaypoint.com/calamity/clans-cursed-techniques/ | Wiki comunitaria | Tabla consolidada de Clanes, Paths, Técnicas, descuentos y descripción del inventario in-game. |
| **Calamities.wiki** | https://calamities.wiki/guides/calamity-roblox-stats | Wiki comunitaria | Sistema de 7 stats, progresión (17 stat pts y 2 curse pts/nivel), carta de arma *Kamutoke*. |
| **RobloxCalamity.com** | https://robloxcalamity.com/binding-vows/ | Wiki comunitaria | Sistema completo de Binding Vows (Links, sacrificios, recompensas y topes confirmados). |
| **TreyexGaming** | https://treyexgaming.com/roblox-calamity-sukuna-build-guide | Guía comunitaria | Stats exactos de *Jogo's Cape* y *Hanami's Bud*. |
| **CalamityCodes.com / OfZenAndComputing / ProGameGuides** | https://calamitycodes.com/tier-list | Guías comunitarias | Verificación cruzada de Specials (Infinite Lives vs Perma Death) y costes de Técnicas. |

---

## 2. Estructura Real del Juego (Confirmada)

### 2.1 Creación de Personaje (Presupuesto de Puntos)
- **9 pasos:** `Life` → `Special` → `Appearance` → `Clan` → `Path` → `Technique` → `Perks` → `Flaws` → `Confirm`.
- **Presupuesto base:** **20 puntos** compartidos entre Clan, Path, Technique y Perks.
- **Reembolso por Flaws:** hasta **+10 puntos extra** (máximo **30 puntos** totales).
- **Tiradas aleatorias gratuitas al crear:** `Special` (rasgo innato, se conserva entre wipes), `CE Color` (color de energía maldita) y `Race` (raza — *detalle de razas pendiente de confirmar*).
- **Modos de Vida (`Life Mode`):**
  - **Infinite Lives:** vidas ilimitadas, valores estándar de Specials.
  - **Perma Death:** 3 vidas (+1 vida cada 5 niveles de maldición, máx. 3), reencarnación tras nivel 20 (+1% EXP por nivel), reroll de Special cada 20 niveles y **efectos mejorados en la mayoría de Specials**.

### 2.2 Stats Principales y Topes por Grado (Trello Oficial)
El juego cuenta con **7 atributos**:
1. **Output:** Escala el daño de Técnicas Malditas y actúa como requisito de desbloqueo en el Skill Tree (ej. *Cleave* pide 45 Output, *Infinity* 50 Output).
2. **Reserves:** Reserva máxima de Energía Maldita (CE).
3. **Strength:** Daño físico (golpes básicos M1, artes marciales y armas/cursed tools).
4. **Defense:** Reduce el daño físico recibido.
5. **Agility:** Velocidad de movimiento y respuesta física.
6. **Barrier:** Estadística defensiva para barreras/guardia.
7. **Intelligence (INT):** Atributo de utilidad/intercambio en clanes.

**Progresión exacta de niveles y Investment Points (reglas verificadas):**
- Todas las 7 estadísticas empiezan en **1** por defecto (**7 puntos base** ya incluidos en el personaje).
- **Nivel inicial:** `1` (**5 Investment Points** libres para repartir).
- **Nivel máximo actual:** `60` (hasta 59 subidas de nivel).
- **Por cada subida de Curse Level:** **17 Investment Points** (stats) + **2 Curse Points** (Skill Tree; **no** se suman a las stats).
- **Fórmula de puntos repartibles (`N` entre 1 y 60):** `5 + 17 * (N - 1)`.
- **Fórmula de suma bruta de las 7 stats:** `5 + 17 * (N - 1) + 7`.
- **Referencia a nivel 60:** `5 + (59 * 17) = 1.008` puntos repartibles (`1.015` de suma bruta).
- **Coste hasta el tope:** en Special Grade (cap **300**), subir una stat de `1` a `300` cuesta **299 pts**. A nivel 60 da para maxear **3 stats a 300** (`897 pts`) y sobran **111 pts** repartibles.
- **Bonificadores (`+X` en azul):** ropa, sets, reliquias, perks, clanes, paths y Binding Vows **no cuentan** dentro de los Investment Points; el presupuesto se valida solo sobre los valores base.

**Topes de stat y HP base por Grado (Trello Oficial):**
| Grado | Tope por Stat | HP Base |
|---|---:|---:|
| Grade 4 | 50 | 100 |
| Grade 3 | 100 | 120 |
| Grade 2 | 150 | 145 |
| Semi-Grade 1 | 200 | 170 |
| Special Grade 1 | 250 | 200 |
| Special Grade | 300 | 240 |

*(Nota: El Path **Overwhelming Cursed Energy** empieza con Reserves y Output en 100 y eleva su tope un +50% sobre el tope de cada grado —hasta 450 en Special Grade—, pero bloquea Strength, Agility y Defense en 25).*

### 2.3 Clanes (10 en total — Trello Oficial + Destructoid/BloxWaypoint)
| Clan | Coste | Bonos | Penalizaciones | Descuentos |
|---|---:|---|---|---|
| **No Lineage** | 0 | +10% EXP | Ninguna | — |
| **Fujiwara** | 2 | +8 Barrier, +4 INT | -6 Strength | — |
| **Sugawara** | 2 | +10 Reserves, +2 Output | -6 Defense | — |
| **Okkotsu** | 2 | +8 Reserves, +4 Output | -6 INT | — |
| **Itadori** | 2 | +8 Strength, +4 Agility | -6 Barrier | — |
| **Kugisaki** | 2 | +6 Strength, +6 Output | -6 Reserves | — |
| **Fushiguro** | 2 | +8 Agility, +4 Barrier | -6 Strength | — |
| **Kamo** *(Big Three)* | 5 *(6 en BloxWaypoint — verificar)* | +12 Output, +8 Defense | -10 Agility, -6 Reserves | Blood Manipulation (-3 pts) |
| **Gojo** *(Big Three)* | 6 | +12 Output, +8 Reserves | -10 Strength, -6 Defense | Limitless (-6 pts: 20 → 14) |
| **Zen'in** *(Big Three)* | 6 | +12 Strength, +8 Agility | -10 Reserves, -6 Barrier | Ten Shadows (-4), Projection Sorcery (-3), No Cursed Energy (-3), Barely Any CE (-2) |

### 2.4 Paths / Arquetipos (4 en total — Trello Oficial)
| Path | Coste | Efectos Confirmados |
|---|---:|---|
| **Sorcerer** | 0 | Acceso normal a CE y Técnica Maldita. |
| **Barely Any Cursed Energy** | 4 *(5 en BloxWaypoint)* / -2 con Zen'in | Sin Técnica. +20 STR, +20 AGI, +10 DEF, Cursed Tools +15% daño, puede llevar hasta 5 herramientas (Trello), 1/3 CE, Reserves y Output limitados a 25. |
| **Overwhelming Cursed Energy** | 6 *(8 en BloxWaypoint)* | Conserva Técnica. Reserves y Output empiezan en 100 y suben +50% sobre el tope de grado (450 en Special Grade). STR/AGI/DEF limitados a 25. |
| **No Cursed Energy** *(Full HR)* | 11 (8 con Zen'in) | Sin Técnica, sin carga CE, sin Cursed Arts, sin Sense, sin Black Flash. Inmune a sure-hits/veils, Cursed Tools golpean mucho más fuerte (nodos HR reportados: +20% Cursed Tools, +15% físico vs hechiceros). |

### 2.5 Técnicas Malditas (12 en total)
- **Common:** `Inverse` (3 pts), `Cursed Energy Discharge` (5 pts)
- **Uncommon:** `Boogie Woogie` (6 pts), `Disaster Flames` (7 pts)
- **Rare:** `Blood Manipulation` (10 pts; 7 con Kamo), `Projection Sorcery` (10 pts; 7 con Zen'in)
- **Legendary:** `Technique Extinguishment` (13 pts), `Cursed Spirit Manipulation` (15 pts), `Copy / Rika` (15 pts; añade 10 slots de inventario de Rika), `Ten Shadows` (16 pts; 12 con Zen'in)
- **Mythic:** `Shrine` (18 pts), `Limitless` (20 pts; 14 con Gojo)

### 2.6 Specials / Rasgos Innatos (15 en total — Trello Oficial)
- **Mythic (0.5% total):** `Six Eyes` (0.25% — -40% coste CE / -60% PD, +100% Sense / +150% PD, bloquea a Gojo), `Sukuna's Vessel` (0.25% — despertar al 20% HP; si usas Shrine +1.5% daño por dedo hasta +30% a 20 dedos).
- **Legendary (4.5% total):** `Chosen by The Sparks` (1.25% — mucho más Black Flash), `Overwhelming Reserves` (1.25% — +40% CE / +60% PD), `Soul Perception` (1.25% — anti-curación 4s / 7s PD + Split Soul Katana al 100%), `Prodigy` (1.25% — +25% EXP + Learn).
- **Rare (20% total):** `Locked In` (6.67% — Zone mín. 10%/15% PD, carga +15%/+25% PD), `Electric CE` (6.67% — carga Kamutoke, 1%/3% PD rayo de 5/6 daño), `Rough CE` (6.67% — puños CE +5%/+6.5% PD daño y +7%/+9% postura; movimientos físicos +6.5%/+8% PD daño y +10%/+12% postura).
- **Uncommon (25% total):** `Curtain Call` (8.33% — +15%/+30% PD alcance de veils/dominios), `Vendetta` (8.33% — +8%/+12% PD daño al último que te tumbó), `Emotional` (8.33% — +1%/+2% PD CE por parry).
- **Common (30% total):** `Onguard` (10% — primer golpe recibido -30%/-50% PD daño), `Calm` (10% — penalización de Terrified -50%/-70% PD), `None` (10%).

### 2.7 Perks (17) y Flaws (16) — Trello Oficial + Destructoid
- **Perks con impacto directo en combate/daño/HP:** `Feeling Lucky` (2 pts: +20% daño favorable / -10% desfavorable), `My Best Friend` (2 pts: +8% daño cerca de aliado), `Having Fun Now` (3 pts: Adrenaline al 40% HP y +15% daño), `Seven to Three` (3 pts: cada 7.º golpe físico/arma +60% daño ≈ +8.57% promedio), `Gorilla Build` (4 pts: +15% HP máx, -50% knockback, -5% sprint), `Saves the Big One` (4 pts: tras 8s sin técnica, la siguiente es gratis y +30% daño), `Late Punch` (5 pts: cada 4.º golpe repite al 50% de daño ≈ +12.5% promedio), `Won't Stay Down` (5 pts: sobrevive golpe letal 1 vez/vida al 25% HP).
- **Flaws con impacto directo en daño/supervivencia:** `Useless When Hungry` (+1 pt: -15% daño bajo 50% hambre), `Old Wounds Reopen` (+2 pts: sangrado +30% daño), `Burns in the Sun` (+4 pts: +25% daño recibido bajo luz solar fuera de veil), `Glass Jaw` (+4 pts: +10% daño recibido y ralentización en golpe pesado), `Can't Finish It` (+4 pts: -35% daño a jugadores bajo 40% HP), `Sparkless` (+4 pts: nunca puedes hacer Black Flash), `Burns Out` (+4 pts: 3 técnicas en 8s bloquean 5s).
- **Resto de Perks/Flaws de utilidad/economía/movilidad:** todos confirmados en Trello y Destructoid con costes e incompatibilidades exactas.

### 2.8 Armas, Accesorios, Ropa y Encantamientos (Trello Oficial)
- **¿Existen Encantamientos tradicionales?** **No.** El sistema equivalente en CALAMITY son los **Binding Vows** (votos vinculantes configurables en Shrines con Links), **Perks/Flaws** y **Mejoras de Arma** (mencionadas en Changelogs, sin tabla numérica pública aún).
- **Armas (12 en Trello Oficial):**
  - *Special Grade (6):* `Kamutoke` (carta confirmada: Damage 51.5, Speed 33.5, Reach 6.5, Guard Break 8, Value 25), `Soul Split Katana`, `Inverted Spear of Heaven`, `Chain of a Thousand Miles`, `Playful Cloud`, `Dual Pistols`. *(Nota: también se ha mencionado `Sukuna's Dagger` y `Mei Mei's Axe` en guías de EA).*
  - *Rare (6):* `Tanto`, `Rapier`, `Katana`, `Glaive Staff`, `Glock`, `Bow`.
- **Accesorios (28 en Trello Oficial):**
  - *Boss Relic (4):* `Jogo's Fur Collar` (o `Jogo's Cape`: +25 Output, +16 Reserves, -3 Barrier, +1 warmth — TreyexGaming), `Choso's Vest`, `Yuta's Ring`, `Hanami's Bud` (+28 Barrier, +28 Reserves — TreyexGaming).
  - *Rare (8):* `Sack Mask`, `Cracked Mask`, `Cursed Visor`, `Ivory Oni`, `Shadow Veil`, `Sealed Relic`, `Broken Shackles`, `Inventory Curse`.
  - *Uncommon (11):* `Cursed Tool Belt`, `Respirator`, `Sealing Headband`, `Hooded Poncho`, `Fur Mantle`, `Shoulder Cape`, `Sorcerer's Cloak`, `Exile's Cloak`, `Plate Carrier`, `Prayer Beads`, `Reinforced Gauntlets`.
  - *Common (5):* `Round Shades`, `Rect Glasses`, `Blindfold`, `Balaclava`, `Stars and Stripes Wrap`.
- **Sets de Ropa (16 en Trello Oficial):**
  - *Boss Relic (8):* Maki's Set, Mei Mei's Set, Jogo's Set, Choso's Set, Yuta's Set, Hanami's Set, Naoya's Set, Toji's Set.
  - *Rare (8):* Black Gi, Tactical Vest, Combat Set, Harness Shirt, Torn Set, Shredded Set, Wrapped Set, Stained Set.

### 2.9 Rarezas y Colores Oficiales (Etiquetas del Trello Oficial)
| Rareza / Categoría | Color en Trello Oficial | Uso |
|---|---|---|
| **Common** | Gris (`black_light`) | Specials, Técnicas, Accesorios |
| **Uncommon** | Verde (`green`) | Specials, Técnicas, Accesorios |
| **Rare** | Azul (`blue`) | Specials, Técnicas, Armas, Accesorios, Ropa |
| **Legendary** | Dorado (`yellow_dark`) | Specials, Técnicas |
| **Special Grade** | Dorado (`yellow_dark`) | Armas / Herramientas Malditas de Grado Especial |
| **Mythic** | Púrpura (`purple`) | Specials, Técnicas |
| **Boss Relic** | Rojo / Carmesí (`red`) | Accesorios y Sets de Jefe |

---

## 3. Fórmulas de Daño, Escalado y Modificadores

### 3.1 Modificadores y Topes Confirmados
- **Binding Vows:**
  - Daño de Técnica Maldita: tope **+75% total** (máx. **+60%** en un solo voto).
  - Reducción de Daño (DR): tope **40% total** combinado entre votos.
  - Curación RCT: probado hasta **+150%** sin tope observado.
  - Frecuencia de Black Flash: hasta **2x** (máx. en 2 votos).
  - Límite de Links por voto: **12 Links**.
- **Modificadores de Daño Confirmados (Perks / Specials / Paths / Estados):**
  - `Sukuna's Vessel` + `Shrine`: **+1.5% por dedo** (hasta **+30%** con 20 dedos).
  - `Rough CE` (Special): puños con CE **+5%** (+6.5% PD); movimientos físicos **+6.5%** (+8% PD).
  - `Vendetta` (Special): **+8%** (+12% PD) contra el último objetivo que te derrotó.
  - `Barely Any Cursed Energy` (Path): **+15%** daño con Cursed Tools.
  - `No Cursed Energy` (nodos HR reportados): **+20%** Cursed Tools y **+15%** físico vs hechiceros.
  - `Seven to Three`: +60% cada 7.º golpe (**+8.57%** daño promedio).
  - `Late Punch`: +50% eco cada 4.º golpe (**+12.5%** daño promedio).
  - `Having Fun Now`: **+15%** bajo Adrenaline (≤40% HP).
  - `Saves the Big One`: **+30%** en la siguiente técnica tras 8s.
  - `My Best Friend`: **+8%** cerca de aliado.
  - `Feeling Lucky`: **+20%** (1/3) o **-10%** (1/5).
  - `Refreshed`: **+6%** daño físico; `Bloodlust`: **+8%** infligido / **+6%** recibido; `Unhinged`: **+4%** / **+4%**; `Marked`: **+15%** recibido; `Frozen`: **+30%** en el siguiente golpe; `Terrified`: **-10%**; `Anemic`: **-20%**; `Weakened`: **-25%**; `Can't Finish It`: **-35%** vs jugadores <40% HP.
  - `Glass Jaw`: **+10%** daño recibido; `Burns in the Sun`: **+25%** daño recibido bajo sol; `Onguard`: **-30%** (-50% PD) primer golpe; `Infinity` (activa): **-33%** daño recibido (consume CE).

---

## 4. Elementos `PENDIENTE DE CONFIRMAR` (NO Inventar)

Dado que CALAMITY acaba de abrir Early Access (16 dic. 2026) y Sushi Deluxe Studios no ha publicado el código ni tablas internas completas, los siguientes puntos quedan marcados explícitamente como **pendiente de confirmar**:

1. **Fórmula exacta de escalado de `Output` y `Strength`:** Se sabe que `Output` escala el daño de técnicas y `Strength` el daño físico/armas, pero **no está publicada la constante exacta por punto** (pendiente de confirmar si es lineal, porcentual por punto o con rendimientos decrecientes). En el calculador deberemos usar un parámetro explícito y auditable/editable marcado como *"Pendiente de confirmar (estimación configurable)"*.
2. **Fórmula exacta de mitigación de `Defense` y `Barrier` (y penetración):** No está publicada la curva exacta de reducción de daño por punto de `Defense` ni el porcentaje de penetración de `Soul Split Katana` con `Soul Perception` (solo se confirma que ignora mitigación de daño).
3. **Multiplicador y probabilidad base de `Black Flash` (crítico):** Confirmado que existe, que *Chosen by the Sparks* y Binding Vows (hasta 2x) suben su frecuencia y que *No Cursed Energy* / *Sparkless* lo deshabilitan, pero **su probabilidad base y multiplicador exacto de daño (ej. 1.5x / 2x / 2.5x) están pendientes de confirmar**.
4. **Orden exacto de apilamiento (aditivo vs. multiplicativo):** No está confirmado si los bonos porcentuales (Vows, Perks, Specials, Estados) se suman aditivamente entre sí o se multiplican por categoría. El calculador lo mostrará de forma transparente y con selector de modo si conviene.
5. **Stats numéricos individuales de 11 armas y la mayoría de accesorios/sets de ropa:** En el Trello oficial, las tarjetas de armas, accesorios y ropa contienen capturas en `.webp` sin transcripción de texto. Solo están confirmados textualmente:
   - `Kamutoke` (Damage 51.5, Speed 33.5, Reach 6.5, Guard Break 8, Value 25)
   - `Jogo's Cape` (+25 Output, +16 Reserves, -3 Barrier, +1 warmth)
   - `Hanami's Bud` (+28 Barrier, +28 Reserves)
   - El resto de armas, accesorios y sets figuran con su nombre, rareza y fuente real, pero sus bonos numéricos exactos quedan **pendientes de confirmar** (permitiendo además editarlos o introducir valores custom en el Build Maker).
6. **Tabla de Razas (`Race`) y colores de Energía Maldita (`CE Color`):** El Trello confirma que se tiran al azar junto al Special al crear personaje, pero no publica la lista de razas ni si otorgan stats. **Pendiente de confirmar.**
7. **Discrepancias menores de coste en Early Access:**
   - `Kamo`: 5 pts (Trello/Destructoid/Calamities.wiki) vs. 6 pts (BloxWaypoint).
   - `Barely Any Cursed Energy`: 4 pts (Calamities.wiki/RobloxCalamity) vs. 5 pts (BloxWaypoint).
   - `Overwhelming Cursed Energy`: 6 pts (Calamities.wiki/RobloxCalamity) vs. 8 pts (BloxWaypoint).
8. **Paleta HEX exacta, tipografía exacta e iconos oficiales descargables de la UI:**
   - **Confirmado de la UI:** Inventario con **slots de equipo corporal (Body equipment slots)**, toggle de **Vanity**, almacenamiento **`Stored in Rika (0/10)`**, mochila de **40 slots**, contador de **Yen (`¥`)**, atajos `I` (Inventario), `C` (Crafting), `M` (Menú), `T` (alternar Hotbar 1 / Hotbar 2), menú de **Shrine** con pestañas `Statistics`, `Skill Tree`, `Vows` y `Fast Travel`, y creador de personaje de 9 pasos con contador `POINTS X LEFT OF 20`.
   - **Pendiente de confirmar:** códigos HEX exactos del HUD/menús, nombre exacto de la fuente usada en Roblox Studio y los archivos de iconos originales (que viven como assets privados de Roblox `rbxassetid://` o vistas previas de Trello no redistribuibles directamente). Para la Fase 2 prepararemos **SVGs propios fieles al estilo oscuro/maldito de JJK y CALAMITY** con fallback limpio en `assets/icons/` y los colores de rareza basados en el Trello oficial.

---

## 5. Actualización — Investigación de Árbol de Habilidades (Skill Tree) y Binding Vows

### 5.1 Estructura real del Árbol de Habilidades (Shrine → Skill Tree)
- **Economía confirmada:** Cada Curse Level otorga **2 Curse Points** (+ **6 Curse Points** extra cada 10 niveles). Cada nodo verifica 3 requisitos: **Curse Level**, **Atributo** (ej. `Output`) y **Curse Points**, además de la conexión con su nodo previo.
- **3 troncos principales desde el nodo central `START` (BloxWaypoint / Calamities.wiki / RobloxCalamity):**
  1. **Curse (Técnica Maldita / Heavenly Restriction / Recovery):**
     - Nodos de técnica con puertas confirmadas: `Cleave` (Curse Lv 12, 45 Output), `Infinity` (Curse Lv 14, 50 Output), nodo avanzado de técnica (Curse Lv 18, 70 Output, 5 CP), `Reverse Cursed Technique` (cura y regenera extremidades), `Acquired Taste` (elimina *Unpleasant Taste* en Curse Manipulation).
     - Rama exclusiva de **Heavenly Restriction**: `Predator's Stride`, `Tool Master` (+20% daño Cursed Tools reportado), `Nothing To Read`, `Thick Hide`, `Flesh Mends`, `Barrier Breaker` (**Curse Lv 18, 5 CP** confirmado: inmunidad a sure-hits de dominio y daño 2x a barreras), `Sorcerer Killer` (**Curse Lv 37** confirmado; +15% daño físico vs hechiceros reportado).
  2. **Strength / Martial Arts:** `Rush`, `Hook Shot`, `Upkick`, `Triple Kick` (≤3 CP), `Axe Kick`, `Bullet Barrage` (≤3 CP), `Divergent Fist`, `Flurry`, `Drop Kick`, `High Kick Rush` (≤3 CP).
  3. **Defense / Guard Styles & Flow:** `Clean Read`, `Iron Guard`, `Counter Kick`, `Perfect Read`, `Kip-Up`, `Ghost Step`, `Unbroken`, pasivas de Flow (ej. ventana de parry +40% reportada) y **Keystones a Curse Level 30**.
- **Pendiente de confirmar (Skill Tree):** Costes exactos en Curse Points, nivel exacto y cifras porcentuales de los nodos de Martial Arts, Defense/Guard Styles, RCT y de varios nodos de HR (`Predator's Stride`, `Nothing To Read`, `Thick Hide`, `Flesh Mends`, coste CP de `Tool Master` y `Sorcerer Killer`). Todos aparecen marcados como `Pendiente de confirmar` en el árbol interactivo sin inventar bonos falsos.

### 5.2 Sistema real de Binding Vows (Shrine → Vows)
- **Funcionamiento confirmado:** Pantalla de dos columnas: **`GIVE UP`** (sacrificios que generan **Links**) y **`ASK FOR`** (recompensas que gastan **Links**). Límite de **12 Links por voto**; no existe límite total publicado de votos creados (se asignan a ranuras rápidas con `Hold X + número`). Romper una condición activa **Vow Breaker** (gran pérdida inmediata de HP).
- **6 categorías de Sacrificio (`Give Up`) confirmadas:**
  - *My Body:* Ambos brazos (`+12 Links`), ambas piernas (`+10 Links`), pierna izquierda rota (`+5 Links`), brazo izquierdo roto (`+4 Links`), sangrado 1% HP/s (`+2 Links`), -10% HP máx (`+1 Link`), -20% HP máx (Links pendientes), reducir DR o Strength (Links pendientes).
  - *What I Won't Use:* Renunciar a armas sin usar (`~+10 Links`), renunciar a movimientos sin usar (Links pendientes).
  - *My Cursed Energy:* -10% o -33% CE, drenaje 1% CE/s, mitad de barra Reversal (Links pendientes).
  - *Paid at Once:* 1 vida de Perma Death (`+12 Links`), 20% HP al activar.
  - *Oaths I Keep:* Decir "Phase" (`+2 Links`), cántico de 3 palabras (`~+6 Links`), juramentos de combate.
  - *Only When:* "Solo sobre 25% HP" (se desactiva sin romperse bajo 25% HP).
- **Recompensas (`Ask For`) y topes confirmados:** Daño CT (**+75% total máx**, +60% por voto), Reducción de Daño (**+40% total máx**), Energía Maldita (`+45% CE` = **5 Links** confirmado), Frecuencia Black Flash (**hasta 2x**, máx en 2 votos), Daño Físico (tope exacto pendiente), Curación RCT (probado hasta +150%), más movimientos exclusivos de Vow (`200% Hollow Purple`, `World-Cutting Slash`, `Pure Love`, `Black Flash Chain`).
- **Pendiente de confirmar (Vows):** Tabla completa de coste en Links de cada recompensa `Ask For` (solo `+45% CE = 5 Links` está publicado textualmente) y tope exacto de Daño Físico por Vows.

### 5.3 Referencias visuales verificadas en capturas reales in-game (dic. 2026)
Capturas revisadas de BloxWaypoint y Calamities.wiki (`gameplay-skill-tree.webp`, `gameplay-inventory.webp`, `calamity-roblox-character-creation.webp`, `gameplay-combat.webp`):
- **Paleta real del cliente:** Fondo negro/obsidiana mate (`#070709` / `#0d0d11`) con leve niebla ahumada, bordes finos de `1px` en blanco hueso/plata (`rgba(226, 222, 212, 0.28)` y `#ece9e2` en selección), esquinas rectas (`0–2px`), texto blanco hueso (`#f2efe8`) y gris ceniza (`#9a968e`), **oro antiguo (`#d4af5a`)** para `POINTS LEFT OF 20` / Curse Points / Special Grade, y **verde oliva apagado (`#4f7d52`)** exclusivamente para botones de confirmación (`Learn X CP`, `Equip`, `Next`). No utiliza estilo neón/cyberpunk.
- **Skill Tree real (`gameplay-skill-tree.webp`):** Pestañas superiores centradas `Skill Tree | Statistics | Vows | Travel`, contador de Curse Points arriba a la derecha, nodos principales **octogonales** con borde blanco nítido y mini-nodos **romboidales (`◇`) de Extensiones** conectados con líneas blancas/discontinuas, botón inferior izquierdo `Respec all`, y panel inspector derecho con `WHAT IT DOES`, `WHAT IT NEEDS` (checkboxes `☑`), `EXTENSIONS` y botón verde oliva `Learn X CP`.
  - Confirmado en esta captura para **Heavenly Restriction**: `Predator's Stride` → `Tool Master` → `Nothing To Read` (rama izquierda); `Thick Hide` → `Flesh Mends` → `Barrier Breaker` (rama derecha; *Lv 18, Flesh Mends, 5 CP*, texto exacto: *"Inside a domain nothing lands on you, and every hit you land on the caster wears their barrier down twice as fast"*, extensiones: `Walk Out`, `Barrier Crash`, `Null Body`); convergiendo arriba en `Sorcerer Killer` (*Curse 37*).
- **Inventario real (`gameplay-inventory.webp`):** 3 columnas — Izquierda `Body — WHAT'S ON YOU` con slots de **borde discontinuo (`1px dashed`)** (3 accesorios + ropa + 2 armas), toggle `VANITY`, `STORED IN RIKA X/10`; Centro cuadrícula oscura con pestañas `ALL | WEAPONS | CLOTHES | ACCESSORIES` y saldo `¥`; Derecha inspector del ítem seleccionado.
- **Character Creator real (`calamity-roblox-character-creation.webp`):** Rail horizontal de pasos (`1 LIFE ... 9 CONFIRM`), contador superior derecho `POINTS: X LEFT OF 20` con barra de 20 segmentos discretos, tarjetas con borde fino blanco y `✓`, y panel derecho `Your build`.
- **Pendiente de confirmar (árboles por técnica):** Costes exactos en Curse Points y puertas exactas de nivel/Output para técnicas distintas de `Cleave` (Lv 12, 45 OUT), `Infinity`/`Teleport` (Lv 14, 50 OUT), `Barrier Breaker` (Lv 18, Flesh Mends, 5 CP) y `Sorcerer Killer` (Lv 37). Las 9 técnicas sin árbol detallado individual en Trello se generan dinámicamente desde sus `moves` verificados marcándose explícitamente como `Pendiente de confirmar`.

### 5.4 Verificación de las 2 capturas de constelación del Skill Tree (`data/skillTree.js`)
- **Visible y replicado directamente desde las capturas:**
  - Barra superior con `Skill Tree`, `Statistics`, `Vows`, `Travel`.
  - Silueta en modo constelación: anillo circular de **Keystones** alrededor de `START`, tronco `Strength` → `Martial Arts` (izquierda) y `Blade Arts` (abajo-izquierda), tronco `Defense` → `Guard Styles` (bucle inferior-derecho), tronco `Curse` → `Technique` (vertical norte).
  - Desde `Technique`: izquierda **`Flow`** → bucle hexagonal → **`Black Flash`** / **`Black Sparks`**; derecha **`Arts`** (`Veil`, `Reverse Cursed Technique`, `Falling Blossom Emotion`, `Hollow Wicker Basket`, `Domain Amplification`) y diagonal noreste **`New Shadow Style`** (`Simple Domain`, `New Shadow Style`, `Hazy Moon`, `Evening Moon Sword Drawing`).
  - Sub-árbol superior **`Ten Shadows`** acoplado a `Technique` con nodos cuadrados con icono y sub-nodos romboidales (`◇`) conectados con líneas rectas.
- **Marcado como `pendiente de confirmar` en `data/skillTree.js`:**
  - Nombres exactos de nodos individuales en **`Blade Arts`** (no legibles en la captura alejada).
  - Costes exactos en Curse Points y requisitos de nivel de la mayoría de sub-nodos romboidales (`◇`) y nodos del bucle `Flow → Black Flash`.
  - Posiciones exactas dentro del grafo de las 9 técnicas adicionales sin captura directa (`blood_manipulation`, `projection_sorcery`, `disaster_flames`, `boogie_woogie`, `cursed_energy_discharge`, `inverse`, `technique_extinguishment`, `curse_manipulation`, `copy_rika`).



