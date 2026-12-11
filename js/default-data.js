/**
 * 馮Sir魔法言語小天地 — 預設校本言語治療題庫與生態系統資料 (v2)
 * 新增：學生編號對照登入、10款寵物、20個正面形容詞、每週進度追蹤、社區打氣留言板。
 */
window.FUNG_DEFAULT_DATA = {
  settings: {
    adminPin: '1234',
    fungSirMessage:
      '各位同學同家長你好！我係馮Sir。每星期只需抽出 3 次、每次 5 分鐘，登入呢個魔法小天地練習發音同講故事，就可以儲「語言能量星」照顧你專屬嘅魔法寵物、改靚名同解鎖香港社區地標！一齊加油呀！',
    monthlyGoalTitle: '今個月全校魔法任務：儲滿 250 粒語言能量星，一齊解鎖「維港魔法煙花夜」！',
    monthlyGoalTarget: 250,
    monthlySchoolBonusStars: 120
  },

  pets: [
    { id: 'dolphin', animal: '海豚', name: '小海豚', emoji: '🐬', desc: '聰明愛跳躍的海洋精靈' },
    { id: 'shiba', animal: '柴犬', name: '小柴犬', emoji: '🐕', desc: '忠心活潑的社區小隊長' },
    { id: 'cat', animal: '小貓', name: '軟萌小貓', emoji: '🐱', desc: '溫柔好奇的喵星人' },
    { id: 'rabbit', animal: '白兔', name: '雪白兔仔', emoji: '🐰', desc: '蹦蹦跳跳的軟綿小兔' },
    { id: 'hamster', animal: '倉鼠', name: '圓滾倉鼠', emoji: '🐹', desc: '臉頰鼓鼓愛吃瓜子' },
    { id: 'panda', animal: '熊貓', name: '港產熊貓', emoji: '🐼', desc: '香港人最愛的胖胖國寶' },
    { id: 'penguin', animal: '企鵝', name: '小企鵝', emoji: '🐧', desc: '搖搖擺擺的冰原小紳士' },
    { id: 'corgi', animal: '哥基', name: '微笑哥基', emoji: '🐶', desc: '短腿大耳超治癒小萌犬' },
    { id: 'owl', animal: '貓頭鷹', name: '魔法貓頭鷹', emoji: '🦉', desc: '博學多才的語言小博士' },
    { id: 'turtle', animal: '小海龜', name: '探險小海龜', emoji: '🐢', desc: '穩重又愛漫遊香港的小海龜' }
  ],

  adjectives: [
    '勇敢', '開心', '聰明', '善良', '溫柔',
    '努力', '樂觀', '細心', '創意', '活潑',
    '誠實', '有禮', '堅強', '好奇', '友善',
    '醒目', '自信', '勤力', '愛笑', '專心'
  ],

  students: [
    {
      code: 'ST001',
      grade: 'P1',
      adjective: '勇敢',
      animal: '海豚',
      petId: 'dolphin',
      stars: 14,
      weeklySessions: 2,
      weeklyTarget: 3,
      weeklyDays: ['星期一', '星期三'],
      totalSessions: 9,
      petHunger: 85,
      petMood: 90,
      equippedHat: 'wizard',
      equippedBg: 'school',
      ownedHats: ['none', 'wizard'],
      unlockedLandmarks: ['school', 'cafe'],
      artStats: { 'g-initial': { right: 11, tryAgain: 3 }, 'z-initial': { right: 8, tryAgain: 2 } },
      narrativeDone: 2,
      lastActive: '今天'
    },
    {
      code: 'ST002',
      grade: 'P2',
      adjective: '開心',
      animal: '熊貓',
      petId: 'panda',
      stars: 18,
      weeklySessions: 3,
      weeklyTarget: 3,
      weeklyDays: ['星期一', '星期二', '星期四'],
      totalSessions: 12,
      petHunger: 90,
      petMood: 95,
      equippedHat: 'eggtart',
      equippedBg: 'cafe',
      ownedHats: ['none', 'eggtart'],
      unlockedLandmarks: ['school', 'cafe', 'tram'],
      artStats: { 'g-initial': { right: 14, tryAgain: 2 }, 'd-initial': { right: 9, tryAgain: 3 } },
      narrativeDone: 3,
      lastActive: '今天'
    },
    {
      code: 'ST003',
      grade: 'P4',
      adjective: '聰明',
      animal: '柴犬',
      petId: 'shiba',
      stars: 26,
      weeklySessions: 4,
      weeklyTarget: 3,
      weeklyDays: ['星期一', '星期二', '星期三', '星期五'],
      totalSessions: 16,
      petHunger: 95,
      petMood: 96,
      equippedHat: 'tram',
      equippedBg: 'tram',
      ownedHats: ['none', 'wizard', 'tram'],
      unlockedLandmarks: ['school', 'cafe', 'tram', 'ferry'],
      artStats: { 'd-initial': { right: 14, tryAgain: 1 }, 'n-final': { right: 10, tryAgain: 4 } },
      narrativeDone: 5,
      lastActive: '昨天'
    },
    {
      code: 'ST004',
      grade: 'P3',
      adjective: '溫柔',
      animal: '小貓',
      petId: 'cat',
      stars: 10,
      weeklySessions: 1,
      weeklyTarget: 3,
      weeklyDays: ['星期二'],
      totalSessions: 6,
      petHunger: 75,
      petMood: 86,
      equippedHat: 'bow',
      equippedBg: 'school',
      ownedHats: ['none', 'bow'],
      unlockedLandmarks: ['school', 'cafe'],
      artStats: { 'z-initial': { right: 7, tryAgain: 4 } },
      narrativeDone: 1,
      lastActive: '2天前'
    },
    {
      code: 'ST005',
      grade: 'P5',
      adjective: '努力',
      animal: '企鵝',
      petId: 'penguin',
      stars: 22,
      weeklySessions: 3,
      weeklyTarget: 3,
      weeklyDays: ['星期一', '星期三', '星期四'],
      totalSessions: 14,
      petHunger: 88,
      petMood: 92,
      equippedHat: 'crown',
      equippedBg: 'ferry',
      ownedHats: ['none', 'crown'],
      unlockedLandmarks: ['school', 'cafe', 'tram', 'ferry'],
      artStats: { 'n-final': { right: 15, tryAgain: 2 } },
      narrativeDone: 4,
      lastActive: '今天'
    }
  ],

  boardPosts: [
    {
      id: 'post-1',
      authorDisplay: 'P2 - 開心的熊貓 家長',
      petEmoji: '🐼',
      tag: '🌟 完成本週目標',
      content: '囡囡今個星期自己開咗發音魔法屋 3 次，仲幫佢隻熊貓買咗蛋撻帽！多謝馮Sir設計咁有趣嘅平台，唔使再催佢做練習啦！',
      date: '2026-12-10 20:15',
      likes: 7,
      likedByMe: false,
      fungSirReply: '好叻女呀！見證到佢今個星期達標 3/3 次，繼續保持呢份好奇心，下次試吓挑戰「小耳朵辨音魔法」吖！'
    },
    {
      id: 'post-2',
      authorDisplay: 'P4 - 聰明的柴犬',
      petEmoji: '🐕',
      tag: '📖 故事好叻',
      content: '我今日用 6 格故事《維港渡輪的魔法雨傘》錄咗一次音，原來講埋「計劃」同「感受」成個故事會好聽好多！',
      date: '2026-12-10 17:40',
      likes: 5,
      likedByMe: false,
      fungSirReply: ''
    },
    {
      id: 'post-3',
      authorDisplay: 'P5 - 努力的企鵝 家長',
      petEmoji: '🐧',
      tag: '💪 互相打氣',
      content: '鼻哥音 /-n/ 收尾以前成日漏咗，但聽住慢速示範再自己錄返嚟聽，呢兩日明顯清晰咗好多！各位家長一齊加油！',
      date: '2026-12-09 21:05',
      likes: 9,
      likedByMe: false,
      fungSirReply: '家長嘅陪伴同聆聽係小朋友最大嘅魔法力量，一齊加油！'
    }
  ],

  articulationGroups: [
    {
      id: 'g-initial',
      code: '/g-/',
      name: '家家音',
      badge: '舌根音',
      tip: '舌頭後面輕輕升起頂住上顎後面，舌尖放平唔好頂住前面牙仔，好似飲水「咕咕」聲咁清脆讀出嚟！',
      accent: 'sky',
      words: [
        { id: 'g1', word: '公雞', targetChar: '雞', jyutping: 'gung1 gai1', foilWord: '公梯', emoji: '🐔', sentence: '街市入面有隻精神奕奕嘅大公雞。' },
        { id: 'g2', word: '小狗', targetChar: '狗', jyutping: 'siu2 gau2', foilWord: '小斗', emoji: '🐶', sentence: '放學之後我去樓下公園放小狗。' },
        { id: 'g3', word: '蛋糕', targetChar: '糕', jyutping: 'daan6 gou1', foilWord: '蛋刀', emoji: '🎂', sentence: '生日嗰日我切咗一個香甜芒果蛋糕。' },
        { id: 'g4', word: '蘋果', targetChar: '果', jyutping: 'ping4 gwo2', foilWord: '蘋火', emoji: '🍎', sentence: '我每日茶點都會食一個脆卜卜嘅蘋果。' },
        { id: 'g5', word: '眼鏡', targetChar: '鏡', jyutping: 'ngaan5 geng2', foilWord: '眼訂', emoji: '👓', sentence: '馮Sir戴住一副圓圓嘅魔法眼鏡。' },
        { id: 'g6', word: '公園', targetChar: '公', jyutping: 'gung1 jyun2', foilWord: '冬園', emoji: '🌳', sentence: '週末我同屋企人去社區公園玩滑梯。' }
      ]
    },
    {
      id: 'z-initial',
      code: '/z-/',
      name: '吱吱音',
      badge: '齒齦塞擦音',
      tip: '上下牙齒輕輕合埋笑一笑，舌尖收喺牙齒後面唔好伸出嚟，輕輕「吱」一聲送氣出來！',
      accent: 'sun',
      words: [
        { id: 'z1', word: '小豬', targetChar: '豬', jyutping: 'siu2 zyu1', foilWord: '小書', emoji: '🐷', sentence: '故事書入面有隻粉紅色嘅開心小豬。' },
        { id: 'z2', word: '香蕉', targetChar: '蕉', jyutping: 'hoeng1 ziu1', foilWord: '香燒', emoji: '🍌', sentence: '小馬騮最鍾意食黃澄澄嘅香蕉。' },
        { id: 'z3', word: '紙巾', targetChar: '紙', jyutping: 'zi2 gan1', foilWord: '詩巾', emoji: '🧻', sentence: '食完茶餐廳蛋撻記得用紙巾抹嘴。' },
        { id: 'z4', word: '時鐘', targetChar: '鐘', jyutping: 'si4 zung1', foilWord: '時松', emoji: '⏰', sentence: '課室前面掛住一個滴答行緊嘅時鐘。' },
        { id: 'z5', word: '果汁', targetChar: '汁', jyutping: 'gwo2 zap1', foilWord: '果濕', emoji: '🧃', sentence: '凍冰冰嘅鮮橙果汁真係好好飲。' },
        { id: 'z6', word: '雀仔', targetChar: '雀', jyutping: 'zoek3 zai2', foilWord: '削仔', emoji: '🐦', sentence: '朝早樹枝上面有兩隻小雀仔唱歌。' }
      ]
    },
    {
      id: 'd-initial',
      code: '/d-/',
      name: '打打音',
      badge: '舌尖前音',
      tip: '舌尖輕輕拍一拍上門牙後面嘅牙肉，好似打小鼓「打、打、打」咁清脆有力！',
      accent: 'sky',
      words: [
        { id: 'd1', word: '蛋撻', targetChar: '蛋', jyutping: 'daan6 taat1', foilWord: '站撻', emoji: '🥧', sentence: '旺角餅店新鮮出爐嘅蛋撻好香脆。' },
        { id: 'd2', word: '叮叮車', targetChar: '叮', jyutping: 'ding1 ding1 ce1', foilWord: '星星車', emoji: '🚋', sentence: '我最鍾意坐喺叮叮車上層睇街景。' },
        { id: 'd3', word: '單車', targetChar: '單', jyutping: 'daan1 ce1', foilWord: '山車', emoji: '🚲', sentence: '星期日爸爸陪我去海濱踩單車。' },
        { id: 'd4', word: '電腦', targetChar: '電', jyutping: 'din6 nou5', foilWord: '見腦', emoji: '💻', sentence: '我用平板電腦跟馮Sir練習發音。' },
        { id: 'd5', word: '蝴蝶', targetChar: '蝶', jyutping: 'wu4 dip6', foilWord: '胡葉', emoji: '🦋', sentence: '山頂花園有隻七彩繽紛嘅小蝴蝶。' },
        { id: 'd6', word: '豆漿', targetChar: '豆', jyutping: 'dau6 zoeng1', foilWord: '狗漿', emoji: '🥛', sentence: '早餐飲一杯暖笠笠嘅甜豆漿。' }
      ]
    },
    {
      id: 'n-final',
      code: '/-n/',
      name: '鼻哥音',
      badge: '鼻音韻尾',
      tip: '讀完個字收尾嗰陣，舌尖記得輕輕頂住上牙肉，摸吓鼻哥仔會有輕微震動先至啱！',
      accent: 'sun',
      words: [
        { id: 'n1', word: '飯碗', targetChar: '碗', jyutping: 'faan6 wun2', foilWord: '飯活', emoji: '🥣', sentence: '食晚飯前我幫媽媽擺好筷子同飯碗。' },
        { id: 'n2', word: '太平山', targetChar: '山', jyutping: 'taai3 ping4 saan1', foilWord: '太平沙', emoji: '⛰️', sentence: '喺太平山頂可以望到靚靚嘅維多利亞港。' },
        { id: 'n3', word: '眼睛', targetChar: '眼', jyutping: 'ngaan5 zing1', foilWord: '鴨睛', emoji: '👀', sentence: '睇圖書嗰陣要坐定定保護好雙眼睛。' },
        { id: 'n4', word: '電話', targetChar: '電', jyutping: 'din6 waa2', foilWord: '碟話', emoji: '📱', sentence: '媽媽用電話同馮Sir分享我嘅進步。' },
        { id: 'n5', word: '渡輪', targetChar: '輪', jyutping: 'dou6 leon4', foilWord: '渡律', emoji: '⛴️', sentence: '我哋喺碼頭搭天星渡輪過海睇風景。' },
        { id: 'n6', word: '麵包', targetChar: '麵', jyutping: 'min6 baau1', foilWord: '滅包', emoji: '🍞', sentence: '放學肚餓食一個香噴噴嘅菠蘿麵包。' }
      ]
    }
  ],

  stories: [
    {
      id: 'story-tart-4',
      title: '茶餐廳的飛天蛋撻',
      level: '初階 · 4格故事',
      panelsCount: 4,
      description: '適合初小同學，練習運用「時間、地點、人物、起因、計劃、經過、結果、感受」串連完整香港小故事！',
      panels: [
        {
          id: 'tart-1',
          order: 1,
          artKey: 'tart-1',
          elements: ['⏰ 時間', '📍 地點', '👦 人物'],
          connector: '有一天放學後…',
          prompt: '幾時？喺邊度？有邊個？佢原本想做啲乜嘢？',
          sampleHint: '有一天放學後，小明背住書包行入旺角一間茶餐廳，好想買新鮮出爐嘅蛋撻。'
        },
        {
          id: 'tart-2',
          order: 2,
          artKey: 'tart-2',
          elements: ['⚡ 起因', '😮 感受'],
          connector: '突然之間…',
          prompt: '發生咗咩意想不到嘅魔法事件？小明有咩反應？',
          sampleHint: '突然之間，一陣閃閃發光嘅魔法微風吹入嚟，將一個金黃蛋撻吹上半空，小明嚇到目瞪口呆！'
        },
        {
          id: 'tart-3',
          order: 3,
          artKey: 'tart-3',
          elements: ['💡 計劃', '🏃 經過'],
          connector: '於是佢諗到個計仔…',
          prompt: '小明點樣解決呢個難題？佢做咗啲咩行動？',
          sampleHint: '於是小明靈機一動，借咗藍色小網輕輕一跳，安全接住咗個飛天蛋撻。'
        },
        {
          id: 'tart-4',
          order: 4,
          artKey: 'tart-4',
          elements: ['🎉 結果', '💖 感受'],
          connector: '最後…佢覺得…',
          prompt: '件事最後點收科？大家心情點樣？',
          sampleHint: '最後小明同茶餐廳阿叔一齊坐喺圓檯分享熱辣辣嘅蛋撻，大家都笑得好開心！'
        }
      ]
    },
    {
      id: 'story-ferry-6',
      title: '維港渡輪的魔法雨傘',
      level: '進階 · 6格故事',
      panelsCount: 6,
      description: '適合高小同學，加入「波折經過」同「情緒轉折」，練習講出有層次、有連接詞嘅 6 格故事！',
      panels: [
        {
          id: 'ferry-1',
          order: 1,
          artKey: 'ferry-1',
          elements: ['⏰ 時間', '📍 地點', '👧 人物'],
          connector: '星期六朝早…',
          prompt: '邊個同邊個喺邊度？佢哋準備去做咩？',
          sampleHint: '星期六朝早，美美同媽媽去到尖沙咀碼頭，準備搭天星小輪過海。'
        },
        {
          id: 'ferry-2',
          order: 2,
          artKey: 'ferry-2',
          elements: ['⚡ 起因', '😟 感受'],
          connector: '點知突然間…',
          prompt: '天氣有咩變化？美美發現唔見咗啲咩？佢感覺點樣？',
          sampleHint: '點知突然間落起魔法藍雨，美美先發現自己最心愛嘅黃色星星遮唔見咗，覺得好擔心。'
        },
        {
          id: 'ferry-3',
          order: 3,
          artKey: 'ferry-3',
          elements: ['💡 計劃'],
          connector: '於是美美決定…',
          prompt: '美美冷靜落嚟諗咗咩辦法去搵返把遮？',
          sampleHint: '於是美美深呼吸諗出計劃，決定行去售票亭有禮貌咁問船長伯伯，再一齊搵。'
        },
        {
          id: 'ferry-4',
          order: 4,
          artKey: 'ferry-4',
          elements: ['🏃 經過（波折）'],
          connector: '正當佢哋搵到嗰陣…',
          prompt: '喺碼頭長櫈附近又發生咗咩新麻煩？',
          sampleHint: '正當美美喺長櫈下面搵到把遮，一陣大海風又將把遮吹咗去海邊欄杆，差啲跌落海！'
        },
        {
          id: 'ferry-5',
          order: 5,
          artKey: 'ferry-5',
          elements: ['🦸 解決經過'],
          connector: '好彩船長伯伯…',
          prompt: '邊個出手幫手？佢用咗咩工具救返把遮？',
          sampleHint: '好彩船長伯伯眼明手快，拎起支長長嘅木釣鉤，小心翼翼幫美美勾返把魔法雨傘。'
        },
        {
          id: 'ferry-6',
          order: 6,
          artKey: 'ferry-6',
          elements: ['🎉 結果', '💖 感受'],
          connector: '最後…心裡面覺得…',
          prompt: '結果點樣？美美學識咗啲咩？佢感覺點樣？',
          sampleHint: '最後美美多謝船長伯伯，撐住閃閃發光嘅魔法遮安全上船，仲見到彩虹，覺得又開心又安心！'
        }
      ]
    }
  ],

  hats: [
    { id: 'none', name: '原味造型', cost: 0, icon: '✨' },
    { id: 'wizard', name: '星星魔法帽', cost: 4, icon: '🧙' },
    { id: 'eggtart', name: '香脆蛋撻帽', cost: 6, icon: '🥧' },
    { id: 'tram', name: '叮叮車長帽', cost: 8, icon: '🚋' },
    { id: 'bow', name: '紅莓蝴蝶結', cost: 5, icon: '🎀' },
    { id: 'crown', name: '語言小皇冠', cost: 12, icon: '👑' }
  ],

  landmarks: [
    { id: 'school', name: '魔法小學課室', cost: 0, badge: '出發起點', desc: '馮Sir同魔法寵物每日練習語言魔法嘅起點！' },
    { id: 'cafe', name: '旺角魔法茶餐廳', cost: 5, badge: '地道美食站', desc: '香噴噴飛天蛋撻同暖笠笠菠蘿包出爐啦！' },
    { id: 'tram', name: '灣仔叮叮魔法站', cost: 12, badge: '港島探索站', desc: '坐上天藍色雙層叮叮車，一邊聽「叮叮」一邊練發音！' },
    { id: 'ferry', name: '尖沙咀星光渡輪碼頭', cost: 20, badge: '維港航海站', desc: '迎住維港微風，喺渡輪上講一個精彩小故事！' },
    { id: 'peak', name: '太平山頂魔法花園', cost: 30, badge: '山頂榮譽站', desc: '俯瞰整個香港小社區，解鎖閃耀語言勳章！' },
    { id: 'ferris', name: '中環海濱星願摩天輪', cost: 45, badge: '終極魔法站', desc: '搭上金色星願摩天輪，成為香港社區小魔法師！' }
  ],

  parentArticles: [
    {
      id: 'art-1',
      tag: '發音貼士 · Tier 1',
      title: '點解小朋友會將「雞」讀成「梯」？屋企練習發音 3 大心法',
      summary: '舌根音 /g-/ 變成舌尖音 /d-/ 稱為「前置化」，係初小常見嘅發音現象。唔使一次過糾正十個字，每日集中 5 分鐘玩遊戲最有效！',
      content:
        '1. 【聽清楚先講】先用「小耳朵辨音魔法」幫小朋友分辨「雞」同「梯」嘅分別。\n2. 【善用小提示】提醒小朋友舌頭後面輕輕升起，唔好用舌尖頂住門牙。\n3. 【多讚賞少責備】每次讀啱即刻畀佢撳星星獎勵，保護自信心係最重要嘅！'
    },
    {
      id: 'art-2',
      tag: '敍事技巧 · 家長錦囊',
      title: '用「故事文法 8 元素」陪仔女講故事，說話更有條理',
      summary: '小朋友講親嘢都「跟住…跟住…跟住…」？試吓用時、地、人、起因、計劃、經過、結果、感受 8 張提示卡引導！',
      content:
        '共讀或者傾計講返學校趣事時，家長可以用自然口語提問：\n• 起因：「點解突然會咁嘅？」\n• 計劃：「咁你當時諗住點解決呀？」\n• 感受：「結果點呀？你心入面感覺點？」\n透過「故事小導演」先排圖再錄音，小朋友慢慢就會內化故事結構！'
    },
    {
      id: 'art-3',
      tag: 'SEN 家居支援',
      title: '每日 5 分鐘：幫 ADHD / 讀寫困難學童建立輕鬆家居訓練習慣',
      summary: '工作紙太長容易令小朋友抗拒。將練習斬細做「3–5 分鐘一關」，配合即時星星回饋與廣東話朗讀，孩子更願意主動打開練習。',
      content:
        '• 固定喺放學茶點後或晚飯前做 1 關（約 5 分鐘），做完即刻去探自己嘅魔法寵物。\n• 讀寫困難（SpLD）學童可以打開右上角「A+ 護眼大字體」並點擊喇叭聽廣東話讀題，減少認字壓力。\n• 如遇任何困難，歡迎去「魔法留言板 → 私密聯絡馮Sir」話我知！'
    }
  ],

  resources: [
    { id: 'res-1', category: '教育局資源', title: '教育局「融情．特教」家長資源網', desc: '官方融合教育及言語溝通支援小冊子與短片。', url: 'https://sense.edb.gov.hk/' },
    { id: 'res-2', category: '粵語發音', title: '香港中文大學粵語審音配詞字庫', desc: '查閱標準香港粵語讀音及粵拼示範。', url: 'https://humanum.arts.cuhk.edu.hk/Lexis/lexi-can/' },
    { id: 'res-3', category: '繪本共讀', title: '香港公共圖書館兒童電子繪本', desc: '免費借閱廣東話及中文故事繪本，配合 8 元素練習講故事。', url: 'https://www.hkpl.gov.hk/' }
  ],

  parentMessages: [
    {
      id: 'msg-1',
      date: '2026-12-10 19:20',
      studentDisplay: 'P1 - 勇敢的海豚 (ST001)',
      topic: '發音練習查詢',
      message: '馮Sir你好！阿仔今日自己開咗發音魔法屋練 /g-/ 家家音，好鍾意照顧隻小海豚！想問「蘋果」個果字佢仲有少少讀成火字，屋企可以點提佢？',
      status: '未回覆'
    }
  ]
};
