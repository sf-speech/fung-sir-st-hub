# Google Sheets 雲端後端 3 分鐘駁接指南（零月費・全校 118 個案實時同步）

完成呢 4 個簡單步驟之後，小朋友喺屋企用 iPad 練習嘅紀錄、每週達標次數、「馮Sir的話」同家長私密留言都會自動寫入你專屬嘅 **Google Sheet**，你可以隨時開試算表篩選進度或匯出報告，管理員密碼亦會安全鎖喺 Google 伺服器端。

---

## 步驟一：建立專用 Google Sheet 並貼入後端程式

1. 用你嘅 Google 帳戶（學校或個人 Google Drive）開一張全新 **Google 試算表（Google Sheets）**，改名做：`馮Sir魔法言語小天地資料庫`。
2. 喺頂部選單按：**擴充功能（Extensions） → Apps Script**。
3. 將原本入面少少預設代碼全選刪除，然後打開本專案入面嘅 [google-apps-script/Code.gs](file:///home/antigravity/fung-sir-st-hub/google-apps-script/Code.gs)，複製**全部內容**貼上去，按上方磁碟圖示（或 `Ctrl+S` / `Cmd+S`）儲存。

---

## 步驟二：一鍵建立 7 個資料表與 118 個學生編號

1. 貼上程式碼並按 **`💾 儲存專案`** 之後，望住程式碼編輯器**正上方嗰排工具列**，順序係：
   `💾 儲存` ｜ `▶️ 執行` ｜ `🐞 偵錯` ｜ **`[ setAdminPassword ▾ ]`**（函式下拉選單）
2. 點一下「🐞 偵錯」右邊嗰個**下拉選單**（預設多數顯示第一個函式名 `setAdminPassword`），喺清單入面揀返 **`setupSheets`**（注意：呢個係程式入面嘅函式名，所以**中文版介面入面依然係顯示英文 `setupSheets`**）。
3. 揀好之後，再按返左邊嘅 **`▶️ 執行`**。
4. 第一次執行會彈出授權提示：
   - 按「審查權限」→ 揀你個 Google 帳戶 → 若見到「Google 尚未驗證這個應用程式」，按左下角 **「進階（Advanced）」→「前往未命名的專案（不安全）」→「允許」**（呢份係你自己帳戶建立同擁有嘅私人試算表，100% 安全）。
5. 執行完成後（底部「執行記錄」顯示「執行完成」），返去張 Google Sheet 就會見到已經自動建好哂 **Students（118 位學生預設齊全）、PracticeLogs、PrivateMessages、Settings、Articles、Resources、CustomWords** 七個分頁！
   - *(可選)* 如果你想用 Excel 編輯再匯入，亦可以用 [google-apps-script/students_initial_118.csv](file:///home/antigravity/fung-sir-st-hub/google-apps-script/students_initial_118.csv)。

---

## 步驟三：更改你專屬嘅管理員密碼（強烈建議）

預設臨時密碼係 `fung2026`。想轉做你自己先知嘅密碼：
1. 喺 Apps Script **最左邊直排選單**點選 **專案設定（齒輪圖示 ⚙️）**，碌落底搵到 **「指令碼屬性（Script Properties）」**。
2. 按「編輯指令碼屬性」，搵到 `ADMIN_PASSWORD`（或新增屬性名稱 `ADMIN_PASSWORD`），將數值改為你嘅專屬密碼（最少 4 個字元）再按「儲存指令碼屬性」！

---

## 步驟四：發佈成網頁應用程式（Web App）並貼入網站

1. 按 Apps Script 右上角藍色按鈕 **「部署（Deploy）」→「新增部署作業（New deployment）」**。
2. 左邊齒輪選擇類型：**「網頁應用程式（Web app）」**。
3. 設定如下：
   - 執行身分：**我（Me）**
   - 誰可以存取：**所有人（Anyone）** *(註：私密信箱同後台資料已由伺服器端密碼與單向寫入隔離，無密碼無法讀取他人資料)*
4. 按「部署」，複製畫面彈出嘅 **網頁應用程式網址（`https://script.google.com/macros/s/....../exec`）**。
5. **駁接網站（兩種方法任選其一）：**
   - **方法 A（全校家長掃碼即自動連線 — 正式推介）：** 將條網址貼入本專案 [js/config.js](file:///home/antigravity/fung-sir-st-hub/js/config.js) 嘅 `appsScriptUrl: 'https://script.google.com/...'` 入面再 Push 上 GitHub。
   - **方法 B（即時測試）：** 直接喺網站「⚙️ 馮Sir後台 → ☁️ 雲端同步設定」貼上網址並撳「儲存並測試連線」。

---

## 日常點樣經 Google Sheet 派功課同睇報告？

- **幫某位學生派今週指定任務**：可以直接喺網站「⚙️ 馮Sir後台 → 學生清單 → 🎯 派任務」點選（例如只揀 `/g-/` 家家音 或 `story-tart-4`），亦可以直接喺 Google Sheet `Students` 分頁嘅 `assignedTargetsJson` 欄填入 `["g-initial"]`。**留空 `[]` 嘅學生會直接開放全部練習，填入咗嘅學生就會先完成指定任務再自動解鎖全部練習！**
- **每週自動清零**：每個星期一（香港時間），系統會自動重設「本週進度 `0/3`」，而 `PracticeLogs` 分頁會永久保留歷次練習明細方便寫 IEP / 進度報告。
- **家長私密來信**：直接打開 `PrivateMessages` 分頁或網站後台「家長私密對話」，即可像 WhatsApp 一樣一對一檢視及即時回覆家長！

---

## 升級現有 Google Apps Script（啟用 WhatsApp 雙向即時回覆 ＋ 試用編號 03489 過濾）

如果你早前已經部署好 Google Sheet 並連接網站，只需 **30 秒**貼上新版程式並更新部署版本即可啟用「馮Sir回覆直達家長對話框」功能：

1. 打開你的 Google 試算表 → 頂部選單按 **擴充功能 → Apps Script**。
2. 複製專案最新 [google-apps-script/Code.gs](file:///home/antigravity/fung-sir-st-hub/google-apps-script/Code.gs) 全部內容，全選覆蓋貼入編輯器並按 **`💾 儲存專案`**（**無需**重新執行 `setupSheets`，你現有的學生紀錄與訊息全部保留不變）。
3. 按右上角藍色 **「部署」→「管理部署作業」→ 點右上角鉛筆圖示 ✏️（編輯）→ 版本下拉選單改選「新版本」→ 按「部署」**，完成！（Web App 網址保持不變。）
