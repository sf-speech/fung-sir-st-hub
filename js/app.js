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

  function daysBetweenHK(dateStrA, dateStrB) {
    if (!dateStrA || !dateStrB) return 0;
    const msA = Date.parse(`${dateStrA}T00:00:00Z`);
    const msB = Date.parse(`${dateStrB}T00:00:00Z`);
    if (Number.isNaN(msA) || Number.isNaN(msB)) return 0;
    return Math.floor((msB - msA) / 86400000);
  }

  function getPetCatalogData() {
    const def = window.FUNG_DEFAULT_DATA || {};
    return {
      landmarks: (def && def.landmarks) || [],
      items: (def && def.petItems) || [],
      accessories: (def && def.petAccessories) || []
    };
  }

  function isTestRangeCode(raw) {
    if (window.isFungTestRangeCode) return window.isFungTestRangeCode(raw);
    const digits = String(raw === null || raw === undefined ? '' : raw).replace(/\D/g, '').trim();
    if (!digits) return false;
    const clean = digits.length <= 5 ? digits.padStart(5, '0') : digits;
    return /^05\d{3}$/.test(clean);
  }

  function isTestCode(raw) {
    if (window.isFungTestCode) return window.isFungTestCode(raw);
    const digits = String(raw === null || raw === undefined ? '' : raw).replace(/\D/g, '').trim();
    if (!digits) return false;
    const clean = digits.length <= 5 ? digits.padStart(5, '0') : digits;
    return /^05\d{3}$/.test(clean) || clean === '03489';
  }

  function isTestStudent(stu) {
    return Boolean(
      stu && (stu.isTestAccount || stu.grade === '試用' || stu.grade === '測試' || isTestCode(stu.code))
    );
  }

  function isStudentOnboarded(stu) {
    return Boolean(stu && stu.artLevelProgress && stu.artLevelProgress._onboardingDone === true);
  }

  function resetStudentProgressToZero(stu, opts = {}) {
    if (!stu) return null;
    const preserveAssignments = opts.preserveAssignments !== false;
    const prevProg = stu.artLevelProgress && typeof stu.artLevelProgress === 'object' ? stu.artLevelProgress : {};
    const prevEpoch = Number(prevProg._resetEpoch || 0);
    const targetEpoch = Number(opts.resetEpoch || Date.now());
    const nextEpoch = Math.max(targetEpoch, prevEpoch);

    const nextProg = {
      _onboardingDone: false,
      _resetEpoch: nextEpoch,
      _petCare: {
        xp: 0,
        level: 1,
        inventory: { sound_candy: 0, story_book: 0, sentence_block: 0 },
        unlockedAccessories: ['acc_school_cap'],
        equipped: { head: 'none', face: 'none', aura: 'none' },
        lastLoginDate: '',
        isNapping: false,
        weeklyChestClaimedWeek: ''
      },
      _cookedFoods: {}
    };
    if (preserveAssignments) {
      if (prevProg._narrativeLevel) nextProg._narrativeLevel = prevProg._narrativeLevel;
      if (prevProg._narrativeLevelEditedAt) nextProg._narrativeLevelEditedAt = prevProg._narrativeLevelEditedAt;
      if (prevProg._assignedStoryHistory && typeof prevProg._assignedStoryHistory === 'object') {
        nextProg._assignedStoryHistory = { ...prevProg._assignedStoryHistory };
      }
    }

    stu.stars = 0;
    stu.weeklyWeekKey = getHKWeekKey();
    stu.weeklySessions = 0;
    stu.weeklyDays = [];
    stu.weeklyCompletedTargets = [];
    stu.completedAssignedWeek = '';
    stu.totalSessions = 0;
    if (!preserveAssignments) {
      stu.assignedTargets = [];
      stu.weeklyTarget = 3;
    }
    stu.petHunger = 60;
    stu.petMood = 65;
    stu.equippedHat = 'none';
    stu.equippedBg = 'school';
    stu.ownedHats = ['none'];
    stu.unlockedLandmarks = ['school'];
    stu.artStats = {};
    stu.artLevelProgress = nextProg;
    stu.narrativeDone = 0;
    stu.completedStories = [];
    stu.lastActive = '尚未登入';
    stu.lastNicknameChangeDate = '';
    ensureStudentWeekFresh(stu);
    return stu;
  }

  function ensureTestStudentByCode(rawCode) {
    const clean = normalizeCode(rawCode);
    if (!isTestRangeCode(clean)) return null;
    const existing = state.students.find((s) => normalizeCode(s.code) === clean);
    if (existing) {
      existing.grade = '測試';
      existing.isTestAccount = true;
      ensureStudentWeekFresh(existing);
      return existing;
    }
    const created = window.createFreshStudentRecord
      ? window.createFreshStudentRecord(clean, state.pets, state.adjectives, getHKWeekKey(), {
          grade: '測試',
          isTestAccount: true
        })
      : {
          code: clean,
          grade: '測試',
          adjective: '勇敢',
          animal: '柴犬',
          petId: 'shiba',
          stars: 0,
          weeklyWeekKey: getHKWeekKey(),
          weeklySessions: 0,
          weeklyTarget: 3,
          weeklyDays: [],
          totalSessions: 0,
          assignedTargets: [],
          weeklyCompletedTargets: [],
          completedAssignedWeek: '',
          petHunger: 60,
          petMood: 65,
          equippedHat: 'none',
          equippedBg: 'school',
          ownedHats: ['none'],
          unlockedLandmarks: ['school'],
          artStats: {},
          artLevelProgress: {
            _onboardingDone: false,
            _resetEpoch: window.FUNG_LAUNCH_RESET_EPOCH || 1700000000000,
            _cookedFoods: {}
          },
          narrativeDone: 0,
          completedStories: [],
          lastActive: '尚未登入',
          lastNicknameChangeDate: '',
          isTestAccount: true
        };
    ensureStudentWeekFresh(created);
    state.students.push(created);
    saveState();
    return created;
  }

  function ensurePetCareState(stu) {
    if (!stu) return null;
    if (!stu.artLevelProgress || typeof stu.artLevelProgress !== 'object') {
      stu.artLevelProgress = {};
    }
    if (!Array.isArray(stu.unlockedLandmarks) || stu.unlockedLandmarks.length === 0) {
      stu.unlockedLandmarks = ['school'];
    }
    const cat = getPetCatalogData();
    const raw = stu.artLevelProgress._petCare;
    const pc = raw && typeof raw === 'object' ? { ...raw } : {};

    const defaultXp = Math.max(0, Number(stu.totalSessions || 0));
    pc.xp = typeof pc.xp === 'number' && pc.xp >= 0 ? Math.floor(pc.xp) : defaultXp;
    pc.level = 1 + Math.floor(pc.xp / 3);

    const inv = pc.inventory && typeof pc.inventory === 'object' ? { ...pc.inventory } : {};
    pc.inventory = {
      sound_candy: Math.max(0, Number(inv.sound_candy || 0)),
      story_book: Math.max(0, Number(inv.story_book || 0)),
      sentence_block: Math.max(0, Number(inv.sentence_block || 0))
    };

    const unlockedSet = new Set(Array.isArray(pc.unlockedAccessories) ? pc.unlockedAccessories : []);
    unlockedSet.add('acc_school_cap');
    cat.landmarks.forEach((lm) => {
      if (stu.unlockedLandmarks.includes(lm.id) && lm.rewardAccessoryId) {
        unlockedSet.add(lm.rewardAccessoryId);
      }
    });
    pc.unlockedAccessories = Array.from(unlockedSet);

    const eq = pc.equipped && typeof pc.equipped === 'object' ? { ...pc.equipped } : {};
    pc.equipped = {
      head: eq.head && unlockedSet.has(eq.head) ? eq.head : 'none',
      face: eq.face && unlockedSet.has(eq.face) ? eq.face : 'none',
      aura: eq.aura && unlockedSet.has(eq.aura) ? eq.aura : 'none'
    };

    pc.lastLoginDate = String(pc.lastLoginDate || '');
    pc.isNapping = Boolean(pc.isNapping);
    pc.weeklyChestClaimedWeek = String(pc.weeklyChestClaimedWeek || '');

    stu.artLevelProgress._petCare = pc;
    return pc;
  }

  function ensureStudentWeekFresh(stu) {
    if (!stu) return false;
    const currentWeek = getHKWeekKey();
    let rolled = false;
    if (stu.weeklyWeekKey !== currentWeek) {
      stu.weeklyWeekKey = currentWeek;
      stu.weeklySessions = 0;
      stu.weeklyDays = [];
      stu.weeklyCompletedTargets = [];
      stu.completedAssignedWeek = '';
      rolled = true;
    }
    if (!Array.isArray(stu.weeklyDays)) stu.weeklyDays = [];
    if (!Array.isArray(stu.assignedTargets)) stu.assignedTargets = [];
    if (!Array.isArray(stu.weeklyCompletedTargets)) stu.weeklyCompletedTargets = [];
    if (!stu.artStats) stu.artStats = {};
    if (!stu.artLevelProgress) stu.artLevelProgress = {};
    if (!Array.isArray(stu.completedStories)) stu.completedStories = [];
    if (!Array.isArray(stu.ownedHats)) stu.ownedHats = ['none'];
    if (!Array.isArray(stu.unlockedLandmarks) || stu.unlockedLandmarks.length === 0) stu.unlockedLandmarks = ['school'];
    if (!stu.lastNicknameChangeDate && stu.artLevelProgress._lastNickDate) {
      stu.lastNicknameChangeDate = stu.artLevelProgress._lastNickDate;
    }
    ensurePetCareState(stu);
    return rolled;
  }

  function loadState() {
    const base = deepClone(window.FUNG_DEFAULT_DATA);
    const launchEpoch = window.FUNG_LAUNCH_RESET_EPOCH || 1700000000000;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.students) && parsed.students.length >= 100) {
          parsed.pets = base.pets;
          parsed.adjectives = base.adjectives;
          parsed.hats = base.hats;
          parsed.petFoods = base.petFoods;
          parsed.petItems = base.petItems;
          parsed.petAccessories = base.petAccessories;
          parsed.parentArticleCategories = base.parentArticleCategories;
          parsed.landmarks = base.landmarks;
          parsed.stories = base.stories;
          if (!Array.isArray(parsed.parentArticles) || parsed.parentArticles.length === 0) {
            parsed.parentArticles = base.parentArticles;
          } else {
            parsed.parentArticles = parsed.parentArticles.map((a) => {
              if (a && a.id === 'art-1' && a.tag === '發音貼士 · 6級進階') return { ...a, tag: '發音貼士' };
              if (a && a.id === 'art-2' && a.tag === '敍事技巧 · 家長錦囊') return { ...a, tag: '敍事技巧' };
              if (a && a.id === 'art-3' && /善用「本週專屬任務」/.test(String(a.title || ''))) {
                const freshArt3 = base.parentArticles.find((b) => b.id === 'art-3');
                if (freshArt3) return freshArt3;
              }
              return a;
            });
          }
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
          // 自動升級至 v4.9（更新 L1 單音題庫與圖卡、8 款食物及 57 件配件），保留自訂詞卡
          const builtInWordRe = /^(g|z|d|n|k|s|c|m)-(cv|ch|wh|wt|sn|ps)-\d+$/;
          const oldGroups = Array.isArray(parsed.articulationGroups) ? parsed.articulationGroups : [];
          parsed.articulationGroups = base.articulationGroups.map((baseGroup) => {
            const prevGroup = oldGroups.find((g) => g && g.id === baseGroup.id);
            const prevLevels = prevGroup && Array.isArray(prevGroup.levels) ? prevGroup.levels : [];
            return {
              ...baseGroup,
              levels: baseGroup.levels.map((baseLevel) => {
                const prevLevel = prevLevels.find((l) => l && l.key === baseLevel.key);
                const customItems = prevLevel && Array.isArray(prevLevel.items)
                  ? prevLevel.items.filter((it) => it && it.id && !builtInWordRe.test(String(it.id)))
                  : [];
                return {
                  ...baseLevel,
                  items: [...baseLevel.items, ...customItems]
                };
              })
            };
          });
          parsed.petFoods = base.petFoods;
          parsed.petAccessories = base.petAccessories;

          // 確保預置測試編號 05000–05002 及舊版 03489 存在並統一歸類為「測試」
          const defaultTestCodes = (window.FUNG_DEFAULT_TEST_CODES || ['05000', '05001', '05002']).concat(['03489']);
          parsed.students.forEach((s) => {
            if (!s) return;
            s.code = normalizeCode(s.code);
            if (isTestCode(s.code)) {
              s.grade = '測試';
              s.isTestAccount = true;
            }
          });
          defaultTestCodes.forEach((tCode) => {
            if (!parsed.students.some((s) => normalizeCode(s.code) === tCode)) {
              const seedStu = base.students.find((s) => normalizeCode(s.code) === tCode);
              if (seedStu) parsed.students.push(seedStu);
            }
          });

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

          // v5.0 派發家長前一次性清空舊有 26xxx 測試進度（保留已指派任務與故事級別）
          if (!parsed._launchResetV5) {
            parsed.students.forEach((s) => {
              if (s && /^26\d{3}$/.test(normalizeCode(s.code))) {
                resetStudentProgressToZero(s, { preserveAssignments: true, resetEpoch: launchEpoch });
              }
            });
            parsed.practiceLogs = parsed.practiceLogs.filter((l) => !/^26\d{3}$/.test(normalizeCode(l.code)));
            parsed.parentMessages = parsed.parentMessages.filter((m) => !/^msg-demo-/.test(String((m && m.id) || '')));
            parsed._launchResetV5 = true;
          }

          parsed.students.forEach(ensureStudentWeekFresh);
          return parsed;
        }
      }
    } catch (e) {}
    if (!Array.isArray(base.practiceLogs)) base.practiceLogs = [];
    base._launchResetV5 = true;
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
  let adminLogScope = 'real';
  let adminMsgScope = 'real';
  let adminNewTestCode = '';
  let qrGradeFilter = 'ALL';
  let adminActiveChatCode = null;
  let chatSyncLoading = false;
  let seenTherapistMsgId = '';

  // Articulation runtime state
  let artGroupId = state.articulationGroups[0].id;
  let artLevelKey = state.articulationGroups[0].levels[0].key;
  let artShowPicker = true;
  let artSkipPickerOnce = false;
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

  // Narrative Story Grammar runtime state (v4.1)
  let narSessionCode = '';
  let narPhase = 'select_elements';
  let narLevelOverride = null;
  let narSelectCards = [];
  let narSelectedElKeys = new Set();
  let narWrongDistractorKey = null;
  let narOrderSlots = [];
  let narOrderTray = [];
  let narSelectedTrayKey = null;
  let narOrderChecked = false;
  let narDemoProbed = {};
  let narDemoOpenPromptKey = null;
  let narParentTicks = {};
  let narAttempt1Used = [];
  let narAttempt1Missed = [];
  let narCurrentAttempt = 1;
  let narQueue = [];
  let narQueueIdx = 0;
  let narStoryStage = 'arrange';
  let narScaffold = 'base';
  let narNextScaffoldPreview = '';
  let narOrder = [];
  let selectedSwapIndex = null;
  let orderChecked = false;
  let narIs1Countdown = 10;
  let narIs1TimerId = null;
  let narRecCountdown = 0;
  let narRecCountdownTimerId = null;
  let narSessionStartedAt = 0;
  let narSessionStarsEarned = 0;
  let narSessionRecords = [];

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

  // Phonetic Radical Word Recognition v2 (雙軌制・五層級 ARA 魔法認讀訓練) runtime state
  let rdBankCache = null;
  let rdBankLoading = false;
  let rdBankError = '';
  let rdActiveTrack = 'ARA'; // 'ARA' | 'SEMANTIC_ONLY'
  let rdLevelFilter = 'ALL';
  let rdActiveFamilyId = null;
  let rdStage = 'op_flash';
  let rdOrder = [];
  let rdQuestionIdx = 0;
  let rdOptions = [];
  let rdSolved = false;
  let rdWrongChar = null;
  let rdPickedChar = null;
  let rdCorrectFirstTry = 0;
  let rdHadWrongOnCurrent = false;
  let rdDualColor = true;
  let rdShowJyutping = false;
  let rdStageSummary = null;
  // v2 game-specific runtime state
  let rdBaseSoundAck = false;
  let rdFlashRevealed = false;
  let rdFlashNoTimer = true;
  let rdIrcStep = 0;
  let rdSortSelectedChar = null;
  let rdSortedMap = {}; // char -> bucketKey ('core' | 'egg' | clusterId)
  let rdSortWrongKey = '';
  let rdRadicalOptions = [];
  let rdRadicalWrong = '';
  let rdSkipHomeOnce = false;
  let adminRdFilter = 'ALL'; // 'ALL' | 'L12' | 'L34' | 'TRACK_B'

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
  let onboardingPetId = 'shiba';
  let onboardingAdj = '勇敢';
  let onboardingAnimal = '柴犬';
  let petHappyBoost = false;
  let draftAdj = null;
  let draftAnimal = null;

  function initOnboardingDraft(stu) {
    const petMeta = stu ? getPetMeta(stu.petId) : getPetMeta('shiba');
    onboardingPetId = petMeta ? petMeta.id : 'shiba';
    onboardingAdj = (stu && stu.adjective) || '勇敢';
    onboardingAnimal = (stu && stu.animal) || (petMeta ? petMeta.animal : '柴犬');
  }
  let petKitchenFoodId = '';
  let petKitchenBowl = new Set();
  let petKitchenJustFedId = '';
  let petSubTab = 'items';
  let petWardrobeSlot = 'head';
  let petStageAnimState = '';
  let petStageAnimTimer = null;
  let petLastBubbleText = '';
  let petNicknameOpen = false;
  let narDemoScriptOpen = false;
  let narPracticeScriptOpen = false;
  let petLastChestReward = null;
  let lastTaskPetReward = null;
  let celPetTimerId = null;
  let narSessionDroppedCount = 0;
  let narSessionLastReward = null;

  // Parent Encyclopedia & Admin Article CMS state
  let selectedParentArticleId = null;
  let parentArticleCategoryFilter = 'ALL';
  let adminEditingArticleId = null;
  let adminConfirmDeleteArticleId = null;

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
    const cloudRd = (cloudProg && cloudProg._readingMastery) || {};
    const localRd = (localProg && localProg._readingMastery) || {};
    if (Object.keys(cloudRd).length > 0 || Object.keys(localRd).length > 0) {
      const mRd = { ...cloudRd };
      Object.keys(localRd).forEach((fid) => {
        const cEntry = cloudRd[fid] || {};
        const lEntry = localRd[fid] || {};
        const stages = Array.from(new Set([...(cEntry.stages || []), ...(lEntry.stages || [])]));
        mRd[fid] = {
          stages,
          badgeUnlocked: Boolean(cEntry.badgeUnlocked || lEntry.badgeUnlocked || stages.length >= 3),
          badgeTier: String(lEntry.badgeTier || cEntry.badgeTier || ''),
          updatedAt: String(lEntry.updatedAt || cEntry.updatedAt || '')
        };
      });
      merged._readingMastery = mRd;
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
    const cLv = cloudProg && cloudProg._narrativeLevel;
    const lLv = localProg && localProg._narrativeLevel;
    const cLvAt = Number((cloudProg && cloudProg._narrativeLevelEditedAt) || 0);
    const lLvAt = Number((localProg && localProg._narrativeLevelEditedAt) || 0);
    if (lLv && (!cLv || lLvAt > cLvAt)) {
      merged._narrativeLevel = lLv;
      merged._narrativeLevelEditedAt = lLvAt;
    } else if (cLv) {
      merged._narrativeLevel = cLv;
      merged._narrativeLevelEditedAt = cLvAt;
    }

    const cHist = (cloudProg && cloudProg._assignedStoryHistory) || {};
    const lHist = (localProg && localProg._assignedStoryHistory) || {};
    if (Object.keys(cHist).length > 0 || Object.keys(lHist).length > 0) {
      const mHist = { ...cHist };
      Object.keys(lHist).forEach((sid) => {
        if (!mHist[sid] || lHist[sid] > mHist[sid]) mHist[sid] = lHist[sid];
      });
      merged._assignedStoryHistory = mHist;
    }

    const cWarm = (cloudProg && cloudProg._narWarmupDate) || '';
    const lWarm = (localProg && localProg._narWarmupDate) || '';
    if (cWarm || lWarm) {
      merged._narWarmupDate = lWarm >= cWarm ? lWarm : cWarm;
    }

    const cRecs = (cloudProg && Array.isArray(cloudProg._narrativeRecords) && cloudProg._narrativeRecords) || [];
    const lRecs = (localProg && Array.isArray(localProg._narrativeRecords) && localProg._narrativeRecords) || [];
    if (cRecs.length > 0 || lRecs.length > 0) {
      const recMap = new Map();
      [...lRecs, ...cRecs].forEach((r) => {
        if (!r) return;
        const rk = `${r.timestampHK || ''}|${r.storyId || ''}|${r.attempt || 1}|${r.scaffold || ''}`;
        if (!recMap.has(rk)) recMap.set(rk, r);
      });
      merged._narrativeRecords = Array.from(recMap.values())
        .sort((a, b) => String(b.timestampHK || '').localeCompare(String(a.timestampHK || '')))
        .slice(0, 30);
    }

    const cCooked = (cloudProg && cloudProg._cookedFoods) || {};
    const lCooked = (localProg && localProg._cookedFoods) || {};
    if (Object.keys(cCooked).length > 0 || Object.keys(lCooked).length > 0) {
      const mCooked = { ...cCooked };
      Object.keys(lCooked).forEach((fid) => {
        mCooked[fid] = Math.max(Number(mCooked[fid] || 0), Number(lCooked[fid] || 0));
      });
      merged._cookedFoods = mCooked;
    }

    const cPet = (cloudProg && cloudProg._petCare) || null;
    const lPet = (localProg && localProg._petCare) || null;
    if (cPet || lPet) {
      const a = cPet || {};
      const b = lPet || {};
      const xp = Math.max(Number(a.xp || 0), Number(b.xp || 0));
      const invA = a.inventory || {};
      const invB = b.inventory || {};
      const useLocalInv = b.xp >= a.xp;
      const mergedAcc = Array.from(new Set([...(a.unlockedAccessories || []), ...(b.unlockedAccessories || [])]));
      const eq = { ...(a.equipped || {}), ...(b.equipped || {}) };
      const lastLoginA = String(a.lastLoginDate || '');
      const lastLoginB = String(b.lastLoginDate || '');
      const chestWeek = String(b.weeklyChestClaimedWeek || '') >= String(a.weeklyChestClaimedWeek || '')
        ? String(b.weeklyChestClaimedWeek || '')
        : String(a.weeklyChestClaimedWeek || '');
      merged._petCare = {
        xp,
        level: 1 + Math.floor(xp / 3),
        inventory: {
          sound_candy: Number((useLocalInv ? invB.sound_candy : invA.sound_candy) ?? Math.max(Number(invA.sound_candy || 0), Number(invB.sound_candy || 0))),
          story_book: Number((useLocalInv ? invB.story_book : invA.story_book) ?? Math.max(Number(invA.story_book || 0), Number(invB.story_book || 0))),
          sentence_block: Number((useLocalInv ? invB.sentence_block : invA.sentence_block) ?? Math.max(Number(invA.sentence_block || 0), Number(invB.sentence_block || 0)))
        },
        unlockedAccessories: mergedAcc,
        equipped: eq,
        lastLoginDate: lastLoginB >= lastLoginA ? lastLoginB : lastLoginA,
        isNapping: Boolean(lastLoginB >= lastLoginA ? b.isNapping : a.isNapping),
        weeklyChestClaimedWeek: chestWeek
      };
    }

    merged._onboardingDone = Boolean((cloudProg && cloudProg._onboardingDone) || (localProg && localProg._onboardingDone));
    merged._resetEpoch = Math.max(
      Number((cloudProg && cloudProg._resetEpoch) || 0),
      Number((localProg && localProg._resetEpoch) || 0)
    );

    return merged;
  }

  function mergeCloudStudentSafely(cloudStu) {
    if (!cloudStu || !cloudStu.code) return;
    cloudStu.code = normalizeCode(cloudStu.code);
    if (isTestCode(cloudStu.code)) {
      cloudStu.grade = '測試';
      cloudStu.isTestAccount = true;
    }
    ensureStudentWeekFresh(cloudStu);
    const local = state.students.find((s) => normalizeCode(s.code) === cloudStu.code);
    if (!local) {
      upsertStudent(cloudStu);
      return;
    }

    const localEpoch = Number((local.artLevelProgress && local.artLevelProgress._resetEpoch) || 0);
    const cloudEpoch = Number((cloudStu.artLevelProgress && cloudStu.artLevelProgress._resetEpoch) || 0);

    // 雲端已執行較新的重設（例如 resetAll26Students 或測試編號重設為 0）：以雲端全新狀態為準
    if (cloudEpoch > localEpoch) {
      const idx = state.students.findIndex((s) => normalizeCode(s.code) === cloudStu.code);
      if (idx >= 0) state.students[idx] = { ...cloudStu };
      else state.students.push({ ...cloudStu });
      return;
    }

    // 本機已完成 v5.0 清空重設，但雲端試算表仍是舊資料（如尚未重設的 stars: 5）：保留本機由 0 開始進度，僅同步老師指派任務
    if (localEpoch > cloudEpoch) {
      if (Array.isArray(cloudStu.assignedTargets)) {
        local.assignedTargets = cloudStu.assignedTargets.slice();
      }
      if (cloudStu.weeklyTarget) {
        local.weeklyTarget = Number(cloudStu.weeklyTarget);
      }
      if (!local.artLevelProgress || typeof local.artLevelProgress !== 'object') {
        local.artLevelProgress = {};
      }
      const cProg = cloudStu.artLevelProgress || {};
      const cLvAt = Number(cProg._narrativeLevelEditedAt || 0);
      const lLvAt = Number(local.artLevelProgress._narrativeLevelEditedAt || 0);
      if (cProg._narrativeLevel && (!local.artLevelProgress._narrativeLevel || cLvAt > lLvAt)) {
        local.artLevelProgress._narrativeLevel = cProg._narrativeLevel;
        local.artLevelProgress._narrativeLevelEditedAt = cLvAt;
      }
      if (cProg._assignedStoryHistory && typeof cProg._assignedStoryHistory === 'object') {
        local.artLevelProgress._assignedStoryHistory = {
          ...cProg._assignedStoryHistory,
          ...(local.artLevelProgress._assignedStoryHistory || {})
        };
      }
      upsertStudent(local);
      return;
    }

    const shouldProtectLocal =
      hasPendingSyncForCode(cloudStu.code) ||
      (local.weeklyWeekKey === cloudStu.weeklyWeekKey && (local.totalSessions || 0) > (cloudStu.totalSessions || 0)) ||
      (local.stars || 0) > (cloudStu.stars || 0) ||
      (isStudentOnboarded(local) && !isStudentOnboarded(cloudStu));
    if (!shouldProtectLocal) {
      upsertStudent(cloudStu);
      return;
    }
    const cloudAdoptedOnly = isStudentOnboarded(cloudStu) && !isStudentOnboarded(local);
    const sameWeek = local.weeklyWeekKey === cloudStu.weeklyWeekKey;
    const merged = {
      ...cloudStu,
      petId: cloudAdoptedOnly ? cloudStu.petId : local.petId,
      adjective: cloudAdoptedOnly ? cloudStu.adjective : local.adjective,
      animal: cloudAdoptedOnly ? cloudStu.animal : local.animal,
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

  function lookupStudentByCode(raw, opts = {}) {
    const clean = String(raw || '').replace(/\D/g, '').trim();
    if (!clean) return null;
    const found = state.students.find((s) => String(s.code) === clean) || null;
    if (found) return found;
    if (opts && opts.autoCreateTest && isTestRangeCode(clean)) {
      return ensureTestStudentByCode(clean);
    }
    return null;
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

  function checkPetNapOnLogin(stu) {
    if (!stu) return false;
    const pc = ensurePetCareState(stu);
    const todayHK = getTodayDateHK();
    let enteredNap = false;
    if (pc.lastLoginDate) {
      const gap = daysBetweenHK(pc.lastLoginDate, todayHK);
      if (gap >= 3) {
        pc.isNapping = true;
        enteredNap = true;
      }
    }
    pc.lastLoginDate = todayHK;
    return enteredNap;
  }

  function getPetLevelInfo(stu) {
    const pc = ensurePetCareState(stu);
    const xp = (pc && pc.xp) || 0;
    const level = (pc && pc.level) || 1;
    const inLevelXp = xp % 3;
    const remainingTasks = 3 - inLevelXp;
    const pct = Math.round((inLevelXp / 3) * 100);
    return { level, xp, inLevelXp, xpPerLevel: 3, remainingTasks, pct };
  }

  function canClaimWeeklyChest(stu) {
    if (!stu) return false;
    const pc = ensurePetCareState(stu);
    return (stu.weeklySessions || 0) >= (stu.weeklyTarget || 3) && pc.weeklyChestClaimedWeek !== stu.weeklyWeekKey;
  }

  function getPetSpeechText(stu) {
    if (petLastBubbleText) return petLastBubbleText;
    if (!stu) return '你好！一起來練習吧！';
    const pc = ensurePetCareState(stu);
    if (pc.isNapping) return '等你說一個故事叫醒我…';
    if (canClaimWeeklyChest(stu)) return '本週達標！快打開魔法寶箱！';
    const lines = [
      '你發音越來越清晰，真棒！',
      '今天想去哪個港鐵站探險？',
      '再做任務，我就能升級了！'
    ];
    return lines[(pc.level || 1) % lines.length];
  }

  function syncStationAccessories(stu, landmarkId = null) {
    if (!stu) return null;
    const cat = getPetCatalogData();
    const targetLm = landmarkId ? cat.landmarks.find((l) => l.id === landmarkId) : null;
    const rewardAccId = targetLm && targetLm.rewardAccessoryId ? targetLm.rewardAccessoryId : '';
    const existingSet = new Set(
      (stu.artLevelProgress && stu.artLevelProgress._petCare && stu.artLevelProgress._petCare.unlockedAccessories) || []
    );
    const alreadyHad = rewardAccId ? existingSet.has(rewardAccId) : true;
    const pc = ensurePetCareState(stu);
    if (rewardAccId && !pc.unlockedAccessories.includes(rewardAccId)) {
      pc.unlockedAccessories.push(rewardAccId);
    }
    if (!alreadyHad && rewardAccId) {
      return cat.accessories.find((a) => a.id === rewardAccId) || null;
    }
    return null;
  }

  function grantPetTaskReward(stu, activityType) {
    if (!stu) return null;
    const wasNapping = Boolean(
      stu.artLevelProgress && stu.artLevelProgress._petCare && stu.artLevelProgress._petCare.isNapping
    );
    const pc = ensurePetCareState(stu);
    const oldLevel = pc.level || 1;
    pc.xp = Number(pc.xp || 0) + 1;
    pc.level = 1 + Math.floor(pc.xp / 3);
    const leveledUp = pc.level > oldLevel;

    const dropMap = {
      articulation: 'sound_candy',
      narrative: 'story_book',
      complex: 'sentence_block',
      reading: 'story_book',
      reading_decode: 'story_book',
      reading_radar: 'sound_candy',
      reading_detective: 'sentence_block',
      oakville: 'robot_cookie'
    };
    const dropId = dropMap[activityType] || 'sound_candy';
    pc.inventory[dropId] = Number(pc.inventory[dropId] || 0) + 1;
    pc.lastLoginDate = getTodayDateHK();

    if (wasNapping || pc.isNapping) {
      pc.isNapping = false;
      stu.petMood = 100;
      stu.petHunger = Math.max(Number(stu.petHunger || 80), 90);
    } else {
      stu.petMood = Math.min(100, Number(stu.petMood || 85) + 6);
    }

    const cat = getPetCatalogData();
    const droppedItem = cat.items.find((it) => it.id === dropId) || null;
    const lvInfo = getPetLevelInfo(stu);
    const rewardSummary = {
      droppedItem,
      leveledUp,
      newLevel: pc.level,
      remainingTasks: lvInfo.remainingTasks,
      wokeUp: wasNapping,
      chestReady: canClaimWeeklyChest(stu)
    };
    lastTaskPetReward = rewardSummary;
    saveState();
    return rewardSummary;
  }

  function openWeeklyMagicChest(stu) {
    if (!stu || !canClaimWeeklyChest(stu)) return null;
    const pc = ensurePetCareState(stu);
    const cat = getPetCatalogData();
    const owned = new Set(pc.unlockedAccessories || []);
    const unownedChest = cat.accessories.filter((a) => a.source === 'chest' && !owned.has(a.id));
    const unownedAny = cat.accessories.filter((a) => !owned.has(a.id));
    const pool = unownedChest.length > 0 ? unownedChest : unownedAny;

    pc.weeklyChestClaimedWeek = stu.weeklyWeekKey;
    if (pool.length > 0) {
      const wonAcc = pool[Math.floor(Math.random() * pool.length)];
      if (!pc.unlockedAccessories.includes(wonAcc.id)) {
        pc.unlockedAccessories.push(wonAcc.id);
      }
      petLastChestReward = { type: 'acc', accessory: wonAcc };
    } else {
      stu.stars += 5;
      pc.inventory.sound_candy = Number(pc.inventory.sound_candy || 0) + 1;
      pc.inventory.story_book = Number(pc.inventory.story_book || 0) + 1;
      pc.inventory.sentence_block = Number(pc.inventory.sentence_block || 0) + 1;
      petLastChestReward = { type: 'bonus', stars: 5 };
    }
    petLastBubbleText = '魔法寶箱好驚喜！';
    saveState();
    syncCurrentStudentToCloud();
    return petLastChestReward;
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
    if (!text) return;
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      return;
    }
    try {
      maybeShowIosAudioTip();
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(String(text));
      const hkVoice = pickHkVoice();
      if (hkVoice) utter.voice = hkVoice;
      utter.lang = 'zh-HK';
      utter.rate = rate;
      utter.pitch = 1.03;
      window.speechSynthesis.speak(utter);
    } catch (e) {}
  }

  function clearNarTimers() {
    if (narIs1TimerId) {
      clearInterval(narIs1TimerId);
      narIs1TimerId = null;
    }
    if (narRecCountdownTimerId) {
      clearInterval(narRecCountdownTimerId);
      narRecCountdownTimerId = null;
    }
    narRecCountdown = 0;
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
    clearNarTimers();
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
    if (baseId === 'reading') {
      return { label: '魔法認讀訓練', type: 'reading', baseId, levelKey };
    }
    if (baseId === 'oakville') {
      return { label: '🤖 機械人流暢說話站（Oakville）', type: 'oakville', baseId, levelKey };
    }
    if (/^rd-/.test(baseId)) {
      const famId = baseId.slice(3);
      const bank = Array.isArray(window.WORD_RECOGNITION_BANK) ? window.WORD_RECOGNITION_BANK : [];
      const fam = bank.find((f) => f.id === famId);
      if (fam) {
        const trackTag = fam.track === 'SEMANTIC_ONLY' ? '防伏義族' : `L${fam.araTier}`;
        return {
          label: `認讀 ${trackTag}「${fam.phonetic}」家族`,
          type: 'reading',
          baseId,
          familyId: fam.id,
          levelKey
        };
      }
      return { label: `認讀家族 ${famId}`, type: 'reading', baseId, familyId: famId, levelKey };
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
        label: `故事 ${story.codeLabel || ''} 《${story.title}》`.replace(/\s+/g, ' ').trim(),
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
    const allRdIds = new Set((Array.isArray(window.WORD_RECOGNITION_BANK) ? window.WORD_RECOGNITION_BANK : []).map((f) => f.id));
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
        needsReading: true,
        needsOakville: true,
        allowedArtGroups: new Set(state.articulationGroups.map((g) => g.id)),
        allowedStories: new Set(state.stories.map((s) => s.id)),
        allowedComplexIds: allComplexIds,
        allowedReadingIds: allRdIds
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
        needsReading: true,
        needsOakville: true,
        allowedArtGroups: new Set(state.articulationGroups.map((g) => g.id)),
        allowedStories: new Set(state.stories.map((s) => s.id)),
        allowedComplexIds: allComplexIds,
        allowedReadingIds: allRdIds
      };
    }

    const allowedArtGroups = new Set();
    const allowedStories = new Set();
    const allowedComplexIds = new Set();
    const allowedReadingIds = new Set();
    let needsArticulation = false;
    let needsNarrative = false;
    let needsComplex = false;
    let needsReading = false;
    let needsOakville = false;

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
        } else if (state.stories.some((s) => s.id === info.baseId)) {
          allowedStories.add(info.baseId);
        }
      } else if (info.type === 'complex') {
        needsComplex = true;
        if (info.baseId === 'complex') {
          allComplexIds.forEach((cid) => allowedComplexIds.add(cid));
        } else {
          allowedComplexIds.add(info.baseId);
        }
      } else if (info.type === 'reading') {
        needsReading = true;
        if (info.baseId === 'reading') {
          allRdIds.forEach((rid) => allowedReadingIds.add(rid));
        } else if (info.familyId) {
          allowedReadingIds.add(info.familyId);
        }
      } else if (info.type === 'oakville') {
        needsOakville = true;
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
      needsReading,
      needsOakville,
      allowedArtGroups,
      allowedStories,
      allowedComplexIds,
      allowedReadingIds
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
            (parsed.baseId === targetId && (!parsed.levelKey || parsed.levelKey === levelKey)))) ||
        (activityType === 'reading' &&
          (parsed.baseId === 'reading' ||
            parsed.baseId === `rd-${targetId}` ||
            parsed.baseId === targetId)) ||
        (activityType === 'oakville' && parsed.baseId === 'oakville');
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
    const mainNav = document.querySelector('.main-nav');
    const shell = document.getElementById('app');

    const isOnboarding = currentTab === 'onboarding';
    const showChrome = currentTab !== 'login' && (stu !== null || currentTab === 'admin');
    if (headerEl) headerEl.hidden = !showChrome;
    if (mainNav) mainNav.hidden = currentTab === 'login' || isOnboarding || currentTab === 'admin';

    const showBottom = Boolean(stu && currentTab !== 'login' && currentTab !== 'admin' && !isOnboarding);
    if (bottomNav) bottomNav.hidden = !showBottom;
    if (shell) shell.classList.toggle('has-bottom-bar', showBottom);

    const mobileParentBtn = document.getElementById('btn-mobile-parent-menu');
    const mobileParentBadge = document.getElementById('mobile-parent-badge');
    if (mobileParentBtn) mobileParentBtn.hidden = !(stu && currentTab !== 'login' && currentTab !== 'admin' && !isOnboarding);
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
      if (label) {
        label.textContent = isOnboarding
          ? `${isTestStudent(stu) ? '測試' : stu.grade} · 編號 ${stu.code}（首次歡迎）`
          : formatStudentDisplay(stu);
      }
      if (petEmojiEl) {
        petEmojiEl.innerHTML = isOnboarding
          ? ico('sparkles')
          : window.FungArt.getPetAvatarSVG(stu.petId);
      }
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
      const isTaskChild = (currentTab === 'articulation' || currentTab === 'narrative' || currentTab === 'complex' || currentTab === 'reading' || currentTab === 'oakville') && navKey === 'tasks';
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

  let pendingOakvilleRef = null;

  function applyOakvilleClinicRef(stu, scoreVal) {
    if (!stu || scoreVal === null || scoreVal === undefined || scoreVal === '') return false;
    const n = Number(scoreVal);
    if (Number.isNaN(n)) return false;
    const clamped = Math.max(0, Math.min(10, Math.round(n)));
    if (!stu.artLevelProgress) stu.artLevelProgress = {};
    stu.artLevelProgress._oakvilleClinicSeverity = clamped;
    if (window.OakvilleModule && typeof window.OakvilleModule.setClinicSeverity === 'function') {
      window.OakvilleModule.setClinicSeverity(stu.code, clamped);
    } else {
      try {
        const key = `stHub_oakville_${stu.code}`;
        const prev = JSON.parse(localStorage.getItem(key) || '{}') || {};
        prev.clinicSeverity = clamped;
        localStorage.setItem(key, JSON.stringify(prev));
      } catch (_) {}
    }
    return true;
  }

  function loginWithStudent(stu, opts = {}) {
    ensureStudentWeekFresh(stu);
    if (pendingOakvilleRef !== null) {
      applyOakvilleClinicRef(stu, pendingOakvilleRef);
      pendingOakvilleRef = null;
    }
    checkPetNapOnLogin(stu);
    petLastBubbleText = '';
    petStageAnimState = '';
    petLastChestReward = null;
    lastTaskPetReward = null;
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
    initNarrativeSession(stu);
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

    const needsOnboarding = !isStudentOnboarded(stu);
    if (needsOnboarding) {
      initOnboardingDraft(stu);
      saveState();
      navigate('onboarding');
    } else {
      saveState();
      navigate('home');
      showToast(`歡迎回來，${formatStudentDisplay(stu)}！`, true);
    }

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
            const updated = getCurrentStudent();
            if (currentTab === 'onboarding' && updated && isStudentOnboarded(updated)) {
              navigate('home');
              showToast(`歡迎回來，${formatStudentDisplay(updated)}！`, true);
            } else {
              render();
            }
          }
        })
        .catch(() => {});
      loadStudentChatThread(stu.code, false);
    }
  }

  function logoutToGate() {
    clearNarTimers();
    if (celPetTimerId) {
      clearTimeout(celPetTimerId);
      celPetTimerId = null;
    }
    activeStudentCode = null;
    loginInputVal = '';
    narSessionCode = '';
    narQueue = [];
    petLastBubbleText = '';
    petStageAnimState = '';
    petLastChestReward = null;
    lastTaskPetReward = null;
    narSessionDroppedCount = 0;
    narSessionLastReward = null;
    petNicknameOpen = false;
    narDemoScriptOpen = false;
    narPracticeScriptOpen = false;
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {}
    navigate('login');
  }

  function navigate(tab) {
    stopAllPlayback();
    clearNarTimers();
    if (tab !== 'login' && tab !== 'admin' && !getCurrentStudent()) {
      currentTab = 'login';
      updateHeaderUI();
      render();
      return;
    }
    const stu = getCurrentStudent();
    if (stu && !isStudentOnboarded(stu) && tab !== 'onboarding' && tab !== 'login' && tab !== 'admin') {
      initOnboardingDraft(stu);
      tab = 'onboarding';
    }
    if (stu && tab === 'articulation') {
      const m = getMissionState(stu);
      if (m.isRestricted && !m.allowedArtGroups.has(artGroupId) && m.allowedArtGroups.size > 0) {
        artGroupId = [...m.allowedArtGroups][0];
      }
      if (artSkipPickerOnce) {
        artShowPicker = false;
        artSkipPickerOnce = false;
      } else {
        artShowPicker = true;
      }
      if (artSprintDone === 0 && !artTipPinnedByUser) {
        artTipExpanded = true;
      }
    }
    if (stu && tab === 'narrative') {
      const m = getMissionState(stu);
      const hasValidQueue = Array.isArray(narQueue) && narQueue.length > 0 && narSessionCode === stu.code;
      const queueMatchesMission = !m.isRestricted || narQueue.every((sid) => m.allowedStories.has(sid));
      if (!hasValidQueue || !queueMatchesMission) {
        initNarrativeSession(stu);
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
    if (currentTab === 'oakville' && tab !== 'oakville' && window.OakvilleModule && typeof window.OakvilleModule.cleanup === 'function') {
      window.OakvilleModule.cleanup();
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
    if (tab === 'reading') {
      if (rdSkipHomeOnce) {
        rdSkipHomeOnce = false;
      } else {
        rdActiveFamilyId = null;
        rdStageSummary = null;
      }
    }
    if (tab === 'parents') {
      selectedParentArticleId = null;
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
      return `<p class="login-hint-copy">輸入手冊上的 5 位學生編號（或掃描 QR 通行證）後，<br />下方會顯示你的專屬登入卡！</p>`;
    }
    if (digits.length < 5 && !forceError) {
      return `
        <div class="login-progress-hint">
          ${ico('sparkles')} 已輸入 ${digits.length} / 5 位數字，尚欠 <strong>${5 - digits.length}</strong> 位即可驗證通行證！
        </div>`;
    }
    const stu = lookupStudentByCode(digits, { autoCreateTest: true });
    if (!stu) {
      return `
        <div class="privacy-callout" style="margin-top:14px;background:var(--rose-100);border-color:#fecdd3;color:var(--rose-600);text-align:center;">
          ${ico('search')} 找不到 5 位學生編號「${escapeHtml(digits)}」，請核對通行證或向馮Sir查詢！
        </div>`;
    }
    ensureStudentWeekFresh(stu);

    if (!isStudentOnboarded(stu)) {
      const badgeText = isTestStudent(stu)
        ? `🧪 測試編號 · ${stu.code}（首次登入）`
        : `${stu.grade} · 編號 ${stu.code}（首次登入）`;
      return `
        <div class="identity-popup" id="login-identity-card">
          <div class="identity-pet-thumb">
            ${window.FungArt.getFungSirMedia('happy')}
          </div>
          <div style="flex:1;min-width:0;">
            <span class="portal-tag tag-sky">${escapeHtml(badgeText)}</span>
            <h2 style="margin:6px 0 4px;font-size:1.25rem;color:var(--ink-900);">歡迎來到魔法言語小天地！</h2>
            <p style="margin:0 0 10px;font-size:0.86rem;color:var(--ink-600);">
              首次登入會先介紹平台玩法，再由你親自挑選專屬魔法寵物及改名，從 0 開始快樂練習！
            </p>
            <label class="remember-device-row">
              <input type="checkbox" id="chk-remember-device" ${rememberThisDevice ? 'checked' : ''} />
              <span>在這部裝置記住此編號，下次一按直接進入（公用 iPad 可取消勾選）</span>
            </label>
            <button type="button" class="btn btn-primary" id="btn-enter-home" style="width:100%;">
              ${ico('sparkles')} 開始歡迎介紹與領養寵物 ${ico('arrow-right')}
            </button>
          </div>
        </div>
      `;
    }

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
              <span>${ico('sparkles')} ${isSharedDevice ? '本機常用帳號（多人共用裝置：點選後請核對編號再進入）' : '本機常用帳號（點一下直接進入）'}</span>
              <button type="button" class="btn-text-subtle" id="btn-clear-recent-codes">清除紀錄</button>
            </div>
            <div class="recent-login-grid">
              ${recentStudents
                .map((s) => {
                  ensureStudentWeekFresh(s);
                  const onboarded = isStudentOnboarded(s);
                  const done = s.weeklySessions || 0;
                  const target = s.weeklyTarget || 3;
                  const weekLabel = !onboarded
                    ? `${ico('sparkles')} 首次領養寵物`
                    : done >= target
                    ? `${ico('check-circle')} 本週 ${done}/${target} 已達標`
                    : `${ico('calendar')} 本週 ${done}/${target} 次`;
                  return `
                    <div class="recent-login-item">
                      <button type="button" class="recent-login-card" data-quick-login="${escapeHtml(s.code)}">
                        <div class="recent-pet-avatar">${onboarded ? window.FungArt.getPetAvatarSVG(s.petId) : window.FungArt.getFungSirMedia('happy')}</div>
                        <div class="recent-login-meta">
                          <div class="recent-login-name">${onboarded ? escapeHtml(formatStudentDisplay(s)) : `編號 ${escapeHtml(s.code)}`}</div>
                          <div class="recent-login-sub">${onboarded ? `編號 ${escapeHtml(s.code)} · ${ico('star')} ${s.stars}` : '首次登入歡迎頁'}</div>
                          <span class="portal-tag ${!onboarded ? 'tag-sun' : done >= target ? 'tag-mint' : 'tag-sky'}">${weekLabel}</span>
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
              請輸入你的 <strong>5 位學生編號</strong>（或用相機掃描專屬 QR 通行證），<br />核對身分後即可進入！
            </p>
            ${cloudPill}
          </div>

          ${recentSectionHTML}

          <form id="login-gate-form" style="margin-top:18px;">
            <label for="login-code-input" style="display:block;font-weight:800;margin-bottom:10px;text-align:center;color:var(--sky-700);">
              ${ico('backpack')} 輸入 5 位學生編號（例如 26111）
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

  // ---------- VIEW 0B: FIRST-LOGIN WELCOME & PET ADOPTION ONBOARDING ----------
  function renderOnboardingPage() {
    const stu = getCurrentStudent();
    if (!stu) return renderLoginGate();
    ensureStudentWeekFresh(stu);
    if (!onboardingPetId) initOnboardingDraft(stu);
    const chosenPet = getPetMeta(onboardingPetId);
    const chosenAdj = onboardingAdj || stu.adjective || '勇敢';
    const chosenAnimal = onboardingAnimal || chosenPet.animal;
    const mission = getMissionState(stu);
    const previewName = `${stu.grade} - ${chosenAdj}的${chosenAnimal}`;
    const welcomeSpeech =
      '歡迎來到魔法言語小天地！我是馮Sir。這裡是你的家居言語訓練平台。你可以跟隨本週任務練習發音、說故事或複句，賺取語言能量星照顧專屬寵物，並乘搭港鐵探索香港！現在請先選出喜歡的魔法寵物，再替牠選擇形容詞和寵物名稱吧！';

    const petCardsHTML = state.pets
      .map((p) => {
        const chosen = chosenPet.id === p.id;
        return `
          <button type="button" class="pet-choice-card ${chosen ? 'is-chosen' : ''}" data-onboard-pet="${escapeHtml(p.id)}">
            <div class="pet-choice-art">${window.FungArt.getPetAvatarSVG(p.id)}</div>
            <strong style="font-size:0.92rem;">${escapeHtml(p.name)}</strong>
            <small style="font-size:0.75rem;color:var(--ink-500);">${escapeHtml(p.desc)}</small>
            ${chosen ? '<span class="portal-tag tag-sun">已選夥伴</span>' : ''}
          </button>
        `;
      })
      .join('');

    const adjChipsHTML = state.adjectives
      .map(
        (adj) => `
        <button type="button" class="word-chip-btn ${chosenAdj === adj ? 'is-active' : ''}" data-onboard-adj="${escapeHtml(adj)}">
          ${escapeHtml(adj)}
        </button>
      `
      )
      .join('');

    const animalChipsHTML = state.pets
      .map(
        (p) => `
        <button type="button" class="word-chip-btn ${chosenAnimal === p.animal ? 'is-active-sun' : ''}" data-onboard-animal="${escapeHtml(p.animal)}">
          ${escapeHtml(p.animal)}
        </button>
      `
      )
      .join('');

    return `
      <section class="onboarding-shell" aria-label="首次登入歡迎與領養寵物">
        <div class="onboarding-hero">
          <div class="onboarding-hero-avatar">
            ${window.FungArt.getFungSirMedia('celebrate')}
          </div>
          <div style="flex:1;min-width:220px;">
            <span class="portal-tag ${isTestStudent(stu) ? 'tag-sun' : 'tag-sky'}">
              ${isTestStudent(stu) ? `🧪 測試編號 ${escapeHtml(stu.code)}` : `${escapeHtml(stu.grade)} · 編號 ${escapeHtml(stu.code)}`} · 首次登入歡迎頁
            </span>
            <h1 style="margin:6px 0 6px;font-size:1.55rem;color:var(--ink-900);">歡迎來到「魔法言語小天地」！</h1>
            <p style="margin:0 0 10px;color:var(--ink-700);font-size:0.94rem;line-height:1.55;">
              你好！我是馮Sir。這裡是你的專屬家居言語訓練平台。<br />
              首次登入只需完成以下 2 個小步驟，領養並命名你的魔法寵物，即可從 0 開始展開語言冒險！
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
              <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(welcomeSpeech)}">
                ${ico('volume')} 聽馮Sir歡迎介紹
              </button>
              ${
                mission.assigned.length > 0
                  ? `<span class="portal-tag tag-mint">${ico('target')} 馮Sir已為你指派 ${mission.assigned.length} 項本週專屬任務</span>`
                  : ''
              }
            </div>
          </div>

          <div class="onboarding-guide-grid" style="width:100%;">
            <div class="onboarding-guide-item">
              <strong>${ico('target')} 跟隨本週任務練習</strong>
              <p>按馮Sir安排練習發音、說故事或複句，建議每週 3 天、每次約 5 分鐘。</p>
            </div>
            <div class="onboarding-guide-item">
              <strong>${ico('star')} 賺星照顧魔法寵物</strong>
              <p>完成練習即獲語言能量星與小道具，由 Lv.1 開始餵食、升級及換裝。</p>
            </div>
            <div class="onboarding-guide-item">
              <strong>${ico('train')} 乘搭港鐵探索香港</strong>
              <p>累積能量星解鎖香港不同港鐵站地標及限定配件，見證自己的進步！</p>
            </div>
          </div>
        </div>

        <section class="card onboarding-step-card">
          <div class="onboarding-step-head">
            <div>
              <span class="onboarding-step-badge">步驟 1 / 2</span>
              <h2 style="margin:6px 0 2px;font-size:1.22rem;color:var(--ink-900);">選擇你的魔法寵物</h2>
              <p style="margin:0;color:var(--ink-500);font-size:0.88rem;">點選一隻最喜愛的小動物，陪伴你一起練習說話與完成任務！</p>
            </div>
          </div>
          <div class="pet-picker-grid">${petCardsHTML}</div>
        </section>

        <section class="card card-warm onboarding-step-card">
          <div class="onboarding-step-head">
            <div>
              <span class="onboarding-step-badge">步驟 2 / 2</span>
              <h2 style="margin:6px 0 2px;font-size:1.22rem;color:var(--ink-900);">為你的寵物改名（形容詞 ＋ 寵物名稱）</h2>
              <p style="margin:0;color:var(--ink-500);font-size:0.88rem;">全站只顯示匿名動物代號，保障學童私隱；完成後無須再做此步驟。</p>
            </div>
          </div>

          <div class="onboarding-preview-pill">
            <div class="onboarding-preview-avatar">${window.FungArt.getPetAvatarSVG(chosenPet.id)}</div>
            <div style="flex:1;min-width:180px;">
              <div style="font-size:0.78rem;font-weight:800;color:#92400e;">專屬代號預覽</div>
              <div style="font-size:1.3rem;font-weight:900;color:var(--ink-900);margin:2px 0;">${escapeHtml(previewName)}</div>
              <small style="color:var(--ink-600);">夥伴造型：${escapeHtml(chosenPet.name)}（日後可在「我的魔法寵物」頁面修改）</small>
            </div>
          </div>

          <div style="margin-bottom:14px;">
            <strong style="display:block;margin-bottom:8px;color:var(--sky-700);">① 選擇正面性格形容詞（20 個）：</strong>
            <div class="chip-select-grid">${adjChipsHTML}</div>
          </div>

          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <strong style="color:var(--sun-700);">② 選擇寵物名稱（10 個）：</strong>
              <button type="button" class="btn btn-outline btn-sm" id="btn-sync-onboard-animal">${ico('refresh')} 同步使用目前寵物（${escapeHtml(chosenPet.animal)}）</button>
            </div>
            <div class="chip-select-grid">${animalChipsHTML}</div>
          </div>
        </section>

        <div class="onboarding-footer-actions">
          <button type="button" class="btn btn-primary" id="btn-complete-onboarding" style="font-size:1.05rem;padding:14px 28px;min-width:min(100%, 340px);">
            ${ico('sparkles')} 完成領養，進入魔法言語小天地！ ${ico('arrow-right')}
          </button>
          <button type="button" class="btn-text-subtle" id="btn-onboarding-logout">
            切換其他學生編號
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
    const isTestUser = isTestStudent(stu);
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
      return !isTestCode(code) && row.grade !== '試用' && row.grade !== '測試';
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
                 ${ico('target')} 目前正使用馮Sir專用測試編號 <strong>${escapeHtml(stu ? stu.code : '')}</strong>，練習紀錄不會列入全校學生努力榜。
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
    const weeklyPct = Math.min(100, Math.round((weeklyDone / Math.max(1, weeklyTarget)) * 100));

    // 將馮Sir的話按自然句號分段（若未手動換行）令版面整齊不出現零碎斷句
    const rawMsg = String(state.settings.fungSirMessage || '');
    const formattedMsg = rawMsg.includes('\n')
      ? rawMsg
      : rawMsg.replace(/([！。？])(?=[^\n])/g, '$1\n').trim();

    // 單一主行動按鈕：優先開啟第一個未完成的本週指定任務，否則前往「任務」頁
    let heroCtaAttrs = 'data-nav="tasks"';
    const pendingTargets = mission.assigned.filter((t) => !mission.completedSet.has(t));
    let heroSubCopy =
      weeklyDone >= weeklyTarget
        ? '本週練習目標已達成！歡迎繼續重溫練習，或探望你的魔法寵物。'
        : `還差 ${Math.max(0, weeklyTarget - weeklyDone)} 次練習即達成本週目標，每次約 5 分鐘。`;

    if (mission.isRestricted && pendingTargets.length > 0) {
      const nextRaw = pendingTargets[0];
      const nextInfo = describeTarget(nextRaw);
      heroSubCopy = `尚餘 ${pendingTargets.length} 項本週指定任務 · 下一步：${nextInfo.label}`;
      if (nextInfo.type === 'articulation') {
        heroCtaAttrs = `data-launch-art="${escapeHtml(nextInfo.baseId)}" data-launch-level="${escapeHtml(nextInfo.levelKey || '')}"`;
      } else if (nextInfo.type === 'narrative') {
        heroCtaAttrs = `data-launch-story="${escapeHtml(nextInfo.baseId)}"`;
      } else if (nextInfo.type === 'complex') {
        heroCtaAttrs = `data-launch-complex="${escapeHtml(nextInfo.baseId)}" data-launch-step="${escapeHtml(nextInfo.levelKey || '')}"`;
      } else if (nextInfo.type === 'reading') {
        heroCtaAttrs = `data-launch-reading="${escapeHtml(nextInfo.familyId || 'reading')}"`;
      } else if (nextInfo.type === 'oakville') {
        heroCtaAttrs = `data-launch-oakville="practice"`;
      }
    } else if (mission.hasMission && mission.allCompleted) {
      heroSubCopy = '本週指定任務已全部完成！你可自由選擇練習，繼續賺星照顧寵物。';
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

    const pc = ensurePetCareState(stu);
    const lvInfo = getPetLevelInfo(stu);
    const petSpeech = getPetSpeechText(stu);
    const chestReady = canClaimWeeklyChest(stu);
    const totalAcc = (state.petAccessories || []).length || 15;
    const totalStations = state.landmarks.length || 1;
    const unlockedStations = stu.unlockedLandmarks.length;
    const mapPct = Math.min(100, Math.round((unlockedStations / Math.max(1, totalStations)) * 100));
    const nextStation = state.landmarks.find((lm) => !stu.unlockedLandmarks.includes(lm.id)) || null;

    return `
      <!-- 1. 置頂單一主焦點：本週言語任務主卡片 -->
      <section class="card home-mission-hero-card" aria-label="本週言語任務">
        <div class="home-mission-top">
          <div class="home-mission-title-wrap">
            <span class="hero-badge">${ico('paw')} 你好，${escapeHtml(display)}</span>
            <h1 class="home-mission-title">本週言語任務</h1>
          </div>
          <span class="home-weekly-pill ${weeklyDone >= weeklyTarget ? 'is-done' : ''}">
            ${weeklyDone >= weeklyTarget ? ico('check-circle') : ico('calendar')}
            本週 ${weeklyDone}/${weeklyTarget}${weeklyDone >= weeklyTarget ? ' 已達標' : ''}
          </span>
        </div>

        <div class="home-weekly-bar" role="progressbar" aria-valuenow="${weeklyDone}" aria-valuemin="0" aria-valuemax="${weeklyTarget}" aria-label="本週練習進度">
          <div class="home-weekly-fill" style="width:${weeklyPct}%;"></div>
        </div>

        <p class="home-mission-sub">${escapeHtml(heroSubCopy)}</p>

        <div class="home-mission-actions">
          <button type="button" class="btn btn-sun btn-hero-cta home-primary-cta" id="btn-hero-start-mission" ${heroCtaAttrs}>
            ${ico('play')} 開始今日練習
          </button>
          <button type="button" class="btn btn-soft btn-sm" id="home-open-weekly">
            ${ico('calendar')} 查看本週詳情
          </button>
        </div>
      </section>

      <!-- 2. 動線提示 ＋ 輔助回饋卡片（寵物狀態 ＋ 港鐵探索站進度） -->
      <section class="home-feedback-section" aria-label="寵物與港鐵探索進度">
        <p class="home-flow-cue">${ico('sparkles')} 先完成任務 → 再照顧寵物及解鎖港鐵車站</p>

        <div class="home-feedback-grid">
          <article class="card home-feedback-card is-pet">
            <div class="home-fb-head">
              <div class="home-fb-pet-avatar">
                ${window.FungArt.getPetDressedAvatar({ petId: stu.petId, equippedAccessories: pc.equipped, isNapping: pc.isNapping })}
              </div>
              <div class="home-fb-meta">
                <div class="home-fb-badge-row">
                  <span class="portal-tag tag-sun">Lv.${lvInfo.level}</span>
                  <span class="portal-tag tag-cream">配件 ${pc.unlockedAccessories.length}/${totalAcc}</span>
                  ${chestReady ? `<span class="portal-tag tag-mint">${ico('chest')} 寶箱可開</span>` : ''}
                </div>
                <h2 class="home-fb-title">${escapeHtml(pet.name)}</h2>
                <div class="home-fb-speech">
                  <span>「${escapeHtml(petSpeech)}」</span>
                  <button type="button" class="pet-speak-btn-sm" data-speak-text="${escapeHtml(petSpeech)}" aria-label="朗讀寵物對白" title="朗讀寵物對白">${ico('volume')}</button>
                </div>
              </div>
            </div>
            <div class="home-fb-foot">
              <button type="button" class="btn btn-soft btn-sm" data-nav="pet">${ico('paw')} 探望寵物 ${ico('arrow-right')}</button>
            </div>
          </article>

          <article class="card home-feedback-card is-map">
            <div class="home-fb-head">
              <div class="home-fb-map-thumb">
                ${window.FungArt.getLandmarkThumbMedia(stu.equippedBg || 'school')}
              </div>
              <div class="home-fb-meta">
                <div class="home-fb-badge-row">
                  <span class="portal-tag tag-mint">${ico('train')} 已解鎖 ${unlockedStations}/${totalStations} 站</span>
                </div>
                <h2 class="home-fb-title">港鐵探索站進度</h2>
                <div class="home-fb-progress-bar" aria-hidden="true">
                  <div class="home-fb-progress-fill" style="width:${mapPct}%;"></div>
                </div>
                <p class="home-fb-desc">
                  ${
                    nextStation
                      ? `下一站：${escapeHtml(nextStation.stationName || nextStation.name)}（需 ${nextStation.cost} ⭐）`
                      : '已解鎖全部港鐵探索站！'
                  }
                </p>
              </div>
            </div>
            <div class="home-fb-foot">
              <button type="button" class="btn btn-soft btn-sm" data-nav="map">${ico('train')} 前往港鐵地圖 ${ico('arrow-right')}</button>
            </div>
          </article>
        </div>
      </section>

      <!-- 3. 馮Sir的話（精簡提示卡） -->
      <section class="card home-fung-card" aria-label="馮Sir的話">
        <div class="home-fung-row">
          <div class="home-fung-avatar">
            ${window.FungArt.getFungSirMedia(weeklyDone >= weeklyTarget ? 'celebrate' : 'happy')}
          </div>
          <div class="home-fung-body">
            <div class="fung-quote-head">
              <div class="fung-quote-label">${ico('badge-talk')} 馮Sir的話</div>
              <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(rawMsg)}">${ico('volume')} 朗讀</button>
            </div>
            <p class="fung-quote-text">${escapeHtml(formattedMsg)}</p>
          </div>
        </div>
        ${directNoteHTML}
      </section>

      <!-- 4. 底部：Top 10 本週努力榜 -->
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

  // ---------- VIEW 1B: LAYERED TRAINING TASKS HUB (本週指定任務 ＋ 自由重溫區) ----------
  function renderTasksHub() {
    const stu = getCurrentStudent();
    const mission = getMissionState(stu);
    const weeklyDone = stu.weeklySessions || 0;
    const weeklyTarget = stu.weeklyTarget || 3;
    const fallbackCatalog = [
      { id: 'articulation', title: '發音訓練', subtitle: '發音魔法屋', icon: 'speech', artImg: './assets/images/dash_articulation.jpg', tone: 'peach', status: 'live', targetTab: 'articulation', badge: '8 音組 · 5-6 級', reward: '+3⭐', desc: '/g-/ /z-/ /d-/ /-n/ /k-/ /s-/ /c-/ /-m/，配合口腔側面舌位圖、目標字辨識與 5 次練習計數器。', missionType: 'articulation' },
      { id: 'narrative', title: '故事組織', subtitle: '故事小導演', icon: 'book', artImg: './assets/images/dash_narrative.jpg', tone: 'honey', status: 'live', targetTab: 'narrative', badge: '10 個故事 · 7/9 元素', reward: '+5⭐', desc: '從認識故事文法元素、排序熱身、示範故事能量注入，到 10 個 4 格生活故事動態進階練習（IS1 / IS2 / DS1）。', missionType: 'narrative' },
      { id: 'comprehension', title: '語言理解', subtitle: '聽力與理解魔法', icon: 'compass', artImg: './assets/images/dash_comprehension.jpg', tone: 'teal', status: 'coming_soon', badge: '預留擴充範疇', reward: '即將推出', desc: '訓練多步驟指令理解、短文理解、因果推理與香港日常情境理解，可於日後直接加入題庫。' },
      { id: 'complex_sentences', title: '複句運用', subtitle: '複句建築師', icon: 'puzzle', artImg: './assets/images/dash_complex.jpg', tone: 'lavender', status: 'live', targetTab: 'complex', badge: '6 組連接詞 · 6 步進階', reward: '+4⭐', desc: '聚焦「因為…所以…」、「一邊…一邊…」、「如果…就…」、「雖然…但是…」、「為了…，…」及「只要…就…」，結合認讀、田字格練寫、形近字、兩格圖 Fade Out 造句及前後句邏輯裁判。', missionType: 'complex' },
      { id: 'reading_recognition', title: '認讀訓練', subtitle: '魔法認讀訓練', icon: 'library', artImg: './assets/images/dash_reading.jpg', tone: 'blush', status: 'live', targetTab: 'reading', badge: '雙軌 27 組 · ARA 五層級', reward: '+4⭐', desc: '雙軌制「軌道 A 聲旁解碼館（L1–L4）」與「軌道 B 形旁義族館（防伏偵探專區）」，結合快閃預測、雙音導讀、送氣分類、港鐵音軌分流與純形義防伏推義。', missionType: 'reading' },
      { id: 'stuttering_oakville', title: '口吃流暢度訓練', subtitle: '🤖 機械人流暢說話站（Oakville）', icon: 'speech', tone: 'mint', status: 'live', targetTab: 'oakville', badge: '4 層 9 遊戲 · 0–10 記錄', reward: '+4⭐', desc: 'Oakville 音節定時說話（STS）家居練習：含 0–10 分每週記錄趨勢圖、機械人一字一拍示範、手動／自動節奏格、換氣雲與順暢度 % 自評。', missionType: 'oakville' },
      { id: 'social_problem_solving', title: '社交解難', subtitle: '社交解難小偵探', icon: 'chat', artImg: './assets/images/dash_social.jpg', tone: 'sand', status: 'coming_soon', badge: '預留擴充範疇', reward: '即將推出', desc: '模擬香港校園及小息社交處境，訓練解難推論、察言觀色與禮貌回應技巧。' }
    ];
    const catalog = (Array.isArray(window.FUNG_TASKS_CATALOG) && window.FUNG_TASKS_CATALOG.length > 0)
      ? window.FUNG_TASKS_CATALOG
      : fallbackCatalog;
    const liveTasks = catalog.filter((t) => t.status === 'live');
    const soonTasks = catalog.filter((t) => t.status !== 'live');

    // 區塊一：本週指定任務（未完成項目自動排前）
    let assignedSectionBodyHTML = '';
    let assignedBadgeHTML = `<span class="portal-tag tag-cream">${ico('calendar')} 本週 ${weeklyDone}/${weeklyTarget}</span>`;
    if (mission.hasMission && mission.assigned.length > 0) {
      const sortedAssigned = [...mission.assigned].sort((a, b) => {
        const aDone = mission.completedSet.has(a) ? 1 : 0;
        const bDone = mission.completedSet.has(b) ? 1 : 0;
        return aDone - bDone;
      });
      const doneCount = mission.assigned.filter((t) => mission.completedSet.has(t)).length;
      assignedBadgeHTML = `<span class="portal-tag ${doneCount >= mission.assigned.length ? 'tag-mint' : 'tag-sun'}">${doneCount >= mission.assigned.length ? ico('check-circle') : ico('target')} 已完成 ${doneCount}/${mission.assigned.length} 項</span>`;

      const rowsHTML = sortedAssigned
        .map((raw) => {
          const info = describeTarget(raw);
          const done = mission.completedSet.has(raw);
          const iconName = info.type === 'articulation' ? 'speech' : info.type === 'narrative' ? 'book' : info.type === 'complex' ? 'puzzle' : info.type === 'reading' ? 'library' : info.type === 'oakville' ? 'speech' : 'target';
          let launchAttrs = 'data-nav="tasks"';
          if (info.type === 'articulation') {
            launchAttrs = `data-launch-art="${escapeHtml(info.baseId)}" data-launch-level="${escapeHtml(info.levelKey || '')}"`;
          } else if (info.type === 'narrative') {
            launchAttrs = `data-launch-story="${escapeHtml(info.baseId)}"`;
          } else if (info.type === 'complex') {
            launchAttrs = `data-launch-complex="${escapeHtml(info.baseId)}" data-launch-step="${escapeHtml(info.levelKey || '')}"`;
          } else if (info.type === 'reading') {
            launchAttrs = `data-launch-reading="${escapeHtml(info.familyId || 'reading')}"`;
          } else if (info.type === 'oakville') {
            launchAttrs = `data-launch-oakville="practice"`;
          }
          return `
            <div class="assigned-task-row ${done ? 'is-done' : 'is-pending'}">
              <div class="assigned-task-left">
                <span class="assigned-task-ico">${ico(done ? 'check-circle' : iconName)}</span>
                <div class="assigned-task-info">
                  <strong class="assigned-task-title">${escapeHtml(info.label)}</strong>
                  <span class="portal-tag ${done ? 'tag-mint' : 'tag-sun'}">${done ? '已完成' : '待完成'}</span>
                </div>
              </div>
              <button type="button" class="btn ${done ? 'btn-soft' : 'btn-sun'} btn-sm" ${launchAttrs}>
                ${done ? '再次重溫' : `開始練習 ${ico('arrow-right')}`}
              </button>
            </div>
          `;
        })
        .join('');

      assignedSectionBodyHTML = `<div class="assigned-task-list">${rowsHTML}</div>`;
    } else {
      assignedSectionBodyHTML = `
        <div class="assigned-empty-box">
          <p style="margin:0;color:var(--ink-700);font-weight:700;">
            ${ico('sparkles')} 本週未設特定指定項目，你可於下方「自由重溫區」選擇任何訓練開始練習！
          </p>
          <span class="portal-tag tag-sun">本週目標：${weeklyDone}/${weeklyTarget} 次</span>
        </div>
      `;
    }

    const liveCardsHTML = liveTasks
      .map((t) => {
        const iconBoxHTML = t.artImg
          ? `<span class="dash-art-box"><img src="${escapeHtml(t.artImg)}" alt="" loading="lazy"></span>`
          : `<span class="dash-icon-box">${ico(t.icon)}</span>`;
        const missionLocked =
          mission.isRestricted &&
          ((t.missionType === 'articulation' && !mission.needsArticulation) ||
            (t.missionType === 'narrative' && !mission.needsNarrative) ||
            (t.missionType === 'complex' && !mission.needsComplex) ||
            (t.missionType === 'reading' && !mission.needsReading) ||
            (t.missionType === 'oakville' && !mission.needsOakville));

        if (missionLocked) {
          return `
            <button type="button" class="dash-tile dash-tile-${escapeHtml(t.tone)} is-planned" data-soon-title="${escapeHtml(t.title)}（請先完成本週指定任務以解鎖）">
              <div class="dash-tile-top">
                ${iconBoxHTML}
                <span class="portal-tag tag-cream">${ico('lock')} 待解鎖</span>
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
              ${iconBoxHTML}
              <span class="portal-tag tag-cream">${escapeHtml(t.badge)}</span>
            </div>
            <h3 class="dash-title">${escapeHtml(t.title)}</h3>
            <p class="dash-subline">${escapeHtml(t.subtitle)} · ${escapeHtml(t.reward)}</p>
            <p class="dash-desc">${escapeHtml(t.desc)}</p>
            <span class="dash-cta">重溫${escapeHtml(t.title)} ${ico('arrow-right')}</span>
          </button>
        `;
      })
      .join('');

    const soonCardsHTML = soonTasks
      .map((t) => {
        const iconBoxHTML = t.artImg
          ? `<span class="dash-art-box"><img src="${escapeHtml(t.artImg)}" alt="" loading="lazy"></span>`
          : `<span class="dash-icon-box">${ico(t.icon)}</span>`;
        return `
        <button type="button" class="dash-tile dash-tile-${escapeHtml(t.tone)} is-planned" data-soon-title="${escapeHtml(t.title)}（${escapeHtml(t.subtitle)}）">
          <div class="dash-tile-top">
            ${iconBoxHTML}
            <span class="portal-tag tag-cream">${escapeHtml(t.badge)}</span>
          </div>
          <h3 class="dash-title">${escapeHtml(t.title)}</h3>
          <p class="dash-subline">${escapeHtml(t.subtitle)}</p>
          <p class="dash-desc">${escapeHtml(t.desc)}</p>
          <span class="dash-cta">${ico('sparkles')} 預留擴充模組 · 日後加入內容</span>
        </button>
      `;
      })
      .join('');

    return `
      <!-- 區塊一：本週指定任務（置頂、高優先級） -->
      <section class="card tasks-assigned-section" aria-label="本週指定任務">
        <div class="section-head">
          <div>
            <h1 class="section-title">${ico('target')} 本週指定任務</h1>
            <p class="section-sub">
              ${mission.isRestricted ? '必做優先：未完成項目已自動排在最上方，完成後即可解鎖自由重溫區。' : '已完成本週指定目標，或可按以下狀態隨時重溫。'}
            </p>
          </div>
          ${assignedBadgeHTML}
        </div>
        ${assignedSectionBodyHTML}
      </section>

      <!-- 區塊二：自由重溫區（選做、較輕視覺權重） -->
      <section class="card tasks-review-section" aria-label="自由重溫區">
        <div class="section-head">
          <div>
            <h2 class="section-title">${ico('compass')} 自由重溫區</h2>
            <p class="section-sub">
              選做重溫：按訓練類別自由挑選練習，繼續累積能量星照顧寵物。
            </p>
          </div>
          <span class="portal-tag tag-cream">核心訓練 ${liveTasks.length} 項</span>
        </div>

        <div class="dashboard-grid tasks-review-grid">${liveCardsHTML}</div>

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
    const visibleGroups = state.articulationGroups.filter(
      (g) => !mission.isRestricted || mission.allowedArtGroups.has(g.id)
    );

    if (artShowPicker) {
      const cardsHTML = visibleGroups
        .map((g) => {
          const totalItems = g.levels.reduce((sum, l) => sum + l.items.length, 0);
          const lvCount = g.levels.length;
          return `
            <button type="button" class="art-sound-card" data-art-open-group="${escapeHtml(g.id)}">
              <div class="art-sound-card-head">
                <span class="art-sound-code">${escapeHtml(g.code)}</span>
                <span class="art-sound-thumb">
                  ${window.FungArt.getTongueModelMedia(g.tongueKey || 'tongue_g')}
                </span>
              </div>
              <div class="art-sound-meta">
                <span class="portal-tag tag-peach">${escapeHtml(g.badge)}</span>
                <span class="portal-tag tag-cream">${lvCount} 級 · ${totalItems} 題</span>
              </div>
              <h2 class="art-sound-title">${escapeHtml(g.code)} ${escapeHtml(g.name)}</h2>
              <p class="art-sound-tip">${escapeHtml(g.tip)}</p>
              <span class="btn btn-sun btn-sm art-sound-cta">開始練習 ${ico('arrow-right')}</span>
            </button>
          `;
        })
        .join('');

      return `
        <div class="tasks-back-row">
          <button type="button" class="btn btn-outline btn-sm" data-nav="tasks">${ico('target')} ← 返回任務總覽</button>
        </div>
        <section class="card art-picker-shell">
          <div class="section-head">
            <div>
              <h1 class="section-title">${ico('speech')} 發音魔法屋 · 選擇目標音組</h1>
              <p class="section-sub">
                ${
                  mission.isRestricted
                    ? `${ico('target')} 專注目標模式：請點選本週指定的音組開始練習。`
                    : `共有 ${visibleGroups.length} 個廣東話目標音組，請先點選一個音組進入專屬練習畫面！`
                }
              </p>
            </div>
            <span class="portal-tag tag-peach">${ico('sparkles')} 可選 ${visibleGroups.length} 組音</span>
          </div>

          <div class="art-picker-grid">${cardsHTML}</div>
        </section>
      `;
    }

    const group = getActiveArtGroup();
    const level = getActiveArtLevel(group);
    const items = level.items || [];
    if (artCardIdx >= items.length) artCardIdx = 0;
    const card = items[artCardIdx];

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
      <div class="tasks-back-row art-training-nav-row">
        <button type="button" class="btn btn-soft btn-sm" id="btn-art-back-picker">${ico('arrow-left')} 更換音組</button>
        <button type="button" class="btn btn-outline btn-sm" data-nav="tasks">${ico('target')} 返回任務總覽</button>
      </div>
      <section class="card">
        <div class="section-head">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
              <span class="portal-tag tag-peach">${escapeHtml(group.badge)}</span>
              <span class="portal-tag tag-cream">${group.levels.length} 級分級訓練</span>
            </div>
            <h1 class="section-title">${ico('speech')} ${escapeHtml(group.code)} ${escapeHtml(group.name)} 發音訓練</h1>
            <p class="section-sub">
              配合口腔側面舌位圖，由「單音 → 單字 → 詞首 → 詞尾 → 句子 → 篇章」循序練習。
            </p>
          </div>
          <div class="mode-switch">
            <button type="button" class="mode-btn ${artMode === 'practice' ? 'is-active' : ''}" data-art-mode="practice">${ico('book')} 分級跟讀＋找字挑戰</button>
            <button type="button" class="mode-btn ${artMode === 'listen' ? 'is-active' : ''}" data-art-mode="listen">${ico('volume')} 小耳朵辨音魔法</button>
          </div>
        </div>

        ${tongueTipSectionHTML}

        ${artMode === 'practice' ? `<div class="level-tabs" aria-label="治療進階層級">${levelTabsHTML}</div>` : ''}

        ${bodyHTML}
      </section>
    `;
  }

  // ---------- VIEW 3: NARRATIVE STORY GRAMMAR ENGINE (v4.1 — 9 Cards, 10 Stories, 6-Stage Adaptive Flow) ----------
  function shuffleArray(arr) {
    const out = [...(arr || [])];
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function getNarrativeConfig() {
    return {
      elements: window.FUNG_STORY_ELEMENTS || [],
      zones: window.FUNG_STORY_ZONES || [],
      levels: window.FUNG_STORY_LEVELS || {},
      distractors: window.FUNG_STORY_DISTRACTORS || [],
      demoStory: window.FUNG_DEMO_STORY || (state.stories && state.stories[0])
    };
  }

  function getNarrativeLevel(stu) {
    const assignedLv = (stu && stu.artLevelProgress && stu.artLevelProgress._narrativeLevel) || 'basic';
    const mission = getMissionState(stu);
    if (mission.isRestricted && mission.needsNarrative) {
      return assignedLv === 'full' ? 'full' : 'basic';
    }
    const lv = narLevelOverride || assignedLv || 'basic';
    return lv === 'full' ? 'full' : 'basic';
  }

  function getLevelElements(levelKey) {
    const cfg = getNarrativeConfig();
    const lv = levelKey === 'full' ? 'full' : 'basic';
    return (cfg.elements || []).filter((el) => Array.isArray(el.levels) && el.levels.includes(lv));
  }

  function getElementMeta(elKey) {
    const cfg = getNarrativeConfig();
    return (cfg.elements || []).find((e) => e.key === elKey) || null;
  }

  function getActivePracticeStory() {
    const curId = narQueue && narQueue[narQueueIdx];
    return state.stories.find((s) => s.id === curId) || state.stories[0];
  }

  function setupNarrativeSelectAndOrder(levelKey) {
    const lvEls = getLevelElements(levelKey);
    narSelectCards = shuffleArray(lvEls.map((e) => ({ ...e, isDistractor: false })));
    narSelectedElKeys = new Set();
    narWrongDistractorKey = null;
    narOrderSlots = new Array(lvEls.length).fill(null);
    narOrderTray = shuffleArray(lvEls.map((e) => e.key));
    narSelectedTrayKey = null;
    narOrderChecked = false;
  }

  function setupPracticeStoryStep(storyId) {
    const story = state.stories.find((s) => s.id === storyId) || state.stories[0];
    if (!story) return;
    const ids = story.panels.map((p) => p.id);
    if (ids.length === 4) {
      narOrder = [ids[2], ids[0], ids[3], ids[1]];
    } else {
      narOrder = [...ids].reverse();
    }
    selectedSwapIndex = null;
    orderChecked = false;
    narStoryStage = 'arrange';
    narParentTicks = {};
    narAttempt1Used = [];
    narAttempt1Missed = [];
    narCurrentAttempt = 1;
    narIs1Countdown = 10;
    narPracticeScriptOpen = false;
  }

  function initNarrativeSession(stu, forceStoryId = null) {
    clearNarTimers();
    const s = stu || getCurrentStudent();
    narSessionCode = s ? s.code : '';
    const assignedLv = (s && s.artLevelProgress && s.artLevelProgress._narrativeLevel) || 'basic';
    narLevelOverride = assignedLv === 'full' ? 'full' : 'basic';

    const mission = getMissionState(s);
    const assignedStoryIds = (s && Array.isArray(s.assignedTargets) ? s.assignedTargets : [])
      .map(parseAssignedTarget)
      .filter((p) => p && p.baseId && state.stories.some((st) => st.id === p.baseId))
      .map((p) => p.baseId);

    if (mission.isRestricted && assignedStoryIds.length > 0) {
      narQueue = assignedStoryIds;
    } else {
      const doneSet = new Set((s && s.completedStories) || []);
      const uncompleted = state.stories.filter((st) => !doneSet.has(st.id)).map((st) => st.id);
      if (forceStoryId && state.stories.some((st) => st.id === forceStoryId)) {
        const rest = uncompleted.filter((id) => id !== forceStoryId);
        const fallbackRest = state.stories.map((st) => st.id).filter((id) => id !== forceStoryId && !rest.includes(id));
        narQueue = [forceStoryId, ...rest, ...fallbackRest].slice(0, 3);
      } else if (uncompleted.length > 0) {
        const fill = state.stories.map((st) => st.id).filter((id) => !uncompleted.includes(id));
        narQueue = [...uncompleted, ...fill].slice(0, 3);
      } else {
        narQueue = state.stories.slice(0, 3).map((st) => st.id);
      }
    }

    narQueueIdx = 0;
    narScaffold = 'base';
    narNextScaffoldPreview = '';
    narPhase = 'select_elements';
    narDemoProbed = {};
    narDemoOpenPromptKey = null;
    narParentTicks = {};
    narAttempt1Used = [];
    narAttempt1Missed = [];
    narCurrentAttempt = 1;
    narSessionStartedAt = Date.now();
    narSessionStarsEarned = 0;
    narSessionRecords = [];
    narSessionDroppedCount = 0;
    narSessionLastReward = null;

    setupNarrativeSelectAndOrder(getNarrativeLevel(s));
    if (narQueue.length > 0) {
      setupPracticeStoryStep(narQueue[0]);
    }
  }

  function launchEnergyOrb(fromEl, toEl) {
    if (!fromEl || !toEl) return;
    const fromRect = fromEl.getBoundingClientRect();
    const toRect = toEl.getBoundingClientRect();
    const orb = document.createElement('div');
    orb.className = 'sg-energy-orb';
    orb.textContent = '⚡';
    const startX = fromRect.left + fromRect.width / 2 - 15;
    const startY = fromRect.top + fromRect.height / 2 - 15;
    const endX = toRect.right - 16;
    const endY = toRect.top + toRect.height / 2 - 15;
    orb.style.left = `${startX}px`;
    orb.style.top = `${startY}px`;
    document.body.appendChild(orb);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        orb.style.transform = `translate3d(${endX - startX}px, ${endY - startY}px, 0) scale(1.2)`;
        orb.style.opacity = '0.2';
      });
    });
    setTimeout(() => {
      if (orb && orb.parentNode) orb.parentNode.removeChild(orb);
    }, 460);
  }

  function getScaffoldMeta(scaffoldKey) {
    const map = {
      DS1: {
        key: 'DS1',
        label: 'DS1 · 提示字詞支援',
        tagClass: 'tag-sun',
        desc: '為你加上連接提示字詞（例如「突然⋯⋯」、「之後⋯⋯」），幫助說得更完整！'
      },
      base: {
        key: 'base',
        label: '標準 · 元素圖卡＋語音問題提示',
        tagClass: 'tag-sky',
        desc: '右方保留故事元素圖卡，點按圖卡可直接聆聽提示問題！'
      },
      IS1: {
        key: 'IS1',
        label: 'IS1 · 10秒記憶無圖卡挑戰',
        tagClass: 'tag-mint',
        desc: '排好圖畫後會顯示 10 秒元素提醒及口頭提示，隨後挑戰不用圖卡說故事！'
      },
      IS2: {
        key: 'IS2',
        label: 'IS2 · 純口頭提示獨立挑戰',
        tagClass: 'tag-mint',
        desc: '最高階獨立挑戰！僅提供口頭提示「記得運用所有故事元素呀！」。'
      }
    };
    return map[scaffoldKey] || map.base;
  }

  function getNextScaffoldForAttempt1(curScaffold, hadAllElements) {
    const ladder = ['DS1', 'base', 'IS1', 'IS2'];
    const curIdx = Math.max(0, ladder.indexOf(curScaffold || 'base'));
    if (hadAllElements) {
      const nextIdx = Math.min(ladder.length - 1, curIdx + 1);
      const nextScaffold = ladder[nextIdx];
      return {
        nextScaffold,
        direction: nextIdx > curIdx ? 'up' : 'max',
        message:
          nextScaffold === 'IS1'
            ? '⬆️ 太出色！你運用了全部故事元素！下一題將升級至「IS1（10 秒記憶無圖卡挑戰）」！'
            : nextScaffold === 'IS2'
            ? '🌟 滿分表現！下一題將進入最高級「IS2（純口頭提示獨立挑戰）」！'
            : '👑 已達最高獨立級別「IS2」，繼續保持出色表現！'
      };
    }
    const nextIdx = Math.max(0, curIdx - 1);
    const nextScaffold = ladder[nextIdx];
    return {
      nextScaffold,
      direction: nextIdx < curIdx ? 'down' : 'support',
      message:
        nextScaffold === 'DS1'
          ? '⬇️ 不用擔心！下一題會進入「DS1（提示字詞支援）」，加上提示字詞協助你！'
          : `⬇️ 下一題會調整至「${getScaffoldMeta(nextScaffold).label}」，讓你有更穩固的提示支援！`
    };
  }

  function recordNarrativeGrammarAttempt(stu, payload) {
    if (!stu || !payload) return;
    ensureStudentWeekFresh(stu);
    if (!stu.artLevelProgress) stu.artLevelProgress = {};
    if (!Array.isArray(stu.artLevelProgress._narrativeRecords)) {
      stu.artLevelProgress._narrativeRecords = [];
    }
    const rec = {
      timestampHK: getNowHKTimestampString(),
      storyId: payload.story ? payload.story.id : '',
      storyLabel: payload.story ? (payload.story.codeLabel || payload.story.id) : '',
      storyTitle: payload.story ? payload.story.title : '',
      isDemo: Boolean(payload.isDemo),
      level: payload.level === 'full' ? 'full' : 'basic',
      scaffold: payload.scaffold || 'base',
      attempt: Number(payload.attempt || 1),
      usedKeys: [...(payload.usedKeys || [])],
      missingKeys: [...(payload.missingKeys || [])],
      starsEarned: Number(payload.starsEarned || 0)
    };
    stu.artLevelProgress._narrativeRecords.unshift(rec);
    if (stu.artLevelProgress._narrativeRecords.length > 30) {
      stu.artLevelProgress._narrativeRecords = stu.artLevelProgress._narrativeRecords.slice(0, 30);
    }
    saveState();
  }

  function completeCurrentPracticeStory(stu, story, lv, usedKeys, missingKeys, attemptNum) {
    if (!stu || !story) return;
    recordCompletedSession(stu);
    stu.narrativeDone = (stu.narrativeDone || 0) + 1;
    if (!Array.isArray(stu.completedStories)) stu.completedStories = [];
    if (!stu.completedStories.includes(story.id)) {
      stu.completedStories.push(story.id);
    }
    markMissionActivityCompleted(stu, 'narrative', story.id);
    const petReward = grantPetTaskReward(stu, 'narrative');
    narSessionDroppedCount += 1;
    narSessionLastReward = petReward;
    const granted = claimDailyReward(stu, `nar:${story.id}`, 5, `完成《${story.title}》故事敍事練習！`);
    narSessionStarsEarned += granted;

    const totalElCount = usedKeys.length + missingKeys.length;
    const missedLabels = missingKeys.map((k) => {
      const m = getElementMeta(k);
      return m ? m.label : k;
    });

    recordNarrativeGrammarAttempt(stu, {
      story,
      isDemo: false,
      level: lv,
      scaffold: narScaffold,
      attempt: attemptNum,
      usedKeys,
      missingKeys,
      starsEarned: granted
    });

    narSessionRecords.push({
      storyId: story.id,
      codeLabel: story.codeLabel || '',
      title: story.title,
      thumbArtKey: story.thumbArtKey || (story.panels[0] && story.panels[0].artKey) || '',
      scaffoldLabel: getScaffoldMeta(narScaffold).label,
      attempt1Used: [...narAttempt1Used],
      attempt1Missed: [...narAttempt1Missed],
      finalUsed: [...usedKeys],
      totalElCount,
      starsEarned: granted
    });

    const transition = getNextScaffoldForAttempt1(narScaffold, narAttempt1Missed.length === 0);
    narNextScaffoldPreview = transition.message;

    syncCurrentStudentToCloud({
      activityType: 'narrative',
      targetId: story.id,
      levelKey: `${lv}|${narScaffold}`,
      scoreSummary: `${lv === 'full' ? '完整9元素' : '基本7元素'} · ${narScaffold} · ${usedKeys.length}/${totalElCount}${missedLabels.length ? ` (欠：${missedLabels.join('、')})` : ' (全齊)'}`,
      starsEarned: granted
    });

    narStoryStage = 'story_done';
  }

  function getStoryPetIncentiveText(stu, remainingStories) {
    if (!stu) return '';
    const pet = getPetMeta(stu.petId);
    const unlockedSet = new Set(stu.unlockedLandmarks || ['school']);
    const nextLm = (state.landmarks || []).find((lm) => !unlockedSet.has(lm.id));
    const goalHint = nextLm
      ? `儲齊能量星即可解鎖「${nextLm.name}」`
      : `累積更多能量星幫「${pet.name}」炮製各國美食及解鎖香港探索站`;
    const estStars = remainingStories * 5;
    if (remainingStories > 0) {
      return `你已完成 ${narQueueIdx} 個完整故事，還有 ${remainingStories} 個即可獲得最多 +${estStars} 顆星星，${goalHint}！`;
    }
    return `正在挑戰今日最後 1 個故事！完成即可獲得 +5 顆星星，${goalHint}！`;
  }

  function renderNarrative() {
    const stu = getCurrentStudent();
    if (!narSessionCode || (stu && narSessionCode !== stu.code) || !Array.isArray(narQueue) || narQueue.length === 0) {
      initNarrativeSession(stu);
    }
    const mission = getMissionState(stu);
    const lv = getNarrativeLevel(stu);
    const lvCfg = getNarrativeConfig();
    const lvMeta = (lvCfg.levels && lvCfg.levels[lv]) || { shortLabel: '基本 7 元素', count: 7 };
    const lvEls = getLevelElements(lv);
    const canWarmupSkip = Boolean(stu && stu.artLevelProgress && stu.artLevelProgress._narWarmupDate === getTodayDateHK());

    // Top stepper bar
    const stepMap = [
      { id: 'select', label: '① 認識元素', active: narPhase === 'select_elements' },
      { id: 'order', label: '② 排列順序', active: narPhase === 'order_elements' },
      { id: 'demo', label: '③ 示範故事', active: narPhase.startsWith('demo_') },
      { id: 'practice', label: `④ 練習故事 (${Math.min(narQueueIdx + 1, narQueue.length)}/${narQueue.length})`, active: narPhase === 'practice' },
      { id: 'summary', label: '⑤ 總結進度', active: narPhase === 'session_summary' }
    ];
    const ribbonHTML = `
      <div class="sg-progress-ribbon">
        ${stepMap.map((s) => `<span class="sg-ribbon-step ${s.active ? 'is-active' : ''}">${s.label}</span>`).join('')}
      </div>
    `;

    const levelBadgeHTML =
      mission.isRestricted && mission.needsNarrative
        ? `<span class="portal-tag tag-sun">${ico('target')} 指定級別：${escapeHtml(lvMeta.shortLabel)}</span>`
        : `<div class="sg-level-switch">
             <button type="button" class="btn btn-sm ${lv === 'basic' ? 'btn-primary' : 'btn-outline'}" data-nar-set-level="basic">基本 7 元素</button>
             <button type="button" class="btn btn-sm ${lv === 'full' ? 'btn-primary' : 'btn-outline'}" data-nar-set-level="full">完整 9 元素</button>
           </div>`;

    let phaseBodyHTML = '';

    // -------- STAGE 1: SELECT ELEMENTS --------
    if (narPhase === 'select_elements') {
      const targetTotal = lvEls.length;
      const pickedCount = narSelectedElKeys.size;
      const cardsHTML = narSelectCards
        .map((c) => {
          const isPicked = narSelectedElKeys.has(c.key);
          const isWrong = narWrongDistractorKey === c.key;
          const artHTML = c.isDistractor
            ? `<div class="sg-distractor-art">${c.emoji || '❓'}</div>`
            : `<div class="sg-select-art">${window.FungArt.getStoryElementMedia(c.iconKey, c.label)}</div>`;
          return `
            <button type="button" class="sg-select-card ${isPicked ? 'is-picked' : ''} ${isWrong ? 'is-wrong-shake' : ''}" data-nar-pick-card="${escapeHtml(c.key)}">
              ${isPicked ? '<span class="sg-picked-badge">✓ 已選出</span>' : ''}
              ${artHTML}
              <span class="sg-select-label">${escapeHtml(c.label)}</span>
            </button>
          `;
        })
        .join('');

      phaseBodyHTML = `
        <div class="sg-stage-intro card card-sky">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
            <div>
              <h2 class="sg-question-main">還記得如何說一個動聽的故事嗎？</h2>
              <p class="sg-question-sub">請選出故事中需要包含的故事元素。（已選出 <strong>${pickedCount} / ${targetTotal}</strong> 個）</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <button type="button" class="speak-inline-btn" data-speak-text="還記得如何說一個動聽的故事嗎？請選出故事中需要包含的故事元素。">${ico('volume')} 聽題目</button>
              ${
                canWarmupSkip
                  ? `<button type="button" class="btn btn-outline btn-sm" id="btn-nar-skip-warmup">直接進入故事練習 ➡️</button>`
                  : ''
              }
            </div>
          </div>
        </div>
        <div class="sg-select-grid">${cardsHTML}</div>
        <div class="action-row" style="margin-top:18px;justify-content:space-between;align-items:center;">
          <span class="portal-tag ${pickedCount >= targetTotal ? 'tag-mint' : 'tag-sky'}">
            ${pickedCount >= targetTotal ? `✓ 已找齊全部 ${targetTotal} 個故事元素！` : `請點選全部 ${targetTotal} 個故事元素（尚欠 ${Math.max(0, targetTotal - pickedCount)} 個）`}
          </span>
          <button type="button" class="btn ${pickedCount >= targetTotal ? 'btn-sun' : 'btn-soft'}" id="btn-nar-to-order" ${pickedCount >= targetTotal ? '' : 'disabled'}>
            ${ico('arrow-right')} 下一步：排列故事元素順序
          </button>
        </div>
      `;
    }

    // -------- STAGE 2: ORDER ELEMENTS INTO 3 ZONES (背景 / 事件 / 心情) --------
    else if (narPhase === 'order_elements') {
      const eventCount = lv === 'full' ? 5 : 3;
      const isSlotValidAt = (idx, key) => {
        if (!key) return false;
        if (idx < 3) return key === 'time' || key === 'place' || key === 'character';
        const evExp = lv === 'full'
          ? ['cause', 'reaction', 'plan', 'attempt', 'result']
          : ['cause', 'attempt', 'result'];
        const off = idx - 3;
        if (off >= 0 && off < evExp.length) return key === evExp[off];
        return idx === 3 + evExp.length && key === 'feeling';
      };

      const renderSlotHTML = (idx, placeholder) => {
        const key = narOrderSlots[idx];
        const meta = key ? getElementMeta(key) : null;
        const valid = narOrderChecked ? isSlotValidAt(idx, key) : false;
        const stateCls = !narOrderChecked ? '' : valid ? 'is-right' : 'is-wrong';
        return `
          <button
            type="button"
            class="sg-order-slot ${meta ? 'is-filled' : 'is-empty'} ${narSelectedTrayKey && !meta ? 'is-ready-drop' : ''} ${stateCls}"
            data-slot-idx="${idx}"
            draggable="${meta ? 'true' : 'false'}"
          >
            ${
              meta
                ? `<div class="sg-slot-card-inner">
                     ${window.FungArt.getStoryElementMedia(meta.iconKey, meta.label)}
                     <span class="sg-slot-name">${escapeHtml(meta.label)}</span>
                     <span class="sg-slot-remove" aria-hidden="true">✕ 移走</span>
                   </div>`
                : placeholder
                ? `<span class="sg-slot-placeholder">${escapeHtml(placeholder)}</span>`
                : ''
            }
          </button>
        `;
      };

      const settingSlotsHTML = [0, 1, 2].map((i) => renderSlotHTML(i, '')).join('');
      const eventSlotsHTML = Array.from({ length: eventCount }, (_, i) => '')
        .map((lbl, i) => renderSlotHTML(3 + i, lbl))
        .join('');
      const feelingSlotHTML = renderSlotHTML(3 + eventCount, '');

      const trayHTML = narOrderTray
        .map((key) => {
          const meta = getElementMeta(key);
          if (!meta) return '';
          const active = narSelectedTrayKey === key;
          return `
            <button type="button" class="sg-tray-card ${active ? 'is-selected' : ''}" data-tray-pick="${escapeHtml(key)}" draggable="true">
              ${window.FungArt.getStoryElementMedia(meta.iconKey, meta.label)}
              <span>${escapeHtml(meta.label)}</span>
            </button>
          `;
        })
        .join('');

      phaseBodyHTML = `
        <div class="card card-sky" style="padding:16px;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h2 style="margin:0;font-size:1.12rem;color:var(--sky-700);">把故事元素按左至右放入「背景」、「事件」、「心情」格子內！</h2>
              <p style="margin:4px 0 0;font-size:0.88rem;color:var(--ink-700);">
                可點選下方卡片再按格子放入（或直接拖曳入格）；「背景」可任選順序放入時、地、人，再按順序排好事件與感受。
              </p>
            </div>
            <button type="button" class="speak-inline-btn" data-speak-text="請按由左到右的順序，把故事元素分別放入背景、事件及心情三個部分。">${ico('volume')} 聽說明</button>
          </div>
        </div>

        <div class="sg-zones-track">
          <div class="sg-zone-box is-setting">
            <div class="sg-zone-head">
              <strong>① 背景</strong>
              <small>3 個元素</small>
            </div>
            <div class="sg-zone-slots">${settingSlotsHTML}</div>
          </div>
          <div class="sg-zone-arrow" aria-hidden="true">➡️</div>
          <div class="sg-zone-box is-event">
            <div class="sg-zone-head">
              <strong>② 事件</strong>
              <small>按順序 ${eventCount} 個元素</small>
            </div>
            <div class="sg-zone-slots">${eventSlotsHTML}</div>
          </div>
          <div class="sg-zone-arrow" aria-hidden="true">➡️</div>
          <div class="sg-zone-box is-feeling">
            <div class="sg-zone-head">
              <strong>③ 心情</strong>
              <small>1 個元素</small>
            </div>
            <div class="sg-zone-slots">${feelingSlotHTML}</div>
          </div>
        </div>

        <div class="sg-tray-panel" id="sg-order-tray">
          <div style="font-weight:700;font-size:0.88rem;color:var(--ink-700);margin-bottom:8px;">
            ${narOrderTray.length > 0 ? '👇 待擺放的故事元素卡（點擊選取後，輕按上方空位）：' : '✅ 全部故事元素卡已放入上方格子！點擊任何一格可移走重放。'}
          </div>
          <div class="sg-tray-grid">${trayHTML}</div>
        </div>

        <div class="action-row" style="margin-top:16px;">
          <button type="button" class="btn btn-primary" id="btn-nar-check-el-order">${ico('check-circle')} 檢查故事順序</button>
          <button type="button" class="btn btn-soft" id="btn-nar-auto-el-order">${ico('sparkles')} 由馮Sir協助排好順序</button>
          ${narOrderChecked ? `<button type="button" class="btn btn-sun" id="btn-nar-to-demo">${ico('play')} 前往示範故事</button>` : ''}
        </div>
      `;
    }

    // -------- STAGE 3: DEMO STORY (PROBE / TELL / FEEDBACK / RETRY / DONE) --------
    else if (narPhase.startsWith('demo_')) {
      const demo = lvCfg.demoStory;
      const orderedDemoPanels = [...demo.panels].sort((a, b) => a.order - b.order);
      const demoPanelsHTML = orderedDemoPanels
        .map(
          (p) => `
          <div class="story-panel-card">
            <div class="story-panel-art">${window.FungArt.getStoryPanelSVG(p.artKey, p.imageUrl)}</div>
            <div class="story-panel-body" style="padding:8px 10px;">
              <div class="panel-order-bar"><span class="order-badge">${p.order}</span><small style="color:var(--ink-500);">第 ${p.order} 格圖畫</small></div>
            </div>
          </div>
        `
        )
        .join('');

      const hasDemoScript = Boolean(demo && demo.parentScript);
      const demoScriptBtnHTML = hasDemoScript
        ? `<button type="button" class="btn btn-sun btn-sm" id="btn-toggle-demo-script" aria-expanded="${narDemoScriptOpen}">
             ${ico('book')} ${narDemoScriptOpen ? '收起示範故事內容' : '示範故事內容'}
           </button>`
        : '';
      const demoScriptNotesHTML =
        Array.isArray(demo && demo.parentElementNotes) && demo.parentElementNotes.length > 0
          ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
               ${demo.parentElementNotes
                 .map((note) => `<span class="portal-tag tag-sky" style="font-size:0.78rem;">${escapeHtml(note)}</span>`)
                 .join('')}
             </div>`
          : '';
      const demoScriptPanelHTML =
        hasDemoScript && narDemoScriptOpen
          ? `<div class="card sg-demo-script-card" style="margin-bottom:14px;">
               <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
                 <strong style="color:var(--sun-700);font-size:1rem;">📖 示範故事內容（家長朗讀用 · 聆聽理解）</strong>
                 <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(String(demo.parentScript).replace(/\n+/g, ' '))}">
                   ${ico('volume')} 🔊 播放示範故事
                 </button>
               </div>
               <div class="sg-demo-script-body">${escapeHtml(demo.parentScript)}</div>
               ${demoScriptNotesHTML}
             </div>`
          : '';

      if (narPhase === 'demo_probe') {
        const probedCount = lvEls.filter((e) => narDemoProbed[e.key]).length;
        const pct = Math.round((probedCount / Math.max(1, lvEls.length)) * 100);
        const railHTML = lvEls
          .map((el) => {
            const probed = Boolean(narDemoProbed[el.key]);
            const isOpen = narDemoOpenPromptKey === el.key;
            return `
              <div class="sg-probe-item ${probed ? 'is-probed' : ''}">
                <div class="sg-probe-main">
                  <div class="sg-rail-thumb">${window.FungArt.getStoryElementMedia(el.iconKey, el.label)}</div>
                  <div class="sg-probe-info">
                    <strong>${escapeHtml(el.label)}</strong>
                    <div class="sg-probe-actions">
                      <button type="button" class="btn btn-soft btn-xs" data-nar-probe-toggle="${escapeHtml(el.key)}" aria-expanded="${isOpen}">💡 提示問題</button>
                      <button type="button" class="btn ${probed ? 'btn-mint' : 'btn-outline'} btn-xs" data-nar-probe-tick="${escapeHtml(el.key)}">
                        ${probed ? `${ico('check-circle')} 已回答 ✓` : '✓ 已回答'}
                      </button>
                    </div>
                  </div>
                </div>
                <div class="sg-probe-bubble" data-nar-probe-panel="${escapeHtml(el.key)}" ${isOpen ? '' : 'hidden'}>
                  <span>${escapeHtml(el.probingQuestion)}</span>
                  <button type="button" class="speak-inline-btn" data-speak-prompt="${escapeHtml(el.probingQuestion)}">${ico('volume')} 朗讀</button>
                </div>
              </div>
            `;
          })
          .join('');

        phaseBodyHTML = `
          <div class="tip-banner" style="margin-bottom:14px;">
            <div class="tip-avatar">${window.FungArt.getFungSirMedia('happy')}</div>
            <div style="flex:1;min-width:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong style="color:var(--sky-700);">示範故事：《${escapeHtml(demo.title)}》· 思考元素問答熱身</strong>
                ${demoScriptBtnHTML}
              </div>
              <p style="margin:4px 0 0;color:var(--ink-700);">
                已按正確順序排列好故事文法元素！請家長引導孩子（或自己思考）逐項回答右方問題，有需要可按「💡 提示問題」或點按「示範故事內容」朗讀故事讓孩子聆聽理解。每次按下「✓ 已回答」，即會為下方按鈕注入魔法能量！
              </p>
            </div>
          </div>
          ${demoScriptPanelHTML}

          <div class="nar-split-layout">
            <div>
              <div class="story-panels-grid is-2x2">${demoPanelsHTML}</div>
            </div>
            <aside class="sg-rail-card" aria-label="故事元素問題欄">
              <div class="sg-rail-head">
                <strong>故事元素順序（${lvEls.length} 項）</strong>
                <small>由上至下逐項回答</small>
              </div>
              <div class="sg-probe-list">${railHTML}</div>
            </aside>
          </div>

          <div class="nar-energy-dock">
            <div class="nar-energy-status-row">
              <strong id="nar-energy-count-label">已注入故事能量：${probedCount} / ${lvEls.length}</strong>
              <small>回答全部問題即可啟動試講按鈕</small>
            </div>
            <div class="nar-energy-track">
              <div class="nar-energy-fill" id="nar-energy-bar-fill" style="width:${pct}%;"></div>
            </div>
            <button type="button" class="btn ${probedCount >= lvEls.length ? 'btn-sun' : 'btn-soft'} btn-lg" id="btn-demo-to-tell" ${probedCount >= lvEls.length ? '' : 'disabled'}>
              ${probedCount >= lvEls.length ? `${ico('sparkles')} 能量已注滿！試講示範故事 ${ico('arrow-right')}` : `回答全部 ${lvEls.length} 個元素即可繼續 ➡️`}
            </button>
          </div>
        `;
      } else if (narPhase === 'demo_tell' || narPhase === 'demo_retry') {
        const isRetry = narPhase === 'demo_retry';
        const tickedTotal = lvEls.filter((e) => narParentTicks[e.key]).length;
        const missedSet = new Set(narAttempt1Missed || []);
        const railTickHTML = lvEls
          .map((el) => {
            const ticked = Boolean(narParentTicks[el.key]);
            const wasMissed = isRetry && missedSet.has(el.key);
            return `
              <button type="button" class="sg-tick-row ${ticked ? 'is-ticked' : ''} ${wasMissed ? 'is-cue-focus' : ''}" data-nar-parent-tick="${escapeHtml(el.key)}" aria-pressed="${ticked}">
                <div class="sg-rail-thumb">${window.FungArt.getStoryElementMedia(el.iconKey, el.label)}</div>
                <div class="sg-tick-meta">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <strong>${escapeHtml(el.label)}</strong>
                    ${wasMissed ? '<span class="portal-tag tag-sun" style="font-size:0.72rem;">建議補充</span>' : ''}
                  </div>
                  ${isRetry ? `<span class="sg-cue-pill">💬 提示字詞：${escapeHtml(el.cueWord)}</span>` : `<span class="sg-tick-sub">有說出時請點按記錄</span>`}
                </div>
                <span class="sg-tick-badge" data-tick-mark>${ticked ? '✓ 已運用' : '未點選'}</span>
              </button>
            `;
          })
          .join('');

        phaseBodyHTML = `
          <div class="card card-sky" style="padding:16px;margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
              <div>
                <h2 style="margin:0;font-size:1.15rem;color:var(--sky-700);">
                  ${isRetry ? '加入提示字詞，再試說一次完整故事！' : '現在，請你由第一張圖開始，嘗試完整說一次又長、又動聽的故事！'}
                </h2>
                <p style="margin:6px 0 0;font-size:0.9rem;color:var(--ink-700);">
                  ${
                    isRetry
                      ? '右方已附上每個元素的「提示字詞」（如「突然⋯⋯」、「之後⋯⋯」），用不齊也沒有關係！'
                      : '在學生說故事時，請家長一聽到有運用到某個元素，在右方按下相應的元素！若沒有，請留空。'
                  }
                </p>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                ${demoScriptBtnHTML}
                <button type="button" class="speak-inline-btn" data-speak-text="現在，請你由第一張圖開始，嘗試完整說一次又長、又動聽的故事！">${ico('volume')} 聽指引</button>
              </div>
            </div>
          </div>
          ${demoScriptPanelHTML}

          <div class="nar-split-layout">
            <div>
              <div class="story-panels-grid is-2x2">${demoPanelsHTML}</div>
              <div class="nar-rec-bar">
                <button type="button" class="btn ${isRecording && recordingTarget === 'narrative' ? 'recording-pulse' : 'btn-sun'}" id="btn-nar-rec-321">
                  ${isRecording && recordingTarget === 'narrative' ? `${ico('stop')} 停止錄音` : `${ico('mic')} 倒數 3-2-1 開始錄音`}
                </button>
                <span class="rec-live-pill" id="nar-rec-countdown-badge" hidden>⏱️ 準備：3⋯</span>
                ${renderRecordingTimerHTML('narrative')}
                ${lastRecordingUrl && recordingTarget === 'narrative' ? `<button type="button" class="btn btn-mint" id="btn-play-rec">${ico('play')} 按這裏聽回故事錄音</button>` : ''}
              </div>
            </div>
            <aside class="sg-rail-card">
              <div class="sg-rail-head">
                <strong id="nar-ticked-count">已記錄元素：${tickedTotal} / ${lvEls.length}</strong>
                <small>${isRetry ? '含提示字詞支援' : '家長即時點選記錄'}</small>
              </div>
              <div class="sg-tick-list">${railTickHTML}</div>
            </aside>
          </div>

          <div class="action-row" style="margin-top:16px;justify-content:center;">
            <button type="button" class="btn btn-primary btn-lg" id="btn-nar-done-telling">${ico('check-circle')} 我已經說完故事了！</button>
          </div>
        `;
      } else if (narPhase === 'demo_feedback') {
        const usedEls = (narAttempt1Used || []).map(getElementMeta).filter(Boolean);
        const missedEls = (narAttempt1Missed || []).map(getElementMeta).filter(Boolean);
        phaseBodyHTML = `
          <div class="sg-feedback-card card">
            <div class="sg-feedback-hero">
              <div class="tip-avatar">${window.FungArt.getFungSirMedia('celebrate')}</div>
              <div>
                <h2 style="margin:0;color:var(--sky-700);">太棒了！你勇敢地說完示範故事了！</h2>
                <p style="margin:4px 0 0;color:var(--ink-700);">你剛才成功運用了 <strong>${usedEls.length}</strong> 個故事元素：</p>
              </div>
            </div>
            <div class="sg-used-chips">
              ${usedEls.length > 0 ? usedEls.map((e) => `<span class="portal-tag tag-mint">✓ ${escapeHtml(e.label)}</span>`).join('') : '<span class="portal-tag tag-cream">剛開始熱身，繼續加油！</span>'}
            </div>
            <div class="sg-missed-box">
              <h3 style="margin:0 0 8px;font-size:1rem;color:var(--sun-700);">💡 還可以加入這些元素令故事更精彩：</h3>
              <div class="sg-missed-grid">
                ${missedEls
                  .map(
                    (el) => `
                  <div class="sg-missed-item">
                    <div class="sg-rail-thumb">${window.FungArt.getStoryElementMedia(el.iconKey, el.label)}</div>
                    <div style="flex:1;min-width:0;">
                      <strong>${escapeHtml(el.label)}</strong>
                      <p style="margin:2px 0 4px;font-size:0.86rem;color:var(--ink-700);">提示問題：${escapeHtml(el.probingQuestion)}</p>
                      <button type="button" class="speak-inline-btn" data-speak-prompt="${escapeHtml(el.probingQuestion)}">${ico('volume')} 聽問題</button>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>
              <p style="margin:12px 0 0;font-weight:700;color:var(--ink-900);">
                想好之後請按「OK！」，我們會加上「提示字詞」（如「突然⋯⋯」、「之後⋯⋯」）再試說一次，用不齊也沒有關係！
              </p>
            </div>
            <div class="action-row" style="margin-top:16px;justify-content:center;">
              <button type="button" class="btn btn-sun btn-lg" id="btn-nar-retry-cues">${ico('sparkles')} OK！加上提示字詞再試講一次</button>
            </div>
          </div>
        `;
      } else {
        // demo_done
        const hasAudio = Boolean(lastRecordingUrl && recordingTarget === 'narrative');
        phaseBodyHTML = `
          <div class="sg-feedback-card card">
            <div class="sg-feedback-hero">
              <div class="tip-avatar">${window.FungArt.getFungSirMedia('celebrate')}</div>
              <div>
                <h2 style="margin:0;color:var(--mint-600);">示範熱身完成！做得非常棒！</h2>
                <p style="margin:4px 0 0;color:var(--ink-700);">
                  你已經掌握說好一個故事的方法，無論用齊多少個元素，勇敢開口表達就是最值得讚賞的進步！
                </p>
              </div>
            </div>
            <div class="action-row" style="margin-top:18px;justify-content:center;flex-wrap:wrap;">
              ${hasAudio ? `<button type="button" class="btn btn-mint btn-lg" id="btn-play-rec">${ico('play')} 按這裏聽回故事錄音</button>` : ''}
              <button type="button" class="btn btn-primary btn-lg" id="btn-nar-demo-start-practice">
                ${ico('play')} 開始練習故事（故事 1 / ${narQueue.length}）
              </button>
            </div>
          </div>
        `;
      }
    }

    // -------- STAGE 4 & 5: PRACTICE STORIES (1 of x .. x of x + Adaptive IS1/IS2/DS1) --------
    else if (narPhase === 'practice') {
      const story = getActivePracticeStory();
      const totalStories = narQueue.length;
      const curNum = narQueueIdx + 1;
      const remainingStories = Math.max(0, totalStories - curNum);
      const scaffoldMeta = getScaffoldMeta(narScaffold);
      const incentiveText = getStoryPetIncentiveText(stu, remainingStories);

      const freePickerHTML =
        mission.isRestricted && mission.needsNarrative
          ? ''
          : `<details class="sg-free-picker">
               <summary>📚 自由更換題目：目前為「${escapeHtml(story.codeLabel)} ${escapeHtml(story.title)}」（共 10 個故事可選）</summary>
               <div class="sg-free-grid">
                 ${state.stories
                   .map(
                     (st) => `
                   <button type="button" class="sg-free-chip ${st.id === story.id ? 'is-selected' : ''}" data-nar-free-story="${escapeHtml(st.id)}">
                     <div class="sg-free-thumb">${window.FungArt.getStoryPanelSVG(st.thumbArtKey)}</div>
                     <span><strong>${escapeHtml(st.codeLabel)}</strong> ${escapeHtml(st.title)}</span>
                   </button>`
                   )
                   .join('')}
               </div>
             </details>`;

      const headerBannerHTML = `
        <div class="sg-practice-head card card-sky" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="portal-tag tag-sun">故事 ${curNum} / ${totalStories}</span>
              <strong style="font-size:1.12rem;color:var(--sky-700);">${escapeHtml(story.codeLabel)} 《${escapeHtml(story.title)}》</strong>
            </div>
            <span class="portal-tag ${scaffoldMeta.tagClass}">${escapeHtml(scaffoldMeta.label)}</span>
          </div>
          <p style="margin:6px 0 0;font-size:0.9rem;color:var(--ink-700);">${escapeHtml(incentiveText)}</p>
        </div>
        ${freePickerHTML}
      `;

      const hasPracticeScript = Boolean(
        story &&
        story.parentScript &&
        (narStoryStage === 'arrange' || narStoryStage === 'tell' || narStoryStage === 'retry')
      );
      const practiceNotesHTML =
        Array.isArray(story && story.parentElementNotes) && story.parentElementNotes.length > 0
          ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
               ${story.parentElementNotes
                 .map((note) => `<span class="portal-tag tag-sky" style="font-size:0.78rem;">${escapeHtml(note)}</span>`)
                 .join('')}
             </div>`
          : '';
      const practiceScriptBarHTML = hasPracticeScript
        ? `<div style="display:flex;justify-content:flex-end;align-items:center;gap:8px;flex-wrap:wrap;margin:-4px 0 12px;">
             <button type="button" class="btn btn-outline btn-sm" id="btn-toggle-practice-script" aria-expanded="${narPracticeScriptOpen}">
               ${ico('book')} ${narPracticeScriptOpen ? '收起參考故事內容' : '參考故事內容（家長用）'}
             </button>
           </div>
           ${
             narPracticeScriptOpen
               ? `<div class="card sg-demo-script-card" style="margin-bottom:14px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
                      <strong style="color:var(--sun-700);font-size:1rem;">📖 參考故事內容（家長有需要時才查看或朗讀）</strong>
                      <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(String(story.parentScript).replace(/\n+/g, ' '))}">
                        ${ico('volume')} 🔊 播放參考故事
                      </button>
                    </div>
                    <div class="sg-demo-script-body">${escapeHtml(story.parentScript)}</div>
                    ${practiceNotesHTML}
                  </div>`
               : ''
           }`
        : '';

      let practiceBody = '';
      if (narStoryStage === 'arrange') {
        const panelsHTML = narOrder
          .map((pid, idx) => {
            const panel = story.panels.find((p) => p.id === pid);
            if (!panel) return '';
            const isSelected = selectedSwapIndex === idx;
            const isRightSpot = orderChecked && panel.order === idx + 1;
            return `
              <div class="story-panel-card ${isSelected ? 'is-selected' : ''} ${isRightSpot ? 'is-correct' : ''}">
                <div class="story-panel-art">${window.FungArt.getStoryPanelSVG(panel.artKey, panel.imageUrl)}</div>
                <div class="story-panel-body">
                  <div class="panel-order-bar">
                    <span class="order-badge">${idx + 1}</span>
                    <div style="display:flex;gap:4px;">
                      <button type="button" class="btn btn-outline btn-sm" data-nar-move-panel="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>◀</button>
                      <button type="button" class="btn btn-soft btn-sm" data-nar-swap-panel="${idx}">${isSelected ? '已選取' : '調位'}</button>
                      <button type="button" class="btn btn-outline btn-sm" data-nar-move-panel="${idx}" data-dir="1" ${idx === narOrder.length - 1 ? 'disabled' : ''}>▶</button>
                    </div>
                  </div>
                  <small style="color:var(--ink-500);">${isRightSpot ? '此格位置正確！' : '點擊「調位」或 ◀▶ 排好先後次序'}</small>
                </div>
              </div>
            `;
          })
          .join('');

        practiceBody = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <p style="margin:0;color:var(--ink-700);"><strong>第一步：排圖卡次序</strong> — 請先排好這 4 張故事圖卡的正確先後次序，再開始說故事。</p>
            <button type="button" class="speak-inline-btn" data-speak-text="請先把這四張故事圖卡排好正確次序，再按檢查故事順序。">${ico('volume')} 聽指引</button>
          </div>
          <div class="story-panels-grid">${panelsHTML}</div>
          <div class="action-row" style="margin-top:16px;">
            <button type="button" class="btn btn-primary" id="btn-nar-check-panel-order">${ico('check-circle')} 檢查故事順序</button>
            <button type="button" class="btn btn-soft" id="btn-nar-auto-panel-order">${ico('sparkles')} 由馮Sir協助排列</button>
          </div>
        `;
      } else if (narStoryStage === 'is1_flash') {
        const flashCardsHTML = lvEls
          .map(
            (el) => `
            <div class="sg-flash-card">
              ${window.FungArt.getStoryElementMedia(el.iconKey, el.label)}
              <span>${escapeHtml(el.label)}</span>
            </div>`
          )
          .join('');
        const pct = Math.max(0, Math.round((narIs1Countdown / 10) * 100));
        practiceBody = `
          <div class="nar-is1-overlay" role="dialog" aria-modal="true" aria-labelledby="nar-is1-title">
            <div class="nar-is1-card">
              <span class="portal-tag tag-mint">⬆️ 進階挑戰 IS1</span>
              <h2 id="nar-is1-title" style="margin:8px 0 4px;color:var(--sky-700);">💬 記得運用所有故事元素呀！</h2>
              <p style="margin:0 0 12px;color:var(--ink-700);font-size:0.92rem;">
                請趁這 10 秒記住這 ${lvEls.length} 個元素，倒數結束後圖卡提示會自動收起喔！
              </p>
              <div class="nar-is1-grid">${flashCardsHTML}</div>
              <div class="nar-energy-track" style="margin:14px 0 8px;">
                <div class="nar-energy-fill" id="nar-is1-bar-fill" style="width:${pct}%;"></div>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                <strong style="color:var(--sky-700);">倒數 <span id="nar-is1-sec">${narIs1Countdown}</span> 秒後自動開始⋯</strong>
                <button type="button" class="btn btn-primary btn-sm" id="btn-nar-is1-close-now">我記住了，立即開始 ➡️</button>
              </div>
            </div>
          </div>
        `;
      } else if (narStoryStage === 'tell' || narStoryStage === 'retry') {
        const isRetry = narStoryStage === 'retry';
        const orderedPanels = [...story.panels].sort((a, b) => a.order - b.order);
        const panels2x2HTML = orderedPanels
          .map(
            (p) => `
            <div class="story-panel-card">
              <div class="story-panel-art">${window.FungArt.getStoryPanelSVG(p.artKey, p.imageUrl)}</div>
              <div class="story-panel-body" style="padding:8px 10px;">
                <div class="panel-order-bar"><span class="order-badge">${p.order}</span><small style="color:var(--ink-500);">第 ${p.order} 格</small></div>
              </div>
            </div>`
          )
          .join('');

        const tickedTotal = lvEls.filter((e) => narParentTicks[e.key]).length;
        const missedSet = new Set(narAttempt1Missed || []);
        const isHighScaffoldNoVisualBar = (narScaffold === 'IS1' || narScaffold === 'IS2') && !isRetry;
        const showCueWords = narScaffold === 'DS1' || isRetry;

        const recBarHTML = `
          <div class="nar-rec-bar">
            <button type="button" class="btn ${isRecording && recordingTarget === 'narrative' ? 'recording-pulse' : 'btn-sun'}" id="btn-nar-rec-321">
              ${isRecording && recordingTarget === 'narrative' ? `${ico('stop')} 停止錄音` : `${ico('mic')} 倒數 3-2-1 開始錄音`}
            </button>
            <span class="rec-live-pill" id="nar-rec-countdown-badge" hidden>⏱️ 準備：3⋯</span>
            ${renderRecordingTimerHTML('narrative')}
            ${lastRecordingUrl && recordingTarget === 'narrative' ? `<button type="button" class="btn btn-mint" id="btn-play-rec">${ico('play')} 按這裏聽回故事錄音</button>` : ''}
          </div>
        `;

        if (isHighScaffoldNoVisualBar) {
          const textOnlyChecksHTML = lvEls
            .map((el) => {
              const checked = Boolean(narParentTicks[el.key]);
              return `
                <label class="nar-textonly-chip ${checked ? 'is-ticked' : ''}">
                  <input type="checkbox" data-nar-parent-tick="${escapeHtml(el.key)}" ${checked ? 'checked' : ''} />
                  <span>${escapeHtml(el.label)}</span>
                </label>
              `;
            })
            .join('');

          practiceBody = `
            <div class="sg-verbal-cue-banner">
              <div>
                <strong>${narScaffold === 'IS2' ? '🌟 獨立挑戰（IS2 · 純口頭提示）' : '⚡ 升級挑戰（IS1 · 無視覺圖卡）'}</strong>
                <p style="margin:4px 0 0;">💬 「記得運用所有故事元素呀！」請先聽完提示並看著圖畫說出完整故事！</p>
              </div>
              <button type="button" class="speak-inline-btn" data-speak-text="記得運用所有故事元素呀！請由第一張圖開始，嘗試完整說一次又長、又動聽的故事。">${ico('volume')} 聽提示</button>
            </div>
            <div class="story-panels-grid is-2x2">${panels2x2HTML}</div>
            ${recBarHTML}
            <div class="nar-textonly-box">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                <strong style="color:var(--sky-700);">請家長／學生在說完故事後，點選剛才有用到的元素：</strong>
                <span class="portal-tag tag-sky" id="nar-ticked-count">已記錄元素：${tickedTotal} / ${lvEls.length}</span>
              </div>
              <div class="nar-textonly-grid">${textOnlyChecksHTML}</div>
            </div>
            <div class="action-row" style="margin-top:16px;justify-content:center;">
              <button type="button" class="btn btn-primary btn-lg" id="btn-nar-done-telling">${ico('check-circle')} 我已經說完故事了！</button>
            </div>
          `;
        } else {
          const visualRailHTML = lvEls
            .map((el) => {
              const ticked = Boolean(narParentTicks[el.key]);
              const wasMissed = isRetry && missedSet.has(el.key);
              return `
                <div class="sg-practice-el-row ${ticked ? 'is-ticked' : ''} ${wasMissed ? 'is-cue-focus' : ''}">
                  <button type="button" class="sg-el-speak-btn" data-speak-el-probe="${escapeHtml(el.key)}" title="按此直接聽提示問題錄音">
                    <div class="sg-rail-thumb">${window.FungArt.getStoryElementMedia(el.iconKey, el.label)}</div>
                    <div class="sg-tick-meta">
                      <strong>${escapeHtml(el.label)} ${ico('volume')}</strong>
                      ${
                        showCueWords
                          ? `<span class="sg-cue-pill">💬 提示字詞：${escapeHtml(el.cueWord)}</span>`
                          : `<span class="sg-tick-sub">點圖卡可聽問題錄音</span>`
                      }
                    </div>
                  </button>
                  <button type="button" class="sg-el-tick-btn ${ticked ? 'is-ticked' : ''}" data-nar-parent-tick="${escapeHtml(el.key)}" aria-pressed="${ticked}">
                    <span data-tick-mark>${ticked ? '✓ 已運用' : '未點選'}</span>
                  </button>
                </div>
              `;
            })
            .join('');

          practiceBody = `
            <div class="tip-banner" style="margin-bottom:14px;">
              <div class="tip-avatar">${window.FungArt.getFungSirMedia('happy')}</div>
              <div style="flex:1;min-width:0;">
                <strong style="color:var(--sky-700);">${isRetry ? '加上提示字詞，再試講一次故事！' : '現在，請你由第一張圖開始，嘗試完整說一次又長、又動聽的故事！'}</strong>
                <p style="margin:4px 0 0;color:var(--ink-700);">
                  輕按右方任何元素圖卡可直接聆聽提示問題語音；家長聽到學生運用到某個元素時，請按右邊「未點選」記錄（沒有用到則留空）。
                </p>
              </div>
            </div>
            <div class="nar-split-layout">
              <div>
                <div class="story-panels-grid is-2x2">${panels2x2HTML}</div>
                ${recBarHTML}
              </div>
              <aside class="sg-rail-card">
                <div class="sg-rail-head">
                  <strong id="nar-ticked-count">已記錄元素：${tickedTotal} / ${lvEls.length}</strong>
                  <small>${showCueWords ? 'DS1 / 提示字詞模式' : '點圖聽問題 · 右邊記錄'}</small>
                </div>
                <div class="sg-tick-list">${visualRailHTML}</div>
              </aside>
            </div>
            <div class="action-row" style="margin-top:16px;justify-content:center;">
              <button type="button" class="btn btn-primary btn-lg" id="btn-nar-done-telling">${ico('check-circle')} 我已經說完故事了！</button>
            </div>
          `;
        }
      } else if (narStoryStage === 'feedback') {
        const usedEls = (narAttempt1Used || []).map(getElementMeta).filter(Boolean);
        const missedEls = (narAttempt1Missed || []).map(getElementMeta).filter(Boolean);
        practiceBody = `
          <div class="sg-feedback-card card">
            <div class="sg-feedback-hero">
              <div class="tip-avatar">${window.FungArt.getFungSirMedia('celebrate')}</div>
              <div>
                <h2 style="margin:0;color:var(--sky-700);">你非常努力地說完了《${escapeHtml(story.title)}》！</h2>
                <p style="margin:4px 0 0;color:var(--ink-700);">今次成功運用了 <strong>${usedEls.length} / ${lvEls.length}</strong> 個元素：</p>
              </div>
            </div>
            <div class="sg-used-chips">
              ${usedEls.length > 0 ? usedEls.map((e) => `<span class="portal-tag tag-mint">✓ ${escapeHtml(e.label)}</span>`).join('') : '<span class="portal-tag tag-cream">已勇敢完成第一次嘗試！</span>'}
            </div>
            <div class="sg-missed-box">
              <h3 style="margin:0 0 8px;font-size:1rem;color:var(--sun-700);">💡 試試加入以下未用到的元素：</h3>
              <div class="sg-missed-grid">
                ${missedEls
                  .map(
                    (el) => `
                  <div class="sg-missed-item">
                    <div class="sg-rail-thumb">${window.FungArt.getStoryElementMedia(el.iconKey, el.label)}</div>
                    <div style="flex:1;min-width:0;">
                      <strong>${escapeHtml(el.label)}</strong>
                      <p style="margin:2px 0 4px;font-size:0.86rem;color:var(--ink-700);">提示問題：${escapeHtml(el.probingQuestion)}</p>
                      <button type="button" class="speak-inline-btn" data-speak-prompt="${escapeHtml(el.probingQuestion)}">${ico('volume')} 聽問題</button>
                    </div>
                  </div>`
                  )
                  .join('')}
              </div>
              <p style="margin:12px 0 0;font-weight:700;color:var(--ink-900);">
                想好之後請按「OK！」，我們會加上「提示字詞」協助你再試說一次，用不齊也沒有關係！
              </p>
            </div>
            <div class="action-row" style="margin-top:16px;justify-content:center;">
              <button type="button" class="btn btn-sun btn-lg" id="btn-nar-retry-cues">${ico('sparkles')} OK！加上提示字詞再試講一次</button>
            </div>
          </div>
        `;
      } else {
        // story_done
        const hasAudio = Boolean(lastRecordingUrl && recordingTarget === 'narrative');
        const lastRec = narSessionRecords[narSessionRecords.length - 1];
        const finalEls = (lastRec ? lastRec.finalUsed : []).map(getElementMeta).filter(Boolean);
        const isLast = narQueueIdx >= narQueue.length - 1;
        const pc = stu ? ensurePetCareState(stu) : null;
        const lvInfo = stu ? getPetLevelInfo(stu) : { level: 1, remainingTasks: 3, pct: 0 };
        const pet = stu ? getPetMeta(stu.petId) : { name: '小寵物' };
        const storyDoneSpeech =
          narSessionLastReward && narSessionLastReward.wokeUp
            ? '謝謝你的故事，我醒來啦！'
            : '這個故事好精彩，謝謝你！';
        practiceBody = `
          <div class="sg-feedback-card card">
            <div class="sg-feedback-hero">
              <div class="tip-avatar">${window.FungArt.getFungSirMedia('celebrate')}</div>
              ${
                stu && pc
                  ? `<div class="tip-avatar" style="overflow:visible;">${window.FungArt.getPetDressedAvatar({ petId: stu.petId, equippedAccessories: pc.equipped, animState: 'happy-jump' })}</div>`
                  : ''
              }
              <div>
                <h2 style="margin:0;color:var(--mint-600);">👏 ${escapeHtml(story.codeLabel)} 《${escapeHtml(story.title)}》完成啦！</h2>
                <p style="margin:4px 0 0;color:var(--ink-700);">
                  你的表達非常用心！無論使用了多少個元素，每一次完整講故事都在鍛鍊你的組織與語言能力！
                  ${lastRec && lastRec.starsEarned > 0 ? `<strong style="color:var(--sun-700);">（已獲得 +${lastRec.starsEarned} 顆語言能量星！）</strong>` : ''}
                </p>
              </div>
            </div>
            ${
              stu
                ? `<div class="cel-pet-reward-box">
                     <div class="cel-pet-bubble-row">
                       <span class="portal-tag tag-sun">🐾 ${escapeHtml(pet.name)}：「${escapeHtml(storyDoneSpeech)}」</span>
                       <button type="button" class="pet-speak-btn-sm" data-speak-text="${escapeHtml(storyDoneSpeech)}" aria-label="朗讀寵物對白">${ico('volume')}</button>
                     </div>
                     <div class="cel-reward-meta">
                       <span class="portal-tag tag-mint">🎁 道具掉落：📖 故事繪本 +1</span>
                       <span class="portal-tag tag-sky">⭐ Lv.${lvInfo.level} · 還差 ${lvInfo.remainingTasks} 個任務升級</span>
                     </div>
                     <div class="progress-track" style="height:10px;margin-top:6px;"><div class="progress-fill" style="width:${lvInfo.pct}%;"></div></div>
                   </div>`
                : ''
            }
            <div class="sg-used-chips">
              ${finalEls.map((e) => `<span class="portal-tag tag-mint">✓ ${escapeHtml(e.label)}</span>`).join('')}
            </div>
            ${
              !isLast && narNextScaffoldPreview
                ? `<div class="privacy-callout" style="margin-top:12px;">${escapeHtml(narNextScaffoldPreview)}</div>`
                : ''
            }
            <div class="action-row" style="margin-top:18px;justify-content:center;flex-wrap:wrap;">
              ${hasAudio ? `<button type="button" class="btn btn-mint btn-lg" id="btn-play-rec">${ico('play')} 按這裏聽回故事錄音</button>` : ''}
              <button type="button" class="btn btn-primary btn-lg" id="btn-nar-next-story">
                ${isLast ? `${ico('sparkles')} 完成今日全部故事！查看總結報告` : `前往下一個故事（故事 ${narQueueIdx + 2} / ${narQueue.length}） ${ico('arrow-right')}`}
              </button>
            </div>
          </div>
        `;
      }

      phaseBodyHTML = `${headerBannerHTML}${practiceScriptBarHTML}${practiceBody}`;
    }

    // -------- STAGE 6: SESSION SUMMARY / PROGRESS PAGE --------
    else {
      const elapsedSec = Math.max(1, Math.round((Date.now() - (narSessionStartedAt || Date.now())) / 1000));
      const mins = Math.floor(elapsedSec / 60);
      const secs = elapsedSec % 60;
      const durationStr = mins > 0 ? `${mins} 分 ${secs} 秒` : `${secs} 秒`;
      const uniqueUsedKeys = Array.from(
        new Set(narSessionRecords.flatMap((r) => [...(r.attempt1Used || []), ...(r.finalUsed || [])]))
      );
      const pet = stu ? getPetMeta(stu.petId) : { name: '小寵物' };
      const pc = stu ? ensurePetCareState(stu) : null;
      const lvInfo = stu ? getPetLevelInfo(stu) : { level: 1, remainingTasks: 3, pct: 0 };
      const sumSpeech = '我們完成今日的故事啦！';
      const chestReady = stu && canClaimWeeklyChest(stu);

      phaseBodyHTML = `
        <div class="sg-summary-card card">
          <div class="sg-summary-hero">
            <div class="hero-mascot-frame" style="width:92px;height:92px;">${window.FungArt.getFungSirMedia('celebrate')}</div>
            ${
              stu && pc
                ? `<div class="hero-mascot-frame is-happy-jump" style="width:92px;height:92px;overflow:visible;">${window.FungArt.getPetDressedAvatar({ petId: stu.petId, equippedAccessories: pc.equipped, animState: 'happy-jump' })}</div>`
                : ''
            }
          </div>
          <h2 style="margin:10px 0 4px;font-size:1.45rem;color:var(--sky-700);">🎉 今日故事小導演大功告成！</h2>
          <div class="cel-pet-bubble-row" style="justify-content:center;margin-bottom:8px;">
            <span class="portal-tag tag-sun">🐾 ${escapeHtml(pet.name)}：「${escapeHtml(sumSpeech)}」</span>
            <button type="button" class="pet-speak-btn-sm" data-speak-text="${escapeHtml(sumSpeech)}" aria-label="朗讀寵物對白">${ico('volume')}</button>
          </div>
          <p style="margin:0 0 14px;color:var(--ink-700);">
            ${stu ? `${escapeHtml(formatStudentDisplay(stu))}，你和「${escapeHtml(pet.name)}」完成了今天的全部故事任務，表現值得大力嘉許！` : '你完成了今天的全部故事任務！'}
          </p>

          <div class="sg-summary-kpis">
            <div class="sg-kpi-pill"><strong>📖 ${narSessionRecords.length} 個故事</strong><small>今日完成數量</small></div>
            <div class="sg-kpi-pill is-sun"><strong>⭐ +${narSessionStarsEarned} 顆</strong><small>今日獲得能量星</small></div>
            <div class="sg-kpi-pill is-mint"><strong>⏱️ ${durationStr}</strong><small>專注練習時間</small></div>
            <div class="sg-kpi-pill"><strong>🧩 ${uniqueUsedKeys.length} / ${lvEls.length}</strong><small>成功運用故事元素</small></div>
          </div>

          ${
            stu
              ? `<div class="cel-pet-reward-box" style="margin:14px 0;">
                   <div class="cel-reward-meta" style="justify-content:center;">
                     <span class="portal-tag tag-mint">🎁 掉落道具：📖 故事繪本 ×${Math.max(1, narSessionDroppedCount)}</span>
                     <span class="portal-tag tag-sky">⭐ 寵物 Lv.${lvInfo.level} · 還差 ${lvInfo.remainingTasks} 個任務升級</span>
                     ${chestReady ? `<span class="portal-tag tag-sun">${ico('chest')} 本週魔法寶箱可開啟！</span>` : ''}
                   </div>
                   <div class="progress-track" style="height:10px;margin-top:8px;"><div class="progress-fill" style="width:${lvInfo.pct}%;"></div></div>
                 </div>`
              : ''
          }

          <div style="margin:16px 0;text-align:left;">
            <strong style="font-size:0.9rem;color:var(--sky-700);display:block;margin-bottom:6px;">✨ 今日成功運用到的故事元素：</strong>
            <div class="sg-used-chips">
              ${uniqueUsedKeys
                .map((k) => getElementMeta(k))
                .filter(Boolean)
                .map((e) => `<span class="portal-tag tag-mint">✓ ${escapeHtml(e.label)}</span>`)
                .join('') || '<span class="portal-tag tag-cream">已勇敢開口練習說故事</span>'}
            </div>
          </div>

          <div class="sg-summary-list">
            ${narSessionRecords
              .map(
                (r) => `
              <div class="sg-summary-row">
                <div class="sg-summary-thumb">${window.FungArt.getStoryPanelSVG(r.thumbArtKey)}</div>
                <div style="flex:1;min-width:0;">
                  <strong>${escapeHtml(r.codeLabel)} 《${escapeHtml(r.title)}》</strong>
                  <div style="font-size:0.8rem;color:var(--ink-500);">${escapeHtml(r.scaffoldLabel)} · 成功運用 ${r.finalUsed.length}/${r.totalElCount} 元素</div>
                </div>
                <span class="portal-tag tag-sun">+${r.starsEarned} ⭐</span>
              </div>`
              )
              .join('')}
          </div>

          <div class="action-row" style="margin-top:20px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="btn btn-sun btn-lg" data-nav="pet">${ico('paw')} ${chestReady ? '去開寶箱及餵食繪本！' : '去餵食繪本及打扮寵物'}</button>
            <button type="button" class="btn btn-primary btn-lg" data-nav="map">${ico('map')} 前往港鐵地圖</button>
            <button type="button" class="btn btn-soft" id="btn-nar-restart-session">🔄 再練習一組故事</button>
            <button type="button" class="btn btn-outline" data-nav="home">${ico('home')} 返回首頁</button>
          </div>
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
            <h1 class="section-title">${ico('book')} 故事小導演 · 故事文法訓練室</h1>
            <p class="section-sub">從認識故事文法元素、排列順序、示範熱身到 10 個生活 4 格故事動態進階練習。</p>
          </div>
          ${levelBadgeHTML}
        </div>
        ${ribbonHTML}
        ${phaseBodyHTML}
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
    grantPetTaskReward(stu, 'complex');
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

  // ---------- VIEW 3C: DUAL-TRACK 5-TIER ARA WORD RECOGNITION v2 (魔法認讀訓練) ----------
  const RD_GAME_META = {
    op_flash: { label: '聲旁快閃', short: '快閃', icon: 'sparkles', desc: '一秒聲旁快閃預測' },
    irc_reveal: { label: '雙音導讀', short: '導讀', icon: 'crown', desc: '大佬 vs 秘密拍檔雙音卡' },
    sound_sort: { label: '聽音分類', short: '分類', icon: 'target', desc: '送氣／音調雷達入籃' },
    track_splitter: { label: '音軌分流', short: '分流', icon: 'train', desc: '港鐵支線音軌分流器' },
    op_listen: { label: '聽音捉字', short: '聽音', icon: 'volume', desc: '聽詞語揀出正確漢字' },
    os_combine: { label: '部首合體', short: '合體', icon: 'puzzle', desc: '形旁＋聲旁結構合體' },
    ps_fill: { label: '句子填空', short: '填空', icon: 'book', desc: '語境讀寫與音義配對' },
    trap_alert: { label: '防伏警報', short: '警報', icon: 'shield', desc: '紅燈防伏提醒' },
    radical_match: { label: '偵探推義', short: '推義', icon: 'search', desc: '純睇部首合成漢字' },
    whole_word_context: { label: '整詞情境', short: '情境', icon: 'book', desc: '整詞形義直連填空' }
  };

  const RD_TIER_META = [
    { tier: 1, title: 'L1 黃金規律站', badge: 'RC / 準規律', desc: '聲旁讀音高度一致，先掌握「睇聲旁估讀音」的信心！' },
    { tier: 2, title: 'L2 秘密拍檔站', badge: 'IRC 規律切換', desc: '先認識「大佬字」與「秘密拍檔兄弟群」的雙音規則。' },
    { tier: 3, title: 'L3 真假兄弟站', badge: '送氣／音調對比', desc: '透過聽音雷達分辦同音好朋友與微調變音彩蛋。' },
    { tier: 4, title: 'L4 雙音軌進階站', badge: '雙音軌／多音分支', desc: '把漢字車票分流至對應港鐵音軌支線，強化語境辨識！' }
  ];

  const RD_LEGACY_KEY_MAP = {
    sound: 'op_listen',
    meaning: 'os_combine',
    sentence: 'ps_fill'
  };

  function getAraTypeChip(araType) {
    if (araType === 'RC') return 'RC 規律';
    if (araType === 'QUASI_RC') return '準規律';
    if (araType === 'IRC') return 'IRC 兄弟音';
    if (araType === 'RIC_MINOR') return 'RIC 微調';
    if (araType === 'RIC_IRIC') return '雙音軌';
    if (araType === 'IRIC_DOMINANT') return '防伏義族';
    return araType || 'ARA';
  }

  function getBadgeInfoForFamily(fam) {
    if (!fam || fam.track === 'SEMANTIC_ONLY') {
      return { key: 'detective', label: '防伏偵探盾', icon: '🛡️', cls: 'rd-badge-detective', rewardType: 'reading_detective' };
    }
    if (Number(fam.araTier || 1) <= 2) {
      return { key: 'decode', label: '解碼達人章', icon: '🟢', cls: 'rd-badge-decode', rewardType: 'reading_decode' };
    }
    return { key: 'radar', label: '聽音雷達章', icon: '🟡', cls: 'rd-badge-radar', rewardType: 'reading_radar' };
  }

  function getEffectiveReadingGames(fam) {
    if (!fam) return ['op_listen', 'os_combine', 'ps_fill'];
    let games = Array.isArray(fam.enabledGames) && fam.enabledGames.length > 0
      ? fam.enabledGames.slice()
      : fam.track === 'SEMANTIC_ONLY'
      ? ['trap_alert', 'radical_match', 'whole_word_context']
      : fam.araTier === 1
      ? ['op_flash', 'op_listen', 'os_combine', 'ps_fill']
      : fam.araTier === 2
      ? ['irc_reveal', 'op_listen', 'os_combine', 'ps_fill']
      : fam.araTier === 3
      ? ['sound_sort', 'os_combine', 'ps_fill']
      : ['track_splitter', 'os_combine', 'ps_fill'];

    // Hard Guard: Track B (SEMANTIC_ONLY) strictly blocks pronunciation-guessing games
    if (fam.track === 'SEMANTIC_ONLY') {
      games = games.filter((g) => g !== 'op_listen' && g !== 'op_flash');
      if (games.length === 0) games = ['trap_alert', 'radical_match', 'whole_word_context'];
    }
    return games;
  }

  function getReadingBank() {
    if (Array.isArray(window.WORD_RECOGNITION_BANK) && window.WORD_RECOGNITION_BANK.length > 0) {
      return window.WORD_RECOGNITION_BANK;
    }
    if (Array.isArray(rdBankCache) && rdBankCache.length > 0) {
      return rdBankCache;
    }
    return [];
  }

  function ensureReadingBankLoaded() {
    if (getReadingBank().length > 0 || rdBankLoading || typeof fetch !== 'function') return;
    rdBankLoading = true;
    rdBankError = '';
    fetch('./data/word-recognition-bank.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data) || data.length === 0) throw new Error('題庫格式不正確');
        rdBankCache = data;
        rdBankLoading = false;
        if (currentTab === 'reading') render();
      })
      .catch(() => {
        rdBankLoading = false;
        rdBankError = '暫時未能載入認讀題庫，請確認已開啟本機伺服器或重新整理頁面。';
        if (currentTab === 'reading') render();
      });
  }

  function isFamilyReady(fam) {
    return Boolean(fam && fam.status !== 'coming_soon' && Array.isArray(fam.items) && fam.items.length > 0);
  }

  function getReadingMastery(stu) {
    if (!stu || !stu.artLevelProgress || typeof stu.artLevelProgress._readingMastery !== 'object') {
      return {};
    }
    return stu.artLevelProgress._readingMastery;
  }

  function getFamilyMastery(stu, familyOrId) {
    const fam = typeof familyOrId === 'string'
      ? getReadingBank().find((f) => f.id === familyOrId) || null
      : familyOrId;
    const famId = fam ? fam.id : String(familyOrId || '');
    const all = getReadingMastery(stu);
    const entry = all[famId] || {};
    const rawStages = Array.isArray(entry.stages) ? entry.stages : [];
    const normalizedSet = new Set();
    rawStages.forEach((k) => {
      normalizedSet.add(k);
      if (RD_LEGACY_KEY_MAP[k]) normalizedSet.add(RD_LEGACY_KEY_MAP[k]);
    });
    const effGames = fam ? getEffectiveReadingGames(fam) : ['op_listen', 'os_combine', 'ps_fill'];
    const allDone = effGames.length > 0 && effGames.every((g) => normalizedSet.has(g));
    const badgeInfo = getBadgeInfoForFamily(fam);
    const badgeUnlocked = Boolean(entry.badgeUnlocked || allDone);
    return {
      stages: Array.from(normalizedSet),
      rawStages,
      badgeUnlocked,
      badgeTier: entry.badgeTier || badgeInfo.key,
      badgeInfo,
      updatedAt: entry.updatedAt || ''
    };
  }

  function countReadingBadgesByTier(stu, bank) {
    const counts = { decode: 0, radar: 0, detective: 0 };
    (bank || []).forEach((fam) => {
      const m = getFamilyMastery(stu, fam);
      if (m.badgeUnlocked) {
        const key = m.badgeInfo.key;
        if (counts[key] !== undefined) counts[key] += 1;
      }
    });
    return counts;
  }

  function shuffleArrayCopy(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function getActiveReadingFamily() {
    const bank = getReadingBank();
    if (!rdActiveFamilyId) return null;
    return bank.find((f) => f.id === rdActiveFamilyId) || null;
  }

  function buildReadingCharOptions(fam, targetChar) {
    const famChars = Array.from(new Set((fam.items || []).map((it) => it.char)));
    if (famChars.length >= 3) {
      return shuffleArrayCopy(famChars);
    }
    // For single-item / small ready families (e.g. 長/張, 果/課, 也/池), pad with real chars from bank
    const pool = famChars.slice();
    const allOtherChars = [];
    getReadingBank().forEach((other) => {
      if (other.id === fam.id || !isFamilyReady(other)) return;
      (other.items || []).forEach((it) => {
        if (!pool.includes(it.char) && it.char !== targetChar) allOtherChars.push(it.char);
      });
    });
    const extras = shuffleArrayCopy(Array.from(new Set(allOtherChars)));
    while (pool.length < 4 && extras.length > 0) {
      pool.push(extras.shift());
    }
    return shuffleArrayCopy(pool);
  }

  function buildReadingRadicalOptions(fam, targetItem) {
    const out = [{ radical: targetItem.radical, icon: targetItem.radicalIcon, meaning: targetItem.radicalMeaning }];
    const seen = new Set([targetItem.radical]);
    const candidates = [];
    const sameFam = (fam.items || []).filter((it) => it.radical !== targetItem.radical);
    sameFam.forEach((it) => candidates.push({ radical: it.radical, icon: it.radicalIcon, meaning: it.radicalMeaning }));
    getReadingBank().forEach((other) => {
      if (other.id === fam.id || !isFamilyReady(other)) return;
      (other.items || []).forEach((it) => {
        candidates.push({ radical: it.radical, icon: it.radicalIcon, meaning: it.radicalMeaning });
      });
    });
    shuffleArrayCopy(candidates).forEach((cand) => {
      if (out.length < 4 && !seen.has(cand.radical)) {
        seen.add(cand.radical);
        out.push(cand);
      }
    });
    return shuffleArrayCopy(out);
  }

  function startReadingStage(familyId, stageKey) {
    const bank = getReadingBank();
    const fam = bank.find((f) => f.id === familyId);
    if (!isFamilyReady(fam)) return;
    const effGames = getEffectiveReadingGames(fam);
    rdActiveFamilyId = fam.id;
    rdActiveTrack = fam.track === 'SEMANTIC_ONLY' ? 'SEMANTIC_ONLY' : 'ARA';
    rdStage = effGames.includes(stageKey) ? stageKey : effGames[0];
    rdOrder = shuffleArrayCopy(fam.items.map((_, idx) => idx));
    rdQuestionIdx = 0;
    const firstItem = fam.items[rdOrder[0]] || fam.items[0];
    rdOptions = buildReadingCharOptions(fam, firstItem.char);
    rdRadicalOptions = buildReadingRadicalOptions(fam, firstItem);
    rdRadicalWrong = '';
    rdSolved = false;
    rdWrongChar = null;
    rdPickedChar = null;
    rdCorrectFirstTry = 0;
    rdHadWrongOnCurrent = false;
    rdStageSummary = null;
    rdBaseSoundAck = !fam.baseSound;
    rdFlashRevealed = false;
    rdIrcStep = 0;
    rdSortSelectedChar = null;
    rdSortedMap = {};
    rdSortWrongKey = '';
  }

  function prepareNextReadingQuestion(fam) {
    if (!isFamilyReady(fam)) return;
    const item = getCurrentReadingItem(fam);
    rdOptions = buildReadingCharOptions(fam, item.char);
    rdRadicalOptions = buildReadingRadicalOptions(fam, item);
    rdRadicalWrong = '';
    rdSolved = false;
    rdWrongChar = null;
    rdPickedChar = null;
    rdHadWrongOnCurrent = false;
    rdFlashRevealed = false;
  }

  function getCurrentReadingItem(fam) {
    if (!fam || !Array.isArray(fam.items) || fam.items.length === 0) return null;
    if (!Array.isArray(rdOrder) || rdOrder.length !== fam.items.length) {
      rdOrder = fam.items.map((_, idx) => idx);
      rdQuestionIdx = 0;
    }
    const itemIdx = rdOrder[Math.min(rdQuestionIdx, rdOrder.length - 1)];
    return fam.items[itemIdx] || fam.items[0];
  }

  function getTtsSupportHint() {
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      return '此裝置暫不支援粵語語音朗讀，請與家長一起讀出文字提示。';
    }
    return '';
  }

  function recordReadingStageCompletion(stu, family, stageKey, firstTryScore, totalCount) {
    if (!stu || !family) {
      return { starsEarned: 0, petReward: null, isNewFamilyBadge: false, allThreeDone: false, badgeInfo: getBadgeInfoForFamily(family) };
    }
    ensureStudentWeekFresh(stu);
    if (!stu.artLevelProgress || typeof stu.artLevelProgress !== 'object') {
      stu.artLevelProgress = {};
    }
    if (!stu.artLevelProgress._readingMastery || typeof stu.artLevelProgress._readingMastery !== 'object') {
      stu.artLevelProgress._readingMastery = {};
    }
    const prev = stu.artLevelProgress._readingMastery[family.id] || {};
    const prevStages = Array.isArray(prev.stages) ? prev.stages.slice() : [];
    const normalizedSet = new Set(prevStages);
    prevStages.forEach((k) => { if (RD_LEGACY_KEY_MAP[k]) normalizedSet.add(RD_LEGACY_KEY_MAP[k]); });
    const badgeInfo = getBadgeInfoForFamily(family);
    const effGames = getEffectiveReadingGames(family);
    const wasBadgeUnlocked = Boolean(prev.badgeUnlocked || effGames.every((g) => normalizedSet.has(g)));
    if (!prevStages.includes(stageKey)) {
      prevStages.push(stageKey);
      normalizedSet.add(stageKey);
    }
    const allDone = effGames.every((g) => normalizedSet.has(g));
    const isNewFamilyBadge = !wasBadgeUnlocked && allDone;

    stu.artLevelProgress._readingMastery[family.id] = {
      stages: prevStages,
      badgeUnlocked: Boolean(wasBadgeUnlocked || allDone),
      badgeTier: badgeInfo.key,
      updatedAt: getNowHKTimestampString()
    };

    const gMeta = RD_GAME_META[stageKey] || { short: stageKey };
    const rewardTarget = isNewFamilyBadge ? 4 : 2;
    const reasonText = isNewFamilyBadge
      ? `獲得「${family.phonetic}」${badgeInfo.icon} ${badgeInfo.label}！`
      : `完成「${family.phonetic}」${gMeta.short}關卡！`;

    recordCompletedSession(stu);
    markMissionActivityCompleted(stu, 'reading', family.id, stageKey);
    const petReward = grantPetTaskReward(stu, badgeInfo.rewardType);
    const starsEarned = claimDailyReward(stu, `reading:${family.id}:${stageKey}`, rewardTarget, reasonText);

    syncCurrentStudentToCloud({
      activityType: 'reading',
      targetId: family.id,
      levelKey: stageKey,
      scoreSummary: `${family.phonetic}·${gMeta.short} ${firstTryScore}/${totalCount}${isNewFamilyBadge ? `（解鎖${badgeInfo.label}）` : ''}`,
      starsEarned
    });
    saveState();

    return { starsEarned, petReward, isNewFamilyBadge, allThreeDone: allDone, badgeInfo };
  }

  function finishReadingStageAndCelebrate(fam, firstTryScore, totalQ) {
    const stu = getCurrentStudent();
    const res = recordReadingStageCompletion(stu, fam, rdStage, firstTryScore, totalQ);
    const gMeta = RD_GAME_META[rdStage] || { short: rdStage };
    rdStageSummary = {
      stageKey: rdStage,
      firstTryScore,
      totalCount: totalQ,
      starsEarned: res.starsEarned,
      isNewFamilyBadge: res.isNewFamilyBadge,
      badgeInfo: res.badgeInfo
    };
    rdCorrectFirstTry = 0;
    rdQuestionIdx = 0;
    rdFlashRevealed = false;
    rdSortSelectedChar = null;
    rdSortedMap = {};
    prepareNextReadingQuestion(fam);
    updateHeaderUI();
    render();
    if (window.FungSFX) {
      window.FungSFX.celebrate();
      window.FungSFX.burstConfetti(document.querySelector('.star-pill'), 24);
    }
    openCelebrationModal({
      title: res.isNewFamilyBadge
        ? `恭喜解鎖 ${res.badgeInfo.icon} ${res.badgeInfo.label}！`
        : `「${fam.phonetic}」${gMeta.short}關卡完成！`,
      subtitle: res.isNewFamilyBadge
        ? `你已完成「${fam.phonetic}」家族全部挑戰！`
        : `繼續完成其餘關卡即可集齊「${fam.phonetic}」家族${res.badgeInfo.label}！`,
      starsEarned: res.starsEarned,
      badgeText: res.isNewFamilyBadge
        ? `${res.badgeInfo.icon} 「${fam.phonetic}」${res.badgeInfo.label}`
        : `魔法認讀 · ${fam.phonetic}（${gMeta.short}）`,
      keepStayLabel: res.allThreeDone ? '繼續重溫或返回館內' : '前往下一關',
      petReward: res.petReward,
      rewardImage: './assets/ara-ui/ui_badge_reward.webp'
    });
  }

  function renderReadingWordIllustrationHTML(item, opts = {}) {
    const compactCls = opts.compact ? 'is-compact' : '';
    const icon = escapeHtml((item && item.radicalIcon) ? item.radicalIcon : '✨');
    if (item && item.image) {
      return `
        <figure class="rd-word-art ${compactCls}">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.word || item.char)}" loading="lazy" decoding="async" onerror="const w=this.closest('.rd-word-art');if(w)w.classList.add('is-fallback');">
          <span class="rd-word-art-fallback" aria-hidden="true">${icon}</span>
        </figure>
      `;
    }
    return `
      <div class="rd-word-art is-fallback ${compactCls}">
        <span class="rd-word-art-fallback" aria-hidden="true">${icon}</span>
      </div>
    `;
  }

  function renderReadingBreakdownHTML(item, showCluster = false, fam = null) {
    const cluster = showCluster && fam && Array.isArray(fam.soundClusters)
      ? fam.soundClusters.find((c) => c.clusterId === item.clusterId)
      : null;
    return `
      <div class="rd-breakdown" aria-label="字形結構拆解">
        <span class="rd-part rd-part-radical">形旁：${escapeHtml(item.radical)}（${escapeHtml(item.radicalIcon)} ${escapeHtml(item.radicalMeaning)}）</span>
        <span class="rd-plus" aria-hidden="true">＋</span>
        <span class="rd-part rd-part-phonetic">聲旁：${escapeHtml(item.phonetic)}</span>
        <span class="rd-plus" aria-hidden="true">→</span>
        <strong class="rd-result-char">${escapeHtml(item.char)}</strong>
        ${cluster ? `<span class="portal-tag tag-sky">支線：${escapeHtml(cluster.label)}</span>` : ''}
      </div>
    `;
  }

  function renderStructureFusionHTML(item, solved) {
    const st = item.structure || 'other';
    const labelMap = {
      'left-right': '左右結構',
      'top-bottom': '上下結構',
      'surround': '包圍結構',
      'other': '疊合／特殊結構'
    };
    const radHTML = `
      <div class="rd-fusion-piece rd-part-radical">
        <span class="rd-fusion-icon" aria-hidden="true">${escapeHtml(item.radicalIcon)}</span>
        <span class="rd-fusion-tag">形旁意思</span>
        <strong>${escapeHtml(item.radicalMeaning)}</strong>
      </div>`;
    const phoHTML = `
      <div class="rd-fusion-piece rd-part-phonetic">
        <span class="rd-fusion-phonetic">${escapeHtml(item.phonetic)}</span>
        <span class="rd-fusion-tag">聲旁線索</span>
        <strong>「${escapeHtml(item.phonetic)}」家族</strong>
      </div>`;
    const resHTML = `
      <div class="rd-fusion-piece rd-fusion-result ${solved ? 'is-fused' : ''}">
        ${
          solved
            ? `<span class="rd-fused-char">${escapeHtml(item.char)}</span><strong>${escapeHtml(item.word)}</strong>`
            : `<span class="rd-fused-q">？</span><strong>合體字</strong>`
        }
      </div>`;

    return `
      <div class="rd-struct-badge-row">
        <span class="portal-tag tag-cream">漢字結構：${escapeHtml(labelMap[st] || '通用結構')}</span>
      </div>
      <div class="rd-fusion-eq is-struct-${escapeHtml(st)}" aria-label="部首合體提示">
        ${
          st === 'top-bottom'
            ? `<div class="rd-struct-stack">${phoHTML}<span class="rd-fusion-op" aria-hidden="true">＋</span>${radHTML}</div><span class="rd-fusion-op" aria-hidden="true">＝</span>${resHTML}`
            : st === 'surround'
            ? `<div class="rd-struct-surround">${radHTML}<div class="rd-struct-inner">${phoHTML}</div></div><span class="rd-fusion-op" aria-hidden="true">＝</span>${resHTML}`
            : `${radHTML}<span class="rd-fusion-op" aria-hidden="true">＋</span>${phoHTML}<span class="rd-fusion-op" aria-hidden="true">＝</span>${resHTML}`
        }
      </div>
    `;
  }

  function renderFamilyCardHTML(fam, stu) {
    const ready = isFamilyReady(fam);
    const m = getFamilyMastery(stu, fam);
    const effGames = getEffectiveReadingGames(fam);
    const isTrackB = fam.track === 'SEMANTIC_ONLY';
    const stageChipsHTML = effGames.map((gk) => {
      const done = m.stages.includes(gk);
      const meta = RD_GAME_META[gk] || { short: gk };
      return `<span class="rd-mini-stage ${done ? 'is-done' : ''}">${done ? '✓ ' : ''}${escapeHtml(meta.short)}</span>`;
    }).join('');
    const charPreviewHTML = ready
      ? fam.items.map((it) => `<span class="rd-char-chip" title="${escapeHtml(it.word)}">${escapeHtml(it.char)}</span>`).join('')
      : `<span class="rd-coming-note">⏳ 題庫準備中 · 不會顯示假例句</span>`;

    return `
      <article class="rd-family-card ${isTrackB ? 'is-detective-card' : ''} ${m.badgeUnlocked ? 'is-mastered' : ''} ${!ready ? 'is-coming-soon' : ''}">
        <div class="rd-fam-top">
          <span class="rd-phonetic-badge ${isTrackB ? 'is-detective' : ''}" aria-label="${isTrackB ? '形旁義族' : '聲旁'} ${escapeHtml(fam.phonetic)}">${escapeHtml(fam.phonetic)}</span>
          <div class="rd-fam-badges">
            <span class="portal-tag ${isTrackB ? 'tag-sun' : 'tag-sky'}">${escapeHtml(getAraTypeChip(fam.araType))}</span>
            <span class="portal-tag ${fam.level === '初小' ? 'tag-mint' : 'tag-cream'}">${escapeHtml(fam.level)}</span>
            ${m.badgeUnlocked ? `<span class="portal-tag ${m.badgeInfo.cls}">${m.badgeInfo.icon} ${escapeHtml(m.badgeInfo.label)}</span>` : ''}
          </div>
        </div>
        <h3 class="rd-fam-title">${isTrackB ? `「${escapeHtml(fam.phonetic)}」防伏義族` : `「${escapeHtml(fam.phonetic)}」聲旁家族`}</h3>
        <p class="rd-fam-desc">${escapeHtml(fam.description)}</p>
        ${isTrackB && fam.trapWarning ? `<div class="rd-card-trap-line">${escapeHtml(fam.trapWarning)}</div>` : ''}
        <div class="rd-char-preview">${charPreviewHTML}</div>
        ${ready ? `<div class="rd-fam-stages">${stageChipsHTML}</div>` : ''}
        ${
          ready
            ? `<button type="button" class="btn ${m.badgeUnlocked ? 'btn-soft' : isTrackB ? 'btn-primary' : 'btn-sun'} btn-sm rd-fam-btn" data-rd-open-family="${escapeHtml(fam.id)}">
                ${m.badgeUnlocked ? `${ico('check-circle')} 再次重溫` : `${ico('play')} 開始挑戰（${effGames.length} 關）`}
              </button>`
            : `<button type="button" class="btn btn-outline btn-sm rd-fam-btn" disabled>即將解鎖／準備中</button>`
        }
      </article>
    `;
  }

  function renderReadingTraining() {
    ensureReadingBankLoaded();
    const stu = getCurrentStudent();
    const bank = getReadingBank();
    const dualCls = rdDualColor ? 'is-dual-color' : '';

    if (bank.length === 0) {
      return `
        <section class="card rd-shell ${dualCls}">
          <div class="section-head">
            <div>
              <h1 class="section-title">${ico('library')} 魔法認讀訓練（雙軌制・ARA 五層級）</h1>
              <p class="section-sub">聲旁解碼館與形旁義族館</p>
            </div>
            <button type="button" class="btn btn-soft btn-sm" data-nav="tasks">${ico('arrow-left')} 返回任務中心</button>
          </div>
          <div class="privacy-callout">
            ${rdBankError ? escapeHtml(rdBankError) : '正在載入 27 組雙軌認讀字庫，請稍候…'}
          </div>
        </section>
      `;
    }

    const activeFamily = getActiveReadingFamily();
    const trackACount = bank.filter((f) => f.track === 'ARA').length;
    const trackBCount = bank.filter((f) => f.track === 'SEMANTIC_ONLY').length;
    const readyCount = bank.filter(isFamilyReady).length;
    const totalChars = bank.reduce((acc, f) => acc + (Array.isArray(f.items) ? f.items.length : 0), 0);
    const badgeCounts = countReadingBadgesByTier(stu, bank);
    const ttsHint = getTtsSupportHint();

    // ---------- SUB-VIEW A: DUAL-TRACK LOBBY ----------
    if (!activeFamily) {
      const parentTipText = rdActiveTrack === 'SEMANTIC_ONLY'
        ? '呢組係廣東話「紅燈防伏家族」，讀音分散，千祈唔好用聲旁亂估，直接用部首記住成個詞語嘅意思！'
        : '先睇聲旁估讀音、再睇形旁分意思；遇到 L2/L4 先認清邊幾個係同音兄弟！';

      let trackBodyHTML = '';
      if (rdActiveTrack === 'ARA') {
        trackBodyHTML = RD_TIER_META.map((tm) => {
          const tierFams = bank.filter((f) => f.track === 'ARA' && Number(f.araTier) === tm.tier);
          if (tierFams.length === 0) return '';
          const tierReady = tierFams.filter(isFamilyReady).length;
          return `
            <section class="rd-tier-section" aria-label="${escapeHtml(tm.title)}">
              <div class="rd-tier-head">
                <div>
                  <div class="rd-tier-title-row">
                    <h2 class="rd-tier-title">${escapeHtml(tm.title)}</h2>
                    <span class="portal-tag tag-sky">${escapeHtml(tm.badge)}</span>
                    <span class="portal-tag tag-cream">已就緒 ${tierReady}/${tierFams.length} 組</span>
                  </div>
                  <p class="rd-tier-desc">${escapeHtml(tm.desc)}</p>
                </div>
              </div>
              <div class="rd-family-grid">
                ${tierFams.map((fam) => renderFamilyCardHTML(fam, stu)).join('')}
              </div>
            </section>
          `;
        }).join('');
      } else {
        const trackBFams = bank.filter((f) => f.track === 'SEMANTIC_ONLY');
        const bReady = trackBFams.filter(isFamilyReady).length;
        trackBodyHTML = `
          <section class="rd-tier-section rd-track-b-panel" aria-label="軌道 B 形旁義族館">
            <div class="rd-detective-banner">
              <div class="rd-detective-cover">
                <img src="./assets/ara-ui/ui_detective_explore.webp" alt="形旁義族偵探小隊" loading="lazy" decoding="async" onerror="const c=this.closest('.rd-detective-cover');if(c)c.classList.add('is-fallback');">
                <span class="rd-cover-fallback" aria-hidden="true">🕵️</span>
              </div>
              <div>
                <strong>防伏偵探守則：純睇部首估意思，唔靠聲旁估音！</strong>
                <p style="margin:4px 0 0;font-size:0.9rem;">此區強制隱藏所有靠聲旁猜讀音的關卡（共 ${trackBFams.length} 組，已就緒 ${bReady} 組），專攻整詞形義配對。</p>
              </div>
            </div>
            <div class="rd-family-grid">
              ${trackBFams.map((fam) => renderFamilyCardHTML(fam, stu)).join('')}
            </div>
          </section>
        `;
      }

      return `
        <section class="card rd-shell ${dualCls} ${rdActiveTrack === 'SEMANTIC_ONLY' ? 'is-track-b' : 'is-track-a'}">
          <div class="section-head">
            <div>
              <h1 class="section-title">${ico('library')} 魔法認讀訓練 · 雙軌制五層級</h1>
              <p class="section-sub">共 ${bank.length} 組家族（軌道 A ${trackACount} 組 ＋ 軌道 B ${trackBCount} 組），目前 ${readyCount} 組／${totalChars} 字已就緒可練習。</p>
            </div>
            <button type="button" class="btn btn-soft btn-sm" data-nav="tasks">${ico('arrow-left')} 返回任務中心</button>
          </div>

          <!-- 魔法字書與三色獎勵印章總覽 -->
          <div class="rd-wordbook-banner" aria-label="魔法字書與三色認讀徽章進度">
            <div class="rd-wordbook-cover">
              <img src="./assets/ara-ui/ui_magic_wordbook.webp" alt="魔法字書與獎章收集冊" loading="lazy" decoding="async" onerror="const c=this.closest('.rd-wordbook-cover');if(c)c.classList.add('is-fallback');">
              <span class="rd-cover-fallback" aria-hidden="true">📚</span>
            </div>
            <div class="rd-wordbook-copy">
              <strong>我的魔法認讀字書 · 三色獎勵印章</strong>
              <div class="rd-stats-bar">
                <span class="portal-tag rd-badge-decode">🟢 解碼達人章 ${badgeCounts.decode}</span>
                <span class="portal-tag rd-badge-radar">🟡 聽音雷達章 ${badgeCounts.radar}</span>
                <span class="portal-tag rd-badge-detective">🛡️ 防伏偵探盾 ${badgeCounts.detective}</span>
              </div>
            </div>
          </div>

          <!-- 雙館分區切換 -->
          <div class="rd-track-tabs" role="tablist" aria-label="選擇認讀學習軌道">
            <button type="button" class="rd-track-tab is-track-a ${rdActiveTrack === 'ARA' ? 'is-active' : ''}" data-rd-track="ARA">
              <span class="rd-track-tab-title">軌道 A｜聲旁解碼館（L1–L4）</span>
              <small>${trackACount} 組 · 規律→雙音軌</small>
            </button>
            <button type="button" class="rd-track-tab is-track-b ${rdActiveTrack === 'SEMANTIC_ONLY' ? 'is-active' : ''}" data-rd-track="SEMANTIC_ONLY">
              <span class="rd-track-tab-title">軌道 B｜形旁義族館（防伏偵探）</span>
              <small>${trackBCount} 組 · 純睇部首估意思</small>
            </button>
          </div>

          <!-- 動態雙軌家長 10 秒陪練貼士（可摺疊） -->
          <details class="rd-parent-tip" open>
            <summary>💡 家長 10 秒陪練貼士（${rdActiveTrack === 'SEMANTIC_ONLY' ? '軌道 B 防伏義族' : '軌道 A 聲旁解碼'}）</summary>
            <p>${escapeHtml(parentTipText)}</p>
          </details>

          <div class="rd-toolbar">
            <div class="rd-legend" aria-label="雙色標示說明" style="margin-bottom:0;">
              <span class="rd-part rd-part-radical">暖橙色：形旁／意思線索</span>
              <span class="rd-part rd-part-phonetic">薄荷綠：聲旁／讀音線索</span>
            </div>
            <div class="rd-toggle-group">
              <button type="button" class="btn btn-sm ${rdDualColor ? 'btn-primary' : 'btn-outline'}" id="btn-rd-toggle-dual" aria-pressed="${rdDualColor}">
                <span class="rd-dot-radical"></span><span class="rd-dot-phonetic"></span>
                雙色標示：${rdDualColor ? '開' : '關'}
              </button>
              <button type="button" class="btn btn-sm ${rdShowJyutping ? 'btn-primary' : 'btn-outline'}" id="btn-rd-toggle-jp" aria-pressed="${rdShowJyutping}">
                粵拼提示：${rdShowJyutping ? '開' : '關'}
              </button>
            </div>
          </div>

          ${trackBodyHTML}
        </section>
      `;
    }

    // ---------- SUB-VIEW B: DYNAMIC GAME ARENA (enabledGames-driven) ----------
    if (!isFamilyReady(activeFamily)) {
      rdActiveFamilyId = null;
      return renderReadingTraining();
    }
    const isTrackB = activeFamily.track === 'SEMANTIC_ONLY';
    const effGames = getEffectiveReadingGames(activeFamily);
    if (!effGames.includes(rdStage)) rdStage = effGames[0];
    const mastery = getFamilyMastery(stu, activeFamily);
    const items = activeFamily.items;
    const item = getCurrentReadingItem(activeFamily);
    const totalQ = items.length;
    const progressPct = Math.round(((rdQuestionIdx + (rdSolved ? 1 : 0)) / Math.max(1, totalQ)) * 100);
    const fullSentence = String(item.sentence || '').replace(/___/g, item.char);

    const stageTabsHTML = effGames.map((gk, idx) => {
      const gm = RD_GAME_META[gk] || { label: gk, icon: 'sparkles' };
      const isDone = mastery.stages.includes(gk);
      const isActive = rdStage === gk;
      return `
        <button type="button" class="rd-stage-tab ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}" data-rd-stage="${escapeHtml(gk)}">
          <span>${ico(isDone ? 'check-circle' : gm.icon)}</span>
          <span>${idx + 1}. ${escapeHtml(gm.label)}</span>
        </button>
      `;
    }).join('');

    let arenaHTML = '';
    const showGenericOptions = rdStage === 'op_listen' || rdStage === 'os_combine' || rdStage === 'ps_fill' || rdStage === 'whole_word_context';

    // 1. op_flash — L1 一秒聲旁快閃預測
    if (rdStage === 'op_flash') {
      if (activeFamily.baseSound && !rdBaseSoundAck) {
        const bs = activeFamily.baseSound;
        arenaHTML = `
          <div class="rd-prompt-box rd-base-sound-card">
            <div class="rd-prompt-eyebrow">🔑 基準音卡片</div>
            <h2 class="rd-base-title">本關用「${escapeHtml(bs.cueWord)}」做大佬！</h2>
            <div class="rd-base-jp">基準讀音：<code>${escapeHtml(bs.jyutping)}</code></div>
            <div class="action-row" style="justify-content:center;margin:14px 0;">
              <button type="button" class="btn btn-soft" data-speak-text="${escapeHtml(bs.cueWord)}" data-speak-rate="0.86">${ico('volume')} 播放基準音「${escapeHtml(bs.cueWord)}」</button>
            </div>
            ${ttsHint ? `<p class="rd-tts-fallback">${escapeHtml(ttsHint)}</p>` : ''}
            <button type="button" class="btn btn-sun btn-lg" id="btn-rd-base-ready">準備好！開始快閃預測 ${ico('arrow-right')}</button>
          </div>
        `;
      } else {
        const cueLabel = activeFamily.baseSound
          ? `${activeFamily.baseSound.cueWord}（${activeFamily.baseSound.jyutping}）`
          : activeFamily.phonetic;
        arenaHTML = `
          <div class="rd-prompt-box rd-prompt-flash">
            <div class="rd-prompt-eyebrow">${ico('sparkles')} 一秒聲旁快閃預測</div>
            <div class="rd-flash-top-bar">
              <span class="rd-part rd-part-phonetic">聲旁基準：${escapeHtml(cueLabel)}</span>
              <button type="button" class="btn btn-outline btn-sm" id="btn-rd-flash-timer" aria-pressed="${rdFlashNoTimer}">
                ${rdFlashNoTimer ? '零計時壓力：開' : '自由步調：關'}
              </button>
            </div>
            <p class="rd-prompt-inst">先看目標字並嘗試大聲猜讀，準備好按「揭曉讀音」自我核對！</p>
            <div class="rd-flash-card">
              <span class="rd-flash-char">${escapeHtml(item.char)}</span>
              ${rdFlashRevealed ? `<span class="rd-flash-word">${escapeHtml(item.word)}</span>` : `<span class="rd-flash-q">你覺得這個字讀甚麼？</span>`}
            </div>
            ${
              rdShowJyutping && rdFlashRevealed
                ? `<div class="rd-jp-hint">粵拼：<code>${escapeHtml(item.jyutping)}</code></div>`
                : ''
            }
            <div class="action-row" style="justify-content:center;margin-top:14px;">
              ${
                !rdFlashRevealed
                  ? `<button type="button" class="btn btn-sun btn-lg" id="btn-rd-flash-reveal">${ico('volume')} 揭曉讀音</button>`
                  : `<button type="button" class="btn btn-soft" data-speak-text="${escapeHtml(item.word)}" data-speak-rate="0.88">${ico('volume')} 再聽一次</button>
                     <button type="button" class="btn btn-sun" id="btn-rd-flash-next">${rdQuestionIdx + 1 < totalQ ? `下一個字 ${ico('arrow-right')}` : `完成快閃關卡 ${ico('sparkles')}`}</button>`
              }
            </div>
            ${ttsHint ? `<p class="rd-tts-fallback">${escapeHtml(ttsHint)}</p>` : ''}
            ${rdFlashRevealed ? `${renderReadingWordIllustrationHTML(item)}${renderReadingBreakdownHTML(item)}` : ''}
          </div>
        `;
      }
    }
    // 2. irc_reveal — L2 大佬 vs 秘密拍檔雙音卡
    else if (rdStage === 'irc_reveal') {
      const bs = activeFamily.baseSound || { jyutping: '', cueWord: activeFamily.phonetic };
      const brotherCluster = (activeFamily.soundClusters || []).find((c) => c.role === 'IRC') || (activeFamily.soundClusters || [])[0];
      const brotherWords = items.filter((it) => it.araRole === 'IRC' || !brotherCluster || it.clusterId === brotherCluster.clusterId);
      const brotherPreview = brotherWords.length > 0 ? brotherWords : items;
      arenaHTML = `
        <div class="rd-prompt-box rd-prompt-irc">
          <div class="rd-prompt-eyebrow">${ico('crown')} L2 大佬 vs 秘密拍檔雙音卡</div>
          <p class="rd-prompt-inst">先記住「大佬」與「兄弟」各有哪一組讀音，再開始後面的合體與填空！</p>
          <div class="rd-irc-grid">
            <div class="rd-irc-card is-boss">
              <span class="rd-irc-badge">👑 大佬字（基準音）</span>
              <div class="rd-irc-big">${escapeHtml(activeFamily.phonetic)}</div>
              <div class="rd-irc-sub">${escapeHtml(bs.cueWord)} · <code>${escapeHtml(bs.jyutping)}</code></div>
              <button type="button" class="btn btn-soft btn-sm" data-speak-text="${escapeHtml(bs.cueWord)}" data-speak-rate="0.86">${ico('volume')} 播放大佬音</button>
            </div>
            <div class="rd-irc-card is-brother ${rdIrcStep >= 1 ? 'is-highlight' : ''}">
              <span class="rd-irc-badge">🤝 秘密拍檔兄弟群</span>
              <div class="rd-irc-chars">
                ${brotherPreview.map((it) => `<span class="rd-irc-char-pill">${escapeHtml(it.char)}</span>`).join('')}
              </div>
              <div class="rd-irc-sub">${escapeHtml(brotherCluster ? brotherCluster.label : '共同兄弟音')}</div>
              <button type="button" class="btn btn-sun btn-sm" data-speak-text="${escapeHtml(brotherPreview.map((x) => x.word).join('、'))}" data-speak-rate="0.85">${ico('volume')} 播放兄弟音</button>
            </div>
          </div>
          ${ttsHint ? `<p class="rd-tts-fallback">${escapeHtml(ttsHint)}</p>` : ''}
          <div class="action-row" style="justify-content:center;margin-top:16px;">
            ${
              rdIrcStep === 0
                ? `<button type="button" class="btn btn-primary btn-lg" id="btn-rd-irc-step">下一步：看看兄弟讀音 ${ico('arrow-right')}</button>`
                : `<button type="button" class="btn btn-sun btn-lg" id="btn-rd-irc-done">${ico('check-circle')} 我明白了！解鎖下一關</button>`
            }
          </div>
        </div>
      `;
    }
    // 3. sound_sort — L3 聽音分類入籃（點擊＋拖放雙支援）
    else if (rdStage === 'sound_sort') {
      const coreCluster = (activeFamily.soundClusters || [])[0] || { clusterId: 'core', label: '同音好朋友' };
      const allSorted = items.every((it) => Boolean(rdSortedMap[it.char]));
      const remainingItems = items.filter((it) => !rdSortedMap[it.char]);
      const coreItems = items.filter((it) => rdSortedMap[it.char] === 'core');
      const eggItems = items.filter((it) => rdSortedMap[it.char] === 'egg');

      arenaHTML = `
        <div class="rd-prompt-box rd-prompt-sort">
          <div class="rd-prompt-eyebrow">${ico('target')} L3 音調／送氣雷達 · 分類入籃</div>
          <p class="rd-prompt-inst">先點選字卡（或按喇叭聽音），再點選下方對應籃子歸類！亦支援拖放操作。</p>

          <div class="rd-sort-pool" aria-label="待分類字卡">
            ${
              remainingItems.length > 0
                ? remainingItems.map((it) => `
                  <div class="rd-sort-card ${rdSortSelectedChar === it.char ? 'is-selected' : ''}" draggable="true" data-rd-sort-card="${escapeHtml(it.char)}">
                    <button type="button" class="rd-sort-char-btn" data-rd-sort-select="${escapeHtml(it.char)}">
                      <span class="rd-sort-char">${escapeHtml(it.char)}</span>
                      <small>${escapeHtml(it.word)}</small>
                    </button>
                    <button type="button" class="rd-mini-speak-btn" data-speak-text="${escapeHtml(it.word)}" data-speak-rate="0.86" aria-label="朗讀 ${escapeHtml(it.word)}">${ico('volume')}</button>
                  </div>
                `).join('')
                : `<div class="rd-sort-all-done">🎉 全部字卡已成功歸類！</div>`
            }
          </div>

          <div class="rd-sort-baskets">
            <button type="button" class="rd-basket is-core ${rdSortWrongKey === 'core' ? 'is-wrong' : ''}" data-rd-sort-bucket="core" data-rd-drop-bucket="core">
              <strong>🟢 同音好朋友籃</strong>
              <small>${escapeHtml(coreCluster.label)}</small>
              <div class="rd-basket-items">${coreItems.map((it) => `<span class="rd-sorted-chip">${escapeHtml(it.char)}</span>`).join('')}</div>
            </button>
            <button type="button" class="rd-basket is-egg ${rdSortWrongKey === 'egg' ? 'is-wrong' : ''}" data-rd-sort-bucket="egg" data-rd-drop-bucket="egg">
              <strong>🟡 變音小彩蛋籃</strong>
              <small>微調／送氣對比／例外音</small>
              <div class="rd-basket-items">${eggItems.map((it) => `<span class="rd-sorted-chip">${escapeHtml(it.char)}</span>`).join('')}</div>
            </button>
          </div>

          ${allSorted ? `<div style="margin-top:16px;"><button type="button" class="btn btn-sun btn-lg" id="btn-rd-sort-done">完成聽音分類領獎 ${ico('sparkles')}</button></div>` : ''}
        </div>
      `;
    }
    // 4. track_splitter — L4 港鐵支線音軌分流器（點擊＋拖放雙支援）
    else if (rdStage === 'track_splitter') {
      const clusters = Array.isArray(activeFamily.soundClusters) && activeFamily.soundClusters.length > 0
        ? activeFamily.soundClusters
        : [{ clusterId: 'default', label: '主音軌' }];
      const allSorted = items.every((it) => Boolean(rdSortedMap[it.char]));
      const remainingItems = items.filter((it) => !rdSortedMap[it.char]);
      const lineColors = ['is-line-blue', 'is-line-amber', 'is-line-mint'];

      arenaHTML = `
        <div class="rd-prompt-box rd-prompt-splitter">
          <div class="rd-prompt-eyebrow">${ico('train')} L4 聲旁分叉路 · 港鐵支線音軌分流</div>
          <p class="rd-prompt-inst">聆聽每張漢字車票的讀音，點擊選取（或拖放）分派至正確的港鐵音軌支線！</p>

          <div class="rd-sort-pool" aria-label="待分流漢字車票">
            ${
              remainingItems.length > 0
                ? remainingItems.map((it) => `
                  <div class="rd-sort-card is-ticket ${rdSortSelectedChar === it.char ? 'is-selected' : ''}" draggable="true" data-rd-sort-card="${escapeHtml(it.char)}">
                    <button type="button" class="rd-sort-char-btn" data-rd-sort-select="${escapeHtml(it.char)}">
                      <span class="rd-ticket-tag">車票</span>
                      <span class="rd-sort-char">${escapeHtml(it.char)}</span>
                      <small>${escapeHtml(it.word)}</small>
                    </button>
                    <button type="button" class="rd-mini-speak-btn" data-speak-text="${escapeHtml(it.word)}" data-speak-rate="0.86" aria-label="朗讀 ${escapeHtml(it.word)}">${ico('volume')}</button>
                  </div>
                `).join('')
                : `<div class="rd-sort-all-done">🚇 所有漢字車票已順利駛入正確支線！</div>`
            }
          </div>

          <div class="rd-branch-lines">
            ${clusters.map((cl, idx) => {
              const placed = items.filter((it) => rdSortedMap[it.char] === cl.clusterId);
              return `
                <button type="button" class="rd-branch-btn ${lineColors[idx % lineColors.length]} ${rdSortWrongKey === cl.clusterId ? 'is-wrong' : ''}" data-rd-branch-bucket="${escapeHtml(cl.clusterId)}" data-rd-drop-bucket="${escapeHtml(cl.clusterId)}">
                  <span class="rd-branch-rail"></span>
                  <strong>${ico('train')} ${escapeHtml(cl.label)}</strong>
                  <div class="rd-basket-items">${placed.map((it) => `<span class="rd-sorted-chip">${escapeHtml(it.char)}</span>`).join('')}</div>
                </button>
              `;
            }).join('')}
          </div>

          ${allSorted ? `<div style="margin-top:16px;"><button type="button" class="btn btn-sun btn-lg" id="btn-rd-sort-done">完成支線分流領獎 ${ico('sparkles')}</button></div>` : ''}
        </div>
      `;
    }
    // 5. op_listen — Track A only (hard-blocked on Track B)
    else if (rdStage === 'op_listen') {
      arenaHTML = `
        <div class="rd-prompt-box rd-prompt-sound">
          <div class="rd-prompt-eyebrow">${ico('volume')} 形音 · 聽音捉字</div>
          <p class="rd-prompt-inst">先按喇叭聆聽詞語，再選出正確的漢字。</p>
          <div class="action-row" style="justify-content:center;">
            <button type="button" class="btn btn-sun btn-lg rd-listen-btn" data-speak-text="${escapeHtml(item.word)}" data-speak-rate="0.88">${ico('volume')} 聆聽詞語</button>
            <button type="button" class="btn btn-soft" data-speak-text="${escapeHtml(item.word)}" data-speak-rate="0.82">${ico('refresh')} 再聽一次</button>
          </div>
          ${ttsHint ? `<p class="rd-tts-fallback">${escapeHtml(ttsHint)}</p>` : ''}
          ${rdShowJyutping ? `<div class="rd-jp-hint">粵拼提示：<code>${escapeHtml(item.jyutping)}</code></div>` : ''}
          ${
            rdSolved
              ? `<div class="rd-solved-reveal"><div class="rd-reveal-word">${escapeHtml(item.word)}</div>${renderReadingWordIllustrationHTML(item)}${renderReadingBreakdownHTML(item, Number(activeFamily.araTier) >= 4, activeFamily)}</div>`
              : `<div class="rd-cue-subtle">小提示：留意「${escapeHtml(item.phonetic)}」家族中哪一個字的形旁配對這個詞語！</div>`
          }
        </div>
      `;
    }
    // 6. os_combine — Structure-aware 部首合體
    else if (rdStage === 'os_combine') {
      arenaHTML = `
        <div class="rd-prompt-box rd-prompt-meaning">
          <div class="rd-prompt-eyebrow">${ico('puzzle')} 形義 · 部首合體</div>
          <p class="rd-prompt-inst">結合形旁意思與聲旁，選出正確的合體漢字！</p>
          ${renderStructureFusionHTML(item, rdSolved)}
          ${rdShowJyutping ? `<div class="rd-jp-hint">粵拼提示：<code>${escapeHtml(item.jyutping)}</code></div>` : ''}
          ${rdSolved ? `${renderReadingWordIllustrationHTML(item, { compact: true })}${renderReadingBreakdownHTML(item, Number(activeFamily.araTier) >= 4, activeFamily)}` : ''}
        </div>
      `;
    }
    // 7. ps_fill / whole_word_context — 語境句子填空
    else if (rdStage === 'ps_fill' || rdStage === 'whole_word_context') {
      const sentenceHtml = escapeHtml(item.sentence || '').replace(
        /___/g,
        rdSolved
          ? `<span class="rd-blank-slot is-filled">${escapeHtml(item.char)}</span>`
          : `<span class="rd-blank-slot" aria-label="空格">＿</span>`
      );
      arenaHTML = `
        <div class="rd-prompt-box rd-prompt-sentence">
          <div class="rd-prompt-eyebrow">${ico('book')} ${rdStage === 'whole_word_context' ? '整詞情境填空（純形義直連）' : '音義 · 句子填空'}</div>
          <p class="rd-prompt-inst">${rdStage === 'whole_word_context' ? '根據句子意思選出最適合的漢字，不靠聲旁猜音！' : '聆聽並閱讀句子，為空格揀選最適合的漢字。'}</p>
          <div class="rd-sentence-card">${sentenceHtml}</div>
          <div class="rd-sentence-actions">
            <button type="button" class="btn btn-sun btn-sm" data-speak-text="${escapeHtml(fullSentence)}" data-speak-rate="0.9">${ico('volume')} ${rdSolved ? '再聽一次' : '朗讀句子'}</button>
            ${rdShowJyutping && rdSolved ? `<span class="rd-jp-hint">粵拼提示：<code>${escapeHtml(item.jyutping)}</code></span>` : ''}
          </div>
          ${ttsHint ? `<p class="rd-tts-fallback">${escapeHtml(ttsHint)}</p>` : ''}
          ${
            rdSolved
              ? `<div class="rd-solved-reveal"><div class="rd-reveal-word">${escapeHtml(item.word)}</div>${renderReadingWordIllustrationHTML(item, { compact: true })}${renderReadingBreakdownHTML(item, Number(activeFamily.araTier) >= 4, activeFamily)}</div>`
              : ''
          }
        </div>
      `;
    }
    // 8. Track B: trap_alert — 防伏紅燈警報
    else if (rdStage === 'trap_alert') {
      arenaHTML = `
        <div class="rd-prompt-box rd-trap-alert-box">
          <div class="rd-trap-light" aria-hidden="true">🛑</div>
          <h2 class="rd-trap-title">紅燈防伏警報！</h2>
          <p class="rd-trap-warning">${escapeHtml(activeFamily.trapWarning || `『${activeFamily.phonetic}』家族讀音分散，切勿靠聲旁猜音！`)}</p>
          <button type="button" class="btn btn-danger btn-lg" id="btn-rd-trap-ack">收到！我唔亂估音 ${ico('arrow-right')}</button>
        </div>
      `;
    }
    // 9. Track B: radical_match — 純形義部首偵探推義（答對後才播詞音）
    else if (rdStage === 'radical_match') {
      if (!Array.isArray(rdRadicalOptions) || rdRadicalOptions.length === 0) {
        rdRadicalOptions = buildReadingRadicalOptions(activeFamily, item);
      }
      arenaHTML = `
        <div class="rd-prompt-box rd-radical-detective-box">
          <div class="rd-prompt-eyebrow">${ico('search')} 部首偵探推義配對（不靠聲旁估音）</div>
          <p class="rd-prompt-inst">只看意思線索，選出正確的形旁部首，合成目標字！</p>
          <div class="rd-detective-clue">
            <span class="rd-fusion-icon" aria-hidden="true">${escapeHtml(item.radicalIcon)}</span>
            <strong>${escapeHtml(item.radicalMeaning)}</strong>
          </div>
          <div class="rd-detective-synth">
            <span class="rd-part rd-part-radical">${rdSolved ? escapeHtml(item.radical) : '？'}</span>
            <span class="rd-plus">＋</span>
            <span class="rd-part rd-part-phonetic">${escapeHtml(activeFamily.phonetic)}</span>
            <span class="rd-plus">＝</span>
            <span class="rd-result-char">${rdSolved ? `${escapeHtml(item.char)}` : '？'}</span>
          </div>
          <div class="rd-radical-grid" role="group" aria-label="選擇正確部首">
            ${rdRadicalOptions.map((opt) => {
              const isOk = rdSolved && opt.radical === item.radical;
              const isBad = !rdSolved && rdRadicalWrong === opt.radical;
              const isMultiRad = String(opt.radical || '').length > 1;
              return `
                <button type="button" class="rd-option-btn rd-radical-btn ${isMultiRad ? 'is-multi' : ''} ${isOk ? 'is-correct' : isBad ? 'is-wrong' : ''}" data-rd-pick-radical="${escapeHtml(opt.radical)}" ${rdSolved ? 'disabled' : ''}>
                  <span class="rd-option-char">${escapeHtml(opt.radical)}</span>
                </button>
              `;
            }).join('')}
          </div>
          ${
            rdSolved
              ? `${renderReadingWordIllustrationHTML(item, { compact: true })}
                <div class="rd-feedback is-ok" role="status">
                  <div>
                    <strong>${ico('check-circle')} 推理成功！合成「${escapeHtml(item.char)}」（${escapeHtml(item.word)}）</strong>
                    <div class="rd-feedback-sub">${escapeHtml(item.radicalIcon)} ${escapeHtml(item.radicalMeaning)}</div>
                  </div>
                  <div class="action-row">
                    <button type="button" class="btn btn-soft btn-sm" data-speak-text="${escapeHtml(item.word)}" data-speak-rate="0.88">${ico('volume')} 再聽一次</button>
                    <button type="button" class="btn btn-sun" id="btn-rd-next">${rdQuestionIdx + 1 < totalQ ? `下一題 ${ico('arrow-right')}` : `完成本關 ${ico('sparkles')}`}</button>
                  </div>
                </div>`
              : rdRadicalWrong
              ? `<div class="rd-feedback is-retry" role="status"><span>${ico('sparkles')} 再看看意思線索「${escapeHtml(item.radicalMeaning)}」，試試另一個部首吧！</span></div>`
              : ''
          }
        </div>
      `;
    }

    const optionsHTML = showGenericOptions
      ? `<div class="rd-options-grid" role="group" aria-label="選擇正確漢字">
          ${rdOptions.map((ch) => {
            const isCorrectPicked = rdSolved && ch === item.char;
            const isWrongPicked = !rdSolved && rdWrongChar === ch;
            return `
              <button type="button" class="rd-option-btn ${isCorrectPicked ? 'is-correct' : isWrongPicked ? 'is-wrong' : ''}" data-rd-pick="${escapeHtml(ch)}" ${rdSolved ? 'disabled' : ''}>
                <span class="rd-option-char">${escapeHtml(ch)}</span>
              </button>`;
          }).join('')}
        </div>`
      : '';

    let feedbackHTML = '';
    if (showGenericOptions && rdSolved) {
      feedbackHTML = `
        <div class="rd-feedback is-ok" role="status">
          <div>
            <strong>${ico('check-circle')} 答對了！是「${escapeHtml(item.char)}」（${escapeHtml(item.word)}）</strong>
            <div class="rd-feedback-sub">${escapeHtml(item.radicalIcon)} 形旁「${escapeHtml(item.radical)}」${escapeHtml(item.radicalMeaning)} · 部件「${escapeHtml(item.phonetic)}」</div>
          </div>
          <button type="button" class="btn btn-sun" id="btn-rd-next">
            ${rdQuestionIdx + 1 < totalQ ? `下一題 ${ico('arrow-right')}` : `完成本關領獎 ${ico('sparkles')}`}
          </button>
        </div>
      `;
    } else if (showGenericOptions && rdWrongChar) {
      const wrongMeta = items.find((it) => it.char === rdWrongChar);
      const hintLine = wrongMeta
        ? `你剛才選的「${wrongMeta.char}」形旁是「${wrongMeta.radical}」（${wrongMeta.radicalMeaning}），再試一次吧！`
        : '差一點點，再看看提示試一次吧！';
      feedbackHTML = `<div class="rd-feedback is-retry" role="status"><span>${ico('sparkles')} ${escapeHtml(hintLine)}</span></div>`;
    }

    let summaryHTML = '';
    if (rdStageSummary) {
      const nextStageKey = effGames.find((gk) => !mastery.stages.includes(gk)) || null;
      const nextGm = nextStageKey ? (RD_GAME_META[nextStageKey] || { short: nextStageKey }) : null;
      summaryHTML = `
        <div class="rd-stage-done-banner">
          <div>
            <strong>${rdStageSummary.isNewFamilyBadge ? `${rdStageSummary.badgeInfo.icon} 恭喜解鎖「${escapeHtml(rdStageSummary.badgeInfo.label)}」！` : '🎉 本關練習完成！'}</strong>
            <p style="margin:4px 0 0;font-size:0.9rem;">已獲得 +${rdStageSummary.starsEarned} ⭐ 並更新本週進度與寵物獎勵！</p>
          </div>
          <div class="action-row">
            ${
              nextStageKey
                ? `<button type="button" class="btn btn-sun btn-sm" data-rd-stage="${escapeHtml(nextStageKey)}">前往「${escapeHtml(nextGm.short)}」關卡 ${ico('arrow-right')}</button>`
                : `<button type="button" class="btn btn-sun btn-sm" id="btn-rd-back-done">${ico('medal')} 返回認讀館</button>`
            }
          </div>
        </div>
      `;
    }

    const showProgressRow = rdStage === 'op_flash' && (!activeFamily.baseSound || rdBaseSoundAck) || showGenericOptions || rdStage === 'radical_match';

    return `
      <section class="card rd-shell ${dualCls} ${isTrackB ? 'is-track-b' : 'is-track-a'}">
        <div class="section-head">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
              <button type="button" class="btn btn-soft btn-sm" id="btn-rd-back">${ico('arrow-left')} 返回${isTrackB ? '義族館' : '解碼館'}</button>
              <span class="portal-tag ${isTrackB ? 'tag-sun' : 'tag-sky'}">${isTrackB ? '軌道 B · 防伏義族' : `軌道 A · L${activeFamily.araTier}`}</span>
              <span class="portal-tag tag-cream">${escapeHtml(getAraTypeChip(activeFamily.araType))}</span>
              ${mastery.badgeUnlocked ? `<span class="portal-tag ${mastery.badgeInfo.cls}">${mastery.badgeInfo.icon} ${escapeHtml(mastery.badgeInfo.label)}</span>` : ''}
            </div>
            <h1 class="section-title">「${escapeHtml(activeFamily.phonetic)}」${isTrackB ? '防伏義族' : '聲旁家族'}</h1>
            <p class="section-sub">${escapeHtml(activeFamily.description)}</p>
          </div>
          <div class="rd-toggle-group">
            <button type="button" class="btn btn-sm ${rdDualColor ? 'btn-primary' : 'btn-outline'}" id="btn-rd-toggle-dual" aria-pressed="${rdDualColor}">
              雙色：${rdDualColor ? '開' : '關'}
            </button>
            ${
              !isTrackB
                ? `<button type="button" class="btn btn-sm ${rdShowJyutping ? 'btn-primary' : 'btn-outline'}" id="btn-rd-toggle-jp" aria-pressed="${rdShowJyutping}">粵拼：${rdShowJyutping ? '開' : '關'}</button>`
                : ''
            }
          </div>
        </div>

        <div class="rd-stage-tabs" role="tablist" aria-label="認讀關卡切換">${stageTabsHTML}</div>

        ${summaryHTML}

        ${
          showProgressRow
            ? `<div class="rd-progress-row">
                <span>第 <strong>${rdQuestionIdx + 1}</strong> / ${totalQ} 題</span>
                <div class="rd-progress-bar" role="progressbar" aria-valuenow="${progressPct}" aria-valuemin="0" aria-valuemax="100">
                  <div class="rd-progress-fill" style="width:${progressPct}%;"></div>
                </div>
              </div>`
            : ''
        }

        ${arenaHTML}

        ${optionsHTML}

        ${feedbackHTML}
      </section>
    `;
  }

  // ---------- VIEW 4: MY PET, INTERNATIONAL FOOD KITCHEN (SEMANTIC FEATURES) & NICKNAME CUSTOMIZER ----------
  function renderPetPage() {
    const stu = getCurrentStudent();
    const curPet = getPetMeta(stu.petId);
    const curLandmark = state.landmarks.find((l) => l.id === stu.equippedBg) || state.landmarks[0];
    if (!draftAdj) draftAdj = stu.adjective;
    if (!draftAnimal) draftAnimal = stu.animal;

    const todayHK = getTodayDateHK();
    const lastNickDate = stu.lastNicknameChangeDate || (stu.artLevelProgress && stu.artLevelProgress._lastNickDate) || '';
    const changedNickToday = lastNickDate === todayHK;

    const foods = state.petFoods || [];
    if (!petKitchenFoodId || !foods.some((f) => f.id === petKitchenFoodId)) {
      petKitchenFoodId = foods[0] ? foods[0].id : '';
    }
    const activeFood = foods.find((f) => f.id === petKitchenFoodId) || foods[0] || null;
    const cookedMap = (stu.artLevelProgress && stu.artLevelProgress._cookedFoods) || {};
    const cookedUniqueCount = foods.filter((f) => Number(cookedMap[f.id] || 0) > 0).length;
    const lastFedFood = petKitchenJustFedId ? foods.find((f) => f.id === petKitchenJustFedId) : null;

    const foodMenuHTML = foods
      .map((f) => {
        const selected = activeFood && activeFood.id === f.id;
        const cookedCount = Number(cookedMap[f.id] || 0);
        return `
          <button type="button" class="pet-food-card ${selected ? 'is-selected' : ''}" data-select-food="${escapeHtml(f.id)}">
            <span class="pet-food-thumb">${window.FungArt.getPetFoodMedia(f.id, f.icon)}</span>
            <span class="pet-food-meta">
              <strong>${escapeHtml(f.name)}</strong>
              <span class="pet-food-sub">
                <span>${f.flag} ${escapeHtml(f.country)}</span>
                <span class="pet-food-cost">-${f.cost}⭐</span>
                ${cookedCount > 0 ? `<span class="pet-food-cooked-pill">已炮製 ×${cookedCount}</span>` : ''}
              </span>
            </span>
          </button>
        `;
      })
      .join('');

    let workbenchHTML = '';
    if (activeFood) {
      const ingList = Array.isArray(activeFood.ingredients) ? activeFood.ingredients : [];
      const addedCount = ingList.filter((ing) => petKitchenBowl.has(ing)).length;
      const allAdded = ingList.length > 0 && addedCount === ingList.length;
      const speakFoodIntro = `這道食物叫做${activeFood.name}，來自${activeFood.country}。材料有${ingList.join('、')}。它的特色是：${activeFood.specialty} 它的特徵是：${activeFood.characteristics}`;

      const ingButtonsHTML = ingList
        .map((ing) => {
          const isAdded = petKitchenBowl.has(ing);
          return `
            <button type="button" class="pet-ing-chip ${isAdded ? 'is-added' : ''}" data-toggle-ing="${escapeHtml(ing)}">
              <span>${isAdded ? '✓' : '+'}</span>
              <span>${escapeHtml(ing)}</span>
            </button>
          `;
        })
        .join('');

      workbenchHTML = `
        <div class="pet-kitchen-workbench" id="pet-kitchen-workbench">
          <div class="pet-kitchen-head">
            <div class="pet-kitchen-title-group">
              <span class="pet-kitchen-hero-photo">${window.FungArt.getPetFoodMedia(activeFood.id, activeFood.icon)}</span>
              <div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong style="font-size:1.12rem;color:var(--ink-900);">${escapeHtml(activeFood.name)}</strong>
                  <span class="portal-tag tag-sun">${activeFood.flag} ${escapeHtml(activeFood.country)}</span>
                  <span class="portal-tag tag-sky">${ico('star')} -${activeFood.cost}</span>
                </div>
                <small style="color:var(--ink-500);">食物語意特徵卡（Semantic Features）— 名稱、國家、材料、特色、特徵</small>
              </div>
            </div>
            <button type="button" class="btn btn-outline btn-sm" data-speak-text="${escapeHtml(speakFoodIntro)}">${ico('volume')} 朗讀食物介紹</button>
          </div>

          <div class="sfa-feature-grid">
            <div class="sfa-feature-item">
              <span class="sfa-feature-label sfa-label-name">名稱</span>
              <span class="sfa-feature-val">${escapeHtml(activeFood.name)}</span>
            </div>
            <div class="sfa-feature-item">
              <span class="sfa-feature-label sfa-label-country">國家</span>
              <span class="sfa-feature-val">${activeFood.flag} ${escapeHtml(activeFood.country)}</span>
            </div>
            <div class="sfa-feature-item">
              <span class="sfa-feature-label sfa-label-ingredients">材料</span>
              <span class="sfa-feature-val">${escapeHtml(ingList.join('、'))}</span>
            </div>
            <div class="sfa-feature-item is-wide">
              <span class="sfa-feature-label sfa-label-specialty">特色</span>
              <span class="sfa-feature-val">${escapeHtml(activeFood.specialty)}</span>
            </div>
            <div class="sfa-feature-item is-wide">
              <span class="sfa-feature-label sfa-label-traits">特徵</span>
              <span class="sfa-feature-val">${escapeHtml(activeFood.characteristics)}</span>
            </div>
          </div>

          <div class="pet-cook-panel">
            <strong style="font-size:0.94rem;color:var(--sky-700);">步驟 ①：點選材料放入魔法鍋中（已放入 ${addedCount} / ${ingList.length} 種）</strong>
            <div class="pet-ing-tray">${ingButtonsHTML}</div>
            <div class="action-row">
              ${
                !allAdded
                  ? `<button type="button" class="btn btn-soft btn-sm" id="btn-kitchen-add-all">${ico('sparkles')} 一鍵放齊全部材料</button>`
                  : ''
              }
              <button type="button" class="btn ${allAdded ? 'btn-sun' : 'btn-outline'} btn-sm" id="btn-kitchen-cook" data-cook-food="${escapeHtml(activeFood.id)}">
                ${ico('heart')} 炮製「${escapeHtml(activeFood.name)}」並餵給${escapeHtml(curPet.name)}享用 (-${activeFood.cost}⭐)
              </button>
            </div>
          </div>

          ${
            petKitchenJustFedId === activeFood.id
              ? `<div class="pet-sfa-challenge">
                   💬 <strong>親子語意小挑戰：</strong>「${escapeHtml(curPet.name)}」很喜歡這道來自${escapeHtml(activeFood.country)}的「${escapeHtml(activeFood.name)}」！你可以試着向家人說出它的材料、味道或外形特徵嗎？
                 </div>`
              : ''
          }
        </div>
      `;
    }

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

    const pc = ensurePetCareState(stu);
    const lvInfo = getPetLevelInfo(stu);
    const cat = getPetCatalogData();
    const petSpeech = getPetSpeechText(stu);
    const chestReady = canClaimWeeklyChest(stu);
    const chestClaimed = pc.weeklyChestClaimedWeek === stu.weeklyWeekKey;
    const ownedSet = new Set(pc.unlockedAccessories || []);
    const totalAcc = cat.accessories.length;
    const bagTotal = cat.items.reduce((sum, it) => sum + Number((pc.inventory && pc.inventory[it.id]) || 0), 0);
    const wkDone = stu.weeklySessions || 0;
    const wkTarget = stu.weeklyTarget || 3;
    const wkPct = Math.min(100, Math.round((wkDone / wkTarget) * 100));
    const slotLabels = { head: '頭飾', face: '臉飾', aura: '光環與配件', bg: '港鐵背景' };

    let rightPanelHTML = '';
    if (petSubTab === 'items') {
      const itemsCardsHTML = cat.items
        .map((item) => {
          const qty = Number((pc.inventory && pc.inventory[item.id]) || 0);
          return `
            <div class="pet-item-card ${qty > 0 ? 'has-stock' : ''}">
              <div class="pet-item-art">${window.FungArt.getPetItemMedia(item.id, item.icon)}</div>
              <strong style="font-size:0.96rem;color:var(--ink-900);">${escapeHtml(item.name)}</strong>
              <span style="font-size:0.76rem;color:var(--ink-500);">${escapeHtml(item.sourceLabel)}</span>
              <span class="portal-tag ${qty > 0 ? 'tag-sun' : 'tag-sky'}">擁有 ×${qty}</span>
              ${
                qty > 0
                  ? `<button type="button" class="btn btn-primary btn-sm" data-use-pet-item="${escapeHtml(item.id)}" style="width:100%;margin-top:auto;">${escapeHtml(item.actionLabel)}</button>`
                  : `<button type="button" class="btn btn-outline btn-sm" data-nav="${escapeHtml(item.sourceType)}" style="width:100%;margin-top:auto;">做任務獲得</button>`
              }
            </div>
          `;
        })
        .join('');
      rightPanelHTML = `
        <div class="card" style="padding:16px;">
          <h3 style="margin:0 0 4px;font-size:1.02rem;">${ico('bag')} 魔法背包與道具互動</h3>
          <p style="margin:0 0 12px;font-size:0.84rem;color:var(--ink-500);line-height:1.45;">
            每次完成發音、故事或複句任務都會自動掉落專屬道具！點擊道具即可互動並聽聽寵物對白。
          </p>
          <div class="pet-item-grid">${itemsCardsHTML}</div>
          <div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--sky-200);">
            <div style="font-size:0.88rem;font-weight:800;color:var(--ink-700);margin-bottom:8px;">${ico('sparkles')} 施展社區天空魔法</div>
            <div class="action-row">
              <button type="button" class="btn btn-soft btn-sm" data-cast-spell="stars">${ico('sparkles')} 彩虹星星雨 (-1⭐)</button>
              <button type="button" class="btn btn-soft btn-sm" data-cast-spell="bubbles">${ico('sparkles')} 魔法泡泡 (-1⭐)</button>
            </div>
          </div>
        </div>
      `;
    } else if (petSubTab === 'wardrobe') {
      const slotFilterHTML = [
        { key: 'all', label: '全部' },
        { key: 'head', label: '頭飾' },
        { key: 'face', label: '臉飾' },
        { key: 'aura', label: '光環配件' },
        { key: 'bg', label: '港鐵背景' }
      ]
        .map(
          (f) =>
            `<button type="button" class="word-chip-btn ${petWardrobeSlot === f.key ? 'is-active' : ''}" data-pet-slot="${f.key}">${f.label}</button>`
        )
        .join('');

      const unequipBtnsHTML = ['head', 'face', 'aura']
        .filter((s) => petWardrobeSlot === 'all' || petWardrobeSlot === s)
        .filter((s) => pc.equipped && pc.equipped[s] && pc.equipped[s] !== 'none')
        .map(
          (s) =>
            `<button type="button" class="btn btn-outline btn-sm" data-equip-acc="none" data-equip-slot="${s}">卸下目前${slotLabels[s]}</button>`
        )
        .join('');

      const ownedAccList =
        petWardrobeSlot === 'bg'
          ? []
          : cat.accessories.filter((a) => ownedSet.has(a.id) && (petWardrobeSlot === 'all' || a.slot === petWardrobeSlot));

      const accCardsHTML = ownedAccList
        .map((acc) => {
          const isEq = pc.equipped && pc.equipped[acc.slot] === acc.id;
          return `
            <div class="pet-acc-card ${isEq ? 'is-equipped' : ''}">
              <div class="pet-acc-preview">${window.FungArt.getAccessorySVG(acc.id)}</div>
              <strong style="font-size:0.88rem;color:var(--ink-900);">${escapeHtml(acc.name)}</strong>
              <span class="portal-tag tag-sky" style="font-size:0.72rem;">${slotLabels[acc.slot] || '配件'}</span>
              <button type="button" class="btn ${isEq ? 'btn-sun' : 'btn-soft'} btn-sm" data-equip-acc="${escapeHtml(acc.id)}" data-equip-slot="${escapeHtml(acc.slot)}" style="width:100%;margin-top:auto;">
                ${isEq ? `${ico('check')} 配戴中` : '為寵物戴上'}
              </button>
            </div>
          `;
        })
        .join('');

      const bgCardsHTML =
        petWardrobeSlot === 'all' || petWardrobeSlot === 'bg'
          ? (state.landmarks || [])
              .filter((lm) => stu.unlockedLandmarks.includes(lm.id))
              .map((lm) => {
                const isCurBg = stu.equippedBg === lm.id;
                return `
                  <div class="pet-acc-card ${isCurBg ? 'is-equipped' : ''}">
                    <div class="pet-acc-preview" style="padding:0;overflow:hidden;">${window.FungArt.getLandmarkThumbMedia(lm.id)}</div>
                    <strong style="font-size:0.86rem;color:var(--ink-900);">${escapeHtml(lm.stationName || lm.name)}</strong>
                    <span class="portal-tag tag-mint" style="font-size:0.72rem;">港鐵站背景</span>
                    ${
                      isCurBg
                        ? `<span class="portal-tag tag-mint" style="width:100%;justify-content:center;margin-top:auto;">${ico('pin')} 目前背景</span>`
                        : `<button type="button" class="btn btn-soft btn-sm" data-set-bg="${escapeHtml(lm.id)}" style="width:100%;margin-top:auto;">切換背景</button>`
                    }
                  </div>
                `;
              })
              .join('')
          : '';

      const combinedCards = `${accCardsHTML}${bgCardsHTML}`;
      rightPanelHTML = `
        <div class="card" style="padding:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <h3 style="margin:0;font-size:1.02rem;">${ico('hanger')} 寵物魔法衣櫃與港鐵背景</h3>
            <span class="portal-tag tag-sun">已收集 ${ownedSet.size}/${totalAcc}</span>
          </div>
          <div class="pet-slot-filters">${slotFilterHTML}</div>
          ${unequipBtnsHTML ? `<div class="action-row" style="margin-bottom:10px;">${unequipBtnsHTML}</div>` : ''}
          ${
            combinedCards
              ? `<div class="pet-wardrobe-grid">${combinedCards}</div>`
              : `<div class="privacy-callout" style="margin-top:8px;">此分類尚未有已解鎖配件！前往「港鐵地圖」解鎖港鐵站，或達成本週目標開啟魔法寶箱即可獲得。</div>`
          }
          <div class="action-row" style="margin-top:12px;">
            <button type="button" class="btn btn-outline btn-sm" data-nav="map">${ico('train')} 前往港鐵地圖解鎖更多</button>
          </div>
        </div>
      `;
    } else if (petSubTab === 'catalog') {
      const catPct = Math.round((ownedSet.size / Math.max(1, totalAcc)) * 100);
      const catalogCardsHTML = cat.accessories
        .map((acc) => {
          const owned = ownedSet.has(acc.id);
          const isEq = owned && pc.equipped && pc.equipped[acc.slot] === acc.id;
          const rarityLabel = acc.source === 'station' ? '港鐵限定' : acc.rarity === 'rare' ? '寶箱稀有' : '寶箱普通';
          return `
            <div class="pet-acc-card ${isEq ? 'is-equipped' : owned ? '' : 'is-locked'}">
              <div class="pet-acc-preview ${owned ? '' : 'is-locked-silhouette'}">
                ${window.FungArt.getAccessorySVG(acc.id)}
              </div>
              <strong style="font-size:0.86rem;color:var(--ink-900);">${escapeHtml(acc.name)}</strong>
              <span class="portal-tag ${acc.source === 'station' ? 'tag-sky' : acc.rarity === 'rare' ? 'tag-sun' : 'tag-mint'}" style="font-size:0.72rem;">
                ${rarityLabel} · ${slotLabels[acc.slot] || '配件'}
              </span>
              ${
                owned
                  ? `<button type="button" class="btn ${isEq ? 'btn-sun' : 'btn-soft'} btn-sm" data-equip-acc="${escapeHtml(acc.id)}" data-equip-slot="${escapeHtml(acc.slot)}" style="width:100%;margin-top:auto;">
                       ${isEq ? `${ico('check')} 配戴中` : '立即試戴'}
                     </button>`
                  : `<small style="font-size:0.76rem;color:var(--ink-500);line-height:1.35;margin-top:auto;">
                       ${ico('lock')} ${escapeHtml(acc.unlockHint)}
                     </small>`
              }
            </div>
          `;
        })
        .join('');
      rightPanelHTML = `
        <div class="card" style="padding:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
            <h3 style="margin:0;font-size:1.02rem;">${ico('sparkles')} 寵物配件圖鑑</h3>
            <strong style="color:var(--sky-700);font-size:0.9rem;">已收集 ${ownedSet.size}/${totalAcc}（${catPct}%）</strong>
          </div>
          <div class="progress-track" style="height:10px;margin-bottom:12px;">
            <div class="progress-fill" style="width:${catPct}%;"></div>
          </div>
          <div class="pet-wardrobe-grid">${catalogCardsHTML}</div>
        </div>
      `;
    } else {
      rightPanelHTML = `
        <div class="card" style="padding:16px;">
          <h3 style="margin:0 0 4px;font-size:1.02rem;">${ico('utensils')} 寵物魔法美食廚房（選擇美食）</h3>
          <p style="margin:0 0 10px;font-size:0.84rem;color:var(--ink-500);line-height:1.45;">
            挑選一道各國美食，認識它的名稱、國家、材料、特色與特徵，再親手製作給「${escapeHtml(curPet.name)}」享用！
          </p>
          <div class="pet-food-menu-grid">${foodMenuHTML}</div>
        </div>
      `;
    }

    return `
      <section class="card card-sky">
        <div class="section-head">
          <div>
            <h1 class="section-title">${ico('paw')} 我的魔法寵物：${escapeHtml(curPet.name)}</h1>
            <p class="section-sub">你目前擁有 <strong>${ico('star')} ${stu.stars} 顆語言能量星</strong>，完成練習收集道具與港鐵站配件，陪伴「${escapeHtml(curPet.name)}」一起成長！</p>
          </div>
          <button type="button" class="btn btn-soft btn-sm" data-nav="map">${ico('train')} 前往港鐵地圖</button>
        </div>

        <div class="pet-stage-grid">
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div>
              <div class="pet-speech-bubble" style="margin-bottom:10px;">
                <span class="pet-speech-text">${escapeHtml(petSpeech)}</span>
                <button type="button" class="pet-speak-btn-sm" data-speak-text="${escapeHtml(petSpeech)}" aria-label="朗讀寵物對白" title="朗讀寵物對白">${ico('volume')}</button>
              </div>
              <div class="pet-canvas-box" id="pet-stage">
                ${window.FungArt.getPetStageMedia({
                  petId: stu.petId,
                  hatId: 'none',
                  bgId: stu.equippedBg,
                  happyBoost: petHappyBoost,
                  foodIcon: lastFedFood ? lastFedFood.icon : '',
                  equippedAccessories: pc.equipped,
                  isNapping: pc.isNapping,
                  animState: petStageAnimState
                })}
                <div class="spell-particle-layer" id="spell-layer"></div>
              </div>

              ${
                pc.isNapping
                  ? `
                  <div class="privacy-callout" style="margin-top:10px;background:#eff6ff;border-color:#93c5fd;color:#1d4ed8;">
                    ${ico('moon')} <strong>午睡期待中：</strong>完成 1 個練習即可叫醒牠！（不扣任何分數或道具）
                    <div class="action-row" style="margin-top:8px;">
                      <button type="button" class="btn btn-primary btn-sm" data-nav="articulation">${ico('speech')} 練習發音叫醒牠</button>
                      <button type="button" class="btn btn-sun btn-sm" data-nav="narrative">${ico('book')} 講故事叫醒牠</button>
                    </div>
                  </div>
                `
                  : ''
              }

              <div class="pet-level-card" style="margin-top:10px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                  <strong style="font-size:0.9rem;color:#9a3412;">${ico('paw')} 等級 Lv.${lvInfo.level} · 還差 ${lvInfo.remainingTasks} 個任務升級</strong>
                  <span class="portal-tag tag-sun">${ico('hanger')} 配件收集 ${ownedSet.size}/${totalAcc}</span>
                </div>
                <div class="progress-track" style="height:10px;">
                  <div class="progress-fill" style="width:${lvInfo.pct}%;background:linear-gradient(90deg,#f59e0b,#ec4899);"></div>
                </div>
              </div>

              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;flex-wrap:wrap;gap:8px;">
                <span class="portal-tag tag-sky">${ico('pin')} 位置：${escapeHtml(curLandmark.stationName || curLandmark.name)}</span>
                <span class="portal-tag tag-sun">${ico('utensils')} 已炮製 ${cookedUniqueCount}/${foods.length} 款美食</span>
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

            <div class="pet-chest-banner ${chestReady ? 'is-ready' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                <div style="display:flex;align-items:center;gap:10px;">
                  <div class="pet-chest-thumb">${window.FungArt.getMagicChestMedia()}</div>
                  <strong style="font-size:0.94rem;color:var(--ink-900);display:flex;align-items:center;gap:6px;">
                    ${ico('chest')} 每週魔法寶箱（${wkDone}/${wkTarget}）
                  </strong>
                </div>
                ${
                  chestReady
                    ? `<button type="button" class="btn btn-sun btn-sm" id="btn-open-weekly-chest">${ico('chest')} 開啟魔法寶箱</button>`
                    : chestClaimed
                    ? `<span class="portal-tag tag-mint">${ico('check-circle')} 本週已領取</span>`
                    : `<span class="portal-tag tag-sky">尚欠 ${Math.max(0, wkTarget - wkDone)} 次</span>`
                }
              </div>
              <div class="progress-track" style="height:8px;">
                <div class="progress-fill" style="width:${wkPct}%;"></div>
              </div>
              ${
                petLastChestReward
                  ? `<div style="background:#fff;border:1.5px solid #fcd34d;border-radius:12px;padding:8px 10px;margin-top:8px;font-size:0.84rem;font-weight:800;color:#92400e;">
                       ${
                         petLastChestReward.type === 'acc'
                           ? `🎉 恭喜獲得全新配件：「${escapeHtml(petLastChestReward.accessory.name)}」！可於右側衣櫃試戴！`
                           : '🎁 全部配件已集齊！額外獲得 +5 能量星與 3 款道具！'
                       }
                     </div>`
                  : ''
              }
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:12px;">
            <div class="pet-subtabs" role="tablist" aria-label="寵物互動分頁">
              <button type="button" class="pet-subtab-btn ${petSubTab === 'items' ? 'is-active' : ''}" data-pet-tab="items">
                ${ico('bag')} 道具互動 <span class="portal-tag tag-sky" style="padding:1px 7px;font-size:0.74rem;">${bagTotal}</span>
              </button>
              <button type="button" class="pet-subtab-btn ${petSubTab === 'wardrobe' ? 'is-active' : ''}" data-pet-tab="wardrobe">
                ${ico('hanger')} 衣櫃換裝 <span class="portal-tag tag-sun" style="padding:1px 7px;font-size:0.74rem;">${ownedSet.size}/${totalAcc}</span>
              </button>
              <button type="button" class="pet-subtab-btn ${petSubTab === 'catalog' ? 'is-active' : ''}" data-pet-tab="catalog">
                ${ico('sparkles')} 配件圖鑑
              </button>
              <button type="button" class="pet-subtab-btn ${petSubTab === 'kitchen' ? 'is-active' : ''}" data-pet-tab="kitchen">
                ${ico('utensils')} 美食廚房 <span class="portal-tag tag-mint" style="padding:1px 7px;font-size:0.74rem;">${cookedUniqueCount}/${foods.length}</span>
              </button>
            </div>

            ${rightPanelHTML}
          </div>
        </div>

        ${petSubTab === 'kitchen' ? workbenchHTML : ''}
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
        <div class="section-head" style="${petNicknameOpen ? '' : 'margin-bottom:0;'}">
          <div>
            <h2 class="section-title">${ico('edit')} 修改我的專屬名稱</h2>
            <p class="section-sub">
              目前稱號：<strong>${escapeHtml(formatStudentDisplay(stu))}</strong> · 如需更換性格形容詞或動物名稱，請點按右側按鈕（每天最多可更改一次）。
            </p>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            ${
              petNicknameOpen
                ? `<span class="portal-tag tag-sun" style="font-size:0.95rem;padding:6px 14px;">
                     預覽：${escapeHtml(stu.grade)} - ${escapeHtml(draftAdj)}的${escapeHtml(draftAnimal)}
                   </span>`
                : ''
            }
            <button type="button" class="btn ${petNicknameOpen ? 'btn-soft' : 'btn-outline'} btn-sm" id="btn-toggle-nickname-editor" aria-expanded="${petNicknameOpen}">
              ${petNicknameOpen ? '收起設定' : `${ico('edit')} 更改名稱`}
            </button>
          </div>
        </div>

        ${
          petNicknameOpen
            ? `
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
        `
            : ''
        }
      </section>
    `;
  }

  // ---------- VIEW 5: INTERACTIVE HK MTR TASK MAP ----------
  function renderMapPage() {
    const stu = getCurrentStudent();
    const stations = state.landmarks;
    const pc = ensurePetCareState(stu);
    const cat = getPetCatalogData();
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
            ${isBg ? `<span class="mtr-pet-token">${window.FungArt.getPetDressedAvatar({ petId: stu.petId, equippedAccessories: pc.equipped })}</span>` : ''}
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
        const rewardAcc = lm.rewardAccessoryId ? cat.accessories.find((a) => a.id === lm.rewardAccessoryId) : null;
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
                  ? `<span class="mtr-pet-token" style="width:38px;height:38px;margin-bottom:0;animation:none;flex-shrink:0;">${window.FungArt.getPetDressedAvatar({ petId: stu.petId, equippedAccessories: pc.equipped })}</span>`
                  : `<span class="mtr-roundel" style="width:36px;height:36px;font-size:0.85rem;flex-shrink:0;">${unlocked ? ico('check') : lm.stationNo || '●'}</span>`
              }
              <div style="min-width:0;">
                <strong style="display:block;font-size:0.94rem;color:var(--ink-900);">${escapeHtml(lm.stationName || lm.name)} · ${escapeHtml(lm.name)}</strong>
                <small style="color:var(--ink-500);">${escapeHtml(lm.mtrLine || '')}${rewardAcc ? ` · 🎁 ${escapeHtml(rewardAcc.name)}` : ''}</small>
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
        const rewardAcc = lm.rewardAccessoryId ? cat.accessories.find((a) => a.id === lm.rewardAccessoryId) : null;
        const accOwned = rewardAcc ? pc.unlockedAccessories.includes(rewardAcc.id) : false;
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
              ${
                rewardAcc
                  ? `<div style="display:flex;align-items:center;gap:6px;margin-top:2px;">
                       <span class="portal-tag ${accOwned ? 'tag-mint' : 'tag-sun'}" style="font-size:0.74rem;">
                         ${ico('hanger')} 限定配件：${escapeHtml(rewardAcc.name)}${accOwned ? '（已獲得）' : ''}
                       </span>
                     </div>`
                  : ''
              }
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
            <h1 class="section-title">${ico('train')} 港鐵地圖（已解鎖 ${stu.unlockedLandmarks.length}/${stations.length}）</h1>
            <p class="section-sub">完成發音及故事練習以累積能量星，帶着你的魔法寵物暢遊香港不同地方！（按下港鐵站即可查看解鎖指引）</p>
          </div>
          <button type="button" class="btn btn-soft btn-sm" data-nav="pet">${ico('paw')} 返回我的寵物</button>
        </div>

        <!-- Super Mario / Kirby Style Interactive HK MTR Board -->
        <div class="mtr-adventure-board" role="region" aria-label="互動香港港鐵冒險路線圖">
          ${window.FungArt.getMapBoardBgMedia()}
          <svg class="mtr-track-svg" viewBox="0 0 1000 430" preserveAspectRatio="none" aria-hidden="true">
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
    const activeArticle = selectedParentArticleId
      ? state.parentArticles.find((a) => a.id === selectedParentArticleId) || null
      : null;

    if (activeArticle) {
      const paragraphsHTML = String(activeArticle.content || '')
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => `<p>${escapeHtml(line)}</p>`)
        .join('');

      return `
        <article class="card article-reader-card">
          <div class="article-reader-top">
            <button type="button" class="btn btn-soft btn-sm" data-article-back>${ico('arrow-left')} 返回</button>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="portal-tag tag-sky">${escapeHtml(activeArticle.tag)}</span>
              <button type="button" class="btn btn-outline btn-sm" data-speak-text="${escapeHtml(activeArticle.title)}。${escapeHtml(activeArticle.summary)}。${escapeHtml(activeArticle.content)}">${ico('volume')} 朗讀全文</button>
            </div>
          </div>
          <h1 class="article-reader-title">${escapeHtml(activeArticle.title)}</h1>
          <div class="article-reader-summary">${escapeHtml(activeArticle.summary)}</div>
          <div class="article-reader-body">${paragraphsHTML}</div>
          <div class="action-row" style="justify-content:space-between;padding-top:14px;border-top:1px solid var(--border-soft);">
            <button type="button" class="btn btn-primary btn-sm" data-article-back>${ico('arrow-left')} 返回言語治療小百科</button>
            <button type="button" class="btn btn-soft btn-sm" data-nav="contact">${ico('chat')} 前往私密聯絡馮Sir</button>
          </div>
        </article>
      `;
    }

    const allTags = Array.from(
      new Set(state.parentArticles.map((a) => String(a.tag || '').trim()).filter(Boolean))
    );
    if (parentArticleCategoryFilter !== 'ALL' && !allTags.includes(parentArticleCategoryFilter)) {
      parentArticleCategoryFilter = 'ALL';
    }
    const visibleArticles =
      parentArticleCategoryFilter === 'ALL'
        ? state.parentArticles
        : state.parentArticles.filter((a) => String(a.tag || '').trim() === parentArticleCategoryFilter);

    const catBarHTML =
      allTags.length > 0
        ? `
          <div class="article-cat-bar" role="group" aria-label="文章類別篩選">
            <button type="button" class="btn btn-sm ${parentArticleCategoryFilter === 'ALL' ? 'btn-primary' : 'btn-outline'}" data-article-cat="ALL">全部類別 (${state.parentArticles.length})</button>
            ${allTags
              .map((tag) => {
                const count = state.parentArticles.filter((a) => String(a.tag || '').trim() === tag).length;
                return `<button type="button" class="btn btn-sm ${parentArticleCategoryFilter === tag ? 'btn-primary' : 'btn-outline'}" data-article-cat="${escapeHtml(tag)}">${escapeHtml(tag)} (${count})</button>`;
              })
              .join('')}
          </div>
        `
        : '';

    const articlesHTML =
      visibleArticles.length === 0
        ? '<p style="color:var(--ink-500);margin:6px 0;">此類別暫時未有文章。</p>'
        : visibleArticles
            .map(
              (a) => `
        <article class="article-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <span class="portal-tag tag-sky">${escapeHtml(a.tag)}</span>
            <button type="button" class="speak-inline-btn" data-speak-text="${escapeHtml(a.title)}。${escapeHtml(a.summary)}。${escapeHtml(a.content)}">${ico('volume')}</button>
          </div>
          <h3 style="margin:0;font-size:1.08rem;">${escapeHtml(a.title)}</h3>
          <p style="margin:0;color:var(--ink-500);font-size:0.9rem;">${escapeHtml(a.summary)}</p>
          <button type="button" class="btn btn-soft btn-sm" data-open-article="${escapeHtml(a.id)}" style="align-self:flex-start;margin-top:auto;">${ico('book')} 閱讀全文 ${ico('arrow-right')}</button>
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
            <h1 class="section-title">${ico('library')} 言語治療小百科（全校家長資訊）</h1>
            <p class="section-sub">由馮Sir分享的實用資訊及技巧</p>
          </div>
          <div class="action-row">
            <button type="button" class="btn btn-soft btn-sm" data-nav="home">${ico('home')} 返回首頁</button>
            <button type="button" class="btn btn-primary btn-sm" data-nav="contact">${ico('chat')} 前往私密聯絡馮Sir</button>
          </div>
        </div>
        ${catBarHTML}
        <div class="grid-3">${articlesHTML}</div>
      </section>

      <section class="card">
        <div class="section-head">
          <div>
            <h2 class="section-title">${ico('compass')} 精選言語治療資源連結</h2>
            <p class="section-sub">免費家長支援連結</p>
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
            <button type="button" class="btn btn-soft btn-sm" data-nav="home">${ico('home')} 返回首頁</button>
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
  function buildParentHomeworkNotice(stu, overrideTargets = null, overrideWeeklyTarget = null, overrideOakvilleRef = undefined) {
    const cleanTargets = (overrideTargets !== null ? overrideTargets : stu.assignedTargets || []).filter(Boolean);
    const targetCount = Number(overrideWeeklyTarget || stu.weeklyTarget || 3);
    const baseSite =
      ((window.FUNG_CONFIG && window.FUNG_CONFIG.siteBaseUrl) || window.location.href.split('?')[0]).split('?')[0];
    let rawOakRef = overrideOakvilleRef;
    if (rawOakRef === undefined) {
      rawOakRef =
        window.OakvilleModule && typeof window.OakvilleModule.getClinicSeverity === 'function'
          ? window.OakvilleModule.getClinicSeverity(stu)
          : stu && stu.artLevelProgress
          ? stu.artLevelProgress._oakvilleClinicSeverity
          : null;
    }
    const parsedOakRef =
      rawOakRef === null || rawOakRef === undefined || rawOakRef === '' ? null : Number(rawOakRef);
    const validOakRef =
      parsedOakRef !== null && !Number.isNaN(parsedOakRef)
        ? Math.max(0, Math.min(10, Math.round(parsedOakRef)))
        : null;
    const loginUrl =
      `${baseSite}?code=${encodeURIComponent(stu.code)}` +
      (validOakRef !== null ? `&oakville_ref=${validOakRef}` : '');
    const hasStory = cleanTargets.some((t) => /^story-|^narrative$/.test(String(t)));
    const narLv = stu && stu.artLevelProgress && stu.artLevelProgress._narrativeLevel === 'full' ? '完整（9 元素）' : '基本（7 元素）';
    const targetLines =
      cleanTargets.length > 0
        ? cleanTargets.map((t, idx) => `${idx + 1}. ${describeTarget(t).label}`).join('\n')
        : '• 自由選擇「發音魔法屋」或「故事小導演」完成練習';
    return [
      `【魔法言語小天地 · 課後家居訓練通知】`,
      `學生編號：${stu.code}（${formatStudentDisplay(stu)}）`,
      `本週指定練習目標（建議每週 ${targetCount} 次 · 每次約 5 分鐘）：`,
      targetLines,
      hasStory ? `故事元素級別：${narLv}` : '',
      validOakRef !== null ? `Oakville 治療課參考分數：${validOakRef} / 10 分` : '',
      `專屬一按登入連結（或掃描手冊 QR 通行證）：`,
      loginUrl
    ]
      .filter(Boolean)
      .join('\n');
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
          res.students.forEach(mergeCloudStudentSafely);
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
        if (Array.isArray(res.articles) && res.articles.length > 0) {
          state.parentArticles = res.articles;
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

  function syncArticlesToCloud(successToast = '') {
    if (!window.FungCloud || !window.FungCloud.isConnected()) {
      if (successToast) showToast(successToast, true);
      return;
    }
    window.FungCloud.adminCall('admin_save_articles', adminPasswordSession, {
      articles: state.parentArticles
    })
      .then((res) => {
        if (res && res.ok) {
          if (successToast) showToast(successToast, true);
        } else {
          showToast('文章已儲存於本機；如需同步至全校裝置，請將最新 Code.gs 更新至 Apps Script 並建立新版本部署。');
        }
      })
      .catch(() => {
        showToast('文章已儲存於本機，請檢查雲端連線。');
      });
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
          <div style="font-weight:900;font-size:0.98rem;margin:6px 0 4px;">學生編號 ${escapeHtml(stu.code)} 專屬通行證</div>
          <p style="margin:0;font-size:0.78rem;color:var(--ink-500);word-break:break-all;">
            讓家長即場用 iPad / 手機相機掃描，即可自動帶入編號登入，並可查看每週家居訓練任務！<br />
            <code>${escapeHtml(loginUrl)}</code>
          </p>
        </div>
      </div>
    `;
  }

  function renderAssignMissionPanel() {
    if (!adminAssignTargetCode) return '';
    const targetStu = lookupStudentByCode(adminAssignTargetCode, { autoCreateTest: true });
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

    const stuProg = targetStu.artLevelProgress || {};
    const curNarLevel = stuProg._narrativeLevel === 'full' ? 'full' : 'basic';
    const storyHistoryMap = stuProg._assignedStoryHistory || {};
    const completedStoriesSet = new Set(targetStu.completedStories || []);

    const storyChecks = state.stories
      .map((st) => {
        const checked = currentSet.has(st.id);
        const prevDate = storyHistoryMap[st.id] || '';
        const isDone = completedStoriesSet.has(st.id);
        const thumbHTML = window.FungArt.getStoryPanelSVG(st.thumbArtKey || (st.panels && st.panels[0] && st.panels[0].artKey) || '');
        return `
        <label class="assign-story-card ${checked ? 'is-selected' : ''}">
          <div class="assign-story-check-top">
            <span class="assign-story-code-wrap">
              <input type="checkbox" name="assign-target" value="${escapeHtml(st.id)}" ${checked ? 'checked' : ''} />
              <span class="assign-story-code">${escapeHtml(st.codeLabel || st.id)}</span>
            </span>
            <div class="assign-story-tags">
              ${prevDate ? `<span class="portal-tag tag-sun" title="曾於 ${escapeHtml(prevDate)} 指派過給此學生">📌 曾派 ${escapeHtml(prevDate)}</span>` : ''}
              ${isDone ? `<span class="portal-tag tag-mint">✅ 已完成</span>` : ''}
            </div>
          </div>
          <div class="assign-story-preview">
            <div class="assign-story-thumb">${thumbHTML}</div>
            <div class="assign-story-meta">
              <strong class="assign-story-title">${escapeHtml(st.title)}</strong>
              <span class="assign-story-summary">${escapeHtml(st.summary || st.description || '')}</span>
            </div>
          </div>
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
          剔選目標音組、故事（已附第一格縮圖及曾派紀錄）或複句連接詞後，學生首頁會置頂顯示「馮Sir本週任務」；<strong>全部不勾選則開放全部練習</strong>。
        </p>
        <form id="admin-assign-form" class="form-stack">
          <div>
            <strong style="font-size:0.88rem;color:var(--sky-700);">發音音組（可指定層級）：</strong>
            <div class="assign-pills-grid">${artChecks}</div>
          </div>
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
              <strong style="font-size:0.88rem;color:var(--sun-700);">說故事訓練（10 個 4 格生活故事 · 附第 1 格縮圖與曾派紀錄）：</strong>
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.84rem;font-weight:700;color:var(--ink-900);">
                <span>故事文法級別：</span>
                <select id="assign-narrative-level" style="padding:5px 10px;border-radius:10px;border:1.5px solid var(--border-soft);background:#fff;font-weight:700;">
                  <option value="basic" ${curNarLevel === 'basic' ? 'selected' : ''}>基本（7 元素：時/地/人/起因/經過/結果/感受）</option>
                  <option value="full" ${curNarLevel === 'full' ? 'selected' : ''}>完整（9 元素：加入反應、計劃）</option>
                </select>
              </label>
            </div>
            <div class="assign-story-grid">${storyChecks}</div>
          </div>
          <div>
            <strong style="font-size:0.88rem;color:#7c3aed;">複句建築師（6 組核心連接詞，可指定步驟）：</strong>
            <div class="assign-pills-grid">${complexChecks}</div>
          </div>
          ${(() => {
            const rdBank = getReadingBank().filter(isFamilyReady);
            const filters = [
              { key: 'ALL', label: `全部 (${rdBank.length})` },
              { key: 'L12', label: '軌道 A L1–L2' },
              { key: 'L34', label: '軌道 A L3–L4' },
              { key: 'TRACK_B', label: '軌道 B 防伏義族' }
            ];
            const rdFilterHTML = filters.map((fl) =>
              `<button type="button" class="btn btn-sm ${adminRdFilter === fl.key ? 'btn-primary' : 'btn-outline'}" data-admin-rd-filter="${fl.key}">${escapeHtml(fl.label)}</button>`
            ).join('');
            const rdChecksHTML = rdBank.map((f) => {
              const targetVal = `rd-${f.id}`;
              const checked = currentSet.has(targetVal);
              const tag = f.track === 'SEMANTIC_ONLY' ? '防伏' : `L${f.araTier}`;
              const matches =
                adminRdFilter === 'ALL' ||
                (adminRdFilter === 'L12' && f.track === 'ARA' && Number(f.araTier) <= 2) ||
                (adminRdFilter === 'L34' && f.track === 'ARA' && Number(f.araTier) >= 3) ||
                (adminRdFilter === 'TRACK_B' && f.track === 'SEMANTIC_ONLY');
              return `
                <div class="assign-art-item" ${matches ? '' : 'hidden'}>
                  <label class="assign-art-check">
                    <input type="checkbox" name="assign-target" value="${escapeHtml(targetVal)}" ${checked ? 'checked' : ''} />
                    <span>${f.track === 'SEMANTIC_ONLY' ? '🛡️' : '📖'} ${escapeHtml(tag)}「${escapeHtml(f.phonetic)}」</span>
                  </label>
                </div>`;
            }).join('');
            return `
              <div>
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
                  <strong style="font-size:0.88rem;color:#0f766e;">魔法認讀訓練（雙軌分流 · 僅顯示已就緒家族）：</strong>
                  <div style="display:flex;flex-wrap:wrap;gap:5px;">${rdFilterHTML}</div>
                </div>
                <div class="assign-pills-grid">${rdChecksHTML}</div>
              </div>
            `;
          })()}
          ${(() => {
            const curClinicSev = window.OakvilleModule ? window.OakvilleModule.getClinicSeverity(targetStu) : null;
            const hasCurSev = curClinicSev !== null && curClinicSev !== undefined && !Number.isNaN(curClinicSev);
            const sevOpts = [`<option value="" ${!hasCurSev ? 'selected' : ''}>— 留空</option>`];
            for (let s = 0; s <= 10; s++) {
              sevOpts.push(`<option value="${s}" ${hasCurSev && Number(curClinicSev) === s ? 'selected' : ''}>${s} / 10 分</option>`);
            }
            return `
              <div style="padding:10px 12px;border-radius:12px;border:1.5px solid #a7f3d0;background:#ecfdf5;">
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                  <label class="assign-art-check" style="margin:0;">
                    <input type="checkbox" name="assign-target" value="oakville" ${currentSet.has('oakville') ? 'checked' : ''} />
                    <strong style="font-size:0.88rem;color:#065f46;">🤖 機械人流暢說話站（Oakville STS）</strong>
                  </label>
                  <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.84rem;font-weight:700;color:#065f46;">
                    <span>治療堂觀察口吃嚴重程度（0–10 分，可留空）：</span>
                    <select id="assign-oakville-severity" style="padding:5px 10px;border-radius:10px;border:1.5px solid #6ee7b7;background:#fff;font-weight:700;">
                      ${sevOpts.join('')}
                    </select>
                  </label>
                </div>
              </div>
            `;
          })()}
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
    const targetStu = lookupStudentByCode(adminCheckTargetCode, { autoCreateTest: true });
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

        ${(() => {
          const prog = targetStu.artLevelProgress || {};
          const nLv = prog._narrativeLevel === 'full' ? 'full' : 'basic';
          const nLvLabel = nLv === 'full' ? '完整（9 元素）' : '基本（7 元素）';
          const histMap = prog._assignedStoryHistory || {};
          const histKeys = Object.keys(histMap);
          const recs = Array.isArray(prog._narrativeRecords) ? prog._narrativeRecords : [];
          const allEls = window.FUNG_STORY_ELEMENTS || [];
          const hitCounts = {};
          const totalCounts = {};
          recs.forEach((r) => {
            (r.usedKeys || []).forEach((k) => {
              hitCounts[k] = (hitCounts[k] || 0) + 1;
              totalCounts[k] = (totalCounts[k] || 0) + 1;
            });
            (r.missingKeys || []).forEach((k) => {
              totalCounts[k] = (totalCounts[k] || 0) + 1;
            });
          });
          const elMasteryHTML = allEls
            .filter((el) => nLv === 'full' || (el.levels && el.levels.includes('basic')))
            .map((el) => {
              const tot = totalCounts[el.key] || 0;
              const hit = hitCounts[el.key] || 0;
              const pctRate = tot > 0 ? Math.round((hit / tot) * 100) : null;
              const cls = tot === 0 ? 'tag-cream' : pctRate >= 80 ? 'tag-mint' : pctRate >= 50 ? 'tag-sun' : 'tag-rose';
              return `<span class="portal-tag ${cls}">${escapeHtml(el.label)}：${tot === 0 ? '未記錄' : `${hit}/${tot} (${pctRate}%)`}</span>`;
            })
            .join('');
          const recentRecsHTML = recs
            .slice(0, 6)
            .map((r) => {
              const missedNames = (r.missingKeys || [])
                .map((k) => {
                  const found = allEls.find((e) => e.key === k);
                  return found ? found.label : k;
                })
                .join('、');
              const totalElCount = (r.usedKeys || []).length + (r.missingKeys || []).length;
              return `<div style="font-size:0.8rem;padding:6px 10px;border-radius:10px;background:#fff;border:1px solid var(--sky-100);display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
                <span><strong>${escapeHtml(r.storyLabel || r.storyId)} ${escapeHtml(r.storyTitle || '')}</strong> · ${escapeHtml(r.scaffold || '標準')} · 第 ${Number(r.attempt || 1)} 次</span>
                <span style="font-weight:700;color:${missedNames ? 'var(--rose-600)' : 'var(--mint-600)'};">${(r.usedKeys || []).length}/${totalElCount}${missedNames ? `（欠：${escapeHtml(missedNames)}）` : ' ✓ 全齊'}</span>
              </div>`;
            })
            .join('');
          return `
            <div class="check-stat-box" style="margin-bottom:12px;background:var(--cream-50);">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;">
                <strong style="font-size:0.86rem;color:var(--sky-700);">📖 故事文法元素檢視（目前級別：${escapeHtml(nLvLabel)}）</strong>
                ${
                  histKeys.length > 0
                    ? `<span style="font-size:0.78rem;color:var(--ink-700);">曾派故事：${histKeys
                        .map((sid) => {
                          const stObj = state.stories.find((s) => s.id === sid);
                          return `${stObj ? stObj.codeLabel : sid}(${histMap[sid]})`;
                        })
                        .join('、')}</span>`
                    : ''
                }
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px;">${elMasteryHTML}</div>
              ${
                recs.length === 0
                  ? '<p style="margin:0;font-size:0.8rem;color:var(--ink-500);">暫未有詳細故事元素評估紀錄（學生完成示範或故事練習後會自動寫入）。</p>'
                  : `<div style="display:flex;flex-direction:column;gap:4px;">${recentRecsHTML}</div>`
              }
            </div>
          `;
        })()}

        ${(() => {
          const pc = ensurePetCareState(targetStu);
          const lvInfo = getPetLevelInfo(targetStu);
          const totalAcc = getPetCatalogData().accessories.length;
          const bagCount = Object.values(pc.inventory || {}).reduce((s, n) => s + Number(n || 0), 0);
          return `
            <div class="check-stat-box" style="margin-bottom:12px;background:#fff7ed;border-color:#fed7aa;">
              <strong style="font-size:0.86rem;color:#9a3412;display:block;margin-bottom:6px;">🐾 寵物養成狀態</strong>
              <div style="display:flex;flex-wrap:wrap;gap:6px;">
                <span class="portal-tag tag-sun">等級 Lv.${lvInfo.level}</span>
                <span class="portal-tag tag-sky">配件收集 ${pc.unlockedAccessories.length}/${totalAcc}</span>
                <span class="portal-tag tag-sky">背包道具 ×${bagCount}</span>
                <span class="portal-tag ${pc.isNapping ? 'tag-sky' : 'tag-mint'}">狀態：${pc.isNapping ? '午睡期待中' : '活力滿滿'}</span>
              </div>
            </div>
          `;
        })()}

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
    const realStudents = state.students.filter((s) => !isTestStudent(s));
    const testStudents = state.students
      .filter((s) => isTestStudent(s))
      .sort((a, b) => a.code.localeCompare(b.code));

    let subBody = '';

    if (adminSubTab === 'students') {
      const kpiDone = realStudents.filter((s) => (s.weeklySessions || 0) >= (s.weeklyTarget || 3)).length;
      const kpiProgress = realStudents.filter((s) => (s.weeklySessions || 0) > 0 && (s.weeklySessions || 0) < (s.weeklyTarget || 3)).length;
      const kpiTodo = realStudents.filter((s) => (s.weeklySessions || 0) === 0).length;
      const kpiAssigned = realStudents.filter((s) => (s.assignedTargets || []).length > 0).length;

      const filteredStudents = realStudents.filter((s) => {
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
            <h2 style="margin:0;font-size:1.15rem;">${ico('target')} 本週功課總覽、派任務與進度檢查（${filteredStudents.length} / ${realStudents.length} 位正式學生）</h2>
            <small style="color:var(--ink-500);">上堂後按「派任務」設定本週目標；下堂前按上方摘要卡或「查紀錄」即可 30 秒檢查完成情況！（已自動分隔 05000–05999 測試編號）</small>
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
          <input id="admin-stu-search" type="search" value="${escapeHtml(adminSearchCode)}" placeholder="搜尋 5 位正式學生編號（如 26111）或動物名稱" style="flex:1;min-width:210px;padding:9px 13px;border-radius:12px;border:1.5px solid var(--border-soft);" />
          ${['ALL', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6']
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
                  ? '<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--ink-500);">未有符合篩選條件的正式學生紀錄。</td></tr>'
                  : filteredStudents
                      .map((s) => {
                        const pet = getPetMeta(s.petId);
                        const completedTargetSet = new Set(s.weeklyCompletedTargets || []);
                        const onboarded = isStudentOnboarded(s);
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
                            <td><strong>${escapeHtml(s.code)}</strong></td>
                            <td>
                              ${escapeHtml(formatStudentDisplay(s))}（${escapeHtml(pet.name)}）
                              <span class="portal-tag ${onboarded ? 'tag-mint' : 'tag-sand'}" style="margin-left:4px;font-size:0.68rem;">${onboarded ? '已領養' : '待首次登入'}</span>
                            </td>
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
    } else if (adminSubTab === 'test_ids') {
      subBody = `
        <div class="section-head">
          <div>
            <h2 style="margin:0;font-size:1.15rem;">🧪 測試編號專區（05000–05999 · 共 ${testStudents.length} 個帳號）</h2>
            <small style="color:var(--ink-500);">專供馮Sir測試指派功課、首次歡迎領養頁與新功能！全區編號與正式 26xxx 學生完全分開，絕不計入努力榜、學校統計、CSV 及 QR 通行證。</small>
          </div>
          <button type="button" class="btn btn-soft btn-sm" id="btn-admin-refresh-testids">${ico('refresh')} 刷新雲端進度</button>
        </div>

        <form id="admin-add-test-form" class="admin-test-toolbar">
          <strong style="font-size:0.9rem;color:var(--sky-700);">＋ 快速建立或開啟任意測試編號（05000–05999）：</strong>
          <input id="admin-new-test-code" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="5" value="${escapeHtml(adminNewTestCode)}" placeholder="輸入 05000–05999（如 05010）" />
          <button type="submit" class="btn btn-primary btn-sm">${ico('plus')} 新增／開啟派任務</button>
          <span style="font-size:0.78rem;color:var(--ink-500);">提示：學生登入頁亦可直接輸入任何 05000–05999 編號自動啟用測試。</span>
        </form>

        ${renderStudentCheckDrawer()}
        ${renderAssignMissionPanel()}

        <div class="data-table-wrap" style="margin-bottom:20px;max-height:520px;overflow:auto;">
          <table class="data-table">
            <thead>
              <tr>
                <th>測試編號</th>
                <th>寵物與代號狀態</th>
                <th>已派測試任務</th>
                <th>測試進度 / ⭐</th>
                <th>測試工具（派任務 · 登入 · 重設回 0）</th>
              </tr>
            </thead>
            <tbody>
              ${
                testStudents.length === 0
                  ? '<tr><td colspan="5" style="text-align:center;padding:24px;color:var(--ink-500);">暫無測試編號，請於上方輸入 05000–05999 建立！</td></tr>'
                  : testStudents
                      .map((s) => {
                        const pet = getPetMeta(s.petId);
                        const onboarded = isStudentOnboarded(s);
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
                        return `
                          <tr>
                            <td>
                              <strong>${escapeHtml(s.code)}</strong>
                              <span class="portal-tag tag-sky" style="margin-left:4px;font-size:0.7rem;">${isTestRangeCode(s.code) ? '05xxx 測試' : '舊版測試'}</span>
                            </td>
                            <td>
                              ${escapeHtml(formatStudentDisplay(s))}（${escapeHtml(pet.name)}）
                              <span class="portal-tag ${onboarded ? 'tag-mint' : 'tag-sun'}" style="margin-left:4px;font-size:0.68rem;">${onboarded ? '已領養' : '待首次歡迎頁'}</span>
                            </td>
                            <td>${missionBadge}</td>
                            <td>本週 ${s.weeklySessions || 0}/${s.weeklyTarget || 3} · 總計 ${s.totalSessions || 0} 次 · ${ico('star')}${s.stars || 0}</td>
                            <td>
                              <div style="display:flex;flex-wrap:wrap;gap:5px;">
                                <button type="button" class="btn btn-soft btn-sm" data-open-assign="${escapeHtml(s.code)}">${ico('target')} 派任務</button>
                                <button type="button" class="btn btn-outline btn-sm" data-open-check="${escapeHtml(s.code)}">${ico('search')} 查紀錄</button>
                                <button type="button" class="btn btn-primary btn-sm" data-test-login="${escapeHtml(s.code)}">▶ 登入測試</button>
                                <button type="button" class="btn btn-outline btn-sm" data-test-reset="${escapeHtml(s.code)}" title="清空成績並重現首次登入歡迎頁，保留已派任務">🔄 重設為 0</button>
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
        const c = normalizeCode(l.code);
        const logIsTest = isTestCode(c) || l.grade === '試用' || l.grade === '測試';
        if (adminLogScope === 'real' && logIsTest) return false;
        if (adminLogScope === 'test' && !logIsTest) return false;
        if (!q) return true;
        const sObj = lookupStudentByCode(c);
        const disp = sObj ? formatStudentDisplay(sObj) : '';
        const desc = describeTarget(l.levelKey ? `${l.targetId}:${l.levelKey}` : l.targetId).label;
        return c.includes(q) || disp.includes(q) || desc.includes(q) || String(l.scoreSummary || '').includes(q);
      });

      subBody = `
        <div class="section-head">
          <div>
            <h2 style="margin:0;font-size:1.15rem;">${ico('calendar')} 學生最新練習打卡流水帳（${filteredLogs.length} 筆）</h2>
            <small style="color:var(--ink-500);">即時顯示剛完成的發音回合、故事任務或複句練習紀錄，可切換查看正式學生或測試編號。</small>
          </div>
          <button type="button" class="btn btn-soft btn-sm" id="btn-admin-refresh-logs">${ico('refresh')} 刷新雲端紀錄</button>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;align-items:center;">
          <input id="admin-log-search" type="search" value="${escapeHtml(adminLogSearch)}" placeholder="搜尋學生編號（如 26111）、音組（如 /g-/）或故事名稱" style="flex:1;min-width:220px;max-width:440px;padding:9px 13px;border-radius:12px;border:1.5px solid var(--border-soft);" />
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            <button type="button" class="btn btn-sm ${adminLogScope === 'real' ? 'btn-primary' : 'btn-outline'}" data-admin-log-scope="real">正式學生 (26xxx)</button>
            <button type="button" class="btn btn-sm ${adminLogScope === 'test' ? 'btn-primary' : 'btn-outline'}" data-admin-log-scope="test">🧪 測試編號 (05xxx)</button>
            <button type="button" class="btn btn-sm ${adminLogScope === 'all' ? 'btn-primary' : 'btn-outline'}" data-admin-log-scope="all">全部紀錄</button>
          </div>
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
                  ? '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--ink-500);">暫未有符合篩選的練習紀錄，學生完成發音回合、故事或複句後將自動顯示於此。</td></tr>'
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
                            <td>
                              <strong>${escapeHtml(stuTitle)}</strong>
                              ${isTestCode(c) ? '<span class="portal-tag tag-sky" style="margin-left:4px;font-size:0.68rem;">測試</span>' : ''}
                            </td>
                            <td>${escapeHtml(targetObj.label)}</td>
                            <td><span class="portal-tag tag-sky">${escapeHtml(l.scoreSummary || '已完成')}</span></td>
                            <td>+${Number(l.starsEarned || 0)} ${ico('star')}</td>
                            <td>
                              ${sObj ? `<button type="button" class="btn btn-soft btn-sm" data-open-check="${escapeHtml(c)}">${ico('search')} 查紀錄</button>` : '—'}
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
      const studentPassPool = state.students.filter((s) => !isTestStudent(s));
      const count = studentPassPool.filter((s) => qrGradeFilter === 'ALL' || s.grade === qrGradeFilter).length;
      subBody = `
        <div class="no-print">
          <div class="section-head">
            <div>
              <h2 style="margin:0;font-size:1.15rem;">${ico('qr')} 學生專屬 QR Code 通行證列印（目前篩選：${count} 張）</h2>
              <p style="margin:4px 0 0;color:var(--ink-500);font-size:0.88rem;">
                每張通行證僅列印 5 位正式學生編號、年級及空白姓名欄（不含測試編號），家長掃描後即可自動帶入該生編號！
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
      const scopedThreads = threads.filter((t) => {
        const isT = isTestCode(t.code) || isTestStudent(t.stuObj);
        if (adminMsgScope === 'real') return !isT;
        if (adminMsgScope === 'test') return isT;
        return true;
      });
      if ((!adminActiveChatCode || !scopedThreads.some((t) => t.code === adminActiveChatCode)) && scopedThreads.length > 0 && !lookupStudentByCode(adminActiveChatCode)) {
        adminActiveChatCode = scopedThreads[0].code;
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

      const pickerPool = adminMsgScope === 'test'
        ? testStudents
        : adminMsgScope === 'all'
        ? [...realStudents, ...testStudents]
        : realStudents;
      const studentPickerOpts = pickerPool
        .map(
          (s) =>
            `<option value="${escapeHtml(s.code)}" ${String(adminActiveChatCode) === String(s.code) ? 'selected' : ''}>${escapeHtml(s.code)} · ${escapeHtml(formatStudentDisplay(s))}</option>`
        )
        .join('');

      subBody = `
        <div class="section-head">
          <div>
            <h2 style="margin:0;font-size:1.15rem;">${ico('chat')} 家長私密對話信箱（${scopedThreads.length} 個對話 · WhatsApp 式雙向即時回覆）</h2>
            <small style="color:var(--ink-500);">點選左方學生對話即可閱讀查詢並直接回覆，家長會在自己裝置的「聯絡馮Sir」頁看見你的訊息。</small>
          </div>
          <div class="action-row">
            <button type="button" class="btn btn-sm ${adminMsgScope === 'real' ? 'btn-primary' : 'btn-outline'}" data-admin-msg-scope="real">正式學生</button>
            <button type="button" class="btn btn-sm ${adminMsgScope === 'test' ? 'btn-primary' : 'btn-outline'}" data-admin-msg-scope="test">測試編號</button>
            <button type="button" class="btn btn-sm ${adminMsgScope === 'all' ? 'btn-primary' : 'btn-outline'}" data-admin-msg-scope="all">全部</button>
            <button type="button" class="btn btn-soft btn-sm" id="btn-admin-refresh-chat">${ico('refresh')} 同步最新對話</button>
          </div>
        </div>

        <div class="wa-admin-grid">
          <div class="wa-admin-list">
            <label style="font-size:0.78rem;font-weight:800;color:var(--sky-700);">主動選擇編號開啟對話：</label>
            <select id="admin-new-chat-code" style="padding:7px 10px;border-radius:10px;border:1.5px solid var(--sky-200);font-size:0.84rem;background:#fff;">
              <option value="">— 選擇學生編號 —</option>
              ${studentPickerOpts}
            </select>

            ${
              scopedThreads.length === 0
                ? '<p style="color:var(--ink-500);font-size:0.86rem;margin:8px 0;">此篩選暫未有查詢紀錄，可於上方下拉選單先向家長或測試帳號發訊。</p>'
                : scopedThreads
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
      const editingArticle = adminEditingArticleId
        ? state.parentArticles.find((a) => a.id === adminEditingArticleId) || null
        : null;
      const baseCats = state.parentArticleCategories || [
        '發音貼士',
        '敍事技巧',
        '語言理解與表達',
        '複句與詞彙',
        'SEN 家居支援',
        '親子共讀',
        '其他實用資訊'
      ];
      const existingTags = state.parentArticles.map((a) => String(a.tag || '').trim()).filter(Boolean);
      const catOptions = Array.from(new Set([...baseCats, ...existingTags]));
      const activeCat = editingArticle ? String(editingArticle.tag || catOptions[0] || '').trim() : (catOptions[0] || '');

      const adminArticlesListHTML =
        state.parentArticles.length === 0
          ? '<p style="color:var(--ink-500);font-size:0.88rem;margin:8px 0;">目前未有任何文章，可使用上方表單發佈第一篇家長文章。</p>'
          : state.parentArticles
              .map((a) => {
                const isEditing = adminEditingArticleId === a.id;
                const isConfirmDel = adminConfirmDeleteArticleId === a.id;
                return `
                  <div class="admin-article-row ${isEditing ? 'is-editing' : ''}">
                    <div class="admin-article-row-main">
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                        <span class="portal-tag tag-sky">${escapeHtml(a.tag)}</span>
                        ${isEditing ? '<span class="portal-tag tag-sun">編輯中</span>' : ''}
                      </div>
                      <strong style="font-size:0.96rem;color:var(--ink-900);">${escapeHtml(a.title)}</strong>
                      <small style="color:var(--ink-500);line-height:1.4;">${escapeHtml(String(a.summary || '').slice(0, 90))}${String(a.summary || '').length > 90 ? '…' : ''}</small>
                    </div>
                    <div class="action-row">
                      <button type="button" class="btn btn-soft btn-sm" data-admin-preview-article="${escapeHtml(a.id)}">${ico('book')} 預覽</button>
                      <button type="button" class="btn btn-outline btn-sm" data-admin-edit-article="${escapeHtml(a.id)}">${ico('edit')} 編輯</button>
                      ${
                        isConfirmDel
                          ? `<button type="button" class="btn btn-danger btn-sm" data-admin-confirm-delete-article="${escapeHtml(a.id)}">${ico('trash')} 確認刪除？</button>
                             <button type="button" class="btn btn-outline btn-sm" data-admin-cancel-delete-article>取消</button>`
                          : `<button type="button" class="btn btn-outline btn-sm" data-admin-delete-article="${escapeHtml(a.id)}">${ico('trash')} 刪除</button>`
                      }
                    </div>
                  </div>
                `;
              })
              .join('');

      subBody = `
        <div class="card card-sky" style="padding:18px;margin-bottom:16px;">
          <div class="section-head" style="margin-bottom:12px;">
            <div>
              <h3 style="margin:0;">${ico('library')} 管理言語治療小百科文章（新增／編輯／刪除）</h3>
              <small style="color:var(--ink-500);">馮Sir可在此選擇文章類別、撰寫或修改家長資訊文章，家長點擊「閱讀全文」後將以獨立閱讀頁顯示。</small>
            </div>
            <span class="portal-tag tag-sky">共 ${state.parentArticles.length} 篇文章</span>
          </div>

          <form id="admin-article-form" class="form-stack">
            <div class="grid-2">
              <div class="field">
                <label for="aa-category">選擇文章類別</label>
                <select id="aa-category">
                  ${catOptions.map((c) => `<option value="${escapeHtml(c)}" ${activeCat === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
                  <option value="__custom__">＋ 自訂新類別…</option>
                </select>
              </div>
              <div class="field" id="aa-category-custom-wrap" hidden>
                <label for="aa-category-custom">自訂類別名稱</label>
                <input id="aa-category-custom" placeholder="例：口腔肌功能小知識" />
              </div>
            </div>

            <div class="field">
              <label for="aa-title">文章標題</label>
              <input id="aa-title" value="${escapeHtml(editingArticle ? editingArticle.title : '')}" placeholder="例：如何在家運用生活情境引導孩子擴展句子長度？" required />
            </div>

            <div class="field">
              <label for="aa-summary">文章簡介（顯示於小百科卡片）</label>
              <textarea id="aa-summary" rows="2" placeholder="輸入簡短重點介紹..." required>${escapeHtml(editingArticle ? editingArticle.summary : '')}</textarea>
            </div>

            <div class="field">
              <label for="aa-content">文章全文內容（每段可按 Enter 分行）</label>
              <textarea id="aa-content" rows="6" placeholder="輸入完整文章內容..." required>${escapeHtml(editingArticle ? editingArticle.content : '')}</textarea>
            </div>

            <div class="action-row">
              <button type="submit" class="btn btn-primary btn-sm">
                ${editingArticle ? `${ico('save')} 儲存文章修改` : `${ico('plus')} 發佈新文章至小百科`}
              </button>
              ${
                editingArticle
                  ? `<button type="button" class="btn btn-outline btn-sm" id="btn-aa-cancel-edit">取消編輯</button>`
                  : ''
              }
            </div>
          </form>

          <div class="admin-article-list">
            <strong style="font-size:0.88rem;color:var(--ink-700);">現有小百科文章清單：</strong>
            ${adminArticlesListHTML}
          </div>
        </div>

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

        <div class="card card-warm" style="padding:18px;margin-bottom:16px;border-color:#fca5a5;">
          <h3 style="margin:0 0 6px;font-size:1.05rem;color:#991b1b;">🧹 派發家長前：清空全部 26xxx 正式學生數據（由 0 開始）</h3>
          <p style="margin:0 0 12px;color:var(--ink-700);font-size:0.88rem;line-height:1.55;">
            將 118 位 <code>26xxx</code> 正式學生的能量星、寵物等級、背包道具、配件、地標與「首次領養狀態」清空回 0，同時<strong>完整保留馮Sir已指派的本週功課與故事級別</strong>。學生首次登入時會看見歡迎介紹並親自領養及命名寵物。
          </p>
          <button type="button" class="btn btn-danger btn-sm" id="btn-reset-all-26">${ico('refresh')} 一鍵清空所有 26xxx 數據（保留已派任務）</button>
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
            <p class="section-sub">課後 10 秒派功課 · 課前 30 秒檢視進度 · 05000–05999 獨立測試 · 列印 QR 通行證 · 家長雙向對話</p>
          </div>
          <div class="action-row">
            ${getCurrentStudent() ? `<button type="button" class="btn btn-soft btn-sm" data-nav="home">${ico('home')} 返回首頁</button>` : `<button type="button" class="btn btn-soft btn-sm" data-nav="login">${ico('backpack')} 前往學生登入頁</button>`}
            <button type="button" class="btn btn-outline btn-sm" id="btn-admin-lock">${ico('lock')} 登出後台</button>
          </div>
        </div>

        <div class="admin-tabs no-print">
          <button type="button" class="btn btn-sm ${adminSubTab === 'students' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="students">${ico('target')} 正式學生與派任務 (${realStudents.length})</button>
          <button type="button" class="btn btn-sm ${adminSubTab === 'test_ids' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="test_ids">🧪 測試編號 (${testStudents.length})</button>
          <button type="button" class="btn btn-sm ${adminSubTab === 'logs' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="logs">${ico('calendar')} 練習紀錄 (${practiceLogs.length})</button>
          <button type="button" class="btn btn-sm ${adminSubTab === 'qr' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="qr">${ico('qr')} 列印 QR 通行證</button>
          <button type="button" class="btn btn-sm ${adminSubTab === 'messages' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="messages">${ico('chat')} 家長私密對話 ${unreadCount > 0 ? `(${unreadCount} 待回覆)` : ''}</button>
          <button type="button" class="btn btn-sm ${adminSubTab === 'content' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="content">${ico('puzzle')} 題庫、文章與公告</button>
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
    const pc = ensurePetCareState(stu);
    const chestReady = canClaimWeeklyChest(stu);
    const chestClaimed = pc.weeklyChestClaimedWeek === stu.weeklyWeekKey;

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
      <div class="pet-chest-banner ${chestReady ? 'is-ready' : ''}" style="margin-bottom:14px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:10px;flex:1;min-width:210px;">
            <div class="pet-chest-thumb">${window.FungArt.getMagicChestMedia()}</div>
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:0.94rem;color:var(--ink-900);display:flex;align-items:center;gap:6px;">
                ${ico('chest')} 每週魔法寶箱
              </div>
              <div style="font-size:0.82rem;color:var(--ink-600);margin-top:2px;">
                ${
                  chestReady
                    ? '本週目標已達成！立即開啟寶箱，保證獲得 1 件全新寵物配件！'
                    : chestClaimed
                    ? '本週魔法寶箱已經領取！下週一將刷新全新寶箱。'
                    : `完成本週 ${target} 次練習即可開啟寶箱（尚欠 ${Math.max(0, target - done)} 次）。`
                }
              </div>
            </div>
          </div>
          ${
            chestReady
              ? `<button type="button" class="btn btn-sun btn-sm" id="wm-open-chest">${ico('chest')} 開啟魔法寶箱</button>`
              : chestClaimed
              ? `<span class="portal-tag tag-mint">${ico('check-circle')} 本週已領取</span>`
              : `<span class="portal-tag tag-sky">${done}/${target}</span>`
          }
        </div>
      </div>
      <div class="privacy-callout" style="margin-bottom:14px;">
        ${ico('badge-talk')} <strong>馮Sir鼓勵：</strong>${done >= target ? '表現非常出色！本週目標已經達標，快去獎勵你的魔法寵物吧！' : `距離本週目標尚欠 ${target - done} 次，每天只需 5 分鐘，一起加油！（逢星期一自動重新計算新週次）`}
      </div>
      <div class="action-row">
        ${mission.needsArticulation ? `<button type="button" class="btn btn-primary btn-sm" id="wm-go-art">${ico('speech')} 前往練習發音</button>` : ''}
        ${mission.needsNarrative ? `<button type="button" class="btn btn-sun btn-sm" id="wm-go-nar">${ico('book')} 前往講故事</button>` : ''}
        <button type="button" class="btn btn-soft btn-sm" id="wm-go-pet">${ico('paw')} 探望魔法寵物</button>
      </div>
    `;
    const btnChest = document.getElementById('wm-open-chest');
    if (btnChest) {
      btnChest.onclick = () => {
        const res = openWeeklyMagicChest(stu);
        if (!res) return;
        if (window.FungSFX) {
          window.FungSFX.celebrate();
          window.FungSFX.burstConfetti(btnChest, 30);
        }
        showToast(
          res.type === 'acc'
            ? `🎁 恭喜從魔法寶箱獲得「${res.accessory.name}」！快到寵物衣櫃試戴吧！`
            : '🎁 配件已全部集齊！額外獲得 +5 能量星與 3 款魔法道具！',
          true
        );
        render();
        openWeeklyModal();
      };
    }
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
    const btnPet = document.getElementById('wm-go-pet');
    if (btnPet) {
      btnPet.onclick = () => {
        modal.hidden = true;
        navigate('pet');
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
    const cat = getPetCatalogData();
    const rewardAcc = lm.rewardAccessoryId ? cat.accessories.find((a) => a.id === lm.rewardAccessoryId) : null;
    const pc = ensurePetCareState(stu);
    const accOwned = rewardAcc ? pc.unlockedAccessories.includes(rewardAcc.id) : false;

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

    const rewardAccHTML = rewardAcc
      ? `
        <div style="display:flex;align-items:center;gap:10px;background:#fff7ed;border:1.5px solid #fed7aa;border-radius:14px;padding:10px 12px;margin-bottom:12px;">
          <div style="width:46px;height:46px;flex-shrink:0;background:#fff;border-radius:12px;border:1px solid #ffedd5;display:flex;align-items:center;justify-content:center;">
            ${window.FungArt.getAccessorySVG(rewardAcc.id)}
          </div>
          <div style="flex:1;min-width:0;">
            <div style="font-size:0.78rem;font-weight:800;color:#c2410c;">${ico('hanger')} 車站限定寵物配件</div>
            <div style="font-size:0.94rem;font-weight:800;color:var(--ink-900);">${escapeHtml(rewardAcc.name)}</div>
          </div>
          <span class="portal-tag ${accOwned ? 'tag-mint' : 'tag-sun'}">${accOwned ? '已收集' : '抵站解鎖'}</span>
        </div>
      `
      : '';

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
      <p style="margin:0 0 12px;font-size:0.88rem;color:var(--ink-500);">${escapeHtml(lm.questHint || '')}</p>
      ${rewardAccHTML}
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
      const newAcc = syncStationAccessories(stu, lm.id);
      saveState();
      syncCurrentStudentToCloud();
      modal.hidden = true;
      render();
      if (window.FungSFX) window.FungSFX.success();
      showToast(
        newAcc
          ? `已到達「${lm.stationName || lm.name}」，並解鎖限定配件「${newAcc.name}」！`
          : `已乘搭港鐵帶領寵物到達「${lm.stationName || lm.name}」！`,
        true
      );
    });
    bind('sm-unlock', () => {
      if (stu.stars < lm.cost) return;
      stu.stars -= lm.cost;
      if (!stu.unlockedLandmarks.includes(lm.id)) stu.unlockedLandmarks.push(lm.id);
      stu.equippedBg = lm.id;
      const newAcc = syncStationAccessories(stu, lm.id);
      saveState();
      syncCurrentStudentToCloud();
      modal.hidden = true;
      render();
      if (window.FungSFX) {
        window.FungSFX.celebrate();
        window.FungSFX.burstConfetti(document.querySelector('.star-pill'), 28);
      }
      showToast(
        newAcc
          ? `恭喜開啟「${lm.stationName || lm.name}」，獲得限定配件「${newAcc.name}」！`
          : `恭喜成功開啟「${lm.stationName || lm.name}」！`,
        true
      );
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
      : '一對一私密對話，直達馮Sir後台';
    const isLargeFont = document.body.classList.contains('large-font');
    const isSfxMuted = Boolean(window.FungSFX && window.FungSFX.isMuted());
    const display = formatStudentDisplay(stu);
    const weeklyDone = stu.weeklySessions || 0;
    const weeklyTarget = stu.weeklyTarget || 3;
    const baseSite =
      ((window.FUNG_CONFIG && window.FUNG_CONFIG.siteBaseUrl) || window.location.href.split('?')[0]).split('?')[0];
    const loginUrl = `${baseSite}?code=${encodeURIComponent(stu.code)}`;

    body.innerHTML = `
      <div class="parent-quick-note">
        ${ico('lock')} 家長專區已啟用長按 2 秒保護鎖，避免學童誤按。
      </div>

      <div class="parent-quick-grid">
        <button type="button" class="parent-quick-card" id="pq-go-parents">
          <span class="parent-quick-ico" style="background:#fef3c7;color:#d97706;">${ico('library')}</span>
          <div style="flex:1;min-width:0;">
            <strong style="font-size:0.98rem;color:var(--ink-900);">言語治療小百科（家長錦囊）</strong>
            <div style="font-size:0.82rem;color:var(--ink-500);margin-top:2px;">家居引導技巧、共讀心法與支援資源連結</div>
          </div>
          <span>${ico('arrow-right')}</span>
        </button>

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

        <section class="parent-pass-box" aria-label="通行證與進度碼管理">
          <div class="parent-pass-head">
            <span class="parent-quick-ico" style="background:#dcfce7;color:#15803d;">${ico('qr')}</span>
            <div style="flex:1;min-width:0;">
              <strong style="font-size:0.98rem;color:var(--ink-900);">通行證／進度碼管理</strong>
              <div style="font-size:0.82rem;color:var(--ink-500);margin-top:2px;">${escapeHtml(display)} · 編號 <strong>${escapeHtml(stu.code)}</strong></div>
            </div>
          </div>

          <div class="parent-pass-stats">
            <span class="portal-tag tag-sun">${ico('calendar')} 本週進度 ${weeklyDone}/${weeklyTarget}</span>
            <span class="portal-tag tag-mint">${ico('star')} 能量星 ${stu.stars || 0}</span>
          </div>

          <p class="parent-pass-hint">可在其他手機或平板掃描二維碼或貼上專屬連結，直接同步同一匿名編號的練習進度。</p>

          <div class="action-row" style="gap:8px;">
            <button type="button" class="btn btn-soft btn-sm" id="pq-copy-pass-link">${ico('ticket')} 複製登入連結</button>
            <button type="button" class="btn btn-outline btn-sm" id="pq-toggle-qr">${ico('qr')} 顯示 QR 通行證</button>
          </div>
          <div id="pq-qr-preview" class="parent-qr-preview" hidden></div>
        </section>
      </div>

      <div class="action-row" style="justify-content:space-between;padding-top:10px;border-top:1px solid var(--border-soft);">
        <div class="action-row">
          <button type="button" class="btn btn-soft btn-sm" id="pq-toggle-font">
            A+ 護眼大字體：${isLargeFont ? '開啟' : '關閉'}
          </button>
          <button type="button" class="btn btn-soft btn-sm" id="pq-toggle-sfx">
            ${ico(isSfxMuted ? 'sound-off' : 'sound-on')} 音效：${isSfxMuted ? '靜音' : '開啟'}
          </button>
        </div>
        <button type="button" class="btn btn-outline btn-sm" id="pq-logout">${ico('logout')} 切換編號／登出</button>
      </div>
    `;

    const bind = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.onclick = fn;
    };
    bind('pq-go-contact', () => { modal.hidden = true; navigate('contact'); });
    bind('pq-go-parents', () => { modal.hidden = true; navigate('parents'); });
    bind('pq-copy-pass-link', () => {
      copyTextWithToast(loginUrl, `已複製編號 ${stu.code} 的專屬登入連結！`);
    });
    bind('pq-toggle-qr', () => {
      const qrBox = document.getElementById('pq-qr-preview');
      const qrBtn = document.getElementById('pq-toggle-qr');
      if (!qrBox || !qrBtn) return;
      const opening = qrBox.hidden;
      qrBox.hidden = !opening;
      if (opening) {
        const qrSvg = window.FungQR ? window.FungQR.buildQrSvg(loginUrl) : '<p style="margin:0;color:var(--ink-500);">QR 碼載入中，請稍後再試。</p>';
        qrBox.innerHTML = `
          <div class="parent-qr-svg">${qrSvg}</div>
          <div class="parent-qr-caption">編號 ${escapeHtml(stu.code)} · 使用相機掃描即可快速登入</div>
        `;
        qrBtn.innerHTML = `${ico('qr')} 隱藏 QR 通行證`;
      } else {
        qrBtn.innerHTML = `${ico('qr')} 顯示 QR 通行證`;
      }
      if (window.FungIcons) window.FungIcons.hydrate(qrBtn);
    });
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

  function openCelebrationModal({ title, subtitle, starsEarned = 0, badgeText = '', keepStayLabel = '留在此頁繼續練習', petReward = null, rewardImage = '' }) {
    const stu = getCurrentStudent();
    if (!stu) return;
    const modal = document.getElementById('celebration-modal');
    const titleEl = document.getElementById('celebration-modal-title');
    const body = document.getElementById('celebration-modal-body');
    if (!modal || !body) return;

    if (celPetTimerId) {
      clearTimeout(celPetTimerId);
      celPetTimerId = null;
    }

    const reward = petReward || lastTaskPetReward || null;
    lastTaskPetReward = null;
    const pc = ensurePetCareState(stu);
    const lvInfo = getPetLevelInfo(stu);
    const dropped = reward && reward.droppedItem ? reward.droppedItem : null;
    const chestReady = canClaimWeeklyChest(stu);
    const curPet = getPetMeta(stu.petId);

    const initSpeech = reward && reward.wokeUp ? '呼⋯聽見你的聲音了！' : '讓我仔細聽你說！';
    const jumpSpeech =
      reward && reward.wokeUp
        ? '謝謝叫醒我！一起加油！'
        : reward && reward.leveledUp
        ? `太棒了！我升到 ${lvInfo.level} 級！`
        : dropped
        ? `送你${dropped.name}，真棒！`
        : '你做得真棒！繼續加油！';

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
        <div class="cel-pet-stage">
          <div class="celebration-actors">
            <div class="celebration-avatar">${window.FungArt.getFungSirMedia('celebrate')}</div>
            <div class="celebration-avatar cel-pet-avatar" id="cel-pet-avatar" style="position:relative;">
              ${window.FungArt.getPetDressedAvatar({ petId: stu.petId, equippedAccessories: pc.equipped, animState: 'listening' })}
              <div class="cel-hearts-burst" id="cel-hearts-burst" hidden>💖 ✨ 💖</div>
            </div>
          </div>
          <div class="pet-speech-bubble" style="justify-content:center;margin:8px auto 0;">
            <span class="pet-speech-text" id="cel-pet-bubble-txt">${escapeHtml(initSpeech)}</span>
            <button type="button" class="pet-speak-btn-sm" id="cel-pet-speak-btn" data-speak-text="${escapeHtml(jumpSpeech)}" aria-label="朗讀寵物鼓勵">${ico('volume')}</button>
          </div>
        </div>
        ${rewardImage ? `<div class="rd-cel-reward-art"><img src="${escapeHtml(rewardImage)}" alt="老師頒發星星盾牌獎章" loading="lazy" decoding="async" onerror="this.parentElement.style.display='none';"></div>` : ''}
        ${badgeText ? `<span class="portal-tag tag-sky" style="margin-top:8px;">${escapeHtml(badgeText)}</span>` : ''}
        <div style="margin-top:6px;display:flex;justify-content:center;gap:6px;flex-wrap:wrap;">
          <span class="celebration-star-pill">
            ${starsEarned > 0 ? `⭐ 獲得 +${starsEarned} 顆語言能量星` : '✨ 今日已領取此關星星 · 重溫滿分！'}
          </span>
          ${
            dropped
              ? `<span class="celebration-star-pill" style="background:#fef3c7;color:#92400e;border-color:#fde68a;">🎁 掉落：${escapeHtml(dropped.icon)} ${escapeHtml(dropped.name)} +1</span>`
              : ''
          }
        </div>
        <p style="margin:6px 0 0;color:var(--ink-700);font-size:0.94rem;">${escapeHtml(subtitle || '')}</p>

        <div class="celebration-station-box" style="background:#fff7ed;border-color:#fed7aa;margin-top:10px;text-align:left;">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.84rem;font-weight:800;color:#9a3412;margin-bottom:5px;">
            <span>${ico('paw')} ${escapeHtml(curPet.name)} · Lv.${lvInfo.level}${reward && reward.leveledUp ? ' 🎉 升級了！' : ''}</span>
            <span>還差 ${lvInfo.remainingTasks} 個任務升級</span>
          </div>
          <div class="progress-track" style="height:10px;">
            <div class="progress-fill" style="width:${lvInfo.pct}%;background:linear-gradient(90deg,#f59e0b,#ec4899);"></div>
          </div>
        </div>

        ${
          chestReady
            ? `
            <div id="cel-chest-wrap" class="pet-chest-banner is-ready" style="margin-top:10px;text-align:center;">
              <div class="pet-chest-thumb" style="margin:0 auto 6px;">${window.FungArt.getMagicChestMedia()}</div>
              <div style="font-weight:800;font-size:0.9rem;color:#92400e;margin-bottom:6px;">
                ${ico('chest')} 本週目標已達成！立即開啟魔法寶箱！
              </div>
              <button type="button" class="btn btn-sun btn-sm" id="cel-open-chest">${ico('chest')} 打開本週魔法寶箱</button>
            </div>
          `
            : ''
        }

        ${stationHTML}
        <div class="action-row" style="justify-content:center;">
          <button type="button" class="btn btn-sun btn-sm" id="cel-go-pet">${ico('paw')} 探望與餵食寵物</button>
          <button type="button" class="btn btn-primary btn-sm" id="cel-go-map">
            ${nextLm && stu.stars >= nextLm.cost ? `${ico('train')} 立即解鎖「${escapeHtml(nextLm.stationName || nextLm.name)}」` : `${ico('train')} 查看港鐵地圖`}
          </button>
          <button type="button" class="btn btn-outline btn-sm" id="cel-stay">${escapeHtml(keepStayLabel)}</button>
        </div>
      </div>
    `;

    const bind = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.onclick = fn;
    };
    bind('cel-pet-speak-btn', () => {
      const el = document.getElementById('cel-pet-speak-btn');
      speakCantonese((el && el.dataset.speakText) || jumpSpeech);
    });
    bind('cel-open-chest', () => {
      const res = openWeeklyMagicChest(stu);
      if (!res) return;
      if (window.FungSFX) {
        window.FungSFX.celebrate();
        window.FungSFX.burstConfetti(document.getElementById('cel-chest-wrap'), 32);
      }
      const wrap = document.getElementById('cel-chest-wrap');
      if (wrap) {
        wrap.classList.remove('is-ready');
        wrap.innerHTML =
          res.type === 'acc'
            ? `<strong style="color:#047857;">🎉 獲得全新配件：「${escapeHtml(res.accessory.name)}」！快去衣櫃幫寵物換上吧！</strong>`
            : `<strong style="color:#047857;">🎁 全配件已集齊！額外獲得 +5 ⭐ 與全套道具 +1！</strong>`;
      }
      render();
    });
    bind('cel-go-pet', () => {
      if (celPetTimerId) { clearTimeout(celPetTimerId); celPetTimerId = null; }
      modal.hidden = true;
      navigate('pet');
    });
    bind('cel-go-map', () => {
      if (celPetTimerId) { clearTimeout(celPetTimerId); celPetTimerId = null; }
      modal.hidden = true;
      navigate('map');
    });
    bind('cel-stay', () => {
      if (celPetTimerId) { clearTimeout(celPetTimerId); celPetTimerId = null; }
      modal.hidden = true;
    });

    celPetTimerId = setTimeout(() => {
      const petEl = document.getElementById('cel-pet-avatar');
      const heartsEl = document.getElementById('cel-hearts-burst');
      const txtEl = document.getElementById('cel-pet-bubble-txt');
      const spkEl = document.getElementById('cel-pet-speak-btn');
      if (petEl) {
        const inner = petEl.querySelector('.pet-dressed-avatar');
        if (inner) {
          inner.classList.remove('is-listening');
          inner.classList.add('is-happy-jump');
        }
        petEl.classList.add('is-happy-jump');
      }
      if (heartsEl) heartsEl.hidden = false;
      if (txtEl) txtEl.textContent = jumpSpeech;
      if (spkEl) spkEl.dataset.speakText = jumpSpeech;
      celPetTimerId = null;
    }, 650);

    if (window.FungIcons) window.FungIcons.hydrate(modal);
    modal.hidden = false;
  }

  function openQrSwitchModal(newCode) {
    const curStu = getCurrentStudent();
    const targetStu = lookupStudentByCode(newCode, { autoCreateTest: true });
    if (!targetStu) {
      showToast(`🔍 掃描到的編號「${newCode}」不存在，維持目前登入帳號。`);
      return;
    }
    if (!curStu || curStu.code === targetStu.code) return;
    const modal = document.getElementById('qr-switch-modal');
    const body = document.getElementById('qr-switch-modal-body');
    if (!modal || !body) return;

    const targetTitle = isStudentOnboarded(targetStu)
      ? formatStudentDisplay(targetStu)
      : `${isTestStudent(targetStu) ? '測試編號' : targetStu.grade} · 首次領養寵物`;

    body.innerHTML = `
      <p style="margin:0 0 12px;color:var(--ink-700);font-size:0.94rem;">
        此裝置目前登入了 <strong>${escapeHtml(formatStudentDisplay(curStu))}</strong>（編號 ${escapeHtml(curStu.code)}）。是否切換至剛掃描的通行證帳號？
      </p>
      <div class="identity-popup" style="margin-bottom:14px;">
        <div class="identity-pet-thumb">${isStudentOnboarded(targetStu) ? window.FungArt.getPetAvatarSVG(targetStu.petId) : window.FungArt.getFungSirMedia('happy')}</div>
        <div style="flex:1;min-width:0;">
          <span class="portal-tag tag-sun">新掃描通行證 · 編號 ${escapeHtml(targetStu.code)}</span>
          <h3 style="margin:6px 0 2px;font-size:1.15rem;color:var(--ink-900);">${escapeHtml(targetTitle)}</h3>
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

  function completeOakvillePractice(payload) {
    const stu = getCurrentStudent();
    if (!stu) return;
    recordCompletedSession(stu);
    markMissionActivityCompleted(stu, 'oakville', 'oakville', '');
    const petReward = grantPetTaskReward(stu, 'oakville');
    const todayKey = getTodayDateHK();
    const starsEarned = claimDailyReward(
      stu,
      `oakville:${todayKey}:${payload.gameId || 'practice'}`,
      4,
      `完成「${payload.gameName || '機械人流暢說話站'}」(${payload.smoothPercent}% 順暢)！`
    );
    syncCurrentStudentToCloud({
      activityType: 'oakville',
      targetId: payload.gameId || 'oakville',
      levelKey: `L${payload.level || 1}`,
      scoreSummary: `${payload.gameName || 'Oakville'} ${payload.smoothPercent}% 順暢 / ${payload.bumpyPercent}% 有啲窒`,
      starsEarned
    });
    saveState();
    updateHeaderUI();
    render();
    if (window.FungSFX) {
      window.FungSFX.celebrate();
      window.FungSFX.burstConfetti(document.querySelector('.star-pill'), 24);
    }
    openCelebrationModal({
      title: '🤖 機械人練習完成！',
      subtitle: `今日「${payload.gameName || 'Oakville'}」自評：${payload.smoothPercent}% 順暢 · ${payload.bumpyPercent}% 有啲窒`,
      starsEarned,
      badgeText: 'Oakville 流暢說話站',
      keepStayLabel: '留在此頁繼續練習',
      petReward,
      rewardImage: './assets/stuttering/reward_cookie.webp'
    });
  }

  // ---------- Main Render & Events ----------
  function render() {
    const main = document.getElementById('main-content');
    if (!main) return;
    if (currentTab === 'login') main.innerHTML = renderLoginGate();
    else if (currentTab === 'onboarding') main.innerHTML = renderOnboardingPage();
    else if (currentTab === 'home') main.innerHTML = renderHome();
    else if (currentTab === 'tasks') main.innerHTML = renderTasksHub();
    else if (currentTab === 'articulation') main.innerHTML = renderArticulation();
    else if (currentTab === 'narrative') main.innerHTML = renderNarrative();
    else if (currentTab === 'complex') main.innerHTML = renderComplexSentences();
    else if (currentTab === 'reading') main.innerHTML = renderReadingTraining();
    else if (currentTab === 'oakville') {
      main.innerHTML = window.OakvilleModule
        ? window.OakvilleModule.renderHTML(getCurrentStudent())
        : '<section class="card"><p>Oakville 模組載入中…</p></section>';
    }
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
        const stu = lookupStudentByCode(loginInputVal, { autoCreateTest: true });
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

    // ---- First-Login Welcome & Pet Adoption Onboarding events ----
    document.querySelectorAll('[data-onboard-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = getPetMeta(btn.dataset.onboardPet);
        onboardingPetId = picked.id;
        onboardingAnimal = picked.animal;
        if (window.FungSFX) window.FungSFX.tap();
        render();
      });
    });

    document.querySelectorAll('[data-onboard-adj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        onboardingAdj = btn.dataset.onboardAdj;
        if (window.FungSFX) window.FungSFX.tap();
        render();
      });
    });

    document.querySelectorAll('[data-onboard-animal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        onboardingAnimal = btn.dataset.onboardAnimal;
        if (window.FungSFX) window.FungSFX.tap();
        render();
      });
    });

    const btnSyncOnboardAnimal = document.getElementById('btn-sync-onboard-animal');
    if (btnSyncOnboardAnimal) {
      btnSyncOnboardAnimal.addEventListener('click', () => {
        onboardingAnimal = getPetMeta(onboardingPetId).animal;
        render();
      });
    }

    const btnCompleteOnboarding = document.getElementById('btn-complete-onboarding');
    if (btnCompleteOnboarding) {
      btnCompleteOnboarding.addEventListener('click', () => {
        const stu = getCurrentStudent();
        if (!stu) return;
        const chosenPet = getPetMeta(onboardingPetId);
        stu.petId = chosenPet.id;
        stu.adjective = onboardingAdj || stu.adjective || '勇敢';
        stu.animal = onboardingAnimal || chosenPet.animal;
        draftAdj = stu.adjective;
        draftAnimal = stu.animal;
        if (!stu.artLevelProgress || typeof stu.artLevelProgress !== 'object') {
          stu.artLevelProgress = {};
        }
        stu.artLevelProgress._onboardingDone = true;
        if (!stu.artLevelProgress._resetEpoch) {
          stu.artLevelProgress._resetEpoch = (window.FUNG_LAUNCH_RESET_EPOCH || 1700000000000);
        }
        stu.lastActive = '剛剛';
        ensureStudentWeekFresh(stu);
        saveState();
        syncCurrentStudentToCloud();
        if (window.FungSFX) {
          window.FungSFX.celebrate();
          window.FungSFX.burstConfetti(btnCompleteOnboarding, 26);
        }
        navigate('home');
        showToast(`🎉 歡迎加入！已領養「${stu.adjective}的${stu.animal}」，現在開始魔法言語旅程吧！`, true);
      });
    }

    const btnOnboardingLogout = document.getElementById('btn-onboarding-logout');
    if (btnOnboardingLogout) {
      btnOnboardingLogout.addEventListener('click', () => logoutToGate());
    }

    document.querySelectorAll('[data-launch-art]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.launchArt || '';
        const isSpecificGroup = Boolean(target && target !== 'articulation');
        artGroupId = isSpecificGroup ? target : state.articulationGroups[0].id;
        const grp = getActiveArtGroup();
        artLevelKey = btn.dataset.launchLevel || grp.levels[0].key;
        artCardIdx = 0;
        artSprintDone = 0;
        artSprintClearCount = 0;
        artTipExpanded = true;
        artTipPinnedByUser = false;
        resetCardRuntimeState();
        artMode = 'practice';
        artSkipPickerOnce = isSpecificGroup;
        navigate('articulation');
      });
    });
    document.querySelectorAll('[data-launch-story]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.launchStory;
        initNarrativeSession(getCurrentStudent(), sid && sid !== 'narrative' ? sid : null);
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
    document.querySelectorAll('[data-launch-reading]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fid = btn.dataset.launchReading;
        if (fid && fid !== 'reading') {
          const stu = getCurrentStudent();
          const fam = getReadingBank().find((f) => f.id === fid);
          if (fam && isFamilyReady(fam)) {
            const mastery = getFamilyMastery(stu, fam);
            const effGames = getEffectiveReadingGames(fam);
            const nextUnfinished = effGames.find((g) => !mastery.stages.includes(g));
            startReadingStage(fid, nextUnfinished || effGames[0]);
            rdSkipHomeOnce = true;
          }
        }
        navigate('reading');
      });
    });
    document.querySelectorAll('[data-launch-oakville]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sub = btn.dataset.launchOakville || 'intro';
        if (window.OakvilleModule && typeof window.OakvilleModule.openTab === 'function') {
          window.OakvilleModule.openTab(sub);
        }
        navigate('oakville');
      });
    });
    if (currentTab === 'oakville' && window.OakvilleModule && typeof window.OakvilleModule.bindEvents === 'function') {
      const mainEl = document.getElementById('main-content');
      if (mainEl) {
        window.OakvilleModule.bindEvents(mainEl, getCurrentStudent(), {
          rerender: render,
          onPracticeComplete: completeOakvillePractice
        });
      }
    }

    // ---- Login Gate & One-Tap / Shared-iPad Remembered Accounts events ----
    document.querySelectorAll('[data-quick-login]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = lookupStudentByCode(btn.dataset.quickLogin, { autoCreateTest: true });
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
          showToast(
            isStudentOnboarded(stu)
              ? `已選取「${formatStudentDisplay(stu)}」，請核對下方寵物後按進入！`
              : `已選取編號 ${stu.code}，請按下方按鈕開始首次領養！`
          );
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
          const stu = digits.length === 5 ? lookupStudentByCode(digits, { autoCreateTest: true }) : null;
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

    document.querySelectorAll('[data-art-open-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        artGroupId = btn.dataset.artOpenGroup;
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
        artMode = 'practice';
        artShowPicker = false;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    const btnArtBackPicker = document.getElementById('btn-art-back-picker');
    if (btnArtBackPicker) {
      btnArtBackPicker.addEventListener('click', () => {
        stopAllPlayback();
        artShowPicker = true;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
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
        const petReward = grantPetTaskReward(stu, 'articulation');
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
          keepStayLabel: '🗣️ 留在此處繼續練習',
          petReward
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

    // ---- Narrative Story Grammar 6-Stage Clinical Engine (v4.1) events ----
    document.querySelectorAll('[data-nar-set-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLv = btn.dataset.narSetLevel === 'full' ? 'full' : 'basic';
        narLevelOverride = nextLv;
        setupNarrativeSelectAndOrder(nextLv);
        narPhase = 'select_elements';
        showToast(`已切換為「${nextLv === 'full' ? '完整（9 元素）' : '基本（7 元素）'}」訓練模式`);
        render();
      });
    });

    const btnSkipWarmup = document.getElementById('btn-nar-skip-warmup');
    if (btnSkipWarmup) {
      btnSkipWarmup.addEventListener('click', () => {
        if (!Array.isArray(narQueue) || narQueue.length === 0) {
          initNarrativeSession(getCurrentStudent());
        }
        narPhase = 'practice';
        narQueueIdx = 0;
        narScaffold = 'base';
        narNextScaffoldPreview = '';
        if (recordingTarget === 'narrative') lastRecordingUrl = null;
        setupPracticeStoryStep(narQueue[0]);
        render();
      });
    }

    // Stage 1: Element Selection
    document.querySelectorAll('[data-nar-pick-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.narPickCard;
        const cfg = getNarrativeConfig();
        const dist = (cfg.distractors || []).find((d) => d.key === key);
        if (dist) {
          narWrongDistractorKey = key;
          showToast(`💡 ${dist.hint}`);
          render();
          setTimeout(() => {
            if (narWrongDistractorKey === key) {
              narWrongDistractorKey = null;
              const wrongEl = document.querySelector(`[data-nar-pick-card="${key}"]`);
              if (wrongEl) wrongEl.classList.remove('is-wrong-shake');
            }
          }, 620);
          return;
        }
        if (!narSelectedElKeys.has(key)) {
          narSelectedElKeys.add(key);
          if (window.FungSFX) window.FungSFX.gem(narSelectedElKeys.size);
          const lvEls = getLevelElements(getNarrativeLevel(getCurrentStudent()));
          if (narSelectedElKeys.size === lvEls.length) {
            showToast('🎉 太棒了！你已找出全部故事元素！', true);
          }
          render();
        }
      });
    });

    const btnNarToOrder = document.getElementById('btn-nar-to-order');
    if (btnNarToOrder) {
      btnNarToOrder.addEventListener('click', () => {
        const lv = getNarrativeLevel(getCurrentStudent());
        const lvEls = getLevelElements(lv);
        if (narSelectedElKeys.size < lvEls.length) {
          showToast(`請先選出全部 ${lvEls.length} 個故事元素！`);
          return;
        }
        narOrderSlots = new Array(lvEls.length).fill(null);
        narOrderTray = shuffleArray(lvEls.map((e) => e.key));
        narSelectedTrayKey = null;
        narOrderChecked = false;
        narPhase = 'order_elements';
        render();
      });
    }

    // Stage 2: Element Ordering (Tap + Drag-and-Drop across Setting / Event / Feeling)
    const placeElementIntoSlot = (elKey, slotIdx) => {
      if (!elKey || slotIdx < 0 || slotIdx >= narOrderSlots.length) return;
      const existingIdx = narOrderSlots.indexOf(elKey);
      if (existingIdx !== -1) narOrderSlots[existingIdx] = null;
      narOrderTray = narOrderTray.filter((k) => k !== elKey);
      const displaced = narOrderSlots[slotIdx];
      if (displaced && displaced !== elKey) {
        narOrderTray.push(displaced);
      }
      narOrderSlots[slotIdx] = elKey;
      narSelectedTrayKey = null;
      narOrderChecked = false;
      if (window.FungSFX) window.FungSFX.tap();
      render();
    };

    document.querySelectorAll('[data-tray-pick]').forEach((card) => {
      card.addEventListener('click', () => {
        const key = card.dataset.trayPick;
        narSelectedTrayKey = narSelectedTrayKey === key ? null : key;
        render();
      });
      card.addEventListener('dragstart', (e) => {
        if (e.dataTransfer) {
          e.dataTransfer.setData('text/plain', card.dataset.trayPick);
          e.dataTransfer.effectAllowed = 'move';
        }
      });
    });

    document.querySelectorAll('[data-slot-idx]').forEach((slotEl) => {
      const slotIdx = Number(slotEl.dataset.slotIdx);
      slotEl.addEventListener('click', () => {
        if (narSelectedTrayKey) {
          placeElementIntoSlot(narSelectedTrayKey, slotIdx);
          return;
        }
        const curKey = narOrderSlots[slotIdx];
        if (curKey) {
          narOrderSlots[slotIdx] = null;
          if (!narOrderTray.includes(curKey)) narOrderTray.push(curKey);
          narOrderChecked = false;
          render();
        } else {
          showToast('請先點選下方的故事元素卡，再輕按此格放入！');
        }
      });
      slotEl.addEventListener('dragstart', (e) => {
        const curKey = narOrderSlots[slotIdx];
        if (curKey && e.dataTransfer) {
          e.dataTransfer.setData('text/plain', curKey);
          e.dataTransfer.effectAllowed = 'move';
        }
      });
      slotEl.addEventListener('dragover', (e) => {
        e.preventDefault();
        slotEl.classList.add('is-drag-over');
      });
      slotEl.addEventListener('dragleave', () => {
        slotEl.classList.remove('is-drag-over');
      });
      slotEl.addEventListener('drop', (e) => {
        e.preventDefault();
        slotEl.classList.remove('is-drag-over');
        const droppedKey = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
        if (droppedKey) placeElementIntoSlot(droppedKey, slotIdx);
      });
    });

    const trayDropArea = document.getElementById('sg-order-tray');
    if (trayDropArea) {
      trayDropArea.addEventListener('dragover', (e) => { e.preventDefault(); });
      trayDropArea.addEventListener('drop', (e) => {
        e.preventDefault();
        const droppedKey = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
        if (!droppedKey) return;
        const idx = narOrderSlots.indexOf(droppedKey);
        if (idx !== -1) {
          narOrderSlots[idx] = null;
          if (!narOrderTray.includes(droppedKey)) narOrderTray.push(droppedKey);
          narOrderChecked = false;
          render();
        }
      });
    }

    const isSlotCorrectAt = (slotIdx, key, lv) => {
      if (!key) return false;
      if (slotIdx < 3) return key === 'time' || key === 'place' || key === 'character';
      const eventExpected = lv === 'full'
        ? ['cause', 'reaction', 'plan', 'attempt', 'result']
        : ['cause', 'attempt', 'result'];
      const eventOffset = slotIdx - 3;
      if (eventOffset >= 0 && eventOffset < eventExpected.length) {
        return key === eventExpected[eventOffset];
      }
      return slotIdx === 3 + eventExpected.length && key === 'feeling';
    };

    const btnCheckElOrder = document.getElementById('btn-nar-check-el-order');
    if (btnCheckElOrder) {
      btnCheckElOrder.addEventListener('click', () => {
        const lv = getNarrativeLevel(getCurrentStudent());
        if (narOrderSlots.some((k) => !k)) {
          showToast('請先把全部故事元素放進「背景」、「事件」、「心情」格子內！');
          return;
        }
        narOrderChecked = true;
        const settingSet = new Set(narOrderSlots.slice(0, 3));
        const settingValid = settingSet.has('time') && settingSet.has('place') && settingSet.has('character');
        const restValid = narOrderSlots.every((k, idx) => idx < 3 || isSlotCorrectAt(idx, k, lv));
        if (settingValid && restValid) {
          if (window.FungSFX) {
            window.FungSFX.celebrate();
            window.FungSFX.burstConfetti(btnCheckElOrder, 24);
          }
          narDemoProbed = {};
          narDemoOpenPromptKey = null;
          narDemoScriptOpen = false;
          narParentTicks = {};
          narCurrentAttempt = 1;
          narPhase = 'demo_probe';
          showToast('✨ 太棒了！故事元素順序完全正確，進入示範故事！', true);
        } else {
          showToast('💡 紅色邊框的位置未正確，先想一想故事的「背景 → 起因⋯經過⋯結果 → 心情」順序！');
        }
        render();
      });
    }

    const btnAutoElOrder = document.getElementById('btn-nar-auto-el-order');
    if (btnAutoElOrder) {
      btnAutoElOrder.addEventListener('click', () => {
        const lvEls = getLevelElements(getNarrativeLevel(getCurrentStudent()));
        narOrderSlots = lvEls.map((e) => e.key);
        narOrderTray = [];
        narSelectedTrayKey = null;
        narOrderChecked = true;
        showToast('✨ 馮Sir已示範正確順序，一起細看「背景 → 事件 → 心情」吧！');
        render();
      });
    }

    const btnNarToDemo = document.getElementById('btn-nar-to-demo');
    if (btnNarToDemo) {
      btnNarToDemo.addEventListener('click', () => {
        narDemoProbed = {};
        narDemoOpenPromptKey = null;
        narDemoScriptOpen = false;
        narParentTicks = {};
        narCurrentAttempt = 1;
        narPhase = 'demo_probe';
        render();
      });
    }

    const btnToggleDemoScript = document.getElementById('btn-toggle-demo-script');
    if (btnToggleDemoScript) {
      btnToggleDemoScript.addEventListener('click', () => {
        narDemoScriptOpen = !narDemoScriptOpen;
        render();
        if (window.FungSFX) window.FungSFX.tap();
      });
    }

    const btnTogglePracticeScript = document.getElementById('btn-toggle-practice-script');
    if (btnTogglePracticeScript) {
      btnTogglePracticeScript.addEventListener('click', () => {
        narPracticeScriptOpen = !narPracticeScriptOpen;
        render();
        if (window.FungSFX) window.FungSFX.tap();
      });
    }

    // Stage 3: Demo Probe (inline prompt toggle + flying energy injection)
    document.querySelectorAll('[data-nar-probe-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.narProbeToggle;
        const meta = getElementMeta(key);
        narDemoOpenPromptKey = narDemoOpenPromptKey === key ? null : key;
        document.querySelectorAll('[data-nar-probe-panel]').forEach((panelEl) => {
          const pKey = panelEl.dataset.narProbePanel;
          panelEl.hidden = pKey !== narDemoOpenPromptKey;
        });
        document.querySelectorAll('[data-nar-probe-toggle]').forEach((tBtn) => {
          const active = tBtn.dataset.narProbeToggle === narDemoOpenPromptKey;
          tBtn.setAttribute('aria-expanded', String(active));
        });
        if (narDemoOpenPromptKey === key && meta) {
          speakCantonese(meta.probingQuestion, 0.9);
        }
      });
    });

    document.querySelectorAll('[data-nar-probe-tick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.narProbeTick;
        if (narDemoProbed[key]) return;
        narDemoProbed[key] = true;
        const rowEl = btn.closest('.sg-probe-item');
        if (rowEl) rowEl.classList.add('is-probed');
        btn.classList.remove('btn-outline');
        btn.classList.add('btn-mint');
        btn.innerHTML = `${ico('check-circle')} 已回答 ✓`;
        if (window.FungIcons) window.FungIcons.hydrate(btn);

        const lvEls = getLevelElements(getNarrativeLevel(getCurrentStudent()));
        const doneCount = lvEls.filter((e) => narDemoProbed[e.key]).length;
        const total = lvEls.length;
        const fillEl = document.getElementById('nar-energy-bar-fill');
        const proceedBtn = document.getElementById('btn-demo-to-tell');

        launchEnergyOrb(btn, fillEl || proceedBtn);
        if (window.FungSFX) window.FungSFX.gem(doneCount);

        setTimeout(() => {
          const latestLvEls = getLevelElements(getNarrativeLevel(getCurrentStudent()));
          const latestTotal = latestLvEls.length;
          const latestDone = latestLvEls.filter((e) => narDemoProbed[e.key]).length;
          const latestPct = Math.round((latestDone / Math.max(1, latestTotal)) * 100);
          const freshFill = document.getElementById('nar-energy-bar-fill');
          const freshLabel = document.getElementById('nar-energy-count-label');
          const freshProceed = document.getElementById('btn-demo-to-tell');
          if (freshFill) {
            freshFill.style.width = `${latestPct}%`;
            freshFill.classList.add('is-pulsing');
            setTimeout(() => freshFill.classList.remove('is-pulsing'), 380);
          }
          if (freshLabel) {
            freshLabel.textContent = `已注入故事能量：${latestDone} / ${latestTotal}`;
          }
          if (latestDone >= latestTotal && freshProceed && freshProceed.disabled) {
            freshProceed.disabled = false;
            freshProceed.classList.remove('btn-soft');
            freshProceed.classList.add('btn-sun');
            freshProceed.innerHTML = `${ico('sparkles')} 能量已注滿！試講示範故事 ${ico('arrow-right')}`;
            if (window.FungIcons) window.FungIcons.hydrate(freshProceed);
            if (window.FungSFX) window.FungSFX.celebrate();
            showToast('⚡ 全部故事能量已注入！準備好試說完整故事了！', true);
          }
        }, 320);
      });
    });

    const btnDemoToTell = document.getElementById('btn-demo-to-tell');
    if (btnDemoToTell) {
      btnDemoToTell.addEventListener('click', () => {
        narParentTicks = {};
        narAttempt1Used = [];
        narAttempt1Missed = [];
        narCurrentAttempt = 1;
        if (recordingTarget === 'narrative') lastRecordingUrl = null;
        narPhase = 'demo_tell';
        render();
      });
    }

    // Practice Base/DS1: Tap element card directly to hear probing question audio
    document.querySelectorAll('[data-speak-el-probe]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const meta = getElementMeta(btn.dataset.speakElProbe);
        if (meta) speakCantonese(meta.probingQuestion, 0.9);
      });
    });

    // Parent / Student Element Usage Tick (in-place toggle so recording never interrupts)
    document.querySelectorAll('[data-nar-parent-tick]').forEach((el) => {
      const handleTick = () => {
        const key = el.dataset.narParentTick;
        const nextVal = !narParentTicks[key];
        narParentTicks[key] = nextVal;
        if (el.tagName === 'INPUT') {
          el.checked = nextVal;
          const tile = el.closest('.nar-textonly-chip');
          if (tile) tile.classList.toggle('is-ticked', nextVal);
        } else {
          el.classList.toggle('is-ticked', nextVal);
          el.setAttribute('aria-pressed', String(nextVal));
          const markSpan = el.querySelector('[data-tick-mark]');
          if (markSpan) markSpan.textContent = nextVal ? '✓ 已運用' : '未點選';
        }
        const lvEls = getLevelElements(getNarrativeLevel(getCurrentStudent()));
        const tickedTotal = lvEls.filter((item) => narParentTicks[item.key]).length;
        const counterEl = document.getElementById('nar-ticked-count');
        if (counterEl) counterEl.textContent = `已記錄元素：${tickedTotal} / ${lvEls.length}`;
        if (window.FungSFX) window.FungSFX.tap();
      };
      if (el.tagName === 'INPUT') {
        el.addEventListener('change', handleTick);
      } else {
        el.addEventListener('click', handleTick);
      }
    });

    // 3...2...1 Countdown Voice Recorder
    const btnNarRec321 = document.getElementById('btn-nar-rec-321');
    if (btnNarRec321) {
      btnNarRec321.addEventListener('click', () => {
        if (isRecording && recordingTarget === 'narrative') {
          toggleLocalRecord('narrative');
          return;
        }
        if (narRecCountdown > 0) {
          clearNarTimers();
          const badge = document.getElementById('nar-rec-countdown-badge');
          if (badge) badge.hidden = true;
          btnNarRec321.innerHTML = `${ico('mic')} 倒數 3-2-1 開始錄音`;
          if (window.FungIcons) window.FungIcons.hydrate(btnNarRec321);
          return;
        }
        narRecCountdown = 3;
        const badge = document.getElementById('nar-rec-countdown-badge');
        if (badge) {
          badge.hidden = false;
          badge.textContent = '⏱️ 準備：3⋯';
        }
        btnNarRec321.innerHTML = `${ico('stop')} 取消倒數`;
        if (window.FungIcons) window.FungIcons.hydrate(btnNarRec321);
        if (window.FungSFX) window.FungSFX.tap();

        narRecCountdownTimerId = setInterval(() => {
          narRecCountdown -= 1;
          if (narRecCountdown > 0) {
            if (badge) badge.textContent = `⏱️ 準備：${narRecCountdown}⋯`;
            if (window.FungSFX) window.FungSFX.tap();
          } else {
            clearInterval(narRecCountdownTimerId);
            narRecCountdownTimerId = null;
            narRecCountdown = 0;
            if (badge) badge.hidden = true;
            toggleLocalRecord('narrative');
          }
        }, 650);
      });
    }

    // Finish Telling ("我已經說完故事了！")
    const btnNarDoneTelling = document.getElementById('btn-nar-done-telling');
    if (btnNarDoneTelling) {
      btnNarDoneTelling.addEventListener('click', () => {
        clearNarTimers();
        const wasRecording = isRecording && recordingTarget === 'narrative';
        if (wasRecording) {
          recordingCancelled = false;
          isRecording = false;
          clearRecordingTimers();
          if (mediaRecorder && mediaRecorder.state !== 'inactive') {
            try { mediaRecorder.stop(); } catch (e) {}
          }
        }
        const stu = getCurrentStudent();
        const lv = getNarrativeLevel(stu);
        const lvEls = getLevelElements(lv);
        const usedKeys = lvEls.filter((e) => narParentTicks[e.key]).map((e) => e.key);
        const missingKeys = lvEls.filter((e) => !narParentTicks[e.key]).map((e) => e.key);
        const isDemo = narPhase === 'demo_tell' || narPhase === 'demo_retry';
        const story = isDemo ? getNarrativeConfig().demoStory : getActivePracticeStory();

        if (narCurrentAttempt === 1) {
          narAttempt1Used = usedKeys;
          narAttempt1Missed = missingKeys;
          if (window.FungSFX) {
            window.FungSFX.celebrate();
            window.FungSFX.burstConfetti(btnNarDoneTelling, 28);
          }
          if (missingKeys.length === 0) {
            // All elements used on Attempt 1!
            if (isDemo) {
              recordNarrativeGrammarAttempt(stu, {
                story, isDemo: true, level: lv, scaffold: 'Demo', attempt: 1, usedKeys, missingKeys, starsEarned: 0
              });
              narPhase = 'demo_done';
            } else {
              completeCurrentPracticeStory(stu, story, lv, usedKeys, missingKeys, 1);
            }
          } else {
            recordNarrativeGrammarAttempt(stu, {
              story, isDemo, level: lv, scaffold: isDemo ? 'Demo' : narScaffold, attempt: 1, usedKeys, missingKeys, starsEarned: 0
            });
            if (isDemo) narPhase = 'demo_feedback';
            else narStoryStage = 'feedback';
          }
        } else {
          // Attempt 2 (Retry with cue words)
          if (window.FungSFX) {
            window.FungSFX.celebrate();
            window.FungSFX.burstConfetti(btnNarDoneTelling, 24);
          }
          if (isDemo) {
            recordNarrativeGrammarAttempt(stu, {
              story, isDemo: true, level: lv, scaffold: 'Demo-Cue', attempt: 2, usedKeys, missingKeys, starsEarned: 0
            });
            narPhase = 'demo_done';
          } else {
            completeCurrentPracticeStory(stu, story, lv, usedKeys, missingKeys, 2);
          }
        }
        render();
      });
    }

    const btnNarRetryCues = document.getElementById('btn-nar-retry-cues');
    if (btnNarRetryCues) {
      btnNarRetryCues.addEventListener('click', () => {
        narCurrentAttempt = 2;
        narParentTicks = {};
        if (narPhase === 'demo_feedback') {
          narPhase = 'demo_retry';
        } else {
          narStoryStage = 'retry';
        }
        render();
      });
    }

    const btnNarDemoStartPractice = document.getElementById('btn-nar-demo-start-practice');
    if (btnNarDemoStartPractice) {
      btnNarDemoStartPractice.addEventListener('click', () => {
        const stu = getCurrentStudent();
        if (stu) {
          if (!stu.artLevelProgress) stu.artLevelProgress = {};
          stu.artLevelProgress._narWarmupDate = getTodayDateHK();
          saveState();
        }
        if (!Array.isArray(narQueue) || narQueue.length === 0) {
          initNarrativeSession(stu);
        }
        narPhase = 'practice';
        narQueueIdx = 0;
        narScaffold = 'base';
        narNextScaffoldPreview = '';
        if (recordingTarget === 'narrative') lastRecordingUrl = null;
        setupPracticeStoryStep(narQueue[0]);
        render();
      });
    }

    // Practice free-mode story selector & panel ordering
    document.querySelectorAll('[data-nar-free-story]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.narFreeStory;
        if (!sid) return;
        const existIdx = narQueue.indexOf(sid);
        if (existIdx !== -1) {
          narQueueIdx = existIdx;
        } else {
          narQueue[narQueueIdx] = sid;
        }
        narPhase = 'practice';
        if (recordingTarget === 'narrative') lastRecordingUrl = null;
        setupPracticeStoryStep(sid);
        render();
      });
    });

    document.querySelectorAll('[data-nar-swap-panel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.narSwapPanel);
        if (selectedSwapIndex === null) selectedSwapIndex = idx;
        else if (selectedSwapIndex === idx) selectedSwapIndex = null;
        else {
          const tmp = narOrder[selectedSwapIndex];
          narOrder[selectedSwapIndex] = narOrder[idx];
          narOrder[idx] = tmp;
          selectedSwapIndex = null;
          orderChecked = false;
        }
        render();
      });
    });

    document.querySelectorAll('[data-nar-move-panel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.narMovePanel);
        const target = idx + Number(btn.dataset.dir);
        if (target >= 0 && target < narOrder.length) {
          const tmp = narOrder[idx];
          narOrder[idx] = narOrder[target];
          narOrder[target] = tmp;
          orderChecked = false;
          render();
        }
      });
    });

    const enterStoryTellAfterOrder = () => {
      if (recordingTarget === 'narrative') lastRecordingUrl = null;
      narParentTicks = {};
      narCurrentAttempt = 1;
      narAttempt1Used = [];
      narAttempt1Missed = [];
      if (narScaffold === 'IS1') {
        narStoryStage = 'is1_flash';
        narIs1Countdown = 10;
        clearNarTimers();
        speakCantonese('記得運用所有故事元素呀！', 0.92);
        render();
        narIs1TimerId = setInterval(() => {
          narIs1Countdown -= 1;
          const numEl = document.getElementById('nar-is1-sec');
          const barEl = document.getElementById('nar-is1-bar-fill');
          if (numEl) numEl.textContent = String(Math.max(0, narIs1Countdown));
          if (barEl) barEl.style.width = `${Math.max(0, Math.round((narIs1Countdown / 10) * 100))}%`;
          if (narIs1Countdown <= 0) {
            clearNarTimers();
            narStoryStage = 'tell';
            render();
          }
        }, 1000);
      } else {
        narStoryStage = 'tell';
        render();
        if (narScaffold === 'IS2') {
          speakCantonese('記得運用所有故事元素呀！', 0.92);
        }
      }
    };

    const btnCheckPanelOrder = document.getElementById('btn-nar-check-panel-order');
    if (btnCheckPanelOrder) {
      btnCheckPanelOrder.addEventListener('click', () => {
        const story = getActivePracticeStory();
        orderChecked = true;
        const allCorrect = narOrder.every((pid, idx) => {
          const p = story.panels.find((x) => x.id === pid);
          return p && p.order === idx + 1;
        });
        if (allCorrect) {
          if (window.FungSFX) window.FungSFX.success();
          showToast('✨ 圖卡順序完全正確！開始準備說故事！', true);
          enterStoryTellAfterOrder();
        } else {
          showToast('💡 綠色邊框表示位置正確，請再調整其餘圖畫次序！');
          render();
        }
      });
    }

    const btnAutoPanelOrder = document.getElementById('btn-nar-auto-panel-order');
    if (btnAutoPanelOrder) {
      btnAutoPanelOrder.addEventListener('click', () => {
        const story = getActivePracticeStory();
        narOrder = [...story.panels].sort((a, b) => a.order - b.order).map((p) => p.id);
        orderChecked = true;
        showToast('✨ 馮Sir已協助排好順序！準備就緒即可開始！');
        render();
      });
    }

    const btnIs1CloseNow = document.getElementById('btn-nar-is1-close-now');
    if (btnIs1CloseNow) {
      btnIs1CloseNow.addEventListener('click', () => {
        clearNarTimers();
        narStoryStage = 'tell';
        render();
      });
    }

    const btnNarNextStory = document.getElementById('btn-nar-next-story');
    if (btnNarNextStory) {
      btnNarNextStory.addEventListener('click', () => {
        clearNarTimers();
        if (recordingTarget === 'narrative') lastRecordingUrl = null;
        const transition = getNextScaffoldForAttempt1(narScaffold, narAttempt1Missed.length === 0);
        narScaffold = transition.nextScaffold;
        narNextScaffoldPreview = '';
        if (narQueueIdx < narQueue.length - 1) {
          narQueueIdx += 1;
          setupPracticeStoryStep(narQueue[narQueueIdx]);
        } else {
          narPhase = 'session_summary';
          if (window.FungSFX) {
            window.FungSFX.celebrate();
            window.FungSFX.burstConfetti(null, 36);
          }
        }
        render();
      });
    }

    const btnNarRestart = document.getElementById('btn-nar-restart-session');
    if (btnNarRestart) {
      btnNarRestart.addEventListener('click', () => {
        initNarrativeSession(getCurrentStudent());
        render();
      });
    }

    document.querySelectorAll('[data-speak-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => speakCantonese(btn.dataset.speakPrompt, 0.9));
    });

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

    // ---- Dual-Track 5-Tier ARA Word Recognition v2 (魔法認讀訓練) ----
    document.querySelectorAll('[data-admin-rd-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const formEl = document.getElementById('admin-assign-form');
        const nextFilter = btn.dataset.adminRdFilter || 'ALL';
        adminRdFilter = nextFilter;
        // Toggle hidden attributes in-place so unsaved checkboxes in all groups remain intact
        if (formEl) {
          const rdBank = getReadingBank().filter(isFamilyReady);
          rdBank.forEach((f) => {
            const cb = formEl.querySelector(`input[name="assign-target"][value="rd-${f.id}"]`);
            const row = cb ? cb.closest('.assign-art-item') : null;
            if (!row) return;
            const matches =
              nextFilter === 'ALL' ||
              (nextFilter === 'L12' && f.track === 'ARA' && Number(f.araTier) <= 2) ||
              (nextFilter === 'L34' && f.track === 'ARA' && Number(f.araTier) >= 3) ||
              (nextFilter === 'TRACK_B' && f.track === 'SEMANTIC_ONLY');
            row.hidden = !matches;
          });
          formEl.querySelectorAll('[data-admin-rd-filter]').forEach((b) => {
            const active = b.dataset.adminRdFilter === nextFilter;
            b.classList.toggle('btn-primary', active);
            b.classList.toggle('btn-outline', !active);
          });
        }
      });
    });

    document.querySelectorAll('[data-rd-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        rdActiveTrack = btn.dataset.rdTrack === 'SEMANTIC_ONLY' ? 'SEMANTIC_ONLY' : 'ARA';
        render();
      });
    });

    document.querySelectorAll('[data-rd-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        rdLevelFilter = btn.dataset.rdLevel || 'ALL';
        render();
      });
    });

    const btnRdDual = document.getElementById('btn-rd-toggle-dual');
    if (btnRdDual) {
      btnRdDual.addEventListener('click', () => {
        rdDualColor = !rdDualColor;
        render();
      });
    }

    const btnRdJp = document.getElementById('btn-rd-toggle-jp');
    if (btnRdJp) {
      btnRdJp.addEventListener('click', () => {
        rdShowJyutping = !rdShowJyutping;
        render();
      });
    }

    document.querySelectorAll('[data-rd-open-family]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fid = btn.dataset.rdOpenFamily;
        const fam = getReadingBank().find((f) => f.id === fid);
        if (!isFamilyReady(fam)) return;
        const stu = getCurrentStudent();
        const mastery = getFamilyMastery(stu, fam);
        const effGames = getEffectiveReadingGames(fam);
        const nextUnfinished = effGames.find((g) => !mastery.stages.includes(g));
        startReadingStage(fid, nextUnfinished || effGames[0]);
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    const btnRdBack = document.getElementById('btn-rd-back');
    if (btnRdBack) {
      btnRdBack.addEventListener('click', () => {
        stopAllPlayback();
        rdActiveFamilyId = null;
        rdStageSummary = null;
        render();
      });
    }

    const btnRdBackDone = document.getElementById('btn-rd-back-done');
    if (btnRdBackDone) {
      btnRdBackDone.addEventListener('click', () => {
        stopAllPlayback();
        rdActiveFamilyId = null;
        rdStageSummary = null;
        render();
      });
    }

    document.querySelectorAll('[data-rd-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!rdActiveFamilyId) return;
        startReadingStage(rdActiveFamilyId, btn.dataset.rdStage);
        render();
      });
    });

    // op_flash handlers
    const btnRdBaseReady = document.getElementById('btn-rd-base-ready');
    if (btnRdBaseReady) {
      btnRdBaseReady.addEventListener('click', () => {
        rdBaseSoundAck = true;
        render();
      });
    }

    const btnRdFlashTimer = document.getElementById('btn-rd-flash-timer');
    if (btnRdFlashTimer) {
      btnRdFlashTimer.addEventListener('click', () => {
        rdFlashNoTimer = !rdFlashNoTimer;
        render();
      });
    }

    const btnRdFlashReveal = document.getElementById('btn-rd-flash-reveal');
    if (btnRdFlashReveal) {
      btnRdFlashReveal.addEventListener('click', () => {
        const fam = getActiveReadingFamily();
        const item = getCurrentReadingItem(fam);
        if (!fam || !item) return;
        rdFlashRevealed = true;
        if (window.FungSFX) window.FungSFX.success();
        render();
        speakCantonese(item.word, 0.88);
      });
    }

    const btnRdFlashNext = document.getElementById('btn-rd-flash-next');
    if (btnRdFlashNext) {
      btnRdFlashNext.addEventListener('click', () => {
        const fam = getActiveReadingFamily();
        if (!fam) return;
        const totalQ = fam.items.length;
        if (rdQuestionIdx + 1 < totalQ) {
          rdQuestionIdx += 1;
          prepareNextReadingQuestion(fam);
          render();
        } else {
          finishReadingStageAndCelebrate(fam, totalQ, totalQ);
        }
      });
    }

    // irc_reveal handlers
    const btnRdIrcStep = document.getElementById('btn-rd-irc-step');
    if (btnRdIrcStep) {
      btnRdIrcStep.addEventListener('click', () => {
        rdIrcStep = 1;
        render();
      });
    }

    const btnRdIrcDone = document.getElementById('btn-rd-irc-done');
    if (btnRdIrcDone) {
      btnRdIrcDone.addEventListener('click', () => {
        const fam = getActiveReadingFamily();
        if (!fam) return;
        finishReadingStageAndCelebrate(fam, 1, 1);
      });
    }

    // trap_alert handler (Track B)
    const btnRdTrapAck = document.getElementById('btn-rd-trap-ack');
    if (btnRdTrapAck) {
      btnRdTrapAck.addEventListener('click', () => {
        const fam = getActiveReadingFamily();
        if (!fam) return;
        finishReadingStageAndCelebrate(fam, 1, 1);
      });
    }

    // sound_sort & track_splitter handlers (tap-to-select + HTML5 drag-and-drop)
    const tryPlaceSortedChar = (charVal, bucketKey, mode) => {
      const fam = getActiveReadingFamily();
      if (!fam || !charVal) return;
      const item = (fam.items || []).find((it) => it.char === charVal);
      if (!item) return;
      let isMatch = false;
      if (mode === 'sort') {
        const coreCluster = (fam.soundClusters || [])[0];
        const expected = (!coreCluster || item.clusterId === coreCluster.clusterId) ? 'core' : 'egg';
        isMatch = bucketKey === expected;
      } else {
        const clusters = Array.isArray(fam.soundClusters) ? fam.soundClusters : [];
        const expected = clusters.length > 0 ? item.clusterId : 'default';
        isMatch = bucketKey === expected;
      }
      if (isMatch) {
        rdSortedMap[charVal] = bucketKey;
        rdSortSelectedChar = null;
        rdSortWrongKey = '';
        if (window.FungSFX) window.FungSFX.success();
        render();
        speakCantonese(item.word, 0.88);
      } else {
        rdSortWrongKey = bucketKey;
        if (window.FungSFX) window.FungSFX.tap();
        showToast('再聽一次讀音，試試另一個籃子／支線吧！');
        render();
        setTimeout(() => {
          if (rdSortWrongKey === bucketKey) {
            rdSortWrongKey = '';
            const badEl = document.querySelector(`[data-rd-drop-bucket="${bucketKey}"]`);
            if (badEl) badEl.classList.remove('is-wrong');
          }
        }, 450);
      }
    };

    document.querySelectorAll('[data-rd-sort-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ch = btn.dataset.rdSortSelect;
        rdSortSelectedChar = rdSortSelectedChar === ch ? null : ch;
        rdSortWrongKey = '';
        render();
      });
    });

    document.querySelectorAll('[data-rd-sort-bucket]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!rdSortSelectedChar) {
          showToast('請先點選上方一張字卡，再點選對應籃子！');
          return;
        }
        tryPlaceSortedChar(rdSortSelectedChar, btn.dataset.rdSortBucket, 'sort');
      });
    });

    document.querySelectorAll('[data-rd-branch-bucket]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!rdSortSelectedChar) {
          showToast('請先點選上方一張漢字車票，再點選港鐵支線！');
          return;
        }
        tryPlaceSortedChar(rdSortSelectedChar, btn.dataset.rdBranchBucket, 'branch');
      });
    });

    document.querySelectorAll('[data-rd-sort-card]').forEach((el) => {
      el.addEventListener('dragstart', (e) => {
        const ch = el.dataset.rdSortCard;
        rdSortSelectedChar = ch;
        if (e.dataTransfer) {
          e.dataTransfer.setData('text/plain', ch);
          e.dataTransfer.effectAllowed = 'move';
        }
      });
    });

    document.querySelectorAll('[data-rd-drop-bucket]').forEach((el) => {
      el.addEventListener('dragover', (e) => {
        e.preventDefault();
        el.classList.add('is-drag-over');
      });
      el.addEventListener('dragleave', () => {
        el.classList.remove('is-drag-over');
      });
      el.addEventListener('drop', (e) => {
        e.preventDefault();
        el.classList.remove('is-drag-over');
        const ch = (e.dataTransfer && e.dataTransfer.getData('text/plain')) || rdSortSelectedChar;
        const mode = el.dataset.rdSortBucket ? 'sort' : 'branch';
        tryPlaceSortedChar(ch, el.dataset.rdDropBucket, mode);
      });
    });

    const btnRdSortDone = document.getElementById('btn-rd-sort-done');
    if (btnRdSortDone) {
      btnRdSortDone.addEventListener('click', () => {
        const fam = getActiveReadingFamily();
        if (!fam) return;
        finishReadingStageAndCelebrate(fam, fam.items.length, fam.items.length);
      });
    }

    // radical_match handler (Track B: ONLY auto-play word after correct synthesis)
    document.querySelectorAll('[data-rd-pick-radical]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (rdSolved) return;
        const fam = getActiveReadingFamily();
        const item = getCurrentReadingItem(fam);
        if (!fam || !item) return;
        const pickedRad = btn.dataset.rdPickRadical;
        if (pickedRad === item.radical) {
          rdSolved = true;
          rdRadicalWrong = '';
          if (!rdHadWrongOnCurrent) rdCorrectFirstTry += 1;
          if (window.FungSFX) window.FungSFX.success();
          render();
          speakCantonese(item.word, 0.9);
        } else {
          rdRadicalWrong = pickedRad;
          rdHadWrongOnCurrent = true;
          if (window.FungSFX) window.FungSFX.tap();
          render();
        }
      });
    });

    // Generic char option picker (op_listen, os_combine, ps_fill, whole_word_context)
    document.querySelectorAll('[data-rd-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (rdSolved) return;
        const fam = getActiveReadingFamily();
        const item = getCurrentReadingItem(fam);
        if (!fam || !item) return;
        const picked = btn.dataset.rdPick;
        rdPickedChar = picked;
        if (picked === item.char) {
          rdSolved = true;
          rdWrongChar = null;
          if (!rdHadWrongOnCurrent) rdCorrectFirstTry += 1;
          if (window.FungSFX) window.FungSFX.success();
          render();
          speakCantonese(item.word, 0.9);
        } else {
          rdWrongChar = picked;
          rdHadWrongOnCurrent = true;
          if (window.FungSFX) window.FungSFX.tap();
          render();
        }
      });
    });

    const btnRdNext = document.getElementById('btn-rd-next');
    if (btnRdNext) {
      btnRdNext.addEventListener('click', () => {
        const fam = getActiveReadingFamily();
        if (!fam) return;
        const totalQ = (fam.items || []).length;
        if (rdQuestionIdx + 1 < totalQ) {
          rdQuestionIdx += 1;
          prepareNextReadingQuestion(fam);
          render();
          const nextItem = getCurrentReadingItem(fam);
          if (nextItem && rdStage === 'op_listen') {
            speakCantonese(nextItem.word, 0.88);
          }
          return;
        }
        finishReadingStageAndCelebrate(fam, rdCorrectFirstTry, totalQ);
      });
    }

    // ---- Pet Care: Sub-tabs, Wardrobe Equip, Catalog, Interactive Items, Chest & Shield ----
    document.querySelectorAll('[data-pet-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        petSubTab = btn.dataset.petTab || 'items';
        petLastChestReward = null;
        render();
        if (window.FungSFX) window.FungSFX.tap();
      });
    });

    document.querySelectorAll('[data-pet-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        petWardrobeSlot = btn.dataset.petSlot || 'all';
        render();
        if (window.FungSFX) window.FungSFX.tap();
      });
    });

    document.querySelectorAll('[data-equip-acc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = getCurrentStudent();
        if (!stu) return;
        const accId = btn.dataset.equipAcc;
        const slot = btn.dataset.equipSlot;
        const pc = ensurePetCareState(stu);
        if (!slot || !['head', 'face', 'aura'].includes(slot)) return;
        if (accId === 'none' || pc.equipped[slot] === accId) {
          pc.equipped[slot] = 'none';
          petLastBubbleText = '清爽原味造型！';
          if (window.FungSFX) window.FungSFX.tap();
          showToast('已卸下寵物配件！');
        } else {
          if (!pc.unlockedAccessories.includes(accId)) {
            showToast('請先解鎖此配件！');
            return;
          }
          pc.equipped[slot] = accId;
          const accObj = getPetCatalogData().accessories.find((a) => a.id === accId);
          petLastBubbleText = '這個新造型好好看！';
          if (window.FungSFX) window.FungSFX.gem();
          showToast(`✨ 已幫寵物換上「${accObj ? accObj.name : '新配件'}」！`, true);
        }
        saveState();
        syncCurrentStudentToCloud();
        render();
      });
    });

    document.querySelectorAll('[data-use-pet-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = getCurrentStudent();
        if (!stu) return;
        const pc = ensurePetCareState(stu);
        if (pc.isNapping) {
          showToast('🌙 寵物正在午睡，完成 1 個練習就能叫醒牠！');
          return;
        }
        const item = getPetCatalogData().items.find((it) => it.id === btn.dataset.usePetItem);
        if (!item) return;
        const qty = Number((pc.inventory && pc.inventory[item.id]) || 0);
        if (qty <= 0) return;

        pc.inventory[item.id] = qty - 1;
        stu.petHunger = Math.min(100, Number(stu.petHunger || 80) + Number(item.hungerGain || 8));
        stu.petMood = Math.min(100, Number(stu.petMood || 85) + Number(item.moodGain || 15));
        petLastBubbleText = item.speech;
        petStageAnimState = 'happy-jump';
        if (petStageAnimTimer) clearTimeout(petStageAnimTimer);

        saveState();
        syncCurrentStudentToCloud();
        render();

        if (window.FungSFX) {
          window.FungSFX.celebrate();
          window.FungSFX.burstConfetti(document.getElementById('pet-stage'), 24);
        }
        triggerSpellParticles(item.particles || [item.icon, '✨', '💖']);
        showToast(`${item.icon} 已使用「${item.name}」！寵物開心指數提升！`, true);

        petStageAnimTimer = setTimeout(() => {
          petStageAnimState = '';
          petStageAnimTimer = null;
          if (currentTab === 'pet') {
            const stEl = document.getElementById('pet-stage');
            if (stEl) {
              const med = stEl.querySelector('.pet-stage-medallion, .pet-dressed-avatar');
              if (med) med.classList.remove('is-happy-jump');
            }
          }
        }, 1800);
      });
    });

    const btnWeeklyChest = document.getElementById('btn-open-weekly-chest');
    if (btnWeeklyChest) {
      btnWeeklyChest.addEventListener('click', () => {
        const stu = getCurrentStudent();
        if (!stu) return;
        const res = openWeeklyMagicChest(stu);
        if (!res) return;
        render();
        if (window.FungSFX) {
          window.FungSFX.celebrate();
          window.FungSFX.burstConfetti(document.getElementById('pet-stage'), 30);
        }
        triggerSpellParticles(['🎁', '✨', '💖', '👑']);
        showToast(
          res.type === 'acc'
            ? `🎁 恭喜從魔法寶箱獲得「${res.accessory.name}」！`
            : '🎁 配件已全數收集！額外獲得 +5 ⭐ 與 3 款魔法道具！',
          true
        );
      });
    }

    // ---- Pet, International Food Kitchen (SFA), 10 Pets Picker & Daily-Limited Nickname Editor ----
    document.querySelectorAll('[data-select-food]').forEach((btn) => {
      btn.addEventListener('click', () => {
        petKitchenFoodId = btn.dataset.selectFood;
        petKitchenBowl = new Set();
        petKitchenJustFedId = '';
        render();
        if (window.FungSFX) window.FungSFX.tap();
      });
    });

    document.querySelectorAll('[data-toggle-ing]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ing = btn.dataset.toggleIng;
        if (!ing) return;
        if (petKitchenBowl.has(ing)) petKitchenBowl.delete(ing);
        else petKitchenBowl.add(ing);
        render();
        if (window.FungSFX) window.FungSFX.tap();
      });
    });

    const btnKitchenAddAll = document.getElementById('btn-kitchen-add-all');
    if (btnKitchenAddAll) {
      btnKitchenAddAll.addEventListener('click', () => {
        const food = (state.petFoods || []).find((f) => f.id === petKitchenFoodId);
        if (food && Array.isArray(food.ingredients)) {
          petKitchenBowl = new Set(food.ingredients);
          render();
          if (window.FungSFX) window.FungSFX.gem();
        }
      });
    }

    const btnKitchenCook = document.getElementById('btn-kitchen-cook');
    if (btnKitchenCook) {
      btnKitchenCook.addEventListener('click', () => {
        const stu = getCurrentStudent();
        const food = (state.petFoods || []).find((f) => f.id === btnKitchenCook.dataset.cookFood);
        if (!stu || !food) return;
        const missing = (food.ingredients || []).filter((ing) => !petKitchenBowl.has(ing));
        if (missing.length > 0) {
          return showToast('請先點選全部材料放入魔法鍋中，或按「一鍵放齊全部材料」！');
        }
        if (stu.stars < food.cost) {
          return showToast(`能量星不足 ${food.cost} 顆，請先完成練習以累積星星！`);
        }
        stu.stars -= food.cost;
        stu.petHunger = Math.min(100, (stu.petHunger || 0) + (food.hungerGain || 18));
        stu.petMood = Math.min(100, (stu.petMood || 0) + (food.moodGain || 15));
        if (!stu.artLevelProgress) stu.artLevelProgress = {};
        if (!stu.artLevelProgress._cookedFoods) stu.artLevelProgress._cookedFoods = {};
        stu.artLevelProgress._cookedFoods[food.id] = Number(stu.artLevelProgress._cookedFoods[food.id] || 0) + 1;
        petHappyBoost = true;
        petKitchenBowl = new Set();
        petKitchenJustFedId = food.id;
        saveState();
        syncCurrentStudentToCloud();
        render();
        if (window.FungSFX) {
          window.FungSFX.celebrate();
          window.FungSFX.burstConfetti(document.getElementById('pet-stage'), 24);
        }
        triggerSpellParticles([food.icon, '✨', '💖', '😋']);
        showToast(`✨ 成功炮製${food.country}美食「${food.name}」！${getPetMeta(stu.petId).name}吃得非常開心！`, true);
        setTimeout(() => { petHappyBoost = false; }, 2200);
      });
    }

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

    const btnToggleNick = document.getElementById('btn-toggle-nickname-editor');
    if (btnToggleNick) {
      btnToggleNick.addEventListener('click', () => {
        petNicknameOpen = !petNicknameOpen;
        render();
        if (window.FungSFX) window.FungSFX.tap();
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
        petNicknameOpen = false;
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
        if (!stu || !lm) return;
        if (stu.stars < lm.cost) return showToast(`尚欠 ${lm.cost - stu.stars} 顆能量星即可解鎖「${lm.name}」！`);
        stu.stars -= lm.cost;
        if (!stu.unlockedLandmarks.includes(lm.id)) stu.unlockedLandmarks.push(lm.id);
        stu.equippedBg = lm.id;
        const newAcc = syncStationAccessories(stu, lm.id);
        saveState();
        syncCurrentStudentToCloud();
        render();
        if (window.FungSFX) {
          window.FungSFX.celebrate();
          window.FungSFX.burstConfetti(document.querySelector('.star-pill'), 28);
        }
        showToast(
          newAcc
            ? `恭喜解鎖「${lm.stationName || lm.name}」，獲得限定配件「${newAcc.name}」！`
            : `恭喜解鎖「${lm.stationName || lm.name}」！`,
          true
        );
      });
    });
    document.querySelectorAll('[data-set-bg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = getCurrentStudent();
        if (!stu) return;
        const lmId = btn.dataset.setBg;
        stu.equippedBg = lmId;
        const newAcc = syncStationAccessories(stu, lmId);
        saveState();
        syncCurrentStudentToCloud();
        render();
        if (window.FungSFX) window.FungSFX.success();
        showToast(
          newAcc
            ? `已乘搭港鐵前往此站，並解鎖限定配件「${newAcc.name}」！`
            : '已乘搭港鐵帶領寵物前往此站！',
          true
        );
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

    // ---- Parent Encyclopedia Reader & Category Filter events ----
    document.querySelectorAll('[data-open-article]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedParentArticleId = btn.dataset.openArticle;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    document.querySelectorAll('[data-article-back]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedParentArticleId = null;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    document.querySelectorAll('[data-article-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        parentArticleCategoryFilter = btn.dataset.articleCat || 'ALL';
        render();
      });
    });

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
                res.students.forEach(mergeCloudStudentSafely);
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
              if (Array.isArray(res.articles) && res.articles.length > 0) {
                state.parentArticles = res.articles;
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
        adminEditingArticleId = null;
        adminConfirmDeleteArticleId = null;
        if (!getCurrentStudent()) navigate('login');
        else render();
      });
    }

    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        adminSubTab = btn.dataset.adminTab;
        adminAssignTargetCode = null;
        adminCheckTargetCode = null;
        adminDrawerQrCode = null;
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

    document.querySelectorAll('[data-admin-log-scope]').forEach((btn) => {
      btn.addEventListener('click', () => {
        adminLogScope = btn.dataset.adminLogScope || 'real';
        render();
      });
    });

    document.querySelectorAll('[data-admin-msg-scope]').forEach((btn) => {
      btn.addEventListener('click', () => {
        adminMsgScope = btn.dataset.adminMsgScope || 'real';
        adminActiveChatCode = null;
        render();
        scrollWaChatToBottom();
      });
    });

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
    const btnRefreshTestIds = document.getElementById('btn-admin-refresh-testids');
    if (btnRefreshTestIds) btnRefreshTestIds.addEventListener('click', () => refreshAdminCloudData(true));
    const btnRefreshLogs = document.getElementById('btn-admin-refresh-logs');
    if (btnRefreshLogs) btnRefreshLogs.addEventListener('click', () => refreshAdminCloudData(true));

    const addTestForm = document.getElementById('admin-add-test-form');
    if (addTestForm) {
      addTestForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = document.getElementById('admin-new-test-code');
        const rawDigits = inp ? inp.value.replace(/\D/g, '').trim() : '';
        if (!/^05\d{3}$/.test(rawDigits)) {
          return showToast('請輸入 05000 至 05999 之間的 5 位測試編號（例如 05010）！');
        }
        const already = state.students.some((s) => normalizeCode(s.code) === rawDigits);
        const testStu = ensureTestStudentByCode(rawDigits);
        adminNewTestCode = '';
        adminAssignTargetCode = rawDigits;
        adminCheckTargetCode = null;
        adminSubTab = 'test_ids';
        render();
        if (testStu && window.FungCloud && window.FungCloud.isConnected() && !already) {
          window.FungCloud.syncStudent(testStu).catch(() => {});
        }
        showToast(already ? `測試編號 ${rawDigits} 已存在，已為你開啟派任務設定！` : `已建立測試編號 ${rawDigits}，現在可直接測試派任務與首次歡迎頁！`, true);
      });
    }

    document.querySelectorAll('[data-test-login]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetStu = lookupStudentByCode(btn.dataset.testLogin, { autoCreateTest: true });
        if (targetStu) loginWithStudent(targetStu, { remember: false });
      });
    });

    document.querySelectorAll('[data-test-reset]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const code = normalizeCode(btn.dataset.testReset);
        const targetStu = lookupStudentByCode(code);
        if (!targetStu) return;
        const prevEpoch = Number((targetStu.artLevelProgress && targetStu.artLevelProgress._resetEpoch) || 0);
        const resetEpoch = Math.max(Date.now(), prevEpoch + 1);
        resetStudentProgressToZero(targetStu, { preserveAssignments: true, resetEpoch });
        state.practiceLogs = (state.practiceLogs || []).filter((l) => normalizeCode(l.code) !== code);
        saveState();
        render();

        if (window.FungCloud && window.FungCloud.isConnected()) {
          try {
            const res = await window.FungCloud.adminCall('admin_reset_single_student', adminPasswordSession, {
              code,
              preserveAssignments: true,
              resetEpoch
            });
            if (!res || !res.ok) {
              await window.FungCloud.syncStudent(targetStu);
            }
          } catch (err) {}
        }
        showToast(`已重設測試編號 ${code} 為 0（保留指派任務；下次登入會再顯示首次歡迎與領養頁）！`, true);
      });
    });

    document.querySelectorAll('[data-open-assign]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetCode = normalizeCode(btn.dataset.openAssign);
        lookupStudentByCode(targetCode, { autoCreateTest: true });
        adminAssignTargetCode = targetCode;
        adminCheckTargetCode = null;
        adminDrawerQrCode = null;
        adminSubTab = isTestCode(targetCode) ? 'test_ids' : 'students';
        render();
      });
    });
    const btnCloseAssign = document.getElementById('btn-close-assign');
    if (btnCloseAssign) btnCloseAssign.addEventListener('click', () => { adminAssignTargetCode = null; adminDrawerQrCode = null; render(); });

    document.querySelectorAll('[data-open-check]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetCode = normalizeCode(btn.dataset.openCheck);
        lookupStudentByCode(targetCode, { autoCreateTest: true });
        adminCheckTargetCode = targetCode;
        adminAssignTargetCode = null;
        adminDrawerQrCode = null;
        adminSubTab = isTestCode(targetCode) ? 'test_ids' : 'students';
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

    const saveAssignedTargets = (targets, weeklyTargetVal, sendNotice = false, narLevelVal = '', oakvilleSevVal = undefined) => {
      const targetStu = lookupStudentByCode(adminAssignTargetCode, { autoCreateTest: true });
      if (!targetStu) return;
      ensureStudentWeekFresh(targetStu);
      if (!targetStu.artLevelProgress) targetStu.artLevelProgress = {};
      if (narLevelVal === 'basic' || narLevelVal === 'full') {
        targetStu.artLevelProgress._narrativeLevel = narLevelVal;
        targetStu.artLevelProgress._narrativeLevelEditedAt = Date.now();
      }
      if (oakvilleSevVal !== undefined) {
        const cleanSev = oakvilleSevVal === '' || oakvilleSevVal === null ? null : Number(oakvilleSevVal);
        targetStu.artLevelProgress._oakvilleClinicSeverity =
          cleanSev === null || Number.isNaN(cleanSev) ? null : Math.max(0, Math.min(10, Math.round(cleanSev)));
        if (window.OakvilleModule && typeof window.OakvilleModule.setClinicSeverity === 'function') {
          window.OakvilleModule.setClinicSeverity(targetStu.code, targetStu.artLevelProgress._oakvilleClinicSeverity);
        }
      }
      if (!targetStu.artLevelProgress._assignedStoryHistory || typeof targetStu.artLevelProgress._assignedStoryHistory !== 'object') {
        targetStu.artLevelProgress._assignedStoryHistory = {};
      }
      const todayHK = getTodayDateHK();
      targets.forEach((rawT) => {
        const p = parseAssignedTarget(rawT);
        if (p && p.baseId && /^story-/.test(p.baseId)) {
          targetStu.artLevelProgress._assignedStoryHistory[p.baseId] = todayHK;
        }
      });
      targetStu.assignedTargets = targets;
      targetStu.weeklyCompletedTargets = [];
      targetStu.completedAssignedWeek = '';
      if (weeklyTargetVal) targetStu.weeklyTarget = Number(weeklyTargetVal);
      saveState();
      if (window.FungCloud && window.FungCloud.isConnected()) {
        window.FungCloud.adminCall('admin_update_student', adminPasswordSession, { student: targetStu })
          .then((res) => {
            if (res && !res.ok && isTestCode(targetStu.code)) {
              return window.FungCloud.syncStudent(targetStu).then(() =>
                window.FungCloud.adminCall('admin_update_student', adminPasswordSession, { student: targetStu })
              );
            }
          })
          .catch(() => {});
      }
      if (sendNotice && targets.length > 0) {
        const noticeText = buildParentHomeworkNotice(
          targetStu,
          targets,
          weeklyTargetVal || targetStu.weeklyTarget || 3,
          targetStu.artLevelProgress ? targetStu.artLevelProgress._oakvilleClinicSeverity : undefined
        );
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
        const narLvEl = document.getElementById('assign-narrative-level');
        const narLvVal = narLvEl ? narLvEl.value : 'basic';
        const oakSevEl = document.getElementById('assign-oakville-severity');
        const oakSevVal = oakSevEl ? oakSevEl.value : undefined;
        const chkMsg = document.getElementById('chk-assign-send-msg');
        const sendNotice = Boolean(chkMsg && chkMsg.checked);
        saveAssignedTargets(selected, wTarget, sendNotice, narLvVal, oakSevVal);
      });
    }
    const btnClearAssign = document.getElementById('btn-clear-assign');
    if (btnClearAssign) {
      btnClearAssign.addEventListener('click', () => {
        const wTarget = document.getElementById('assign-weekly-target') ? document.getElementById('assign-weekly-target').value : 3;
        const narLvEl = document.getElementById('assign-narrative-level');
        const narLvVal = narLvEl ? narLvEl.value : '';
        saveAssignedTargets([], wTarget, false, narLvVal);
      });
    }
    const btnCopyAssignNotice = document.getElementById('btn-copy-assign-notice');
    if (btnCopyAssignNotice && assignForm) {
      btnCopyAssignNotice.addEventListener('click', () => {
        const targetStu = lookupStudentByCode(adminAssignTargetCode);
        if (!targetStu) return;
        const selected = readAssignFormSelections(assignForm);
        const wTarget = document.getElementById('assign-weekly-target') ? document.getElementById('assign-weekly-target').value : targetStu.weeklyTarget;
        const oakSevEl = document.getElementById('assign-oakville-severity');
        const oakSevVal = oakSevEl ? oakSevEl.value : undefined;
        copyTextWithToast(buildParentHomeworkNotice(targetStu, selected, wTarget, oakSevVal), '已複製課後練習通知（可直接貼上 WhatsApp / eClass）！');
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

    // ---- Admin Article CMS (言語治療小百科文章新增／編輯／刪除) ----
    const aaCategoryEl = document.getElementById('aa-category');
    const aaCustomWrap = document.getElementById('aa-category-custom-wrap');
    if (aaCategoryEl && aaCustomWrap) {
      aaCategoryEl.addEventListener('change', () => {
        const isCustom = aaCategoryEl.value === '__custom__';
        aaCustomWrap.hidden = !isCustom;
        if (isCustom) {
          const customInput = document.getElementById('aa-category-custom');
          if (customInput) customInput.focus();
        }
      });
    }

    const adminArticleForm = document.getElementById('admin-article-form');
    if (adminArticleForm) {
      adminArticleForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const catSel = document.getElementById('aa-category');
        const customInput = document.getElementById('aa-category-custom');
        let tag = catSel ? String(catSel.value || '').trim() : '';
        if (tag === '__custom__') {
          tag = customInput ? String(customInput.value || '').trim() : '';
          if (!tag) {
            if (customInput) customInput.focus();
            return showToast('請輸入自訂文章類別名稱！');
          }
          if (!Array.isArray(state.parentArticleCategories)) state.parentArticleCategories = [];
          if (!state.parentArticleCategories.includes(tag)) {
            state.parentArticleCategories.push(tag);
          }
        }
        const title = String(document.getElementById('aa-title').value || '').trim();
        const summary = String(document.getElementById('aa-summary').value || '').trim();
        const content = String(document.getElementById('aa-content').value || '').trim();
        if (!title || !summary || !content) {
          return showToast('請填寫完整文章標題、簡介及內容！');
        }
        let msg = '';
        if (adminEditingArticleId) {
          const idx = state.parentArticles.findIndex((a) => a.id === adminEditingArticleId);
          if (idx >= 0) {
            state.parentArticles[idx] = { ...state.parentArticles[idx], tag: tag || '其他實用資訊', title, summary, content };
          } else {
            state.parentArticles.unshift({ id: 'art-' + Date.now(), tag: tag || '其他實用資訊', title, summary, content });
          }
          adminEditingArticleId = null;
          msg = '已儲存文章修改！';
        } else {
          state.parentArticles.unshift({
            id: 'art-' + Date.now(),
            tag: tag || '其他實用資訊',
            title,
            summary,
            content
          });
          msg = '已發佈新文章至言語治療小百科！';
        }
        adminConfirmDeleteArticleId = null;
        saveState();
        syncArticlesToCloud(msg);
        render();
      });
    }

    const btnCancelEditArt = document.getElementById('btn-aa-cancel-edit');
    if (btnCancelEditArt) {
      btnCancelEditArt.addEventListener('click', () => {
        adminEditingArticleId = null;
        render();
      });
    }

    document.querySelectorAll('[data-admin-edit-article]').forEach((btn) => {
      btn.addEventListener('click', () => {
        adminEditingArticleId = btn.dataset.adminEditArticle;
        adminConfirmDeleteArticleId = null;
        render();
        const formEl = document.getElementById('admin-article-form');
        if (formEl) formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    document.querySelectorAll('[data-admin-preview-article]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.adminPreviewArticle;
        parentArticleCategoryFilter = 'ALL';
        navigate('parents');
        selectedParentArticleId = targetId;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    document.querySelectorAll('[data-admin-delete-article]').forEach((btn) => {
      btn.addEventListener('click', () => {
        adminConfirmDeleteArticleId = btn.dataset.adminDeleteArticle;
        render();
      });
    });

    document.querySelectorAll('[data-admin-cancel-delete-article]').forEach((btn) => {
      btn.addEventListener('click', () => {
        adminConfirmDeleteArticleId = null;
        render();
      });
    });

    document.querySelectorAll('[data-admin-confirm-delete-article]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delId = btn.dataset.adminConfirmDeleteArticle;
        state.parentArticles = state.parentArticles.filter((a) => a.id !== delId);
        if (adminEditingArticleId === delId) adminEditingArticleId = null;
        if (selectedParentArticleId === delId) selectedParentArticleId = null;
        adminConfirmDeleteArticleId = null;
        saveState();
        syncArticlesToCloud('已從言語治療小百科刪除該篇文章。');
        render();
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
        const rows = [['學生編號', '年級', '顯示名稱', '寵物', '首次領養', '本週指定任務', '本週完成次數', '本週目標', '總練習次數', '能量星', '故事完成', '已解鎖地標']];
        state.students
          .filter((s) => !isTestStudent(s))
          .forEach((s) => {
            rows.push([
              s.code,
              s.grade,
              formatStudentDisplay(s),
              getPetMeta(s.petId).name,
              isStudentOnboarded(s) ? '已完成' : '待首次登入',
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
        showToast('已匯出 118 位正式學生進度 CSV 報告！');
      });
    }

    const btnExportJson = document.getElementById('btn-export-json');
    if (btnExportJson) {
      btnExportJson.addEventListener('click', () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
        a.download = 'fung-sir-st-backup-v5.json';
        a.click();
        showToast('已匯出完整備份 JSON！');
      });
    }

    const btnResetAll26 = document.getElementById('btn-reset-all-26');
    if (btnResetAll26) {
      btnResetAll26.addEventListener('click', async () => {
        const ok = window.confirm('確定要清空全部 118 位 26xxx 正式學生的星星、寵物及練習進度，讓學生由 0 開始嗎？（馮Sir已指派的本週任務將會保留）');
        if (!ok) return;
        const maxPrevEpoch = state.students.reduce((mx, s) => {
          if (!/^26\d{3}$/.test(normalizeCode(s.code))) return mx;
          const ep = Number((s.artLevelProgress && s.artLevelProgress._resetEpoch) || 0);
          return Math.max(mx, ep);
        }, 0);
        const resetEpoch = Math.max(Date.now(), maxPrevEpoch + 1);
        let resetCount = 0;
        state.students.forEach((s) => {
          if (/^26\d{3}$/.test(normalizeCode(s.code))) {
            resetStudentProgressToZero(s, { preserveAssignments: true, resetEpoch });
            resetCount += 1;
          }
        });
        state.practiceLogs = (state.practiceLogs || []).filter((l) => !/^26\d{3}$/.test(normalizeCode(l.code)));
        saveState();
        render();

        if (window.FungCloud && window.FungCloud.isConnected()) {
          showToast('正在清空本機及 Google Sheets 全部 26xxx 學生進度...');
          try {
            const res = await window.FungCloud.adminCall('admin_reset_26_students', adminPasswordSession, {
              preserveAssignments: true,
              resetEpoch
            });
            if (res && res.ok) {
              showToast(`已清空全部 ${res.resetCount || resetCount} 位 26xxx 學生數據（已保留指派任務），準備可分享予家長！`, true);
            } else {
              showToast('本機 26xxx 已清空！請同步更新 Code.gs 並於 Apps Script 執行一次 resetAll26Students() 清空雲端舊星星。');
            }
          } catch (err) {
            showToast('本機 26xxx 已清空；雲端連線失敗，請稍後重試或於 Apps Script 執行 resetAll26Students()。');
          }
        } else {
          showToast(`已清空全部 ${resetCount} 位 26xxx 正式學生數據（由 0 開始，已保留指派任務）！`, true);
        }
      });
    }

    const btnResetDemo = document.getElementById('btn-reset-demo');
    if (btnResetDemo) {
      btnResetDemo.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(RECENT_LOGINS_KEY);
        state = loadState();
        saveState();
        render();
        showToast('已重設為全新初始預設資料（所有學生由 0 開始）！');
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
      state.cloudLeaderboard = boot.leaderboard.filter(
        (row) => !isTestCode(row.code) && row.grade !== '試用' && row.grade !== '測試'
      );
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

    if (activeStudentCode) {
      const bootStu = getCurrentStudent();
      if (bootStu) {
        checkPetNapOnLogin(bootStu);
        if (!isStudentOnboarded(bootStu) && currentTab !== 'login' && currentTab !== 'admin') {
          initOnboardingDraft(bootStu);
          currentTab = 'onboarding';
        }
        saveState();
      }
    }

    const applyLargeFont = (on) => {
      const enabled = Boolean(on);
      if (document.documentElement) document.documentElement.classList.toggle('large-font', enabled);
      document.body.classList.toggle('large-font', enabled);
      const ft = document.getElementById('btn-font-toggle');
      if (ft) {
        ft.setAttribute('aria-pressed', String(enabled));
        ft.setAttribute('aria-label', enabled ? '護眼大字體已開啟（點擊關閉）' : '切換護眼大字體（適合初小及讀寫障礙學童）');
        ft.title = enabled ? '護眼大字體：開啟中' : '切換護眼大字體（適合初小及讀寫障礙學童）';
        ft.textContent = 'A+';
      }
      return enabled;
    };

    let savedLargeFont = false;
    try {
      savedLargeFont = localStorage.getItem(LARGE_FONT_KEY) === '1';
    } catch (e) {}
    applyLargeFont(savedLargeFont);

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
    if (btnMobileParent) {
      const HOLD_MS = 2000;
      let holdTimer = null;
      let isHolding = false;
      let holdCompleted = false;
      let lastTouchAt = 0;
      let suppressClickUntil = 0;

      const clearHold = (showHint) => {
        const wasHolding = isHolding;
        const didComplete = holdCompleted;
        isHolding = false;
        holdCompleted = false;
        if (holdTimer) {
          clearTimeout(holdTimer);
          holdTimer = null;
        }
        btnMobileParent.classList.remove('is-holding');
        if (didComplete) {
          suppressClickUntil = Date.now() + 800;
          return;
        }
        if (wasHolding) {
          suppressClickUntil = Date.now() + 500;
          if (showHint) {
            showToast('🔒 請長按「家長」按鈕 2 秒進入家長專區（防止小朋友誤按）');
          }
        }
      };

      const startHold = () => {
        if (holdTimer || isHolding) return;
        isHolding = true;
        holdCompleted = false;
        btnMobileParent.classList.remove('is-holding');
        // Force reflow so rapid retries restart the 2s CSS fill transition cleanly
        void btnMobileParent.offsetWidth;
        btnMobileParent.classList.add('is-holding');
        holdTimer = setTimeout(() => {
          holdCompleted = true;
          isHolding = false;
          holdTimer = null;
          suppressClickUntil = Date.now() + 1200;
          btnMobileParent.classList.remove('is-holding');
          openParentQuickModal();
        }, HOLD_MS);
      };

      btnMobileParent.addEventListener('mousedown', (e) => {
        if (e.button !== 0 || Date.now() - lastTouchAt < 600) return;
        startHold();
      });
      btnMobileParent.addEventListener('mouseup', () => {
        if (Date.now() - lastTouchAt < 600) return;
        clearHold(true);
      });
      btnMobileParent.addEventListener('mouseleave', () => {
        if (isHolding) clearHold(true);
      });
      btnMobileParent.addEventListener('touchstart', (e) => {
        lastTouchAt = Date.now();
        if (e.cancelable) e.preventDefault();
        startHold();
      }, { passive: false });
      btnMobileParent.addEventListener('touchend', () => {
        lastTouchAt = Date.now();
        clearHold(true);
      });
      btnMobileParent.addEventListener('touchcancel', () => {
        lastTouchAt = Date.now();
        clearHold(false);
      });
      btnMobileParent.addEventListener('contextmenu', (e) => {
        e.preventDefault();
      });
      btnMobileParent.addEventListener('click', (e) => {
        e.preventDefault();
        if (Date.now() < suppressClickUntil) return;
        showToast('🔒 請長按「家長」按鈕 2 秒進入家長專區（防止小朋友誤按）');
      });
      btnMobileParent.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      });
      btnMobileParent.addEventListener('keyup', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          clearHold(true);
        }
      });
    }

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
      applyLargeFont(document.body.classList.contains('large-font'));
      fontToggle.addEventListener('click', () => {
        const nextOn = !document.body.classList.contains('large-font');
        applyLargeFont(nextOn);
        try {
          localStorage.setItem(LARGE_FONT_KEY, nextOn ? '1' : '0');
        } catch (e) {}
        showToast(nextOn ? '已開啟護眼大字體模式' : '已恢復標準字體');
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
    const oakvilleRefRaw = urlParams.get('oakville_ref');
    const qrDigits = qrCode ? qrCode.replace(/\D/g, '').slice(0, 5) : '';
    const qrNorm = qrDigits ? normalizeCode(qrDigits) : '';
    let parsedOakRef = null;
    if (oakvilleRefRaw !== null && oakvilleRefRaw.trim() !== '') {
      const n = Number(oakvilleRefRaw);
      if (!Number.isNaN(n)) {
        parsedOakRef = Math.max(0, Math.min(10, Math.round(n)));
      }
    }
    if (qrCode || oakvilleRefRaw !== null) {
      try {
        window.history.replaceState({}, '', window.location.pathname + window.location.hash);
      } catch (e) {}
    }
    if (qrNorm && !activeStudentCode) {
      loginInputVal = qrNorm;
    }
    if (parsedOakRef !== null) {
      const targetCode = qrNorm || activeStudentCode;
      if (targetCode) {
        const targetStu = lookupStudentByCode(targetCode);
        if (targetStu) {
          applyOakvilleClinicRef(targetStu, parsedOakRef);
          saveState();
        } else if (window.OakvilleModule && typeof window.OakvilleModule.setClinicSeverity === 'function') {
          window.OakvilleModule.setClinicSeverity(targetCode, parsedOakRef);
        }
      }
      if (!activeStudentCode || (qrNorm && qrNorm !== activeStudentCode)) {
        pendingOakvilleRef = parsedOakRef;
      }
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
