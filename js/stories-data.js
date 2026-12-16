/**
 * 馮Sir魔法言語小天地 v4.1 — 故事文法元素、示範故事與 10 個 4 格生活訓練故事（全書面語）
 * - 故事文法兩級制：基本（7 元素）及完整（9 元素，加入反應、計劃）
 * - 專用 4 格示範故事（茶餐廳的飛天蛋撻）＋ 10 個編號練習故事（#01–#10）
 */
window.FUNG_STORY_ELEMENTS = [
  {
    key: 'time',
    label: '時間',
    zone: 'setting',
    levels: ['basic', 'full'],
    iconKey: 'sg_el_time',
    cueWord: '在甚麼時候？',
    probingQuestion: '在甚麼時候？'
  },
  {
    key: 'place',
    label: '地點',
    zone: 'setting',
    levels: ['basic', 'full'],
    iconKey: 'sg_el_place',
    cueWord: '在甚麼地方？',
    probingQuestion: '在甚麼地方？'
  },
  {
    key: 'character',
    label: '人物',
    zone: 'setting',
    levels: ['basic', 'full'],
    iconKey: 'sg_el_character',
    cueWord: '有甚麼人？',
    probingQuestion: '有甚麼人？'
  },
  {
    key: 'cause',
    label: '起因',
    zone: 'event',
    levels: ['basic', 'full'],
    iconKey: 'sg_el_cause',
    cueWord: '突然⋯⋯',
    probingQuestion: '突然之間發生甚麼事？'
  },
  {
    key: 'reaction',
    label: '反應',
    zone: 'event',
    levels: ['full'],
    iconKey: 'sg_el_reaction',
    cueWord: '感到⋯⋯',
    probingQuestion: '主角有甚麼反應或心情？'
  },
  {
    key: 'plan',
    label: '計劃',
    zone: 'event',
    levels: ['full'],
    iconKey: 'sg_el_plan',
    cueWord: '打算⋯⋯',
    probingQuestion: '他打算做甚麼？'
  },
  {
    key: 'attempt',
    label: '經過',
    zone: 'event',
    levels: ['basic', 'full'],
    iconKey: 'sg_el_attempt',
    cueWord: '之後⋯⋯',
    probingQuestion: '之後發生甚麼事？'
  },
  {
    key: 'result',
    label: '結果',
    zone: 'event',
    levels: ['basic', 'full'],
    iconKey: 'sg_el_result',
    cueWord: '最後⋯⋯',
    probingQuestion: '最後如何？'
  },
  {
    key: 'feeling',
    label: '感受',
    zone: 'feeling',
    levels: ['basic', 'full'],
    iconKey: 'sg_el_feeling',
    cueWord: '覺得很⋯⋯',
    probingQuestion: '他覺得很⋯⋯？'
  }
];

window.FUNG_STORY_ZONES = [
  {
    key: 'setting',
    label: '背景',
    hint: '時間、地點、人物',
    tone: 'peach'
  },
  {
    key: 'event',
    label: '事件',
    hintBasic: '起因 → 經過 → 結果',
    hintFull: '起因 → 反應 → 計劃 → 經過 → 結果',
    tone: 'sky'
  },
  {
    key: 'feeling',
    label: '心情',
    hint: '感受',
    tone: 'lavender'
  }
];

window.FUNG_STORY_LEVELS = {
  basic: {
    key: 'basic',
    label: '基本（7 元素）',
    shortLabel: '基本 7 元素',
    count: 7,
    desc: '時間、地點、人物、起因、經過、結果、感受'
  },
  full: {
    key: 'full',
    label: '完整（9 元素）',
    shortLabel: '完整 9 元素',
    count: 9,
    desc: '時間、地點、人物、起因、反應、計劃、經過、結果、感受'
  }
};

window.FUNG_STORY_DISTRACTORS = [
  {
    key: 'dist-math',
    label: '數學算式',
    emoji: '🧮',
    hint: '這是數學題，並不是故事元素，再想一想！'
  },
  {
    key: 'dist-price',
    label: '商品價錢',
    emoji: '🏷️',
    hint: '價錢牌是購物資訊，並不是故事元素喔！'
  },
  {
    key: 'dist-plate',
    label: '巴士車牌',
    emoji: '🚌',
    hint: '車牌號碼並不是故事的必要元素，請再挑選！'
  }
];

window.FUNG_DEMO_STORY = {
  id: 'demo-tart',
  codeLabel: '示範',
  title: '茶餐廳的飛天蛋撻',
  summary: '小明到茶餐廳買蛋撻遇上魔法微風，靈機一動接住蛋撻並一起分享',
  description: '示範故事：透過 4 格繪本逐個問題思考，認識如何串連故事元素。',
  level: '示範故事 · 4格',
  panelsCount: 4,
  thumbArtKey: 'tart-1',
  parentScript:
    '一個悠閒的星期六下午，小明來到屋邨一間香噴噴的茶餐廳，看見櫥窗裡放滿了金黃色的新鮮蛋撻。\n突然之間，一陣調皮的魔法微風吹入店內，竟然把一個蛋撻輕輕吹上了半空！小明看見後感到非常驚訝，連忙睜大眼睛。\n他靈機一動，打算馬上伸出雙手及拿起旁邊的托盤，把蛋撻安全接住。\n之後，小明小心翼翼地踏前兩步看準方向，並穩穩地把飛在半空的蛋撻接進盤子裡！\n最後，蛋撻完好無缺地回到碟上，店員叔叔連連道謝，並邀請小明一起分享這份特別的蛋撻。小明覺得很開心又滿足！',
  parentElementNotes: [
    '時間：星期六下午',
    '地點：茶餐廳',
    '人物：小明與店員',
    '起因：突然一陣魔法微風把蛋撻吹上半空',
    '反應：小明感到非常驚訝',
    '計劃：打算伸手並用托盤接住蛋撻',
    '經過：之後踏前看準方向穩穩接住',
    '結果：最後蛋撻安全接回並一起分享',
    '感受：覺得很開心又滿足'
  ],
  panels: [
    { id: 'demo-1', order: 1, artKey: 'tart-1', imageUrl: '' },
    { id: 'demo-2', order: 2, artKey: 'tart-2', imageUrl: '' },
    { id: 'demo-3', order: 3, artKey: 'tart-3', imageUrl: '' },
    { id: 'demo-4', order: 4, artKey: 'tart-4', imageUrl: '' }
  ]
};

window.FUNG_STORIES = [
  {
    id: 'story-01',
    num: 1,
    codeLabel: '#01',
    title: '港鐵衝門險被夾',
    summary: '哥哥在港鐵月台衝車門險被夾着，媽媽教導乘車安全',
    description: '哥哥趕乘港鐵時不顧危險衝入即將關閉的車門，學習遵守月台安全守則。',
    tier: '4panel',
    level: '4 格故事 · 生活安全',
    panelsCount: 4,
    thumbArtKey: 'nar_s01_1',
    panels: [
      { id: 's01-1', order: 1, artKey: 'nar_s01_1', imageUrl: '' },
      { id: 's01-2', order: 2, artKey: 'nar_s01_2', imageUrl: '' },
      { id: 's01-3', order: 3, artKey: 'nar_s01_3', imageUrl: '' },
      { id: 's01-4', order: 4, artKey: 'nar_s01_4', imageUrl: '' }
    ]
  },
  {
    id: 'story-02',
    num: 2,
    codeLabel: '#02',
    title: '炎夏浴室打水仗',
    summary: '天氣酷熱兩兄弟在浴室玩水槍弄濕地板，被媽媽責備後一起抹乾',
    description: '炎熱下午兩兄弟在浴室嬉水弄得滿地濕滑，犯錯後一同承擔責任抹乾地面。',
    tier: '4panel',
    level: '4 格故事 · 居家責任',
    panelsCount: 4,
    thumbArtKey: 'nar_s02_1',
    panels: [
      { id: 's02-1', order: 1, artKey: 'nar_s02_1', imageUrl: '' },
      { id: 's02-2', order: 2, artKey: 'nar_s02_2', imageUrl: '' },
      { id: 's02-3', order: 3, artKey: 'nar_s02_3', imageUrl: '' },
      { id: 's02-4', order: 4, artKey: 'nar_s02_4', imageUrl: '' }
    ]
  },
  {
    id: 'story-03',
    num: 3,
    codeLabel: '#03',
    title: '操場奔跑撞翻茶點',
    summary: '小息追逐撞跌女同學點心，清理後主動分享茶點和好',
    description: '小息時在操場奔跑不小心撞翻同學食物，主動清理並分享小食修補友誼。',
    tier: '4panel',
    level: '4 格故事 · 校園友愛',
    panelsCount: 4,
    thumbArtKey: 'nar_s03_1',
    panels: [
      { id: 's03-1', order: 1, artKey: 'nar_s03_1', imageUrl: '' },
      { id: 's03-2', order: 2, artKey: 'nar_s03_2', imageUrl: '' },
      { id: 's03-3', order: 3, artKey: 'nar_s03_3', imageUrl: '' },
      { id: 's03-4', order: 4, artKey: 'nar_s03_4', imageUrl: '' }
    ]
  },
  {
    id: 'story-04',
    num: 4,
    codeLabel: '#04',
    title: '公園野餐擲球闖禍',
    summary: '野餐時在餐桌旁與小狗拋球撞翻水壺，認錯後改到空地安全玩耍',
    description: '公園野餐期間不慎把球拋向餐桌弄倒水壺，認識遊戲場地安全的重要。',
    tier: '4panel',
    level: '4 格故事 · 戶外安全',
    panelsCount: 4,
    thumbArtKey: 'nar_s04_1',
    panels: [
      { id: 's04-1', order: 1, artKey: 'nar_s04_1', imageUrl: '' },
      { id: 's04-2', order: 2, artKey: 'nar_s04_2', imageUrl: '' },
      { id: 's04-3', order: 3, artKey: 'nar_s04_3', imageUrl: '' },
      { id: 's04-4', order: 4, artKey: 'nar_s04_4', imageUrl: '' }
    ]
  },
  {
    id: 'story-05',
    num: 5,
    codeLabel: '#05',
    title: '漏吃早餐體育課頭暈',
    summary: '起床太遲沒吃早餐上體育課頭暈，老師照顧後翌日提早吃早餐',
    description: '因趕上學沒有吃早餐導致體育課體力不支，養成早起享用早餐的健康習慣。',
    tier: '4panel',
    level: '4 格故事 · 健康習慣',
    panelsCount: 4,
    thumbArtKey: 'nar_s05_1',
    panels: [
      { id: 's05-1', order: 1, artKey: 'nar_s05_1', imageUrl: '' },
      { id: 's05-2', order: 2, artKey: 'nar_s05_2', imageUrl: '' },
      { id: 's05-3', order: 3, artKey: 'nar_s05_3', imageUrl: '' },
      { id: 's05-4', order: 4, artKey: 'nar_s05_4', imageUrl: '' }
    ]
  },
  {
    id: 'story-06',
    num: 6,
    codeLabel: '#06',
    title: '兄弟爭玩具後一起摺紙',
    summary: '兩兄弟爭奪模型飛機弄斷被責備，和好後一起摺紙飛機玩耍',
    description: '兄弟因爭玩模型飛機而弄壞玩具，反省後改以合作摺紙重拾快樂。',
    tier: '4panel',
    level: '4 格故事 · 情緒解難',
    panelsCount: 4,
    thumbArtKey: 'nar_s06_1',
    panels: [
      { id: 's06-1', order: 1, artKey: 'nar_s06_1', imageUrl: '' },
      { id: 's06-2', order: 2, artKey: 'nar_s06_2', imageUrl: '' },
      { id: 's06-3', order: 3, artKey: 'nar_s06_3', imageUrl: '' },
      { id: 's06-4', order: 4, artKey: 'nar_s06_4', imageUrl: '' }
    ]
  },
  {
    id: 'story-07',
    num: 7,
    codeLabel: '#07',
    title: '乘搭港鐵主動讓座',
    summary: '乘港鐵時看見拿拐杖的婆婆上車，哥哥主動讓座獲讚賞',
    description: '在港鐵車廂主動觀察身邊有需要人士，以禮貌行動關愛長者。',
    tier: '4panel',
    level: '4 格故事 · 公民品德',
    panelsCount: 4,
    thumbArtKey: 'nar_s07_1',
    panels: [
      { id: 's07-1', order: 1, artKey: 'nar_s07_1', imageUrl: '' },
      { id: 's07-2', order: 2, artKey: 'nar_s07_2', imageUrl: '' },
      { id: 's07-3', order: 3, artKey: 'nar_s07_3', imageUrl: '' },
      { id: 's07-4', order: 4, artKey: 'nar_s07_4', imageUrl: '' }
    ]
  },
  {
    id: 'story-08',
    num: 8,
    codeLabel: '#08',
    title: '幫累倒的爸爸蓋被',
    summary: '爸爸講睡前故事太累睡着，兒子細心替爸爸蓋被暖心互動',
    description: '爸爸讀睡前故事時疲倦睡着，孩子主動關懷替爸爸蓋好被子道晚安。',
    tier: '4panel',
    level: '4 格故事 · 孝順關愛',
    panelsCount: 4,
    thumbArtKey: 'nar_s08_1',
    panels: [
      { id: 's08-1', order: 1, artKey: 'nar_s08_1', imageUrl: '' },
      { id: 's08-2', order: 2, artKey: 'nar_s08_2', imageUrl: '' },
      { id: 's08-3', order: 3, artKey: 'nar_s08_3', imageUrl: '' },
      { id: 's08-4', order: 4, artKey: 'nar_s08_4', imageUrl: '' }
    ]
  },
  {
    id: 'story-09',
    num: 9,
    codeLabel: '#09',
    title: '雨天吹壞雨傘同學共傘',
    summary: '上學途中強風吹翻雨傘，同學主動邀請共撐彩虹傘回校',
    description: '大雨上學途中雨傘被強風吹壞，同學伸出援手共撐雨傘互相照應。',
    tier: '4panel',
    level: '4 格故事 · 互助友善',
    panelsCount: 4,
    thumbArtKey: 'nar_s09_1',
    panels: [
      { id: 's09-1', order: 1, artKey: 'nar_s09_1', imageUrl: '' },
      { id: 's09-2', order: 2, artKey: 'nar_s09_2', imageUrl: '' },
      { id: 's09-3', order: 3, artKey: 'nar_s09_3', imageUrl: '' },
      { id: 's09-4', order: 4, artKey: 'nar_s09_4', imageUrl: '' }
    ]
  },
  {
    id: 'story-10',
    num: 10,
    codeLabel: '#10',
    title: '踢完足球沒洗手吃蛋糕',
    summary: '踢波後未洗手便吃紙杯蛋糕導致肚痛，看醫生後學會飯前洗手',
    description: '運動後忽略清潔雙手直接進食引致腹痛，就診後切實培養飯前洗手習慣。',
    tier: '4panel',
    level: '4 格故事 · 個人衛生',
    panelsCount: 4,
    thumbArtKey: 'nar_s10_1',
    panels: [
      { id: 's10-1', order: 1, artKey: 'nar_s10_1', imageUrl: '' },
      { id: 's10-2', order: 2, artKey: 'nar_s10_2', imageUrl: '' },
      { id: 's10-3', order: 3, artKey: 'nar_s10_3', imageUrl: '' },
      { id: 's10-4', order: 4, artKey: 'nar_s10_4', imageUrl: '' }
    ]
  }
];
