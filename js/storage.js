import { createDefaultBuild, createEmptyBuild, normalizeCurseLevel } from './calculator.js';

const STORAGE_KEY_SAVED = 'calamity_builder_saved_builds_v1';
const STORAGE_KEY_CURRENT = 'calamity_builder_current_build_v1';

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(b64) {
  const normalized = b64.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function sanitizeBuild(input) {
  const base = createEmptyBuild();
  if (!input || typeof input !== 'object') return createDefaultBuild();
  return {
    ...base,
    ...input,
    curseLevel: Object.prototype.hasOwnProperty.call(input, 'curseLevel')
      ? normalizeCurseLevel(input.curseLevel)
      : null,
    clanId: input.clanId || null,
    pathId: input.pathId || null,
    techniqueId: input.techniqueId || null,
    specialId: input.specialId || null,
    clothingId: input.clothingId || null,
    perks: Array.isArray(input.perks) ? [...new Set(input.perks)] : [],
    flaws: Array.isArray(input.flaws) ? [...new Set(input.flaws)] : [],
    weapons: Array.isArray(input.weapons) ? [input.weapons[0] || null, input.weapons[1] || null] : [null, null],
    accessories: Array.isArray(input.accessories)
      ? [input.accessories[0] || null, input.accessories[1] || null, input.accessories[2] || null]
      : [null, null, null],
    skillNodes: Array.isArray(input.skillNodes) ? [...new Set(input.skillNodes)] : [],
    skillDiamonds: Array.isArray(input.skillDiamonds) ? [...new Set(input.skillDiamonds)] : [],
    equippedVows: Array.isArray(input.equippedVows) ? [...new Set(input.equippedVows)] : [],
    activeStatuses: Array.isArray(input.activeStatuses) ? [...new Set(input.activeStatuses)] : [],
    allocatedStats: { ...base.allocatedStats, ...(input.allocatedStats || {}) },
    vows: { ...base.vows, ...(input.vows || {}) },
    toggles: { ...base.toggles, ...(input.toggles || {}) },
    formula: { ...base.formula, ...(input.formula || {}) }
  };
}

export function loadCurrentBuild() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CURRENT);
    if (!raw) return createDefaultBuild();
    return sanitizeBuild(JSON.parse(raw));
  } catch {
    return createDefaultBuild();
  }
}

export function saveCurrentBuild(build) {
  try {
    localStorage.setItem(STORAGE_KEY_CURRENT, JSON.stringify(build));
  } catch {
    // Ignorar errores de cuota/modo privado
  }
}

export function loadSavedBuilds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SAVED);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveNamedBuild(name, build) {
  const list = loadSavedBuilds();
  const cleanName = (name || build.name || 'Build sin nombre').trim().slice(0, 60);
  const entry = {
    id: `build_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: cleanName,
    updatedAt: new Date().toISOString(),
    build: sanitizeBuild({ ...build, name: cleanName })
  };
  const existingIdx = list.findIndex((item) => item.name.toLowerCase() === cleanName.toLowerCase());
  if (existingIdx >= 0) {
    entry.id = list[existingIdx].id;
    list[existingIdx] = entry;
  } else {
    list.unshift(entry);
  }
  localStorage.setItem(STORAGE_KEY_SAVED, JSON.stringify(list));
  return entry;
}

export function deleteSavedBuild(id) {
  const list = loadSavedBuilds().filter((item) => item.id !== id);
  localStorage.setItem(STORAGE_KEY_SAVED, JSON.stringify(list));
  return list;
}

export function exportBuildAsJSON(build) {
  const payload = {
    app: 'CALAMITY Build Maker (Roblox)',
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    build: sanitizeBuild(build)
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = (build.name || 'calamity-build').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  a.href = url;
  a.download = `${slug || 'calamity-build'}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function parseImportedJSON(text) {
  const parsed = JSON.parse(text);
  const rawBuild = parsed && parsed.build ? parsed.build : parsed;
  if (!rawBuild || typeof rawBuild !== 'object') {
    throw new Error('Formato JSON de build inválido.');
  }
  return sanitizeBuild(rawBuild);
}

export function encodeBuildToHash(build) {
  const json = JSON.stringify(sanitizeBuild(build));
  return `#build=${toBase64Url(json)}`;
}

export function decodeBuildFromHash(hash = window.location.hash) {
  if (!hash || !hash.startsWith('#build=')) return null;
  try {
    const encoded = hash.slice('#build='.length);
    if (!encoded) return null;
    const json = fromBase64Url(encoded);
    return sanitizeBuild(JSON.parse(json));
  } catch {
    return null;
  }
}
