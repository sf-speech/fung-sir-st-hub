# 馮Sir魔法言語小天地 — 免費永久上線與營運指南

呢份指南專為香港駐校言語治療師而設，教你點樣用 **HK\$0** 將整個 `fung-sir-st-hub` 資料夾變成一條**永遠唔會 Expire、家長喺 iPad/手機隨時開到**嘅正式網址！

---

## 一、3 分鐘免費永久上線（永遠唔 Expire）

整個 MVP 係純靜態 PWA（無需安裝任何程式或伺服器），推薦以下兩個最簡單方法：

### 方法 A：Cloudflare Pages（最推薦：零收費、香港連線極快、無流量上限）
1. 註冊免費 [Cloudflare](https://dash.cloudflare.com/) 帳號。
2. 左邊選單點 **Workers & Pages** → **Create** → **Pages** → **Direct Upload**。
3. 專案名稱輸入例如 `fung-sir-st-hub`。
4. 直接將整個 `fung-sir-st-hub` 資料夾**拖拉（Drag & Drop）**上去，點 **Deploy site**。
5. 完成！你會即刻獲得一條**永久有效**嘅安全網址，例如：`https://fung-sir-st-hub.pages.dev`（以後想更新，只要再拖新資料夾上去就即時更新全校裝置！）。

### 方法 B：GitHub Pages / Vercel
1. 註冊免費 GitHub 帳號並建立 Repository，上傳 `fung-sir-st-hub` 內所有檔案。
2. 喺 GitHub 嘅 **Settings → Pages** 開啟部署，或用免費 [Vercel](https://vercel.com/) 連結該 Repository，一樣永久免費唔會 Expire。

---

## 二、需唔需要買 Domain（域名）？

- **唔一定要買**：上面免費送嘅 `*.pages.dev` 或 `*.vercel.app` 已經係永久固定網址，掃 QR Code 或加咗去 iPad 主畫面後，家長平時完全唔使記網址。
- **想更專業好記**：
  - **免費做法**：問學校 IT 主任可唔可以喺學校域名開一條子域名 CNAME（例如 `st.yourschool.edu.hk`）指向 Cloudflare Pages，免費又極具公信力！
  - **自費做法**：透過 Cloudflare Registrar / Namecheap 買獨立域名（如 `.com` 或 `.hk`），約 HK\$80–120/年。

---

## 三、點樣派畀家長（貼喺學生手冊／經 eClass 發佈）

建議印製一張 A6 大小嘅**「言語治療魔法通行證」**派畀學生：
1. 用免費 QR Code 工具將你嘅永久網址轉成 QR Code。
2. 填上該學生嘅**匿名代號**（例如 `P2-小海豚`），**切勿寫真實全名**，真實對應表只放喺你校內加密 Excel。
3. 附上兩步圖解：
   - **iPad / iPhone (Safari)**：掃 QR Code 打開網站 → 點右上角/下方「分享箭嘴」→ 點「**加入主畫面**」→ 完成！
   - **Android (Chrome)**：掃 QR Code 打開網站 → 點右上角「⋮」→ 點「**加至主畫面 / 安裝應用程式**」。

---

## 四、馮Sir 畫風聖經（AI 生圖 Prompt 套件）

目前 MVP 內建全套統一風格嘅繪本水彩 SVG 插畫；日後如果你想用 AI 生成更多水彩 PNG 插畫（例如新增 10 套新故事），只要固定以下風格咒語（Style Bible），就能保持 **100% 畫風統一**：

### 1. 馮Sir 吉祥物基準圖（Character Anchor）
```text
Friendly Hong Kong male primary school speech therapist cartoon character portrait, young approachable Asian man with neat short dark brown hair, thin round glasses, warm gentle smile, wearing a soft sky-blue casual cardigan over a crisp white collared shirt, holding a small delicate wooden wand with a glowing warm golden yellow star tip. Soft children's picture book watercolor illustration style, delicate hand-painted wash texture, warm sunshine yellow and soft sky blue primary color palette, pure clean solid white background, centered composition. Strictly no text, no letters, no numbers, no watermark.
```

### 2. 魔法小寵物「星仔」
```text
Cute fluffy cream-yellow Shiba Inu puppy magical companion wearing a tiny soft sky-blue cape with a small golden star clasp, joyful friendly eyes, sitting happily. Soft children's picture book watercolor illustration style, warm sunshine yellow and soft sky blue palette, pure clean solid white background. Strictly no text, no letters, no numbers.
```

### 3. 故事繪本圖卡通用後綴（每次生圖都附喺最尾）
```text
... [在此描述該格畫面內容，例如：A Hong Kong primary school boy in a cozy local cha chaan teng looking happily at golden egg tarts] ... Soft children's picture book watercolor illustration style, gentle hand-painted brush texture, warm sunshine yellow and soft sky blue color palette, pure white margins, warm and friendly for children aged 6 to 12. Strictly no text, no speech bubbles, no letters, no numbers.
```

---

## 五、第二階段升級：接上免費 Supabase 雲端同步

現時 MVP 用瀏覽器 `localStorage` 儲存，好處係**零設定、離線即玩、即刻可以試用同派發**。
當你試玩完 1–2 星期、決定全校 100 位學生跨手機同步數據到你嘅後台時，只需做 3 步（我隨時可以幫你直接寫好接駁程式碼！）：
1. 註冊免費 [Supabase](https://supabase.com/) 專案（免費額度輕鬆應付全校 150 位個案）。
2. 建立 3 張簡單資料表：`students`（匿名代號、星數、解鎖項目、練習統計）、`parent_messages`（私密家長留言）、`content_items`（詞卡／故事／公告）。
3. 喺 `js/app.js` 將 `loadState()` / `saveState()` 換成呼叫 Supabase API，從此家長喺屋企部 iPad 一做完練習，你喺學校電腦開「馮Sir後台」就即時見到！
