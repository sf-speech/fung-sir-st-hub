/**
 * 魔法認讀訓練 v2 — 雙軌制・五層級 ARA 聲旁與形旁義族題庫（27 組／53 字已就緒，14 組即將推出）
 * 自動與 data/word-recognition-bank.json 同步生成
 */
window.WORD_RECOGNITION_BANK = [
  {
    "id": "hu",
    "phonetic": "胡",
    "track": "ARA",
    "araTier": 1,
    "araType": "RC",
    "level": "初小",
    "description": "「胡」聲旁家族題庫準備中，即將上架。",
    "enabledGames": [
      "op_flash",
      "op_listen",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "wu",
        "role": "RC",
        "label": "同音好朋友 wu4"
      }
    ],
    "status": "coming_soon",
    "items": [],
    "baseSound": {
      "jyutping": "wu4",
      "cueWord": "胡"
    }
  },
  {
    "id": "xiang",
    "phonetic": "相",
    "track": "ARA",
    "araTier": 1,
    "araType": "RC",
    "level": "初小",
    "description": "「相」聲旁家族題庫準備中，即將上架。",
    "enabledGames": [
      "op_flash",
      "op_listen",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "soeng",
        "role": "RC",
        "label": "同音好朋友 soeng"
      }
    ],
    "status": "coming_soon",
    "items": [],
    "baseSound": {
      "jyutping": "soeng1",
      "cueWord": "相"
    }
  },
  {
    "id": "chang",
    "phonetic": "長",
    "track": "ARA",
    "araTier": 1,
    "araType": "RC",
    "level": "初小",
    "baseSound": {
      "jyutping": "zoeng2",
      "cueWord": "成長"
    },
    "description": "開關小秘訣：用『成長』個 zoeng2 音做大佬，以下全部都係讀 zoeng！",
    "enabledGames": [
      "op_flash",
      "op_listen",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "zoeng",
        "role": "RC",
        "label": "同音好朋友 zoeng"
      }
    ],
    "status": "ready",
    "items": [
      {
        "char": "張",
        "jyutping": "zoeng1",
        "araRole": "RC",
        "clusterId": "zoeng",
        "structure": "left-right",
        "radical": "弓",
        "radicalMeaning": "同拉開弓箭、打開有關",
        "radicalIcon": "🏹",
        "phonetic": "長",
        "word": "張開",
        "sentence": "早晨起身，我會___開雙眼同爸爸媽媽講早晨。"
      }
    ]
  },
  {
    "id": "ma",
    "phonetic": "馬",
    "track": "ARA",
    "araTier": 1,
    "araType": "RC",
    "level": "初小",
    "description": "「馬」做聲旁讀音非常規律，全部都係 maa 音，只係聲調唔同！",
    "enabledGames": [
      "op_flash",
      "op_listen",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "maa",
        "role": "RC",
        "label": "同音好朋友 maa"
      }
    ],
    "status": "ready",
    "items": [
      {
        "char": "媽",
        "jyutping": "maa1",
        "radical": "女",
        "radicalMeaning": "同女性、家人有關",
        "radicalIcon": "👩",
        "phonetic": "馬",
        "word": "媽媽",
        "sentence": "___媽每晚都會煮好好味嘅餸俾我食。",
        "araRole": "RC",
        "clusterId": "maa",
        "structure": "left-right"
      },
      {
        "char": "嗎",
        "jyutping": "maa3",
        "radical": "口",
        "radicalMeaning": "同說話、疑問語氣有關",
        "radicalIcon": "❓",
        "phonetic": "馬",
        "word": "好嗎",
        "sentence": "你做晒今日嘅功課未呀，可以一齊玩___？",
        "araRole": "RC",
        "clusterId": "maa",
        "structure": "left-right"
      },
      {
        "char": "罵",
        "jyutping": "maa6",
        "radical": "网",
        "radicalMeaning": "同責備、講人有關",
        "radicalIcon": "😠",
        "phonetic": "馬",
        "word": "責罵",
        "sentence": "做錯事要主動認錯，咁大人就唔會___你啦。",
        "araRole": "RC",
        "clusterId": "maa",
        "structure": "top-bottom"
      },
      {
        "char": "碼",
        "jyutping": "maa5",
        "radical": "石",
        "radicalMeaning": "同石頭、記數符號有關",
        "radicalIcon": "🔢",
        "phonetic": "馬",
        "word": "號碼",
        "sentence": "你要記住屋企嘅電話號___，有需要時可以打返去。",
        "araRole": "RC",
        "clusterId": "maa",
        "structure": "left-right"
      },
      {
        "char": "螞",
        "jyutping": "maa5",
        "radical": "虫",
        "radicalMeaning": "同昆蟲有關",
        "radicalIcon": "🐜",
        "phonetic": "馬",
        "word": "螞蟻",
        "sentence": "地下有一排___蟻，合力搬緊一塊餅乾碎。",
        "araRole": "RC",
        "clusterId": "maa",
        "structure": "left-right"
      }
    ]
  },
  {
    "id": "fang",
    "phonetic": "方",
    "track": "ARA",
    "araTier": 1,
    "araType": "RC",
    "level": "初小",
    "description": "「方」家族全部都讀 fong 音，留意形旁係門、手、口定花草！",
    "enabledGames": [
      "op_flash",
      "op_listen",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "fong",
        "role": "RC",
        "label": "同音好朋友 fong"
      }
    ],
    "status": "ready",
    "items": [
      {
        "char": "房",
        "jyutping": "fong4",
        "radical": "戶",
        "radicalMeaning": "同門戶、屋企空間有關",
        "radicalIcon": "🚪",
        "phonetic": "方",
        "word": "房間",
        "sentence": "玩完玩具要執返好，令間___間保持整齊。",
        "araRole": "RC",
        "clusterId": "fong",
        "structure": "surround"
      },
      {
        "char": "放",
        "jyutping": "fong3",
        "radical": "攵",
        "radicalMeaning": "同手部動作、擺低有關",
        "radicalIcon": "🎒",
        "phonetic": "方",
        "word": "放學",
        "sentence": "每日下晝三點半___學，爺爺都會喺校門口接我。",
        "araRole": "RC",
        "clusterId": "fong",
        "structure": "left-right"
      },
      {
        "char": "訪",
        "jyutping": "fong2",
        "radical": "訁",
        "radicalMeaning": "同說話、探望傾計有關",
        "radicalIcon": "🎤",
        "phonetic": "方",
        "word": "探訪",
        "sentence": "今個星期日，我哋會去探___住喺沙田嘅婆婆。",
        "araRole": "RC",
        "clusterId": "fong",
        "structure": "left-right"
      },
      {
        "char": "防",
        "jyutping": "fong4",
        "radical": "阝",
        "radicalMeaning": "同土堆、阻擋保護有關",
        "radicalIcon": "🛡️",
        "phonetic": "方",
        "word": "預防",
        "sentence": "出街前搽定防曬，可以預___皮膚曬傷。",
        "araRole": "RC",
        "clusterId": "fong",
        "structure": "left-right"
      },
      {
        "char": "芳",
        "jyutping": "fong1",
        "radical": "艹",
        "radicalMeaning": "同花草、香氣有關",
        "radicalIcon": "🌸",
        "phonetic": "方",
        "word": "芳香",
        "sentence": "春天公園開滿鮮花，空氣入面充滿___香味。",
        "araRole": "RC",
        "clusterId": "fong",
        "structure": "top-bottom"
      }
    ]
  },
  {
    "id": "cai",
    "phonetic": "采",
    "track": "ARA",
    "araTier": 1,
    "araType": "RC",
    "level": "初小",
    "description": "「采」聲旁家族題庫準備中，即將上架。",
    "enabledGames": [
      "op_flash",
      "op_listen",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "coi",
        "role": "RC",
        "label": "同音好朋友 coi"
      }
    ],
    "status": "coming_soon",
    "items": []
  },
  {
    "id": "yang",
    "phonetic": "羊",
    "track": "ARA",
    "araTier": 1,
    "araType": "RC",
    "level": "初小",
    "description": "「羊」聲旁家族題庫準備中，即將上架。",
    "enabledGames": [
      "op_flash",
      "op_listen",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "joeng",
        "role": "RC",
        "label": "同音好朋友 joeng"
      }
    ],
    "status": "coming_soon",
    "items": []
  },
  {
    "id": "ding",
    "phonetic": "丁",
    "track": "ARA",
    "araTier": 1,
    "araType": "QUASI_RC",
    "level": "初小",
    "description": "「丁」家族讀音全部係 ding，用口、頭、眼定金屬一眼分得出！",
    "enabledGames": [
      "op_flash",
      "op_listen",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "ding",
        "role": "RC",
        "label": "同音好朋友 ding"
      },
      {
        "clusterId": "deng",
        "role": "RIC",
        "label": "口語微調 deng1"
      }
    ],
    "status": "ready",
    "items": [
      {
        "char": "叮",
        "jyutping": "ding1",
        "radical": "口",
        "radicalMeaning": "同口部、聲音有關",
        "radicalIcon": "🦟",
        "phonetic": "丁",
        "word": "叮咬",
        "sentence": "行山唔記得噴蚊怕水，隻手俾蚊___咗兩啖。",
        "araRole": "RC",
        "clusterId": "ding",
        "structure": "left-right"
      },
      {
        "char": "頂",
        "jyutping": "ding2",
        "radical": "頁",
        "radicalMeaning": "同頭部、最高處有關",
        "radicalIcon": "⛰️",
        "phonetic": "丁",
        "word": "山頂",
        "sentence": "我哋搭纜車上山___，可以望晒成個維多利亞港。",
        "araRole": "RC",
        "clusterId": "ding",
        "structure": "left-right"
      },
      {
        "char": "訂",
        "jyutping": "ding6",
        "radical": "訁",
        "radicalMeaning": "同說話、約定有關",
        "radicalIcon": "📅",
        "phonetic": "丁",
        "word": "預訂",
        "sentence": "爸爸預___咗一個士多啤梨蛋糕慶祝母親節。",
        "araRole": "RC",
        "clusterId": "ding",
        "structure": "left-right"
      },
      {
        "char": "盯",
        "jyutping": "ding1",
        "radical": "目",
        "radicalMeaning": "同眼睛、望實有關",
        "radicalIcon": "👀",
        "phonetic": "丁",
        "word": "盯住",
        "sentence": "隻貓仔___實條玩具魚，隨時準備撲過去。",
        "araRole": "RC",
        "clusterId": "ding",
        "structure": "left-right"
      },
      {
        "char": "釘",
        "jyutping": "deng1",
        "radical": "釒",
        "radicalMeaning": "同金屬工具有關",
        "radicalIcon": "🔨",
        "phonetic": "丁",
        "word": "鐵釘",
        "sentence": "爸爸用錘仔將粒鐵___穩穩陣陣咁釘落塊木板。",
        "araRole": "RIC",
        "clusterId": "deng",
        "structure": "left-right"
      }
    ]
  },
  {
    "id": "guo",
    "phonetic": "果",
    "track": "ARA",
    "araTier": 2,
    "araType": "IRC",
    "level": "中小",
    "baseSound": {
      "jyutping": "gwo2",
      "cueWord": "水果"
    },
    "description": "大佬『果』讀 gwo2，但佢班兄弟『課、棵、顆』全部齊聲讀 fo！",
    "enabledGames": [
      "irc_reveal",
      "op_listen",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "fo",
        "role": "IRC",
        "label": "秘密拍檔音 fo"
      },
      {
        "clusterId": "gwo",
        "role": "RIC",
        "label": "跟大佬音 gwo"
      },
      {
        "clusterId": "lo",
        "role": "IRIC",
        "label": "例外音 lo"
      }
    ],
    "status": "ready",
    "items": [
      {
        "char": "課",
        "jyutping": "fo3",
        "araRole": "IRC",
        "clusterId": "fo",
        "structure": "left-right",
        "radical": "訁",
        "radicalMeaning": "同說話、學習功課有關",
        "radicalIcon": "📚",
        "phonetic": "果",
        "word": "上課",
        "sentence": "打鐘啦，大家要快啲返埋位準備上___。"
      }
    ]
  },
  {
    "id": "xiao",
    "phonetic": "肖",
    "track": "ARA",
    "araTier": 2,
    "araType": "IRC",
    "level": "中小",
    "description": "「肖」聲旁家族（大佬 ciu3，兄弟音 siu1）題庫準備中，即將上架。",
    "enabledGames": [
      "irc_reveal",
      "op_listen",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "siu",
        "role": "IRC",
        "label": "秘密拍檔音 siu1"
      },
      {
        "clusterId": "ciu",
        "role": "RIC",
        "label": "跟大佬音 ciu3"
      }
    ],
    "status": "coming_soon",
    "items": [],
    "baseSound": {
      "jyutping": "ciu3",
      "cueWord": "肖"
    }
  },
  {
    "id": "qing",
    "phonetic": "青",
    "track": "ARA",
    "araTier": 3,
    "araType": "RIC_MINOR",
    "level": "初小",
    "description": "「青」做聲旁時，讀音大多帶有 -ing 韻母，睇左邊形旁就可以估到意思！",
    "enabledGames": [
      "sound_sort",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "cing",
        "role": "RC",
        "label": "同音好朋友 cing"
      },
      {
        "clusterId": "zing",
        "role": "RIC",
        "label": "聲母微調 zing"
      }
    ],
    "status": "ready",
    "items": [
      {
        "char": "清",
        "jyutping": "cing1",
        "radical": "氵",
        "radicalMeaning": "同水有關",
        "radicalIcon": "💧",
        "phonetic": "青",
        "word": "清水",
        "sentence": "呢條溪啲水好___澈，見到入面有魚仔游嚟游去。",
        "araRole": "RC",
        "clusterId": "cing",
        "structure": "left-right"
      },
      {
        "char": "晴",
        "jyutping": "cing4",
        "radical": "日",
        "radicalMeaning": "同太陽、天氣有關",
        "radicalIcon": "☀️",
        "phonetic": "青",
        "word": "晴天",
        "sentence": "今日天氣好___朗，我哋一齊去公園放風箏啦！",
        "araRole": "RC",
        "clusterId": "cing",
        "structure": "left-right"
      },
      {
        "char": "請",
        "jyutping": "cing2",
        "radical": "訁",
        "radicalMeaning": "同說話、禮貌有關",
        "radicalIcon": "🗣️",
        "phonetic": "青",
        "word": "請問",
        "sentence": "唔該___問，去圖書館應該點行呀？",
        "araRole": "RC",
        "clusterId": "cing",
        "structure": "left-right"
      },
      {
        "char": "情",
        "jyutping": "cing4",
        "radical": "忄",
        "radicalMeaning": "同心情、感受有關",
        "radicalIcon": "❤️",
        "phonetic": "青",
        "word": "心情",
        "sentence": "收到生日禮物，妹妹今日嘅心___特別開心。",
        "araRole": "RC",
        "clusterId": "cing",
        "structure": "left-right"
      },
      {
        "char": "精",
        "jyutping": "zing1",
        "radical": "米",
        "radicalMeaning": "同細緻、精華有關",
        "radicalIcon": "✨",
        "phonetic": "青",
        "word": "精神",
        "sentence": "尋晚早瞓覺，今朝起身成個人好有___神。",
        "araRole": "RIC",
        "clusterId": "zing",
        "structure": "left-right"
      }
    ]
  },
  {
    "id": "ba",
    "phonetic": "巴",
    "track": "ARA",
    "araTier": 3,
    "araType": "RIC_MINOR",
    "level": "初小",
    "description": "「巴」家族韻母全部係 -aa，聲母會喺 b 同 p 之間切換！",
    "enabledGames": [
      "sound_sort",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "baa",
        "role": "RC",
        "label": "同音好朋友 baa"
      },
      {
        "clusterId": "paa",
        "role": "RIC",
        "label": "送氣對比 paa"
      }
    ],
    "status": "ready",
    "items": [
      {
        "char": "爸",
        "jyutping": "baa1",
        "radical": "父",
        "radicalMeaning": "同爸爸、長輩有關",
        "radicalIcon": "👨",
        "phonetic": "巴",
        "word": "爸爸",
        "sentence": "星期六___爸帶我去單車徑踩單車。",
        "araRole": "RC",
        "clusterId": "baa",
        "structure": "top-bottom"
      },
      {
        "char": "把",
        "jyutping": "baa2",
        "radical": "扌",
        "radicalMeaning": "同手部握住有關",
        "radicalIcon": "✋",
        "phonetic": "巴",
        "word": "門把",
        "sentence": "出面落緊大雨，記得拎多一___遮先好出門口。",
        "araRole": "RC",
        "clusterId": "baa",
        "structure": "left-right"
      },
      {
        "char": "爬",
        "jyutping": "paa4",
        "radical": "爪",
        "radicalMeaning": "同手腳抓地移動有關",
        "radicalIcon": "🧗",
        "phonetic": "巴",
        "word": "爬山",
        "sentence": "隻蝸牛慢慢咁沿住塊樹葉向上___。",
        "araRole": "RIC",
        "clusterId": "paa",
        "structure": "surround"
      },
      {
        "char": "吧",
        "jyutping": "baa6",
        "radical": "口",
        "radicalMeaning": "同說話、建議語氣有關",
        "radicalIcon": "💬",
        "phonetic": "巴",
        "word": "好吧",
        "sentence": "時間唔早啦，我哋一齊返屋企休息___！",
        "araRole": "RC",
        "clusterId": "baa",
        "structure": "left-right"
      },
      {
        "char": "芭",
        "jyutping": "baa1",
        "radical": "艹",
        "radicalMeaning": "同植物、草本有關",
        "radicalIcon": "🩰",
        "phonetic": "巴",
        "word": "芭蕾舞",
        "sentence": "家姐每個星期六都會去學跳___蕾舞。",
        "araRole": "RC",
        "clusterId": "baa",
        "structure": "top-bottom"
      }
    ]
  },
  {
    "id": "zhu",
    "phonetic": "主",
    "track": "ARA",
    "araTier": 3,
    "araType": "RIC_MINOR",
    "level": "中小",
    "description": "「主」家族多數讀 zyu 音，留意「柱」字讀 cyu5 喎！",
    "enabledGames": [
      "sound_sort",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "zyu",
        "role": "RC",
        "label": "同音好朋友 zyu"
      },
      {
        "clusterId": "cyu",
        "role": "RIC",
        "label": "送氣對比 cyu"
      }
    ],
    "status": "ready",
    "items": [
      {
        "char": "住",
        "jyutping": "zyu6",
        "radical": "亻",
        "radicalMeaning": "同人、居住有關",
        "radicalIcon": "🏠",
        "phonetic": "主",
        "word": "居住",
        "sentence": "我同屋企人一齊___喺香港島。",
        "araRole": "RC",
        "clusterId": "zyu",
        "structure": "left-right"
      },
      {
        "char": "注",
        "jyutping": "zyu3",
        "radical": "氵",
        "radicalMeaning": "同水流集中、專心有關",
        "radicalIcon": "🎯",
        "phonetic": "主",
        "word": "注意",
        "sentence": "過馬路嗰陣要___意交通燈，千祈唔好衝紅燈。",
        "araRole": "RC",
        "clusterId": "zyu",
        "structure": "left-right"
      },
      {
        "char": "柱",
        "jyutping": "cyu5",
        "radical": "木",
        "radicalMeaning": "同木頭、支撐物有關",
        "radicalIcon": "🏛️",
        "phonetic": "主",
        "word": "柱子",
        "sentence": "學校有蓋操場有幾條好粗嘅石___。",
        "araRole": "RIC",
        "clusterId": "cyu",
        "structure": "left-right"
      },
      {
        "char": "駐",
        "jyutping": "zyu3",
        "radical": "馬",
        "radicalMeaning": "同馬匹停低、留守有關",
        "radicalIcon": "⛺",
        "phonetic": "主",
        "word": "駐守",
        "sentence": "學校有___校社工同言語治療師幫我哋。",
        "araRole": "RC",
        "clusterId": "zyu",
        "structure": "left-right"
      },
      {
        "char": "蛀",
        "jyutping": "zyu3",
        "radical": "虫",
        "radicalMeaning": "同蟲咬、蛀爛有關",
        "radicalIcon": "🦷",
        "phonetic": "主",
        "word": "蛀牙",
        "sentence": "食完糖記得刷牙，如果唔係好容易會生___牙。",
        "araRole": "RC",
        "clusterId": "zyu",
        "structure": "left-right"
      }
    ]
  },
  {
    "id": "fen",
    "phonetic": "分",
    "track": "ARA",
    "araTier": 3,
    "araType": "RIC_MINOR",
    "level": "中小",
    "description": "「分」家族多數讀 fan 音，「盆」字加咗器皿部（皿）就會變讀 pun4！",
    "enabledGames": [
      "sound_sort",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "fan",
        "role": "RC",
        "label": "同音好朋友 fan"
      },
      {
        "clusterId": "pun",
        "role": "IRIC",
        "label": "變音彩蛋 pun"
      }
    ],
    "status": "ready",
    "items": [
      {
        "char": "粉",
        "jyutping": "fan2",
        "radical": "米",
        "radicalMeaning": "同米磨碎成幼粒有關",
        "radicalIcon": "🧁",
        "phonetic": "分",
        "word": "麵粉",
        "sentence": "整曲奇餅要先準備牛油、雞蛋同埋麵___。",
        "araRole": "RC",
        "clusterId": "fan",
        "structure": "left-right"
      },
      {
        "char": "份",
        "jyutping": "fan6",
        "radical": "亻",
        "radicalMeaning": "同人分得嘅數量有關",
        "radicalIcon": "🎁",
        "phonetic": "分",
        "word": "一份",
        "sentence": "老師派咗一___工作紙，叫我哋返屋企做。",
        "araRole": "RC",
        "clusterId": "fan",
        "structure": "left-right"
      },
      {
        "char": "芬",
        "jyutping": "fan1",
        "radical": "艹",
        "radicalMeaning": "同花草香氣有關",
        "radicalIcon": "💐",
        "phonetic": "分",
        "word": "芬芳",
        "sentence": "行入花店就聞到陣陣___芳嘅花香味。",
        "araRole": "RC",
        "clusterId": "fan",
        "structure": "top-bottom"
      },
      {
        "char": "紛",
        "jyutping": "fan1",
        "radical": "糹",
        "radicalMeaning": "同絲線繁多、熱鬧有關",
        "radicalIcon": "🎉",
        "phonetic": "分",
        "word": "紛紛",
        "sentence": "聽到老師話要派貼紙，同學仔___紛舉起隻手。",
        "araRole": "RC",
        "clusterId": "fan",
        "structure": "left-right"
      },
      {
        "char": "盆",
        "jyutping": "pun4",
        "radical": "皿",
        "radicalMeaning": "同盛載器皿有關",
        "radicalIcon": "🪴",
        "phonetic": "分",
        "word": "花盆",
        "sentence": "我喺露台個小花___入面種咗幾粒綠豆。",
        "araRole": "IRIC",
        "clusterId": "pun",
        "structure": "top-bottom"
      }
    ]
  },
  {
    "id": "piao",
    "phonetic": "票",
    "track": "ARA",
    "araTier": 3,
    "araType": "RIC_MINOR",
    "level": "中小",
    "description": "「票」聲旁家族（piu 與 biu 送氣對比）題庫準備中，即將上架。",
    "enabledGames": [
      "sound_sort",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "piu",
        "role": "RC",
        "label": "同音好朋友 piu"
      },
      {
        "clusterId": "biu",
        "role": "RIC",
        "label": "不送氣對比 biu"
      }
    ],
    "status": "coming_soon",
    "items": []
  },
  {
    "id": "qi",
    "phonetic": "其",
    "track": "ARA",
    "araTier": 4,
    "araType": "RIC_IRIC",
    "level": "中小",
    "description": "「其」雙音軌家族（kei 與 gei/hei/si）題庫準備中，即將上架。",
    "enabledGames": [
      "track_splitter",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "kei",
        "role": "RC",
        "label": "kei 支線"
      },
      {
        "clusterId": "other",
        "role": "IRIC",
        "label": "gei / hei / si 支線"
      }
    ],
    "status": "coming_soon",
    "items": []
  },
  {
    "id": "ke",
    "phonetic": "可",
    "track": "ARA",
    "araTier": 4,
    "araType": "RIC_IRIC",
    "level": "中小",
    "description": "「可」家族大多數讀 ho 音，留意「哥」由兩個「可」疊起讀 go1！",
    "enabledGames": [
      "track_splitter",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "ho",
        "role": "RC",
        "label": "ho 支線"
      },
      {
        "clusterId": "go",
        "role": "IRIC",
        "label": "go 支線"
      }
    ],
    "status": "ready",
    "items": [
      {
        "char": "河",
        "jyutping": "ho4",
        "radical": "氵",
        "radicalMeaning": "同水流、河道有關",
        "radicalIcon": "🏞️",
        "phonetic": "可",
        "word": "河流",
        "sentence": "我哋喺城門___邊一邊散步，一邊睇日落。",
        "araRole": "RC",
        "clusterId": "ho",
        "structure": "left-right"
      },
      {
        "char": "何",
        "jyutping": "ho4",
        "radical": "亻",
        "radicalMeaning": "同人、疑問詞有關",
        "radicalIcon": "❔",
        "phonetic": "可",
        "word": "如何",
        "sentence": "老師教我哋如___用部首去估一個生字嘅意思。",
        "araRole": "RC",
        "clusterId": "ho",
        "structure": "left-right"
      },
      {
        "char": "荷",
        "jyutping": "ho4",
        "radical": "艹",
        "radicalMeaning": "同水生植物、花有關",
        "radicalIcon": "🪷",
        "phonetic": "可",
        "word": "荷花",
        "sentence": "夏天去公園個池塘，見到好多粉紅色嘅___花。",
        "araRole": "RC",
        "clusterId": "ho",
        "structure": "top-bottom"
      },
      {
        "char": "苛",
        "jyutping": "ho1",
        "radical": "艹",
        "radicalMeaning": "同細小嚴格、挑剔有關",
        "radicalIcon": "📏",
        "phonetic": "可",
        "word": "苛刻",
        "sentence": "對自己唔好太___刻，盡咗力就已經好叻仔！",
        "araRole": "RC",
        "clusterId": "ho",
        "structure": "top-bottom"
      },
      {
        "char": "哥",
        "jyutping": "go1",
        "radical": "口",
        "radicalMeaning": "同稱呼、口部有關",
        "radicalIcon": "👦",
        "phonetic": "可",
        "word": "哥哥",
        "sentence": "___哥好錫我，經常會教我做數學功課。",
        "araRole": "IRIC",
        "clusterId": "go",
        "structure": "other"
      }
    ]
  },
  {
    "id": "fan",
    "phonetic": "反",
    "track": "ARA",
    "araTier": 4,
    "araType": "RIC_IRIC",
    "level": "中小",
    "description": "「反」雙音軌家族（faan 與 baan/bun）題庫準備中，即將上架。",
    "enabledGames": [
      "track_splitter",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "faan",
        "role": "RC",
        "label": "faan 支線"
      },
      {
        "clusterId": "other",
        "role": "IRIC",
        "label": "baan / bun 支線"
      }
    ],
    "status": "coming_soon",
    "items": []
  },
  {
    "id": "liang",
    "phonetic": "良",
    "track": "ARA",
    "araTier": 4,
    "araType": "RIC_IRIC",
    "level": "中小",
    "description": "「良」雙音軌家族（loeng 與 long/noeng）題庫準備中，即將上架。",
    "enabledGames": [
      "track_splitter",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "loeng",
        "role": "RC",
        "label": "loeng 支線"
      },
      {
        "clusterId": "other",
        "role": "IRIC",
        "label": "long / noeng 支線"
      }
    ],
    "status": "coming_soon",
    "items": []
  },
  {
    "id": "gu",
    "phonetic": "古",
    "track": "ARA",
    "araTier": 4,
    "araType": "RIC_IRIC",
    "level": "中小",
    "description": "「古」家族韻母都係 -u，聲母會分為 g 音同 f 音兩組！",
    "enabledGames": [
      "track_splitter",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "gu",
        "role": "RC",
        "label": "gu 支線"
      },
      {
        "clusterId": "fu",
        "role": "IRIC",
        "label": "fu 支線"
      }
    ],
    "status": "ready",
    "items": [
      {
        "char": "姑",
        "jyutping": "gu1",
        "radical": "女",
        "radicalMeaning": "同女性親戚有關",
        "radicalIcon": "👩‍🦱",
        "phonetic": "古",
        "word": "姑姐",
        "sentence": "爸爸嘅家姐，我哋要叫佢做___媽或者姑姐。",
        "araRole": "RC",
        "clusterId": "gu",
        "structure": "left-right"
      },
      {
        "char": "故",
        "jyutping": "gu3",
        "radical": "攵",
        "radicalMeaning": "同事情、過往有關",
        "radicalIcon": "📖",
        "phonetic": "古",
        "word": "故事",
        "sentence": "每晚臨瞓前，我都鍾意聽媽媽講___事。",
        "araRole": "RC",
        "clusterId": "gu",
        "structure": "left-right"
      },
      {
        "char": "估",
        "jyutping": "gu2",
        "radical": "亻",
        "radicalMeaning": "同人去猜測有關",
        "radicalIcon": "🤔",
        "phonetic": "古",
        "word": "估計",
        "sentence": "你___下我隻手後面收埋咗啲乜嘢？",
        "araRole": "RC",
        "clusterId": "gu",
        "structure": "left-right"
      },
      {
        "char": "枯",
        "jyutping": "fu1",
        "radical": "木",
        "radicalMeaning": "同樹木乾枯有關",
        "radicalIcon": "🍂",
        "phonetic": "古",
        "word": "枯葉",
        "sentence": "秋天一到，地下鋪滿咗好多黃色嘅___葉。",
        "araRole": "IRIC",
        "clusterId": "fu",
        "structure": "left-right"
      },
      {
        "char": "苦",
        "jyutping": "fu2",
        "radical": "艹",
        "radicalMeaning": "同草藥、味道有關",
        "radicalIcon": "🍵",
        "phonetic": "古",
        "word": "苦瓜",
        "sentence": "呢碗涼茶雖然有啲___，但飲完可以清熱氣。",
        "araRole": "IRIC",
        "clusterId": "fu",
        "structure": "top-bottom"
      }
    ]
  },
  {
    "id": "bao",
    "phonetic": "包",
    "track": "ARA",
    "araTier": 4,
    "araType": "RIC_IRIC",
    "level": "中小",
    "description": "「包」家族多數讀 -aau 韻母，記住「抱」字係變音小驚喜！",
    "enabledGames": [
      "track_splitter",
      "os_combine",
      "ps_fill"
    ],
    "soundClusters": [
      {
        "clusterId": "baau",
        "role": "RC",
        "label": "baau 支線"
      },
      {
        "clusterId": "paau",
        "role": "RIC",
        "label": "paau 支線"
      },
      {
        "clusterId": "pou",
        "role": "IRIC",
        "label": "pou 支線"
      }
    ],
    "status": "ready",
    "items": [
      {
        "char": "飽",
        "jyutping": "baau2",
        "radical": "飠",
        "radicalMeaning": "同食物有關",
        "radicalIcon": "🍚",
        "phonetic": "包",
        "word": "食飽",
        "sentence": "我食咗兩大碗飯，個肚好___呀！",
        "araRole": "RC",
        "clusterId": "baau",
        "structure": "left-right"
      },
      {
        "char": "跑",
        "jyutping": "paau2",
        "radical": "⻊",
        "radicalMeaning": "同腳、動作有關",
        "radicalIcon": "🏃",
        "phonetic": "包",
        "word": "跑步",
        "sentence": "運動會嗰日，小明___步拎咗第一名。",
        "araRole": "RIC",
        "clusterId": "paau",
        "structure": "left-right"
      },
      {
        "char": "炮",
        "jyutping": "paau3",
        "radical": "火",
        "radicalMeaning": "同火藥、燃燒有關",
        "radicalIcon": "🧨",
        "phonetic": "包",
        "word": "鞭炮",
        "sentence": "農曆新年睇到煙花同鞭___，感覺好熱鬧。",
        "araRole": "RIC",
        "clusterId": "paau",
        "structure": "left-right"
      },
      {
        "char": "泡",
        "jyutping": "pou5",
        "radical": "氵",
        "radicalMeaning": "同水、液體有關",
        "radicalIcon": "🫧",
        "phonetic": "包",
        "word": "泡泡",
        "sentence": "細佬喺公園吹咗好多彩色肥皂___。",
        "araRole": "IRIC",
        "clusterId": "pou",
        "structure": "left-right"
      },
      {
        "char": "抱",
        "jyutping": "pou5",
        "radical": "扌",
        "radicalMeaning": "同手部動作有關",
        "radicalIcon": "🤗",
        "phonetic": "包",
        "word": "擁抱",
        "sentence": "BB 喊緊，媽媽即刻走過去___住佢。",
        "araRole": "IRIC",
        "clusterId": "pou",
        "structure": "left-right"
      }
    ]
  },
  {
    "id": "bai",
    "phonetic": "白",
    "track": "SEMANTIC_ONLY",
    "araTier": 0,
    "araType": "IRIC_DOMINANT",
    "level": "全小學詞彙",
    "trapWarning": "⚠️ 防伏提示：『白』家族讀音分散！記住直接睇部首估意思，唔好亂估！",
    "description": "純形義辨析家族：題庫準備中，即將上架。",
    "enabledGames": [
      "trap_alert",
      "radical_match",
      "whole_word_context"
    ],
    "soundClusters": [],
    "status": "coming_soon",
    "items": []
  },
  {
    "id": "ye",
    "phonetic": "也",
    "track": "SEMANTIC_ONLY",
    "araTier": 0,
    "araType": "IRIC_DOMINANT",
    "level": "全小學詞彙",
    "trapWarning": "⚠️ 防伏提示：『也』家族喺廣東話幾乎冇字跟佢讀 jaa！記住睇形旁估意思，唔好靠『也』估音！",
    "description": "純形義辨析家族：用唔同部首分辨人物、地方、水池同動作。",
    "enabledGames": [
      "trap_alert",
      "radical_match",
      "whole_word_context"
    ],
    "soundClusters": [],
    "status": "ready",
    "items": [
      {
        "char": "池",
        "jyutping": "ci4",
        "araRole": "IRIC",
        "clusterId": "other",
        "structure": "left-right",
        "radical": "氵",
        "radicalMeaning": "同水、池塘有關",
        "radicalIcon": "🏊",
        "phonetic": "也",
        "word": "泳池",
        "sentence": "夏天最開心係去泳___遊水消暑。"
      }
    ]
  },
  {
    "id": "zhan",
    "phonetic": "占",
    "track": "SEMANTIC_ONLY",
    "araTier": 0,
    "araType": "IRIC_DOMINANT",
    "level": "全小學詞彙",
    "trapWarning": "⚠️ 防伏提示：『占』家族讀音各有不同！唔好靠聲旁亂估，直接用部首記住意思！",
    "description": "純形義辨析家族：題庫準備中，即將上架。",
    "enabledGames": [
      "trap_alert",
      "radical_match",
      "whole_word_context"
    ],
    "soundClusters": [],
    "status": "coming_soon",
    "items": []
  },
  {
    "id": "ge",
    "phonetic": "各",
    "track": "SEMANTIC_ONLY",
    "araTier": 0,
    "araType": "IRIC_DOMINANT",
    "level": "全小學詞彙",
    "trapWarning": "⚠️ 防伏提示：『各』家族個個讀音都唔同！唔好估 gok！",
    "description": "純形義辨析家族：題庫準備中，即將上架。",
    "enabledGames": [
      "trap_alert",
      "radical_match",
      "whole_word_context"
    ],
    "soundClusters": [],
    "status": "coming_soon",
    "items": []
  },
  {
    "id": "si",
    "phonetic": "寺",
    "track": "SEMANTIC_ONLY",
    "araTier": 0,
    "araType": "IRIC_DOMINANT",
    "level": "全小學詞彙",
    "trapWarning": "⚠️ 防伏提示：『寺』家族讀音分散！記住純睇部首估意思，唔好靠聲旁估音！",
    "description": "純形義辨析家族：題庫準備中，即將上架。",
    "enabledGames": [
      "trap_alert",
      "radical_match",
      "whole_word_context"
    ],
    "soundClusters": [],
    "status": "coming_soon",
    "items": []
  },
  {
    "id": "jing",
    "phonetic": "京",
    "track": "SEMANTIC_ONLY",
    "araTier": 0,
    "araType": "IRIC_DOMINANT",
    "level": "全小學詞彙",
    "trapWarning": "⚠️ 防伏提示：『京』家族讀音各有變化！記住直接睇形旁記整詞意思！",
    "description": "純形義辨析家族：題庫準備中，即將上架。",
    "enabledGames": [
      "trap_alert",
      "radical_match",
      "whole_word_context"
    ],
    "soundClusters": [],
    "status": "coming_soon",
    "items": []
  }
];
