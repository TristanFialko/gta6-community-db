let ALL = [];
let BASE_ITEMS = [];
let COMMUNITY_ITEMS = [];
let FILTERED = [];
let DISPLAY_ROWS = [];
let THREAD_TOTALS = new Map();
let THREAD_LABELS = new Map();
let THREAD_IMAGE_POOLS = new Map();
let CATALOG_IMG_TOTALS = { xeno_3d: 0, ingame: 0, unverified_ref: 0, preview: 0 };
let currentType = 'all';
let currentCat = 'all';
let currentThread = null;
let groupThreads = true;
let renderLimit = 90;
let currentModalIdx = -1;
let currentModalGallery = [];
let currentModalGalleryIdx = 0;
let isApplyingHash = false;
const ALL_IMG_SOURCES = ['xeno_3d', 'ingame', 'unverified_ref'];
const ALL_SRC_FILTERS = ['xeno_3d', 'ingame', 'unverified_ref', 'no_image'];
const VALID_TYPES = new Set(['all', 'hash', 'outfit', 'body', 'kerosene', 'preview', 'guides', 'saved']);
const VALID_GENDERS = new Set(['all', 'female', 'male']);
const VALID_SORTS = new Set(['best', 'threads', 'count', 'name', 'code']);
const VALID_VIEWS = new Set(['grid', 'list']);
const SAVED_STORAGE_KEY = 'gta6db.saved.v1';
const VIEW_STORAGE_KEY = 'gta6db.view.v1';
const COMMUNITY_STORAGE_KEY = 'gta6db.community.v1';
const MY_TOKENS_STORAGE_KEY = 'gta6db.my_tokens.v1';
const ADMIN_KEY_SESSION_KEY = 'gta6db.admin_key';
const SUPABASE_URL = 'https://bkdwknfmbnsmznvkkgqv.supabase.co';
const SUPABASE_KEY = 'sb_publishable_JUB6Pw73tkFHfz4r4AUv1w_Y7zDrNWs';
const enabledImgSources = new Set(ALL_IMG_SOURCES);
const savedKeys = new Set();
let viewMode = 'grid';

const STAR_SVG = '<svg class="star-icon" width="14" height="14" viewBox="204 -1854 2221 2122" fill="currentColor" stroke="none" aria-hidden="true"><path d="M630 250C671 282 723 271 785 226L1314 -163L1844 226C1906 271 1957 282 1999 250C2040 219 2049 168 2024 95L1815 -527L2349 -911C2411 -955 2436 -1001 2420 -1051C2404 -1099 2357 -1123 2280 -1122L1625 -1118L1426 -1743C1402 -1817 1366 -1854 1314 -1854C1263 -1854 1227 -1817 1203 -1743L1004 -1118L349 -1122C272 -1123 225 -1099 209 -1051C192 -1001 218 -955 280 -911L814 -527L605 95C580 168 589 219 630 250ZM774 52C772 50 773 49 774 43L973 -529C987 -568 979 -599 944 -623L446 -967C441 -970 440 -972 441 -975C442 -978 444 -978 450 -978L1055 -967C1096 -966 1122 -983 1135 -1024L1309 -1603C1310 -1609 1312 -1611 1314 -1611C1317 -1611 1319 -1609 1320 -1603L1494 -1024C1507 -983 1533 -966 1574 -967L2179 -978C2185 -978 2187 -978 2188 -975C2189 -972 2187 -970 2183 -967L1685 -623C1650 -599 1642 -568 1656 -529L1855 43C1856 49 1857 50 1855 52C1853 55 1850 53 1846 50L1365 -317C1333 -342 1296 -342 1264 -317L783 50C779 53 776 55 774 52Z"/></svg>';
const ARROW_RIGHT_SVG = '<svg class="ui-icon" width="13" height="13" viewBox="383 -1590 978 1736" fill="currentColor" stroke="none" aria-hidden="true"><path d="M1361 -722C1361 -747 1351 -770 1332 -788L540 -1564C522 -1581 500 -1590 474 -1590C423 -1590 383 -1551 383 -1499C383 -1474 393 -1451 409 -1434L1137 -722L409 -10C393 7 383 29 383 55C383 107 423 146 474 146C500 146 522 137 540 119L1332 -656C1351 -675 1361 -697 1361 -722Z"/></svg>';
const EXTERNAL_ARROW_SVG = '<svg class="ui-icon" width="13" height="13" viewBox="255 -1458 1478 1475" fill="currentColor" stroke="none" aria-hidden="true"><path d="M283 -11C320 25 371 27 409 -11L1424 -1025L1570 -1182L1551 -721V-352C1551 -304 1593 -261 1642 -261C1690 -261 1733 -301 1733 -356L1732 -1361C1732 -1419 1694 -1458 1635 -1458H629C573 -1458 535 -1416 535 -1368C535 -1320 578 -1279 625 -1279H973L1450 -1294L1297 -1152L283 -137C245 -99 246 -48 283 -11Z"/></svg>';

function getItemKey(it) {
  if (!it) return '';
  if (it.type === 'preview') {
    return `${it.type}|${it.img || it.displayTitle || it.name || ''}`;
  }
  return `${it.type}|${it.code || it.displayTitle || ''}`;
}

function supabaseHeaders(extra = {}) {
  return {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    ...extra,
  };
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function loadMyTokens() {
  try {
    const raw = localStorage.getItem(MY_TOKENS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
  } catch (_) {
    return {};
  }
}

function saveMyToken(remoteId, token) {
  if (!remoteId || !token) return;
  try {
    const tokens = loadMyTokens();
    tokens[remoteId] = token;
    localStorage.setItem(MY_TOKENS_STORAGE_KEY, JSON.stringify(tokens));
  } catch (_) {}
}

function removeMyToken(remoteId) {
  if (!remoteId) return;
  try {
    const tokens = loadMyTokens();
    if (remoteId in tokens) {
      delete tokens[remoteId];
      localStorage.setItem(MY_TOKENS_STORAGE_KEY, JSON.stringify(tokens));
    }
  } catch (_) {}
}

function getAdminKey() {
  try {
    return (sessionStorage.getItem(ADMIN_KEY_SESSION_KEY) || '').trim();
  } catch (_) {
    return '';
  }
}

function updateAdminToggleUI() {
  const btn = $('adminToggleBtn');
  if (!btn) return;
  const active = Boolean(getAdminKey());
  btn.textContent = active ? 'Admin: ON' : 'Admin';
  btn.style.opacity = active ? '1' : '0.45';
  btn.style.color = active ? '#ff6b6b' : '';
  btn.title = active ? 'Admin mode active — click to lock' : 'Admin moderation (session only)';
}

function mapSupabaseSubmissionRow(row) {
  return {
    id: row.id,
    remoteId: row.id,
    type: row.type,
    code: row.code,
    name: row.name,
    category: row.category || '',
    gender: row.gender || '',
    context: row.context || '',
    img: row.img || '',
    img_status: row.img ? 'ingame' : '',
    status: 'named',
    source: 'Community Upload',
    isCommunity: true,
    count: 1,
    createdAt: row.created_at || new Date().toISOString(),
  };
}

async function fetchRemoteCommunityItems() {
  try {
    const url = `${SUPABASE_URL}/rest/v1/submissions?select=id,type,code,name,category,gender,context,img,created_at&order=created_at.desc`;
    const res = await fetch(url, { headers: supabaseHeaders() });
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows)) return null;
    return rows
      .filter((row) => row && row.id && row.type && row.code && row.name)
      .map(mapSupabaseSubmissionRow);
  } catch (_) {
    return null;
  }
}

function loadCommunityItems() {
  try {
    const raw = localStorage.getItem(COMMUNITY_STORAGE_KEY);
    if (!raw) { COMMUNITY_ITEMS = []; return; }
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) { COMMUNITY_ITEMS = []; return; }
    COMMUNITY_ITEMS = arr.filter((it) => it && it.type && it.code && (it.name || it.displayTitle)).map((it) => ({
      ...it,
      isCommunity: true,
      status: 'named',
      img_status: it.img ? 'ingame' : '',
      source: 'Community Upload',
      count: it.count || 1,
    }));
  } catch (_) {
    COMMUNITY_ITEMS = [];
  }
}

function persistCommunityItems() {
  try {
    localStorage.setItem(COMMUNITY_STORAGE_KEY, JSON.stringify(COMMUNITY_ITEMS));
    return true;
  } catch (err) {
    showToast('Storage full — try a smaller image or remove old uploads');
    return false;
  }
}

function rebuildAllItems() {
  const communityNormalized = COMMUNITY_ITEMS.map((it) => ({
    ...it,
    isCommunity: true,
    status: 'named',
    img_status: it.img ? 'ingame' : '',
    source: 'Community Upload',
    displayTitle: cleanDisplayTitle(it),
    threadKey: '',
    _hay: undefined,
    _codeNorm: undefined,
  }));
  ALL = [...communityNormalized, ...BASE_ITEMS];
  updateCommunityExportUI();
}

function updateCommunityExportUI() {
  const btn = $('subExportBtn');
  const lbl = $('subExportLabel');
  if (!btn || !lbl) return;
  const n = COMMUNITY_ITEMS.length;
  btn.disabled = n === 0;
  lbl.textContent = n > 0 ? `Export JSON (${n})` : 'Export JSON';
}

function exportCommunityJson() {
  if (!COMMUNITY_ITEMS.length) {
    showToast('No community submissions to export yet');
    return;
  }
  const payload = {
    source: 'gta6-community-db-uploads',
    exportedAt: new Date().toISOString(),
    count: COMMUNITY_ITEMS.length,
    items: COMMUNITY_ITEMS.map((it) => ({
      type: it.type,
      code: it.code,
      name: it.name,
      category: it.category || '',
      context: it.context || '',
      img: it.img || '',
      img_status: it.img ? 'ingame' : '',
      status: 'named',
      source: 'Community Upload',
      createdAt: it.createdAt || new Date().toISOString(),
    })),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `gta6-db-community-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast(`Exported ${COMMUNITY_ITEMS.length} community upload${COMMUNITY_ITEMS.length === 1 ? '' : 's'}`);
}

async function deleteCommunityItem(it) {
  if (!it) return;
  const targetId = it.remoteId || it.id;

  if (it.remoteId) {
    const tokens = loadMyTokens();
    const myToken = tokens[it.remoteId];
    const adminKey = getAdminKey();

    if (!myToken && !adminKey) {
      showToast('Only the uploader or an admin can delete this submission');
      return;
    }

    const rpcName = myToken ? 'delete_own_submission' : 'admin_delete_submission';
    const body = myToken
      ? { p_id: it.remoteId, p_token: myToken }
      : { p_id: it.remoteId, p_admin_key: adminKey };

    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${rpcName}`, {
        method: 'POST',
        headers: supabaseHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        showToast('Delete failed — server rejected request');
        return;
      }
      const result = await res.json().catch(() => null);
      if (result === false) {
        showToast(myToken ? 'Delete failed — invalid uploader token' : 'Delete failed — invalid admin key');
        return;
      }
      if (myToken) removeMyToken(it.remoteId);
    } catch (_) {
      showToast('Delete failed — network error');
      return;
    }
  }

  const idx = COMMUNITY_ITEMS.findIndex((x) => (x.remoteId || x.id) === targetId);
  const removed = idx >= 0 ? COMMUNITY_ITEMS[idx] : it;
  const removedKey = getItemKey(removed);
  if (idx >= 0) {
    COMMUNITY_ITEMS.splice(idx, 1);
    if (!it.remoteId) persistCommunityItems();
  }
  if (removedKey && savedKeys.has(removedKey)) {
    savedKeys.delete(removedKey);
    persistSavedKeys();
  }
  rebuildAllItems();
  updateCountsFromData();
  renderCatbar();
  applyFilters('replace');
  if ($('detailModal')?.open) $('detailModal').close();
  showToast('Deleted community submission');
}

function loadSavedKeys() {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return;
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) {
      arr.forEach((k) => { if (typeof k === 'string' && k) savedKeys.add(k); });
    }
  } catch (_) {}
}

function persistSavedKeys() {
  try {
    localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify([...savedKeys]));
  } catch (_) {}
}

function loadViewMode() {
  try {
    const raw = localStorage.getItem(VIEW_STORAGE_KEY);
    if (raw && VALID_VIEWS.has(raw)) viewMode = raw;
  } catch (_) {}
}

function updateViewToggleUI() {
  const gridBtn = $('viewGridBtn');
  const listBtn = $('viewListBtn');
  if (gridBtn) {
    const active = viewMode === 'grid';
    gridBtn.classList.toggle('active', active);
    gridBtn.setAttribute('aria-pressed', String(active));
  }
  if (listBtn) {
    const active = viewMode === 'list';
    listBtn.classList.toggle('active', active);
    listBtn.setAttribute('aria-pressed', String(active));
  }
  const grid = $('grid');
  if (grid) grid.classList.toggle('grid--list', viewMode === 'list');
}

function setViewMode(mode, hashMode = 'replace') {
  if (!VALID_VIEWS.has(mode) || viewMode === mode) return;
  viewMode = mode;
  try { localStorage.setItem(VIEW_STORAGE_KEY, viewMode); } catch (_) {}
  updateViewToggleUI();
  syncHash(hashMode);
}

function updateSavedCount() {
  const count = ALL.length
    ? ALL.filter((it) => savedKeys.has(getItemKey(it))).length
    : savedKeys.size;
  const el = $('c-saved');
  if (el) el.textContent = count.toLocaleString();
  const savedTab = document.querySelector('.tab-saved');
  if (savedTab) savedTab.classList.toggle('has-saved', count > 0);
}

function syncModalSaveBtn(it) {
  const btn = $('mSave');
  if (!btn || !it) return;
  const isSaved = savedKeys.has(getItemKey(it));
  btn.classList.toggle('is-saved', isSaved);
  btn.setAttribute('aria-pressed', String(isSaved));
  btn.setAttribute('aria-label', isSaved ? 'Remove from saved' : 'Save item');
  btn.title = isSaved ? 'Remove from saved (S)' : 'Save (S)';
}

function toggleSavedByKey(key) {
  if (!key) return false;
  let nowSaved;
  if (savedKeys.has(key)) {
    savedKeys.delete(key);
    nowSaved = false;
    showToast('Removed from saved');
  } else {
    savedKeys.add(key);
    nowSaved = true;
    showToast('Saved to your list');
  }
  persistSavedKeys();
  updateSavedCount();

  // Sync all matching card save buttons in-place
  document.querySelectorAll('.save-btn[data-save-key]').forEach((btn) => {
    if (btn.dataset.saveKey === key) {
      btn.classList.toggle('is-saved', nowSaved);
      btn.setAttribute('aria-pressed', String(nowSaved));
      btn.setAttribute('aria-label', nowSaved ? 'Remove from saved' : 'Save item');
      btn.title = nowSaved ? 'Remove from saved' : 'Save to list';
    }
  });

  if (currentModalIdx >= 0 && FILTERED[currentModalIdx] && getItemKey(FILTERED[currentModalIdx]) === key) {
    syncModalSaveBtn(FILTERED[currentModalIdx]);
  }

  if (currentType === 'saved') {
    const openKey = currentModalIdx >= 0 && FILTERED[currentModalIdx] ? getItemKey(FILTERED[currentModalIdx]) : '';
    renderCatbar();
    applyFilters('replace');
    if (openKey && $('detailModal').open && !nowSaved) {
      $('detailModal').close();
    }
  }
  return nowSaved;
}

const $ = (id) => document.getElementById(id);

const TYPE_LABEL = {
  hash: 'Hash',
  outfit: 'Outfit',
  body: 'Body',
  kerosene: 'Kerosene',
  preview: 'Preview',
};

const HERO_META = {
  all: {
    eyebrow: 'Community Archive',
    title: 'All Codes.',
    subtitle: 'Verified 3D renders, outfits, body presets, and NPCs — ready to copy.',
  },
  hash: {
    eyebrow: 'Component Library',
    title: 'Hashes.',
    subtitle: 'Direct 0x asset hashes across hair, tops, bottoms, tattoos, shoes, and gear.',
  },
  outfit: {
    eyebrow: 'Wardrobe Collection',
    title: 'Outfits.',
    subtitle: 'Complete SG2 look codes shared by the community for Lucia and Jason.',
  },
  body: {
    eyebrow: 'Proportion Presets',
    title: 'Bodies.',
    subtitle: 'Ready-to-import SGBODY slider codes curated from Discord threads.',
  },
  kerosene: {
    eyebrow: 'Character Directory',
    title: 'NPCs.',
    subtitle: 'NPC head, face, and character swap codes for Save Garage and Xeno.',
  },
  preview: {
    eyebrow: 'Visual Reference',
    title: 'Previews.',
    subtitle: 'In-game screenshots and visual references without attached codes.',
  },
  guides: {
    eyebrow: 'Knowledge Bank',
    title: 'Guides.',
    subtitle: 'Verified tips, bug fixes, mandatory settings, and save-editing workarounds.',
  },
  saved: {
    eyebrow: 'Personal Loadout',
    title: 'Saved.',
    subtitle: 'Your bookmarked codes, outfits, and NPCs — stored locally in this browser.',
  },
};

function updateHeroHeader() {
  const eyebrowEl = $('heroEyebrow');
  const titleEl = $('heroTitle');
  const subtitleEl = $('heroSubtitle');
  const localNavTitle = $('localNavTitle');
  if (!eyebrowEl || !titleEl || !subtitleEl) return;
  if (currentThread !== null) {
    const tName = cleanThreadName(currentThread);
    eyebrowEl.textContent = 'Thread Collection';
    titleEl.textContent = tName;
    if (localNavTitle) localNavTitle.textContent = tName;
    const totalInThread = THREAD_TOTALS.get(currentThread) || FILTERED.length;
    subtitleEl.textContent = `${totalInThread.toLocaleString()} item${totalInThread === 1 ? '' : 's'} gathered from this Discord thread.`;
    return;
  }
  const meta = HERO_META[currentType] || HERO_META.all;
  eyebrowEl.textContent = meta.eyebrow;
  titleEl.textContent = meta.title;
  if (localNavTitle) localNavTitle.textContent = meta.title.replace(/\.$/, '');
  subtitleEl.textContent = meta.subtitle;
}

const GENERIC_SOURCES = new Set([
  'charlookshash',
  'save-garage-internal',
  'gta6-hash-db',
  'discord',
  'xeno',
  'xeno-cat',
  'outfit-discussion',
  'npc-looks-discussion',
  'pictures',
  'lounge',
  'lounge 2',
  'lounge 3',
]);

function normalizeThreadKey(src) {
  return String(src || '')
    .replace(/^\s*\[thread\]\s*/i, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0E}\u{FE0F}\u{200D}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .slice(0, 60)
    .trim();
}

function isThreadSource(src) {
  const s = String(src || '').trim().toLowerCase();
  if (!s || GENERIC_SOURCES.has(s)) return false;
  const norm = normalizeThreadKey(src);
  return Boolean(norm && !GENERIC_SOURCES.has(norm));
}

function getThreadKey(it) {
  if (!it) return '';
  if (it.threadKey !== undefined) return it.threadKey;
  return isThreadSource(it.source) ? normalizeThreadKey(it.source) : '';
}

function cleanThreadName(src) {
  const raw = String(src || '')
    .replace(/^\s*\[thread\]\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  const key = normalizeThreadKey(src);
  if (key && THREAD_LABELS.has(key)) return THREAD_LABELS.get(key);
  return raw;
}

function pickCanonicalThreadLabel(current, candidate) {
  const c = String(candidate || '').replace(/^\s*\[thread\]\s*/i, '').replace(/\s+/g, ' ').trim();
  if (!current) return c;
  if (!c) return current;
  // Prefer cleaner/longer representative label (e.g. non-truncated, mixed-case over ALL CAPS)
  if (c.length > current.length) return c;
  if (c.length === current.length) {
    const curAllUpper = current === current.toUpperCase() && /[A-Z]/.test(current);
    const candAllUpper = c === c.toUpperCase() && /[A-Z]/.test(c);
    if (curAllUpper && !candAllUpper) return c;
  }
  return current;
}

const IMG_LABEL = {
  xeno_3d: '3D Render',
  ingame: 'In-Game',
  unverified_ref: 'Unverified Ref',
};

const IMG_NOTE = {
  unverified_ref: 'Unverified Discord reference/thumbnail — may be a request pic or YouTube/TikTok image.',
  xeno_3d: 'Real 3D game render from build.xenoking.com',
  ingame: 'In-game screenshot from Discord showcase',
};

const CAT_MENUS = {
  all: [
    ['all', 'All'], ['tattoos', 'Tattoos'], ['piercings', 'Piercings'], ['tops', 'Tops'],
    ['bottoms', 'Bottoms'], ['hair', 'Hair & Beards'], ['shoes', 'Shoes'],
    ['chains', 'Chains & Jewelry'], ['tactical', 'Tactical & Masks'],
    ['body', 'Body Sliders'], ['npc', 'NPC / Heads'], ['vehicles', 'Vehicles'],
  ],
  hash: [
    ['all', 'All Hashes'], ['tattoos', 'Tattoos'], ['piercings', 'Piercings'], ['tops', 'Tops'],
    ['bottoms', 'Bottoms'], ['hair', 'Hair & Beards'], ['shoes', 'Shoes'],
    ['chains', 'Chains & Jewelry'], ['tactical', 'Tactical & Masks'],
    ['npc', 'NPC / Heads'], ['vehicles', 'Vehicles'],
  ],
  outfit: [
    ['all', 'All Outfits'], ['o_lucia', 'Lucia'], ['o_jason', 'Jason'],
    ['o_tac', 'Tactical / Police'], ['o_reveal', 'Swim / Revealing'],
    ['o_street', 'Streetwear'], ['o_formal', 'Formal / Suits'],
    ['o_club', 'Club / Stripper'], ['o_cosplay', 'Character / Cosplay'],
  ],
  body: [
    ['all', 'All Bodies'], ['b_lucia', 'Lucia'], ['b_jason', 'Jason'],
    ['b_bbl', 'Thick / BBL'], ['b_slim', 'Slim / Hourglass'], ['b_muscle', 'Muscular / Lean'],
  ],
  kerosene: [
    ['all', 'All NPCs'], ['k_dancer', 'Stripclub / Delights'],
    ['k_female', 'Female'], ['k_male', 'Male'], ['k_story', 'Named / Story'],
  ],
  preview: [
    ['all', 'All Previews'], ['p_npc', 'NPC Previews'], ['p_hair', 'Hair Previews'],
  ],
  guides: [
    ['all', 'All Guides'], ['g_critical', 'Critical'], ['g_outfits', 'Outfits'],
    ['g_npc', 'NPC & Hair'], ['g_world', 'Vehicles & World'], ['g_bugs', 'Bugs & Quirks'],
  ],
  saved: [
    ['all', 'All Saved'], ['s_hash', 'Hashes'], ['s_outfit', 'Outfits'],
    ['s_body', 'Body Codes'], ['s_kerosene', 'Kerosene NPCs'], ['s_preview', 'Previews'],
  ],
};

const CAT_RULES = {
  tattoos: /\b(tattoos?|tats?|decals?|ink|sleeves?|viper|bones|octopussy|wreath)\b/i,
  piercings: /\b(piercings?|navel|nipples?|belly rings?|studs?)\b/i,
  hair: /\b(hairs?|braids?|locs?|dreads?|ponytails?|wigs?|beards?|moustaches?|brows?|lashes?|waves?|twists?|afros?|buzz|mullets?)\b/i,
  tops: /\b(tops?|bras?|bikinis?|crops?|shirts?|tees?|jackets?|hoodies?|vests?|corsets?|sweaters?|turtlenecks?|suits?|dresses?|jumpsuits?)\b/i,
  bottoms: /\b(jeans|pants|shorts|skirts?|leggings|joggers|tights|trousers|cargos?|thigh-highs?|bikini bottoms?|briefs|boxers)\b/i,
  shoes: /\b(shoes?|boots?|loafers?|heels?|slippers?|sneakers?|socks?|feet|foot|footwear)\b/i,
  chains: /\b(chains?|necklaces?|pendants?|bracelets?|jewelry|watches?|roxy|kodak|bae-luxe)\b/i,
  tactical: /\b(holsters?|swat|police|tactical|helmets?|masks?|goggles?|scuba|noose|armour|armor|badges?|belts?|gimp|vcpd)\b/i,
  body: /\b(body sliders?|sgbody|bbl|hourglass|thick|slim|muscles?|lean|jacked|chest|waist|hips?|calf|calves)\b/i,
  npc: /\b(npcs?|heads?|faces?|eyes?|teeth|skin|stripclubs?|dancers?|hostess|mandy|raymond|tyrone|terro)\b/i,
  vehicles: /\b(vehicles?|cars?|tyres?|tires?|windows?|bulletproof|tints?|taillights?|toros|suppressors?|weapons?|guns?)\b/i,
  // Outfits
  o_lucia: /\b(lucia|female|girl|woman)\b/i,
  o_jason: /\b(jason|male|guy|man)\b/i,
  o_tac: /\b(swat|police|cop|sheriff|noose|tactical|military|army|heist|holster|vest|security|vcpd)\b/i,
  o_reveal: /\b(bikini|lingerie|swim|nudist|thong|bra|sheer|fishnet|lace|skimpy|slutty|sexy|stripper|corset|thigh-high)\b/i,
  o_street: /\b(street|hoodie|cargo|jeans|chrome|jogger|sneaker|casual|yn|baggy|track|drip)\b/i,
  o_formal: /\b(suit|formal|dress|tux|blazer|office|modest|clean|classy|business|coat)\b/i,
  o_club: /\b(stripper|club|dancer|delights|nightlife|party|rave|goth|demon)\b/i,
  o_cosplay: /\b(tifa|batman|fursuit|cosplay|kodak|discharger|character|npc|mandy)\b/i,
  // Body
  b_lucia: /\b(lucia|female|girl|vicki|mandy|isabella|bbl|hourglass|mommy)\b/i,
  b_jason: /\b(jason|male|guy|yago|muscle|shredded|jacked|buff|athletic)\b/i,
  b_bbl: /\b(bbl|thick|thicker|juicy|curvy|booty|big ahh|hourglass)\b/i,
  b_slim: /\b(slim|skinny|petite|lean|model|hourglass)\b/i,
  b_muscle: /\b(muscle|muscular|shredded|jacked|buff|abs|athletic|lean)\b/i,
  // Kerosene
  k_dancer: /\b(stripclub|dancer|delights|nine1nine|hostess|stripper)\b/i,
  k_female: /(_f_|_f\b|female|woman|girl|mandy|dancer|hostess)/i,
  k_male: /(_m_|_m\b|male|man|guy|raymond|tyrone|san4san ldr)/i,
  k_story: /\b(cs_|mandy|raymond|tyrone|terro|hailey|camila|karina)\b/i,
};

const JUNK_TITLES = /^(its this|this one|this|which one|here|check it out|yes|no|same|bump|code|link|lol|bro|idk|wtf|\?|\.+)$/i;

const CAT_ICONS = {
  all: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1642 1841 1841\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M446 -804H902C1029 -804 1093 -867 1093 -999V-1447C1093 -1578 1029 -1642 902 -1642H446C319 -1642 255 -1578 255 -1447V-999C255 -867 319 -804 446 -804ZM1450 -804H1905C2032 -804 2096 -867 2096 -999V-1447C2096 -1578 2032 -1642 1905 -1642H1450C1322 -1642 1258 -1578 1258 -1447V-999C1258 -867 1322 -804 1450 -804ZM448 -945C413 -945 396 -963 396 -1000V-1447C396 -1483 413 -1501 448 -1501H899C934 -1501 952 -1483 952 -1447V-1000C952 -963 934 -945 899 -945ZM1452 -945C1416 -945 1399 -963 1399 -1000V-1447C1399 -1483 1416 -1501 1452 -1501H1903C1938 -1501 1955 -1483 1955 -1447V-1000C1955 -963 1938 -945 1903 -945ZM446 199H902C1029 199 1093 136 1093 4V-443C1093 -575 1029 -638 902 -638H446C319 -638 255 -575 255 -443V4C255 136 319 199 446 199ZM1450 199H1905C2032 199 2096 136 2096 4V-443C2096 -575 2032 -638 1905 -638H1450C1322 -638 1258 -575 1258 -443V4C1258 136 1322 199 1450 199ZM448 58C413 58 396 40 396 5V-443C396 -479 413 -497 448 -497H899C934 -497 952 -479 952 -443V5C952 40 934 58 899 58ZM1452 58C1416 58 1399 40 1399 5V-443C1399 -479 1416 -497 1452 -497H1903C1938 -497 1955 -479 1955 -443V5C1955 40 1938 58 1903 58Z\"/></svg>",
  tattoos: "<svg width=\"26\" height=\"26\" viewBox=\"230 -1734 2202 2045\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M261 71C447 322 837 390 1079 210C1215 109 1281 -30 1266 -171C1362 -188 1447 -241 1540 -335C1861 -655 2351 -1372 2394 -1432C2520 -1607 2304 -1821 2128 -1698C2069 -1656 1351 -1167 1031 -844C938 -750 884 -665 866 -569C794 -572 721 -549 656 -500C500 -383 555 -215 468 -150C392 -93 321 -125 266 -83C226 -51 213 7 261 71ZM2205 -1556C2239 -1581 2277 -1545 2251 -1508C2228 -1474 1829 -892 1522 -550C1476 -672 1368 -781 1247 -827C1592 -1133 2166 -1528 2205 -1556ZM1177 -386C1131 -448 1078 -495 1022 -525C1030 -588 1065 -650 1133 -719C1252 -705 1400 -557 1415 -437C1340 -365 1281 -334 1216 -326C1205 -346 1192 -366 1177 -386ZM465 55C452 41 453 27 462 18C476 5 532 1 575 -42C672 -138 639 -279 751 -366C844 -440 973 -413 1060 -301C1158 -174 1124 -19 989 85C838 204 605 203 465 55Z\"/></svg>",
  piercings: "<svg width=\"26\" height=\"26\" viewBox=\"205 -1856 2268 2268\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M317 -501 1118 300C1266 448 1412 449 1559 303L2364 -503C2510 -649 2509 -796 2361 -944L1561 -1744C1413 -1892 1267 -1894 1120 -1747L314 -942C167 -795 169 -649 317 -501ZM433 -612C361 -684 360 -759 434 -833L1228 -1627C1302 -1701 1377 -1700 1449 -1628L2245 -832C2316 -761 2318 -685 2244 -611L1450 183C1376 257 1299 255 1229 185Z\"/></svg>",
  tops: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1815 2644 2190\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M1069 375H2085C2257 375 2365 268 2368 97L2381 -879L2620 -824C2716 -802 2778 -842 2803 -941L2891 -1296C2916 -1394 2878 -1462 2786 -1501L2090 -1798C2038 -1821 2003 -1819 1960 -1799C1830 -1737 1724 -1705 1577 -1705C1429 -1705 1324 -1737 1193 -1799C1151 -1819 1115 -1821 1063 -1798L368 -1501C275 -1462 238 -1394 262 -1296L351 -941C375 -842 437 -802 534 -824L773 -879L786 97C788 268 896 375 1069 375ZM1071 221C990 221 941 171 940 89L926 -1026C926 -1050 907 -1067 880 -1061L530 -983C511 -979 498 -987 494 -1003L415 -1318C409 -1343 416 -1352 436 -1360L1092 -1641C1143 -1418 1347 -1260 1577 -1260C1806 -1260 2010 -1418 2062 -1641L2718 -1360C2737 -1352 2745 -1343 2739 -1318L2659 -1003C2655 -987 2643 -979 2624 -983L2274 -1061C2246 -1067 2228 -1050 2228 -1026L2214 89C2213 171 2164 221 2083 221ZM1577 -1560C1692 -1560 1792 -1579 1890 -1617C1834 -1496 1712 -1414 1577 -1414C1441 -1414 1320 -1496 1264 -1617C1362 -1579 1462 -1560 1577 -1560Z\"/></svg>",
  bottoms: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1884 1415 2284\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M962 -1444C1084 -1444 1182 -1542 1182 -1664C1182 -1786 1084 -1884 962 -1884C840 -1884 742 -1786 742 -1664C742 -1542 840 -1444 962 -1444ZM1200 332C1264 464 1458 383 1388 241L1174 -193C1158 -226 1134 -261 1115 -289L978 -483L988 -511C1026 -619 1038 -685 1046 -793L1067 -1096C1078 -1240 993 -1350 845 -1350C734 -1350 659 -1294 557 -1194L397 -1036C344 -984 327 -942 322 -874L303 -626C298 -564 333 -519 391 -517C449 -513 484 -547 491 -614L514 -886L591 -956C619 -981 656 -964 654 -936L636 -705C627 -589 655 -534 735 -434L947 -167C969 -140 971 -129 980 -113ZM1565 -939H1322L1164 -1115L1148 -860L1213 -796C1247 -761 1277 -751 1339 -751H1565C1628 -751 1670 -787 1670 -846C1670 -902 1627 -939 1565 -939ZM432 363 747 -12C778 -48 782 -58 795 -96L820 -173L651 -385L598 -142L287 227C186 345 349 461 432 363Z\"/></svg>",
  hair: "<svg width=\"26\" height=\"26\" viewBox=\"230 -1825 2296 2296\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M340 -478C195 -333 193 -147 337 -3L787 448C818 479 871 479 902 448C933 416 933 365 902 334L656 89L759 -14L1013 241C1039 267 1082 267 1108 241C1134 215 1135 171 1109 145L854 -109L957 -212L1211 43C1238 69 1281 69 1306 43C1332 16 1333 -27 1307 -53L1052 -307L1155 -410L1409 -155C1435 -129 1478 -129 1504 -155C1530 -182 1531 -225 1505 -251L1250 -505L1353 -608L1607 -354C1634 -327 1677 -327 1702 -354C1728 -380 1729 -423 1703 -449L1448 -703L1550 -805L1804 -551C1831 -525 1874 -525 1899 -550C1926 -577 1927 -620 1900 -646L1646 -901L1748 -1003L2002 -750C2029 -723 2072 -723 2097 -749C2123 -775 2124 -818 2098 -844L1844 -1099L1946 -1201L2200 -948C2227 -920 2270 -920 2295 -947C2322 -973 2323 -1016 2296 -1043L2042 -1297L2145 -1400L2390 -1155C2421 -1124 2471 -1123 2502 -1154C2534 -1185 2534 -1236 2502 -1268L2052 -1718C1908 -1862 1722 -1861 1577 -1715ZM468 -100C380 -188 378 -290 465 -376L1679 -1590C1765 -1676 1869 -1676 1955 -1589L2031 -1513L543 -25Z\"/></svg>",
  shoes: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1582 3521 1760\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M650 -201H743C762 95 953 178 1137 178H2727C3049 178 3234 129 3485 -10C3684 -121 3776 -258 3776 -416C3776 -644 3616 -800 3382 -800C3357 -800 3325 -798 3289 -795C3289 -1023 3130 -1179 2896 -1179C2787 -1179 2542 -1140 2450 -1140C2358 -1140 2338 -1144 2243 -1198L1707 -1512C1516 -1623 1339 -1608 1193 -1418C1078 -1271 960 -1208 838 -1208C730 -1208 656 -1225 576 -1262C422 -1329 255 -1260 255 -1077V-629C255 -293 457 -201 650 -201ZM585 -572C495 -572 445 -582 416 -609C416 -615 416 -622 416 -629V-1078C416 -1125 456 -1140 493 -1122C591 -1079 697 -1047 838 -1047C1007 -1047 1180 -1139 1320 -1320C1419 -1447 1485 -1453 1625 -1372L1923 -1199C1835 -1187 1754 -1135 1679 -1039C1564 -892 1446 -829 1324 -829C1216 -829 1143 -846 1062 -883C909 -950 742 -881 742 -698V-572ZM904 -228C903 -235 903 -242 903 -250V-699C903 -746 943 -761 980 -743C1078 -700 1183 -668 1324 -668C1494 -668 1667 -760 1807 -941C1906 -1068 1972 -1074 2112 -993L2157 -966L2024 -783C2005 -759 2008 -723 2031 -705C2055 -686 2092 -688 2110 -712L2254 -910L2376 -840L2252 -671C2232 -644 2236 -612 2259 -594C2287 -572 2319 -573 2339 -601L2472 -784L2593 -714L2480 -559C2460 -533 2463 -500 2486 -482C2512 -460 2545 -463 2565 -489L2689 -659C2785 -608 2839 -600 2936 -600C3039 -600 3285 -639 3381 -639C3462 -639 3547 -614 3547 -541C3547 -500 3505 -445 3396 -387L3217 -295C3078 -221 2970 -193 2727 -193H1071C983 -193 933 -203 904 -228ZM2730 -819 2457 -979C2564 -980 2801 -1018 2895 -1018C3050 -1018 3127 -943 3127 -795C3127 -789 3127 -783 3126 -777C3050 -768 2978 -761 2936 -761C2845 -761 2824 -765 2730 -819ZM585 -460H742V-362H649C542 -362 467 -387 435 -486C477 -467 522 -460 585 -460ZM921 -107C964 -88 1008 -81 1071 -81H2727C2980 -81 3112 -115 3271 -198L3449 -288C3555 -344 3593 -385 3607 -454C3610 -437 3612 -418 3611 -399C3606 -301 3544 -226 3408 -150C3179 -23 3027 17 2727 17H1136C1029 17 954 -8 921 -107Z\"/></svg>",
  chains: "<svg width=\"26\" height=\"26\" viewBox=\"230 -1793 2121 2126\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M1278 -318 1411 -453C1279 -463 1193 -503 1128 -568C953 -743 954 -991 1127 -1164L1453 -1490C1628 -1664 1874 -1665 2049 -1490C2224 -1315 2222 -1068 2049 -895L1853 -699C1881 -635 1887 -561 1877 -496L2171 -789C2410 -1029 2412 -1368 2170 -1611C1927 -1854 1587 -1852 1347 -1612L1006 -1270C766 -1030 764 -690 1007 -448C1070 -385 1150 -340 1278 -318ZM1303 -1142 1170 -1007C1302 -996 1388 -957 1453 -892C1628 -717 1627 -469 1454 -296L1127 30C953 204 707 205 532 31C357 -145 358 -391 532 -565L728 -761C700 -824 693 -899 704 -964L410 -671C171 -431 169 -91 411 151C654 394 994 392 1233 153L1575 -190C1815 -430 1817 -770 1574 -1012C1511 -1075 1431 -1120 1303 -1142Z\"/></svg>",
  tactical: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1705 1662 2020\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M1086 315C1102 315 1128 309 1153 295C1722 -24 1917 -159 1917 -524V-1289C1917 -1394 1872 -1427 1787 -1463C1669 -1512 1288 -1649 1170 -1690C1143 -1699 1114 -1705 1086 -1705C1058 -1705 1029 -1697 1003 -1690C885 -1656 503 -1511 385 -1463C301 -1428 255 -1394 255 -1289V-524C255 -159 451 -25 1019 295C1045 309 1070 315 1086 315ZM1086 134C1070 134 1054 128 1024 110C562 -170 414 -252 414 -561V-1258C414 -1292 420 -1305 448 -1316C600 -1376 895 -1475 1046 -1535C1062 -1542 1075 -1544 1086 -1544C1097 -1544 1110 -1541 1126 -1535C1277 -1475 1570 -1369 1725 -1316C1752 -1306 1758 -1292 1758 -1258V-561C1758 -252 1610 -171 1148 110C1119 128 1102 134 1086 134Z\"/></svg>",
  body: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1620 848 2003\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M678 -1228C788 -1228 875 -1315 875 -1424C875 -1533 788 -1620 678 -1620C570 -1620 483 -1533 483 -1424C483 -1315 570 -1228 678 -1228ZM561 383C610 383 648 345 648 296V-343C648 -358 663 -373 678 -373C695 -373 709 -358 709 -343V296C709 345 748 383 797 383C845 383 885 345 885 296V-753C885 -770 898 -782 914 -782C930 -782 943 -770 943 -753V-407C943 -362 978 -326 1023 -326C1067 -326 1103 -362 1103 -407V-793C1103 -994 957 -1125 744 -1125H613C400 -1125 255 -994 255 -793V-407C255 -362 291 -326 335 -326C379 -326 414 -362 414 -407V-753C414 -770 427 -782 444 -782C460 -782 473 -770 473 -753V296C473 345 512 383 561 383Z\"/></svg>",
  npc: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1648 2785 1852\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M2167 -722C2405 -722 2599 -933 2599 -1191C2599 -1447 2406 -1648 2167 -1648C1929 -1648 1735 -1443 1735 -1189C1735 -932 1929 -722 2167 -722ZM1015 -713C1221 -713 1390 -898 1390 -1125C1390 -1347 1223 -1526 1015 -1526C809 -1526 640 -1344 640 -1123C640 -897 809 -713 1015 -713ZM2167 -873C2021 -873 1896 -1012 1896 -1189C1896 -1363 2018 -1497 2167 -1497C2316 -1497 2438 -1366 2438 -1191C2438 -1014 2314 -873 2167 -873ZM1015 -862C892 -862 789 -979 789 -1123C789 -1264 891 -1377 1015 -1377C1141 -1377 1242 -1266 1242 -1125C1242 -979 1138 -862 1015 -862ZM458 204H1243C1195 177 1159 117 1166 56H434C413 56 404 48 404 28C404 -220 687 -451 1014 -451C1139 -451 1253 -421 1350 -364C1381 -404 1418 -439 1463 -471C1334 -555 1179 -599 1014 -599C595 -599 255 -295 255 37C255 149 323 204 458 204ZM1538 204H2794C2961 204 3040 154 3040 44C3040 -218 2709 -597 2166 -597C1624 -597 1293 -218 1293 44C1293 154 1372 204 1538 204ZM1490 53C1464 53 1454 46 1454 25C1454 -140 1708 -446 2166 -446C2625 -446 2879 -140 2879 25C2879 46 2868 53 2842 53Z\"/></svg>",
  vehicles: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1651 2366 1855\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M439 204H556C631 204 689 146 689 72V-92C907 -80 1200 -71 1438 -71C1676 -71 1969 -80 2188 -92V72C2188 146 2245 204 2320 204H2438C2513 204 2570 146 2570 72V-181C2604 -217 2621 -266 2621 -328V-504C2621 -673 2587 -767 2495 -887L2410 -996C2374 -1176 2307 -1365 2273 -1439C2219 -1552 2116 -1619 1983 -1637C1916 -1646 1697 -1651 1438 -1651C1180 -1651 961 -1645 894 -1637C761 -1621 657 -1552 604 -1439C569 -1365 503 -1176 466 -996L382 -887C289 -767 255 -673 255 -504V-328C255 -266 273 -217 306 -181V72C306 146 364 204 439 204ZM1438 -202C1098 -202 662 -218 501 -238C416 -248 386 -292 386 -368V-504C386 -641 408 -705 486 -807L588 -941C615 -1086 680 -1288 723 -1380C755 -1449 818 -1492 909 -1503C973 -1511 1176 -1520 1438 -1520C1701 -1520 1907 -1511 1965 -1503C2059 -1491 2121 -1448 2154 -1380C2197 -1288 2262 -1086 2288 -941L2391 -807C2468 -705 2490 -641 2490 -504V-368C2490 -292 2460 -248 2375 -238C2215 -218 1778 -202 1438 -202ZM724 -1022C716 -987 731 -973 769 -975C929 -986 1119 -995 1438 -995C1758 -995 1948 -986 2108 -975C2145 -973 2160 -987 2152 -1022C2128 -1128 2082 -1266 2050 -1321C2024 -1366 1995 -1386 1943 -1393C1871 -1403 1707 -1410 1438 -1410C1170 -1410 1006 -1403 933 -1393C881 -1386 852 -1366 826 -1321C794 -1266 749 -1128 724 -1022ZM717 -341C808 -341 878 -411 878 -502C878 -594 808 -663 717 -663C626 -663 556 -594 556 -502C556 -411 626 -341 717 -341ZM2159 -341C2251 -341 2320 -411 2320 -502C2320 -594 2251 -663 2159 -663C2068 -663 1999 -594 1999 -502C1999 -411 2068 -341 2159 -341ZM1174 -381H1703C1771 -381 1818 -428 1818 -497C1818 -565 1771 -612 1703 -612H1174C1105 -612 1058 -565 1058 -497C1058 -428 1105 -381 1174 -381Z\"/></svg>",
  o_lucia: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1845 1200 2226\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M855 -1409C976 -1409 1073 -1506 1073 -1627C1073 -1748 976 -1845 855 -1845C735 -1845 638 -1748 638 -1627C638 -1506 735 -1409 855 -1409ZM724 381C779 381 822 338 822 284V-145C822 -163 837 -179 855 -179C873 -179 889 -163 889 -145V284C889 338 932 381 986 381C1040 381 1084 338 1084 284V-145H1219C1274 -145 1299 -192 1281 -246L1077 -866C1062 -913 1126 -932 1142 -883L1276 -478C1317 -352 1490 -403 1449 -529L1306 -960C1229 -1195 1115 -1294 878 -1294H833C596 -1294 481 -1195 404 -960L261 -529C220 -403 393 -352 434 -478L568 -883C584 -932 649 -913 633 -866L429 -246C412 -192 436 -145 491 -145H627V284C627 338 670 381 724 381Z\"/></svg>",
  o_jason: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1648 1747 1852\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M1129 -722C1367 -722 1561 -933 1561 -1191C1561 -1447 1368 -1648 1129 -1648C892 -1648 697 -1443 697 -1189C697 -932 891 -722 1129 -722ZM1129 -873C983 -873 858 -1012 858 -1189C858 -1363 981 -1497 1129 -1497C1278 -1497 1400 -1366 1400 -1191C1400 -1014 1276 -873 1129 -873ZM500 204H1757C1923 204 2002 154 2002 44C2002 -218 1671 -597 1129 -597C586 -597 255 -218 255 44C255 154 334 204 500 204ZM453 53C427 53 416 46 416 25C416 -140 670 -446 1129 -446C1587 -446 1841 -140 1841 25C1841 46 1831 53 1805 53Z\"/></svg>",
  o_tac: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1705 1662 2020\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M1086 315C1102 315 1128 309 1153 295C1722 -24 1917 -159 1917 -524V-1289C1917 -1394 1872 -1427 1787 -1463C1669 -1512 1288 -1649 1170 -1690C1143 -1699 1114 -1705 1086 -1705C1058 -1705 1029 -1697 1003 -1690C885 -1656 503 -1511 385 -1463C301 -1428 255 -1394 255 -1289V-524C255 -159 451 -25 1019 295C1045 309 1070 315 1086 315ZM1086 134C1070 134 1054 128 1024 110C562 -170 414 -252 414 -561V-1258C414 -1292 420 -1305 448 -1316C600 -1376 895 -1475 1046 -1535C1062 -1542 1075 -1544 1086 -1544C1097 -1544 1110 -1541 1126 -1535C1277 -1475 1570 -1369 1725 -1316C1752 -1306 1758 -1292 1758 -1258V-561C1758 -252 1610 -171 1148 110C1119 128 1102 134 1086 134Z\"/></svg>",
  o_reveal: "<svg width=\"26\" height=\"26\" viewBox=\"179 -1807 2163 2169\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M1261 -1418C1308 -1418 1347 -1457 1347 -1505V-1720C1347 -1768 1308 -1807 1261 -1807C1213 -1807 1174 -1768 1174 -1720V-1505C1174 -1457 1213 -1418 1261 -1418ZM1751 -1213C1785 -1180 1840 -1179 1874 -1213L2027 -1366C2060 -1399 2060 -1455 2027 -1489C1994 -1522 1938 -1522 1905 -1489L1751 -1335C1718 -1302 1718 -1246 1751 -1213ZM769 -1213C802 -1245 802 -1303 770 -1335L617 -1489C585 -1521 528 -1522 495 -1489C462 -1455 462 -1399 494 -1367L647 -1213C680 -1180 735 -1180 769 -1213ZM1261 -213C1542 -213 1770 -441 1770 -722C1770 -1003 1542 -1232 1261 -1232C980 -1232 751 -1003 751 -722C751 -441 980 -213 1261 -213ZM1261 -365C1063 -365 903 -524 903 -722C903 -920 1063 -1080 1261 -1080C1459 -1080 1618 -920 1618 -722C1618 -524 1459 -365 1261 -365ZM1954 -722C1954 -675 1994 -636 2041 -636H2256C2303 -636 2342 -675 2342 -722C2342 -769 2303 -809 2256 -809H2041C1994 -809 1954 -769 1954 -722ZM567 -722C567 -769 527 -809 480 -809H265C218 -809 179 -769 179 -722C179 -675 218 -636 265 -636H480C527 -636 567 -675 567 -722ZM770 -231C736 -263 680 -264 647 -231L494 -78C461 -45 461 10 493 44C526 76 583 78 616 45L769 -109C802 -142 802 -197 770 -231ZM1751 -231C1718 -197 1718 -142 1751 -109L1905 46C1938 79 1994 77 2027 45C2060 11 2060 -44 2027 -77L1873 -231C1840 -264 1785 -263 1751 -231ZM1261 -26C1213 -26 1174 13 1174 60V276C1174 323 1213 362 1261 362C1308 362 1347 323 1347 276V60C1347 13 1308 -26 1261 -26Z\"/></svg>",
  o_street: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1849 2889 2239\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M679 376C782 406 869 390 892 288L897 266C946 332 1030 371 1131 371H2268C2370 371 2453 332 2503 266L2508 288C2530 390 2618 406 2721 376L3020 291C3128 261 3164 172 3134 65L2734 -1364C2711 -1445 2658 -1505 2558 -1543L2307 -1639L2140 -1792C2103 -1826 2079 -1849 1998 -1849H1403C1322 -1849 1298 -1826 1261 -1792L1095 -1640L841 -1543C741 -1505 688 -1445 666 -1364L265 65C235 172 272 261 380 291ZM1919 -1237 1770 -1402C1751 -1423 1750 -1451 1772 -1473L1995 -1706C2011 -1724 2035 -1724 2052 -1708L2198 -1575C2215 -1560 2216 -1539 2202 -1521L1994 -1241C1973 -1214 1941 -1214 1919 -1237ZM1483 -1237C1462 -1214 1429 -1214 1409 -1241L1200 -1521C1188 -1538 1187 -1561 1204 -1575L1351 -1708C1368 -1723 1392 -1724 1408 -1706L1630 -1473C1652 -1451 1651 -1423 1632 -1402ZM1538 -1130 1628 -1228V214H1130C1043 214 986 155 988 71L1015 -691C1016 -716 1002 -734 981 -734C963 -734 948 -722 944 -699L876 -314L758 194C752 220 735 225 714 220L449 150C421 142 414 124 422 93L802 -1295C818 -1354 845 -1395 902 -1415L1083 -1479L1328 -1146C1384 -1072 1475 -1061 1538 -1130ZM2642 194 2523 -314 2455 -699C2451 -722 2436 -734 2419 -734C2398 -734 2383 -716 2384 -691L2411 71C2414 155 2356 214 2270 214H1773V-1228L1863 -1130C1926 -1061 2017 -1072 2073 -1146L2318 -1478L2498 -1415C2555 -1395 2581 -1354 2597 -1295L2977 93C2986 124 2979 142 2950 150L2685 220C2665 225 2648 220 2642 194ZM2154 -169C2186 -145 2229 -153 2253 -185C2275 -217 2269 -260 2236 -284L2041 -425C2010 -448 1965 -441 1943 -410C1920 -378 1926 -335 1959 -311ZM1246 -169 1442 -311C1474 -335 1481 -378 1458 -410C1435 -441 1390 -448 1359 -425L1164 -284C1132 -260 1125 -217 1148 -185C1171 -153 1214 -145 1246 -169Z\"/></svg>",
  o_formal: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1974 2729 2503\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M653 42C705 58 753 61 790 48L780 238C771 413 883 529 1058 529H2181C2355 529 2468 413 2459 238L2449 49C2486 61 2533 57 2583 42L2861 -39C2966 -69 3004 -158 2975 -260L2613 -1544C2591 -1623 2541 -1684 2443 -1721L2051 -1867C2012 -1946 1946 -1974 1846 -1974H1394C1293 -1974 1228 -1946 1189 -1867L796 -1721C698 -1684 648 -1623 625 -1544L264 -260C235 -157 273 -69 378 -38ZM1593 -742 1781 -1764C1791 -1817 1819 -1840 1860 -1840C1900 -1840 1924 -1816 1942 -1771L1997 -1626C2024 -1555 2034 -1513 1991 -1437ZM1509 -960 1248 -1437C1206 -1514 1215 -1555 1242 -1626L1298 -1771C1316 -1817 1339 -1840 1379 -1840C1420 -1840 1449 -1818 1459 -1764L1553 -1246ZM1056 375C970 375 914 316 917 232L944 -831C945 -857 930 -875 909 -875C892 -875 878 -862 874 -839L813 -486L732 -136C725 -110 710 -105 689 -110L447 -177C418 -185 411 -203 420 -233L759 -1477C776 -1537 803 -1576 855 -1595L1119 -1693L1099 -1642C1059 -1541 1061 -1489 1124 -1381L1440 -826V375ZM2116 -1381C2180 -1489 2182 -1537 2141 -1642L2121 -1693L2384 -1595C2436 -1576 2463 -1537 2479 -1477L2820 -234C2829 -204 2821 -185 2793 -177L2547 -110C2526 -105 2510 -110 2505 -136L2422 -502L2365 -839C2361 -862 2347 -875 2330 -875C2308 -875 2294 -857 2295 -831L2322 232C2324 316 2269 375 2182 375H1593V-504ZM1807 -234C1866 -234 1912 -280 1912 -339C1912 -397 1867 -444 1807 -444C1749 -444 1703 -398 1703 -339C1702 -280 1748 -234 1807 -234ZM1807 204C1866 204 1912 157 1912 98C1912 40 1867 -7 1807 -7C1749 -7 1703 39 1703 98C1702 157 1748 204 1807 204Z\"/></svg>",
  o_club: "<svg width=\"26\" height=\"26\" viewBox=\"204 -1954 1850 2281\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M1073 -1467C1086 -1467 1093 -1475 1095 -1487C1125 -1649 1122 -1657 1296 -1688C1308 -1691 1316 -1698 1316 -1711C1316 -1723 1308 -1731 1296 -1733C1122 -1764 1125 -1772 1095 -1934C1093 -1946 1086 -1954 1073 -1954C1060 -1954 1053 -1946 1051 -1934C1021 -1772 1024 -1764 850 -1733C837 -1731 830 -1723 830 -1711C830 -1698 837 -1691 850 -1688C1024 -1657 1021 -1649 1051 -1487C1053 -1475 1060 -1467 1073 -1467ZM589 -779C608 -779 621 -792 623 -810C659 -1077 668 -1077 944 -1130C961 -1133 974 -1145 974 -1164C974 -1182 961 -1195 944 -1197C668 -1236 658 -1245 623 -1516C621 -1535 608 -1548 589 -1548C571 -1548 558 -1535 555 -1515C523 -1248 508 -1249 234 -1197C217 -1194 204 -1182 204 -1164C204 -1144 217 -1133 238 -1130C510 -1086 523 -1079 555 -812C558 -792 571 -779 589 -779ZM1267 327C1293 327 1312 308 1317 281C1388 -266 1465 -350 2007 -410C2035 -413 2054 -433 2054 -460C2054 -486 2035 -506 2007 -509C1465 -569 1388 -653 1317 -1201C1312 -1228 1293 -1246 1267 -1246C1241 -1246 1222 -1228 1218 -1201C1147 -653 1069 -569 528 -509C499 -506 480 -486 480 -460C480 -433 499 -413 528 -410C1068 -339 1143 -266 1218 281C1222 308 1241 327 1267 327Z\"/></svg>",
  o_cosplay: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1876 3376 2248\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M1463 78C1628 33 1761 -39 1860 -135C1942 95 2136 258 2424 336C2916 467 3290 239 3428 -275L3616 -974C3666 -1163 3595 -1286 3402 -1338L2412 -1603C2220 -1654 2099 -1585 2047 -1394L1978 -1141L1840 -1653C1789 -1842 1666 -1911 1474 -1859L483 -1596C290 -1545 220 -1424 271 -1232L457 -532C594 -18 968 209 1463 78ZM1420 -81C1027 22 729 -161 618 -575L432 -1268C408 -1357 440 -1413 528 -1438L1514 -1702C1602 -1726 1660 -1692 1683 -1602L1868 -909C1979 -494 1813 -186 1420 -81ZM2465 177C2192 102 2026 -72 1993 -316C2062 -453 2085 -618 2059 -804L2204 -1345C2228 -1434 2284 -1467 2372 -1443L3358 -1180C3447 -1156 3478 -1099 3454 -1008L3268 -316C3158 99 2860 281 2465 177ZM1469 -1084C1541 -1103 1575 -1069 1606 -1076C1628 -1082 1637 -1110 1627 -1146C1605 -1235 1511 -1288 1423 -1262C1332 -1240 1277 -1147 1302 -1060C1313 -1023 1334 -1003 1356 -1009C1386 -1018 1398 -1065 1469 -1084ZM877 -923C949 -942 984 -909 1014 -916C1035 -921 1045 -949 1035 -985C1013 -1074 918 -1128 830 -1102C740 -1080 685 -986 710 -899C721 -862 743 -843 764 -848C794 -857 806 -904 877 -923ZM2392 -720C2466 -699 2542 -743 2563 -818C2583 -893 2539 -970 2463 -991C2390 -1011 2313 -966 2292 -891C2273 -816 2317 -740 2392 -720ZM2979 -563C3053 -544 3129 -588 3150 -663C3170 -738 3126 -814 3051 -834C2976 -855 2900 -810 2881 -736C2860 -661 2904 -584 2979 -563ZM1366 -286C1577 -344 1712 -504 1719 -702C1720 -753 1677 -772 1634 -739C1498 -643 1354 -605 1286 -586C1217 -568 1074 -528 906 -544C853 -551 824 -512 852 -471C958 -301 1154 -231 1366 -286ZM2558 -180C2669 -151 2758 -101 2862 -7C2901 30 2953 6 2950 -47C2944 -223 2813 -369 2621 -419C2429 -471 2243 -409 2149 -261C2121 -218 2154 -170 2207 -182C2340 -211 2448 -211 2558 -180Z\"/></svg>",
  b_lucia: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1845 1200 2226\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M855 -1409C976 -1409 1073 -1506 1073 -1627C1073 -1748 976 -1845 855 -1845C735 -1845 638 -1748 638 -1627C638 -1506 735 -1409 855 -1409ZM724 381C779 381 822 338 822 284V-145C822 -163 837 -179 855 -179C873 -179 889 -163 889 -145V284C889 338 932 381 986 381C1040 381 1084 338 1084 284V-145H1219C1274 -145 1299 -192 1281 -246L1077 -866C1062 -913 1126 -932 1142 -883L1276 -478C1317 -352 1490 -403 1449 -529L1306 -960C1229 -1195 1115 -1294 878 -1294H833C596 -1294 481 -1195 404 -960L261 -529C220 -403 393 -352 434 -478L568 -883C584 -932 649 -913 633 -866L429 -246C412 -192 436 -145 491 -145H627V284C627 338 670 381 724 381Z\"/></svg>",
  b_jason: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1648 1747 1852\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M1129 -722C1367 -722 1561 -933 1561 -1191C1561 -1447 1368 -1648 1129 -1648C892 -1648 697 -1443 697 -1189C697 -932 891 -722 1129 -722ZM1129 -873C983 -873 858 -1012 858 -1189C858 -1363 981 -1497 1129 -1497C1278 -1497 1400 -1366 1400 -1191C1400 -1014 1276 -873 1129 -873ZM500 204H1757C1923 204 2002 154 2002 44C2002 -218 1671 -597 1129 -597C586 -597 255 -218 255 44C255 154 334 204 500 204ZM453 53C427 53 416 46 416 25C416 -140 670 -446 1129 -446C1587 -446 1841 -140 1841 25C1841 46 1831 53 1805 53Z\"/></svg>",
  b_bbl: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1851 1344 2230\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M927 -1420C1047 -1420 1143 -1515 1143 -1635C1143 -1755 1047 -1851 927 -1851C807 -1851 711 -1755 711 -1635C711 -1515 807 -1420 927 -1420ZM927 -452C968 -452 984 -424 1007 -352C1041 -251 1142 168 1176 291C1193 353 1225 379 1272 379C1336 379 1375 321 1357 258C1350 231 1205 -375 1184 -500C1167 -610 1163 -832 1163 -937C1163 -953 1181 -959 1191 -945C1266 -840 1403 -644 1430 -612C1460 -578 1508 -572 1547 -594C1598 -621 1610 -676 1589 -714C1581 -729 1570 -744 1560 -759L1301 -1140C1219 -1261 1117 -1315 927 -1315C737 -1315 635 -1261 553 -1140L294 -759C284 -744 273 -729 265 -714C244 -676 255 -621 307 -594C346 -572 394 -578 423 -612C450 -644 588 -839 663 -945C672 -958 691 -953 691 -936C691 -831 686 -610 669 -500C649 -375 504 231 497 258C479 321 518 379 582 379C629 379 661 353 678 291C712 168 813 -251 847 -352C870 -424 886 -452 927 -452Z\"/></svg>",
  b_slim: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1620 848 2003\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M678 -1228C788 -1228 875 -1315 875 -1424C875 -1533 788 -1620 678 -1620C570 -1620 483 -1533 483 -1424C483 -1315 570 -1228 678 -1228ZM561 383C610 383 648 345 648 296V-343C648 -358 663 -373 678 -373C695 -373 709 -358 709 -343V296C709 345 748 383 797 383C845 383 885 345 885 296V-753C885 -770 898 -782 914 -782C930 -782 943 -770 943 -753V-407C943 -362 978 -326 1023 -326C1067 -326 1103 -362 1103 -407V-793C1103 -994 957 -1125 744 -1125H613C400 -1125 255 -994 255 -793V-407C255 -362 291 -326 335 -326C379 -326 414 -362 414 -407V-753C414 -770 427 -782 444 -782C460 -782 473 -770 473 -753V296C473 345 512 383 561 383Z\"/></svg>",
  b_muscle: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1935 2387 2420\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M1449 -1498C1569 -1498 1668 -1595 1668 -1718C1668 -1838 1569 -1935 1449 -1935C1328 -1935 1231 -1838 1231 -1718C1231 -1595 1328 -1498 1449 -1498ZM460 -262H518C558 -262 585 -290 585 -330V-543H747L734 -516C709 -466 730 -405 778 -381C828 -355 887 -376 912 -426L970 -543H1929L1986 -426C2011 -376 2071 -355 2121 -381C2169 -405 2190 -466 2165 -516L2152 -543H2312V-330C2312 -290 2339 -262 2379 -262H2438C2478 -262 2504 -290 2504 -330V-543H2587C2618 -543 2642 -567 2642 -598C2642 -629 2618 -654 2587 -654H2504V-867C2504 -907 2478 -934 2438 -934H2379C2339 -934 2312 -907 2312 -867V-654H2097L1798 -1259C1754 -1347 1672 -1399 1569 -1399H1330C1227 -1399 1145 -1347 1101 -1259L802 -654H585V-867C585 -907 558 -934 518 -934H460C420 -934 393 -907 393 -867V-654H311C279 -654 255 -629 255 -598C255 -567 279 -543 311 -543H393V-330C393 -290 420 -262 460 -262ZM1230 -750H1670V-989C1670 -1006 1697 -1014 1707 -993L1874 -654H1025L1193 -993C1203 -1014 1230 -1008 1230 -990ZM1044 483C1092 493 1147 468 1162 400L1256 -30L1449 -386L1643 -30L1737 400C1752 471 1812 495 1861 482C1908 469 1946 424 1931 356L1836 -87C1835 -96 1834 -102 1830 -111L1712 -446H1188L1068 -111C1065 -102 1064 -96 1062 -87L967 356C952 427 995 473 1044 483Z\"/></svg>",
  k_dancer: "<svg width=\"26\" height=\"26\" viewBox=\"204 -1954 1850 2281\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M1073 -1467C1086 -1467 1093 -1475 1095 -1487C1125 -1649 1122 -1657 1296 -1688C1308 -1691 1316 -1698 1316 -1711C1316 -1723 1308 -1731 1296 -1733C1122 -1764 1125 -1772 1095 -1934C1093 -1946 1086 -1954 1073 -1954C1060 -1954 1053 -1946 1051 -1934C1021 -1772 1024 -1764 850 -1733C837 -1731 830 -1723 830 -1711C830 -1698 837 -1691 850 -1688C1024 -1657 1021 -1649 1051 -1487C1053 -1475 1060 -1467 1073 -1467ZM589 -779C608 -779 621 -792 623 -810C659 -1077 668 -1077 944 -1130C961 -1133 974 -1145 974 -1164C974 -1182 961 -1195 944 -1197C668 -1236 658 -1245 623 -1516C621 -1535 608 -1548 589 -1548C571 -1548 558 -1535 555 -1515C523 -1248 508 -1249 234 -1197C217 -1194 204 -1182 204 -1164C204 -1144 217 -1133 238 -1130C510 -1086 523 -1079 555 -812C558 -792 571 -779 589 -779ZM1267 327C1293 327 1312 308 1317 281C1388 -266 1465 -350 2007 -410C2035 -413 2054 -433 2054 -460C2054 -486 2035 -506 2007 -509C1465 -569 1388 -653 1317 -1201C1312 -1228 1293 -1246 1267 -1246C1241 -1246 1222 -1228 1218 -1201C1147 -653 1069 -569 528 -509C499 -506 480 -486 480 -460C480 -433 499 -413 528 -410C1068 -339 1143 -266 1218 281C1222 308 1241 327 1267 327Z\"/></svg>",
  k_female: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1845 1200 2226\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M855 -1409C976 -1409 1073 -1506 1073 -1627C1073 -1748 976 -1845 855 -1845C735 -1845 638 -1748 638 -1627C638 -1506 735 -1409 855 -1409ZM724 381C779 381 822 338 822 284V-145C822 -163 837 -179 855 -179C873 -179 889 -163 889 -145V284C889 338 932 381 986 381C1040 381 1084 338 1084 284V-145H1219C1274 -145 1299 -192 1281 -246L1077 -866C1062 -913 1126 -932 1142 -883L1276 -478C1317 -352 1490 -403 1449 -529L1306 -960C1229 -1195 1115 -1294 878 -1294H833C596 -1294 481 -1195 404 -960L261 -529C220 -403 393 -352 434 -478L568 -883C584 -932 649 -913 633 -866L429 -246C412 -192 436 -145 491 -145H627V284C627 338 670 381 724 381Z\"/></svg>",
  k_male: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1648 1747 1852\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M1129 -722C1367 -722 1561 -933 1561 -1191C1561 -1447 1368 -1648 1129 -1648C892 -1648 697 -1443 697 -1189C697 -932 891 -722 1129 -722ZM1129 -873C983 -873 858 -1012 858 -1189C858 -1363 981 -1497 1129 -1497C1278 -1497 1400 -1366 1400 -1191C1400 -1014 1276 -873 1129 -873ZM500 204H1757C1923 204 2002 154 2002 44C2002 -218 1671 -597 1129 -597C586 -597 255 -218 255 44C255 154 334 204 500 204ZM453 53C427 53 416 46 416 25C416 -140 670 -446 1129 -446C1587 -446 1841 -140 1841 25C1841 46 1831 53 1805 53Z\"/></svg>",
  k_story: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1763 2565 1956\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M514 -830H519L713 -43C751 114 834 193 999 193H2076C2242 193 2324 114 2363 -43L2556 -830C2558 -830 2559 -830 2561 -830C2703 -830 2820 -946 2820 -1090C2820 -1232 2704 -1348 2561 -1348C2419 -1348 2303 -1231 2303 -1090C2303 -1058 2308 -1027 2319 -999L2072 -847C2036 -824 2016 -831 1996 -858L1678 -1287C1749 -1333 1796 -1414 1796 -1505C1796 -1646 1680 -1763 1538 -1763C1394 -1763 1279 -1647 1279 -1505C1279 -1413 1327 -1333 1399 -1287L1076 -854C1058 -828 1039 -823 1005 -844L756 -997C766 -1026 772 -1057 772 -1090C772 -1231 656 -1348 514 -1348C371 -1348 255 -1232 255 -1090C255 -946 372 -830 514 -830ZM1538 -1402C1482 -1402 1435 -1449 1435 -1505C1435 -1562 1482 -1607 1538 -1607C1593 -1607 1640 -1560 1640 -1505C1640 -1449 1595 -1402 1538 -1402ZM950 -701C1014 -662 1120 -660 1186 -749L1538 -1222L1891 -748C1955 -662 2060 -662 2118 -698L2411 -878H2412L2274 -314H801L664 -876ZM514 -986C458 -986 411 -1033 411 -1090C411 -1147 458 -1192 514 -1192C569 -1192 616 -1145 616 -1090C616 -1033 571 -986 514 -986ZM2561 -986C2504 -986 2459 -1033 2459 -1090C2459 -1145 2506 -1192 2561 -1192C2617 -1192 2664 -1147 2664 -1090C2664 -1033 2617 -986 2561 -986ZM998 42C923 42 880 9 863 -62L838 -163H2237L2213 -62C2196 9 2153 42 2078 42Z\"/></svg>",
  p_npc: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1648 2785 1852\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M2167 -722C2405 -722 2599 -933 2599 -1191C2599 -1447 2406 -1648 2167 -1648C1929 -1648 1735 -1443 1735 -1189C1735 -932 1929 -722 2167 -722ZM1015 -713C1221 -713 1390 -898 1390 -1125C1390 -1347 1223 -1526 1015 -1526C809 -1526 640 -1344 640 -1123C640 -897 809 -713 1015 -713ZM2167 -873C2021 -873 1896 -1012 1896 -1189C1896 -1363 2018 -1497 2167 -1497C2316 -1497 2438 -1366 2438 -1191C2438 -1014 2314 -873 2167 -873ZM1015 -862C892 -862 789 -979 789 -1123C789 -1264 891 -1377 1015 -1377C1141 -1377 1242 -1266 1242 -1125C1242 -979 1138 -862 1015 -862ZM458 204H1243C1195 177 1159 117 1166 56H434C413 56 404 48 404 28C404 -220 687 -451 1014 -451C1139 -451 1253 -421 1350 -364C1381 -404 1418 -439 1463 -471C1334 -555 1179 -599 1014 -599C595 -599 255 -295 255 37C255 149 323 204 458 204ZM1538 204H2794C2961 204 3040 154 3040 44C3040 -218 2709 -597 2166 -597C1624 -597 1293 -218 1293 44C1293 154 1372 204 1538 204ZM1490 53C1464 53 1454 46 1454 25C1454 -140 1708 -446 2166 -446C2625 -446 2879 -140 2879 25C2879 46 2868 53 2842 53Z\"/></svg>",
  p_hair: "<svg width=\"26\" height=\"26\" viewBox=\"230 -1825 2296 2296\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M340 -478C195 -333 193 -147 337 -3L787 448C818 479 871 479 902 448C933 416 933 365 902 334L656 89L759 -14L1013 241C1039 267 1082 267 1108 241C1134 215 1135 171 1109 145L854 -109L957 -212L1211 43C1238 69 1281 69 1306 43C1332 16 1333 -27 1307 -53L1052 -307L1155 -410L1409 -155C1435 -129 1478 -129 1504 -155C1530 -182 1531 -225 1505 -251L1250 -505L1353 -608L1607 -354C1634 -327 1677 -327 1702 -354C1728 -380 1729 -423 1703 -449L1448 -703L1550 -805L1804 -551C1831 -525 1874 -525 1899 -550C1926 -577 1927 -620 1900 -646L1646 -901L1748 -1003L2002 -750C2029 -723 2072 -723 2097 -749C2123 -775 2124 -818 2098 -844L1844 -1099L1946 -1201L2200 -948C2227 -920 2270 -920 2295 -947C2322 -973 2323 -1016 2296 -1043L2042 -1297L2145 -1400L2390 -1155C2421 -1124 2471 -1123 2502 -1154C2534 -1185 2534 -1236 2502 -1268L2052 -1718C1908 -1862 1722 -1861 1577 -1715ZM468 -100C380 -188 378 -290 465 -376L1679 -1590C1765 -1676 1869 -1676 1955 -1589L2031 -1513L543 -25Z\"/></svg>",
  g_critical: "<svg width=\"26\" height=\"26\" viewBox=\"204 -1677 2096 1900\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M477 223H2027C2197 223 2300 105 2300 -48C2300 -95 2286 -144 2261 -188L1485 -1540C1433 -1631 1344 -1677 1252 -1677C1160 -1677 1070 -1631 1019 -1540L243 -188C216 -143 204 -95 204 -48C204 105 307 223 477 223ZM478 66C408 66 366 12 366 -49C366 -68 370 -92 381 -113L1156 -1464C1177 -1501 1215 -1517 1252 -1517C1289 -1517 1326 -1501 1347 -1464L2122 -112C2133 -91 2138 -68 2138 -49C2138 12 2094 66 2025 66ZM1252 -451C1300 -451 1328 -479 1329 -531L1343 -1058C1344 -1109 1304 -1147 1251 -1147C1197 -1147 1159 -1110 1160 -1059L1173 -531C1174 -480 1202 -451 1252 -451ZM1252 -126C1310 -126 1360 -172 1360 -230C1360 -289 1311 -334 1252 -334C1193 -334 1144 -288 1144 -230C1144 -173 1194 -126 1252 -126Z\"/></svg>",
  g_outfits: "<svg width=\"26\" height=\"26\" viewBox=\"204 -1818 2509 2015\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M204 -9C204 99 278 197 412 197H2506C2640 197 2713 99 2713 -9C2713 -89 2671 -174 2585 -222L1536 -811V-885C1536 -975 1580 -1010 1658 -1073C1739 -1139 1868 -1231 1868 -1433C1868 -1664 1706 -1818 1464 -1818C1224 -1818 1064 -1649 1064 -1396C1064 -1348 1097 -1315 1140 -1315C1182 -1315 1215 -1348 1215 -1386C1215 -1554 1315 -1666 1464 -1666C1616 -1666 1718 -1573 1718 -1433C1718 -1308 1651 -1252 1583 -1197C1494 -1125 1381 -1062 1381 -885V-811L332 -222C246 -174 204 -89 204 -9ZM366 -18C366 -44 379 -67 413 -86L1459 -671L2505 -86C2539 -67 2552 -44 2552 -18C2552 13 2532 38 2489 38H428C386 38 366 13 366 -18Z\"/></svg>",
  g_npc: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1648 2785 1852\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M2167 -722C2405 -722 2599 -933 2599 -1191C2599 -1447 2406 -1648 2167 -1648C1929 -1648 1735 -1443 1735 -1189C1735 -932 1929 -722 2167 -722ZM1015 -713C1221 -713 1390 -898 1390 -1125C1390 -1347 1223 -1526 1015 -1526C809 -1526 640 -1344 640 -1123C640 -897 809 -713 1015 -713ZM2167 -873C2021 -873 1896 -1012 1896 -1189C1896 -1363 2018 -1497 2167 -1497C2316 -1497 2438 -1366 2438 -1191C2438 -1014 2314 -873 2167 -873ZM1015 -862C892 -862 789 -979 789 -1123C789 -1264 891 -1377 1015 -1377C1141 -1377 1242 -1266 1242 -1125C1242 -979 1138 -862 1015 -862ZM458 204H1243C1195 177 1159 117 1166 56H434C413 56 404 48 404 28C404 -220 687 -451 1014 -451C1139 -451 1253 -421 1350 -364C1381 -404 1418 -439 1463 -471C1334 -555 1179 -599 1014 -599C595 -599 255 -295 255 37C255 149 323 204 458 204ZM1538 204H2794C2961 204 3040 154 3040 44C3040 -218 2709 -597 2166 -597C1624 -597 1293 -218 1293 44C1293 154 1372 204 1538 204ZM1490 53C1464 53 1454 46 1454 25C1454 -140 1708 -446 2166 -446C2625 -446 2879 -140 2879 25C2879 46 2868 53 2842 53Z\"/></svg>",
  g_world: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1651 2366 1855\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M439 204H556C631 204 689 146 689 72V-92C907 -80 1200 -71 1438 -71C1676 -71 1969 -80 2188 -92V72C2188 146 2245 204 2320 204H2438C2513 204 2570 146 2570 72V-181C2604 -217 2621 -266 2621 -328V-504C2621 -673 2587 -767 2495 -887L2410 -996C2374 -1176 2307 -1365 2273 -1439C2219 -1552 2116 -1619 1983 -1637C1916 -1646 1697 -1651 1438 -1651C1180 -1651 961 -1645 894 -1637C761 -1621 657 -1552 604 -1439C569 -1365 503 -1176 466 -996L382 -887C289 -767 255 -673 255 -504V-328C255 -266 273 -217 306 -181V72C306 146 364 204 439 204ZM1438 -202C1098 -202 662 -218 501 -238C416 -248 386 -292 386 -368V-504C386 -641 408 -705 486 -807L588 -941C615 -1086 680 -1288 723 -1380C755 -1449 818 -1492 909 -1503C973 -1511 1176 -1520 1438 -1520C1701 -1520 1907 -1511 1965 -1503C2059 -1491 2121 -1448 2154 -1380C2197 -1288 2262 -1086 2288 -941L2391 -807C2468 -705 2490 -641 2490 -504V-368C2490 -292 2460 -248 2375 -238C2215 -218 1778 -202 1438 -202ZM724 -1022C716 -987 731 -973 769 -975C929 -986 1119 -995 1438 -995C1758 -995 1948 -986 2108 -975C2145 -973 2160 -987 2152 -1022C2128 -1128 2082 -1266 2050 -1321C2024 -1366 1995 -1386 1943 -1393C1871 -1403 1707 -1410 1438 -1410C1170 -1410 1006 -1403 933 -1393C881 -1386 852 -1366 826 -1321C794 -1266 749 -1128 724 -1022ZM717 -341C808 -341 878 -411 878 -502C878 -594 808 -663 717 -663C626 -663 556 -594 556 -502C556 -411 626 -341 717 -341ZM2159 -341C2251 -341 2320 -411 2320 -502C2320 -594 2251 -663 2159 -663C2068 -663 1999 -594 1999 -502C1999 -411 2068 -341 2159 -341ZM1174 -381H1703C1771 -381 1818 -428 1818 -497C1818 -565 1771 -612 1703 -612H1174C1105 -612 1058 -565 1058 -497C1058 -428 1105 -381 1174 -381Z\"/></svg>",
  g_bugs: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1885 2267 2349\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M1388 464C1676 464 1912 357 2066 171L2201 285C2238 316 2286 320 2317 283C2347 246 2336 198 2299 168L2152 44C2224 -87 2264 -244 2267 -421L2439 -420C2489 -420 2522 -451 2522 -497C2522 -542 2489 -573 2440 -573L2258 -574C2241 -706 2199 -837 2138 -954L2296 -1087C2332 -1117 2344 -1166 2314 -1202C2283 -1239 2235 -1235 2198 -1204L2056 -1084C2016 -1139 1971 -1189 1922 -1232C1921 -1396 1846 -1522 1719 -1597L1709 -1642C1701 -1678 1718 -1701 1761 -1716L1829 -1741C1925 -1769 1878 -1914 1779 -1880L1700 -1848C1606 -1814 1560 -1747 1566 -1657C1512 -1670 1452 -1676 1388 -1676C1325 -1676 1265 -1670 1211 -1657C1217 -1747 1171 -1814 1077 -1848L998 -1880C899 -1914 852 -1769 948 -1741L1016 -1716C1059 -1701 1076 -1678 1068 -1642L1057 -1597C930 -1521 856 -1396 855 -1231C806 -1188 761 -1138 721 -1084L579 -1204C542 -1235 494 -1239 463 -1202C433 -1166 444 -1117 481 -1087L639 -954C577 -837 536 -707 519 -574L337 -573C287 -573 255 -542 255 -497C255 -451 287 -420 338 -420L510 -421C513 -244 553 -87 625 44L477 168C441 198 430 246 460 283C491 320 538 316 576 285L711 171C865 357 1101 464 1388 464ZM1388 -994C1565 -994 1740 -1028 1854 -1079C1978 -950 2110 -723 2110 -439C2110 -13 1849 279 1450 306V-806C1450 -842 1420 -871 1384 -871C1348 -871 1319 -842 1319 -806V306C925 275 666 -15 666 -439C666 -722 797 -948 923 -1079C1037 -1028 1212 -994 1388 -994ZM1069 -644C1139 -644 1195 -702 1195 -771C1195 -840 1139 -897 1069 -897C1000 -897 944 -840 944 -771C944 -702 1000 -644 1069 -644ZM1708 -644C1777 -644 1833 -702 1833 -771C1833 -840 1777 -897 1708 -897C1638 -897 1582 -840 1582 -771C1582 -702 1638 -644 1708 -644ZM950 -248C1030 -248 1096 -314 1096 -395C1096 -476 1030 -542 950 -542C868 -542 802 -476 802 -395C802 -314 868 -248 950 -248ZM1827 -248C1908 -248 1975 -314 1975 -395C1975 -476 1908 -542 1827 -542C1747 -542 1680 -476 1680 -395C1680 -314 1747 -248 1827 -248ZM1069 94C1134 94 1186 42 1186 -22C1186 -87 1134 -139 1069 -139C1005 -139 953 -87 953 -22C953 42 1005 94 1069 94ZM1708 94C1772 94 1824 42 1824 -22C1824 -87 1772 -139 1708 -139C1643 -139 1591 -87 1591 -22C1591 42 1643 94 1708 94Z\"/></svg>",
  s_hash: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1753 1862 2065\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M255 -722C255 -664 288 -623 357 -612C481 -593 530 -530 530 -369V-88C530 184 654 312 924 312C940 312 957 309 969 305C1000 292 1017 267 1017 234C1017 195 1000 175 965 166C955 164 945 162 933 161C765 149 704 77 704 -108V-440C704 -609 615 -703 459 -718C456 -718 456 -722 459 -722C615 -737 704 -831 704 -1000V-1333C704 -1519 765 -1589 933 -1601C949 -1602 963 -1604 973 -1608C1002 -1618 1017 -1640 1017 -1675C1017 -1710 999 -1734 965 -1746C950 -1751 934 -1753 914 -1753C653 -1753 530 -1623 530 -1353V-1071C530 -912 481 -848 357 -829C288 -818 255 -779 255 -722ZM2117 -722C2117 -779 2083 -818 2014 -829C1891 -848 1841 -912 1841 -1071V-1353C1841 -1623 1718 -1753 1457 -1753C1437 -1753 1422 -1751 1407 -1746C1371 -1734 1354 -1710 1354 -1675C1354 -1640 1371 -1619 1399 -1608C1409 -1604 1422 -1602 1438 -1601C1605 -1593 1668 -1519 1668 -1333V-1000C1668 -830 1757 -722 1912 -722C1915 -722 1915 -718 1912 -718C1757 -718 1668 -610 1668 -440V-108C1668 77 1606 149 1438 161C1426 162 1417 164 1407 166C1372 173 1354 195 1354 234C1354 269 1373 295 1403 305C1415 309 1431 312 1447 312C1717 312 1841 184 1841 -88V-369C1841 -530 1891 -593 2014 -612C2083 -623 2117 -664 2117 -722Z\"/></svg>",
  s_outfit: "<svg width=\"26\" height=\"26\" viewBox=\"204 -1818 2509 2015\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M204 -9C204 99 278 197 412 197H2506C2640 197 2713 99 2713 -9C2713 -89 2671 -174 2585 -222L1536 -811V-885C1536 -975 1580 -1010 1658 -1073C1739 -1139 1868 -1231 1868 -1433C1868 -1664 1706 -1818 1464 -1818C1224 -1818 1064 -1649 1064 -1396C1064 -1348 1097 -1315 1140 -1315C1182 -1315 1215 -1348 1215 -1386C1215 -1554 1315 -1666 1464 -1666C1616 -1666 1718 -1573 1718 -1433C1718 -1308 1651 -1252 1583 -1197C1494 -1125 1381 -1062 1381 -885V-811L332 -222C246 -174 204 -89 204 -9ZM366 -18C366 -44 379 -67 413 -86L1459 -671L2505 -86C2539 -67 2552 -44 2552 -18C2552 13 2532 38 2489 38H428C386 38 366 13 366 -18Z\"/></svg>",
  s_body: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1620 848 2003\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M678 -1228C788 -1228 875 -1315 875 -1424C875 -1533 788 -1620 678 -1620C570 -1620 483 -1533 483 -1424C483 -1315 570 -1228 678 -1228ZM561 383C610 383 648 345 648 296V-343C648 -358 663 -373 678 -373C695 -373 709 -358 709 -343V296C709 345 748 383 797 383C845 383 885 345 885 296V-753C885 -770 898 -782 914 -782C930 -782 943 -770 943 -753V-407C943 -362 978 -326 1023 -326C1067 -326 1103 -362 1103 -407V-793C1103 -994 957 -1125 744 -1125H613C400 -1125 255 -994 255 -793V-407C255 -362 291 -326 335 -326C379 -326 414 -362 414 -407V-753C414 -770 427 -782 444 -782C460 -782 473 -770 473 -753V296C473 345 512 383 561 383Z\"/></svg>",
  s_kerosene: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1648 2785 1852\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M2167 -722C2405 -722 2599 -933 2599 -1191C2599 -1447 2406 -1648 2167 -1648C1929 -1648 1735 -1443 1735 -1189C1735 -932 1929 -722 2167 -722ZM1015 -713C1221 -713 1390 -898 1390 -1125C1390 -1347 1223 -1526 1015 -1526C809 -1526 640 -1344 640 -1123C640 -897 809 -713 1015 -713ZM2167 -873C2021 -873 1896 -1012 1896 -1189C1896 -1363 2018 -1497 2167 -1497C2316 -1497 2438 -1366 2438 -1191C2438 -1014 2314 -873 2167 -873ZM1015 -862C892 -862 789 -979 789 -1123C789 -1264 891 -1377 1015 -1377C1141 -1377 1242 -1266 1242 -1125C1242 -979 1138 -862 1015 -862ZM458 204H1243C1195 177 1159 117 1166 56H434C413 56 404 48 404 28C404 -220 687 -451 1014 -451C1139 -451 1253 -421 1350 -364C1381 -404 1418 -439 1463 -471C1334 -555 1179 -599 1014 -599C595 -599 255 -295 255 37C255 149 323 204 458 204ZM1538 204H2794C2961 204 3040 154 3040 44C3040 -218 2709 -597 2166 -597C1624 -597 1293 -218 1293 44C1293 154 1372 204 1538 204ZM1490 53C1464 53 1454 46 1454 25C1454 -140 1708 -446 2166 -446C2625 -446 2879 -140 2879 25C2879 46 2868 53 2842 53Z\"/></svg>",
  s_preview: "<svg width=\"26\" height=\"26\" viewBox=\"255 -1642 2358 1841\" fill=\"currentColor\" stroke=\"none\" aria-hidden=\"true\"><path d=\"M569 199H2299C2509 199 2613 96 2613 -110V-1332C2613 -1538 2509 -1642 2299 -1642H569C360 -1642 255 -1538 255 -1332V-110C255 96 360 199 569 199ZM1916 -722C1872 -763 1819 -784 1765 -784C1710 -784 1661 -765 1615 -724L1163 -320L978 -487C936 -525 890 -544 843 -544C798 -544 755 -526 714 -488L416 -219V-1323C416 -1427 471 -1481 571 -1481H2297C2396 -1481 2452 -1427 2452 -1323V-219ZM1000 -712C1129 -712 1235 -818 1235 -948C1235 -1077 1129 -1184 1000 -1184C870 -1184 764 -1077 764 -948C764 -818 870 -712 1000 -712Z\"/></svg>",
};

function renderCatbar() {
  const menu = CAT_MENUS[currentType] || CAT_MENUS.all;
  const isGuides = currentType === 'guides';
  const scoped = isGuides
    ? GUIDES
    : ALL.filter((it) => {
        if (currentType === 'saved') return savedKeys.has(getItemKey(it));
        return currentType === 'all' ? it.type !== 'preview' : it.type === currentType;
      });
  const catbar = $('catbar');
  catbar.innerHTML = menu.map(([id, label]) => {
    const cnt = id === 'all'
      ? scoped.length
      : isGuides
        ? scoped.filter((g) => g.cats.includes(id)).length
        : scoped.filter((it) => matchesCat(it, id)).length;
    const glyph = CAT_ICONS[id] || CAT_ICONS.all;
    const cntHtml = `<span class="cat-count">${cnt.toLocaleString()}</span>`;
    return `<button class="cat-chip${id === currentCat ? ' active' : ''}" data-cat="${id}">
      <span class="cat-glyph" aria-hidden="true">
        ${glyph}
      </span>
      <span class="cat-label">${label}</span>
      ${cntHtml}
    </button>`;
  }).join('');
  const activeChip = catbar.querySelector('.cat-chip.active');
  if (activeChip && typeof activeChip.scrollIntoView === 'function') {
    activeChip.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  }
}

function cleanContextText(it) {
  let ctx = String(it.context || '').trim();
  if (!ctx) return '';
  ctx = ctx
    .replace(/```[\s\S]*?```/g, '')
    .replace(/npc\.\d+=\S+/gi, '')
    .replace(/SG2-[A-Z0-9-]+/gi, '')
    .replace(/SGBODY\d+-[0-9a-fA-F.]+/gi, '')
    .replace(/\|\s*reply:.*$/i, '')
    .replace(/\*\*/g, '')
    .replace(/^\s*From thread:\s*/i, 'Thread: ')
    .replace(/\s+/g, ' ')
    .trim();
  if (ctx.length < 4) return '';
  if (ctx.toLowerCase() === String(it.displayTitle || '').toLowerCase()) return '';
  if (isThreadSource(it.source) && ctx.toLowerCase() === `thread: ${cleanThreadName(it.source).toLowerCase()}`) return '';
  return ctx;
}

function cleanDisplayTitle(it) {
  let nm = String(it.name || '').trim();
  nm = nm.replace(/npc\.\d+=\S+/gi, '').replace(/SG2-[A-Z0-9-]+/gi, '').replace(/SGBODY\d+-[0-9a-fA-F.]+/gi, '');
  nm = nm.replace(/[\*`~_]{1,}/g, '').replace(/^\s*\[thread\]\s*/i, '').replace(/\|\s*reply:.*$/i, '').replace(/\s+/g, ' ').replace(/^[|:\s,-]+|[|:\s,-]+$/g, '').trim();
  if (JUNK_TITLES.test(nm) || nm.length < 3) nm = '';
  if (!nm && it.type === 'kerosene') {
    const m = String(it.code).match(/npc\.\d+=([^|,]+)/i);
    if (m) return m[1].replace(/_/g, ' ').trim();
  }
  if (!nm && it.source && it.source !== 'discord') return `${it.category || it.type} — ${it.source}`;
  if (!nm) return it.type === 'hash' ? it.code : `${it.category || it.type}`;
  return nm.length > 85 ? nm.slice(0, 82) + '…' : nm;
}

function showToast(msg) {
  const lb = $('lightbox');
  const inLb = Boolean(lb && lb.open);
  const t = inLb ? $('lbToast') : $('toast');
  if (!t) return;
  if (inLb && $('toast')) $('toast').hidden = true;
  if (!inLb && $('lbToast')) $('lbToast').hidden = true;
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(showToast._tm);
  showToast._tm = setTimeout(() => { t.hidden = true; }, 1600);
}

function flashCopied(btn, idleLabel) {
  if (!btn) return;
  if (!btn.dataset.idleLabel) btn.dataset.idleLabel = idleLabel || btn.textContent;
  btn.classList.add('is-copied');
  btn.textContent = 'Copied';
  clearTimeout(btn._copyTm);
  btn._copyTm = setTimeout(() => {
    btn.classList.remove('is-copied');
    btn.textContent = btn.dataset.idleLabel;
  }, 1400);
}

function copyText(text, btn, toastMsg = 'Copied to clipboard') {
  navigator.clipboard?.writeText(text).then(() => {
    showToast(toastMsg);
    flashCopied(btn);
  }).catch(() => {
    showToast('Copy failed');
  });
}

function isDefaultSrcFilters() {
  return enabledImgSources.size === ALL_IMG_SOURCES.length &&
    ALL_IMG_SOURCES.every((s) => enabledImgSources.has(s));
}

function serializeStateToHash() {
  const p = new URLSearchParams();
  if (currentType !== 'all') p.set('tab', currentType);
  if (currentCat !== 'all') p.set('cat', currentCat);
  if (currentThread !== null) p.set('thread', currentThread);
  const q = $('searchInput').value.trim();
  if (q) p.set('q', q);
  const gender = $('genderSelect').value;
  if (gender !== 'all') p.set('gender', gender);
  const sort = $('sortSelect').value;
  if (sort !== 'best') p.set('sort', sort);
  if ($('fltNamed').checked) p.set('named', '1');
  if ($('fltImg').checked) p.set('img', '1');
  if (!isDefaultSrcFilters()) {
    p.set('src', ALL_SRC_FILTERS.filter((s) => enabledImgSources.has(s)).join(','));
  }
  if (!groupThreads) p.set('group', '0');
  if (viewMode === 'list') p.set('view', 'list');
  const str = p.toString();
  return str ? `#${str}` : '';
}

function syncHash(mode = 'replace') {
  if (isApplyingHash) return;
  const nextHash = serializeStateToHash();
  if (window.location.hash === nextHash) return;
  const nextUrl = `${window.location.pathname}${window.location.search}${nextHash}`;
  if (mode === 'push') {
    history.pushState(null, '', nextUrl);
  } else {
    history.replaceState(null, '', nextUrl);
  }
}

function updateSortThreadsOption() {
  const opt = $('sortThreadsOpt');
  const sel = $('sortSelect');
  if (!opt || !sel) return;
  const available = groupThreads && currentThread === null;
  opt.disabled = !available;
  opt.hidden = !available;
  if (!available && sel.value === 'threads') {
    sel.value = 'best';
  }
}

function updateSearchUI(matchCount = null) {
  const input = $('searchInput');
  const countEl = $('searchCount');
  const clearBtn = $('searchClear');
  if (!input) return;
  const hasQuery = Boolean(input.value.trim());
  if (clearBtn) clearBtn.hidden = !hasQuery;
  if (countEl) {
    if (!hasQuery) {
      countEl.hidden = true;
      countEl.classList.remove('is-zero');
    } else if (matchCount !== null) {
      countEl.hidden = false;
      countEl.textContent = `${matchCount.toLocaleString()}`;
      countEl.title = `${matchCount.toLocaleString()} match${matchCount === 1 ? '' : 'es'}`;
      countEl.classList.toggle('is-zero', matchCount === 0);
    }
  }
}

function setSearchHintsOpen(open) {
  const hints = $('searchHints');
  if (!hints) return;
  hints.hidden = !open;
}

function parseSearchQuery(rawQuery) {
  const raw = String(rawQuery || '').trim();
  const rawTokens = raw ? raw.split(/\s+/).filter(Boolean) : [];
  const ops = {
    type: null,       // 'outfit' | 'body' | 'hash' | 'kerosene' | 'preview' | 'all' | 'saved'
    hasImg: false,
    has3d: false,
    hasIngame: false,
    hasRef: false,
    saved: null,      // true | false | null
    hasAnyOp: false,
  };
  const terms = [];

  for (const tok of rawTokens) {
    const low = tok.toLowerCase();
    const m = low.match(/^([a-z]+):(.+)$/);
    if (m) {
      const [, key, val] = m;
      if (key === 'type') {
        if (val === 'npc' || val === 'kerosene') { ops.type = 'kerosene'; ops.hasAnyOp = true; continue; }
        if (val === 'outfit' || val === 'outfits') { ops.type = 'outfit'; ops.hasAnyOp = true; continue; }
        if (val === 'body' || val === 'bodies') { ops.type = 'body'; ops.hasAnyOp = true; continue; }
        if (val === 'hash' || val === 'hashes') { ops.type = 'hash'; ops.hasAnyOp = true; continue; }
        if (val === 'preview' || val === 'previews') { ops.type = 'preview'; ops.hasAnyOp = true; continue; }
        if (val === 'all') { ops.type = 'all'; ops.hasAnyOp = true; continue; }
        if (val === 'saved') { ops.saved = true; ops.hasAnyOp = true; continue; }
      } else if (key === 'has') {
        if (val === 'img' || val === 'image' || val === 'pic') { ops.hasImg = true; ops.hasAnyOp = true; continue; }
        if (val === '3d' || val === 'xeno' || val === 'render') { ops.has3d = true; ops.hasAnyOp = true; continue; }
        if (val === 'ingame' || val === 'game') { ops.hasIngame = true; ops.hasAnyOp = true; continue; }
        if (val === 'ref' || val === 'unverified') { ops.hasRef = true; ops.hasAnyOp = true; continue; }
      } else if (key === 'saved' || key === 'is') {
        if (key === 'saved') {
          if (val === '1' || val === 'true' || val === 'yes') { ops.saved = true; ops.hasAnyOp = true; continue; }
          if (val === '0' || val === 'false' || val === 'no') { ops.saved = false; ops.hasAnyOp = true; continue; }
        } else if (val === 'saved') {
          ops.saved = true; ops.hasAnyOp = true; continue;
        }
      }
    }

    // Hex hash term detection: allow optional 0x prefix
    const hexMatch = low.match(/^(?:0x)?([0-9a-f]{4,})$/);
    if (hexMatch) {
      const bareHex = hexMatch[1];
      terms.push({ kind: 'hex', raw: low, bareHex });
    } else {
      terms.push({ kind: 'text', raw: low });
    }
  }
  return { raw, ops, terms };
}

function applyStateFromHash() {
  isApplyingHash = true;
  try {
    const raw = window.location.hash.replace(/^#/, '');
    const p = new URLSearchParams(raw);

    const tabParam = p.get('tab') || 'all';
    currentType = VALID_TYPES.has(tabParam) ? tabParam : 'all';

    const menu = CAT_MENUS[currentType] || CAT_MENUS.all;
    const validCats = new Set(menu.map(([id]) => id));
    const catParam = p.get('cat') || 'all';
    currentCat = validCats.has(catParam) ? catParam : 'all';

    const threadParam = p.get('thread');
    if (threadParam) {
      const normParam = normalizeThreadKey(threadParam);
      if (THREAD_TOTALS.has(normParam)) currentThread = normParam;
      else if (THREAD_TOTALS.has(threadParam)) currentThread = threadParam;
      else currentThread = null;
    } else {
      currentThread = null;
    }

    $('searchInput').value = p.get('q') || '';

    const genderParam = p.get('gender') || 'all';
    $('genderSelect').value = VALID_GENDERS.has(genderParam) ? genderParam : 'all';

    groupThreads = p.get('group') !== '0';

    const sortParam = p.get('sort') || 'best';
    $('sortSelect').value = VALID_SORTS.has(sortParam) ? sortParam : 'best';
    updateSortThreadsOption();

    $('fltNamed').checked = p.get('named') === '1';
    $('fltImg').checked = p.get('img') === '1';

    enabledImgSources.clear();
    if (p.has('src')) {
      const rawSrc = (p.get('src') || '').trim();
      if (rawSrc) {
        rawSrc.split(',').forEach((s) => {
          if (ALL_SRC_FILTERS.includes(s)) enabledImgSources.add(s);
        });
      }
    } else {
      ALL_IMG_SOURCES.forEach((s) => enabledImgSources.add(s));
    }

    if (p.has('view')) {
      const vp = p.get('view');
      if (VALID_VIEWS.has(vp)) viewMode = vp;
    }
    updateViewToggleUI();

    document.querySelectorAll('.tab').forEach((t) => {
      const active = t.dataset.type === currentType;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.toggle-pill[data-src]').forEach((btn) => {
      const active = enabledImgSources.has(btn.dataset.src);
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    const tglGroup = $('tglGroup');
    if (tglGroup) {
      tglGroup.classList.toggle('active', groupThreads);
      tglGroup.setAttribute('aria-pressed', String(groupThreads));
    }
  } finally {
    isApplyingHash = false;
  }
}

function isShareableState() {
  return hasActiveFilters() || currentType !== 'all' || !groupThreads;
}

function copyShareLink(btn) {
  syncHash('replace');
  copyText(window.location.href, btn, 'Link copied to clipboard');
}

function scoreItem(it) {
  let s = 0;
  if (it.img_status === 'xeno_3d') s += 40;
  else if (it.img_status === 'ingame') s += 30;
  else if (it.img_status === 'unverified_ref' && it.img) s += 10;
  if (it.status === 'named') s += 20;
  else if (it.status === 'slot_only') s += 5;
  s += Math.min(it.count || 0, 20);
  return s;
}

function matchesCat(it, cat) {
  if (cat === 'all') return true;
  if (cat === 'body' && it.type === 'body') return true;
  if (cat === 'npc' && it.type === 'kerosene') return true;
  const primary = `${it.displayTitle} ${it.category}`;
  const full = `${primary} ${it.code} ${it.context || ''}`;
  if (cat === 'shoes') return /\b(shoes?|boots?|loafers?|heels?|slippers?|sneakers?|footwear)\b/i.test(primary);
  if (cat === 'bottoms') return !CAT_RULES.hair.test(primary) && /\b(jeans|pants|shorts|skirts?|leggings|joggers|tights|trousers|cargos?|thigh-highs?|bikini bottoms?|briefs|boxers)\b/i.test(primary);
  if (cat === 'tops') return !CAT_RULES.hair.test(primary) && /\b(tops?|bras?|bikinis?|crops?|shirts?|tees?|jackets?|hoodies?|vests?|corsets?|sweaters?|turtlenecks?|suits?|dresses?|jumpsuits?)\b/i.test(primary);
  if (cat === 'hair') return CAT_RULES.hair.test(primary);
  if (cat === 'tattoos') return CAT_RULES.tattoos.test(primary);
  if (cat === 'piercings') return CAT_RULES.piercings.test(primary);
  if (cat === 'chains') return CAT_RULES.chains.test(primary);
  if (cat === 'tactical') return CAT_RULES.tactical.test(primary);
  if (cat === 'vehicles') return CAT_RULES.vehicles.test(primary);
  if (cat === 'o_lucia') return it.category === 'Lucia' || CAT_RULES.o_lucia.test(full);
  if (cat === 'o_jason') return it.category === 'Jason' || CAT_RULES.o_jason.test(full);
  if (cat === 'p_npc') return it.category === 'NPC Preview';
  if (cat === 'p_hair') return it.category === 'Hair Preview';
  if (cat === 's_hash') return it.type === 'hash';
  if (cat === 's_outfit') return it.type === 'outfit';
  if (cat === 's_body') return it.type === 'body';
  if (cat === 's_kerosene') return it.type === 'kerosene';
  if (cat === 's_preview') return it.type === 'preview';
  const rx = CAT_RULES[cat];
  if (!rx) return true;
  return rx.test(full);
}

function hasActiveFilters() {
  return Boolean(
    $('searchInput').value.trim() ||
    currentCat !== 'all' ||
    currentThread !== null ||
    $('genderSelect').value !== 'all' ||
    $('fltNamed').checked ||
    $('fltImg').checked ||
    !isDefaultSrcFilters()
  );
}

function resetFilters() {
  $('searchInput').value = '';
  $('genderSelect').value = 'all';
  $('fltNamed').checked = false;
  $('fltImg').checked = false;
  currentCat = 'all';
  currentThread = null;
  enabledImgSources.clear();
  ALL_IMG_SOURCES.forEach((s) => enabledImgSources.add(s));
  document.querySelectorAll('.toggle-pill[data-src]').forEach((btn) => {
    const active = enabledImgSources.has(btn.dataset.src);
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  renderCatbar();
  applyFilters('push');
}

function openThread(source) {
  const key = normalizeThreadKey(source);
  currentThread = THREAD_TOTALS.has(key) ? key : source;
  updateSortThreadsOption();
  applyFilters('push');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function exitThread() {
  currentThread = null;
  updateSortThreadsOption();
  applyFilters('push');
}

function buildDisplayRows(items, sort = 'best') {
  if (!groupThreads || currentThread !== null) {
    return items.map((item, idx) => ({ kind: 'item', item, idx }));
  }

  const buckets = new Map();
  for (let idx = 0; idx < items.length; idx++) {
    const it = items[idx];
    const tKey = getThreadKey(it);
    if (tKey) {
      if (!buckets.has(tKey)) buckets.set(tKey, []);
      buckets.get(tKey).push({ item: it, idx });
    }
  }

  const rows = [];
  const emitted = new Set();
  for (let idx = 0; idx < items.length; idx++) {
    const it = items[idx];
    const tKey = getThreadKey(it);
    if (tKey) {
      const members = buckets.get(tKey);
      if (members && members.length >= 2) {
        if (!emitted.has(tKey)) {
          emitted.add(tKey);
          const imgs = [];
          const backupImgs = [];
          const seenUrl = new Set();
          let withImg = 0;
          const types = new Map();
          let discordUrl = '';
          for (const m of members) {
            const mi = m.item;
            types.set(mi.type, (types.get(mi.type) || 0) + 1);
            if (!discordUrl && mi.discord_url) discordUrl = mi.discord_url;
            if (mi.img && enabledImgSources.has(mi.img_status)) {
              withImg++;
              if (!seenUrl.has(mi.img)) {
                seenUrl.add(mi.img);
                if (imgs.length < 4) imgs.push(mi.img);
                else if (backupImgs.length < 16) backupImgs.push(mi.img);
              }
            }
          }
          rows.push({
            kind: 'thread',
            source: tKey,
            title: THREAD_LABELS.get(tKey) || cleanThreadName(it.source),
            members,
            imgs,
            backupImgs,
            withImg,
            types,
            discordUrl,
          });
        }
        continue;
      }
    }
    rows.push({ kind: 'item', item: it, idx });
  }

  if (sort === 'threads') {
    rows.sort((a, b) => {
      if (a.kind === 'thread' && b.kind !== 'thread') return -1;
      if (a.kind !== 'thread' && b.kind === 'thread') return 1;
      if (a.kind === 'thread' && b.kind === 'thread') {
        return (b.members.length - a.members.length)
          || (b.withImg - a.withImg)
          || a.title.localeCompare(b.title);
      }
      return (scoreItem(b.item) - scoreItem(a.item)) || a.item.displayTitle.localeCompare(b.item.displayTitle);
    });
  }
  return rows;
}

function summarizeThreadTypes(typesMap) {
  const parts = [];
  for (const [t, c] of [...typesMap.entries()].sort((a, b) => b[1] - a[1])) {
    const label = (TYPE_LABEL[t] || t).toLowerCase();
    parts.push(`${c} ${label}${c === 1 ? '' : 's'}`);
  }
  return parts.slice(0, 2).join(' · ');
}

const GUIDES = [
  {
    id: 'ps5-manual-save',
    severity: 'critical',
    badge: 'Critical',
    catLabel: 'Save Safety',
    cats: ['g_critical', 'g_bugs'],
    title: 'PS5 Manual-Save Warning (Autosave Bug)',
    summary: 'Edits made to an Autosave on PS5 can get lost during transfer. Always edit and reload a manual save slot.',
    steps: [
      'Create a dedicated manual save in-game before editing in Save Garage or Xeno.',
      'If edits look missing after loading, verify the PS5 did not load an older save instead of the edited one.',
      'NPC changes revert unless you perform a hard save in-game after loading.',
    ],
    codes: [],
    source: 'Knowledge Bank · Bugs & Quirks',
  },
  {
    id: 'trunk-equip-workaround',
    severity: 'fix',
    badge: 'Workaround',
    catLabel: 'Outfits',
    cats: ['g_outfits'],
    title: 'Trunk Equip Workaround (Masks, Goggles & Scuba)',
    summary: 'Do not equip masks, goggles, or scuba tanks directly from the wardrobe — save the outfit to your car trunk first.',
    steps: [
      'Build and apply your outfit with the mask, goggles, or scuba tank.',
      'Save the outfit to your vehicle trunk storage.',
      'Equip the outfit directly from the car trunk in-game. Confirmed working for DIVER and JUMPSUIT.',
    ],
    codes: [],
    source: 'Knowledge Bank · Outfit Research',
  },
  {
    id: 'eyelid-glitch-fix',
    severity: 'fix',
    badge: 'Bug Fix',
    catLabel: 'NPC & Hair',
    cats: ['g_npc', 'g_bugs'],
    title: 'Eyelid Glitch Fix',
    summary: 'The eyelid distortion glitch happens because two eyes are equipped simultaneously in Xeno.',
    steps: [
      'Open your character slots in Xeno and inspect equipped eye entries.',
      'Delete the duplicate eye entry.',
      'Save and reload — eyelids immediately return to normal.',
    ],
    codes: [],
    source: 'Knowledge Bank · NPC & Look Quirks',
  },
  {
    id: 'tattoos-before-hair',
    severity: 'warning',
    badge: 'Important Rule',
    catLabel: 'NPC & Hair',
    cats: ['g_critical', 'g_npc'],
    title: 'Add Tattoos Before Hair & Beard',
    summary: 'Adding hair or beard first can hit the edit cap and block tattoos from applying.',
    steps: [
      'Reset your look first if you are already hitting the edit limit.',
      'Apply all tattoos before adding any hair or beard items.',
      'Save after tattoos are placed, then apply hair and beard.',
    ],
    codes: [],
    source: 'Knowledge Bank · NPC & Look Quirks',
  },
  {
    id: 'hair-swap-piercing-bug',
    severity: 'critical',
    badge: 'Critical Bug',
    catLabel: 'NPC & Hair',
    cats: ['g_critical', 'g_npc', 'g_bugs'],
    title: 'Hair-Swap Piercing Bug (Lucia)',
    summary: 'Ticking the hair box when replacing Lucia can leave a face full of piercings permanently across saves.',
    steps: [
      'Always keep a clean backup manual save before using hair-box swaps on Lucia.',
      'Only tick the hair box when performing a dedicated hair-only swap, and double-check the face in-game.',
    ],
    codes: [],
    source: 'Knowledge Bank · Outfit Research',
  },
  {
    id: 'save-item-limit',
    severity: 'warning',
    badge: 'Save Error',
    catLabel: 'Outfits',
    cats: ['g_critical', 'g_outfits', 'g_bugs'],
    title: 'save_item_limit (6,670 for Lucia)',
    summary: 'Weapon parts count toward the 6,670 item limit on save, even though they do not appear ticked on reload.',
    steps: [
      'When reloading a save, weapon parts appear unticked in the UI despite still counting against your total.',
      'Do not re-tick them blindly — re-ticking pushes the save over 6,670 and triggers save_item_limit.',
      'Remove unused items or untick unnecessary extras before saving again.',
    ],
    codes: [
      { label: 'Limit', value: '6670' },
    ],
    source: 'Knowledge Bank · Outfit Research',
  },
  {
    id: 'save-unowned-garment',
    severity: 'warning',
    badge: 'Save Error',
    catLabel: 'Outfits',
    cats: ['g_outfits', 'g_bugs'],
    title: 'save_unowned_garment Rejection',
    summary: 'Unownable clothing pieces (such as the Police duty belt) cause Save Garage to reject the save.',
    steps: [
      'Identify the unownable piece mentioned or recently added to the outfit.',
      'Remove the offending garment from the slot and save again.',
    ],
    codes: [],
    source: 'Knowledge Bank · Outfit Research',
  },
  {
    id: 'mandatory-how-its-worn',
    severity: 'warning',
    badge: 'Mandatory',
    catLabel: 'Outfits',
    cats: ['g_critical', 'g_outfits'],
    title: 'Mandatory "How It\'s Worn" Settings',
    summary: 'Certain holsters, goggles, and shirts require a specific "How It\'s Worn" mode or they will clip, break, or fail to apply.',
    steps: [
      'Leg holster 0x6AE6AC93 -> set to holster right alt.',
      'Goggles 0xB83B6662 -> set to base.',
      '0xF8511DD0 -> set to tucked long shirt.',
      'Black leg holster 0x1ACA4373 (Jason) -> do not pair with Operation Glory belt or pistol-holster tac belts.',
    ],
    codes: [
      { label: 'Leg Holster', value: '0x6AE6AC93' },
      { label: 'Goggles', value: '0xB83B6662' },
      { label: 'Tucked Shirt', value: '0xF8511DD0' },
      { label: 'Jason Holster', value: '0x1ACA4373' },
    ],
    source: 'Knowledge Bank · Outfit Research',
  },
  {
    id: 'burnt-key-lento-restore',
    severity: 'fix',
    badge: 'Workaround',
    catLabel: 'Vehicles & World',
    cats: ['g_world'],
    title: 'Restore Jason\'s Burnt Key Lento / Safehouse',
    summary: 'Use ContentTags (0x8496351D) to restore Jason\'s safehouse state from burnt to intact.',
    steps: [
      'Enable Jason\'s Safehouse (experimental) in Save Garage.',
      'Open ContentTags (0x8496351D) and remove: 98175B29, 01612DBB, 63F7F2EB, 35C1167E, 47B03A5C, B09393B7, F09324E6.',
      'Keep: 292A4D8A and D93496CA.',
      'Add: B580BE59 and 8EBFA702, then save and reload.',
    ],
    codes: [
      { label: 'ContentTags', value: '0x8496351D' },
      { label: 'Add #1', value: 'B580BE59' },
      { label: 'Add #2', value: '8EBFA702' },
      { label: 'Keep', value: '292A4D8A, D93496CA' },
      { label: 'Remove', value: '98175B29, 01612DBB, 63F7F2EB, 35C1167E, 47B03A5C, B09393B7, F09324E6' },
    ],
    source: 'Knowledge Bank · Feature-Requests Digest',
  },
  {
    id: 'standout-vehicle-reset',
    severity: 'fix',
    badge: 'Workaround',
    catLabel: 'Vehicles & World',
    cats: ['g_world'],
    title: 'Reset Standout Vehicles',
    summary: 'Reset taken standout/hideout vehicles so they respawn in the world.',
    steps: [
      'Open Stats (0x0635cbd9) and locate the hideout owner slot via B_SLOT_ITEM (0x6112a557).',
      'Set B_SLOT_TAKEN (0x0e3a164e) to false.',
      'Example: Charred Toros at La Perle Trap House uses compoundsan4sandrughouse (0x67370147).',
    ],
    codes: [
      { label: 'Stats', value: '0x0635cbd9' },
      { label: 'B_SLOT_ITEM', value: '0x6112a557' },
      { label: 'B_SLOT_TAKEN', value: '0x0e3a164e' },
      { label: 'La Perle', value: '0x67370147' },
    ],
    source: 'Knowledge Bank · Feature-Requests Digest',
  },
  {
    id: 'bulletproof-armour-03',
    severity: 'tip',
    badge: 'Verified',
    catLabel: 'Vehicles & World',
    cats: ['g_world'],
    title: 'Bulletproof Car Body: Armour 03 vs 04',
    summary: 'Body armour 03 (0xF9951EE2) actually stops bullets. Armour 04 tested alone did not.',
    steps: [
      'Use body armour 03 (0xF9951EE2) instead of armour 04 when building bulletproof vehicles.',
      'Remember the vehicle part slot limit: the game only keeps the first part per slot after visiting ScooterBros — extra parts in the same slot get stripped.',
    ],
    codes: [
      { label: 'Armour 03', value: '0xF9951EE2' },
    ],
    source: 'Knowledge Bank · Feature-Requests Digest',
  },
  {
    id: 'plane-heli-refuel',
    severity: 'tip',
    badge: 'Tip',
    catLabel: 'Vehicles & World',
    cats: ['g_world'],
    title: 'Plane & Helicopter Refueling',
    summary: 'You can refuel aircraft directly through the Garage menu once experimental options are turned on.',
    steps: [
      'Turn Experimental ON in Save Garage.',
      'Open Garage -> tap the plane or helicopter -> Condition -> Refuel.',
    ],
    codes: [],
    source: 'Knowledge Bank · Feature-Requests Digest',
  },
  {
    id: 'story-character-swaps',
    severity: 'tip',
    badge: 'Tip',
    catLabel: 'NPC & Hair',
    cats: ['g_npc'],
    title: 'Custom Story Character Swaps',
    summary: 'Swap to named story characters using the typed player model override in Advanced NPC swap.',
    steps: [
      'Go to NPC swap -> Advanced -> Player model swap -> Use typed.',
      'Example: Kordell Grant uses 0x56C9F76F (cs_kordell_grant).',
    ],
    codes: [
      { label: 'Kordell Grant', value: '0x56C9F76F' },
      { label: 'Model', value: 'cs_kordell_grant' },
    ],
    source: 'Knowledge Bank · Feature-Requests Digest',
  },
  {
    id: 'hair-only-swap',
    severity: 'tip',
    badge: 'Workaround',
    catLabel: 'NPC & Hair',
    cats: ['g_npc'],
    title: 'Hair-Only Swap (Double Reload)',
    summary: 'To apply only a hairstyle from an NPC look, tick ONLY the hair box and reload twice in-game.',
    steps: [
      'In NPC Swap, tick only the Hair checkbox.',
      'Save, load the save in-game, then reload the same save a second time so the hair appears.',
      'If barber hair is covering custom hair, pick a look with only Hair checked first before applying a custom hairstyle hash.',
    ],
    codes: [],
    source: 'Knowledge Bank · Outfit & NPC Research',
  },
  {
    id: 'kodak-full-body-tats',
    severity: 'tip',
    badge: 'Tip',
    catLabel: 'NPC & Hair',
    cats: ['g_npc'],
    title: 'Kodak Full-Body Tattoos (0xB654E5B7)',
    summary: 'Add Kodak\'s full-body tattoos through the Tattoo option — not Hair & Makeup.',
    steps: [
      'Choose the Tattoo option and enter 0xB654E5B7.',
      'It warns "not found" — click Add anyway, it works in-game.',
    ],
    codes: [
      { label: 'Kodak Tats', value: '0xB654E5B7' },
    ],
    source: 'Knowledge Bank · NPC & Look Quirks',
  },
  {
    id: 'npc-shoes-missing-data',
    severity: 'fix',
    badge: 'Workaround',
    catLabel: 'Outfits',
    cats: ['g_outfits', 'g_npc'],
    title: 'NPC-Only Shoes & Missing Drawing Data',
    summary: 'Force NPC-only shoes to load even when drawing data appears missing.',
    steps: [
      'Go to Custom hash -> A piece of the outfit worn -> slot Shoes -> Add -> Save.',
      'Reload the save 2 to 3 times in-game until the shoes render.',
    ],
    codes: [],
    source: 'Knowledge Bank · NPC & Look Quirks',
  },
  {
    id: 'body-sliders-flow',
    severity: 'tip',
    badge: 'Tip',
    catLabel: 'NPC & Hair',
    cats: ['g_npc'],
    title: 'Body Sliders (SGBODY1-) & Skin Tone Matching',
    summary: 'SGBODY1- codes look slightly different depending on the underlying swapped NPC body.',
    steps: [
      'Body Sliders -> Reset to Default -> Paste SGBODY1- code -> Use this code -> Save.',
      'To match head/body skin tone across NPC swaps, stack NPC models across separate saves (max ~2 swaps).',
    ],
    codes: [],
    source: 'Knowledge Bank · NPC & Look Quirks',
  },
  {
    id: 'known-visual-quirks',
    severity: 'warning',
    badge: 'Known Quirks',
    catLabel: 'Bugs & Quirks',
    cats: ['g_bugs', 'g_outfits'],
    title: 'Known Visual, Camera & Chain Quirks',
    summary: 'Community-confirmed limitations that cannot currently be bypassed without game patches.',
    steps: [
      'Kerosene forced heels revert on reload (Dancer\'s High Heels disappear after save/reload).',
      'Missing render-cache entries: Roxy Gold, Bae-Luxe, Sexyy Red, and Boobie Ike chains may not display even when added.',
      'Stripper Outfit enables the stripper walk animation, but breaks the photo editor camera.',
      'Police Hats: changing the color removes the police writing.',
      'Save Header Title contains title, saved time, and mission code (editing saved time shows up on Xbox load menu).',
    ],
    codes: [],
    source: 'Knowledge Bank · Bugs & Quirks',
  },
  {
    id: 'hair-hash-visual-ref',
    severity: 'tip',
    badge: 'Reference',
    catLabel: 'NPC & Hair',
    cats: ['g_npc'],
    title: 'Visual Hair & Item Hash Reference',
    summary: 'External community reference with pictures for browsing hair and character item hashes.',
    steps: [],
    codes: [],
    link: { label: 'Open six.mics.dev/characters/hair', url: 'https://six.mics.dev/characters/hair' },
    source: 'Knowledge Bank · Feature-Requests Digest',
  },
];

function renderGuides(hashMode = 'replace') {
  updateHeroHeader();
  updateTopStats();
  const grid = $('grid');
  const guidesView = $('guidesView');
  const toolbar = document.querySelector('.toolbar');
  const legend = document.querySelector('.legend');
  const threadBar = $('threadBar');
  const loadMoreBtn = $('loadMoreBtn');
  if (toolbar) toolbar.hidden = true;
  if (legend) legend.hidden = true;
  if (threadBar) threadBar.hidden = true;
  if (grid) grid.hidden = true;
  if (loadMoreBtn) loadMoreBtn.hidden = true;
  if (guidesView) guidesView.hidden = false;

  const q = $('searchInput').value.trim().toLowerCase();
  const terms = q ? q.split(/\s+/).filter(Boolean) : [];
  const filtered = GUIDES.filter((g) => {
    if (currentCat !== 'all' && !g.cats.includes(currentCat)) return false;
    if (!terms.length) return true;
    const hay = `${g.title} ${g.summary} ${g.catLabel} ${g.badge} ${g.steps.join(' ')} ${(g.codes || []).map((c) => `${c.label} ${c.value}`).join(' ')} ${g.source}`.toLowerCase();
    return terms.every((t) => hay.includes(t) || hay.includes(t.replace(/^0x/, '')));
  });

  updateSearchUI(filtered.length);
  $('resultInfo').textContent = `Showing ${filtered.length.toLocaleString()} of ${GUIDES.length.toLocaleString()} guide${GUIDES.length === 1 ? '' : 's'}`;
  $('resetFiltersBtn').hidden = !(q || currentCat !== 'all');
  const shareViewBtn = $('shareViewBtn');
  if (shareViewBtn) shareViewBtn.hidden = !(q || currentCat !== 'all');
  const copyAllSavedBtn = $('copyAllSavedBtn');
  const copySavedMdBtn = $('copySavedMdBtn');
  const exportSavedJsonBtn = $('exportSavedJsonBtn');
  const clearSavedBtn = $('clearSavedBtn');
  if (copyAllSavedBtn) copyAllSavedBtn.hidden = true;
  if (copySavedMdBtn) copySavedMdBtn.hidden = true;
  if (exportSavedJsonBtn) exportSavedJsonBtn.hidden = true;
  if (clearSavedBtn) clearSavedBtn.hidden = true;

  if (!guidesView) return;
  if (!filtered.length) {
    guidesView.innerHTML = `<div class="empty-state"><span class="empty-state-icon" aria-hidden="true"><svg width="18" height="18" viewBox="230 -1708 1954 1973" fill="currentColor" stroke="none" aria-hidden="true"><path d="M230 -910C230 -470 588 -112 1028 -112C1202 -112 1361 -168 1492 -262L1984 231C2007 254 2037 265 2069 265C2137 265 2184 214 2184 147C2184 115 2172 86 2151 65L1662 -427C1765 -561 1826 -728 1826 -910C1826 -1350 1468 -1708 1028 -1708C588 -1708 230 -1350 230 -910ZM401 -910C401 -1256 682 -1537 1028 -1537C1374 -1537 1655 -1256 1655 -910C1655 -564 1374 -283 1028 -283C682 -283 401 -564 401 -910Z"/></svg></span><strong>No matching guides</strong><span>Try clearing your search or choosing another category.</span><button class="reset-btn" data-reset-filters>Reset all filters</button></div>`;
    syncHash(hashMode);
    return;
  }

  guidesView.innerHTML = filtered.map((g) => {
    const cardCls = g.severity === 'critical' ? 'guide-card is-critical' : g.severity === 'warning' ? 'guide-card is-warning' : 'guide-card';
    const stepsHtml = g.steps && g.steps.length
      ? `<ol class="guide-steps">${g.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>`
      : '';
    const codesHtml = (g.codes && g.codes.length) || g.link
      ? `<div class="guide-code-row">
          ${(g.codes || []).map((c) => `<button type="button" class="guide-copy-chip" data-copy-guide="${escapeHtml(c.value)}" title="Copy ${escapeHtml(c.label)}: ${escapeHtml(c.value)}"><span class="guide-copy-label">${escapeHtml(c.label)}</span><span>${escapeHtml(c.value)}</span></button>`).join('')}
          ${g.link ? `<a class="guide-ext-link" href="${escapeHtml(g.link.url)}" target="_blank" rel="noopener noreferrer"><span>${escapeHtml(g.link.label)}</span>${EXTERNAL_ARROW_SVG}</a>` : ''}
        </div>`
      : '';
    return `
      <article class="${cardCls}">
        <div class="guide-card-head">
          <div class="guide-card-badges">
            <span class="guide-pill ${escapeHtml(g.severity)}">${escapeHtml(g.badge)}</span>
            <span class="guide-pill cat">${escapeHtml(g.catLabel)}</span>
          </div>
        </div>
        <h3 class="guide-title">${escapeHtml(g.title)}</h3>
        <p class="guide-summary">${escapeHtml(g.summary)}</p>
        ${stepsHtml}
        ${codesHtml}
        <div class="guide-foot">
          <span>${escapeHtml(g.source)}</span>
        </div>
      </article>
    `;
  }).join('');

  syncHash(hashMode);
}

function buildSavedDiscordMarkdown(items) {
  const groups = [
    ['outfit', 'Outfits'],
    ['body', 'Body Presets'],
    ['kerosene', 'NPCs / Kerosene'],
    ['hash', 'Hashes'],
    ['preview', 'Previews'],
  ];
  const lines = [`## GTA VI Community DB — Saved Loadout (${items.length} item${items.length === 1 ? '' : 's'})`, ''];
  for (const [type, heading] of groups) {
    const bucket = items.filter((it) => it.type === type);
    if (!bucket.length) continue;
    lines.push(`### ${heading} (${bucket.length})`);
    for (const it of bucket) {
      const title = it.displayTitle || it.name || it.type;
      const code = (it.type !== 'preview' && it.code) ? ` — \`${it.code}\`` : '';
      const cat = it.category ? ` *(${it.category})*` : '';
      const link = it.discord_url ? ` ([thread](<${it.discord_url}>))` : '';
      lines.push(`- **${title}**${cat}${code}${link}`);
    }
    lines.push('');
  }
  return lines.join('\n').trim();
}

function exportSavedAsJson(items) {
  if (!items.length) return;
  const payload = {
    source: 'gta6-community-db',
    exportedAt: new Date().toISOString(),
    count: items.length,
    items: items.map((it) => ({
      type: it.type,
      title: it.displayTitle || it.name || '',
      code: it.type === 'preview' ? null : (it.code || ''),
      category: it.category || '',
      status: it.status || '',
      img: it.img || '',
      img_status: it.img_status || '',
      source: it.source || '',
      discord_url: it.discord_url || '',
    })),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `gta6-db-saved-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast(`Exported ${items.length} saved item${items.length === 1 ? '' : 's'} as JSON`);
}

function applyFilters(hashMode = 'replace') {
  if (currentType === 'guides') {
    renderGuides(hashMode);
    return;
  }
  const toolbar = document.querySelector('.toolbar');
  const legend = document.querySelector('.legend');
  const grid = $('grid');
  const guidesView = $('guidesView');
  if (toolbar) toolbar.hidden = false;
  if (legend) legend.hidden = false;
  if (grid) grid.hidden = false;
  if (guidesView) guidesView.hidden = true;

  updateSortThreadsOption();
  const parsed = parseSearchQuery($('searchInput').value);
  const { ops, terms } = parsed;
  const namedOnly = $('fltNamed').checked;
  const hasImg = $('fltImg').checked;
  const sort = $('sortSelect').value;
  const gender = $('genderSelect').value;

  FILTERED = ALL.filter((it) => {
    // If user typed a type: operator, use it instead of restricting to currentType
    if (ops.type !== null) {
      if (ops.type !== 'all' && it.type !== ops.type) return false;
    } else if (ops.saved === true) {
      // Allow saved:1 to find saved items even if they are previews while on All tab
    } else if (currentType === 'saved') {
      if (!savedKeys.has(getItemKey(it))) return false;
    } else if (currentType === 'all') {
      if (it.type === 'preview') return false;
    } else if (it.type !== currentType) {
      return false;
    }

    if (ops.saved === true && !savedKeys.has(getItemKey(it))) return false;
    if (ops.saved === false && savedKeys.has(getItemKey(it))) return false;
    if (ops.hasImg && !it.img) return false;
    if (ops.has3d && !(it.img && it.img_status === 'xeno_3d')) return false;
    if (ops.hasIngame && !(it.img && it.img_status === 'ingame')) return false;
    if (ops.hasRef && !(it.img && it.img_status === 'unverified_ref')) return false;

    if (currentThread !== null && getThreadKey(it) !== currentThread) return false;
    if (gender !== 'all') {
      const gtext = `${it.displayTitle} ${it.name} ${it.category} ${it.code}`;
      const isF = /^SG2-L-/i.test(it.code) || /\b(lucia|female|woman|girl|mandy|vicki|camila|hailey|stripper|dancer|hostess|bikini|bra|dress|skirt|thigh-high|bbl|hourglass|busty|curvy|mommy|mami|sugarbaby|bella|isabella|hot goth|valentina|lori|stripperella)\b/i.test(gtext) || /_f_/i.test(it.code);
      const isM = /^SG2-J-/i.test(it.code) || /\b(jason|male|man|guy|beard|moustache|raymond|tyrone|san4san ldr|muscle|shredded|bodybuilder|cbum|beefy|buff|jacked|swat|police|sheriff|arthur morgan|batman)\b/i.test(gtext) || /_m_/i.test(it.code);
      if (gender === 'female' && !isF) return false;
      if (gender === 'male' && (!isM || (isF && /^SG2-L-/i.test(it.code)))) return false;
    }
    if (!matchesCat(it, currentCat)) return false;
    if (namedOnly && it.status !== 'named') return false;
    if (hasImg && !it.img) return false;
    if (currentType !== 'saved' && ops.saved !== true) {
      if (it.img) {
        if (!enabledImgSources.has(it.img_status)) return false;
      } else if (!enabledImgSources.has('no_image')) {
        return false;
      }
    }
    if (terms.length) {
      const hay = it._hay || (it._hay = `${it.displayTitle} ${it.name} ${it.code} ${it.category} ${it.source} ${it.context || ''}`.toLowerCase());
      const codeNorm = it._codeNorm || (it._codeNorm = String(it.code || '').toLowerCase().replace(/^0x/, ''));
      for (const t of terms) {
        if (t.kind === 'hex') {
          if (!hay.includes(t.raw) && !hay.includes(t.bareHex) && !codeNorm.includes(t.bareHex)) {
            return false;
          }
        } else if (!hay.includes(t.raw)) {
          return false;
        }
      }
    }
    return true;
  });

  if (sort === 'best' || sort === 'threads') {
    FILTERED.sort((a, b) => (scoreItem(b) - scoreItem(a)) || a.displayTitle.localeCompare(b.displayTitle));
  } else if (sort === 'count') {
    FILTERED.sort((a, b) => ((b.count || 0) - (a.count || 0)) || a.displayTitle.localeCompare(b.displayTitle));
  } else if (sort === 'name') {
    FILTERED.sort((a, b) => a.displayTitle.localeCompare(b.displayTitle));
  } else if (sort === 'code') {
    FILTERED.sort((a, b) => a.code.localeCompare(b.code));
  }

  DISPLAY_ROWS = buildDisplayRows(FILTERED, sort);
  renderLimit = 90;
  updateSearchUI(FILTERED.length);
  updateTopStats();
  updateThreadBar();
  renderGrid();
  syncHash(hashMode);
}

function updateThreadBar() {
  updateHeroHeader();
  const bar = $('threadBar');
  if (currentThread === null) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  $('threadCrumb').textContent = cleanThreadName(currentThread);
  const totalInThread = THREAD_TOTALS.get(currentThread) || FILTERED.length;
  $('threadCount').textContent = FILTERED.length === totalInThread
    ? `${FILTERED.length.toLocaleString()} item${FILTERED.length === 1 ? '' : 's'}`
    : `${FILTERED.length.toLocaleString()} of ${totalInThread.toLocaleString()} shown`;
  const link = $('threadDiscordLink');
  const sampleUrl = (FILTERED.find((it) => it.discord_url) || {}).discord_url || '';
  if (sampleUrl) {
    link.href = sampleUrl;
    link.hidden = false;
  } else {
    link.hidden = true;
  }
}

function handleThreadImageError(img) {
  const thumb = img.closest('.thread-thumb');
  const card = img.closest('.thread-card');
  if (!thumb || !card) return;
  const source = card.dataset.thread;
  const pool = THREAD_IMAGE_POOLS.get(source);

  if (pool) {
    while (pool.queue.length > 0) {
      const nextUrl = pool.queue.shift();
      if (!pool.tried.has(nextUrl)) {
        pool.tried.add(nextUrl);
        img.addEventListener('error', () => handleThreadImageError(img), { once: true });
        img.src = nextUrl;
        return;
      }
    }
  }

  const collage = img.closest('.thread-collage');
  const fallbackLabel = pool ? `Thread · ${pool.memberCount} items` : (img.dataset.fallback || 'Unavailable');

  if (collage) {
    img.remove();
    const remaining = collage.querySelectorAll('img');
    if (remaining.length >= 2) {
      collage.className = `thread-collage count-${remaining.length}`;
    } else if (remaining.length === 1) {
      const survivor = remaining[0];
      survivor.style.visibility = '';
      survivor.dataset.fallback = fallbackLabel;
      collage.replaceWith(survivor);
    } else {
      const ph = document.createElement('div');
      ph.className = 'placeholder';
      ph.textContent = fallbackLabel;
      collage.replaceWith(ph);
    }
    return;
  }

  const ph = document.createElement('div');
  ph.className = 'placeholder';
  ph.textContent = fallbackLabel;
  img.replaceWith(ph);
}

function renderGrid() {
  const grid = $('grid');
  grid.classList.toggle('grid--list', viewMode === 'list');
  const slice = DISPLAY_ROWS.slice(0, renderLimit);
  THREAD_IMAGE_POOLS = new Map();
  const threadRowCount = DISPLAY_ROWS.filter((r) => r.kind === 'thread').length;
  if (threadRowCount > 0 && groupThreads && currentThread === null) {
    const looseCount = DISPLAY_ROWS.length - threadRowCount;
    $('resultInfo').textContent = `Showing ${slice.length.toLocaleString()} of ${DISPLAY_ROWS.length.toLocaleString()} (${threadRowCount.toLocaleString()} thread${threadRowCount === 1 ? '' : 's'}${looseCount ? ` + ${looseCount.toLocaleString()} item${looseCount === 1 ? '' : 's'}` : ''} · ${FILTERED.length.toLocaleString()} total)`;
  } else {
    $('resultInfo').textContent = `Showing ${slice.length.toLocaleString()} of ${FILTERED.length.toLocaleString()} items`;
  }
  $('resetFiltersBtn').hidden = !hasActiveFilters();
  const shareViewBtn = $('shareViewBtn');
  if (shareViewBtn) shareViewBtn.hidden = !isShareableState();
  const copyAllSavedBtn = $('copyAllSavedBtn');
  const copySavedMdBtn = $('copySavedMdBtn');
  const exportSavedJsonBtn = $('exportSavedJsonBtn');
  const clearSavedBtn = $('clearSavedBtn');
  const showSavedActions = currentType === 'saved' && FILTERED.length > 0;
  if (copyAllSavedBtn) {
    const codeCount = FILTERED.filter((it) => it.type !== 'preview' && it.code).length;
    copyAllSavedBtn.hidden = !showSavedActions || codeCount === 0;
    if (!copyAllSavedBtn.classList.contains('is-copied')) {
      const lbl = `Copy all codes (${codeCount})`;
      copyAllSavedBtn.textContent = lbl;
      copyAllSavedBtn.dataset.idleLabel = lbl;
    }
  }
  if (copySavedMdBtn) copySavedMdBtn.hidden = !showSavedActions;
  if (exportSavedJsonBtn) exportSavedJsonBtn.hidden = !showSavedActions;
  if (clearSavedBtn) {
    clearSavedBtn.hidden = !(currentType === 'saved' && savedKeys.size > 0);
  }

  const activeQuery = $('searchInput').value.trim();
  const emptyHtml = (currentType === 'saved' && savedKeys.size === 0 && !hasActiveFilters())
    ? `<div class="empty-state"><span class="empty-state-icon" aria-hidden="true">${STAR_SVG}</span><strong>No saved items yet</strong><span>Click the star on any card or inside Quick Look to build your personal loadout list.</span><button class="reset-btn" data-browse-all>Browse all codes</button></div>`
    : `<div class="empty-state"><span class="empty-state-icon" aria-hidden="true"><svg width="18" height="18" viewBox="230 -1708 1954 1973" fill="currentColor" stroke="none" aria-hidden="true"><path d="M230 -910C230 -470 588 -112 1028 -112C1202 -112 1361 -168 1492 -262L1984 231C2007 254 2037 265 2069 265C2137 265 2184 214 2184 147C2184 115 2172 86 2151 65L1662 -427C1765 -561 1826 -728 1826 -910C1826 -1350 1468 -1708 1028 -1708C588 -1708 230 -1350 230 -910ZM401 -910C401 -1256 682 -1537 1028 -1537C1374 -1537 1655 -1256 1655 -910C1655 -564 1374 -283 1028 -283C682 -283 401 -564 401 -910Z"/></svg></span><strong>${activeQuery ? `No matches for “${escapeHtml(activeQuery)}”` : 'No matching items'}</strong><span>${activeQuery ? 'Try a hex hash without <code>0x</code>, or filter with <code>type:outfit</code>, <code>has:3d</code>, <code>saved:1</code>.' : 'Try clearing your search or toggling different filters.'}</span><button class="reset-btn" data-reset-filters>Reset all filters</button></div>`;

  grid.innerHTML = slice.length ? slice.map((row) => {
    if (row.kind === 'thread') {
      THREAD_IMAGE_POOLS.set(row.source, {
        queue: [...row.backupImgs],
        tried: new Set(row.imgs),
        memberCount: row.members.length,
      });
      const thumbInner = row.imgs.length >= 2
        ? `<div class="thread-collage count-${row.imgs.length}">${row.imgs.map((u) => `<img src="${escapeHtml(u)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" />`).join('')}</div>`
        : row.imgs.length === 1
          ? `<img src="${escapeHtml(row.imgs[0])}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fallback="Thread · ${row.members.length} items" />`
          : `<div class="placeholder">Thread · ${row.members.length} items</div>`;
      const summary = summarizeThreadTypes(row.types);
      const imgMeta = row.withImg > 0 ? ` · ${row.withImg} img` : '';
      return `
        <article class="thread-card" tabindex="0" role="button" data-thread="${escapeHtml(row.source)}" aria-label="Open thread ${escapeHtml(row.title)} (${row.members.length} items)">
          <div class="card-thumb thread-thumb">
            ${thumbInner}
            <span class="badge thread">Thread</span>
            <span class="card-multi-badge">${row.members.length} items</span>
          </div>
          <div class="card-body">
            <div class="list-info">
              <div class="card-meta">
                <span>${escapeHtml(summary)}${escapeHtml(imgMeta)}</span>
              </div>
              <div class="card-title">${escapeHtml(row.title)}</div>
            </div>
            <div class="card-foot">
              <span class="thread-cta"><span>Browse thread</span>${ARROW_RIGHT_SVG}</span>
              <span class="view-pill">${row.withImg > 0 ? `${row.withImg} img` : 'Open'}</span>
            </div>
          </div>
        </article>
      `;
    }

    const it = row.item;
    const idx = row.idx;
    const itemKey = getItemKey(it);
    const isSaved = savedKeys.has(itemKey);
    const saveAria = isSaved ? 'Remove from saved' : 'Save item';
    const saveTitle = isSaved ? 'Remove from saved' : 'Save to list';
    const saveBtnThumb = `<button class="save-btn${isSaved ? ' is-saved' : ''}" type="button" data-save-key="${escapeHtml(itemKey)}" aria-pressed="${isSaved}" aria-label="${saveAria}" title="${saveTitle}">${STAR_SVG}</button>`;
    const saveBtnList = `<button class="save-btn save-btn--list${isSaved ? ' is-saved' : ''}" type="button" data-save-key="${escapeHtml(itemKey)}" aria-pressed="${isSaved}" aria-label="${saveAria}" title="${saveTitle}">${STAR_SVG}</button>`;
    const showImg = it.img && enabledImgSources.has(it.img_status);
    const badge = showImg && IMG_LABEL[it.img_status]
      ? `<span class="badge ${escapeHtml(it.img_status)}">${IMG_LABEL[it.img_status]}</span>`
      : '';
    const extraCount = (it.images && it.images.length > 1) ? it.images.length - 1 : 0;
    const multiBadge = showImg && extraCount > 0
      ? `<span class="card-multi-badge" title="${it.images.length} images">+${extraCount}</span>`
      : '';
    const thumbRight = `<div class="card-thumb-right">${multiBadge}${saveBtnThumb}</div>`;
    const thumb = showImg
      ? `<img src="${escapeHtml(it.img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fallback="${escapeHtml(it.category || TYPE_LABEL[it.type] || it.type)}" />${badge}${thumbRight}`
      : `<div class="placeholder">${escapeHtml(it.category || TYPE_LABEL[it.type] || it.type)}</div>${thumbRight}`;
    const tKey = getThreadKey(it);
    const threadCount = tKey ? (THREAD_TOTALS.get(tKey) || 0) : 0;
    const threadChip = (currentThread === null && threadCount >= 2)
      ? `<button class="card-thread-chip" type="button" data-open-thread="${escapeHtml(tKey)}" title="View all ${threadCount} items from ${escapeHtml(THREAD_LABELS.get(tKey) || cleanThreadName(it.source))}">${escapeHtml(THREAD_LABELS.get(tKey) || cleanThreadName(it.source))}</button>`
      : '';
    const statusDot = showImg && IMG_LABEL[it.img_status]
      ? `<span class="list-status-dot ${escapeHtml(it.img_status)}" title="${escapeHtml(IMG_LABEL[it.img_status])}"></span>`
      : '';
    const eyebrowParts = [TYPE_LABEL[it.type] || it.type];
    if (it.category) eyebrowParts.push(it.category);
    return `
      <article class="card" tabindex="0" role="button" data-idx="${idx}">
        <div class="card-thumb">${thumb}</div>
        <div class="card-body">
          <div class="list-info">
            <div class="card-meta">
              ${statusDot}
              <span class="card-eyebrow">${escapeHtml(eyebrowParts.join(' · '))}</span>
            </div>
            <div class="card-title">${escapeHtml(it.displayTitle)}</div>
            ${threadChip}
          </div>
          <div class="card-foot">
            ${it.type === 'preview'
              ? `<span class="code-pill code-pill--muted">No code</span><div class="card-foot-actions">${saveBtnList}<span class="view-pill">View</span></div>`
              : `<span class="code-pill" title="${escapeHtml(it.code)}">${escapeHtml(it.code)}</span><div class="card-foot-actions">${saveBtnList}<button class="copy-btn" data-copy="${escapeHtml(it.code)}">Copy</button></div>`
            }
          </div>
        </div>
      </article>
    `;
  }).join('') : emptyHtml;

  grid.querySelectorAll('.card-thumb img').forEach((img) => {
    img.addEventListener('error', () => {
      if (img.closest('.thread-thumb')) {
        handleThreadImageError(img);
        return;
      }
      const parent = img.parentElement;
      if (!parent) return;
      // Preserve .card-thumb-right (save button / multi-image badge) when image expires
      parent.querySelector('.badge')?.remove();
      parent.querySelector('.card-multi-badge')?.remove();
      const ph = document.createElement('div');
      ph.className = 'placeholder';
      ph.textContent = img.dataset.fallback || 'Unavailable';
      img.replaceWith(ph);
      const statusDot = img.closest('.card')?.querySelector('.list-status-dot');
      if (statusDot) statusDot.remove();
    }, { once: true });
  });

  $('loadMoreBtn').hidden = slice.length >= DISPLAY_ROWS.length;
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function setModalImage(url, status, altText = '') {
  const mImg = $('mImg');
  const mImgError = $('mImgError');
  const mImgNote = $('mImgNote');
  mImgError.hidden = true;
  mImg.hidden = false;
  mImg.alt = altText;
  mImg.onerror = () => {
    mImg.hidden = true;
    mImgError.hidden = false;
  };
  mImg.src = url;
  const note = IMG_NOTE[status] || '';
  mImgNote.textContent = note;
  mImgNote.hidden = !note;
}

function openModal(it, idx = -1) {
  currentModalIdx = idx;
  $('mPos').textContent = (idx >= 0 && FILTERED.length) ? `${idx + 1} / ${FILTERED.length}` : '';
  $('mPrev').disabled = idx <= 0;
  $('mNext').disabled = idx < 0 || idx >= FILTERED.length - 1;
  syncModalSaveBtn(it);
  const mSave = $('mSave');
  if (mSave) mSave.onclick = () => toggleSavedByKey(getItemKey(it));

  $('mTitle').textContent = it.displayTitle;
  $('mCode').textContent = it.code;
  const mCopy = $('mCopy');
  clearTimeout(mCopy._copyTm);
  mCopy.classList.remove('is-copied');
  mCopy.textContent = mCopy.dataset.idleLabel || 'Copy code';
  mCopy.onclick = () => copyText(it.code, mCopy);
  $('mCode').parentElement.hidden = it.type === 'preview';

  const badges = [`<span class="badge type">${escapeHtml(TYPE_LABEL[it.type] || it.type)}</span>`];
  if (it.isCommunity) badges.push('<span class="badge community">Community</span>');
  if (it.category) badges.push(`<span class="badge type">${escapeHtml(it.category)}</span>`);
  if (it.img_status && IMG_LABEL[it.img_status]) {
    badges.push(`<span class="badge ${escapeHtml(it.img_status)}">${IMG_LABEL[it.img_status]}</span>`);
  }
  $('mBadges').innerHTML = badges.join('');

  const imgWrap = $('mImgWrap');
  const gallery = (it.images && it.images.length) ? it.images : (it.img ? [{ url: it.img, status: it.img_status }] : []);
  currentModalGallery = gallery;
  currentModalGalleryIdx = 0;
  if (gallery.length) {
    imgWrap.hidden = false;
    setModalImage(gallery[0].url, gallery[0].status, it.displayTitle);
    let strip = imgWrap.querySelector('.gallery-strip');
    if (!strip) { strip = document.createElement('div'); strip.className = 'gallery-strip'; imgWrap.appendChild(strip); }
    if (gallery.length > 1) {
      strip.hidden = false;
      strip.innerHTML = gallery.map((g, gi) =>
        `<button class="gallery-thumb${gi === 0 ? ' active' : ''}" data-gidx="${gi}" data-gurl="${escapeHtml(g.url)}" data-gst="${escapeHtml(g.status)}" title="${IMG_LABEL[g.status] || ''}">
          <img src="${escapeHtml(g.url)}" alt="" referrerpolicy="no-referrer" />
          <span class="badge ${escapeHtml(g.status)}">${IMG_LABEL[g.status] || ''}</span>
        </button>`
      ).join('');
      strip.querySelectorAll('.gallery-thumb').forEach((btn) => {
        const gimg = btn.querySelector('img');
        if (gimg) gimg.addEventListener('error', () => { btn.hidden = true; }, { once: true });
        btn.onclick = () => {
          strip.querySelectorAll('.gallery-thumb').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          currentModalGalleryIdx = Number(btn.dataset.gidx) || 0;
          setModalImage(btn.dataset.gurl, btn.dataset.gst, it.displayTitle);
        };
      });
    } else {
      strip.hidden = true;
      strip.innerHTML = '';
    }
  } else {
    currentModalGallery = [];
    currentModalGalleryIdx = 0;
    imgWrap.hidden = true;
    $('mImg').removeAttribute('src');
  }

  const WHERE_TO_PASTE = {
    body: 'Paste in: Save Garage or Xeno → Body Sliders → Import code (NOT "Import a look")',
    outfit: 'Paste in: Save Garage → Wardrobe / Outfit Editor, or Xeno → Import a look',
    kerosene: 'Paste in: Save Garage → NPC Swap → Add a character (Kerosene), or Xeno → Import a look',
    hash: 'Paste in: Save Garage → NPC Swap → Custom Hash, or Xeno → Search box',
  };
  const XENO_ENTRY_POINT = {
    hash: 'Search box',
    outfit: 'Import a look',
    kerosene: 'Import a look',
    body: 'Body sliders',
  };
  const xenoBtn = (it.type !== 'preview' && XENO_ENTRY_POINT[it.type])
    ? `<button type="button" class="btn-secondary btn-xeno" id="mOpenXeno"><span>Open in Xeno</span>${EXTERNAL_ARROW_SVG}</button>`
    : '';
  const tKey = getThreadKey(it);
  const threadCount = tKey ? (THREAD_TOTALS.get(tKey) || 0) : 0;
  const threadBtn = threadCount >= 2 && currentThread !== tKey
    ? `<button type="button" class="btn-secondary btn-thread-view" data-modal-thread="${escapeHtml(tKey)}"><span>View thread (${threadCount})</span>${ARROW_RIGHT_SVG}</button>`
    : '';
  const dlink = it.discord_url
    ? `<a class="btn-secondary" href="${escapeHtml(it.discord_url)}" target="_blank" rel="noopener"><span>Open in Discord</span>${EXTERNAL_ARROW_SVG}</a>`
    : '';
  const myTokens = it.isCommunity ? loadMyTokens() : {};
  const canDeleteCommunity = it.isCommunity && (
    !it.remoteId ||
    Boolean(myTokens[it.remoteId]) ||
    Boolean(getAdminKey())
  );
  const deleteBtn = canDeleteCommunity
    ? `<button type="button" class="btn-secondary btn-danger-subtle" id="mDeleteCommunity">Delete submission</button>`
    : '';
  const actionsHtml = (xenoBtn || threadBtn || dlink || deleteBtn)
    ? `<div class="meta-action-row">${xenoBtn}${threadBtn}${dlink}${deleteBtn}</div>`
    : '';

  $('mMeta').innerHTML = `
    <div class="meta-cell"><span class="meta-k">Status</span><span class="meta-v">${escapeHtml(it.status)}</span></div>
    <div class="meta-cell"><span class="meta-k">Source</span><span class="meta-v" title="${escapeHtml(it.source || 'discord')}">${escapeHtml(cleanThreadName(it.source || 'discord'))}</span></div>
    <div class="meta-cell"><span class="meta-k">Mentions</span><span class="meta-v">${(it.count || 1).toLocaleString()}</span></div>
    ${actionsHtml}
  `;
  const mDeleteCommunity = $('mDeleteCommunity');
  if (mDeleteCommunity && it.isCommunity) {
    mDeleteCommunity.onclick = () => {
      if (!window.confirm(`Delete community submission "${it.displayTitle}"?`)) return;
      mDeleteCommunity.disabled = true;
      deleteCommunityItem(it).finally(() => {
        if (mDeleteCommunity.isConnected) mDeleteCommunity.disabled = false;
      });
    };
  }
  const mOpenXeno = $('mOpenXeno');
  if (mOpenXeno) {
    mOpenXeno.onclick = () => {
      const target = XENO_ENTRY_POINT[it.type] || 'Import a look';
      const toastMsg = `Copied — paste into Xeno → ${target}`;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(it.code).then(() => {
          showToast(toastMsg);
          mOpenXeno.classList.add('is-copied');
          clearTimeout(mOpenXeno._xTm);
          mOpenXeno._xTm = setTimeout(() => mOpenXeno.classList.remove('is-copied'), 1400);
        }).catch(() => {
          showToast(`Paste into Xeno → ${target}`);
        });
      } else {
        showToast(`Paste into Xeno → ${target}`);
      }
      window.open('https://build.xenoking.com/', '_blank', 'noopener,noreferrer');
    };
  }
  const pasteTip = WHERE_TO_PASTE[it.type] || '';
  const mPasteTip = $('mPasteTip');
  mPasteTip.textContent = pasteTip;
  mPasteTip.hidden = !pasteTip;

  const rawContext = cleanContextText(it);
  $('mContext').textContent = rawContext;
  $('mContext').hidden = !rawContext;

  const modal = $('detailModal');
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}

function stepModal(delta) {
  if (currentModalIdx < 0) return;
  const nextIdx = currentModalIdx + delta;
  if (nextIdx >= 0 && nextIdx < FILTERED.length) {
    openModal(FILTERED[nextIdx], nextIdx);
  }
}

/* ==========================================================================
   Fullscreen Lightbox — Apple Photos–Style Image Viewer
   ========================================================================== */

const LB_MIN_ZOOM = 0.5;
const LB_MAX_ZOOM = 6;
const LB_ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6];

const lbState = {
  zoom: 1,
  x: 0,
  y: 0,
  rot: 0,
  flipX: false,
  dragging: false,
  moved: false,
  pointerId: null,
  startX: 0,
  startY: 0,
  originX: 0,
  originY: 0,
  wheelTimer: null,
  gallery: [],
  index: 0,
  title: '',
};

function clampLbPan() {
  if (lbState.zoom <= 1.001) {
    lbState.x = 0;
    lbState.y = 0;
    return;
  }
  const stage = $('lbStage');
  const img = $('lbImg');
  if (!stage || !img) return;
  const maxX = Math.max(stage.clientWidth * 0.48, (img.offsetWidth * lbState.zoom) * 0.5);
  const maxY = Math.max(stage.clientHeight * 0.48, (img.offsetHeight * lbState.zoom) * 0.5);
  lbState.x = Math.max(-maxX, Math.min(maxX, lbState.x));
  lbState.y = Math.max(-maxY, Math.min(maxY, lbState.y));
}

function applyLbTransform(instant = false) {
  const stage = $('lbStage');
  const img = $('lbImg');
  if (!stage || !img) return;

  clampLbPan();
  if (instant) {
    stage.classList.add('is-instant');
  } else {
    stage.classList.remove('is-instant');
  }

  const sx = lbState.flipX ? -lbState.zoom : lbState.zoom;
  const sy = lbState.zoom;
  img.style.transform = `translate3d(${lbState.x}px, ${lbState.y}px, 0) scale(${sx}, ${sy}) rotate(${lbState.rot}deg)`;

  const pct = `${Math.round(lbState.zoom * 100)}%`;
  const chip = $('lbZoomChip');
  const resetBtn = $('lbReset');
  if (chip) chip.textContent = pct;
  if (resetBtn) resetBtn.textContent = pct;

  stage.classList.toggle('is-zoomed', lbState.zoom > 1.01);
  stage.classList.toggle('is-dragging', lbState.dragging);

  const flipBtn = $('lbFlipH');
  if (flipBtn) {
    flipBtn.classList.toggle('is-active', lbState.flipX);
    flipBtn.setAttribute('aria-pressed', String(lbState.flipX));
  }
}

function zoomLbTo(targetZoom, clientX = null, clientY = null, instant = false) {
  const next = Math.max(LB_MIN_ZOOM, Math.min(LB_MAX_ZOOM, targetZoom));
  const prev = lbState.zoom;
  if (Math.abs(next - prev) < 0.001) return;

  if (next <= 1.001) {
    lbState.zoom = next;
    lbState.x = 0;
    lbState.y = 0;
  } else if (clientX !== null && clientY !== null) {
    const stage = $('lbStage');
    const rect = stage.getBoundingClientRect();
    const px = clientX - (rect.left + rect.width / 2);
    const py = clientY - (rect.top + rect.height / 2);
    const ix = (px - lbState.x) / prev;
    const iy = (py - lbState.y) / prev;
    lbState.zoom = next;
    lbState.x = px - ix * next;
    lbState.y = py - iy * next;
  } else {
    const ratio = next / prev;
    lbState.zoom = next;
    lbState.x *= ratio;
    lbState.y *= ratio;
  }

  applyLbTransform(instant);
}

function stepLbZoom(dir) {
  const cur = lbState.zoom;
  if (dir > 0) {
    const next = LB_ZOOM_STEPS.find((z) => z > cur + 0.02) ?? LB_MAX_ZOOM;
    zoomLbTo(next, null, null, false);
  } else {
    const next = [...LB_ZOOM_STEPS].reverse().find((z) => z < cur - 0.02) ?? LB_MIN_ZOOM;
    zoomLbTo(next, null, null, false);
  }
}

function resetLbView(instant = false) {
  lbState.zoom = 1;
  lbState.x = 0;
  lbState.y = 0;
  lbState.rot = 0;
  lbState.flipX = false;
  lbState.dragging = false;
  applyLbTransform(instant);
}

function syncModalFromLightbox() {
  const g = lbState.gallery[lbState.index];
  if (!g) return;
  currentModalGalleryIdx = lbState.index;
  setModalImage(g.url, g.status, lbState.title);
  const strip = $('mImgWrap')?.querySelector('.gallery-strip');
  if (strip) {
    strip.querySelectorAll('.gallery-thumb').forEach((b, i) => {
      b.classList.toggle('active', i === lbState.index);
    });
  }
}

function renderLbImage() {
  const g = lbState.gallery[lbState.index];
  if (!g) return;

  resetLbView(true);

  const img = $('lbImg');
  const errBox = $('lbError');
  const errLink = $('lbErrorLink');
  const dims = $('lbDims');
  const badge = $('lbBadge');
  const idxChip = $('lbIndex');
  const openOrig = $('lbOpenOrig');

  errBox.hidden = true;
  img.hidden = false;
  dims.hidden = true;
  dims.textContent = '';

  const label = IMG_LABEL[g.status] || '';
  if (label) {
    badge.hidden = false;
    badge.className = `badge ${g.status}`;
    badge.textContent = label;
  } else {
    badge.hidden = true;
  }

  const total = lbState.gallery.length;
  if (total > 1) {
    idxChip.hidden = false;
    idxChip.textContent = `${lbState.index + 1} / ${total}`;
  } else {
    idxChip.hidden = true;
  }

  if (openOrig) openOrig.href = g.url;
  if (errLink) errLink.href = g.url;

  const prevBtn = $('lbPrev');
  const nextBtn = $('lbNext');
  if (prevBtn && nextBtn) {
    prevBtn.hidden = total <= 1;
    nextBtn.hidden = total <= 1;
    prevBtn.disabled = lbState.index <= 0;
    nextBtn.disabled = lbState.index >= total - 1;
  }

  const thumbs = $('lbThumbs');
  if (thumbs) {
    if (total > 1) {
      thumbs.hidden = false;
      if (thumbs.childElementCount !== total) {
        thumbs.innerHTML = lbState.gallery.map((item, i) =>
          `<button type="button" class="lb-thumb${i === lbState.index ? ' active' : ''}" data-lb-idx="${i}" aria-label="View image ${i + 1}">
            <img src="${escapeHtml(item.url)}" alt="" referrerpolicy="no-referrer" />
          </button>`
        ).join('');
        thumbs.querySelectorAll('.lb-thumb img').forEach((timg) => {
          timg.addEventListener('error', () => {
            const btn = timg.closest('.lb-thumb');
            if (btn) btn.hidden = true;
          }, { once: true });
        });
      } else {
        thumbs.querySelectorAll('.lb-thumb').forEach((b, i) => {
          b.classList.toggle('active', i === lbState.index);
        });
      }
      const activeThumb = thumbs.querySelector('.lb-thumb.active');
      activeThumb?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    } else {
      thumbs.hidden = true;
      thumbs.innerHTML = '';
    }
  }

  img.alt = lbState.title;
  img.onload = () => {
    if (img.naturalWidth && img.naturalHeight) {
      dims.textContent = `${img.naturalWidth} × ${img.naturalHeight}`;
      dims.hidden = false;
    }
  };
  img.onerror = () => {
    img.hidden = true;
    errBox.hidden = false;
    dims.hidden = true;
  };
  img.src = g.url;
  if (img.complete && img.naturalWidth && img.naturalHeight) {
    dims.textContent = `${img.naturalWidth} × ${img.naturalHeight}`;
    dims.hidden = false;
  }

  // Keep modal thumbnail & hero image in sync behind the lightbox
  syncModalFromLightbox();
}

function openLightbox(startIdx = currentModalGalleryIdx) {
  const modal = $('detailModal');
  if (!modal || !modal.open) return;
  if (!currentModalGallery.length) return;
  if ($('mImgWrap')?.hidden) return;

  lbState.gallery = currentModalGallery;
  lbState.index = Math.max(0, Math.min(currentModalGallery.length - 1, startIdx));
  lbState.title = $('mTitle')?.textContent || '';

  const titleEl = $('lbTitle');
  if (titleEl) titleEl.textContent = lbState.title;

  const thumbs = $('lbThumbs');
  if (thumbs) thumbs.innerHTML = '';

  const lb = $('lightbox');
  if (!lb.open) lb.showModal();
  renderLbImage();
}

function closeLightbox() {
  const lb = $('lightbox');
  if (lb && lb.open) lb.close();
  const lbToast = $('lbToast');
  if (lbToast) lbToast.hidden = true;
  lbState.dragging = false;
}

function stepLightbox(delta) {
  if (!lbState.gallery.length) return;
  const next = lbState.index + delta;
  if (next < 0 || next >= lbState.gallery.length) return;
  lbState.index = next;
  renderLbImage();
}

async function downloadLbImage() {
  const g = lbState.gallery[lbState.index];
  if (!g || !g.url) return;
  try {
    const res = await fetch(g.url, { mode: 'cors' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const urlObj = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const cleanName = (lbState.title || 'gta6-db-image')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48) || 'gta6-db-image';
    const ext = (blob.type.split('/')[1] || 'png').replace(/[^a-z0-9]/gi, '').slice(0, 5) || 'png';
    a.href = urlObj;
    a.download = `${cleanName}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(urlObj), 4000);
    showToast('Download started');
  } catch (_) {
    window.open(g.url, '_blank', 'noopener,noreferrer');
    showToast('Opened original (CORS blocked direct save)');
  }
}

function updateTopStats() {
  if (currentType === 'guides') {
    const crit = GUIDES.filter((g) => g.severity === 'critical').length;
    const fixes = GUIDES.filter((g) => g.severity === 'fix').length;
    $('topStats').innerHTML = [
      `<span class="stat-item"><span class="stat-dot unverified_ref"></span>${GUIDES.length} verified guides</span>`,
      `<span class="stat-sep">·</span>`,
      `<span class="stat-item"><span class="stat-dot xeno_3d"></span>${fixes} workarounds</span>`,
      `<span class="stat-sep">·</span>`,
      `<span class="stat-item">${crit} critical</span>`,
    ].join('');
    return;
  }
  const scope = ALL.filter((it) => {
    if (currentType === 'saved') return savedKeys.has(getItemKey(it));
    return currentType === 'all' ? it.type !== 'preview' : it.type === currentType;
  });
  const sc = { xeno_3d: 0, ingame: 0, unverified_ref: 0 };
  for (const it of scope) {
    if (it.img && sc[it.img_status] !== undefined) sc[it.img_status]++;
  }
  const scopeLabel = currentType === 'all'
    ? 'in All (excl. previews)'
    : currentType === 'saved'
      ? 'in Saved'
      : `in ${TYPE_LABEL[currentType] || currentType}`;
  const parts = [];
  if (currentType === 'preview') {
    parts.push(
      `<span class="stat-item" title="${sc.ingame.toLocaleString()} preview screenshots in Looking For / Previews (${CATALOG_IMG_TOTALS.ingame.toLocaleString()} in-game across full catalog)"><span class="stat-dot ingame"></span>${sc.ingame.toLocaleString()} previews</span>`
    );
  } else {
    parts.push(
      `<span class="stat-item" title="${sc.xeno_3d.toLocaleString()} verified 3D renders ${scopeLabel} (${CATALOG_IMG_TOTALS.xeno_3d.toLocaleString()} total in catalog)"><span class="stat-dot xeno_3d"></span>${sc.xeno_3d.toLocaleString()} 3D</span>`,
      `<span class="stat-sep">·</span>`,
      `<span class="stat-item" title="${sc.ingame.toLocaleString()} in-game screenshots ${scopeLabel} (${CATALOG_IMG_TOTALS.ingame.toLocaleString()} across catalog incl. ${CATALOG_IMG_TOTALS.preview.toLocaleString()} previews)"><span class="stat-dot ingame"></span>${sc.ingame.toLocaleString()} in-game</span>`,
      `<span class="stat-sep">·</span>`,
      `<span class="stat-item" title="${sc.unverified_ref.toLocaleString()} unverified Discord ref images ${scopeLabel} (${CATALOG_IMG_TOTALS.unverified_ref.toLocaleString()} total in catalog)"><span class="stat-dot unverified_ref"></span>${sc.unverified_ref.toLocaleString()} ref</span>`
    );
  }
  $('topStats').innerHTML = parts.join('');
}

function updateCountsFromData() {
  const counts = { hash: 0, outfit: 0, body: 0, kerosene: 0, preview: 0, xeno_3d: 0, ingame: 0, unverified_ref: 0 };
  for (const it of ALL) {
    if (counts[it.type] !== undefined) counts[it.type]++;
    if (it.img && counts[it.img_status] !== undefined) counts[it.img_status]++;
  }
  CATALOG_IMG_TOTALS = {
    xeno_3d: counts.xeno_3d,
    ingame: counts.ingame,
    unverified_ref: counts.unverified_ref,
    preview: counts.preview,
  };
  const allShownCount = ALL.length - counts.preview;
  const totalBadge = $('totalBadge');
  totalBadge.textContent = `${allShownCount.toLocaleString()} items`;
  totalBadge.title = `${ALL.length.toLocaleString()} total entries in catalog.json (${allShownCount.toLocaleString()} coded + ${counts.preview.toLocaleString()} previews)`;
  updateTopStats();
  $('c-all').textContent = allShownCount.toLocaleString();
  $('c-hash').textContent = counts.hash.toLocaleString();
  $('c-outfit').textContent = counts.outfit.toLocaleString();
  $('c-body').textContent = counts.body.toLocaleString();
  $('c-kerosene').textContent = counts.kerosene.toLocaleString();
  if ($('c-preview')) $('c-preview').textContent = counts.preview.toLocaleString();
  if ($('c-guides')) $('c-guides').textContent = GUIDES.length.toLocaleString();
  updateSavedCount();
}

async function init() {
  const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
  const kbdLabel = isMac ? '⌘K' : 'Ctrl K';
  const kbdEl = $('searchKbd');
  const kbdHintEl = $('searchKbdHint');
  if (kbdEl) kbdEl.textContent = kbdLabel;
  if (kbdHintEl) kbdHintEl.textContent = kbdLabel;

  loadSavedKeys();
  loadCommunityItems();
  loadViewMode();
  updateViewToggleUI();
  updateSavedCount();
  updateCommunityExportUI();
  updateAdminToggleUI();
  try {
    const [catalogRes, remoteCommunity] = await Promise.all([
      fetch('data/catalog.json?v=5'),
      fetchRemoteCommunityItems(),
    ]);
    if (!catalogRes.ok) throw new Error(`HTTP ${catalogRes.status}`);
    const data = await catalogRes.json();
    if (Array.isArray(remoteCommunity)) {
      const localOnly = COMMUNITY_ITEMS.filter((it) => !it.remoteId);
      const remoteCodes = new Set(remoteCommunity.map((r) => `${r.type}|${r.code}`));
      const uniqueLocal = localOnly.filter((it) => !remoteCodes.has(`${it.type}|${it.code}`));
      COMMUNITY_ITEMS = [...remoteCommunity, ...uniqueLocal];
    }
    THREAD_TOTALS = new Map();
    THREAD_LABELS = new Map();
    BASE_ITEMS = (data.items || []).map((it) => {
      const displayTitle = cleanDisplayTitle(it);
      const threadKey = isThreadSource(it.source) ? normalizeThreadKey(it.source) : '';
      if (threadKey) {
        THREAD_TOTALS.set(threadKey, (THREAD_TOTALS.get(threadKey) || 0) + 1);
        THREAD_LABELS.set(threadKey, pickCanonicalThreadLabel(THREAD_LABELS.get(threadKey), it.source));
      }
      return { ...it, displayTitle, threadKey };
    });
    rebuildAllItems();
    updateCountsFromData();
    applyStateFromHash();
    renderCatbar();
    applyFilters('replace');
  } catch (err) {
    $('totalBadge').textContent = 'Load failed';
    $('grid').innerHTML = `<div class="empty-state"><strong>Could not load catalog.json</strong><span>${escapeHtml(err.message || 'Check that the local server is running.')}</span></div>`;
  }
}

document.addEventListener('click', (e) => {
  const saveBtn = e.target.closest('[data-save-key]');
  if (saveBtn) {
    e.stopPropagation();
    toggleSavedByKey(saveBtn.dataset.saveKey);
    return;
  }

  if (e.target.closest('[data-browse-all]')) {
    const allTab = document.querySelector('.tab[data-type="all"]');
    if (allTab) allTab.click();
    return;
  }

  const viewBtn = e.target.closest('.view-btn[data-view]');
  if (viewBtn) {
    setViewMode(viewBtn.dataset.view, 'replace');
    return;
  }

  const guideCopyBtn = e.target.closest('.guide-copy-chip[data-copy-guide]');
  if (guideCopyBtn) {
    e.stopPropagation();
    const val = guideCopyBtn.dataset.copyGuide;
    navigator.clipboard?.writeText(val).then(() => {
      showToast('Copied value');
      guideCopyBtn.classList.add('is-copied');
      clearTimeout(guideCopyBtn._gcTm);
      guideCopyBtn._gcTm = setTimeout(() => guideCopyBtn.classList.remove('is-copied'), 1300);
    }).catch(() => showToast('Copy failed'));
    return;
  }

  const copyBtn = e.target.closest('.copy-btn');
  if (copyBtn) { e.stopPropagation(); copyText(copyBtn.dataset.copy, copyBtn); return; }

  if (e.target.closest('[data-reset-filters]')) { resetFilters(); return; }

  const openThreadBtn = e.target.closest('[data-open-thread]');
  if (openThreadBtn) {
    e.stopPropagation();
    openThread(openThreadBtn.dataset.openThread);
    return;
  }

  const modalThreadBtn = e.target.closest('[data-modal-thread]');
  if (modalThreadBtn) {
    $('detailModal').close();
    openThread(modalThreadBtn.dataset.modalThread);
    return;
  }

  const threadCard = e.target.closest('.thread-card');
  if (threadCard) {
    openThread(threadCard.dataset.thread);
    return;
  }

  const card = e.target.closest('.card');
  if (card) {
    const idx = Number(card.dataset.idx);
    const it = FILTERED[idx];
    if (it) openModal(it, idx);
    return;
  }

  const tab = e.target.closest('.tab');
  if (tab) {
    document.querySelectorAll('.tab').forEach((t) => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    currentType = tab.dataset.type;
    currentCat = 'all';
    currentThread = null;
    renderCatbar();
    applyFilters('push');
    return;
  }

  const chip = e.target.closest('.cat-chip');
  if (chip) {
    document.querySelectorAll('.cat-chip').forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    currentCat = chip.dataset.cat;
    applyFilters();
    return;
  }

  const tglGroup = e.target.closest('#tglGroup');
  if (tglGroup) {
    groupThreads = !groupThreads;
    tglGroup.classList.toggle('active', groupThreads);
    tglGroup.setAttribute('aria-pressed', String(groupThreads));
    if (groupThreads) currentThread = null;
    applyFilters();
    return;
  }

  const tgl = e.target.closest('.toggle-pill[data-src]');
  if (tgl) {
    const src = tgl.dataset.src;
    if (enabledImgSources.has(src)) {
      enabledImgSources.delete(src);
      tgl.classList.remove('active');
      tgl.setAttribute('aria-pressed', 'false');
    } else {
      enabledImgSources.add(src);
      tgl.classList.add('active');
      tgl.setAttribute('aria-pressed', 'true');
    }
    applyFilters();
  }
});

let searchTimer;
const searchInputEl = $('searchInput');
searchInputEl.addEventListener('input', () => {
  setSearchHintsOpen(!searchInputEl.value.trim());
  updateSearchUI(null);
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => applyFilters('replace'), 80);
});
searchInputEl.addEventListener('focus', () => {
  if (!searchInputEl.value.trim()) setSearchHintsOpen(true);
});
searchInputEl.addEventListener('blur', () => {
  setTimeout(() => setSearchHintsOpen(false), 120);
});
$('searchClear')?.addEventListener('click', () => {
  searchInputEl.value = '';
  applyFilters('replace');
  searchInputEl.focus();
  setSearchHintsOpen(true);
});
$('searchHints')?.addEventListener('mousedown', (e) => {
  const chip = e.target.closest('.search-hint-chip[data-op]');
  if (!chip) return;
  e.preventDefault();
  const op = chip.dataset.op;
  const cur = searchInputEl.value.trim();
  searchInputEl.value = cur ? `${cur} ${op} ` : `${op} `;
  setSearchHintsOpen(false);
  searchInputEl.focus();
  applyFilters('replace');
});
$('brandHomeBtn')?.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach((t) => {
    const active = t.dataset.type === 'all';
    t.classList.toggle('active', active);
    t.setAttribute('aria-selected', String(active));
  });
  currentType = 'all';
  resetFilters();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
const scrollTopBtn = $('scrollTopBtn');
if (scrollTopBtn) {
  let scrollTick = false;
  window.addEventListener('scroll', () => {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(() => {
      scrollTopBtn.hidden = window.scrollY < 600;
      scrollTick = false;
    });
  }, { passive: true });
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
$('resetFiltersBtn').addEventListener('click', resetFilters);
$('threadBackBtn').addEventListener('click', exitThread);
$('threadShareBtn')?.addEventListener('click', (e) => copyShareLink(e.currentTarget));
$('shareViewBtn')?.addEventListener('click', (e) => copyShareLink(e.currentTarget));
$('copyAllSavedBtn')?.addEventListener('click', (e) => {
  const codes = FILTERED.filter((it) => it.type !== 'preview' && it.code).map((it) => it.code);
  if (!codes.length) return;
  copyText(codes.join('\n'), e.currentTarget, `Copied ${codes.length} code${codes.length === 1 ? '' : 's'}`);
});
$('copySavedMdBtn')?.addEventListener('click', (e) => {
  if (!FILTERED.length) return;
  const md = buildSavedDiscordMarkdown(FILTERED);
  copyText(md, e.currentTarget, `Copied Discord Markdown (${FILTERED.length})`);
});
$('exportSavedJsonBtn')?.addEventListener('click', () => {
  if (!FILTERED.length) return;
  exportSavedAsJson(FILTERED);
});
$('clearSavedBtn')?.addEventListener('click', () => {
  if (!savedKeys.size) return;
  if (!window.confirm(`Clear all ${savedKeys.size} saved item${savedKeys.size === 1 ? '' : 's'}?`)) return;
  savedKeys.clear();
  persistSavedKeys();
  updateSavedCount();
  renderCatbar();
  applyFilters('replace');
  showToast('Cleared saved list');
});
window.addEventListener('hashchange', () => {
  if (!ALL.length) return;
  applyStateFromHash();
  renderCatbar();
  applyFilters('replace');
});
$('fltNamed').addEventListener('change', () => applyFilters('replace'));
$('fltImg').addEventListener('change', () => applyFilters('replace'));
$('genderSelect').addEventListener('change', () => applyFilters('replace'));
$('sortSelect').addEventListener('change', () => applyFilters('replace'));
$('loadMoreBtn').addEventListener('click', () => { renderLimit += 90; renderGrid(); });
$('mPrev').addEventListener('click', () => stepModal(-1));
$('mNext').addEventListener('click', () => stepModal(1));
$('mClose').addEventListener('click', () => $('detailModal').close());
$('mImg')?.addEventListener('click', () => openLightbox(currentModalGalleryIdx));
$('mExpandBtn')?.addEventListener('click', (e) => { e.stopPropagation(); openLightbox(currentModalGalleryIdx); });
$('detailModal').addEventListener('click', (e) => { if (e.target === $('detailModal')) $('detailModal').close(); });
$('detailModal').addEventListener('close', () => {
  closeLightbox();
  currentModalIdx = -1;
});

/* Lightbox event bindings */
$('lightbox').addEventListener('cancel', (e) => {
  e.preventDefault();
  e.stopPropagation();
  closeLightbox();
});
$('lbClose').addEventListener('click', closeLightbox);
$('lbPrev').addEventListener('click', () => stepLightbox(-1));
$('lbNext').addEventListener('click', () => stepLightbox(1));
$('lbZoomIn').addEventListener('click', () => stepLbZoom(1));
$('lbZoomOut').addEventListener('click', () => stepLbZoom(-1));
$('lbReset').addEventListener('click', () => resetLbView(false));
$('lbRotLeft').addEventListener('click', () => { lbState.rot -= 90; applyLbTransform(false); });
$('lbRotRight').addEventListener('click', () => { lbState.rot += 90; applyLbTransform(false); });
$('lbFlipH').addEventListener('click', () => { lbState.flipX = !lbState.flipX; applyLbTransform(false); });
$('lbCopyUrl').addEventListener('click', (e) => {
  const g = lbState.gallery[lbState.index];
  if (!g || !g.url) return;
  const btn = e.currentTarget;
  navigator.clipboard?.writeText(g.url).then(() => {
    showToast('Image URL copied');
    btn.classList.add('is-copied');
    clearTimeout(btn._cpTm);
    btn._cpTm = setTimeout(() => btn.classList.remove('is-copied'), 1200);
  }).catch(() => {
    showToast('Copy failed');
  });
});
$('lbDownload').addEventListener('click', downloadLbImage);
$('lbThumbs').addEventListener('click', (e) => {
  const btn = e.target.closest('.lb-thumb[data-lb-idx]');
  if (!btn) return;
  const next = Number(btn.dataset.lbIdx);
  if (!Number.isNaN(next) && next !== lbState.index) {
    lbState.index = next;
    renderLbImage();
  }
});

$('lbStage').addEventListener('wheel', (e) => {
  if (!$('lightbox').open || $('lbImg').hidden) return;
  e.preventDefault();
  const factor = Math.exp(-e.deltaY * 0.0018);
  zoomLbTo(lbState.zoom * factor, e.clientX, e.clientY, true);
  clearTimeout(lbState.wheelTimer);
  lbState.wheelTimer = setTimeout(() => {
    $('lbStage')?.classList.remove('is-instant');
  }, 120);
}, { passive: false });

$('lbStage').addEventListener('dblclick', (e) => {
  if (e.target !== $('lbImg')) return;
  if (lbState.zoom > 1.05) {
    zoomLbTo(1, null, null, false);
  } else {
    zoomLbTo(2.5, e.clientX, e.clientY, false);
  }
});

$('lbStage').addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  if (e.target !== $('lbImg') && e.target !== $('lbStage')) return;
  if (e.target === $('lbStage')) {
    lbState.moved = false;
    return;
  }
  if (lbState.zoom <= 1.01) return;
  lbState.dragging = true;
  lbState.moved = false;
  lbState.pointerId = e.pointerId;
  lbState.startX = e.clientX;
  lbState.startY = e.clientY;
  lbState.originX = lbState.x;
  lbState.originY = lbState.y;
  $('lbImg').setPointerCapture(e.pointerId);
  applyLbTransform(true);
});

$('lbStage').addEventListener('pointermove', (e) => {
  if (!lbState.dragging || e.pointerId !== lbState.pointerId) return;
  const dx = e.clientX - lbState.startX;
  const dy = e.clientY - lbState.startY;
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) lbState.moved = true;
  lbState.x = lbState.originX + dx;
  lbState.y = lbState.originY + dy;
  applyLbTransform(true);
});

function endLbDrag(e) {
  if (!lbState.dragging) return;
  if (e && lbState.pointerId !== null) {
    try { $('lbImg').releasePointerCapture(lbState.pointerId); } catch (_) {}
  }
  lbState.dragging = false;
  lbState.pointerId = null;
  applyLbTransform(false);
}
$('lbStage').addEventListener('pointerup', endLbDrag);
$('lbStage').addEventListener('pointercancel', endLbDrag);

$('lbStage').addEventListener('click', (e) => {
  if (e.target === $('lbStage') && !lbState.moved) {
    closeLightbox();
  }
});

document.addEventListener('keydown', (e) => {
  const lb = $('lightbox');
  if (lb && lb.open) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepLightbox(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepLightbox(1);
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      stepLbZoom(1);
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      stepLbZoom(-1);
    } else if (e.key === '0') {
      e.preventDefault();
      resetLbView(false);
    } else if (e.key === 'r' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      lbState.rot += 90;
      applyLbTransform(false);
    } else if (e.key === 'R' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      lbState.rot -= 90;
      applyLbTransform(false);
    } else if ((e.key === 'h' || e.key === 'H' || e.key === 'm' || e.key === 'M') && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      lbState.flipX = !lbState.flipX;
      applyLbTransform(false);
    } else if ((e.key === 'f' || e.key === 'F') && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      closeLightbox();
    } else if ((e.key === 'z' || e.key === 'Z') && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      zoomLbTo(lbState.zoom > 1.05 ? 1 : 2.5, null, null, false);
    }
    return;
  }

  const modal = $('detailModal');
  if (modal.open) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); stepModal(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); stepModal(1); }
    else if ((e.key === 'z' || e.key === 'Z' || e.key === 'f' || e.key === 'F') && !e.metaKey && !e.ctrlKey && !e.altKey) {
      if (currentModalGallery.length && !$('mImgWrap')?.hidden) {
        e.preventDefault();
        openLightbox(currentModalGalleryIdx);
      }
    }
    else if ((e.key === 'c' || e.key === 'C') && !e.metaKey && !e.ctrlKey && !e.altKey) {
      if (currentModalIdx >= 0 && FILTERED[currentModalIdx] && FILTERED[currentModalIdx].type !== 'preview') {
        e.preventDefault();
        copyText(FILTERED[currentModalIdx].code, $('mCopy'));
      }
    }
    else if ((e.key === 's' || e.key === 'S') && !e.metaKey && !e.ctrlKey && !e.altKey) {
      if (currentModalIdx >= 0 && FILTERED[currentModalIdx]) {
        e.preventDefault();
        toggleSavedByKey(getItemKey(FILTERED[currentModalIdx]));
      }
    }
    return;
  }
  const submitModalEl = $('submitModal');
  if (submitModalEl && submitModalEl.open) {
    return;
  }
  const active = document.activeElement;
  const tag = active?.tagName;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    const s = $('searchInput');
    s.focus();
    s.select();
    if (!s.value.trim()) setSearchHintsOpen(true);
    return;
  }
  if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
    e.preventDefault();
    $('searchInput').focus();
    return;
  }
  if ((e.key === 'g' || e.key === 'G') && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    setViewMode(viewMode === 'grid' ? 'list' : 'grid', 'replace');
    return;
  }
  if (e.key === 'Escape') {
    if (tag === 'INPUT' && active.id === 'searchInput') {
      e.preventDefault();
      if (active.value) {
        active.value = '';
        applyFilters('replace');
        setSearchHintsOpen(true);
      } else {
        setSearchHintsOpen(false);
        active.blur();
      }
    } else if (currentThread !== null) {
      exitThread();
    }
    return;
  }
  if ((e.key === 'Enter' || e.key === ' ') && active?.matches('.card, .thread-card')) {
    e.preventDefault();
    active.click();
  }
});

/* ==========================================================================
   Community Upload / Submit Modal Logic
   ========================================================================== */

let pendingUploadDataUrl = '';
let pendingUploadMeta = '';

function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function setSubmitError(msg) {
  const errEl = $('subError');
  if (!errEl) return;
  if (msg) {
    errEl.textContent = msg;
    errEl.hidden = false;
  } else {
    errEl.textContent = '';
    errEl.hidden = true;
  }
}

function updateSubmitPreview(src, metaText = '') {
  const wrap = $('subPreviewWrap');
  const img = $('subPreviewImg');
  const meta = $('subPreviewMeta');
  if (!wrap || !img) return;
  if (!src) {
    wrap.hidden = true;
    img.removeAttribute('src');
    if (meta) meta.textContent = '';
    return;
  }
  img.onerror = () => {
    if (meta) meta.textContent = 'Could not load image preview';
  };
  img.onload = () => {
    if (meta && !metaText && img.naturalWidth) {
      meta.textContent = `${img.naturalWidth} × ${img.naturalHeight} · URL`;
    }
  };
  img.src = src;
  if (meta) meta.textContent = metaText || 'Loading preview…';
  wrap.hidden = false;
}

function clearSubmitImage() {
  pendingUploadDataUrl = '';
  pendingUploadMeta = '';
  const fileEl = $('subFile');
  if (fileEl) fileEl.value = '';
  const urlEl = $('subImgUrl');
  if (urlEl) urlEl.value = '';
  updateSubmitPreview('', '');
}

function compressImageFile(file, maxDim = 1024) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please choose a valid image file.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode image file.'));
      img.onload = () => {
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (w > maxDim || h > maxDim) {
          if (w >= h) {
            h = Math.max(1, Math.round((h * maxDim) / w));
            w = maxDim;
          } else {
            w = Math.max(1, Math.round((w * maxDim) / h));
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas is unavailable in this browser.'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        let dataUrl = canvas.toDataURL('image/webp', 0.82);
        let fmt = 'WebP';
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          fmt = 'JPEG';
        }
        const approxBytes = Math.round(((dataUrl.length - dataUrl.indexOf(',') - 1) * 3) / 4);
        resolve({ dataUrl, width: w, height: h, bytes: approxBytes, format: fmt });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function handleSubmitImageFile(file) {
  setSubmitError('');
  try {
    const result = await compressImageFile(file, 1024);
    pendingUploadDataUrl = result.dataUrl;
    pendingUploadMeta = `${result.width} × ${result.height} · ${result.format} · ${formatBytes(result.bytes)}`;
    const urlEl = $('subImgUrl');
    if (urlEl) urlEl.value = '';
    updateSubmitPreview(pendingUploadDataUrl, pendingUploadMeta);
  } catch (err) {
    setSubmitError(err.message || 'Image processing failed.');
  }
}

function openSubmitModal() {
  setSubmitError('');
  updateCommunityExportUI();
  const modal = $('submitModal');
  if (!modal) return;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  setTimeout(() => $('subCode')?.focus(), 40);
}

function resetSubmitForm() {
  const form = $('submitForm');
  if (form) form.reset();
  clearSubmitImage();
  setSubmitError('');
}

$('openSubmitBtn')?.addEventListener('click', openSubmitModal);
$('subCloseBtn')?.addEventListener('click', () => $('submitModal')?.close());
$('subCancelBtn')?.addEventListener('click', () => $('submitModal')?.close());
$('subExportBtn')?.addEventListener('click', exportCommunityJson);
$('submitModal')?.addEventListener('click', (e) => {
  if (e.target === $('submitModal')) $('submitModal').close();
});

const subDropzone = $('subDropzone');
const subFileInput = $('subFile');
if (subDropzone && subFileInput) {
  subDropzone.addEventListener('click', () => subFileInput.click());
  subDropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      subFileInput.click();
    }
  });
  subFileInput.addEventListener('change', () => {
    const file = subFileInput.files?.[0];
    if (file) handleSubmitImageFile(file);
  });
  ['dragenter', 'dragover'].forEach((evt) => {
    subDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      subDropzone.classList.add('is-dragover');
    });
  });
  ['dragleave', 'drop'].forEach((evt) => {
    subDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      subDropzone.classList.remove('is-dragover');
    });
  });
  subDropzone.addEventListener('drop', (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (file) handleSubmitImageFile(file);
  });
}

$('subImgUrl')?.addEventListener('input', (e) => {
  const val = e.target.value.trim();
  if (val) {
    pendingUploadDataUrl = '';
    pendingUploadMeta = '';
    if (subFileInput) subFileInput.value = '';
    updateSubmitPreview(val, '');
  } else if (!pendingUploadDataUrl) {
    updateSubmitPreview('', '');
  }
});

$('subClearImg')?.addEventListener('click', clearSubmitImage);

$('submitForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  setSubmitError('');

  const typeInput = document.querySelector('input[name="subType"]:checked');
  const type = typeInput ? typeInput.value : 'hash';
  const code = ($('subCode')?.value || '').trim();
  const title = ($('subTitle')?.value || '').trim();
  const rawCat = ($('subCategory')?.value || '').trim();
  const character = ($('subCharacter')?.value || 'all').trim();
  const notes = ($('subNotes')?.value || '').trim();
  const imgUrl = ($('subImgUrl')?.value || '').trim();

  if (!code) {
    setSubmitError('Code is required.');
    $('subCode')?.focus();
    return;
  }
  if (!title) {
    setSubmitError('Title / Name is required.');
    $('subTitle')?.focus();
    return;
  }

  let finalImg = pendingUploadDataUrl || '';
  if (!finalImg && imgUrl) {
    if (!/^https?:\/\//i.test(imgUrl) && !/^data:image\//i.test(imgUrl)) {
      setSubmitError('Image URL must start with http:// or https://');
      $('subImgUrl')?.focus();
      return;
    }
    finalImg = imgUrl;
  }

  let category = rawCat;
  if (character && character !== 'all') {
    category = category ? `${character} · ${category}` : character;
  }
  const gender = character === 'Lucia' ? 'female' : (character === 'Jason' ? 'male' : null);

  const saveBtn = $('subSaveBtn');
  const origSaveLabel = saveBtn ? saveBtn.textContent : 'Save to Catalog';
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.textContent = 'Submitting…';
  }

  let newItem = null;
  let savedRemotely = false;
  try {
    const deleteToken = (crypto && typeof crypto.randomUUID === 'function')
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
    const deleteTokenHash = await sha256Hex(deleteToken);

    const res = await fetch(`${SUPABASE_URL}/rest/v1/submissions`, {
      method: 'POST',
      headers: supabaseHeaders({
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      }),
      body: JSON.stringify({
        type,
        code,
        name: title,
        category: category || null,
        gender,
        context: notes || null,
        img: finalImg || null,
        delete_token_hash: deleteTokenHash,
      }),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const returned = await res.json();
    const row = Array.isArray(returned) ? returned[0] : returned;
    if (row && row.id) {
      saveMyToken(row.id, deleteToken);
      newItem = mapSupabaseSubmissionRow(row);
      savedRemotely = true;
    } else {
      throw new Error('Missing row id from server');
    }
  } catch (_) {
    newItem = {
      id: `comm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      type,
      code,
      name: title,
      category,
      gender: gender || '',
      context: notes,
      img: finalImg,
      img_status: finalImg ? 'ingame' : '',
      status: 'named',
      source: 'Community Upload',
      isCommunity: true,
      count: 1,
      createdAt: new Date().toISOString(),
    };
  } finally {
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.textContent = origSaveLabel;
    }
  }

  COMMUNITY_ITEMS.unshift(newItem);
  if (!savedRemotely) {
    if (!persistCommunityItems()) {
      COMMUNITY_ITEMS.shift();
      return;
    }
  }

  rebuildAllItems();
  updateCountsFromData();
  renderCatbar();
  applyFilters('replace');

  resetSubmitForm();
  $('submitModal')?.close();
  if (savedRemotely) {
    showToast(finalImg ? 'Submitted to community database!' : 'Submitted! Toggle "No Image" to view entries without images.');
  } else {
    showToast('Saved locally (community server unavailable)');
  }
});

$('adminToggleBtn')?.addEventListener('click', () => {
  const current = getAdminKey();
  if (current) {
    if (!window.confirm('Lock admin mode for this session?')) return;
    try { sessionStorage.removeItem(ADMIN_KEY_SESSION_KEY); } catch (_) {}
    updateAdminToggleUI();
    if ($('detailModal')?.open && currentModalIdx >= 0 && FILTERED[currentModalIdx]) {
      openModal(FILTERED[currentModalIdx], currentModalIdx);
    }
    showToast('Admin mode locked');
    return;
  }
  const entered = window.prompt('Enter admin key to enable moderation:');
  const trimmed = (entered || '').trim();
  if (!trimmed) return;
  try { sessionStorage.setItem(ADMIN_KEY_SESSION_KEY, trimmed); } catch (_) {}
  updateAdminToggleUI();
  if ($('detailModal')?.open && currentModalIdx >= 0 && FILTERED[currentModalIdx]) {
    openModal(FILTERED[currentModalIdx], currentModalIdx);
  }
  showToast('Admin mode enabled for this session');
});

init();
