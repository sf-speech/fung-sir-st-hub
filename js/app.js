/**
 * 魔法言語小天地 v3.3 — 主應用引擎（全書面語）
 * 支援：5 位學生編號與 QR 自動登入、馮Sir專用試用編號 (03489)、繪本風向量圖示、
 * 互動港鐵「任務地圖」、WhatsApp 式一對一雙向私密對話、8 組×6 級×每級 5 題粵語發音（連口腔側面舌位圖及 5 下計數器）、
 * 6 個分級香港故事（附 SpLD 全介面朗讀）、10 款寵物與每日限改一次名稱、Google Sheets 實時同步與 A4 QR 通行證。
 */
(function () {
  const STORAGE_KEY =
    window.FUNG_CONFIG && window.FUNG_CONFIG.appsScriptUrl
      ? 'fung_sir_st_hub_state_v3_cloud'
      : 'fung_sir_st_hub_state_v3';
  const SESSION_KEY = 'fung_sir_active_code_v3';
  const RECENT_LOGINS_KEY = 'fung_sir_recent_codes_v3';
  const LARGE_FONT_KEY = 'fung_sir_large_font_v3';
  const PENDING_SYNC_KEY = 'fung_sir_pending_sync_v3';
  const DAILY_LISTEN_STAR_CAP = 5;

  function ico(name, cls = '') {
    if (window.FungIcons && typeof window.FungIcons.svg === 'function') {
      return window.FungIcons.svg(name, cls);
    }
    return '';
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getTodayDateHK() {
    const hk = new Date(Date.now() + 8 * 3600 * 1000);
    return `${hk.getUTCFullYear()}-${String(hk.getUTCMonth() + 1).padStart(2, '0')}-${String(hk.getUTCDate()).padStart(2, '0')}`;
  }

  function getHKWeekKey() {
    const hkMs = Date.now() + 8 * 3600 * 1000;
    const d = new Date(hkMs);
    const utcDate = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    const dayNum = utcDate.getUTCDay() || 7;
    utcDate.setUTCDate(utcDate.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((utcDate - yearStart) / 86400000 + 1) / 7);
    return `${utcDate.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
  }

  function ensureStudentWeekFresh(stu) {
    if (!stu) return false;
    const currentWeek = getHKWeekKey();
    if (stu.weeklyWeekKey !== currentWeek) {
      stu.weeklyWeekKey = currentWeek;
      stu.weeklySessions = 0;
      stu.weeklyDays = [];
      stu.weeklyCompletedTargets = [];
      stu.completedAssignedWeek = '';
      return true;
    }
    if (!Array.isArray(stu.weeklyDays)) stu.weeklyDays = [];
    if (!Array.isArray(stu.assignedTargets)) stu.assignedTargets = [];
    if (!Array.isArray(stu.weeklyCompletedTargets)) stu.weeklyCompletedTargets = [];
    if (!stu.artStats) stu.artStats = {};
    if (!stu.artLevelProgress) stu.artLevelProgress = {};
    if (!Array.isArray(stu.completedStories)) stu.completedStories = [];
    if (!Array.isArray(stu.ownedHats)) stu.ownedHats = ['none'];
    if (!Array.isArray(stu.unlockedLandmarks)) stu.unlockedLandmarks = ['school'];
    if (!stu.lastNicknameChangeDate && stu.artLevelProgress._lastNickDate) {
      stu.lastNicknameChangeDate = stu.artLevelProgress._lastNickDate;
    }
    return false;
  }

  function loadState() {
    const base = deepClone(window.FUNG_DEFAULT_DATA);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.students) && parsed.students.length >= 100) {
          parsed.pets = base.pets;
          parsed.adjectives = base.adjectives;
          parsed.hats = base.hats;
          parsed.landmarks = base.landmarks;
          parsed.stories = base.stories;
          parsed.parentArticles = base.parentArticles;
          if (!parsed.settings) parsed.settings = {};
          if (
            !parsed.settings.fungSirMessage ||
            /各位同學同家長你好|我係馮Sir/.test(String(parsed.settings.fungSirMessage))
          ) {
            parsed.settings.fungSirMessage = base.settings.fungSirMessage;
          }
          delete parsed.settings.monthlyGoalTitle;
          delete parsed.settings.monthlyGoalTarget;
          delete parsed.settings.monthlySchoolBonusStars;
          // 自動升級至 v3.2（每組每級 5 題與舌位圖鍵值），保留自訂詞卡
          const has5PerLevel =
            Array.isArray(parsed.articulationGroups) &&
            parsed.articulationGroups.length === base.articulationGroups.length &&
            parsed.articulationGroups.every(
              (g) => g.tongueKey && Array.isArray(g.levels) && g.levels.every((l) => l.items && l.items.length >= 5)
            );
          if (!has5PerLevel) {
            parsed.articulationGroups = base.articulationGroups;
          }
          if (!parsed.students.some((s) => s.code === '03489')) {
            const testSeed = base.students.find((s) => s.code === '03489');
            if (testSeed) parsed.students.push(testSeed);
          }
          if (!Array.isArray(parsed.parentMessages)) {
            parsed.parentMessages = base.parentMessages;
          } else {
            parsed.parentMessages = parsed.parentMessages.map((m) => ({
              ...m,
              sender: m.sender || (m.topic === '馮Sir回覆' ? 'therapist' : 'parent')
            }));
          }
          if (!Array.isArray(parsed.practiceLogs)) {
            parsed.practiceLogs = [];
          }
          parsed.students.forEach(ensureStudentWeekFresh);
          return parsed;
        }
      }
    } catch (e) {}
    if (!Array.isArray(base.practiceLogs)) base.practiceLogs = [];
    base.students.forEach(ensureStudentWeekFresh);
    return base;
  }

  let state = loadState();

  function loadRecentCodes() {
    try {
      const raw = localStorage.getItem(RECENT_LOGINS_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      const out = [];
      arr.forEach((rawCode) => {
        const clean = normalizeCode(rawCode);
        if (clean && !out.includes(clean) && state.students.some((s) => s.code === clean)) {
          out.push(clean);
        }
      });
      return out.slice(0, 5);
    } catch (e) {
      return [];
    }
  }

  function saveRecentCode(code) {
    const clean = normalizeCode(code);
    if (!clean || !state.students.some((s) => s.code === clean)) return;
    try {
      const next = [clean, ...loadRecentCodes().filter((c) => c !== clean)].slice(0, 5);
      localStorage.setItem(RECENT_LOGINS_KEY, JSON.stringify(next));
    } catch (e) {}
  }

  function removeRecentCode(code) {
    const clean = normalizeCode(code);
    try {
      const next = loadRecentCodes().filter((c) => c !== clean);
      localStorage.setItem(RECENT_LOGINS_KEY, JSON.stringify(next));
    } catch (e) {}
  }

  function clearRecentCodes() {
    try {
      localStorage.removeItem(RECENT_LOGINS_KEY);
    } catch (e) {}
  }

  let activeStudentCode = null;
  try {
    const savedCode = sessionStorage.getItem(SESSION_KEY);
    if (savedCode && state.students.some((s) => s.code === savedCode)) {
      activeStudentCode = savedCode;
    }
  } catch (e) {}

  let currentTab = activeStudentCode ? 'home' : 'login';
  let loginInputVal = '';
  let rememberThisDevice = true;
  let adminUnlocked = false;
  let adminPasswordSession = '';
  let adminSubTab = 'students';
  let adminSearchCode = '';
  let adminGradeFilter = 'ALL';
  let adminStatusFilter = 'ALL';
  let adminAssignTargetCode = null;
  let adminCheckTargetCode = null;
  let adminDrawerQrCode = null;
  let adminLogSearch = '';
  let qrGradeFilter = 'ALL';
  let adminActiveChatCode = null;
  let chatSyncLoading = false;
  let seenTherapistMsgId = '';

  // Articulation runtime state
  let artGroupId = state.articulationGroups[0].id;
  let artLevelKey = state.articulationGroups[0].levels[0].key;
  let artMode = 'practice';
  let artCardIdx = 0;
  let artSprintDone = 0;
  let artSprintClearCount = 0;
  let artRepCount = 0;
  let artRepNudgedCardKey = '';
  let artTipExpanded = true;
  let artTipPinnedByUser = false;
  let awarenessFoundIndices = new Set();
  let awarenessWrongIdx = null;
  let awarenessWrongTimer = null;
  let listenQuestion = null;
  let listenFeedback = null;

  // Narrative runtime state
  let storyTierFilter = 'ALL';
  let narrativeStoryId = state.stories[0].id;
  let narrativeStep = 1;
  let narrativeOrder = [];
  let selectedSwapIndex = null;
  let orderChecked = false;
  let narrativeChecklist = {};

  // Complex Sentences Architect runtime state
  let csConnId = 'cs-because';
  let csStep = 'step1';
  let csShowTrace = false;
  let csPenOnly = false;
  let csInkMap = {};
  let csInkDataUrls = {};
  let csInkHistory = {};
  let csInkDistance = {};
  let csOrthoIdx = 0;
  let csOrthoPicked = null;
  let csOrthoCorrectCount = 0;
  let csSceneIdx = 0;
  let csSelfCheck = {};
  let csShowModelSentence = false;
  let csFadeLevel = 'A';
  let csDuelIdx = 0;
  let csDuelPicked = null;
  let csDuelScore = 0;
  let csJudgeScope = 'current';
  let csJudgeIdx = 0;
  let csJudgePicked = null;
  let csJudgeScore = 0;
  let csBuildIdx = 0;
  let csBuildSelected = [];
  let csBuildPoolOrder = [];
  let csBuildResult = null;

  // Audio playback & Local Recorder state (100% on-device privacy)
  let activeAudioPlayer = null;
  let cachedHkVoice = null;
  let mediaRecorder = null;
  let audioChunks = [];
  let isRecording = false;
  let recordingCancelled = false;
  let recordingStartedAt = 0;
  let recordingTimerId = null;
  let recordingMaxTimerId = null;
  let lastOfflineToastAt = 0;
  let lastRecordingUrl = null;
  let recordingTarget = null;

  // Pet & Nickname editor state
  let petHappyBoost = false;
  let draftAdj = null;
  let draftAnimal = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
    updateHeaderUI();
  }

  function getCurrentStudent() {
    if (!activeStudentCode) return null;
    const stu = state.students.find((s) => s.code === activeStudentCode) || null;
    if (stu) ensureStudentWeekFresh(stu);
    return stu;
  }

  function upsertStudent(stuObj) {
    if (!stuObj || !stuObj.code) return;
    stuObj.code = normalizeCode(stuObj.code);
    ensureStudentWeekFresh(stuObj);
    const idx = state.students.findIndex((s) => normalizeCode(s.code) === stuObj.code);
    if (idx >= 0) {
      state.students[idx] = { ...state.students[idx], ...stuObj };
    } else {
      state.students.push(stuObj);
    }
  }

  function loadPendingSync() {
    try {
      const raw = localStorage.getItem(PENDING_SYNC_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function savePendingSync(list) {
    try {
      if (!Array.isArray(list) || list.length === 0) localStorage.removeItem(PENDING_SYNC_KEY);
      else localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify(list.slice(-40)));
    } catch (e) {}
  }

  function hasPendingSyncForCode(code) {
    const clean = normalizeCode(code);
    return loadPendingSync().some((item) => normalizeCode(item.code) === clean);
  }

  function enqueuePendingSync(stu, logEntry = null) {
    if (!stu || !stu.code) return;
    const clean = normalizeCode(stu.code);
    const list = loadPendingSync();
    if (!logEntry) {
      const filtered = list.filter((it) => !(normalizeCode(it.code) === clean && !it.logEntry));
      filtered.push({ code: clean, savedAt: Date.now(), student: deepClone(stu), logEntry: null });
      savePendingSync(filtered);
    } else {
      list.push({ code: clean, savedAt: Date.now(), student: deepClone(stu), logEntry: deepClone(logEntry) });
      savePendingSync(list);
    }
  }

  function updateSyncStatusUI() {
    const btn = document.getElementById('btn-sync-status');
    if (!btn) return;
    const connected = Boolean(window.FungCloud && window.FungCloud.isConnected());
    if (!connected || !getCurrentStudent() || currentTab === 'login') {
      btn.hidden = true;
      return;
    }
    const pending = loadPendingSync();
    btn.hidden = false;
    if (pending.length > 0) {
      btn.classList.add('is-pending');
      btn.classList.remove('is-synced');
      btn.innerHTML = `${ico('refresh')} <span>待同步 (${pending.length})</span>`;
      btn.title = '尚有離線練習進度未上傳，點擊立即重試同步';
    } else {
      btn.classList.remove('is-pending');
      btn.classList.add('is-synced');
      btn.innerHTML = `${ico('cloud')}`;
      btn.title = '雲端已即時同步';
    }
    if (window.FungIcons) window.FungIcons.hydrate(btn);
  }

  function mergeArtLevelProgress(localProg, cloudProg) {
    const merged = { ...(cloudProg || {}), ...(localProg || {}) };
    const cloudStats = (cloudProg && cloudProg._complexStats) || {};
    const localStats = (localProg && localProg._complexStats) || {};
    if (Object.keys(cloudStats).length > 0 || Object.keys(localStats).length > 0) {
      merged._complexStats = { ...cloudStats, ...localStats };
    }
    const cloudSteps = (cloudProg && cloudProg._complexCompletedSteps) || {};
    const localSteps = (localProg && localProg._complexCompletedSteps) || {};
    if (Object.keys(cloudSteps).length > 0 || Object.keys(localSteps).length > 0) {
      const mSteps = { ...cloudSteps };
      Object.keys(localSteps).forEach((k) => {
        mSteps[k] = Array.from(new Set([...(cloudSteps[k] || []), ...(localSteps[k] || [])]));
      });
      merged._complexCompletedSteps = mSteps;
    }
    const cloudLife = (cloudProg && cloudProg._lifeChecks) || {};
    const localLife = (localProg && localProg._lifeChecks) || {};
    if (Object.keys(cloudLife).length > 0 || Object.keys(localLife).length > 0) {
      merged._lifeChecks = { ...cloudLife, ...localLife };
    }
    const cDR = cloudProg && cloudProg._dailyRewards;
    const lDR = localProg && localProg._dailyRewards;
    if (lDR && cDR && lDR.date === cDR.date) {
      const caps = { ...(cDR.caps || {}) };
      Object.keys(lDR.caps || {}).forEach((k) => {
        caps[k] = Math.max(Number(caps[k] || 0), Number(lDR.caps[k] || 0));
      });
      merged._dailyRewards = {
        date: lDR.date,
        keys: Array.from(new Set([...(cDR.keys || []), ...(lDR.keys || [])])),
        caps
      };
    } else if (lDR && (!cDR || lDR.date >= cDR.date)) {
      merged._dailyRewards = lDR;
    }
    return merged;
  }

  function mergeCloudStudentSafely(cloudStu) {
    if (!cloudStu || !cloudStu.code) return;
    cloudStu.code = normalizeCode(cloudStu.code);
    ensureStudentWeekFresh(cloudStu);
    const local = state.students.find((s) => normalizeCode(s.code) === cloudStu.code);
    const shouldProtectLocal =
      local &&
      (hasPendingSyncForCode(cloudStu.code) ||
        (local.weeklyWeekKey === cloudStu.weeklyWeekKey && (local.totalSessions || 0) > (cloudStu.totalSessions || 0)) ||
        (local.stars || 0) > (cloudStu.stars || 0));
    if (!shouldProtectLocal) {
      upsertStudent(cloudStu);
      return;
    }
    const sameWeek = local.weeklyWeekKey === cloudStu.weeklyWeekKey;
    const merged = {
      ...cloudStu,
      stars: Math.max(Number(local.stars || 0), Number(cloudStu.stars || 0)),
      totalSessions: Math.max(Number(local.totalSessions || 0), Number(cloudStu.totalSessions || 0)),
      narrativeDone: Math.max(Number(local.narrativeDone || 0), Number(cloudStu.narrativeDone || 0)),
      weeklySessions: sameWeek ? Math.max(Number(local.weeklySessions || 0), Number(cloudStu.weeklySessions || 0)) : cloudStu.weeklySessions,
      weeklyDays: sameWeek ? Array.from(new Set([...(cloudStu.weeklyDays || []), ...(local.weeklyDays || [])])) : (cloudStu.weeklyDays || []),
      weeklyCompletedTargets: sameWeek
        ? Array.from(new Set([...(cloudStu.weeklyCompletedTargets || []), ...(local.weeklyCompletedTargets || [])]))
        : (cloudStu.weeklyCompletedTargets || []),
      unlockedLandmarks: Array.from(new Set([...(cloudStu.unlockedLandmarks || []), ...(local.unlockedLandmarks || [])])),
      ownedHats: Array.from(new Set([...(cloudStu.ownedHats || []), ...(local.ownedHats || [])])),
      completedStories: Array.from(new Set([...(cloudStu.completedStories || []), ...(local.completedStories || [])])),
      artLevelProgress: mergeArtLevelProgress(local.artLevelProgress, cloudStu.artLevelProgress)
    };
    upsertStudent(merged);
  }

  let pendingSyncInFlight = false;
  async function flushPendingSyncQueue(showToastOnResult = false) {
    if (pendingSyncInFlight) return 0;
    if (!window.FungCloud || !window.FungCloud.isConnected()) {
      updateSyncStatusUI();
      return 0;
    }
    const queue = loadPendingSync();
    if (queue.length === 0) {
      updateSyncStatusUI();
      return 0;
    }
    pendingSyncInFlight = true;
    let syncedCount = 0;
    const remaining = [];
    let failed = false;
    try {
      for (let i = 0; i < queue.length; i += 1) {
        const item = queue[i];
        if (failed) {
          remaining.push(item);
          continue;
        }
        try {
          const res = await window.FungCloud.syncStudent(item.student, item.logEntry || null);
          if (res && res.ok) {
            syncedCount += 1;
            if (res.student) mergeCloudStudentSafely(res.student);
          } else {
            failed = true;
            remaining.push(item);
          }
        } catch (err) {
          failed = true;
          remaining.push(item);
        }
      }
      savePendingSync(remaining);
      if (syncedCount > 0) saveState();
      updateSyncStatusUI();
      if (showToastOnResult && syncedCount > 0) {
        showToast(`☁️ 已自動補傳 ${syncedCount} 筆離線練習紀錄至雲端！`, true);
      }
      return syncedCount;
    } finally {
      pendingSyncInFlight = false;
    }
  }

  function getPetMeta(petId) {
    return state.pets.find((p) => p.id === petId) || state.pets[0];
  }

  function formatStudentDisplay(stu) {
    if (!stu) return '';
    return `${stu.grade} - ${stu.adjective}的${stu.animal}`;
  }

  function lookupStudentByCode(raw) {
    const clean = String(raw || '').replace(/\D/g, '').trim();
    if (!clean) return null;
    return state.students.find((s) => String(s.code) === clean) || null;
  }

  function getTodayWeekdayHK() {
    const hkNow = new Date(Date.now() + 8 * 3600 * 1000);
    const names = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return names[hkNow.getUTCDay()];
  }

  function recordCompletedSession(stu) {
    ensureStudentWeekFresh(stu);
    stu.totalSessions = (stu.totalSessions || 0) + 1;
    stu.weeklySessions = (stu.weeklySessions || 0) + 1;
    const todayName = getTodayWeekdayHK();
    if (!stu.weeklyDays.includes(todayName)) {
      stu.weeklyDays.push(todayName);
    }
    stu.lastActive = '剛剛';
  }

  function addStars(amount, reasonText) {
    const stu = getCurrentStudent();
    if (!stu) return;
    stu.stars += amount;
    stu.lastActive = '剛剛';
    saveState();
    if (window.FungSFX) {
      window.FungSFX.success();
      window.FungSFX.burstConfetti(document.querySelector('.star-pill'), 18);
    }
    const starPill = document.querySelector('.star-pill');
    if (starPill) {
      starPill.classList.remove('is-star-pop');
      void starPill.offsetWidth;
      starPill.classList.add('is-star-pop');
    }
    showToast(`✨ 獲得 +${amount} 語言能量星！${reasonText || ''}`, true);
  }

  function ensureDailyRewards(stu) {
    if (!stu) return { date: getTodayDateHK(), keys: [], caps: {} };
    if (!stu.artLevelProgress) stu.artLevelProgress = {};
    const todayHK = getTodayDateHK();
    const cur = stu.artLevelProgress._dailyRewards;
    if (!cur || cur.date !== todayHK) {
      stu.artLevelProgress._dailyRewards = { date: todayHK, keys: [], caps: {} };
    }
    if (!Array.isArray(stu.artLevelProgress._dailyRewards.keys)) {
      stu.artLevelProgress._dailyRewards.keys = [];
    }
    if (!stu.artLevelProgress._dailyRewards.caps) {
      stu.artLevelProgress._dailyRewards.caps = {};
    }
    return stu.artLevelProgress._dailyRewards;
  }

  function claimDailyReward(stu, rewardKey, starsAmount, reasonText) {
    if (!stu) return 0;
    const dr = ensureDailyRewards(stu);
    if (dr.keys.includes(rewardKey)) {
      saveState();
      showToast('✨ 今日已領取過此關星星，繼續重溫練習也很棒！');
      return 0;
    }
    dr.keys.push(rewardKey);
    addStars(starsAmount, reasonText);
    return starsAmount;
  }

  function claimDailyCappedStars(stu, capKey, maxStars, amount, reasonText) {
    if (!stu) return 0;
    const dr = ensureDailyRewards(stu);
    const used = Number(dr.caps[capKey] || 0);
    if (used >= maxStars) return 0;
    const grant = Math.min(amount, maxStars - used);
    if (grant <= 0) return 0;
    dr.caps[capKey] = used + grant;
    addStars(grant, reasonText);
    return grant;
  }

  function getComplexCompletedSteps(stu, connId) {
    if (!stu || !stu.artLevelProgress || !stu.artLevelProgress._complexCompletedSteps) return [];
    const arr = stu.artLevelProgress._complexCompletedSteps[connId];
    return Array.isArray(arr) ? arr : [];
  }

  function markComplexStepDone(stu, connId, stepKey) {
    if (!stu || !connId || !stepKey) return;
    if (!stu.artLevelProgress) stu.artLevelProgress = {};
    if (!stu.artLevelProgress._complexCompletedSteps) stu.artLevelProgress._complexCompletedSteps = {};
    if (!Array.isArray(stu.artLevelProgress._complexCompletedSteps[connId])) {
      stu.artLevelProgress._complexCompletedSteps[connId] = [];
    }
    if (!stu.artLevelProgress._complexCompletedSteps[connId].includes(stepKey)) {
      stu.artLevelProgress._complexCompletedSteps[connId].push(stepKey);
    }
  }

  function getNowHKTimestampString() {
    const hk = new Date(Date.now() + 8 * 3600 * 1000);
    return `${hk.getUTCFullYear()}-${String(hk.getUTCMonth() + 1).padStart(2, '0')}-${String(hk.getUTCDate()).padStart(2, '0')} ${String(hk.getUTCHours()).padStart(2, '0')}:${String(hk.getUTCMinutes()).padStart(2, '0')}`;
  }

  function syncCurrentStudentToCloud(logEntry = null) {
    const stu = getCurrentStudent();
    if (!stu) return;
    if (logEntry) {
      if (!Array.isArray(state.practiceLogs)) state.practiceLogs = [];
      state.practiceLogs.unshift({
        timestampHK: getNowHKTimestampString(),
        code: stu.code,
        grade: stu.grade || '',
        activityType: logEntry.activityType || '',
        targetId: logEntry.targetId || '',
        levelKey: logEntry.levelKey || '',
        scoreSummary: logEntry.scoreSummary || '',
        starsEarned: Number(logEntry.starsEarned || 0)
      });
      if (state.practiceLogs.length > 120) {
        state.practiceLogs = state.practiceLogs.slice(0, 120);
      }
      saveState();
    }
    if (!window.FungCloud || !window.FungCloud.isConnected()) {
      updateSyncStatusUI();
      return;
    }
    window.FungCloud.syncStudent(stu, logEntry).then((res) => {
      if (res && res.ok) {
        if (res.student) {
          mergeCloudStudentSafely(res.student);
          saveState();
        }
        updateSyncStatusUI();
        if (loadPendingSync().length > 0) flushPendingSyncQueue(false);
      } else {
        enqueuePendingSync(stu, logEntry);
        updateSyncStatusUI();
        if (Date.now() - lastOfflineToastAt > 30000) {
          lastOfflineToastAt = Date.now();
          showToast('📶 暫時離線：進度已安全保存於本機，連網後將自動同步！');
        }
      }
    }).catch(() => {
      enqueuePendingSync(stu, logEntry);
      updateSyncStatusUI();
      if (Date.now() - lastOfflineToastAt > 30000) {
        lastOfflineToastAt = Date.now();
        showToast('📶 暫時離線：進度已安全保存於本機，連網後將自動同步！');
      }
    });
  }

  function showToast(msg, isStar = false) {
    const layer = document.getElementById('toast-layer');
    if (!layer) return;
    const el = document.createElement('div');
    el.className = 'toast' + (isStar ? ' toast-star' : '');
    el.textContent = msg;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function normalizeCode(val) {
    const s = String(val || '').trim();
    if (!s) return '';
    return /^\d{1,5}$/.test(s) ? s.padStart(5, '0') : s;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---------- Cantonese Audio Player (MP3 first, seamless Web Speech fallback) ----------
  function pickHkVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const found =
      voices.find((v) => /zh[-_]HK/i.test(v.lang)) ||
      voices.find((v) => /yue|cantonese|hong\s*kong|sin-ji|tracy/i.test(`${v.name || ''} ${v.lang || ''}`)) ||
      voices.find((v) => /zh[-_]TW|zh/i.test(v.lang));
    if (found) cachedHkVoice = found;
    return cachedHkVoice;
  }

  function maybeShowIosAudioTip() {
    try {
      const isIos = /iPad|iPhone|iPod/i.test(navigator.userAgent || '') ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      if (!isIos || sessionStorage.getItem('fung_ios_audio_hint_shown')) return;
      sessionStorage.setItem('fung_ios_audio_hint_shown', '1');
      showToast('🔊 溫馨提示：如未聽見聲音，請確認 iPad／iPhone 側邊未開啟靜音模式。');
    } catch (e) {}
  }

  function speakCantonese(text, rate = 0.92) {
    if (!('speechSynthesis' in window)) {
      showToast('此瀏覽器暫不支援語音朗讀，請使用 Safari 或 Chrome。');
      return;
    }
    maybeShowIosAudioTip();
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const hkVoice = pickHkVoice();
    if (hkVoice) utter.voice = hkVoice;
    utter.lang = 'zh-HK';
    utter.rate = rate;
    utter.pitch = 1.03;
    window.speechSynthesis.speak(utter);
  }

  function clearRecordingTimers() {
    if (recordingTimerId) {
      clearInterval(recordingTimerId);
      recordingTimerId = null;
    }
    if (recordingMaxTimerId) {
      clearTimeout(recordingMaxTimerId);
      recordingMaxTimerId = null;
    }
  }

  function stopAllPlayback() {
    if (activeAudioPlayer) {
      try {
        activeAudioPlayer.pause();
        activeAudioPlayer.currentTime = 0;
      } catch (e) {}
      activeAudioPlayer = null;
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    if (isRecording) {
      recordingCancelled = true;
      isRecording = false;
      clearRecordingTimers();
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        try { mediaRecorder.stop(); } catch (e) {}
      }
    }
  }

  function playAudioClip(audioKey, fallbackText, rate = 1.0, customUrl = '') {
    stopAllPlayback();
    maybeShowIosAudioTip();
    let url = '';
    if (customUrl && customUrl.trim()) {
      url = customUrl.trim();
    } else if (audioKey && window.FUNG_AUDIO_FILES && window.FUNG_AUDIO_FILES.has(audioKey)) {
      url = `./assets/audio/${encodeURIComponent(audioKey)}.mp3`;
    }
    if (!url) {
      speakCantonese(fallbackText, Math.min(1.0, rate * 0.92));
      return;
    }
    const audio = new Audio(url);
    activeAudioPlayer = audio;
    audio.playbackRate = rate;
    if ('preservesPitch' in audio) audio.preservesPitch = true;
    if ('webkitPreservesPitch' in audio) audio.webkitPreservesPitch = true;
    audio.onerror = () => {
      if (activeAudioPlayer === audio) activeAudioPlayer = null;
      speakCantonese(fallbackText, Math.min(1.0, rate * 0.92));
    };
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (activeAudioPlayer === audio) activeAudioPlayer = null;
        speakCantonese(fallbackText, Math.min(1.0, rate * 0.92));
      });
    }
  }

  function renderRecordingTimerHTML(target) {
    if (!isRecording || recordingTarget !== target) return '';
    const sec = Math.min(60, Math.max(0, Math.floor((Date.now() - recordingStartedAt) / 1000)));
    const mm = Math.floor(sec / 60);
    const ss = String(sec % 60).padStart(2, '0');
    return `<span class="rec-live-pill" id="rec-live-pill">🔴 錄音中 ${mm}:${ss} / 1:00</span>`;
  }

  // ---------- Local Voice Recorder (iOS Safari audio/mp4 compatible) ----------
  async function toggleLocalRecord(target) {
    if (isRecording) {
      recordingCancelled = false;
      isRecording = false;
      clearRecordingTimers();
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        try { mediaRecorder.stop(); } catch (e) {}
      }
      render();
      return;
    }
    stopAllPlayback();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      showToast('此裝置尚未開放咪高峰權限，家長可直接聆聽孩子發音並評分！');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunks = [];
      const candidateTypes = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];
      const supportedMime =
        typeof MediaRecorder.isTypeSupported === 'function'
          ? candidateTypes.find((t) => MediaRecorder.isTypeSupported(t)) || ''
          : '';
      mediaRecorder = supportedMime
        ? new MediaRecorder(stream, { mimeType: supportedMime })
        : new MediaRecorder(stream);
      recordingTarget = target;
      recordingCancelled = false;
      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) audioChunks.push(e.data);
      };
      mediaRecorder.onstop = () => {
        clearRecordingTimers();
        stream.getTracks().forEach((t) => t.stop());
        if (recordingCancelled) {
          recordingCancelled = false;
          return;
        }
        const mime = (mediaRecorder && mediaRecorder.mimeType) || supportedMime || 'audio/mp4';
        const blob = new Blob(audioChunks, { type: mime });
        if (lastRecordingUrl) URL.revokeObjectURL(lastRecordingUrl);
        lastRecordingUrl = URL.createObjectURL(blob);
        showToast('🎙️ 錄音完成！點擊「聽回自己的聲音」即可播放（100% 留存於本機）。');
        render();
      };
      mediaRecorder.start();
      isRecording = true;
      recordingStartedAt = Date.now();
      clearRecordingTimers();
      recordingTimerId = setInterval(() => {
        const pill = document.getElementById('rec-live-pill');
        if (!pill || !isRecording) return;
        const sec = Math.min(60, Math.max(0, Math.floor((Date.now() - recordingStartedAt) / 1000)));
        const mm = Math.floor(sec / 60);
        const ss = String(sec % 60).padStart(2, '0');
        pill.textContent = `🔴 錄音中 ${mm}:${ss} / 1:00`;
      }, 500);
      recordingMaxTimerId = setTimeout(() => {
        if (!isRecording) return;
        recordingCancelled = false;
        isRecording = false;
        clearRecordingTimers();
        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
          try { mediaRecorder.stop(); } catch (e) {}
        }
        showToast('⏱️ 單次錄音已達 60 秒上限，系統已自動停止並儲存錄音！');
      }, 60000);
      render();
    } catch (err) {
      showToast('未取得咪高峰權限，仍可照常跟讀並點擊評分！');
    }
  }

  function playLocalRecording() {
    if (!lastRecordingUrl) return;
    stopAllPlayback();
    maybeShowIosAudioTip();
    const audio = new Audio(lastRecordingUrl);
    activeAudioPlayer = audio;
    audio.onended = () => {
      if (activeAudioPlayer === audio) activeAudioPlayer = null;
    };
    audio.play().catch(() => {
      if (activeAudioPlayer === audio) activeAudioPlayer = null;
      showToast('播放錄音失敗，請重新錄音再試。');
    });
  }

  // ---------- Focused Weekly Mission & Unlock Engine ----------
  function parseAssignedTarget(t) {
    const str = String(t || '').trim();
    if (!str) return null;
    if (str.includes(':')) {
      const parts = str.split(':');
      return { raw: str, baseId: parts[0], levelKey: parts[1] || null };
    }
    return { raw: str, baseId: str, levelKey: null };
  }

  function describeTarget(targetRaw) {
    const parsed = parseAssignedTarget(targetRaw);
    if (!parsed) return { label: targetRaw, type: 'other', baseId: targetRaw, levelKey: null };
    const { baseId, levelKey } = parsed;
    if (baseId === 'articulation') {
      return { label: '發音魔法屋練習', type: 'articulation', baseId, levelKey };
    }
    if (baseId === 'narrative') {
      return { label: '故事小導演敍事', type: 'narrative', baseId, levelKey };
    }
    if (baseId === 'complex') {
      return { label: '複句建築師練習', type: 'complex', baseId, levelKey };
    }
    const artGrp = state.articulationGroups.find((g) => g.id === baseId);
    if (artGrp) {
      const lv = levelKey ? artGrp.levels.find((l) => l.key === levelKey) : null;
      return {
        label: `發音 ${artGrp.code} ${artGrp.name}${lv ? ` · ${lv.shortLabel}` : ''}`,
        type: 'articulation',
        baseId: artGrp.id,
        levelKey: lv ? lv.key : null
      };
    }
    const story = state.stories.find((s) => s.id === baseId);
    if (story) {
      return {
        label: `故事《${story.title}》`,
        type: 'narrative',
        baseId: story.id,
        levelKey: null
      };
    }
    const cData = getComplexData();
    const complexConn = (cData.CONNECTIVES || []).find((c) => c.id === baseId);
    if (complexConn) {
      const st = levelKey ? (cData.STEPS || []).find((sp) => sp.key === levelKey) : null;
      const suffix = st ? ` · ${st.shortLabel}` : levelKey === 'life' ? ' · 生活打卡' : '';
      return {
        label: `複句 ${complexConn.shortName}${suffix}`,
        type: 'complex',
        baseId: complexConn.id,
        levelKey: st ? st.key : null
      };
    }
    return { label: targetRaw, type: 'other', baseId, levelKey };
  }

  function getMissionState(stu) {
    const allComplexIds = new Set((getComplexData().CONNECTIVES || []).map((c) => c.id));
    if (!stu) {
      return {
        hasMission: false,
        assigned: [],
        completedSet: new Set(),
        allCompleted: true,
        isRestricted: false,
        needsArticulation: true,
        needsNarrative: true,
        needsComplex: true,
        allowedArtGroups: new Set(state.articulationGroups.map((g) => g.id)),
        allowedStories: new Set(state.stories.map((s) => s.id)),
        allowedComplexIds: allComplexIds
      };
    }
    ensureStudentWeekFresh(stu);
    const assigned = (stu.assignedTargets || []).filter(Boolean);
    const hasMission = assigned.length > 0;
    const completedSet = new Set(stu.weeklyCompletedTargets || []);
    const currentWeek = getHKWeekKey();
    const allCompleted =
      !hasMission ||
      stu.completedAssignedWeek === currentWeek ||
      assigned.every((t) => completedSet.has(t));
    const isRestricted = hasMission && !allCompleted;

    if (!isRestricted) {
      return {
        hasMission,
        assigned,
        completedSet,
        allCompleted,
        isRestricted: false,
        needsArticulation: true,
        needsNarrative: true,
        needsComplex: true,
        allowedArtGroups: new Set(state.articulationGroups.map((g) => g.id)),
        allowedStories: new Set(state.stories.map((s) => s.id)),
        allowedComplexIds: allComplexIds
      };
    }

    const allowedArtGroups = new Set();
    const allowedStories = new Set();
    const allowedComplexIds = new Set();
    let needsArticulation = false;
    let needsNarrative = false;
    let needsComplex = false;

    assigned.forEach((raw) => {
      const info = describeTarget(raw);
      if (info.type === 'articulation') {
        needsArticulation = true;
        if (info.baseId === 'articulation') {
          state.articulationGroups.forEach((g) => allowedArtGroups.add(g.id));
        } else {
          allowedArtGroups.add(info.baseId);
        }
      } else if (info.type === 'narrative') {
        needsNarrative = true;
        if (info.baseId === 'narrative') {
          state.stories.forEach((s) => allowedStories.add(s.id));
        } else {
          allowedStories.add(info.baseId);
        }
      } else if (info.type === 'complex') {
        needsComplex = true;
        if (info.baseId === 'complex') {
          allComplexIds.forEach((cid) => allowedComplexIds.add(cid));
        } else {
          allowedComplexIds.add(info.baseId);
        }
      }
    });

    return {
      hasMission,
      assigned,
      completedSet,
      allCompleted: false,
      isRestricted: true,
      needsArticulation,
      needsNarrative,
      needsComplex,
      allowedArtGroups,
      allowedStories,
      allowedComplexIds
    };
  }

  function markMissionActivityCompleted(stu, activityType, targetId, levelKey = '') {
    ensureStudentWeekFresh(stu);
    const assigned = (stu.assignedTargets || []).filter(Boolean);
    if (assigned.length === 0) return false;

    const wasDone = stu.completedAssignedWeek === getHKWeekKey();
    let touched = false;

    assigned.forEach((raw) => {
      const parsed = parseAssignedTarget(raw);
      if (!parsed) return;
      const match =
        (activityType === 'articulation' &&
          (parsed.baseId === 'articulation' ||
            (parsed.baseId === targetId && (!parsed.levelKey || parsed.levelKey === levelKey)))) ||
        (activityType === 'narrative' && (parsed.baseId === 'narrative' || parsed.baseId === targetId)) ||
        (activityType === 'complex' &&
          (parsed.baseId === 'complex' ||
            (parsed.baseId === targetId && (!parsed.levelKey || parsed.levelKey === levelKey))));
      if (match && !stu.weeklyCompletedTargets.includes(raw)) {
        stu.weeklyCompletedTargets.push(raw);
        touched = true;
      }
    });

    const allNowDone = assigned.every((t) => stu.weeklyCompletedTargets.includes(t));
    if (allNowDone && !wasDone) {
      stu.completedAssignedWeek = getHKWeekKey();
      if (window.FungSFX) {
        window.FungSFX.celebrate();
        window.FungSFX.burstConfetti(null, 34);
      }
      showToast('🎉 本週指定任務已完成！已解鎖「全部練習」自由探索！', true);
      return true;
    }
    return touched;
  }

  // ---------- Header & Navigation ----------
  function getLatestTherapistMessageForStudent(stu) {
    if (!stu) return null;
    const msgs = (state.parentMessages || [])
      .filter((m) => normalizeCode(m.code) === stu.code)
      .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
    const latest = msgs[msgs.length - 1];
    if (latest && (latest.sender === 'therapist' || latest.topic === '馮Sir回覆')) return latest;
    return null;
  }

  function hasUnreadTherapistMessage(stu) {
    const latest = getLatestTherapistMessageForStudent(stu);
    if (!latest) return false;
    const msgKey = String(latest.id || latest.date || latest.message || '');
    return Boolean(msgKey && msgKey !== seenTherapistMsgId);
  }

  function updateHeaderUI() {
    const stu = getCurrentStudent();
    const headerEl = document.getElementById('site-header');
    const bottomNav = document.getElementById('mobile-bottom-nav');
    const shell = document.getElementById('app');

    const showChrome = currentTab !== 'login' && (stu !== null || currentTab === 'admin');
    if (headerEl) headerEl.hidden = !showChrome;

    const showBottom = Boolean(stu && currentTab !== 'login' && currentTab !== 'admin');
    if (bottomNav) bottomNav.hidden = !showBottom;
    if (shell) shell.classList.toggle('has-bottom-bar', showBottom);

    const mobileParentBtn = document.getElementById('btn-mobile-parent-menu');
    const mobileParentBadge = document.getElementById('mobile-parent-badge');
    if (mobileParentBtn) mobileParentBtn.hidden = !(stu && currentTab !== 'login' && currentTab !== 'admin');
    if (mobileParentBadge) mobileParentBadge.hidden = !hasUnreadTherapistMessage(stu);

    const mission = getMissionState(stu);
    document.querySelectorAll('[data-mission-guard]').forEach((el) => {
      const guard = el.dataset.missionGuard;
      if (guard === 'articulation') el.hidden = stu ? !mission.needsArticulation : false;
      else if (guard === 'narrative') el.hidden = stu ? !mission.needsNarrative : false;
      else if (guard === 'complex') el.hidden = stu ? !mission.needsComplex : false;
    });

    if (stu) {
      const label = document.getElementById('current-student-label');
      const petEmojiEl = document.getElementById('header-pet-emoji');
      const starNum = document.getElementById('header-star-count');
      const weeklyEl = document.getElementById('header-weekly-label');
      if (label) label.textContent = formatStudentDisplay(stu);
      if (petEmojiEl) petEmojiEl.innerHTML = window.FungArt.getPetAvatarSVG(stu.petId);
      if (starNum) starNum.textContent = stu.stars;
      if (weeklyEl) {
        const done = stu.weeklySessions || 0;
        const target = stu.weeklyTarget || 3;
        weeklyEl.textContent = done >= target ? `本週 ${done}/${target} 已達標` : `本週 ${done}/${target}`;
      }
    } else if (currentTab === 'admin') {
      const label = document.getElementById('current-student-label');
      const petEmojiEl = document.getElementById('header-pet-emoji');
      const starNum = document.getElementById('header-star-count');
      const weeklyEl = document.getElementById('header-weekly-label');
      if (label) label.textContent = '馮Sir 管理模式';
      if (petEmojiEl) petEmojiEl.innerHTML = ico('settings');
      if (starNum) starNum.innerHTML = ico('settings');
      if (weeklyEl) weeklyEl.textContent = '管理後台';
    }

    document.querySelectorAll('.nav-tab, .mb-tab').forEach((btn) => {
      const navKey = btn.dataset.nav;
      const isTaskChild = (currentTab === 'articulation' || currentTab === 'narrative' || currentTab === 'complex') && navKey === 'tasks';
      btn.classList.toggle('is-active', navKey === currentTab || isTaskChild);
    });
    updateSyncStatusUI();
  }

  function resetCardRuntimeState() {
    artRepCount = 0;
    artRepNudgedCardKey = '';
    awarenessFoundIndices = new Set();
    awarenessWrongIdx = null;
  }

  function loginWithStudent(stu, opts = {}) {
    ensureStudentWeekFresh(stu);
    activeStudentCode = stu.code;
    draftAdj = stu.adjective;
    draftAnimal = stu.animal;
    try {
      sessionStorage.setItem(SESSION_KEY, stu.code);
    } catch (e) {}

    if (opts.remember !== false && rememberThisDevice) {
      saveRecentCode(stu.code);
    }

    const mission = getMissionState(stu);
    if (mission.isRestricted && mission.allowedArtGroups.size > 0 && !mission.allowedArtGroups.has(artGroupId)) {
      artGroupId = [...mission.allowedArtGroups][0];
      const firstAssignedArt = mission.assigned
        .map(parseAssignedTarget)
        .find((p) => p && p.baseId === artGroupId);
      if (firstAssignedArt && firstAssignedArt.levelKey) {
        artLevelKey = firstAssignedArt.levelKey;
      }
    }
    if (mission.isRestricted && mission.allowedStories.size > 0 && !mission.allowedStories.has(narrativeStoryId)) {
      narrativeStoryId = [...mission.allowedStories][0];
      initNarrativeStory(narrativeStoryId);
    }
    if (mission.isRestricted && mission.allowedComplexIds && mission.allowedComplexIds.size > 0) {
      const targetCid = mission.allowedComplexIds.has(csConnId) ? csConnId : [...mission.allowedComplexIds][0];
      resetComplexRuntimeForConnective(targetCid);
      const firstAssignedComplex = mission.assigned
        .map(parseAssignedTarget)
        .find((p) => p && p.baseId === targetCid);
      if (firstAssignedComplex && firstAssignedComplex.levelKey) {
        csStep = firstAssignedComplex.levelKey;
        if (csStep === 'step6c') initComplexBuildQuestion(getActiveConnective());
      }
    }

    navigate('home');
    showToast(`歡迎回來，${formatStudentDisplay(stu)}！`, true);

    if (window.FungCloud && window.FungCloud.isConnected()) {
      const syncThenFetch = hasPendingSyncForCode(stu.code)
        ? flushPendingSyncQueue(true)
        : Promise.resolve(0);
      syncThenFetch
        .then(() => window.FungCloud.fetchStudent(stu.code))
        .then((res) => {
          if (res && res.ok && res.student) {
            mergeCloudStudentSafely(res.student);
            saveState();
            render();
          }
        })
        .catch(() => {});
      loadStudentChatThread(stu.code, false);
    }
  }

  function logoutToGate() {
    activeStudentCode = null;
    loginInputVal = '';
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {}
    navigate('login');
  }

  function navigate(tab) {
    stopAllPlayback();
    if (tab !== 'login' && tab !== 'admin' && !getCurrentStudent()) {
      currentTab = 'login';
      updateHeaderUI();
      render();
      return;
    }
    const stu = getCurrentStudent();
    if (stu && tab === 'articulation') {
      const m = getMissionState(stu);
      if (m.isRestricted && !m.allowedArtGroups.has(artGroupId) && m.allowedArtGroups.size > 0) {
        artGroupId = [...m.allowedArtGroups][0];
      }
      if (artSprintDone === 0 && !artTipPinnedByUser) {
        artTipExpanded = true;
      }
    }
    if (stu && tab === 'narrative') {
      const m = getMissionState(stu);
      if (m.isRestricted && !m.allowedStories.has(narrativeStoryId) && m.allowedStories.size > 0) {
        initNarrativeStory([...m.allowedStories][0]);
      }
    }
    if (stu && tab === 'complex') {
      const m = getMissionState(stu);
      if (m.isRestricted && m.needsComplex && !m.allowedComplexIds.has(csConnId) && m.allowedComplexIds.size > 0) {
        resetComplexRuntimeForConnective([...m.allowedComplexIds][0]);
      }
      if (csStep === 'step6c' && csBuildPoolOrder.length === 0) {
        initComplexBuildQuestion(getActiveConnective());
      }
    }
    currentTab = tab;
    if (tab === 'contact' && stu) {
      const latestT = getLatestTherapistMessageForStudent(stu);
      if (latestT) {
        seenTherapistMsgId = String(latestT.id || latestT.date || latestT.message || '');
      }
    }
    if (tab === 'pet' && stu) {
      draftAdj = stu.adjective;
      draftAnimal = stu.animal;
    }
    if (tab === 'narrative' && narrativeOrder.length === 0) {
      initNarrativeStory(narrativeStoryId);
    }
    if (tab === 'articulation' && !listenQuestion) {
      prepareListenQuestion();
    }
    updateHeaderUI();
    render();
    if (tab === 'contact' && stu) {
      loadStudentChatThread(stu.code, false);
      scrollWaChatToBottom();
    }
    if (tab === 'admin' && adminSubTab === 'messages') {
      scrollWaChatToBottom();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------- VIEW 0: STUDENT LOGIN GATE ----------
  function renderOtpSlotsHTML(codeRaw) {
    const digits = String(codeRaw || '').replace(/\D/g, '').slice(0, 5);
    return [0, 1, 2, 3, 4]
      .map((idx) => {
        const ch = digits[idx] || '';
        const isActive = idx === Math.min(digits.length, 4) && digits.length < 5;
        return `<span class="otp-slot ${ch ? 'is-filled' : ''} ${isActive ? 'is-active' : ''}" data-focus-login>${ch ? escapeHtml(ch) : ''}</span>`;
      })
      .join('');
  }

  function renderLoginMatchHTML(codeRaw, forceError = false) {
    const digits = String(codeRaw || '').replace(/\D/g, '').slice(0, 5);
    if (!digits) {
      return `<p class="login-hint-copy">輸入手冊上的 5 位學生編號（或掃描 QR 通行證）後，<br />下方會顯示你的魔法寵物及專屬名稱！</p>`;
    }
    if (digits.length < 5 && !forceError) {
      return `
        <div class="login-progress-hint">
          ${ico('sparkles')} 已輸入 ${digits.length} / 5 位數字，尚欠 <strong>${5 - digits.length}</strong> 位即可顯示你的魔法寵物！
        </div>`;
    }
    const stu = lookupStudentByCode(digits);
    if (!stu) {
      return `
        <div class="privacy-callout" style="margin-top:14px;background:var(--rose-100);border-color:#fecdd3;color:var(--rose-600);text-align:center;">
          ${ico('search')} 找不到 5 位學生編號「${escapeHtml(digits)}」，請核對通行證或向馮Sir查詢！
        </div>`;
    }
    ensureStudentWeekFresh(stu);
    const pet = getPetMeta(stu.petId);
    const display = formatStudentDisplay(stu);
    return `
      <div class="identity-popup" id="login-identity-card">
        <div class="identity-pet-thumb">
          ${window.FungArt.getPetAvatarSVG(stu.petId)}
        </div>
        <div style="flex:1;min-width:0;">
          <span class="portal-tag tag-sun">編號 ${escapeHtml(stu.code)} · ${escapeHtml(pet.name)}</span>
          <h2 style="margin:6px 0 4px;font-size:1.25rem;color:var(--ink-900);">${escapeHtml(display)}</h2>
          <p style="margin:0 0 10px;font-size:0.86rem;color:var(--ink-500);">
            ${ico('star')} ${stu.stars} 顆能量星 · ${ico('calendar')} 本週完成 ${stu.weeklySessions}/${stu.weeklyTarget} 次
          </p>
          <label class="remember-device-row">
            <input type="checkbox" id="chk-remember-device" ${rememberThisDevice ? 'checked' : ''} />
            <span>在這部裝置記住此編號，下次一按直接進入（公用 iPad 可取消勾選）</span>
          </label>
          <button type="button" class="btn btn-primary" id="btn-enter-home" style="width:100%;">
            ${ico('sparkles')} 進入魔法小天地首頁 ${ico('arrow-right')}
          </button>
        </div>
      </div>
    `;
  }

  function renderLoginGate() {
    const cloudPill = window.FungCloud && window.FungCloud.isConnected()
      ? `<span class="portal-tag tag-mint">${ico('cloud')} 雲端即時同步已連接</span>`
      : '';

    const recentStudents = loadRecentCodes()
      .map((c) => lookupStudentByCode(c))
      .filter(Boolean);
    const isSharedDevice = recentStudents.length >= 2;

    const recentSectionHTML =
      recentStudents.length === 0
        ? ''
        : `
          <div class="recent-login-section" aria-label="本機常用帳號登入">
            <div class="recent-login-head">
              <span>${ico('sparkles')} ${isSharedDevice ? '本機常用帳號（多人共用裝置：點選後請核對寵物與名稱再進入）' : '本機常用帳號（點一下直接進入）'}</span>
              <button type="button" class="btn-text-subtle" id="btn-clear-recent-codes">清除紀錄</button>
            </div>
            <div class="recent-login-grid">
              ${recentStudents
                .map((s) => {
                  ensureStudentWeekFresh(s);
                  const done = s.weeklySessions || 0;
                  const target = s.weeklyTarget || 3;
                  const weekLabel =
                    done >= target ? `${ico('check-circle')} 本週 ${done}/${target} 已達標` : `${ico('calendar')} 本週 ${done}/${target} 次`;
                  return `
                    <div class="recent-login-item">
                      <button type="button" class="recent-login-card" data-quick-login="${escapeHtml(s.code)}">
                        <div class="recent-pet-avatar">${window.FungArt.getPetAvatarSVG(s.petId)}</div>
                        <div class="recent-login-meta">
                          <div class="recent-login-name">${escapeHtml(formatStudentDisplay(s))}</div>
                          <div class="recent-login-sub">編號 ${escapeHtml(s.code)} · ${ico('star')} ${s.stars}</div>
                          <span class="portal-tag ${done >= target ? 'tag-mint' : 'tag-sky'}">${weekLabel}</span>
                        </div>
                      </button>
                      <button type="button" class="recent-remove-btn" data-remove-recent="${escapeHtml(s.code)}" aria-label="移除編號 ${escapeHtml(s.code)} 本機紀錄" title="從此裝置移除">✕</button>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        `;

    return `
      <section class="login-shell">
        <div class="card card-sky">
          <div class="login-hero-head">
            <div class="login-avatar">
              ${window.FungArt.getFungSirMedia('happy')}
            </div>
            <span class="portal-tag tag-sky">${ico('badge-talk')} 校本言語治療 · 家居訓練任務</span>
            <h1 style="margin:4px 0 0;font-size:1.55rem;color:var(--ink-900);">歡迎來到魔法言語小天地</h1>
            <p class="login-sub-copy">
              請輸入你的 <strong>5 位學生編號</strong>（或用相機掃描專屬 QR 通行證），<br />核對寵物及名稱後即可進入！
            </p>
            ${cloudPill}
          </div>

          ${recentSectionHTML}

          <form id="login-gate-form" style="margin-top:18px;">
            <label for="login-code-input" style="display:block;font-weight:800;margin-bottom:10px;text-align:center;color:var(--sky-700);">
              ${ico('backpack')} 輸入 5 位學生編號（例如 26001）
            </label>
            <div class="otp-digit-row" id="login-otp-slots" aria-hidden="true">
              ${renderOtpSlotsHTML(loginInputVal)}
            </div>
            <input
              id="login-code-input"
              class="login-code-input"
              type="text"
              inputmode="numeric"
              pattern="[0-9]*"
              maxlength="5"
              autocomplete="off"
              placeholder="輸入 5 位數字"
              value="${escapeHtml(loginInputVal)}"
            />
          </form>

          <div id="login-match-slot">
            ${renderLoginMatchHTML(loginInputVal)}
          </div>
        </div>

        <div style="text-align:center;">
          <button type="button" class="btn btn-outline btn-sm" data-nav="admin">
            ${ico('settings')} 馮Sir 治療師管理後台登入
          </button>
        </div>
      </section>
    `;
  }

  // ---------- VIEW 1: HOME (馮Sir的話 → 今週任務 → Dashboard → Top 10 努力榜) ----------
  function renderMissionBannerHTML(stu, mission) {
    if (!mission.hasMission) return '';
    if (!mission.isRestricted) {
      return `
        <section class="mission-banner mission-ticket is-done" aria-label="本週任務已完成">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <strong style="font-size:1.06rem;color:var(--mint-600);">${ico('sparkles')} 本週指定任務已完成！已解鎖「全部練習」自由探索！</strong>
              <p style="margin:4px 0 0;font-size:0.9rem;color:var(--ink-700);">你現在可以自由選擇發音魔法屋 8 組粵語音組，或挑戰 6 個香港社區故事，繼續累積能量星照顧寵物。</p>
            </div>
            <span class="portal-tag tag-mint">${ico('check-circle')} 本週指定任務達標</span>
          </div>
        </section>
      `;
    }

    const actionButtons = mission.assigned
      .map((raw) => {
        const info = describeTarget(raw);
        const done = mission.completedSet.has(raw);
        if (info.type === 'articulation') {
          return `
            <button type="button" class="btn ${done ? 'btn-mint' : 'btn-primary'} btn-sm" data-launch-art="${escapeHtml(info.baseId)}" data-launch-level="${escapeHtml(info.levelKey || '')}">
              ${done ? ico('check-circle') : ico('speech')} ${escapeHtml(info.label)}${done ? '（已完成）' : ` ${ico('arrow-right')}`}
            </button>
          `;
        }
        if (info.type === 'narrative') {
          return `
            <button type="button" class="btn ${done ? 'btn-mint' : 'btn-sun'} btn-sm" data-launch-story="${escapeHtml(info.baseId)}">
              ${done ? ico('check-circle') : ico('book')} ${escapeHtml(info.label)}${done ? '（已完成）' : ` ${ico('arrow-right')}`}
            </button>
          `;
        }
        if (info.type === 'complex') {
          return `
            <button type="button" class="btn ${done ? 'btn-mint' : 'btn-primary'} btn-sm" data-launch-complex="${escapeHtml(info.baseId)}" data-launch-step="${escapeHtml(info.levelKey || '')}">
              ${done ? ico('check-circle') : ico('puzzle')} ${escapeHtml(info.label)}${done ? '（已完成）' : ` ${ico('arrow-right')}`}
            </button>
          `;
        }
        return `<span class="portal-tag tag-sun">${escapeHtml(info.label)}</span>`;
      })
      .join('');

    return `
      <section class="mission-banner mission-ticket" aria-label="馮Sir本週任務">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;">
          <div>
            <span class="portal-tag tag-sun">${ico('ticket')} 專注目標模式 · 魔法任務車票</span>
            <h2 style="margin:6px 0 4px;font-size:1.15rem;color:var(--ink-900);">${ico('target')} 馮Sir本週任務（完成後即可解鎖「全部練習」！）</h2>
            <p style="margin:0;font-size:0.9rem;color:var(--ink-700);">
              為協助你更專心完成練習，系統已先為你開啟本週指定的訓練目標；完成一次指定任務後，即可解鎖其他趣味練習關卡。
            </p>
          </div>
          <button type="button" class="speak-inline-btn" data-speak-text="馮Sir本週任務。請先完成以下指定的訓練目標，完成後即可解鎖全部練習關卡。">${ico('volume')} 聽提示</button>
        </div>
        <div class="mission-actions">${actionButtons}</div>
      </section>
    `;
  }

  function buildLeaderboardData(stu) {
    const isTestUser = Boolean(stu && (stu.code === '03489' || stu.grade === '試用'));
    let sorted = Array.isArray(state.cloudLeaderboard) && state.cloudLeaderboard.length > 0
      ? state.cloudLeaderboard.map((row) => ({ ...row, _isCloud: true }))
      : state.students.map((s) => ({
          _code: s.code,
          grade: s.grade,
          adjective: s.adjective,
          animal: s.animal,
          petId: s.petId,
          weeklySessions: s.weeklySessions || 0,
          weeklyTarget: s.weeklyTarget || 3,
          weeklyDaysCount: Array.isArray(s.weeklyDays) ? s.weeklyDays.length : 0,
          weeklyDays: s.weeklyDays || [],
          totalSessions: s.totalSessions || 0,
          stars: s.stars || 0
        }));

    sorted = sorted.filter((row) => {
      const code = row._code ? String(row._code) : '';
      return code !== '03489' && row.grade !== '試用';
    });

    const goalRatio = (r) => Math.min(r.weeklySessions || 0, r.weeklyTarget || 3) / Math.max(1, r.weeklyTarget || 3);
    const daysScore = (r) => (typeof r.weeklyDaysCount === 'number' ? r.weeklyDaysCount : Array.isArray(r.weeklyDays) ? r.weeklyDays.length : -1);
    const cappedSessions = (r) => Math.min(r.weeklySessions || 0, (r.weeklyTarget || 3) + 2);

    sorted.sort((a, b) => {
      const grDiff = goalRatio(b) - goalRatio(a);
      if (Math.abs(grDiff) > 0.001) return grDiff;
      const dA = daysScore(a);
      const dB = daysScore(b);
      if (dA >= 0 && dB >= 0 && dB !== dA) return dB - dA;
      if (cappedSessions(b) !== cappedSessions(a)) return cappedSessions(b) - cappedSessions(a);
      if ((b.stars || 0) !== (a.stars || 0)) return (b.stars || 0) - (a.stars || 0);
      return (b.totalSessions || 0) - (a.totalSessions || 0);
    });

    const myDisplay = stu ? formatStudentDisplay(stu) : '';
    const myRankIdx = (!stu || isTestUser)
      ? -1
      : sorted.findIndex((row) =>
          row._code ? row._code === stu.code : `${row.grade} - ${row.adjective}的${row.animal}` === myDisplay
        );

    return { sorted, isTestUser, myDisplay, myRankIdx };
  }

  function renderLeaderboardRowsHTML(lbData, stu, limit = 10) {
    const topRows = lbData.sorted.slice(0, limit);
    const showExtraMe = Boolean(stu && !lbData.isTestUser && (lbData.myRankIdx >= limit || lbData.myRankIdx === -1));

    const lbRowHTML = (row, rankNum, isMe) => {
      const rDisp = `${row.grade} - ${row.adjective}的${row.animal}`;
      const rankCls = rankNum <= 3 ? `lb-rank-${rankNum}` : '';
      return `
        <div class="lb-row ${isMe ? 'is-me' : ''}">
          <div class="lb-left">
            <span class="lb-rank ${rankCls}">${rankNum === 1 ? ico('crown') : rankNum}</span>
            <span class="lb-pet-mini">${window.FungArt.getPetAvatarSVG(row.petId)}</span>
            <div>
              <strong>${escapeHtml(rDisp)}</strong>
              ${isMe ? '<span class="portal-tag tag-sun" style="margin-left:6px;">你自己</span>' : ''}
            </div>
          </div>
          <span style="font-weight:800;color:var(--ink-700);font-size:0.86rem;">
            本週 ${row.weeklySessions || 0}/${row.weeklyTarget || 3} · 總計 ${row.totalSessions || 0}次 · ${ico('star')}${row.stars || 0}
          </span>
        </div>
      `;
    };

    return `
      <div class="leaderboard-list">
        ${topRows
          .map((row, idx) => {
            const isMe = Boolean(
              stu && !lbData.isTestUser && (row._code ? row._code === stu.code : `${row.grade} - ${row.adjective}的${row.animal}` === lbData.myDisplay)
            );
            return lbRowHTML(row, idx + 1, isMe);
          })
          .join('')}
        ${
          lbData.isTestUser
            ? `<div class="privacy-callout" style="margin-top:8px;">
                 ${ico('target')} 目前正使用馮Sir專用獨立試用編號 <strong>03489</strong>，練習紀錄不會列入全校學生努力榜。
               </div>`
            : showExtraMe && stu
            ? `<div style="text-align:center;color:var(--ink-500);font-size:0.82rem;padding:2px 0;">⋯⋯ 你的目前排名 ⋯⋯</div>
               ${lbRowHTML(
                 {
                   grade: stu.grade,
                   adjective: stu.adjective,
                   animal: stu.animal,
                   petId: stu.petId,
                   weeklySessions: stu.weeklySessions,
                   weeklyTarget: stu.weeklyTarget,
                   totalSessions: stu.totalSessions,
                   stars: stu.stars
                 },
                 lbData.myRankIdx >= 0 ? lbData.myRankIdx + 1 : '—',
                 true
               )}`
            : ''
        }
      </div>
    `;
  }

  function renderHome() {
    const stu = getCurrentStudent();
    const pet = getPetMeta(stu.petId);
    const display = formatStudentDisplay(stu);
    const mission = getMissionState(stu);
    const lbData = buildLeaderboardData(stu);

    const weeklyDone = stu.weeklySessions || 0;
    const weeklyTarget = stu.weeklyTarget || 3;

    // 將馮Sir的話按自然句號分段（若未手動換行）令版面整齊不出現零碎斷句
    const rawMsg = String(state.settings.fungSirMessage || '');
    const formattedMsg = rawMsg.includes('\n')
      ? rawMsg
      : rawMsg.replace(/([！。？])(?=[^\n])/g, '$1\n').trim();

    // 主舞台黃金按鈕：優先開啟未完成的本週指定任務，否則前往「任務中心」挑選訓練類別
    let heroCtaAttrs = 'data-nav="tasks"';
    let heroCtaLabel = `${ico('play')} 開始今日魔法任務`;
    if (mission.isRestricted && mission.assigned.length > 0) {
      const nextRaw = mission.assigned.find((t) => !mission.completedSet.has(t)) || mission.assigned[0];
      const nextInfo = describeTarget(nextRaw);
      if (nextInfo.type === 'articulation') {
        heroCtaAttrs = `data-launch-art="${escapeHtml(nextInfo.baseId)}" data-launch-level="${escapeHtml(nextInfo.levelKey || '')}"`;
        heroCtaLabel = `${ico('play')} 開始本週任務：${escapeHtml(nextInfo.label)}`;
      } else if (nextInfo.type === 'narrative') {
        heroCtaAttrs = `data-launch-story="${escapeHtml(nextInfo.baseId)}"`;
        heroCtaLabel = `${ico('play')} 開始本週任務：${escapeHtml(nextInfo.label)}`;
      } else if (nextInfo.type === 'complex') {
        heroCtaAttrs = `data-launch-complex="${escapeHtml(nextInfo.baseId)}" data-launch-step="${escapeHtml(nextInfo.levelKey || '')}"`;
        heroCtaLabel = `${ico('play')} 開始本週任務：${escapeHtml(nextInfo.label)}`;
      }
    }

    const latestThreadMsg = getLatestTherapistMessageForStudent(stu);
    const hasTherapistNote = Boolean(latestThreadMsg);
    const directNoteHTML = hasTherapistNote
      ? `
        <button type="button" class="fung-direct-note-btn" data-nav="contact">
          <span class="fung-direct-note-badge">${ico('chat')} 馮Sir給你的專屬課後提示／鼓勵</span>
          <span class="fung-direct-note-preview">${escapeHtml(latestThreadMsg.message)}</span>
          <span class="fung-direct-note-cta">查看對話 ${ico('arrow-right')}</span>
        </button>
      `
      : '';

    const isSingleRestricted = mission.isRestricted && mission.assigned.length === 1;
    const missionBannerOnHome = isSingleRestricted ? '' : renderMissionBannerHTML(stu, mission);

    return `
      <!-- 1. 頂部：香港魔法主角舞台（同步學生已解鎖社區地標） ＋ 馮Sir的話 -->
      <section class="card hero-stage-card">
        <div class="hero-stage-banner">
          <div class="hero-stage-bg" aria-hidden="true">
            ${window.FungArt.getLandmarkThumbMedia(stu.equippedBg || 'school')}
          </div>

          <div class="hero-duo-stage">
            <figure class="hero-stage-actor">
              <div class="hero-mascot-frame hero-char-float">
                ${window.FungArt.getFungSirMedia(weeklyDone >= weeklyTarget ? 'celebrate' : 'happy')}
              </div>
              <figcaption class="mascot-caption">馮Sir · 言語治療師</figcaption>
            </figure>
            <figure class="hero-stage-actor">
              <div class="hero-mascot-frame hero-pet-float">
                ${window.FungArt.getPetAvatarSVG(stu.petId)}
              </div>
              <figcaption class="mascot-caption is-pet">${escapeHtml(pet.name)}</figcaption>
            </figure>
          </div>

          <div class="hero-stage-main">
            <span class="hero-badge">${ico('paw')} 你好，${escapeHtml(display)}！</span>
            <h1 class="hero-title">歡迎來到今日的香港語言魔法任務！</h1>
            ${
              isSingleRestricted
                ? `<div class="hero-mission-pill">${ico('ticket')} 專注目標模式：完成本週指定任務即可解鎖全部練習</div>`
                : ''
            }
            <div class="hero-cta-row">
              <button type="button" class="btn btn-sun btn-hero-cta" id="btn-hero-start-mission" ${heroCtaAttrs}>
                ${heroCtaLabel}
              </button>
              <button type="button" class="btn btn-soft btn-sm" id="home-open-weekly">
                ${ico('calendar')} 本週進度：${weeklyDone} / ${weeklyTarget} 次${weeklyDone >= weeklyTarget ? '（已達標！）' : ' · 查看詳情'}
              </button>
            </div>
          </div>
        </div>

        <div class="fung-quote-box fung-letter-bubble">
          <div class="fung-quote-head">
            <div class="fung-quote-label">${ico('badge-talk')} 馮Sir的話（言語治療師最新訊息）</div>
            <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(rawMsg)}">${ico('volume')} 朗讀</button>
          </div>
          <p class="fung-quote-text">${escapeHtml(formattedMsg)}</p>
        </div>
        ${directNoteHTML}
      </section>

      <!-- 2. 個人化本週任務置頂提示（多項任務或已解鎖祝賀時顯示） -->
      ${missionBannerOnHome}

      <!-- 3. 中間：概念圖一 6 色粉彩水彩繪本主控台 -->
      <section aria-label="功能導覽方格">
        <div class="section-head">
          <div>
            <h2 class="section-title">${ico('compass')} 魔法功能主控台</h2>
            <p class="section-sub">
              ${mission.isRestricted ? '目前正開啟「專注目標模式」，完成上述指定任務後將顯示全部練習方格。' : '家長及同學可直接點選以下方格，前往各項訓練及資訊頁面。'}
            </p>
          </div>
          <button type="button" class="btn btn-soft btn-sm" data-nav="tasks">${ico('target')} 查看全部 6 大訓練任務 ${ico('arrow-right')}</button>
        </div>

        <div class="dashboard-grid">
          <button type="button" class="dash-tile dash-tile-peach" data-nav="articulation" ${mission.isRestricted && !mission.needsArticulation ? 'hidden' : ''}>
            <div class="dash-tile-top">
              <span class="dash-icon-box">${ico('speech')}</span>
              <span class="portal-tag tag-peach">8 音組 · 6 級</span>
            </div>
            <h3 class="dash-title">發音魔法屋</h3>
            <p class="dash-desc">/g-/ /z-/ /d-/ /-n/ /k-/ /s-/ /c-/ /-m/，附口腔舌位圖、目標字辨識與 5 次練習計數器。</p>
            <span class="dash-cta">進入練習 (+3⭐) ${ico('arrow-right')}</span>
          </button>

          <button type="button" class="dash-tile dash-tile-honey" data-nav="narrative" ${mission.isRestricted && !mission.needsNarrative ? 'hidden' : ''}>
            <div class="dash-tile-top">
              <span class="dash-icon-box">${ico('book')}</span>
              <span class="portal-tag tag-sun">6 個分級故事</span>
            </div>
            <h3 class="dash-title">故事小導演</h3>
            <p class="dash-desc">初階句式積木、中階與進階 6 格故事排圖，配備全介面廣東話讀題與本機錄音。</p>
            <span class="dash-cta">開始排故事 (+5⭐) ${ico('arrow-right')}</span>
          </button>

          <button type="button" class="dash-tile dash-tile-lavender" data-nav="complex" ${mission.isRestricted && !mission.needsComplex ? 'hidden' : ''}>
            <div class="dash-tile-top">
              <span class="dash-icon-box">${ico('puzzle')}</span>
              <span class="portal-tag tag-sun">6 組連接詞 · 6 步進階</span>
            </div>
            <h3 class="dash-title">複句建築師</h3>
            <p class="dash-desc">「因為…所以…」、「一邊…一邊…」、「如果…就…」、「雖然…但是…」、「為了…」、「只要…就…」認寫造與邏輯裁判。</p>
            <span class="dash-cta">建造複句 (+4⭐) ${ico('arrow-right')}</span>
          </button>

          <button type="button" class="dash-tile dash-tile-teal" data-nav="map">
            <div class="dash-tile-top">
              <span class="dash-icon-box">${ico('train')}</span>
              <span class="portal-tag tag-mint">已解鎖 ${stu.unlockedLandmarks.length}/${state.landmarks.length}</span>
            </div>
            <h3 class="dash-title">任務地圖</h3>
            <p class="dash-desc">累積語言能量星並按下港鐵站點，逐一解鎖探索香港不同地方！</p>
            <span class="dash-cta">探索香港不同地方 ${ico('arrow-right')}</span>
          </button>

          <button type="button" class="dash-tile dash-tile-sand" data-nav="pet">
            <div class="dash-tile-top">
              <span class="dash-icon-box dash-pet-thumb">${window.FungArt.getPetAvatarSVG(stu.petId)}</span>
              <span class="portal-tag tag-sun">10 寵物 · 20 形容詞</span>
            </div>
            <h3 class="dash-title">我的魔法寵物</h3>
            <p class="dash-desc">目前夥伴：${escapeHtml(pet.name)}。餵食香港小食、更換帽飾、挑選寵物及修改專屬名稱。</p>
            <span class="dash-cta">探望我的寵物 ${ico('arrow-right')}</span>
          </button>

          <button type="button" class="dash-tile dash-tile-lavender" data-nav="parents">
            <div class="dash-tile-top">
              <span class="dash-icon-box">${ico('library')}</span>
              <span class="portal-tag tag-sky">Tier 1 家長資訊</span>
            </div>
            <h3 class="dash-title">言語治療小百科</h3>
            <p class="dash-desc">6 級發音引導心法、故事文法共讀技巧、SEN 家居貼士與精選資源連結。</p>
            <span class="dash-cta">瀏覽家長錦囊 ${ico('arrow-right')}</span>
          </button>

          <button type="button" class="dash-tile dash-tile-blush" data-nav="contact">
            <div class="dash-tile-top">
              <span class="dash-icon-box">${ico('chat')}</span>
              <span class="portal-tag tag-blush">一對一私密對話</span>
            </div>
            <h3 class="dash-title">私密聯絡馮Sir</h3>
            <p class="dash-desc">WhatsApp 式一對一私密對話直達馮Sir後台，絕不公開顯示，全面保障學童與家庭私隱。</p>
            <span class="dash-cta">與馮Sir對話 ${ico('arrow-right')}</span>
          </button>
        </div>

        <div style="text-align:right;margin-top:12px;">
          <button type="button" class="btn btn-outline btn-sm" data-nav="admin">${ico('settings')} 馮Sir 治療師後台管理</button>
        </div>
      </section>

      <!-- 4. 底部：Top 10 本週努力榜（單欄清晰呈現 ＋ 前往完整頒獎台按鈕） -->
      <section class="card" aria-label="本週努力榜">
        <div class="section-head">
          <div>
            <h2 class="section-title">${ico('medal')} 本週努力榜（Top 10 匿名動物名稱）</h2>
            <p class="section-sub">達標即並列最高評級，鼓勵分日持續練習（全以匿名動物代號顯示，絕不公開真實姓名）</p>
          </div>
          <button type="button" class="btn btn-soft btn-sm" data-nav="leaderboard">${ico('medal')} 完整頒獎台 ${ico('arrow-right')}</button>
        </div>
        ${renderLeaderboardRowsHTML(lbData, stu, 10)}
      </section>
    `;
  }

  // ---------- VIEW 1B: EXTENSIBLE TRAINING TASKS HUB (6 Speech Therapy Domains) ----------
  function renderTasksHub() {
    const stu = getCurrentStudent();
    const mission = getMissionState(stu);
    const fallbackCatalog = [
      { id: 'articulation', title: '發音訓練', subtitle: '發音魔法屋', icon: 'speech', tone: 'peach', status: 'live', targetTab: 'articulation', badge: '8 音組 · 6 級', reward: '+3⭐', desc: '/g-/ /z-/ /d-/ /-n/ /k-/ /s-/ /c-/ /-m/，配合口腔側面舌位圖、目標字辨識與 5 次練習計數器。', missionType: 'articulation' },
      { id: 'narrative', title: '故事組織', subtitle: '故事小導演', icon: 'book', tone: 'honey', status: 'live', targetTab: 'narrative', badge: '6 個分級故事', reward: '+5⭐', desc: '運用時、地、人、起因、計劃、經過、結果、感受 8 大故事元素，完成 4 格／6 格排圖與本機錄音。', missionType: 'narrative' },
      { id: 'comprehension', title: '語言理解', subtitle: '聽力與理解魔法', icon: 'compass', tone: 'teal', status: 'coming_soon', badge: '預留擴充範疇', reward: '即將推出', desc: '訓練多步驟指令理解、短文理解、因果推理與香港日常情境理解，可於日後直接加入題庫。' },
      { id: 'complex_sentences', title: '複句運用', subtitle: '複句建築師', icon: 'puzzle', tone: 'lavender', status: 'live', targetTab: 'complex', badge: '6 組連接詞 · 6 步進階', reward: '+4⭐', desc: '聚焦「因為…所以…」、「一邊…一邊…」、「如果…就…」、「雖然…但是…」、「為了…，…」及「只要…就…」，結合認讀、田字格練寫、形近字、兩格圖 Fade Out 造句及前後句邏輯裁判。', missionType: 'complex' },
      { id: 'reading_recognition', title: '認讀訓練', subtitle: '字詞認讀小達人', icon: 'library', tone: 'blush', status: 'coming_soon', badge: '預留擴充範疇', reward: '即將推出', desc: '針對讀寫及詞彙辨識，透過部首拆字、形近字配對與詞彙應用提升認讀流暢度。' },
      { id: 'social_problem_solving', title: '社交解難', subtitle: '社交解難小偵探', icon: 'chat', tone: 'sand', status: 'coming_soon', badge: '預留擴充範疇', reward: '即將推出', desc: '模擬香港校園及小息社交處境，訓練解難推論、察言觀色與禮貌回應技巧。' }
    ];
    const catalog = (Array.isArray(window.FUNG_TASKS_CATALOG) && window.FUNG_TASKS_CATALOG.length > 0)
      ? window.FUNG_TASKS_CATALOG
      : fallbackCatalog;
    const liveTasks = catalog.filter((t) => t.status === 'live');
    const soonTasks = catalog.filter((t) => t.status !== 'live');

    const liveCardsHTML = liveTasks
      .map((t) => {
        const missionLocked =
          mission.isRestricted &&
          ((t.missionType === 'articulation' && !mission.needsArticulation) ||
            (t.missionType === 'narrative' && !mission.needsNarrative) ||
            (t.missionType === 'complex' && !mission.needsComplex));

        if (missionLocked) {
          return `
            <button type="button" class="dash-tile dash-tile-${escapeHtml(t.tone)} is-planned" data-soon-title="${escapeHtml(t.title)}（請先完成本週指定任務以解鎖）">
              <div class="dash-tile-top">
                <span class="dash-icon-box">${ico(t.icon)}</span>
                <span class="portal-tag tag-sun">${ico('lock')} 完成本週任務解鎖</span>
              </div>
              <h3 class="dash-title">${escapeHtml(t.title)}</h3>
              <p class="dash-subline">${escapeHtml(t.subtitle)}</p>
              <p class="dash-desc">${escapeHtml(t.desc)}</p>
              <span class="dash-cta">${ico('target')} 完成本週指定任務後開放</span>
            </button>
          `;
        }

        return `
          <button type="button" class="dash-tile dash-tile-${escapeHtml(t.tone)}" data-nav="${escapeHtml(t.targetTab)}">
            <div class="dash-tile-top">
              <span class="dash-icon-box">${ico(t.icon)}</span>
              <span class="portal-tag tag-sun">${escapeHtml(t.badge)}</span>
            </div>
            <h3 class="dash-title">${escapeHtml(t.title)}</h3>
            <p class="dash-subline">${escapeHtml(t.subtitle)} · ${escapeHtml(t.reward)}</p>
            <p class="dash-desc">${escapeHtml(t.desc)}</p>
            <span class="dash-cta">開始${escapeHtml(t.title)} ${ico('arrow-right')}</span>
          </button>
        `;
      })
      .join('');

    const soonCardsHTML = soonTasks
      .map(
        (t) => `
        <button type="button" class="dash-tile dash-tile-${escapeHtml(t.tone)} is-planned" data-soon-title="${escapeHtml(t.title)}（${escapeHtml(t.subtitle)}）">
          <div class="dash-tile-top">
            <span class="dash-icon-box">${ico(t.icon)}</span>
            <span class="portal-tag tag-cream">${escapeHtml(t.badge)}</span>
          </div>
          <h3 class="dash-title">${escapeHtml(t.title)}</h3>
          <p class="dash-subline">${escapeHtml(t.subtitle)}</p>
          <p class="dash-desc">${escapeHtml(t.desc)}</p>
          <span class="dash-cta">${ico('sparkles')} 預留擴充模組 · 日後加入內容</span>
        </button>
      `
      )
      .join('');

    return `
      ${renderMissionBannerHTML(stu, mission)}

      <section class="card">
        <div class="section-head">
          <div>
            <h1 class="section-title">${ico('target')} 魔法訓練任務中心</h1>
            <p class="section-sub">
              現已全面開放 ${liveTasks.length} 項核心居家訓練，點選即可立即開始練習並賺取語言能量星！
            </p>
          </div>
          <span class="portal-tag tag-mint">${ico('sparkles')} 已開放 ${liveTasks.length} 項主要訓練</span>
        </div>

        <div class="dashboard-grid">${liveCardsHTML}</div>

        ${
          soonTasks.length > 0
            ? `
            <details class="upcoming-tasks-drawer">
              <summary>${ico('sparkles')} 更多即將登場訓練範疇（${soonTasks.length} 項開發預留）</summary>
              <div class="dashboard-grid upcoming-grid">${soonCardsHTML}</div>
            </details>
          `
            : ''
        }
      </section>
    `;
  }

  // ---------- VIEW 1C: EFFORT LEADERBOARD & PODIUM ----------
  function renderLeaderboardPage() {
    const stu = getCurrentStudent();
    const pet = getPetMeta(stu.petId);
    const display = formatStudentDisplay(stu);
    const lbData = buildLeaderboardData(stu);
    const top3 = lbData.sorted.slice(0, 3);
    const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean);

    const podiumHTML = podiumOrder.length > 0
      ? `
        <div class="lb-podium" aria-label="本週前三名頒獎台">
          ${podiumOrder
            .map((row) => {
              const rank = lbData.sorted.indexOf(row) + 1;
              const rDisp = `${row.grade} - ${row.adjective}的${row.animal}`;
              const isMe = !lbData.isTestUser && (row._code ? row._code === stu.code : rDisp === lbData.myDisplay);
              return `
                <article class="lb-podium-slot is-rank-${rank} ${isMe ? 'is-me' : ''}">
                  <div class="lb-podium-crown">${rank === 1 ? ico('crown') : rank}</div>
                  <div class="lb-podium-avatar">${window.FungArt.getPetAvatarSVG(row.petId)}</div>
                  <strong class="lb-podium-name">${escapeHtml(rDisp)}</strong>
                  <span class="lb-podium-meta">本週 ${row.weeklySessions || 0}/${row.weeklyTarget || 3} 次</span>
                  <span class="lb-podium-stars">${ico('star')} ${row.stars || 0}</span>
                </article>
              `;
            })
            .join('')}
        </div>
      `
      : '';

    const rankText = lbData.isTestUser
      ? '獨立試用編號（不列入排名）'
      : lbData.myRankIdx >= 0
      ? `全校第 ${lbData.myRankIdx + 1} 名`
      : '繼續練習即將上榜';

    return `
      <section class="card card-warm">
        <div class="section-head">
          <div>
            <h1 class="section-title">${ico('medal')} 全校每週努力榜</h1>
            <p class="section-sub">達標即並列最高評級，鼓勵分日持續練習（全以匿名動物代號顯示，絕無真實姓名）。</p>
          </div>
          <button type="button" class="btn btn-sun btn-sm" data-nav="tasks">${ico('play')} 立即練習衝榜</button>
        </div>

        <div class="lb-my-summary">
          <div class="lb-my-left">
            <span class="lb-my-avatar">${window.FungArt.getPetAvatarSVG(stu.petId)}</span>
            <div>
              <strong style="font-size:1.05rem;">${escapeHtml(display)} · ${escapeHtml(pet.name)}</strong>
              <div style="font-size:0.88rem;color:var(--ink-700);margin-top:2px;">
                本週已完成 ${stu.weeklySessions || 0}/${stu.weeklyTarget || 3} 次 · 累計 ${stu.totalSessions || 0} 次練習
              </div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <span class="portal-tag tag-sun">${ico('star')} ${stu.stars} 能量星</span>
            <span class="portal-tag tag-mint">${ico('medal')} ${escapeHtml(rankText)}</span>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="section-head">
          <div>
            <h2 class="section-title">${ico('crown')} 本週頒獎台</h2>
            <p class="section-sub">每星期完成越多練習次數，即可帶領寵物登上頒獎台！</p>
          </div>
        </div>
        ${podiumHTML}
        ${renderLeaderboardRowsHTML(lbData, stu, 10)}
      </section>
    `;
  }

  // ---------- VIEW 2: ARTICULATION (8 Groups × 6 Levels × 5 Items + Tongue Model + 5-Tap Counter) ----------
  function getActiveArtGroup() {
    return state.articulationGroups.find((g) => g.id === artGroupId) || state.articulationGroups[0];
  }

  function getActiveArtLevel(group) {
    return group.levels.find((l) => l.key === artLevelKey) || group.levels[0];
  }

  function getFoilPoolForGroup(group) {
    const items = [];
    group.levels.forEach((lv) => {
      (lv.items || []).forEach((it) => {
        if (it.foilWord) items.push(it);
      });
    });
    return items;
  }

  function prepareListenQuestion() {
    const group = getActiveArtGroup();
    const pool = getFoilPoolForGroup(group);
    const word = pool[Math.floor(Math.random() * pool.length)] || group.levels[0].items[0];
    const isCorrectPronunciation = Math.random() >= 0.45;
    listenQuestion = {
      word,
      audioKey: isCorrectPronunciation ? word.id : `${word.id}-foil`,
      spokenText: isCorrectPronunciation ? (word.speechText || word.text) : (word.foilWord || word.text),
      isCorrectPronunciation
    };
    listenFeedback = null;
  }

  function renderHighlightedText(text, targetIndices) {
    if (!Array.isArray(targetIndices) || targetIndices.length === 0) return escapeHtml(text);
    const set = new Set(targetIndices);
    return Array.from(String(text || ''))
      .map((ch, idx) => (set.has(idx) ? `<span class="word-highlight">${escapeHtml(ch)}</span>` : escapeHtml(ch)))
      .join('');
  }

  function renderAwarenessBoxHTML(group, level, card) {
    if (!level.requiresAwareness) return '';
    const targetIndices = Array.isArray(card.targetIndices) ? card.targetIndices : [];
    const targetSet = new Set(targetIndices);
    const isPassage = level.key === 'passage' || level.key === 'sentence';
    const foundCount = targetIndices.filter((idx) => awarenessFoundIndices.has(idx)).length;
    const allSolved = targetIndices.length > 0 && foundCount >= targetIndices.length;

    const charsHTML = Array.from(String(card.text || ''))
      .map((ch, idx) => {
        if (/^[，。！、？\s]$/.test(ch)) {
          return `<span class="passage-punct">${escapeHtml(ch)}</span>`;
        }
        const isFound = awarenessFoundIndices.has(idx) && targetSet.has(idx);
        const isWrong = awarenessWrongIdx === idx;
        return `
          <button type="button"
            class="char-pick-btn ${isFound ? 'is-correct' : ''} ${isWrong ? 'is-wrong' : ''}"
            data-pick-char-idx="${idx}"
            aria-label="點選字：${escapeHtml(ch)}">
            ${escapeHtml(ch)}
          </button>`;
      })
      .join('');

    return `
      <div class="awareness-box">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <strong style="color:var(--sky-700);font-size:0.94rem;">
            🔍 音韻意識挑戰：點選含有「${escapeHtml(group.code)} ${escapeHtml(group.name)}」的字（${foundCount} / ${targetIndices.length}）
          </strong>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="speak-inline-btn" data-speak-text="請先細心聆聽示範讀音，再於下方點選含有目標音的字。">🔊 聽指示</button>
            ${!allSolved ? `<button type="button" class="btn btn-outline btn-sm" id="btn-awareness-hint">💡 提示一個</button>` : ''}
          </div>
        </div>
        <div class="awareness-chars-row ${isPassage ? 'is-passage' : ''}">${charsHTML}</div>
        ${
          allSolved
            ? `<div style="margin-top:8px;color:var(--mint-600);font-weight:800;font-size:0.9rem;">✅ 已找出所有「${escapeHtml(group.code)}」目標字！請清晰朗讀 5 次並點擊下方計數器。</div>`
            : `<small style="display:block;margin-top:8px;color:var(--ink-500);">請先聆聽示範讀音，再點選含有目標音的字。</small>`
        }
      </div>
    `;
  }

  function renderRepCounterHTML() {
    const dots = [1, 2, 3, 4, 5]
      .map(
        (num) => `
        <button type="button" class="rep-dot-btn ${artRepCount >= num ? 'is-done' : ''}" data-rep-step="${num}" aria-label="第 ${num} 次練習">
          ${artRepCount >= num ? ico('star') : num}
        </button>`
      )
      .join('');

    return `
      <div class="rep-counter-box" aria-label="練習五次計數器">
        <div class="rep-counter-head">
          <strong style="color:var(--sky-700);font-size:0.92rem;">
            ${ico('target')} 練習計數器：每完成一次清晰讀音按一下（共 5 下）
          </strong>
          <span class="portal-tag ${artRepCount >= 5 ? 'tag-mint' : 'tag-sun'}">
            ${artRepCount >= 5 ? `${ico('sparkles')} 已完成 5 / 5 次！` : `已完成 ${artRepCount} / 5 次`}
          </span>
        </div>
        <div class="rep-dots-row">
          ${dots}
          <button type="button" class="btn ${artRepCount >= 5 ? 'btn-mint' : 'btn-primary'} btn-sm" id="btn-rep-plus" ${artRepCount >= 5 ? 'disabled' : ''}>
            ${artRepCount >= 5 ? `${ico('check-circle')} 完成 5 次` : `${ico('plus')} 完成一次 (+1)`}
          </button>
          ${artRepCount > 0 ? `<button type="button" class="btn btn-outline btn-sm" id="btn-rep-reset">${ico('refresh')} 重設</button>` : ''}
        </div>
      </div>
    `;
  }

  function renderArticulation() {
    const stu = getCurrentStudent();
    const mission = getMissionState(stu);
    const group = getActiveArtGroup();
    const level = getActiveArtLevel(group);
    const items = level.items || [];
    if (artCardIdx >= items.length) artCardIdx = 0;
    const card = items[artCardIdx];

    const pillsHTML = state.articulationGroups
      .filter((g) => !mission.isRestricted || mission.allowedArtGroups.has(g.id))
      .map((g) => {
        const totalItems = g.levels.reduce((sum, l) => sum + l.items.length, 0);
        return `
        <button type="button" class="sound-pill ${g.id === group.id ? 'is-selected' : ''}" data-art-group="${g.id}">
          <strong style="font-size:1.05rem;">${escapeHtml(g.code)} ${escapeHtml(g.name)}</strong>
          <small>${escapeHtml(g.badge)} · ${totalItems} 題</small>
        </button>`;
      })
      .join('');

    const levelTabsHTML = group.levels
      .map(
        (lv) => `
        <button type="button" class="level-tab ${lv.key === level.key ? 'is-active' : ''}" data-art-level="${lv.key}">
          ${escapeHtml(lv.shortLabel)}
        </button>`
      )
      .join('');

    let bodyHTML = '';
    if (artMode === 'practice') {
      const sprintGoal = level.key === 'passage' ? 1 : items.length;
      const sprintPct = Math.min(100, Math.round((artSprintDone / sprintGoal) * 100));
      const targetIndices = Array.isArray(card.targetIndices) ? card.targetIndices : [];
      const foundCount = targetIndices.filter((idx) => awarenessFoundIndices.has(idx)).length;
      const awarenessSolved = !level.requiresAwareness || (targetIndices.length > 0 && foundCount >= targetIndices.length);

      const displayBigText = awarenessSolved
        ? renderHighlightedText(card.text, targetIndices)
        : escapeHtml(card.text);

      const textSizeClass = level.key === 'passage' ? 'word-big is-passage' : level.key === 'sentence' ? 'word-big is-sentence' : 'word-big';
      const inlineFontStyle =
        level.key === 'passage'
          ? 'font-size:1.18rem;line-height:1.85;letter-spacing:0.04em;'
          : level.key === 'sentence'
          ? 'font-size:1.65rem;line-height:1.55;'
          : '';

      bodyHTML = `
        <div style="margin-bottom:16px;">
          <div style="display:flex;justify-content:space-between;font-size:0.88rem;font-weight:700;margin-bottom:6px;">
            <span>${ico('sparkles')} ${escapeHtml(level.label)} 練習進度（完成 ${sprintGoal} 題可獲 1 次練習記錄及 +3⭐）</span>
            <span style="color:var(--sun-700);">${artSprintDone} / ${sprintGoal}</span>
          </div>
          <div class="progress-track" style="height:12px;">
            <div class="progress-fill" style="width:${sprintPct}%;"></div>
          </div>
        </div>

        <div class="word-stage">
          <div class="word-art-box">
            ${window.FungArt.getWordArtSVG(card.emoji || '✨', group.accent, card.imageUrl || '', `word_${card.id}`)}
          </div>
          <div style="min-width:0;">
            <span class="jyutping-tag">${escapeHtml(level.label)} · ${escapeHtml(card.jyutping)} · 第 ${artCardIdx + 1}/${items.length} 題</span>
            <h2 class="${textSizeClass}" style="${inlineFontStyle}">${displayBigText}</h2>

            ${
              !level.requiresAwareness
                ? ''
                : (() => {
                    const isPassage = level.key === 'passage' || level.key === 'sentence';
                    const charsHTML = Array.from(String(card.text || ''))
                      .map((ch, idx) => {
                        if (/^[，。！、？\s]$/.test(ch)) {
                          return `<span class="passage-punct">${escapeHtml(ch)}</span>`;
                        }
                        const isFound = awarenessFoundIndices.has(idx) && targetIndices.includes(idx);
                        const isWrong = awarenessWrongIdx === idx;
                        return `
                          <button type="button"
                            class="char-pick-btn ${isFound ? 'is-correct' : ''} ${isWrong ? 'is-wrong' : ''}"
                            data-pick-char-idx="${idx}"
                            aria-label="點選字：${escapeHtml(ch)}">
                            ${escapeHtml(ch)}
                          </button>`;
                      })
                      .join('');
                    return `
                      <div class="awareness-box">
                        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                          <strong style="color:var(--sky-700);font-size:0.94rem;">
                            ${ico('search')} 音韻意識挑戰：點選含有「${escapeHtml(group.code)} ${escapeHtml(group.name)}」的字（${foundCount} / ${targetIndices.length}）
                          </strong>
                          <div style="display:flex;gap:6px;flex-wrap:wrap;">
                            <button type="button" class="speak-inline-btn" data-speak-text="請先細心聆聽示範讀音，再於下方點選含有目標音的字。">${ico('volume')} 聽指示</button>
                            ${!awarenessSolved ? `<button type="button" class="btn btn-outline btn-sm" id="btn-awareness-hint">${ico('sparkles')} 提示一個</button>` : ''}
                          </div>
                        </div>
                        <div class="awareness-chars-row ${isPassage ? 'is-passage' : ''}">${charsHTML}</div>
                        ${
                          awarenessSolved
                            ? `<div style="margin-top:8px;color:var(--mint-600);font-weight:800;font-size:0.9rem;">${ico('check-circle')} 已找出所有「${escapeHtml(group.code)}」目標字！請清晰朗讀 5 次並點擊下方計數器。</div>`
                            : `<small style="display:block;margin-top:8px;color:var(--ink-500);">請先聆聽示範讀音，再點選含有目標音的字。</small>`
                        }
                      </div>
                    `;
                  })()
            }

            ${
              card.sentence
                ? `<div class="sentence-box" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                     <span><strong>生活例句：</strong>${escapeHtml(card.sentence)}</span>
                     <button type="button" class="speak-inline-btn" id="btn-speak-sentence">${ico('volume')} 聽例句</button>
                   </div>`
                : ''
            }

            <div class="action-row" style="margin-top:12px;">
              <button type="button" class="btn btn-primary" id="btn-speak-word">${ico('volume')} 聽馮Sir示範</button>
              <button type="button" class="btn btn-soft" id="btn-speak-slow">${ico('turtle')} 慢速聆聽</button>
              <button type="button" class="btn ${isRecording && recordingTarget === 'art' ? 'recording-pulse' : 'btn-sun'}" id="btn-rec-art">
                ${isRecording && recordingTarget === 'art' ? `${ico('stop')} 停止錄音` : `${ico('mic')} 錄下自己的聲音`}
              </button>
              ${renderRecordingTimerHTML('art')}
              ${
                lastRecordingUrl && recordingTarget === 'art'
                  ? `<button type="button" class="btn btn-mint" id="btn-play-rec">${ico('play')} 聽回自己的聲音</button>`
                  : ''
              }
            </div>

            ${renderRepCounterHTML()}

            <div class="self-rate-box">
              <span style="font-weight:700;font-size:0.9rem;color:var(--ink-700);">
                ${awarenessSolved ? '朗讀後自評或由家長協助評分：' : '請先於上方點選所有目標字，再進行評分。'}
              </span>
              <button type="button" class="btn btn-mint btn-sm" id="btn-art-right">${ico('star')} 發音清晰！下一題</button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-art-retry">${ico('refresh')} 仍需努力，記錄再練</button>
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;margin-top:14px;">
          <button type="button" class="btn btn-outline btn-sm" id="btn-art-prev">上一題</button>
          <button type="button" class="btn btn-outline btn-sm" id="btn-art-next">下一題 ${ico('arrow-right')}</button>
        </div>
      `;
    } else {
      if (!listenQuestion) prepareListenQuestion();
      const q = listenQuestion;
      const dr = ensureDailyRewards(stu);
      const listenStarsUsed = Math.min(DAILY_LISTEN_STAR_CAP, Number((dr.caps && dr.caps.listen) || 0));
      bodyHTML = `
        <div class="word-stage">
          <div class="word-art-box">
            ${window.FungArt.getWordArtSVG(q.word.emoji || '✨', group.accent, q.word.imageUrl || '', `word_${q.word.id}`)}
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
              <span class="portal-tag tag-sun">${ico('volume')} 聽音辨別挑戰（Auditory Discrimination）</span>
              <span class="portal-tag ${listenStarsUsed >= DAILY_LISTEN_STAR_CAP ? 'tag-mint' : 'tag-sky'}">
                今日辨音獎勵：${listenStarsUsed} / ${DAILY_LISTEN_STAR_CAP}⭐
              </span>
            </div>
            <h2 style="margin:10px 0 6px;font-size:1.38rem;">請細心聆聽：魔法精靈有否正確讀出「<span class="word-highlight">${escapeHtml(q.word.text)}</span>」？</h2>
            <p style="margin:0 0 14px;color:var(--ink-500);">請先按藍色按鈕聆聽讀音，再判斷是否正確（例如混淆為「${escapeHtml(q.word.foilWord)}」）。</p>

            <div class="action-row" style="margin-bottom:16px;">
              <button type="button" class="btn btn-primary" id="btn-listen-play">${ico('volume')} 播放魔法精靈讀音</button>
            </div>

            <div class="action-row">
              <button type="button" class="btn btn-mint" data-listen-ans="true">${ico('check-circle')} 讀音正確</button>
              <button type="button" class="btn btn-danger" data-listen-ans="false">讀音有誤</button>
            </div>

            ${
              listenFeedback
                ? `<div class="sentence-box" style="margin-top:16px;border-left-color:${listenFeedback.ok ? 'var(--mint-600)' : 'var(--sun-500)'};">
                     <strong>${listenFeedback.ok ? '聽力敏銳，答對了！' : '差一點點！'}</strong> ${escapeHtml(listenFeedback.text)}
                     <div style="margin-top:10px;">
                       <button type="button" class="btn btn-sun btn-sm" id="btn-listen-next">下一題挑戰 ${ico('arrow-right')}</button>
                     </div>
                   </div>`
                : ''
            }
          </div>
        </div>
      `;
    }

    const tongueTipSectionHTML = artTipExpanded
      ? `
        <div class="tip-banner-tongue">
          <div class="tip-banner-left">
            <div class="tip-avatar">${window.FungArt.getFungSirMedia('tip')}</div>
            <div style="flex:1;min-width:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong style="color:var(--sun-700);">${ico('sparkles')} 馮Sir口肌小魔法（${escapeHtml(group.code)} ${escapeHtml(group.name)}）：</strong>
                <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                  <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(group.tip)}">${ico('volume')} 讀出提示</button>
                  <button type="button" class="btn btn-outline btn-sm" id="btn-toggle-art-tip">收起舌位圖，專心練字卡 ▲</button>
                </div>
              </div>
              <p style="margin:6px 0 0;color:var(--ink-700);">${escapeHtml(group.tip)}</p>
              <small style="display:block;margin-top:8px;color:var(--sky-700);font-weight:700;">${ico('arrow-right')} 請細心觀察附圖中的「口腔側面舌位圖」，模仿舌頭放置位置與氣流方向！</small>
            </div>
          </div>

          <div class="tongue-model-card">
            <div class="tongue-model-frame">
              ${window.FungArt.getTongueModelMedia(group.tongueKey || 'tongue_g')}
            </div>
            <span class="tongue-model-caption">${ico('speech')} 口腔側面舌位示範（${escapeHtml(group.code)} ${escapeHtml(group.name)}）</span>
          </div>
        </div>
      `
      : `
        <div class="tip-banner-collapsed">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0;">
            <strong style="color:var(--sun-700);font-size:0.92rem;">👅 馮Sir口肌與 ${escapeHtml(group.code)} ${escapeHtml(group.name)} 舌位示範</strong>
            <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(group.tip)}">${ico('volume')} 讀出提示</button>
          </div>
          <button type="button" class="btn btn-soft btn-sm" id="btn-toggle-art-tip">展開舌位圖 ▼</button>
        </div>
      `;

    return `
      <div class="tasks-back-row">
        <button type="button" class="btn btn-outline btn-sm" data-nav="tasks">${ico('target')} ← 返回任務總覽</button>
      </div>
      <section class="card">
        <div class="section-head">
          <div>
            <h1 class="section-title">${ico('speech')} 發音魔法屋（8 音組 × 6 級 × 每級 5 題）</h1>
            <p class="section-sub">
              ${mission.isRestricted ? `${ico('target')} 專注目標模式：請先完成指定音組，完成後即可解鎖全部 8 個廣東話音組。` : '選擇目標音組與練習層級（單音 → 單字 → 詞首 → 詞尾 → 句子 → 篇章），配合舌位圖循序練習。'}
            </p>
          </div>
          <div class="mode-switch">
            <button type="button" class="mode-btn ${artMode === 'practice' ? 'is-active' : ''}" data-art-mode="practice">${ico('book')} 分級跟讀＋找字挑戰</button>
            <button type="button" class="mode-btn ${artMode === 'listen' ? 'is-active' : ''}" data-art-mode="listen">${ico('volume')} 小耳朵辨音魔法</button>
          </div>
        </div>

        <div class="sound-pills">${pillsHTML}</div>

        ${tongueTipSectionHTML}

        ${artMode === 'practice' ? `<div class="level-tabs" aria-label="治療進階層級">${levelTabsHTML}</div>` : ''}

        ${bodyHTML}
      </section>
    `;
  }

  // ---------- VIEW 3: NARRATIVE (6 Tiered HK Stories + SpLD Full Audio Support) ----------
  function getActiveStory() {
    return state.stories.find((s) => s.id === narrativeStoryId) || state.stories[0];
  }

  function initNarrativeStory(storyId) {
    narrativeStoryId = storyId;
    const story = getActiveStory();
    const ids = story.panels.map((p) => p.id);
    if (ids.length === 4) {
      narrativeOrder = [ids[2], ids[0], ids[3], ids[1]];
    } else if (ids.length >= 6) {
      narrativeOrder = [ids[1], ids[4], ids[0], ids[5], ids[2], ids[3]];
    } else {
      narrativeOrder = [...ids].reverse();
    }
    narrativeStep = 1;
    selectedSwapIndex = null;
    orderChecked = false;
    narrativeChecklist = {
      time: false,
      place: false,
      character: false,
      cause: false,
      plan: false,
      action: false,
      result: false,
      feeling: false
    };
  }

  function renderNarrative() {
    const stu = getCurrentStudent();
    const mission = getMissionState(stu);
    const story = getActiveStory();
    if (narrativeOrder.length !== story.panels.length) {
      initNarrativeStory(story.id);
    }

    const availableStories = state.stories.filter(
      (s) =>
        (!mission.isRestricted || mission.allowedStories.has(s.id)) &&
        (storyTierFilter === 'ALL' || s.tier === storyTierFilter)
    );
    const listToShow =
      availableStories.length > 0
        ? availableStories
        : state.stories.filter((s) => !mission.isRestricted || mission.allowedStories.has(s.id));

    const tierFilterHTML = mission.isRestricted
      ? ''
      : `
      <div class="tier-filter-row">
        <button type="button" class="btn btn-sm ${storyTierFilter === 'ALL' ? 'btn-primary' : 'btn-outline'}" data-story-tier="ALL">全部 (${state.stories.length})</button>
        <button type="button" class="btn btn-sm ${storyTierFilter === 'beginner' ? 'btn-primary' : 'btn-outline'}" data-story-tier="beginner">初階 · 4格（附句式積木）</button>
        <button type="button" class="btn btn-sm ${storyTierFilter === 'intermediate' ? 'btn-primary' : 'btn-outline'}" data-story-tier="intermediate">中階 · 4格</button>
        <button type="button" class="btn btn-sm ${storyTierFilter === 'advanced' ? 'btn-primary' : 'btn-outline'}" data-story-tier="advanced">進階 · 6格</button>
      </div>`;

    const storySwitcher = listToShow
      .map(
        (s) => `
        <button type="button" class="sound-pill ${s.id === story.id ? 'is-selected' : ''}" data-story-select="${s.id}">
          <strong>${ico('book')} ${escapeHtml(s.title)}</strong>
          <small>${escapeHtml(s.level)}</small>
        </button>
      `
      )
      .join('');

    const stepIndicator = `
      <div class="mode-switch" style="margin-bottom:18px;">
        <button type="button" class="mode-btn ${narrativeStep === 1 ? 'is-active' : ''}" data-nar-step="1">① 魔法排圖序</button>
        <button type="button" class="mode-btn ${narrativeStep === 2 ? 'is-active' : ''}" data-nar-step="2">② 8大故事元素燈塔</button>
        <button type="button" class="mode-btn ${narrativeStep === 3 ? 'is-active' : ''}" data-nar-step="3">③ 小小說書人錄音 (+5⭐)</button>
      </div>
    `;

    let stepBody = '';
    if (narrativeStep === 1) {
      const panelsHTML = narrativeOrder
        .map((pid, idx) => {
          const panel = story.panels.find((p) => p.id === pid);
          const isSelected = selectedSwapIndex === idx;
          const isRightSpot = orderChecked && panel.order === idx + 1;
          return `
            <div class="story-panel-card ${isSelected ? 'is-selected' : ''} ${isRightSpot ? 'is-correct' : ''}">
              <div class="story-panel-art">${window.FungArt.getStoryPanelSVG(panel.artKey, panel.imageUrl)}</div>
              <div class="story-panel-body">
                <div class="panel-order-bar">
                  <span class="order-badge">${idx + 1}</span>
                  <div style="display:flex;gap:4px;">
                    <button type="button" class="btn btn-outline btn-sm" data-move-panel="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>◀</button>
                    <button type="button" class="btn btn-soft btn-sm" data-swap-panel="${idx}">${isSelected ? '已選取' : '調位'}</button>
                    <button type="button" class="btn btn-outline btn-sm" data-move-panel="${idx}" data-dir="1" ${idx === narrativeOrder.length - 1 ? 'disabled' : ''}>▶</button>
                  </div>
                </div>
                <small style="color:var(--ink-500);">${isRightSpot ? '此格順序正確！' : '點擊「調位」或 ◀▶ 排列圖畫先後順序'}</small>
              </div>
            </div>
          `;
        })
        .join('');

      stepBody = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
          <p style="margin:0;color:var(--ink-700);">
            <strong>任務第一步：</strong>魔法微風吹亂了 ${story.panelsCount} 張繪本圖畫！請點選兩張圖卡「調位」或使用 ◀ ▶ 排回正確次序。
          </p>
          <button type="button" class="speak-inline-btn" data-speak-text="魔法微風吹亂了圖畫次序，請使用調位按鈕或左右箭頭排列正確順序，再按檢查故事順序。">${ico('volume')} 聽指引</button>
        </div>
        <div class="story-panels-grid">${panelsHTML}</div>
        <div class="action-row" style="margin-top:18px;">
          <button type="button" class="btn btn-primary" id="btn-check-order">${ico('sparkles')} 檢查故事順序</button>
          <button type="button" class="btn btn-soft" id="btn-auto-order">${ico('badge-talk')} 由馮Sir排列示範</button>
        </div>
      `;
    } else if (narrativeStep === 2) {
      const orderedPanels = [...story.panels].sort((a, b) => a.order - b.order);
      const cardsHTML = orderedPanels
        .map(
          (panel) => `
          <div class="story-panel-card">
            <div class="story-panel-art">${window.FungArt.getStoryPanelSVG(panel.artKey, panel.imageUrl)}</div>
            <div class="story-panel-body">
              <div class="panel-order-bar">
                <span class="order-badge">${panel.order}</span>
                <button type="button" class="connector-pill" style="border:none;cursor:pointer;" data-speak-prompt="${escapeHtml(panel.connector)}">
                  ${escapeHtml(panel.connector)} ${ico('volume')}
                </button>
              </div>
              <div class="grammar-chips">
                ${panel.elements.map((e) => `<span class="grammar-chip">${escapeHtml(e)}</span>`).join('')}
              </div>
              <p style="margin:4px 0;font-size:0.9rem;font-weight:700;color:var(--ink-900);">${escapeHtml(panel.prompt)}</p>
              ${
                panel.sentenceFrame
                  ? `<div class="sentence-frame-box">
                       <div>${ico('puzzle')} 魔法句式積木：${escapeHtml(panel.sentenceFrame)}</div>
                       <button type="button" class="speak-inline-btn" style="margin-top:4px;" data-speak-prompt="${escapeHtml(panel.sentenceFrame.replace(/\[|\]|_|「|」/g, ' '))}">${ico('volume')} 聽句式框架</button>
                     </div>`
                  : ''
              }
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;padding-top:6px;">
                <button type="button" class="btn btn-soft btn-sm" data-speak-prompt="${escapeHtml(panel.prompt)}">${ico('volume')} 聽提示問題</button>
                <button type="button" class="btn btn-outline btn-sm" data-speak-prompt="${escapeHtml(panel.sampleHint)}">${ico('sparkles')} 聽示範句</button>
              </div>
            </div>
          </div>
        `
        )
        .join('');

      stepBody = `
        <div class="tip-banner">
          <div class="tip-avatar">${window.FungArt.getFungSirMedia('celebrate')}</div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong style="color:var(--sky-700);">${ico('target')} 故事文法 8 元素燈塔：時間 · 地點 · 人物 · 起因 · 計劃 · 經過 · 結果 · 感受</strong>
              <button type="button" class="speak-inline-btn" data-speak-text="請逐格細看每張圖畫的故事元素，點擊喇叭即可聆聽提示問題、連接詞及示範句子。">${ico('volume')} 聽說明</button>
            </div>
            <p style="margin:4px 0 0;color:var(--ink-700);">請逐格細看每張圖畫需要包含的故事元素，並善用藍色「魔法連接詞」串連完整故事；所有提示均可點擊朗讀按鈕聆聽。</p>
          </div>
        </div>
        <div class="story-panels-grid">${cardsHTML}</div>
        <div class="action-row" style="margin-top:18px;">
          <button type="button" class="btn btn-sun" data-nar-step="3">${ico('mic')} 準備完成，前往第三步講故事 ${ico('arrow-right')}</button>
        </div>
      `;
    } else {
      const orderedPanels = [...story.panels].sort((a, b) => a.order - b.order);
      const miniStrip = orderedPanels
        .map(
          (p) => `
          <div class="story-panel-card">
            <div class="story-panel-art">${window.FungArt.getStoryPanelSVG(p.artKey, p.imageUrl)}</div>
            <div class="story-panel-body" style="padding:8px 10px;">
              <button type="button" class="connector-pill" style="border:none;cursor:pointer;" data-speak-prompt="${escapeHtml(p.connector)}">${p.order}. ${escapeHtml(p.connector)} ${ico('volume')}</button>
            </div>
          </div>
        `
        )
        .join('');

      const checkItems = [
        { key: 'time', label: '時間（什麼時候？）', speak: '時間，即故事在什麼時候發生。' },
        { key: 'place', label: '地點（在什麼地方？）', speak: '地點，即故事在什麼地方發生。' },
        { key: 'character', label: '人物（有誰出現？）', speak: '人物，即故事中有哪些主角。' },
        { key: 'cause', label: '起因（發生了什麼事？）', speak: '起因，即突然發生了什麼事情或意外。' },
        { key: 'plan', label: '計劃（想到什麼辦法？）', speak: '計劃，即主角想到什麼解決辦法。' },
        { key: 'action', label: '經過（如何行動？）', speak: '經過，即主角如何一步步解決難題。' },
        { key: 'result', label: '結果（最後怎樣？）', speak: '結果，即事情最後如何收結。' },
        { key: 'feeling', label: '感受（心情如何？）', speak: '感受，即主角最後內心的感受。' }
      ];
      const checkedCount = Object.values(narrativeChecklist).filter(Boolean).length;

      stepBody = `
        <div class="story-panels-grid" style="margin-bottom:18px;">${miniStrip}</div>
        <div class="card card-sky" style="padding:18px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <h3 style="margin:0;">${ico('mic')} 小小說書人時間（100% 本機錄音，絕不上傳雲端）</h3>
            <button type="button" class="speak-inline-btn" data-speak-text="請望着上方排好的圖畫，從第一格順序講述至最後一格，按黃色按鈕即可錄音回放。">${ico('volume')} 聽指引</button>
          </div>
          <p style="margin:0 0 12px;font-size:0.92rem;color:var(--ink-700);">請望着上方排好的圖畫，由第 1 格順序講述至最後一格！錄音只會留存於本機裝置作自我回放，充分保障私隱。</p>
          <div class="action-row">
            <button type="button" class="btn ${isRecording && recordingTarget === 'narrative' ? 'recording-pulse' : 'btn-sun'}" id="btn-rec-nar">
              ${isRecording && recordingTarget === 'narrative' ? `${ico('stop')} 停止錄音` : `${ico('mic')} 開始錄製故事`}
            </button>
            ${renderRecordingTimerHTML('narrative')}
            ${
              lastRecordingUrl && recordingTarget === 'narrative'
                ? `<button type="button" class="btn btn-mint" id="btn-play-rec">${ico('play')} 播放我的故事</button>`
                : ''
            }
          </div>
        </div>
        <div style="margin-top:18px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
            <h3 style="margin:0;">${ico('check-circle')} 故事元素自評表（已包含 ${checkedCount} / 8 個元素）</h3>
            <button type="button" class="speak-inline-btn" data-speak-text="請與家長一同核對剛才是否包含以下故事元素，勾選最少四項即可完成任務並獲得五顆能量星。">${ico('volume')} 聽說明</button>
          </div>
          <p style="margin:0 0 10px;font-size:0.9rem;color:var(--ink-500);">請與家長一同核對剛才是否說出以下元素，勾選最少 4 項即可完成任務並領取 +5 能量星（點擊朗讀按鈕可聽取項目）。</p>
          <div class="checklist-grid">
            ${checkItems
              .map(
                (item) => `
                <label class="check-tile ${narrativeChecklist[item.key] ? 'is-checked' : ''}" style="justify-content:space-between;">
                  <span style="display:flex;align-items:center;gap:8px;">
                    <input type="checkbox" data-nar-check="${item.key}" ${narrativeChecklist[item.key] ? 'checked' : ''}/>
                    <span>${item.label}</span>
                  </span>
                  <button type="button" class="speak-inline-btn" data-speak-checklist="${escapeHtml(item.speak)}" aria-label="朗讀 ${escapeHtml(item.label)}">${ico('volume')}</button>
                </label>
              `
              )
              .join('')}
          </div>
          <button type="button" class="btn btn-primary" id="btn-finish-story">${ico('star')} 完成故事敍事任務 (+5 語言能量星)</button>
        </div>
      `;
    }

    return `
      <div class="tasks-back-row">
        <button type="button" class="btn btn-outline btn-sm" data-nav="tasks">${ico('target')} ← 返回任務總覽</button>
      </div>
      <section class="card">
        <div class="section-head">
          <div>
            <h1 class="section-title">${ico('book')} 故事小導演（6 個分級香港故事）</h1>
            <p class="section-sub">${escapeHtml(story.description)}</p>
          </div>
          <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(story.title)}。${escapeHtml(story.description)}">${ico('volume')} 聽故事介紹</button>
        </div>
        ${tierFilterHTML}
        <div class="sound-pills">${storySwitcher}</div>
        ${stepIndicator}
        ${stepBody}
      </section>
    `;
  }

  // ---------- VIEW 3B: COMPLEX SENTENCES ARCHITECT (複句建築師 — 6 Core Connectives × 6-Step Ladder) ----------
  function getComplexData() {
    return window.FUNG_COMPLEX_DATA || { STEPS: [], CONNECTIVES: [], CONTRAST_DUEL: [], LOGIC_JUDGE: [], getScenePanelSVG: () => '' };
  }

  function getActiveConnective() {
    const conns = getComplexData().CONNECTIVES || [];
    return conns.find((c) => c.id === csConnId) || conns[0];
  }

  function initComplexBuildQuestion(conn) {
    const builds = (conn && conn.buildItems) || [];
    const item = builds[csBuildIdx] || builds[0];
    if (!item || !Array.isArray(item.blocks)) {
      csBuildPoolOrder = [];
      csBuildSelected = [];
      csBuildResult = null;
      return;
    }
    const order = item.blocks.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = order[i];
      order[i] = order[j];
      order[j] = tmp;
    }
    if (order.length > 1 && order.every((v, idx) => v === idx)) {
      const tmp = order[0];
      order[0] = order[1];
      order[1] = tmp;
    }
    csBuildPoolOrder = order;
    csBuildSelected = [];
    csBuildResult = null;
  }

  function resetComplexRuntimeForConnective(newConnId) {
    csConnId = newConnId;
    csOrthoIdx = 0;
    csOrthoPicked = null;
    csOrthoCorrectCount = 0;
    csSceneIdx = 0;
    csSelfCheck = {};
    csShowModelSentence = false;
    csDuelPicked = null;
    csJudgeIdx = 0;
    csJudgePicked = null;
    csJudgeScore = 0;
    csBuildIdx = 0;
    initComplexBuildQuestion(getActiveConnective());
  }

  function recordComplexProgress(stu, connId, stepKey, scoreSummary, starsEarned, statPatch = {}) {
    if (!stu) return 0;
    ensureStudentWeekFresh(stu);
    if (!stu.artLevelProgress) stu.artLevelProgress = {};
    if (!stu.artLevelProgress._complexStats) stu.artLevelProgress._complexStats = {};
    if (!stu.artLevelProgress._complexStats[connId]) stu.artLevelProgress._complexStats[connId] = {};
    const slot = stu.artLevelProgress._complexStats[connId];
    Object.keys(statPatch || {}).forEach((k) => {
      slot[k] = (Number(slot[k]) || 0) + Number(statPatch[k] || 0);
    });
    markComplexStepDone(stu, connId, stepKey);
    recordCompletedSession(stu);
    markMissionActivityCompleted(stu, 'complex', connId, stepKey);
    const conn = (getComplexData().CONNECTIVES || []).find((c) => c.id === connId);
    const label = conn ? conn.shortName : '複句練習';
    const actualStars = claimDailyReward(stu, `cs:${connId}:${stepKey}`, starsEarned, `完成「${label}」魔法任務！`);
    syncCurrentStudentToCloud({
      activityType: 'complex',
      targetId: connId,
      levelKey: stepKey,
      scoreSummary,
      starsEarned: actualStars
    });
    return actualStars;
  }

  function highlightLogicConnectives(sentence, connId) {
    let html = escapeHtml(sentence || '');
    const pairs = ['因為', '所以', '一邊', '如果', '雖然', '但是', '為了', '只要'];
    pairs.forEach((kw) => {
      html = html.split(kw).join(`<mark class="cs-conn-mark">${kw}</mark>`);
    });
    if (connId === 'cs-if' || connId === 'cs-aslongas') {
      html = html.replace(/，([^，。]{0,12}?)(就)/, '，$1<mark class="cs-conn-mark">$2</mark>');
    }
    return html;
  }

  function renderComplexSentences() {
    const stu = getCurrentStudent();
    const mission = getMissionState(stu);
    const cData = getComplexData();
    const conns = cData.CONNECTIVES || [];
    const steps = cData.STEPS || [];
    const conn = getActiveConnective();
    if (!conn) return '<section class="card"><p>複句題庫載入中…</p></section>';

    const allowedConns = conns.filter((c) => !mission.isRestricted || !mission.needsComplex || mission.allowedComplexIds.has(c.id));
    const connPillsHTML = (allowedConns.length > 0 ? allowedConns : conns)
      .map(
        (c) => `
        <button type="button" class="cs-conn-pill ${c.id === conn.id ? 'is-active' : ''}" data-cs-conn="${escapeHtml(c.id)}">
          <span>${c.logicSymbol}</span>
          <span>${escapeHtml(c.shortName)}</span>
        </button>`
      )
      .join('');

    const completedSteps = getComplexCompletedSteps(stu, conn.id);
    const stepBarHTML = steps
      .map(
        (sp) => `
        <button type="button" class="cs-step-tab ${sp.key === csStep ? 'is-active' : ''}" data-cs-step="${escapeHtml(sp.key)}">
          ${escapeHtml(sp.shortLabel)}${completedSteps.includes(sp.key) ? '<span class="cs-step-check" aria-label="已完成">✓</span>' : ''}
        </button>`
      )
      .join('');

    const hasRec = Boolean(lastRecordingUrl && recordingTarget === 'complex');
    let bodyHTML = '';

    if (csStep === 'step1') {
      bodyHTML = `
        <div class="cs-panel-box">
          <div class="cs-word-display">
            <span class="portal-tag tag-sky">${conn.logicSymbol} ${escapeHtml(conn.category)}</span>
            <div class="cs-big-conn">${escapeHtml(conn.name)}</div>
            <div style="font-size:0.95rem;font-weight:700;color:var(--sky-700);">粵拼：${escapeHtml(conn.jyutping)}</div>
          </div>

          <div class="cs-logic-rule-box">
            <div><strong>💡 先問一問自己：這組連接詞怎樣讀？</strong> 試大聲讀一次，再按「聽馮Sir示範」核對！</div>
            <div style="margin-top:6px;"><strong>🧠 邏輯魔法口訣：</strong>${escapeHtml(conn.logicRule)}</div>
            <div style="margin-top:4px;color:var(--ink-600);font-size:0.86rem;"><strong>🗣️ 口語 ↔ 書面語橋樑：</strong>${escapeHtml(conn.spokenBridge)}</div>
          </div>

          <div class="action-row" style="justify-content:center;margin-bottom:16px;">
            <button type="button" class="btn btn-primary btn-sm" data-speak-text="${escapeHtml(conn.speakDemo)}">${ico('volume')} 🔊 聽馮Sir示範</button>
            <button type="button" class="btn btn-soft btn-sm" data-speak-text="${escapeHtml(conn.name.replace(/……|，/g, '，'))}" data-speak-rate="0.65">🐢 慢速聽清楚</button>
            <button type="button" class="btn ${isRecording && recordingTarget === 'complex' ? 'btn-danger' : 'btn-outline'} btn-sm" id="btn-cs-rec">
              ${isRecording && recordingTarget === 'complex' ? `${ico('stop')} 停止錄音` : `${ico('mic')} 試讀錄音`}
            </button>
            ${renderRecordingTimerHTML('complex')}
            ${hasRec ? `<button type="button" class="btn btn-mint btn-sm" id="btn-cs-play-rec">${ico('play')} 聽回自己的聲音</button>` : ''}
          </div>

          <div style="text-align:center;">
            <button type="button" class="btn btn-sun" id="btn-cs-step1-done">
              ✅ 我學會讀了！前往 ② 田字格練寫 ${ico('arrow-right')}
            </button>
          </div>
        </div>
      `;
    } else if (csStep === 'step2') {
      const colsHTML = (conn.writeChars || [])
        .map((ch, idx) => {
          const boxKey = `${conn.id}-${idx}`;
          const drawn = Boolean(csInkMap[boxKey]);
          const dist = csInkDistance[boxKey] || 0;
          const statusLabel = drawn ? '✓ 已書寫' : dist > 0 ? '再寫多幾筆' : '待書寫';
          const statusColor = drawn ? '#15803d' : dist > 0 ? '#d97706' : '#64748b';
          return `
            <div class="cs-tianzi-col">
              <div class="tianzi-model-box" aria-label="示範字 ${escapeHtml(ch)}">
                <span>${escapeHtml(ch)}</span>
                <button type="button" class="tianzi-model-speak" data-speak-text="${escapeHtml(ch)}字">${ico('volume')} 讀</button>
              </div>
              <div class="tianzi-canvas-wrap">
                <div class="tianzi-trace-ghost" aria-hidden="true">${escapeHtml(ch)}</div>
                <canvas class="tianzi-canvas" data-char-idx="${idx}" aria-label="書寫 ${escapeHtml(ch)} 的田字格"></canvas>
              </div>
              <div class="tianzi-foot">
                <span id="cs-ink-status-${idx}" style="color:${statusColor};">${statusLabel}</span>
                <div style="display:flex;gap:4px;">
                  <button type="button" class="btn-text-subtle" data-cs-undo-box="${idx}" style="padding:2px 5px;" title="復原上一筆">↩️ 復原</button>
                  <button type="button" class="btn-text-subtle" data-cs-clear-box="${idx}" style="padding:2px 5px;" title="清空重寫">🧹 重寫</button>
                </div>
              </div>
            </div>
          `;
        })
        .join('');

      bodyHTML = `
        <div class="cs-panel-box">
          <div class="cs-write-toolbar">
            <div>
              <strong style="font-size:1rem;color:var(--ink-900);">✍️ 看著上面示範字，在下面田字格親手試寫：</strong>
              <p style="margin:2px 0 0;font-size:0.84rem;color:var(--ink-500);">用手指或觸控筆逐筆書寫；初學或需要描紅協助時，可開啟淡灰提示底線！</p>
            </div>
            <div class="action-row">
              <button type="button" class="btn btn-soft btn-sm" id="btn-cs-toggle-trace">
                ${csShowTrace ? '👁️ 淡灰描紅提示：開啟中' : '👁️ 淡灰描紅提示：關閉（純仿寫）'}
              </button>
              <button type="button" class="btn ${csPenOnly ? 'btn-primary' : 'btn-outline'} btn-sm" id="btn-cs-toggle-pen">
                ✏️ 只限觸控筆（防手掌誤觸）：${csPenOnly ? '開啟中' : '關閉'}
              </button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-cs-clear-all-ink">🧹 全部重寫</button>
            </div>
          </div>

          <div id="cs-write-grid" class="cs-tianzi-grid ${csShowTrace ? 'show-trace' : ''}">
            ${colsHTML}
          </div>

          <div style="text-align:center;">
            <button type="button" class="btn btn-primary" id="btn-cs-step2-done">
              ✅ 我寫完了 (+2⭐)！前往 ③ 4選1 形近字辨識 ${ico('arrow-right')}
            </button>
          </div>
        </div>
      `;
    } else if (csStep === 'step3') {
      const qs = conn.orthographyQuestions || [];
      if (csOrthoIdx >= qs.length) csOrthoIdx = 0;
      const q = qs[csOrthoIdx] || qs[0];
      const pct = Math.round(((csOrthoIdx + 1) / qs.length) * 100);
      const answered = csOrthoPicked !== null;
      const isRight = answered && csOrthoPicked === q.answerIndex;

      bodyHTML = `
        <div class="cs-panel-box">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <span class="portal-tag tag-sky">字形鷹眼 4 選 1 · 第 ${csOrthoIdx + 1} / ${qs.length} 題</span>
            <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(q.speakText || q.prompt)}">${ico('volume')} 聽題目</button>
          </div>
          <div class="progress-track" style="margin-bottom:14px;"><div class="progress-fill" style="width:${pct}%;"></div></div>

          <h3 style="margin:0 0 8px;font-size:1.15rem;color:var(--ink-900);">${escapeHtml(q.prompt)}</h3>

          <div class="cs-ortho-grid">
            ${(q.options || [])
              .map((opt, idx) => {
                let cls = '';
                if (answered) {
                  if (idx === q.answerIndex) cls = 'is-correct';
                  else if (idx === csOrthoPicked) cls = 'is-wrong';
                }
                return `<button type="button" class="cs-ortho-opt ${cls}" data-cs-ortho-opt="${idx}" ${answered ? 'disabled' : ''}>${escapeHtml(opt)}</button>`;
              })
              .join('')}
          </div>

          ${
            answered
              ? `
              <div class="privacy-callout" style="margin-bottom:14px;background:${isRight ? '#ecfdf5' : '#fff1f2'};border-color:${isRight ? '#86efac' : '#fecdd3'};color:${isRight ? '#15803d' : '#be123c'};">
                <strong>${isRight ? '✅ 答對了！火眼金睛！' : `💡 正確寫法是「${escapeHtml(q.options[q.answerIndex])}」！`}</strong><br />
                ${escapeHtml(q.tip || '')}
              </div>
              <div style="text-align:center;">
                <button type="button" class="btn btn-primary" id="btn-cs-ortho-next">
                  ${csOrthoIdx + 1 < qs.length ? `下一題 ${ico('arrow-right')}` : `🎉 完成 4選1 挑戰 (+3⭐)！前往 ④ 兩格圖造句 ${ico('arrow-right')}`}
                </button>
              </div>
            `
              : ''
          }
        </div>
      `;
    } else if (csStep === 'step4' || csStep === 'step5') {
      const scenes = conn.scenes || [];
      if (csSceneIdx >= scenes.length) csSceneIdx = 0;
      const scene = scenes[csSceneIdx] || scenes[0];
      const isFade = csStep === 'step5';
      const showPartials = !isFade || csFadeLevel === 'A';
      const showCues = !isFade;
      const isSinglePanelC = isFade && csFadeLevel === 'C';

      const sceneTabs = scenes
        .map(
          (sc, idx) => `<button type="button" class="btn btn-sm ${idx === csSceneIdx ? 'btn-primary' : 'btn-outline'}" data-cs-scene="${idx}">情境 ${idx + 1}：${escapeHtml(sc.title)}</button>`
        )
        .join('');

      const fadeBarHTML = !isFade
        ? ''
        : `
          <div class="cs-fade-tabs" role="tablist" aria-label="Fade Out Cue 提示強度切換">
            <button type="button" class="cs-fade-tab ${csFadeLevel === 'A' ? 'is-active' : ''}" data-cs-fade="A">Fade A · 半隱藏字框（因＿，所＿）</button>
            <button type="button" class="cs-fade-tab ${csFadeLevel === 'B' ? 'is-active' : ''}" data-cs-fade="B">Fade B · 純兩格圖（零文字提示）</button>
            <button type="button" class="cs-fade-tab ${csFadeLevel === 'C' ? 'is-active' : ''}" data-cs-fade="C">Fade C · 單圖自由聯想（最高難度）</button>
          </div>
        `;

      const leftPartWord = showCues ? conn.templateParts[0] : showPartials ? conn.fadePartial[0] : '';
      const rightPartWord = showCues ? conn.templateParts[2] : showPartials ? conn.fadePartial[2] : '';

      const checksToShow = !isFade
        ? conn.checkItems || []
        : [
            `我有自己主動用出「${conn.name}」`,
            isSinglePanelC ? '我自行推想出合理的後續情節' : '我有講齊兩格圖畫的意思',
            '整句語氣自然流暢'
          ];
      const checkPrefix = isFade ? 'fchk' : 'chk';

      bodyHTML = `
        <div class="cs-panel-box">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <span class="portal-tag ${isFade ? 'tag-sun' : 'tag-sky'}">
              ${isFade ? `Fade Out Cue · 階段 ${csFadeLevel}` : 'Full Cue · 兩格圖連骨架提示造句'}
            </span>
            <div class="action-row">${sceneTabs}</div>
          </div>

          ${fadeBarHTML}

          <div class="cs-two-panel-grid">
            <div class="cs-panel-card">
              <div class="cs-panel-art">${cData.getScenePanelSVG(scene.leftArtKey)}</div>
              ${
                showCues
                  ? `<div class="cs-panel-cue"><mark class="cs-conn-mark">${escapeHtml(leftPartWord)}</mark> ${escapeHtml(scene.leftCue)}</div>`
                  : showPartials
                  ? `<div class="cs-panel-cue"><mark class="cs-conn-mark">${escapeHtml(leftPartWord)}</mark> ……</div>`
                  : `<div class="cs-panel-cue" style="background:#f8fafc;border-color:#cbd5e1;color:var(--ink-500);">① 先看左圖想前半句</div>`
              }
            </div>

            <div class="cs-bridge-pill">
              <div style="font-size:1.35rem;">${conn.logicSymbol}</div>
              <div>${showCues ? escapeHtml(conn.shortName) : isFade && csFadeLevel === 'A' ? '半提示' : '自己講'}</div>
            </div>

            <div class="cs-panel-card">
              ${
                isSinglePanelC
                  ? `
                  <div class="cs-fade-mystery">
                    <div style="font-size:2rem;margin-bottom:6px;">❓</div>
                    <div>${escapeHtml(scene.fadeCPrompt)}</div>
                    <button type="button" class="speak-inline-btn" style="margin-top:8px;" data-speak-text="${escapeHtml(scene.fadeCPrompt)}">${ico('volume')} 聽提示</button>
                  </div>
                `
                  : `
                  <div class="cs-panel-art">${cData.getScenePanelSVG(scene.rightArtKey)}</div>
                  ${
                    showCues
                      ? `<div class="cs-panel-cue">${rightPartWord ? `<mark class="cs-conn-mark">${escapeHtml(rightPartWord)}</mark> ` : '，'}${escapeHtml(scene.rightCue)}</div>`
                      : showPartials
                      ? `<div class="cs-panel-cue">${rightPartWord ? `<mark class="cs-conn-mark">${escapeHtml(rightPartWord)}</mark> ` : '，'}……</div>`
                      : `<div class="cs-panel-cue" style="background:#f8fafc;border-color:#cbd5e1;color:var(--ink-500);">② 自己用目標連接詞接下去！</div>`
                  }
                `
              }
            </div>
          </div>

          <div class="action-row" style="justify-content:center;margin-bottom:14px;">
            <button type="button" class="btn ${isRecording && recordingTarget === 'complex' ? 'btn-danger' : 'btn-primary'} btn-sm" id="btn-cs-rec">
              ${isRecording && recordingTarget === 'complex' ? `${ico('stop')} 停止錄音` : `${ico('mic')} 🎙️ 錄下我造的句子`}
            </button>
            ${renderRecordingTimerHTML('complex')}
            ${hasRec ? `<button type="button" class="btn btn-mint btn-sm" id="btn-cs-play-rec">${ico('play')} 聽回自己的聲音</button>` : ''}
            <button type="button" class="btn btn-soft btn-sm" id="btn-cs-toggle-model">
              💡 ${csShowModelSentence ? '收起參考示範句' : '查看／聽馮Sir參考句'}
            </button>
          </div>

          ${
            csShowModelSentence
              ? `<div class="privacy-callout" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                  <span><strong>💡 馮Sir參考例句：</strong>${escapeHtml(scene.modelSentence)}</span>
                  <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(scene.modelSentence)}">${ico('volume')} 聽示範</button>
                </div>`
              : ''
          }

          <div class="cs-logic-rule-box">
            <strong style="display:block;margin-bottom:8px;">✅ 完成造句 Self-Check 自我核對清單（說完後請逐項剔選）：</strong>
            <div style="display:grid;gap:7px;">
              ${checksToShow
                .map((txt, idx) => {
                  const key = `${checkPrefix}-${idx}`;
                  return `
                  <label class="remember-device-row" style="margin:0;">
                    <input type="checkbox" data-cs-check="${key}" ${csSelfCheck[key] ? 'checked' : ''} />
                    <span>${escapeHtml(txt)}</span>
                  </label>`;
                })
                .join('')}
            </div>
          </div>

          <div style="text-align:center;">
            ${
              !isFade
                ? `<button type="button" class="btn btn-sun" id="btn-cs-step4-done">🎉 完成兩格圖造句 (+4⭐)！前往 ⑤ Fade Out Cue ${ico('arrow-right')}</button>`
                : `<button type="button" class="btn btn-sun" id="btn-cs-step5-done">🏆 完成 Fade ${csFadeLevel} 造句 (+4⭐) ${csFadeLevel === 'C' ? '並進入 ⑥A 大對決' : '並減少下一層提示'} ${ico('arrow-right')}</button>`
            }
          </div>
        </div>
      `;
    } else if (csStep === 'step6a') {
      const duels = cData.CONTRAST_DUEL || [];
      if (csDuelIdx >= duels.length) csDuelIdx = 0;
      const d = duels[csDuelIdx] || duels[0];
      const answered = csDuelPicked !== null;
      const isRight = answered && csDuelPicked === d.answerId;

      bodyHTML = `
        <div class="cs-panel-box">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <span class="portal-tag tag-sun">⚔️ 連接詞對比大對決 · 第 ${csDuelIdx + 1} / ${duels.length} 題（累計答對 ${csDuelScore} 題）</span>
            <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(d.leftClause)}。${escapeHtml(d.rightClause)}。請問應該用邊一組連接詞？">${ico('volume')} 聽題目</button>
          </div>

          <p style="margin:0 0 10px;color:var(--ink-700);font-size:0.9rem;">看看左右兩格發生了什麼事，選出邏輯最準確的一組魔法橋樑連接起來！</p>

          <div class="cs-two-panel-grid">
            <div class="cs-panel-card">
              <div class="cs-panel-art">${cData.getScenePanelSVG(d.leftArtKey)}</div>
              <div class="cs-panel-cue">${escapeHtml(d.leftClause)}</div>
            </div>
            <div class="cs-bridge-pill">❓ 選哪一組？</div>
            <div class="cs-panel-card">
              <div class="cs-panel-art">${cData.getScenePanelSVG(d.rightArtKey)}</div>
              <div class="cs-panel-cue">${escapeHtml(d.rightClause)}</div>
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:16px 0;">
            ${(d.options || [])
              .map((optId) => {
                const cObj = conns.find((x) => x.id === optId);
                let btnCls = 'btn-outline';
                if (answered) {
                  if (optId === d.answerId) btnCls = 'btn-mint';
                  else if (optId === csDuelPicked) btnCls = 'btn-danger';
                }
                return `<button type="button" class="btn ${btnCls}" data-cs-duel-opt="${escapeHtml(optId)}" ${answered ? 'disabled' : ''}>
                  ${cObj ? `${cObj.logicSymbol} ${escapeHtml(cObj.name)}` : escapeHtml(optId)}
                </button>`;
              })
              .join('')}
          </div>

          ${
            answered
              ? `
              <div class="privacy-callout" style="margin-bottom:14px;background:${isRight ? '#ecfdf5' : '#fff1f2'};border-color:${isRight ? '#86efac' : '#fecdd3'};color:${isRight ? '#15803d' : '#be123c'};">
                <strong>${isRight ? '✅ 邏輯十分敏銳！' : '💡 原來這組才最合適！'}</strong><br />
                ${escapeHtml(d.explain)}
              </div>
              <div style="text-align:center;">
                <button type="button" class="btn btn-primary" id="btn-cs-duel-next">
                  ${csDuelIdx + 1 < duels.length ? `下一題 ${ico('arrow-right')}` : `🎉 完成大對決 (+4⭐)！前往 ⑥B 邏輯裁判 ${ico('arrow-right')}`}
                </button>
              </div>
            `
              : ''
          }
        </div>
      `;
    } else if (csStep === 'step6b') {
      const allJudge = cData.LOGIC_JUDGE || [];
      const items = csJudgeScope === 'all' ? allJudge : allJudge.filter((j) => j.connectiveId === conn.id);
      if (csJudgeIdx >= items.length) csJudgeIdx = 0;
      const item = items[csJudgeIdx] || items[0];
      const answered = csJudgePicked !== null;
      const isRight = answered && csJudgePicked === item.isLogical;

      bodyHTML = `
        <div class="cs-panel-box">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <span class="portal-tag tag-sky">⚖️ ⑥B 前後句邏輯小裁判 · 第 ${csJudgeIdx + 1} / ${items.length} 題（答對 ${csJudgeScore} 題）</span>
            <div class="action-row">
              <button type="button" class="btn btn-sm ${csJudgeScope === 'current' ? 'btn-primary' : 'btn-outline'}" data-cs-judge-scope="current">只練「${escapeHtml(conn.shortName)}」(3題)</button>
              <button type="button" class="btn btn-sm ${csJudgeScope === 'all' ? 'btn-primary' : 'btn-outline'}" data-cs-judge-scope="all">全 6 組大挑戰 (18題)</button>
            </div>
          </div>

          <p style="margin:0 0 8px;font-size:0.9rem;color:var(--ink-700);">
            以下句子中的<strong>連接詞字眼本身完全正確</strong>！請你做小裁判，判斷<strong>「前半句」與「後半句」合起來的邏輯</strong>是否合理通順：
          </p>

          <div class="cs-judge-sentence-card">
            <div>${highlightLogicConnectives(item.sentence, item.connectiveId)}</div>
            <div style="margin-top:10px;">
              <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(item.sentence)}">${ico('volume')} 朗讀這句</button>
            </div>
          </div>

          <div class="cs-judge-actions">
            <button type="button" class="cs-judge-btn cs-judge-btn-yes" data-cs-judge-ans="true" ${answered ? 'disabled' : ''}>
              ✅ 前後句邏輯正確
            </button>
            <button type="button" class="cs-judge-btn cs-judge-btn-no" data-cs-judge-ans="false" ${answered ? 'disabled' : ''}>
              ❌ 前後句邏輯不正確
            </button>
          </div>

          ${
            answered
              ? `
              <div class="privacy-callout" style="margin-bottom:14px;background:${isRight ? '#ecfdf5' : '#fff1f2'};border-color:${isRight ? '#86efac' : '#fecdd3'};color:${isRight ? '#15803d' : '#be123c'};">
                <strong>${isRight ? '✅ 裁判判定完全正確！' : `💡 這句其實屬於「${item.isLogical ? '邏輯正確' : '邏輯不正確'}」喔！`}</strong><br />
                ${escapeHtml(item.explain)}
              </div>
              <div style="text-align:center;">
                <button type="button" class="btn btn-primary" id="btn-cs-judge-next">
                  ${csJudgeIdx + 1 < items.length ? `下一題 ${ico('arrow-right')}` : `🎉 完成邏輯裁判 (+4⭐)！前往 ⑥C 句塊建築與實戰 ${ico('arrow-right')}`}
                </button>
              </div>
            `
              : ''
          }
        </div>
      `;
    } else {
      // Step 6C: Word-Block Sentence Builder + Real-Life Parent Check-in
      const builds = conn.buildItems || [];
      if (csBuildIdx >= builds.length) csBuildIdx = 0;
      const item = builds[csBuildIdx] || builds[0];
      if (csBuildPoolOrder.length !== (item.blocks || []).length) {
        initComplexBuildQuestion(conn);
      }

      const placedHTML =
        csBuildSelected.length === 0
          ? '<span style="color:var(--ink-400);font-size:0.9rem;">請依順序點擊下方詞塊，砌出完整複句…</span>'
          : csBuildSelected
              .map(
                (poolPos, orderPos) => `<button type="button" class="cs-block-chip is-placed" data-cs-block-unpick="${orderPos}" title="點擊移走此詞塊">${escapeHtml(item.blocks[csBuildPoolOrder[poolPos]])}</button>`
              )
              .join('');

      const poolHTML = csBuildPoolOrder
        .map((blkIdx, poolPos) => {
          const used = csBuildSelected.includes(poolPos);
          return `<button type="button" class="cs-block-chip ${used ? 'is-used' : ''}" data-cs-block-pick="${poolPos}">${escapeHtml(item.blocks[blkIdx])}</button>`;
        })
        .join('');

      const todayHK = getTodayDateHK();
      const lifeCheckedToday =
        stu.artLevelProgress && stu.artLevelProgress._lifeChecks && stu.artLevelProgress._lifeChecks[conn.id] === todayHK;

      bodyHTML = `
        <div class="cs-panel-box">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <span class="portal-tag tag-sky">🧩 ⑥C 句塊建築師 · 第 ${csBuildIdx + 1} / ${builds.length} 題</span>
            <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(item.hint)}">${ico('volume')} 聽提示</button>
          </div>
          <p style="margin:0 0 10px;font-weight:800;color:var(--ink-800);">情境提示：${escapeHtml(item.hint)}</p>

          <div class="cs-builder-tray" aria-label="已砌成的複句">${placedHTML}</div>
          <div class="cs-builder-pool" aria-label="詞塊選項池">${poolHTML}</div>

          <div class="action-row" style="margin-bottom:14px;">
            <button type="button" class="btn btn-outline btn-sm" id="btn-cs-build-reset">🧹 重排詞塊</button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-cs-build-check" ${csBuildSelected.length !== item.blocks.length ? 'disabled' : ''}>✨ 檢查句子順序</button>
            <button type="button" class="btn btn-soft btn-sm" data-speak-text="${escapeHtml(item.fullSentence)}">${ico('volume')} 聽整句示範</button>
            <button type="button" class="btn ${isRecording && recordingTarget === 'complex' ? 'btn-danger' : 'btn-outline'} btn-sm" id="btn-cs-rec">
              ${isRecording && recordingTarget === 'complex' ? `${ico('stop')} 停止錄音` : `${ico('mic')} 讀出此句錄音`}
            </button>
            ${renderRecordingTimerHTML('complex')}
            ${hasRec ? `<button type="button" class="btn btn-mint btn-sm" id="btn-cs-play-rec">${ico('play')} 聽回自己的聲音</button>` : ''}
          </div>

          ${
            csBuildResult === 'ok'
              ? `
              <div class="privacy-callout" style="margin-bottom:14px;background:#ecfdf5;border-color:#86efac;color:#15803d;">
                <strong>✅ 砌句完全正確！</strong> 「${escapeHtml(item.fullSentence)}」
                <div style="margin-top:8px;">
                  <button type="button" class="btn btn-sun btn-sm" id="btn-cs-build-next">
                    ${csBuildIdx + 1 < builds.length ? `下一題句塊 ${ico('arrow-right')}` : `🎉 完成 ⑥C 句塊重組 (+4⭐)`}
                  </button>
                </div>
              </div>
            `
              : csBuildResult === 'wrong'
              ? `<div class="privacy-callout" style="margin-bottom:14px;background:#fff1f2;border-color:#fecdd3;color:#be123c;">💡 提示：記住「${escapeHtml(conn.shortName)}」的次序，先放第一部分條件／原因，再放第二部分！</div>`
              : ''
          }

          <div class="card card-sky" style="padding:14px;margin-top:14px;">
            <strong style="display:block;margin-bottom:4px;color:var(--sky-700);">🏠 家長配合：生活實戰應用打卡 (+2⭐)</strong>
            <p style="margin:0 0 10px;font-size:0.88rem;color:var(--ink-700);">${escapeHtml(conn.lifeMission)}</p>
            <button type="button" class="btn ${lifeCheckedToday ? 'btn-mint' : 'btn-sun'} btn-sm" id="btn-cs-life-checkin">
              ${lifeCheckedToday ? '✓ 今天已完成生活實戰打卡！' : '✅ 今日在生活中有實際用到！（獎 +2⭐）'}
            </button>
          </div>
        </div>
      `;
    }

    return `
      <div class="subview-bar">
        <button type="button" class="btn btn-soft btn-sm" data-nav="tasks">${ico('target')} ← 返回任務總覽</button>
      </div>
      <section class="card">
        <div class="section-head">
          <div>
            <h1 class="section-title">${ico('puzzle')} 複句建築師（6 組核心連接詞）</h1>
            <p class="section-sub">認讀字詞 → 田字格手寫 → 4選1辨識 → 兩格圖造句 → Fade Out Cue → 大對決／邏輯裁判／句塊重組</p>
          </div>
          <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(conn.name)}。${escapeHtml(conn.logicRule)}">${ico('volume')} 聽玩法介紹</button>
        </div>

        <div class="cs-conn-pills" role="tablist" aria-label="選擇目標連接詞">${connPillsHTML}</div>
        <div class="cs-step-bar" role="tablist" aria-label="選擇學習步驟">${stepBarHTML}</div>

        ${bodyHTML}
      </section>
    `;
  }

  // ---------- VIEW 4: MY PET & NICKNAME CUSTOMIZER (Daily Limit: 1x/day, Formal Copy) ----------
  function renderPetPage() {
    const stu = getCurrentStudent();
    const curPet = getPetMeta(stu.petId);
    const curLandmark = state.landmarks.find((l) => l.id === stu.equippedBg) || state.landmarks[0];
    if (!draftAdj) draftAdj = stu.adjective;
    if (!draftAnimal) draftAnimal = stu.animal;

    const todayHK = getTodayDateHK();
    const lastNickDate = stu.lastNicknameChangeDate || (stu.artLevelProgress && stu.artLevelProgress._lastNickDate) || '';
    const changedNickToday = lastNickDate === todayHK;

    const hatsHTML = state.hats
      .map((h) => {
        const owned = stu.ownedHats.includes(h.id);
        const equipped = stu.equippedHat === h.id;
        return `
          <div class="item-card ${equipped ? 'is-equipped' : ''}">
            <div style="font-size:1.75rem;">${h.icon}</div>
            <strong style="font-size:0.86rem;">${escapeHtml(h.name)}</strong>
            ${
              equipped
                ? `<span class="portal-tag tag-sky">配戴中</span>`
                : owned
                ? `<button type="button" class="btn btn-soft btn-sm" data-equip-hat="${h.id}">戴上</button>`
                : `<button type="button" class="btn btn-sun btn-sm" data-buy-hat="${h.id}">${ico('star')} ${h.cost}</button>`
            }
          </div>
        `;
      })
      .join('');

    const petChoicesHTML = state.pets
      .map((p) => {
        const chosen = stu.petId === p.id;
        return `
          <button type="button" class="pet-choice-card ${chosen ? 'is-chosen' : ''}" data-pick-pet="${p.id}">
            <div class="pet-choice-art">${window.FungArt.getPetAvatarSVG(p.id)}</div>
            <strong style="font-size:0.92rem;">${escapeHtml(p.name)}</strong>
            <small style="font-size:0.75rem;color:var(--ink-500);">${escapeHtml(p.desc)}</small>
            ${chosen ? '<span class="portal-tag tag-sun">目前夥伴</span>' : ''}
          </button>
        `;
      })
      .join('');

    const adjChipsHTML = state.adjectives
      .map(
        (adj) => `
        <button type="button" class="word-chip-btn ${draftAdj === adj ? 'is-active' : ''}" data-pick-adj="${escapeHtml(adj)}">
          ${escapeHtml(adj)}
        </button>
      `
      )
      .join('');

    const animalChipsHTML = state.pets
      .map(
        (p) => `
        <button type="button" class="word-chip-btn ${draftAnimal === p.animal ? 'is-active-sun' : ''}" data-pick-animal="${escapeHtml(p.animal)}">
          ${escapeHtml(p.animal)}
        </button>
      `
      )
      .join('');

    return `
      <section class="card card-sky">
        <div class="section-head">
          <div>
            <h1 class="section-title">${ico('paw')} 我的魔法寵物：${escapeHtml(curPet.name)}</h1>
            <p class="section-sub">你目前擁有 <strong>${ico('star')} ${stu.stars} 顆語言能量星</strong>，可以餵食香港小食、更換帽飾及施展魔法！</p>
          </div>
          <button type="button" class="btn btn-soft btn-sm" data-nav="map">${ico('train')} 前往任務地圖</button>
        </div>

        <div class="pet-stage-grid">
          <div>
            <div class="pet-canvas-box" id="pet-stage">
              ${window.FungArt.getPetStageMedia({ petId: stu.petId, hatId: stu.equippedHat, bgId: stu.equippedBg, happyBoost: petHappyBoost })}
              <div class="spell-particle-layer" id="spell-layer"></div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;flex-wrap:wrap;gap:8px;">
              <span class="portal-tag tag-sky">${ico('pin')} 位置：${escapeHtml(curLandmark.name)}</span>
              ${stu.petHunger >= 100 ? '<span class="portal-tag tag-mint">飽足滿分！</span>' : ''}
            </div>
            <div class="pet-meters-grid">
              <div class="pet-meter-card">
                <div class="pet-meter-head"><span>🥐 飽足度</span><span>${Math.min(100, Number(stu.petHunger || 0))}%</span></div>
                <div class="pet-meter-track"><div class="pet-meter-fill is-hunger" style="width:${Math.min(100, Number(stu.petHunger || 0))}%;"></div></div>
              </div>
              <div class="pet-meter-card">
                <div class="pet-meter-head"><span>💖 開心心情</span><span>${Math.min(100, Number(stu.petMood || 0))}%</span></div>
                <div class="pet-meter-track"><div class="pet-meter-fill is-mood" style="width:${Math.min(100, Number(stu.petMood || 0))}%;"></div></div>
              </div>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:14px;">
            <div class="card" style="padding:16px;">
              <h3 style="margin:0 0 10px;font-size:1.02rem;">${ico('gift')} 餵食香港小食與施展魔法</h3>
              <div class="action-row">
                <button type="button" class="btn btn-sun btn-sm" data-feed-pet="蛋撻" data-emoji="🥧">${ico('heart')} 餵食蛋撻 (-2⭐)</button>
                <button type="button" class="btn btn-sun btn-sm" data-feed-pet="菠蘿包" data-emoji="🥐">${ico('heart')} 餵食菠蘿包 (-2⭐)</button>
                <button type="button" class="btn btn-soft btn-sm" data-cast-spell="stars">${ico('sparkles')} 彩虹星星雨 (-1⭐)</button>
                <button type="button" class="btn btn-soft btn-sm" data-cast-spell="bubbles">${ico('sparkles')} 魔法泡泡 (-1⭐)</button>
              </div>
            </div>

            <div class="card" style="padding:16px;">
              <h3 style="margin:0 0 10px;font-size:1.02rem;">${ico('crown')} 寵物魔法帽衣櫥</h3>
              <div class="wardrobe-grid">${hatsHTML}</div>
            </div>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="section-head">
          <div>
            <h2 class="section-title">${ico('sparkles')} 選擇我的魔法寵物（共 10 隻可隨時切換）</h2>
            <p class="section-sub">選擇一隻最喜愛的小動物，陪伴你一起練習發音及講故事！</p>
          </div>
        </div>
        <div class="pet-picker-grid">${petChoicesHTML}</div>
      </section>

      <section class="card card-warm">
        <div class="section-head">
          <div>
            <h2 class="section-title">${ico('edit')} 修改我的專屬名稱</h2>
            <p class="section-sub">共有 20 個正面性格形容詞可供挑選，讓你在努力榜擁有獨特而充滿正能量的名字！（每天最多可更改一次）</p>
          </div>
          <span class="portal-tag tag-sun" style="font-size:0.95rem;padding:6px 14px;">
            預覽：${escapeHtml(stu.grade)} - ${escapeHtml(draftAdj)}的${escapeHtml(draftAnimal)}
          </span>
        </div>

        <div style="margin-bottom:14px;">
          <strong style="display:block;margin-bottom:8px;color:var(--sky-700);">① 選擇正面性格形容詞（20 個）：</strong>
          <div class="chip-select-grid">${adjChipsHTML}</div>
        </div>

        <div style="margin-bottom:16px;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <strong style="color:var(--sun-700);">② 選擇動物名稱：</strong>
            <button type="button" class="btn btn-outline btn-sm" id="btn-sync-pet-animal">${ico('refresh')} 同步使用目前寵物（${escapeHtml(curPet.animal)}）</button>
          </div>
          <div class="chip-select-grid">${animalChipsHTML}</div>
        </div>

        ${
          changedNickToday
            ? `<div class="privacy-callout" style="margin-bottom:12px;">
                 ${ico('check-circle')} 每天最多可更改名稱一次（今天已完成更新），明天可以再次修改。
               </div>`
            : ''
        }

        <button type="button" class="btn btn-primary" id="btn-save-nickname" ${changedNickToday ? 'disabled' : ''}>
          ${changedNickToday ? `${ico('check-circle')} 今天已更新名稱（明天可再更改）` : `${ico('save')} 確認更新我的名稱`}
        </button>
      </section>
    `;
  }

  // ---------- VIEW 5: INTERACTIVE HK MTR TASK MAP ----------
  function renderMapPage() {
    const stu = getCurrentStudent();
    const stations = state.landmarks;
    const coords = stations.map((lm) => ({
      lm,
      cx: Math.round((lm.x || 50) * 10),
      cy: Math.round((lm.y || 50) * 4.3),
      unlocked: stu.unlockedLandmarks.includes(lm.id)
    }));

    const trackSegmentsSVG = coords
      .slice(0, -1)
      .map((c1, idx) => {
        const c2 = coords[idx + 1];
        const midX = Math.round((c1.cx + c2.cx) / 2);
        const ctrlY = Math.round((c1.cy + c2.cy) / 2 + (idx % 2 === 0 ? -48 : 48));
        const d = `M ${c1.cx} ${c1.cy} Q ${midX} ${ctrlY} ${c2.cx} ${c2.cy}`;
        if (c2.unlocked) {
          return `
            <path d="${d}" fill="none" stroke="#ffffff" stroke-width="17" stroke-linecap="round" opacity="0.88"/>
            <path d="${d}" fill="none" stroke="${c2.lm.lineColor || '#0284C7'}" stroke-width="11" stroke-linecap="round"/>
            <path d="${d}" fill="none" stroke="#FEF08A" stroke-width="2.6" stroke-dasharray="10 10" stroke-linecap="round"/>
          `;
        }
        return `
          <path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="13" stroke-linecap="round" opacity="0.72"/>
          <path d="${d}" fill="none" stroke="#94A3B8" stroke-width="6.5" stroke-dasharray="8 11" stroke-linecap="round"/>
        `;
      })
      .join('');

    const boardStationsHTML = stations
      .map((lm) => {
        const unlocked = stu.unlockedLandmarks.includes(lm.id);
        const isBg = stu.equippedBg === lm.id;
        const canUnlock = !unlocked && stu.stars >= lm.cost;
        const statusClass = isBg
          ? 'is-unlocked is-current'
          : unlocked
          ? 'is-unlocked'
          : canUnlock
          ? 'is-locked is-next-ready'
          : 'is-locked';
        const costPill = isBg
          ? `${ico('pin')} 目前停留`
          : unlocked
          ? `${ico('check')} 已開通`
          : canUnlock
          ? `${ico('sparkles')} 可解鎖 ${lm.cost}⭐`
          : `${ico('lock')} ${lm.cost}⭐`;

        return `
          <button
            type="button"
            class="mtr-station-node ${statusClass}"
            data-open-station="${escapeHtml(lm.id)}"
            style="left:${lm.x || 50}%;top:${lm.y || 50}%;--station-color:${lm.lineColor || '#0284C7'};"
            aria-label="點按查看港鐵站：${escapeHtml(lm.stationName || lm.name)}"
          >
            ${isBg ? `<span class="mtr-pet-token">${window.FungArt.getPetAvatarSVG(stu.petId)}</span>` : ''}
            <span class="mtr-roundel">${unlocked ? ico('check') : canUnlock ? ico('star') : lm.stationNo || '●'}</span>
            <span class="mtr-station-pill">${escapeHtml(lm.stationName || lm.name)}</span>
            <span class="mtr-station-cost">${costPill}</span>
          </button>
        `;
      })
      .join('');

    const mobileTrailHTML = stations
      .map((lm) => {
        const unlocked = stu.unlockedLandmarks.includes(lm.id);
        const isBg = stu.equippedBg === lm.id;
        const canUnlock = !unlocked && stu.stars >= lm.cost;
        return `
          <button
            type="button"
            class="mtr-mobile-stop ${isBg ? 'is-current' : ''}"
            data-open-station="${escapeHtml(lm.id)}"
            style="--station-color:${lm.lineColor || '#0284C7'};"
          >
            <div style="display:flex;align-items:center;gap:10px;min-width:0;">
              ${
                isBg
                  ? `<span class="mtr-pet-token" style="width:38px;height:38px;margin-bottom:0;animation:none;flex-shrink:0;">${window.FungArt.getPetAvatarSVG(stu.petId)}</span>`
                  : `<span class="mtr-roundel" style="width:36px;height:36px;font-size:0.85rem;flex-shrink:0;">${unlocked ? ico('check') : lm.stationNo || '●'}</span>`
              }
              <div style="min-width:0;">
                <strong style="display:block;font-size:0.94rem;color:var(--ink-900);">${escapeHtml(lm.stationName || lm.name)} · ${escapeHtml(lm.name)}</strong>
                <small style="color:var(--ink-500);">${escapeHtml(lm.mtrLine || '')}</small>
              </div>
            </div>
            <span class="portal-tag ${isBg ? 'tag-mint' : canUnlock ? 'tag-sun' : unlocked ? 'tag-sky' : ''}">
              ${isBg ? '目前站' : unlocked ? '已開通' : canUnlock ? `可解鎖 ${lm.cost}⭐` : `${lm.cost}⭐`}
            </span>
          </button>
        `;
      })
      .join('');

    const mapHTML = stations
      .map((lm) => {
        const unlocked = stu.unlockedLandmarks.includes(lm.id);
        const isBg = stu.equippedBg === lm.id;
        return `
          <article class="landmark-card ${unlocked ? 'is-unlocked' : ''}">
            <div class="landmark-art ${unlocked ? '' : 'is-locked'}" data-open-station="${escapeHtml(lm.id)}" style="cursor:pointer;">
              ${window.FungArt.getLandmarkThumbMedia(lm.id)}
            </div>
            <div class="landmark-body">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <strong>${escapeHtml(lm.stationName || '')} · ${escapeHtml(lm.name)}</strong>
                <span class="portal-tag ${unlocked ? 'tag-sun' : 'tag-sky'}">${unlocked ? `${ico('check-circle')} 已解鎖` : `${ico('lock')} ${lm.cost}⭐`}</span>
              </div>
              <p style="margin:0;font-size:0.86rem;color:var(--ink-500);">${escapeHtml(lm.desc)}</p>
              <div style="margin-top:auto;padding-top:6px;display:flex;gap:6px;flex-wrap:wrap;">
                ${
                  isBg
                    ? `<span class="portal-tag tag-mint">${ico('pin')} 寵物目前在此處</span>`
                    : unlocked
                    ? `<button type="button" class="btn btn-soft btn-sm" data-set-bg="${lm.id}">${ico('train')} 帶寵物前往此處</button>`
                    : `<button type="button" class="btn btn-sun btn-sm" data-unlock-lm="${lm.id}">${ico('sparkles')} 以 ${lm.cost}⭐ 施法解鎖</button>`
                }
                <button type="button" class="btn btn-outline btn-sm" data-open-station="${escapeHtml(lm.id)}">查看站點</button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    return `
      <section class="card">
        <div class="section-head">
          <div>
            <h1 class="section-title">${ico('train')} 任務地圖（已解鎖 ${stu.unlockedLandmarks.length}/${stations.length}）</h1>
            <p class="section-sub">完成發音及故事練習以累積能量星，帶着你的魔法寵物暢遊香港不同地方！（按下港鐵站即可查看解鎖指引）</p>
          </div>
          <button type="button" class="btn btn-soft btn-sm" data-nav="pet">${ico('paw')} 返回我的寵物</button>
        </div>

        <!-- Super Mario / Kirby Style Interactive HK MTR Board -->
        <div class="mtr-adventure-board" role="region" aria-label="互動香港港鐵冒險路線圖">
          <svg class="mtr-bg-svg" viewBox="0 0 1000 430" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="mtrSkyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#BAE6FD"/>
                <stop offset="65%" stop-color="#E0F2FE"/>
                <stop offset="100%" stop-color="#FEF9C3"/>
              </linearGradient>
              <linearGradient id="mtrSeaGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#7DD3FC"/>
                <stop offset="50%" stop-color="#38BDF8"/>
                <stop offset="100%" stop-color="#67E8F9"/>
              </linearGradient>
            </defs>
            <rect width="1000" height="430" fill="url(#mtrSkyGrad)"/>
            <!-- Sun & Clouds -->
            <circle cx="88" cy="72" r="34" fill="#FDE047" opacity="0.9"/>
            <circle cx="88" cy="72" r="46" fill="#FEF08A" opacity="0.35"/>
            <g fill="#FFFFFF" opacity="0.88">
              <ellipse cx="230" cy="64" rx="46" ry="18"/>
              <ellipse cx="255" cy="56" rx="28" ry="16"/>
              <ellipse cx="520" cy="54" rx="52" ry="18"/>
              <ellipse cx="545" cy="48" rx="30" ry="15"/>
              <ellipse cx="810" cy="68" rx="42" ry="16"/>
            </g>
            <!-- Hong Kong Rolling Hills (Lion Rock / Peak) -->
            <path d="M0 320 Q180 220 380 295 T740 265 T1000 310 L1000 430 L0 430 Z" fill="#BBF7D0"/>
            <path d="M0 355 Q240 275 510 340 T1000 330 L1000 430 L0 430 Z" fill="#86EFAC" opacity="0.85"/>
            <!-- Victoria Harbour Ribbon -->
            <path d="M0 245 Q260 220 520 250 T1000 225 L1000 272 Q750 298 500 278 T0 282 Z" fill="url(#mtrSeaGrad)" opacity="0.58"/>
            <path d="M620 252 h36 l6 9 h-48 z" fill="#FFFFFF" stroke="#0284C7" stroke-width="2"/>
            <!-- Corner MTR Emblem -->
            <g transform="translate(22, 16)">
              <rect x="0" y="0" width="154" height="32" rx="16" fill="#FFFFFF" opacity="0.92" stroke="#38BDF8" stroke-width="1.5"/>
              <circle cx="19" cy="16" r="9" fill="none" stroke="#E11D48" stroke-width="2.5"/>
              <path d="M13 16h12M19 10v12" stroke="#E11D48" stroke-width="2" stroke-linecap="round"/>
              <text x="36" y="21" font-size="13" font-weight="800" fill="#0369A1" font-family="sans-serif">香港語言探索線</text>
            </g>
            <!-- Adventure Railway Tracks -->
            ${trackSegmentsSVG}
          </svg>
          <div class="mtr-nodes-layer">${boardStationsHTML}</div>
        </div>

        <!-- Mobile Vertical Adventure Trail -->
        <div class="mtr-mobile-trail" aria-label="手機版港鐵站點列表">
          ${mobileTrailHTML}
        </div>

        <div class="map-grid">${mapHTML}</div>
      </section>
    `;
  }

  // ---------- VIEW 6: PARENT HUB ----------
  function renderParents() {
    const articlesHTML = state.parentArticles
      .map(
        (a) => `
        <article class="article-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <span class="portal-tag tag-sky">${escapeHtml(a.tag)}</span>
            <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(a.title)}。${escapeHtml(a.summary)}。${escapeHtml(a.content)}">${ico('volume')}</button>
          </div>
          <h3 style="margin:0;font-size:1.08rem;">${escapeHtml(a.title)}</h3>
          <p style="margin:0;color:var(--ink-500);font-size:0.9rem;">${escapeHtml(a.summary)}</p>
          <details>
            <summary style="cursor:pointer;font-weight:700;color:var(--sky-700);margin-top:4px;">${ico('book')} 展開閱讀全文</summary>
            <p style="margin:10px 0 0;white-space:pre-line;font-size:0.92rem;color:var(--ink-700);background:var(--bg-wash-sky);padding:12px 14px;border-radius:12px;">${escapeHtml(a.content)}</p>
          </details>
        </article>
      `
      )
      .join('');

    const resourcesHTML = state.resources
      .map(
        (r) => `
        <article class="article-card">
          <span class="portal-tag tag-sun">${escapeHtml(r.category)}</span>
          <h3 style="margin:0;font-size:1.04rem;">${escapeHtml(r.title)}</h3>
          <p style="margin:0;color:var(--ink-500);font-size:0.9rem;">${escapeHtml(r.desc)}</p>
          <a href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-soft btn-sm" style="align-self:flex-start;text-decoration:none;margin-top:auto;">${ico('compass')} 前往資源網站</a>
        </article>
      `
      )
      .join('');

    return `
      <section class="card">
        <div class="section-head">
          <div>
            <h1 class="section-title">${ico('library')} 言語治療小百科（全校家長資訊 · Tier 1）</h1>
            <p class="section-sub">由馮Sir精選的香港校本家居語言引導文章與實用技巧</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-nav="contact">${ico('chat')} 前往私密聯絡馮Sir</button>
        </div>
        <div class="grid-3">${articlesHTML}</div>
      </section>

      <section class="card">
        <div class="section-head">
          <div>
            <h2 class="section-title">${ico('compass')} 精選言語治療資源連結</h2>
            <p class="section-sub">免費香港粵語、繪本共讀及教育局家長支援連結</p>
          </div>
        </div>
        <div class="grid-3">${resourcesHTML}</div>
      </section>
    `;
  }

  // ---------- VIEW 7: WHATSAPP-STYLE 2-WAY PRIVATE CHAT WITH FUNG SIR ----------
  function renderContactFungSir() {
    const stu = getCurrentStudent();
    const display = formatStudentDisplay(stu);
    const isCloud = window.FungCloud && window.FungCloud.isConnected();

    const myCode = normalizeCode(stu.code);
    const myThread = state.parentMessages
      .filter((m) => normalizeCode(m.code) === myCode)
      .map((m) => ({
        ...m,
        code: normalizeCode(m.code),
        sender: m.sender || (m.topic === '馮Sir回覆' ? 'therapist' : 'parent')
      }))
      .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));

    const bubblesHTML = myThread
      .map((m) => {
        const isMe = m.sender !== 'therapist';
        return `
          <div class="wa-msg-row ${isMe ? 'is-me' : 'is-them'}">
            <div class="wa-bubble ${isMe ? 'wa-bubble-me' : 'wa-bubble-them'}">
              ${!isMe ? '<span class="wa-bubble-sender">馮Sir（言語治療師）</span>' : ''}
              <p class="wa-bubble-text">${escapeHtml(m.message)}</p>
              <div class="wa-bubble-meta">
                <span>${escapeHtml(m.date || '')}</span>
                ${
                  isMe
                    ? `<span>${m.status === '已回覆' ? '✓✓ 馮Sir已讀／回覆' : '✓ 已傳送'}</span>`
                    : ''
                }
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    return `
      <section class="card" style="padding:18px;">
        <div class="section-head" style="margin-bottom:12px;">
          <div>
            <h1 class="section-title">${ico('chat')} 私密聯絡馮Sir（一對一對話）</h1>
            <p class="section-sub">目前身份：${escapeHtml(display)}（編號 ${escapeHtml(stu.code)}）</p>
          </div>
          <div class="action-row">
            <button type="button" class="btn btn-soft btn-sm" id="btn-refresh-chat">${ico('refresh')} 同步新回覆</button>
          </div>
        </div>

        <div class="wa-chat-shell">
          <div class="wa-chat-header">
            <div class="wa-chat-peer">
              <div class="wa-peer-avatar">${window.FungArt.getFungSirMedia('happy')}</div>
              <div style="min-width:0;">
                <strong style="display:block;font-size:1rem;">馮Sir（言語治療師）</strong>
                <small style="opacity:0.9;font-size:0.78rem;">一對一私密對話 · 僅你與馮Sir可見</small>
              </div>
            </div>
            <span class="portal-tag ${isCloud ? 'tag-mint' : 'tag-sun'}">
              ${isCloud ? `${ico('cloud')} 雲端即時對話中` : '本機預覽對話'}
            </span>
          </div>

          <div class="wa-privacy-strip">
            ${ico('shield-lock')}
            <span>單向隔離・保障私隱：訊息絕不會公開顯示於努力榜或其他學生裝置，無須寫出學生全名，以「孩子」稱呼即可。</span>
          </div>

          <div class="wa-chat-body" id="wa-chat-scroll">
            <div class="wa-msg-row is-them">
              <div class="wa-bubble wa-bubble-them">
                <span class="wa-bubble-sender">馮Sir（言語治療師）</span>
                <p class="wa-bubble-text">家長你好！如對孩子的家居練習有任何疑問或分享，歡迎像 WhatsApp 一樣直接在此輸入訊息發送給我，我查看後會直接在這個對話框回覆你！</p>
                <div class="wa-bubble-meta"><span>系統歡迎訊息</span></div>
              </div>
            </div>
            ${bubblesHTML}
          </div>

          <form id="parent-msg-form" class="wa-composer-form">
            <textarea id="pm-text" class="wa-composer-input" rows="1" placeholder="輸入給馮Sir的訊息（例如：孩子今天練習了 /g-/ 雙字詞）..." required></textarea>
            <button type="submit" class="wa-send-btn" aria-label="傳送訊息給馮Sir">${ico('send')}</button>
          </form>
        </div>
      </section>
    `;
  }

  // ---------- VIEW 8: ADMIN PANEL & CLINICAL WORKFLOW ----------
  function buildParentHomeworkNotice(stu, overrideTargets = null, overrideWeeklyTarget = null) {
    const cleanTargets = (overrideTargets !== null ? overrideTargets : stu.assignedTargets || []).filter(Boolean);
    const targetCount = Number(overrideWeeklyTarget || stu.weeklyTarget || 3);
    const baseSite =
      ((window.FUNG_CONFIG && window.FUNG_CONFIG.siteBaseUrl) || window.location.href.split('?')[0]).split('?')[0];
    const loginUrl = `${baseSite}?code=${encodeURIComponent(stu.code)}`;
    const targetLines =
      cleanTargets.length > 0
        ? cleanTargets.map((t, idx) => `${idx + 1}. ${describeTarget(t).label}`).join('\n')
        : '• 自由選擇「發音魔法屋」或「故事小導演」完成練習';
    return [
      `【魔法言語小天地 · 課後家居訓練通知】`,
      `學生編號：${stu.code}（${formatStudentDisplay(stu)}）`,
      `本週指定練習目標（建議每週 ${targetCount} 次 · 每次約 5 分鐘）：`,
      targetLines,
      `專屬一按登入連結（或掃描手冊 QR 通行證）：`,
      loginUrl
    ].join('\n');
  }

  function copyTextWithToast(text, successMsg) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg || '已複製到剪貼簿！', true),
        () => showToast('未能自動複製，請手動選取內容複製。')
      );
      return;
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(successMsg || '已複製到剪貼簿！', true);
    } catch (err) {
      showToast('目前裝置不支援自動複製，請手動選取內容。');
    }
  }

  function sendTherapistMessageToStudent(targetStu, messageText, toastSuccessMsg = '') {
    if (!targetStu || !messageText) return;
    const normCode = normalizeCode(targetStu.code);
    const stuDisp = `${formatStudentDisplay(targetStu)} (${normCode})`;
    const replyObj = {
      id: 'reply-' + Date.now(),
      date: getNowHKTimestampString(),
      code: normCode,
      studentDisplay: stuDisp,
      topic: '馮Sir回覆',
      sender: 'therapist',
      message: messageText,
      status: '已回覆'
    };
    state.parentMessages.forEach((m) => {
      if (normalizeCode(m.code) === normCode && m.status !== '已回覆') {
        m.status = '已回覆';
      }
    });
    state.parentMessages.push(replyObj);
    saveState();
    render();
    if (adminSubTab === 'messages') scrollWaChatToBottom();

    if (window.FungCloud && window.FungCloud.isConnected()) {
      window.FungCloud.adminCall('admin_reply_message', adminPasswordSession, {
        code: normCode,
        studentDisplay: stuDisp,
        message: messageText
      }).then((res) => {
        if (res && res.ok) {
          if (toastSuccessMsg) showToast(toastSuccessMsg, true);
        } else if (toastSuccessMsg) {
          showToast('已儲存於本機對話；如未見雲端同步，請檢查 Apps Script 版本。');
        }
      }).catch(() => {
        if (toastSuccessMsg) showToast('訊息已暫存本機，請檢查雲端連線。');
      });
    } else if (toastSuccessMsg) {
      showToast(toastSuccessMsg, true);
    }
  }

  async function refreshAdminCloudData(showNotice = true) {
    if (!window.FungCloud || !window.FungCloud.isConnected()) {
      if (showNotice) showToast('目前為本機預覽模式，已顯示最新本機紀錄。');
      return;
    }
    try {
      const res = await window.FungCloud.adminCall('admin_bootstrap', adminPasswordSession, {});
      if (res && res.ok) {
        if (Array.isArray(res.students) && res.students.length > 0) {
          res.students.forEach(upsertStudent);
        }
        if (Array.isArray(res.privateMessages)) {
          state.parentMessages = res.privateMessages.map((m) => ({
            ...m,
            code: normalizeCode(m.code),
            sender: m.sender || (m.topic === '馮Sir回覆' ? 'therapist' : 'parent')
          }));
        }
        if (Array.isArray(res.practiceLogs)) {
          state.practiceLogs = res.practiceLogs.map((l) => ({ ...l, code: normalizeCode(l.code) }));
        }
        if (res.settings) Object.assign(state.settings, res.settings);
        saveState();
        render();
        if (adminSubTab === 'messages') scrollWaChatToBottom();
        if (showNotice) showToast('已從 Google Sheets 同步最新學生進度與紀錄！', true);
      } else if (showNotice) {
        showToast((res && res.error) || '同步失敗，請稍後再試。');
      }
    } catch (err) {
      if (showNotice) showToast('同步雲端失敗，請檢查網絡連線。');
    }
  }

  function renderDrawerQrCardHTML(stu) {
    if (!stu || adminDrawerQrCode !== stu.code) return '';
    const baseSite =
      ((window.FUNG_CONFIG && window.FUNG_CONFIG.siteBaseUrl) || window.location.href.split('?')[0]).split('?')[0];
    const loginUrl = `${baseSite}?code=${encodeURIComponent(stu.code)}`;
    const qrSvg = window.FungQR ? window.FungQR.buildQrSvg(loginUrl) : '<p>QR 載入中</p>';
    return `
      <div class="drawer-qr-box">
        <div class="drawer-qr-svg">${qrSvg}</div>
        <div style="flex:1;min-width:190px;">
          <span class="portal-tag tag-sky">${escapeHtml(stu.grade)} · 編號 ${escapeHtml(stu.code)}</span>
          <div style="font-weight:900;font-size:0.98rem;margin:6px 0 4px;">${escapeHtml(formatStudentDisplay(stu))} 專屬通行證</div>
          <p style="margin:0;font-size:0.78rem;color:var(--ink-500);word-break:break-all;">
            讓家長即場用 iPad / 手機相機掃描，即可自動帶入編號登入並於裝置記住！<br />
            <code>${escapeHtml(loginUrl)}</code>
          </p>
        </div>
      </div>
    `;
  }

  function renderAssignMissionPanel() {
    if (!adminAssignTargetCode) return '';
    const targetStu = lookupStudentByCode(adminAssignTargetCode);
    if (!targetStu) return '';
    ensureStudentWeekFresh(targetStu);
    const parsedTargets = (targetStu.assignedTargets || []).map(parseAssignedTarget).filter(Boolean);
    const currentSet = new Set(targetStu.assignedTargets || []);

    const artChecks = state.articulationGroups
      .map((g) => {
        const match = parsedTargets.find((p) => p.baseId === g.id);
        const checked = Boolean(match);
        const selectedLevel = (match && match.levelKey) || '';
        return `
        <div class="assign-art-item">
          <label class="assign-art-check">
            <input type="checkbox" name="assign-target" value="${escapeHtml(g.id)}" ${checked ? 'checked' : ''} />
            <span>${ico('speech')} ${escapeHtml(g.code)} ${escapeHtml(g.name)}</span>
          </label>
          <select class="assign-level-select" data-level-for="${escapeHtml(g.id)}" aria-label="${escapeHtml(g.name)} 指定層級">
            <option value="" ${!selectedLevel ? 'selected' : ''}>全部層級</option>
            ${g.levels.map((lv) => `<option value="${escapeHtml(lv.key)}" ${selectedLevel === lv.key ? 'selected' : ''}>${escapeHtml(lv.shortLabel)}</option>`).join('')}
          </select>
        </div>`;
      })
      .join('');

    const storyChecks = state.stories
      .map((st) => {
        const checked = currentSet.has(st.id);
        return `
        <label class="assign-check-pill">
          <input type="checkbox" name="assign-target" value="${escapeHtml(st.id)}" ${checked ? 'checked' : ''} />
          <span>${ico('book')} ${escapeHtml(st.title)}</span>
        </label>`;
      })
      .join('');

    const cData = getComplexData();
    const complexSteps = cData.STEPS || [];
    const complexChecks = (cData.CONNECTIVES || [])
      .map((c) => {
        const match = parsedTargets.find((p) => p.baseId === c.id);
        const checked = Boolean(match);
        const selectedStep = (match && match.levelKey) || '';
        return `
        <div class="assign-art-item">
          <label class="assign-art-check">
            <input type="checkbox" name="assign-target" value="${escapeHtml(c.id)}" ${checked ? 'checked' : ''} />
            <span>${ico('puzzle')} ${escapeHtml(c.shortName)}</span>
          </label>
          <select class="assign-level-select" data-level-for="${escapeHtml(c.id)}" aria-label="${escapeHtml(c.shortName)} 指定步驟">
            <option value="" ${!selectedStep ? 'selected' : ''}>全部步驟</option>
            ${complexSteps.map((sp) => `<option value="${escapeHtml(sp.key)}" ${selectedStep === sp.key ? 'selected' : ''}>${escapeHtml(sp.shortLabel)}</option>`).join('')}
          </select>
        </div>`;
      })
      .join('');

    return `
      <div class="assign-panel" id="admin-assign-drawer">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <h3 style="margin:0;color:var(--sky-700);">
            ${ico('target')} 課後一鍵派功課：「${escapeHtml(targetStu.code)} · ${escapeHtml(formatStudentDisplay(targetStu))}」
          </h3>
          <button type="button" class="btn btn-outline btn-sm" id="btn-close-assign">✕ 關閉</button>
        </div>
        <p style="margin:6px 0 10px;font-size:0.86rem;color:var(--ink-700);">
          剔選目標音組、故事或複句連接詞（可選指定步驟）後，學生首頁會置頂顯示「馮Sir本週任務」；<strong>全部不勾選則開放全部練習</strong>。
        </p>
        <form id="admin-assign-form" class="form-stack">
          <div>
            <strong style="font-size:0.88rem;color:var(--sky-700);">發音音組（可指定層級）：</strong>
            <div class="assign-pills-grid">${artChecks}</div>
          </div>
          <div>
            <strong style="font-size:0.88rem;color:var(--sun-700);">分級故事：</strong>
            <div class="assign-pills-grid">${storyChecks}</div>
          </div>
          <div>
            <strong style="font-size:0.88rem;color:#7c3aed;">複句建築師（6 組核心連接詞，可指定步驟）：</strong>
            <div class="assign-pills-grid">${complexChecks}</div>
          </div>
          <label class="remember-device-row" style="margin:2px 0 4px;">
            <input type="checkbox" id="chk-assign-send-msg" checked />
            <span>儲存同時傳送「本週課後練習通知」到學生／家長一對一對話框</span>
          </label>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <label for="assign-weekly-target" style="font-weight:700;font-size:0.88rem;">本週次數目標：</label>
            <select id="assign-weekly-target" style="padding:6px 10px;border-radius:10px;border:1.5px solid var(--border-soft);">
              ${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${(targetStu.weeklyTarget || 3) === n ? 'selected' : ''}>每週 ${n} 次</option>`).join('')}
            </select>
            <button type="submit" class="btn btn-primary btn-sm">${ico('save')} 儲存並派發任務</button>
            <button type="button" class="btn btn-soft btn-sm" id="btn-copy-assign-notice">📋 複製家長通知</button>
            <button type="button" class="btn btn-soft btn-sm" id="btn-toggle-assign-qr">${ico('qr')} 顯示此生 QR</button>
            <button type="button" class="btn btn-outline btn-sm" id="btn-clear-assign">${ico('unlock')} 清空任務（開放全部）</button>
          </div>
        </form>
        <div id="assign-qr-slot">${renderDrawerQrCardHTML(targetStu)}</div>
      </div>
    `;
  }

  function renderStudentCheckDrawer() {
    if (!adminCheckTargetCode) return '';
    const targetStu = lookupStudentByCode(adminCheckTargetCode);
    if (!targetStu) return '';
    ensureStudentWeekFresh(targetStu);

    const done = targetStu.weeklySessions || 0;
    const target = targetStu.weeklyTarget || 3;
    const pct = Math.min(100, Math.round((done / target) * 100));
    const statusTag =
      done >= target
        ? `<span class="portal-tag tag-mint">${ico('check-circle')} 本週已達標 (${done}/${target})</span>`
        : done > 0
        ? `<span class="portal-tag tag-sky">${ico('calendar')} 練習進行中 (${done}/${target})</span>`
        : `<span class="portal-tag tag-rose">⚠️ 本週尚未開始 (0/${target})</span>`;

    const weekdays = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];
    const daysDone = targetStu.weeklyDays || [];
    const completedSet = new Set(targetStu.weeklyCompletedTargets || []);
    const assigned = (targetStu.assignedTargets || []).filter(Boolean);

    const artBreakdown = state.articulationGroups
      .map((g) => {
        const st = (targetStu.artStats && targetStu.artStats[g.id]) || { right: 0, tryAgain: 0 };
        const total = (st.right || 0) + (st.tryAgain || 0);
        if (total === 0) return '';
        const acc = Math.round(((st.right || 0) / total) * 100);
        return `<span class="portal-tag tag-sky">${escapeHtml(g.code)} ${escapeHtml(g.name)}：清晰 ${st.right || 0} · 再練 ${st.tryAgain || 0}（${acc}%）</span>`;
      })
      .filter(Boolean)
      .join('');

    const stuLogs = (state.practiceLogs || [])
      .filter((l) => normalizeCode(l.code) === targetStu.code)
      .slice(0, 6);

    return `
      <div class="check-drawer" id="admin-check-drawer">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <h3 style="margin:0;color:var(--sky-700);">
              ${ico('search')} 課前功課檢視：「${escapeHtml(targetStu.code)} · ${escapeHtml(formatStudentDisplay(targetStu))}」
            </h3>
            ${statusTag}
            <span style="font-size:0.8rem;color:var(--ink-500);">最後活躍：${escapeHtml(targetStu.lastActive || '尚未登入')}</span>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="btn-close-check">✕ 關閉</button>
        </div>

        <div class="progress-track" style="margin:12px 0 8px;">
          <div class="progress-fill" style="width:${pct}%;"></div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
          ${weekdays
            .map((d) => `<span class="portal-tag ${daysDone.includes(d) ? 'tag-mint' : 'tag-sky'}" style="${daysDone.includes(d) ? '' : 'opacity:0.48;'}">${daysDone.includes(d) ? '✓ ' : ''}${d.replace('星期', '週')}</span>`)
            .join('')}
        </div>

        <div class="check-stat-grid">
          <div class="check-stat-box">
            <strong style="font-size:0.84rem;color:var(--sky-700);display:block;margin-bottom:6px;">🎯 本週指定任務完成狀況</strong>
            ${
              assigned.length === 0
                ? '<span style="font-size:0.82rem;color:var(--ink-500);">目前為自由全部開放（未設指定目標）</span>'
                : `<div style="display:flex;flex-wrap:wrap;gap:6px;">${assigned
                    .map((raw) => {
                      const ok = completedSet.has(raw);
                      return `<span class="portal-tag ${ok ? 'tag-mint' : 'tag-sun'}">${ok ? '✓ 已完成：' : '待練：'}${escapeHtml(describeTarget(raw).label)}</span>`;
                    })
                    .join('')}</div>`
            }
          </div>

          <div class="check-stat-box">
            <strong style="font-size:0.84rem;color:var(--sky-700);display:block;margin-bottom:6px;">🗣️ 累計發音、故事與複句紀錄</strong>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${artBreakdown || '<span style="font-size:0.82rem;color:var(--ink-500);">暫未有發音評分紀錄</span>'}
              ${(() => {
                const cStats = (targetStu.artLevelProgress && targetStu.artLevelProgress._complexStats) || {};
                const conns = (getComplexData().CONNECTIVES || []);
                return conns
                  .map((c) => {
                    const st = cStats[c.id];
                    if (!st) return '';
                    const parts = [];
                    if (st.orthoTotal > 0) parts.push(`形近字 ${st.orthoCorrect || 0}/${st.orthoTotal}`);
                    if (st.judgeTotal > 0) parts.push(`邏輯 ${st.judgeCorrect || 0}/${st.judgeTotal}`);
                    if (st.sentencesSpoken > 0) parts.push(`造句 ${st.sentencesSpoken}次`);
                    if (parts.length === 0 && !st.writesDone && !st.stepsCompleted) return '';
                    return `<span class="portal-tag tag-sky">🧩 ${escapeHtml(c.shortName)}：${escapeHtml(parts.join(' · ') || '已練習')}</span>`;
                  })
                  .filter(Boolean)
                  .join('');
              })()}
              <span class="portal-tag tag-sun">📖 已講故事：${targetStu.narrativeDone || 0} 次</span>
              <span class="portal-tag tag-mint">⭐ 能量星：${targetStu.stars || 0}</span>
            </div>
          </div>
        </div>

        <div style="margin-bottom:12px;">
          <strong style="font-size:0.84rem;color:var(--ink-700);display:block;margin-bottom:6px;">📋 最近練習紀錄（最多顯示 6 筆）：</strong>
          ${
            stuLogs.length === 0
              ? '<p style="margin:0;font-size:0.82rem;color:var(--ink-500);">暫未有詳細打卡紀錄（學生完成發音或故事回合後會自動寫入）。</p>'
              : `<div style="display:flex;flex-direction:column;gap:4px;">${stuLogs
                  .map((l) => {
                    const desc = describeTarget(l.levelKey ? `${l.targetId}:${l.levelKey}` : l.targetId);
                    return `<div style="font-size:0.82rem;padding:6px 10px;border-radius:10px;background:#fff;border:1px solid var(--sky-100);display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
                      <span><strong>${escapeHtml(l.timestampHK || '')}</strong> · ${escapeHtml(desc.label)}</span>
                      <span style="color:var(--sky-700);font-weight:700;">${escapeHtml(l.scoreSummary || '')} (+${Number(l.starsEarned || 0)}⭐)</span>
                    </div>`;
                  })
                  .join('')}</div>`
          }
        </div>

        <div class="action-row">
          <button type="button" class="btn btn-primary btn-sm" data-open-assign="${escapeHtml(targetStu.code)}">${ico('target')} 修改本週任務</button>
          <button type="button" class="btn btn-mint btn-sm" id="btn-check-send-praise">👏 發送讚賞鼓勵</button>
          <button type="button" class="btn btn-sun btn-sm" id="btn-check-send-remind">🔔 發送溫馨提醒</button>
          <button type="button" class="btn btn-soft btn-sm" id="btn-check-copy-notice">📋 複製課後通知</button>
          <button type="button" class="btn btn-outline btn-sm" id="btn-toggle-check-qr">${ico('qr')} 顯示專屬 QR</button>
        </div>

        <div id="check-qr-slot">${renderDrawerQrCardHTML(targetStu)}</div>
      </div>
    `;
  }

  function renderAdmin() {
    const isCloud = window.FungCloud && window.FungCloud.isConnected();
    if (!adminUnlocked) {
      return `
        <section class="card" style="max-width:480px;margin:20px auto;">
          <div style="text-align:center;margin-bottom:14px;">
            <div style="width:110px;height:110px;margin:0 auto;border-radius:50%;overflow:hidden;border:2px solid var(--sky-200);">
              ${window.FungArt.getFungSirMedia('happy')}
            </div>
            <h1 style="margin:10px 0 4px;font-size:1.35rem;">${ico('settings')} 馮Sir 專用網頁後台</h1>
            <p style="margin:0;color:var(--ink-500);font-size:0.88rem;">
              ${
                isCloud
                  ? `${ico('cloud')} 已連接 Google Sheets 雲端驗證，請輸入於 Apps Script 設定的管理密碼。`
                  : `${ico('shield-lock')} 目前為離線試用模式（臨時密碼：<strong>fung2026</strong>）；連接 Google Sheets 後密碼將由伺服器端安全驗證。`
              }
            </p>
          </div>
          <form id="admin-login-form" class="form-stack">
            <div class="field">
              <label for="admin-pin-input">治療師管理密碼</label>
              <input id="admin-pin-input" type="password" placeholder="${isCloud ? '輸入 Google Apps Script 管理密碼' : '輸入 fung2026'}" required />
            </div>
            <button type="submit" class="btn btn-primary" id="btn-admin-submit">${ico('unlock')} 驗證並進入後台</button>
            ${
              !getCurrentStudent()
                ? `<button type="button" class="btn btn-outline btn-sm" data-nav="login">返回學生登入頁面</button>`
                : ''
            }
          </form>
        </section>
      `;
    }

    // Group messages into 1-to-1 WhatsApp conversation threads per student code
    const threadsMap = new Map();
    state.parentMessages.forEach((rawM) => {
      const c = normalizeCode(rawM.code);
      if (!c) return;
      const m = {
        ...rawM,
        code: c,
        sender: rawM.sender || (rawM.topic === '馮Sir回覆' ? 'therapist' : 'parent')
      };
      if (!threadsMap.has(c)) threadsMap.set(c, []);
      threadsMap.get(c).push(m);
    });
    const threads = Array.from(threadsMap.entries()).map(([code, msgs]) => {
      const sorted = [...msgs].sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
      const last = sorted[sorted.length - 1];
      const stuObj = lookupStudentByCode(code);
      const disp = stuObj ? `${formatStudentDisplay(stuObj)} (${code})` : (last.studentDisplay || `編號 ${code}`);
      const unread = sorted.some((m) => m.sender === 'parent' && m.status !== '已回覆' && m.status !== '已跟進');
      return { code, stuObj, disp, petId: stuObj ? stuObj.petId : 'shiba', messages: sorted, last, unread };
    });
    threads.sort((a, b) => String((b.last && b.last.date) || '').localeCompare(String((a.last && a.last.date) || '')));
    const unreadCount = threads.filter((t) => t.unread).length;
    const practiceLogs = state.practiceLogs || [];

    let subBody = '';

    if (adminSubTab === 'students') {
      const schoolPool = state.students.filter((s) => s.code !== '03489' && s.grade !== '試用' && !s.isTestAccount);
      const kpiDone = schoolPool.filter((s) => (s.weeklySessions || 0) >= (s.weeklyTarget || 3)).length;
      const kpiProgress = schoolPool.filter((s) => (s.weeklySessions || 0) > 0 && (s.weeklySessions || 0) < (s.weeklyTarget || 3)).length;
      const kpiTodo = schoolPool.filter((s) => (s.weeklySessions || 0) === 0).length;
      const kpiAssigned = schoolPool.filter((s) => (s.assignedTargets || []).length > 0).length;

      const filteredStudents = state.students.filter((s) => {
        const matchGrade = adminGradeFilter === 'ALL' || s.grade === adminGradeFilter;
        const done = s.weeklySessions || 0;
        const target = s.weeklyTarget || 3;
        let matchStatus = true;
        if (adminStatusFilter === 'DONE') matchStatus = done >= target;
        else if (adminStatusFilter === 'PROGRESS') matchStatus = done > 0 && done < target;
        else if (adminStatusFilter === 'TODO') matchStatus = done === 0;
        else if (adminStatusFilter === 'ASSIGNED') matchStatus = (s.assignedTargets || []).length > 0;

        const q = adminSearchCode.trim();
        const matchQuery = !q || s.code.includes(q) || formatStudentDisplay(s).includes(q);
        return matchGrade && matchStatus && matchQuery;
      });

      const statusFilters = [
        { key: 'ALL', label: '全部狀態' },
        { key: 'TODO', label: '⚠️ 本週未開始' },
        { key: 'PROGRESS', label: '🏃 練習進行中' },
        { key: 'DONE', label: '✅ 本週已達標' },
        { key: 'ASSIGNED', label: '🎯 已派指定任務' }
      ];

      subBody = `
        <div class="section-head">
          <div>
            <h2 style="margin:0;font-size:1.15rem;">${ico('target')} 本週功課總覽、派任務與進度檢查（${filteredStudents.length} / ${state.students.length} 人）</h2>
            <small style="color:var(--ink-500);">上堂後按「派任務」設定本週目標；下堂前按上方摘要卡或「查紀錄」即可 30 秒檢查完成情況！</small>
          </div>
          <div class="action-row">
            <button type="button" class="btn btn-soft btn-sm" id="btn-admin-refresh-students">${ico('refresh')} 刷新最新進度</button>
            <button type="button" class="btn btn-soft btn-sm" id="btn-export-csv">${ico('save')} 匯出 CSV 進度報告</button>
          </div>
        </div>

        <div class="admin-kpi-grid" aria-label="本週功課完成概況">
          <button type="button" class="admin-kpi-card admin-kpi-done ${adminStatusFilter === 'DONE' ? 'is-active' : ''}" data-admin-kpi="DONE">
            <div class="admin-kpi-num">${kpiDone} 人</div>
            <div class="admin-kpi-label">✅ 本週已達標</div>
          </button>
          <button type="button" class="admin-kpi-card admin-kpi-progress ${adminStatusFilter === 'PROGRESS' ? 'is-active' : ''}" data-admin-kpi="PROGRESS">
            <div class="admin-kpi-num">${kpiProgress} 人</div>
            <div class="admin-kpi-label">🏃 練習進行中</div>
          </button>
          <button type="button" class="admin-kpi-card admin-kpi-todo ${adminStatusFilter === 'TODO' ? 'is-active' : ''}" data-admin-kpi="TODO">
            <div class="admin-kpi-num">${kpiTodo} 人</div>
            <div class="admin-kpi-label">⚠️ 本週尚未開始</div>
          </button>
          <button type="button" class="admin-kpi-card admin-kpi-assigned ${adminStatusFilter === 'ASSIGNED' ? 'is-active' : ''}" data-admin-kpi="ASSIGNED">
            <div class="admin-kpi-num">${kpiAssigned} 人</div>
            <div class="admin-kpi-label">🎯 已派指定任務</div>
          </button>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px;align-items:center;">
          <input id="admin-stu-search" type="search" value="${escapeHtml(adminSearchCode)}" placeholder="搜尋 5 位學生編號（如 26001 或 03489）或動物名稱" style="flex:1;min-width:210px;padding:9px 13px;border-radius:12px;border:1.5px solid var(--border-soft);" />
          ${['ALL', '試用', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6']
            .map(
              (gr) => `<button type="button" class="btn btn-sm ${adminGradeFilter === gr ? 'btn-primary' : 'btn-outline'}" data-admin-grade="${gr}">${gr === 'ALL' ? '全部年級' : gr}</button>`
            )
            .join('')}
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;align-items:center;">
          <span style="font-size:0.8rem;font-weight:800;color:var(--ink-500);">功課狀態篩選：</span>
          ${statusFilters
            .map(
              (sf) => `<button type="button" class="btn btn-sm ${adminStatusFilter === sf.key ? 'btn-primary' : 'btn-outline'}" data-admin-status="${sf.key}">${sf.label}</button>`
            )
            .join('')}
        </div>

        ${renderStudentCheckDrawer()}
        ${renderAssignMissionPanel()}

        <div class="data-table-wrap" style="margin-bottom:20px;max-height:520px;overflow:auto;">
          <table class="data-table">
            <thead>
              <tr>
                <th>編號</th>
                <th>顯示名稱</th>
                <th>本週指定任務</th>
                <th>本週功課進度</th>
                <th>最後活躍</th>
                <th>總計 / ⭐</th>
                <th>課前後操作</th>
              </tr>
            </thead>
            <tbody>
              ${
                filteredStudents.length === 0
                  ? '<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--ink-500);">未有符合篩選條件的學生紀錄。</td></tr>'
                  : filteredStudents
                      .map((s) => {
                        const pet = getPetMeta(s.petId);
                        const completedTargetSet = new Set(s.weeklyCompletedTargets || []);
                        const missionBadge =
                          (s.assignedTargets || []).length > 0
                            ? `<div style="display:flex;flex-wrap:wrap;gap:4px;">${s.assignedTargets
                                .map((t) => {
                                  const isDone = completedTargetSet.has(t);
                                  return `<span class="portal-tag ${isDone ? 'tag-mint' : 'tag-sun'}" style="font-size:0.74rem;">${isDone ? '✓ ' : ''}${escapeHtml(describeTarget(t).label)}</span>`;
                                })
                                .join('')}</div>`
                            : `<span style="color:var(--ink-500);font-size:0.82rem;">自由全部開放</span>`;
                        const done = s.weeklySessions || 0;
                        const target = s.weeklyTarget || 3;
                        const progTag =
                          done >= target
                            ? `<span class="portal-tag tag-mint">✅ ${done}/${target} 已達標</span>`
                            : done > 0
                            ? `<span class="portal-tag tag-sky">🏃 ${done}/${target}</span>`
                            : `<span class="portal-tag tag-rose">⚠️ 0/${target} 未開始</span>`;
                        const daysStr =
                          (s.weeklyDays || []).length > 0
                            ? `<div style="font-size:0.72rem;color:var(--ink-500);margin-top:3px;">${escapeHtml(s.weeklyDays.map((d) => d.replace('星期', '週')).join('、'))}</div>`
                            : '';
                        return `
                          <tr>
                            <td>
                              <strong>${escapeHtml(s.code)}</strong>
                              ${s.code === '03489' || s.grade === '試用' ? '<span class="portal-tag tag-sky" style="margin-left:4px;font-size:0.7rem;">試用編號</span>' : ''}
                            </td>
                            <td>${escapeHtml(formatStudentDisplay(s))}（${escapeHtml(pet.name)}）</td>
                            <td>${missionBadge}</td>
                            <td>${progTag}${daysStr}</td>
                            <td><span style="font-size:0.8rem;color:var(--ink-600);">${escapeHtml(s.lastActive || '尚未登入')}</span></td>
                            <td>${s.totalSessions} 次 · ${ico('star')}${s.stars}</td>
                            <td>
                              <div style="display:flex;flex-wrap:wrap;gap:5px;">
                                <button type="button" class="btn btn-outline btn-sm" data-open-check="${escapeHtml(s.code)}">${ico('search')} 查紀錄</button>
                                <button type="button" class="btn btn-soft btn-sm" data-open-assign="${escapeHtml(s.code)}">${ico('target')} 派任務</button>
                              </div>
                            </td>
                          </tr>
                        `;
                      })
                      .join('')
              }
            </tbody>
          </table>
        </div>
      `;
    } else if (adminSubTab === 'logs') {
      const q = adminLogSearch.trim();
      const filteredLogs = practiceLogs.filter((l) => {
        if (!q) return true;
        const c = normalizeCode(l.code);
        const sObj = lookupStudentByCode(c);
        const disp = sObj ? formatStudentDisplay(sObj) : '';
        const desc = describeTarget(l.levelKey ? `${l.targetId}:${l.levelKey}` : l.targetId).label;
        return c.includes(q) || disp.includes(q) || desc.includes(q) || String(l.scoreSummary || '').includes(q);
      });

      subBody = `
        <div class="section-head">
          <div>
            <h2 style="margin:0;font-size:1.15rem;">${ico('calendar')} 學生最新練習打卡流水帳（${filteredLogs.length} 筆）</h2>
            <small style="color:var(--ink-500);">即時顯示每位學生剛完成的發音回合或故事任務紀錄，方便馮Sir課前快速瀏覽！</small>
          </div>
          <button type="button" class="btn btn-soft btn-sm" id="btn-admin-refresh-logs">${ico('refresh')} 刷新雲端紀錄</button>
        </div>

        <div style="margin-bottom:14px;">
          <input id="admin-log-search" type="search" value="${escapeHtml(adminLogSearch)}" placeholder="搜尋學生編號（如 26111）、音組（如 /g-/）或故事名稱" style="width:100%;max-width:440px;padding:9px 13px;border-radius:12px;border:1.5px solid var(--border-soft);" />
        </div>

        <div class="data-table-wrap" style="margin-bottom:20px;max-height:520px;overflow:auto;">
          <table class="data-table">
            <thead>
              <tr>
                <th>完成時間 (HK)</th>
                <th>學生編號與代號</th>
                <th>訓練目標與項目</th>
                <th>練習表現摘要</th>
                <th>能量星</th>
                <th>檢視</th>
              </tr>
            </thead>
            <tbody>
              ${
                filteredLogs.length === 0
                  ? '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--ink-500);">暫未有練習紀錄，學生完成發音回合或故事後將自動顯示於此。</td></tr>'
                  : filteredLogs
                      .slice(0, 80)
                      .map((l) => {
                        const c = normalizeCode(l.code);
                        const sObj = lookupStudentByCode(c);
                        const stuTitle = sObj ? `${c} · ${formatStudentDisplay(sObj)}` : `${c}（${escapeHtml(l.grade || '')}）`;
                        const targetObj = describeTarget(l.levelKey ? `${l.targetId}:${l.levelKey}` : l.targetId);
                        return `
                          <tr>
                            <td><span style="font-size:0.82rem;">${escapeHtml(l.timestampHK || '')}</span></td>
                            <td><strong>${escapeHtml(stuTitle)}</strong></td>
                            <td>${escapeHtml(targetObj.label)}</td>
                            <td><span class="portal-tag tag-sky">${escapeHtml(l.scoreSummary || '已完成')}</span></td>
                            <td>+${Number(l.starsEarned || 0)} ${ico('star')}</td>
                            <td>
                              ${sObj ? `<button type="button" class="btn btn-soft btn-sm" data-open-check="${escapeHtml(c)}">${ico('search')} 查此生</button>` : '—'}
                            </td>
                          </tr>
                        `;
                      })
                      .join('')
              }
            </tbody>
          </table>
        </div>
      `;
    } else if (adminSubTab === 'qr') {
      const baseUrl =
        (window.FUNG_CONFIG && window.FUNG_CONFIG.siteBaseUrl) || window.location.href.split('?')[0];
      const studentPassPool = state.students.filter(
        (s) => !s.isTestAccount && s.code !== '03489' && s.grade !== '試用'
      );
      const count = studentPassPool.filter((s) => qrGradeFilter === 'ALL' || s.grade === qrGradeFilter).length;
      subBody = `
        <div class="no-print">
          <div class="section-head">
            <div>
              <h2 style="margin:0;font-size:1.15rem;">${ico('qr')} 學生專屬 QR Code 通行證列印（目前篩選：${count} 張）</h2>
              <p style="margin:4px 0 0;color:var(--ink-500);font-size:0.88rem;">
                每張通行證僅列印 5 位學生編號、年級及空白姓名欄，家長掃描後即可自動帶入該生編號！
              </p>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btn-print-qr">${ico('qr')} 列印 / 另存為 A4 PDF</button>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;align-items:center;">
            <strong style="font-size:0.88rem;color:var(--sky-700);">篩選年級列印：</strong>
            ${['ALL', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6']
              .map(
                (gr) => `<button type="button" class="btn btn-sm ${qrGradeFilter === gr ? 'btn-primary' : 'btn-outline'}" data-qr-grade="${gr}">${gr === 'ALL' ? `全部 ${studentPassPool.length} 張` : gr}</button>`
              )
              .join('')}
          </div>
        </div>
        ${window.FungQR ? window.FungQR.renderQrCardsGrid(state.students, state.pets, qrGradeFilter, baseUrl) : '<p>QR 模組尚未載入</p>'}
      `;
    } else if (adminSubTab === 'messages') {
      if (!adminActiveChatCode && threads.length > 0) {
        adminActiveChatCode = threads[0].code;
      }
      const activeThread = threads.find((t) => t.code === adminActiveChatCode);
      const activeStu = activeThread ? activeThread.stuObj : lookupStudentByCode(adminActiveChatCode);
      const activeDisplay = activeThread
        ? activeThread.disp
        : activeStu
        ? `${formatStudentDisplay(activeStu)} (${activeStu.code})`
        : adminActiveChatCode
        ? `編號 ${adminActiveChatCode}`
        : '';
      const activeMsgs = activeThread ? activeThread.messages : [];
      const activePetId = activeThread ? activeThread.petId : activeStu ? activeStu.petId : 'shiba';

      const studentPickerOpts = [...state.students]
        .sort((a, b) => (a.code === '03489' ? -1 : b.code === '03489' ? 1 : a.code.localeCompare(b.code)))
        .map(
          (s) =>
            `<option value="${escapeHtml(s.code)}" ${String(adminActiveChatCode) === String(s.code) ? 'selected' : ''}>${escapeHtml(s.code)} · ${escapeHtml(formatStudentDisplay(s))}</option>`
        )
        .join('');

      subBody = `
        <div class="section-head">
          <div>
            <h2 style="margin:0;font-size:1.15rem;">${ico('chat')} 家長私密對話信箱（${threads.length} 個對話 · WhatsApp 式雙向即時回覆）</h2>
            <small style="color:var(--ink-500);">點選左方學生對話即可閱讀查詢並直接回覆，家長會在自己裝置的「聯絡馮Sir」頁看見你的訊息。</small>
          </div>
          <button type="button" class="btn btn-soft btn-sm" id="btn-admin-refresh-chat">${ico('refresh')} 同步最新對話</button>
        </div>

        <div class="wa-admin-grid">
          <div class="wa-admin-list">
            <label style="font-size:0.78rem;font-weight:800;color:var(--sky-700);">主動選擇編號開啟對話：</label>
            <select id="admin-new-chat-code" style="padding:7px 10px;border-radius:10px;border:1.5px solid var(--sky-200);font-size:0.84rem;background:#fff;">
              <option value="">— 選擇學生編號 —</option>
              ${studentPickerOpts}
            </select>

            ${
              threads.length === 0
                ? '<p style="color:var(--ink-500);font-size:0.86rem;margin:8px 0;">暫未有家長查詢紀錄，可於上方下拉選單先向家長發訊。</p>'
                : threads
                    .map(
                      (t) => `
                    <button type="button" class="wa-thread-btn ${String(t.code) === String(adminActiveChatCode) ? 'is-active' : ''}" data-chat-code="${escapeHtml(t.code)}">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                        <strong style="font-size:0.86rem;color:var(--ink-900);">${escapeHtml(t.disp)}</strong>
                        ${t.unread ? '<span class="portal-tag tag-sun" style="font-size:0.68rem;">未回覆</span>' : ''}
                      </div>
                      <small style="color:var(--ink-500);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                        ${t.last && t.last.sender === 'therapist' ? '馮Sir：' : '家長：'}${escapeHtml((t.last && t.last.message) || '')}
                      </small>
                      <small style="color:#94a3b8;font-size:0.7rem;">${escapeHtml((t.last && t.last.date) || '')}</small>
                    </button>
                  `
                    )
                    .join('')
            }
          </div>

          <div class="wa-chat-shell">
            ${
              !adminActiveChatCode
                ? '<div style="padding:36px;text-align:center;color:var(--ink-500);">請從左方選擇一個學生對話或編號以查看與回覆訊息。</div>'
                : `
                <div class="wa-chat-header">
                  <div class="wa-chat-peer">
                    <div class="wa-peer-avatar">${window.FungArt.getPetAvatarSVG(activePetId)}</div>
                    <div style="min-width:0;">
                      <strong style="display:block;font-size:0.98rem;">${escapeHtml(activeDisplay)}</strong>
                      <small style="opacity:0.88;font-size:0.76rem;">一對一私密對話 · 共 ${activeMsgs.length} 則訊息</small>
                    </div>
                  </div>
                  <span class="portal-tag ${isCloud ? 'tag-mint' : 'tag-sun'}">
                    ${isCloud ? '雲端即時雙向同步' : '本機預覽對話'}
                  </span>
                </div>

                <div class="wa-chat-body" id="wa-chat-scroll">
                  ${
                    activeMsgs.length === 0
                      ? '<div style="text-align:center;color:#64748b;font-size:0.86rem;margin:auto 0;">暫時未有對話訊息，馮Sir可直接在下方輸入訊息傳送給家長。</div>'
                      : activeMsgs
                          .map((m) => {
                            const isMe = m.sender === 'therapist';
                            return `
                            <div class="wa-msg-row ${isMe ? 'is-me' : 'is-them'}">
                              <div class="wa-bubble ${isMe ? 'wa-bubble-admin-me' : 'wa-bubble-them'}">
                                <span class="wa-bubble-sender">${isMe ? '馮Sir（言語治療師）' : escapeHtml(m.studentDisplay || `編號 ${m.code}`)}</span>
                                <p class="wa-bubble-text">${escapeHtml(m.message)}</p>
                                <div class="wa-bubble-meta">
                                  <span>${escapeHtml(m.date || '')}</span>
                                  ${!isMe && m.status ? `<span>· ${escapeHtml(m.status)}</span>` : ''}
                                </div>
                              </div>
                            </div>
                          `;
                          })
                          .join('')
                  }
                </div>

                <form id="admin-reply-form" class="wa-composer-form">
                  <textarea id="admin-reply-text" class="wa-composer-input" rows="1" placeholder="輸入回覆給「${escapeHtml(activeDisplay)}」的家長..." required></textarea>
                  <button type="submit" class="wa-send-btn" aria-label="傳送回覆給家長">${ico('send')}</button>
                </form>
              `
            }
          </div>
        </div>
      `;
    } else if (adminSubTab === 'content') {
      subBody = `
        <div class="grid-2">
          <div class="card" style="padding:18px;">
            <h3 style="margin:0 0 10px;">${ico('plus')} 新增發音詞卡（可自訂圖片及音檔網址）</h3>
            <form id="admin-add-word-form" class="form-stack">
              <div class="grid-2">
                <div class="field">
                  <label>選擇目標音組</label>
                  <select id="aw-group">
                    ${state.articulationGroups.map((g) => `<option value="${g.id}">${escapeHtml(g.code)} ${escapeHtml(g.name)}</option>`).join('')}
                  </select>
                </div>
                <div class="field">
                  <label>放入層級</label>
                  <select id="aw-level">
                    <option value="word-head">L3 雙字詞（詞首）</option>
                    <option value="word-tail">L4 雙字詞（詞尾）</option>
                    <option value="char">L2 單字</option>
                    <option value="sentence">L5 句子</option>
                  </select>
                </div>
              </div>
              <div class="grid-2">
                <div class="field"><label>詞語／句子</label><input id="aw-word" placeholder="例：巴士站" required /></div>
                <div class="field"><label>目標字位置 (0起算)</label><input id="aw-indices" value="0" required /></div>
              </div>
              <div class="grid-2">
                <div class="field"><label>粵拼</label><input id="aw-jp" placeholder="例：baa1 si2" required /></div>
                <div class="field"><label>辨音干擾詞</label><input id="aw-foil" placeholder="例：巴子" /></div>
              </div>
              <div class="grid-2">
                <div class="field"><label>代表圖示 Emoji</label><input id="aw-emoji" value="🚌" required /></div>
                <div class="field"><label>生活例句</label><input id="aw-sent" placeholder="例：我們在車站排隊候車。" /></div>
              </div>
              <div class="grid-2">
                <div class="field"><label>自訂圖片 URL（選填）</label><input id="aw-img-url" placeholder="https://... 或 ./assets/images/..." /></div>
                <div class="field"><label>自訂真人錄音 URL（選填）</label><input id="aw-aud-url" placeholder="https://... 或 ./assets/audio/..." /></div>
              </div>
              <button type="submit" class="btn btn-primary btn-sm">${ico('plus')} 加入詞庫</button>
            </form>
          </div>

          <div class="card" style="padding:18px;">
            <h3 style="margin:0 0 10px;">${ico('badge-talk')} 更新「馮Sir的話」及發佈家長資源</h3>
            <form id="admin-quote-form" class="form-stack" style="margin-bottom:18px;">
              <div class="field">
                <label>首頁「馮Sir的話」公告（可按 Enter 分行，版面將自動對齊）</label>
                <textarea id="aq-text" rows="5" required>${escapeHtml(state.settings.fungSirMessage)}</textarea>
              </div>
              <button type="submit" class="btn btn-sun btn-sm">${ico('save')} 儲存首頁公告</button>
            </form>

            <form id="admin-add-res-form" class="form-stack">
              <div class="field"><label>新增資源標題</label><input id="ar-title" placeholder="例：廣東話發音小遊戲合集" required /></div>
              <div class="field"><label>網址 URL</label><input id="ar-url" type="url" placeholder="https://..." required /></div>
              <div class="field"><label>簡介</label><input id="ar-desc" placeholder="適合初小家長伴讀使用" required /></div>
              <button type="submit" class="btn btn-soft btn-sm">${ico('sparkles')} 發佈新資源</button>
            </form>
          </div>
        </div>
      `;
    } else {
      const currentEndpoint = window.FungCloud ? window.FungCloud.getEndpoint() : '';
      subBody = `
        <div class="card card-sky" style="padding:18px;margin-bottom:16px;">
          <h2 style="margin:0 0 8px;font-size:1.15rem;">${ico('cloud')} Google Sheets 雲端即時同步設定</h2>
          <p style="margin:0 0 12px;color:var(--ink-700);font-size:0.9rem;">
            狀態：<strong>${isCloud ? '已連接 Google Apps Script' : '未連線（目前使用本機瀏覽器紀錄）'}</strong>。
            請按照 <code>GOOGLE_SHEETS_SETUP.md</code> 貼入 Web App 網址，即可同步全校學生進度。
          </p>
          <form id="admin-cloud-url-form" class="form-stack">
            <div class="field">
              <label for="cloud-url-input">Google Apps Script Web App 網址</label>
              <small style="color:var(--ink-500);overflow-wrap:anywhere;">格式：<code>https://script.google.com/macros/s/.../exec</code></small>
              <input id="cloud-url-input" type="url" value="${escapeHtml(currentEndpoint)}" placeholder="https://script.google.com/macros/s/xxxx/exec" />
            </div>
            <div class="action-row">
              <button type="submit" class="btn btn-primary btn-sm">${ico('save')} 儲存網址並測試連線同步</button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-clear-cloud-url">斷開雲端測試</button>
            </div>
          </form>
        </div>

        <h3 style="margin:0 0 8px;">${ico('save')} 離線備份與重設</h3>
        <div class="action-row">
          <button type="button" class="btn btn-soft btn-sm" id="btn-export-json">${ico('save')} 匯出全部資料 (JSON)</button>
          <button type="button" class="btn btn-danger btn-sm" id="btn-reset-demo">${ico('refresh')} 重設為初始預設資料</button>
        </div>
      `;
    }

    return `
      <section class="card">
        <div class="section-head no-print">
          <div>
            <h1 class="section-title">${ico('settings')} 馮Sir 校本言語治療管理後台</h1>
            <p class="section-sub">課後 10 秒派功課 · 課前 30 秒檢視進度 · 列印 QR 通行證 · 家長雙向對話</p>
          </div>
          <div class="action-row">
            ${getCurrentStudent() ? `<button type="button" class="btn btn-soft btn-sm" data-nav="home">${ico('home')} 返回首頁</button>` : `<button type="button" class="btn btn-soft btn-sm" data-nav="login">${ico('backpack')} 前往學生登入頁</button>`}
            <button type="button" class="btn btn-outline btn-sm" id="btn-admin-lock">${ico('lock')} 登出後台</button>
          </div>
        </div>

        <div class="admin-tabs no-print">
          <button type="button" class="btn btn-sm ${adminSubTab === 'students' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="students">${ico('target')} 學生進度與派任務 (${state.students.length})</button>
          <button type="button" class="btn btn-sm ${adminSubTab === 'logs' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="logs">${ico('calendar')} 練習紀錄 (${practiceLogs.length})</button>
          <button type="button" class="btn btn-sm ${adminSubTab === 'qr' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="qr">${ico('qr')} 列印 QR 通行證</button>
          <button type="button" class="btn btn-sm ${adminSubTab === 'messages' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="messages">${ico('chat')} 家長私密對話 ${unreadCount > 0 ? `(${unreadCount} 待回覆)` : ''}</button>
          <button type="button" class="btn btn-sm ${adminSubTab === 'content' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="content">${ico('puzzle')} 題庫與公告</button>
          <button type="button" class="btn btn-sm ${adminSubTab === 'sync' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="sync">${ico('cloud')} 雲端同步與備份</button>
        </div>

        ${subBody}
      </section>
    `;
  }

  // ---------- Weekly Modal & Interactive MTR Station Modal ----------
  function openWeeklyModal() {
    const stu = getCurrentStudent();
    if (!stu) return;
    ensureStudentWeekFresh(stu);
    const modal = document.getElementById('weekly-modal');
    const body = document.getElementById('weekly-modal-body');
    const done = stu.weeklySessions || 0;
    const target = stu.weeklyTarget || 3;
    const pct = Math.min(100, Math.round((done / target) * 100));
    const weekdays = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];
    const daysDone = stu.weeklyDays || [];
    const mission = getMissionState(stu);

    body.innerHTML = `
      <p style="margin:0 0 10px;color:var(--ink-700);">
        <strong>${escapeHtml(formatStudentDisplay(stu))}</strong> 本週（${escapeHtml(stu.weeklyWeekKey)}）已完成 <strong>${done} / ${target} 次</strong>家居語言練習！
      </p>
      <div class="progress-track" style="margin-bottom:14px;">
        <div class="progress-fill" style="width:${pct}%;"></div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;">
        ${weekdays
          .map(
            (d) => `
            <span class="portal-tag ${daysDone.includes(d) ? 'tag-mint' : 'tag-sky'}" style="${daysDone.includes(d) ? '' : 'opacity:0.55;'}">
              ${daysDone.includes(d) ? ico('check-circle') : ''} ${d}
            </span>
          `
          )
          .join('')}
      </div>
      <div class="privacy-callout" style="margin-bottom:14px;">
        ${ico('badge-talk')} <strong>馮Sir鼓勵：</strong>${done >= target ? '表現非常出色！本週目標已經達標，快去獎勵你的魔法寵物吧！' : `距離本週目標尚欠 ${target - done} 次，每天只需 5 分鐘，一起加油！（逢星期一自動重新計算新週次）`}
      </div>
      <div class="action-row">
        ${mission.needsArticulation ? `<button type="button" class="btn btn-primary btn-sm" id="wm-go-art">${ico('speech')} 前往練習發音</button>` : ''}
        ${mission.needsNarrative ? `<button type="button" class="btn btn-sun btn-sm" id="wm-go-nar">${ico('book')} 前往講故事</button>` : ''}
      </div>
    `;
    const btnArt = document.getElementById('wm-go-art');
    if (btnArt) {
      btnArt.onclick = () => {
        modal.hidden = true;
        navigate('articulation');
      };
    }
    const btnNar = document.getElementById('wm-go-nar');
    if (btnNar) {
      btnNar.onclick = () => {
        modal.hidden = true;
        navigate('narrative');
      };
    }
    if (window.FungIcons) window.FungIcons.hydrate(modal);
    modal.hidden = false;
  }

  function openStationModal(lmId) {
    const stu = getCurrentStudent();
    if (!stu) return;
    const lm = state.landmarks.find((l) => l.id === lmId);
    if (!lm) return;
    const modal = document.getElementById('station-modal');
    const titleEl = document.getElementById('station-modal-title');
    const body = document.getElementById('station-modal-body');
    if (!modal || !body) return;

    const unlocked = stu.unlockedLandmarks.includes(lm.id);
    const isCurrent = stu.equippedBg === lm.id;
    const canUnlock = !unlocked && stu.stars >= lm.cost;
    const needed = Math.max(0, lm.cost - stu.stars);
    const pct = lm.cost > 0 ? Math.min(100, Math.round((stu.stars / lm.cost) * 100)) : 100;

    if (titleEl) {
      titleEl.innerHTML = `${ico('train')} ${escapeHtml(lm.stationName || lm.name)} · ${escapeHtml(lm.name)}`;
    }

    let actionHTML = '';
    if (isCurrent) {
      actionHTML = `
        <div class="privacy-callout" style="margin-bottom:12px;background:#ecfdf5;border-color:#a7f3d0;color:#047857;">
          ${ico('pin')} 你的寵物目前正停留於「${escapeHtml(lm.stationName || lm.name)}」！
        </div>
        <div class="action-row">
          <button type="button" class="btn btn-primary btn-sm" id="sm-go-pet">${ico('paw')} 餵食及幫寵物換裝</button>
          <button type="button" class="btn btn-soft btn-sm" id="sm-go-art">${ico('speech')} 繼續賺能量星</button>
        </div>
      `;
    } else if (unlocked) {
      actionHTML = `
        <div class="action-row">
          <button type="button" class="btn btn-primary" id="sm-travel">${ico('train')} 帶寵物乘搭港鐵前往此站</button>
        </div>
      `;
    } else if (canUnlock) {
      actionHTML = `
        <div class="privacy-callout" style="margin-bottom:12px;background:#fefce8;border-color:#fde047;color:#854d0e;">
          ${ico('sparkles')} 你的語言能量星已足夠（持有 ${stu.stars} / 需要 ${lm.cost}）！立即施法開啟下一站冒險！
        </div>
        <button type="button" class="btn btn-sun" id="sm-unlock" style="width:100%;">
          ${ico('unlock')} 以 ${lm.cost} ${ico('star')} 施法解鎖「${escapeHtml(lm.stationName || lm.name)}」！
        </button>
      `;
    } else {
      actionHTML = `
        <div style="background:var(--bg-wash-sky);border:1.5px solid var(--sky-200);border-radius:16px;padding:12px 14px;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.86rem;font-weight:800;margin-bottom:6px;color:var(--sky-700);">
            <span>${ico('star')} 能量星解鎖進度（尚欠 ${needed} 顆）</span>
            <span>${stu.stars} / ${lm.cost}</span>
          </div>
          <div class="progress-track" style="height:12px;margin-bottom:8px;">
            <div class="progress-fill" style="width:${pct}%;"></div>
          </div>
          <p style="margin:0;font-size:0.86rem;color:var(--ink-700);">
            還差 <strong>${needed} 顆語言能量星</strong> 就能開啟「${escapeHtml(lm.stationName || lm.name)}」探索香港不同地方！完成以下練習即可賺取能量星：
          </p>
        </div>
        <div class="action-row">
          <button type="button" class="btn btn-primary btn-sm" id="sm-go-art">${ico('speech')} 前往發音魔法屋 (+3⭐)</button>
          <button type="button" class="btn btn-sun btn-sm" id="sm-go-nar">${ico('book')} 前往故事小導演 (+5⭐)</button>
        </div>
      `;
    }

    body.innerHTML = `
      <div class="station-modal-art">
        ${window.FungArt.getLandmarkThumbMedia(lm.id)}
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
        <span class="portal-tag tag-sky" style="border-color:${lm.lineColor || '#0284C7'};">
          ${ico('train')} ${escapeHtml(lm.mtrLine || '魔法探索線')} · 第 ${lm.stationNo || 1} 站
        </span>
        <span class="portal-tag ${unlocked ? 'tag-mint' : 'tag-sun'}">
          ${unlocked ? `${ico('check-circle')} 已開通此站` : `${ico('lock')} 需要 ${lm.cost} 顆能量星`}
        </span>
      </div>
      <p style="margin:0 0 6px;color:var(--ink-900);font-weight:700;">${escapeHtml(lm.desc)}</p>
      <p style="margin:0 0 14px;font-size:0.88rem;color:var(--ink-500);">${escapeHtml(lm.questHint || '')}</p>
      ${actionHTML}
    `;

    const bind = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.onclick = fn;
    };
    bind('sm-go-pet', () => { modal.hidden = true; navigate('pet'); });
    bind('sm-go-art', () => { modal.hidden = true; navigate('articulation'); });
    bind('sm-go-nar', () => { modal.hidden = true; navigate('narrative'); });
    bind('sm-travel', () => {
      stu.equippedBg = lm.id;
      saveState();
      syncCurrentStudentToCloud();
      modal.hidden = true;
      render();
      if (window.FungSFX) window.FungSFX.success();
      showToast(`已乘搭港鐵帶領寵物到達「${lm.stationName || lm.name}」！`, true);
    });
    bind('sm-unlock', () => {
      if (stu.stars < lm.cost) return;
      stu.stars -= lm.cost;
      if (!stu.unlockedLandmarks.includes(lm.id)) stu.unlockedLandmarks.push(lm.id);
      stu.equippedBg = lm.id;
      saveState();
      syncCurrentStudentToCloud();
      modal.hidden = true;
      render();
      if (window.FungSFX) {
        window.FungSFX.celebrate();
        window.FungSFX.burstConfetti(document.querySelector('.star-pill'), 28);
      }
      showToast(`恭喜成功開啟「${lm.stationName || lm.name}」！`, true);
    });

    if (window.FungIcons) window.FungIcons.hydrate(modal);
    modal.hidden = false;
  }

  function openParentQuickModal() {
    const stu = getCurrentStudent();
    if (!stu) return;
    const modal = document.getElementById('parent-quick-modal');
    const body = document.getElementById('parent-quick-modal-body');
    if (!modal || !body) return;

    const latestT = getLatestTherapistMessageForStudent(stu);
    const hasUnread = hasUnreadTherapistMessage(stu);
    const previewCopy = latestT
      ? `最新訊息：${String(latestT.message || '').slice(0, 46)}${String(latestT.message || '').length > 46 ? '…' : ''}`
      : 'WhatsApp 式一對一私密對話，直達馮Sir後台';
    const isLargeFont = document.body.classList.contains('large-font');
    const isSfxMuted = Boolean(window.FungSFX && window.FungSFX.isMuted());

    body.innerHTML = `
      <div class="parent-quick-grid">
        <button type="button" class="parent-quick-card" id="pq-go-contact">
          <span class="parent-quick-ico">${ico('chat')}</span>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong style="font-size:0.98rem;color:var(--ink-900);">私密聯絡馮Sir</strong>
              ${hasUnread ? '<span class="portal-tag tag-rose">新回覆</span>' : ''}
            </div>
            <div style="font-size:0.82rem;color:var(--ink-500);margin-top:2px;">${escapeHtml(previewCopy)}</div>
          </div>
          <span>${ico('arrow-right')}</span>
        </button>

        <button type="button" class="parent-quick-card" id="pq-go-parents">
          <span class="parent-quick-ico" style="background:#fef3c7;color:#d97706;">${ico('library')}</span>
          <div style="flex:1;min-width:0;">
            <strong style="font-size:0.98rem;color:var(--ink-900);">言語治療小百科（家長錦囊）</strong>
            <div style="font-size:0.82rem;color:var(--ink-500);margin-top:2px;">家居引導技巧、故事共讀心法與資源連結</div>
          </div>
          <span>${ico('arrow-right')}</span>
        </button>

        <button type="button" class="parent-quick-card" id="pq-go-admin">
          <span class="parent-quick-ico" style="background:#f3f4f6;color:#475569;">${ico('settings')}</span>
          <div style="flex:1;min-width:0;">
            <strong style="font-size:0.98rem;color:var(--ink-900);">馮Sir 治療師後台管理</strong>
            <div style="font-size:0.82rem;color:var(--ink-500);margin-top:2px;">治療師專用課前檢視與派功課入口</div>
          </div>
          <span>${ico('arrow-right')}</span>
        </button>
      </div>

      <div class="action-row" style="justify-content:space-between;padding-top:8px;border-top:1px solid var(--border-soft);">
        <div class="action-row">
          <button type="button" class="btn btn-soft btn-sm" id="pq-toggle-font">
            A+ 護眼大字體：${isLargeFont ? '開啟' : '關閉'}
          </button>
          <button type="button" class="btn btn-soft btn-sm" id="pq-toggle-sfx">
            ${ico(isSfxMuted ? 'sound-off' : 'sound-on')} 音效：${isSfxMuted ? '靜音' : '開啟'}
          </button>
        </div>
        <button type="button" class="btn btn-outline btn-sm" id="pq-logout">${ico('logout')} 登出</button>
      </div>
    `;

    const bind = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.onclick = fn;
    };
    bind('pq-go-contact', () => { modal.hidden = true; navigate('contact'); });
    bind('pq-go-parents', () => { modal.hidden = true; navigate('parents'); });
    bind('pq-go-admin', () => { modal.hidden = true; navigate('admin'); });
    bind('pq-logout', () => { modal.hidden = true; logoutToGate(); });
    bind('pq-toggle-font', () => {
      const btn = document.getElementById('btn-font-toggle');
      if (btn) btn.click();
      openParentQuickModal();
    });
    bind('pq-toggle-sfx', () => {
      const btn = document.getElementById('btn-sfx-toggle');
      if (btn) btn.click();
      openParentQuickModal();
    });

    if (window.FungIcons) window.FungIcons.hydrate(modal);
    modal.hidden = false;
  }

  function openCelebrationModal({ title, subtitle, starsEarned = 0, badgeText = '', keepStayLabel = '留在此頁繼續練習' }) {
    const stu = getCurrentStudent();
    if (!stu) return;
    const modal = document.getElementById('celebration-modal');
    const titleEl = document.getElementById('celebration-modal-title');
    const body = document.getElementById('celebration-modal-body');
    if (!modal || !body) return;

    const nextLm = state.landmarks.find((lm) => !stu.unlockedLandmarks.includes(lm.id));
    let stationHTML = '';
    if (nextLm) {
      const needed = Math.max(0, nextLm.cost - stu.stars);
      const pct = nextLm.cost > 0 ? Math.min(100, Math.round((stu.stars / nextLm.cost) * 100)) : 100;
      stationHTML = `
        <div class="celebration-station-box">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.84rem;font-weight:800;color:var(--sky-700);margin-bottom:6px;">
            <span>${ico('train')} 下一站：${escapeHtml(nextLm.stationName || nextLm.name)}</span>
            <span>${stu.stars} / ${nextLm.cost} ⭐</span>
          </div>
          <div class="progress-track" style="height:10px;margin-bottom:6px;">
            <div class="progress-fill" style="width:${pct}%;"></div>
          </div>
          <div style="font-size:0.84rem;color:var(--ink-700);">
            ${
              needed === 0
                ? `<strong style="color:#15803d;">✨ 能量星已足夠！可以立即解鎖「${escapeHtml(nextLm.stationName || nextLm.name)}」！</strong>`
                : `尚欠 <strong>${needed} 顆語言能量星</strong> 即可解鎖香港新地標！`
            }
          </div>
        </div>
      `;
    } else {
      stationHTML = `
        <div class="celebration-station-box" style="background:#ecfdf5;border-color:#a7f3d0;">
          <strong style="color:#047857;">🏆 你已成功解鎖全部香港探索站！繼續照顧你的魔法寵物吧！</strong>
        </div>
      `;
    }

    if (titleEl) {
      titleEl.innerHTML = `${ico('sparkles')} ${escapeHtml(title || '任務完成！')}`;
    }

    body.innerHTML = `
      <div style="text-align:center;">
        <div class="celebration-actors">
          <div class="celebration-avatar">${window.FungArt.getFungSirMedia('celebrate')}</div>
          <div class="celebration-avatar">${window.FungArt.getPetAvatarSVG(stu.petId)}</div>
        </div>
        ${badgeText ? `<span class="portal-tag tag-sky">${escapeHtml(badgeText)}</span>` : ''}
        <div style="margin-top:6px;">
          <span class="celebration-star-pill">
            ${starsEarned > 0 ? `⭐ 獲得 +${starsEarned} 顆語言能量星` : '✨ 今日已領取此關星星 · 重溫滿分！'}
          </span>
        </div>
        <p style="margin:6px 0 0;color:var(--ink-700);font-size:0.94rem;">${escapeHtml(subtitle || '')}</p>
        ${stationHTML}
        <div class="action-row" style="justify-content:center;">
          <button type="button" class="btn btn-sun btn-sm" id="cel-go-pet">${ico('paw')} 探望魔法寵物</button>
          <button type="button" class="btn btn-primary btn-sm" id="cel-go-map">
            ${nextLm && stu.stars >= nextLm.cost ? `${ico('train')} 立即解鎖「${escapeHtml(nextLm.stationName || nextLm.name)}」` : `${ico('train')} 查看任務地圖`}
          </button>
          <button type="button" class="btn btn-outline btn-sm" id="cel-stay">${escapeHtml(keepStayLabel)}</button>
        </div>
      </div>
    `;

    const bind = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.onclick = fn;
    };
    bind('cel-go-pet', () => { modal.hidden = true; navigate('pet'); });
    bind('cel-go-map', () => { modal.hidden = true; navigate('map'); });
    bind('cel-stay', () => { modal.hidden = true; });

    if (window.FungIcons) window.FungIcons.hydrate(modal);
    modal.hidden = false;
  }

  function openQrSwitchModal(newCode) {
    const curStu = getCurrentStudent();
    const targetStu = lookupStudentByCode(newCode);
    if (!targetStu) {
      showToast(`🔍 掃描到的編號「${newCode}」不存在，維持目前登入帳號。`);
      return;
    }
    if (!curStu || curStu.code === targetStu.code) return;
    const modal = document.getElementById('qr-switch-modal');
    const body = document.getElementById('qr-switch-modal-body');
    if (!modal || !body) return;

    body.innerHTML = `
      <p style="margin:0 0 12px;color:var(--ink-700);font-size:0.94rem;">
        此裝置目前登入了 <strong>${escapeHtml(formatStudentDisplay(curStu))}</strong>（編號 ${escapeHtml(curStu.code)}）。是否切換至剛掃描的通行證帳號？
      </p>
      <div class="identity-popup" style="margin-bottom:14px;">
        <div class="identity-pet-thumb">${window.FungArt.getPetAvatarSVG(targetStu.petId)}</div>
        <div style="flex:1;min-width:0;">
          <span class="portal-tag tag-sun">新掃描通行證 · 編號 ${escapeHtml(targetStu.code)}</span>
          <h3 style="margin:6px 0 2px;font-size:1.15rem;color:var(--ink-900);">${escapeHtml(formatStudentDisplay(targetStu))}</h3>
          <div style="font-size:0.84rem;color:var(--ink-500);">${ico('star')} ${targetStu.stars} 顆能量星</div>
        </div>
      </div>
      <div class="action-row" style="justify-content:flex-end;">
        <button type="button" class="btn btn-outline btn-sm" id="qr-stay-current">維持目前帳號</button>
        <button type="button" class="btn btn-primary btn-sm" id="qr-confirm-switch">${ico('sparkles')} 立即切換帳號</button>
      </div>
    `;

    const stayBtn = document.getElementById('qr-stay-current');
    if (stayBtn) stayBtn.onclick = () => { modal.hidden = true; };
    const switchBtn = document.getElementById('qr-confirm-switch');
    if (switchBtn) {
      switchBtn.onclick = () => {
        modal.hidden = true;
        loginWithStudent(targetStu);
      };
    }

    if (window.FungIcons) window.FungIcons.hydrate(modal);
    modal.hidden = false;
  }

  // ---------- Main Render & Events ----------
  function render() {
    const main = document.getElementById('main-content');
    if (!main) return;
    if (currentTab === 'login') main.innerHTML = renderLoginGate();
    else if (currentTab === 'home') main.innerHTML = renderHome();
    else if (currentTab === 'tasks') main.innerHTML = renderTasksHub();
    else if (currentTab === 'articulation') main.innerHTML = renderArticulation();
    else if (currentTab === 'narrative') main.innerHTML = renderNarrative();
    else if (currentTab === 'complex') main.innerHTML = renderComplexSentences();
    else if (currentTab === 'pet') main.innerHTML = renderPetPage();
    else if (currentTab === 'map') main.innerHTML = renderMapPage();
    else if (currentTab === 'leaderboard') main.innerHTML = renderLeaderboardPage();
    else if (currentTab === 'parents') main.innerHTML = renderParents();
    else if (currentTab === 'contact') main.innerHTML = renderContactFungSir();
    else if (currentTab === 'admin') main.innerHTML = renderAdmin();

    if (window.FungIcons) window.FungIcons.hydrate(main);
    bindDynamicEvents();
  }

  function triggerSpellParticles(emojis) {
    const layer = document.getElementById('spell-layer');
    if (!layer) return;
    for (let i = 0; i < 12; i++) {
      const span = document.createElement('span');
      span.className = 'magic-particle';
      span.textContent = emojis[i % emojis.length];
      span.style.left = 10 + Math.random() * 80 + '%';
      span.style.bottom = 10 + Math.random() * 25 + '%';
      span.style.animationDelay = Math.random() * 0.4 + 's';
      layer.appendChild(span);
      setTimeout(() => span.remove(), 2200);
    }
  }

  function bindLoginMatchEvents() {
    const btnEnter = document.getElementById('btn-enter-home');
    if (btnEnter) {
      btnEnter.addEventListener('click', () => {
        const stu = lookupStudentByCode(loginInputVal);
        if (stu) loginWithStudent(stu);
      });
    }
    const chkRemember = document.getElementById('chk-remember-device');
    if (chkRemember) {
      chkRemember.addEventListener('change', () => {
        rememberThisDevice = chkRemember.checked;
      });
    }
  }

  function bindDynamicEvents() {
    document.querySelectorAll('#main-content [data-nav]').forEach((el) => {
      el.addEventListener('click', () => navigate(el.dataset.nav));
    });

    document.querySelectorAll('[data-speak-text]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const rate = Number(btn.dataset.speakRate) || 0.9;
        speakCantonese(btn.dataset.speakText, rate);
      });
    });

    document.querySelectorAll('[data-speak-checklist]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        speakCantonese(btn.dataset.speakChecklist, 0.9);
      });
    });

    document.querySelectorAll('[data-soon-title]').forEach((btn) => {
      btn.addEventListener('click', () => {
        showToast(`「${btn.dataset.soonTitle}」訓練模組已預留位置，日後可隨時加入練習內容！`);
      });
    });

    document.querySelectorAll('[data-launch-art]').forEach((btn) => {
      btn.addEventListener('click', () => {
        artGroupId = btn.dataset.launchArt || state.articulationGroups[0].id;
        const grp = getActiveArtGroup();
        artLevelKey = btn.dataset.launchLevel || grp.levels[0].key;
        artCardIdx = 0;
        artSprintDone = 0;
        artSprintClearCount = 0;
        artTipExpanded = true;
        artTipPinnedByUser = false;
        resetCardRuntimeState();
        artMode = 'practice';
        navigate('articulation');
      });
    });
    document.querySelectorAll('[data-launch-story]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.launchStory;
        if (sid && sid !== 'narrative') initNarrativeStory(sid);
        navigate('narrative');
      });
    });
    document.querySelectorAll('[data-launch-complex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.launchComplex;
        const step = btn.dataset.launchStep;
        if (cid && cid !== 'complex') {
          resetComplexRuntimeForConnective(cid);
        }
        if (step) {
          csStep = step;
          if (csStep === 'step6c') initComplexBuildQuestion(getActiveConnective());
        }
        navigate('complex');
      });
    });

    // ---- Login Gate & One-Tap / Shared-iPad Remembered Accounts events ----
    document.querySelectorAll('[data-quick-login]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = lookupStudentByCode(btn.dataset.quickLogin);
        if (!stu) return;
        const recentCount = loadRecentCodes().length;
        if (recentCount >= 2) {
          loginInputVal = stu.code;
          const inp = document.getElementById('login-code-input');
          if (inp) inp.value = stu.code;
          const otpEl = document.getElementById('login-otp-slots');
          if (otpEl) otpEl.innerHTML = renderOtpSlotsHTML(stu.code);
          const slot = document.getElementById('login-match-slot');
          if (slot) {
            slot.innerHTML = renderLoginMatchHTML(stu.code, false);
            if (window.FungIcons) window.FungIcons.hydrate(slot);
            bindLoginMatchEvents();
            const card = document.getElementById('login-identity-card');
            if (card && typeof card.scrollIntoView === 'function') {
              card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          }
          showToast(`已選取「${formatStudentDisplay(stu)}」，請核對下方寵物後按進入！`);
        } else {
          loginWithStudent(stu, { remember: true });
        }
      });
    });
    document.querySelectorAll('[data-remove-recent]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeRecentCode(btn.dataset.removeRecent);
        render();
        showToast('已從此裝置常用列表移除該編號。');
      });
    });
    const btnClearRecent = document.getElementById('btn-clear-recent-codes');
    if (btnClearRecent) {
      btnClearRecent.addEventListener('click', () => {
        clearRecentCodes();
        render();
        showToast('已清除本機全部常用登入紀錄。');
      });
    }

    const codeInput = document.getElementById('login-code-input');
    if (codeInput) {
      document.querySelectorAll('[data-focus-login]').forEach((slotEl) => {
        slotEl.addEventListener('click', () => codeInput.focus());
      });

      codeInput.addEventListener('input', () => {
        const digits = codeInput.value.replace(/\D/g, '').slice(0, 5);
        if (codeInput.value !== digits) codeInput.value = digits;
        loginInputVal = digits;
        const otpEl = document.getElementById('login-otp-slots');
        if (otpEl) otpEl.innerHTML = renderOtpSlotsHTML(digits);
        const slot = document.getElementById('login-match-slot');
        if (slot) {
          slot.innerHTML = renderLoginMatchHTML(digits, false);
          if (window.FungIcons) window.FungIcons.hydrate(slot);
          bindLoginMatchEvents();
        }
      });

      const gateForm = document.getElementById('login-gate-form');
      if (gateForm) {
        gateForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const digits = codeInput.value.replace(/\D/g, '').slice(0, 5);
          const stu = digits.length === 5 ? lookupStudentByCode(digits) : null;
          if (stu) {
            loginWithStudent(stu);
          } else {
            const slot = document.getElementById('login-match-slot');
            if (slot) {
              slot.innerHTML = renderLoginMatchHTML(digits, true);
              if (window.FungIcons) window.FungIcons.hydrate(slot);
            }
          }
        });
      }

      bindLoginMatchEvents();
    }

    const homeOpenWeekly = document.getElementById('home-open-weekly');
    if (homeOpenWeekly) homeOpenWeekly.addEventListener('click', openWeeklyModal);

    // ---- Articulation events ----
    const btnToggleArtTip = document.getElementById('btn-toggle-art-tip');
    if (btnToggleArtTip) {
      btnToggleArtTip.addEventListener('click', () => {
        artTipExpanded = !artTipExpanded;
        artTipPinnedByUser = true;
        render();
      });
    }

    document.querySelectorAll('[data-art-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        artGroupId = btn.dataset.artGroup;
        const grp = getActiveArtGroup();
        artLevelKey = grp.levels[0].key;
        artCardIdx = 0;
        artSprintDone = 0;
        artSprintClearCount = 0;
        artTipExpanded = true;
        artTipPinnedByUser = false;
        resetCardRuntimeState();
        listenQuestion = null;
        listenFeedback = null;
        render();
      });
    });

    document.querySelectorAll('[data-art-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        artLevelKey = btn.dataset.artLevel;
        artCardIdx = 0;
        artSprintDone = 0;
        artSprintClearCount = 0;
        resetCardRuntimeState();
        render();
      });
    });

    document.querySelectorAll('[data-art-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        artMode = btn.dataset.artMode;
        if (artMode === 'listen') prepareListenQuestion();
        render();
      });
    });

    // 5-Repetition Counter events
    const bumpRepTo = (val) => {
      const prev = artRepCount;
      const next = Math.max(0, Math.min(5, val));
      const reachedFive = next === 5 && prev < 5;
      artRepCount = next;
      if (reachedFive) {
        if (window.FungSFX) {
          window.FungSFX.celebrate();
          window.FungSFX.burstConfetti(document.getElementById('btn-rep-plus') || document.querySelector('.rep-dots-row'), 26);
        }
        showToast('🎉 太棒了！已完成 5 次清晰練習！', true);
      } else if (next > prev && next > 0) {
        if (window.FungSFX) window.FungSFX.gem(next);
      }
      render();
    };
    document.querySelectorAll('[data-rep-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stepNum = Number(btn.dataset.repStep);
        bumpRepTo(stepNum === artRepCount ? stepNum - 1 : stepNum);
      });
    });
    const btnRepPlus = document.getElementById('btn-rep-plus');
    if (btnRepPlus) btnRepPlus.addEventListener('click', () => bumpRepTo(artRepCount + 1));
    const btnRepReset = document.getElementById('btn-rep-reset');
    if (btnRepReset) btnRepReset.addEventListener('click', () => bumpRepTo(0));

    const grp = getActiveArtGroup();
    const lv = getActiveArtLevel(grp);
    const items = lv.items || [];
    const card = items[artCardIdx] || items[0];

    document.querySelectorAll('[data-pick-char-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.pickCharIdx);
        const targets = Array.isArray(card.targetIndices) ? card.targetIndices : [];
        if (targets.includes(idx)) {
          awarenessFoundIndices.add(idx);
          awarenessWrongIdx = null;
          const totalTargets = targets.length;
          const foundNow = targets.filter((i) => awarenessFoundIndices.has(i)).length;
          if (foundNow >= totalTargets) {
            showToast(`✅ 太棒了！已找出所有「${grp.code}」目標字，請大聲朗讀 5 次！`, true);
          } else {
            showToast(`✨ 答對「${card.text[idx]}」！尚有 ${totalTargets - foundNow} 個目標字，請繼續尋找。`);
          }
          render();
        } else {
          awarenessWrongIdx = idx;
          if (awarenessWrongTimer) clearTimeout(awarenessWrongTimer);
          showToast(`💡「${card.text[idx]}」並非 ${grp.code} 音，請再聽一次示範並嘗試！`);
          render();
          awarenessWrongTimer = setTimeout(() => {
            awarenessWrongIdx = null;
            document.querySelectorAll('.char-pick-btn.is-wrong').forEach((el) => el.classList.remove('is-wrong'));
          }, 600);
        }
      });
    });

    const btnAwarenessHint = document.getElementById('btn-awareness-hint');
    if (btnAwarenessHint) {
      btnAwarenessHint.addEventListener('click', () => {
        const nextMissing = (card.targetIndices || []).find((i) => !awarenessFoundIndices.has(i));
        if (nextMissing !== undefined) {
          awarenessFoundIndices.add(nextMissing);
          showToast(`💡 提示：請留意「${card.text[nextMissing]}」字含有 ${grp.code}！`, true);
          render();
        }
      });
    }

    const btnSpeakWord = document.getElementById('btn-speak-word');
    if (btnSpeakWord) {
      btnSpeakWord.addEventListener('click', () =>
        playAudioClip(card.id, card.speechText || card.text, 1.0, card.audioUrl)
      );
    }
    const btnSpeakSlow = document.getElementById('btn-speak-slow');
    if (btnSpeakSlow) {
      btnSpeakSlow.addEventListener('click', () =>
        playAudioClip(card.id, card.speechText || card.text, 0.72, card.audioUrl)
      );
    }
    const btnSpeakSentence = document.getElementById('btn-speak-sentence');
    if (btnSpeakSentence && card.sentence) {
      btnSpeakSentence.addEventListener('click', () => speakCantonese(card.sentence, 0.9));
    }
    const btnRecArt = document.getElementById('btn-rec-art');
    if (btnRecArt) btnRecArt.addEventListener('click', () => toggleLocalRecord('art'));
    const btnPlayRec = document.getElementById('btn-play-rec');
    if (btnPlayRec) btnPlayRec.addEventListener('click', playLocalRecording);

    const sprintGoal = lv.key === 'passage' ? 1 : items.length;

    const recordArtResult = (isRight) => {
      const stu = getCurrentStudent();
      if (!stu) return;
      const targets = Array.isArray(card.targetIndices) ? card.targetIndices : [];
      if (lv.requiresAwareness && targets.length > 0) {
        const solvedCount = targets.filter((i) => awarenessFoundIndices.has(i)).length;
        if (solvedCount < targets.length) {
          showToast('🔍 請先於上方點選含有目標音的字（或按「💡 提示一個」），再進行評分。');
          return;
        }
      }

      if (!stu.artStats) stu.artStats = {};
      if (!stu.artStats[grp.id]) stu.artStats[grp.id] = { right: 0, tryAgain: 0 };
      if (isRight) stu.artStats[grp.id].right += 1;
      else stu.artStats[grp.id].tryAgain += 1;

      if (!stu.artLevelProgress) stu.artLevelProgress = {};
      if (!stu.artLevelProgress[grp.id]) stu.artLevelProgress[grp.id] = {};
      stu.artLevelProgress[grp.id][lv.key] = (stu.artLevelProgress[grp.id][lv.key] || 0) + 1;

      artSprintDone += 1;
      if (isRight) artSprintClearCount += 1;

      if (artSprintDone >= sprintGoal) {
        const clearCount = artSprintClearCount;
        const neededClear = Math.max(1, Math.ceil(sprintGoal * 0.6));
        const earned = clearCount >= neededClear ? 3 : 1;
        const msg =
          earned === 3
            ? `完成「${grp.code} ${lv.shortLabel}」發音回合！`
            : `完成「${grp.code} ${lv.shortLabel}」努力重溫（獲得鼓勵星）！`;
        artSprintDone = 0;
        artSprintClearCount = 0;
        recordCompletedSession(stu);
        markMissionActivityCompleted(stu, 'articulation', grp.id, lv.key);
        addStars(earned, msg);
        syncCurrentStudentToCloud({
          activityType: 'articulation',
          targetId: grp.id,
          levelKey: lv.key,
          scoreSummary: `清晰 ${clearCount}/${sprintGoal} 題`,
          starsEarned: earned
        });
        artCardIdx = (artCardIdx + 1) % items.length;
        resetCardRuntimeState();
        render();
        openCelebrationModal({
          title: '發音魔法回合完成！',
          subtitle: `本輪發音清晰 ${clearCount} / ${sprintGoal} 題`,
          starsEarned: earned,
          badgeText: `${grp.code} ${grp.name} · ${lv.shortLabel}`,
          keepStayLabel: '🗣️ 留在此處繼續練習'
        });
        return;
      }

      saveState();
      showToast(isRight ? '🌟 發音清晰，請繼續下一題！' : '💪 已記錄以便重溫，很有毅力！');
      if (!artTipPinnedByUser) artTipExpanded = false;
      artCardIdx = (artCardIdx + 1) % items.length;
      resetCardRuntimeState();
      render();
    };

    const btnArtRight = document.getElementById('btn-art-right');
    if (btnArtRight) {
      btnArtRight.addEventListener('click', () => {
        const cardKey = `${grp.id}:${lv.key}:${artCardIdx}`;
        if (artRepCount < 5 && artRepNudgedCardKey !== cardKey) {
          artRepNudgedCardKey = cardKey;
          showToast(`🎯 建議先清晰朗讀 5 次並按上方計數器（目前 ${artRepCount}/5）！如已完成可再按一次進入下一題`);
          return;
        }
        recordArtResult(true);
      });
    }
    const btnArtRetry = document.getElementById('btn-art-retry');
    if (btnArtRetry) btnArtRetry.addEventListener('click', () => recordArtResult(false));
    const btnArtPrev = document.getElementById('btn-art-prev');
    if (btnArtPrev) {
      btnArtPrev.addEventListener('click', () => {
        artCardIdx = (artCardIdx - 1 + items.length) % items.length;
        resetCardRuntimeState();
        render();
      });
    }
    const btnArtNext = document.getElementById('btn-art-next');
    if (btnArtNext) {
      btnArtNext.addEventListener('click', () => {
        artCardIdx = (artCardIdx + 1) % items.length;
        resetCardRuntimeState();
        render();
      });
    }

    const btnListenPlay = document.getElementById('btn-listen-play');
    if (btnListenPlay && listenQuestion) {
      btnListenPlay.addEventListener('click', () =>
        playAudioClip(listenQuestion.audioKey, listenQuestion.spokenText, 0.92, '')
      );
    }
    document.querySelectorAll('[data-listen-ans]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!listenQuestion || listenFeedback) return;
        const guess = btn.dataset.listenAns === 'true';
        const ok = guess === listenQuestion.isCorrectPronunciation;
        listenFeedback = {
          ok,
          text: listenQuestion.isCorrectPronunciation
            ? `剛才魔法精靈正確讀出了「${listenQuestion.word.text}」。`
            : `剛才魔法精靈不小心把「${listenQuestion.word.text}」誤讀為「${listenQuestion.word.foilWord}」。`
        };
        if (ok) {
          const stu = getCurrentStudent();
          const grant = claimDailyCappedStars(stu, 'listen', DAILY_LISTEN_STAR_CAP, 1, '小耳朵辨音答對！');
          if (grant === 0) {
            showToast(`🎧 聽力敏銳答對了！今日辨音星星已滿 ${DAILY_LISTEN_STAR_CAP}/${DAILY_LISTEN_STAR_CAP}⭐，歡迎繼續免費挑戰！`);
          }
          syncCurrentStudentToCloud();
        }
        render();
      });
    });
    const btnListenNext = document.getElementById('btn-listen-next');
    if (btnListenNext) btnListenNext.addEventListener('click', () => { prepareListenQuestion(); render(); });

    // ---- Narrative events ----
    document.querySelectorAll('[data-story-tier]').forEach((btn) => {
      btn.addEventListener('click', () => {
        storyTierFilter = btn.dataset.storyTier;
        const match = state.stories.find((s) => storyTierFilter === 'ALL' || s.tier === storyTierFilter);
        if (match) initNarrativeStory(match.id);
        render();
      });
    });
    document.querySelectorAll('[data-story-select]').forEach((btn) => {
      btn.addEventListener('click', () => { initNarrativeStory(btn.dataset.storySelect); render(); });
    });
    document.querySelectorAll('[data-nar-step]').forEach((btn) => {
      btn.addEventListener('click', () => { narrativeStep = Number(btn.dataset.narStep); render(); });
    });
    document.querySelectorAll('[data-swap-panel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.swapPanel);
        if (selectedSwapIndex === null) selectedSwapIndex = idx;
        else if (selectedSwapIndex === idx) selectedSwapIndex = null;
        else {
          const tmp = narrativeOrder[selectedSwapIndex];
          narrativeOrder[selectedSwapIndex] = narrativeOrder[idx];
          narrativeOrder[idx] = tmp;
          selectedSwapIndex = null;
          orderChecked = false;
        }
        render();
      });
    });
    document.querySelectorAll('[data-move-panel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.movePanel);
        const target = idx + Number(btn.dataset.dir);
        if (target >= 0 && target < narrativeOrder.length) {
          const tmp = narrativeOrder[idx];
          narrativeOrder[idx] = narrativeOrder[target];
          narrativeOrder[target] = tmp;
          orderChecked = false;
          render();
        }
      });
    });
    const btnCheckOrder = document.getElementById('btn-check-order');
    if (btnCheckOrder) {
      btnCheckOrder.addEventListener('click', () => {
        const story = getActiveStory();
        orderChecked = true;
        const allCorrect = narrativeOrder.every((pid, idx) => {
          const p = story.panels.find((x) => x.id === pid);
          return p && p.order === idx + 1;
        });
        if (allCorrect) {
          addStars(2, '故事順序完全正確！');
          narrativeStep = 2;
        } else {
          showToast('💡 綠色邊框表示位置正確，請再調整其餘圖畫次序！');
        }
        render();
      });
    }
    const btnAutoOrder = document.getElementById('btn-auto-order');
    if (btnAutoOrder) {
      btnAutoOrder.addEventListener('click', () => {
        narrativeOrder = [...getActiveStory().panels].sort((a, b) => a.order - b.order).map((p) => p.id);
        orderChecked = true;
        showToast('✨ 馮Sir已為你排好順序，一起查看故事元素吧！');
        render();
      });
    }
    document.querySelectorAll('[data-speak-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => speakCantonese(btn.dataset.speakPrompt, 0.9));
    });
    const btnRecNar = document.getElementById('btn-rec-nar');
    if (btnRecNar) btnRecNar.addEventListener('click', () => toggleLocalRecord('narrative'));
    document.querySelectorAll('[data-nar-check]').forEach((chk) => {
      chk.addEventListener('change', () => { narrativeChecklist[chk.dataset.narCheck] = chk.checked; render(); });
    });
    const btnFinishStory = document.getElementById('btn-finish-story');
    if (btnFinishStory) {
      btnFinishStory.addEventListener('click', () => {
        const checkedCount = Object.values(narrativeChecklist).filter(Boolean).length;
        if (checkedCount < 4) {
          showToast('請嘗試說出更多故事元素，並於上方勾選最少 4 項！');
          return;
        }
        const stu = getCurrentStudent();
        const story = getActiveStory();
        recordCompletedSession(stu);
        stu.narrativeDone = (stu.narrativeDone || 0) + 1;
        if (!stu.completedStories.includes(story.id)) stu.completedStories.push(story.id);
        markMissionActivityCompleted(stu, 'narrative', story.id);
        addStars(5, `完成《${story.title}》故事敍事任務！`);
        syncCurrentStudentToCloud({
          activityType: 'narrative',
          targetId: story.id,
          levelKey: story.level,
          scoreSummary: `${checkedCount}/8 元素`,
          starsEarned: 5
        });
        render();
        openCelebrationModal({
          title: `《${story.title}》故事說完啦！`,
          subtitle: `你成功運用了 ${checkedCount} / 8 個故事元素，表現非常出色！`,
          starsEarned: 5,
          badgeText: story.level,
          keepStayLabel: '🎧 留低重聽我的故事錄音'
        });
      });
    }

    // ---- Complex Sentences Architect (複句建築師) events ----
    document.querySelectorAll('[data-cs-conn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        resetComplexRuntimeForConnective(btn.dataset.csConn);
        render();
      });
    });

    document.querySelectorAll('[data-cs-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        csStep = btn.dataset.csStep;
        csShowModelSentence = false;
        csSelfCheck = {};
        if (csStep === 'step6c' && csBuildPoolOrder.length === 0) {
          initComplexBuildQuestion(getActiveConnective());
        }
        render();
      });
    });

    const btnCsStep1Done = document.getElementById('btn-cs-step1-done');
    if (btnCsStep1Done) {
      btnCsStep1Done.addEventListener('click', () => {
        const stu = getCurrentStudent();
        const conn = getActiveConnective();
        markMissionActivityCompleted(stu, 'complex', conn.id, 'step1');
        saveState();
        csStep = 'step2';
        render();
      });
    }

    const btnCsRec = document.getElementById('btn-cs-rec');
    if (btnCsRec) btnCsRec.addEventListener('click', () => toggleLocalRecord('complex'));
    const btnCsPlayRec = document.getElementById('btn-cs-play-rec');
    if (btnCsPlayRec) btnCsPlayRec.addEventListener('click', playLocalRecording);

    // Step 2: Interactive Tianzi Canvas with Stroke Preservation, Undo & Palm-Rejection Pen Mode
    const writeGridEl = document.getElementById('cs-write-grid');
    if (writeGridEl) {
      const conn = getActiveConnective();
      const MIN_STROKE_DIST = 45;
      const updateTianziBadge = (idx, key) => {
        const badge = document.getElementById(`cs-ink-status-${idx}`);
        if (!badge) return;
        const sufficient = Boolean(csInkMap[key]);
        const dist = csInkDistance[key] || 0;
        badge.textContent = sufficient ? '✓ 已書寫' : dist > 0 ? '再寫多幾筆' : '待書寫';
        badge.style.color = sufficient ? '#15803d' : dist > 0 ? '#d97706' : '#64748b';
      };

      writeGridEl.querySelectorAll('.tianzi-canvas').forEach((canvas) => {
        const idx = Number(canvas.dataset.charIdx);
        const key = `${conn.id}-${idx}`;
        canvas.width = 240;
        canvas.height = 240;
        const ctx = canvas.getContext('2d');
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#0f172a';

        if (csInkDataUrls[key]) {
          const img = new Image();
          img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          img.src = csInkDataUrls[key];
        }

        let drawing = false;
        let lastX = 0;
        let lastY = 0;
        let strokeDist = 0;
        const getPos = (e) => {
          const rect = canvas.getBoundingClientRect();
          return {
            x: ((e.clientX - rect.left) / (rect.width || 1)) * canvas.width,
            y: ((e.clientY - rect.top) / (rect.height || 1)) * canvas.height
          };
        };

        canvas.addEventListener('pointerdown', (e) => {
          if (csPenOnly && e.pointerType === 'touch') return;
          e.preventDefault();
          drawing = true;
          if (typeof canvas.setPointerCapture === 'function') {
            try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
          }
          const p = getPos(e);
          lastX = p.x;
          lastY = p.y;
          strokeDist = 0;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + 0.1, p.y + 0.1);
          ctx.stroke();
        });

        canvas.addEventListener('pointermove', (e) => {
          if (!drawing) return;
          if (csPenOnly && e.pointerType === 'touch') return;
          e.preventDefault();
          const p = getPos(e);
          strokeDist += Math.hypot(p.x - lastX, p.y - lastY);
          lastX = p.x;
          lastY = p.y;
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        });

        const finishStroke = () => {
          if (!drawing) return;
          drawing = false;
          csInkDistance[key] = (csInkDistance[key] || 0) + Math.max(0.5, strokeDist);
          csInkMap[key] = csInkDistance[key] >= MIN_STROKE_DIST;
          try {
            const snap = canvas.toDataURL('image/png');
            csInkDataUrls[key] = snap;
            if (!Array.isArray(csInkHistory[key])) csInkHistory[key] = [];
            csInkHistory[key].push({ url: snap, dist: csInkDistance[key] });
            if (csInkHistory[key].length > 20) csInkHistory[key].shift();
          } catch (err) {}
          updateTianziBadge(idx, key);
        };

        canvas.addEventListener('pointerup', finishStroke);
        canvas.addEventListener('pointercancel', finishStroke);
      });

      const btnToggleTrace = document.getElementById('btn-cs-toggle-trace');
      if (btnToggleTrace) {
        btnToggleTrace.addEventListener('click', () => {
          csShowTrace = !csShowTrace;
          writeGridEl.classList.toggle('show-trace', csShowTrace);
          btnToggleTrace.textContent = csShowTrace ? '👁️ 淡灰描紅提示：開啟中' : '👁️ 淡灰描紅提示：關閉（純仿寫）';
        });
      }

      const btnTogglePen = document.getElementById('btn-cs-toggle-pen');
      if (btnTogglePen) {
        btnTogglePen.addEventListener('click', () => {
          csPenOnly = !csPenOnly;
          btnTogglePen.className = `btn ${csPenOnly ? 'btn-primary' : 'btn-outline'} btn-sm`;
          btnTogglePen.textContent = `✏️ 只限觸控筆（防手掌誤觸）：${csPenOnly ? '開啟中' : '關閉'}`;
          showToast(
            csPenOnly
              ? '✏️ 已開啟「只限觸控筆」模式，可用手掌安心依靠螢幕書寫！'
              : '👆 已切換回「手指或觸控筆」皆可書寫模式。'
          );
        });
      }

      document.querySelectorAll('[data-cs-undo-box]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.csUndoBox);
          const canvas = writeGridEl.querySelector(`.tianzi-canvas[data-char-idx="${idx}"]`);
          const key = `${conn.id}-${idx}`;
          const hist = Array.isArray(csInkHistory[key]) ? csInkHistory[key] : [];
          if (hist.length > 0) hist.pop();
          const prev = hist[hist.length - 1];
          if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (prev && prev.url) {
              const img = new Image();
              img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              img.src = prev.url;
            }
          }
          if (prev) {
            csInkDataUrls[key] = prev.url;
            csInkDistance[key] = prev.dist;
            csInkMap[key] = prev.dist >= MIN_STROKE_DIST;
          } else {
            delete csInkMap[key];
            delete csInkDataUrls[key];
            delete csInkDistance[key];
          }
          updateTianziBadge(idx, key);
        });
      });

      document.querySelectorAll('[data-cs-clear-box]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.csClearBox);
          const canvas = writeGridEl.querySelector(`.tianzi-canvas[data-char-idx="${idx}"]`);
          const key = `${conn.id}-${idx}`;
          if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
          }
          delete csInkMap[key];
          delete csInkDataUrls[key];
          delete csInkHistory[key];
          delete csInkDistance[key];
          updateTianziBadge(idx, key);
        });
      });

      const btnClearAllInk = document.getElementById('btn-cs-clear-all-ink');
      if (btnClearAllInk) {
        btnClearAllInk.addEventListener('click', () => {
          writeGridEl.querySelectorAll('.tianzi-canvas').forEach((canvas) => {
            const idx = Number(canvas.dataset.charIdx);
            const key = `${conn.id}-${idx}`;
            canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
            delete csInkMap[key];
            delete csInkDataUrls[key];
            delete csInkHistory[key];
            delete csInkDistance[key];
            updateTianziBadge(idx, key);
          });
          showToast('🧹 已清空全部書寫方格，可重新練習！');
        });
      }

      const btnStep2Done = document.getElementById('btn-cs-step2-done');
      if (btnStep2Done) {
        btnStep2Done.addEventListener('click', () => {
          const allWritten = conn.writeChars.every((_, idx) => csInkMap[`${conn.id}-${idx}`]);
          if (!allWritten) {
            showToast('✏️ 請先於下方每個田字格完整試寫一遍目標字，完成後即可獲得星星！');
            return;
          }
          const stu = getCurrentStudent();
          recordComplexProgress(stu, conn.id, 'step2', `練寫「${conn.writeChars.join('')}」`, 2, { writesDone: 1 });
          csStep = 'step3';
          csOrthoIdx = 0;
          csOrthoPicked = null;
          csOrthoCorrectCount = 0;
          render();
        });
      }
    }

    // Step 3: Orthography 4-choice quiz
    document.querySelectorAll('[data-cs-ortho-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (csOrthoPicked !== null) return;
        const conn = getActiveConnective();
        const qs = conn.orthographyQuestions || [];
        const q = qs[csOrthoIdx] || qs[0];
        const idx = Number(btn.dataset.csOrthoOpt);
        csOrthoPicked = idx;
        if (idx === q.answerIndex) {
          csOrthoCorrectCount += 1;
          if (window.FungSFX) window.FungSFX.success();
        }
        render();
      });
    });

    const btnOrthoNext = document.getElementById('btn-cs-ortho-next');
    if (btnOrthoNext) {
      btnOrthoNext.addEventListener('click', () => {
        const conn = getActiveConnective();
        const qs = conn.orthographyQuestions || [];
        if (csOrthoIdx + 1 < qs.length) {
          csOrthoIdx += 1;
          csOrthoPicked = null;
          render();
        } else {
          const stu = getCurrentStudent();
          const finalScore = csOrthoCorrectCount;
          const earned = recordComplexProgress(stu, conn.id, 'step3', `形近字 ${finalScore}/${qs.length}`, 3, {
            orthoCorrect: finalScore,
            orthoTotal: qs.length
          });
          csOrthoIdx = 0;
          csOrthoPicked = null;
          csOrthoCorrectCount = 0;
          csStep = 'step4';
          render();
          openCelebrationModal({
            title: '形近字辨識關卡完成！',
            subtitle: `你答對了 ${finalScore} / ${qs.length} 題字形挑戰！`,
            starsEarned: earned,
            badgeText: `${conn.shortName} · ③ 形近字 4選1`,
            keepStayLabel: '➡️ 繼續挑戰 兩格圖造句'
          });
        }
      });
    }

    // Step 4 & Step 5: Scenes, Fade Out Cue, and Self-Check
    document.querySelectorAll('[data-cs-scene]').forEach((btn) => {
      btn.addEventListener('click', () => {
        csSceneIdx = Number(btn.dataset.csScene);
        csSelfCheck = {};
        csShowModelSentence = false;
        render();
      });
    });

    document.querySelectorAll('[data-cs-fade]').forEach((btn) => {
      btn.addEventListener('click', () => {
        csFadeLevel = btn.dataset.csFade;
        csSelfCheck = {};
        csShowModelSentence = false;
        render();
      });
    });

    const btnToggleModel = document.getElementById('btn-cs-toggle-model');
    if (btnToggleModel) {
      btnToggleModel.addEventListener('click', () => {
        csShowModelSentence = !csShowModelSentence;
        render();
      });
    }

    document.querySelectorAll('[data-cs-check]').forEach((chk) => {
      chk.addEventListener('change', () => {
        csSelfCheck[chk.dataset.csCheck] = chk.checked;
        render();
      });
    });

    const btnStep4Done = document.getElementById('btn-cs-step4-done');
    if (btnStep4Done) {
      btnStep4Done.addEventListener('click', () => {
        const checkedCount = Object.values(csSelfCheck).filter(Boolean).length;
        if (checkedCount < 3) {
          showToast('請先朗讀造句並於自檢清單剔選最少 3 項！');
          return;
        }
        const stu = getCurrentStudent();
        const conn = getActiveConnective();
        const sc = (conn.scenes && conn.scenes[csSceneIdx]) || conn.scenes[0];
        const earned = recordComplexProgress(stu, conn.id, 'step4', `${sc.title} (${checkedCount}/4)`, 4, { sentencesSpoken: 1 });
        csSelfCheck = {};
        csShowModelSentence = false;
        csStep = 'step5';
        csFadeLevel = 'A';
        render();
        openCelebrationModal({
          title: '兩格圖造句挑戰成功！',
          subtitle: `完成了情境「${sc.title}」口頭造句並核對 ${checkedCount}/4 項！`,
          starsEarned: earned,
          badgeText: `${conn.shortName} · ④ 兩格圖造句`,
          keepStayLabel: '➡️ 繼續挑戰 Fade Out Cue'
        });
      });
    }

    const btnStep5Done = document.getElementById('btn-cs-step5-done');
    if (btnStep5Done) {
      btnStep5Done.addEventListener('click', () => {
        const checkedCount = Object.values(csSelfCheck).filter(Boolean).length;
        if (checkedCount < 2) {
          showToast('請完成無提示口頭造句後，於下方自檢剔選最少 2 項！');
          return;
        }
        const stu = getCurrentStudent();
        const conn = getActiveConnective();
        const sc = (conn.scenes && conn.scenes[csSceneIdx]) || conn.scenes[0];
        const completedFade = csFadeLevel;
        const earned = recordComplexProgress(stu, conn.id, 'step5', `Fade ${completedFade} · ${sc.title}`, 4, { sentencesSpoken: 1 });
        csSelfCheck = {};
        csShowModelSentence = false;
        if (csFadeLevel === 'A') csFadeLevel = 'B';
        else if (csFadeLevel === 'B') csFadeLevel = 'C';
        else {
          csFadeLevel = 'A';
          csStep = 'step6a';
        }
        render();
        if (completedFade === 'C') {
          openCelebrationModal({
            title: '無提示 Fade Out 達標！',
            subtitle: `你已不靠文字提示獨立運用「${conn.shortName}」完成情境「${sc.title}」！`,
            starsEarned: earned,
            badgeText: `${conn.shortName} · ⑤ Fade C`,
            keepStayLabel: '⚔️ 前往對比大對決'
          });
        }
      });
    }

    // Step 6A: Contrastive Duel
    document.querySelectorAll('[data-cs-duel-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (csDuelPicked !== null) return;
        const d = getComplexData().CONTRAST_DUEL || [];
        const item = d[csDuelIdx] || d[0];
        csDuelPicked = btn.dataset.csDuelOpt;
        if (csDuelPicked === item.answerId) {
          csDuelScore += 1;
          if (window.FungSFX) window.FungSFX.success();
        }
        render();
      });
    });

    const btnDuelNext = document.getElementById('btn-cs-duel-next');
    if (btnDuelNext) {
      btnDuelNext.addEventListener('click', () => {
        const d = getComplexData().CONTRAST_DUEL || [];
        if (csDuelIdx + 1 < d.length) {
          csDuelIdx += 1;
          csDuelPicked = null;
          render();
        } else {
          const stu = getCurrentStudent();
          const conn = getActiveConnective();
          const score = csDuelScore;
          const earned = recordComplexProgress(stu, conn.id, 'step6a', `大對決 ${score}/${d.length}`, 4, {
            duelCorrect: score,
            duelTotal: d.length
          });
          csDuelIdx = 0;
          csDuelPicked = null;
          csDuelScore = 0;
          csStep = 'step6b';
          render();
          openCelebrationModal({
            title: '混合對比大對決過關！',
            subtitle: `你成功分辨了 ${score} / ${d.length} 題不同連接詞關係！`,
            starsEarned: earned,
            badgeText: '⑥A 混合對比大對決',
            keepStayLabel: '⚖️ 前往邏輯小裁判'
          });
        }
      });
    }

    // Step 6B: Pure Logic Judgement (正確字眼下的前後句邏輯正誤裁判)
    document.querySelectorAll('[data-cs-judge-scope]').forEach((btn) => {
      btn.addEventListener('click', () => {
        csJudgeScope = btn.dataset.csJudgeScope;
        csJudgeIdx = 0;
        csJudgePicked = null;
        csJudgeScore = 0;
        render();
      });
    });

    document.querySelectorAll('[data-cs-judge-ans]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (csJudgePicked !== null) return;
        const conn = getActiveConnective();
        const allItems = getComplexData().LOGIC_JUDGE || [];
        const items = csJudgeScope === 'all' ? allItems : allItems.filter((j) => j.connectiveId === conn.id);
        const item = items[csJudgeIdx] || items[0];
        const guess = btn.dataset.csJudgeAns === 'true';
        csJudgePicked = guess;
        if (guess === item.isLogical) {
          csJudgeScore += 1;
          if (window.FungSFX) window.FungSFX.success();
        }
        render();
      });
    });

    const btnJudgeNext = document.getElementById('btn-cs-judge-next');
    if (btnJudgeNext) {
      btnJudgeNext.addEventListener('click', () => {
        const conn = getActiveConnective();
        const allItems = getComplexData().LOGIC_JUDGE || [];
        const items = csJudgeScope === 'all' ? allItems : allItems.filter((j) => j.connectiveId === conn.id);
        if (csJudgeIdx + 1 < items.length) {
          csJudgeIdx += 1;
          csJudgePicked = null;
          render();
        } else {
          const stu = getCurrentStudent();
          const score = csJudgeScore;
          const earned = recordComplexProgress(stu, conn.id, 'step6b', `邏輯裁判 ${score}/${items.length}`, 4, {
            judgeCorrect: score,
            judgeTotal: items.length
          });
          csJudgeIdx = 0;
          csJudgePicked = null;
          csJudgeScore = 0;
          csStep = 'step6c';
          initComplexBuildQuestion(conn);
          render();
          openCelebrationModal({
            title: '前後句邏輯小裁判過關！',
            subtitle: `你準確判斷了 ${score} / ${items.length} 題前後句邏輯是否合理！`,
            starsEarned: earned,
            badgeText: `${conn.shortName} · ⑥B 邏輯小裁判`,
            keepStayLabel: '🧩 前往句塊重組'
          });
        }
      });
    }

    // Step 6C: Word-Block Sentence Builder + Daily Life Check-in
    document.querySelectorAll('[data-cs-block-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const poolPos = Number(btn.dataset.csBlockPick);
        if (!csBuildSelected.includes(poolPos)) {
          csBuildSelected.push(poolPos);
          csBuildResult = null;
          render();
        }
      });
    });

    document.querySelectorAll('[data-cs-block-unpick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pos = Number(btn.dataset.csBlockUnpick);
        csBuildSelected.splice(pos, 1);
        csBuildResult = null;
        render();
      });
    });

    const btnBuildReset = document.getElementById('btn-cs-build-reset');
    if (btnBuildReset) {
      btnBuildReset.addEventListener('click', () => {
        csBuildSelected = [];
        csBuildResult = null;
        render();
      });
    }

    const btnBuildCheck = document.getElementById('btn-cs-build-check');
    if (btnBuildCheck) {
      btnBuildCheck.addEventListener('click', () => {
        const conn = getActiveConnective();
        const builds = conn.buildItems || [];
        const item = builds[csBuildIdx] || builds[0];
        const built = csBuildSelected.map((pIdx) => item.blocks[csBuildPoolOrder[pIdx]]).join('');
        if (built === item.fullSentence) {
          csBuildResult = 'ok';
          if (window.FungSFX) window.FungSFX.celebrate();
          showToast('🎉 詞塊順序完全正確！請按朗讀或錄音大聲讀一次！', true);
        } else {
          csBuildResult = 'wrong';
          showToast('💡 順序尚差少少，先留意連接詞應放在哪個位置！');
        }
        render();
      });
    }

    const btnBuildNext = document.getElementById('btn-cs-build-next');
    if (btnBuildNext) {
      btnBuildNext.addEventListener('click', () => {
        const conn = getActiveConnective();
        const builds = conn.buildItems || [];
        if (csBuildIdx + 1 < builds.length) {
          csBuildIdx += 1;
          initComplexBuildQuestion(conn);
          render();
        } else {
          const stu = getCurrentStudent();
          const earned = recordComplexProgress(stu, conn.id, 'step6c', `句塊重組 (${builds.length}/${builds.length})`, 4, { stepsCompleted: 1 });
          csBuildIdx = 0;
          initComplexBuildQuestion(conn);
          render();
          openCelebrationModal({
            title: '句塊重組建築師破關！',
            subtitle: `你成功拼砌出全部 ${builds.length} 組「${conn.shortName}」完整複句！`,
            starsEarned: earned,
            badgeText: `${conn.shortName} · ⑥C 句塊建築`,
            keepStayLabel: '🏠 留在此處繼續練習'
          });
        }
      });
    }

    const btnLifeCheckin = document.getElementById('btn-cs-life-checkin');
    if (btnLifeCheckin) {
      btnLifeCheckin.addEventListener('click', () => {
        const stu = getCurrentStudent();
        const conn = getActiveConnective();
        const todayHK = getTodayDateHK();
        if (!stu.artLevelProgress) stu.artLevelProgress = {};
        if (!stu.artLevelProgress._lifeChecks) stu.artLevelProgress._lifeChecks = {};
        if (stu.artLevelProgress._lifeChecks[conn.id] === todayHK) {
          showToast('🏠 今天已完成此連接詞的生活實戰打卡！');
          return;
        }
        stu.artLevelProgress._lifeChecks[conn.id] = todayHK;
        recordComplexProgress(stu, conn.id, 'life', `生活實戰打卡`, 2, { lifeChecks: 1 });
        render();
      });
    }

    // ---- Pet, 10 Pets Picker & Daily-Limited Nickname Editor ----
    document.querySelectorAll('[data-feed-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = getCurrentStudent();
        if ((stu.petHunger || 0) >= 100) {
          return showToast('🐾 寵物已經吃得很飽啦（飽足度 100%）！留起能量星買魔法帽或解鎖新地標吧！');
        }
        if (stu.stars < 2) return showToast('能量星不足 2 顆，請先完成練習以累積星星！');
        stu.stars -= 2;
        stu.petHunger = Math.min(100, stu.petHunger + 15);
        stu.petMood = Math.min(100, stu.petMood + 12);
        petHappyBoost = true;
        saveState();
        syncCurrentStudentToCloud();
        render();
        if (window.FungSFX) window.FungSFX.success();
        triggerSpellParticles([btn.dataset.emoji, '💖', '✨']);
        showToast(`🐾 寵物享用香噴噴的${btn.dataset.feedPet}後，開心極了！`);
        setTimeout(() => { petHappyBoost = false; }, 2000);
      });
    });

    document.querySelectorAll('[data-cast-spell]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = getCurrentStudent();
        if (stu.stars < 1) return showToast('能量星不足 1 顆，請先完成練習以累積星星！');
        stu.stars -= 1;
        stu.petMood = Math.min(100, stu.petMood + 8);
        saveState();
        syncCurrentStudentToCloud();
        if (window.FungSFX) {
          window.FungSFX.celebrate();
          window.FungSFX.burstConfetti(document.getElementById('pet-stage'), 24);
        }
        triggerSpellParticles(btn.dataset.castSpell === 'bubbles' ? ['🫧', '💧', '✨'] : ['⭐', '🌈', '✨', '🌟']);
        showToast('✨ 語言魔法施展成功，社區天空閃閃發光！', true);
      });
    });

    document.querySelectorAll('[data-buy-hat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = getCurrentStudent();
        const hat = state.hats.find((h) => h.id === btn.dataset.buyHat);
        if (!hat) return;
        if (stu.stars < hat.cost) return showToast(`需要 ${hat.cost} 顆能量星方可兌換「${hat.name}」！`);
        stu.stars -= hat.cost;
        stu.ownedHats.push(hat.id);
        stu.equippedHat = hat.id;
        saveState();
        syncCurrentStudentToCloud();
        render();
        if (window.FungSFX) {
          window.FungSFX.celebrate();
          window.FungSFX.burstConfetti(document.getElementById('pet-stage'), 22);
        }
        triggerSpellParticles(['✨', hat.icon, '🎉']);
        showToast(`🎩 已成功配戴「${hat.name}」！`, true);
      });
    });

    document.querySelectorAll('[data-equip-hat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        getCurrentStudent().equippedHat = btn.dataset.equipHat;
        saveState();
        syncCurrentStudentToCloud();
        render();
        if (window.FungSFX) window.FungSFX.success();
      });
    });

    document.querySelectorAll('[data-pick-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = getCurrentStudent();
        const pet = getPetMeta(btn.dataset.pickPet);
        stu.petId = pet.id;
        draftAnimal = pet.animal;
        saveState();
        syncCurrentStudentToCloud();
        render();
        if (window.FungSFX) {
          window.FungSFX.success();
          window.FungSFX.burstConfetti(document.getElementById('pet-stage'), 18);
        }
        triggerSpellParticles([pet.emoji, '✨', '💖']);
        showToast(`🐾 已切換魔法寵物為「${pet.name}」！`, true);
      });
    });

    document.querySelectorAll('[data-pick-adj]').forEach((btn) => {
      btn.addEventListener('click', () => { draftAdj = btn.dataset.pickAdj; render(); });
    });
    document.querySelectorAll('[data-pick-animal]').forEach((btn) => {
      btn.addEventListener('click', () => { draftAnimal = btn.dataset.pickAnimal; render(); });
    });

    const btnSyncAnimal = document.getElementById('btn-sync-pet-animal');
    if (btnSyncAnimal) {
      btnSyncAnimal.addEventListener('click', () => {
        const stu = getCurrentStudent();
        draftAnimal = getPetMeta(stu.petId).animal;
        render();
      });
    }

    const btnSaveNick = document.getElementById('btn-save-nickname');
    if (btnSaveNick) {
      btnSaveNick.addEventListener('click', () => {
        const stu = getCurrentStudent();
        const todayHK = getTodayDateHK();
        const lastNickDate = stu.lastNicknameChangeDate || (stu.artLevelProgress && stu.artLevelProgress._lastNickDate) || '';
        if (lastNickDate === todayHK) {
          return showToast('ℹ️ 每天最多可更改名稱一次，明天可以再次修改。');
        }
        stu.adjective = draftAdj || stu.adjective;
        stu.animal = draftAnimal || stu.animal;
        stu.lastNicknameChangeDate = todayHK;
        if (!stu.artLevelProgress) stu.artLevelProgress = {};
        stu.artLevelProgress._lastNickDate = todayHK;
        saveState();
        syncCurrentStudentToCloud();
        render();
        if (window.FungSFX) window.FungSFX.success();
        showToast(`✨ 已更新你的專屬名稱：${formatStudentDisplay(stu)}！（明天可再次修改）`, true);
      });
    }

    // ---- Task Map & MTR Station Modal events ----
    document.querySelectorAll('[data-open-station]').forEach((btn) => {
      btn.addEventListener('click', () => openStationModal(btn.dataset.openStation));
    });

    document.querySelectorAll('[data-unlock-lm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = getCurrentStudent();
        const lm = state.landmarks.find((l) => l.id === btn.dataset.unlockLm);
        if (!lm) return;
        if (stu.stars < lm.cost) return showToast(`尚欠 ${lm.cost - stu.stars} 顆能量星即可解鎖「${lm.name}」！`);
        stu.stars -= lm.cost;
        if (!stu.unlockedLandmarks.includes(lm.id)) stu.unlockedLandmarks.push(lm.id);
        stu.equippedBg = lm.id;
        saveState();
        syncCurrentStudentToCloud();
        render();
        if (window.FungSFX) {
          window.FungSFX.celebrate();
          window.FungSFX.burstConfetti(document.querySelector('.star-pill'), 28);
        }
        showToast(`恭喜解鎖「${lm.stationName || lm.name}」！`, true);
      });
    });
    document.querySelectorAll('[data-set-bg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        getCurrentStudent().equippedBg = btn.dataset.setBg;
        saveState();
        syncCurrentStudentToCloud();
        render();
        showToast('已乘搭港鐵帶領寵物前往此站！');
      });
    });

    // ---- WhatsApp-Style 1-to-1 Private Chat (Parent/Student side) ----
    const btnRefreshChat = document.getElementById('btn-refresh-chat');
    if (btnRefreshChat) {
      btnRefreshChat.addEventListener('click', () => {
        const stu = getCurrentStudent();
        if (stu) loadStudentChatThread(stu.code, true);
      });
    }

    const submitParentChat = () => {
      const stu = getCurrentStudent();
      const inputEl = document.getElementById('pm-text');
      if (!stu || !inputEl) return;
      const message = inputEl.value.trim();
      if (!message) return;
      const display = formatStudentDisplay(stu);
      const studentDisplay = `${display} (${stu.code})`;
      const nowHK = new Date(Date.now() + 8 * 3600 * 1000);
      const dateStr = `${nowHK.getUTCFullYear()}-${String(nowHK.getUTCMonth() + 1).padStart(2, '0')}-${String(nowHK.getUTCDate()).padStart(2, '0')} ${String(nowHK.getUTCHours()).padStart(2, '0')}:${String(nowHK.getUTCMinutes()).padStart(2, '0')}`;
      const msgObj = {
        id: 'msg-' + Date.now(),
        date: dateStr,
        code: stu.code,
        studentDisplay,
        topic: '家長',
        sender: 'parent',
        message,
        status: '未回覆'
      };
      state.parentMessages.push(msgObj);
      saveState();
      render();
      scrollWaChatToBottom();
      if (window.FungCloud && window.FungCloud.isConnected()) {
        window.FungCloud.sendPrivateMessage(msgObj).then((res) => {
          if (res && res.ok) showToast('私密訊息已直接送達馮Sir！', true);
          else showToast('私密訊息已保存，稍後自動同步！');
        });
      } else {
        showToast('私密訊息已傳送（僅你與馮Sir可見）！', true);
      }
    };

    const pmForm = document.getElementById('parent-msg-form');
    if (pmForm) {
      pmForm.addEventListener('submit', (e) => {
        e.preventDefault();
        submitParentChat();
      });
      const pmInput = document.getElementById('pm-text');
      if (pmInput) {
        pmInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
            e.preventDefault();
            submitParentChat();
          }
        });
      }
    }

    // ---- Admin Panel events ----
    const adminLoginForm = document.getElementById('admin-login-form');
    if (adminLoginForm) {
      adminLoginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const pwd = document.getElementById('admin-pin-input').value.trim();
        if (!pwd) return;
        if (window.FungCloud && window.FungCloud.isConnected()) {
          const btn = document.getElementById('btn-admin-submit');
          if (btn) { btn.disabled = true; btn.textContent = '雲端驗證中...'; }
          try {
            const res = await window.FungCloud.adminCall('admin_bootstrap', pwd, {});
            if (res && res.ok) {
              adminUnlocked = true;
              adminPasswordSession = pwd;
              if (Array.isArray(res.students) && res.students.length > 0) {
                res.students.forEach(upsertStudent);
              }
              if (Array.isArray(res.privateMessages)) {
                state.parentMessages = res.privateMessages.map((m) => ({
                  ...m,
                  code: normalizeCode(m.code),
                  sender: m.sender || (m.topic === '馮Sir回覆' ? 'therapist' : 'parent')
                }));
              }
              if (Array.isArray(res.practiceLogs)) {
                state.practiceLogs = res.practiceLogs.map((l) => ({ ...l, code: normalizeCode(l.code) }));
              }
              if (res.settings) Object.assign(state.settings, res.settings);
              saveState();
              render();
              showToast('雲端密碼驗證成功，歡迎回到馮Sir後台！', true);
            } else {
              showToast(`${(res && res.error) || '密碼不正確或雲端未回應'}`);
              if (btn) { btn.disabled = false; btn.textContent = '驗證並進入後台'; }
            }
          } catch (err) {
            showToast('雲端連線失敗，請檢查 Google Apps Script 網址。');
            if (btn) { btn.disabled = false; btn.textContent = '驗證並進入後台'; }
          }
          return;
        }

        const fallbackPin = (window.FUNG_CONFIG && window.FUNG_CONFIG.localDemoPin) || 'fung2026';
        if (pwd === fallbackPin) {
          adminUnlocked = true;
          adminPasswordSession = pwd;
          render();
          showToast('歡迎回到馮Sir專用管理後台！');
        } else {
          showToast(`密碼不正確（離線示範密碼：${fallbackPin}）`);
        }
      });
    }

    const btnAdminLock = document.getElementById('btn-admin-lock');
    if (btnAdminLock) {
      btnAdminLock.addEventListener('click', () => {
        adminUnlocked = false;
        adminPasswordSession = '';
        adminAssignTargetCode = null;
        adminCheckTargetCode = null;
        adminDrawerQrCode = null;
        if (!getCurrentStudent()) navigate('login');
        else render();
      });
    }

    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        adminSubTab = btn.dataset.adminTab;
        render();
        if (adminSubTab === 'messages') scrollWaChatToBottom();
      });
    });

    const stuSearchEl = document.getElementById('admin-stu-search');
    if (stuSearchEl) {
      stuSearchEl.addEventListener('input', () => {
        adminSearchCode = stuSearchEl.value;
        const curPos = stuSearchEl.selectionStart;
        render();
        const nextInput = document.getElementById('admin-stu-search');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(curPos, curPos);
        }
      });
    }

    const logSearchEl = document.getElementById('admin-log-search');
    if (logSearchEl) {
      logSearchEl.addEventListener('input', () => {
        adminLogSearch = logSearchEl.value;
        const curPos = logSearchEl.selectionStart;
        render();
        const nextInput = document.getElementById('admin-log-search');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(curPos, curPos);
        }
      });
    }

    document.querySelectorAll('[data-admin-grade]').forEach((btn) => {
      btn.addEventListener('click', () => { adminGradeFilter = btn.dataset.adminGrade; render(); });
    });
    document.querySelectorAll('[data-admin-kpi]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.adminKpi;
        adminStatusFilter = adminStatusFilter === val ? 'ALL' : val;
        render();
      });
    });
    document.querySelectorAll('[data-admin-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        adminStatusFilter = btn.dataset.adminStatus;
        render();
      });
    });
    document.querySelectorAll('[data-qr-grade]').forEach((btn) => {
      btn.addEventListener('click', () => { qrGradeFilter = btn.dataset.qrGrade; render(); });
    });
    const btnPrintQr = document.getElementById('btn-print-qr');
    if (btnPrintQr) btnPrintQr.addEventListener('click', () => window.print());

    const btnRefreshStudents = document.getElementById('btn-admin-refresh-students');
    if (btnRefreshStudents) btnRefreshStudents.addEventListener('click', () => refreshAdminCloudData(true));
    const btnRefreshLogs = document.getElementById('btn-admin-refresh-logs');
    if (btnRefreshLogs) btnRefreshLogs.addEventListener('click', () => refreshAdminCloudData(true));

    document.querySelectorAll('[data-open-assign]').forEach((btn) => {
      btn.addEventListener('click', () => {
        adminAssignTargetCode = btn.dataset.openAssign;
        adminCheckTargetCode = null;
        adminDrawerQrCode = null;
        adminSubTab = 'students';
        render();
      });
    });
    const btnCloseAssign = document.getElementById('btn-close-assign');
    if (btnCloseAssign) btnCloseAssign.addEventListener('click', () => { adminAssignTargetCode = null; adminDrawerQrCode = null; render(); });

    document.querySelectorAll('[data-open-check]').forEach((btn) => {
      btn.addEventListener('click', () => {
        adminCheckTargetCode = btn.dataset.openCheck;
        adminAssignTargetCode = null;
        adminDrawerQrCode = null;
        adminSubTab = 'students';
        render();
      });
    });
    const btnCloseCheck = document.getElementById('btn-close-check');
    if (btnCloseCheck) btnCloseCheck.addEventListener('click', () => { adminCheckTargetCode = null; adminDrawerQrCode = null; render(); });

    const readAssignFormSelections = (formEl) => {
      if (!formEl) return [];
      return Array.from(formEl.querySelectorAll('input[name="assign-target"]:checked')).map((el) => {
        const val = el.value;
        const lvSel = formEl.querySelector(`[data-level-for="${val}"]`);
        const lv = lvSel ? lvSel.value : '';
        return lv ? `${val}:${lv}` : val;
      });
    };

    const saveAssignedTargets = (targets, weeklyTargetVal, sendNotice = false) => {
      const targetStu = lookupStudentByCode(adminAssignTargetCode);
      if (!targetStu) return;
      targetStu.assignedTargets = targets;
      targetStu.weeklyCompletedTargets = [];
      targetStu.completedAssignedWeek = '';
      if (weeklyTargetVal) targetStu.weeklyTarget = Number(weeklyTargetVal);
      saveState();
      if (window.FungCloud && window.FungCloud.isConnected()) {
        window.FungCloud.adminCall('admin_update_student', adminPasswordSession, { student: targetStu });
      }
      if (sendNotice && targets.length > 0) {
        const noticeText = buildParentHomeworkNotice(targetStu, targets, weeklyTargetVal || targetStu.weeklyTarget || 3);
        sendTherapistMessageToStudent(targetStu, noticeText, '');
      }
      adminAssignTargetCode = null;
      adminDrawerQrCode = null;
      render();
      showToast(
        sendNotice && targets.length > 0
          ? `已更新 ${targetStu.code} 本週任務並傳送家長通知！`
          : `已更新 ${targetStu.code} 本週任務設定！`,
        true
      );
    };

    const assignForm = document.getElementById('admin-assign-form');
    if (assignForm) {
      assignForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const selected = readAssignFormSelections(assignForm);
        const wTarget = document.getElementById('assign-weekly-target').value;
        const chkMsg = document.getElementById('chk-assign-send-msg');
        const sendNotice = Boolean(chkMsg && chkMsg.checked);
        saveAssignedTargets(selected, wTarget, sendNotice);
      });
    }
    const btnClearAssign = document.getElementById('btn-clear-assign');
    if (btnClearAssign) {
      btnClearAssign.addEventListener('click', () => {
        const wTarget = document.getElementById('assign-weekly-target') ? document.getElementById('assign-weekly-target').value : 3;
        saveAssignedTargets([], wTarget, false);
      });
    }
    const btnCopyAssignNotice = document.getElementById('btn-copy-assign-notice');
    if (btnCopyAssignNotice && assignForm) {
      btnCopyAssignNotice.addEventListener('click', () => {
        const targetStu = lookupStudentByCode(adminAssignTargetCode);
        if (!targetStu) return;
        const selected = readAssignFormSelections(assignForm);
        const wTarget = document.getElementById('assign-weekly-target') ? document.getElementById('assign-weekly-target').value : targetStu.weeklyTarget;
        copyTextWithToast(buildParentHomeworkNotice(targetStu, selected, wTarget), '已複製課後練習通知（可直接貼上 WhatsApp / eClass）！');
      });
    }
    const btnToggleAssignQr = document.getElementById('btn-toggle-assign-qr');
    if (btnToggleAssignQr) {
      btnToggleAssignQr.addEventListener('click', () => {
        adminDrawerQrCode = adminDrawerQrCode === adminAssignTargetCode ? null : adminAssignTargetCode;
        const slot = document.getElementById('assign-qr-slot');
        const targetStu = lookupStudentByCode(adminAssignTargetCode);
        if (slot && targetStu) {
          slot.innerHTML = renderDrawerQrCardHTML(targetStu);
          if (window.FungIcons) window.FungIcons.hydrate(slot);
        } else {
          render();
        }
      });
    }

    const btnCheckCopyNotice = document.getElementById('btn-check-copy-notice');
    if (btnCheckCopyNotice) {
      btnCheckCopyNotice.addEventListener('click', () => {
        const targetStu = lookupStudentByCode(adminCheckTargetCode);
        if (targetStu) {
          copyTextWithToast(buildParentHomeworkNotice(targetStu), '已複製課後練習通知（含專屬快速登入連結）！');
        }
      });
    }
    const btnToggleCheckQr = document.getElementById('btn-toggle-check-qr');
    if (btnToggleCheckQr) {
      btnToggleCheckQr.addEventListener('click', () => {
        adminDrawerQrCode = adminDrawerQrCode === adminCheckTargetCode ? null : adminCheckTargetCode;
        const slot = document.getElementById('check-qr-slot');
        const targetStu = lookupStudentByCode(adminCheckTargetCode);
        if (slot && targetStu) {
          slot.innerHTML = renderDrawerQrCardHTML(targetStu);
          if (window.FungIcons) window.FungIcons.hydrate(slot);
        } else {
          render();
        }
      });
    }
    const btnCheckSendPraise = document.getElementById('btn-check-send-praise');
    if (btnCheckSendPraise) {
      btnCheckSendPraise.addEventListener('click', () => {
        const targetStu = lookupStudentByCode(adminCheckTargetCode);
        if (!targetStu) return;
        const disp = formatStudentDisplay(targetStu);
        const done = targetStu.weeklySessions || 0;
        const target = targetStu.weeklyTarget || 3;
        const msg = `【馮Sir讚賞鼓勵】${disp}本週已完成 ${done}/${target} 次家居練習，持續累積了 ${targetStu.stars} 顆語言能量星，表現非常值得嘉許！請繼續保持每天輕鬆練習 5 分鐘的好習慣。`;
        sendTherapistMessageToStudent(targetStu, msg, `已發送讚賞鼓勵給「${disp}」！`);
      });
    }
    const btnCheckSendRemind = document.getElementById('btn-check-send-remind');
    if (btnCheckSendRemind) {
      btnCheckSendRemind.addEventListener('click', () => {
        const targetStu = lookupStudentByCode(adminCheckTargetCode);
        if (!targetStu) return;
        const disp = formatStudentDisplay(targetStu);
        const assignedLabels = (targetStu.assignedTargets || []).map((t) => describeTarget(t).label);
        const targetStr = assignedLabels.length > 0 ? assignedLabels.join('、') : '發音魔法屋或故事小導演';
        const done = targetStu.weeklySessions || 0;
        const target = targetStu.weeklyTarget || 3;
        const msg = `【馮Sir溫馨提醒】${disp}本週練習進度為 ${done}/${target} 次。建議抽空陪小朋友完成「${targetStr}」只需約 5 分鐘，完成後別忘了照顧魔法小寵物喔！`;
        sendTherapistMessageToStudent(targetStu, msg, `已發送溫馨提醒給「${disp}」！`);
      });
    }

    // ---- Admin WhatsApp 2-way Inbox events ----
    document.querySelectorAll('[data-chat-code]').forEach((btn) => {
      btn.addEventListener('click', () => {
        adminActiveChatCode = btn.dataset.chatCode;
        render();
        scrollWaChatToBottom();
      });
    });

    const newChatSel = document.getElementById('admin-new-chat-code');
    if (newChatSel) {
      newChatSel.addEventListener('change', () => {
        if (newChatSel.value) {
          adminActiveChatCode = newChatSel.value;
          render();
          scrollWaChatToBottom();
        }
      });
    }

    const btnAdminRefreshInbox = document.getElementById('btn-admin-refresh-chat');
    if (btnAdminRefreshInbox) {
      btnAdminRefreshInbox.addEventListener('click', () => refreshAdminCloudData(true));
    }

    const submitAdminReply = () => {
      const replyEl = document.getElementById('admin-reply-text');
      if (!replyEl || !adminActiveChatCode) return;
      const text = replyEl.value.trim();
      if (!text) return;
      const normActiveCode = normalizeCode(adminActiveChatCode);
      const stuObj = lookupStudentByCode(normActiveCode);
      const stuDisp = stuObj ? `${formatStudentDisplay(stuObj)} (${stuObj.code})` : `編號 ${normActiveCode}`;
      const nowHK = new Date(Date.now() + 8 * 3600 * 1000);
      const dateStr = `${nowHK.getUTCFullYear()}-${String(nowHK.getUTCMonth() + 1).padStart(2, '0')}-${String(nowHK.getUTCDate()).padStart(2, '0')} ${String(nowHK.getUTCHours()).padStart(2, '0')}:${String(nowHK.getUTCMinutes()).padStart(2, '0')}`;
      const replyObj = {
        id: 'reply-' + Date.now(),
        date: dateStr,
        code: normActiveCode,
        studentDisplay: stuDisp,
        topic: '馮Sir回覆',
        sender: 'therapist',
        message: text,
        status: '已回覆'
      };
      state.parentMessages.forEach((m) => {
        if (normalizeCode(m.code) === normActiveCode && m.status !== '已回覆') {
          m.status = '已回覆';
        }
      });
      state.parentMessages.push(replyObj);
      saveState();
      render();
      scrollWaChatToBottom();

      if (window.FungCloud && window.FungCloud.isConnected()) {
        window.FungCloud.adminCall('admin_reply_message', adminPasswordSession, {
          code: normActiveCode,
          studentDisplay: stuDisp,
          message: text
        }).then((res) => {
          if (res && res.ok) {
            showToast('回覆已即時送達家長對話框！', true);
          } else {
            showToast('提示：請按 GOOGLE_SHEETS_SETUP.md 更新 Apps Script 版本以啟用雲端雙向回覆！');
          }
        }).catch(() => {
          showToast('回覆已暫存本機，請檢查雲端連線。');
        });
      } else {
        showToast('回覆已發送至學生「聯絡馮Sir」對話框！', true);
      }
    };

    const adminReplyForm = document.getElementById('admin-reply-form');
    if (adminReplyForm) {
      adminReplyForm.addEventListener('submit', (e) => {
        e.preventDefault();
        submitAdminReply();
      });
      const replyEl = document.getElementById('admin-reply-text');
      if (replyEl) {
        replyEl.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
            e.preventDefault();
            submitAdminReply();
          }
        });
      }
    }

    document.querySelectorAll('[data-toggle-msg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const msg = state.parentMessages.find((m) => m.id === btn.dataset.toggleMsg);
        if (msg) {
          msg.status = msg.status === '已跟進' ? '未回覆' : '已跟進';
          saveState();
          if (window.FungCloud && window.FungCloud.isConnected()) {
            window.FungCloud.adminCall('admin_toggle_message', adminPasswordSession, { id: msg.id });
          }
          render();
        }
      });
    });

    const addWordForm = document.getElementById('admin-add-word-form');
    if (addWordForm) {
      addWordForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const gid = document.getElementById('aw-group').value;
        const lvKey = document.getElementById('aw-level').value;
        const targetGrp = state.articulationGroups.find((g) => g.id === gid);
        if (!targetGrp) return;
        const targetLv = targetGrp.levels.find((l) => l.key === lvKey) || targetGrp.levels[0];
        const rawIndices = document.getElementById('aw-indices').value
          .split(',')
          .map((n) => Number(n.trim()))
          .filter((n) => !Number.isNaN(n) && n >= 0);

        const newWord = {
          id: 'cw-' + Date.now(),
          text: document.getElementById('aw-word').value.trim(),
          targetIndices: rawIndices.length > 0 ? rawIndices : [0],
          jyutping: document.getElementById('aw-jp').value.trim(),
          foilWord: document.getElementById('aw-foil').value.trim(),
          emoji: document.getElementById('aw-emoji').value.trim() || '✨',
          sentence: document.getElementById('aw-sent').value.trim(),
          imageUrl: document.getElementById('aw-img-url').value.trim(),
          audioUrl: document.getElementById('aw-aud-url').value.trim()
        };
        targetLv.items.push(newWord);
        saveState();
        if (window.FungCloud && window.FungCloud.isConnected()) {
          window.FungCloud.adminCall('admin_add_word', adminPasswordSession, {
            word: { ...newWord, groupId: gid, levelKey: lvKey }
          });
        }
        addWordForm.reset();
        showToast('已新增發音詞卡並即時上架！', true);
      });
    }

    const quoteForm = document.getElementById('admin-quote-form');
    if (quoteForm) {
      quoteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        state.settings.fungSirMessage = document.getElementById('aq-text').value.trim();
        saveState();
        if (window.FungCloud && window.FungCloud.isConnected()) {
          window.FungCloud.adminCall('admin_update_settings', adminPasswordSession, {
            settings: { fungSirMessage: state.settings.fungSirMessage }
          });
        }
        showToast('已更新首頁「馮Sir的話」公告！', true);
      });
    }

    const addResForm = document.getElementById('admin-add-res-form');
    if (addResForm) {
      addResForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const resObj = {
          id: 'res-' + Date.now(),
          category: '馮Sir推介',
          title: document.getElementById('ar-title').value.trim(),
          url: document.getElementById('ar-url').value.trim(),
          desc: document.getElementById('ar-desc').value.trim()
        };
        state.resources.unshift(resObj);
        saveState();
        if (window.FungCloud && window.FungCloud.isConnected()) {
          window.FungCloud.adminCall('admin_add_resource', adminPasswordSession, { resource: resObj });
        }
        addResForm.reset();
        showToast('已發佈新資源連結！', true);
      });
    }

    const cloudUrlForm = document.getElementById('admin-cloud-url-form');
    if (cloudUrlForm) {
      cloudUrlForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const url = document.getElementById('cloud-url-input').value.trim();
        window.FungCloud.setEndpoint(url);
        if (!url) {
          render();
          return showToast('已清除雲端網址，切換至本機模式。');
        }
        showToast('正在測試連線 Google Sheets...');
        try {
          const boot = await window.FungCloud.fetchBootstrap();
          if (boot && boot.ok) {
            applyBootstrapData(boot);
            showToast('連線並同步 Google Sheets 成功！', true);
          } else {
            showToast('連線失敗：請確認 Web App 權限設定為「所有人（Anyone）」。');
          }
        } catch (err) {
          showToast('無法連線該網址，請核對網址是否正確。');
        }
        render();
      });
    }

    const btnClearCloud = document.getElementById('btn-clear-cloud-url');
    if (btnClearCloud) {
      btnClearCloud.addEventListener('click', () => {
        window.FungCloud.setEndpoint('');
        render();
        showToast('已斷開雲端測試，返回本機模式。');
      });
    }

    const btnExportCsv = document.getElementById('btn-export-csv');
    if (btnExportCsv) {
      btnExportCsv.addEventListener('click', () => {
        const rows = [['學生編號', '年級', '顯示名稱', '寵物', '本週指定任務', '本週完成次數', '本週目標', '總練習次數', '能量星', '故事完成', '已解鎖地標']];
        state.students.forEach((s) => {
          rows.push([
            s.code,
            s.grade,
            formatStudentDisplay(s),
            getPetMeta(s.petId).name,
            (s.assignedTargets || []).join('|') || '全部開放',
            s.weeklySessions || 0,
            s.weeklyTarget || 3,
            s.totalSessions,
            s.stars,
            s.narrativeDone || 0,
            s.unlockedLandmarks.length
          ]);
        });
        const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
        a.download = 'fung-sir-118-students-progress.csv';
        a.click();
        showToast('已匯出學生進度 CSV 報告！');
      });
    }

    const btnExportJson = document.getElementById('btn-export-json');
    if (btnExportJson) {
      btnExportJson.addEventListener('click', () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
        a.download = 'fung-sir-st-backup-v3.json';
        a.click();
        showToast('已匯出完整備份 JSON！');
      });
    }

    const btnResetDemo = document.getElementById('btn-reset-demo');
    if (btnResetDemo) {
      btnResetDemo.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEY);
        state = loadState();
        saveState();
        render();
        showToast('已重設為初始學生預設資料！');
      });
    }
  }

  function scrollWaChatToBottom() {
    requestAnimationFrame(() => {
      const box = document.getElementById('wa-chat-scroll');
      if (box) box.scrollTop = box.scrollHeight;
    });
  }

  async function loadStudentChatThread(code, showNotice = false) {
    const normCode = normalizeCode(code);
    if (!normCode || !window.FungCloud || !window.FungCloud.isConnected()) return;
    chatSyncLoading = true;
    try {
      const res = await window.FungCloud.fetchChatThread(normCode);
      if (res && res.ok && Array.isArray(res.messages)) {
        const otherMsgs = state.parentMessages.filter((m) => normalizeCode(m.code) !== normCode);
        const normalized = res.messages.map((m) => ({
          ...m,
          code: normalizeCode(m.code || normCode),
          sender: m.sender || (m.topic === '馮Sir回覆' ? 'therapist' : 'parent')
        }));
        state.parentMessages = [...otherMsgs, ...normalized];
        saveState();
        if (currentTab === 'contact') {
          render();
          scrollWaChatToBottom();
        } else if (currentTab === 'home' && normalized.some((m) => m.sender === 'therapist')) {
          render();
        }
        if (showNotice) showToast('已同步最新對話紀錄！', true);
      } else if (showNotice) {
        showToast('已顯示最新對話紀錄（如未見馮Sir回覆，請先更新 Apps Script 版本）。');
      }
    } catch (e) {
      if (showNotice) showToast('同步對話失敗，請檢查網絡連線。');
    } finally {
      chatSyncLoading = false;
    }
  }

  function applyBootstrapData(boot) {
    if (!boot || !boot.ok) return;
    if (boot.settings && boot.settings.fungSirMessage) {
      state.settings.fungSirMessage = boot.settings.fungSirMessage;
    }
    if (Array.isArray(boot.articles) && boot.articles.length > 0) state.parentArticles = boot.articles;
    if (Array.isArray(boot.resources) && boot.resources.length > 0) state.resources = boot.resources;
    if (Array.isArray(boot.leaderboard)) {
      state.cloudLeaderboard = boot.leaderboard.filter((row) => row.grade !== '試用' && row.code !== '03489');
    }
    if (Array.isArray(boot.customWords)) {
      boot.customWords.forEach((w) => {
        const g = state.articulationGroups.find((grp) => grp.id === w.groupId);
        if (!g) return;
        const lv = g.levels.find((l) => l.key === w.levelKey) || g.levels[2];
        if (!lv.items.some((it) => it.id === w.id)) {
          lv.items.push(w);
        }
      });
    }
    saveState();
  }

  // ---------- Boot ----------
  function init() {
    if (window.FungIcons) window.FungIcons.hydrate(document);
    const headerMascot = document.getElementById('header-mascot');
    if (headerMascot) headerMascot.innerHTML = window.FungArt.getFungSirMedia('happy');

    let savedLargeFont = false;
    try {
      savedLargeFont = localStorage.getItem(LARGE_FONT_KEY) === '1';
    } catch (e) {}
    if (savedLargeFont) {
      document.body.classList.add('large-font');
    }

    if ('speechSynthesis' in window) {
      pickHkVoice();
      window.speechSynthesis.onvoiceschanged = pickHkVoice;
    }

    document.querySelectorAll('.site-header [data-nav], #mobile-bottom-nav [data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.nav));
    });

    const btnStuProfile = document.getElementById('btn-student-profile');
    if (btnStuProfile) btnStuProfile.addEventListener('click', () => navigate('pet'));

    const btnQuickPet = document.getElementById('btn-quick-pet');
    if (btnQuickPet) btnQuickPet.addEventListener('click', () => navigate('pet'));

    const btnWeekly = document.getElementById('btn-weekly-progress');
    if (btnWeekly) btnWeekly.addEventListener('click', openWeeklyModal);

    const btnMobileParent = document.getElementById('btn-mobile-parent-menu');
    if (btnMobileParent) btnMobileParent.addEventListener('click', openParentQuickModal);

    const btnSyncStatus = document.getElementById('btn-sync-status');
    if (btnSyncStatus) {
      btnSyncStatus.addEventListener('click', () => {
        if (loadPendingSync().length > 0) {
          flushPendingSyncQueue(true);
        } else {
          showToast('☁️ 雲端進度已是最新狀態！');
        }
      });
    }

    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) btnLogout.addEventListener('click', logoutToGate);

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const el = document.getElementById(btn.dataset.closeModal);
        if (el) el.hidden = true;
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.hidden = true;
      });
    });

    const fontToggle = document.getElementById('btn-font-toggle');
    if (fontToggle) {
      fontToggle.setAttribute('aria-pressed', String(document.body.classList.contains('large-font')));
      fontToggle.addEventListener('click', () => {
        const on = document.body.classList.toggle('large-font');
        try {
          localStorage.setItem(LARGE_FONT_KEY, on ? '1' : '0');
        } catch (e) {}
        fontToggle.setAttribute('aria-pressed', String(on));
        showToast(on ? '已開啟護眼大字體模式' : '已恢復標準字體');
      });
    }

    const sfxToggle = document.getElementById('btn-sfx-toggle');
    const syncSfxButtonUI = () => {
      if (!sfxToggle || !window.FungSFX) return;
      const muted = window.FungSFX.isMuted();
      sfxToggle.setAttribute('aria-pressed', String(!muted));
      sfxToggle.innerHTML = ico(muted ? 'sound-off' : 'sound-on');
      sfxToggle.title = muted ? '遊戲音效：已靜音（點擊開啟）' : '遊戲音效：開啟中（點擊靜音）';
    };
    syncSfxButtonUI();
    if (sfxToggle) {
      sfxToggle.addEventListener('click', () => {
        if (!window.FungSFX) return;
        const nowMuted = window.FungSFX.toggleMute();
        syncSfxButtonUI();
        showToast(nowMuted ? '🔇 已靜音遊戲音效（朗讀語音不受影響）' : '🔊 已開啟溫和遊戲音效');
      });
    }

    document.addEventListener('click', (e) => {
      if (!window.FungSFX) return;
      const hit = e.target && e.target.closest
        ? e.target.closest('.nav-tab, .mb-tab, .dash-tile:not(.dash-tile-soon), .sound-pill, .level-tab, .mtr-station-node, .cs-conn-pill, .cs-step-tab, .cs-fade-tab, .cs-block-chip')
        : null;
      if (hit) window.FungSFX.tap();
    });

    window.addEventListener('online', () => {
      updateSyncStatusUI();
      if (window.FungCloud && window.FungCloud.isConnected()) {
        flushPendingSyncQueue(true);
      }
    });

    const urlParams = new URLSearchParams(window.location.search);
    const qrCode = urlParams.get('code');
    const qrDigits = qrCode ? qrCode.replace(/\D/g, '').slice(0, 5) : '';
    const qrNorm = qrDigits ? normalizeCode(qrDigits) : '';
    if (qrCode) {
      try {
        window.history.replaceState({}, '', window.location.pathname + window.location.hash);
      } catch (e) {}
    }
    if (qrNorm && !activeStudentCode) {
      loginInputVal = qrNorm;
    }

    updateHeaderUI();
    updateSyncStatusUI();
    render();
    if (qrNorm && activeStudentCode && qrNorm !== activeStudentCode) {
      openQrSwitchModal(qrNorm);
    }
    if (currentTab === 'contact' && activeStudentCode) {
      loadStudentChatThread(activeStudentCode, false);
      scrollWaChatToBottom();
    }

    if (window.FungCloud && window.FungCloud.isConnected()) {
      flushPendingSyncQueue(true);
      window.FungCloud.fetchBootstrap().then((boot) => {
        if (boot && boot.ok) {
          applyBootstrapData(boot);
          render();
        }
      });
      if (qrNorm && !activeStudentCode) {
        window.FungCloud.fetchStudent(qrNorm).then((res) => {
          if (res && res.ok && res.student) {
            mergeCloudStudentSafely(res.student);
            saveState();
            render();
          }
        });
      } else if (qrNorm && activeStudentCode && qrNorm !== activeStudentCode) {
        window.FungCloud.fetchStudent(qrNorm).then((res) => {
          if (res && res.ok && res.student) {
            mergeCloudStudentSafely(res.student);
            saveState();
            const modalEl = document.getElementById('qr-switch-modal');
            if (modalEl && !modalEl.hidden) openQrSwitchModal(qrNorm);
          }
        });
      } else if (currentTab === 'login') {
        loadRecentCodes().slice(0, 2).forEach((rc) => {
          window.FungCloud.fetchStudent(rc).then((res) => {
            if (res && res.ok && res.student) {
              mergeCloudStudentSafely(res.student);
              saveState();
              if (currentTab === 'login') render();
            }
          });
        });
      }
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
