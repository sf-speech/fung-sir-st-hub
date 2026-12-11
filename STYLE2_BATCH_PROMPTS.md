# 馮Sir魔法言語小天地 — 風格 2（日系療癒手繪動畫風）分批生圖指南

本專案已鎖定 **風格 2：日系療癒手繪動畫風（Warm Japanese Studio Ghibli inspired children's picture book gouache illustration style）**，並將馮Sir造型升級為**輕西裝外套（Smart-Casual Blazer）**以增加香港駐校專業言語治療師形象。

由於內建 Gemini AI 生圖模型每時段有配額限制（約每 4.5 小時重置一次，每輪可生成約 8 張圖片），以下為你預先編排好 **4 個批次** 的標準化生圖指令與對應檔案路徑。每次配額重置後，只需貼上該批指令生成並放入 `assets/images/`，網站就會自動優先顯示真實 Gemini AI 插畫！

---

## 一、鎖定畫風聖經（Style 2 Master Directive）

每次生成任何圖片時，**必須於提示詞結尾加上完全一致嘅風格咒語與無文字限制**：

```text
Warm Japanese Studio Ghibli inspired children's picture book gouache illustration style, soft hand-painted matte gouache brushwork, expressive bright warm eyes, luminous sunlit sky blue and warm golden yellow palette, whimsical magical charm for primary school children aged 6 to 12. Strictly no text, no letters, no Chinese characters, no numbers, no shop signboards, no speech bubbles, no watermark.
```

### 專業版「馮Sir」固定角色外觀（輕西裝外套升級版）
```text
Friendly young Hong Kong male primary school speech therapist cartoon character, neat short dark brown hair, thin round dark-rimmed glasses, warm encouraging gentle smile, wearing a tailored light sky-blue / soft slate-blue smart-casual blazer jacket over a crisp white collared shirt with a tiny golden star lapel pin, holding a small delicate wooden magic wand with a glowing warm golden yellow star tip, pure clean solid white background, centered composition.
```

---

## 二、目前已完成安裝之實圖（已自動接入網站）

| 檔案路徑 | 內容 | 用途 |
| :--- | :--- | :--- |
| `assets/images/fung_sir.jpg` | 風格 2 馮Sir（輕西裝專業版） | 登入頁、首頁「馮Sir的話」 |
| `assets/images/fung_sir_tip.jpg` | 風格 2 馮Sir（口肌提示表情） | 發音魔法屋、口肌提示 |
| `assets/images/fung_sir_celebrate.jpg` | 風格 2 馮Sir（慶祝表情） | 完成任務獎勵畫面 |
| `assets/images/pet_{shiba,cat,rabbit,hamster,panda}.jpg` | 頭 5 隻日系小學生寵物 | 學生頭像及「我的寵物」頁面 |
| `assets/images/hk_scene_cafe.jpg` | 風格 2 小柴犬 × 香港茶餐廳與叮叮車 | 香港魔法社區地圖「旺角魔法茶餐廳」實景圖 |
| `assets/images/tongue_{g,z,d,n,k,s,c}.jpg` | 7 幅日系繪本風「口腔舌頭側面剖視圖 (Lateral View)」 | 發音魔法屋 7 組目標音口肌示範圖（`tongue_m` 暫用風格 2 SVG 後備圖） |

---

## 三、分批跨時段生成排程（每批 8 張，對齊配額上限）

### 📦 Batch 1（✅ 已完成並套用至網站：馮Sir輕西裝 3 款表情 ＋ 頭 5 隻小學生寵物）
1. `assets/images/fung_sir.jpg` (`1:1`) — 馮Sir 輕西裝微笑標準頭像（覆蓋升級）
   > Friendly young Hong Kong male primary school speech therapist cartoon character portrait, neat short dark brown hair, thin round dark-rimmed glasses, warm encouraging gentle smile, wearing a tailored light sky-blue smart-casual blazer jacket over a crisp white collared shirt with a tiny golden star lapel pin, holding a small delicate wooden magic wand with a glowing warm golden yellow star tip, pure clean solid white background, centered composition. + [Style 2 Directive]
2. `assets/images/fung_sir_tip.jpg` (`1:1`) — 馮Sir 輕西裝「口肌指導／舉手指點」表情
   > Same friendly young Hong Kong male speech therapist in tailored light sky-blue smart-casual blazer over crisp white shirt, round glasses, gesturing gently near his smiling mouth as if demonstrating clear pronunciation with a warm encouraging expression, pure solid white background. + [Style 2 Directive]
3. `assets/images/fung_sir_celebrate.jpg` (`1:1`) — 馮Sir 輕西裝「揮動魔法棒慶祝」表情
   > Same friendly young Hong Kong male speech therapist in tailored light sky-blue smart-casual blazer over crisp white shirt, round glasses, beaming joyful laugh, raising his glowing golden star wooden wand with festive golden sparkles, pure solid white background. + [Style 2 Directive]
4. `assets/images/pet_shiba.jpg` (`1:1`) — 柴犬（純白底、天藍小披風＋金星扣）
5. `assets/images/pet_cat.jpg` (`1:1`) — 軟萌橘白小貓（純白底、天藍小披風＋金星扣）
6. `assets/images/pet_rabbit.jpg` (`1:1`) — 雪白兔仔（純白底、天藍小披風＋金星扣）
7. `assets/images/pet_hamster.jpg` (`1:1`) — 圓滾金黃小倉鼠（純白底、天藍小披風＋金星扣）
8. `assets/images/pet_panda.jpg` (`1:1`) — 港產可愛大熊貓（純白底、天藍小披風＋金星扣）

### 📦 口腔舌頭側面圖批次（✅ 已完成 7/8 幅：`tongue_g`, `tongue_z`, `tongue_d`, `tongue_n`, `tongue_k`, `tongue_s`, `tongue_c`）
- 餘下第 8 幅 `assets/images/tongue_m.jpg`（`/-m/` 雙唇緊閉鼻韻尾：雙唇輕合、舌頭平放、金色氣流箭頭經鼻腔流出，側面剖視圖）已置頂排入下批配額重置後首位生成。

---

### 📦 Batch 2（配額重置後優先生成：`tongue_m` ＋ 其餘 5 隻寵物 ＋ 2 個香港魔法地標）
1. `assets/images/tongue_m.jpg` (`4:3`) — `/-m/` 雙唇緊閉鼻韻尾口腔舌頭側面圖（Lateral View，雙唇完全合攏、舌頭自然平放、溫暖金色鼻腔氣流箭頭）
2. `assets/images/pet_dolphin.jpg` (`1:1`) — 微笑粉藍小海豚（純白底、戴天藍小披風＋金星領結）
3. `assets/images/pet_penguin.jpg` (`1:1`) — 可愛小企鵝（純白底、天藍小披風＋金星扣）
4. `assets/images/pet_corgi.jpg` (`1:1`) — 短腿微笑哥基犬（純白底、天藍小披風＋金星扣）
5. `assets/images/pet_owl.jpg` (`1:1`) — 戴小圓鏡的暖黃魔法貓頭鷹（純白底、天藍小披風）
6. `assets/images/pet_turtle.jpg` (`1:1`) — 微笑探險小海龜（純白底、天藍小披風）
7. `assets/images/hk_scene_school.jpg` (`4:3`) — 陽光灑落的香港魔法小學課室與校舍花園（無任何招牌字）
8. `assets/images/hk_scene_tram.jpg` (`4:3`) — 灣仔陽光街景、可愛天藍雙層叮叮車與暖黃小燈籠（無文字）
9. `assets/images/hk_scene_ferry.jpg` (`4:3`) — 尖沙咀碼頭與維港天星小輪、閃耀金色小星星海風（無文字）（順延至 Batch 3）

---

### 📦 Batch 3（其餘 2 個香港地標 ＋ 4格故事 + 6格故事首 2 格）
1. `assets/images/hk_scene_peak.jpg` (`4:3`) — 太平山頂魔法花園與山下維港全景（無文字）
2. `assets/images/hk_scene_ferris.jpg` (`4:3`) — 中環海濱金色星願摩天輪與藍天白雲（無文字）
3. `assets/images/story_tart_1.jpg` (`4:3`) — 《飛天蛋撻》1：背書包小男生行入香港茶餐廳望住金黃蛋撻
4. `assets/images/story_tart_2.jpg` (`4:3`) — 《飛天蛋撻》2：金色魔法微風吹起蛋撻飛上半空，小男生驚訝表情
5. `assets/images/story_tart_3.jpg` (`4:3`) — 《飛天蛋撻》3：小男生舉起藍色小網安全接住飛天蛋撻
6. `assets/images/story_tart_4.jpg` (`4:3`) — 《飛天蛋撻》4：小男生同茶餐廳叔叔坐喺圓檯開心分享蛋撻
7. `assets/images/story_ferry_1.jpg` (`4:3`) — 《魔法雨傘》1：紮孖辮黃衫小女生同媽媽行去天星碼頭
8. `assets/images/story_ferry_2.jpg` (`4:3`) — 《魔法雨傘》2：突然落起藍色小雨，小女生發現唔見咗黃色星星遮而好擔心

---

### 📦 Batch 4+（其餘故事格 ＋ 自訂上載替換命名）
1. `assets/images/story_ferry_3.jpg` (`4:3`) — 《魔法雨傘》3：小女生禮貌行去碼頭售票亭問船長伯伯
2. `assets/images/story_ferry_4.jpg` (`4:3`) — 《魔法雨傘》4：搵到把遮時海風吹到把遮飛去海邊欄杆
3. `assets/images/story_ferry_5.jpg` (`4:3`) — 《魔法雨傘》5：船長伯伯用長木釣鉤幫手勾返把黃色魔法遮
4. `assets/images/story_ferry_6.jpg` (`4:3`) — 《魔法雨傘》6：雨過天晴見到彩虹，小女生開心撐遮安全上船
5. 新故事圖（可分批補齊或自行上載圖檔；目前系統已內建高質日系 SVG 後備插畫）：
   - 《維園風箏的魔法風》：`story_park_1.jpg` .. `story_park_4.jpg`
   - 《灣仔叮叮車迷路小貓》：`story_tram_1.jpg` .. `story_tram_4.jpg`
   - 《港鐵月台的遺失八達通》：`story_mtr_1.jpg` .. `story_mtr_4.jpg`
   - 《太平山頂的星光野餐》：`story_peak_1.jpg` .. `story_peak_6.jpg`
6. 自訂詞卡插畫命名規則（可於馮Sir後台「新增詞卡」直接填入圖片網址，或按 ID 放入 `assets/images/` 並在 `js/illustrations.js` 註冊）：
   - 例如 `g-wh-1`（雞蛋）、`k-wh-2`（企鵝）、`s-wh-1`（西瓜）、`c-wh-1`（彩虹）、`m-wh-1`（金魚）
7. **Google Sheets 設定**：請參閱 [GOOGLE_SHEETS_SETUP.md](file:///home/antigravity/fung-sir-st-hub/GOOGLE_SHEETS_SETUP.md) 駁接 118 個案雲端資料庫。

