/**
 * 魔法言語小天地 v3.4 — 溫和木琴音效與慶祝彩紙引擎 (Game SFX & Confetti)
 * 全純 Web Audio API 即時合成，無須載入大型音訊檔，並對 SEN 學童保持柔和不刺耳。
 */
window.FungSFX = (function () {
  const MUTE_KEY = 'fung_sir_sfx_muted_v1';
  let ctx = null;
  let muted = false;

  try {
    muted = localStorage.getItem(MUTE_KEY) === '1';
  } catch (e) {
    muted = false;
  }

  function ensureCtx() {
    if (muted) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function playTone({
    freq = 523.25,
    endFreq = null,
    type = 'sine',
    duration = 0.08,
    gain = 0.06,
    delay = 0
  }) {
    const audio = ensureCtx();
    if (!audio) return;
    try {
      const now = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const g = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(g);
      g.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {}
  }

  function isMuted() {
    return muted;
  }

  function toggleMute() {
    muted = !muted;
    try {
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch (e) {}
    if (!muted) {
      tap();
    }
    return muted;
  }

  function tap() {
    playTone({
      freq: 520,
      endFreq: 620,
      type: 'triangle',
      duration: 0.048,
      gain: 0.055
    });
  }

  function gem(stepNum) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0];
    const idx = Math.max(0, Math.min(scale.length - 1, (Number(stepNum) || 1) - 1));
    const base = scale[idx];
    playTone({ freq: base, type: 'sine', duration: 0.14, gain: 0.075, delay: 0 });
    playTone({ freq: base * 1.5, type: 'triangle', duration: 0.1, gain: 0.028, delay: 0.01 });
  }

  function success() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      playTone({
        freq,
        type: 'sine',
        duration: 0.14,
        gain: 0.07,
        delay: i * 0.075
      });
    });
  }

  function celebrate() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      playTone({
        freq,
        type: 'sine',
        duration: i === notes.length - 1 ? 0.24 : 0.13,
        gain: 0.08,
        delay: i * 0.07
      });
    });
  }

  function burstConfetti(originEl = null, count = 24) {
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }
      if (!document.body) return;
      let ox = window.innerWidth * 0.5;
      let oy = window.innerHeight * 0.24;
      if (originEl && typeof originEl.getBoundingClientRect === 'function') {
        const rect = originEl.getBoundingClientRect();
        if (rect.width > 0 || rect.height > 0) {
          ox = rect.left + rect.width / 2;
          oy = rect.top + rect.height / 2;
        }
      }
      const colors = ['#FBBF24', '#38BDF8', '#34D399', '#FB7185', '#A78BFA'];
      const frag = document.createDocumentFragment();
      const total = Math.max(8, Math.min(48, Number(count) || 24));
      const nodes = [];

      for (let i = 0; i < total; i++) {
        const span = document.createElement('span');
        const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.45;
        const dist = 58 + Math.random() * 110;
        const tx = Math.round(Math.cos(angle) * dist);
        const ty = Math.round(Math.sin(angle) * dist - 22 + Math.random() * 35);
        const rot = Math.round((Math.random() - 0.5) * 420);
        const color = colors[i % colors.length];
        const shape = i % 3 === 0 ? 'is-circle' : i % 3 === 1 ? 'is-star' : 'is-diamond';
        span.className = `sfx-confetti-piece ${shape}`;
        span.style.left = `${Math.round(ox)}px`;
        span.style.top = `${Math.round(oy)}px`;
        span.style.backgroundColor = color;
        span.style.setProperty('--tx', `${tx}px`);
        span.style.setProperty('--ty', `${ty}px`);
        span.style.setProperty('--rot', `${rot}deg`);
        span.style.animationDelay = `${Math.round(Math.random() * 80)}ms`;
        frag.appendChild(span);
        nodes.push(span);
      }

      document.body.appendChild(frag);
      setTimeout(() => {
        nodes.forEach((n) => n.remove());
      }, 1350);
    } catch (e) {}
  }

  return {
    isMuted,
    toggleMute,
    tap,
    gem,
    success,
    celebrate,
    burstConfetti
  };
})();
