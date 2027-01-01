/* Oakville Syllable-Timed Speech (STS) — 機械人流暢說話站
 * Pure static JS module (no build step, GitHub Pages compatible).
 * Independent localStorage key per student: stHub_oakville_${studentId}
 */
(function () {
  'use strict';

  const STORAGE_PREFIX = 'stHub_oakville_';

  const state = {
    activeTab: 'intro', // 'intro' | 'log' | 'practice'
    weekOffset: 0, // 0 = current week, -1 = previous week
    chartRange: 7, // 7 | 28
    showRefModal: false,
    demoIdx: 0,
    demoHighlightIdx: -1,
    rhythmMode: 'manual', // 'manual' | 'auto'
    autoSpeed: 1.5, // 1.5 or 2.0 chars/sec
    metronomeOn: true,
    autoSpeakTTS: false,
    selectedLevel: 1,
    selectedGame: 'battery_tap',
    // Per-game UI states
    batteryIdx: 0,
    batteryLit: {},
    wheelThemeIdx: 0,
    wheelWord: '',
    wheelLit: {},
    wheelGears: 0,
    trainIdx: 0,
    trainLit: {},
    slotWho: '大象',
    slotWhere: '喺泳池',
    slotWhat: '食蛋撻',
    slotLit: {},
    bridgeIdx: 0,
    bridgePickB: '',
    bridgeLitA: {},
    bridgeLitB: {},
    bridgeBreathed: false,
    crystalIdx: 0,
    crystalPickB: '',
    crystalCustom: '',
    crystalLitA: {},
    crystalLitB: {},
    crystalBreathed: false,
    theaterPassageIdx: 0,
    theaterSentenceIdx: 0,
    theaterMode: 'relay', // 'relay' | 'solo'
    theaterLit: {},
    diceCharIdx: 0,
    dicePlaceIdx: 0,
    diceEventIdx: 0,
    diceStepsDone: [false, false, false],
    chatTopicIdx: 0,
    chatSecondsLeft: 60,
    chatRunning: false,
    // 100% local MediaRecorder state (L3/L4)
    recStatus: 'idle', // 'idle' | 'recording' | 'ready' | 'error'
    recSeconds: 0,
    recUrl: '',
    recError: '',
    // End evaluator
    showEvaluator: false,
    smoothPercent: 80,
    lastActiveGameName: '🤖 機械人入電站'
  };

  let demoTimers = [];
  let autoTimer = null;
  let autoHighlightIdx = -1;
  let autoTotalLen = 0;
  let chatInterval = null;
  let audioCtx = null;
  let localRecorder = null;
  let localStream = null;
  let localChunks = [];
  let localRecTimer = null;
  let localRecCancelled = false;
  let currentStudentRef = null;
  let currentBridgeRef = null;

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getBank() {
    return window.STUTTERING_OAKVILLE_BANK || null;
  }

  function ensureBankLoaded(onReady) {
    if (getBank()) return;
    if (typeof fetch !== 'function') return;
    fetch('./data/stuttering-oakville-bank.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json && Array.isArray(json.levels)) {
          window.STUTTERING_OAKVILLE_BANK = json;
          if (typeof onReady === 'function') onReady();
        }
      })
      .catch(() => {});
  }

  function getHKDateParts(offsetDays = 0) {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const hk = new Date(utcMs + 8 * 3600000 + offsetDays * 86400000);
    return {
      y: hk.getUTCFullYear(),
      m: hk.getUTCMonth() + 1,
      d: hk.getUTCDate(),
      dow: hk.getUTCDay() // 0 Sun .. 6 Sat
    };
  }

  function fmtDateKey(parts) {
    const mm = String(parts.m).padStart(2, '0');
    const dd = String(parts.d).padStart(2, '0');
    return `${parts.y}-${mm}-${dd}`;
  }

  function getTodayKey() {
    return fmtDateKey(getHKDateParts(0));
  }

  function getWeekDates(weekOffset = 0) {
    const today = getHKDateParts(0);
    const mondayShift = today.dow === 0 ? -6 : 1 - today.dow;
    const labels = ['一', '二', '三', '四', '五', '六', '日'];
    const arr = [];
    for (let i = 0; i < 7; i++) {
      const p = getHKDateParts(mondayShift + weekOffset * 7 + i);
      arr.push({
        key: fmtDateKey(p),
        weekday: `星期${labels[i]}`,
        shortLabel: `${p.m}/${p.d}`,
        isToday: fmtDateKey(p) === getTodayKey()
      });
    }
    return arr;
  }

  function getRecentDates(count = 28) {
    const arr = [];
    for (let i = count - 1; i >= 0; i--) {
      const p = getHKDateParts(-i);
      arr.push({
        key: fmtDateKey(p),
        shortLabel: `${p.m}/${p.d}`
      });
    }
    return arr;
  }

  function storageKey(studentCode) {
    return `${STORAGE_PREFIX}${String(studentCode || 'guest')}`;
  }

  function loadRecord(studentCode) {
    const fallback = { dailySeverity: {}, clinicSeverity: null, practiceLogs: [] };
    try {
      const raw = localStorage.getItem(storageKey(studentCode));
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        dailySeverity: parsed && typeof parsed.dailySeverity === 'object' && parsed.dailySeverity ? parsed.dailySeverity : {},
        clinicSeverity:
          parsed && parsed.clinicSeverity !== null && parsed.clinicSeverity !== undefined && parsed.clinicSeverity !== ''
            ? Number(parsed.clinicSeverity)
            : null,
        practiceLogs: Array.isArray(parsed && parsed.practiceLogs) ? parsed.practiceLogs : []
      };
    } catch (_) {
      return fallback;
    }
  }

  function saveRecord(studentCode, rec) {
    try {
      localStorage.setItem(storageKey(studentCode), JSON.stringify(rec));
    } catch (_) {}
  }

  function getClinicSeverity(stu) {
    if (!stu) return null;
    const rec = loadRecord(stu.code);
    if (rec.clinicSeverity !== null && !Number.isNaN(rec.clinicSeverity)) {
      return rec.clinicSeverity;
    }
    const legacy = stu.artLevelProgress && stu.artLevelProgress._oakvilleClinicSeverity;
    if (legacy !== null && legacy !== undefined && legacy !== '' && !Number.isNaN(Number(legacy))) {
      return Number(legacy);
    }
    return null;
  }

  function setClinicSeverity(studentCode, scoreOrNull) {
    if (!studentCode) return;
    const rec = loadRecord(studentCode);
    if (scoreOrNull === null || scoreOrNull === undefined || scoreOrNull === '') {
      rec.clinicSeverity = null;
    } else {
      const n = Math.max(0, Math.min(10, Math.round(Number(scoreOrNull))));
      rec.clinicSeverity = Number.isNaN(n) ? null : n;
    }
    saveRecord(studentCode, rec);
  }

  function splitSyllables(text) {
    const clean = String(text || '').replace(/[，。！？、,.!?\s]+/g, '');
    return Array.from(clean);
  }

  function formatRecTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function ensureAudioCtx() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      try { audioCtx = new Ctx(); } catch (_) { return null; }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playSoftMetronome(isBreath = false) {
    if (!state.metronomeOn) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      if (isBreath) {
        osc.frequency.setValueAtTime(330, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.14);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.07, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
      } else {
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(510, now + 0.065);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.085);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.095);
      }
    } catch (_) {}
  }

  function clearLocalRecTimer() {
    if (localRecTimer) {
      clearInterval(localRecTimer);
      localRecTimer = null;
    }
  }

  function stopLocalRecStream() {
    if (localStream) {
      try { localStream.getTracks().forEach((t) => t.stop()); } catch (_) {}
      localStream = null;
    }
  }

  function revokeLocalRecUrl() {
    if (state.recUrl) {
      try { URL.revokeObjectURL(state.recUrl); } catch (_) {}
      state.recUrl = '';
    }
  }

  function stopLocalRec(cancel = false, rerenderFn = null) {
    clearLocalRecTimer();
    localRecCancelled = Boolean(cancel);
    if (localRecorder && localRecorder.state !== 'inactive') {
      try { localRecorder.stop(); } catch (_) {}
    } else {
      stopLocalRecStream();
    }
    if (cancel) {
      revokeLocalRecUrl();
      state.recStatus = 'idle';
      state.recSeconds = 0;
      state.recError = '';
      if (typeof rerenderFn === 'function') rerenderFn();
    }
  }

  async function startLocalRec(rerenderFn) {
    stopDemo();
    stopAutoLight();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      state.recStatus = 'error';
      state.recError = '此裝置或瀏覽器暫不支援本機錄音，家長可以直接聽小朋友講，唔影響練習！';
      if (typeof rerenderFn === 'function') rerenderFn();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      revokeLocalRecUrl();
      localStream = stream;
      localChunks = [];
      const candidateTypes = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];
      const supportedMime =
        typeof MediaRecorder.isTypeSupported === 'function'
          ? candidateTypes.find((t) => MediaRecorder.isTypeSupported(t)) || ''
          : '';
      localRecorder = supportedMime
        ? new MediaRecorder(stream, { mimeType: supportedMime })
        : new MediaRecorder(stream);
      localRecCancelled = false;
      state.recStatus = 'recording';
      state.recSeconds = 0;
      state.recError = '';

      localRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) localChunks.push(e.data);
      };
      localRecorder.onstop = () => {
        clearLocalRecTimer();
        stopLocalRecStream();
        if (localRecCancelled) {
          localRecCancelled = false;
          localChunks = [];
          return;
        }
        const mime = (localRecorder && localRecorder.mimeType) || supportedMime || 'audio/webm';
        const blob = new Blob(localChunks, { type: mime });
        localChunks = [];
        if (blob.size > 0) {
          revokeLocalRecUrl();
          state.recUrl = URL.createObjectURL(blob);
          state.recStatus = 'ready';
        } else {
          state.recStatus = 'idle';
        }
        if (typeof rerenderFn === 'function') rerenderFn();
      };
      localRecorder.start();
      if (typeof rerenderFn === 'function') rerenderFn();
      localRecTimer = setInterval(() => {
        state.recSeconds++;
        const el = document.getElementById('oak-rec-time');
        if (el) el.textContent = formatRecTime(state.recSeconds);
        if (state.recSeconds >= 120) {
          stopLocalRec(false, rerenderFn);
        }
      }, 1000);
    } catch (_) {
      stopLocalRecStream();
      state.recStatus = 'error';
      state.recError = '未能開啟咪高峰權限，請放心直接陪小朋友練習，唔影響記錄進度！';
      if (typeof rerenderFn === 'function') rerenderFn();
    }
  }

  function slotEntryText(entry) {
    return typeof entry === 'string' ? entry : (entry && entry.text) || '';
  }

  function slotEntryImage(entry) {
    return entry && typeof entry === 'object' ? (entry.image || '') : '';
  }

  function findSlotEntry(list, targetText) {
    if (!Array.isArray(list) || list.length === 0) return { text: targetText || '', image: '' };
    const hit = list.find((e) => slotEntryText(e) === targetText);
    const chosen = hit || list[0];
    return { text: slotEntryText(chosen), image: slotEntryImage(chosen) };
  }

  function stopDemo() {
    demoTimers.forEach((id) => clearTimeout(id));
    demoTimers = [];
    state.demoHighlightIdx = -1;
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (_) {}
  }

  function stopAutoLight() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
    autoHighlightIdx = -1;
    document.querySelectorAll('.oak-syl-btn.is-auto-active').forEach((el) => el.classList.remove('is-auto-active'));
  }

  function stopChatTimer() {
    if (chatInterval) {
      clearInterval(chatInterval);
      chatInterval = null;
    }
    state.chatRunning = false;
  }

  function cleanup() {
    stopDemo();
    stopAutoLight();
    stopChatTimer();
    stopLocalRec(true);
  }

  function pickHKVoice() {
    try {
      if (!window.speechSynthesis) return null;
      const voices = window.speechSynthesis.getVoices() || [];
      return (
        voices.find((v) => /zh[-_]HK/i.test(v.lang)) ||
        voices.find((v) => /cantonese|yue|廣東/i.test(v.name || '')) ||
        voices.find((v) => /zh/i.test(v.lang)) ||
        null
      );
    } catch (_) {
      return null;
    }
  }

  function speakCharSTS(ch, rate = 0.82) {
    try {
      if (!window.speechSynthesis) return;
      const u = new SpeechSynthesisUtterance(ch);
      u.lang = 'zh-HK';
      u.rate = rate;
      const v = pickHKVoice();
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  function playDemoSyllables(syllables, onDone) {
    stopDemo();
    stopAutoLight();
    ensureAudioCtx();
    const intervalMs = 680;
    const blocks = document.querySelectorAll('[data-oak-demo-idx]');
    syllables.forEach((ch, idx) => {
      const t = setTimeout(() => {
        state.demoHighlightIdx = idx;
        blocks.forEach((b) => {
          b.classList.toggle('is-lit', Number(b.dataset.oakDemoIdx) === idx);
        });
        playSoftMetronome(false);
        speakCharSTS(ch, 0.8);
      }, idx * intervalMs);
      demoTimers.push(t);
    });
    const endT = setTimeout(() => {
      state.demoHighlightIdx = -1;
      blocks.forEach((b) => b.classList.remove('is-lit'));
      if (typeof onDone === 'function') onDone();
    }, syllables.length * intervalMs + 250);
    demoTimers.push(endT);
  }

  function startAutoLight() {
    stopAutoLight();
    stopDemo();
    ensureAudioCtx();
    const targets = Array.from(document.querySelectorAll('.oak-active-stage .oak-syl-btn'));
    if (targets.length === 0) return;
    autoTotalLen = targets.length;
    autoHighlightIdx = 0;
    const stepMs = state.autoSpeed >= 2 ? 500 : 667;
    const highlightStep = () => {
      targets.forEach((el, i) => {
        el.classList.toggle('is-auto-active', i === autoHighlightIdx);
        if (i === autoHighlightIdx) {
          el.classList.add('is-lit');
          playSoftMetronome(false);
          if (state.autoSpeakTTS) {
            const txt = el.dataset.oakSpeakChar || '';
            if (txt) speakCharSTS(txt, state.autoSpeed >= 2 ? 0.92 : 0.78);
          }
        }
      });
      autoHighlightIdx++;
      if (autoHighlightIdx >= autoTotalLen) {
        setTimeout(() => stopAutoLight(), stepMs);
      }
    };
    highlightStep();
    autoTimer = setInterval(highlightStep, stepMs);
  }

  function buildTrendSVG(dates, dailySeverity, clinicScore) {
    const W = 640;
    const H = 240;
    const padL = 42;
    const padR = 20;
    const padT = 18;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const n = dates.length;

    const xAt = (i) => (n <= 1 ? padL + plotW / 2 : padL + (i / (n - 1)) * plotW);
    const yAt = (score) => padT + ((10 - score) / 10) * plotH;

    // Color bands: 6-10 peach, 3-5 warm yellow, 0-2 mint
    const bands = `
      <rect x="${padL}" y="${yAt(10)}" width="${plotW}" height="${yAt(5.5) - yAt(10)}" fill="#ffedd5" opacity="0.7" />
      <rect x="${padL}" y="${yAt(5.5)}" width="${plotW}" height="${yAt(2.5) - yAt(5.5)}" fill="#fef9c3" opacity="0.75" />
      <rect x="${padL}" y="${yAt(2.5)}" width="${plotW}" height="${yAt(0) - yAt(2.5)}" fill="#dcfce7" opacity="0.75" />
    `;

    // Horizontal grid + Y labels
    let grid = '';
    [0, 2, 4, 6, 8, 10].forEach((val) => {
      const y = yAt(val);
      grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#d6cfc2" stroke-width="1" opacity="0.65" />`;
      grid += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" font-weight="700" fill="#64748b">${val}</text>`;
    });

    // Clinic baseline
    let baseline = '';
    if (clinicScore !== null && !Number.isNaN(clinicScore)) {
      const by = yAt(clinicScore);
      baseline = `
        <line x1="${padL}" y1="${by}" x2="${W - padR}" y2="${by}" stroke="#0284c7" stroke-width="2" stroke-dasharray="6 4" />
        <text x="${W - padR - 4}" y="${Math.max(padT + 12, by - 6)}" text-anchor="end" font-size="11" font-weight="800" fill="#0369a1">治療課基準 ${clinicScore}/10</text>
      `;
    }

    // X labels
    const labelStep = n > 10 ? 4 : 1;
    let xLabels = '';
    dates.forEach((d, i) => {
      if (i % labelStep === 0 || i === n - 1) {
        xLabels += `<text x="${xAt(i)}" y="${H - 10}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#64748b">${escapeHtml(d.shortLabel)}</text>`;
      }
    });

    // Collect ONLY non-blank valid points (never treat blank as 0)
    const points = [];
    dates.forEach((d, i) => {
      const raw = dailySeverity[d.key];
      if (raw !== undefined && raw !== null && raw !== '' && !Number.isNaN(Number(raw))) {
        points.push({ idx: i, x: xAt(i), y: yAt(Number(raw)), score: Number(raw), date: d.shortLabel });
      }
    });

    let segments = '';
    for (let k = 1; k < points.length; k++) {
      const prev = points[k - 1];
      const curr = points[k];
      const hasGap = curr.idx - prev.idx > 1;
      segments += `<line x1="${prev.x}" y1="${prev.y}" x2="${curr.x}" y2="${curr.y}" stroke="#ea580c" stroke-width="2.6" ${hasGap ? 'stroke-dasharray="5 4" opacity="0.78"' : ''} stroke-linecap="round" />`;
    }

    let dots = '';
    points.forEach((p) => {
      dots += `
        <circle cx="${p.x}" cy="${p.y}" r="5.5" fill="#ffffff" stroke="#ea580c" stroke-width="2.8" />
        <text x="${p.x}" y="${Math.max(padT + 10, p.y - 10)}" text-anchor="middle" font-size="11" font-weight="800" fill="#9a3412">${p.score}</text>
      `;
    });

    const emptyHint = points.length === 0
      ? `<text x="${padL + plotW / 2}" y="${padT + plotH / 2}" text-anchor="middle" font-size="13" font-weight="700" fill="#78716c">暫未有分數紀錄 — 可於下方隨時補填 0–10 分</text>`
      : '';

    return `
      <svg class="oak-svg-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="口吃嚴重程度趨勢折線圖（0 至 10 分）">
        ${bands}
        ${grid}
        ${baseline}
        ${segments}
        ${dots}
        ${emptyHint}
        ${xLabels}
      </svg>
    `;
  }

  function renderSyllableRow(chars, litMap, prefix, extraClass = '') {
    return chars.map((ch, idx) => {
      const lit = Boolean(litMap && litMap[idx]);
      return `
        <button type="button" class="oak-syl-btn ${extraClass} ${lit ? 'is-lit' : ''}" data-oak-tap-syl="${escapeHtml(prefix)}:${idx}" data-oak-speak-char="${escapeHtml(ch)}" aria-pressed="${lit}">
          <span>${escapeHtml(ch)}</span>
        </button>`;
    }).join('');
  }

  function renderOakArtHTML(src, alt, fallbackIcon, extraClass = '') {
    const fb = escapeHtml(fallbackIcon || '✨');
    if (!src) {
      return `<div class="oak-art-box is-fallback ${extraClass}"><span class="oak-art-fallback" aria-hidden="true">${fb}</span></div>`;
    }
    return `
      <figure class="oak-art-box ${extraClass}">
        <img src="${escapeHtml(src)}" alt="${escapeHtml(alt || '')}" loading="lazy" decoding="async" onerror="const b=this.closest('.oak-art-box');if(b)b.classList.add('is-fallback');">
        <span class="oak-art-fallback" aria-hidden="true">${fb}</span>
      </figure>
    `;
  }

  function renderSeverityAnchorCardsHTML(bank) {
    const defaultIcons = { 0: '🟢', 3: '🟡', 6: '🟠', 10: '🔴' };
    return (bank.severityAnchors || []).map((a) => {
      const fb = a.fallbackIcon || defaultIcons[a.score] || '🚗';
      const badgeStyle = a.badgeColor ? `style="background:${escapeHtml(a.badgeColor)};"` : '';
      return `
        <article class="oak-anchor-card oak-score-${a.score}">
          <div class="oak-anchor-media">
            <img src="${escapeHtml(a.image)}" alt="${escapeHtml(a.alt || a.title)}" loading="lazy" decoding="async" onerror="const p=this.parentElement;if(p)p.classList.add('is-fallback');">
            <span class="oak-anchor-fallback" aria-hidden="true">${escapeHtml(fb)}</span>
          </div>
          <div class="oak-anchor-body">
            <strong>${escapeHtml(a.title)}</strong>
            <span class="oak-anchor-badge" ${badgeStyle}>${escapeHtml(a.metaphor)}</span>
            <p>${escapeHtml(a.description)}</p>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderIntroTab(bank) {
    const anchorCards = renderSeverityAnchorCardsHTML(bank);
    const ui = bank.uiAssets || {};

    return `
      <div class="oak-tab-panel">
        <div class="oak-intro-hero">
          <div class="oak-hero-flex">
            ${renderOakArtHTML(ui.robotMascot, 'Oakville 機械人小助手', '🤖', 'oak-mascot-art')}
            <div class="oak-hero-copy">
              <h2 class="oak-card-title">🤖 認識 Oakville 音節定時說話訓練（STS）</h2>
              <p class="oak-intro-text" style="margin-bottom:0;">
                <strong>Oakville 計劃（Syllable-Timed Speech，又稱「機械人模式」）</strong>透過放慢節奏、將每個中文字讀得一樣長一樣穩（一字一拍），減輕說話時的言語規劃負荷，幫助學齡有口吃需要的小朋友建立平穩流暢的說話感覺。
              </p>
            </div>
          </div>
          <div class="oak-meta-grid">
            <div class="oak-meta-pill">🎯 <strong>訓練目的：</strong>建立輕鬆穩定的「一字一拍」節奏</div>
            <div class="oak-meta-pill">🧒 <strong>適合對象：</strong>學齡有口吃需要的小朋友</div>
            <div class="oak-meta-pill">✨ <strong>預期效果：</strong>由詞語到日常傾計，逐步提升流暢度與自信</div>
          </div>
          <div class="oak-daily-badge">
            🌟 家長每日陪練 5–10 分鐘，慢慢先會見到成效
          </div>
        </div>

        <section class="oak-sub-card">
          <h3 class="oak-sub-title">影響口吃嚴重程度的 3 大因素</h3>
          <div class="oak-factors-grid">
            <article class="oak-factor-card">
              ${renderOakArtHTML(ui.factorMood, '心情與環境插圖', '💓', 'oak-factor-art')}
              <strong>心情與環境</strong>
              <p>緊張、興奮、趕時間或陌生環境，都可能令口吃短暫增加。</p>
            </article>
            <article class="oak-factor-card">
              ${renderOakArtHTML(ui.factorPartner, '溝通對象插圖', '👥', 'oak-factor-art')}
              <strong>溝通對象</strong>
              <p>對住熟悉嘅屋企人通常較輕鬆，對住老師、陌生人或同學則較易有壓力。</p>
            </article>
            <article class="oak-factor-card">
              ${renderOakArtHTML(ui.factorLinguistic, '語言要求插圖', '💬', 'oak-factor-art')}
              <strong>語言要求</strong>
              <p>詞語 → 短句 → 複雜句子 → 朗讀課文 → 日常對話，要求越高越需要換氣。</p>
            </article>
          </div>
        </section>

        <section class="oak-sub-card">
          <h3 class="oak-sub-title">Part 1：0–10 分嚴重程度觀察與每週記錄</h3>
          <p class="oak-muted-p">參考以下 4 張繪本「車轆比喻」，每日輕鬆留意小朋友整體傾計順暢度（忘記咗可留空，只睇走勢）。</p>
          <div class="oak-anchors-grid">${anchorCards}</div>
        </section>

        <section class="oak-sub-card">
          <h3 class="oak-sub-title">Part 2：每日 5–10 分鐘「機械人模式」家居練習</h3>
          <ol class="oak-flow-steps">
            <li>先聽一次「機械人一字一音」示範，啟動節奏感</li>
            <li>由 Level 1–4 揀一隻啱程度嘅互動小遊戲</li>
            <li>家長多用正面口語鼓勵（建議 5 次讚賞：1 次溫和提醒）</li>
            <li>完咗填寫「順暢度 %」，儲星星照顧寵物！</li>
          </ol>
          <div class="oak-cta-row">
            <button type="button" class="btn btn-sun btn-lg" data-oak-tab="practice">🚀 立即去家居練習</button>
            <button type="button" class="btn btn-soft btn-lg" data-oak-tab="log">📊 去填今日流暢度分數</button>
          </div>
        </section>
      </div>
    `;
  }

  function renderLogTab(stu, bank) {
    const rec = loadRecord(stu.code);
    const clinicScore = getClinicSeverity(stu);
    const weekDates = getWeekDates(state.weekOffset);
    const chartDates = state.chartRange === 28 ? getRecentDates(28) : weekDates;
    const svgHTML = buildTrendSVG(chartDates, rec.dailySeverity, clinicScore);
    const weekRangeLabel = `${weekDates[0].shortLabel} – ${weekDates[6].shortLabel}`;

    const dayCardsHTML = weekDates.map((d) => {
      const val = rec.dailySeverity[d.key];
      const hasVal = val !== undefined && val !== null && val !== '';
      const opts = [`<option value="" ${!hasVal ? 'selected' : ''}>— 漏空</option>`];
      for (let s = 0; s <= 10; s++) {
        opts.push(`<option value="${s}" ${hasVal && Number(val) === s ? 'selected' : ''}>${s} 分</option>`);
      }
      return `
        <div class="oak-day-card ${d.isToday ? 'is-today' : ''} ${hasVal ? 'is-filled' : ''}">
          <div class="oak-day-head">
            <strong>${escapeHtml(d.weekday)}</strong>
            <span>${escapeHtml(d.shortLabel)}${d.isToday ? ' · 今日' : ''}</span>
          </div>
          <select class="oak-day-select" data-oak-day-key="${escapeHtml(d.key)}" aria-label="${escapeHtml(d.weekday)} ${escapeHtml(d.shortLabel)} 嚴重程度分數">
            ${opts.join('')}
          </select>
        </div>
      `;
    }).join('');

    const recentLogsHTML = rec.practiceLogs.length > 0
      ? rec.practiceLogs.slice(-8).reverse().map((lg) => `
          <div class="oak-log-row">
            <div>
              <strong>${escapeHtml(lg.gameName || '機械人練習')}</strong>
              <span class="oak-log-meta">${escapeHtml(lg.date || '')} ${escapeHtml(lg.time || '')}</span>
            </div>
            <div class="oak-log-pills">
              <span class="oak-pill-smooth">🟢 ${escapeHtml(lg.smoothPercent)}% 順暢</span>
              <span class="oak-pill-bumpy">🟠 ${escapeHtml(lg.bumpyPercent)}% 有啲窒</span>
            </div>
          </div>
        `).join('')
      : `<p class="oak-muted-p" style="margin:6px 0 0;">暫未有家居練習紀錄，完成練習後會自動記錄喺呢度！</p>`;

    return `
      <div class="oak-tab-panel">
        ${clinicScore !== null ? `
          <div class="oak-clinic-banner">
            📌 馮Sir 治療課觀察參考：<strong>${clinicScore} / 10 分</strong>
          </div>` : ''}

        <div class="oak-destress-note">
          💛 唔記得或者冇特別留意就留空佢，唔使逼自己日日入，我哋只係睇整體走勢。
        </div>

        <section class="oak-sub-card">
          <div class="oak-chart-head">
            <h3 class="oak-sub-title" style="margin:0;">嚴重程度趨勢圖（0–10 分）</h3>
            <div class="oak-seg-group">
              <button type="button" class="btn btn-sm ${state.chartRange === 7 ? 'btn-primary' : 'btn-outline'}" data-oak-range="7">本週（7 日）</button>
              <button type="button" class="btn btn-sm ${state.chartRange === 28 ? 'btn-primary' : 'btn-outline'}" data-oak-range="28">近 4 週（28 日）</button>
            </div>
          </div>
          <div class="oak-legend-row">
            <span class="oak-leg oak-leg-mint">0–2 平坦順暢</span>
            <span class="oak-leg oak-leg-yellow">3–5 輕至中度</span>
            <span class="oak-leg oak-leg-peach">6–10 較多卡住</span>
          </div>
          <div class="oak-chart-wrap">${svgHTML}</div>
        </section>

        <section class="oak-sub-card">
          <div class="oak-log-ref-row">
            <h3 class="oak-sub-title" style="margin:0;">每週 0–10 分記錄表</h3>
            <button type="button" class="btn btn-soft btn-sm" data-oak-open-ref="1">🚗 查看 0–10 分參考圖</button>
          </div>
          <div class="oak-week-nav">
            <button type="button" class="btn btn-outline btn-sm" data-oak-week="-1">◀ 上一週</button>
            <div class="oak-week-label">
              <strong>${state.weekOffset === 0 ? '本週' : `週期`}（${escapeHtml(weekRangeLabel)}）</strong>
              ${state.weekOffset !== 0 ? `<button type="button" class="btn btn-soft btn-sm" data-oak-week-reset="1">回到本週</button>` : ''}
            </div>
            <button type="button" class="btn btn-outline btn-sm" data-oak-week="1">下一週 ▶</button>
          </div>
          <div class="oak-week-grid">${dayCardsHTML}</div>
        </section>

        <section class="oak-sub-card">
          <h3 class="oak-sub-title">最近家居練習紀錄</h3>
          <div class="oak-logs-list">${recentLogsHTML}</div>
        </section>

        ${state.showRefModal ? `
          <div class="oak-ref-modal-backdrop" data-oak-ref-backdrop="1" role="dialog" aria-modal="true" aria-labelledby="oak-ref-modal-title">
            <div class="oak-ref-modal">
              <div class="oak-ref-modal-head">
                <h3 id="oak-ref-modal-title">🚗 0–10 分嚴重程度參考圖（車轆比喻）</h3>
                <button type="button" class="oak-ref-modal-close" data-oak-close-ref="1" aria-label="關閉參考圖">✕</button>
              </div>
              <div class="oak-ref-modal-body">
                <p class="oak-muted-p" style="margin-top:0;">填分時可隨時對照以下 4 個車轆狀況，唔使背數字亦唔使逼自己日日入。</p>
                <div class="oak-anchors-grid">${renderSeverityAnchorCardsHTML(bank || { severityAnchors: [] })}</div>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderLocalRecorderBox(ui) {
    const thumb = ui && ui.voiceRecorder
      ? `<img class="oak-mini-thumb" src="${escapeHtml(ui.voiceRecorder)}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none';">`
      : '';
    const isRec = state.recStatus === 'recording';
    const isReady = state.recStatus === 'ready' && Boolean(state.recUrl);
    const isErr = state.recStatus === 'error';
    return `
      <div class="oak-recorder-box">
        <div class="oak-recorder-head">
          ${thumb}
          <strong>🎤 本機錄低聽返</strong>
          ${isRec ? `<span class="portal-tag tag-sun"><span class="oak-rec-dot" aria-hidden="true"></span> 錄音中 <span id="oak-rec-time">${formatRecTime(state.recSeconds)}</span></span>` : ''}
        </div>
        <p class="oak-recorder-note">錄音 100% 留喺你部機，可以同小朋友一齊聽返啱啱順唔順，再填最後嘅順暢度 %！</p>
        ${isErr ? `<p class="oak-rec-error">${escapeHtml(state.recError)}</p>` : ''}
        <div class="oak-recorder-actions">
          ${isRec ? `
            <button type="button" class="btn btn-primary btn-sm" data-oak-rec-stop="1">⏹ 停止錄音</button>
          ` : `
            <button type="button" class="btn btn-sun btn-sm" data-oak-rec-start="1">🎤 ${isReady ? '重新錄音' : '錄低聽返'}</button>
          `}
          ${isReady ? `
            <button type="button" class="btn btn-soft btn-sm" data-oak-rec-play="1">▶️ 聽返啱啱嗰段</button>
            <button type="button" class="btn btn-outline btn-sm" data-oak-rec-reset="1">清除</button>
          ` : ''}
        </div>
        ${isReady ? `<audio id="oak-rec-audio" class="oak-rec-audio" controls playsinline src="${escapeHtml(state.recUrl)}"></audio>` : ''}
      </div>`;
  }

  function renderGameArena(bank) {
    const ui = bank.uiAssets || {};
    const lvObj = bank.levels.find((l) => l.level === state.selectedLevel) || bank.levels[0];
    const g = state.selectedGame;
    const games = lvObj.games;
    const cloudImgHTML = ui.breathCloud
      ? `<img class="oak-cloud-thumb" src="${escapeHtml(ui.breathCloud)}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none';">`
      : '💨';

    // Level 1: battery_tap
    if (g === 'battery_tap' && games.batteryTap) {
      const items = games.batteryTap.items;
      const idx = ((state.batteryIdx % items.length) + items.length) % items.length;
      const it = items[idx];
      const syls = splitSyllables(it.word);
      const isParentTurn = (idx + 1) % 2 === 1;
      const litCount = Object.keys(state.batteryLit).filter((k) => state.batteryLit[k]).length;
      const full = litCount >= syls.length;
      state.lastActiveGameName = games.batteryTap.name;
      return `
        <div class="oak-game-card oak-active-stage">
          <div class="oak-game-head">
            <span class="portal-tag ${isParentTurn ? 'tag-sky' : 'tag-mint'}">${isParentTurn ? '第 ' + (idx + 1) + ' 題：👨 家長示範' : '第 ' + (idx + 1) + ' 題：🧒 小朋友讀'}</span>
            <span class="portal-tag tag-cream">${idx + 1} / ${items.length}</span>
          </div>
          <p class="oak-muted-p">${escapeHtml(games.batteryTap.instruction)}</p>
          ${renderOakArtHTML(it.image, it.word, it.icon, 'oak-game-art')}
          <div class="oak-battery-shell">
            <div class="oak-syl-row">${renderSyllableRow(syls, state.batteryLit, 'bat', 'oak-battery-cell')}</div>
            <span class="oak-battery-cap" aria-hidden="true">${full ? '⚡' : ''}</span>
          </div>
          ${full ? `<div class="oak-done-toast">⚡ 叉滿電啦！好平穩！</div>` : ''}
          <div class="oak-game-actions">
            <button type="button" class="btn btn-soft btn-sm" data-oak-speak-seq="${escapeHtml(it.word)}">🔊 示範讀法</button>
            <button type="button" class="btn btn-outline btn-sm" data-oak-bat-reset="1">重拍</button>
            <button type="button" class="btn btn-primary btn-sm" data-oak-bat-next="1">下一題 ▶</button>
          </div>
        </div>`;
    }

    // Level 1: spin_wheel
    if (g === 'spin_wheel' && games.spinWheel) {
      const themes = games.spinWheel.themes;
      const t = themes[state.wheelThemeIdx % themes.length];
      const activeWord = state.wheelWord || t.words[0];
      const activeImg = (t.wordImages && t.wordImages[activeWord]) || t.image || '';
      const syls = splitSyllables(activeWord);
      state.lastActiveGameName = games.spinWheel.name;
      return `
        <div class="oak-game-card oak-active-stage">
          <div class="oak-game-head">
            <span class="portal-tag tag-sun">⚙️ 已收集齒輪：${state.wheelGears}</span>
            <span class="portal-tag tag-cream">${escapeHtml(t.icon)} ${escapeHtml(t.theme)}</span>
          </div>
          <p class="oak-muted-p">${escapeHtml(games.spinWheel.instruction)}</p>
          <div class="oak-theme-pills">
            ${themes.map((th, i) => `<button type="button" class="btn btn-sm ${i === state.wheelThemeIdx ? 'btn-primary' : 'btn-outline'}" data-oak-wheel-theme="${i}">${escapeHtml(th.icon)} ${escapeHtml(th.theme)}</button>`).join('')}
          </div>
          <div class="oak-wheel-result">
            ${renderOakArtHTML(activeImg, activeWord, t.icon, 'oak-game-art-sm')}
            <div class="oak-wheel-word" style="margin-top:8px;">${escapeHtml(activeWord)}</div>
            <button type="button" class="btn btn-sun" data-oak-wheel-spin="1">🎡 轉一轉抽詞語</button>
          </div>
          <div class="oak-syl-row">${renderSyllableRow(syls, state.wheelLit, 'wheel')}</div>
          <div class="oak-game-actions">
            <button type="button" class="btn btn-soft btn-sm" data-oak-speak-seq="${escapeHtml(activeWord)}">🔊 示範讀法</button>
          </div>
        </div>`;
    }

    // Level 2: syllable_train
    if (g === 'syllable_train' && games.syllableTrain) {
      const items = games.syllableTrain.items;
      const idx = ((state.trainIdx % items.length) + items.length) % items.length;
      const it = items[idx];
      const syls = splitSyllables(it.sentence);
      const litCount = Object.keys(state.trainLit).filter((k) => state.trainLit[k]).length;
      const pct = Math.round((litCount / Math.max(1, syls.length)) * 100);
      state.lastActiveGameName = games.syllableTrain.name;
      return `
        <div class="oak-game-card oak-active-stage">
          <div class="oak-game-head">
            <span class="portal-tag tag-sky">${escapeHtml(it.icon)} 港鐵站進度 ${litCount}/${syls.length}</span>
            <span class="portal-tag tag-cream">${idx + 1} / ${items.length}</span>
          </div>
          <p class="oak-muted-p">${escapeHtml(games.syllableTrain.instruction)}</p>
          ${renderOakArtHTML(it.image || games.syllableTrain.coverImage, it.sentence, it.icon, 'oak-game-art')}
          <div class="oak-train-track">
            <div class="oak-train-fill" style="width:${pct}%;"></div>
            <span class="oak-train-loco" style="left:${Math.min(90, pct)}%;">🚂</span>
            <span class="oak-train-station">🚇</span>
          </div>
          <div class="oak-syl-row oak-train-cars">${renderSyllableRow(syls, state.trainLit, 'train', 'oak-train-car')}</div>
          ${litCount >= syls.length ? `<div class="oak-done-toast">🚇 嘟嘟！火車順利駛入港鐵站！</div>` : ''}
          <div class="oak-game-actions">
            <button type="button" class="btn btn-soft btn-sm" data-oak-speak-seq="${escapeHtml(it.sentence)}">🔊 示範讀法</button>
            <button type="button" class="btn btn-outline btn-sm" data-oak-train-reset="1">重拍</button>
            <button type="button" class="btn btn-primary btn-sm" data-oak-train-next="1">下一句 ▶</button>
          </div>
        </div>`;
    }

    // Level 2: slot_machine
    if (g === 'slot_machine' && games.slotMachine) {
      const sm = games.slotMachine;
      const whoEntry = findSlotEntry(sm.who, state.slotWho);
      const whereEntry = findSlotEntry(sm.where, state.slotWhere);
      const whatEntry = findSlotEntry(sm.what, state.slotWhat);
      state.slotWho = whoEntry.text;
      state.slotWhere = whereEntry.text;
      state.slotWhat = whatEntry.text;
      const fullSent = `${whoEntry.text}${whereEntry.text}${whatEntry.text}`;
      const syls = splitSyllables(fullSent);
      state.lastActiveGameName = sm.name;
      return `
        <div class="oak-game-card oak-active-stage">
          <p class="oak-muted-p">${escapeHtml(sm.instruction)}</p>
          <div class="oak-slot-reels">
            <div class="oak-slot-reel"><small>人物</small>${renderOakArtHTML(whoEntry.image, whoEntry.text, '🐾', 'oak-dice-art')}<strong>${escapeHtml(whoEntry.text)}</strong></div>
            <div class="oak-slot-reel"><small>地點</small>${renderOakArtHTML(whereEntry.image, whereEntry.text, '📍', 'oak-dice-art')}<strong>${escapeHtml(whereEntry.text)}</strong></div>
            <div class="oak-slot-reel"><small>動作</small>${renderOakArtHTML(whatEntry.image, whatEntry.text, '✨', 'oak-dice-art')}<strong>${escapeHtml(whatEntry.text)}</strong></div>
          </div>
          <div style="text-align:center;margin:10px 0;">
            <button type="button" class="btn btn-sun" data-oak-slot-spin="1">🎰 拉桿抽搞笑短句</button>
          </div>
          <div class="oak-syl-row">${renderSyllableRow(syls, state.slotLit, 'slot')}</div>
          <div class="oak-game-actions">
            <button type="button" class="btn btn-soft btn-sm" data-oak-speak-seq="${escapeHtml(fullSent)}">🔊 示範讀法</button>
          </div>
        </div>`;
    }

    // Level 3: cause_effect_bridge
    if (g === 'cause_effect_bridge' && games.causeEffectBridge) {
      const items = games.causeEffectBridge.items;
      const idx = ((state.bridgeIdx % items.length) + items.length) % items.length;
      const it = items[idx];
      const chosenB = state.bridgePickB || '';
      const sylsA = splitSyllables(it.clauseA);
      const sylsB = chosenB ? splitSyllables(chosenB) : [];
      state.lastActiveGameName = games.causeEffectBridge.name;
      return `
        <div class="oak-game-card oak-active-stage">
          <div class="oak-game-head">
            <span class="portal-tag tag-sky">🌉 因果魔法橋</span>
            <span class="portal-tag tag-cream">${idx + 1} / ${items.length}</span>
          </div>
          <p class="oak-muted-p">${escapeHtml(games.causeEffectBridge.instruction)}</p>
          ${renderOakArtHTML(it.image || games.causeEffectBridge.coverImage, it.clauseA, '🌉', 'oak-game-art')}
          <div class="oak-clause-box">前半句：<strong>${escapeHtml(it.clauseA)}</strong></div>
          <div class="oak-opt-chips">
            ${it.optionsB.map((opt) => `<button type="button" class="btn btn-sm ${chosenB === opt ? 'btn-sun' : 'btn-outline'}" data-oak-bridge-pick="${escapeHtml(opt)}">${escapeHtml(opt)}</button>`).join('')}
          </div>
          ${chosenB ? `
            <div class="oak-bridge-flow">
              <div class="oak-syl-row">${renderSyllableRow(sylsA, state.bridgeLitA, 'bridgeA')}</div>
              <button type="button" class="oak-breath-cloud ${state.bridgeBreathed ? 'is-done' : ''}" data-oak-bridge-breath="1">
                ${cloudImgHTML} <span>換氣雲 · 停一拍吸啖氣</span>
              </button>
              <div class="oak-syl-row">${renderSyllableRow(sylsB, state.bridgeLitB, 'bridgeB')}</div>
            </div>
            <div class="oak-game-actions">
              <button type="button" class="btn btn-soft btn-sm" data-oak-speak-seq="${escapeHtml(it.clauseA + '，' + chosenB)}">🔊 示範全句</button>
              <button type="button" class="btn btn-primary btn-sm" data-oak-bridge-next="1">下一題 ▶</button>
            </div>
          ` : `<p class="oak-muted-p" style="text-align:center;">請先揀一張結果卡駁通條魔法橋！</p>`}
          ${renderLocalRecorderBox(ui)}
        </div>`;
    }

    // Level 3: if_crystal_ball
    if (g === 'if_crystal_ball' && games.ifCrystalBall) {
      const items = games.ifCrystalBall.items;
      const idx = ((state.crystalIdx % items.length) + items.length) % items.length;
      const it = items[idx];
      const activeB = state.crystalPickB === '__custom__' ? state.crystalCustom.trim() : state.crystalPickB;
      const sylsA = splitSyllables(it.clauseA);
      const sylsB = activeB ? splitSyllables(activeB) : [];
      state.lastActiveGameName = games.ifCrystalBall.name;
      return `
        <div class="oak-game-card oak-active-stage">
          <div class="oak-game-head">
            <span class="portal-tag tag-sky">🔮 如果水晶球</span>
            <span class="portal-tag tag-cream">${idx + 1} / ${items.length}</span>
          </div>
          <p class="oak-muted-p">${escapeHtml(games.ifCrystalBall.instruction)}</p>
          ${renderOakArtHTML(it.image || games.ifCrystalBall.coverImage, it.clauseA, '🔮', 'oak-game-art')}
          <div class="oak-clause-box">前半句：<strong>${escapeHtml(it.clauseA)}</strong></div>
          <div class="oak-opt-chips">
            ${it.optionsB.map((opt) => `<button type="button" class="btn btn-sm ${state.crystalPickB === opt ? 'btn-sun' : 'btn-outline'}" data-oak-crystal-pick="${escapeHtml(opt)}">${escapeHtml(opt)}</button>`).join('')}
            <button type="button" class="btn btn-sm ${state.crystalPickB === '__custom__' ? 'btn-sun' : 'btn-outline'}" data-oak-crystal-pick="__custom__">✏️ 自己諗！</button>
          </div>
          ${state.crystalPickB === '__custom__' ? `
            <div class="oak-custom-row">
              <input type="text" class="oak-text-input" id="oak-crystal-custom-input" value="${escapeHtml(state.crystalCustom)}" placeholder="輸入自訂後半句（例如：我就去食壽司），或直接口頭講" />
            </div>
          ` : ''}
          ${activeB ? `
            <div class="oak-bridge-flow">
              <div class="oak-syl-row">${renderSyllableRow(sylsA, state.crystalLitA, 'cryA')}</div>
              <button type="button" class="oak-breath-cloud ${state.crystalBreathed ? 'is-done' : ''}" data-oak-crystal-breath="1">
                ${cloudImgHTML} <span>換氣雲 · 停一拍吸啖氣</span>
              </button>
              <div class="oak-syl-row">${renderSyllableRow(sylsB, state.crystalLitB, 'cryB')}</div>
            </div>
            <div class="oak-game-actions">
              <button type="button" class="btn btn-soft btn-sm" data-oak-speak-seq="${escapeHtml(it.clauseA + '，' + activeB)}">🔊 示範全句</button>
              <button type="button" class="btn btn-primary btn-sm" data-oak-crystal-next="1">下一題 ▶</button>
            </div>
          ` : state.crystalPickB === '__custom__' ? `
            <div class="oak-bridge-flow">
              <div class="oak-syl-row">${renderSyllableRow(sylsA, state.crystalLitA, 'cryA')}</div>
              <button type="button" class="oak-breath-cloud ${state.crystalBreathed ? 'is-done' : ''}" data-oak-crystal-breath="1">${cloudImgHTML} <span>換氣雲 · 直接口頭講出你嘅結果</span></button>
            </div>
            <div class="oak-game-actions"><button type="button" class="btn btn-primary btn-sm" data-oak-crystal-next="1">下一題 ▶</button></div>
          ` : ''}
          ${renderLocalRecorderBox(ui)}
        </div>`;
    }

    // Level 4: reading_theater
    if (g === 'reading_theater' && games.readingTheater) {
      const passages = games.readingTheater.passages;
      const p = passages[state.theaterPassageIdx % passages.length];
      const sIdx = Math.min(state.theaterSentenceIdx, p.sentences.length - 1);
      const sent = p.sentences[sIdx];
      const syls = splitSyllables(sent);
      const isParentLine = sIdx % 2 === 0;
      state.lastActiveGameName = games.readingTheater.name;
      return `
        <div class="oak-game-card oak-active-stage">
          <div class="oak-game-head">
            <span class="portal-tag tag-cream">${escapeHtml(p.icon)} ${escapeHtml(p.title)}（第 ${sIdx + 1}/${p.sentences.length} 句）</span>
            <div class="oak-seg-group">
              <button type="button" class="btn btn-sm ${state.theaterMode === 'relay' ? 'btn-primary' : 'btn-outline'}" data-oak-theater-mode="relay">親子接力</button>
              <button type="button" class="btn btn-sm ${state.theaterMode === 'solo' ? 'btn-primary' : 'btn-outline'}" data-oak-theater-mode="solo">自己讀晒</button>
            </div>
          </div>
          <div class="oak-theme-pills">
            ${passages.map((ps, i) => `<button type="button" class="btn btn-sm ${i === state.theaterPassageIdx ? 'btn-sun' : 'btn-outline'}" data-oak-passage="${i}">${escapeHtml(ps.icon)} ${escapeHtml(ps.title)}</button>`).join('')}
          </div>
          ${renderOakArtHTML(p.image, p.title, p.icon, 'oak-game-art')}
          <div class="oak-theater-line ${state.theaterMode === 'relay' ? (isParentLine ? 'is-parent' : 'is-child') : ''}">
            ${state.theaterMode === 'relay' ? `<span class="portal-tag ${isParentLine ? 'tag-sky' : 'tag-mint'}">${isParentLine ? '🔴 紅句：家長讀' : '🔵 藍句：小朋友讀'}</span>` : '<span class="portal-tag tag-sun">⭐ 自己用機械人聲讀晒！</span>'}
            <p class="oak-theater-text">${escapeHtml(sent)}</p>
          </div>
          <div class="oak-syl-row">${renderSyllableRow(syls, state.theaterLit, 'th')}</div>
          <div class="oak-game-actions">
            <button type="button" class="btn btn-soft btn-sm" data-oak-speak-seq="${escapeHtml(sent)}">🔊 示範呢句</button>
            <button type="button" class="btn btn-outline btn-sm" data-oak-th-prev="1">◀ 上一句</button>
            <button type="button" class="btn btn-primary btn-sm" data-oak-th-next="1">下一句 ▶</button>
          </div>
          ${renderLocalRecorderBox(ui)}
        </div>`;
    }

    // Level 4: story_dice
    if (g === 'story_dice' && games.storyDice) {
      const sd = games.storyDice;
      const ch = sd.characters[state.diceCharIdx % sd.characters.length];
      const pl = sd.places[state.dicePlaceIdx % sd.places.length];
      const ev = sd.events[state.diceEventIdx % sd.events.length];
      const steps = ['第 1 句：開頭', '第 2 句：經過', '第 3 句：結尾'];
      state.lastActiveGameName = games.storyDice.name;
      return `
        <div class="oak-game-card oak-active-stage">
          <p class="oak-muted-p">${escapeHtml(sd.instruction)}</p>
          <div class="oak-slot-reels">
            <div class="oak-slot-reel"><small>人物</small>${renderOakArtHTML(ch.image, ch.label, ch.icon, 'oak-dice-art')}<strong>${escapeHtml(ch.label)}</strong></div>
            <div class="oak-slot-reel"><small>地點</small>${renderOakArtHTML(pl.image, pl.label, pl.icon, 'oak-dice-art')}<strong>${escapeHtml(pl.label)}</strong></div>
            <div class="oak-slot-reel"><small>事件</small>${renderOakArtHTML(ev.image, ev.label, ev.icon, 'oak-dice-art')}<strong>${escapeHtml(ev.label)}</strong></div>
          </div>
          <div style="text-align:center;margin:10px 0;">
            <button type="button" class="btn btn-sun" data-oak-dice-roll="1">🎲 擲故事骰仔</button>
          </div>
          <div class="oak-breath-steps">
            ${steps.map((lb, i) => `
              <button type="button" class="oak-breath-step ${state.diceStepsDone[i] ? 'is-done' : ''}" data-oak-dice-step="${i}">
                ${state.diceStepsDone[i] ? '✅' : '💨'} ${escapeHtml(lb)}
              </button>
            `).join('')}
          </div>
          ${renderLocalRecorderBox(ui)}
        </div>`;
    }

    // Level 4: one_min_chat
    if (g === 'one_min_chat' && games.oneMinChat) {
      const topics = games.oneMinChat.topics;
      const t = topics[state.chatTopicIdx % topics.length];
      const pct = Math.round(((60 - state.chatSecondsLeft) / 60) * 100);
      state.lastActiveGameName = games.oneMinChat.name;
      return `
        <div class="oak-game-card oak-active-stage">
          <p class="oak-muted-p">${escapeHtml(games.oneMinChat.instruction)}</p>
          <div class="oak-topic-card">
            ${renderOakArtHTML(t.image, t.prompt, t.icon, 'oak-game-art')}
            <p class="oak-topic-text" style="margin-top:10px;">${escapeHtml(t.prompt)}</p>
          </div>
          <div class="oak-bubble-timer">
            ${games.oneMinChat.coverImage ? `<img class="oak-timer-thumb" src="${escapeHtml(games.oneMinChat.coverImage)}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none';">` : ''}
            <div class="oak-bubble-track"><div class="oak-bubble-fill" style="width:${pct}%;"></div></div>
            <strong id="oak-chat-time">${state.chatSecondsLeft} 秒</strong>
          </div>
          <div class="oak-game-actions">
            <button type="button" class="btn btn-sun" data-oak-chat-toggle="1">${state.chatRunning ? '⏸ 暫停' : '▶ 開始傾計 1 分鐘'}</button>
            <button type="button" class="btn btn-outline btn-sm" data-oak-chat-reset="1">重設時間</button>
            <button type="button" class="btn btn-soft btn-sm" data-oak-chat-reroll="1">🔄 換話題卡</button>
          </div>
          ${renderLocalRecorderBox(ui)}
        </div>`;
    }

    return '';
  }

  function renderPracticeTab(bank) {
    const ui = bank.uiAssets || {};
    const demo = bank.demoSamples[state.demoIdx % bank.demoSamples.length];
    const lvObj = bank.levels.find((l) => l.level === state.selectedLevel) || bank.levels[0];
    const gameEntries = Object.values(lvObj.games);
    const bumpy = 100 - state.smoothPercent;
    const metroThumb = ui.metronome
      ? `<img class="oak-mini-thumb" src="${escapeHtml(ui.metronome)}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none';">`
      : '🪵';
    const praiseThumb = ui.parentPraise
      ? `<img class="oak-mini-thumb" src="${escapeHtml(ui.parentPraise)}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none';">`
      : '';
    const meterThumb = ui.smoothMeter
      ? `<img class="oak-mini-thumb" src="${escapeHtml(ui.smoothMeter)}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none';">`
      : '';

    return `
      <div class="oak-tab-panel">
        <!-- Opening Demo Banner -->
        <div class="oak-demo-banner">
          <div class="oak-demo-head">
            <strong>🤖 而家開機械人模式！一字一音，跟住聽一次示範先！</strong>
            <div class="oak-game-actions" style="margin:0;">
              <button type="button" class="btn btn-sun btn-sm" data-oak-play-demo="1">🔊 聽示範</button>
              <button type="button" class="btn btn-outline btn-sm" data-oak-next-demo="1">🔄 換一句</button>
            </div>
          </div>
          <div class="oak-demo-syls">
            ${demo.syllables.map((ch, idx) => `<span class="oak-demo-chip ${state.demoHighlightIdx === idx ? 'is-lit' : ''}" data-oak-demo-idx="${idx}">${escapeHtml(ch)}</span>`).join('')}
          </div>
          <p class="oak-muted-p" style="margin:4px 0 0;">${escapeHtml(demo.tip)}</p>
        </div>

        <!-- Rhythm Mode Switch & Soft Metronome -->
        <div class="oak-rhythm-bar">
          <div class="oak-rhythm-top-row">
            <div class="oak-seg-group">
              <button type="button" class="btn btn-sm ${state.rhythmMode === 'manual' ? 'btn-primary' : 'btn-outline'}" data-oak-rhythm="manual">👆 手動拍格（預設）</button>
              <button type="button" class="btn btn-sm ${state.rhythmMode === 'auto' ? 'btn-primary' : 'btn-outline'}" data-oak-rhythm="auto">✨ 自動亮燈跟讀</button>
            </div>
            <button type="button" class="btn btn-sm oak-metro-btn ${state.metronomeOn ? 'btn-sun' : 'btn-outline'}" data-oak-toggle-metro="1" aria-pressed="${state.metronomeOn}">
              ${metroThumb}
              <span>柔和拍子聲：${state.metronomeOn ? '開' : '關'}</span>
            </button>
          </div>
          ${state.rhythmMode === 'auto' ? `
            <div class="oak-auto-controls">
              <button type="button" class="btn btn-sm ${state.autoSpeed === 1.5 ? 'btn-sun' : 'btn-outline'}" data-oak-speed="1.5">慢速（1.5 字/秒）</button>
              <button type="button" class="btn btn-sm ${state.autoSpeed === 2 ? 'btn-sun' : 'btn-outline'}" data-oak-speed="2">輕鬆機械人速（2 字/秒）</button>
              <button type="button" class="btn btn-sm ${state.autoSpeakTTS ? 'btn-soft' : 'btn-outline'}" data-oak-toggle-auto-tts="1" aria-pressed="${state.autoSpeakTTS}">🔊 同步逐字語音：${state.autoSpeakTTS ? '開' : '關'}</button>
              <button type="button" class="btn btn-sm btn-primary" data-oak-auto-start="1">▶ 開始亮燈</button>
              <button type="button" class="btn btn-sm btn-outline" data-oak-auto-stop="1">⏹ 停止</button>
            </div>` : ''}
        </div>

        <!-- Level & Game Selector -->
        <div class="oak-level-tabs">
          ${bank.levels.map((lv) => `
            <button type="button" class="oak-level-tab ${state.selectedLevel === lv.level ? 'is-active' : ''}" data-oak-level="${lv.level}">
              <strong>Level ${lv.level}</strong>
              <small>${escapeHtml(lv.title.split('｜')[1] || lv.title)}</small>
            </button>
          `).join('')}
        </div>
        <div class="oak-game-tabs">
          ${gameEntries.map((gm) => `
            <button type="button" class="btn btn-sm ${state.selectedGame === gm.id ? 'btn-sun' : 'btn-outline'}" data-oak-game="${escapeHtml(gm.id)}">${escapeHtml(gm.name)}</button>
          `).join('')}
        </div>

        ${renderGameArena(bank)}

        <!-- End of practice CTA / Evaluator -->
        <div class="oak-eval-card" id="oak-eval-card">
          ${!state.showEvaluator ? `
            <button type="button" class="btn btn-sun btn-lg" style="width:100%;" data-oak-open-eval="1">✅ 完成今日練習・填寫順暢度 % 領獎</button>
          ` : `
            <div class="oak-reward-pair">
              <div class="oak-reward-item">
                ${renderOakArtHTML(ui.rewardCookie, '機械人能量餅', '⚡', 'oak-reward-art')}
                <span>機械人能量餅</span>
              </div>
              <div class="oak-reward-item">
                ${renderOakArtHTML(ui.rewardStar, '節奏星與齒輪', '🎵', 'oak-reward-art')}
                <span>節奏星與齒輪</span>
              </div>
            </div>
            <div class="oak-eval-head">
              ${meterThumb}
              <h3 class="oak-sub-title" style="margin:0;">📊 今日順暢度自評</h3>
            </div>
            <p style="margin:0 0 10px;font-weight:700;">你覺得小朋友喺啱啱個練習，有幾多 % 嘅語句係順暢？</p>
            <div class="oak-slider-row">
              <input type="range" id="oak-smooth-slider" min="0" max="100" step="5" value="${state.smoothPercent}" aria-label="順暢度百分比滑桿" />
              <div class="oak-num-wrap">
                <input type="number" id="oak-smooth-num" min="0" max="100" step="1" value="${state.smoothPercent}" aria-label="順暢度百分比數字" />
                <span>%</span>
              </div>
            </div>
            <div class="oak-split-bar" aria-hidden="true">
              <div class="oak-split-smooth" id="oak-split-smooth" style="width:${state.smoothPercent}%;"></div>
              <div class="oak-split-bumpy" id="oak-split-bumpy" style="width:${bumpy}%;"></div>
            </div>
            <div class="oak-smooth-pills">
              <span class="oak-pill-smooth" id="oak-lbl-smooth">🟢 ${state.smoothPercent}% 順暢</span>
              <span class="oak-pill-bumpy" id="oak-lbl-bumpy">🟠 ${bumpy}% 有啲窒</span>
            </div>
            <div class="oak-cta-row" style="margin-top:14px;">
              <button type="button" class="btn btn-outline" data-oak-close-eval="1">繼續練習</button>
              <button type="button" class="btn btn-sun btn-lg" data-oak-submit-eval="1">🎁 儲存紀錄並領取獎勵</button>
            </div>
          `}
        </div>

        <!-- Collapsible Parent Verbal Feedback -->
        <details class="oak-feedback-drawer">
          <summary>${praiseThumb}<span>💬 家長口語回饋貼士（Verbal Feedback · 5:1 讚賞比例）</span></summary>
          <p class="oak-ratio-note">${escapeHtml(bank.parentVerbalFeedback.ratioReminder)}</p>
          <div class="oak-fb-grid">
            <div class="oak-fb-col is-praise">
              <strong>🟢 正面鼓勵句（多啲講！）</strong>
              <ul>${bank.parentVerbalFeedback.praise.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
            </div>
            <div class="oak-fb-col is-cue">
              <strong>🟡 零責備溫和引導句</strong>
              <ul>${bank.parentVerbalFeedback.gentleCue.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
            </div>
          </div>
        </details>
      </div>
    `;
  }

  function renderHTML(stu) {
    const bank = getBank();
    if (!bank) {
      return `
        <section class="card oak-shell">
          <div class="section-head">
            <h1 class="section-title">🤖 機械人流暢說話站（Oakville）</h1>
            <button type="button" class="btn btn-soft btn-sm" data-nav="tasks">← 返回任務中心</button>
          </div>
          <p>正在載入 Oakville 音節定時說話題庫，請稍候…</p>
        </section>`;
    }

    return `
      <section class="card oak-shell" aria-label="口吃流暢度訓練模組">
        <div class="section-head oak-top-head">
          <div>
            <h1 class="section-title">🤖 ${escapeHtml(bank.title)}</h1>
            <p class="section-sub">${escapeHtml(bank.subtitle)}</p>
          </div>
          <div class="oak-top-actions">
            <button type="button" class="btn btn-sun btn-sm" data-oak-tab="practice">🚀 即刻開始今日機械人練習</button>
            <button type="button" class="btn btn-soft btn-sm" data-nav="tasks">← 返回任務中心</button>
          </div>
        </div>

        <div class="oak-main-tabs" role="tablist" aria-label="Oakville 模組分頁">
          <button type="button" class="oak-main-tab ${state.activeTab === 'intro' ? 'is-active' : ''}" data-oak-tab="intro" role="tab" aria-selected="${state.activeTab === 'intro'}">📖 訓練介紹與指南</button>
          <button type="button" class="oak-main-tab ${state.activeTab === 'log' ? 'is-active' : ''}" data-oak-tab="log" role="tab" aria-selected="${state.activeTab === 'log'}">📊 每週流暢度記錄表</button>
          <button type="button" class="oak-main-tab ${state.activeTab === 'practice' ? 'is-active' : ''}" data-oak-tab="practice" role="tab" aria-selected="${state.activeTab === 'practice'}">🎮 每日 5–10 分鐘練習</button>
        </div>

        ${state.activeTab === 'intro' ? renderIntroTab(bank) : state.activeTab === 'log' ? renderLogTab(stu, bank) : renderPracticeTab(bank)}
      </section>
    `;
  }

  function updateSmoothUI(val) {
    const clamped = Math.max(0, Math.min(100, Number.isNaN(Number(val)) ? 80 : Math.round(Number(val))));
    state.smoothPercent = clamped;
    const bumpy = 100 - clamped;
    const sl = document.getElementById('oak-smooth-slider');
    const nm = document.getElementById('oak-smooth-num');
    const bs = document.getElementById('oak-split-smooth');
    const bb = document.getElementById('oak-split-bumpy');
    const ls = document.getElementById('oak-lbl-smooth');
    const lb = document.getElementById('oak-lbl-bumpy');
    if (sl && Number(sl.value) !== clamped) sl.value = String(clamped);
    if (nm && Number(nm.value) !== clamped) nm.value = String(clamped);
    if (bs) bs.style.width = `${clamped}%`;
    if (bb) bb.style.width = `${bumpy}%`;
    if (ls) ls.textContent = `🟢 ${clamped}% 順暢`;
    if (lb) lb.textContent = `🟠 ${bumpy}% 有啲窒`;
  }

  function pickRand(arr, cur) {
    if (!arr || arr.length === 0) return cur;
    if (arr.length === 1) return arr[0];
    let next = arr[Math.floor(Math.random() * arr.length)];
    if (next === cur) next = arr[(arr.indexOf(cur) + 1) % arr.length];
    return next;
  }

  function bindEvents(root, stu, bridge) {
    currentStudentRef = stu;
    currentBridgeRef = bridge;
    const rerender = () => { if (bridge && typeof bridge.rerender === 'function') bridge.rerender(); };
    const bank = getBank();
    if (!bank) {
      ensureBankLoaded(rerender);
      return;
    }

    // Tab switching
    root.querySelectorAll('[data-oak-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.oakTab;
        if (next !== state.activeTab) {
          cleanup();
          state.activeTab = next;
          rerender();
        }
      });
    });

    // Tab 2: Chart range
    root.querySelectorAll('[data-oak-range]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.chartRange = Number(btn.dataset.oakRange) === 28 ? 28 : 7;
        rerender();
      });
    });

    // Tab 2: Week nav
    root.querySelectorAll('[data-oak-week]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.weekOffset += Number(btn.dataset.oakWeek);
        rerender();
      });
    });
    const resetWk = root.querySelector('[data-oak-week-reset]');
    if (resetWk) resetWk.addEventListener('click', () => { state.weekOffset = 0; rerender(); });

    // Tab 2: Daily severity selects
    root.querySelectorAll('[data-oak-day-key]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const dKey = sel.dataset.oakDayKey;
        const rec = loadRecord(stu.code);
        if (sel.value === '') {
          delete rec.dailySeverity[dKey];
        } else {
          rec.dailySeverity[dKey] = Number(sel.value);
        }
        saveRecord(stu.code, rec);
        rerender();
      });
    });

    // Tab 2: Severity quick-reference modal
    const openRefBtn = root.querySelector('[data-oak-open-ref]');
    if (openRefBtn) {
      openRefBtn.addEventListener('click', () => {
        state.showRefModal = true;
        rerender();
      });
    }
    const closeRefBtn = root.querySelector('[data-oak-close-ref]');
    if (closeRefBtn) {
      closeRefBtn.addEventListener('click', () => {
        state.showRefModal = false;
        rerender();
      });
    }
    const refBackdrop = root.querySelector('[data-oak-ref-backdrop]');
    if (refBackdrop) {
      refBackdrop.addEventListener('click', (e) => {
        if (e.target === refBackdrop) {
          state.showRefModal = false;
          rerender();
        }
      });
    }

    // Tab 3: Demo controls
    const playDemoBtn = root.querySelector('[data-oak-play-demo]');
    if (playDemoBtn) {
      playDemoBtn.addEventListener('click', () => {
        const d = bank.demoSamples[state.demoIdx % bank.demoSamples.length];
        playDemoSyllables(d.syllables);
      });
    }
    const nextDemoBtn = root.querySelector('[data-oak-next-demo]');
    if (nextDemoBtn) {
      nextDemoBtn.addEventListener('click', () => {
        stopDemo();
        state.demoIdx = (state.demoIdx + 1) % bank.demoSamples.length;
        rerender();
      });
    }

    // Tab 3: Rhythm mode & auto light controls
    root.querySelectorAll('[data-oak-rhythm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopAutoLight();
        state.rhythmMode = btn.dataset.oakRhythm;
        rerender();
      });
    });
    root.querySelectorAll('[data-oak-speed]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.autoSpeed = Number(btn.dataset.oakSpeed);
        stopAutoLight();
        rerender();
      });
    });
    const autoStartBtn = root.querySelector('[data-oak-auto-start]');
    if (autoStartBtn) autoStartBtn.addEventListener('click', startAutoLight);
    const autoStopBtn = root.querySelector('[data-oak-auto-stop]');
    if (autoStopBtn) autoStopBtn.addEventListener('click', stopAutoLight);

    const metroBtn = root.querySelector('[data-oak-toggle-metro]');
    if (metroBtn) {
      metroBtn.addEventListener('click', () => {
        state.metronomeOn = !state.metronomeOn;
        if (state.metronomeOn) {
          ensureAudioCtx();
          playSoftMetronome(false);
        }
        rerender();
      });
    }
    const autoTtsBtn = root.querySelector('[data-oak-toggle-auto-tts]');
    if (autoTtsBtn) {
      autoTtsBtn.addEventListener('click', () => {
        state.autoSpeakTTS = !state.autoSpeakTTS;
        rerender();
      });
    }

    // Tab 3: Local MediaRecorder controls (L3/L4)
    const recStartBtn = root.querySelector('[data-oak-rec-start]');
    if (recStartBtn) recStartBtn.addEventListener('click', () => startLocalRec(rerender));
    const recStopBtn = root.querySelector('[data-oak-rec-stop]');
    if (recStopBtn) recStopBtn.addEventListener('click', () => stopLocalRec(false, rerender));
    const recPlayBtn = root.querySelector('[data-oak-rec-play]');
    if (recPlayBtn) {
      recPlayBtn.addEventListener('click', () => {
        const audio = document.getElementById('oak-rec-audio');
        if (audio) {
          try {
            audio.currentTime = 0;
            audio.play().catch(() => {});
          } catch (_) {}
        }
      });
    }
    const recResetBtn = root.querySelector('[data-oak-rec-reset]');
    if (recResetBtn) recResetBtn.addEventListener('click', () => stopLocalRec(true, rerender));

    // Tab 3: Level & game selectors
    root.querySelectorAll('[data-oak-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        cleanup();
        state.selectedLevel = Number(btn.dataset.oakLevel);
        const lv = bank.levels.find((l) => l.level === state.selectedLevel) || bank.levels[0];
        state.selectedGame = Object.values(lv.games)[0].id;
        rerender();
      });
    });
    root.querySelectorAll('[data-oak-game]').forEach((btn) => {
      btn.addEventListener('click', () => {
        cleanup();
        state.selectedGame = btn.dataset.oakGame;
        rerender();
      });
    });

    // Speak sequence helper buttons
    root.querySelectorAll('[data-oak-speak-seq]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopDemo();
        const chars = splitSyllables(btn.dataset.oakSpeakSeq);
        chars.forEach((ch, idx) => {
          const t = setTimeout(() => speakCharSTS(ch, 0.8), idx * 540);
          demoTimers.push(t);
        });
      });
    });

    // Syllable tap toggles (manual rhythm mode)
    root.querySelectorAll('[data-oak-tap-syl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [prefix, idxStr] = String(btn.dataset.oakTapSyl).split(':');
        const idx = Number(idxStr);
        const mapByPrefix = {
          bat: state.batteryLit,
          wheel: state.wheelLit,
          train: state.trainLit,
          slot: state.slotLit,
          bridgeA: state.bridgeLitA,
          bridgeB: state.bridgeLitB,
          cryA: state.crystalLitA,
          cryB: state.crystalLitB,
          th: state.theaterLit
        };
        const m = mapByPrefix[prefix];
        if (!m) return;
        m[idx] = !m[idx];
        btn.classList.toggle('is-lit', Boolean(m[idx]));
        btn.setAttribute('aria-pressed', m[idx] ? 'true' : 'false');
        const ch = btn.dataset.oakSpeakChar;
        if (m[idx]) {
          playSoftMetronome(false);
          if (ch) speakCharSTS(ch, 0.85);
        }
        // Re-render when completion toast/progress updates on battery/train
        if (prefix === 'bat' || prefix === 'train') rerender();
      });
    });

    // Battery game
    const batReset = root.querySelector('[data-oak-bat-reset]');
    if (batReset) batReset.addEventListener('click', () => { state.batteryLit = {}; rerender(); });
    const batNext = root.querySelector('[data-oak-bat-next]');
    if (batNext) batNext.addEventListener('click', () => { state.batteryIdx++; state.batteryLit = {}; rerender(); });

    // Spin wheel game
    root.querySelectorAll('[data-oak-wheel-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.wheelThemeIdx = Number(btn.dataset.oakWheelTheme);
        state.wheelWord = '';
        state.wheelLit = {};
        rerender();
      });
    });
    const wheelSpin = root.querySelector('[data-oak-wheel-spin]');
    if (wheelSpin) {
      wheelSpin.addEventListener('click', () => {
        const th = bank.levels[0].games.spinWheel.themes[state.wheelThemeIdx];
        state.wheelWord = pickRand(th.words, state.wheelWord);
        state.wheelLit = {};
        state.wheelGears++;
        rerender();
      });
    }

    // Train game
    const trainReset = root.querySelector('[data-oak-train-reset]');
    if (trainReset) trainReset.addEventListener('click', () => { state.trainLit = {}; rerender(); });
    const trainNext = root.querySelector('[data-oak-train-next]');
    if (trainNext) trainNext.addEventListener('click', () => { state.trainIdx++; state.trainLit = {}; rerender(); });

    // Slot machine game
    const slotSpin = root.querySelector('[data-oak-slot-spin]');
    if (slotSpin) {
      slotSpin.addEventListener('click', () => {
        const sm = bank.levels[1].games.slotMachine;
        const whoTexts = (sm.who || []).map(slotEntryText);
        const whereTexts = (sm.where || []).map(slotEntryText);
        const whatTexts = (sm.what || []).map(slotEntryText);
        state.slotWho = pickRand(whoTexts, state.slotWho);
        state.slotWhere = pickRand(whereTexts, state.slotWhere);
        state.slotWhat = pickRand(whatTexts, state.slotWhat);
        state.slotLit = {};
        rerender();
      });
    }

    // Cause-effect bridge
    root.querySelectorAll('[data-oak-bridge-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.bridgePickB = btn.dataset.oakBridgePick;
        state.bridgeLitA = {};
        state.bridgeLitB = {};
        state.bridgeBreathed = false;
        rerender();
      });
    });
    const brBreath = root.querySelector('[data-oak-bridge-breath]');
    if (brBreath) brBreath.addEventListener('click', () => {
      state.bridgeBreathed = !state.bridgeBreathed;
      if (state.bridgeBreathed) playSoftMetronome(true);
      rerender();
    });
    const brNext = root.querySelector('[data-oak-bridge-next]');
    if (brNext) brNext.addEventListener('click', () => {
      state.bridgeIdx++;
      state.bridgePickB = '';
      state.bridgeLitA = {};
      state.bridgeLitB = {};
      state.bridgeBreathed = false;
      rerender();
    });

    // If crystal ball
    root.querySelectorAll('[data-oak-crystal-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.crystalPickB = btn.dataset.oakCrystalPick;
        state.crystalLitA = {};
        state.crystalLitB = {};
        state.crystalBreathed = false;
        rerender();
      });
    });
    const cryInput = root.querySelector('#oak-crystal-custom-input');
    if (cryInput) {
      cryInput.addEventListener('input', () => { state.crystalCustom = cryInput.value; });
      cryInput.addEventListener('change', () => { state.crystalCustom = cryInput.value; rerender(); });
    }
    const cryBreath = root.querySelector('[data-oak-crystal-breath]');
    if (cryBreath) cryBreath.addEventListener('click', () => {
      state.crystalBreathed = !state.crystalBreathed;
      if (state.crystalBreathed) playSoftMetronome(true);
      rerender();
    });
    const cryNext = root.querySelector('[data-oak-crystal-next]');
    if (cryNext) cryNext.addEventListener('click', () => {
      state.crystalIdx++;
      state.crystalPickB = '';
      state.crystalCustom = '';
      state.crystalLitA = {};
      state.crystalLitB = {};
      state.crystalBreathed = false;
      rerender();
    });

    // Reading theater
    root.querySelectorAll('[data-oak-theater-mode]').forEach((btn) => {
      btn.addEventListener('click', () => { state.theaterMode = btn.dataset.oakTheaterMode; rerender(); });
    });
    root.querySelectorAll('[data-oak-passage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.theaterPassageIdx = Number(btn.dataset.oakPassage);
        state.theaterSentenceIdx = 0;
        state.theaterLit = {};
        rerender();
      });
    });
    const thPrev = root.querySelector('[data-oak-th-prev]');
    if (thPrev) thPrev.addEventListener('click', () => {
      state.theaterSentenceIdx = Math.max(0, state.theaterSentenceIdx - 1);
      state.theaterLit = {};
      rerender();
    });
    const thNext = root.querySelector('[data-oak-th-next]');
    if (thNext) thNext.addEventListener('click', () => {
      const p = bank.levels[3].games.readingTheater.passages[state.theaterPassageIdx];
      state.theaterSentenceIdx = (state.theaterSentenceIdx + 1) % p.sentences.length;
      state.theaterLit = {};
      rerender();
    });

    // Story dice
    const diceRoll = root.querySelector('[data-oak-dice-roll]');
    if (diceRoll) {
      diceRoll.addEventListener('click', () => {
        const sd = bank.levels[3].games.storyDice;
        state.diceCharIdx = Math.floor(Math.random() * sd.characters.length);
        state.dicePlaceIdx = Math.floor(Math.random() * sd.places.length);
        state.diceEventIdx = Math.floor(Math.random() * sd.events.length);
        state.diceStepsDone = [false, false, false];
        rerender();
      });
    }
    root.querySelectorAll('[data-oak-dice-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.oakDiceStep);
        state.diceStepsDone[i] = !state.diceStepsDone[i];
        rerender();
      });
    });

    // 1-min chat timer
    const chatToggle = root.querySelector('[data-oak-chat-toggle]');
    if (chatToggle) {
      chatToggle.addEventListener('click', () => {
        if (state.chatRunning) {
          stopChatTimer();
          rerender();
        } else {
          if (state.chatSecondsLeft <= 0) state.chatSecondsLeft = 60;
          state.chatRunning = true;
          chatToggle.textContent = '⏸ 暫停';
          chatInterval = setInterval(() => {
            state.chatSecondsLeft = Math.max(0, state.chatSecondsLeft - 1);
            const tEl = document.getElementById('oak-chat-time');
            const fill = document.querySelector('.oak-bubble-fill');
            if (tEl) tEl.textContent = `${state.chatSecondsLeft} 秒`;
            if (fill) fill.style.width = `${Math.round(((60 - state.chatSecondsLeft) / 60) * 100)}%`;
            if (state.chatSecondsLeft <= 0) {
              stopChatTimer();
              rerender();
            }
          }, 1000);
        }
      });
    }
    const chatReset = root.querySelector('[data-oak-chat-reset]');
    if (chatReset) chatReset.addEventListener('click', () => { stopChatTimer(); state.chatSecondsLeft = 60; rerender(); });
    const chatReroll = root.querySelector('[data-oak-chat-reroll]');
    if (chatReroll) chatReroll.addEventListener('click', () => {
      stopChatTimer();
      state.chatSecondsLeft = 60;
      const topics = bank.levels[3].games.oneMinChat.topics;
      state.chatTopicIdx = (state.chatTopicIdx + 1) % topics.length;
      rerender();
    });

    // Evaluator
    const openEval = root.querySelector('[data-oak-open-eval]');
    if (openEval) openEval.addEventListener('click', () => {
      state.showEvaluator = true;
      rerender();
      const card = document.getElementById('oak-eval-card');
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    const closeEval = root.querySelector('[data-oak-close-eval]');
    if (closeEval) closeEval.addEventListener('click', () => { state.showEvaluator = false; rerender(); });
    const slider = root.querySelector('#oak-smooth-slider');
    if (slider) slider.addEventListener('input', () => updateSmoothUI(slider.value));
    const numInput = root.querySelector('#oak-smooth-num');
    if (numInput) numInput.addEventListener('input', () => updateSmoothUI(numInput.value));
    const submitEval = root.querySelector('[data-oak-submit-eval]');
    if (submitEval) {
      submitEval.addEventListener('click', () => {
        const smooth = Math.max(0, Math.min(100, Number(state.smoothPercent)));
        const bumpy = 100 - smooth;
        const now = new Date();
        const rec = loadRecord(stu.code);
        rec.practiceLogs.push({
          date: getTodayKey(),
          time: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
          gameId: state.selectedGame,
          gameName: state.lastActiveGameName,
          level: state.selectedLevel,
          smoothPercent: smooth,
          bumpyPercent: bumpy
        });
        if (rec.practiceLogs.length > 60) rec.practiceLogs = rec.practiceLogs.slice(-60);
        saveRecord(stu.code, rec);
        state.showEvaluator = false;
        cleanup();
        if (bridge && typeof bridge.onPracticeComplete === 'function') {
          bridge.onPracticeComplete({
            gameId: state.selectedGame,
            gameName: state.lastActiveGameName,
            level: state.selectedLevel,
            smoothPercent: smooth,
            bumpyPercent: bumpy
          });
        }
      });
    }
  }

  window.OakvilleModule = {
    renderHTML,
    bindEvents,
    cleanup,
    loadRecord,
    saveRecord,
    getClinicSeverity,
    setClinicSeverity,
    openTab(tabKey) {
      if (tabKey === 'intro' || tabKey === 'log' || tabKey === 'practice') {
        state.activeTab = tabKey;
      }
    }
  };
})();
