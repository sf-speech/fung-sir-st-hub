/**
 * 魔法言語小天地 v3.2 — 可列印 A4「學生專屬 QR Code 魔法通行證」產生器
 * 貼入手冊用（只列印 5 位學生編號、年級、預設寵物及空白手寫姓名橫線，零私隱外洩）。
 */
window.FungQR = (function () {
  function buildQrSvg(text) {
    if (typeof window.qrcode !== 'function') {
      return '<div class="qr-fallback">QR 引擎載入中</div>';
    }
    const qr = window.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getPetMeta(pets, petId) {
    return (pets || []).find((p) => p.id === petId) || { emoji: '✨', name: '小寵物', animal: '寵物' };
  }

  function renderQrCardsGrid(students, pets, gradeFilter = 'ALL', baseUrl = '') {
    const cleanBase =
      (baseUrl && baseUrl.trim()) ||
      (window.FUNG_CONFIG && window.FUNG_CONFIG.siteBaseUrl) ||
      window.location.href.split('?')[0];

    const normalizedBase = cleanBase.split('?')[0];
    const filtered = (students || []).filter((s) => {
      const codeStr = String(s.code || '').padStart(5, '0');
      const isTest = Boolean(s.isTestAccount || s.grade === '試用' || s.grade === '測試' || codeStr === '03489' || /^05\d{3}$/.test(codeStr));
      return !isTest && (gradeFilter === 'ALL' || s.grade === gradeFilter);
    });

    if (filtered.length === 0) {
      return '<p style="color:var(--ink-500);">未有符合篩選年級的學生編號。</p>';
    }

    const cards = filtered
      .map((s) => {
        const loginUrl = `${normalizedBase}?code=${encodeURIComponent(s.code)}`;
        const pet = getPetMeta(pets, s.petId);
        const svg = buildQrSvg(loginUrl);
        return `
          <article class="qr-pass-card">
            <div class="qr-pass-head">
              <span class="qr-pass-brand">魔法言語小天地</span>
              <span class="portal-tag tag-sky">${escapeHtml(s.grade)}</span>
            </div>
            <div class="qr-pass-body">
              <div class="qr-svg-box">${svg}</div>
              <div class="qr-pass-info">
                <div class="qr-code-label">學生編號</div>
                <div class="qr-code-num">${escapeHtml(s.code)}</div>
                <div class="qr-name-blank">姓名：______________</div>
              </div>
            </div>
            <div class="qr-pass-foot">手機 / iPad 掃描即自動登入 · 可查看每週家居訓練任務</div>
          </article>
        `;
      })
      .join('');

    return `<div class="qr-print-grid">${cards}</div>`;
  }

  return {
    buildQrSvg,
    renderQrCardsGrid
  };
})();
