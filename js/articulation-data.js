/**
 * 馮Sir魔法言語小天地 v3.2 — 8 組香港粵語發音訓練庫 × 6 級臨床進階 × 每級 5 題（共 240 題）
 * L1 單音 (CV) → L2 單字 → L3 雙字詞（詞首）→ L4 雙字詞（詞尾）→ L5 句子 → L6 篇章
 * 全數配備口腔側面舌位圖示、音韻意識目標字辨識互動、以及每題 5 次練習計數器。
 */
window.FUNG_ARTICULATION_GROUPS = [
  {
    "id": "g-initial",
    "code": "/g-/",
    "name": "家家音",
    "badge": "舌根音",
    "accent": "sky",
    "tongueKey": "tongue_g",
    "tip": "舌頭後方輕輕升起，輕觸軟顎（上顎後方）；舌尖平放在下門牙後面，不要頂住上門牙，發出清脆的「咕」音！",
    "levels": [
      {
        "key": "cv",
        "shortLabel": "L1 單音",
        "label": "L1 單音 (CV)",
        "requiresAwareness": false,
        "items": [
          {
            "id": "g-cv-1",
            "text": "加",
            "jyutping": "gaa1",
            "emoji": "➕",
            "speechText": "加",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "g-cv-2",
            "text": "機",
            "jyutping": "gei1",
            "emoji": "✈️",
            "speechText": "機",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "g-cv-3",
            "text": "姑",
            "jyutping": "gu1",
            "emoji": "🍄",
            "speechText": "姑",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "g-cv-4",
            "text": "高",
            "jyutping": "gou1",
            "emoji": "🗼",
            "speechText": "高",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "g-cv-5",
            "text": "歌",
            "jyutping": "go1",
            "emoji": "🎵",
            "speechText": "歌",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "char",
        "shortLabel": "L2 單字",
        "label": "L2 單字",
        "requiresAwareness": false,
        "items": [
          {
            "id": "g-ch-1",
            "text": "雞",
            "jyutping": "gai1",
            "foilWord": "低",
            "emoji": "🐔",
            "sentence": "早晨農莊裏有一隻精神奕奕的公雞。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "g-ch-2",
            "text": "狗",
            "jyutping": "gau2",
            "foilWord": "斗",
            "emoji": "🐶",
            "sentence": "草地上有一隻活潑可愛的小狗。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "g-ch-3",
            "text": "糕",
            "jyutping": "gou1",
            "foilWord": "刀",
            "emoji": "🎂",
            "sentence": "阿姨送了一塊香滑的芝麻糕。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "g-ch-4",
            "text": "哥",
            "jyutping": "go1",
            "foilWord": "多",
            "emoji": "👦",
            "sentence": "每天放學，我和哥哥一起回家。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "g-ch-5",
            "text": "鏡",
            "jyutping": "geng3",
            "foilWord": "訂",
            "emoji": "🪞",
            "sentence": "出門前，我在鏡子前整理好校服。",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "word-head",
        "shortLabel": "L3 詞首",
        "label": "L3 雙字詞（詞首）",
        "requiresAwareness": true,
        "items": [
          {
            "id": "g-wh-1",
            "text": "雞蛋",
            "jyutping": "gai1 daan2",
            "targetIndices": [
              0
            ],
            "emoji": "🥚",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "低蛋",
            "sentence": "今天早餐我吃了一隻暖呼呼的雞蛋。"
          },
          {
            "id": "g-wh-2",
            "text": "公園",
            "jyutping": "gung1 jyun2",
            "targetIndices": [
              0
            ],
            "emoji": "🌳",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "冬園",
            "sentence": "週末爸爸帶我到社區公園玩滑梯。"
          },
          {
            "id": "g-wh-3",
            "text": "街市",
            "jyutping": "gaai1 si5",
            "targetIndices": [
              0
            ],
            "emoji": "🥬",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "帶市",
            "sentence": "媽媽早上到街市購買新鮮蔬菜。"
          },
          {
            "id": "g-wh-4",
            "text": "腳印",
            "jyutping": "goek3 jan3",
            "targetIndices": [
              0
            ],
            "emoji": "👣",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "桌印",
            "sentence": "沙灘上留下一串整齊的小腳印。"
          },
          {
            "id": "g-wh-5",
            "text": "家人",
            "jyutping": "gaa1 jan4",
            "targetIndices": [
              0
            ],
            "emoji": "👨‍👩‍👧",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "達人",
            "sentence": "假日我和家人一起到海濱散步。"
          }
        ]
      },
      {
        "key": "word-tail",
        "shortLabel": "L4 詞尾",
        "label": "L4 雙字詞（詞尾）",
        "requiresAwareness": true,
        "items": [
          {
            "id": "g-wt-1",
            "text": "蛋糕",
            "jyutping": "daan6 gou1",
            "targetIndices": [
              1
            ],
            "emoji": "🎂",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "蛋刀",
            "sentence": "生日那天，我切了一個香甜的芒果蛋糕。"
          },
          {
            "id": "g-wt-2",
            "text": "小狗",
            "jyutping": "siu2 gau2",
            "targetIndices": [
              1
            ],
            "emoji": "🐶",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "小斗",
            "sentence": "放學後，我到樓下草地陪伴小狗。"
          },
          {
            "id": "g-wt-3",
            "text": "眼鏡",
            "jyutping": "ngaan5 geng2",
            "targetIndices": [
              1
            ],
            "emoji": "👓",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "眼訂",
            "sentence": "馮Sir戴着一副圓圓的眼鏡。"
          },
          {
            "id": "g-wt-4",
            "text": "手工",
            "jyutping": "sau2 gung1",
            "targetIndices": [
              1
            ],
            "emoji": "✂️",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "手冬",
            "sentence": "視藝課上，我製作了一個動物紙手工。"
          },
          {
            "id": "g-wt-5",
            "text": "唱歌",
            "jyutping": "coeng3 go1",
            "targetIndices": [
              1
            ],
            "emoji": "🎤",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "唱多",
            "sentence": "音樂課時，全班同學一起開心唱歌。"
          }
        ]
      },
      {
        "key": "sentence",
        "shortLabel": "L5 句子",
        "label": "L5 句子",
        "requiresAwareness": true,
        "items": [
          {
            "id": "g-st-1",
            "text": "小明去公園看小狗。",
            "jyutping": "siu2 ming4 heoi3 gung1 jyun2 hon3 siu2 gau2",
            "targetIndices": [
              3,
              7
            ],
            "emoji": "🌳",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "g-st-2",
            "text": "哥哥買了香甜的蛋糕。",
            "jyutping": "go1 go1 maai5 liu5 hoeng1 tim4 dik1 daan6 gou1",
            "targetIndices": [
              0,
              1,
              8
            ],
            "emoji": "🎂",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "g-st-3",
            "text": "媽媽在街市買了新鮮雞蛋。",
            "jyutping": "maa1 maa1 zoi6 gaai1 si5 maai5 liu5 san1 sin1 gai1 daan2",
            "targetIndices": [
              3,
              9
            ],
            "emoji": "🥚",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "g-st-4",
            "text": "我們和家人一起開心地唱歌。",
            "jyutping": "ngo5 mun4 wo4 gaa1 jan4 jat1 cai4 hoi1 sam1 dei6 coeng3 go1",
            "targetIndices": [
              3,
              11
            ],
            "emoji": "🎤",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "g-st-5",
            "text": "戴眼鏡的同學在製作紙手工。",
            "jyutping": "daai3 ngaan5 geng2 dik1 tung4 hok6 zoi6 zai3 zok3 zi2 sau2 gung1",
            "targetIndices": [
              2,
              11
            ],
            "emoji": "✂️",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "passage",
        "shortLabel": "L6 篇章",
        "label": "L6 篇章",
        "requiresAwareness": true,
        "items": [
          {
            "id": "g-ps-1",
            "text": "星期日早上，爸爸帶我到公園看小狗。走到街市門口，哥哥戴着眼鏡買蛋糕，大家一起分享！",
            "jyutping": "篇章一：公園遇見哥哥買蛋糕",
            "targetIndices": [
              11,
              15,
              19,
              24,
              25,
              29,
              32
            ],
            "emoji": "📖",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "g-ps-2",
            "text": "下午我和家人去海邊散步。沙灘上有一串小腳印，微風吹來，我們一起在海旁開心地唱歌。",
            "jyutping": "篇章二：海邊散步唱歌",
            "targetIndices": [
              4,
              19,
              38
            ],
            "emoji": "🌊",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "g-ps-3",
            "text": "視藝課上，老師教我們做紙手工。我摺了一隻可愛的小狗和一隻小雞，放進禮物盒送給哥哥。",
            "jyutping": "篇章三：視藝課紙手工",
            "targetIndices": [
              13,
              24,
              29,
              38,
              39
            ],
            "emoji": "🎨",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "g-ps-4",
            "text": "早晨媽媽去街市買新鮮雞蛋。回家後，她為我們烘焙香噴噴的蛋糕，滿屋都是溫暖的香氣！",
            "jyutping": "篇章四：香氣四溢的早餐",
            "targetIndices": [
              5,
              10,
              28
            ],
            "emoji": "🧁",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "g-ps-5",
            "text": "晴朗的下午，小美戴上眼鏡，坐在公園長椅上看圖書。樹上的小鳥輕輕唱歌，讓她非常放鬆。",
            "jyutping": "篇章五：公園閱讀時光",
            "targetIndices": [
              11,
              15,
              32
            ],
            "emoji": "🌳",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      }
    ]
  },
  {
    "id": "z-initial",
    "code": "/z-/",
    "name": "吱吱音",
    "badge": "齒齦塞擦音",
    "accent": "sun",
    "tongueKey": "tongue_z",
    "tip": "上下門牙輕輕合攏微笑，舌尖收在門牙後面（不要伸出牙齒外），輕輕發出清晰短促的「吱」音！",
    "levels": [
      {
        "key": "cv",
        "shortLabel": "L1 單音",
        "label": "L1 單音 (CV)",
        "requiresAwareness": false,
        "items": [
          {
            "id": "z-cv-1",
            "text": "遮",
            "jyutping": "ze1",
            "emoji": "☂️",
            "speechText": "遮",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "z-cv-2",
            "text": "朱",
            "jyutping": "zyu1",
            "emoji": "🐷",
            "speechText": "朱",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "z-cv-3",
            "text": "租",
            "jyutping": "zou1",
            "emoji": "🏠",
            "speechText": "租",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "z-cv-4",
            "text": "知",
            "jyutping": "zi1",
            "emoji": "💡",
            "speechText": "知",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "z-cv-5",
            "text": "渣",
            "jyutping": "zaa1",
            "emoji": "✨",
            "speechText": "渣",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "char",
        "shortLabel": "L2 單字",
        "label": "L2 單字",
        "requiresAwareness": false,
        "items": [
          {
            "id": "z-ch-1",
            "text": "豬",
            "jyutping": "zyu1",
            "foilWord": "書",
            "emoji": "🐷",
            "sentence": "故事書裏有一隻粉紅色的開心小豬。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "z-ch-2",
            "text": "鐘",
            "jyutping": "zung1",
            "foilWord": "鬆",
            "emoji": "⏰",
            "sentence": "課室前方掛着一個準時運行的時鐘。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "z-ch-3",
            "text": "汁",
            "jyutping": "zap1",
            "foilWord": "濕",
            "emoji": "🧃",
            "sentence": "夏天喝一杯鮮榨橙汁非常解渴。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "z-ch-4",
            "text": "左",
            "jyutping": "zo2",
            "foilWord": "鎖",
            "emoji": "⬅️",
            "sentence": "過馬路前要先看右方，再看左方。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "z-ch-5",
            "text": "紙",
            "jyutping": "zi2",
            "foilWord": "詩",
            "emoji": "📄",
            "sentence": "我拿出一張潔白的畫紙畫風景。",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "word-head",
        "shortLabel": "L3 詞首",
        "label": "L3 雙字詞（詞首）",
        "requiresAwareness": true,
        "items": [
          {
            "id": "z-wh-1",
            "text": "紙巾",
            "jyutping": "zi2 gan1",
            "targetIndices": [
              0
            ],
            "emoji": "🧻",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "詩巾",
            "sentence": "吃完茶餐廳蛋撻後，記得用紙巾抹嘴。"
          },
          {
            "id": "z-wh-2",
            "text": "早餐",
            "jyutping": "zou2 caan1",
            "targetIndices": [
              0
            ],
            "emoji": "🥐",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "掃餐",
            "sentence": "每天上學前，我都會吃營養豐富的早餐。"
          },
          {
            "id": "z-wh-3",
            "text": "左手",
            "jyutping": "zo2 sau2",
            "targetIndices": [
              0
            ],
            "emoji": "✋",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "鎖手",
            "sentence": "我用左手按穩畫紙，再細心填上顏色。"
          },
          {
            "id": "z-wh-4",
            "text": "足球",
            "jyutping": "zuk1 kau4",
            "targetIndices": [
              0
            ],
            "emoji": "⚽",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "宿球",
            "sentence": "小息時，我和同學在操場上踢足球。"
          },
          {
            "id": "z-wh-5",
            "text": "字典",
            "jyutping": "zi6 din2",
            "targetIndices": [
              0
            ],
            "emoji": "📘",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "試典",
            "sentence": "遇到生字時，我會主動查閱中文小字典。"
          }
        ]
      },
      {
        "key": "word-tail",
        "shortLabel": "L4 詞尾",
        "label": "L4 雙字詞（詞尾）",
        "requiresAwareness": true,
        "items": [
          {
            "id": "z-wt-1",
            "text": "小豬",
            "jyutping": "siu2 zyu1",
            "targetIndices": [
              1
            ],
            "emoji": "🐷",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "小書",
            "sentence": "農場裏有三隻圓滾滾的粉紅小豬。"
          },
          {
            "id": "z-wt-2",
            "text": "香蕉",
            "jyutping": "hoeng1 ziu1",
            "targetIndices": [
              1
            ],
            "emoji": "🍌",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "香燒",
            "sentence": "小猴子最喜歡吃黃澄澄的香蕉。"
          },
          {
            "id": "z-wt-3",
            "text": "時鐘",
            "jyutping": "si4 zung1",
            "targetIndices": [
              1
            ],
            "emoji": "⏰",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "時鬆",
            "sentence": "牆上的時鐘滴答滴答地走着。"
          },
          {
            "id": "z-wt-4",
            "text": "果汁",
            "jyutping": "gwo2 zap1",
            "targetIndices": [
              1
            ],
            "emoji": "🧃",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "果濕",
            "sentence": "冰涼的鮮橙果汁味道十分香甜。"
          },
          {
            "id": "z-wt-5",
            "text": "筷子",
            "jyutping": "faai3 zi2",
            "targetIndices": [
              1
            ],
            "emoji": "🥢",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "筷詩",
            "sentence": "晚飯前，我主動幫媽媽擺放筷子。"
          }
        ]
      },
      {
        "key": "sentence",
        "shortLabel": "L5 句子",
        "label": "L5 句子",
        "requiresAwareness": true,
        "items": [
          {
            "id": "z-st-1",
            "text": "爸爸購買了香蕉和果汁。",
            "jyutping": "baa1 baa1 kau3 maai5 liu5 hoeng1 ziu1 wo4 gwo2 zap1",
            "targetIndices": [
              6,
              9
            ],
            "emoji": "🍌",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "z-st-2",
            "text": "桌上放着紙巾和時鐘。",
            "jyutping": "coek3 soeng6 fong3 zoek6 zi2 gan1 wo4 si4 zung1",
            "targetIndices": [
              4,
              8
            ],
            "emoji": "⏰",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "z-st-3",
            "text": "弟弟用左手拿足球，看見粉紅小豬。",
            "jyutping": "dai4 dai2 jung6 zo2 sau2 naa4 zuk1 kau4",
            "targetIndices": [
              3,
              6,
              14
            ],
            "emoji": "⚽",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "z-st-4",
            "text": "吃早餐前，我整齊地放好筷子。",
            "jyutping": "hek3 zou2 caan1 cin4 ngo5 zing2 cai4 dei6 fong3 hou2 faai3 zi2",
            "targetIndices": [
              1,
              12
            ],
            "emoji": "🥢",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "z-st-5",
            "text": "妹妹打開字典，又用左手翻開書頁。",
            "jyutping": "mui4 mui2 daa2 hoi1 zi6 din2",
            "targetIndices": [
              4,
              9
            ],
            "emoji": "📘",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "passage",
        "shortLabel": "L6 篇章",
        "label": "L6 篇章",
        "requiresAwareness": true,
        "items": [
          {
            "id": "z-ps-1",
            "text": "每天清早，我帶着紙巾出門踢足球。中途口渴時喝杯橙汁和吃香蕉，看見牆邊時鐘才發現快要回家了！",
            "jyutping": "篇章一：球場小息喝果汁",
            "targetIndices": [
              3,
              8,
              13,
              16,
              24,
              28,
              35
            ],
            "emoji": "📖",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "z-ps-2",
            "text": "星期六早餐時間，我幫家人排好筷子和紙巾。桌上有新鮮果汁和香蕉，大家吃得非常滿足。",
            "jyutping": "篇章二：豐富的家庭早餐",
            "targetIndices": [
              3,
              15,
              17,
              26,
              29
            ],
            "emoji": "🥐",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "z-ps-3",
            "text": "中文課上，我把字典放在左手邊。抬頭看看課室時鐘，還剩下十分鐘便可以完成習作。",
            "jyutping": "篇章三：認真查字典",
            "targetIndices": [
              7,
              11,
              22
            ],
            "emoji": "📘",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "z-ps-4",
            "text": "圖畫書裏的小豬很喜歡踢足球。每次比賽後，牠都會喝一杯香甜果汁，再吃一條黃色香蕉。",
            "jyutping": "篇章四：愛運動的小豬",
            "targetIndices": [
              6,
              11,
              29,
              38
            ],
            "emoji": "🐷",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "z-ps-5",
            "text": "午後陽光溫暖，弟弟用左手拿好小紙巾，細心擦乾淨飯桌上的筷子，成為家中的小幫手！",
            "jyutping": "篇章五：懂事的小幫手",
            "targetIndices": [
              10,
              15,
              28
            ],
            "emoji": "✨",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      }
    ]
  },
  {
    "id": "d-initial",
    "code": "/d-/",
    "name": "打打音",
    "badge": "舌尖前音",
    "accent": "sky",
    "tongueKey": "tongue_d",
    "tip": "舌尖輕輕升起，有力地輕拍上門牙後方的牙肉（齒齦），好像敲打小鼓「打、打、打」般清脆！",
    "levels": [
      {
        "key": "cv",
        "shortLabel": "L1 單音",
        "label": "L1 單音 (CV)",
        "requiresAwareness": false,
        "items": [
          {
            "id": "d-cv-1",
            "text": "打",
            "jyutping": "daa2",
            "emoji": "🥁",
            "speechText": "打",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "d-cv-2",
            "text": "多",
            "jyutping": "do1",
            "emoji": "✨",
            "speechText": "多",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "d-cv-3",
            "text": "都",
            "jyutping": "dou1",
            "emoji": "🏙️",
            "speechText": "都",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "d-cv-4",
            "text": "地",
            "jyutping": "dei6",
            "emoji": "🌍",
            "speechText": "地",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "d-cv-5",
            "text": "低",
            "jyutping": "dai1",
            "emoji": "⬇️",
            "speechText": "低",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "char",
        "shortLabel": "L2 單字",
        "label": "L2 單字",
        "requiresAwareness": false,
        "items": [
          {
            "id": "d-ch-1",
            "text": "豆",
            "jyutping": "dau6",
            "foilWord": "狗",
            "emoji": "🫘",
            "sentence": "這碗甜豆花香滑又溫暖。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "d-ch-2",
            "text": "刀",
            "jyutping": "dou1",
            "foilWord": "高",
            "emoji": "🔪",
            "sentence": "廚師安全地切好新鮮蘋果。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "d-ch-3",
            "text": "燈",
            "jyutping": "dang1",
            "foilWord": "更",
            "emoji": "💡",
            "sentence": "晚上書桌上亮着一盞暖黃小燈。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "d-ch-4",
            "text": "碟",
            "jyutping": "dip6",
            "foilWord": "葉",
            "emoji": "🍽️",
            "sentence": "餐桌上放好一隻潔白的瓷碟。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "d-ch-5",
            "text": "蛋",
            "jyutping": "daan2",
            "foilWord": "站",
            "emoji": "🥚",
            "sentence": "媽媽在廚房煮了營養雞蛋。",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "word-head",
        "shortLabel": "L3 詞首",
        "label": "L3 雙字詞（詞首）",
        "requiresAwareness": true,
        "items": [
          {
            "id": "d-wh-1",
            "text": "蛋撻",
            "jyutping": "daan6 taat1",
            "targetIndices": [
              0
            ],
            "emoji": "🥧",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "站撻",
            "sentence": "旺角餅店新鮮出爐的蛋撻十分香脆。"
          },
          {
            "id": "d-wh-2",
            "text": "單車",
            "jyutping": "daan1 ce1",
            "targetIndices": [
              0
            ],
            "emoji": "🚲",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "山車",
            "sentence": "星期日爸爸陪我到海濱公園踏單車。"
          },
          {
            "id": "d-wh-3",
            "text": "電腦",
            "jyutping": "din6 nou5",
            "targetIndices": [
              0
            ],
            "emoji": "💻",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "見腦",
            "sentence": "我使用平板電腦跟隨馮Sir練習發音。"
          },
          {
            "id": "d-wh-4",
            "text": "豆漿",
            "jyutping": "dau6 zoeng1",
            "targetIndices": [
              0
            ],
            "emoji": "🥛",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "狗漿",
            "sentence": "早餐喝一杯溫暖的甜豆漿非常舒服。"
          },
          {
            "id": "d-wh-5",
            "text": "大象",
            "jyutping": "daai6 zoeng6",
            "targetIndices": [
              0
            ],
            "emoji": "🐘",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "蓋象",
            "sentence": "繪本裏有一隻友善而強壯的大象。"
          }
        ]
      },
      {
        "key": "word-tail",
        "shortLabel": "L4 詞尾",
        "label": "L4 雙字詞（詞尾）",
        "requiresAwareness": true,
        "items": [
          {
            "id": "d-wt-1",
            "text": "蝴蝶",
            "jyutping": "wu4 dip6",
            "targetIndices": [
              1
            ],
            "emoji": "🦋",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "胡葉",
            "sentence": "山頂花園有一隻七彩繽紛的小蝴蝶。"
          },
          {
            "id": "d-wt-2",
            "text": "雨點",
            "jyutping": "jyu5 dim2",
            "targetIndices": [
              1
            ],
            "emoji": "💧",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "雨閃",
            "sentence": "小雨點輕輕滴落在翠綠的樹葉上。"
          },
          {
            "id": "d-wt-3",
            "text": "花朵",
            "jyutping": "faa1 do2",
            "targetIndices": [
              1
            ],
            "emoji": "🌸",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "花果",
            "sentence": "春天的公園開滿鮮豔芳香的花朵。"
          },
          {
            "id": "d-wt-4",
            "text": "書袋",
            "jyutping": "syu1 doi2",
            "targetIndices": [
              1
            ],
            "emoji": "🎒",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "書海",
            "sentence": "每晚睡前，我會自行整理好小書袋。"
          },
          {
            "id": "d-wt-5",
            "text": "雞蛋",
            "jyutping": "gai1 daan2",
            "targetIndices": [
              1
            ],
            "emoji": "🥚",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "雞站",
            "sentence": "健康早餐裏有麵包和烚雞蛋。"
          }
        ]
      },
      {
        "key": "sentence",
        "shortLabel": "L5 句子",
        "label": "L5 句子",
        "requiresAwareness": true,
        "items": [
          {
            "id": "d-st-1",
            "text": "早晨我吃蛋撻和喝豆漿。",
            "jyutping": "zou2 san4 ngo5 hek3 daan6 taat1 wo4 hot3 dau6 zoeng1",
            "targetIndices": [
              4,
              8
            ],
            "emoji": "🥧",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "d-st-2",
            "text": "公園花朵上面停着蝴蝶。",
            "jyutping": "gung1 jyun2 faa1 do2 soeng6 min6 ting4 zoek6 wu4 dip6",
            "targetIndices": [
              3,
              9
            ],
            "emoji": "🦋",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "d-st-3",
            "text": "哥哥踏單車去學習電腦。",
            "jyutping": "go1 go1 daap6 daan1 ce1 heoi3 hok6 zaap6 din6 nou5",
            "targetIndices": [
              3,
              8
            ],
            "emoji": "🚲",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "d-st-4",
            "text": "繪本裏的大象背着小書袋。",
            "jyutping": "kui2 bun2 leoi5 dik1 daai6 zoeng6 bui3 zoek6 siu2 syu1 doi2",
            "targetIndices": [
              4,
              10
            ],
            "emoji": "🐘",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "d-st-5",
            "text": "窗外飄落小雨點，桌上有香滑雞蛋。",
            "jyutping": "coeng1 ngoi6 piu1 lok6 siu2 jyu5 dim2",
            "targetIndices": [
              6,
              14
            ],
            "emoji": "💧",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "passage",
        "shortLabel": "L6 篇章",
        "label": "L6 篇章",
        "requiresAwareness": true,
        "items": [
          {
            "id": "d-ps-1",
            "text": "星期天早上，哥哥背起書袋踏單車出公園。天空飄落小雨點，花朵旁有美麗的蝴蝶。回家後，媽媽預備了蛋撻與熱豆漿，哥哥開心打開電腦畫畫！",
            "jyutping": "篇章一：公園踏單車賞蝴蝶",
            "targetIndices": [
              11,
              13,
              25,
              28,
              35,
              46,
              50,
              57,
              59
            ],
            "emoji": "📖",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "d-ps-2",
            "text": "早上我吃過雞蛋和熱豆漿，便背上書袋上學去。課堂上，老師用電腦展示了大象的有趣影片。",
            "jyutping": "篇章二：有趣的自然課",
            "targetIndices": [
              6,
              9,
              16,
              28,
              33
            ],
            "emoji": "🐘",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "d-ps-3",
            "text": "雨後花園非常清新，花朵上還留着透明的小雨點。一隻藍色蝴蝶飛過，停在我的小單車車籃上。",
            "jyutping": "篇章三：雨後花園小訪客",
            "targetIndices": [
              10,
              20,
              27,
              36
            ],
            "emoji": "🦋",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "d-ps-4",
            "text": "週末下午，家人買了金黃香脆的蛋撻。我打開書桌的小燈，一邊看大象故事書，一邊享受下午茶。",
            "jyutping": "篇章四：快樂下午茶",
            "targetIndices": [
              14,
              18,
              24,
              29
            ],
            "emoji": "🥧",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "d-ps-5",
            "text": "我把畫筆放進書袋，和朋友去海濱踏單車。微風吹拂路旁的花朵，心情格外舒暢！",
            "jyutping": "篇章五：海濱單車之旅",
            "targetIndices": [
              7,
              16,
              27
            ],
            "emoji": "🚲",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      }
    ]
  },
  {
    "id": "n-final",
    "code": "/-n/",
    "name": "鼻哥音",
    "badge": "舌尖鼻音韻尾",
    "accent": "sun",
    "tongueKey": "tongue_n",
    "tip": "讀完字音收尾時，舌尖要輕輕升起頂住上門牙後方牙肉，讓氣流由鼻腔輕輕送出，輕摸鼻翼會感到微震！",
    "levels": [
      {
        "key": "cv",
        "shortLabel": "L1 單音",
        "label": "L1 單音 (韻尾)",
        "requiresAwareness": false,
        "items": [
          {
            "id": "n-cv-1",
            "text": "安",
            "jyutping": "on1",
            "emoji": "😌",
            "speechText": "安",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "n-cv-2",
            "text": "煙",
            "jyutping": "jin1",
            "emoji": "💨",
            "speechText": "煙",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "n-cv-3",
            "text": "溫",
            "jyutping": "wan1",
            "emoji": "☀️",
            "speechText": "溫",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "n-cv-4",
            "text": "山",
            "jyutping": "saan1",
            "emoji": "⛰️",
            "speechText": "山",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "n-cv-5",
            "text": "天",
            "jyutping": "tin1",
            "emoji": "🌤️",
            "speechText": "天",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "char",
        "shortLabel": "L2 單字",
        "label": "L2 單字",
        "requiresAwareness": false,
        "items": [
          {
            "id": "n-ch-1",
            "text": "碗",
            "jyutping": "wun2",
            "foilWord": "活",
            "emoji": "🥣",
            "sentence": "晚飯前我幫忙擺好筷子和飯碗。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "n-ch-2",
            "text": "山",
            "jyutping": "saan1",
            "foilWord": "沙",
            "emoji": "⛰️",
            "sentence": "秋季我和家人一起遠足登太平山。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "n-ch-3",
            "text": "眼",
            "jyutping": "ngaan5",
            "foilWord": "鴨",
            "emoji": "👀",
            "sentence": "閱讀時要保持端正坐姿，保護雙眼。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "n-ch-4",
            "text": "麵",
            "jyutping": "min6",
            "foilWord": "滅",
            "emoji": "🍜",
            "sentence": "午飯時的湯麵香氣撲鼻。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "n-ch-5",
            "text": "船",
            "jyutping": "syun4",
            "foilWord": "書",
            "emoji": "⛴️",
            "sentence": "維港海面上航行着綠色的小船。",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "word-head",
        "shortLabel": "L3 詞首",
        "label": "L3 雙字詞（詞首）",
        "requiresAwareness": true,
        "items": [
          {
            "id": "n-wh-1",
            "text": "麵包",
            "jyutping": "min6 baau1",
            "targetIndices": [
              0
            ],
            "emoji": "🍞",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "滅包",
            "sentence": "放學後肚子餓，我吃了一個香噴噴的菠蘿麵包。"
          },
          {
            "id": "n-wh-2",
            "text": "電話",
            "jyutping": "din6 waa2",
            "targetIndices": [
              0
            ],
            "emoji": "📱",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "碟話",
            "sentence": "媽媽透過電話與馮Sir分享我的學習進步。"
          },
          {
            "id": "n-wh-3",
            "text": "眼睛",
            "jyutping": "ngaan5 zing1",
            "targetIndices": [
              0
            ],
            "emoji": "👀",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "鴨睛",
            "sentence": "看書時要保持光線充足，好好保護眼睛。"
          },
          {
            "id": "n-wh-4",
            "text": "鉛筆",
            "jyutping": "jyun4 bat1",
            "targetIndices": [
              0
            ],
            "emoji": "✏️",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "乙筆",
            "sentence": "我用刨好的鉛筆工整地書寫功課。"
          },
          {
            "id": "n-wh-5",
            "text": "飯盒",
            "jyutping": "faan6 hap6",
            "targetIndices": [
              0
            ],
            "emoji": "🍱",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "化盒",
            "sentence": "午息時，我打開溫暖的愛心飯盒。"
          }
        ]
      },
      {
        "key": "word-tail",
        "shortLabel": "L4 詞尾",
        "label": "L4 雙字詞（詞尾）",
        "requiresAwareness": true,
        "items": [
          {
            "id": "n-wt-1",
            "text": "渡輪",
            "jyutping": "dou6 leon4",
            "targetIndices": [
              1
            ],
            "emoji": "⛴️",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "渡律",
            "sentence": "我們在碼頭乘搭天星渡輪橫渡維港。"
          },
          {
            "id": "n-wt-2",
            "text": "公園",
            "jyutping": "gung1 jyun4",
            "targetIndices": [
              1
            ],
            "emoji": "🌳",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "公余",
            "sentence": "下午我到翠綠的社區公園散步。"
          },
          {
            "id": "n-wt-3",
            "text": "火山",
            "jyutping": "fo2 saan1",
            "targetIndices": [
              1
            ],
            "emoji": "🌋",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "火沙",
            "sentence": "科學圖書介紹了世界各地不同的火山。"
          },
          {
            "id": "n-wt-4",
            "text": "書本",
            "jyutping": "syu1 bun2",
            "targetIndices": [
              1
            ],
            "emoji": "📖",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "書不",
            "sentence": "從圖書館借來的書本要好好愛惜。"
          },
          {
            "id": "n-wt-5",
            "text": "晴天",
            "jyutping": "cing4 tin1",
            "targetIndices": [
              1
            ],
            "emoji": "☀️",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "晴貼",
            "sentence": "今天是個萬里無雲的晴天。"
          }
        ]
      },
      {
        "key": "sentence",
        "shortLabel": "L5 句子",
        "label": "L5 句子",
        "requiresAwareness": true,
        "items": [
          {
            "id": "n-st-1",
            "text": "我乘搭渡輪去公園寫生。",
            "jyutping": "ngo5 sing4 daap3 dou6 leon4 heoi3 gung1 jyun4 se2 sang1",
            "targetIndices": [
              4,
              7
            ],
            "emoji": "⛴️",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "n-st-2",
            "text": "弟弟愛護眼睛，又喜歡吃麵包。",
            "jyutping": "dai4 dai2 oi3 wu6 ngaan5 zing1",
            "targetIndices": [
              4,
              11
            ],
            "emoji": "🍞",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "n-st-3",
            "text": "桌上擺放着鉛筆、書本和電話。",
            "jyutping": "coek3 soeng6 baai2 fong3 zoek6 jyun4 bat1",
            "targetIndices": [
              5,
              9,
              11
            ],
            "emoji": "✏️",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "n-st-4",
            "text": "在晴天裏，我們打開飯盒一起野餐。",
            "jyutping": "zoi6 cing4 tin1 leoi5 ngo5 mun4 daa2 hoi1 faan6 hap6",
            "targetIndices": [
              2,
              9
            ],
            "emoji": "🍱",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "n-st-5",
            "text": "這本圖書介紹了高大的火山和渡輪。",
            "jyutping": "ze2 bun2 tou4 syu1 gaai3 siu6 liu5 fo2 saan1",
            "targetIndices": [
              11,
              14
            ],
            "emoji": "🌋",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "passage",
        "shortLabel": "L6 篇章",
        "label": "L6 篇章",
        "requiresAwareness": true,
        "items": [
          {
            "id": "n-ps-1",
            "text": "早上我用鉛筆做功課，再閱讀故事書本。放學後阿姨致電叫我吃麵包，然後乘渡輪到公園看青山，雙眼望得清清楚楚！",
            "jyutping": "篇章一：乘渡輪去公園看青山",
            "targetIndices": [
              4,
              16,
              24,
              28,
              35,
              38,
              41,
              44
            ],
            "emoji": "📖",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "n-ps-2",
            "text": "今天是美好的晴天，我和同學帶備飯盒去公園郊遊。草地旁花香撲鼻，大家拿出鉛筆畫下美麗風景。",
            "jyutping": "篇章二：晴天公園野餐",
            "targetIndices": [
              7,
              15,
              19,
              35
            ],
            "emoji": "☀️",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "n-ps-3",
            "text": "圖書館的書本十分豐富，我最愛閱讀有關火山的百科全書。看書半小時後，我會遠望窗外，讓眼睛休息。",
            "jyutping": "篇章三：愛護眼睛看百科",
            "targetIndices": [
              5,
              19,
              41
            ],
            "emoji": "📚",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "n-ps-4",
            "text": "傍晚微風輕吹，我們坐上天星渡輪回家。岸邊高樓燈火閃亮，爸爸用電話拍下迷人的維港夜景。",
            "jyutping": "篇章四：維港渡輪夜景",
            "targetIndices": [
              14,
              30
            ],
            "emoji": "⛴️",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "n-ps-5",
            "text": "媽媽早上為我準備了暖呼呼的麵包和飯盒。我背好書本準時出門，迎接充滿活力的新一天！",
            "jyutping": "篇章五：活力滿滿的上學日",
            "targetIndices": [
              13,
              16,
              23
            ],
            "emoji": "🍞",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      }
    ]
  },
  {
    "id": "k-initial",
    "code": "/k-/",
    "name": "卡卡音",
    "badge": "送氣舌根音",
    "accent": "sky",
    "tongueKey": "tongue_k",
    "tip": "舌頭位置與「家家音 /g-/」相同，但鬆開時要用力吹出一大口氣流！可把小紙巾放在嘴前，讀「卡」時紙巾會被吹動！",
    "levels": [
      {
        "key": "cv",
        "shortLabel": "L1 單音",
        "label": "L1 單音 (CV)",
        "requiresAwareness": false,
        "items": [
          {
            "id": "k-cv-1",
            "text": "卡",
            "jyutping": "kaa1",
            "emoji": "🪪",
            "speechText": "卡",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "k-cv-2",
            "text": "其",
            "jyutping": "kei4",
            "emoji": "🏁",
            "speechText": "其",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "k-cv-3",
            "text": "球",
            "jyutping": "kau4",
            "emoji": "⚽",
            "speechText": "球",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "k-cv-4",
            "text": "橋",
            "jyutping": "kiu4",
            "emoji": "🌉",
            "speechText": "橋",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "k-cv-5",
            "text": "琴",
            "jyutping": "kam4",
            "emoji": "🎹",
            "speechText": "琴",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "char",
        "shortLabel": "L2 單字",
        "label": "L2 單字",
        "requiresAwareness": false,
        "items": [
          {
            "id": "k-ch-1",
            "text": "卡",
            "jyutping": "kaa1",
            "foilWord": "家",
            "emoji": "🪪",
            "sentence": "生日時朋友送了我一張精美的賀卡。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "k-ch-2",
            "text": "球",
            "jyutping": "kau4",
            "foilWord": "救",
            "emoji": "⚽",
            "sentence": "體育課上同學們開心傳球。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "k-ch-3",
            "text": "琴",
            "jyutping": "kam4",
            "foilWord": "金",
            "emoji": "🎹",
            "sentence": "姐姐每天下午都會專心練習彈琴。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "k-ch-4",
            "text": "橋",
            "jyutping": "kiu4",
            "foilWord": "嬌",
            "emoji": "🌉",
            "sentence": "汽車平穩地駛過寬闊的大橋。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "k-ch-5",
            "text": "裙",
            "jyutping": "kwan4",
            "foilWord": "君",
            "emoji": "👗",
            "sentence": "妹妹穿上天藍色的漂亮連身裙。",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "word-head",
        "shortLabel": "L3 詞首",
        "label": "L3 雙字詞（詞首）",
        "requiresAwareness": true,
        "items": [
          {
            "id": "k-wh-1",
            "text": "卡片",
            "jyutping": "kaa1 pin3",
            "targetIndices": [
              0
            ],
            "emoji": "🪪",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "家片",
            "sentence": "我把親手繪畫的感謝卡片放在桌上。"
          },
          {
            "id": "k-wh-2",
            "text": "企鵝",
            "jyutping": "kei5 ngo4",
            "targetIndices": [
              0
            ],
            "emoji": "🐧",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "記鵝",
            "sentence": "海洋館裏有幾隻搖搖擺擺的小企鵝。"
          },
          {
            "id": "k-wh-3",
            "text": "球拍",
            "jyutping": "kau4 paak3",
            "targetIndices": [
              0
            ],
            "emoji": "🏓",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "救拍",
            "sentence": "我拿起輕巧的羽毛球拍準備做運動。"
          },
          {
            "id": "k-wh-4",
            "text": "橋底",
            "jyutping": "kiu4 dai2",
            "targetIndices": [
              0
            ],
            "emoji": "🌉",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "嬌底",
            "sentence": "小狗跟隨主人安全地走過行人橋底。"
          },
          {
            "id": "k-wh-5",
            "text": "裙子",
            "jyutping": "kwan4 zi2",
            "targetIndices": [
              0
            ],
            "emoji": "👗",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "君子",
            "sentence": "表妹穿起色彩繽紛的新裙子參加派對。"
          }
        ]
      },
      {
        "key": "word-tail",
        "shortLabel": "L4 詞尾",
        "label": "L4 雙字詞（詞尾）",
        "requiresAwareness": true,
        "items": [
          {
            "id": "k-wt-1",
            "text": "鋼琴",
            "jyutping": "gong3 kam4",
            "targetIndices": [
              1
            ],
            "emoji": "🎹",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "鋼禁",
            "sentence": "音樂室裏放着一部烏黑發亮的大鋼琴。"
          },
          {
            "id": "k-wt-2",
            "text": "足球",
            "jyutping": "zuk1 kau4",
            "targetIndices": [
              1
            ],
            "emoji": "⚽",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "足救",
            "sentence": "操場上有一班小朋友快樂地踢足球。"
          },
          {
            "id": "k-wt-3",
            "text": "國旗",
            "jyutping": "gwok3 kei4",
            "targetIndices": [
              1
            ],
            "emoji": "🚩",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "國記",
            "sentence": "升旗禮上，鮮豔的國旗隨風飄揚。"
          },
          {
            "id": "k-wt-4",
            "text": "天橋",
            "jyutping": "tin1 kiu4",
            "targetIndices": [
              1
            ],
            "emoji": "🌉",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "天嬌",
            "sentence": "上學過馬路時，我們使用安全行人天橋。"
          },
          {
            "id": "k-wt-5",
            "text": "神奇",
            "jyutping": "san4 kei4",
            "targetIndices": [
              1
            ],
            "emoji": "✨",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "神記",
            "sentence": "這本魔法故事書充滿神奇的冒險情節！"
          }
        ]
      },
      {
        "key": "sentence",
        "shortLabel": "L5 句子",
        "label": "L5 句子",
        "requiresAwareness": true,
        "items": [
          {
            "id": "k-st-1",
            "text": "哥哥走過天橋去踢足球。",
            "jyutping": "go1 go1 zau2 gwo3 tin1 kiu4 heoi3 tek3 zuk1 kau4",
            "targetIndices": [
              5,
              9
            ],
            "emoji": "🌉",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "k-st-2",
            "text": "學校禮堂掛着國旗，旁邊放着鋼琴。",
            "jyutping": "hok6 haau6 lai5 tong4 gwaa3 zoek6 gwok3 kei4",
            "targetIndices": [
              7,
              14
            ],
            "emoji": "🎹",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "k-st-3",
            "text": "叔叔送了我一張可愛的企鵝卡片。",
            "jyutping": "suk1 suk1 sung3 liu5 ngo5 jat1 zoeng1 kei5 ngo4 kaa1 pin3",
            "targetIndices": [
              10,
              12
            ],
            "emoji": "🐧",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "k-st-4",
            "text": "妹妹穿着藍色裙子，拿着小球拍。",
            "jyutping": "mui4 mui2 cyun1 zoek6 laam4 sik1 kwan4 zi2",
            "targetIndices": [
              6,
              12
            ],
            "emoji": "👗",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "k-st-5",
            "text": "這個神奇的魔術表演令全場拍掌！",
            "jyutping": "ze2 go3 san4 kei4 dik1 mo1 seot6 biu2 jin2",
            "targetIndices": [
              3
            ],
            "emoji": "✨",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "passage",
        "shortLabel": "L6 篇章",
        "label": "L6 篇章",
        "requiresAwareness": true,
        "items": [
          {
            "id": "k-ps-1",
            "text": "星期五下午，我走過天橋到操場。門口升起國旗，音樂室傳來優美鋼琴聲。姐姐送我企鵝卡片，我再拿起球拍做運動，十分盡興！",
            "jyutping": "篇章一：禮堂鋼琴與操場球拍",
            "targetIndices": [
              10,
              20,
              30,
              37,
              39,
              46
            ],
            "emoji": "📖",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "k-ps-2",
            "text": "海洋公園裏的小企鵝非常神奇，在水中游得飛快！離開前，我挑了一張企鵝卡片送給好朋友。",
            "jyutping": "篇章二：探訪小企鵝",
            "targetIndices": [
              7,
              12,
              31,
              33
            ],
            "emoji": "🐧",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "k-ps-3",
            "text": "音樂會開始了，穿著白色裙子的姐姐走到大鋼琴前演奏。動聽的旋律好像有神奇魔法一樣。",
            "jyutping": "篇章三：優雅的鋼琴演奏",
            "targetIndices": [
              11,
              20,
              34
            ],
            "emoji": "🎹",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "k-ps-4",
            "text": "小息鐘聲響起，同學們帶着足球和羽毛球拍來到球場。大家齊心合作，度過了快樂的運動時光。",
            "jyutping": "篇章四：快樂小息球場",
            "targetIndices": [
              13,
              17
            ],
            "emoji": "⚽",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "k-ps-5",
            "text": "清晨上學時，我們有秩序地走過行人天橋。望向學校操場，鮮豔的國旗正在藍天下迎風飄揚！",
            "jyutping": "篇章五：早晨上學路上",
            "targetIndices": [
              17,
              30
            ],
            "emoji": "🌉",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      }
    ]
  },
  {
    "id": "s-initial",
    "code": "/s-/",
    "name": "蛇仔音",
    "badge": "齒齦擦音",
    "accent": "sun",
    "tongueKey": "tongue_s",
    "tip": "上下門牙輕輕靠近，舌尖保持在牙齒後面（不觸碰牙齒亦不伸出），由牙縫中間平穩吹出細長的「絲——」氣流！",
    "levels": [
      {
        "key": "cv",
        "shortLabel": "L1 單音",
        "label": "L1 單音 (CV)",
        "requiresAwareness": false,
        "items": [
          {
            "id": "s-cv-1",
            "text": "沙",
            "jyutping": "saa1",
            "emoji": "🏖️",
            "speechText": "沙",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "s-cv-2",
            "text": "書",
            "jyutping": "syu1",
            "emoji": "📚",
            "speechText": "書",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "s-cv-3",
            "text": "心",
            "jyutping": "sam1",
            "emoji": "💖",
            "speechText": "心",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "s-cv-4",
            "text": "笑",
            "jyutping": "siu3",
            "emoji": "😄",
            "speechText": "笑",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "s-cv-5",
            "text": "水",
            "jyutping": "seoi2",
            "emoji": "💧",
            "speechText": "水",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "char",
        "shortLabel": "L2 單字",
        "label": "L2 單字",
        "requiresAwareness": false,
        "items": [
          {
            "id": "s-ch-1",
            "text": "書",
            "jyutping": "syu1",
            "foilWord": "豬",
            "emoji": "📚",
            "sentence": "圖書館書架擺滿有趣的繪本圖書。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "s-ch-2",
            "text": "沙",
            "jyutping": "saa1",
            "foilWord": "渣",
            "emoji": "🏖️",
            "sentence": "赤腳踏在金色沙灘上十分柔軟。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "s-ch-3",
            "text": "笑",
            "jyutping": "siu3",
            "foilWord": "照",
            "emoji": "😄",
            "sentence": "大家聽到有趣笑話後開懷大笑。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "s-ch-4",
            "text": "雪",
            "jyutping": "syut3",
            "foilWord": "絕",
            "emoji": "❄️",
            "sentence": "冬日繪本裏畫滿潔白的飄雪。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "s-ch-5",
            "text": "水",
            "jyutping": "seoi2",
            "foilWord": "嘴",
            "emoji": "💧",
            "sentence": "運動後記得補充充足的開水。",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "word-head",
        "shortLabel": "L3 詞首",
        "label": "L3 雙字詞（詞首）",
        "requiresAwareness": true,
        "items": [
          {
            "id": "s-wh-1",
            "text": "西瓜",
            "jyutping": "sai1 gwaa1",
            "targetIndices": [
              0
            ],
            "emoji": "🍉",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "低瓜",
            "sentence": "切開冰涼的大西瓜，又紅又多汁！"
          },
          {
            "id": "s-wh-2",
            "text": "書包",
            "jyutping": "syu1 baau1",
            "targetIndices": [
              0
            ],
            "emoji": "🎒",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "豬包",
            "sentence": "每天早晨我背着藍色書包上學。"
          },
          {
            "id": "s-wh-3",
            "text": "雪糕",
            "jyutping": "syut3 gou1",
            "targetIndices": [
              0
            ],
            "emoji": "🍦",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "絕糕",
            "sentence": "炎熱夏天吃一杯雪糕非常消暑。"
          },
          {
            "id": "s-wh-4",
            "text": "手錶",
            "jyutping": "sau2 biu1",
            "targetIndices": [
              0
            ],
            "emoji": "⌚",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "走錶",
            "sentence": "我學會看手錶，養成守時的好習慣。"
          },
          {
            "id": "s-wh-5",
            "text": "水壺",
            "jyutping": "seoi2 wu4",
            "targetIndices": [
              0
            ],
            "emoji": "🧴",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "嘴壺",
            "sentence": "我每天上學都會帶備裝滿開水的水壺。"
          }
        ]
      },
      {
        "key": "word-tail",
        "shortLabel": "L4 詞尾",
        "label": "L4 雙字詞（詞尾）",
        "requiresAwareness": true,
        "items": [
          {
            "id": "s-wt-1",
            "text": "巴士",
            "jyutping": "baa1 si2",
            "targetIndices": [
              1
            ],
            "emoji": "🚌",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "巴子",
            "sentence": "我們在車站有秩序地排隊等候雙層巴士。"
          },
          {
            "id": "s-wt-2",
            "text": "老師",
            "jyutping": "lou5 si1",
            "targetIndices": [
              1
            ],
            "emoji": "👩‍🏫",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "老之",
            "sentence": "回到學校遇見校長和老師要說早晨。"
          },
          {
            "id": "s-wt-3",
            "text": "故事",
            "jyutping": "gu3 si6",
            "targetIndices": [
              1
            ],
            "emoji": "📖",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "故字",
            "sentence": "睡前爸爸朗讀了一個精彩的魔法故事。"
          },
          {
            "id": "s-wt-4",
            "text": "雨傘",
            "jyutping": "jyu5 saan3",
            "targetIndices": [
              1
            ],
            "emoji": "☂️",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "雨讚",
            "sentence": "下雨天出門時，我會帶備黃色雨傘。"
          },
          {
            "id": "s-wt-5",
            "text": "白雪",
            "jyutping": "baak6 syut3",
            "targetIndices": [
              1
            ],
            "emoji": "❄️",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "白絕",
            "sentence": "故事裏的山峰覆蓋着潔白無瑕的白雪。"
          }
        ]
      },
      {
        "key": "sentence",
        "shortLabel": "L5 句子",
        "label": "L5 句子",
        "requiresAwareness": true,
        "items": [
          {
            "id": "s-st-1",
            "text": "我背着書包去見陳老師。",
            "jyutping": "ngo5 bui3 zoek6 syu1 baau1 heoi3 gin3 can4 lou5 si1",
            "targetIndices": [
              3,
              9
            ],
            "emoji": "🎒",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "s-st-2",
            "text": "下雨時要撐起雨傘再乘搭巴士。",
            "jyutping": "haa6 jyu5 si4 jiu3 caang1 hei2 jyu5 saan3",
            "targetIndices": [
              7,
              12
            ],
            "emoji": "🚌",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "s-st-3",
            "text": "爸爸切開西瓜，又買了雪糕。",
            "jyutping": "baa1 baa1 cit3 hoi1 sai1 gwaa1",
            "targetIndices": [
              4,
              10
            ],
            "emoji": "🍉",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "s-st-4",
            "text": "我戴上手錶，再把水壺放進袋子。",
            "jyutping": "ngo5 daai3 soeng5 sau2 biu1",
            "targetIndices": [
              3,
              8
            ],
            "emoji": "⌚",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "s-st-5",
            "text": "這個關於白雪的故事非常動聽。",
            "jyutping": "ze2 go3 gwaan1 jyu1 baak6 syut3 dik1 gu3 si6",
            "targetIndices": [
              5,
              8
            ],
            "emoji": "❄️",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "passage",
        "shortLabel": "L6 篇章",
        "label": "L6 篇章",
        "requiresAwareness": true,
        "items": [
          {
            "id": "s-ps-1",
            "text": "星期六早上，我背起書包跟媽媽乘巴士到碼頭。天氣和暖，我們收起雨傘，吹着海風品嚐西瓜和雪糕，晚上再聽老師講故事！",
            "jyutping": "篇章一：乘巴士吹海風吃西瓜",
            "targetIndices": [
              9,
              16,
              31,
              39,
              42,
              50,
              53
            ],
            "emoji": "📖",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "s-ps-2",
            "text": "出門上學前，我先看看手錶確認時間，把水壺放進書包。到了校門，我向老師微笑問好。",
            "jyutping": "篇章二：守時的早晨",
            "targetIndices": [
              10,
              18,
              22,
              33
            ],
            "emoji": "⌚",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "s-ps-3",
            "text": "天空飄起微雨，同學們撐起彩色雨傘在車站等巴士。回到課室後，老師帶我們共讀有趣的冬日故事。",
            "jyutping": "篇章三：雨天共讀時光",
            "targetIndices": [
              15,
              21,
              30,
              42
            ],
            "emoji": "☂️",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "s-ps-4",
            "text": "繪本描繪了漫天白雪的奇幻世界。讀完這個故事後，我和姐姐一起喝着水壺裏的溫水聊天。",
            "jyutping": "篇章四：白雪奇幻繪本",
            "targetIndices": [
              8,
              20,
              31
            ],
            "emoji": "❄️",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "s-ps-5",
            "text": "炎熱的周末，家人準備了冰甜西瓜與雲呢拿雪糕。大家圍坐客廳說笑，度過了愉快的下午！",
            "jyutping": "篇章五：夏日消暑派對",
            "targetIndices": [
              13,
              19
            ],
            "emoji": "🍉",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      }
    ]
  },
  {
    "id": "c-initial",
    "code": "/c-/",
    "name": "叉叉音",
    "badge": "送氣塞擦音",
    "accent": "sky",
    "tongueKey": "tongue_c",
    "tip": "舌尖位置與「吱吱音 /z-/」相同，但發音時要用力向外噴出一口清晰氣流，「叉、車、吹！」紙巾放在嘴前會明顯吹動！",
    "levels": [
      {
        "key": "cv",
        "shortLabel": "L1 單音",
        "label": "L1 單音 (CV)",
        "requiresAwareness": false,
        "items": [
          {
            "id": "c-cv-1",
            "text": "叉",
            "jyutping": "caa1",
            "emoji": "🍴",
            "speechText": "叉",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "c-cv-2",
            "text": "車",
            "jyutping": "ce1",
            "emoji": "🚗",
            "speechText": "車",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "c-cv-3",
            "text": "草",
            "jyutping": "cou2",
            "emoji": "🌿",
            "speechText": "草",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "c-cv-4",
            "text": "吹",
            "jyutping": "ceoi1",
            "emoji": "🌬️",
            "speechText": "吹",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "c-cv-5",
            "text": "菜",
            "jyutping": "coi3",
            "emoji": "🥬",
            "speechText": "菜",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "char",
        "shortLabel": "L2 單字",
        "label": "L2 單字",
        "requiresAwareness": false,
        "items": [
          {
            "id": "c-ch-1",
            "text": "車",
            "jyutping": "ce1",
            "foilWord": "遮",
            "emoji": "🚗",
            "sentence": "爸爸駕駛着藍色私家車去郊遊。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "c-ch-2",
            "text": "叉",
            "jyutping": "caa1",
            "foilWord": "渣",
            "emoji": "🍴",
            "sentence": "吃意大利粉時，我用小叉子捲起麵條。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "c-ch-3",
            "text": "草",
            "jyutping": "cou2",
            "foilWord": "早",
            "emoji": "🌿",
            "sentence": "維園大片翠綠草地十分適合野餐。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "c-ch-4",
            "text": "菜",
            "jyutping": "coi3",
            "foilWord": "再",
            "emoji": "🥬",
            "sentence": "均衡飲食要多吃營養豐富的蔬菜。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "c-ch-5",
            "text": "茶",
            "jyutping": "caa4",
            "foilWord": "渣",
            "emoji": "🍵",
            "sentence": "爺爺泡了一壺清香撲鼻的熱茶。",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "word-head",
        "shortLabel": "L3 詞首",
        "label": "L3 雙字詞（詞首）",
        "requiresAwareness": true,
        "items": [
          {
            "id": "c-wh-1",
            "text": "彩虹",
            "jyutping": "coi2 hung4",
            "targetIndices": [
              0
            ],
            "emoji": "🌈",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "在紅",
            "sentence": "陣雨過後，維港上空出現一道七色彩虹！"
          },
          {
            "id": "c-wh-2",
            "text": "菜心",
            "jyutping": "coi3 sam1",
            "targetIndices": [
              0
            ],
            "emoji": "🥬",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "晚飯餐桌有一碟清甜爽脆的菜心。"
          },
          {
            "id": "c-wh-3",
            "text": "超人",
            "jyutping": "ciu1 jan4",
            "targetIndices": [
              0
            ],
            "emoji": "🦸",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "弟弟很喜歡充滿正義感的超人故事。"
          },
          {
            "id": "c-wh-4",
            "text": "窗台",
            "jyutping": "coeng1 toi4",
            "targetIndices": [
              0
            ],
            "emoji": "🪟",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "清晨打開窗台，即刻感受到陣陣微風。"
          },
          {
            "id": "c-wh-5",
            "text": "茶壺",
            "jyutping": "caa4 wu4",
            "targetIndices": [
              0
            ],
            "emoji": "🫖",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "桌上放着一個圓潤可愛的白色茶壺。"
          }
        ]
      },
      {
        "key": "word-tail",
        "shortLabel": "L4 詞尾",
        "label": "L4 雙字詞（詞尾）",
        "requiresAwareness": true,
        "items": [
          {
            "id": "c-wt-1",
            "text": "火車",
            "jyutping": "fo2 ce1",
            "targetIndices": [
              1
            ],
            "emoji": "🚂",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "火遮",
            "sentence": "東鐵火車載着乘客由沙田前往金鐘。"
          },
          {
            "id": "c-wt-2",
            "text": "早餐",
            "jyutping": "zou2 caan1",
            "targetIndices": [
              1
            ],
            "emoji": "🥐",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "早讚",
            "sentence": "吃過豐富早餐後，我便精神百倍。"
          },
          {
            "id": "c-wt-3",
            "text": "泳池",
            "jyutping": "wing6 ci4",
            "targetIndices": [
              1
            ],
            "emoji": "🏊",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "泳字",
            "sentence": "夏天我跟隨教練在泳池學習游泳。"
          },
          {
            "id": "c-wt-4",
            "text": "牙刷",
            "jyutping": "ngaa4 caat3",
            "targetIndices": [
              1
            ],
            "emoji": "🪥",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "牙扎",
            "sentence": "每天早晚記得用軟毛牙刷刷牙。"
          },
          {
            "id": "c-wt-5",
            "text": "奶茶",
            "jyutping": "naai5 caa4",
            "targetIndices": [
              1
            ],
            "emoji": "🧋",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "奶渣",
            "sentence": "香港茶餐廳的香滑奶茶遠近馳名。"
          }
        ]
      },
      {
        "key": "sentence",
        "shortLabel": "L5 句子",
        "label": "L5 句子",
        "requiresAwareness": true,
        "items": [
          {
            "id": "c-st-1",
            "text": "我乘搭火車去買新鮮菜心。",
            "jyutping": "ngo5 sing4 daap3 fo2 ce1 heoi3 maai5 coi3 sam1",
            "targetIndices": [
              4,
              9
            ],
            "emoji": "🚂",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "c-st-2",
            "text": "弟弟吃過早餐後用牙刷清潔牙齒。",
            "jyutping": "dai4 dai2 hek3 gwo3 zou2 caan1 hau6 jung6 ngaa4 caat3",
            "targetIndices": [
              5,
              9
            ],
            "emoji": "🪥",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "c-st-3",
            "text": "在泳池旁可以望見美麗的彩虹。",
            "jyutping": "zoi6 wing6 ci4 pong4 ho2 ji5 mong6 gin3 coi2 hung4",
            "targetIndices": [
              2,
              11
            ],
            "emoji": "🌈",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "c-st-4",
            "text": "爸爸在窗台旁用茶壺泡香滑奶茶。",
            "jyutping": "baa1 baa1 zoi6 coeng1 toi4 pong4",
            "targetIndices": [
              3,
              7,
              13
            ],
            "emoji": "🫖",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "c-st-5",
            "text": "正義超人乘搭藍色火車去幫助市民。",
            "jyutping": "zing3 ji6 ciu1 jan4 sing4 daap3 fo2 ce1",
            "targetIndices": [
              2,
              9
            ],
            "emoji": "🦸",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "passage",
        "shortLabel": "L6 篇章",
        "label": "L6 篇章",
        "requiresAwareness": true,
        "items": [
          {
            "id": "c-ps-1",
            "text": "星期六我吃過早餐後便用牙刷漱口。接着爸爸帶我搭火車到泳池，在窗台望見彩虹。晚上吃新鮮菜心，還玩超人模型，非常快樂！",
            "jyutping": "篇章一：泳池彩虹與火車之旅",
            "targetIndices": [
              7,
              12,
              24,
              27,
              30,
              34,
              42,
              47
            ],
            "emoji": "📖",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "c-ps-2",
            "text": "早晨陽光灑在窗台上，媽媽用白色茶壺預備了香濃奶茶與豐富早餐。一家人談笑風生，格外溫馨。",
            "jyutping": "篇章二：溫馨的家庭早餐",
            "targetIndices": [
              6,
              15,
              23,
              28
            ],
            "emoji": "🧋",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "c-ps-3",
            "text": "小雨停了，我們在泳池練習完畢後抬頭一看，天空掛着七色彩虹！大家拍手歡呼，像小超人般充滿力量。",
            "jyutping": "篇章三：雨後泳池彩虹",
            "targetIndices": [
              9,
              26,
              38
            ],
            "emoji": "🌈",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "c-ps-4",
            "text": "今天我們搭火車去探望婆婆。婆婆煮了清甜菜心，又泡了一壺熱茶，餐後我記得用牙刷保持口腔清潔。",
            "jyutping": "篇章四：搭火車探婆婆",
            "targetIndices": [
              6,
              19,
              28,
              37
            ],
            "emoji": "🚂",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "c-ps-5",
            "text": "故事裏的小超人站在窗台守望社區。看到市民安心乘搭火車回家，他露出滿足的微笑！",
            "jyutping": "篇章五：社區小超人",
            "targetIndices": [
              5,
              9,
              25
            ],
            "emoji": "🦸",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      }
    ]
  },
  {
    "id": "m-final",
    "code": "/-m/",
    "name": "嗯嗯音",
    "badge": "雙唇鼻音韻尾",
    "accent": "sun",
    "tongueKey": "tongue_m",
    "tip": "讀完字音收尾時，上下嘴唇必須輕輕完全合攏（不要張開嘴），舌頭自然平放，讓氣流由鼻子柔和送出「嗯——」！",
    "levels": [
      {
        "key": "cv",
        "shortLabel": "L1 單音",
        "label": "L1 單音 (韻尾)",
        "requiresAwareness": false,
        "items": [
          {
            "id": "m-cv-1",
            "text": "音",
            "jyutping": "jam1",
            "emoji": "🎵",
            "speechText": "音",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "m-cv-2",
            "text": "心",
            "jyutping": "sam1",
            "emoji": "💖",
            "speechText": "心",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "m-cv-3",
            "text": "三",
            "jyutping": "saam1",
            "emoji": "3️⃣",
            "speechText": "三",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "m-cv-4",
            "text": "藍",
            "jyutping": "laam4",
            "emoji": "💙",
            "speechText": "藍",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "m-cv-5",
            "text": "甘",
            "jyutping": "gam1",
            "emoji": "🍬",
            "speechText": "甘",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "char",
        "shortLabel": "L2 單字",
        "label": "L2 單字",
        "requiresAwareness": false,
        "items": [
          {
            "id": "m-ch-1",
            "text": "心",
            "jyutping": "sam1",
            "foilWord": "身",
            "emoji": "💖",
            "sentence": "我畫了一顆大愛心送給敬愛的媽媽。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "m-ch-2",
            "text": "金",
            "jyutping": "gam1",
            "foilWord": "斤",
            "emoji": "🥇",
            "sentence": "運動會奪得閃耀的金牌令人非常鼓舞。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "m-ch-3",
            "text": "藍",
            "jyutping": "laam4",
            "foilWord": "難",
            "emoji": "💙",
            "sentence": "晴朗的天空呈現漂亮的蔚藍色。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "m-ch-4",
            "text": "點",
            "jyutping": "dim2",
            "foilWord": "典",
            "emoji": "🥟",
            "sentence": "週末一家人到酒樓品嚐美味茶點。",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "m-ch-5",
            "text": "三",
            "jyutping": "saam1",
            "foilWord": "山",
            "emoji": "3️⃣",
            "sentence": "我每星期最少練習語言魔法三次。",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "word-head",
        "shortLabel": "L3 詞首",
        "label": "L3 雙字詞（詞首）",
        "requiresAwareness": true,
        "items": [
          {
            "id": "m-wh-1",
            "text": "金魚",
            "jyutping": "gam1 jyu2",
            "targetIndices": [
              0
            ],
            "emoji": "🐠",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "斤魚",
            "sentence": "旺角金魚街有許多圓眼小金魚游來游去。"
          },
          {
            "id": "m-wh-2",
            "text": "藍天",
            "jyutping": "laam4 tin1",
            "targetIndices": [
              0
            ],
            "emoji": "🌤️",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "難天",
            "sentence": "晴朗的天氣下可以望見蔚藍天色與白雲。"
          },
          {
            "id": "m-wh-3",
            "text": "音符",
            "jyutping": "jam1 fu4",
            "targetIndices": [
              0
            ],
            "emoji": "🎵",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "印符",
            "sentence": "鋼琴彈奏出輕快跳躍的快樂音符。"
          },
          {
            "id": "m-wh-4",
            "text": "枕頭",
            "jyutping": "zam2 tau4",
            "targetIndices": [
              0
            ],
            "emoji": "🛏️",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "診頭",
            "sentence": "我的小床上擺放着一個柔軟舒適的枕頭。"
          },
          {
            "id": "m-wh-5",
            "text": "南瓜",
            "jyutping": "naam4 gwaa1",
            "targetIndices": [
              0
            ],
            "emoji": "🎃",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "難瓜",
            "sentence": "秋天媽媽煮了一碗香甜順滑的南瓜湯。"
          }
        ]
      },
      {
        "key": "word-tail",
        "shortLabel": "L4 詞尾",
        "label": "L4 雙字詞（詞尾）",
        "requiresAwareness": true,
        "items": [
          {
            "id": "m-wt-1",
            "text": "開心",
            "jyutping": "hoi1 sam1",
            "targetIndices": [
              1
            ],
            "emoji": "😊",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "開身",
            "sentence": "和寵物一起完成語言任務讓我非常開心！"
          },
          {
            "id": "m-wt-2",
            "text": "樹林",
            "jyutping": "syu6 lam4",
            "targetIndices": [
              1
            ],
            "emoji": "🌲",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "樹鄰",
            "sentence": "郊野公園綠色樹林的空氣十分清新。"
          },
          {
            "id": "m-wt-3",
            "text": "車站",
            "jyutping": "ce1 zaam6",
            "targetIndices": [
              1
            ],
            "emoji": "🚉",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "車讚",
            "sentence": "我們在車站有秩序地排隊上車。"
          },
          {
            "id": "m-wt-4",
            "text": "茶點",
            "jyutping": "caa4 dim2",
            "targetIndices": [
              1
            ],
            "emoji": "🥟",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "茶典",
            "sentence": "小息時同學一起分享香甜的茶點。"
          },
          {
            "id": "m-wt-5",
            "text": "聲音",
            "jyutping": "seng1 jam1",
            "targetIndices": [
              1
            ],
            "emoji": "🔊",
            "imageUrl": "",
            "audioUrl": "",
            "foilWord": "聲印",
            "sentence": "同學朗讀課文的聲音清晰又響亮。"
          }
        ]
      },
      {
        "key": "sentence",
        "shortLabel": "L5 句子",
        "label": "L5 句子",
        "requiresAwareness": true,
        "items": [
          {
            "id": "m-st-1",
            "text": "藍天下面有一片翠綠的樹林。",
            "jyutping": "laam4 tin1 haa6 min6 jau5 syu6 lam4",
            "targetIndices": [
              0,
              11
            ],
            "emoji": "🌲",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "m-st-2",
            "text": "我在車站購買茶點，感到十分開心。",
            "jyutping": "ngo5 zoi6 ce1 zaam6 kau3 maai5 caa4 dim2",
            "targetIndices": [
              3,
              7,
              14
            ],
            "emoji": "🥟",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "m-st-3",
            "text": "可愛的小金魚聽見悅耳的音符。",
            "jyutping": "ho2 oi3 dik1 siu2 gam1 jyu2 teng1 gin3 jam1 fu4",
            "targetIndices": [
              4,
              11
            ],
            "emoji": "🐠",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "m-st-4",
            "text": "媽媽煮了香甜南瓜湯，我聽見溫柔的聲音。",
            "jyutping": "maa1 maa1 zyu2 liu5 naam4 gwaa1 tong1",
            "targetIndices": [
              6,
              17
            ],
            "emoji": "🎃",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "m-st-5",
            "text": "晚上我靠在柔軟枕頭上，帶着開心笑容入睡。",
            "jyutping": "maan5 soeng6 ngo5 kaau3 zoi6 zam2 tau4 soeng6",
            "targetIndices": [
              7,
              14
            ],
            "emoji": "🛏️",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      },
      {
        "key": "passage",
        "shortLabel": "L6 篇章",
        "label": "L6 篇章",
        "requiresAwareness": true,
        "items": [
          {
            "id": "m-ps-1",
            "text": "放假早上，我到車站乘車前往綠色樹林。抬頭望見藍天白雲，耳邊傳來悅耳音符，坐下品嚐茶點和觀賞金魚，實在開心！",
            "jyutping": "篇章一：樹林賞音符與茶點",
            "targetIndices": [
              8,
              16,
              22,
              33,
              41,
              45,
              51
            ],
            "emoji": "📖",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "m-ps-2",
            "text": "星期日下午，我在家聽着溫柔的音樂聲音。媽媽端出熱騰騰的南瓜湯和茶點，全家人吃得非常開心。",
            "jyutping": "篇章二：溫暖南瓜下午茶",
            "targetIndices": [
              17,
              27,
              32,
              42
            ],
            "emoji": "🎃",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "m-ps-3",
            "text": "晴朗的藍天下，我和爸爸走過車站到旺角逛街。透明魚缸裏的小金魚搖擺尾巴，像跳動的快樂音符。",
            "jyutping": "篇章三：旺角觀賞小金魚",
            "targetIndices": [
              3,
              14,
              28,
              41
            ],
            "emoji": "🐠",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "m-ps-4",
            "text": "郊遊路上，微風吹過翠綠的樹林，樹葉發出沙沙的聲音。我們停下來享用茶點，感受大自然的寧靜。",
            "jyutping": "篇章四：樹林裏的自然聲音",
            "targetIndices": [
              13,
              23,
              33
            ],
            "emoji": "🌲",
            "imageUrl": "",
            "audioUrl": ""
          },
          {
            "id": "m-ps-5",
            "text": "忙碌的一天結束了，我整理好柔軟的枕頭。回想今天在音樂課學會的新音符，心裏既滿足又開心！",
            "jyutping": "篇章五：滿足的睡前時光",
            "targetIndices": [
              16,
              31,
              41
            ],
            "emoji": "🛏️",
            "imageUrl": "",
            "audioUrl": ""
          }
        ]
      }
    ]
  }
];
