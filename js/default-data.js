/**
 * 馮Sir魔法言語小天地 v3.2 — 預設校本言語治療題庫與生態系統資料（全書面語）
 */
window.FUNG_DEFAULT_DATA = (function () {
  const pets = [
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
  ];

  const adjectives = [
    '勇敢', '開心', '聰明', '善良', '溫柔',
    '努力', '樂觀', '細心', '創意', '活潑',
    '誠實', '有禮', '堅強', '好奇', '友善',
    '醒目', '自信', '勤力', '愛笑', '專心'
  ];

  function getCurrentHKWeekKey() {
    const now = new Date();
    const hkMs = now.getTime() + 8 * 3600 * 1000;
    const d = new Date(hkMs);
    const utcDate = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    const dayNum = utcDate.getUTCDay() || 7;
    utcDate.setUTCDate(utcDate.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((utcDate - yearStart) / 86400000 + 1) / 7);
    return `${utcDate.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
  }

  const hasCloud = Boolean(window.FUNG_CONFIG && window.FUNG_CONFIG.appsScriptUrl);

  return {
    settings: {
      fungSirMessage:
        '各位家長及同學你好！我是馮Sir。\n每星期只需抽出 3 天、每次 5 分鐘，掃描手冊 QR 通行證或輸入 5 位學生編號登入，\n先完成本週指定任務，即可解鎖全部練習，並累積「語言能量星」照顧專屬的魔法寵物！\n如遇任何疑問，歡迎透過「私密聯絡馮Sir」留言，我會經手冊或電話跟進。'
    },

    pets,
    adjectives,
    students: window.buildInitialStudents(pets, adjectives, getCurrentHKWeekKey(), !hasCloud),
    articulationGroups: window.FUNG_ARTICULATION_GROUPS || [],
    stories: window.FUNG_STORIES || [],

    hats: [
      { id: 'none', name: '原味造型', cost: 0, icon: '✨' },
      { id: 'wizard', name: '星星魔法帽', cost: 4, icon: '🧙' },
      { id: 'eggtart', name: '香脆蛋撻帽', cost: 6, icon: '🥧' },
      { id: 'tram', name: '叮叮車長帽', cost: 8, icon: '🚋' },
      { id: 'bow', name: '紅莓蝴蝶結', cost: 5, icon: '🎀' },
      { id: 'crown', name: '語言小皇冠', cost: 12, icon: '👑' }
    ],

    petFoods: [
      {
        id: 'croissant',
        name: '香脆牛角包',
        country: '法國',
        flag: '🇫🇷',
        icon: '🥐',
        cost: 2,
        hungerGain: 18,
        moodGain: 16,
        ingredients: ['高筋麵粉', '牛油', '鮮奶', '酵母', '砂糖'],
        specialty: '法國烘焙店招牌早餐麵包，反覆摺疊牛油麵團烤出多層酥皮，常配草莓果醬享用。',
        characteristics: '彎月牛角形狀；金黃油亮多層外皮；外層香酥鬆脆、內裡蜂巢狀鬆軟；散發濃郁牛油香氣。'
      },
      {
        id: 'pineapple_bun',
        name: '冰火菠蘿油',
        country: '中國香港',
        flag: '🇭🇰',
        icon: '🥖',
        cost: 2,
        hungerGain: 20,
        moodGain: 18,
        ingredients: ['高筋麵粉', '砂糖', '雞蛋', '菠蘿脆皮', '冰凍厚牛油'],
        specialty: '香港茶餐廳最具代表性的經典麵包，熱騰騰包身夾著冰凍厚切牛油配奶茶享用，外熱內涼。',
        characteristics: '圓拱形配金黃菱格脆皮；外皮似菠蘿般凹凸酥脆；咬開後麵包鬆軟溫熱、牛油冰涼香滑。'
      },
      {
        id: 'fried_rice',
        name: '鮮蝦揚州炒飯',
        country: '中國',
        flag: '🇨🇳',
        icon: '🍛',
        cost: 3,
        hungerGain: 24,
        moodGain: 16,
        ingredients: ['絲苗白飯', '鮮蝦仁', '雞蛋', '青豆粒', '蔥花'],
        specialty: '色香味俱全的經典中式炒飯，講求猛火快炒令飯粒金黃分明、彈牙鮮蝦與蔬菜爽口配搭。',
        characteristics: '粒粒分明的金黃米飯拌有紅蝦肉、翠綠青豆與嫩黃蛋碎；香氣撲鼻，味道鹹香鮮美不油膩。'
      },
      {
        id: 'spaghetti',
        name: '茄汁肉醬意粉',
        country: '意大利',
        flag: '🇮🇹',
        icon: '🍝',
        cost: 3,
        hungerGain: 24,
        moodGain: 17,
        ingredients: ['意大利粉', '熟番茄', '免治肉碎', '蒜頭', '羅勒葉'],
        specialty: '深受大小朋友喜愛的意大利傳統家常麵食，將長條麵條煮至彈牙再淋上慢熬番茄肉醬與芝士碎。',
        characteristics: '金黃幼長麵條配鮮紅色濃郁肉醬，點綴翠綠羅勒葉；口感煙韌掛汁，味道酸甜開胃。'
      },
      {
        id: 'hargow',
        name: '蝦餃燒賣竹籠拼盤',
        country: '中國香港',
        flag: '🇭🇰',
        icon: '🥟',
        cost: 2,
        hungerGain: 22,
        moodGain: 18,
        ingredients: ['澄麵粉', '鮮蝦仁', '豬肉碎', '香菇粒', '竹籠熱茶'],
        specialty: '香港傳統酒樓飲茶「一盅兩件」的必點粵式點心組合，在熱氣騰騰的竹製蒸籠內保持原汁鮮味。',
        characteristics: '半透明皺褶彎月蝦餃與金黃開口燒賣並列竹籠中；蝦餃皮滑蝦爽、燒賣鮮甜彈牙。'
      },
      {
        id: 'eggtart',
        name: '港式酥皮蛋撻',
        country: '中國香港',
        flag: '🇭🇰',
        icon: '🥧',
        cost: 2,
        hungerGain: 18,
        moodGain: 16,
        ingredients: ['雞蛋', '鮮奶', '砂糖', '牛油', '低筋麵粉'],
        specialty: '香港餅店與茶餐廳每日新鮮出爐的經典糕點，金黃水嫩蛋漿盛於多層酥皮撻殼內。',
        characteristics: '花邊圓形小撻；金亮滑嫩蛋漿配啡黃色層層酥皮；外脆內滑，充滿濃郁蛋香及奶香。'
      },
      {
        id: 'pancakes',
        name: '草莓楓糖班戟',
        country: '美國',
        flag: '🇺🇸',
        icon: '🥞',
        cost: 3,
        hungerGain: 20,
        moodGain: 22,
        ingredients: ['鬆餅粉', '雞蛋', '牛奶', '新鮮士多啤梨', '楓糖漿'],
        specialty: '美式假日早午餐人氣甜品，將幾塊鬆軟圓餅疊高，鋪上鮮忌廉、士多啤梨再淋滿金色楓糖。',
        characteristics: '多層疊高的金黃圓餅；配雪白鮮忌廉與鮮紅草莓；質感綿密鬆軟，味道香甜果味清新。'
      },
      {
        id: 'pumpkin_soup',
        name: '香濃忌廉南瓜湯',
        country: '法國',
        flag: '🇫🇷',
        icon: '🥣',
        cost: 2,
        hungerGain: 19,
        moodGain: 18,
        ingredients: ['熟成南瓜', '淡忌廉', '洋蔥', '南瓜籽', '蒜蓉法包片'],
        specialty: '歐洲家庭秋冬暖胃經典濃湯，將金黃南瓜攪打成幼滑濃湯，撒上南瓜籽並配香脆法包同吃。',
        characteristics: '深碗內呈橙黃濃稠絲滑湯汁，表面點綴忌廉花紋與綠南瓜籽；味道清甜溫潤，暖心飽肚。'
      }
    ],

    parentArticleCategories: [
      '發音貼士',
      '敍事技巧',
      '語言理解與表達',
      '複句與詞彙',
      'SEN 家居支援',
      '親子共讀',
      '其他實用資訊'
    ],

    petItems: [
      {
        id: 'sound_candy',
        name: '發音糖果',
        icon: '🍬',
        sourceType: 'articulation',
        sourceLabel: '發音任務掉落',
        actionLabel: '餵食糖果',
        hungerGain: 12,
        moodGain: 15,
        particles: ['🍬', '💖', '✨'],
        speech: '發音糖果好甜，謝謝你！'
      },
      {
        id: 'story_book',
        name: '故事繪本',
        icon: '📖',
        sourceType: 'narrative',
        sourceLabel: '故事任務掉落',
        actionLabel: '一起共讀',
        hungerGain: 6,
        moodGain: 20,
        particles: ['📖', '💖', '🌟'],
        speech: '這個故事真精彩，好喜歡！'
      },
      {
        id: 'sentence_block',
        name: '複句積木',
        icon: '🧩',
        sourceType: 'complex',
        sourceLabel: '複句任務掉落',
        actionLabel: '玩耍積木',
        hungerGain: 8,
        moodGain: 18,
        particles: ['🧩', '🌈', '✨'],
        speech: '積木好有趣，你真聰明！'
      }
    ],

    petAccessories: [
      { id: 'acc_school_cap', name: '魔法小書帽', slot: 'head', source: 'station', stationId: 'school', rarity: 'station', unlockHint: '抵達校園出發站解鎖' },
      { id: 'acc_mk_sneakers', name: '潮款波鞋', slot: 'aura', source: 'station', stationId: 'cafe', rarity: 'station', unlockHint: '抵達旺角站解鎖' },
      { id: 'acc_tram_cap', name: '叮叮車長帽', slot: 'head', source: 'station', stationId: 'tram', rarity: 'station', unlockHint: '抵達灣仔站解鎖' },
      { id: 'acc_tst_glasses', name: '星光眼鏡', slot: 'face', source: 'station', stationId: 'ferry', rarity: 'station', unlockHint: '抵達尖沙咀站解鎖' },
      { id: 'acc_dolphin_hat', name: '海豚帽', slot: 'head', source: 'station', stationId: 'ocean_park', rarity: 'station', unlockHint: '抵達海洋公園站解鎖' },
      { id: 'acc_peak_goggles', name: '探索護目鏡', slot: 'face', source: 'station', stationId: 'peak', rarity: 'station', unlockHint: '抵達山頂纜車站解鎖' },
      { id: 'acc_bike_helmet', name: '單車頭盔', slot: 'head', source: 'station', stationId: 'tai_po', rarity: 'station', unlockHint: '抵達大埔墟站解鎖' },
      { id: 'acc_gold_crown', name: '金星小皇冠', slot: 'head', source: 'station', stationId: 'ferris', rarity: 'station', unlockHint: '抵達中環站解鎖' },
      { id: 'acc_artist_beret', name: '畫家貝雷帽', slot: 'head', source: 'station', stationId: 'west_kowloon', rarity: 'station', unlockHint: '抵達西九文化區站解鎖' },
      { id: 'acc_magic_ears', name: '魔法耳朵', slot: 'head', source: 'station', stationId: 'disney', rarity: 'station', unlockHint: '抵達迪士尼站解鎖' },
      { id: 'acc_berry_bow', name: '紅莓蝴蝶結', slot: 'head', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_heart_blush', name: '愛心腮紅貼', slot: 'face', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_star_glasses', name: '彩虹星星鏡', slot: 'face', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_harbour_halo', name: '維港星光環', slot: 'aura', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_star_cape', name: '語言小披風', slot: 'aura', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_chef_hat', name: '蛋撻小廚師帽', slot: 'head', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_round_glasses', name: '小博士圓眼鏡', slot: 'face', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_sun_shades', name: '海灘太陽眼鏡', slot: 'face', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_star_cheek', name: '金星臉頰貼', slot: 'face', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_flower_blush', name: '可愛小花貼', slot: 'face', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_detective_monocle', name: '小偵探單片鏡', slot: 'face', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_rainbow_arc', name: '彩虹魔法環', slot: 'aura', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_music_notes', name: '發音音符環', slot: 'aura', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_bubble_ring', name: '夢幻泡泡圈', slot: 'aura', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_angel_wings', name: '雲朵小翅膀', slot: 'aura', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_sakura_petals', name: '飄落花瓣風', slot: 'aura', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_lantern_glow', name: '中秋星燈籠', slot: 'aura', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_voice_speaker_cap', name: '語音大聲公魔法帽', slot: 'head', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_star_ferry_cap', name: '天星小輪水手帽', slot: 'head', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_dimsum_basket_hat', name: '港式點心小竹籠帽', slot: 'head', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_rainbow_wizard_hat', name: '繽紛彩虹巫師帽', slot: 'head', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_cable_car_aviator', name: '昂坪纜車飛行帽', slot: 'head', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_lion_dance_hood', name: '獅子山萌獅頭飾', slot: 'head', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_eggtart_beret', name: '香甜蛋撻貝雷帽', slot: 'head', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_storybook_pop_crown', name: '奇幻故事彈出王冠', slot: 'head', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_postman_dove_hat', name: '郵差綠小鴿子帽', slot: 'head', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_space_com_helmet', name: '太空探險通訊帽', slot: 'head', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_storyteller_specs', name: '說故事擴音眼鏡', slot: 'face', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_dingding_tram_goggles', name: '叮叮車復古風鏡', slot: 'face', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_speech_bubble_blush', name: '說話泡泡腮紅貼', slot: 'face', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_celestial_monocle', name: '金絲星月單片眼鏡', slot: 'face', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_rainbow_candy_glasses', name: '彩虹糖豆眼鏡', slot: 'face', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_kid_scientist_goggles', name: '小小科學家護目鏡', slot: 'face', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_lemon_iced_shades', name: '夏日冰檸檬太陽鏡', slot: 'face', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_kitten_whiskers_blush', name: '萌萌小貓咪鬍鬚貼', slot: 'face', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_heart_star_mismatch', name: '魔幻雙色心星眼鏡', slot: 'face', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_phonics_sparkle_decals', name: '微光發音符號貼紙', slot: 'face', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_candy_orbit_aura', name: '發音糖果環繞光環', slot: 'aura', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_flying_books_aura', name: '翻開的故事書光環', slot: 'aura', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_block_step_sparkles', name: '複句積木星光環', slot: 'aura', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_victoria_firework_halo', name: '維港夜空煙花光環', slot: 'aura', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_tram_track_trail', name: '叮叮車小軌道足跡', slot: 'aura', source: 'chest', rarity: 'common', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_lion_rock_dawn_cape', name: '獅子山晨光小披風', slot: 'aura', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_speech_bubble_halo', name: '小精靈對話光環', slot: 'aura', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_magic_star_wand', name: '手持發音星光魔杖', slot: 'aura', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_bird_chorus_aura', name: '小鳥合唱團光環', slot: 'aura', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' },
      { id: 'acc_dimsum_picnic_pack', name: '點心蒸籠野餐小揹包', slot: 'aura', source: 'chest', rarity: 'rare', unlockHint: '達成本週目標開啟魔法寶箱' }
    ],

    landmarks: [
      {
        id: 'school',
        name: '魔法小學課室',
        cost: 0,
        badge: '出發起點',
        stationNo: 1,
        stationName: '校園出發站',
        mtrLine: '魔法啟程線',
        lineColor: '#10B981',
        x: 7,
        y: 74,
        desc: '馮Sir與魔法寵物每天練習語言魔法的起點！',
        questHint: '從魔法小學課室出發，獲得見面禮「魔法小書帽」，乘搭港鐵探索香港！',
        rewardAccessoryId: 'acc_school_cap'
      },
      {
        id: 'cafe',
        name: '旺角魔法茶餐廳',
        cost: 5,
        badge: '地道美食站',
        stationNo: 2,
        stationName: '旺角站',
        mtrLine: '荃灣美食線',
        lineColor: '#EF4444',
        x: 17,
        y: 28,
        desc: '香噴噴的飛天蛋撻與熱鬧街道，充滿活力！',
        questHint: '完成 2 次發音或 1 次故事即可儲夠 5 顆能量星，開啟旺角站並解鎖「潮款波鞋」！',
        rewardAccessoryId: 'acc_mk_sneakers'
      },
      {
        id: 'tram',
        name: '灣仔叮叮魔法站',
        cost: 12,
        badge: '港島探索站',
        stationNo: 3,
        stationName: '灣仔站',
        mtrLine: '港島叮叮線',
        lineColor: '#0284C7',
        x: 27,
        y: 74,
        desc: '乘坐天藍色雙層叮叮車，一邊聽清脆鈴聲一邊練習發音！',
        questHint: '前往灣仔站體驗雙層叮叮車，解鎖限定「叮叮車長帽」！',
        rewardAccessoryId: 'acc_tram_cap'
      },
      {
        id: 'ferry',
        name: '尖沙咀星光渡輪碼頭',
        cost: 20,
        badge: '維港航海站',
        stationNo: 4,
        stationName: '尖沙咀站',
        mtrLine: '維港海風線',
        lineColor: '#0EA5E9',
        x: 36,
        y: 28,
        desc: '迎着維港微風，在渡輪上講述一個精彩的小故事！',
        questHint: '到達尖沙咀星光渡輪碼頭，暢遊維港並解鎖「星光眼鏡」！',
        rewardAccessoryId: 'acc_tst_glasses'
      },
      {
        id: 'ocean_park',
        name: '海洋公園歡樂站',
        cost: 26,
        badge: '南港島站',
        stationNo: 5,
        stationName: '海洋公園站',
        mtrLine: '南港島海洋線',
        lineColor: '#06B6D4',
        x: 46,
        y: 74,
        desc: '乘搭南港島線探望海豚與企鵝，練習清晰發音！',
        questHint: '累積 26 顆能量星開啟海洋公園站，解鎖限定「海豚帽」！',
        rewardAccessoryId: 'acc_dolphin_hat'
      },
      {
        id: 'peak',
        name: '太平山頂魔法花園',
        cost: 32,
        badge: '山頂榮譽站',
        stationNo: 6,
        stationName: '山頂纜車站',
        mtrLine: '金星登山線',
        lineColor: '#F59E0B',
        x: 56,
        y: 28,
        desc: '俯瞰香港不同地方的美麗景色，欣賞維港風光！',
        questHint: '登上太平山頂魔法花園，解鎖帥氣的「探索護目鏡」！',
        rewardAccessoryId: 'acc_peak_goggles'
      },
      {
        id: 'tai_po',
        name: '大埔海濱單車徑',
        cost: 38,
        badge: '東鐵單車站',
        stationNo: 7,
        stationName: '大埔墟站',
        mtrLine: '東鐵清風線',
        lineColor: '#22C55E',
        x: 66,
        y: 74,
        desc: '沿着大埔海濱踩單車吹海風，一邊講精彩故事！',
        questHint: '累積 38 顆能量星抵達大埔墟站，解鎖安全又帥氣的「單車頭盔」！',
        rewardAccessoryId: 'acc_bike_helmet'
      },
      {
        id: 'ferris',
        name: '中環海濱星願摩天輪',
        cost: 45,
        badge: '星願觀景站',
        stationNo: 8,
        stationName: '中環站',
        mtrLine: '星願終極線',
        lineColor: '#8B5CF6',
        x: 75,
        y: 28,
        desc: '登上金色星願摩天輪，俯瞰璀璨維港景致！',
        questHint: '集齊 45 顆能量星抵達中環站，解鎖閃亮「金星小皇冠」！',
        rewardAccessoryId: 'acc_gold_crown'
      },
      {
        id: 'west_kowloon',
        name: '西九海濱藝術公園',
        cost: 52,
        badge: '藝術草地站',
        stationNo: 9,
        stationName: '西九文化區站',
        mtrLine: '東涌藝文線',
        lineColor: '#EC4899',
        x: 84,
        y: 74,
        desc: '在維港大草地看日落畫畫，發揮豐富想像力！',
        questHint: '累積 52 顆能量星抵達西九文化區站，解鎖文青「畫家貝雷帽」！',
        rewardAccessoryId: 'acc_artist_beret'
      },
      {
        id: 'disney',
        name: '幻想魔法列車站',
        cost: 60,
        badge: '夢幻終極站',
        stationNo: 10,
        stationName: '迪士尼站',
        mtrLine: '迪士尼夢幻線',
        lineColor: '#A855F7',
        x: 93,
        y: 28,
        desc: '搭上童話窗戶魔法列車，成為語言魔法大師！',
        questHint: '終極夢幻站！累積 60 顆能量星抵達迪士尼站，解鎖「魔法耳朵」！',
        rewardAccessoryId: 'acc_magic_ears'
      }
    ],

    parentArticles: [
      {
        id: 'art-1',
        tag: '發音貼士',
        title: '由「單音 → 單字 → 雙字詞 → 句子 → 篇章」循序漸進練習粵語發音',
        summary: '孩子讀單音時很準確，但在詞語或句子中容易漏音？「發音魔法屋」按言語治療 6 級階梯編排，配以口腔側面舌位圖及目標字辨識，幫助建立自我監察力。',
        content:
          '1. 【觀察舌位圖】先和孩子一同觀看口腔側面舌位示範圖，清楚了解舌尖、舌根、雙唇及氣流方向。\n2. 【每題 5 次重複】每道題目設有 5 下計數按鈕，完成一次清晰讀音按一下，建立穩固的肌肉記憶。\n3. 【本機錄音回放】鼓勵孩子點擊「聽回自己的聲音」，自行辨別發音是否清晰，效果比成人反覆糾正更佳。'
      },
      {
        id: 'art-2',
        tag: '敍事技巧',
        title: '運用「故事文法 8 元素」與魔法句式積木陪伴孩子講完整故事',
        summary: '初小或語言表達較弱的同學不知道如何開頭？可先選擇「初階 4 格（附句式積木）」由句式框架起步，再逐步進階至 6 格波折故事。',
        content:
          '親子共讀或分享校園生活時，家長可引導孩子思考 8 大元素：\n• 起因與計劃：「突然發生了什麼事？主角打算如何解決？」\n• 經過與感受：「過程中遇到什麼困難？最後結果如何？大家的心情怎樣？」\n• 所有提示文字旁均設有朗讀按鈕，協助有讀寫困難的學童減輕閱讀負擔。'
      },
      {
        id: 'art-3',
        tag: '親子共讀',
        title: '對話式閱讀（Dialogic Reading）：PEER 與 CROWD 親子共讀技巧',
        summary: '透過實證為本的對話式閱讀，把「家長讀、孩子聽」轉化為「一起講故事」，運用 PEER 四步互動與 CROWD 五種提問技巧，全面提升孩子的詞彙、句式與故事表達能力。',
        content:
          '【甚麼是對話式閱讀（Dialogic Reading）？】\n由心理學家 Grover Whitehurst 提出的實證親子共讀法：關鍵不在於把書從頭到尾讀完，而是讓孩子成為「主講者」，家長透過適時提問、肯定、擴展與重覆，在輕鬆互動中大幅提升孩子的詞彙量、複句組織與敍事能力。\n\n【PEER 四步互動循環】\n1. P — Prompt（提問引導）：指着圖畫發出簡單提問，邀請孩子說出詞語或描述情節（例如：「這隻小動物在做甚麼？」）。\n2. E — Evaluate（回應肯定）：先即時肯定孩子的正確部分，態度正面輕鬆（例如：「對呀，牠在吃蛋糕！」）。\n3. E — Expand（擴展句式）：在孩子原本的說話加上 1 至 2 個修飾詞、連接詞或更完整句式（例如：「對呀，這隻可愛的小狗正一邊笑，一邊吃士多啤梨蛋糕！」）。\n4. R — Repeat（鼓勵重覆）：邀請孩子把擴展後的句子再說一次，鞏固新的詞彙與句型記憶。\n\n【CROWD 五種實戰提問技巧】\n• C — Completion（填充式提問）：讀到重複或押韻句尾時刻意停頓，讓孩子接下去（如：「下雨了，小兔趕緊打開⋯⋯？」）。\n• R — Recall（回憶式提問）：重讀故事或問回剛才發生的情節（「剛才主角為甚麼會跌倒呢？」），訓練故事理解與記憶。\n• O — Open-ended（開放式提問）：請孩子用自己的話看圖描述（「你看看這幅圖畫，現在發生了甚麼事？」）。\n• W — Wh-questions（疑問詞提問）：圍繞「誰（Who）、甚麼（What）、哪裡（Where）、為甚麼（Why）」，剛好扣連故事文法元素。\n• D — Distancing（連結生活經驗）：把繪本情節聯繫到孩子的生活（「你以前在公園也有放過風箏嗎？當時感覺如何？」）。\n\n【家居共讀小貼士】\n每次共讀只需 5 至 10 分鐘，每頁挑選 1 至 2 個 CROWD 提問便足夠，保持輕鬆愉快氣氛，避免變成考測！'
      }
    ],

    resources: [
      { id: 'res-1', category: '教育局資源', title: '教育局「融情．特教」家長資源網', desc: '官方融合教育及言語溝通支援小冊子與短片。', url: 'https://sense.edb.gov.hk/' },
      { id: 'res-2', category: '粵語發音', title: '香港中文大學粵語審音配詞字庫', desc: '查閱標準香港粵語讀音及粵拼示範。', url: 'https://humanum.arts.cuhk.edu.hk/Lexis/lexi-can/' },
      { id: 'res-3', category: '繪本共讀', title: '香港公共圖書館兒童電子繪本', desc: '免費借閱廣東話及中文故事繪本，配合 8 元素練習講故事。', url: 'https://www.hkpl.gov.hk/' }
    ],

    parentMessages: hasCloud
      ? []
      : [
          {
            id: 'msg-demo-03489-1',
            date: '2026-12-11 18:10',
            code: '03489',
            studentDisplay: '試用 - 勇敢的柴犬 (03489)',
            topic: '家長',
            sender: 'parent',
            message: '馮Sir你好！孩子剛才試讀了 /g-/ 家家音單字「雞蛋」，舌位圖十分清晰易明，他練習了 5 次！',
            status: '已回覆'
          },
          {
            id: 'msg-demo-03489-2',
            date: '2026-12-11 18:18',
            code: '03489',
            studentDisplay: '試用 - 勇敢的柴犬 (03489)',
            topic: '馮Sir回覆',
            sender: 'therapist',
            message: '家長你好！做得非常好！可提醒孩子讀 /g-/ 時舌尖放鬆不要頂住牙齒，下階段可嘗試 L3 雙字詞「蛋糕」。',
            status: '已回覆'
          },
          {
            id: 'msg-demo-1',
            date: '2026-12-10 19:20',
            code: '26111',
            studentDisplay: 'P1 - 勇敢的海豚 (26111)',
            topic: '家長',
            sender: 'parent',
            message: '馮Sir你好！孩子今天掃描 QR 通行證登入練習了 /g-/ 家家音 L3 雙字詞，能夠自行找出目標字，很有成功感！',
            status: '未回覆'
          }
        ]
  };
})();

/**
 * 魔法言語小天地 v3.5 — 擴充式訓練任務目錄 (Extensible Speech Therapy Tasks Catalog)
 * 馮Sir日後只需將目標模組的 status 改為 'live' 並加上 targetTab，即可即時上架新訓練內容。
 */
window.FUNG_TASKS_CATALOG = [
  {
    id: 'articulation',
    title: '發音訓練',
    subtitle: '發音魔法屋',
    icon: 'speech',
    artImg: './assets/images/dash_articulation.jpg',
    tone: 'peach',
    status: 'live',
    targetTab: 'articulation',
    badge: '8 音組 · 5-6 級',
    reward: '+3⭐',
    desc: '/g-/ /z-/ /d-/ /-n/ /k-/ /s-/ /c-/ /-m/，配合口腔側面舌位圖、目標字辨識與 5 次練習計數器。',
    missionType: 'articulation'
  },
  {
    id: 'narrative',
    title: '故事組織',
    subtitle: '故事小導演',
    icon: 'book',
    artImg: './assets/images/dash_narrative.jpg',
    tone: 'honey',
    status: 'live',
    targetTab: 'narrative',
    badge: '10 個故事 · 7/9 元素',
    reward: '+5⭐',
    desc: '從認識故事文法元素、排序熱身、示範故事能量注入，到 10 個 4 格生活故事動態進階練習（IS1 / IS2 / DS1）。',
    missionType: 'narrative'
  },
  {
    id: 'comprehension',
    title: '語言理解',
    subtitle: '聽力與理解魔法',
    icon: 'compass',
    tone: 'teal',
    status: 'coming_soon',
    badge: '預留擴充範疇',
    reward: '即將推出',
    desc: '訓練多步驟指令理解、短文理解、因果推理與香港日常情境理解，可於日後直接加入題庫。'
  },
  {
    id: 'complex_sentences',
    title: '複句運用',
    subtitle: '複句建築師',
    icon: 'puzzle',
    artImg: './assets/images/dash_complex.jpg',
    tone: 'lavender',
    status: 'live',
    targetTab: 'complex',
    badge: '6 組連接詞 · 6 步進階',
    reward: '+4⭐',
    desc: '聚焦「因為…所以…」、「一邊…一邊…」、「如果…就…」、「雖然…但是…」、「為了…，…」及「只要…就…」，結合認讀、田字格練寫、形近字、兩格圖 Fade Out 造句及前後句邏輯裁判。',
    missionType: 'complex'
  },
  {
    id: 'reading_recognition',
    title: '認讀訓練',
    subtitle: '字詞認讀小達人',
    icon: 'library',
    tone: 'blush',
    status: 'coming_soon',
    badge: '預留擴充範疇',
    reward: '即將推出',
    desc: '針對讀寫及詞彙辨識，透過部首拆字、形近字配對與詞彙應用提升認讀流暢度。'
  },
  {
    id: 'social_problem_solving',
    title: '社交解難',
    subtitle: '社交解難小偵探',
    icon: 'chat',
    tone: 'sand',
    status: 'coming_soon',
    badge: '預留擴充範疇',
    reward: '即將推出',
    desc: '模擬香港校園及小息社交處境，訓練解難推論、察言觀色與禮貌回應技巧。'
  }
];

