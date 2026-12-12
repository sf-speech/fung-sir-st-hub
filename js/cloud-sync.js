/**
 * 馮Sir魔法言語小天地 v3 — Google Sheets 雲端輕量同步引擎
 * 設計原則：即時更新本機 UI，同步於背景送往 Google Apps Script；無網絡時安全降級為離線模式。
 */
window.FungCloud = (function () {
  const ENDPOINT_STORAGE_KEY = 'fung_sir_apps_script_url_v3';
  const legacyStrippedCodes = new Set();

  function normalizeCode(val) {
    let s = String(val === null || val === undefined ? '' : val).trim();
    if (/^\d{1,5}$/.test(s)) {
      s = s.padStart(5, '0');
    }
    return s;
  }

  function getEndpoint() {
    try {
      const custom = localStorage.getItem(ENDPOINT_STORAGE_KEY);
      if (custom && custom.trim()) return custom.trim();
    } catch (e) {}
    return (window.FUNG_CONFIG && window.FUNG_CONFIG.appsScriptUrl) || '';
  }

  function setEndpoint(url) {
    const clean = String(url || '').trim();
    try {
      if (clean) localStorage.setItem(ENDPOINT_STORAGE_KEY, clean);
      else localStorage.removeItem(ENDPOINT_STORAGE_KEY);
    } catch (e) {}
    return clean;
  }

  function isConnected() {
    return /^https:\/\/script\.google\.com\//i.test(getEndpoint());
  }

  async function requestWithTimeout(url, options = {}, timeoutMs = 10000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const resp = await fetch(url, { ...options, signal: controller.signal });
      const text = await resp.text();
      return JSON.parse(text);
    } finally {
      clearTimeout(timer);
    }
  }

  async function fetchBootstrap() {
    const url = getEndpoint();
    if (!url) return { ok: false, offline: true };
    const sep = url.includes('?') ? '&' : '?';
    return requestWithTimeout(`${url}${sep}action=bootstrap&_t=${Date.now()}`, { method: 'GET' });
  }

  async function fetchStudent(code) {
    const url = getEndpoint();
    if (!url || !code) return { ok: false, offline: true };
    const clean = normalizeCode(code);
    const sep = url.includes('?') ? '&' : '?';
    const res = await requestWithTimeout(
      `${url}${sep}action=student&code=${encodeURIComponent(clean)}&_t=${Date.now()}`,
      { method: 'GET' }
    );
    if (res && res.ok && res.student) {
      legacyStrippedCodes.delete(clean);
      res.student.code = normalizeCode(res.student.code);
      return res;
    }
    // 兼容尚未更新至新版 Code.gs、前導零被試算表吃掉之舊部署（如 03489 -> 3489）
    if ((!res || !res.ok) && /^0+\d+$/.test(clean)) {
      const stripped = clean.replace(/^0+/, '');
      const fallbackRes = await requestWithTimeout(
        `${url}${sep}action=student&code=${encodeURIComponent(stripped)}&_t=${Date.now()}`,
        { method: 'GET' }
      ).catch(() => null);
      if (fallbackRes && fallbackRes.ok && fallbackRes.student) {
        legacyStrippedCodes.add(clean);
        fallbackRes.student.code = clean;
        return fallbackRes;
      }
    }
    return res;
  }

  async function fetchChatThread(code) {
    const url = getEndpoint();
    if (!url || !code) return { ok: false, offline: true };
    const clean = normalizeCode(code);
    const sep = url.includes('?') ? '&' : '?';
    return requestWithTimeout(
      `${url}${sep}action=chat_thread&code=${encodeURIComponent(clean)}&_t=${Date.now()}`,
      { method: 'GET' }
    ).then((res) => {
      if (res && res.ok && Array.isArray(res.messages)) {
        res.messages = res.messages.map((m) => ({ ...m, code: normalizeCode(m.code) }));
      }
      return res;
    }).catch((err) => ({ ok: false, error: String(err) }));
  }

  async function postJson(payload) {
    const url = getEndpoint();
    if (!url) return { ok: false, offline: true };
    return requestWithTimeout(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
  }

  function syncStudent(student, logEntry = null) {
    if (!isConnected() || !student) return Promise.resolve({ ok: false, offline: true });
    const clean = normalizeCode(student.code);
    const outgoingStu = legacyStrippedCodes.has(clean)
      ? { ...student, code: clean.replace(/^0+/, '') }
      : { ...student, code: clean };
    return postJson({
      action: 'sync_student',
      student: outgoingStu,
      logEntry
    }).then((res) => {
      if (res && res.ok && res.student) {
        res.student.code = normalizeCode(res.student.code);
      }
      return res;
    }).catch((err) => ({ ok: false, error: String(err) }));
  }

  function sendPrivateMessage(messageObj) {
    if (!isConnected()) return Promise.resolve({ ok: false, offline: true });
    const clean = normalizeCode(messageObj && messageObj.code);
    const payload = {
      ...messageObj,
      code: clean,
      topic: (messageObj && messageObj.topic) || '家長',
      sender: 'parent'
    };
    return postJson({
      action: 'private_message',
      message: payload
    }).catch((err) => ({ ok: false, error: String(err) }));
  }

  function adminCall(action, adminPassword, payload = {}) {
    if (!isConnected()) return Promise.resolve({ ok: false, offline: true });
    return postJson({
      action,
      adminPassword,
      ...payload
    });
  }

  return {
    getEndpoint,
    setEndpoint,
    isConnected,
    normalizeCode,
    fetchBootstrap,
    fetchStudent,
    fetchChatThread,
    syncStudent,
    sendPrivateMessage,
    adminCall
  };
})();
