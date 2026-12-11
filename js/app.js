/**
 * 馮Sir魔法言語小天地 v3.2 — 主應用引擎（全書面語）
 * 支援：5 位學生編號與 QR 自動登入、分類導覽列與登出鍵、本週專注任務與「全部練習」解鎖、
 * 8 組×6 級×每級 5 題粵語發音（連口腔側面舌位圖、音韻意識挑戰與每題 5 下計數器）、
 * 6 個分級香港故事（附 SpLD 全介面朗讀）、10 款寵物與每日限改一次名稱、單向私密聯絡馮Sir、Google Sheets 實時同步與 A4 QR 通行證。
 */
(function () {
  const STORAGE_KEY =
    window.FUNG_CONFIG && window.FUNG_CONFIG.appsScriptUrl
      ? 'fung_sir_st_hub_state_v3_cloud'
      : 'fung_sir_st_hub_state_v3';
  const SESSION_KEY = 'fung_sir_active_code_v3';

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
          parsed.students.forEach(ensureStudentWeekFresh);
          return parsed;
        }
      }
    } catch (e) {}
    base.students.forEach(ensureStudentWeekFresh);
    return base;
  }

  let state = loadState();
  let activeStudentCode = null;
  try {
    const savedCode = sessionStorage.getItem(SESSION_KEY);
    if (savedCode && state.students.some((s) => s.code === savedCode)) {
      activeStudentCode = savedCode;
    }
  } catch (e) {}

  let currentTab = activeStudentCode ? 'home' : 'login';
  let loginInputVal = '';
  let adminUnlocked = false;
  let adminPasswordSession = '';
  let adminSubTab = 'students';
  let adminSearchCode = '';
  let adminGradeFilter = 'ALL';
  let adminAssignTargetCode = null;
  let qrGradeFilter = 'ALL';

  // Articulation runtime state
  let artGroupId = state.articulationGroups[0].id;
  let artLevelKey = state.articulationGroups[0].levels[0].key;
  let artMode = 'practice';
  let artCardIdx = 0;
  let artSprintDone = 0;
  let artRepCount = 0;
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

  // Audio playback & Local Recorder state (100% on-device privacy)
  let activeAudioPlayer = null;
  let mediaRecorder = null;
  let audioChunks = [];
  let isRecording = false;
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
    ensureStudentWeekFresh(stuObj);
    const idx = state.students.findIndex((s) => s.code === String(stuObj.code));
    if (idx >= 0) {
      state.students[idx] = { ...state.students[idx], ...stuObj };
    } else {
      state.students.push(stuObj);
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
    showToast(`✨ 獲得 +${amount} 語言能量星！${reasonText || ''}`, true);
  }

  function syncCurrentStudentToCloud(logEntry = null) {
    const stu = getCurrentStudent();
    if (!stu || !window.FungCloud || !window.FungCloud.isConnected()) return;
    window.FungCloud.syncStudent(stu, logEntry).then((res) => {
      if (res && res.ok && res.student) {
        upsertStudent(res.student);
        saveState();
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

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---------- Cantonese Audio Player (MP3 first, seamless Web Speech fallback) ----------
  function speakCantonese(text, rate = 0.92) {
    if (!('speechSynthesis' in window)) {
      showToast('此瀏覽器暫不支援語音朗讀，請使用 Safari 或 Chrome。');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const hkVoice =
      voices.find((v) => /zh-HK/i.test(v.lang)) ||
      voices.find((v) => /yue|cantonese|hong kong/i.test(v.name + v.lang)) ||
      voices.find((v) => /zh-TW|zh/i.test(v.lang));
    if (hkVoice) utter.voice = hkVoice;
    utter.lang = 'zh-HK';
    utter.rate = rate;
    utter.pitch = 1.03;
    window.speechSynthesis.speak(utter);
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
  }

  function playAudioClip(audioKey, fallbackText, rate = 1.0, customUrl = '') {
    stopAllPlayback();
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

  // ---------- Local Voice Recorder (iOS Safari audio/mp4 compatible) ----------
  async function toggleLocalRecord(target) {
    if (isRecording) {
      if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
      isRecording = false;
      render();
      return;
    }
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
      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) audioChunks.push(e.data);
      };
      mediaRecorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const mime = (mediaRecorder && mediaRecorder.mimeType) || supportedMime || 'audio/mp4';
        const blob = new Blob(audioChunks, { type: mime });
        if (lastRecordingUrl) URL.revokeObjectURL(lastRecordingUrl);
        lastRecordingUrl = URL.createObjectURL(blob);
        showToast('🎙️ 錄音完成！點擊「聽回自己的聲音」即可播放（100% 留存於本機）。');
        render();
      };
      mediaRecorder.start();
      isRecording = true;
      render();
    } catch (err) {
      showToast('未取得咪高峰權限，仍可照常跟讀並點擊評分！');
    }
  }

  function playLocalRecording() {
    if (!lastRecordingUrl) return;
    new Audio(lastRecordingUrl).play().catch(() => showToast('播放錄音失敗，請重新錄音再試。'));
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
    return { label: targetRaw, type: 'other', baseId, levelKey };
  }

  function getMissionState(stu) {
    if (!stu) {
      return {
        hasMission: false,
        assigned: [],
        completedSet: new Set(),
        allCompleted: true,
        isRestricted: false,
        needsArticulation: true,
        needsNarrative: true,
        allowedArtGroups: new Set(state.articulationGroups.map((g) => g.id)),
        allowedStories: new Set(state.stories.map((s) => s.id))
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
        allowedArtGroups: new Set(state.articulationGroups.map((g) => g.id)),
        allowedStories: new Set(state.stories.map((s) => s.id))
      };
    }

    const allowedArtGroups = new Set();
    const allowedStories = new Set();
    let needsArticulation = false;
    let needsNarrative = false;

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
      allowedArtGroups,
      allowedStories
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
        (activityType === 'narrative' && (parsed.baseId === 'narrative' || parsed.baseId === targetId));
      if (match && !stu.weeklyCompletedTargets.includes(raw)) {
        stu.weeklyCompletedTargets.push(raw);
        touched = true;
      }
    });

    const allNowDone = assigned.every((t) => stu.weeklyCompletedTargets.includes(t));
    if (allNowDone && !wasDone) {
      stu.completedAssignedWeek = getHKWeekKey();
      showToast('🎉 本週指定任務已完成！已解鎖「全部練習」自由探索！', true);
      return true;
    }
    return touched;
  }

  // ---------- Header & Navigation ----------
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

    const mission = getMissionState(stu);
    document.querySelectorAll('[data-mission-guard]').forEach((el) => {
      const guard = el.dataset.missionGuard;
      if (guard === 'articulation') el.hidden = stu ? !mission.needsArticulation : false;
      else if (guard === 'narrative') el.hidden = stu ? !mission.needsNarrative : false;
    });

    if (stu) {
      const pet = getPetMeta(stu.petId);
      const label = document.getElementById('current-student-label');
      const petEmojiEl = document.getElementById('header-pet-emoji');
      const starNum = document.getElementById('header-star-count');
      const weeklyEl = document.getElementById('header-weekly-label');
      if (label) label.textContent = formatStudentDisplay(stu);
      if (petEmojiEl) petEmojiEl.textContent = pet.emoji;
      if (starNum) starNum.textContent = stu.stars;
      if (weeklyEl) {
        const done = stu.weeklySessions || 0;
        const target = stu.weeklyTarget || 3;
        weeklyEl.textContent = done >= target ? `本週 ${done}/${target} ✅` : `本週 ${done}/${target}`;
      }
    } else if (currentTab === 'admin') {
      const label = document.getElementById('current-student-label');
      const starNum = document.getElementById('header-star-count');
      const weeklyEl = document.getElementById('header-weekly-label');
      if (label) label.textContent = '馮Sir 管理模式';
      if (starNum) starNum.textContent = '⚙️';
      if (weeklyEl) weeklyEl.textContent = '管理後台';
    }

    document.querySelectorAll('.nav-tab, .mb-tab').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.nav === currentTab);
    });
  }

  function resetCardRuntimeState() {
    artRepCount = 0;
    awarenessFoundIndices = new Set();
    awarenessWrongIdx = null;
  }

  function loginWithStudent(stu) {
    ensureStudentWeekFresh(stu);
    activeStudentCode = stu.code;
    draftAdj = stu.adjective;
    draftAnimal = stu.animal;
    try {
      sessionStorage.setItem(SESSION_KEY, stu.code);
    } catch (e) {}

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

    navigate('home');
    showToast(`✨ 歡迎回來，${formatStudentDisplay(stu)}！`, true);

    if (window.FungCloud && window.FungCloud.isConnected()) {
      window.FungCloud.fetchStudent(stu.code).then((res) => {
        if (res && res.ok && res.student) {
          upsertStudent(res.student);
          saveState();
          render();
        }
      });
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
    }
    if (stu && tab === 'narrative') {
      const m = getMissionState(stu);
      if (m.isRestricted && !m.allowedStories.has(narrativeStoryId) && m.allowedStories.size > 0) {
        initNarrativeStory([...m.allowedStories][0]);
      }
    }
    currentTab = tab;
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------- VIEW 0: STUDENT LOGIN GATE ----------
  function renderLoginMatchHTML(codeRaw) {
    const trimmed = String(codeRaw || '').trim();
    if (!trimmed) {
      return `<p style="margin:12px 0 0;font-size:0.86rem;color:var(--ink-500);text-align:center;">輸入手冊上的 5 位學生編號（或掃描 QR 通行證）後，下方會顯示你的魔法寵物及專屬名稱！</p>`;
    }
    const stu = lookupStudentByCode(trimmed);
    if (!stu) {
      return `
        <div class="privacy-callout" style="margin-top:14px;background:var(--rose-100);border-color:#fecdd3;color:var(--rose-600);text-align:center;">
          🔍 找不到 5 位學生編號「${escapeHtml(trimmed)}」，請核對通行證或向馮Sir查詢！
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
          <p style="margin:0 0 12px;font-size:0.86rem;color:var(--ink-500);">
            ⭐ ${stu.stars} 顆能量星 · 📅 本週完成 ${stu.weeklySessions}/${stu.weeklyTarget} 次
          </p>
          <button type="button" class="btn btn-primary" id="btn-enter-home" style="width:100%;">
            ✨ 進入魔法小天地首頁 ➡️
          </button>
        </div>
      </div>
    `;
  }

  function renderLoginGate() {
    const sampleCodes = ['26111', '26211', '26311', '26411', '26511', '26621'];
    const demoPills = sampleCodes
      .map((code) => {
        const s = lookupStudentByCode(code);
        const label = s ? `${code} (${s.grade})` : code;
        return `
        <button type="button" class="word-chip-btn ${loginInputVal.trim() === code ? 'is-active' : ''}" data-demo-code="${code}">
          ${label}
        </button>`;
      })
      .join('');

    const cloudPill = window.FungCloud && window.FungCloud.isConnected()
      ? '<span class="portal-tag tag-mint">🟢 雲端即時同步已連接</span>'
      : '<span class="portal-tag tag-sky">🏫 全校 118 個匿名編號已就緒</span>';

    return `
      <section class="login-shell">
        <div class="card card-sky">
          <div class="login-hero-head">
            <div class="login-avatar">
              ${window.FungArt.getFungSirMedia('happy')}
            </div>
            <span class="portal-tag tag-sky">💬 校本言語治療 · 家居訓練任務</span>
            <h1 style="margin:4px 0 0;font-size:1.55rem;color:var(--ink-900);">歡迎來到魔法言語小天地</h1>
            <p style="margin:0;color:var(--ink-500);font-size:0.94rem;">
              請輸入你的 <strong>5 位學生編號</strong>（或用相機掃描專屬 QR 通行證），核對寵物及名稱後即可進入！
            </p>
            ${cloudPill}
          </div>

          <form id="login-gate-form" style="margin-top:18px;">
            <label for="login-code-input" style="display:block;font-weight:800;margin-bottom:8px;text-align:center;color:var(--sky-700);">
              🎒 輸入 5 位學生編號（例如 26001）
            </label>
            <input
              id="login-code-input"
              class="login-code-input"
              type="text"
              inputmode="numeric"
              pattern="[0-9]*"
              maxlength="5"
              autocomplete="off"
              placeholder="輸入 5 位學生編號（如 26001）"
              value="${escapeHtml(loginInputVal)}"
            />
          </form>

          <div style="margin-top:12px;text-align:center;">
            <small style="color:var(--ink-500);font-weight:700;">快速試用各級示範編號（P1–P6）：</small>
            <div class="demo-code-pills">${demoPills}</div>
          </div>

          <div id="login-match-slot">
            ${renderLoginMatchHTML(loginInputVal)}
          </div>
        </div>

        <div style="text-align:center;">
          <button type="button" class="btn btn-outline btn-sm" data-nav="admin">
            ⚙️ 馮Sir 治療師管理後台登入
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
        <section class="mission-banner is-done" aria-label="本週任務已完成">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <strong style="font-size:1.06rem;color:var(--mint-600);">🎉 本週指定任務已完成！已解鎖「全部練習」自由探索！</strong>
              <p style="margin:4px 0 0;font-size:0.9rem;color:var(--ink-700);">你現在可以自由選擇發音魔法屋 8 組粵語音組，或挑戰 6 個香港社區故事，繼續累積能量星照顧寵物。</p>
            </div>
            <span class="portal-tag tag-mint">✅ 本週指定任務達標</span>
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
              ${done ? '✅' : '🗣️'} ${escapeHtml(info.label)}${done ? '（已完成）' : ' ➡️'}
            </button>
          `;
        }
        if (info.type === 'narrative') {
          return `
            <button type="button" class="btn ${done ? 'btn-mint' : 'btn-sun'} btn-sm" data-launch-story="${escapeHtml(info.baseId)}">
              ${done ? '✅' : '📖'} ${escapeHtml(info.label)}${done ? '（已完成）' : ' ➡️'}
            </button>
          `;
        }
        return `<span class="portal-tag tag-sun">${escapeHtml(info.label)}</span>`;
      })
      .join('');

    return `
      <section class="mission-banner" aria-label="馮Sir本週任務">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;">
          <div>
            <span class="portal-tag tag-sun">🎯 專注目標模式</span>
            <h2 style="margin:6px 0 4px;font-size:1.15rem;color:var(--ink-900);">🎯 馮Sir本週任務（完成後即可解鎖「全部練習」！）</h2>
            <p style="margin:0;font-size:0.9rem;color:var(--ink-700);">
              為協助你更專心完成練習，系統已先為你開啟本週指定的訓練目標；完成一次指定任務後，即可解鎖其他趣味練習關卡。
            </p>
          </div>
          <button type="button" class="speak-inline-btn" data-speak-text="馮Sir本週任務。請先完成以下指定的訓練目標，完成後即可解鎖全部練習關卡。">🔊 聽提示</button>
        </div>
        <div class="mission-actions">${actionButtons}</div>
      </section>
    `;
  }

  function renderHome() {
    const stu = getCurrentStudent();
    const pet = getPetMeta(stu.petId);
    const display = formatStudentDisplay(stu);
    const mission = getMissionState(stu);

    // Top 10 Leaderboard（匿名動物名稱，絕不顯示學生編號）
    let leaderboardSource = Array.isArray(state.cloudLeaderboard) && state.cloudLeaderboard.length > 0
      ? state.cloudLeaderboard.map((row) => ({ ...row, _isCloud: true }))
      : state.students.map((s) => ({
          _code: s.code,
          grade: s.grade,
          adjective: s.adjective,
          animal: s.animal,
          petId: s.petId,
          weeklySessions: s.weeklySessions || 0,
          weeklyTarget: s.weeklyTarget || 3,
          totalSessions: s.totalSessions || 0,
          stars: s.stars || 0
        }));

    leaderboardSource.sort((a, b) => {
      if ((b.weeklySessions || 0) !== (a.weeklySessions || 0)) return (b.weeklySessions || 0) - (a.weeklySessions || 0);
      if ((b.totalSessions || 0) !== (a.totalSessions || 0)) return (b.totalSessions || 0) - (a.totalSessions || 0);
      return (b.stars || 0) - (a.stars || 0);
    });

    const myDisplay = formatStudentDisplay(stu);
    const top10 = leaderboardSource.slice(0, 10);
    const myRankIdx = leaderboardSource.findIndex((row) =>
      row._code ? row._code === stu.code : `${row.grade} - ${row.adjective}的${row.animal}` === myDisplay
    );
    const showExtraMe = myRankIdx >= 10 || myRankIdx === -1;

    const lbRowHTML = (row, rankNum, isMe) => {
      const rPet = getPetMeta(row.petId);
      const rDisp = `${row.grade} - ${row.adjective}的${row.animal}`;
      return `
        <div class="lb-row ${isMe ? 'is-me' : ''}">
          <div class="lb-left">
            <span class="lb-rank">${rankNum === 1 ? '👑' : rankNum}</span>
            <span style="font-size:1.25rem;">${rPet.emoji}</span>
            <div>
              <strong>${escapeHtml(rDisp)}</strong>
              ${isMe ? '<span class="portal-tag tag-sun" style="margin-left:6px;">你自己</span>' : ''}
            </div>
          </div>
          <span style="font-weight:800;color:var(--sky-700);font-size:0.86rem;">
            本週 ${row.weeklySessions || 0}/${row.weeklyTarget || 3} · 總計 ${row.totalSessions || 0}次 · ⭐${row.stars || 0}
          </span>
        </div>
      `;
    };

    const weeklyDone = stu.weeklySessions || 0;
    const weeklyTarget = stu.weeklyTarget || 3;

    // 將馮Sir的話按自然句號分段（若未手動換行）令版面整齊不出現零碎斷句
    const rawMsg = String(state.settings.fungSirMessage || '');
    const formattedMsg = rawMsg.includes('\n')
      ? rawMsg
      : rawMsg.replace(/([！。？])(?=[^\n])/g, '$1\n').trim();

    return `
      <!-- 1. 頂部：馮Sir的話 -->
      <section class="card card-sky">
        <div class="hero-grid">
          <div>
            <span class="hero-badge">${pet.emoji} 你好，${escapeHtml(display)}！</span>
            <h1 class="hero-title">歡迎來到今日的香港語言魔法任務！</h1>
            <div class="fung-quote-box">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <div class="fung-quote-label">💬 馮Sir的話（言語治療師最新訊息）</div>
                <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(rawMsg)}">🔊 朗讀</button>
              </div>
              <p class="fung-quote-text">${escapeHtml(formattedMsg)}</p>
            </div>
            <div class="action-row">
              <span class="portal-tag ${weeklyDone >= weeklyTarget ? 'tag-mint' : 'tag-sun'}">
                📅 本週進度：已完成 ${weeklyDone} / ${weeklyTarget} 次 ${weeklyDone >= weeklyTarget ? '🎉 已達標！' : '（繼續加油！）'}
              </span>
              <button type="button" class="btn btn-soft btn-sm" id="home-open-weekly">查看本週詳細進度</button>
            </div>
          </div>

          <div class="hero-mascot-wrap">
            <div class="hero-mascot-frame">
              ${window.FungArt.getFungSirMedia('happy')}
            </div>
            <span class="mascot-caption">馮Sir · 言語治療師</span>
          </div>
        </div>
      </section>

      <!-- 2. 個人化本週任務置頂提示 -->
      ${renderMissionBannerHTML(stu, mission)}

      <!-- 3. 中間：圓邊方格 Dashboard + Phase 2 即將推出預告 -->
      <section aria-label="功能導覽方格">
        <div class="section-head">
          <div>
            <h2 class="section-title">🧭 魔法功能主控台</h2>
            <p class="section-sub">
              ${mission.isRestricted ? '目前正開啟「專注目標模式」，完成上述指定任務後將顯示全部練習方格。' : '家長及同學可直接點選以下方格，前往各項訓練及資訊頁面。'}
            </p>
          </div>
        </div>

        <div class="dashboard-grid">
          <button type="button" class="dash-tile dash-tile-sky" data-nav="articulation" ${mission.isRestricted && !mission.needsArticulation ? 'hidden' : ''}>
            <div class="dash-tile-top">
              <span class="dash-icon-box">🗣️</span>
              <span class="portal-tag tag-sky">8 音組 · 6 級 × 5 題</span>
            </div>
            <h3 class="dash-title">發音魔法屋</h3>
            <p class="dash-desc">/g-/ /z-/ /d-/ /-n/ /k-/ /s-/ /c-/ /-m/，附口腔舌位圖、目標字辨識與 5 次練習計數器。</p>
            <span class="dash-cta">進入練習 (+3⭐) ➡️</span>
          </button>

          <button type="button" class="dash-tile dash-tile-sun" data-nav="narrative" ${mission.isRestricted && !mission.needsNarrative ? 'hidden' : ''}>
            <div class="dash-tile-top">
              <span class="dash-icon-box">📖</span>
              <span class="portal-tag tag-sun">6 個分級故事</span>
            </div>
            <h3 class="dash-title">故事小導演</h3>
            <p class="dash-desc">初階句式積木、中階與進階 6 格故事排圖，配備全介面廣東話讀題與本機錄音。</p>
            <span class="dash-cta">開始排故事 (+5⭐) ➡️</span>
          </button>

          <button type="button" class="dash-tile dash-tile-sun" data-nav="pet">
            <div class="dash-tile-top">
              <span class="dash-icon-box">${pet.emoji}</span>
              <span class="portal-tag tag-sun">10 寵物 · 20 形容詞</span>
            </div>
            <h3 class="dash-title">我的魔法寵物與改名</h3>
            <p class="dash-desc">目前夥伴：${escapeHtml(pet.name)}。餵食香港小食、更換帽飾、挑選寵物及修改專屬名稱。</p>
            <span class="dash-cta">探望我的寵物 ➡️</span>
          </button>

          <button type="button" class="dash-tile dash-tile-mint" data-nav="map">
            <div class="dash-tile-top">
              <span class="dash-icon-box">🗺️</span>
              <span class="portal-tag tag-mint">已解鎖 ${stu.unlockedLandmarks.length}/${state.landmarks.length}</span>
            </div>
            <div class="dash-tile-preview">${window.FungArt.getLandmarkThumbMedia('cafe')}</div>
            <h3 class="dash-title">香港魔法社區地圖</h3>
            <p class="dash-desc">累積語言能量星，逐一解鎖旺角茶餐廳、叮叮車站、維港渡輪與太平山頂！</p>
            <span class="dash-cta">探索香港地標 ➡️</span>
          </button>

          <button type="button" class="dash-tile dash-tile-sky" data-nav="parents">
            <div class="dash-tile-top">
              <span class="dash-icon-box">📚</span>
              <span class="portal-tag tag-sky">Tier 1 家長資訊</span>
            </div>
            <h3 class="dash-title">言語治療小百科</h3>
            <p class="dash-desc">6 級發音引導心法、故事文法共讀技巧、SEN 家居貼士與精選資源連結。</p>
            <span class="dash-cta">瀏覽家長錦囊 ➡️</span>
          </button>

          <button type="button" class="dash-tile dash-tile-mint" data-nav="contact">
            <div class="dash-tile-top">
              <span class="dash-icon-box">📩</span>
              <span class="portal-tag tag-mint">一對一私密信箱</span>
            </div>
            <h3 class="dash-title">私密聯絡馮Sir</h3>
            <p class="dash-desc">單向私密傳送查詢直達馮Sir後台，絕不公開顯示，全面保障學童與家庭私隱。</p>
            <span class="dash-cta">留言給馮Sir ➡️</span>
          </button>

          <button type="button" class="dash-tile dash-tile-soon" data-soon-title="複句建築師">
            <div class="dash-tile-top">
              <span class="dash-icon-box">🧩</span>
              <span class="portal-tag tag-sky">Phase 2 即將推出</span>
            </div>
            <h3 class="dash-title">複句建築師</h3>
            <p class="dash-desc">練習運用「雖然…但是…」、「因為…所以…」、「如果…就…」建構長句表達。</p>
            <span class="dash-cta">✨ 籌備開發中 · 敬請期待</span>
          </button>

          <button type="button" class="dash-tile dash-tile-soon" data-soon-title="社交解難小偵探">
            <div class="dash-tile-top">
              <span class="dash-icon-box">🕵️</span>
              <span class="portal-tag tag-sun">Phase 2 即將推出</span>
            </div>
            <h3 class="dash-title">社交解難小偵探</h3>
            <p class="dash-desc">模擬香港校園及小息社交處境，訓練解難推論、察言觀色與禮貌回應。</p>
            <span class="dash-cta">✨ 籌備開發中 · 敬請期待</span>
          </button>
        </div>

        <div style="text-align:right;margin-top:10px;">
          <button type="button" class="btn btn-outline btn-sm" data-nav="admin">⚙️ 馮Sir 治療師後台管理</button>
        </div>
      </section>

      <!-- 4. 底部：Top 10 本週努力榜（單欄清晰呈現） -->
      <section class="card" aria-label="本週努力榜">
        <div class="section-head">
          <div>
            <h2 class="section-title">🏅 本週努力榜（Top 10 匿名動物名稱）</h2>
            <p class="section-sub">表揚每週勤奮練習的小魔法師（全以匿名動物代號顯示，絕不公開真實姓名）</p>
          </div>
        </div>
        <div class="leaderboard-list">
          ${top10
            .map((row, idx) => {
              const isMe = row._code ? row._code === stu.code : `${row.grade} - ${row.adjective}的${row.animal}` === myDisplay;
              return lbRowHTML(row, idx + 1, isMe);
            })
            .join('')}
          ${
            showExtraMe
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
                   myRankIdx >= 0 ? myRankIdx + 1 : '—',
                   true
                 )}`
              : ''
          }
        </div>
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
          ${artRepCount >= num ? '⭐' : num}
        </button>`
      )
      .join('');

    return `
      <div class="rep-counter-box" aria-label="練習五次計數器">
        <div class="rep-counter-head">
          <strong style="color:var(--sky-700);font-size:0.92rem;">
            🖐️ 練習計數器：每完成一次清晰讀音按一下（共 5 下）
          </strong>
          <span class="portal-tag ${artRepCount >= 5 ? 'tag-mint' : 'tag-sun'}">
            ${artRepCount >= 5 ? '🎉 已完成 5 / 5 次！' : `已完成 ${artRepCount} / 5 次`}
          </span>
        </div>
        <div class="rep-dots-row">
          ${dots}
          <button type="button" class="btn ${artRepCount >= 5 ? 'btn-mint' : 'btn-primary'} btn-sm" id="btn-rep-plus" ${artRepCount >= 5 ? 'disabled' : ''}>
            ${artRepCount >= 5 ? '✅ 完成 5 次' : '👆 完成一次 (+1)'}
          </button>
          ${artRepCount > 0 ? `<button type="button" class="btn btn-outline btn-sm" id="btn-rep-reset">↺ 重設</button>` : ''}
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
            <span>✨ ${escapeHtml(level.label)} 練習進度（完成 ${sprintGoal} 題可獲 1 次練習記錄及 +3⭐）</span>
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

            ${renderAwarenessBoxHTML(group, level, card)}

            ${
              card.sentence
                ? `<div class="sentence-box" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                     <span><strong>生活例句：</strong>${escapeHtml(card.sentence)}</span>
                     <button type="button" class="speak-inline-btn" id="btn-speak-sentence">💬 聽例句</button>
                   </div>`
                : ''
            }

            <div class="action-row" style="margin-top:12px;">
              <button type="button" class="btn btn-primary" id="btn-speak-word">🔊 聽馮Sir示範</button>
              <button type="button" class="btn btn-soft" id="btn-speak-slow">🐢 慢速聆聽</button>
              <button type="button" class="btn ${isRecording && recordingTarget === 'art' ? 'recording-pulse' : 'btn-sun'}" id="btn-rec-art">
                ${isRecording && recordingTarget === 'art' ? '⏹️ 停止錄音' : '🎙️ 錄下自己的聲音'}
              </button>
              ${
                lastRecordingUrl && recordingTarget === 'art'
                  ? `<button type="button" class="btn btn-mint" id="btn-play-rec">▶️ 聽回自己的聲音</button>`
                  : ''
              }
            </div>

            ${renderRepCounterHTML()}

            <div class="self-rate-box">
              <span style="font-weight:700;font-size:0.9rem;color:var(--ink-700);">
                ${awarenessSolved ? '朗讀後自評或由家長協助評分：' : '💡 請先於上方點選所有目標字，再進行評分。'}
              </span>
              <button type="button" class="btn btn-mint btn-sm" id="btn-art-right">🌟 發音清晰！下一題</button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-art-retry">💪 仍需努力，記錄再練</button>
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;margin-top:14px;">
          <button type="button" class="btn btn-outline btn-sm" id="btn-art-prev">⬅️ 上一題</button>
          <button type="button" class="btn btn-outline btn-sm" id="btn-art-next">下一題 ➡️</button>
        </div>
      `;
    } else {
      if (!listenQuestion) prepareListenQuestion();
      const q = listenQuestion;
      bodyHTML = `
        <div class="word-stage">
          <div class="word-art-box">
            ${window.FungArt.getWordArtSVG(q.word.emoji || '👂', group.accent, q.word.imageUrl || '', `word_${q.word.id}`)}
          </div>
          <div>
            <span class="portal-tag tag-sun">👂 聽音辨別挑戰（Auditory Discrimination）</span>
            <h2 style="margin:10px 0 6px;font-size:1.38rem;">請細心聆聽：魔法精靈有否正確讀出「<span class="word-highlight">${escapeHtml(q.word.text)}</span>」？</h2>
            <p style="margin:0 0 14px;color:var(--ink-500);">請先按藍色按鈕聆聽讀音，再判斷是否正確（例如混淆為「${escapeHtml(q.word.foilWord)}」）。</p>

            <div class="action-row" style="margin-bottom:16px;">
              <button type="button" class="btn btn-primary" id="btn-listen-play">🔊 播放魔法精靈讀音</button>
            </div>

            <div class="action-row">
              <button type="button" class="btn btn-mint" data-listen-ans="true">✅ 讀音正確</button>
              <button type="button" class="btn btn-danger" data-listen-ans="false">❌ 讀音有誤</button>
            </div>

            ${
              listenFeedback
                ? `<div class="sentence-box" style="margin-top:16px;border-left-color:${listenFeedback.ok ? 'var(--mint-600)' : 'var(--sun-500)'};">
                     <strong>${listenFeedback.ok ? '🎉 聽力敏銳，答對了！' : '💡 差一點點！'}</strong> ${escapeHtml(listenFeedback.text)}
                     <div style="margin-top:10px;">
                       <button type="button" class="btn btn-sun btn-sm" id="btn-listen-next">下一題挑戰 ➡️</button>
                     </div>
                   </div>`
                : ''
            }
          </div>
        </div>
      `;
    }

    return `
      <section class="card">
        <div class="section-head">
          <div>
            <h1 class="section-title">🗣️ 發音魔法屋（8 音組 × 6 級 × 每級 5 題）</h1>
            <p class="section-sub">
              ${mission.isRestricted ? '🎯 專注目標模式：請先完成指定音組，完成後即可解鎖全部 8 個廣東話音組。' : '選擇目標音組與練習層級（單音 → 單字 → 詞首 → 詞尾 → 句子 → 篇章），配合舌位圖循序練習。'}
            </p>
          </div>
          <div class="mode-switch">
            <button type="button" class="mode-btn ${artMode === 'practice' ? 'is-active' : ''}" data-art-mode="practice">🃏 分級跟讀＋找字挑戰</button>
            <button type="button" class="mode-btn ${artMode === 'listen' ? 'is-active' : ''}" data-art-mode="listen">👂 小耳朵辨音魔法</button>
          </div>
        </div>

        <div class="sound-pills">${pillsHTML}</div>

        <div class="tip-banner-tongue">
          <div class="tip-banner-left">
            <div class="tip-avatar">${window.FungArt.getFungSirMedia('tip')}</div>
            <div style="flex:1;min-width:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong style="color:var(--sun-700);">✨ 馮Sir口肌小魔法（${escapeHtml(group.code)} ${escapeHtml(group.name)}）：</strong>
                <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(group.tip)}">🔊 讀出提示</button>
              </div>
              <p style="margin:6px 0 0;color:var(--ink-700);">${escapeHtml(group.tip)}</p>
              <small style="display:block;margin-top:8px;color:var(--sky-700);font-weight:700;">👉 請細心觀察附圖中的「口腔側面舌位圖」，模仿舌頭放置位置與氣流方向！</small>
            </div>
          </div>

          <div class="tongue-model-card">
            <div class="tongue-model-frame">
              ${window.FungArt.getTongueModelMedia(group.tongueKey || 'tongue_g')}
            </div>
            <span class="tongue-model-caption">👅 口腔側面舌位示範（${escapeHtml(group.code)} ${escapeHtml(group.name)}）</span>
          </div>
        </div>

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
        <button type="button" class="btn btn-sm ${storyTierFilter === 'beginner' ? 'btn-primary' : 'btn-outline'}" data-story-tier="beginner">🌱 初階 · 4格（附句式積木）</button>
        <button type="button" class="btn btn-sm ${storyTierFilter === 'intermediate' ? 'btn-primary' : 'btn-outline'}" data-story-tier="intermediate">🌿 中階 · 4格</button>
        <button type="button" class="btn btn-sm ${storyTierFilter === 'advanced' ? 'btn-primary' : 'btn-outline'}" data-story-tier="advanced">🌳 進階 · 6格</button>
      </div>`;

    const storySwitcher = listToShow
      .map(
        (s) => `
        <button type="button" class="sound-pill ${s.id === story.id ? 'is-selected' : ''}" data-story-select="${s.id}">
          <strong>📖 ${escapeHtml(s.title)}</strong>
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
                <small style="color:var(--ink-500);">${isRightSpot ? '✅ 此格順序正確！' : '點擊「調位」或 ◀▶ 排列圖畫先後順序'}</small>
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
          <button type="button" class="speak-inline-btn" data-speak-text="魔法微風吹亂了圖畫次序，請使用調位按鈕或左右箭頭排列正確順序，再按檢查故事順序。">🔊 聽指引</button>
        </div>
        <div class="story-panels-grid">${panelsHTML}</div>
        <div class="action-row" style="margin-top:18px;">
          <button type="button" class="btn btn-primary" id="btn-check-order">✨ 檢查故事順序</button>
          <button type="button" class="btn btn-soft" id="btn-auto-order">💡 由馮Sir排列示範</button>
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
                  🔗 ${escapeHtml(panel.connector)} 🔊
                </button>
              </div>
              <div class="grammar-chips">
                ${panel.elements.map((e) => `<span class="grammar-chip">${escapeHtml(e)}</span>`).join('')}
              </div>
              <p style="margin:4px 0;font-size:0.9rem;font-weight:700;color:var(--ink-900);">💬 ${escapeHtml(panel.prompt)}</p>
              ${
                panel.sentenceFrame
                  ? `<div class="sentence-frame-box">
                       <div>🧱 魔法句式積木：${escapeHtml(panel.sentenceFrame)}</div>
                       <button type="button" class="speak-inline-btn" style="margin-top:4px;" data-speak-prompt="${escapeHtml(panel.sentenceFrame.replace(/\[|\]|_|「|」/g, ' '))}">🔊 聽句式框架</button>
                     </div>`
                  : ''
              }
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;padding-top:6px;">
                <button type="button" class="btn btn-soft btn-sm" data-speak-prompt="${escapeHtml(panel.prompt)}">🔊 聽提示問題</button>
                <button type="button" class="btn btn-outline btn-sm" data-speak-prompt="${escapeHtml(panel.sampleHint)}">✨ 聽示範句</button>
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
              <strong style="color:var(--sky-700);">🔦 故事文法 8 元素燈塔：時間 · 地點 · 人物 · 起因 · 計劃 · 經過 · 結果 · 感受</strong>
              <button type="button" class="speak-inline-btn" data-speak-text="請逐格細看每張圖畫的故事元素，點擊喇叭即可聆聽提示問題、連接詞及示範句子。">🔊 聽說明</button>
            </div>
            <p style="margin:4px 0 0;color:var(--ink-700);">請逐格細看每張圖畫需要包含的故事元素，並善用藍色「魔法連接詞」串連完整故事；所有提示均可點擊 🔊 朗讀。</p>
          </div>
        </div>
        <div class="story-panels-grid">${cardsHTML}</div>
        <div class="action-row" style="margin-top:18px;">
          <button type="button" class="btn btn-sun" data-nar-step="3">🎙️ 準備完成，前往第三步講故事 ➡️</button>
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
              <button type="button" class="connector-pill" style="border:none;cursor:pointer;" data-speak-prompt="${escapeHtml(p.connector)}">${p.order}. ${escapeHtml(p.connector)} 🔊</button>
            </div>
          </div>
        `
        )
        .join('');

      const checkItems = [
        { key: 'time', label: '⏰ 時間（什麼時候？）', speak: '時間，即故事在什麼時候發生。' },
        { key: 'place', label: '📍 地點（在什麼地方？）', speak: '地點，即故事在什麼地方發生。' },
        { key: 'character', label: '👧 人物（有誰出現？）', speak: '人物，即故事中有哪些主角。' },
        { key: 'cause', label: '⚡ 起因（發生了什麼事？）', speak: '起因，即突然發生了什麼事情或意外。' },
        { key: 'plan', label: '💡 計劃（想到什麼辦法？）', speak: '計劃，即主角想到什麼解決辦法。' },
        { key: 'action', label: '🏃 經過（如何行動？）', speak: '經過，即主角如何一步步解決難題。' },
        { key: 'result', label: '🎉 結果（最後怎樣？）', speak: '結果，即事情最後如何收結。' },
        { key: 'feeling', label: '💖 感受（心情如何？）', speak: '感受，即主角最後內心的感受。' }
      ];
      const checkedCount = Object.values(narrativeChecklist).filter(Boolean).length;

      stepBody = `
        <div class="story-panels-grid" style="margin-bottom:18px;">${miniStrip}</div>
        <div class="card card-sky" style="padding:18px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <h3 style="margin:0;">🎙️ 小小說書人時間（100% 本機錄音，絕不上傳雲端）</h3>
            <button type="button" class="speak-inline-btn" data-speak-text="請望着上方排好的圖畫，從第一格順序講述至最後一格，按黃色按鈕即可錄音回放。">🔊 聽指引</button>
          </div>
          <p style="margin:0 0 12px;font-size:0.92rem;color:var(--ink-700);">請望着上方排好的圖畫，由第 1 格順序講述至最後一格！錄音只會留存於本機裝置作自我回放，充分保障私隱。</p>
          <div class="action-row">
            <button type="button" class="btn ${isRecording && recordingTarget === 'narrative' ? 'recording-pulse' : 'btn-sun'}" id="btn-rec-nar">
              ${isRecording && recordingTarget === 'narrative' ? '⏹️ 停止錄音' : '🎙️ 開始錄製故事'}
            </button>
            ${
              lastRecordingUrl && recordingTarget === 'narrative'
                ? `<button type="button" class="btn btn-mint" id="btn-play-rec">▶️ 播放我的故事</button>`
                : ''
            }
          </div>
        </div>
        <div style="margin-top:18px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
            <h3 style="margin:0;">✅ 故事元素自評表（已包含 ${checkedCount} / 8 個元素）</h3>
            <button type="button" class="speak-inline-btn" data-speak-text="請與家長一同核對剛才是否包含以下故事元素，勾選最少四項即可完成任務並獲得五顆能量星。">🔊 聽說明</button>
          </div>
          <p style="margin:0 0 10px;font-size:0.9rem;color:var(--ink-500);">請與家長一同核對剛才是否說出以下元素，勾選最少 4 項即可完成任務並領取 +5 能量星（點擊 🔊 可聽取項目朗讀）。</p>
          <div class="checklist-grid">
            ${checkItems
              .map(
                (item) => `
                <label class="check-tile ${narrativeChecklist[item.key] ? 'is-checked' : ''}" style="justify-content:space-between;">
                  <span style="display:flex;align-items:center;gap:8px;">
                    <input type="checkbox" data-nar-check="${item.key}" ${narrativeChecklist[item.key] ? 'checked' : ''}/>
                    <span>${item.label}</span>
                  </span>
                  <button type="button" class="speak-inline-btn" data-speak-checklist="${escapeHtml(item.speak)}" aria-label="朗讀 ${escapeHtml(item.label)}">🔊</button>
                </label>
              `
              )
              .join('')}
          </div>
          <button type="button" class="btn btn-primary" id="btn-finish-story">🌟 完成故事敍事任務 (+5 語言能量星)</button>
        </div>
      `;
    }

    return `
      <section class="card">
        <div class="section-head">
          <div>
            <h1 class="section-title">📖 故事小導演（6 個分級香港故事）</h1>
            <p class="section-sub">${escapeHtml(story.description)}</p>
          </div>
          <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(story.title)}。${escapeHtml(story.description)}">🔊 聽故事介紹</button>
        </div>
        ${tierFilterHTML}
        <div class="sound-pills">${storySwitcher}</div>
        ${stepIndicator}
        ${stepBody}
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
                : `<button type="button" class="btn btn-sun btn-sm" data-buy-hat="${h.id}">⭐ ${h.cost}</button>`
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
            <strong style="font-size:0.92rem;">${p.emoji} ${escapeHtml(p.name)}</strong>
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
          ${p.emoji} ${escapeHtml(p.animal)}
        </button>
      `
      )
      .join('');

    return `
      <section class="card card-sky">
        <div class="section-head">
          <div>
            <h1 class="section-title">🐾 我的魔法寵物：${curPet.emoji} ${escapeHtml(curPet.name)}</h1>
            <p class="section-sub">你目前擁有 <strong>⭐ ${stu.stars} 顆語言能量星</strong>，可以餵食香港小食、更換帽飾及施展魔法！</p>
          </div>
          <button type="button" class="btn btn-soft btn-sm" data-nav="map">🗺️ 前往香港社區地圖</button>
        </div>

        <div class="pet-stage-grid">
          <div>
            <div class="pet-canvas-box" id="pet-stage">
              ${window.FungArt.getPetStageMedia({ petId: stu.petId, hatId: stu.equippedHat, bgId: stu.equippedBg, happyBoost: petHappyBoost })}
              <div class="spell-particle-layer" id="spell-layer"></div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;flex-wrap:wrap;gap:8px;">
              <span class="portal-tag tag-sky">📍 位置：${escapeHtml(curLandmark.name)}</span>
              <span style="font-size:0.88rem;font-weight:700;color:var(--sun-700);">飽足度 ${stu.petHunger}% · 心情 ${stu.petMood}%</span>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:14px;">
            <div class="card" style="padding:16px;">
              <h3 style="margin:0 0 10px;font-size:1.02rem;">🥧 餵食香港小食與施展魔法</h3>
              <div class="action-row">
                <button type="button" class="btn btn-sun btn-sm" data-feed-pet="蛋撻" data-emoji="🥧">🥧 餵食蛋撻 (-2⭐)</button>
                <button type="button" class="btn btn-sun btn-sm" data-feed-pet="菠蘿包" data-emoji="🥐">🥐 餵食菠蘿包 (-2⭐)</button>
                <button type="button" class="btn btn-soft btn-sm" data-cast-spell="stars">✨ 彩虹星星雨 (-1⭐)</button>
                <button type="button" class="btn btn-soft btn-sm" data-cast-spell="bubbles">🫧 魔法泡泡 (-1⭐)</button>
              </div>
            </div>

            <div class="card" style="padding:16px;">
              <h3 style="margin:0 0 10px;font-size:1.02rem;">🎩 寵物魔法帽衣櫥</h3>
              <div class="wardrobe-grid">${hatsHTML}</div>
            </div>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="section-head">
          <div>
            <h2 class="section-title">🌟 選擇我的魔法寵物（共 10 隻可隨時切換）</h2>
            <p class="section-sub">選擇一隻最喜愛的小動物，陪伴你一起練習發音及講故事！</p>
          </div>
        </div>
        <div class="pet-picker-grid">${petChoicesHTML}</div>
      </section>

      <section class="card card-warm">
        <div class="section-head">
          <div>
            <h2 class="section-title">✏️ 修改我的專屬名稱</h2>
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
            <button type="button" class="btn btn-outline btn-sm" id="btn-sync-pet-animal">🔄 同步使用目前寵物（${escapeHtml(curPet.animal)}）</button>
          </div>
          <div class="chip-select-grid">${animalChipsHTML}</div>
        </div>

        ${
          changedNickToday
            ? `<div class="privacy-callout" style="margin-bottom:12px;">
                 ℹ️ 每天最多可更改名稱一次（今天已完成更新），明天可以再次修改。
               </div>`
            : ''
        }

        <button type="button" class="btn btn-primary" id="btn-save-nickname" ${changedNickToday ? 'disabled' : ''}>
          ${changedNickToday ? '✅ 今天已更新名稱（明天可再更改）' : '💾 確認更新我的名稱'}
        </button>
      </section>
    `;
  }

  // ---------- VIEW 5: HK COMMUNITY MAP ----------
  function renderMapPage() {
    const stu = getCurrentStudent();
    const mapHTML = state.landmarks
      .map((lm) => {
        const unlocked = stu.unlockedLandmarks.includes(lm.id);
        const isBg = stu.equippedBg === lm.id;
        return `
          <article class="landmark-card ${unlocked ? 'is-unlocked' : ''}">
            <div class="landmark-art ${unlocked ? '' : 'is-locked'}">
              ${window.FungArt.getLandmarkThumbMedia(lm.id)}
            </div>
            <div class="landmark-body">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <strong>${escapeHtml(lm.name)}</strong>
                <span class="portal-tag ${unlocked ? 'tag-sun' : 'tag-sky'}">${unlocked ? '✅ 已解鎖' : `🔒 ${lm.cost}⭐`}</span>
              </div>
              <p style="margin:0;font-size:0.86rem;color:var(--ink-500);">${escapeHtml(lm.desc)}</p>
              <div style="margin-top:auto;padding-top:6px;">
                ${
                  isBg
                    ? `<span class="portal-tag tag-mint">📍 寵物目前在此處</span>`
                    : unlocked
                    ? `<button type="button" class="btn btn-soft btn-sm" data-set-bg="${lm.id}">帶寵物前往此處</button>`
                    : `<button type="button" class="btn btn-sun btn-sm" data-unlock-lm="${lm.id}">✨ 以 ${lm.cost}⭐ 施法解鎖</button>`
                }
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
            <h1 class="section-title">🗺️ 香港魔法社區探索地圖（已解鎖 ${stu.unlockedLandmarks.length}/${state.landmarks.length}）</h1>
            <p class="section-sub">完成發音及故事練習以累積能量星，帶着你的魔法寵物暢遊香港社區！</p>
          </div>
          <button type="button" class="btn btn-soft btn-sm" data-nav="pet">🐾 返回我的寵物</button>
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
            <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(a.title)}。${escapeHtml(a.summary)}。${escapeHtml(a.content)}">🔊</button>
          </div>
          <h3 style="margin:0;font-size:1.08rem;">${escapeHtml(a.title)}</h3>
          <p style="margin:0;color:var(--ink-500);font-size:0.9rem;">${escapeHtml(a.summary)}</p>
          <details>
            <summary style="cursor:pointer;font-weight:700;color:var(--sky-700);margin-top:4px;">📖 展開閱讀全文</summary>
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
          <a href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-soft btn-sm" style="align-self:flex-start;text-decoration:none;margin-top:auto;">🔗 前往資源網站</a>
        </article>
      `
      )
      .join('');

    return `
      <section class="card">
        <div class="section-head">
          <div>
            <h1 class="section-title">📚 言語治療小百科（全校家長資訊 · Tier 1）</h1>
            <p class="section-sub">由馮Sir精選的香港校本家居語言引導文章與實用技巧</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-nav="contact">📩 前往私密聯絡馮Sir</button>
        </div>
        <div class="grid-3">${articlesHTML}</div>
      </section>

      <section class="card">
        <div class="section-head">
          <div>
            <h2 class="section-title">🔗 精選言語治療資源連結</h2>
            <p class="section-sub">免費香港粵語、繪本共讀及教育局家長支援連結</p>
          </div>
        </div>
        <div class="grid-3">${resourcesHTML}</div>
      </section>
    `;
  }

  // ---------- VIEW 7: ONE-WAY PRIVATE CONTACT TO FUNG SIR ----------
  function renderContactFungSir() {
    const stu = getCurrentStudent();
    const pet = getPetMeta(stu.petId);
    const display = formatStudentDisplay(stu);
    const isCloud = window.FungCloud && window.FungCloud.isConnected();

    return `
      <section class="card">
        <div class="section-head">
          <div>
            <h1 class="section-title">📩 私密聯絡馮Sir（一對一信箱）</h1>
            <p class="section-sub">目前身份：${pet.emoji} ${escapeHtml(display)}（編號 ${escapeHtml(stu.code)}）</p>
          </div>
          <span class="portal-tag ${isCloud ? 'tag-mint' : 'tag-sun'}">
            ${isCloud ? '🟢 直達馮Sir專用 Google Sheet' : '📱 暫存本機後台信箱'}
          </span>
        </div>

        <div class="tip-banner" style="margin-bottom:18px;">
          <div class="tip-avatar">${window.FungArt.getFungSirMedia('happy')}</div>
          <div>
            <strong style="color:var(--sky-700);">🔒 單向私密傳送・保障學校私隱：</strong>
            <p style="margin:4px 0 0;color:var(--ink-700);">
              在此遞交的訊息<strong>絕不會公開顯示</strong>，亦不會保留在學生畫面供他人查閱。馮Sir收到後會經學校手冊、電話或 eClass 與家長跟進。
            </p>
          </div>
        </div>

        <form id="parent-msg-form" class="card card-warm form-stack" style="padding:20px;">
          <div class="grid-2">
            <div class="field">
              <label for="pm-alias">學生匿名代號與編號</label>
              <input id="pm-alias" type="text" value="${escapeHtml(display)} (${escapeHtml(stu.code)})" readonly style="background:#f8fafc;" />
            </div>
            <div class="field">
              <label for="pm-topic">查詢主題</label>
              <select id="pm-topic">
                <option value="發音練習查詢（8 組廣東話音組）">發音練習查詢（8 組廣東話音組）</option>
                <option value="故事敍事訓練">故事敍事訓練（4格 / 6格）</option>
                <option value="本週指定任務調整">本週指定任務或難易度調整</option>
                <option value="家居訓練習慣與 SEN 支援">家居訓練習慣與 SEN 支援</option>
                <option value="預約面談／電話跟進">預約面談／電話跟進</option>
                <option value="其他建議">其他建議</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label for="pm-text">給馮Sir的私密訊息（無須寫出學生全名，以「孩子」稱呼即可）</label>
            <textarea id="pm-text" rows="4" placeholder="例如：孩子今天練習 /k-/ 卡卡音 L3 雙字詞，想請教在家中練習送氣音的貼士。" required></textarea>
          </div>
          <div class="action-row">
            <button type="submit" class="btn btn-primary">📨 私密傳送給馮Sir</button>
          </div>
        </form>
      </section>
    `;
  }

  // ---------- VIEW 8: ADMIN PANEL ----------
  function renderAssignMissionPanel() {
    if (!adminAssignTargetCode) return '';
    const targetStu = lookupStudentByCode(adminAssignTargetCode);
    if (!targetStu) return '';
    ensureStudentWeekFresh(targetStu);
    const currentSet = new Set(targetStu.assignedTargets || []);

    const artChecks = state.articulationGroups
      .map((g) => {
        const checked = currentSet.has(g.id) || [...currentSet].some((t) => t.startsWith(`${g.id}:`));
        return `
        <label class="assign-check-pill">
          <input type="checkbox" name="assign-target" value="${escapeHtml(g.id)}" ${checked ? 'checked' : ''} />
          <span>🗣️ ${escapeHtml(g.code)} ${escapeHtml(g.name)}</span>
        </label>`;
      })
      .join('');

    const storyChecks = state.stories
      .map((st) => {
        const checked = currentSet.has(st.id);
        return `
        <label class="assign-check-pill">
          <input type="checkbox" name="assign-target" value="${escapeHtml(st.id)}" ${checked ? 'checked' : ''} />
          <span>📖 ${escapeHtml(st.title)}</span>
        </label>`;
      })
      .join('');

    return `
      <div class="assign-panel" id="admin-assign-drawer">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <h3 style="margin:0;color:var(--sky-700);">
            🎯 指派「${escapeHtml(targetStu.code)} · ${escapeHtml(formatStudentDisplay(targetStu))}」本週任務
          </h3>
          <button type="button" class="btn btn-outline btn-sm" id="btn-close-assign">✕ 關閉</button>
        </div>
        <p style="margin:6px 0 10px;font-size:0.86rem;color:var(--ink-700);">
          勾選最少 1 項後，該學生首頁會置頂顯示「馮Sir本週任務」，完成前會隱藏未指派遊戲；<strong>若全部不勾選則開放全部練習</strong>。
        </p>
        <form id="admin-assign-form" class="form-stack">
          <div>
            <strong style="font-size:0.88rem;color:var(--sky-700);">發音音組：</strong>
            <div class="assign-pills-grid">${artChecks}</div>
          </div>
          <div>
            <strong style="font-size:0.88rem;color:var(--sun-700);">分級故事：</strong>
            <div class="assign-pills-grid">${storyChecks}</div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <label for="assign-weekly-target" style="font-weight:700;font-size:0.88rem;">本週次數目標：</label>
            <select id="assign-weekly-target" style="padding:6px 10px;border-radius:10px;border:1.5px solid var(--border-soft);">
              ${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${(targetStu.weeklyTarget || 3) === n ? 'selected' : ''}>每週 ${n} 次</option>`).join('')}
            </select>
            <button type="submit" class="btn btn-primary btn-sm">💾 儲存本週任務</button>
            <button type="button" class="btn btn-outline btn-sm" id="btn-clear-assign">🔓 清空任務（開放全部練習）</button>
          </div>
        </form>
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
            <h1 style="margin:10px 0 4px;font-size:1.35rem;">⚙️ 馮Sir 專用網頁後台</h1>
            <p style="margin:0;color:var(--ink-500);font-size:0.88rem;">
              ${
                isCloud
                  ? '☁️ 已連接 Google Sheets 雲端驗證，請輸入於 Apps Script 設定的管理密碼。'
                  : '📱 目前為離線試用模式（臨時密碼：<strong>fung2026</strong>）；連接 Google Sheets 後密碼將由伺服器端安全驗證。'
              }
            </p>
          </div>
          <form id="admin-login-form" class="form-stack">
            <div class="field">
              <label for="admin-pin-input">治療師管理密碼</label>
              <input id="admin-pin-input" type="password" placeholder="${isCloud ? '輸入 Google Apps Script 管理密碼' : '輸入 fung2026'}" required />
            </div>
            <button type="submit" class="btn btn-primary" id="btn-admin-submit">🔓 驗證並進入後台</button>
            ${
              !getCurrentStudent()
                ? `<button type="button" class="btn btn-outline btn-sm" data-nav="login">⬅️ 返回學生登入頁面</button>`
                : ''
            }
          </form>
        </section>
      `;
    }

    const unreadCount = state.parentMessages.filter((m) => m.status === '未回覆').length;
    let subBody = '';

    if (adminSubTab === 'students') {
      const filteredStudents = state.students.filter((s) => {
        const matchGrade = adminGradeFilter === 'ALL' || s.grade === adminGradeFilter;
        const q = adminSearchCode.trim();
        const matchQuery = !q || s.code.includes(q) || formatStudentDisplay(s).includes(q);
        return matchGrade && matchQuery;
      });

      subBody = `
        <div class="section-head">
          <div>
            <h2 style="margin:0;font-size:1.15rem;">📊 全校學生編號、本週任務與進度（${filteredStudents.length} / ${state.students.length} 人）</h2>
            <small style="color:var(--ink-500);">點選「🎯 派任務」即可為個別學生設定本週指定訓練目標（填寫後自動開啟專注目標模式）。</small>
          </div>
          <button type="button" class="btn btn-soft btn-sm" id="btn-export-csv">📥 匯出 CSV 進度報告</button>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;align-items:center;">
          <input id="admin-stu-search" type="search" value="${escapeHtml(adminSearchCode)}" placeholder="🔍 搜尋 5 位學生編號（如 26001）或動物名稱" style="flex:1;min-width:210px;padding:9px 13px;border-radius:12px;border:1.5px solid var(--border-soft);" />
          ${['ALL', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6']
            .map(
              (gr) => `<button type="button" class="btn btn-sm ${adminGradeFilter === gr ? 'btn-primary' : 'btn-outline'}" data-admin-grade="${gr}">${gr === 'ALL' ? '全部年級' : gr}</button>`
            )
            .join('')}
        </div>

        ${renderAssignMissionPanel()}

        <div class="data-table-wrap" style="margin-bottom:20px;max-height:520px;overflow:auto;">
          <table class="data-table">
            <thead>
              <tr>
                <th>編號</th>
                <th>顯示名稱</th>
                <th>本週指定任務</th>
                <th>本週進度</th>
                <th>能量星</th>
                <th>總練習</th>
                <th>管理</th>
              </tr>
            </thead>
            <tbody>
              ${filteredStudents
                .map((s) => {
                  const pet = getPetMeta(s.petId);
                  const assignedLabels = (s.assignedTargets || []).map((t) => describeTarget(t).label);
                  const missionBadge = assignedLabels.length
                    ? `<span class="portal-tag tag-sun">${escapeHtml(assignedLabels.join('、'))}</span>`
                    : `<span style="color:var(--ink-500);font-size:0.82rem;">自由全部開放</span>`;
                  return `
                    <tr>
                      <td><strong>${escapeHtml(s.code)}</strong></td>
                      <td>${pet.emoji} ${escapeHtml(formatStudentDisplay(s))}</td>
                      <td>${missionBadge}</td>
                      <td>${s.weeklySessions || 0} / ${s.weeklyTarget || 3}</td>
                      <td>⭐ ${s.stars}</td>
                      <td>${s.totalSessions} 次</td>
                      <td>
                        <button type="button" class="btn btn-soft btn-sm" data-open-assign="${escapeHtml(s.code)}">🎯 派任務</button>
                      </td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      `;
    } else if (adminSubTab === 'qr') {
      const baseUrl =
        (window.FUNG_CONFIG && window.FUNG_CONFIG.siteBaseUrl) || window.location.href.split('?')[0];
      const count = state.students.filter((s) => qrGradeFilter === 'ALL' || s.grade === qrGradeFilter).length;
      subBody = `
        <div class="no-print">
          <div class="section-head">
            <div>
              <h2 style="margin:0;font-size:1.15rem;">🖨️ 學生專屬 QR Code 通行證列印（目前篩選：${count} 張）</h2>
              <p style="margin:4px 0 0;color:var(--ink-500);font-size:0.88rem;">
                每張通行證僅列印 5 位學生編號、年級及空白姓名欄，家長掃描後即可自動帶入該生編號！
              </p>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btn-print-qr">🖨️ 列印 / 另存為 A4 PDF</button>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;align-items:center;">
            <strong style="font-size:0.88rem;color:var(--sky-700);">篩選年級列印：</strong>
            ${['ALL', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6']
              .map(
                (gr) => `<button type="button" class="btn btn-sm ${qrGradeFilter === gr ? 'btn-primary' : 'btn-outline'}" data-qr-grade="${gr}">${gr === 'ALL' ? '全部 118 張' : gr}</button>`
              )
              .join('')}
          </div>
        </div>
        ${window.FungQR ? window.FungQR.renderQrCardsGrid(state.students, state.pets, qrGradeFilter, baseUrl) : '<p>QR 模組尚未載入</p>'}
      `;
    } else if (adminSubTab === 'messages') {
      subBody = `
        <h2 style="margin:0 0 10px;font-size:1.15rem;">📩 家長私密信箱（${state.parentMessages.length} 則 · 單向保密接收）</h2>
        <div class="form-stack">
          ${
            state.parentMessages.length === 0
              ? '<p style="color:var(--ink-500);">暫未收到新的家長查詢。</p>'
              : state.parentMessages
                  .map(
                    (m) => `
                  <article class="article-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                      <div>
                        <strong>${escapeHtml(m.studentDisplay)}</strong> ·
                        <span class="portal-tag tag-sky">${escapeHtml(m.topic)}</span>
                        <small style="color:var(--ink-500);margin-left:6px;">${escapeHtml(m.date)}</small>
                      </div>
                      <button type="button" class="btn btn-sm ${m.status === '已跟進' ? 'btn-mint' : 'btn-sun'}" data-toggle-msg="${escapeHtml(m.id)}">
                        ${m.status === '已跟進' ? '✅ 已跟進' : '標記為已跟進'}
                      </button>
                    </div>
                    <p style="margin:6px 0 0;color:var(--ink-700);">${escapeHtml(m.message)}</p>
                  </article>
                `
                  )
                  .join('')
          }
        </div>
      `;
    } else if (adminSubTab === 'content') {
      subBody = `
        <div class="grid-2">
          <div class="card" style="padding:18px;">
            <h3 style="margin:0 0 10px;">➕ 新增發音詞卡（可自訂圖片及音檔網址）</h3>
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
              <button type="submit" class="btn btn-primary btn-sm">➕ 加入詞庫</button>
            </form>
          </div>

          <div class="card" style="padding:18px;">
            <h3 style="margin:0 0 10px;">📢 更新「馮Sir的話」及發佈家長資源</h3>
            <form id="admin-quote-form" class="form-stack" style="margin-bottom:18px;">
              <div class="field">
                <label>首頁「馮Sir的話」公告（可按 Enter 分行，版面將自動對齊）</label>
                <textarea id="aq-text" rows="5" required>${escapeHtml(state.settings.fungSirMessage)}</textarea>
              </div>
              <button type="submit" class="btn btn-sun btn-sm">💾 儲存首頁公告</button>
            </form>

            <form id="admin-add-res-form" class="form-stack">
              <div class="field"><label>新增資源標題</label><input id="ar-title" placeholder="例：廣東話發音小遊戲合集" required /></div>
              <div class="field"><label>網址 URL</label><input id="ar-url" type="url" placeholder="https://..." required /></div>
              <div class="field"><label>簡介</label><input id="ar-desc" placeholder="適合初小家長伴讀使用" required /></div>
              <button type="submit" class="btn btn-soft btn-sm">🔗 發佈新資源</button>
            </form>
          </div>
        </div>
      `;
    } else {
      const currentEndpoint = window.FungCloud ? window.FungCloud.getEndpoint() : '';
      subBody = `
        <div class="card card-sky" style="padding:18px;margin-bottom:16px;">
          <h2 style="margin:0 0 8px;font-size:1.15rem;">☁️ Google Sheets 雲端即時同步設定</h2>
          <p style="margin:0 0 12px;color:var(--ink-700);font-size:0.9rem;">
            狀態：<strong>${isCloud ? '🟢 已連接 Google Apps Script' : '⚪ 未連線（目前使用本機瀏覽器紀錄）'}</strong>。
            請按照 <code>GOOGLE_SHEETS_SETUP.md</code> 貼入 Web App 網址，即可同步全校 118 位學生進度。
          </p>
          <form id="admin-cloud-url-form" class="form-stack">
            <div class="field">
              <label for="cloud-url-input">Google Apps Script Web App 網址</label>
              <small style="color:var(--ink-500);overflow-wrap:anywhere;">格式：<code>https://script.google.com/macros/s/.../exec</code></small>
              <input id="cloud-url-input" type="url" value="${escapeHtml(currentEndpoint)}" placeholder="https://script.google.com/macros/s/xxxx/exec" />
            </div>
            <div class="action-row">
              <button type="submit" class="btn btn-primary btn-sm">💾 儲存網址並測試連線同步</button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-clear-cloud-url">斷開雲端測試</button>
            </div>
          </form>
        </div>

        <h3 style="margin:0 0 8px;">💾 離線備份與重設</h3>
        <div class="action-row">
          <button type="button" class="btn btn-soft btn-sm" id="btn-export-json">📦 匯出全部資料 (JSON)</button>
          <button type="button" class="btn btn-danger btn-sm" id="btn-reset-demo">🔄 重設為初始 118 名預設資料</button>
        </div>
      `;
    }

    return `
      <section class="card">
        <div class="section-head no-print">
          <div>
            <h1 class="section-title">⚙️ 馮Sir 校本言語治療管理後台</h1>
            <p class="section-sub">管理 118 位學生本週任務與進度、列印 A4 QR 通行證、檢視私密信箱及 Google Sheets 同步</p>
          </div>
          <div class="action-row">
            ${getCurrentStudent() ? `<button type="button" class="btn btn-soft btn-sm" data-nav="home">🏠 返回首頁</button>` : `<button type="button" class="btn btn-soft btn-sm" data-nav="login">🔑 前往學生登入頁</button>`}
            <button type="button" class="btn btn-outline btn-sm" id="btn-admin-lock">🔒 登出後台</button>
          </div>
        </div>

        <div class="admin-tabs no-print">
          <button type="button" class="btn btn-sm ${adminSubTab === 'students' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="students">📊 學生名單與派任務 (${state.students.length})</button>
          <button type="button" class="btn btn-sm ${adminSubTab === 'qr' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="qr">🖨️ 列印 QR 通行證</button>
          <button type="button" class="btn btn-sm ${adminSubTab === 'messages' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="messages">📩 家長私密信箱 ${unreadCount > 0 ? `(${unreadCount} 未讀)` : ''}</button>
          <button type="button" class="btn btn-sm ${adminSubTab === 'content' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="content">🧩 題庫與公告</button>
          <button type="button" class="btn btn-sm ${adminSubTab === 'sync' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="sync">☁️ 雲端同步與備份</button>
        </div>

        ${subBody}
      </section>
    `;
  }

  // ---------- Weekly Modal ----------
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
              ${daysDone.includes(d) ? '✅' : '▫️'} ${d}
            </span>
          `
          )
          .join('')}
      </div>
      <div class="privacy-callout" style="margin-bottom:14px;">
        💬 <strong>馮Sir鼓勵：</strong>${done >= target ? '表現非常出色！本週目標已經達標，快去獎勵你的魔法寵物吧！' : `距離本週目標尚欠 ${target - done} 次，每天只需 5 分鐘，一起加油！（逢星期一自動重新計算新週次）`}
      </div>
      <div class="action-row">
        ${mission.needsArticulation ? `<button type="button" class="btn btn-primary btn-sm" id="wm-go-art">🗣️ 前往練習發音</button>` : ''}
        ${mission.needsNarrative ? `<button type="button" class="btn btn-sun btn-sm" id="wm-go-nar">📖 前往講故事</button>` : ''}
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
    modal.hidden = false;
  }

  // ---------- Main Render & Events ----------
  function render() {
    const main = document.getElementById('main-content');
    if (!main) return;
    if (currentTab === 'login') main.innerHTML = renderLoginGate();
    else if (currentTab === 'home') main.innerHTML = renderHome();
    else if (currentTab === 'articulation') main.innerHTML = renderArticulation();
    else if (currentTab === 'narrative') main.innerHTML = renderNarrative();
    else if (currentTab === 'pet') main.innerHTML = renderPetPage();
    else if (currentTab === 'map') main.innerHTML = renderMapPage();
    else if (currentTab === 'parents') main.innerHTML = renderParents();
    else if (currentTab === 'contact') main.innerHTML = renderContactFungSir();
    else if (currentTab === 'admin') main.innerHTML = renderAdmin();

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
  }

  function bindDynamicEvents() {
    document.querySelectorAll('#main-content [data-nav]').forEach((el) => {
      el.addEventListener('click', () => navigate(el.dataset.nav));
    });

    document.querySelectorAll('[data-speak-text]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        speakCantonese(btn.dataset.speakText, 0.9);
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
        showToast(`✨「${btn.dataset.soonTitle}」正於 Phase 2 籌備當中，敬請期待！`);
      });
    });

    document.querySelectorAll('[data-launch-art]').forEach((btn) => {
      btn.addEventListener('click', () => {
        artGroupId = btn.dataset.launchArt || state.articulationGroups[0].id;
        const grp = getActiveArtGroup();
        artLevelKey = btn.dataset.launchLevel || grp.levels[0].key;
        artCardIdx = 0;
        artSprintDone = 0;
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

    // ---- Login Gate events ----
    const codeInput = document.getElementById('login-code-input');
    if (codeInput) {
      codeInput.addEventListener('input', () => {
        loginInputVal = codeInput.value;
        const slot = document.getElementById('login-match-slot');
        if (slot) {
          slot.innerHTML = renderLoginMatchHTML(loginInputVal);
          bindLoginMatchEvents();
        }
        document.querySelectorAll('[data-demo-code]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.demoCode === loginInputVal.trim());
        });
      });

      const gateForm = document.getElementById('login-gate-form');
      if (gateForm) {
        gateForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const stu = lookupStudentByCode(codeInput.value);
          if (stu) loginWithStudent(stu);
        });
      }

      document.querySelectorAll('[data-demo-code]').forEach((btn) => {
        btn.addEventListener('click', () => {
          loginInputVal = btn.dataset.demoCode;
          codeInput.value = loginInputVal;
          const slot = document.getElementById('login-match-slot');
          if (slot) {
            slot.innerHTML = renderLoginMatchHTML(loginInputVal);
            bindLoginMatchEvents();
          }
          document.querySelectorAll('[data-demo-code]').forEach((b) => {
            b.classList.toggle('is-active', b.dataset.demoCode === loginInputVal);
          });
        });
      });

      bindLoginMatchEvents();
    }

    const homeOpenWeekly = document.getElementById('home-open-weekly');
    if (homeOpenWeekly) homeOpenWeekly.addEventListener('click', openWeeklyModal);

    // ---- Articulation events ----
    document.querySelectorAll('[data-art-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        artGroupId = btn.dataset.artGroup;
        const grp = getActiveArtGroup();
        artLevelKey = grp.levels[0].key;
        artCardIdx = 0;
        artSprintDone = 0;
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
      const next = Math.max(0, Math.min(5, val));
      const reachedFive = next === 5 && artRepCount < 5;
      artRepCount = next;
      if (reachedFive) {
        showToast('🎉 太棒了！已完成 5 次清晰練習！', true);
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

      if (artSprintDone >= sprintGoal) {
        artSprintDone = 0;
        recordCompletedSession(stu);
        markMissionActivityCompleted(stu, 'articulation', grp.id, lv.key);
        addStars(3, `完成「${grp.code} ${lv.shortLabel}」發音回合！`);
        syncCurrentStudentToCloud({
          activityType: 'articulation',
          targetId: grp.id,
          levelKey: lv.key,
          scoreSummary: `清晰 ${stu.artStats[grp.id].right} / 再練 ${stu.artStats[grp.id].tryAgain}`,
          starsEarned: 3
        });
      } else {
        saveState();
        showToast(isRight ? '🌟 發音清晰，請繼續下一題！' : '💪 已記錄以便重溫，很有毅力！');
      }
      artCardIdx = (artCardIdx + 1) % items.length;
      resetCardRuntimeState();
      render();
    };

    const btnArtRight = document.getElementById('btn-art-right');
    if (btnArtRight) btnArtRight.addEventListener('click', () => recordArtResult(true));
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
          addStars(1, '小耳朵辨音答對！');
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
        navigate('pet');
      });
    }

    // ---- Pet, 10 Pets Picker & Daily-Limited Nickname Editor ----
    document.querySelectorAll('[data-feed-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = getCurrentStudent();
        if (stu.stars < 2) return showToast('能量星不足 2 顆，請先完成練習以累積星星！');
        stu.stars -= 2;
        stu.petHunger = Math.min(100, stu.petHunger + 15);
        stu.petMood = Math.min(100, stu.petMood + 12);
        petHappyBoost = true;
        saveState();
        syncCurrentStudentToCloud();
        render();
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
        showToast(`✨ 已更新你的專屬名稱：${formatStudentDisplay(stu)}！（明天可再次修改）`, true);
      });
    }

    // ---- HK Map events ----
    document.querySelectorAll('[data-unlock-lm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = getCurrentStudent();
        const lm = state.landmarks.find((l) => l.id === btn.dataset.unlockLm);
        if (!lm) return;
        if (stu.stars < lm.cost) return showToast(`尚欠 ${lm.cost - stu.stars} 顆能量星即可解鎖「${lm.name}」！`);
        stu.stars -= lm.cost;
        stu.unlockedLandmarks.push(lm.id);
        stu.equippedBg = lm.id;
        saveState();
        syncCurrentStudentToCloud();
        render();
        showToast(`🎉 恭喜解鎖香港魔法地標：${lm.name}！`, true);
      });
    });
    document.querySelectorAll('[data-set-bg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        getCurrentStudent().equippedBg = btn.dataset.setBg;
        saveState();
        syncCurrentStudentToCloud();
        render();
        showToast('🗺️ 已帶寵物前往新地標！');
      });
    });

    // ---- One-way Private Contact Form ----
    const pmForm = document.getElementById('parent-msg-form');
    if (pmForm) {
      pmForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const stu = getCurrentStudent();
        const studentDisplay = document.getElementById('pm-alias').value.trim();
        const topic = document.getElementById('pm-topic').value;
        const message = document.getElementById('pm-text').value.trim();
        if (!studentDisplay || !message) return;
        const now = new Date();
        const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const msgObj = {
          id: 'msg-' + Date.now(),
          date: dateStr,
          code: stu ? stu.code : '',
          studentDisplay,
          topic,
          message,
          status: '未回覆'
        };
        state.parentMessages.unshift(msgObj);
        saveState();
        document.getElementById('pm-text').value = '';
        if (window.FungCloud && window.FungCloud.isConnected()) {
          window.FungCloud.sendPrivateMessage(msgObj).then((res) => {
            if (res && res.ok) showToast('💌 私密訊息已直接送達馮Sir的 Google Sheet！', true);
            else showToast('💌 私密訊息已保存，稍後可同步至馮Sir後台！', true);
          });
        } else {
          showToast('💌 私密訊息已安全傳送（絕不會公開顯示）！', true);
        }
      });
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
          if (btn) { btn.disabled = true; btn.textContent = '⏳ 雲端驗證中...'; }
          try {
            const res = await window.FungCloud.adminCall('admin_bootstrap', pwd, {});
            if (res && res.ok) {
              adminUnlocked = true;
              adminPasswordSession = pwd;
              if (Array.isArray(res.students) && res.students.length > 0) {
                res.students.forEach(upsertStudent);
              }
              if (Array.isArray(res.privateMessages)) state.parentMessages = res.privateMessages;
              if (res.settings) Object.assign(state.settings, res.settings);
              saveState();
              render();
              showToast('🔓 雲端密碼驗證成功，歡迎回到馮Sir後台！', true);
            } else {
              showToast(`❌ ${(res && res.error) || '密碼不正確或雲端未回應'}`);
              if (btn) { btn.disabled = false; btn.textContent = '🔓 驗證並進入後台'; }
            }
          } catch (err) {
            showToast('⚠️ 雲端連線失敗，請檢查 Google Apps Script 網址。');
            if (btn) { btn.disabled = false; btn.textContent = '🔓 驗證並進入後台'; }
          }
          return;
        }

        const fallbackPin = (window.FUNG_CONFIG && window.FUNG_CONFIG.localDemoPin) || 'fung2026';
        if (pwd === fallbackPin) {
          adminUnlocked = true;
          adminPasswordSession = pwd;
          render();
          showToast('🔓 歡迎回到馮Sir專用管理後台！');
        } else {
          showToast(`❌ 密碼不正確（離線示範密碼：${fallbackPin}）`);
        }
      });
    }

    const btnAdminLock = document.getElementById('btn-admin-lock');
    if (btnAdminLock) {
      btnAdminLock.addEventListener('click', () => {
        adminUnlocked = false;
        adminPasswordSession = '';
        if (!getCurrentStudent()) navigate('login');
        else render();
      });
    }

    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => { adminSubTab = btn.dataset.adminTab; render(); });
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

    document.querySelectorAll('[data-admin-grade]').forEach((btn) => {
      btn.addEventListener('click', () => { adminGradeFilter = btn.dataset.adminGrade; render(); });
    });
    document.querySelectorAll('[data-qr-grade]').forEach((btn) => {
      btn.addEventListener('click', () => { qrGradeFilter = btn.dataset.qrGrade; render(); });
    });
    const btnPrintQr = document.getElementById('btn-print-qr');
    if (btnPrintQr) btnPrintQr.addEventListener('click', () => window.print());

    document.querySelectorAll('[data-open-assign]').forEach((btn) => {
      btn.addEventListener('click', () => {
        adminAssignTargetCode = btn.dataset.openAssign;
        render();
      });
    });
    const btnCloseAssign = document.getElementById('btn-close-assign');
    if (btnCloseAssign) btnCloseAssign.addEventListener('click', () => { adminAssignTargetCode = null; render(); });

    const saveAssignedTargets = (targets, weeklyTargetVal) => {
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
      adminAssignTargetCode = null;
      render();
      showToast(`🎯 已更新 ${targetStu.code} 本週任務設定！`, true);
    };

    const assignForm = document.getElementById('admin-assign-form');
    if (assignForm) {
      assignForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const selected = Array.from(assignForm.querySelectorAll('input[name="assign-target"]:checked')).map((el) => el.value);
        const wTarget = document.getElementById('assign-weekly-target').value;
        saveAssignedTargets(selected, wTarget);
      });
    }
    const btnClearAssign = document.getElementById('btn-clear-assign');
    if (btnClearAssign) {
      btnClearAssign.addEventListener('click', () => {
        const wTarget = document.getElementById('assign-weekly-target') ? document.getElementById('assign-weekly-target').value : 3;
        saveAssignedTargets([], wTarget);
      });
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
        showToast('✅ 已新增發音詞卡並即時上架！', true);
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
        showToast('✅ 已更新首頁「馮Sir的話」公告！', true);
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
        showToast('✅ 已發佈新資源連結！', true);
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
        showToast('⏳ 正在測試連線 Google Sheets...');
        try {
          const boot = await window.FungCloud.fetchBootstrap();
          if (boot && boot.ok) {
            applyBootstrapData(boot);
            showToast('🟢 連線並同步 Google Sheets 成功！', true);
          } else {
            showToast('⚠️ 連線失敗：請確認 Web App 權限設定為「所有人（Anyone）」。');
          }
        } catch (err) {
          showToast('⚠️ 無法連線該網址，請核對網址是否正確。');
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
        showToast('📥 已匯出 118 位學生進度 CSV 報告！');
      });
    }

    const btnExportJson = document.getElementById('btn-export-json');
    if (btnExportJson) {
      btnExportJson.addEventListener('click', () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
        a.download = 'fung-sir-st-backup-v3.json';
        a.click();
        showToast('📦 已匯出完整備份 JSON！');
      });
    }

    const btnResetDemo = document.getElementById('btn-reset-demo');
    if (btnResetDemo) {
      btnResetDemo.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEY);
        state = loadState();
        saveState();
        render();
        showToast('🔄 已重設為初始 118 個學生預設資料！');
      });
    }
  }

  function applyBootstrapData(boot) {
    if (!boot || !boot.ok) return;
    if (boot.settings && boot.settings.fungSirMessage) {
      state.settings.fungSirMessage = boot.settings.fungSirMessage;
    }
    if (Array.isArray(boot.articles) && boot.articles.length > 0) state.parentArticles = boot.articles;
    if (Array.isArray(boot.resources) && boot.resources.length > 0) state.resources = boot.resources;
    if (Array.isArray(boot.leaderboard)) state.cloudLeaderboard = boot.leaderboard;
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
    const headerMascot = document.getElementById('header-mascot');
    if (headerMascot) headerMascot.innerHTML = window.FungArt.getFungSirMedia('happy');

    document.querySelectorAll('.site-header [data-nav], #mobile-bottom-nav [data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.nav));
    });

    const btnStuProfile = document.getElementById('btn-student-profile');
    if (btnStuProfile) btnStuProfile.addEventListener('click', () => navigate('pet'));

    const btnQuickPet = document.getElementById('btn-quick-pet');
    if (btnQuickPet) btnQuickPet.addEventListener('click', () => navigate('pet'));

    const btnWeekly = document.getElementById('btn-weekly-progress');
    if (btnWeekly) btnWeekly.addEventListener('click', openWeeklyModal);

    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) btnLogout.addEventListener('click', logoutToGate);

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const el = document.getElementById(btn.dataset.closeModal);
        if (el) el.hidden = true;
      });
    });

    const fontToggle = document.getElementById('btn-font-toggle');
    if (fontToggle) {
      fontToggle.addEventListener('click', () => {
        const on = document.body.classList.toggle('large-font');
        fontToggle.setAttribute('aria-pressed', String(on));
        showToast(on ? '👁️ 已開啟護眼大字體模式' : '已恢復標準字體');
      });
    }

    const urlParams = new URLSearchParams(window.location.search);
    const qrCode = urlParams.get('code');
    if (qrCode && !activeStudentCode) {
      loginInputVal = qrCode.replace(/\D/g, '').slice(0, 5);
    }

    updateHeaderUI();
    render();

    if (window.FungCloud && window.FungCloud.isConnected()) {
      window.FungCloud.fetchBootstrap().then((boot) => {
        if (boot && boot.ok) {
          applyBootstrapData(boot);
          render();
        }
      });
      if (qrCode && !activeStudentCode) {
        window.FungCloud.fetchStudent(qrCode).then((res) => {
          if (res && res.ok && res.student) {
            upsertStudent(res.student);
            saveState();
            render();
          }
        });
      }
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
