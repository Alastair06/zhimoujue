// 《吞食三国传》家庭每日打卡只读同步引擎
// 严格遵循只读边界：仅向私有仓库 Alastair06/family-checkin-data 发起 GET 请求，
// Token 与解锁快照仅存于用户本地浏览器 localStorage，私有原画仅缓存于本地 IndexedDB。

import {
  SGS_GENERALS_50,
  SGS_ID_TO_HERO_ID,
  HERO_ID_TO_SGS_ID,
  TRIAL_GUEST_HERO_IDS
} from './sgs-generals-data.js';

const SYNC_STORAGE_KEY = 'zhimoujue_sgs_sync_v1';
const SHARED_FC_CONFIG_KEY = 'fc_github_config_v1';
const PORTRAIT_IDB_NAME = 'zhimoujue_sgs_portraits_v1';
const PORTRAIT_IDB_STORE = 'blobs';
const DEFAULT_REPO = 'Alastair06/family-checkin-data';
const DEFAULT_BRANCH = 'main';
const DEFAULT_DATA_FOLDER = 'data';
const STATE_PATH = 'unicorn-study/state.json';
const PORTRAITS_DIR = 'unicorn-study/portraits';

export function getLocalDateStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function shiftDateStr(dateStr, deltaDays) {
  const parts = String(dateStr || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return getLocalDateStr();
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  dt.setDate(dt.getDate() + deltaDays);
  return getLocalDateStr(dt);
}

function isKSportDone(rec) {
  if (!rec || typeof rec !== 'object') return false;
  const ropeDone = Boolean(rec.k_rope_done) && (Number(rec.k_rope_rate) || 0) > 0;
  const situpDone = Boolean(rec.k_situp) && (Number(rec.k_situp_count) || 0) > 0;
  const sportsDone = Array.isArray(rec.k_sports) && rec.k_sports.length > 0;
  return ropeDone || situpDone || sportsDone;
}

function isKEngDone(rec) {
  return Boolean(rec && Array.isArray(rec.k_eng_items) && rec.k_eng_items.length > 0);
}

function isKMathDone(rec) {
  return Boolean(rec && (rec.k_math ?? rec.k_study));
}

function isKRecordDone(rec) {
  return Boolean(rec && Array.isArray(rec.k_record_items) && rec.k_record_items.length > 0);
}

function isStudyStateDoneToday(studyState, todayStr) {
  const ds = studyState?.dailyStudy;
  if (!ds || ds.date !== todayStr) return false;
  return Boolean(
    ds.methodDone ||
    ds.diaryDone ||
    (Array.isArray(ds.sentenceDoneIds) && ds.sentenceDoneIds.length > 0)
  );
}

function isKimiAnyActiveRecord(rec) {
  return isKSportDone(rec) || isKEngDone(rec) || isKMathDone(rec) || isKRecordDone(rec);
}

function computeKimiDailySnapshot(recordsObj, studyState, todayStr = getLocalDateStr()) {
  const records = (recordsObj && typeof recordsObj === 'object') ? recordsObj : {};
  const todayRec = records[todayStr] || null;
  const sport = isKSportDone(todayRec);
  const eng = isKEngDone(todayRec);
  const math = isKMathDone(todayRec);
  const study = isKRecordDone(todayRec) || isStudyStateDoneToday(studyState, todayStr);

  const activeDates = new Set();
  for (const [dk, rec] of Object.entries(records)) {
    if (isKimiAnyActiveRecord(rec)) activeDates.add(String(rec?.date || dk));
  }
  if (study) activeDates.add(todayStr);

  const yesterdayStr = shiftDateStr(todayStr, -1);
  let cursor = activeDates.has(todayStr) ? todayStr : (activeDates.has(yesterdayStr) ? yesterdayStr : '');
  let streak = 0;
  while (cursor && activeDates.has(cursor)) {
    streak += 1;
    cursor = shiftDateStr(cursor, -1);
  }

  return {
    date: todayStr,
    sport,
    eng,
    math,
    study,
    streak
  };
}

function readSharedFamilyCheckinConfig() {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(SHARED_FC_CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const token = String(parsed.token || '').trim();
    if (!token) return null;
    const owner = String(parsed.owner || 'Alastair06').trim() || 'Alastair06';
    const repoName = String(parsed.repo || 'family-checkin-data').trim() || 'family-checkin-data';
    const branch = String(parsed.branch || DEFAULT_BRANCH).trim() || DEFAULT_BRANCH;
    const folder = String(parsed.folder || DEFAULT_DATA_FOLDER).trim().replace(/^\/+|\/+$/g, '') || DEFAULT_DATA_FOLDER;
    return {
      repo: `${owner}/${repoName}`,
      branch,
      folder,
      token
    };
  } catch (_) {
    return null;
  }
}

const MIME_MAP = {
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg'
};

function getMimeType(filename) {
  const clean = String(filename || '').trim().toLowerCase();
  const idx = clean.lastIndexOf('.');
  return idx >= 0 ? (MIME_MAP[clean.slice(idx)] || null) : null;
}

function stripExt(filename) {
  const clean = String(filename || '').trim();
  const idx = clean.lastIndexOf('.');
  return idx > 0 ? clean.slice(0, idx) : clean;
}

function base64ToUtf8(base64Str) {
  const clean = String(base64Str || '').replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8').decode(bytes);
}

function base64ToBlob(base64Str, mimeType = 'image/jpeg') {
  const clean = String(base64Str || '').replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

function openPortraitDb() {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined' || !indexedDB) {
        resolve(null);
        return;
      }
      const req = indexedDB.open(PORTRAIT_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(PORTRAIT_IDB_STORE)) {
          db.createObjectStore(PORTRAIT_IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (_) {
      resolve(null);
    }
  });
}

async function idbGet(key) {
  const db = await openPortraitDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(PORTRAIT_IDB_STORE, 'readonly');
      const req = tx.objectStore(PORTRAIT_IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch (_) {
      resolve(null);
    }
  });
}

async function idbPut(key, blob) {
  const db = await openPortraitDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(PORTRAIT_IDB_STORE, 'readwrite');
      tx.objectStore(PORTRAIT_IDB_STORE).put(blob, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch (_) {
      resolve();
    }
  });
}

async function idbClearAll() {
  const db = await openPortraitDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(PORTRAIT_IDB_STORE, 'readwrite');
      tx.objectStore(PORTRAIT_IDB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch (_) {
      resolve();
    }
  });
}

function matchPortraitEntries(dirFiles) {
  const result = new Map();
  const files = Array.isArray(dirFiles) ? dirFiles : [];
  if (files.length === 0) return result;

  const parsed = files
    .map(f => {
      if (!f || !f.name || !f.sha) return null;
      const mime = getMimeType(f.name);
      if (!mime) return null;
      const stem = stripExt(f.name).trim();
      return {
        name: String(f.name),
        path: String(f.path || `${PORTRAITS_DIR}/${f.name}`),
        sha: String(f.sha),
        mime,
        stem,
        stemLower: stem.toLowerCase()
      };
    })
    .filter(Boolean);

  for (const g of SGS_GENERALS_50) {
    const idLower = g.sgsId.toLowerCase();
    const ordPad = String(g.order).padStart(2, '0');
    const ordRaw = String(g.order);
    let best = null;
    let bestPrio = 99;

    for (const f of parsed) {
      if (f.stemLower === idLower && bestPrio > 1) {
        best = f;
        bestPrio = 1;
      } else if (f.stem === g.name && bestPrio > 2) {
        best = f;
        bestPrio = 2;
      } else if (
        bestPrio > 3 &&
        (f.stem.endsWith(`_${g.name}`) || f.stem.endsWith(`-${g.name}`) || f.stem.endsWith(` ${g.name}`))
      ) {
        const prefix = f.stem.slice(0, f.stem.length - g.name.length - 1).toLowerCase();
        if (prefix === idLower || prefix === ordPad || prefix === ordRaw) {
          best = f;
          bestPrio = 3;
        }
      }
    }

    if (best) {
      result.set(g.sgsId, {
        name: best.name,
        path: best.path,
        sha: best.sha,
        mime: best.mime
      });
    }
  }
  return result;
}

function defaultKimiDaily(dateStr = '') {
  return {
    date: dateStr,
    sport: false,
    eng: false,
    math: false,
    study: false,
    streak: 0
  };
}

function normalizeKimiDaily(raw) {
  if (!raw || typeof raw !== 'object') return defaultKimiDaily();
  return {
    date: typeof raw.date === 'string' ? raw.date : '',
    sport: Boolean(raw.sport),
    eng: Boolean(raw.eng),
    math: Boolean(raw.math),
    study: Boolean(raw.study),
    streak: Math.max(0, Math.floor(Number(raw.streak) || 0))
  };
}

function defaultState() {
  return {
    mode: 'guest',
    repo: DEFAULT_REPO,
    branch: DEFAULT_BRANCH,
    folder: DEFAULT_DATA_FOLDER,
    token: '',
    configSource: 'none', // none | shared | manual
    unlockedSgsIds: [],
    unlockedHeroIds: [],
    kimiDaily: defaultKimiDaily(),
    lastSyncAt: null,
    lastError: null
  };
}

function normalizeState(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== 'object') return base;
  const mode = raw.mode === 'synced' ? 'synced' : 'guest';
  const repo = String(raw.repo || DEFAULT_REPO).trim() || DEFAULT_REPO;
  const branch = String(raw.branch || DEFAULT_BRANCH).trim() || DEFAULT_BRANCH;
  const folder = String(raw.folder || DEFAULT_DATA_FOLDER).trim().replace(/^\/+|\/+$/g, '') || DEFAULT_DATA_FOLDER;
  const token = String(raw.token || '').trim();
  const configSource = raw.configSource === 'manual' ? 'manual' : (raw.configSource === 'shared' ? 'shared' : (token ? 'manual' : 'none'));
  const rawIds = Array.isArray(raw.unlockedSgsIds) ? raw.unlockedSgsIds : [];
  const validSgsIds = [...new Set(rawIds.filter(id => Boolean(SGS_ID_TO_HERO_ID[id])))];
  const validHeroIds = validSgsIds.map(id => SGS_ID_TO_HERO_ID[id]);
  return {
    mode,
    repo,
    branch,
    folder,
    token,
    configSource,
    unlockedSgsIds: validSgsIds,
    unlockedHeroIds: validHeroIds,
    kimiDaily: normalizeKimiDaily(raw.kimiDaily),
    lastSyncAt: raw.lastSyncAt || null,
    lastError: raw.lastError || null
  };
}

function splitRepo(repoStr) {
  const clean = String(repoStr || DEFAULT_REPO).trim().replace(/^\/+|\/+$/g, '');
  const parts = clean.split('/').filter(Boolean);
  if (parts.length !== 2) {
    throw new Error('仓库格式须为 owner/repo');
  }
  return { owner: parts[0], repo: parts[1] };
}

class SgsSyncService {
  constructor() {
    this._state = this._loadState();
    this._portraitIndex = new Map();
    this._portraitIndexLoaded = false;
    this._objectUrls = new Map();
    this._inFlight = new Map();
    this._autoSynced = false;
    this._hydrateFromSharedConfig();
  }

  _hydrateFromSharedConfig() {
    const shared = readSharedFamilyCheckinConfig();
    if (!shared) return false;
    if (!this._state.token || this._state.configSource === 'shared') {
      this._state.repo = shared.repo;
      this._state.branch = shared.branch;
      this._state.folder = shared.folder;
      this._state.token = shared.token;
      this._state.configSource = 'shared';
      return true;
    }
    return false;
  }

  hasSharedConfig() {
    return Boolean(readSharedFamilyCheckinConfig());
  }

  getEffectiveToken() {
    this._hydrateFromSharedConfig();
    return this._state.token || '';
  }

  _loadState() {
    try {
      const raw = localStorage.getItem(SYNC_STORAGE_KEY);
      if (!raw) return defaultState();
      return normalizeState(JSON.parse(raw));
    } catch (_) {
      return defaultState();
    }
  }

  _saveState() {
    try {
      localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify(this._state));
    } catch (_) {
      // 存储空间受限时静默忽略
    }
  }

  _revokeMemoryUrls() {
    for (const url of this._objectUrls.values()) {
      try {
        URL.revokeObjectURL(url);
      } catch (_) {}
    }
    this._objectUrls.clear();
    this._inFlight.clear();
  }

  getState() {
    this._hydrateFromSharedConfig();
    return {
      ...this._state,
      unlockedSgsIds: [...this._state.unlockedSgsIds],
      unlockedHeroIds: [...this._state.unlockedHeroIds],
      kimiDaily: normalizeKimiDaily(this._state.kimiDaily)
    };
  }

  getTodayKimiCheckin() {
    const todayStr = getLocalDateStr();
    const d = normalizeKimiDaily(this._state.kimiDaily);
    const yesterdayStr = shiftDateStr(todayStr, -1);
    if (d.date !== todayStr) {
      return {
        date: todayStr,
        sport: false,
        eng: false,
        math: false,
        study: false,
        doneCount: 0,
        allDone: false,
        streak: d.date === yesterdayStr ? d.streak : 0
      };
    }
    const doneCount = [d.sport, d.eng, d.math, d.study].filter(Boolean).length;
    return {
      ...d,
      doneCount,
      allDone: doneCount === 4
    };
  }

  getTodayBattleBuffs() {
    const t = this.getTodayKimiCheckin();
    const armyHpMult = t.sport ? 0.08 : 0;
    const startGoldBonus = ((t.eng ? 1 : 0) + (t.math ? 1 : 0) + (t.study ? 1 : 0)) * 40;
    const expMult = t.streak >= 14 ? 1.5 : (t.streak >= 7 ? 1.3 : (t.streak >= 3 ? 1.15 : 1.0));
    const summaryTags = [];
    if (armyHpMult > 0) summaryTags.push('生命+8%');
    if (startGoldBonus > 0) summaryTags.push(`军饷+${startGoldBonus}`);
    if (expMult > 1) summaryTags.push(`经验×${expMult}`);
    return {
      armyHpMult,
      startGoldBonus,
      expMult,
      streak: t.streak,
      summaryTags
    };
  }

  applyTestKimiDaily(dailyObj = {}) {
    const todayStr = dailyObj.date || getLocalDateStr();
    this._state.kimiDaily = normalizeKimiDaily({
      date: todayStr,
      sport: Boolean(dailyObj.sport),
      eng: Boolean(dailyObj.eng),
      math: Boolean(dailyObj.math),
      study: Boolean(dailyObj.study),
      streak: Number(dailyObj.streak) || 0
    });
    this._saveState();
    return this.getTodayKimiCheckin();
  }

  isSynced() {
    return this._state.mode === 'synced';
  }

  getPlayableHeroIds() {
    if (this._state.mode === 'synced') {
      return [...this._state.unlockedHeroIds];
    }
    return [...TRIAL_GUEST_HERO_IDS];
  }

  isHeroUnlocked(heroId) {
    if (this._state.mode === 'synced') {
      return this._state.unlockedHeroIds.includes(heroId);
    }
    return TRIAL_GUEST_HERO_IDS.includes(heroId);
  }

  getSyncSummaryText() {
    if (this._state.mode === 'synced') {
      return `已同步 ${this._state.unlockedHeroIds.length}/50`;
    }
    return '访客体验 (3将)';
  }

  /**
   * 仅更新本地已同步解锁清单（供同步回写及自动化验证使用），不改动其他配置。
   */
  applyUnlockedSgsIds(sgsIds, meta = {}) {
    const validSgsIds = [...new Set((Array.isArray(sgsIds) ? sgsIds : []).filter(id => Boolean(SGS_ID_TO_HERO_ID[id])))];
    this._state.mode = 'synced';
    this._state.unlockedSgsIds = validSgsIds;
    this._state.unlockedHeroIds = validSgsIds.map(id => SGS_ID_TO_HERO_ID[id]);
    this._state.lastSyncAt = meta.lastSyncAt || new Date().toISOString();
    this._state.lastError = null;
    if (meta.repo) this._state.repo = String(meta.repo).trim();
    if (meta.branch) this._state.branch = String(meta.branch).trim();
    if (typeof meta.token === 'string') this._state.token = meta.token.trim();
    this._saveState();
    return this.getState();
  }

  switchToGuestMode(options = {}) {
    this._revokeMemoryUrls();
    this._portraitIndex.clear();
    this._portraitIndexLoaded = false;
    this._state.mode = 'guest';
    this._state.unlockedSgsIds = [];
    this._state.unlockedHeroIds = [];
    this._state.lastError = null;
    if (options.clearToken) {
      this._state.token = '';
      this._state.configSource = 'none';
    }
    this._saveState();
    return this.getState();
  }

  _authHeaders(token) {
    return {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    };
  }

  async _fetchGitHubJson(url, token) {
    const resp = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      headers: this._authHeaders(token)
    });
    if (resp.status === 401 || resp.status === 403) {
      throw new Error('Token 无效或缺少私有仓库只读权限 (Contents: Read-only)');
    }
    if (resp.status === 404) {
      throw new Error('未找到打卡状态文件 unicorn-study/state.json');
    }
    if (!resp.ok) {
      throw new Error(`GitHub 接口响应异常 (${resp.status})`);
    }
    return resp.json();
  }

  /**
   * 仅发起只读 GET 请求读取私有仓库 unicorn-study/state.json 与 data/YYYY.json。
   */
  async syncNow(config = {}) {
    this._hydrateFromSharedConfig();
    const hasExplicitToken = config.token !== undefined && String(config.token).trim() !== '';
    const token = String(config.token !== undefined ? config.token : this._state.token).trim();
    const repoStr = String(config.repo !== undefined ? config.repo : this._state.repo).trim() || DEFAULT_REPO;
    const branch = String(config.branch !== undefined ? config.branch : this._state.branch).trim() || DEFAULT_BRANCH;
    const folder = String(config.folder !== undefined ? config.folder : this._state.folder).trim().replace(/^\/+|\/+$/g, '') || DEFAULT_DATA_FOLDER;

    if (!token) {
      throw new Error('请先填入只读 GitHub Token');
    }

    const { owner, repo } = splitRepo(repoStr);
    const todayStr = getLocalDateStr();
    const year = todayStr.slice(0, 4);
    const stateUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${STATE_PATH}?ref=${encodeURIComponent(branch)}`;
    const yearUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodeURIComponent(folder)}/${year}.json?ref=${encodeURIComponent(branch)}`;

    try {
      const [stateRes, yearRes] = await Promise.all([
        this._fetchGitHubJson(stateUrl, token),
        this._fetchGitHubJson(yearUrl, token).catch(() => null)
      ]);
      const rawText = base64ToUtf8(stateRes.content || '');
      const parsed = rawText.trim() ? JSON.parse(rawText) : {};
      const unlockedList = parsed?.sgsProgress?.unlockedIds;
      const sgsIds = Array.isArray(unlockedList) ? unlockedList : [];

      let recordsObj = {};
      if (yearRes && yearRes.content) {
        try {
          const yearParsed = JSON.parse(base64ToUtf8(yearRes.content || '') || '{}');
          recordsObj = yearParsed?.records && typeof yearParsed.records === 'object' ? yearParsed.records : {};
        } catch (_) {
          recordsObj = {};
        }
      }

      this._state.kimiDaily = computeKimiDailySnapshot(recordsObj, parsed, todayStr);
      this._state.folder = folder;
      if (hasExplicitToken && !config.fromShared) {
        this._state.configSource = 'manual';
      }

      this._revokeMemoryUrls();
      this._portraitIndex.clear();
      this._portraitIndexLoaded = false;

      const nextState = this.applyUnlockedSgsIds(sgsIds, {
        repo: `${owner}/${repo}`,
        branch,
        token,
        lastSyncAt: new Date().toISOString()
      });

      // 预拉取目录索引（失败不阻断解锁状态同步）
      this._loadPortraitIndex().catch(() => {});
      return nextState;
    } catch (err) {
      this._state.lastError = err?.message || '同步失败';
      this._saveState();
      throw err;
    }
  }

  async autoSyncOnStartup() {
    if (this._autoSynced) return null;
    this._autoSynced = true;
    const token = this.getEffectiveToken();
    if (!token) return null;
    try {
      return await this.syncNow({
        repo: this._state.repo,
        branch: this._state.branch,
        folder: this._state.folder,
        token,
        fromShared: this._state.configSource === 'shared'
      });
    } catch (_) {
      return null;
    }
  }

  async _loadPortraitIndex() {
    if (this._portraitIndexLoaded) return this._portraitIndex;
    if (!this.isSynced() || !this._state.token) return this._portraitIndex;

    const { owner, repo } = splitRepo(this._state.repo);
    const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${PORTRAITS_DIR}?ref=${encodeURIComponent(this._state.branch)}`;
    try {
      const resp = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        headers: this._authHeaders(this._state.token)
      });
      if (!resp.ok) {
        this._portraitIndexLoaded = true;
        return this._portraitIndex;
      }
      const list = await resp.json();
      this._portraitIndex = matchPortraitEntries(list);
      this._portraitIndexLoaded = true;
    } catch (_) {
      this._portraitIndexLoaded = true;
    }
    return this._portraitIndex;
  }

  /**
   * 仅对已同步且已解锁的武将读取私有立绘并缓存到 IndexedDB，失败或访客模式返回 null。
   */
  async getPortraitObjectUrl(heroOrSgsId) {
    if (!this.isSynced() || !this._state.token) return null;
    const sgsId = SGS_ID_TO_HERO_ID[heroOrSgsId] ? heroOrSgsId : HERO_ID_TO_SGS_ID[heroOrSgsId];
    if (!sgsId || !this._state.unlockedSgsIds.includes(sgsId)) return null;

    if (this._objectUrls.has(sgsId)) {
      return this._objectUrls.get(sgsId);
    }
    if (this._inFlight.has(sgsId)) {
      return this._inFlight.get(sgsId);
    }

    const promise = (async () => {
      try {
        const index = await this._loadPortraitIndex();
        const meta = index.get(sgsId);
        if (!meta) return null;

        const key = `${meta.path}@${meta.sha}`;
        const cachedBlob = await idbGet(key);
        if (cachedBlob instanceof Blob) {
          const url = URL.createObjectURL(cachedBlob);
          this._objectUrls.set(sgsId, url);
          return url;
        }

        const { owner, repo } = splitRepo(this._state.repo);
        const fileUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${meta.path}?ref=${encodeURIComponent(this._state.branch)}`;
        const fileData = await this._fetchGitHubJson(fileUrl, this._state.token);
        if (!fileData || !fileData.content) return null;

        const blob = base64ToBlob(fileData.content, meta.mime);
        await idbPut(key, blob);
        const url = URL.createObjectURL(blob);
        this._objectUrls.set(sgsId, url);
        return url;
      } catch (_) {
        return null;
      } finally {
        this._inFlight.delete(sgsId);
      }
    })();

    this._inFlight.set(sgsId, promise);
    return promise;
  }

  async clearPortraitCache() {
    this._revokeMemoryUrls();
    this._portraitIndex.clear();
    this._portraitIndexLoaded = false;
    await idbClearAll();
  }
}

export const sgsSync = new SgsSyncService();

if (typeof window !== 'undefined') {
  window.sgsSync = sgsSync;
}
