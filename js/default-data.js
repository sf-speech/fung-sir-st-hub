/**
 * 馮Sir魔法言語小天地 v3 — 預設校本言語治療題庫與生態系統資料
 * 連結：118 學生編號、8 組×6 級發音、6 個分級故事、單向私密聯絡馮Sir信箱（無公開留言板）。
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
        '各位同學同家長你好！我係馮Sir。每星期只需抽出 3 次、每次 5 分鐘，掃描手冊 QR 通行證或輸入 5 位數學生編號登入，先完成今週指定任務，即可解鎖全部練習同儲「語言能量星」照顧你專屬嘅魔法寵物！遇到問題隨時用「私密聯絡馮Sir」通知我，我會經手冊或電話跟進！',
      monthlyGoalTitle: '今個月全校魔法任務：儲滿 800 粒語言能量星，一齊解鎖「維港魔法煙花夜」！',
      monthlyGoalTarget: 800,
      monthlySchoolBonusStars: 160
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
        tag: '發音貼士 · 6級進階',
        title: '由「單音 → 單字 → 雙字詞 → 句子 → 篇章」循序漸進練粵語發音',
        summary: '小朋友讀單音時好準，但一講詞語或句子就甩音？新版「發音魔法屋」已按言語治療 6 級階梯編排，仲特設「搵出目標字」提升音韻意識！',
        content:
          '1. 【由淺入深】先喺 L1–L2 穩定舌位與送氣感覺（特別係送氣音 /k-/, /c-/ 同鼻音韻尾 /-n/, /-m/）。\n2. 【詞首同詞尾位置】L3–L4 會引導小朋友先點出邊個字含有目標音，建立自我監察力（Self-monitoring）。\n3. 【本機錄音比對】每次讀完撳「聽返自己把聲」，小朋友自己聽出分別往往比大人提醒更有效！'
      },
      {
        id: 'art-2',
        tag: '敍事技巧 · 家長錦囊',
        title: '用「故事文法 8 元素」與魔法句式積木陪仔女講完整故事',
        summary: '初小或中度語言障礙同學唔知點開頭？可以揀「初階 4 格（附句式積木）」由填空句式入手，再慢慢進階到 6 格波折故事！',
        content:
          '共讀或複述學校趣事時，家長可善用 8 元素提示：\n• 起因同計劃：「突然發生咩事？佢諗住點解決？」\n• 經過波折同結果：「中間仲遇到咩阻滯？最後大家心情點？」\n• 所有畫面文字旁邊都有 🔊 喇叭按鈕，方便讀寫困難同學隨時聽廣東話讀題！'
      },
      {
        id: 'art-3',
        tag: 'SEN 家居支援',
        title: '如何善用「本週專屬任務」同 QR 通行證建立 5 分鐘專注習慣',
        summary: '為免 ADHD 或分心學童揀唔停，馮Sir指派咗每週目標後首頁只會先顯示指定練習；做完即自動解鎖全站自由探索！',
        content:
          '• 建議將印有 QR Code 嘅「學生通行證」貼喺手冊或書檯當眼處，iPad 相機一掃即開即練。\n• 右上角「A+ 護眼大字體」與每個故事格子嘅「🔊 聽提示問題」專為認字較吃力或 SpLD 學童設計。\n• 家長有任何問題請使用「私密聯絡馮Sir」信箱，我會經學校手冊或電話一對一回覆。'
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
            id: 'msg-demo-1',
            date: '2026-12-10 19:20',
            code: '26111',
            studentDisplay: 'P1 - 勇敢的海豚 (26111)',
            topic: '發音練習查詢',
            message: '馮Sir你好！小朋友今日掃 QR 碼登入練咗 /g-/ 家家音 L3 雙字詞，識自己搵出邊個字係 /g-/，好有成功感！',
            status: '未回覆'
          }
        ]
  };
})();
