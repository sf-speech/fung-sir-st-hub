/**
 * 馮Sir魔法言語小天地 v3 — 6 個分級香港社區敍事故事（初階 4格附句式積木 / 中階 4格 / 進階 6格）
 * 每個故事格子支援自訂圖片欄位 imageUrl（留空自動使用日系風格 2 插畫或高質素 SVG 後備）。
 */
window.FUNG_STORIES = [
  {
    id: 'story-tart-4',
    title: '茶餐廳的飛天蛋撻',
    tier: 'beginner',
    level: '初階 · 4格（附句式積木）',
    panelsCount: 4,
    description: '適合初小或剛起步練習故事文法嘅同學，每格設有「魔法句式積木」協助串連時、地、人、起因、計劃、經過、結果與感受！',
    panels: [
      {
        id: 'tart-1',
        order: 1,
        artKey: 'tart-1',
        imageUrl: '',
        elements: ['⏰ 時間', '📍 地點', '👦 人物'],
        connector: '有一天放學後…',
        sentenceFrame: '「有一天放學後，[人物] 行入 [地點]，好想 ______。」',
        prompt: '幾時？喺邊度？有邊個？佢原本想做啲乜嘢？',
        sampleHint: '有一天放學後，小明背住書包行入旺角一間茶餐廳，好想買新鮮出爐嘅蛋撻。'
      },
      {
        id: 'tart-2',
        order: 2,
        artKey: 'tart-2',
        imageUrl: '',
        elements: ['⚡ 起因', '😮 感受'],
        connector: '突然之間…',
        sentenceFrame: '「突然之間，發生咗 ______，小明覺得好 ______。」',
        prompt: '發生咗咩意想不到嘅魔法事件？小明有咩感受？',
        sampleHint: '突然之間，一陣閃閃發光嘅魔法微風吹入嚟，將一個金黃蛋撻吹上半空，小明嚇到目瞪口呆！'
      },
      {
        id: 'tart-3',
        order: 3,
        artKey: 'tart-3',
        imageUrl: '',
        elements: ['💡 計劃', '🏃 經過'],
        connector: '於是佢諗到個計仔…',
        sentenceFrame: '「於是小明決定用 ______，最後順利 ______。」',
        prompt: '小明諗咗咩辦法解決難題？佢做咗啲咩行動？',
        sampleHint: '於是小明靈機一動，借咗藍色小網輕輕一跳，安全接住咗個飛天蛋撻。'
      },
      {
        id: 'tart-4',
        order: 4,
        artKey: 'tart-4',
        imageUrl: '',
        elements: ['🎉 結果', '💖 感受'],
        connector: '最後…佢覺得…',
        sentenceFrame: '「最後小明同叔叔一齊 ______，大家覺得好 ______！」',
        prompt: '件事最後點收科？大家心情點樣？',
        sampleHint: '最後小明同茶餐廳叔叔一齊坐喺圓檯分享熱辣辣嘅蛋撻，大家都笑得好開心！'
      }
    ]
  },
  {
    id: 'story-park-4',
    title: '維園風箏的魔法風',
    tier: 'beginner',
    level: '初階 · 4格（附句式積木）',
    panelsCount: 4,
    description: '以週末去香港維多利亞公園放風箏為背景，用「句式積木」幫初階同學講清事情起因與主動求救解決！',
    panels: [
      {
        id: 'park-1',
        order: 1,
        artKey: 'park-1',
        imageUrl: '',
        elements: ['⏰ 時間', '📍 地點', '👧 人物'],
        connector: '星期日朝早…',
        sentenceFrame: '「星期日朝早，[人物] 同 [家人] 去咗 [地點] 放 ______。」',
        prompt: '幾時？邊個同邊個去咗邊個香港公園？佢哋玩緊咩？',
        sampleHint: '星期日朝早，晴晴同爸爸去咗銅鑼灣維園草地，開開心心咁放黃色星星風箏。'
      },
      {
        id: 'park-2',
        order: 2,
        artKey: 'park-2',
        imageUrl: '',
        elements: ['⚡ 起因', '😟 感受'],
        connector: '點知突然間…',
        sentenceFrame: '「點知吹起一陣大風，隻風箏 ______，晴晴覺得好 ______。」',
        prompt: '發生咗咩意外？隻風箏去咗邊？晴晴當時心情點？',
        sampleHint: '點知吹起一陣魔法大風，風箏線甩咗手，掛咗喺棵大樹樹枝上面，晴晴覺得好心急！'
      },
      {
        id: 'park-3',
        order: 3,
        artKey: 'park-3',
        imageUrl: '',
        elements: ['💡 計劃', '🏃 經過'],
        connector: '於是佢決定…',
        sentenceFrame: '「於是晴晴冷靜諗出辦法，搵 ______ 幫手用 ______ 攞返風箏。」',
        prompt: '晴晴點樣有禮貌咁解決問題？邊個幫佢忙？',
        sampleHint: '於是晴晴深呼吸，拉住爸爸隻手搵公園伯伯幫手，用長長嘅竹竿輕輕挑返隻風箏落嚟。'
      },
      {
        id: 'park-4',
        order: 4,
        artKey: 'park-4',
        imageUrl: '',
        elements: ['🎉 結果', '💖 感受'],
        connector: '最後…覺得…',
        sentenceFrame: '「最後晴晴講咗聲多謝，隻風箏 ______，佢覺得好 ______！」',
        prompt: '結果點樣？晴晴有咩表現同感受？',
        sampleHint: '最後晴晴有禮貌咁多謝伯伯，隻星星風箏再次飛上藍天，佢覺得好開心又安心！'
      }
    ]
  },
  {
    id: 'story-tram-4',
    title: '灣仔叮叮車迷路小貓',
    tier: 'intermediate',
    level: '中階 · 4格故事',
    panelsCount: 4,
    description: '適合中級同學，練習唔靠句式填空，自己運用魔法連接詞講述點樣幫灣仔叮叮車站迷路小貓返屋企！',
    panels: [
      {
        id: 'tram-1',
        order: 1,
        artKey: 'tram-1',
        imageUrl: '',
        elements: ['⏰ 時間', '📍 地點', '👦 人物'],
        connector: '星期五黃昏…',
        prompt: '邊個喺灣仔邊度等緊乜嘢車？環境係點樣？',
        sampleHint: '星期五黃昏，樂樂同婆婆喺灣仔街道等緊天藍色雙層叮叮車返屋企。'
      },
      {
        id: 'tram-2',
        order: 2,
        artKey: 'tram-2',
        imageUrl: '',
        elements: ['⚡ 起因', '😮 感受'],
        connector: '突然間佢發現…',
        prompt: '樂樂喺叮叮車站長櫈下面見到邊位小客人？隻小動物點解唔開心？',
        sampleHint: '突然間樂樂聽見微弱嘅「喵」聲，發現一隻戴住藍色頸圈嘅迷路橘色小貓震騰騰咁瑟縮喺櫈底，覺得好可憐。'
      },
      {
        id: 'tram-3',
        order: 3,
        artKey: 'tram-3',
        imageUrl: '',
        elements: ['💡 計劃', '🏃 經過'],
        connector: '於是佢決定…',
        prompt: '樂樂同婆婆點樣檢查小貓嘅線索並作出安全行動？',
        sampleHint: '於是樂樂決定先安撫小貓，發現頸圈上有隔離麵包店電話牌，婆婆即刻打電話通知店主過嚟。'
      },
      {
        id: 'tram-4',
        order: 4,
        artKey: 'tram-4',
        imageUrl: '',
        elements: ['🎉 結果', '💖 感受'],
        connector: '最後…大家都覺得…',
        prompt: '小貓搵返主人未？主人點樣多謝樂樂？樂樂心裏面感覺點？',
        sampleHint: '最後麵包店姐姐好快趕到抱實小貓，仲送咗個暖笠笠菠蘿包多謝樂樂，樂樂覺得幫到人真係好滿足！'
      }
    ]
  },
  {
    id: 'story-mtr-4',
    title: '港鐵月台的遺失八達通',
    tier: 'intermediate',
    level: '中階 · 4格故事',
    panelsCount: 4,
    description: '貼近香港小學生日常搭港鐵經歷，訓練表達「發現問題 → 思考安全求救計劃 → 向職員溝通 → 解決與感受」。',
    panels: [
      {
        id: 'mtr-1',
        order: 1,
        artKey: 'mtr-1',
        imageUrl: '',
        elements: ['⏰ 時間', '📍 地點', '👧 人物'],
        connector: '星期一朝早返學時…',
        prompt: '幾時？心心同哥哥喺邊度準備做咩？',
        sampleHint: '星期一朝早返學前，心心同哥哥急急腳去到港鐵站大堂，準備拍八達通入閘返學。'
      },
      {
        id: 'mtr-2',
        order: 2,
        artKey: 'mtr-2',
        imageUrl: '',
        elements: ['⚡ 起因', '😟 感受'],
        connector: '點知拍卡嗰陣先發覺…',
        prompt: '發生咩事令心心入唔到閘？佢當時覺得點？',
        sampleHint: '點知伸手摸均書包同校服袋，都搵唔到張黃色八達通，眼見時間就快遲到，心心覺得好緊張又擔心！'
      },
      {
        id: 'mtr-3',
        order: 3,
        artKey: 'mtr-3',
        imageUrl: '',
        elements: ['💡 計劃', '🏃 經過'],
        connector: '好彩哥哥提佢冷靜，於是…',
        prompt: '心心點樣保持冷靜、去邊度搵邊個職員幫手？',
        sampleHint: '好彩哥哥叫心心唔好喊，兩兄妹一齊行去「客務中心」，有禮貌咁問港鐵叔叔有冇人執到黃色小熊八達通。'
      },
      {
        id: 'mtr-4',
        order: 4,
        artKey: 'mtr-4',
        imageUrl: '',
        elements: ['🎉 結果', '💖 感受'],
        connector: '結果…心心學識…',
        prompt: '最後八達通搵返未？有冇遲到？心心有咩感受？',
        sampleHint: '結果真係有好心乘客喺樓梯拾獲交畀職員！心心即刻多謝叔叔並用卡套掛實書包，順利準時返到學校，覺得又鬆一口氣又感恩！'
      }
    ]
  },
  {
    id: 'story-ferry-6',
    title: '維港渡輪的魔法雨傘',
    tier: 'advanced',
    level: '進階 · 6格故事',
    panelsCount: 6,
    description: '適合高階或高小同學，加入「嘗試遇阻（波折經過）」與情緒轉折，練習用豐富連接詞講出完整 6 格故事！',
    panels: [
      {
        id: 'ferry-1',
        order: 1,
        artKey: 'ferry-1',
        imageUrl: '',
        elements: ['⏰ 時間', '📍 地點', '👧 人物'],
        connector: '星期六朝早…',
        prompt: '邊個同邊個喺尖沙咀邊度？佢哋準備去做咩？',
        sampleHint: '星期六朝早，美美同媽媽去到尖沙咀天星碼頭，準備搭天星小輪過維港。'
      },
      {
        id: 'ferry-2',
        order: 2,
        artKey: 'ferry-2',
        imageUrl: '',
        elements: ['⚡ 起因', '😟 感受'],
        connector: '點知突然間…',
        prompt: '天氣有咩變化？美美發現唔見咗啲咩？佢感覺點樣？',
        sampleHint: '點知突然間落起魔法藍雨，美美先發現自己最心愛嘅黃色星星遮唔見咗，覺得好擔心。'
      },
      {
        id: 'ferry-3',
        order: 3,
        artKey: 'ferry-3',
        imageUrl: '',
        elements: ['💡 計劃'],
        connector: '於是美美決定…',
        prompt: '美美冷靜落嚟諗咗咩辦法去搵返把遮？',
        sampleHint: '於是美美深呼吸諗出計劃，決定行去售票亭有禮貌咁問船長伯伯，再沿路一齊搵。'
      },
      {
        id: 'ferry-4',
        order: 4,
        artKey: 'ferry-4',
        imageUrl: '',
        elements: ['🏃 經過（波折）'],
        connector: '正當佢哋搵到嗰陣…',
        prompt: '喺碼頭長櫈附近又發生咗咩新麻煩（波折）？',
        sampleHint: '正當美美喺長櫈下面搵到把遮，一陣大海風又將把遮吹咗去海邊欄杆外，差啲跌落海！'
      },
      {
        id: 'ferry-5',
        order: 5,
        artKey: 'ferry-5',
        imageUrl: '',
        elements: ['🦸 解決經過'],
        connector: '好彩船長伯伯…',
        prompt: '邊個出手幫手？佢用咗咩工具救返把遮？',
        sampleHint: '好彩船長伯伯眼明手快，拎起支長長嘅木釣鉤，小心翼翼幫美美勾返把魔法雨傘。'
      },
      {
        id: 'ferry-6',
        order: 6,
        artKey: 'ferry-6',
        imageUrl: '',
        elements: ['🎉 結果', '💖 感受'],
        connector: '最後…心裏面覺得…',
        prompt: '結果點樣？天空出現咗咩？佢心情點樣？',
        sampleHint: '最後美美多謝船長伯伯，撐住閃閃發光嘅魔法遮安全上船，仲見到維港彩虹，覺得又開心又安心！'
      }
    ]
  },
  {
    id: 'story-peak-6',
    title: '太平山頂的星光野餐',
    tier: 'advanced',
    level: '進階 · 6格故事',
    panelsCount: 6,
    description: '進階 6 格香港社區冒險故事，考驗描述人物分工合作與解決野餐突發事故嘅完整敍事連貫性！',
    panels: [
      {
        id: 'peak-1',
        order: 1,
        artKey: 'peak-1',
        imageUrl: '',
        elements: ['⏰ 時間', '📍 地點', '👦 人物'],
        connector: '中秋假期下午…',
        prompt: '志豪同表妹喺邊個香港山頂景點準備做咩活動？',
        sampleHint: '中秋假期下午，志豪同表妹帶住野餐籃去到太平山頂魔法花園草地，準備賞風景兼野餐。'
      },
      {
        id: 'peak-2',
        order: 2,
        artKey: 'peak-2',
        imageUrl: '',
        elements: ['⚡ 起因', '😮 感受'],
        connector: '點知攤開張布嗰陣…',
        prompt: '野餐籃入面出咗咩意想不到嘅狀況（貪吃訪客或突發事）？',
        sampleHint: '點知兩隻好奇嘅山頂小雀仔靜雞雞飛過嚟，叼起咗裝住水果餅乾嘅藍色紙袋飛上涼亭頂！表妹驚呼一聲好失望。'
      },
      {
        id: 'peak-3',
        order: 3,
        artKey: 'peak-3',
        imageUrl: '',
        elements: ['💡 計劃'],
        connector: '於是志豪同表妹商量…',
        prompt: '佢哋點樣唔嚇親小動物又可以攞返食物袋（計劃）？',
        sampleHint: '於是志豪決定同表妹合作：唔好大叫嚇走雀仔，而係攞出少少餅碎放喺遠處石檯引開佢哋注意。'
      },
      {
        id: 'peak-4',
        order: 4,
        artKey: 'peak-4',
        imageUrl: '',
        elements: ['🏃 經過（波折）'],
        connector: '不過當雀仔飛開嗰陣…',
        prompt: '點知山頂起咗濃霧／涼亭屋簷仲有咩難題阻止佢哋直接拎到？',
        sampleHint: '不過當雀仔飛去食餅碎，個食物袋卡住喺高高嘅涼亭屋簷上面，志豪伸長手都掂唔到！'
      },
      {
        id: 'peak-5',
        order: 5,
        artKey: 'peak-5',
        imageUrl: '',
        elements: ['🦸 解決經過'],
        connector: '剛巧巡邏嘅園藝姐姐行過…',
        prompt: '點樣向大人求助並一齊解決？食物有冇分返少少給小鳥？',
        sampleHint: '剛巧行過嘅園藝姐姐見到，好有禮貌咁幫佢哋用長柄夾取返食物袋，大家仲放低一碟水果粒畀小鳥做朋友。'
      },
      {
        id: 'peak-6',
        order: 6,
        artKey: 'peak-6',
        imageUrl: '',
        elements: ['🎉 結果', '💖 感受'],
        connector: '到傍晚亮起燈光時…',
        prompt: '野餐最後進行得點樣？望住山下香港景色有咩感想？',
        sampleHint: '到傍晚維港亮起金黃燈海，志豪同表妹開開心心享受野餐，仲學識咗愛護大自然動物，覺得呢個假期特別難忘！'
      }
    ]
  }
];
