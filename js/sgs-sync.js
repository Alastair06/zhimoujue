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
const PORTRAIT_IDB_NAME = 'zhimoujue_sgs_portraits_v1';
const PORTRAIT_IDB_STORE = 'blobs';
const DEFAULT_REPO = 'Alastair06/family-checkin-data';
const DEFAULT_BRANCH = 'main';
const STATE_PATH = 'unicorn-study/state.json';
const PORTRAITS_DIR = 'unicorn-study/portraits';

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

function defaultState() {
  return {
    mode: 'guest',
    repo: DEFAULT_REPO,
    branch: DEFAULT_BRANCH,
    token: '',
    unlockedSgsIds: [],
    unlockedHeroIds: [],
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
  const token = String(raw.token || '').trim();
  const rawIds = Array.isArray(raw.unlockedSgsIds) ? raw.unlockedSgsIds : [];
  const validSgsIds = [...new Set(rawIds.filter(id => Boolean(SGS_ID_TO_HERO_ID[id])))];
  const validHeroIds = validSgsIds.map(id => SGS_ID_TO_HERO_ID[id]);
  return {
    mode,
    repo,
    branch,
    token,
    unlockedSgsIds: validSgsIds,
    unlockedHeroIds: validHeroIds,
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
    return {
      ...this._state,
      unlockedSgsIds: [...this._state.unlockedSgsIds],
      unlockedHeroIds: [...this._state.unlockedHeroIds]
    };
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
   * 仅发起只读 GET 请求读取私有仓库 unicorn-study/state.json 的 sgsProgress.unlockedIds。
   */
  async syncNow(config = {}) {
    const token = String(config.token !== undefined ? config.token : this._state.token).trim();
    const repoStr = String(config.repo !== undefined ? config.repo : this._state.repo).trim() || DEFAULT_REPO;
    const branch = String(config.branch !== undefined ? config.branch : this._state.branch).trim() || DEFAULT_BRANCH;

    if (!token) {
      throw new Error('请先填入只读 GitHub Token');
    }

    const { owner, repo } = splitRepo(repoStr);
    const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${STATE_PATH}?ref=${encodeURIComponent(branch)}`;

    try {
      const data = await this._fetchGitHubJson(url, token);
      const rawText = base64ToUtf8(data.content || '');
      const parsed = rawText.trim() ? JSON.parse(rawText) : {};
      const unlockedList = parsed?.sgsProgress?.unlockedIds;
      const sgsIds = Array.isArray(unlockedList) ? unlockedList : [];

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
