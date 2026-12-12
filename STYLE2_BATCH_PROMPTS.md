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

## 二、目前已完成安裝之實圖（共 51 張，已自動接入網站）

| 檔案路徑 | 內容 | 用途 |
| :--- | :--- | :--- |
| `assets/images/fung_sir.jpg` / `_tip.jpg` / `_celebrate.jpg` | 風格 2 馮Sir輕西裝 3 款表情 | 登入頁、首頁主舞台、口肌提示、獎勵畫面 |
| `assets/images/pet_{shiba,cat,rabbit,hamster,panda,dolphin,penguin,corgi,owl,turtle}.jpg` | 全校 **10 / 10 隻**小學生魔法寵物 | 學生頭像、努力榜及「我的魔法寵物」專頁 |
| `assets/images/hk_scene_{school,cafe,tram,ferry,peak,ferris}.jpg` | 全套 **6 / 6 個**香港社區探索地標 | 香港社區港鐵探險任務地圖及寵物背景舞台 |
| `assets/images/tongue_{g,z,d,n,k,s,c,m}.jpg` | 全套 **8 / 8 幅**口腔舌頭側面剖視圖 | 發音魔法屋全部 8 組廣東話目標音口肌示範 |
| `assets/images/story_tart_{1,2,3,4}.jpg` | 《茶餐廳的飛天蛋撻》全套 **4 / 4 格** | 故事小導演初階故事 1 全實圖（`story_tart-1..4`） |
| `assets/images/story_park_{1,2,3,4}.jpg` | 《維園風箏的魔法風》全套 **4 / 4 格** | 故事小導演初階故事 2 全實圖（`story_park-1..4`） |
| `assets/images/story_tram_{1,2,3,4}.jpg` | 《灣仔叮叮車迷路小貓》全套 **4 / 4 格** | 故事小導演中階故事 3 全實圖（`story_tram-1..4`） |
| `assets/images/story_mtr_{1,2,3,4}.jpg` | 《港鐵月台的遺失八達通》全套 **4 / 4 格** | 故事小導演中階故事 4 全實圖（`story_mtr-1..4`） |
| `assets/images/story_ferry_{1,2,3,4,5,6}.jpg` | 《維港渡輪的魔法雨傘》全套 **6 / 6 格** | 故事小導演進階故事 5 全實圖（`story_ferry-1..6`） |
| `assets/images/story_peak_{1,2}.jpg` | 《太平山頂的星光野餐》第 **1–2 / 6 格** | 故事小導演進階故事 6 前 2 格實圖（第 3–6 格暫用同風格 SVG） |

---

## 三、分批跨時段生成排程與進度（每時段受 Gemini 生圖配額限制）

### ✅ 已完成批次（51 張全數已安裝並推上線上版）
- **Batch 1**：馮Sir輕西裝 3 款表情 ＋ 頭 5 隻寵物（`shiba`, `cat`, `rabbit`, `hamster`, `panda`）
- **Batch 2（舌位圖全集）**：8 / 8 幅口腔側面圖（`tongue_g`, `tongue_z`, `tongue_d`, `tongue_n`, `tongue_k`, `tongue_s`, `tongue_c`, `tongue_m`）
- **Batch 3（全 10 寵物 ＋ 香港地標 1–5）**：後 5 隻寵物 ＋ `hk_scene_school..peak`
- **Batch 4–5（全 6 地標完成 ＋ 兩個完整故事 ＋ 維園風箏 1–3 格）**：`hk_scene_ferris.jpg`、`story_tart_1..4.jpg`、`story_ferry_1..6.jpg`、`story_park_1..3.jpg`
- **Batch 6（5 / 6 全故事實圖達陣！）**：
  - `story_park_4.jpg`（完成 4/4 《維園風箏的魔法風》！）
  - `story_tram_1..4.jpg`（完成 4/4 《灣仔叮叮車迷路小貓》！）
  - `story_mtr_1..4.jpg`（完成 4/4 《港鐵月台的遺失八達通》！）
  - `story_peak_1..2.jpg`（《太平山頂的星光野餐》完成第 1–2 格，餘下第 3–6 格待配額重置）

---

### 📦 待下次配額重置後繼續生成（故事圖僅餘最後 4 格）

1. `assets/images/story_peak_3.jpg` (`4:3`) — 《太平山頂的星光野餐》3：志豪輕灑餅乾碎在石桌上吸引小鳥注意，表妹站在野餐墊旁微笑配合
2. `assets/images/story_peak_4.jpg` (`4:3`) — 《太平山頂的星光野餐》4：小鳥飛向石桌吃碎屑，但藍色食物袋卡在高高涼亭屋簷上，志豪伸手勾不到
3. `assets/images/story_peak_5.jpg` (`4:3`) — 《太平山頂的星光野餐》5：友善園藝姐姐用長柄夾取回食物袋，大家分出一碟水果粒給兩隻小鳥
4. `assets/images/story_peak_6.jpg` (`4:3`) — 《太平山頂的星光野餐》6：傍晚維港亮起萬家燈火與第一顆星光，志豪與表妹快樂野餐，小鳥靜靜作伴

> 完成以上 4 格即達全站 **6 個故事共 28 格 100% 實圖**！之後亦可視需要選擇性為「複句建築師」33 個情境圖卡加配 AI 插畫。

#### 補充資訊
- 自訂詞卡插畫可於「馮Sir後台 → 新增詞卡」直接填入圖片網址，或按 ID 放入 `assets/images/` 並在 `js/illustrations.js` 註冊。
- **Google Sheets 設定**：請參閱 [GOOGLE_SHEETS_SETUP.md](file:///home/antigravity/fung-sir-st-hub/GOOGLE_SHEETS_SETUP.md) 駁接 118 個案雲端資料庫。


