/**
 * 馮Sir魔法言語小天地 v2 — 主應用引擎
 * 支援：學生編號登入閘口、圓邊方格 Dashboard、頂部寵物快捷鍵與每週進度、
 * 10 款寵物與 20 個正面形容詞改名系統、發音魔法屋、故事小導演、香港魔法社區、留言板及網頁後台。
 */
(function () {
  const STORAGE_KEY = 'fung_sir_st_hub_state_v2';
  const SESSION_KEY = 'fung_sir_active_code_v2';

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.students && parsed.pets && parsed.adjectives && parsed.boardPosts) {
          return parsed;
        }
      }
    } catch (e) {}
    return deepClone(window.FUNG_DEFAULT_DATA);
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
  let adminSubTab = 'students';
  let boardSubTab = 'public'; // 'public' | 'private'

  // Articulation runtime state
  let artGroupId = state.articulationGroups[0].id;
  let artMode = 'practice';
  let artCardIdx = 0;
  let artSprintDone = 0;
  let listenQuestion = null;
  let listenFeedback = null;

  // Narrative runtime state
  let narrativeStoryId = state.stories[0].id;
  let narrativeStep = 1;
  let narrativeOrder = [];
  let selectedSwapIndex = null;
  let orderChecked = false;
  let narrativeChecklist = {};

  // Local Audio Recorder state (Privacy-first: stays on device)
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
    return state.students.find((s) => s.code === activeStudentCode) || null;
  }

  function getPetMeta(petId) {
    return state.pets.find((p) => p.id === petId) || state.pets[0];
  }

  function formatStudentDisplay(stu) {
    if (!stu) return '';
    return `${stu.grade} - ${stu.adjective}的${stu.animal}`;
  }

  function lookupStudentByCode(raw) {
    const clean = String(raw || '').trim().toUpperCase();
    if (!clean) return null;
    let found = state.students.find((s) => s.code.toUpperCase() === clean);
    if (!found && /^\d+$/.test(clean)) {
      const padded = 'ST' + clean.padStart(3, '0');
      found = state.students.find((s) => s.code.toUpperCase() === padded);
    }
    return found || null;
  }

  function getTodayWeekdayHK() {
    const names = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return names[new Date().getDay()];
  }

  function recordCompletedSession(stu) {
    stu.totalSessions = (stu.totalSessions || 0) + 1;
    stu.weeklySessions = (stu.weeklySessions || 0) + 1;
    if (!Array.isArray(stu.weeklyDays)) stu.weeklyDays = [];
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

  function showToast(msg, isStar = false) {
    const layer = document.getElementById('toast-layer');
    if (!layer) return;
    const el = document.createElement('div');
    el.className = 'toast' + (isStar ? ' toast-star' : '');
    el.textContent = msg;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---------- Cantonese Web Speech TTS ----------
  function speakCantonese(text, rate = 0.92) {
    if (!('speechSynthesis' in window)) {
      showToast('此瀏覽器暫不支援語音朗讀，請使用 Safari / Chrome。');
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
    utter.pitch = 1.04;
    window.speechSynthesis.speak(utter);
  }

  // ---------- Local Voice Recorder ----------
  async function toggleLocalRecord(target) {
    if (isRecording) {
      if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
      isRecording = false;
      render();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('此裝置未開放咪高峰權限，家長可直接聆聽小朋友讀音並評星！');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunks = [];
      mediaRecorder = new MediaRecorder(stream);
      recordingTarget = target;
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunks.push(e.data);
      };
      mediaRecorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunks, { type: 'audio/webm' });
        if (lastRecordingUrl) URL.revokeObjectURL(lastRecordingUrl);
        lastRecordingUrl = URL.createObjectURL(blob);
        showToast('🎙️ 錄音完成！撳「聽返自己把聲」即刻回放（只保留於本機）');
        render();
      };
      mediaRecorder.start();
      isRecording = true;
      render();
    } catch (err) {
      showToast('未獲咪高峰權限，仍可照常跟讀並點選星級評分！');
    }
  }

  function playLocalRecording() {
    if (!lastRecordingUrl) return;
    new Audio(lastRecordingUrl).play().catch(() => showToast('播放錄音失敗，請重試。'));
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

  function loginWithStudent(stu) {
    activeStudentCode = stu.code;
    draftAdj = stu.adjective;
    draftAnimal = stu.animal;
    try {
      sessionStorage.setItem(SESSION_KEY, stu.code);
    } catch (e) {}
    navigate('home');
    showToast(`✨ 歡迎返嚟，${formatStudentDisplay(stu)}！`, true);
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
    if (tab !== 'login' && tab !== 'admin' && !getCurrentStudent()) {
      currentTab = 'login';
      updateHeaderUI();
      render();
      return;
    }
    currentTab = tab;
    if (tab === 'pet') {
      const stu = getCurrentStudent();
      if (stu) {
        draftAdj = stu.adjective;
        draftAnimal = stu.animal;
      }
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
      return `<p style="margin:12px 0 0;font-size:0.86rem;color:var(--ink-500);text-align:center;">輸入編號之後，下面就會彈出你嘅魔法寵物同專屬名字！</p>`;
    }
    const stu = lookupStudentByCode(trimmed);
    if (!stu) {
      return `
        <div class="privacy-callout" style="margin-top:14px;background:var(--rose-100);border-color:#fecdd3;color:var(--rose-600);text-align:center;">
          🔍 搵唔到編號「${escapeHtml(trimmed.toUpperCase())}」，試吓點選上方示範編號（例如 <strong>ST001</strong>）或向馮Sir查詢！
        </div>`;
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
          <p style="margin:0 0 12px;font-size:0.86rem;color:var(--ink-500);">
            ⭐ ${stu.stars} 粒能量星 · 📅 本週完成 ${stu.weeklySessions}/${stu.weeklyTarget} 次
          </p>
          <button type="button" class="btn btn-primary" id="btn-enter-home" style="width:100%;">
            ✨ 進入魔法小天地首頁 ➡️
          </button>
        </div>
      </div>
    `;
  }

  function renderLoginGate() {
    const demoPills = state.students
      .map(
        (s) => `
        <button type="button" class="word-chip-btn ${loginInputVal.toUpperCase() === s.code ? 'is-active' : ''}" data-demo-code="${escapeHtml(s.code)}">
          ${escapeHtml(s.code)}
        </button>`
      )
      .join('');

    return `
      <section class="login-shell">
        <div class="card card-sky">
          <div class="login-hero-head">
            <div class="login-avatar">
              ${window.FungArt.getFungSirMedia('happy')}
            </div>
            <span class="portal-tag tag-sky">🏫 香港校本言語治療 · 日系繪本魔法學院</span>
            <h1 style="margin:4px 0 0;font-size:1.55rem;color:var(--ink-900);">歡迎來到馮Sir魔法言語小天地</h1>
            <p style="margin:0;color:var(--ink-500);font-size:0.94rem;">
              請輸入你嘅<strong>學生編號</strong>，核對專屬魔法名字後即可進入！
            </p>
          </div>

          <form id="login-gate-form" style="margin-top:18px;">
            <label for="login-code-input" style="display:block;font-weight:800;margin-bottom:8px;text-align:center;color:var(--sky-700);">
              🎒 輸入學生編號（例如 ST001）
            </label>
            <input
              id="login-code-input"
              class="login-code-input"
              type="text"
              autocomplete="off"
              autocapitalize="characters"
              placeholder="輸入學生編號（如 ST001）"
              value="${escapeHtml(loginInputVal)}"
            />
          </form>

          <div style="margin-top:12px;text-align:center;">
            <small style="color:var(--ink-500);font-weight:700;">快速試用學生編號：</small>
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

  // ---------- VIEW 1: HOME (馮Sir的話 → 圓邊方格 Dashboard → 努力榜) ----------
  function renderHome() {
    const stu = getCurrentStudent();
    const pet = getPetMeta(stu.petId);
    const display = formatStudentDisplay(stu);
    const schoolStars =
      state.settings.monthlySchoolBonusStars +
      state.students.reduce((sum, s) => sum + s.stars, 0);
    const goalPct = Math.min(100, Math.round((schoolStars / state.settings.monthlyGoalTarget) * 100));

    const sortedEffort = [...state.students].sort((a, b) => {
      if ((b.weeklySessions || 0) !== (a.weeklySessions || 0)) {
        return (b.weeklySessions || 0) - (a.weeklySessions || 0);
      }
      return (b.totalSessions || 0) - (a.totalSessions || 0);
    });

    const weeklyDone = stu.weeklySessions || 0;
    const weeklyTarget = stu.weeklyTarget || 3;

    return `
      <!-- 1. 頂部：馮Sir的話 -->
      <section class="card card-sky">
        <div class="hero-grid">
          <div>
            <span class="hero-badge">${pet.emoji} 你好，${escapeHtml(display)}！</span>
            <h1 class="hero-title">歡迎來到今日嘅香港語言魔法任務！</h1>
            <div class="fung-quote-box">
              <div class="fung-quote-label">💬 馮Sir的話（駐校言語治療師最新訊息）</div>
              <p class="fung-quote-text">${escapeHtml(state.settings.fungSirMessage)}</p>
            </div>
            <div class="action-row">
              <span class="portal-tag ${weeklyDone >= weeklyTarget ? 'tag-mint' : 'tag-sun'}">
                📅 今個星期進度：已完成 ${weeklyDone} / ${weeklyTarget} 次 ${weeklyDone >= weeklyTarget ? '🎉 已達標！' : '（加油！）'}
              </span>
              <button type="button" class="btn btn-soft btn-sm" id="home-open-weekly">查看本週詳細進度</button>
            </div>
          </div>

          <div class="hero-mascot-wrap">
            <div class="hero-mascot-frame">
              ${window.FungArt.getFungSirMedia('happy')}
            </div>
            <span class="mascot-caption">馮Sir · 駐校言語治療師</span>
          </div>
        </div>
      </section>

      <!-- 2. 中間：圓邊方格 Dashboard（方便家長同小朋友直接點選不同頁面） -->
      <section aria-label="功能導覽方格">
        <div class="section-head">
          <div>
            <h2 class="section-title">🧭 魔法功能主控台</h2>
            <p class="section-sub">家長同小朋友可以直接點選以下圓邊方格，進入唔同訓練及資訊頁面</p>
          </div>
        </div>

        <div class="dashboard-grid">
          <button type="button" class="dash-tile dash-tile-sky" data-nav="articulation">
            <div class="dash-tile-top">
              <span class="dash-icon-box">🗣️</span>
              <span class="portal-tag tag-sky">/g-/ /z-/ /d-/ /-n/</span>
            </div>
            <h3 class="dash-title">發音魔法屋</h3>
            <p class="dash-desc">家家音、吱吱音、打打音、鼻哥音圖卡跟讀、本機錄音同小耳朵辨音。</p>
            <span class="dash-cta">進入練習 (+3⭐) ➡️</span>
          </button>

          <button type="button" class="dash-tile dash-tile-sun" data-nav="narrative">
            <div class="dash-tile-top">
              <span class="dash-icon-box">📖</span>
              <span class="portal-tag tag-sun">4格 / 6格故事</span>
            </div>
            <h3 class="dash-title">故事小導演</h3>
            <p class="dash-desc">香港故事排圖順序、8 大故事元素燈塔、魔法連接詞同錄音講故事。</p>
            <span class="dash-cta">開始排故事 (+5⭐) ➡️</span>
          </button>

          <button type="button" class="dash-tile dash-tile-sun" data-nav="pet">
            <div class="dash-tile-top">
              <span class="dash-icon-box">${pet.emoji}</span>
              <span class="portal-tag tag-sun">10 寵物 · 20 形容詞</span>
            </div>
            <h3 class="dash-title">我的魔法寵物 & 改名</h3>
            <p class="dash-desc">目前陪伴：${escapeHtml(pet.name)}。餵蛋撻、換帽、挑選 10 款寵物或修改個性名字！</p>
            <span class="dash-cta">探望我嘅寵物 ➡️</span>
          </button>

          <button type="button" class="dash-tile dash-tile-mint" data-nav="map">
            <div class="dash-tile-top">
              <span class="dash-icon-box">🗺️</span>
              <span class="portal-tag tag-mint">已解鎖 ${stu.unlockedLandmarks.length}/${state.landmarks.length}</span>
            </div>
            <div class="dash-tile-preview">${window.FungArt.getLandmarkThumbMedia('cafe')}</div>
            <h3 class="dash-title">香港魔法社區地圖</h3>
            <p class="dash-desc">用語言能量星逐一解鎖旺角茶餐廳、叮叮車站、維港渡輪同太平山頂！</p>
            <span class="dash-cta">探索香港地標 ➡️</span>
          </button>

          <button type="button" class="dash-tile dash-tile-sky" data-nav="parents">
            <div class="dash-tile-top">
              <span class="dash-icon-box">📚</span>
              <span class="portal-tag tag-sky">Tier 1 家長資訊</span>
            </div>
            <h3 class="dash-title">言語治療小百科</h3>
            <p class="dash-desc">發音引導心法、故事文法共讀技巧、SEN 家居貼士與精選資源連結。</p>
            <span class="dash-cta">瀏覽家長錦囊 ➡️</span>
          </button>

          <button type="button" class="dash-tile dash-tile-mint" data-nav="board">
            <div class="dash-tile-top">
              <span class="dash-icon-box">💬</span>
              <span class="portal-tag tag-mint">${state.boardPosts.length} 則社區打氣</span>
            </div>
            <h3 class="dash-title">魔法留言板</h3>
            <p class="dash-desc">同其他同學家長互相打氣分享進步，亦可切換「私密聯絡馮Sir」個別查詢。</p>
            <span class="dash-cta">打開留言板 ➡️</span>
          </button>
        </div>

        <div style="text-align:right;margin-top:10px;">
          <button type="button" class="btn btn-outline btn-sm" data-nav="admin">⚙️ 馮Sir 治療師後台管理</button>
        </div>
      </section>

      <!-- 3. 底部：全校合作任務 ＋ 努力榜（格式：P1 - 勇敢的海豚） -->
      <section class="grid-2" aria-label="努力榜">
        <div class="card card-warm">
          <div class="section-head">
            <div>
              <h2 class="section-title">🌟 全校合作魔法任務</h2>
              <p class="section-sub">${escapeHtml(state.settings.monthlyGoalTitle)}</p>
            </div>
            <strong style="color:var(--sun-700);font-size:1.1rem;">${schoolStars} / ${state.settings.monthlyGoalTarget} ⭐</strong>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${goalPct}%;"></div>
          </div>
          <p style="margin:10px 0 0;font-size:0.86rem;color:var(--ink-500);">
            全校同學一齊努力儲星星，唔比較成績高低，每完成一次練習都為全校加力量！目前已達成 <strong>${goalPct}%</strong>。
          </p>
        </div>

        <div class="card">
          <div class="section-head">
            <div>
              <h2 class="section-title">🏅 本週努力榜（匿名動物名稱）</h2>
              <p class="section-sub">表揚每週勤力練習的小魔法師（格式：級別 - 形容詞的動物）</p>
            </div>
          </div>
          <div class="leaderboard-list">
            ${sortedEffort
              .map((s, i) => {
                const sPet = getPetMeta(s.petId);
                const sDisplay = formatStudentDisplay(s);
                const isMe = s.code === stu.code;
                return `
                  <div class="lb-row ${isMe ? 'is-me' : ''}">
                    <div class="lb-left">
                      <span class="lb-rank">${i === 0 ? '👑' : i + 1}</span>
                      <span style="font-size:1.25rem;">${sPet.emoji}</span>
                      <div>
                        <strong>${escapeHtml(sDisplay)}</strong>
                        ${isMe ? '<span class="portal-tag tag-sun" style="margin-left:6px;">你自己</span>' : ''}
                      </div>
                    </div>
                    <span style="font-weight:800;color:var(--sky-700);font-size:0.88rem;">
                      本週 ${s.weeklySessions || 0}/${s.weeklyTarget || 3} · 總計 ${s.totalSessions}次 · ⭐${s.stars}
                    </span>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      </section>
    `;
  }

  // ---------- VIEW 2: ARTICULATION ----------
  function getActiveArtGroup() {
    return state.articulationGroups.find((g) => g.id === artGroupId) || state.articulationGroups[0];
  }

  function prepareListenQuestion() {
    const group = getActiveArtGroup();
    const word = group.words[Math.floor(Math.random() * group.words.length)];
    const isCorrectPronunciation = Math.random() >= 0.45;
    listenQuestion = {
      word,
      spokenText: isCorrectPronunciation ? word.word : word.foilWord,
      isCorrectPronunciation
    };
    listenFeedback = null;
  }

  function highlightTargetChar(word, targetChar) {
    if (!targetChar) return escapeHtml(word);
    return escapeHtml(word).replace(
      escapeHtml(targetChar),
      `<span class="word-highlight">${escapeHtml(targetChar)}</span>`
    );
  }

  function renderArticulation() {
    const group = getActiveArtGroup();
    const words = group.words;
    if (artCardIdx >= words.length) artCardIdx = 0;
    const card = words[artCardIdx];

    const pillsHTML = state.articulationGroups
      .map(
        (g) => `
        <button type="button" class="sound-pill ${g.id === group.id ? 'is-selected' : ''}" data-art-group="${g.id}">
          <strong style="font-size:1.05rem;">${escapeHtml(g.code)} ${escapeHtml(g.name)}</strong>
          <small>${escapeHtml(g.badge)} · ${g.words.length} 張圖卡</small>
        </button>
      `
      )
      .join('');

    let bodyHTML = '';
    if (artMode === 'practice') {
      const sprintPct = Math.min(100, (artSprintDone / 5) * 100);
      bodyHTML = `
        <div style="margin-bottom:16px;">
          <div style="display:flex;justify-content:space-between;font-size:0.88rem;font-weight:700;margin-bottom:6px;">
            <span>✨ 本回合施法進度（讀滿 5 個字完成 1 次練習 +3⭐）</span>
            <span style="color:var(--sun-700);">${artSprintDone} / 5</span>
          </div>
          <div class="progress-track" style="height:12px;">
            <div class="progress-fill" style="width:${sprintPct}%;"></div>
          </div>
        </div>

        <div class="word-stage">
          <div class="word-art-box">
            ${window.FungArt.getWordArtSVG(card.emoji, group.accent)}
          </div>
          <div>
            <span class="jyutping-tag">粵拼：${escapeHtml(card.jyutping)} · 第 ${artCardIdx + 1}/${words.length} 張</span>
            <h2 class="word-big">${highlightTargetChar(card.word, card.targetChar)}</h2>
            <div class="sentence-box">
              <strong>香港生活例句：</strong>${escapeHtml(card.sentence)}
            </div>

            <div class="action-row">
              <button type="button" class="btn btn-primary" id="btn-speak-word">🔊 聽馮Sir示範</button>
              <button type="button" class="btn btn-soft" id="btn-speak-slow">🐢 慢速聽清楚</button>
              <button type="button" class="btn btn-outline" id="btn-speak-sentence">💬 聽例句</button>
            </div>

            <div class="action-row" style="margin-top:10px;">
              <button type="button" class="btn ${isRecording && recordingTarget === 'art' ? 'recording-pulse' : 'btn-sun'}" id="btn-rec-art">
                ${isRecording && recordingTarget === 'art' ? '⏹️ 停止錄音' : '🎙️ 錄自己把聲'}
              </button>
              ${
                lastRecordingUrl && recordingTarget === 'art'
                  ? `<button type="button" class="btn btn-mint" id="btn-play-rec">▶️ 聽返自己把聲</button>`
                  : ''
              }
            </div>

            <div class="self-rate-box">
              <span style="font-weight:700;font-size:0.9rem;color:var(--ink-700);">讀完之後自評／家長幫手評分：</span>
              <button type="button" class="btn btn-mint btn-sm" id="btn-art-right">🌟 讀得好清晰！下一張</button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-art-retry">💪 差少少，記低再練</button>
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;margin-top:14px;">
          <button type="button" class="btn btn-outline btn-sm" id="btn-art-prev">⬅️ 上一張</button>
          <button type="button" class="btn btn-outline btn-sm" id="btn-art-next">下一張 ➡️</button>
        </div>
      `;
    } else {
      if (!listenQuestion) prepareListenQuestion();
      const q = listenQuestion;
      bodyHTML = `
        <div class="word-stage">
          <div class="word-art-box">
            ${window.FungArt.getWordArtSVG(q.word.emoji, group.accent)}
          </div>
          <div>
            <span class="portal-tag tag-sun">👂 聽音辨別挑戰（Auditory Discrimination）</span>
            <h2 style="margin:10px 0 6px;font-size:1.42rem;">請聽一聽：魔法精靈有無讀啱「<span class="word-highlight">${escapeHtml(q.word.word)}</span>」？</h2>
            <p style="margin:0 0 14px;color:var(--ink-500);">先撳藍色掣聽聲，再判斷佢讀啱定讀錯（例如將「${escapeHtml(q.word.word)}」讀成「${escapeHtml(q.word.foilWord)}」）！</p>

            <div class="action-row" style="margin-bottom:16px;">
              <button type="button" class="btn btn-primary" id="btn-listen-play">🔊 播放魔法精靈讀音</button>
            </div>

            <div class="action-row">
              <button type="button" class="btn btn-mint" data-listen-ans="true">✅ 佢讀啱咗！</button>
              <button type="button" class="btn btn-danger" data-listen-ans="false">❌ 佢讀錯咗呀！</button>
            </div>

            ${
              listenFeedback
                ? `<div class="sentence-box" style="margin-top:16px;border-left-color:${listenFeedback.ok ? 'var(--mint-600)' : 'var(--sun-500)'};">
                     <strong>${listenFeedback.ok ? '🎉 好耳力！答啱啦！' : '💡 差少少咋！'}</strong> ${escapeHtml(listenFeedback.text)}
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
            <h1 class="section-title">🗣️ 發音魔法屋（Articulation）</h1>
            <p class="section-sub">揀選今次要練嘅廣東話目標音，跟住輕西裝馮Sir口肌魔法提示一齊練！</p>
          </div>
          <div class="mode-switch">
            <button type="button" class="mode-btn ${artMode === 'practice' ? 'is-active' : ''}" data-art-mode="practice">🃏 圖卡跟讀＋錄音</button>
            <button type="button" class="mode-btn ${artMode === 'listen' ? 'is-active' : ''}" data-art-mode="listen">👂 小耳朵辨音魔法</button>
          </div>
        </div>

        <div class="sound-pills">${pillsHTML}</div>

        <div class="tip-banner">
          <div class="tip-avatar">${window.FungArt.getFungSirMedia('tip')}</div>
          <div>
            <strong style="color:var(--sun-700);">✨ 馮Sir口肌小魔法（${escapeHtml(group.code)} ${escapeHtml(group.name)}）：</strong>
            <p style="margin:4px 0 0;color:var(--ink-700);">${escapeHtml(group.tip)}</p>
          </div>
        </div>

        ${bodyHTML}
      </section>
    `;
  }

  // ---------- VIEW 3: NARRATIVE ----------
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
    const story = getActiveStory();
    if (narrativeOrder.length !== story.panels.length) {
      initNarrativeStory(story.id);
    }

    const storySwitcher = state.stories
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
              <div class="story-panel-art">${window.FungArt.getStoryPanelSVG(panel.artKey)}</div>
              <div class="story-panel-body">
                <div class="panel-order-bar">
                  <span class="order-badge">${idx + 1}</span>
                  <div style="display:flex;gap:4px;">
                    <button type="button" class="btn btn-outline btn-sm" data-move-panel="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>◀</button>
                    <button type="button" class="btn btn-soft btn-sm" data-swap-panel="${idx}">${isSelected ? '已選取' : '調位'}</button>
                    <button type="button" class="btn btn-outline btn-sm" data-move-panel="${idx}" data-dir="1" ${idx === narrativeOrder.length - 1 ? 'disabled' : ''}>▶</button>
                  </div>
                </div>
                <small style="color:var(--ink-500);">${isRightSpot ? '✅ 呢格排啱位啦！' : '點擊「調位」或 ◀▶ 幫圖畫排先後順序'}</small>
              </div>
            </div>
          `;
        })
        .join('');

      stepBody = `
        <p style="margin:0 0 14px;color:var(--ink-700);">
          <strong>任務第一步：</strong>魔法風吹亂咗 ${story.panelsCount} 張繪本圖畫！請點擊兩張卡「調位」或用 ◀ ▶ 排返正確次序。
        </p>
        <div class="story-panels-grid">${panelsHTML}</div>
        <div class="action-row" style="margin-top:18px;">
          <button type="button" class="btn btn-primary" id="btn-check-order">✨ 檢查故事順序</button>
          <button type="button" class="btn btn-soft" id="btn-auto-order">💡 馮Sir幫我排好睇示範</button>
        </div>
      `;
    } else if (narrativeStep === 2) {
      const orderedPanels = [...story.panels].sort((a, b) => a.order - b.order);
      const cardsHTML = orderedPanels
        .map(
          (panel) => `
          <div class="story-panel-card">
            <div class="story-panel-art">${window.FungArt.getStoryPanelSVG(panel.artKey)}</div>
            <div class="story-panel-body">
              <div class="panel-order-bar">
                <span class="order-badge">${panel.order}</span>
                <span class="connector-pill">🔗 ${escapeHtml(panel.connector)}</span>
              </div>
              <div class="grammar-chips">
                ${panel.elements.map((e) => `<span class="grammar-chip">${escapeHtml(e)}</span>`).join('')}
              </div>
              <p style="margin:4px 0;font-size:0.9rem;font-weight:700;color:var(--ink-900);">💬 ${escapeHtml(panel.prompt)}</p>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;">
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
          <div>
            <strong style="color:var(--sky-700);">🔦 故事文法 8 元素燈塔：時 · 地 · 人 · 起因 · 計劃 · 經過 · 結果 · 感受</strong>
            <p style="margin:4px 0 0;color:var(--ink-700);">逐格睇吓每張圖要講啲咩元素，仲可以借用藍色「魔法連接詞」串起成個故事！</p>
          </div>
        </div>
        <div class="story-panels-grid">${cardsHTML}</div>
        <div class="action-row" style="margin-top:18px;">
          <button type="button" class="btn btn-sun" data-nar-step="3">🎙️ 準備好！去第三步講完整故事 ➡️</button>
        </div>
      `;
    } else {
      const orderedPanels = [...story.panels].sort((a, b) => a.order - b.order);
      const miniStrip = orderedPanels
        .map(
          (p) => `
          <div class="story-panel-card">
            <div class="story-panel-art">${window.FungArt.getStoryPanelSVG(p.artKey)}</div>
            <div class="story-panel-body" style="padding:8px 10px;">
              <span class="connector-pill">${p.order}. ${escapeHtml(p.connector)}</span>
            </div>
          </div>
        `
        )
        .join('');

      const checkItems = [
        { key: 'time', label: '⏰ 時間（幾時？）' },
        { key: 'place', label: '📍 地點（喺邊度？）' },
        { key: 'character', label: '👧 人物（有邊個？）' },
        { key: 'cause', label: '⚡ 起因（發生咩事？）' },
        { key: 'plan', label: '💡 計劃（諗到咩計？）' },
        { key: 'action', label: '🏃 經過（點樣做？）' },
        { key: 'result', label: '🎉 結果（最後點？）' },
        { key: 'feeling', label: '💖 感受（心情點樣？）' }
      ];
      const checkedCount = Object.values(narrativeChecklist).filter(Boolean).length;

      stepBody = `
        <div class="story-panels-grid" style="margin-bottom:18px;">${miniStrip}</div>
        <div class="card card-sky" style="padding:18px;">
          <h3 style="margin:0 0 8px;">🎙️ 小小說書人時間（本機錄音，絕不上傳雲端）</h3>
          <p style="margin:0 0 12px;font-size:0.92rem;color:var(--ink-700);">望住上面排好嘅圖畫，由第 1 格講到最後一格！</p>
          <div class="action-row">
            <button type="button" class="btn ${isRecording && recordingTarget === 'narrative' ? 'recording-pulse' : 'btn-sun'}" id="btn-rec-nar">
              ${isRecording && recordingTarget === 'narrative' ? '⏹️ 停止錄音' : '🎙️ 開始錄我嘅故事'}
            </button>
            ${
              lastRecordingUrl && recordingTarget === 'narrative'
                ? `<button type="button" class="btn btn-mint" id="btn-play-rec">▶️ 播放我講嘅故事</button>`
                : ''
            }
          </div>
        </div>
        <div style="margin-top:18px;">
          <h3 style="margin:0 0 6px;">✅ 故事元素自評表（已包含 ${checkedCount} / 8 個元素）</h3>
          <p style="margin:0 0 10px;font-size:0.9rem;color:var(--ink-500);">同家長數吓頭先講故事有冇講齊以下元素，剔夠 4 項即可完成任務領取 +5 能量星！</p>
          <div class="checklist-grid">
            ${checkItems
              .map(
                (item) => `
                <label class="check-tile ${narrativeChecklist[item.key] ? 'is-checked' : ''}">
                  <input type="checkbox" data-nar-check="${item.key}" ${narrativeChecklist[item.key] ? 'checked' : ''}/>
                  <span>${item.label}</span>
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
            <h1 class="section-title">📖 故事小導演（4格 / 6格故事敍事）</h1>
            <p class="section-sub">${escapeHtml(story.description)}</p>
          </div>
        </div>
        <div class="sound-pills">${storySwitcher}</div>
        ${stepIndicator}
        ${stepBody}
      </section>
    `;
  }

  // ---------- VIEW 4: MY PET & NICKNAME CUSTOMIZER (10 PETS + 20 ADJECTIVES) ----------
  function renderPetPage() {
    const stu = getCurrentStudent();
    const curPet = getPetMeta(stu.petId);
    const curLandmark = state.landmarks.find((l) => l.id === stu.equippedBg) || state.landmarks[0];
    if (!draftAdj) draftAdj = stu.adjective;
    if (!draftAnimal) draftAnimal = stu.animal;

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
      <!-- 1. 寵物互動舞台 -->
      <section class="card card-sky">
        <div class="section-head">
          <div>
            <h1 class="section-title">🐾 我的魔法寵物：${curPet.emoji} ${escapeHtml(curPet.name)}</h1>
            <p class="section-sub">你目前擁有 <strong>⭐ ${stu.stars} 粒語言能量星</strong>，可以餵佢食香港美食、換靚帽同施放魔法！</p>
          </div>
          <button type="button" class="btn btn-soft btn-sm" data-nav="map">🗺️ 去香港社區地圖</button>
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
              <h3 style="margin:0 0 10px;font-size:1.02rem;">🥧 餵香港小食 & 施展魔法</h3>
              <div class="action-row">
                <button type="button" class="btn btn-sun btn-sm" data-feed-pet="蛋撻" data-emoji="🥧">🥧 餵蛋撻 (-2⭐)</button>
                <button type="button" class="btn btn-sun btn-sm" data-feed-pet="菠蘿包" data-emoji="🥐">🥐 餵菠蘿包 (-2⭐)</button>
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

      <!-- 2. 挑選 10 隻小學生最愛寵物 -->
      <section class="card">
        <div class="section-head">
          <div>
            <h2 class="section-title">🌟 選擇我的魔法寵物（共 10 隻可隨時切換）</h2>
            <p class="section-sub">揀選一隻最鍾意嘅小動物陪你一齊練發音同講故事！</p>
          </div>
        </div>
        <div class="pet-picker-grid">${petChoicesHTML}</div>
      </section>

      <!-- 3. 修改自己的名稱：[20正面形容詞]的[動物] -->
      <section class="card card-warm">
        <div class="section-head">
          <div>
            <h2 class="section-title">✏️ 修改我的專屬名稱（格式：[正面性格形容詞]的[動物]）</h2>
            <p class="section-sub">共有 20 個正面性格形容詞供挑選，令你喺努力榜同留言板有獨特又正能量嘅名字！</p>
          </div>
          <span class="portal-tag tag-sun" style="font-size:0.95rem;padding:6px 14px;">
            預覽：${escapeHtml(stu.grade)} - ${escapeHtml(draftAdj)}的${escapeHtml(draftAnimal)}
          </span>
        </div>

        <div style="margin-bottom:14px;">
          <strong style="display:block;margin-bottom:8px;color:var(--sky-700);">① 揀選正面性格形容詞（20 個）：</strong>
          <div class="chip-select-grid">${adjChipsHTML}</div>
        </div>

        <div style="margin-bottom:16px;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <strong style="color:var(--sun-700);">② 揀選動物名稱：</strong>
            <button type="button" class="btn btn-outline btn-sm" id="btn-sync-pet-animal">🔄 同步用返目前寵物（${escapeHtml(curPet.animal)}）</button>
          </div>
          <div class="chip-select-grid">${animalChipsHTML}</div>
        </div>

        <button type="button" class="btn btn-primary" id="btn-save-nickname">💾 確認更新我嘅名字</button>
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
                    ? `<span class="portal-tag tag-mint">📍 寵物而家喺呢度</span>`
                    : unlocked
                    ? `<button type="button" class="btn btn-soft btn-sm" data-set-bg="${lm.id}">帶寵物去呢度</button>`
                    : `<button type="button" class="btn btn-sun btn-sm" data-unlock-lm="${lm.id}">✨ 用 ${lm.cost}⭐ 施法解鎖</button>`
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
            <p class="section-sub">做發音同故事練習儲滿能量星，帶住你隻魔法寵物遊遍香港！</p>
          </div>
          <button type="button" class="btn btn-soft btn-sm" data-nav="pet">🐾 返去睇我的寵物</button>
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
          <span class="portal-tag tag-sky">${escapeHtml(a.tag)}</span>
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
            <p class="section-sub">由馮Sir精選嘅香港校本家居語言引導文章與實用技巧</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-nav="board">💬 去留言板 / 私密問馮Sir</button>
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

  // ---------- VIEW 7: DEDICATED MESSAGE BOARD PAGE ----------
  function renderMessageBoard() {
    const stu = getCurrentStudent();
    const pet = getPetMeta(stu.petId);
    const display = formatStudentDisplay(stu);

    let subBody = '';
    if (boardSubTab === 'public') {
      const postsHTML = state.boardPosts
        .map(
          (p) => `
          <article class="board-post-card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span style="font-size:1.3rem;">${escapeHtml(p.petEmoji || '✨')}</span>
                <strong>${escapeHtml(p.authorDisplay)}</strong>
                <span class="portal-tag tag-sun">${escapeHtml(p.tag)}</span>
              </div>
              <small style="color:var(--ink-500);">${escapeHtml(p.date)}</small>
            </div>
            <p style="margin:2px 0;color:var(--ink-700);">${escapeHtml(p.content)}</p>
            ${
              p.fungSirReply
                ? `<div class="board-reply-box">
                     <strong>💬 馮Sir回覆：</strong>${escapeHtml(p.fungSirReply)}
                   </div>`
                : ''
            }
            <div style="display:flex;justify-content:flex-end;">
              <button type="button" class="btn btn-sm ${p.likedByMe ? 'btn-sun' : 'btn-outline'}" data-like-post="${p.id}">
                💖 打氣 (${p.likes || 0})
              </button>
            </div>
          </article>
        `
        )
        .join('');

      subBody = `
        <div class="privacy-callout" style="margin-bottom:16px;">
          🌟 <strong>公開打氣牆（匿名守護私隱）：</strong>全校同學與家長只會以動物代號（「${escapeHtml(display)}」）發佈分享與互相打氣！如需查詢個別訓練問題，請切換右上角「🔒 私密聯絡馮Sir」。
        </div>

        <form id="board-public-form" class="card card-sky form-stack" style="padding:18px;margin-bottom:18px;">
          <h3 style="margin:0;font-size:1.05rem;">✍️ 留低你嘅練習心得或打氣說話</h3>
          <div class="grid-2">
            <div class="field">
              <label for="bp-role">發佈身份</label>
              <select id="bp-role">
                <option value="${escapeHtml(display)}">${escapeHtml(display)}（學生）</option>
                <option value="${escapeHtml(display)} 家長">${escapeHtml(display)} 家長</option>
              </select>
            </div>
            <div class="field">
              <label for="bp-tag">心情／進度標籤</label>
              <select id="bp-tag">
                <option value="🌟 完成本週目標">🌟 完成本週目標</option>
                <option value="🎉 發音進步">🎉 發音進步</option>
                <option value="📖 故事好叻">📖 故事好叻</option>
                <option value="💪 互相打氣">💪 互相打氣</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label for="bp-text">留言內容</label>
            <textarea id="bp-text" rows="3" placeholder="例如：今日跟住馮Sir提示讀啱咗 /g-/ 家家音，仲幫小海豚買咗星星魔法帽！" required></textarea>
          </div>
          <div>
            <button type="submit" class="btn btn-primary btn-sm">✨ 張貼到魔法留言板</button>
          </div>
        </form>

        <div class="form-stack">${postsHTML}</div>
      `;
    } else {
      subBody = `
        <div class="privacy-callout" style="margin-bottom:16px;">
          🔒 <strong>一對一私密聯絡箱：</strong>此表單提交嘅訊息<strong>唔會公開顯示</strong>，只會直接傳送至「馮Sir管理後台」，方便家長放心查詢個別訓練或 SEN 支援需要。
        </div>

        <form id="parent-msg-form" class="card card-warm form-stack" style="padding:20px;">
          <div class="grid-2">
            <div class="field">
              <label for="pm-alias">學生代號與名稱</label>
              <input id="pm-alias" type="text" value="${escapeHtml(display)} (${escapeHtml(stu.code)})" required />
            </div>
            <div class="field">
              <label for="pm-topic">查詢主題</label>
              <select id="pm-topic">
                <option value="發音練習查詢">發音練習查詢（/g-/, /z-/, /d-/, /-n/）</option>
                <option value="故事敍事訓練">故事敍事訓練</option>
                <option value="家居訓練習慣與動機">家居訓練習慣與動機</option>
                <option value="預約面談／電話跟進">預約面談／電話跟進</option>
                <option value="其他建議">其他建議</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label for="pm-text">留給馮Sir的私密訊息</label>
            <textarea id="pm-text" rows="4" placeholder="例如：阿仔今日練 /z-/ 吱吱音好開心，想問吓屋企點樣可以再練多啲短句？" required></textarea>
          </div>
          <div>
            <button type="submit" class="btn btn-primary">📨 私密傳送給馮Sir</button>
          </div>
        </form>
      `;
    }

    return `
      <section class="card">
        <div class="section-head">
          <div>
            <h1 class="section-title">💬 魔法留言板 & 聯絡馮Sir</h1>
            <p class="section-sub">以「${pet.emoji} ${escapeHtml(display)}」身份同全校同學家長交流打氣，或私密聯絡馮Sir</p>
          </div>
          <div class="mode-switch">
            <button type="button" class="mode-btn ${boardSubTab === 'public' ? 'is-active' : ''}" data-board-tab="public">🌟 社區打氣留言板</button>
            <button type="button" class="mode-btn ${boardSubTab === 'private' ? 'is-active' : ''}" data-board-tab="private">🔒 私密聯絡馮Sir</button>
          </div>
        </div>
        ${subBody}
      </section>
    `;
  }

  // ---------- VIEW 8: ADMIN PANEL ----------
  function renderAdmin() {
    if (!adminUnlocked) {
      return `
        <section class="card" style="max-width:460px;margin:20px auto;">
          <div style="text-align:center;margin-bottom:14px;">
            <div style="width:110px;height:110px;margin:0 auto;border-radius:50%;overflow:hidden;border:2px solid var(--sky-200);">
              ${window.FungArt.getFungSirMedia('happy')}
            </div>
            <h1 style="margin:10px 0 4px;font-size:1.35rem;">⚙️ 馮Sir 專用網頁後台</h1>
            <p style="margin:0;color:var(--ink-500);font-size:0.9rem;">請輸入治療師管理密碼（MVP 示範預設密碼：<strong>1234</strong>）</p>
          </div>
          <form id="admin-login-form" class="form-stack">
            <div class="field">
              <label for="admin-pin-input">管理密碼</label>
              <input id="admin-pin-input" type="password" placeholder="輸入 1234" required />
            </div>
            <button type="submit" class="btn btn-primary">🔓 進入後台</button>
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
      subBody = `
        <div class="section-head">
          <h2 style="margin:0;font-size:1.15rem;">📊 學生編號與本週進度（匿名化管理）</h2>
          <button type="button" class="btn btn-soft btn-sm" id="btn-export-csv">📥 匯出 CSV 進度報告</button>
        </div>

        <div class="data-table-wrap" style="margin-bottom:20px;">
          <table class="data-table">
            <thead>
              <tr>
                <th>學生編號</th>
                <th>顯示名稱</th>
                <th>寵物</th>
                <th>本週進度</th>
                <th>能量星</th>
                <th>總練習</th>
                <th>發音表現（清晰/需練）</th>
                <th>地標</th>
              </tr>
            </thead>
            <tbody>
              ${state.students
                .map((s) => {
                  const pet = getPetMeta(s.petId);
                  const artSummary =
                    Object.entries(s.artStats || {})
                      .map(([gid, st]) => {
                        const grp = state.articulationGroups.find((g) => g.id === gid);
                        return `${grp ? grp.code : gid}: ${st.right}/${st.tryAgain}`;
                      })
                      .join(' · ') || '尚未開始';
                  return `
                    <tr>
                      <td><strong>${escapeHtml(s.code)}</strong></td>
                      <td>${escapeHtml(formatStudentDisplay(s))}</td>
                      <td>${pet.emoji} ${escapeHtml(pet.name)}</td>
                      <td>${s.weeklySessions || 0} / ${s.weeklyTarget || 3} 次</td>
                      <td>⭐ ${s.stars}</td>
                      <td>${s.totalSessions} 次</td>
                      <td>${escapeHtml(artSummary)}</td>
                      <td>${s.unlockedLandmarks.length} / ${state.landmarks.length}</td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>

        <div class="card card-sky" style="padding:18px;">
          <h3 style="margin:0 0 10px;">➕ 新增學生編號（新增後即可於登入頁輸入使用）</h3>
          <form id="admin-add-student-form" class="form-stack">
            <div class="grid-2">
              <div class="field">
                <label>學生編號（如 ST006）</label>
                <input id="as-code" placeholder="ST006" required />
              </div>
              <div class="field">
                <label>級別</label>
                <select id="as-grade">
                  <option>P1</option><option>P2</option><option>P3</option><option>P4</option><option>P5</option><option>P6</option>
                </select>
              </div>
            </div>
            <div class="grid-2">
              <div class="field">
                <label>預設正面性格形容詞</label>
                <select id="as-adj">
                  ${state.adjectives.map((a) => `<option value="${escapeHtml(a)}">${escapeHtml(a)}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label>預設寵物</label>
                <select id="as-pet">
                  ${state.pets.map((p) => `<option value="${p.id}">${p.emoji} ${escapeHtml(p.name)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div>
              <button type="submit" class="btn btn-primary btn-sm">➕ 建立學生編號</button>
            </div>
          </form>
        </div>
      `;
    } else if (adminSubTab === 'messages') {
      subBody = `
        <h2 style="margin:0 0 10px;font-size:1.15rem;">🔒 家長私密信箱（${state.parentMessages.length} 則）</h2>
        <div class="form-stack" style="margin-bottom:24px;">
          ${state.parentMessages
            .map(
              (m) => `
              <article class="article-card">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                  <div>
                    <strong>${escapeHtml(m.studentDisplay)}</strong> ·
                    <span class="portal-tag tag-sky">${escapeHtml(m.topic)}</span>
                    <small style="color:var(--ink-500);margin-left:6px;">${escapeHtml(m.date)}</small>
                  </div>
                  <button type="button" class="btn btn-sm ${m.status === '已跟進' ? 'btn-mint' : 'btn-sun'}" data-toggle-msg="${m.id}">
                    ${m.status === '已跟進' ? '✅ 已跟進' : '標記為已跟進'}
                  </button>
                </div>
                <p style="margin:6px 0 0;color:var(--ink-700);">${escapeHtml(m.message)}</p>
              </article>
            `
            )
            .join('')}
        </div>

        <h2 style="margin:0 0 10px;font-size:1.15rem;">💬 社區留言板管理（馮Sir回覆與審核）</h2>
        <div class="form-stack">
          ${state.boardPosts
            .map(
              (p) => `
              <article class="article-card">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                  <div>
                    <strong>${escapeHtml(p.petEmoji)} ${escapeHtml(p.authorDisplay)}</strong> ·
                    <span class="portal-tag tag-sun">${escapeHtml(p.tag)}</span>
                  </div>
                  <button type="button" class="btn btn-danger btn-sm" data-del-post="${p.id}">🗑️ 刪除留言</button>
                </div>
                <p style="margin:4px 0;">${escapeHtml(p.content)}</p>
                <form class="inline-form" data-reply-form="${p.id}" style="display:flex;gap:8px;flex-wrap:wrap;">
                  <input type="text" value="${escapeHtml(p.fungSirReply || '')}" placeholder="輸入馮Sir公開鼓勵回覆..." style="flex:1;min-width:200px;padding:9px 12px;border-radius:12px;border:1.5px solid var(--border-soft);" />
                  <button type="submit" class="btn btn-primary btn-sm">💬 儲存回覆</button>
                </form>
              </article>
            `
            )
            .join('')}
        </div>
      `;
    } else if (adminSubTab === 'content') {
      subBody = `
        <div class="grid-2">
          <div class="card" style="padding:18px;">
            <h3 style="margin:0 0 10px;">➕ 新增發音詞卡（即時上架）</h3>
            <form id="admin-add-word-form" class="form-stack">
              <div class="field">
                <label>選擇目標音組</label>
                <select id="aw-group">
                  ${state.articulationGroups.map((g) => `<option value="${g.id}">${escapeHtml(g.code)} ${escapeHtml(g.name)}</option>`).join('')}
                </select>
              </div>
              <div class="grid-2">
                <div class="field"><label>詞語</label><input id="aw-word" placeholder="例：巴士站" required /></div>
                <div class="field"><label>標紅目標字</label><input id="aw-char" placeholder="例：站" required /></div>
              </div>
              <div class="grid-2">
                <div class="field"><label>粵拼</label><input id="aw-jp" placeholder="例：baa1 si2 zaam6" required /></div>
                <div class="field"><label>辨音干擾詞</label><input id="aw-foil" placeholder="例：巴士衫" required /></div>
              </div>
              <div class="grid-2">
                <div class="field"><label>代表圖示 Emoji</label><input id="aw-emoji" value="🚌" required /></div>
                <div class="field"><label>香港生活例句</label><input id="aw-sent" placeholder="例：我喺巴士站排隊等車。" required /></div>
              </div>
              <button type="submit" class="btn btn-primary btn-sm">➕ 加入詞庫</button>
            </form>
          </div>

          <div class="card" style="padding:18px;">
            <h3 style="margin:0 0 10px;">📢 更新「馮Sir的話」及發佈家長資源</h3>
            <form id="admin-quote-form" class="form-stack" style="margin-bottom:18px;">
              <div class="field">
                <label>首頁「馮Sir的話」公告</label>
                <textarea id="aq-text" rows="3" required>${escapeHtml(state.settings.fungSirMessage)}</textarea>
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
      subBody = `
        <h2 style="margin:0 0 10px;font-size:1.15rem;">💾 資料備份與雲端升級</h2>
        <p style="color:var(--ink-500);font-size:0.92rem;">
          現時資料自動保存在本機瀏覽器。你隨時可以匯出 JSON 備份，或按指南接入免費 Supabase 跨裝置同步。
        </p>
        <div class="action-row">
          <button type="button" class="btn btn-primary btn-sm" id="btn-export-json">📦 匯出全部資料 (JSON)</button>
          <button type="button" class="btn btn-danger btn-sm" id="btn-reset-demo">🔄 重設為初始示範資料</button>
        </div>
      `;
    }

    return `
      <section class="card">
        <div class="section-head">
          <div>
            <h1 class="section-title">⚙️ 馮Sir 校本言語治療管理後台</h1>
            <p class="section-sub">管理學生編號進度、回覆留言板與私密信箱、即時更新題庫公告</p>
          </div>
          <div class="action-row">
            ${getCurrentStudent() ? `<button type="button" class="btn btn-soft btn-sm" data-nav="home">🏠 返回首頁</button>` : `<button type="button" class="btn btn-soft btn-sm" data-nav="login">🔑 去學生登入頁</button>`}
            <button type="button" class="btn btn-outline btn-sm" id="btn-admin-lock">🔒 登出後台</button>
          </div>
        </div>

        <div class="admin-tabs">
          <button type="button" class="btn btn-sm ${adminSubTab === 'students' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="students">📊 學生編號與進度 (${state.students.length})</button>
          <button type="button" class="btn btn-sm ${adminSubTab === 'messages' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="messages">📬 留言與信箱 ${unreadCount > 0 ? `(${unreadCount} 未讀)` : ''}</button>
          <button type="button" class="btn btn-sm ${adminSubTab === 'content' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="content">🧩 題庫與公告</button>
          <button type="button" class="btn btn-sm ${adminSubTab === 'backup' ? 'btn-primary' : 'btn-outline'}" data-admin-tab="backup">💾 備份與重設</button>
        </div>

        ${subBody}
      </section>
    `;
  }

  // ---------- Weekly Modal ----------
  function openWeeklyModal() {
    const stu = getCurrentStudent();
    if (!stu) return;
    const modal = document.getElementById('weekly-modal');
    const body = document.getElementById('weekly-modal-body');
    const done = stu.weeklySessions || 0;
    const target = stu.weeklyTarget || 3;
    const pct = Math.min(100, Math.round((done / target) * 100));
    const weekdays = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];
    const daysDone = stu.weeklyDays || [];

    body.innerHTML = `
      <p style="margin:0 0 10px;color:var(--ink-700);">
        <strong>${escapeHtml(formatStudentDisplay(stu))}</strong> 今個星期已完成 <strong>${done} / ${target} 次</strong>家居語言練習！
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
        💬 <strong>馮Sir鼓勵：</strong>${done >= target ? '好叻呀！今個星期目標已經達標，可以去獎勵你隻寵物啦！' : `仲差 ${target - done} 次就完成本週目標，每日只需 5 分鐘，一齊加油！`}
      </div>
      <div class="action-row">
        <button type="button" class="btn btn-primary btn-sm" id="wm-go-art">🗣️ 去練發音</button>
        <button type="button" class="btn btn-sun btn-sm" id="wm-go-nar">📖 去講故事</button>
      </div>
    `;
    document.getElementById('wm-go-art').onclick = () => {
      modal.hidden = true;
      navigate('articulation');
    };
    document.getElementById('wm-go-nar').onclick = () => {
      modal.hidden = true;
      navigate('narrative');
    };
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
    else if (currentTab === 'board') main.innerHTML = renderMessageBoard();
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
          b.classList.toggle('is-active', b.dataset.demoCode === loginInputVal.trim().toUpperCase());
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
        artCardIdx = 0;
        listenQuestion = null;
        listenFeedback = null;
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

    const grp = getActiveArtGroup();
    const card = grp.words[artCardIdx] || grp.words[0];
    const btnSpeakWord = document.getElementById('btn-speak-word');
    if (btnSpeakWord) btnSpeakWord.addEventListener('click', () => speakCantonese(card.word, 0.92));
    const btnSpeakSlow = document.getElementById('btn-speak-slow');
    if (btnSpeakSlow) btnSpeakSlow.addEventListener('click', () => speakCantonese(card.word, 0.62));
    const btnSpeakSentence = document.getElementById('btn-speak-sentence');
    if (btnSpeakSentence) btnSpeakSentence.addEventListener('click', () => speakCantonese(card.sentence, 0.9));
    const btnRecArt = document.getElementById('btn-rec-art');
    if (btnRecArt) btnRecArt.addEventListener('click', () => toggleLocalRecord('art'));
    const btnPlayRec = document.getElementById('btn-play-rec');
    if (btnPlayRec) btnPlayRec.addEventListener('click', playLocalRecording);

    const recordArtResult = (isRight) => {
      const stu = getCurrentStudent();
      if (!stu) return;
      if (!stu.artStats) stu.artStats = {};
      if (!stu.artStats[grp.id]) stu.artStats[grp.id] = { right: 0, tryAgain: 0 };
      if (isRight) stu.artStats[grp.id].right += 1;
      else stu.artStats[grp.id].tryAgain += 1;
      artSprintDone += 1;

      if (artSprintDone >= 5) {
        artSprintDone = 0;
        recordCompletedSession(stu);
        addStars(3, '完成 5 張發音魔法卡！');
      } else {
        saveState();
        showToast(isRight ? '🌟 好清晰！繼續下一張！' : '💪 已記低再練，好有毅力！');
      }
      artCardIdx = (artCardIdx + 1) % grp.words.length;
      render();
    };
    const btnArtRight = document.getElementById('btn-art-right');
    if (btnArtRight) btnArtRight.addEventListener('click', () => recordArtResult(true));
    const btnArtRetry = document.getElementById('btn-art-retry');
    if (btnArtRetry) btnArtRetry.addEventListener('click', () => recordArtResult(false));
    const btnArtPrev = document.getElementById('btn-art-prev');
    if (btnArtPrev) btnArtPrev.addEventListener('click', () => { artCardIdx = (artCardIdx - 1 + grp.words.length) % grp.words.length; render(); });
    const btnArtNext = document.getElementById('btn-art-next');
    if (btnArtNext) btnArtNext.addEventListener('click', () => { artCardIdx = (artCardIdx + 1) % grp.words.length; render(); });

    const btnListenPlay = document.getElementById('btn-listen-play');
    if (btnListenPlay && listenQuestion) btnListenPlay.addEventListener('click', () => speakCantonese(listenQuestion.spokenText, 0.85));
    document.querySelectorAll('[data-listen-ans]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!listenQuestion || listenFeedback) return;
        const guess = btn.dataset.listenAns === 'true';
        const ok = guess === listenQuestion.isCorrectPronunciation;
        listenFeedback = {
          ok,
          text: listenQuestion.isCorrectPronunciation
            ? `頭先魔法精靈讀嘅係正確嘅「${listenQuestion.word.word}」！`
            : `頭先魔法精靈不小心將「${listenQuestion.word.word}」讀錯做「${listenQuestion.word.foilWord}」！`
        };
        if (ok) addStars(1, '小耳朵辨音答啱！');
        render();
      });
    });
    const btnListenNext = document.getElementById('btn-listen-next');
    if (btnListenNext) btnListenNext.addEventListener('click', () => { prepareListenQuestion(); render(); });

    // ---- Narrative events ----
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
          addStars(2, '故事順序完全排啱！');
          narrativeStep = 2;
        } else {
          showToast('💡 有啲格排啱咗綠色框，試吓再調一調其餘圖畫！');
        }
        render();
      });
    }
    const btnAutoOrder = document.getElementById('btn-auto-order');
    if (btnAutoOrder) {
      btnAutoOrder.addEventListener('click', () => {
        narrativeOrder = [...getActiveStory().panels].sort((a, b) => a.order - b.order).map((p) => p.id);
        orderChecked = true;
        showToast('✨ 馮Sir已幫你排好順序，一齊睇故事元素啦！');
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
        if (Object.values(narrativeChecklist).filter(Boolean).length < 4) {
          showToast('試吓講多幾個故事元素，並喺上面剔選最少 4 項呀！');
          return;
        }
        const stu = getCurrentStudent();
        recordCompletedSession(stu);
        stu.narrativeDone = (stu.narrativeDone || 0) + 1;
        addStars(5, '完成故事小導演任務！');
        navigate('pet');
      });
    }

    // ---- Pet, 10 Pets Picker & 20 Adjectives Nickname Editor ----
    document.querySelectorAll('[data-feed-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = getCurrentStudent();
        if (stu.stars < 2) return showToast('能量星唔夠 2 粒！去發音魔法屋或故事小導演儲星星啦！');
        stu.stars -= 2;
        stu.petHunger = Math.min(100, stu.petHunger + 15);
        stu.petMood = Math.min(100, stu.petMood + 12);
        petHappyBoost = true;
        saveState();
        render();
        triggerSpellParticles([btn.dataset.emoji, '💖', '✨']);
        showToast(`🐾 寵物食咗香噴噴${btn.dataset.feedPet}，開心到跳起！`);
        setTimeout(() => { petHappyBoost = false; }, 2000);
      });
    });

    document.querySelectorAll('[data-cast-spell]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = getCurrentStudent();
        if (stu.stars < 1) return showToast('能量星唔夠 1 粒，快啲去練習儲星啦！');
        stu.stars -= 1;
        stu.petMood = Math.min(100, stu.petMood + 8);
        saveState();
        triggerSpellParticles(btn.dataset.castSpell === 'bubbles' ? ['🫧', '💧', '✨'] : ['⭐', '🌈', '✨', '🌟']);
        showToast('✨ 語言魔法施展成功！香港天空閃閃發光！', true);
      });
    });

    document.querySelectorAll('[data-buy-hat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = getCurrentStudent();
        const hat = state.hats.find((h) => h.id === btn.dataset.buyHat);
        if (!hat) return;
        if (stu.stars < hat.cost) return showToast(`需要 ${hat.cost} 粒能量星先可以兌換「${hat.name}」呀！`);
        stu.stars -= hat.cost;
        stu.ownedHats.push(hat.id);
        stu.equippedHat = hat.id;
        saveState();
        render();
        triggerSpellParticles(['✨', hat.icon, '🎉']);
        showToast(`🎩 成功換上「${hat.name}」！`, true);
      });
    });

    document.querySelectorAll('[data-equip-hat]').forEach((btn) => {
      btn.addEventListener('click', () => { getCurrentStudent().equippedHat = btn.dataset.equipHat; saveState(); render(); });
    });

    document.querySelectorAll('[data-pick-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = getCurrentStudent();
        const pet = getPetMeta(btn.dataset.pickPet);
        stu.petId = pet.id;
        draftAnimal = pet.animal;
        saveState();
        render();
        triggerSpellParticles([pet.emoji, '✨', '💖']);
        showToast(`🐾 已切換魔法寵物為「${pet.name}」！你亦可以順便更新下面個動物名字！`, true);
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
        stu.adjective = draftAdj || stu.adjective;
        stu.animal = draftAnimal || stu.animal;
        saveState();
        render();
        showToast(`✨ 已更新你嘅專屬名稱：${formatStudentDisplay(stu)}！`, true);
      });
    }

    // ---- HK Map events ----
    document.querySelectorAll('[data-unlock-lm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = getCurrentStudent();
        const lm = state.landmarks.find((l) => l.id === btn.dataset.unlockLm);
        if (!lm) return;
        if (stu.stars < lm.cost) return showToast(`仲差 ${lm.cost - stu.stars} 粒能量星就可以解鎖「${lm.name}」！`);
        stu.stars -= lm.cost;
        stu.unlockedLandmarks.push(lm.id);
        stu.equippedBg = lm.id;
        saveState();
        render();
        showToast(`🎉 恭喜解鎖香港魔法地標：${lm.name}！`, true);
      });
    });
    document.querySelectorAll('[data-set-bg]').forEach((btn) => {
      btn.addEventListener('click', () => { getCurrentStudent().equippedBg = btn.dataset.setBg; saveState(); render(); showToast('🗺️ 已帶寵物傳送到新地標！'); });
    });

    // ---- Message Board events ----
    document.querySelectorAll('[data-board-tab]').forEach((btn) => {
      btn.addEventListener('click', () => { boardSubTab = btn.dataset.boardTab; render(); });
    });

    const publicBoardForm = document.getElementById('board-public-form');
    if (publicBoardForm) {
      publicBoardForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const stu = getCurrentStudent();
        const pet = getPetMeta(stu.petId);
        const authorDisplay = document.getElementById('bp-role').value;
        const tag = document.getElementById('bp-tag').value;
        const content = document.getElementById('bp-text').value.trim();
        if (!content) return;
        const now = new Date();
        const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        state.boardPosts.unshift({
          id: 'post-' + Date.now(),
          authorDisplay,
          petEmoji: pet.emoji,
          tag,
          content,
          date: dateStr,
          likes: 0,
          likedByMe: false,
          fungSirReply: ''
        });
        saveState();
        render();
        showToast('💬 已張貼到社區魔法留言板！', true);
      });
    }

    document.querySelectorAll('[data-like-post]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const post = state.boardPosts.find((p) => p.id === btn.dataset.likePost);
        if (!post) return;
        post.likedByMe = !post.likedByMe;
        post.likes = Math.max(0, (post.likes || 0) + (post.likedByMe ? 1 : -1));
        saveState();
        render();
      });
    });

    const pmForm = document.getElementById('parent-msg-form');
    if (pmForm) {
      pmForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const studentDisplay = document.getElementById('pm-alias').value.trim();
        const topic = document.getElementById('pm-topic').value;
        const message = document.getElementById('pm-text').value.trim();
        if (!studentDisplay || !message) return;
        const now = new Date();
        const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        state.parentMessages.unshift({
          id: 'msg-' + Date.now(),
          date: dateStr,
          studentDisplay,
          topic,
          message,
          status: '未回覆'
        });
        saveState();
        pmForm.reset();
        showToast('💌 私密訊息已傳送給馮Sir！可於後台查看。', true);
      });
    }

    // ---- Admin Panel events ----
    const adminLoginForm = document.getElementById('admin-login-form');
    if (adminLoginForm) {
      adminLoginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const pin = document.getElementById('admin-pin-input').value.trim();
        if (pin === state.settings.adminPin) {
          adminUnlocked = true;
          render();
          showToast('🔓 歡迎返到馮Sir專用管理後台！');
        } else {
          showToast('❌ 密碼不正確（示範密碼：1234）');
        }
      });
    }

    const btnAdminLock = document.getElementById('btn-admin-lock');
    if (btnAdminLock) {
      btnAdminLock.addEventListener('click', () => {
        adminUnlocked = false;
        if (!getCurrentStudent()) navigate('login');
        else render();
      });
    }

    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => { adminSubTab = btn.dataset.adminTab; render(); });
    });

    const addStuForm = document.getElementById('admin-add-student-form');
    if (addStuForm) {
      addStuForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = document.getElementById('as-code').value.trim().toUpperCase();
        const grade = document.getElementById('as-grade').value;
        const adjective = document.getElementById('as-adj').value;
        const petId = document.getElementById('as-pet').value;
        if (!code) return;
        if (state.students.some((s) => s.code.toUpperCase() === code)) {
          return showToast('⚠️ 此學生編號已存在，請用另一個編號！');
        }
        const pet = getPetMeta(petId);
        state.students.push({
          code,
          grade,
          adjective,
          animal: pet.animal,
          petId: pet.id,
          stars: 5,
          weeklySessions: 0,
          weeklyTarget: 3,
          weeklyDays: [],
          totalSessions: 0,
          petHunger: 80,
          petMood: 85,
          equippedHat: 'none',
          equippedBg: 'school',
          ownedHats: ['none'],
          unlockedLandmarks: ['school'],
          artStats: {},
          narrativeDone: 0,
          lastActive: '尚未登入'
        });
        saveState();
        render();
        showToast(`✅ 已建立 ${code} (${grade} - ${adjective}的${pet.animal})！`, true);
      });
    }

    document.querySelectorAll('[data-toggle-msg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const msg = state.parentMessages.find((m) => m.id === btn.dataset.toggleMsg);
        if (msg) {
          msg.status = msg.status === '已跟進' ? '未回覆' : '已跟進';
          saveState();
          render();
        }
      });
    });

    document.querySelectorAll('[data-del-post]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.boardPosts = state.boardPosts.filter((p) => p.id !== btn.dataset.delPost);
        saveState();
        render();
        showToast('🗑️ 已移除該則留言');
      });
    });

    document.querySelectorAll('[data-reply-form]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const post = state.boardPosts.find((p) => p.id === form.dataset.replyForm);
        if (post) {
          post.fungSirReply = form.querySelector('input').value.trim();
          saveState();
          render();
          showToast('💬 已更新馮Sir回覆！', true);
        }
      });
    });

    const addWordForm = document.getElementById('admin-add-word-form');
    if (addWordForm) {
      addWordForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const gid = document.getElementById('aw-group').value;
        const targetGrp = state.articulationGroups.find((g) => g.id === gid);
        if (!targetGrp) return;
        targetGrp.words.push({
          id: 'w-' + Date.now(),
          word: document.getElementById('aw-word').value.trim(),
          targetChar: document.getElementById('aw-char').value.trim(),
          jyutping: document.getElementById('aw-jp').value.trim(),
          foilWord: document.getElementById('aw-foil').value.trim(),
          emoji: document.getElementById('aw-emoji').value.trim() || '✨',
          sentence: document.getElementById('aw-sent').value.trim()
        });
        saveState();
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
        showToast('✅ 已更新首頁「馮Sir的話」！', true);
      });
    }

    const addResForm = document.getElementById('admin-add-res-form');
    if (addResForm) {
      addResForm.addEventListener('submit', (e) => {
        e.preventDefault();
        state.resources.unshift({
          id: 'res-' + Date.now(),
          category: '馮Sir推介',
          title: document.getElementById('ar-title').value.trim(),
          url: document.getElementById('ar-url').value.trim(),
          desc: document.getElementById('ar-desc').value.trim()
        });
        saveState();
        addResForm.reset();
        showToast('✅ 已發佈新資源連結！', true);
      });
    }

    const btnExportCsv = document.getElementById('btn-export-csv');
    if (btnExportCsv) {
      btnExportCsv.addEventListener('click', () => {
        const rows = [['學生編號', '顯示名稱', '寵物', '本週完成次數', '本週目標', '總練習次數', '能量星', '故事完成', '已解鎖地標']];
        state.students.forEach((s) => {
          rows.push([
            s.code,
            formatStudentDisplay(s),
            getPetMeta(s.petId).name,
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
        a.download = 'fung-sir-st-progress.csv';
        a.click();
        showToast('📥 已匯出學生進度 CSV 報告！');
      });
    }

    const btnExportJson = document.getElementById('btn-export-json');
    if (btnExportJson) {
      btnExportJson.addEventListener('click', () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
        a.download = 'fung-sir-st-backup.json';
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
        showToast('🔄 已重設為初始示範資料！');
      });
    }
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

    updateHeaderUI();
    render();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
