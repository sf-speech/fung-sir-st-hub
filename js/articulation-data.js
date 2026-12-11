/**
 * 馮Sir魔法言語小天地 v3 — 8 組香港粵語發音訓練庫 × 6 級臨床進階
 * L1 單音 (CV) → L2 單字 → L3 雙字詞（詞首）→ L4 雙字詞（詞尾）→ L5 句子 → L6 篇章
 * 從 L3 雙字詞開始設有「音韻意識目標字辨識」互動；每個項目預留 imageUrl / audioUrl 自訂欄位。
 */
window.FUNG_ARTICULATION_GROUPS = [
  {
    id: 'g-initial',
    code: '/g-/',
    name: '家家音',
    badge: '舌根音',
    accent: 'sky',
    tip: '舌頭後面輕輕升起頂住上顎後面，舌尖放平唔好頂住門牙，好似飲水「咕咕」聲咁清脆讀出嚟！',
    levels: [
      {
        key: 'cv',
        shortLabel: 'L1 單音',
        label: 'L1 單音 (CV)',
        requiresAwareness: false,
        items: [
          { id: 'g-cv-1', text: '加', jyutping: 'gaa1', emoji: '➕', speechText: '加', imageUrl: '', audioUrl: '' },
          { id: 'g-cv-2', text: '機', jyutping: 'gei1', emoji: '✈️', speechText: '機', imageUrl: '', audioUrl: '' },
          { id: 'g-cv-3', text: '姑', jyutping: 'gu1', emoji: '🍄', speechText: '姑', imageUrl: '', audioUrl: '' },
          { id: 'g-cv-4', text: '高', jyutping: 'gou1', emoji: '🗼', speechText: '高', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'char',
        shortLabel: 'L2 單字',
        label: 'L2 單字',
        requiresAwareness: false,
        items: [
          { id: 'g-ch-1', text: '雞', jyutping: 'gai1', foilWord: '低', emoji: '🐔', sentence: '朝早農莊入面有隻精神公雞。', imageUrl: '', audioUrl: '' },
          { id: 'g-ch-2', text: '狗', jyutping: 'gau2', foilWord: '斗', emoji: '🐶', sentence: '草地上有隻活潑可愛嘅狗仔。', imageUrl: '', audioUrl: '' },
          { id: 'g-ch-3', text: '糕', jyutping: 'gou1', foilWord: '刀', emoji: '🎂', sentence: '阿姨送咗一塊香滑芝麻糕。', imageUrl: '', audioUrl: '' },
          { id: 'g-ch-4', text: '哥', jyutping: 'go1', foilWord: '多', emoji: '👦', sentence: '每日放學我同哥哥一齊返屋企。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'word-head',
        shortLabel: 'L3 詞首',
        label: 'L3 雙字詞（詞首）',
        requiresAwareness: true,
        items: [
          { id: 'g-wh-1', text: '雞蛋', jyutping: 'gai1 daan2', foilWord: '低蛋', targetIndices: [0], emoji: '🥚', sentence: '今日早餐我食咗隻暖笠笠雞蛋。', imageUrl: '', audioUrl: '' },
          { id: 'g-wh-2', text: '公園', jyutping: 'gung1 jyun2', foilWord: '冬園', targetIndices: [0], emoji: '🌳', sentence: '週末爸爸帶我去社區公園玩滑梯。', imageUrl: '', audioUrl: '' },
          { id: 'g-wh-3', text: '街市', jyutping: 'gaai1 si5', foilWord: '帶市', targetIndices: [0], emoji: '🥬', sentence: '媽媽朝早去街市買新鮮蔬菜。', imageUrl: '', audioUrl: '' },
          { id: 'g-wh-4', text: '腳印', jyutping: 'goek3 jan3', foilWord: '桌印', targetIndices: [0], emoji: '👣', sentence: '沙灘上面留低咗一串小腳印。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'word-tail',
        shortLabel: 'L4 詞尾',
        label: 'L4 雙字詞（詞尾）',
        requiresAwareness: true,
        items: [
          { id: 'g-wt-1', text: '蛋糕', jyutping: 'daan6 gou1', foilWord: '蛋刀', targetIndices: [1], emoji: '🎂', sentence: '生日嗰日我切咗一個香甜芒果蛋糕。', imageUrl: '', audioUrl: '' },
          { id: 'g-wt-2', text: '小狗', jyutping: 'siu2 gau2', foilWord: '小斗', targetIndices: [1], emoji: '🐶', sentence: '放學之後我去樓下草地放小狗。', imageUrl: '', audioUrl: '' },
          { id: 'g-wt-3', text: '眼鏡', jyutping: 'ngaan5 geng2', foilWord: '眼訂', targetIndices: [1], emoji: '👓', sentence: '馮Sir戴住一副圓圓嘅魔法眼鏡。', imageUrl: '', audioUrl: '' },
          { id: 'g-wt-4', text: '手工', jyutping: 'sau2 gung1', foilWord: '手冬', targetIndices: [1], emoji: '✂️', sentence: '視藝堂我整咗一個動物紙手工。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'sentence',
        shortLabel: 'L5 句子',
        label: 'L5 句子',
        requiresAwareness: true,
        items: [
          { id: 'g-st-1', text: '小明去公園玩小狗。', jyutping: 'siu2 ming4 heoi3 gung1 jyun2 waan2 siu2 gau2', targetIndices: [3, 7], emoji: '🌳', imageUrl: '', audioUrl: '' },
          { id: 'g-st-2', text: '哥哥買咗件香甜蛋糕。', jyutping: 'go1 go1 maai5 zo2 gin6 hoeng1 tim4 daan6 gou1', targetIndices: [0, 1, 8], emoji: '🎂', imageUrl: '', audioUrl: '' },
          { id: 'g-st-3', text: '媽媽喺街市買咗新鮮雞蛋。', jyutping: 'maa1 maa1 hai2 gaai1 si5 maai5 zo2 san1 sin1 gai1 daan2', targetIndices: [3, 9], emoji: '🥚', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'passage',
        shortLabel: 'L6 篇章',
        label: 'L6 篇章',
        requiresAwareness: true,
        items: [
          {
            id: 'g-ps-1',
            text: '星期日朝早，爸爸帶我去公園睇小狗。行到街市門口，哥哥戴住眼鏡買蛋糕，我哋一齊開心分享！',
            jyutping: '主題：公園遇見哥哥買蛋糕',
            targetIndices: [11, 15, 19, 24, 25, 29, 32],
            emoji: '📖',
            imageUrl: '',
            audioUrl: ''
          }
        ]
      }
    ]
  },

  {
    id: 'z-initial',
    code: '/z-/',
    name: '吱吱音',
    badge: '齒齦塞擦音',
    accent: 'sun',
    tip: '上下牙齒輕輕合埋笑一笑，舌尖收喺牙齒後面唔好伸出嚟，輕輕「吱」一聲送氣讀出嚟！',
    levels: [
      {
        key: 'cv',
        shortLabel: 'L1 單音',
        label: 'L1 單音 (CV)',
        requiresAwareness: false,
        items: [
          { id: 'z-cv-1', text: '遮', jyutping: 'ze1', emoji: '☂️', speechText: '遮', imageUrl: '', audioUrl: '' },
          { id: 'z-cv-2', text: '朱', jyutping: 'zyu1', emoji: '🐷', speechText: '朱', imageUrl: '', audioUrl: '' },
          { id: 'z-cv-3', text: '租', jyutping: 'zou1', emoji: '🏠', speechText: '租', imageUrl: '', audioUrl: '' },
          { id: 'z-cv-4', text: '知', jyutping: 'zi1', emoji: '💡', speechText: '知', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'char',
        shortLabel: 'L2 單字',
        label: 'L2 單字',
        requiresAwareness: false,
        items: [
          { id: 'z-ch-1', text: '豬', jyutping: 'zyu1', foilWord: '書', emoji: '🐷', sentence: '故事書入面有隻粉紅色開心小豬。', imageUrl: '', audioUrl: '' },
          { id: 'z-ch-2', text: '鐘', jyutping: 'zung1', foilWord: '鬆', emoji: '⏰', sentence: '課室前面掛住一個準時行緊嘅鐘。', imageUrl: '', audioUrl: '' },
          { id: 'z-ch-3', text: '汁', jyutping: 'zap1', foilWord: '濕', emoji: '🧃', sentence: '夏天飲一杯鮮榨橙汁好解渴。', imageUrl: '', audioUrl: '' },
          { id: 'z-ch-4', text: '左', jyutping: 'zo2', foilWord: '鎖', emoji: '⬅️', sentence: '過馬路前要先望右再望左。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'word-head',
        shortLabel: 'L3 詞首',
        label: 'L3 雙字詞（詞首）',
        requiresAwareness: true,
        items: [
          { id: 'z-wh-1', text: '紙巾', jyutping: 'zi2 gan1', foilWord: '詩巾', targetIndices: [0], emoji: '🧻', sentence: '食完茶餐廳蛋撻記得用紙巾抹嘴。', imageUrl: '', audioUrl: '' },
          { id: 'z-wh-2', text: '早餐', jyutping: 'zou2 caan1', foilWord: '掃餐', targetIndices: [0], emoji: '🥐', sentence: '每日返學前我都會食營養早餐。', imageUrl: '', audioUrl: '' },
          { id: 'z-wh-3', text: '左手', jyutping: 'zo2 sau2', foilWord: '鎖手', targetIndices: [0], emoji: '✋', sentence: '我用左手扶實畫紙慢慢填顏色。', imageUrl: '', audioUrl: '' },
          { id: 'z-wh-4', text: '足球', jyutping: 'zuk1 kau4', foilWord: '宿球', targetIndices: [0], emoji: '⚽', sentence: '小息我同同學喺操場踢足球。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'word-tail',
        shortLabel: 'L4 詞尾',
        label: 'L4 雙字詞（詞尾）',
        requiresAwareness: true,
        items: [
          { id: 'z-wt-1', text: '小豬', jyutping: 'siu2 zyu1', foilWord: '小書', targetIndices: [1], emoji: '🐷', sentence: '農場裏有三隻胖嘟嘟嘅粉紅小豬。', imageUrl: '', audioUrl: '' },
          { id: 'z-wt-2', text: '香蕉', jyutping: 'hoeng1 ziu1', foilWord: '香燒', targetIndices: [1], emoji: '🍌', sentence: '小馬騮最鍾意食黃澄澄嘅香蕉。', imageUrl: '', audioUrl: '' },
          { id: 'z-wt-3', text: '時鐘', jyutping: 'si4 zung1', foilWord: '時鬆', targetIndices: [1], emoji: '⏰', sentence: '牆上面嘅時鐘滴答滴答咁響。', imageUrl: '', audioUrl: '' },
          { id: 'z-wt-4', text: '果汁', jyutping: 'gwo2 zap1', foilWord: '果濕', targetIndices: [1], emoji: '🧃', sentence: '凍冰冰嘅鮮橙果汁真係好好飲。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'sentence',
        shortLabel: 'L5 句子',
        label: 'L5 句子',
        requiresAwareness: true,
        items: [
          { id: 'z-st-1', text: '爸爸去買香蕉同果汁。', jyutping: 'baa1 baa1 heoi3 maai5 hoeng1 ziu1 tung4 gwo2 zap1', targetIndices: [5, 8], emoji: '🍌', imageUrl: '', audioUrl: '' },
          { id: 'z-st-2', text: '檯面擺有紙巾同時鐘。', jyutping: 'toi2 min2 baai2 jau5 zi2 gan1 tung4 si4 zung1', targetIndices: [4, 8], emoji: '⏰', imageUrl: '', audioUrl: '' },
          { id: 'z-st-3', text: '弟弟用左手踢足球，睇見粉紅小豬。', jyutping: 'dai4 dai2 jung6 zo2 sau2 tek3 zuk1 kau4', targetIndices: [3, 6, 14], emoji: '⚽', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'passage',
        shortLabel: 'L6 篇章',
        label: 'L6 篇章',
        requiresAwareness: true,
        items: [
          {
            id: 'z-ps-1',
            text: '每天清早，我帶紙巾出門去踢足球。中途口渴，飲杯橙汁同食香蕉，望到牆邊時鐘先發現已經好夜！',
            jyutping: '主題：球場小息嘆果汁',
            targetIndices: [3, 7, 13, 16, 24, 28, 35],
            emoji: '📖',
            imageUrl: '',
            audioUrl: ''
          }
        ]
      }
    ]
  },

  {
    id: 'd-initial',
    code: '/d-/',
    name: '打打音',
    badge: '舌尖前音',
    accent: 'sky',
    tip: '舌尖輕輕拍一拍上門牙後面嘅牙肉，好似打小鼓「打、打、打」咁清脆有力！',
    levels: [
      {
        key: 'cv',
        shortLabel: 'L1 單音',
        label: 'L1 單音 (CV)',
        requiresAwareness: false,
        items: [
          { id: 'd-cv-1', text: '打', jyutping: 'daa2', emoji: '🥁', speechText: '打', imageUrl: '', audioUrl: '' },
          { id: 'd-cv-2', text: '多', jyutping: 'do1', emoji: '✨', speechText: '多', imageUrl: '', audioUrl: '' },
          { id: 'd-cv-3', text: '都', jyutping: 'dou1', emoji: '🏙️', speechText: '都', imageUrl: '', audioUrl: '' },
          { id: 'd-cv-4', text: '地', jyutping: 'dei6', emoji: '🌍', speechText: '地', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'char',
        shortLabel: 'L2 單字',
        label: 'L2 單字',
        requiresAwareness: false,
        items: [
          { id: 'd-ch-1', text: '豆', jyutping: 'dau6', foilWord: '狗', emoji: '🫘', sentence: '碗甜豆花香滑又暖笠笠。', imageUrl: '', audioUrl: '' },
          { id: 'd-ch-2', text: '刀', jyutping: 'dou1', foilWord: '高', emoji: '🔪', sentence: '廚師用菜刀安全切好蘋果粒。', imageUrl: '', audioUrl: '' },
          { id: 'd-ch-3', text: '燈', jyutping: 'dang1', foilWord: '更', emoji: '💡', sentence: '夜晚書檯上開住一盞暖黃小燈。', imageUrl: '', audioUrl: '' },
          { id: 'd-ch-4', text: '碟', jyutping: 'dip6', foilWord: '葉', emoji: '🍽️', sentence: '餐檯上放好一隻潔白瓷碟。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'word-head',
        shortLabel: 'L3 詞首',
        label: 'L3 雙字詞（詞首）',
        requiresAwareness: true,
        items: [
          { id: 'd-wh-1', text: '蛋撻', jyutping: 'daan6 taat1', foilWord: '站撻', targetIndices: [0], emoji: '🥧', sentence: '旺角餅店新鮮出爐嘅蛋撻好香脆。', imageUrl: '', audioUrl: '' },
          { id: 'd-wh-2', text: '單車', jyutping: 'daan1 ce1', foilWord: '山車', targetIndices: [0], emoji: '🚲', sentence: '星期日爸爸陪我去海濱公園踩單車。', imageUrl: '', audioUrl: '' },
          { id: 'd-wh-3', text: '電腦', jyutping: 'din6 nou5', foilWord: '見腦', targetIndices: [0], emoji: '💻', sentence: '我用平板電腦跟馮Sir練習發音。', imageUrl: '', audioUrl: '' },
          { id: 'd-wh-4', text: '豆漿', jyutping: 'dau6 zoeng1', foilWord: '狗漿', targetIndices: [0], emoji: '🥛', sentence: '早餐飲一杯暖笠笠嘅甜豆漿。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'word-tail',
        shortLabel: 'L4 詞尾',
        label: 'L4 雙字詞（詞尾）',
        requiresAwareness: true,
        items: [
          { id: 'd-wt-1', text: '蝴蝶', jyutping: 'wu4 dip6', foilWord: '胡葉', targetIndices: [1], emoji: '🦋', sentence: '山頂花園有隻七彩繽紛嘅小蝴蝶。', imageUrl: '', audioUrl: '' },
          { id: 'd-wt-2', text: '雨點', jyutping: 'jyu5 dim2', foilWord: '雨閃', targetIndices: [1], emoji: '💧', sentence: '小雨點輕輕滴落翠綠樹葉上。', imageUrl: '', audioUrl: '' },
          { id: 'd-wt-3', text: '花朵', jyutping: 'faa1 do2', foilWord: '花果', targetIndices: [1], emoji: '🌸', sentence: '春日公園開滿鮮豔香甜嘅花朵。', imageUrl: '', audioUrl: '' },
          { id: 'd-wt-4', text: '書袋', jyutping: 'syu1 doi2', foilWord: '書海', targetIndices: [1], emoji: '🎒', sentence: '每晚我會自己執好返學小書袋。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'sentence',
        shortLabel: 'L5 句子',
        label: 'L5 句子',
        requiresAwareness: true,
        items: [
          { id: 'd-st-1', text: '早晨我食蛋撻同飲豆漿。', jyutping: 'zou2 san4 ngo5 sik6 daan6 taat1 tung4 jam2 dau6 zoeng1', targetIndices: [4, 8], emoji: '🥧', imageUrl: '', audioUrl: '' },
          { id: 'd-st-2', text: '公園花朵上面停有蝴蝶。', jyutping: 'gung1 jyun2 faa1 do2 soeng6 min6 ting4 jau5 wu4 dip6', targetIndices: [3, 9], emoji: '🦋', imageUrl: '', audioUrl: '' },
          { id: 'd-st-3', text: '哥哥踩單車去學用電腦。', jyutping: 'go1 go1 caai2 daan1 ce1 heoi3 hok6 jung6 din6 nou5', targetIndices: [3, 8], emoji: '🚲', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'passage',
        shortLabel: 'L6 篇章',
        label: 'L6 篇章',
        requiresAwareness: true,
        items: [
          {
            id: 'd-ps-1',
            text: '星期天早上，哥哥背起書袋踩單車出公園。天空飄落小雨點，花朵旁邊有美麗蝴蝶。行返屋企，媽媽預備蛋撻同熱豆漿，哥哥開心打開電腦畫畫！',
            jyutping: '主題：公園踩單車賞蝴蝶',
            targetIndices: [11, 13, 25, 28, 35, 46, 50, 57, 59],
            emoji: '📖',
            imageUrl: '',
            audioUrl: ''
          }
        ]
      }
    ]
  },

  {
    id: 'n-final',
    code: '/-n/',
    name: '鼻哥音',
    badge: '鼻音韻尾',
    accent: 'sun',
    tip: '讀完個字收尾嗰陣，舌尖記得輕輕頂住上牙肉，摸吓鼻哥仔會有輕微震動先至啱！',
    levels: [
      {
        key: 'cv',
        shortLabel: 'L1 單音',
        label: 'L1 單音 (韻尾)',
        requiresAwareness: false,
        items: [
          { id: 'n-cv-1', text: '安', jyutping: 'on1', emoji: '😌', speechText: '安', imageUrl: '', audioUrl: '' },
          { id: 'n-cv-2', text: '煙', jyutping: 'jin1', emoji: '💨', speechText: '煙', imageUrl: '', audioUrl: '' },
          { id: 'n-cv-3', text: '溫', jyutping: 'wan1', emoji: '☀️', speechText: '溫', imageUrl: '', audioUrl: '' },
          { id: 'n-cv-4', text: '山', jyutping: 'saan1', emoji: '⛰️', speechText: '山', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'char',
        shortLabel: 'L2 單字',
        label: 'L2 單字',
        requiresAwareness: false,
        items: [
          { id: 'n-ch-1', text: '碗', jyutping: 'wun2', foilWord: '活', emoji: '🥣', sentence: '食晚飯前我幫手擺好筷子同飯碗。', imageUrl: '', audioUrl: '' },
          { id: 'n-ch-2', text: '山', jyutping: 'saan1', foilWord: '沙', emoji: '⛰️', sentence: '秋季我同家人一齊行太平山。', imageUrl: '', audioUrl: '' },
          { id: 'n-ch-3', text: '眼', jyutping: 'ngaan5', foilWord: '鴨', emoji: '👀', sentence: '睇圖書要坐定定保護好隻眼。', imageUrl: '', audioUrl: '' },
          { id: 'n-ch-4', text: '麵', jyutping: 'min6', foilWord: '滅', emoji: '🍜', sentence: '茶餐廳嘅餐蛋麵非常惹味。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'word-head',
        shortLabel: 'L3 詞首',
        label: 'L3 雙字詞（詞首）',
        requiresAwareness: true,
        items: [
          { id: 'n-wh-1', text: '麵包', jyutping: 'min6 baau1', foilWord: '滅包', targetIndices: [0], emoji: '🍞', sentence: '放學肚餓食一個香噴噴菠蘿麵包。', imageUrl: '', audioUrl: '' },
          { id: 'n-wh-2', text: '電話', jyutping: 'din6 waa2', foilWord: '碟話', targetIndices: [0], emoji: '📱', sentence: '媽媽打電話同馮Sir分享我嘅進步。', imageUrl: '', audioUrl: '' },
          { id: 'n-wh-3', text: '眼睛', jyutping: 'ngaan5 zing1', foilWord: '鴨睛', targetIndices: [0], emoji: '👀', sentence: '睇圖書嗰陣要保持光線充足保護眼睛。', imageUrl: '', audioUrl: '' },
          { id: 'n-wh-4', text: '鉛筆', jyutping: 'jyun4 bat1', foilWord: '乙筆', targetIndices: [0], emoji: '✏️', sentence: '我用刨好嘅鉛筆工整地寫字。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'word-tail',
        shortLabel: 'L4 詞尾',
        label: 'L4 雙字詞（詞尾）',
        requiresAwareness: true,
        items: [
          { id: 'n-wt-1', text: '渡輪', jyutping: 'dou6 leon4', foilWord: '渡律', targetIndices: [1], emoji: '⛴️', sentence: '我哋喺碼頭搭天星渡輪過海睇風景。', imageUrl: '', audioUrl: '' },
          { id: 'n-wt-2', text: '公園', jyutping: 'gung1 jyun4', foilWord: '公余', targetIndices: [1], emoji: '🌳', sentence: '下晝我去翠綠嘅公園散步。', imageUrl: '', audioUrl: '' },
          { id: 'n-wt-3', text: '火山', jyutping: 'fo2 saan1', foilWord: '火沙', targetIndices: [1], emoji: '🌋', sentence: '科學書介紹咗世界唔同嘅火山。', imageUrl: '', audioUrl: '' },
          { id: 'n-wt-4', text: '書本', jyutping: 'syu1 bun2', foilWord: '書不', targetIndices: [1], emoji: '📖', sentence: '圖書館借返嚟嘅書本要愛惜保護。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'sentence',
        shortLabel: 'L5 句子',
        label: 'L5 句子',
        requiresAwareness: true,
        items: [
          { id: 'n-st-1', text: '我坐渡輪去公園畫畫。', jyutping: 'ngo5 co5 dou6 leon4 heoi3 gung1 jyun4 waa2 waa2', targetIndices: [3, 6], emoji: '⛴️', imageUrl: '', audioUrl: '' },
          { id: 'n-st-2', text: '弟弟用手擦眼睛同買麵包。', jyutping: 'dai4 dai2 jung6 sau2 caat3 ngaan5 zing1 tung4 maai5 min6 baau1', targetIndices: [5, 9], emoji: '🍞', imageUrl: '', audioUrl: '' },
          { id: 'n-st-3', text: '桌上擺有鉛筆、書本同電話。', jyutping: 'coek3 soeng6 baai2 jau5 jyun4 bat1 syu1 bun2 tung4 din6 waa2', targetIndices: [4, 8, 10], emoji: '✏️', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'passage',
        shortLabel: 'L6 篇章',
        label: 'L6 篇章',
        requiresAwareness: true,
        items: [
          {
            id: 'n-ps-1',
            text: '早上我用鉛筆做功課，又讀故事書本。放學阿姨打電話叫我食麵包，再去碼頭坐渡輪過公園望青山。我張開雙眼睛望清楚，好幸福！',
            jyutping: '主題：坐渡輪去公園望青山',
            targetIndices: [4, 15, 22, 27, 36, 39, 42, 48],
            emoji: '📖',
            imageUrl: '',
            audioUrl: ''
          }
        ]
      }
    ]
  },

  {
    id: 'k-initial',
    code: '/k-/',
    name: '卡卡音',
    badge: '送氣舌根音',
    accent: 'sky',
    tip: '同「家家音 /g-/」同一位置，但舌頭後面鬆開嗰陣要用力吹出一大啖氣，「卡！」咁送氣出來，可以用紙巾放嘴邊試吹郁！',
    levels: [
      {
        key: 'cv',
        shortLabel: 'L1 單音',
        label: 'L1 單音 (CV)',
        requiresAwareness: false,
        items: [
          { id: 'k-cv-1', text: '卡', jyutping: 'kaa1', emoji: '🪪', speechText: '卡', imageUrl: '', audioUrl: '' },
          { id: 'k-cv-2', text: '其', jyutping: 'kei4', emoji: '🏁', speechText: '其', imageUrl: '', audioUrl: '' },
          { id: 'k-cv-3', text: '球', jyutping: 'kau4', emoji: '⚽', speechText: '球', imageUrl: '', audioUrl: '' },
          { id: 'k-cv-4', text: '橋', jyutping: 'kiu4', emoji: '🌉', speechText: '橋', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'char',
        shortLabel: 'L2 單字',
        label: 'L2 單字',
        requiresAwareness: false,
        items: [
          { id: 'k-ch-1', text: '卡', jyutping: 'kaa1', foilWord: '家', emoji: '🪪', sentence: '生日嗰陣朋友寫咗一張心意卡送畀我。', imageUrl: '', audioUrl: '' },
          { id: 'k-ch-2', text: '球', jyutping: 'kau4', foilWord: '救', emoji: '⚽', sentence: '體育堂同學一齊傳波拍籃球。', imageUrl: '', audioUrl: '' },
          { id: 'k-ch-3', text: '琴', jyutping: 'kam4', foilWord: '金', emoji: '🎹', sentence: '姐姐每日下晝都會練習彈琴。', imageUrl: '', audioUrl: '' },
          { id: 'k-ch-4', text: '橋', jyutping: 'kiu4', foilWord: '嬌', emoji: '🌉', sentence: '紅色的士安全駛過長長嘅大橋。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'word-head',
        shortLabel: 'L3 詞首',
        label: 'L3 雙字詞（詞首）',
        requiresAwareness: true,
        items: [
          { id: 'k-wh-1', text: '卡片', jyutping: 'kaa1 pin3', foilWord: '家片', targetIndices: [0], emoji: '🪪', sentence: '媽媽將精美嘅生日卡片放喺檯面。', imageUrl: '', audioUrl: '' },
          { id: 'k-wh-2', text: '企鵝', jyutping: 'kei5 ngo4', foilWord: '記鵝', targetIndices: [0], emoji: '🐧', sentence: '海洋館入面有幾隻搖搖擺擺嘅企鵝。', imageUrl: '', audioUrl: '' },
          { id: 'k-wh-3', text: '球拍', jyutping: 'kau4 paak3', foilWord: '救拍', targetIndices: [0], emoji: '🏓', sentence: '我拎起輕巧嘅羽毛球拍去運動。', imageUrl: '', audioUrl: '' },
          { id: 'k-wh-4', text: '橋底', jyutping: 'kiu4 dai2', foilWord: '嬌底', targetIndices: [0], emoji: '🌉', sentence: '小狗跟住爸爸安全行過行人橋底。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'word-tail',
        shortLabel: 'L4 詞尾',
        label: 'L4 雙字詞（詞尾）',
        requiresAwareness: true,
        items: [
          { id: 'k-wt-1', text: '鋼琴', jyutping: 'gong3 kam4', foilWord: '鋼禁', targetIndices: [1], emoji: '🎹', sentence: '音樂室放住一部黑亮亮嘅大鋼琴。', imageUrl: '', audioUrl: '' },
          { id: 'k-wt-2', text: '足球', jyutping: 'zuk1 kau4', foilWord: '足救', targetIndices: [1], emoji: '⚽', sentence: '操場上有班小朋友開心踢緊足球。', imageUrl: '', audioUrl: '' },
          { id: 'k-wt-3', text: '國旗', jyutping: 'gwok3 kei4', foilWord: '國記', targetIndices: [1], emoji: '🚩', sentence: '學校升旗禮見到鮮豔嘅國旗飄揚。', imageUrl: '', audioUrl: '' },
          { id: 'k-wt-4', text: '天橋', jyutping: 'tin1 kiu4', foilWord: '天嬌', targetIndices: [1], emoji: '🌉', sentence: '返學過馬路我哋會使用安全天橋。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'sentence',
        shortLabel: 'L5 句子',
        label: 'L5 句子',
        requiresAwareness: true,
        items: [
          { id: 'k-st-1', text: '哥哥行過天橋去踢足球。', jyutping: 'go1 go1 haang4 gwo3 tin1 kiu4 heoi3 tek3 zuk1 kau4', targetIndices: [5, 9], emoji: '🌉', imageUrl: '', audioUrl: '' },
          { id: 'k-st-2', text: '學校禮堂掛有國旗同鋼琴。', jyutping: 'hok6 haau6 lai5 tong4 gwaa3 jau5 gwok3 kei4 tung4 gong3 kam4', targetIndices: [7, 10], emoji: '🎹', imageUrl: '', audioUrl: '' },
          { id: 'k-st-3', text: '叔叔送我一張企鵝卡片。', jyutping: 'suk1 suk1 sung3 ngo5 jat1 zoeng1 kei5 ngo4 kaa1 pin3', targetIndices: [6, 8], emoji: '🐧', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'passage',
        shortLabel: 'L6 篇章',
        label: 'L6 篇章',
        requiresAwareness: true,
        items: [
          {
            id: 'k-ps-1',
            text: '禮拜五下晝，我行過天橋去操場。門口升起國旗，音樂室裏面傳來優美鋼琴聲。姐姐送我一張企鵝卡片，跟住我拎出球拍去遊樂場，玩得非常盡興！',
            jyutping: '主題：禮堂鋼琴與操場球拍',
            targetIndices: [10, 20, 32, 41, 43, 51],
            emoji: '📖',
            imageUrl: '',
            audioUrl: ''
          }
        ]
      }
    ]
  },

  {
    id: 's-initial',
    code: '/s-/',
    name: '蛇仔音',
    badge: '齒齦擦音',
    accent: 'sun',
    tip: '上下門牙輕輕靠近，舌尖唔好頂住牙齒或伸出嚟，由牙縫中間慢慢「絲——」咁吹一條長氣！',
    levels: [
      {
        key: 'cv',
        shortLabel: 'L1 單音',
        label: 'L1 單音 (CV)',
        requiresAwareness: false,
        items: [
          { id: 's-cv-1', text: '沙', jyutping: 'saa1', emoji: '🏖️', speechText: '沙', imageUrl: '', audioUrl: '' },
          { id: 's-cv-2', text: '書', jyutping: 'syu1', emoji: '📚', speechText: '書', imageUrl: '', audioUrl: '' },
          { id: 's-cv-3', text: '心', jyutping: 'sam1', emoji: '💖', speechText: '心', imageUrl: '', audioUrl: '' },
          { id: 's-cv-4', text: '笑', jyutping: 'siu3', emoji: '😄', speechText: '笑', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'char',
        shortLabel: 'L2 單字',
        label: 'L2 單字',
        requiresAwareness: false,
        items: [
          { id: 's-ch-1', text: '書', jyutping: 'syu1', foilWord: '豬', emoji: '📚', sentence: '圖書館書架擺滿有趣繪本圖書。', imageUrl: '', audioUrl: '' },
          { id: 's-ch-2', text: '沙', jyutping: 'saa1', foilWord: '渣', emoji: '🏖️', sentence: '赤腳踩喺金色沙灘軟綿綿。', imageUrl: '', audioUrl: '' },
          { id: 's-ch-3', text: '笑', jyutping: 'siu3', foilWord: '照', emoji: '😄', sentence: '大家聽到笑話一齊哈哈笑。', imageUrl: '', audioUrl: '' },
          { id: 's-ch-4', text: '雪', jyutping: 'syut3', foilWord: '絕', emoji: '❄️', sentence: '冬日故事書畫滿潔白飄雪。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'word-head',
        shortLabel: 'L3 詞首',
        label: 'L3 雙字詞（詞首）',
        requiresAwareness: true,
        items: [
          { id: 's-wh-1', text: '西瓜', jyutping: 'sai1 gwaa1', foilWord: '低瓜', targetIndices: [0], emoji: '🍉', sentence: '切開冰凍大西瓜又紅又多汁！', imageUrl: '', audioUrl: '' },
          { id: 's-wh-2', text: '書包', jyutping: 'syu1 baau1', foilWord: '豬包', targetIndices: [0], emoji: '🎒', sentence: '每天朝早我背住藍色書包返學。', imageUrl: '', audioUrl: '' },
          { id: 's-wh-3', text: '雪糕', jyutping: 'syut3 gou1', foilWord: '絕糕', targetIndices: [0], emoji: '🍦', sentence: '夏天食一杯雲呢拿雪糕好涼爽。', imageUrl: '', audioUrl: '' },
          { id: 's-wh-4', text: '手錶', jyutping: 'sau2 biu1', foilWord: '走錶', targetIndices: [0], emoji: '⌚', sentence: '我睇吓手錶學識守時唔遲到。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'word-tail',
        shortLabel: 'L4 詞尾',
        label: 'L4 雙字詞（詞尾）',
        requiresAwareness: true,
        items: [
          { id: 's-wt-1', text: '巴士', jyutping: 'baa1 si2', foilWord: '巴子', targetIndices: [1], emoji: '🚌', sentence: '我喺車站有秩序排隊等雙層巴士。', imageUrl: '', audioUrl: '' },
          { id: 's-wt-2', text: '老師', jyutping: 'lou5 si1', foilWord: '老之', targetIndices: [1], emoji: '👩‍🏫', sentence: '返學見到校長同老師要講早晨。', imageUrl: '', audioUrl: '' },
          { id: 's-wt-3', text: '故事', jyutping: 'gu3 si6', foilWord: '故字', targetIndices: [1], emoji: '📖', sentence: '睡前爸爸讀咗一個好聽嘅魔法故事。', imageUrl: '', audioUrl: '' },
          { id: 's-wt-4', text: '雨傘', jyutping: 'jyu5 saan3', foilWord: '雨讚', targetIndices: [1], emoji: '☂️', sentence: '天文台掛黃雨我就帶備黃色雨傘。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'sentence',
        shortLabel: 'L5 句子',
        label: 'L5 句子',
        requiresAwareness: true,
        items: [
          { id: 's-st-1', text: '我帶書包去搵陳老師。', jyutping: 'ngo5 daai3 syu1 baau1 heoi3 wan2 can4 lou5 si1', targetIndices: [2, 8], emoji: '🎒', imageUrl: '', audioUrl: '' },
          { id: 's-st-2', text: '落雨要撐雨傘坐巴士。', jyutping: 'lok6 jyu5 jiu3 caang1 jyu5 saan3 co5 baa1 si2', targetIndices: [5, 8], emoji: '🚌', imageUrl: '', audioUrl: '' },
          { id: 's-st-3', text: '爸爸切開西瓜同買雪糕。', jyutping: 'baa1 baa1 cit3 hoi1 sai1 gwaa1 tung4 maai5 syut3 gou1', targetIndices: [4, 8], emoji: '🍉', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'passage',
        shortLabel: 'L6 篇章',
        label: 'L6 篇章',
        requiresAwareness: true,
        items: [
          {
            id: 's-ps-1',
            text: '禮拜六朝早，我背起書包跟媽媽坐巴士出碼頭。太陽好溫暖，我哋放低雨傘，吹住海風嘆西瓜同雪糕。返屋企後再聽老師講故事，特別滿足！',
            jyutping: '主題：坐巴士吹海風嘆西瓜',
            targetIndices: [9, 16, 32, 39, 42, 52, 55],
            emoji: '📖',
            imageUrl: '',
            audioUrl: ''
          }
        ]
      }
    ]
  },

  {
    id: 'c-initial',
    code: '/c-/',
    name: '叉叉音',
    badge: '送氣塞擦音',
    accent: 'sky',
    tip: '同「吱吱音 /z-/」一樣舌尖放好喺牙肉後面，但要用力噴出一啖清晰氣流，「叉、切、吹！」紙巾放嘴前會被吹郁！',
    levels: [
      {
        key: 'cv',
        shortLabel: 'L1 單音',
        label: 'L1 單音 (CV)',
        requiresAwareness: false,
        items: [
          { id: 'c-cv-1', text: '叉', jyutping: 'caa1', emoji: '🍴', speechText: '叉', imageUrl: '', audioUrl: '' },
          { id: 'c-cv-2', text: '車', jyutping: 'ce1', emoji: '🚗', speechText: '車', imageUrl: '', audioUrl: '' },
          { id: 'c-cv-3', text: '草', jyutping: 'cou2', emoji: '🌿', speechText: '草', imageUrl: '', audioUrl: '' },
          { id: 'c-cv-4', text: '吹', jyutping: 'ceoi1', emoji: '🌬️', speechText: '吹', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'char',
        shortLabel: 'L2 單字',
        label: 'L2 單字',
        requiresAwareness: false,
        items: [
          { id: 'c-ch-1', text: '車', jyutping: 'ce1', foilWord: '遮', emoji: '🚗', sentence: '爸爸揸住部藍色私家車去郊遊。', imageUrl: '', audioUrl: '' },
          { id: 'c-ch-2', text: '叉', jyutping: 'caa1', foilWord: '渣', emoji: '🍴', sentence: '食意粉嗰陣我用小叉子捲起麵條。', imageUrl: '', audioUrl: '' },
          { id: 'c-ch-3', text: '草', jyutping: 'cou2', foilWord: '早', emoji: '🌿', sentence: '維園草地一片翠綠好適合野餐。', imageUrl: '', audioUrl: '' },
          { id: 'c-ch-4', text: '菜', jyutping: 'coi3', foilWord: '再', emoji: '🥬', sentence: '均衡飲食要多吃翠綠健康蔬菜。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'word-head',
        shortLabel: 'L3 詞首',
        label: 'L3 雙字詞（詞首）',
        requiresAwareness: true,
        items: [
          { id: 'c-wh-1', text: '彩虹', jyutping: 'coi2 hung4', foilWord: '在紅', targetIndices: [0], emoji: '🌈', sentence: '落完微雨之後維港上空出現七色彩虹！', imageUrl: '', audioUrl: '' },
          { id: 'c-wh-2', text: '菜心', jyutping: 'coi3 sam1', foilWord: '再心', targetIndices: [0], emoji: '🥬', sentence: '晚飯餐桌有一碟清甜爽脆嘅菜心。', imageUrl: '', audioUrl: '' },
          { id: 'c-wh-3', text: '超人', jyutping: 'ciu1 jan4', foilWord: '照人', targetIndices: [0], emoji: '🦸', sentence: '細佬好鍾意玩正義超人公仔。', imageUrl: '', audioUrl: '' },
          { id: 'c-wh-4', text: '窗台', jyutping: 'coeng1 toi4', foilWord: '張台', targetIndices: [0], emoji: '🪟', sentence: '朝早打開窗台即刻感受到微風。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'word-tail',
        shortLabel: 'L4 詞尾',
        label: 'L4 雙字詞（詞尾）',
        requiresAwareness: true,
        items: [
          { id: 'c-wt-1', text: '火車', jyutping: 'fo2 ce1', foilWord: '火遮', targetIndices: [1], emoji: '🚂', sentence: '東鐵火車載住乘客由沙田去金鐘。', imageUrl: '', audioUrl: '' },
          { id: 'c-wt-2', text: '早餐', jyutping: 'zou2 caan1', foilWord: '早讚', targetIndices: [1], emoji: '🥐', sentence: '食完香脆多士早餐我就精神百倍。', imageUrl: '', audioUrl: '' },
          { id: 'c-wt-3', text: '泳池', jyutping: 'wing6 ci4', foilWord: '泳字', targetIndices: [1], emoji: '🏊', sentence: '夏天我跟游泳教練喺泳池學自由式。', imageUrl: '', audioUrl: '' },
          { id: 'c-wt-4', text: '牙刷', jyutping: 'ngaa4 caat3', foilWord: '牙扎', targetIndices: [1], emoji: '🪥', sentence: '每日早晚記得用軟毛牙刷刷牙。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'sentence',
        shortLabel: 'L5 句子',
        label: 'L5 句子',
        requiresAwareness: true,
        items: [
          { id: 'c-st-1', text: '我搭火車去買菜心。', jyutping: 'ngo5 daap3 fo2 ce1 heoi3 maai5 coi3 sam1', targetIndices: [3, 6], emoji: '🚂', imageUrl: '', audioUrl: '' },
          { id: 'c-st-2', text: '弟弟食完早餐去用牙刷。', jyutping: 'dai4 dai2 sik6 jyun4 zou2 caan1 heoi3 jung6 ngaa4 caat3', targetIndices: [5, 9], emoji: '🪥', imageUrl: '', audioUrl: '' },
          { id: 'c-st-3', text: '喺泳池上面望到美麗彩虹。', jyutping: 'hai2 wing6 ci4 soeng6 min6 mong6 dou3 mei5 lai6 coi2 hung4', targetIndices: [2, 9], emoji: '🌈', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'passage',
        shortLabel: 'L6 篇章',
        label: 'L6 篇章',
        requiresAwareness: true,
        items: [
          {
            id: 'c-ps-1',
            text: '禮拜六我食完早餐就用牙刷漱口。跟住爸爸帶我搭火車去泳池，喺窗台望見彩虹。晚上食新鮮菜心，仲玩超人模型，好快樂！',
            jyutping: '主題：泳池看彩虹與火車之旅',
            targetIndices: [7, 11, 23, 26, 29, 33, 41, 46],
            emoji: '📖',
            imageUrl: '',
            audioUrl: ''
          }
        ]
      }
    ]
  },

  {
    id: 'm-final',
    code: '/-m/',
    name: '嗯嗯音',
    badge: '雙唇鼻音韻尾',
    accent: 'sun',
    tip: '讀完個字收尾嗰陣，上下嘴唇一定要輕輕合實「嗯——」唔好張開嘴，用鼻子發出溫柔鼻音！',
    levels: [
      {
        key: 'cv',
        shortLabel: 'L1 單音',
        label: 'L1 單音 (韻尾)',
        requiresAwareness: false,
        items: [
          { id: 'm-cv-1', text: '音', jyutping: 'jam1', emoji: '🎵', speechText: '音', imageUrl: '', audioUrl: '' },
          { id: 'm-cv-2', text: '心', jyutping: 'sam1', emoji: '💖', speechText: '心', imageUrl: '', audioUrl: '' },
          { id: 'm-cv-3', text: '三', jyutping: 'saam1', emoji: '3️⃣', speechText: '三', imageUrl: '', audioUrl: '' },
          { id: 'm-cv-4', text: '藍', jyutping: 'laam4', emoji: '💙', speechText: '藍', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'char',
        shortLabel: 'L2 單字',
        label: 'L2 單字',
        requiresAwareness: false,
        items: [
          { id: 'm-ch-1', text: '心', jyutping: 'sam1', foilWord: '身', emoji: '💖', sentence: '畫一張大大個心送畀最錫我嘅媽媽。', imageUrl: '', audioUrl: '' },
          { id: 'm-ch-2', text: '金', jyutping: 'gam1', foilWord: '斤', emoji: '🥇', sentence: '運動會攞獎好開心見到閃耀金獎牌。', imageUrl: '', audioUrl: '' },
          { id: 'm-ch-3', text: '藍', jyutping: 'laam4', foilWord: '難', emoji: '💙', sentence: '天空萬里無雲呈現漂亮蔚藍。', imageUrl: '', audioUrl: '' },
          { id: 'm-ch-4', text: '點', jyutping: 'dim2', foilWord: '典', emoji: '🥟', sentence: '週末一家大細去酒樓嘆茶吃美點。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'word-head',
        shortLabel: 'L3 詞首',
        label: 'L3 雙字詞（詞首）',
        requiresAwareness: true,
        items: [
          { id: 'm-wh-1', text: '金魚', jyutping: 'gam1 jyu2', foilWord: '斤魚', targetIndices: [0], emoji: '🐠', sentence: '旺角金魚街有好多圓眼小金魚游嚟游去。', imageUrl: '', audioUrl: '' },
          { id: 'm-wh-2', text: '藍天', jyutping: 'laam4 tin1', foilWord: '難天', targetIndices: [0], emoji: '🌤️', sentence: '晴朗天氣下可以望到靚靚藍天白雲。', imageUrl: '', audioUrl: '' },
          { id: 'm-wh-3', text: '音符', jyutping: 'jam1 fu4', foilWord: '印符', targetIndices: [0], emoji: '🎵', sentence: '鋼琴彈出輕快又跳躍嘅快樂音符。', imageUrl: '', audioUrl: '' },
          { id: 'm-wh-4', text: '枕頭', jyutping: 'zam2 tau4', foilWord: '診頭', targetIndices: [0], emoji: '🛏️', sentence: '我張床上擺住一個軟綿綿小枕頭。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'word-tail',
        shortLabel: 'L4 詞尾',
        label: 'L4 雙字詞（詞尾）',
        requiresAwareness: true,
        items: [
          { id: 'm-wt-1', text: '開心', jyutping: 'hoi1 sam1', foilWord: '開身', targetIndices: [1], emoji: '😊', sentence: '同寵物一齊完成任務令我覺得好開心！', imageUrl: '', audioUrl: '' },
          { id: 'm-wt-2', text: '樹林', jyutping: 'syu6 lam4', foilWord: '樹鄰', targetIndices: [1], emoji: '🌲', sentence: '郊野公園綠色樹林空氣非常清新。', imageUrl: '', audioUrl: '' },
          { id: 'm-wt-3', text: '車站', jyutping: 'ce1 zaam6', foilWord: '車讚', targetIndices: [1], emoji: '🚉', sentence: '喺港鐵車站見到馮Sir畫嘅歡迎海報。', imageUrl: '', audioUrl: '' },
          { id: 'm-wt-4', text: '茶點', jyutping: 'caa4 dim2', foilWord: '茶典', targetIndices: [1], emoji: '🥟', sentence: '小息時候同學一齊分享香甜茶點。', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'sentence',
        shortLabel: 'L5 句子',
        label: 'L5 句子',
        requiresAwareness: true,
        items: [
          { id: 'm-st-1', text: '藍天下面有綠色樹林。', jyutping: 'laam4 tin1 haa6 min6 jau5 luk6 sik1 syu6 lam4', targetIndices: [0, 8], emoji: '🌲', imageUrl: '', audioUrl: '' },
          { id: 'm-st-2', text: '我去車站買茶點，好開心。', jyutping: 'ngo5 heoi3 ce1 zaam6 maai5 caa4 dim2 hou2 hoi1 sam1', targetIndices: [3, 6, 10], emoji: '🥟', imageUrl: '', audioUrl: '' },
          { id: 'm-st-3', text: '小金魚聽見快樂音符。', jyutping: 'siu2 gam1 jyu2 teng1 gin3 faai3 lok6 jam1 fu4', targetIndices: [1, 7], emoji: '🐠', imageUrl: '', audioUrl: '' }
        ]
      },
      {
        key: 'passage',
        shortLabel: 'L6 篇章',
        label: 'L6 篇章',
        requiresAwareness: true,
        items: [
          {
            id: 'm-ps-1',
            text: '放假早上，我去車站搭車去綠色樹林。抬頭望到藍天白雲，耳邊傳來悅耳音符。行攰咗我坐低嘆茶點，仲見到可愛金魚，實在好開心！',
            jyutping: '主題：車站去樹林賞音符茶點',
            targetIndices: [8, 15, 21, 32, 43, 50, 57],
            emoji: '📖',
            imageUrl: '',
            audioUrl: ''
          }
        ]
      }
    ]
  }
];
