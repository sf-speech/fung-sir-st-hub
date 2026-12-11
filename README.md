# 魔法言語小天地（v3.2 校本落地版）

香港校本小學言語治療一站式家居訓練、家長資訊與進度同步平台。  
永久網上版：**https://sf-speech.github.io/fung-sir-st-hub/**

---

## v3.2 核心功能

1. **118 個校本匿名 5 位學生編號 ＋ 可列印 A4 QR 通行證**
   - 支援 `?code=26111` 網址直接預覽寵物及名稱確認卡片（登入後完全不顯示任何真實姓名）。
   - 後台一鍵篩選 P1–P6 並排版列印 3×4 A4 QR 通行證貼入手冊。
2. **「本週專注任務」→ 自動解鎖「全部練習」**
   - 治療師可在 Google Sheet 或後台為指定編號指派本週目標（音組、層級或故事）；未填寫則自由全部開放。
3. **發音魔法屋（8 音組 × 6 級 × 每級 5 題，共 240 題 ＋ 口腔側面舌位圖）**
   - 8 組香港粵語常見音組：`/g-/` 家家音、`/z-/` 吱吱音、`/d-/` 打打音、`/-n/` 鼻哥音、`/k-/` 卡卡音、`/s-/` 蛇仔音、`/c-/` 叉叉音、`/-m/` 嗯嗯音。
   - 每組均配備日系繪本風「口腔舌頭側面剖視圖 (Lateral View)」示範舌位與氣流，並於詞卡設有「每完成 1 次按一下，共 5 下」練習計數器。
   - 6 級進階：單音 (CV) → 單字 → 雙字詞（詞首）→ 雙字詞（詞尾）→ 句子 → 篇章；支援音韻意識雙詞辨音挑戰。
   - 預製 **351 個**香港粵語男聲示範 MP3（`assets/audio/`）＋ 本機錄音回放（兼容 iPad/iPhone Safari `audio/mp4`）。
4. **故事小導演（6 個分級香港社區故事 ＋ 全介面 SpLD 讀題喇叭）**
   - 分初階 4 格（附句式積木）、中階 4 格、進階 6 格；全介面按鈕與提示均配備廣東話 🔊 讀題。
5. **10 款日系魔法寵物 ＋ 20 個正面性格形容詞改名（每日最多更改一次）＋ 香港社區地圖**
6. **分類導覽列與登出鍵 ＋ 全站規範繁體書面語 ＋ 單向「私密聯絡馮Sir」信箱**
   - 不設公開留言板，零 PDPO 私隱風險；後台管理密碼與資料由 [google-apps-script/Code.gs](file:///home/antigravity/fung-sir-st-hub/google-apps-script/Code.gs) 保護，詳見 [GOOGLE_SHEETS_SETUP.md](file:///home/antigravity/fung-sir-st-hub/GOOGLE_SHEETS_SETUP.md)。

---

## 自訂替換圖片／真人錄音指引

- **發音詞卡圖／故事插畫**：按 [STYLE2_BATCH_PROMPTS.md](file:///home/antigravity/fung-sir-st-hub/STYLE2_BATCH_PROMPTS.md) 命名放入 `assets/images/`，或在後台「新增詞卡／Google Sheet `CustomWords`」直接貼上圖片與音檔網址。
- **替換真人粵語示範音**：只需將同名 MP3（例如 `assets/audio/g-wh-1.mp3`）覆蓋入 `assets/audio/`，或於後台填入 `audioUrl` 即可。
- **批量重新產生預設粵語 MP3**：本機電腦安裝 `edge-tts` 後執行 `python3 scripts/generate_hk_audio.py`。

---

## 離線試用密碼（未接 Google Sheets 前）
- 後台試用密碼：`fung2026`（接上 Google Apps Script 後會改用你於指令碼屬性設定的伺服器端安全密碼）。
