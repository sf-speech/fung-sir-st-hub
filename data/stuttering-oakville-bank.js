// Auto-synced with data/stuttering-oakville-bank.json (Oakville STS Stuttering Module)
window.STUTTERING_OAKVILLE_BANK = {
  "moduleId": "stuttering_oakville",
  "title": "機械人流暢說話站",
  "subtitle": "Oakville 音節定時說話訓練（STS）",
  "demoSamples": [
    {
      "text": "我今日好開心",
      "syllables": [
        "我",
        "今",
        "日",
        "好",
        "開",
        "心"
      ],
      "tip": "聽下機械人點樣將每個字讀得一樣長、一樣穩！"
    },
    {
      "text": "我哋一齊去公園玩",
      "syllables": [
        "我",
        "哋",
        "一",
        "齊",
        "去",
        "公",
        "園",
        "玩"
      ],
      "tip": "家長可以同小朋友一齊跟住節奏拍枱或者點方塊！"
    }
  ],
  "severityAnchors": [
    {
      "score": 0,
      "badgeColor": "#4CAF7D",
      "title": "0 分｜完全順暢",
      "metaphor": "好圓嘅輪胎",
      "fallbackIcon": "🟢",
      "image": "./assets/stuttering/severity_0.webp",
      "alt": "爸爸揸住薄荷綠小車配圓滑輪胎順暢前行",
      "description": "車轆圓轆轆行得好順！今日傾計完全冇聽到重複字、拉長音或者卡住，講嘢輕鬆自然。"
    },
    {
      "score": 3,
      "badgeColor": "#E6A832",
      "title": "3 分｜輕微口吃",
      "metaphor": "有啲凹凸嘅輪胎",
      "fallbackIcon": "🟡",
      "image": "./assets/stuttering/severity_3.webp",
      "alt": "爸爸揸住薄荷綠小車配有少少凹凸嘅輪胎輕微震動前行",
      "description": "車轆有少少凹凸、行起上嚟輕微震下震下：間中有一兩次輕微重複（如「我、我想去」），好快自己講得返，冇覺得辛苦。"
    },
    {
      "score": 6,
      "badgeColor": "#E67E45",
      "title": "6 分｜中度口吃",
      "metaphor": "正方形輪胎",
      "fallbackIcon": "🟠",
      "image": "./assets/stuttering/severity_6.webp",
      "alt": "爸爸揸住薄荷綠小車配正方形輪胎一格一格顛簸前行",
      "description": "好似用正方形車轆咁一格一格窒住行：傾計時較常聽到重複、拉長音或短暫卡住，有時需要停一停先講到落去。"
    },
    {
      "score": 10,
      "badgeColor": "#D95D5D",
      "title": "10 分｜極嚴重口吃",
      "metaphor": "輪胎扁晒・行唔到",
      "fallbackIcon": "🔴",
      "image": "./assets/stuttering/severity_10.webp",
      "alt": "薄荷綠小車輪胎漏氣扁晒兼車頭冒煙，爸爸同小朋友停喺路邊行唔到",
      "description": "架車幾乎行唔郁：大部分句子都有明顯卡住、重複或用力掙扎，溝通吃力，小朋友可能顯得忟憎或唔想講。"
    }
  ],
  "parentVerbalFeedback": {
    "ratioReminder": "記住保持最少 5 次讚賞：1 次溫和提醒，氣氛越輕鬆效果越好！",
    "praise": [
      "啱啱呢句機械人聲好平穩呀，好叻！",
      "你一字一音慢慢講，爸爸／媽媽聽得好清楚！",
      "嘩，你換完氣再講後面半句，成句順晒呀！",
      "你今日開機械人模式開得好準時，好似小機械人隊長咁！"
    ],
    "gentleCue": [
      "冇問題喎，呢度有少少石仔卡住，我哋試下再開機械人模式慢慢講多一次？",
      "我哋一齊吸啖氣，用機械人聲一齊讀呢句好唔好？",
      "好接近啦！不如將每個字再放慢少少，一格一格讀一次！"
    ]
  },
  "levels": [
    {
      "level": 1,
      "id": "L1_words",
      "title": "Level 1｜詞語（2–4 字）",
      "goal": "建立「一字一音」均勻節奏感，低負荷儲信心",
      "games": {
        "batteryTap": {
          "id": "battery_tap",
          "name": "🤖 機械人入電站",
          "instruction": "讀一字、撳一格，幫機械人叉滿電！（單數題家長示範，雙數題小朋友讀）",
          "items": [
            {
              "word": "菠蘿油",
              "icon": "🥐"
            },
            {
              "word": "消防車",
              "icon": "🚒"
            },
            {
              "word": "朱古力",
              "icon": "🍫"
            },
            {
              "word": "士多啤梨",
              "icon": "🍓"
            },
            {
              "word": "長頸鹿",
              "icon": "🦒"
            },
            {
              "word": "過山車",
              "icon": "🎢"
            },
            {
              "word": "圖書館",
              "icon": "📚"
            },
            {
              "word": "雪糕筒",
              "icon": "🍦"
            },
            {
              "word": "紅綠燈",
              "icon": "🚦"
            },
            {
              "word": "羽毛球",
              "icon": "🏸"
            },
            {
              "word": "擦膠粒",
              "icon": "🧽"
            },
            {
              "word": "港鐵站",
              "icon": "🚇"
            }
          ]
        },
        "spinWheel": {
          "id": "spin_wheel",
          "name": "🎡 生活詞語大轉盤",
          "instruction": "揀一個主題轉一轉，用機械人聲讀出抽到嘅詞語收集齒輪！",
          "themes": [
            {
              "theme": "茶餐廳",
              "icon": "🧋",
              "words": [
                "凍檸茶",
                "雞蛋仔",
                "西多士",
                "魚蛋粉",
                "奶茶"
              ]
            },
            {
              "theme": "公園遊樂場",
              "icon": "🛝",
              "words": [
                "瀡滑梯",
                "韆鞦",
                "蹺蹺板",
                "踩單車",
                "放風箏"
              ]
            },
            {
              "theme": "可愛動物",
              "icon": "🐼",
              "words": [
                "大熊貓",
                "小海豚",
                "企鵝仔",
                "無尾熊",
                "寄居蟹"
              ]
            },
            {
              "theme": "書包文具",
              "icon": "✏️",
              "words": [
                "間尺",
                "木顏色",
                "筆袋",
                "工作紙",
                "剪刀"
              ]
            }
          ]
        }
      }
    },
    {
      "level": 2,
      "id": "L2_sentences",
      "title": "Level 2｜短句（5–8 字）",
      "goal": "穩定 5–8 字短句呼吸，保持收尾唔急",
      "games": {
        "syllableTrain": {
          "id": "syllable_train",
          "name": "🚂 機械人小火車",
          "instruction": "每個字係一卡車廂，一字一拍送架火車入港鐵站！",
          "items": [
            {
              "sentence": "我今日去公園玩",
              "icon": "🏞️"
            },
            {
              "sentence": "媽媽買咗新鮮蘋果",
              "icon": "🍎"
            },
            {
              "sentence": "細佬鍾意食魚蛋",
              "icon": "🍢"
            },
            {
              "sentence": "爸爸帶我去游水",
              "icon": "🏊"
            },
            {
              "sentence": "隻小狗喺草地跑",
              "icon": "🐕"
            },
            {
              "sentence": "我最鍾意搭港鐵",
              "icon": "🚇"
            },
            {
              "sentence": "家姐畫咗一幅靚畫",
              "icon": "🎨"
            },
            {
              "sentence": "今日天氣好舒服",
              "icon": "☀️"
            },
            {
              "sentence": "哥哥教我砌積木",
              "icon": "🧱"
            },
            {
              "sentence": "小息同同學捉迷藏",
              "icon": "🏃"
            },
            {
              "sentence": "婆婆煲咗粟米湯",
              "icon": "🥣"
            },
            {
              "sentence": "星期六去圖書館",
              "icon": "📖"
            }
          ]
        },
        "slotMachine": {
          "id": "slot_machine",
          "name": "🎰 搞笑造句老虎機",
          "instruction": "拉一下轉出搞笑短句，家長同小朋友笑住用機械人聲讀出嚟！",
          "who": [
            "大象",
            "貓仔",
            "恐龍",
            "機械人",
            "熊貓",
            "超人"
          ],
          "where": [
            "喺泳池",
            "喺課室",
            "喺月球",
            "喺沙灘",
            "喺巴士",
            "喺廚房"
          ],
          "what": [
            "食蛋撻",
            "刷牙",
            "踢足球",
            "瞓覺",
            "吹泡泡",
            "跳舞"
          ]
        }
      }
    },
    {
      "level": 3,
      "id": "L3_complex",
      "title": "Level 3｜複句（因為…所以… ／ 如果…就…）",
      "goal": "應付較高語言要求，學識喺分句中間停一拍換氣",
      "games": {
        "causeEffectBridge": {
          "id": "cause_effect_bridge",
          "name": "🌉 因果魔法橋",
          "instruction": "揀啱結果駁通條橋！行到中間「💨 換氣雲」記得停一拍吸啖氣再過橋。",
          "items": [
            {
              "clauseA": "因為今日落大雨",
              "optionsB": [
                "所以我拎雨遮",
                "所以我唔去公園",
                "所以我著雨靴"
              ]
            },
            {
              "clauseA": "因為我尋晚早瞓",
              "optionsB": [
                "所以我好有精神",
                "所以我準時起身",
                "所以我唔會眼瞓"
              ]
            },
            {
              "clauseA": "因為隻貓好肚餓",
              "optionsB": [
                "所以我餵貓糧畀佢",
                "所以佢係咁喵喵叫",
                "所以佢行去廚房"
              ]
            },
            {
              "clauseA": "因為今日好大風",
              "optionsB": [
                "所以我著多件外套",
                "所以我去放風箏",
                "所以樹葉吹晒落嚟"
              ]
            },
            {
              "clauseA": "因為我做晒功課",
              "optionsB": [
                "所以我可以睇卡通",
                "所以我落樓下玩",
                "所以媽媽讚我叻"
              ]
            },
            {
              "clauseA": "因為雪糕好快溶",
              "optionsB": [
                "所以我要快啲食",
                "所以我拎定紙巾",
                "所以唔可以擺太耐"
              ]
            },
            {
              "clauseA": "因為圖書館要靜",
              "optionsB": [
                "所以我細細聲講嘢",
                "所以我慢慢行路",
                "所以我唔會大聲笑"
              ]
            },
            {
              "clauseA": "因為妹妹跌親隻腳",
              "optionsB": [
                "所以我扶佢起身",
                "所以我幫佢貼膠布",
                "所以我安慰佢唔好喊"
              ]
            }
          ]
        },
        "ifCrystalBall": {
          "id": "if_crystal_ball",
          "name": "🔮 如果水晶球",
          "instruction": "揀一個趣味結果（或者自己諗！），用機械人聲講出完整「如果…就…」句子。",
          "items": [
            {
              "clauseA": "如果我識得飛",
              "optionsB": [
                "我就飛上白雲度玩",
                "我就唔使搭車返學"
              ]
            },
            {
              "clauseA": "如果學校冇功課",
              "optionsB": [
                "我就日日去公園玩",
                "我就同朋友砌模型"
              ]
            },
            {
              "clauseA": "如果我有一隻恐龍",
              "optionsB": [
                "我就騎佢去買雪糕",
                "我就帶佢去行沙灘"
              ]
            },
            {
              "clauseA": "如果聽日落大雪",
              "optionsB": [
                "我就喺樓下砌雪人",
                "我就飲一杯熱朱古力"
              ]
            },
            {
              "clauseA": "如果我變咗小巨人",
              "optionsB": [
                "我就一步行到山頂",
                "我就幫樹上面隻貓落嚟"
              ]
            },
            {
              "clauseA": "如果玩具識得講嘢",
              "optionsB": [
                "我就同佢哋傾計",
                "我就請佢哋食茶點"
              ]
            },
            {
              "clauseA": "如果我中咗大獎",
              "optionsB": [
                "我就請屋企人去旅行",
                "我就買好多故事書"
              ]
            },
            {
              "clauseA": "如果我可以隱形",
              "optionsB": [
                "我就玩捉迷藏實贏",
                "我就靜靜雞睇動物"
              ]
            }
          ]
        }
      }
    },
    {
      "level": 4,
      "id": "L4_connected",
      "title": "Level 4｜連貫句子／短文與傾計",
      "goal": "過渡至朗讀多句短文及無字稿自發對話",
      "games": {
        "readingTheater": {
          "id": "reading_theater",
          "name": "📖 機械人朗讀劇場",
          "instruction": "可揀「親子接力（紅藍句輪讀）」或「自己讀晒」，讀完一句撳下一句睇故事！",
          "passages": [
            {
              "id": "cha_chaan_teng",
              "title": "茶餐廳早餐",
              "icon": "🍳",
              "sentences": [
                "星期日朝早，我同爸爸去茶餐廳。",
                "我叫咗一個熱辣辣嘅菠蘿油。",
                "爸爸飲住凍奶茶，同我講笑話。",
                "食飽之後，我哋開開心心行公園。"
              ]
            },
            {
              "id": "mtr_ocean_park",
              "title": "搭港鐵去海洋公園",
              "icon": "🐧",
              "sentences": [
                "今日天氣好好，媽媽帶我搭港鐵。",
                "我哋去海洋公園睇可愛嘅企鵝。",
                "企鵝跳落水度游得非常之快。",
                "我影咗好多相，返屋企畀爺爺睇。"
              ]
            },
            {
              "id": "rainy_kitten",
              "title": "下雨天嘅小貓",
              "icon": "🐱",
              "sentences": [
                "放學嗰陣突然間落起大雨。",
                "我見到有隻白色小貓匿喺屋簷下。",
                "我企喺旁邊，幫佢擋住啲雨水。",
                "雨停之後，小貓向我叫咗一聲先走。"
              ]
            },
            {
              "id": "school_sports_day",
              "title": "學校陸運會",
              "icon": "🏅",
              "sentences": [
                "今日係我哋學校嘅陸運會。",
                "我參加咗六十米短跑比賽。",
                "同學喺看台上面大聲幫我打氣。",
                "雖然冇拎第一，但我跑完好有滿足感。"
              ]
            }
          ]
        },
        "storyDice": {
          "id": "story_dice",
          "name": "🎲 故事骰仔・機械人新聞台",
          "instruction": "擲出 3 張圖示，唔睇字稿！輪流用機械人聲講出 3 句連貫小故事。",
          "characters": [
            {
              "label": "小太空人",
              "icon": "🧑‍🚀"
            },
            {
              "label": "消防員叔叔",
              "icon": "👨‍🚒"
            },
            {
              "label": "貪食貓仔",
              "icon": "🐱"
            },
            {
              "label": "小恐龍",
              "icon": "🦕"
            },
            {
              "label": "魔法師",
              "icon": "🧙"
            },
            {
              "label": "小偵探",
              "icon": "🕵️"
            }
          ],
          "places": [
            {
              "label": "港鐵車廂",
              "icon": "🚇"
            },
            {
              "label": "麵包舖",
              "icon": "🥐"
            },
            {
              "label": "沙灘",
              "icon": "🏖️"
            },
            {
              "label": "學校操場",
              "icon": "🏫"
            },
            {
              "label": "山頂公園",
              "icon": "⛰️"
            },
            {
              "label": "圖書館",
              "icon": "📚"
            }
          ],
          "events": [
            {
              "label": "搵到神秘寶箱",
              "icon": "🧰"
            },
            {
              "label": "唔小心跌咗雪糕",
              "icon": "🍦"
            },
            {
              "label": "幫小鳥搵返媽媽",
              "icon": "🐦"
            },
            {
              "label": "突然落大雨",
              "icon": "🌧️"
            },
            {
              "label": "收到生日驚喜",
              "icon": "🎁"
            },
            {
              "label": "參加跑步比賽",
              "icon": "🏃"
            }
          ]
        },
        "oneMinChat": {
          "id": "one_min_chat",
          "name": "⏳ 傾計 1 分鐘挑戰",
          "instruction": "抽一張話題卡，開 1 分鐘溫和泡泡計時器，用「輕量機械人聲」輕鬆傾計！",
          "topics": [
            {
              "prompt": "今日小息或者放學後，你玩咗啲咩最開心？",
              "icon": "🎈"
            },
            {
              "prompt": "如果聽日係假期，你最想去香港邊度玩？點解？",
              "icon": "🗺️"
            },
            {
              "prompt": "你最鍾意食邊三樣嘢？可唔可以形容下咩味道？",
              "icon": "🍜"
            },
            {
              "prompt": "最近睇過邊套卡通片或者故事書最精彩？講畀我聽！",
              "icon": "📺"
            },
            {
              "prompt": "如果可以養一隻神奇寵物，你會想養咩？點照顧佢？",
              "icon": "🐾"
            },
            {
              "prompt": "你最鍾意上邊一堂（體育／視藝／音樂／電腦）？做啲咩？",
              "icon": "🎨"
            },
            {
              "prompt": "話我知你最叻做嘅一樣嘢，同埋點樣學返嚟嘅！",
              "icon": "⭐"
            },
            {
              "prompt": "如果要設計一個新遊樂場，入面會有咩設施？",
              "icon": "🎡"
            },
            {
              "prompt": "屋企入面有邊件事令你覺得最搞笑？",
              "icon": "😆"
            },
            {
              "prompt": "下次生日你想點樣慶祝？想請邊個嚟？",
              "icon": "🎂"
            }
          ]
        }
      }
    }
  ]
};
