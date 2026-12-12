/**
 * 馮Sir魔法言語小天地 v3 — Google Sheets 雲端輕量同步引擎
 * 設計原則：即時更新本機 UI，同步於背景送往 Google Apps Script；無網絡時安全降級為離線模式。
 */
window.FungCloud = (function () {
  const ENDPOINT_STORAGE_KEY = 'fung_sir_apps_script_url_v3';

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
    const sep = url.includes('?') ? '&' : '?';
    return requestWithTimeout(
      `${url}${sep}action=student&code=${encodeURIComponent(code)}&_t=${Date.now()}`,
      { method: 'GET' }
    );
  }

  async function fetchChatThread(code) {
    const url = getEndpoint();
    if (!url || !code) return { ok: false, offline: true };
    const sep = url.includes('?') ? '&' : '?';
    return requestWithTimeout(
      `${url}${sep}action=chat_thread&code=${encodeURIComponent(code)}&_t=${Date.now()}`,
      { method: 'GET' }
    ).catch((err) => ({ ok: false, error: String(err) }));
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
    return postJson({
      action: 'sync_student',
      student,
      logEntry
    }).catch((err) => ({ ok: false, error: String(err) }));
  }

  function sendPrivateMessage(messageObj) {
    if (!isConnected()) return Promise.resolve({ ok: false, offline: true });
    const payload = {
      ...messageObj,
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
    fetchBootstrap,
    fetchStudent,
    fetchChatThread,
    syncStudent,
    sendPrivateMessage,
    adminCall
  };
})();
