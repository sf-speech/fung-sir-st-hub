/**
 * 馮Sir魔法言語小天地 v3.8 — 「複句建築師」專用題庫與繪本場景引擎
 * 鎖定 6 組香港小學核心連接詞 × 6 步進階治療階梯（含 STEP 6B 純前後句邏輯正誤裁判）
 */
window.FUNG_COMPLEX_DATA = (function () {
  const STEPS = [
    { key: 'step1', shortLabel: '① 認讀', title: '① 認讀魔法連接詞' },
    { key: 'step2', shortLabel: '② 練寫', title: '② 田字格手寫臨摹' },
    { key: 'step3', shortLabel: '③ 形近字', title: '③ 4選1正確寫法辨識' },
    { key: 'step4', shortLabel: '④ 兩格圖造句', title: '④ 兩格圖造句與自檢' },
    { key: 'step5', shortLabel: '⑤ Fade Out', title: '⑤ 漸進撤提示造句 (Fade Out Cue)' },
    { key: 'step6a', shortLabel: '⑥A 大對決', title: '⑥A 混合連接詞大對決' },
    { key: 'step6b', shortLabel: '⑥B 邏輯裁判', title: '⑥B 前後句邏輯小裁判' },
    { key: 'step6c', shortLabel: '⑥C 句塊重組', title: '⑥C 句塊建築與生活實戰' }
  ];

  const CONNECTIVES = [
    {
      id: 'cs-because',
      name: '因為……，所以……',
      shortName: '因為…所以…',
      category: '因果關係',
      jyutping: 'jan1 wai6 …… ， so2 ji5 ……',
      speakDemo: '因為，所以。因為……，所以……。',
      logicSymbol: '➡️',
      logicRule: '先講「原因」，再用「所以」帶出自然出現的「結果」。',
      spokenBridge: '口語常說「因為…所以… / 因為咁所以…」，書面語完整寫作「因為……，所以……」。',
      color: '#F59E0B',
      writeChars: ['因', '為', '所', '以'],
      templateParts: ['因為', '，', '所以', '。'],
      fadePartial: ['因＿', '，', '所＿', '。'],
      checkItems: [
        '我有清楚說出「因為……」',
        '我有說出連接詞「……，所以……」',
        '我有講齊左格（原因）和右格（結果）',
        '整句語氣自然、前後因果合理'
      ],
      lifeMission: '今天放學後或吃晚飯時，用「因為……，所以……」向家人解釋一件生活小事（例如：因為天黑了，所以要開燈）。',
      orthographyQuestions: [
        {
          prompt: '選出「因為」的正確「因」字：',
          speakText: '邊個係因為嘅因字？提示：一個四方框入面裝住一個大字！',
          options: ['因', '困', '囚', '回'],
          answerIndex: 0,
          tip: '「因」的大方框「囗」裡面是一個「大」字；裡面是「木」則是「困」，裡面是「人」則是「囚」。'
        },
        {
          prompt: '選出「因為」的正確「為」字：',
          speakText: '邊個係因為嘅為字？留意右邊有一點，唔需要企人邊！',
          options: ['偽', '為', '辦', '寫'],
          answerIndex: 1,
          tip: '「因為」的「為」沒有左邊的「亻」（單人旁）；「偽」才解作真偽的偽。'
        },
        {
          prompt: '選出「所以」的正確「所」字：',
          speakText: '邊個係所以嘅所字？左邊係戶字，右邊係斤字！',
          options: ['近', '折', '所', '新'],
          answerIndex: 2,
          tip: '「所」字由左邊「户」和右邊「斤」組成，小心不要與提手旁的「折」混淆。'
        },
        {
          prompt: '選出「所以」的正確「以」字：',
          speakText: '邊個係所以嘅以字？小心唔好揀錯類似嘅似，或者自己嘅已！',
          options: ['似', '已', '己', '以'],
          answerIndex: 3,
          tip: '「所以」的「以」沒有單人旁「亻」（似）；左邊是一豎一提、中間一點，不要寫成「已／己」。'
        },
        {
          prompt: '下列哪一組連接詞的寫法完全正確？',
          speakText: '請選出寫法完全正確嘅因為所以！',
          options: ['因為……，所似……', '因為……，所以……', '困為……，所以……', '因為……，所已……'],
          answerIndex: 1,
          tip: '記緊「因」裡是大，「以」無企人邊，合起來就是「因為……，所以……」。'
        }
      ],
      scenes: [
        {
          id: 'because-rain',
          title: '大雨撐傘',
          leftArtKey: 'rain_cloud',
          rightArtKey: 'yellow_umbrella',
          leftCue: '突然下起大雨',
          rightCue: '小明撐起黃色雨傘',
          modelSentence: '因為天上突然下起大雨，所以小明撐起黃色雨傘。',
          fadeCPrompt: '窗外突然下起大雨，如果是你，你會怎麼做？請用「因為……，所以……」完整說出來！'
        },
        {
          id: 'because-sleep',
          title: '晚睡打呵欠',
          leftArtKey: 'late_clock',
          rightArtKey: 'sleepy_desk',
          leftCue: '弟弟昨晚很晚才睡',
          rightCue: '今天上課時不停打呵欠',
          modelSentence: '因為弟弟昨晚很晚才睡覺，所以今天早上不停打呵欠。',
          fadeCPrompt: '如果哥哥昨晚看書到很夜才睡覺，第二天早上可能會怎樣呢？請用「因為……，所以……」接下去！'
        },
        {
          id: 'because-practice',
          title: '練習獲讚賞',
          leftArtKey: 'study_desk',
          rightArtKey: 'star_trophy',
          leftCue: '晴晴每天勤力練習說話',
          rightCue: '獲得老師和同學的讚賞',
          modelSentence: '因為晴晴每天勤力練習說話，所以她的發音越來越清晰，獲得大家讚賞。',
          fadeCPrompt: '看到同學每天努力練習，最後會出現什麼好結果？請用「因為……，所以……」造一個句子！'
        }
      ],
      buildItems: [
        {
          id: 'b-build-1',
          hint: '下雨了，小明出門時做了什麼？',
          blocks: ['因為', '窗外突然下起大雨，', '所以', '小明', '帶了黃色雨傘出門。'],
          fullSentence: '因為窗外突然下起大雨，所以小明帶了黃色雨傘出門。'
        },
        {
          id: 'b-build-2',
          hint: '為什麼哥哥早上會很有精神？',
          blocks: ['因為', '哥哥昨晚準時睡覺，', '所以', '他今天早上', '非常有精神。'],
          fullSentence: '因為哥哥昨晚準時睡覺，所以他今天早上非常有精神。'
        }
      ]
    },
    {
      id: 'cs-while',
      name: '一邊……，一邊……',
      shortName: '一邊…一邊…',
      category: '同時並列',
      jyutping: 'jat1 bin1 …… ， jat1 bin1 ……',
      speakDemo: '一邊，一邊。一邊……，一邊……。',
      logicSymbol: '➕',
      logicRule: '同一個人在同一時間裡，同時進行兩個可以一起做的動作。',
      spokenBridge: '口語常說「一路……一路……」，寫成標準書面語時要用「一邊……，一邊……」。',
      color: '#0EA5E9',
      writeChars: ['一', '邊'],
      templateParts: ['一邊', '，', '一邊', '。'],
      fadePartial: ['一＿', '，', '一＿', '。'],
      checkItems: [
        '我有清楚說出第一個「一邊……」',
        '我有說出第二個「一邊……」',
        '兩個動作是同一個人可以同時進行的',
        '語句完整通順'
      ],
      lifeMission: '今天看看自己或家人同時做哪兩件開心的事，用「一邊……，一邊……」講一句完整句子（例如：爸爸一邊煮飯，一邊聽新聞）。',
      orthographyQuestions: [
        {
          prompt: '選出「一邊」的正確「邊」字：',
          speakText: '邊個係一邊嘅邊字？留意辵字部裡面係鼻字頂部同方字底！',
          options: ['邊', '遠', '這', '道'],
          answerIndex: 0,
          tip: '「邊」裡面上面是「自／白」與「穴」相近的部件，下面藏著一個「方」字；注意不要看成「遠／這／道」。'
        },
        {
          prompt: '「一路走，一路唱歌」寫成書面語時應該用：',
          speakText: '將口語一路走一路唱歌轉成書面語，應該揀邊個？',
          options: ['一邊……，一遠……', '一邊……，一邊……', '這編……，這編……', '一道……，一道……'],
          answerIndex: 1,
          tip: '廣東話口語的「一路…一路…」對應書面語「一邊……，一邊……」，兩個字都是「邊」。'
        },
        {
          prompt: '選出完全正確的連接詞組：',
          speakText: '邊個選項嘅一邊一邊完全寫啱？',
          options: ['一編……，一編……', '一遠……，一遠……', '一邊……，一邊……', '以邊……，以邊……'],
          answerIndex: 2,
          tip: '「邊」有「辶」字底（代表旁邊、路邊），不是絲字旁的「編」喔！'
        },
        {
          prompt: '為句子選出寫法正確的漢字：「小鳥＿ ＿飛翔，＿ ＿快樂地唱歌。」',
          speakText: '小鳥一邊飛翔，一邊快樂地唱歌，應該填邊一組？',
          options: ['二邊 / 二邊', '一點 / 一點', '一過 / 一過', '一邊 / 一邊'],
          answerIndex: 3,
          tip: '數字「一」加「邊」，前後兩個都要一模一樣：「一邊……，一邊……」。'
        }
      ],
      scenes: [
        {
          id: 'while-paint',
          title: '聽歌畫畫',
          leftArtKey: 'music_notes',
          rightArtKey: 'paint_canvas',
          leftCue: '妹妹輕輕聽着音樂',
          rightCue: '開心地畫畫',
          modelSentence: '妹妹一邊聽輕快的音樂，一邊開心地畫畫。',
          fadeCPrompt: '妹妹正在一邊聽音樂，她同時還可以安全地做什麼開心的事？請用「一邊……，一邊……」說出來！'
        },
        {
          id: 'while-cook',
          title: '煮飯聊天',
          leftArtKey: 'cook_pot',
          rightArtKey: 'happy_talk',
          leftCue: '媽媽在廚房煮晚餐',
          rightCue: '溫柔地和我們聊天',
          modelSentence: '媽媽一邊在廚房煮晚餐，一邊溫柔地和我們聊天。',
          fadeCPrompt: '媽媽在廚房準備晚餐的時候，還能同時做什麼動作呢？請用「一邊……，一邊……」造句！'
        },
        {
          id: 'while-tram',
          title: '叮叮睇景',
          leftArtKey: 'tram_window',
          rightArtKey: 'scenic_city',
          leftCue: '小朗坐在叮叮車上層',
          rightCue: '欣賞香港街道的景色',
          modelSentence: '小朗一邊乘搭叮叮車，一邊欣賞窗外美麗的香港街景。',
          fadeCPrompt: '想像自己坐在叮叮車上層靠窗位置，你可以一邊搭車，一邊做什麼？'
        }
      ],
      buildItems: [
        {
          id: 'w-build-1',
          hint: '弟弟在做這兩件開心的事：',
          blocks: ['弟弟', '一邊', '聽輕快的音樂，', '一邊', '畫出美麗的圖畫。'],
          fullSentence: '弟弟一邊聽輕快的音樂，一邊畫出美麗的圖畫。'
        },
        {
          id: 'w-build-2',
          hint: '同學在課室練習時很認真：',
          blocks: ['我們', '一邊', '看圖畫卡，', '一邊', '大聲練習發音。'],
          fullSentence: '我們一邊看圖畫卡，一邊大聲練習發音。'
        }
      ]
    },
    {
      id: 'cs-if',
      name: '如果……，就……',
      shortName: '如果…就…',
      category: '假設推論',
      jyutping: 'jyu4 gwo2 …… ， zau6 ……',
      speakDemo: '如果，就。如果……，就……。',
      logicSymbol: '💭',
      logicRule: '先假設一個未發生或可能出現的情況（如果…），再推想之後會發生的事情（就…）。',
      spokenBridge: '口語有時會講「如果……咪……」，寫書面語記得把「咪」寫成「就」。',
      color: '#8B5CF6',
      writeChars: ['如', '果', '就'],
      templateParts: ['如果', '，', '就', '。'],
      fadePartial: ['如＿', '，', '＿', '。'],
      checkItems: [
        '我有清楚說出「如果……」的假設情況',
        '我有說出「……就……」的合理結果',
        '假設與結果兩格意思連貫',
        '語氣自然、像在思考或計劃一樣'
      ],
      lifeMission: '睡前和爸媽一起用「如果……，就……」想像明天的計劃或天氣安排（例如：如果明天不下雨，我們就去公園散步）。',
      orthographyQuestions: [
        {
          prompt: '選出「如果」的正確「如」字：',
          speakText: '邊個係如果嘅如字？左邊係女字旁，右邊係口字！',
          options: ['如', '好', '知', '她'],
          answerIndex: 0,
          tip: '「如」是「女」＋「口」；不要與「好」（女＋子）或「知」（矢＋口）搞亂。'
        },
        {
          prompt: '選出「如果」的正確「果」字：',
          speakText: '邊個係如果嘅果字？上面係日字，下面係木字一豎穿通！',
          options: ['呆', '果', '里', '課'],
          answerIndex: 1,
          tip: '「果」像樹上結出果實：上部為田/日狀，下面一豎一直穿到底部的「木」。'
        },
        {
          prompt: '選出「……就……」的正確「就」字：',
          speakText: '邊個係如果就嘅就字？左邊係京字，右邊係尤字！',
          options: ['京', '亮', '就', '龍'],
          answerIndex: 2,
          tip: '「就」由「京」和「尤」組成（右上角記得有一點），不是「京」單獨一字或「亮」。'
        },
        {
          prompt: '下列哪一組寫法完全正確？',
          speakText: '邊一組如果就完全寫啱？',
          options: ['如里……，就……', '好果……，就……', '如果……，京……', '如果……，就……'],
          answerIndex: 3,
          tip: '記住：「女口如、日木果、京尤就」＝「如果……，就……」。'
        }
      ],
      scenes: [
        {
          id: 'if-kite',
          title: '晴天放風箏',
          leftArtKey: 'sunny_sky',
          rightArtKey: 'park_kite',
          leftCue: '明天陽光普照',
          rightCue: '一起去維園放風箏',
          modelSentence: '如果明天陽光普照，我們就一起去維多利亞公園放風箏。',
          fadeCPrompt: '如果這個週末天色放晴、陽光明媚，你想安排什麼活動？請用「如果……，就……」說出來！'
        },
        {
          id: 'if-octopus',
          title: '遺失八達通',
          leftArtKey: 'lost_card',
          rightArtKey: 'mtr_helper',
          leftCue: '發現八達通不見了',
          rightCue: '冷靜向港鐵職員求助',
          modelSentence: '如果發現八達通不見了，我們就應該冷靜向港鐵職員求助。',
          fadeCPrompt: '如果在港鐵站發現自己遺失了八達通，你應該怎麼處理？用「如果……，就……」想出解決方法！'
        },
        {
          id: 'if-finish',
          title: '準時做功課',
          leftArtKey: 'homework_done',
          rightArtKey: 'storybook_read',
          leftCue: '五點前完成所有功課',
          rightCue: '晚飯後看魔法故事書',
          modelSentence: '如果我在五點前完成所有功課，晚飯後就可以看魔法故事書。',
          fadeCPrompt: '如果你今天比平時早很多完成功課和語言練習，多出來的時間你會做什麼？'
        }
      ],
      buildItems: [
        {
          id: 'i-build-1',
          hint: '假設明天下雨，體育課會安排在哪裡？',
          blocks: ['如果', '明天早上突然下雨，', '我們', '就', '留在有蓋操場上課。'],
          fullSentence: '如果明天早上突然下雨，我們就留在有蓋操場上課。'
        },
        {
          id: 'i-build-2',
          hint: '假設同學跌倒了，你會怎麼幫忙？',
          blocks: ['如果', '看見同學不小心跌倒，', '我', '就', '立刻扶他起來並關心他。'],
          fullSentence: '如果看見同學不小心跌倒，我就立刻扶他起來並關心他。'
        }
      ]
    },
    {
      id: 'cs-although',
      name: '雖然……，但是……',
      shortName: '雖然…但是…',
      category: '轉折對比',
      jyutping: 'seoi1 jin4 …… ， daan6 si6 ……',
      speakDemo: '雖然，但是。雖然……，但是……。',
      logicSymbol: '⚡',
      logicRule: '前後兩件事出現出乎意料的反轉：前面好像會阻止後面，後面卻反過來成功或照樣發生。',
      spokenBridge: '廣東話平時講「雖然……，不過……」，寫成學校要求的書面語要用「雖然……，但是……」。',
      color: '#EC4899',
      writeChars: ['雖', '然', '但', '是'],
      templateParts: ['雖然', '，', '但是', '。'],
      fadePartial: ['雖＿', '，', '但＿', '。'],
      checkItems: [
        '我有清楚說出「雖然……」的事實',
        '我有說出轉彎位「……但是……」',
        '前後兩格呈現對比或出乎意料的反轉',
        '沒有誤用成「因為…所以…」'
      ],
      lifeMission: '留意生活中「有困難但仍然做到」的小時刻，用「雖然……，但是……」鼓勵自己或稱讚家人！',
      orthographyQuestions: [
        {
          prompt: '選出「雖然」的正確「雖」字：',
          speakText: '邊個係雖然嘅雖字？左上方有個小口，左下係虫，右邊係隹字！',
          options: ['雖', '離', '難', '強'],
          answerIndex: 0,
          tip: '「雖」左邊是「口＋虫」，右邊是「隹」（四橫）；「難／離」左邊不是「口＋虫」。'
        },
        {
          prompt: '選出「雖然」的正確「然」字：',
          speakText: '邊個係雖然嘅然字？下面係四點水，左邊冇火字旁！',
          options: ['燃', '然', '熱', '照'],
          answerIndex: 1,
          tip: '「雖然」的「然」沒有左邊的「火」字旁（加火旁是「燃燒」的燃）。'
        },
        {
          prompt: '選出「但是」的正確「但」字：',
          speakText: '邊個係但是嘅但字？左邊企人邊，右邊日子下面一橫！',
          options: ['旦', '伯', '但', '怕'],
          answerIndex: 2,
          tip: '「但」左邊一定要有單人旁「亻」，右邊是「旦」。'
        },
        {
          prompt: '選出「但是」的正確「是」字：',
          speakText: '邊個係但是嘅是字？上面日字，下面正字變形！',
          options: ['足', '走', '定', '是'],
          answerIndex: 3,
          tip: '「是」上面是「日」，下面撇捺展開；小心與上面的「口」的「足」混淆。'
        },
        {
          prompt: '選出完全正確的轉折連接詞：',
          speakText: '請選出寫法完全正確嘅雖然但是！',
          options: ['雖燃……，但是……', '雖然……，旦是……', '雖然……，但是……', '難然……，但是……'],
          answerIndex: 2,
          tip: '「雖然」不用火旁，「但是」要有企人旁！'
        }
      ],
      scenes: [
        {
          id: 'alt-run',
          title: '微雨照跑步',
          leftArtKey: 'light_rain',
          rightArtKey: 'boy_jogging',
          leftCue: '早上天色灰暗又下微雨',
          rightCue: '哥哥仍然堅持到公園跑步',
          modelSentence: '雖然早上正下著微雨，但是哥哥仍然準時到公園練習跑步。',
          fadeCPrompt: '雖然早上天氣灰暗有點毛毛雨，但哥哥沒偷懶，請用「雖然……，但是……」講出他做了什麼！'
        },
        {
          id: 'alt-math',
          title: '難題不放棄',
          leftArtKey: 'hard_puzzle',
          rightArtKey: 'idea_bulb',
          leftCue: '這道數學題很複雜',
          rightCue: '小芳細心思考並解答出來',
          modelSentence: '雖然這道數學題非常複雜，但是小芳冷靜思考，終於順利解答。',
          fadeCPrompt: '雖然遇到一道看起來很難的功課難題，如果小主角沒有放棄，故事會怎樣反轉呢？'
        },
        {
          id: 'alt-puppy',
          title: '小狗真勇敢',
          leftArtKey: 'small_puppy',
          rightArtKey: 'brave_guard',
          leftCue: '這隻柴犬體型很小',
          rightCue: '性格十分勇敢保護主人',
          modelSentence: '雖然這隻柴犬體型很小，但是牠非常勇敢，總是在門口保護主人。',
          fadeCPrompt: '雖然這隻小狗的體型很小，但牠有哪些意想不到的厲害本領？請用「雖然……，但是……」說說看！'
        }
      ],
      buildItems: [
        {
          id: 'a-build-1',
          hint: '天氣和哥哥的表現剛好相反：',
          blocks: ['雖然', '今天的天氣非常寒冷，', '但是', '哥哥仍然準時起身', '回校參加早操。'],
          fullSentence: '雖然今天的天氣非常寒冷，但是哥哥仍然準時起身回校參加早操。'
        },
        {
          id: 'a-build-2',
          hint: '書本很厚，結果妹妹怎樣？',
          blocks: ['雖然', '這本繪本十分厚，', '但是', '妹妹每日堅持閱讀，', '很快就看完了。'],
          fullSentence: '雖然這本繪本十分厚，但是妹妹每日堅持閱讀，很快就看完了。'
        }
      ]
    },
    {
      id: 'cs-inorder',
      name: '為了……，……',
      shortName: '為了…，…',
      category: '目的行動',
      jyutping: 'wai6 liu5 …… ， ……',
      speakDemo: '為了。為了……，……。',
      logicSymbol: '🎯',
      logicRule: '先講心中想達到的目標或目的（為了…），逗號後緊接講實際付出的行動！',
      spokenBridge: '講自己想達到什麼心願而去做某件事時，可以直接以「為了……」放句首。',
      color: '#10B981',
      writeChars: ['為', '了'],
      templateParts: ['為了', '，', '', '。'],
      fadePartial: ['為＿', '，', '', '。'],
      checkItems: [
        '我有先用「為了……」講出目標或心願',
        '逗號後面有緊接說出採取的實際行動',
        '行動必須真的能幫助達到前面的目的',
        '沒有多餘錯放「所以」在後半句'
      ],
      lifeMission: '想一想你做某件事的目的（例如保護牙齒、考好默書），用「為了……，我每天……」向爸媽分享！',
      orthographyQuestions: [
        {
          prompt: '選出「為了」的正確「了」字：',
          speakText: '邊個係為了嘅了字？好簡單只有兩筆，橫撇加彎鉤！',
          options: ['了', '子', '予', '矛'],
          answerIndex: 0,
          tip: '「了」只有兩筆；中間加一橫變「子」，上面多一點一撇就變成「予」或「矛」。'
        },
        {
          prompt: '選出寫法完全正確的詞語：',
          speakText: '邊個選項嘅為了完全寫啱？',
          options: ['為子', '為了', '偽了', '為予'],
          answerIndex: 1,
          tip: '記得是「為」＋兩筆的「了」＝「為了」。'
        },
        {
          prompt: '選出句中正確的空缺詞語：「＿ ＿ 讓寵物吃得飽，我每天用心做練習。」',
          speakText: '為了讓寵物吃得飽，我每天用心做練習，邊個寫法啱？',
          options: ['偽了', '為子', '為了', '所以'],
          answerIndex: 2,
          tip: '前半句「讓寵物吃得飽」是目標，應該配「為了」（且「為」無企人邊）。'
        },
        {
          prompt: '選出「為了」正確字形的組合：',
          speakText: '邊一個先係真正嘅為了？',
          options: ['馬了', '寫了', '偽子', '為了'],
          answerIndex: 3,
          tip: '留心看清楚「為」字筆畫與兩筆「了」，選出「為了」。'
        }
      ],
      scenes: [
        {
          id: 'in-dictation',
          title: '備戰默書',
          leftArtKey: 'goal_medal',
          rightArtKey: 'study_desk',
          leftCue: '在中文默書取得好成績',
          rightCue: '每天放學後認真溫習',
          modelSentence: '為了在中文默書取得好成績，我每天放學後都認真溫習詞語。',
          fadeCPrompt: '如果你想在下次中文默書或說話比賽拿到好成績，你會付出什麼行動？請用「為了……，我……」造句！'
        },
        {
          id: 'in-teeth',
          title: '保護牙齒',
          leftArtKey: 'bright_smile',
          rightArtKey: 'brush_teeth',
          leftCue: '保持牙齒潔白健康',
          rightCue: '早晚細心刷牙兩分鐘',
          modelSentence: '為了保持牙齒潔白健康，弟弟早晚都會細心刷牙。',
          fadeCPrompt: '為了保持牙齒健康不怕蛀牙，我們每天應該做什麼好習慣？用「為了……，……」說一說！'
        },
        {
          id: 'in-pet',
          title: '儲星養寵',
          leftArtKey: 'happy_pet_goal',
          rightArtKey: 'speech_practice',
          leftCue: '儲更多能量星帶寵物坐天星小輪',
          rightCue: '每週三次完成語言魔法練習',
          modelSentence: '為了儲夠能量星帶寵物遊維港，我每週三次都完成練習。',
          fadeCPrompt: '為了幫你的小寵物解鎖更多香港站點或新帽飾，你會怎樣做呢？'
        }
      ],
      buildItems: [
        {
          id: 'o-build-1',
          hint: '先講目標 🎯，再講行動：',
          blocks: ['為了', '趕及乘搭早晨校車，', '志明', '每天準時七時起床', '穿校服吃早餐。'],
          fullSentence: '為了趕及乘搭早晨校車，志明每天準時七時起床穿校服吃早餐。'
        },
        {
          id: 'o-build-2',
          hint: '為了讓課室變得更整潔……',
          blocks: ['為了', '保持課室整潔衛生，', '同學們', '下課前都會合作', '放好桌椅和圖書。'],
          fullSentence: '為了保持課室整潔衛生，同學們下課前都會合作放好桌椅和圖書。'
        }
      ]
    },
    {
      id: 'cs-aslongas',
      name: '只要……，就……',
      shortName: '只要…就…',
      category: '充分條件',
      jyutping: 'zi2 jiu3 …… ， zau6 ……',
      speakDemo: '只要，就。只要……，就……。',
      logicSymbol: '🔑',
      logicRule: '「只要……」是做得到的「鎖匙條件」，只要做到了這一點，「就……」自然能帶來好結果！',
      spokenBridge: '說話鼓勵別人時常用「只要做齊…就會成功」，跟「如果」相比更強調「這就是關鍵方法」。',
      color: '#0284C7',
      writeChars: ['只', '要', '就'],
      templateParts: ['只要', '，', '就', '。'],
      fadePartial: ['只＿', '，', '＿', '。'],
      checkItems: [
        '我有說出關鍵條件「只要……」',
        '我有說出隨之而來的結果「……就……」',
        '前面的條件確實合理又做得到',
        '前後句連貫積極、鼓勵人前進'
      ],
      lifeMission: '遇到覺得有點挑戰的事（例如練難發的音或寫生字）時，用「只要……，就……」幫自己打打氣！',
      orthographyQuestions: [
        {
          prompt: '選出「只要」的正確「只」字：',
          speakText: '邊個係只要嘅只字？上面係口字，下面係一撇一點八字腳！',
          options: ['只', '兄', '古', '另'],
          answerIndex: 0,
          tip: '「只」上面是「口」，下面簡單一撇一點；加兩橫「口＋儿」是兄弟的「兄」。'
        },
        {
          prompt: '選出「只要」的正確「要」字：',
          speakText: '邊個係只要嘅要字？上面似西字封頂，下面係女字！',
          options: ['耍', '要', '西', '安'],
          answerIndex: 1,
          tip: '「要」下面是「女」，上面是「覀」；「耍」（上面是而）解作玩耍，不要搞混喔！'
        },
        {
          prompt: '選出完全正確的連接詞組合：',
          speakText: '邊個選項嘅只要就完全寫啱？',
          options: ['兄要……，就……', '只耍……，就……', '只要……，就……', '只要……，亮……'],
          answerIndex: 2,
          tip: '仔細對比：「只（口+八）、要（覀+女）、就（京+尤）」，三字全對才是「只要……，就……」。'
        },
        {
          prompt: '「只要堅持每天練習，＿ 能進步。」橫線應填：',
          speakText: '只要堅持每天練習，就能進步，應該揀邊一個就字？',
          options: ['京', '龍', '亮', '就'],
          answerIndex: 3,
          tip: '「只要」通常配合「就」一起出現（「只有」才配合「才」）。'
        }
      ],
      scenes: [
        {
          id: 'as-speech',
          title: '練好發音',
          leftArtKey: 'speech_practice',
          rightArtKey: 'star_trophy',
          leftCue: '每天用心練習五分鐘',
          rightCue: '能把難發的音說得清脆動聽',
          modelSentence: '只要每天用心練習五分鐘，就能把難發的音說得清脆動聽。',
          fadeCPrompt: '學習發音或講故事時，只要你每天做到什麼小習慣，就一定會大有進步？'
        },
        {
          id: 'as-tidy',
          title: '合力執拾',
          leftArtKey: 'tidy_together',
          rightArtKey: 'neat_classroom',
          leftCue: '大家分工合作整理圖書架',
          rightCue: '十分鐘內把課室收拾整齊',
          modelSentence: '只要大家分工合作整理圖書架，就能很快把課室收拾得整整齊齊。',
          fadeCPrompt: '課室裡玩具和圖書散滿一地，只要同學們怎樣做，就能很快收拾整齊？'
        },
        {
          id: 'as-save',
          title: '儲蓄解鎖',
          leftArtKey: 'collect_stars',
          rightArtKey: 'ferris_happy',
          leftCue: '持續儲蓄語言能量星',
          rightCue: '成功解鎖中環海濱摩天輪',
          modelSentence: '只要持續儲蓄語言能量星，就能帶寵物登上中環摩天輪。',
          fadeCPrompt: '想要帶你的魔法寵物去更遠的香港景點，只要怎樣做就可以了？'
        }
      ],
      buildItems: [
        {
          id: 'l-build-1',
          hint: '給自己鼓勵的發音秘訣：',
          blocks: ['只要', '放慢速度看清舌位，', '我們', '就', '可以把字音說準確。'],
          fullSentence: '只要放慢速度看清舌位，我們就可以把字音說準確。'
        },
        {
          id: 'l-build-2',
          hint: '怎樣才能趕得上校車？',
          blocks: ['只要', '昨晚先整理好書包，', '早上', '就', '不會忘記帶功課。'],
          fullSentence: '只要昨晚先整理好書包，早上就不會忘記帶功課。'
        }
      ]
    }
  ];

  // Step 6A: Contrastive Discrimination (混合對比大對決 — 12 題)
  const CONTRAST_DUEL = [
    {
      id: 'duel-1',
      leftArtKey: 'rain_cloud',
      rightArtKey: 'yellow_umbrella',
      leftClause: '天上突然下起大雨',
      rightClause: '小明撐起黃色雨傘',
      options: ['cs-because', 'cs-although', 'cs-while'],
      answerId: 'cs-because',
      explain: '「下雨」導致「撐傘」，屬於順向的原因與結果，所以選因果「因為……，所以……」。'
    },
    {
      id: 'duel-2',
      leftArtKey: 'light_rain',
      rightArtKey: 'boy_jogging',
      leftClause: '外面正下著微雨',
      rightClause: '哥哥仍然準時到公園跑步',
      options: ['cs-because', 'cs-although', 'cs-while'],
      answerId: 'cs-although',
      explain: '下雨原本令人想留在室內，但他反而出門跑步，前後出現轉折反差，所以選「雖然……，但是……」。'
    },
    {
      id: 'duel-3',
      leftArtKey: 'goal_medal',
      rightArtKey: 'study_desk',
      leftClause: '在中文默書取得好成績 🎯',
      rightClause: '小明每天認真溫習詞語',
      options: ['cs-inorder', 'cs-because', 'cs-although'],
      answerId: 'cs-inorder',
      explain: '「取得好成績」是想達到的目標（未來目的），「認真溫習」是付出的行動，所以最準確是用「為了……，……」。'
    },
    {
      id: 'duel-4',
      leftArtKey: 'music_notes',
      rightArtKey: 'paint_canvas',
      leftClause: '妹妹聽輕快的音樂',
      rightClause: '拿起畫筆畫圖畫',
      options: ['cs-while', 'cs-although', 'cs-because'],
      answerId: 'cs-while',
      explain: '「聽音樂」和「畫畫」是同一個人在同一時間一起做的兩個動作，要用「一邊……，一邊……」。'
    },
    {
      id: 'duel-5',
      leftArtKey: 'sunny_sky',
      rightArtKey: 'park_kite',
      leftClause: '明天陽光普照',
      rightClause: '我們去維多利亞公園放風箏',
      options: ['cs-if', 'cs-while', 'cs-although'],
      answerId: 'cs-if',
      explain: '明天是否放晴還未發生，屬於先假設情況再決定行動，所以用假設「如果……，就……」。'
    },
    {
      id: 'duel-6',
      leftArtKey: 'speech_practice',
      rightArtKey: 'star_trophy',
      leftClause: '每天用心練習五分鐘 🔑',
      rightClause: '能把發音越練越清楚',
      options: ['cs-aslongas', 'cs-although', 'cs-while'],
      answerId: 'cs-aslongas',
      explain: '強調只要做到「每天練五分鐘」這個關鍵條件便能成功，用「只要……，就……」。'
    },
    {
      id: 'duel-7',
      leftArtKey: 'hard_puzzle',
      rightArtKey: 'idea_bulb',
      leftClause: '這道數學題很難',
      rightClause: '小芳沒有放棄，最後順利解決',
      options: ['cs-although', 'cs-because', 'cs-inorder'],
      answerId: 'cs-although',
      explain: '題目很「難」原本以為會做不到，結果卻「解決」了——呈現出反轉對比，應用「雖然……，但是……」。'
    },
    {
      id: 'duel-8',
      leftArtKey: 'late_clock',
      rightArtKey: 'sleepy_desk',
      leftClause: '弟弟昨晚很晚才睡覺',
      rightClause: '今天上課時不停打呵欠',
      options: ['cs-because', 'cs-although', 'cs-if'],
      answerId: 'cs-because',
      explain: '「很晚睡覺」是已發生的原因，引致今天打呵欠的結果，屬於直接因果「因為……，所以……」。'
    },
    {
      id: 'duel-9',
      leftArtKey: 'bright_smile',
      rightArtKey: 'brush_teeth',
      leftClause: '保護牙齒潔白健康 🎯',
      rightClause: '姐姐早晚都細心刷牙',
      options: ['cs-inorder', 'cs-while', 'cs-if'],
      answerId: 'cs-inorder',
      explain: '想達到「牙齒健康」這個心願目標而採取「刷牙」行動，要用目的複句「為了……，……」。'
    },
    {
      id: 'duel-10',
      leftArtKey: 'tram_window',
      rightArtKey: 'scenic_city',
      leftClause: '小朗乘搭雙層叮叮車',
      rightClause: '欣賞香港熱鬧的街景',
      options: ['cs-while', 'cs-although', 'cs-inorder'],
      answerId: 'cs-while',
      explain: '坐叮叮車與看街景同時發生，屬於並列同時動作「一邊……，一邊……」。'
    },
    {
      id: 'duel-11',
      leftArtKey: 'lost_card',
      rightArtKey: 'mtr_helper',
      leftClause: '在港鐵站發現八達通不見了',
      rightClause: '冷靜前往客務中心求助',
      options: ['cs-if', 'cs-while', 'cs-because'],
      answerId: 'cs-if',
      explain: '想像遇到突發狀況時的應對方法，要用假設複句「如果……，就……」。'
    },
    {
      id: 'duel-12',
      leftArtKey: 'tidy_together',
      rightArtKey: 'neat_classroom',
      leftClause: '大家分工合作收拾 🔑',
      rightClause: '十分鐘內把課室整理妥當',
      options: ['cs-aslongas', 'cs-although', 'cs-while'],
      answerId: 'cs-aslongas',
      explain: '「大家合作」是達成目標的關鍵鎖匙條件，所以選擇「只要……，就……」。'
    }
  ];

  // Step 6B: Logic Judgement (前後句邏輯性正確 / 不正確 — 18 題，全數連接詞寫法與搭配 100% 正確！)
  const LOGIC_JUDGE = [
    // cs-because (3 items)
    {
      id: 'lj-bec-1',
      connectiveId: 'cs-because',
      sentence: '因為昨晚下了一場大雨，所以今早公園的草地濕漉漉的。',
      isLogical: true,
      explain: '「下大雨」自然令「草地變濕」，原因在前、結果在後，前後因果邏輯完全合理！'
    },
    {
      id: 'lj-bec-2',
      connectiveId: 'cs-because',
      sentence: '因為小明今天帶了黃色雨傘出門，所以天上突然下起大雨。',
      isLogical: false,
      explain: '因果倒置啦！下雨才會帶雨傘，「帶雨傘」並不能引致「落大雨」。'
    },
    {
      id: 'lj-bec-3',
      connectiveId: 'cs-because',
      sentence: '因為弟弟覺得非常口渴，所以他決定一整天都不喝水。',
      isLogical: false,
      explain: '前後因果自相矛盾！口渴時自然會想喝水，不喝水並不合邏輯。'
    },

    // cs-while (3 items)
    {
      id: 'lj-whl-1',
      connectiveId: 'cs-while',
      sentence: '妹妹一邊聽輕快的音樂，一邊開心地畫圖畫。',
      isLogical: true,
      explain: '用耳朵聽音樂和用手畫畫互不衝突，同一個人可以安全地同時進行，邏輯正確！'
    },
    {
      id: 'lj-whl-2',
      connectiveId: 'cs-while',
      sentence: '小明一邊在床上熟睡，一邊在學校操場上快速跑步。',
      isLogical: false,
      explain: '一個人不可能在同一時間既躺在床上熟睡，又在操場上快速跑步，不能同時發生。'
    },
    {
      id: 'lj-whl-3',
      connectiveId: 'cs-while',
      sentence: '哥哥一邊大口咬吃麵包，一邊潛進泳池水底閉氣游泳。',
      isLogical: false,
      explain: '在水底閉氣游泳時不可以張口吃麵包，兩個動作不能同時安全進行！'
    },

    // cs-if (3 items)
    {
      id: 'lj-if-1',
      connectiveId: 'cs-if',
      sentence: '如果明天陽光普照，我們就一起去維多利亞公園放風箏。',
      isLogical: true,
      explain: '天氣放晴才去公園放風箏，假設情況與計劃安排非常合情合理！'
    },
    {
      id: 'lj-if-2',
      connectiveId: 'cs-if',
      sentence: '如果早上忘記帶書包回校，老師就會頒發一張「滿分獎狀」給我。',
      isLogical: false,
      explain: '忘記帶書包並不會獲得滿分獎狀，假設條件與結果完全不合常理。'
    },
    {
      id: 'lj-if-3',
      connectiveId: 'cs-if',
      sentence: '如果天文台發出八號烈風或暴風信號，我們就馬上到海邊搭帳篷野餐。',
      isLogical: false,
      explain: '八號風球風雨很大，應該留在安全室內，去海邊野餐既危險又不合邏輯！'
    },

    // cs-although (3 items)
    {
      id: 'lj-alt-1',
      connectiveId: 'cs-although',
      sentence: '雖然這道數學題十分困難，但是小芳沒有放棄，最後順利解答出來。',
      isLogical: true,
      explain: '題目困難原本容易令人放棄，她反而堅持做到，前後形成真實的轉折反差，邏輯正確！'
    },
    {
      id: 'lj-alt-2',
      connectiveId: 'cs-although',
      sentence: '雖然今天天氣非常炎熱，但是我流了很多汗，很想喝一杯冰水。',
      isLogical: false,
      explain: '天氣熱自然會流汗、想喝冰水，這是順向「因果關係」，前後沒有「相反或出乎意料」的轉折！'
    },
    {
      id: 'lj-alt-3',
      connectiveId: 'cs-although',
      sentence: '雖然弟弟當時肚子非常飢餓，但是他高高興興地吃了兩大碗白飯。',
      isLogical: false,
      explain: '肚子餓就吃飽兩大碗飯是理所當然的事，前後並沒有轉折反差，不應誤作轉折關係。'
    },

    // cs-inorder (3 items)
    {
      id: 'lj-in-1',
      connectiveId: 'cs-inorder',
      sentence: '為了在中文默書取得好成績，晴晴每天放學後都認真溫習詞語。',
      isLogical: true,
      explain: '「溫習詞語」能直接幫助達到「取得好成績」的目的，目的與行動完全一致！'
    },
    {
      id: 'lj-in-2',
      connectiveId: 'cs-inorder',
      sentence: '為了好好保護牙齒健康，弟弟每天睡前都吃一大袋糖果而且不刷牙。',
      isLogical: false,
      explain: '行動與目的完全相反！睡前吃糖又不刷牙只會引致蛀牙，不能保護牙齒。'
    },
    {
      id: 'lj-in-3',
      connectiveId: 'cs-inorder',
      sentence: '為了明天能比平時更早到達學校，哥哥決定比平時遲一小時才起床出門。',
      isLogical: false,
      explain: '遲起床一小時只會令自己遲到，這個行動反而阻礙了早到學校的目標，不合邏輯！'
    },

    // cs-aslongas (3 items)
    {
      id: 'lj-asl-1',
      connectiveId: 'cs-aslongas',
      sentence: '只要每天抽五分鐘練習發音，說話就能變得越來越清晰。',
      isLogical: true,
      explain: '持之以恆練習口肌與發音，確實能讓說話更清晰，條件與結果合理又積極！'
    },
    {
      id: 'lj-asl-2',
      connectiveId: 'cs-aslongas',
      sentence: '只要把中文字詞卡壓在枕頭底下睡一晚，明天默書就一定能拿滿分。',
      isLogical: false,
      explain: '把詞卡放在枕頭下並不能自動把詞語記進腦裡，這個條件不能帶來滿分結果！'
    },
    {
      id: 'lj-asl-3',
      connectiveId: 'cs-aslongas',
      sentence: '只要整個星期都不整理書包也不檢查手冊，明天上課就絕對不會忘記帶功課。',
      isLogical: false,
      explain: '不整理書包和不看手冊反而更容易遺漏功課，條件與結果自相矛盾！'
    }
  ];

  // Style 2 Warm Pastel Children's Picture-Book 4:3 SVG Panel Renderer (0 text inside graphics)
  function getScenePanelSVG(artKey) {
    if (window.FungArt && typeof window.FungArt.getAssetUrl === 'function') {
      const override = window.FungArt.getAssetUrl('cs_' + artKey);
      if (override) {
        return `<img class="illu-photo cs-panel-photo" src="${String(override).replace(/"/g, '&quot;')}" alt="" loading="lazy" />`;
      }
    }

    const wrap = (bgTop, bgBot, inner) => `
      <svg viewBox="0 0 240 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="cs-bg-${artKey}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${bgTop}"/>
            <stop offset="100%" stop-color="${bgBot}"/>
          </linearGradient>
        </defs>
        <rect width="240" height="180" rx="16" fill="url(#cs-bg-${artKey})"/>
        ${inner}
      </svg>
    `;

    const scenesMap = {
      rain_cloud: () => wrap('#E0F2FE', '#BAE6FD', `
        <path d="M55 78 C42 78 36 62 48 53 C52 38 74 34 86 45 C98 30 128 32 136 49 C152 47 164 60 156 75 C166 84 156 96 140 94 L62 94 Z" fill="#94A3B8"/>
        <ellipse cx="105" cy="70" rx="54" ry="20" fill="#CBD5E1"/>
        <g stroke="#38BDF8" stroke-width="4" stroke-linecap="round">
          <line x1="65" y1="104" x2="57" y2="128"/><line x1="92" y1="106" x2="84" y2="134"/>
          <line x1="120" y1="104" x2="112" y2="130"/><line x1="148" y1="106" x2="140" y2="132"/>
          <line x1="175" y1="104" x2="167" y2="126"/>
        </g>
        <ellipse cx="120" cy="154" rx="82" ry="12" fill="#7DD3FC" opacity="0.75"/>
      `),
      yellow_umbrella: () => wrap('#FEF9C3', '#BAE6FD', `
        <rect x="0" y="138" width="240" height="42" fill="#CBD5E1"/>
        <path d="M52 90 Q120 26 188 90 Q168 82 152 90 Q135 82 120 90 Q105 82 88 90 Q70 82 52 90 Z" fill="#FBBF24" stroke="#D97706" stroke-width="2.5"/>
        <line x1="120" y1="45" x2="120" y2="128" stroke="#92400E" stroke-width="4" stroke-linecap="round"/>
        <path d="M120 128 Q120 138 112 138 Q106 138 106 131" fill="none" stroke="#92400E" stroke-width="4" stroke-linecap="round"/>
        <circle cx="152" cy="112" r="14" fill="#FDE68A"/>
        <path d="M138 128 Q152 120 166 128 L170 162 L134 162 Z" fill="#38BDF8"/>
        <circle cx="147" cy="111" r="2" fill="#1E293B"/><circle cx="157" cy="111" r="2" fill="#1E293B"/>
        <path d="M148 117 Q152 121 156 117" fill="none" stroke="#1E293B" stroke-width="2" stroke-linecap="round"/>
      `),
      late_clock: () => wrap('#1E293B', '#334155', `
        <circle cx="52" cy="40" r="14" fill="#FDE047"/>
        <circle cx="58" cy="36" r="12" fill="#1E293B"/>
        <circle cx="195" cy="34" r="3" fill="#FEF08A"/><circle cx="168" cy="52" r="2.5" fill="#FEF08A"/><circle cx="88" cy="28" r="2" fill="#FFFFFF"/>
        <circle cx="122" cy="96" r="46" fill="#FFFFFF" stroke="#94A3B8" stroke-width="5"/>
        <circle cx="122" cy="96" r="38" fill="#F8FAFC"/>
        <line x1="122" y1="96" x2="122" y2="66" stroke="#EF4444" stroke-width="4" stroke-linecap="round"/>
        <line x1="122" y1="96" x2="144" y2="108" stroke="#0F172A" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="122" cy="96" r="4" fill="#0F172A"/>
      `),
      sleepy_desk: () => wrap('#E0F2FE', '#FEF3C7', `
        <rect x="28" y="120" width="184" height="16" rx="5" fill="#D97706"/>
        <rect x="44" y="136" width="10" height="44" fill="#B45309"/><rect x="186" y="136" width="10" height="44" fill="#B45309"/>
        <rect x="70" y="106" width="52" height="14" rx="3" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2"/>
        <circle cx="122" cy="72" r="24" fill="#FDE68A"/>
        <path d="M96 98 Q122 88 148 98 L154 120 L90 120 Z" fill="#60A5FA"/>
        <path d="M110 68 Q115 72 119 68" fill="none" stroke="#1E293B" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M126 68 Q131 72 135 68" fill="none" stroke="#1E293B" stroke-width="2.5" stroke-linecap="round"/>
        <ellipse cx="122" cy="83" rx="6" ry="7" fill="#FB7185"/>
        <circle cx="166" cy="46" r="8" fill="#BAE6FD" opacity="0.8"/>
        <circle cx="182" cy="30" r="11" fill="#E0F2FE" opacity="0.9"/>
      `),
      study_desk: () => wrap('#ECFDF5', '#E0F2FE', `
        <rect x="24" y="124" width="192" height="16" rx="5" fill="#D97706"/>
        <path d="M68 106 Q92 98 118 106 L118 124 L68 124 Z" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2"/>
        <path d="M118 106 Q144 98 168 106 L168 124 L118 124 Z" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2"/>
        <circle cx="120" cy="60" r="24" fill="#FDE68A"/>
        <path d="M96 86 Q120 78 144 86 L150 124 L90 124 Z" fill="#34D399"/>
        <circle cx="112" cy="58" r="2.5" fill="#1E293B"/><circle cx="128" cy="58" r="2.5" fill="#1E293B"/>
        <path d="M114 67 Q120 72 126 67" fill="none" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="188" cy="48" r="12" fill="#FDE047" opacity="0.85"/>
      `),
      star_trophy: () => wrap('#FEF3C7', '#FFFBEB', `
        <circle cx="120" cy="90" r="64" fill="#FDE68A" opacity="0.45"/>
        <path d="M120 34 L132 62 L162 65 L139 85 L146 114 L120 98 L94 114 L101 85 L78 65 L108 62 Z" fill="#FBBF24" stroke="#D97706" stroke-width="3" stroke-linejoin="round"/>
        <rect x="86" y="128" width="68" height="16" rx="6" fill="#0EA5E9"/>
        <circle cx="52" cy="48" r="5" fill="#F59E0B"/><circle cx="192" cy="54" r="6" fill="#38BDF8"/><circle cx="180" cy="116" r="4" fill="#F472B6"/>
      `),
      music_notes: () => wrap('#E0F2FE', '#F0FDFA', `
        <circle cx="80" cy="95" r="28" fill="#FDE68A"/>
        <path d="M56 125 Q80 116 104 125 L110 165 L50 165 Z" fill="#38BDF8"/>
        <path d="M50 92 C50 56 110 56 110 92" fill="none" stroke="#EC4899" stroke-width="6" stroke-linecap="round"/>
        <rect x="44" y="84" width="12" height="22" rx="6" fill="#EC4899"/>
        <rect x="104" y="84" width="12" height="22" rx="6" fill="#EC4899"/>
        <circle cx="72" cy="94" r="2.4" fill="#1E293B"/><circle cx="88" cy="94" r="2.4" fill="#1E293B"/>
        <path d="M74 103 Q80 108 86 103" fill="none" stroke="#1E293B" stroke-width="2" stroke-linecap="round"/>
        <path d="M148 56 L148 92 M148 56 L176 48 L176 84" stroke="#8B5CF6" stroke-width="4" fill="none" stroke-linecap="round"/>
        <ellipse cx="141" cy="93" rx="8" ry="6" fill="#8B5CF6"/>
        <ellipse cx="169" cy="85" rx="8" ry="6" fill="#8B5CF6"/>
        <circle cx="198" cy="52" r="5" fill="#FBBF24"/>
      `),
      paint_canvas: () => wrap('#FFFBEB', '#FCE7F3', `
        <line x1="120" y1="22" x2="72" y2="164" stroke="#B45309" stroke-width="6" stroke-linecap="round"/>
        <line x1="120" y1="22" x2="168" y2="164" stroke="#B45309" stroke-width="6" stroke-linecap="round"/>
        <rect x="64" y="34" width="112" height="86" rx="8" fill="#FFFFFF" stroke="#D97706" stroke-width="4"/>
        <circle cx="96" cy="64" r="14" fill="#FBBF24"/>
        <path d="M70 110 L102 78 L128 104 L148 82 L170 110 Z" fill="#34D399"/>
        <ellipse cx="44" cy="136" rx="22" ry="15" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>
        <circle cx="36" cy="133" r="4" fill="#EF4444"/><circle cx="48" cy="130" r="4" fill="#3B82F6"/><circle cx="52" cy="141" r="4" fill="#10B981"/>
      `),
      cook_pot: () => wrap('#FFF7ED', '#FEF3C7', `
        <rect x="20" y="132" width="200" height="48" fill="#E2E8F0"/>
        <rect x="64" y="84" width="112" height="52" rx="14" fill="#F97316" stroke="#C2410C" stroke-width="3"/>
        <ellipse cx="120" cy="84" rx="58" ry="10" fill="#FB923C" stroke="#C2410C" stroke-width="2.5"/>
        <rect x="48" y="96" width="16" height="8" rx="4" fill="#9A3412"/><rect x="176" y="96" width="16" height="8" rx="4" fill="#9A3412"/>
        <circle cx="120" cy="68" r="7" fill="#9A3412"/>
        <path d="M90 54 Q84 38 96 26 M120 50 Q114 34 126 22 M150 54 Q144 38 156 26" fill="none" stroke="#94A3B8" stroke-width="3.5" stroke-linecap="round"/>
      `),
      happy_talk: () => wrap('#F0FDFA', '#E0F2FE', `
        <circle cx="78" cy="78" r="24" fill="#FDE68A"/>
        <path d="M52 106 Q78 96 104 106 L112 162 L44 162 Z" fill="#FB7185"/>
        <circle cx="164" cy="92" r="20" fill="#FDE68A"/>
        <path d="M142 114 Q164 106 186 114 L192 162 L136 162 Z" fill="#38BDF8"/>
        <ellipse cx="122" cy="48" rx="34" ry="20" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2.5"/>
        <circle cx="110" cy="48" r="3" fill="#EC4899"/><circle cx="122" cy="48" r="3" fill="#F59E0B"/><circle cx="134" cy="48" r="3" fill="#10B981"/>
      `),
      tram_window: () => wrap('#E0F2FE', '#BAE6FD', `
        <rect x="48" y="24" width="144" height="136" rx="18" fill="#10B981" stroke="#047857" stroke-width="4"/>
        <rect x="64" y="40" width="50" height="44" rx="8" fill="#E0F2FE" stroke="#065F46" stroke-width="3"/>
        <rect x="126" y="40" width="50" height="44" rx="8" fill="#E0F2FE" stroke="#065F46" stroke-width="3"/>
        <circle cx="89" cy="64" r="13" fill="#FDE68A"/>
        <rect x="64" y="96" width="112" height="36" rx="8" fill="#FEF08A"/>
        <circle cx="82" cy="146" r="8" fill="#FFFFFF"/><circle cx="158" cy="146" r="8" fill="#FFFFFF"/>
      `),
      scenic_city: () => wrap('#BAE6FD', '#FEF3C7', `
        <rect x="26" y="54" width="32" height="96" rx="4" fill="#93C5FD"/>
        <rect x="66" y="34" width="38" height="116" rx="4" fill="#60A5FA"/>
        <rect x="114" y="48" width="34" height="102" rx="4" fill="#7DD3FC"/>
        <rect x="158" y="26" width="42" height="124" rx="6" fill="#38BDF8"/>
        <circle cx="204" cy="38" r="16" fill="#FDE047"/>
        <rect x="0" y="142" width="240" height="38" fill="#34D399"/>
        <circle cx="44" cy="134" r="16" fill="#10B981"/><circle cx="200" cy="134" r="16" fill="#10B981"/>
      `),
      sunny_sky: () => wrap('#7DD3FC', '#E0F2FE', `
        <circle cx="120" cy="76" r="34" fill="#FDE047" stroke="#F59E0B" stroke-width="3"/>
        <g stroke="#FBBF24" stroke-width="4" stroke-linecap="round">
          <line x1="120" y1="22" x2="120" y2="34"/><line x1="120" y1="118" x2="120" y2="130"/>
          <line x1="66" y1="76" x2="78" y2="76"/><line x1="162" y1="76" x2="174" y2="76"/>
          <line x1="82" y1="38" x2="90" y2="46"/><line x1="150" y1="106" x2="158" y2="114"/>
          <line x1="158" y1="38" x2="150" y2="46"/><line x1="90" y1="106" x2="82" y2="114"/>
        </g>
        <ellipse cx="56" cy="136" rx="34" ry="14" fill="#FFFFFF"/><ellipse cx="188" cy="132" rx="32" ry="13" fill="#FFFFFF"/>
      `),
      park_kite: () => wrap('#E0F2FE', '#DCFCE7', `
        <path d="M0 144 Q120 124 240 144 L240 180 L0 180 Z" fill="#4ADE80"/>
        <path d="M148 28 L184 56 L148 92 L112 56 Z" fill="#FBBF24" stroke="#D97706" stroke-width="3"/>
        <line x1="148" y1="28" x2="148" y2="92" stroke="#D97706" stroke-width="2"/>
        <line x1="112" y1="56" x2="184" y2="56" stroke="#D97706" stroke-width="2"/>
        <path d="M148 92 Q126 116 92 128" fill="none" stroke="#64748B" stroke-width="2.5"/>
        <circle cx="80" cy="112" r="14" fill="#FDE68A"/>
        <path d="M66 126 Q80 118 94 126 L98 158 L62 158 Z" fill="#38BDF8"/>
      `),
      lost_card: () => wrap('#FFF1F2', '#FEF3C7', `
        <rect x="64" y="48" width="112" height="74" rx="14" fill="#FBBF24" stroke="#D97706" stroke-width="3"/>
        <circle cx="152" cy="76" r="14" fill="#FEF08A" opacity="0.85"/>
        <circle cx="96" cy="84" r="16" fill="#FFFFFF" opacity="0.7"/>
        <circle cx="182" cy="48" r="16" fill="#FB7185"/>
        <path d="M177 44 Q182 37 187 44 Q187 49 182 52 L182 54" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
        <circle cx="182" cy="59" r="2" fill="#FFFFFF"/>
      `),
      mtr_helper: () => wrap('#E0F2FE', '#F1F5F9', `
        <rect x="38" y="42" width="164" height="122" rx="14" fill="#FFFFFF" stroke="#38BDF8" stroke-width="4"/>
        <rect x="46" y="50" width="148" height="24" rx="6" fill="#0284C7"/>
        <circle cx="120" cy="108" r="24" fill="#FDE68A"/>
        <path d="M98 92 L142 92 L138 78 L102 78 Z" fill="#1E3A8A"/>
        <path d="M90 134 Q120 124 150 134 L156 164 L84 164 Z" fill="#2563EB"/>
        <circle cx="112" cy="106" r="2.3" fill="#1E293B"/><circle cx="128" cy="106" r="2.3" fill="#1E293B"/>
        <path d="M113 115 Q120 121 127 115" fill="none" stroke="#1E293B" stroke-width="2" stroke-linecap="round"/>
      `),
      homework_done: () => wrap('#ECFDF5', '#E0F2FE', `
        <rect x="58" y="34" width="124" height="114" rx="14" fill="#FFFFFF" stroke="#34D399" stroke-width="4"/>
        <line x1="82" y1="68" x2="158" y2="68" stroke="#CBD5E1" stroke-width="5" stroke-linecap="round"/>
        <line x1="82" y1="92" x2="146" y2="92" stroke="#CBD5E1" stroke-width="5" stroke-linecap="round"/>
        <circle cx="154" cy="122" r="24" fill="#10B981"/>
        <path d="M142 122 L150 130 L168 112" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      `),
      storybook_read: () => wrap('#FEF3C7', '#FCE7F3', `
        <path d="M36 52 Q80 42 120 56 Q160 42 204 52 L204 142 Q160 132 120 144 Q80 132 36 142 Z" fill="#FFFFFF" stroke="#F59E0B" stroke-width="4"/>
        <line x1="120" y1="56" x2="120" y2="144" stroke="#F59E0B" stroke-width="3"/>
        <circle cx="78" cy="86" r="16" fill="#FDE047"/><path d="M144 102 L166 72 L188 102 Z" fill="#EC4899"/>
        <circle cx="120" cy="30" r="7" fill="#38BDF8"/>
      `),
      light_rain: () => wrap('#CBD5E1', '#E0F2FE', `
        <path d="M58 76 C46 76 42 62 52 54 C58 40 78 38 90 48 C104 34 134 38 142 52 C158 50 168 64 158 76 Z" fill="#94A3B8"/>
        <g stroke="#38BDF8" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 6">
          <line x1="76" y1="88" x2="70" y2="142"/><line x1="112" y1="88" x2="106" y2="142"/><line x1="148" y1="88" x2="142" y2="142"/>
        </g>
        <rect x="0" y="152" width="240" height="28" fill="#86EFAC"/>
      `),
      boy_jogging: () => wrap('#DCFCE7', '#FEF9C3', `
        <path d="M0 144 L240 144 L240 180 L0 180 Z" fill="#4ADE80"/>
        <circle cx="124" cy="52" r="20" fill="#FDE68A"/>
        <path d="M104 74 L144 74 L138 118 L106 118 Z" fill="#F97316"/>
        <path d="M104 82 L80 96 M144 82 L168 68" stroke="#FDE68A" stroke-width="9" stroke-linecap="round"/>
        <path d="M114 118 L94 152 M132 118 L156 146" stroke="#1E40AF" stroke-width="11" stroke-linecap="round"/>
        <circle cx="117" cy="50" r="2.2" fill="#1E293B"/><circle cx="131" cy="50" r="2.2" fill="#1E293B"/>
        <path d="M118 58 Q124 63 130 58" fill="none" stroke="#1E293B" stroke-width="2" stroke-linecap="round"/>
      `),
      hard_puzzle: () => wrap('#FCE7F3', '#EDE9FE', `
        <rect x="64" y="40" width="112" height="100" rx="18" fill="#FFFFFF" stroke="#EC4899" stroke-width="4"/>
        <path d="M104 72 C104 54 136 54 136 72 C136 82 120 84 120 96" fill="none" stroke="#8B5CF6" stroke-width="7" stroke-linecap="round"/>
        <circle cx="120" cy="116" r="5.5" fill="#8B5CF6"/>
        <circle cx="48" cy="48" r="10" fill="#F9A8D4" opacity="0.6"/>
      `),
      idea_bulb: () => wrap('#FEF9C3', '#FFFBEB', `
        <circle cx="120" cy="76" r="54" fill="#FDE047" opacity="0.4"/>
        <path d="M120 34 C96 34 84 52 84 72 C84 88 98 96 102 112 L138 112 C142 96 156 88 156 72 C156 52 144 34 120 34 Z" fill="#FDE047" stroke="#D97706" stroke-width="3.5"/>
        <rect x="104" y="114" width="32" height="20" rx="5" fill="#94A3B8"/>
        <g stroke="#F59E0B" stroke-width="4" stroke-linecap="round">
          <line x1="120" y1="14" x2="120" y2="24"/><line x1="56" y1="70" x2="68" y2="70"/><line x1="172" y1="70" x2="184" y2="70"/>
        </g>
      `),
      small_puppy: () => wrap('#FEF3C7', '#FFFBEB', `
        <ellipse cx="120" cy="116" rx="28" ry="24" fill="#F59E0B"/>
        <circle cx="120" cy="84" r="24" fill="#FBBF24"/>
        <polygon points="98,74 102,52 116,66" fill="#D97706"/>
        <polygon points="142,74 138,52 124,66" fill="#D97706"/>
        <circle cx="120" cy="90" r="12" fill="#FEF3C7"/>
        <circle cx="111" cy="80" r="2.8" fill="#1E293B"/><circle cx="129" cy="80" r="2.8" fill="#1E293B"/>
        <circle cx="120" cy="88" r="3.5" fill="#1E293B"/>
      `),
      brave_guard: () => wrap('#FCE7F3', '#E0F2FE', `
        <path d="M78 44 L162 44 L162 96 C162 128 120 148 120 148 C120 148 78 128 78 96 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="4"/>
        <path d="M120 62 L127 78 L144 80 L131 92 L135 108 L120 100 L105 108 L109 92 L96 80 L113 78 Z" fill="#FDE047"/>
        <circle cx="52" cy="56" r="8" fill="#F472B6"/><circle cx="188" cy="60" r="8" fill="#FBBF24"/>
      `),
      goal_medal: () => wrap('#ECFDF5', '#FEF9C3', `
        <circle cx="120" cy="90" r="52" fill="#FFFFFF" stroke="#EF4444" stroke-width="10"/>
        <circle cx="120" cy="90" r="32" fill="#FFFFFF" stroke="#EF4444" stroke-width="10"/>
        <circle cx="120" cy="90" r="12" fill="#EF4444"/>
        <line x1="168" y1="42" x2="126" y2="84" stroke="#0EA5E9" stroke-width="5" stroke-linecap="round"/>
        <polygon points="120,90 132,88 122,78" fill="#0EA5E9"/>
      `),
      bright_smile: () => wrap('#ECFDF5', '#E0F2FE', `
        <circle cx="120" cy="86" r="46" fill="#FDE68A"/>
        <circle cx="102" cy="76" r="4" fill="#1E293B"/><circle cx="138" cy="76" r="4" fill="#1E293B"/>
        <path d="M96 96 Q120 116 144 96 Z" fill="#FFFFFF" stroke="#0284C7" stroke-width="2.5"/>
        <circle cx="176" cy="48" r="7" fill="#38BDF8"/><circle cx="62" cy="52" r="5" fill="#10B981"/>
      `),
      brush_teeth: () => wrap('#E0F2FE', '#F0FDFA', `
        <rect x="44" y="102" width="114" height="14" rx="7" fill="#38BDF8"/>
        <rect x="134" y="84" width="44" height="20" rx="5" fill="#FFFFFF" stroke="#0EA5E9" stroke-width="2.5"/>
        <circle cx="130" cy="64" r="14" fill="#FFFFFF" opacity="0.9"/><circle cx="152" cy="52" r="18" fill="#FFFFFF" opacity="0.9"/>
        <circle cx="174" cy="64" r="12" fill="#FFFFFF" opacity="0.9"/>
        <circle cx="96" cy="56" r="6" fill="#FDE047"/>
      `),
      happy_pet_goal: () => wrap('#FEF9C3', '#E0F2FE', `
        <path d="M84 44 C64 44 60 70 78 78 L98 78 Z" fill="#0EA5E9"/>
        <circle cx="120" cy="96" r="34" fill="#FDBA74"/>
        <ellipse cx="120" cy="108" rx="18" ry="12" fill="#FFFBEB"/>
        <circle cx="107" cy="90" r="3.5" fill="#1E293B"/><circle cx="133" cy="90" r="3.5" fill="#1E293B"/>
        <circle cx="120" cy="102" r="4" fill="#1E293B"/>
        <path d="M180 42 L185 52 L196 54 L188 62 L190 72 L180 67 L170 72 L172 62 L164 54 L175 52 Z" fill="#FBBF24"/>
      `),
      speech_practice: () => wrap('#E0F2FE', '#FFFBEB', `
        <circle cx="88" cy="86" r="28" fill="#FDE68A"/>
        <path d="M62 118 Q88 108 114 118 L120 165 L56 165 Z" fill="#0EA5E9"/>
        <circle cx="80" cy="82" r="3" fill="#1E293B"/><circle cx="98" cy="82" r="3" fill="#1E293B"/>
        <ellipse cx="89" cy="97" rx="7" ry="6" fill="#FB7185"/>
        <path d="M134 72 Q150 86 134 100 M150 62 Q172 86 150 110 M168 52 Q196 86 168 120" fill="none" stroke="#F59E0B" stroke-width="4.5" stroke-linecap="round"/>
      `),
      tidy_together: () => wrap('#E0F2FE', '#DCFCE7', `
        <circle cx="78" cy="68" r="18" fill="#FDE68A"/>
        <path d="M56 88 Q78 80 100 88 L104 148 L52 148 Z" fill="#38BDF8"/>
        <circle cx="162" cy="68" r="18" fill="#FDE68A"/>
        <path d="M140 88 Q162 80 184 88 L188 148 L136 148 Z" fill="#34D399"/>
        <rect x="96" y="108" width="48" height="36" rx="6" fill="#FBBF24" stroke="#D97706" stroke-width="2.5"/>
      `),
      neat_classroom: () => wrap('#ECFDF5', '#FEF3C7', `
        <rect x="42" y="34" width="156" height="58" rx="8" fill="#047857" stroke="#92400E" stroke-width="5"/>
        <rect x="52" y="114" width="54" height="44" rx="6" fill="#FDE68A" stroke="#D97706" stroke-width="2.5"/>
        <rect x="134" y="114" width="54" height="44" rx="6" fill="#FDE68A" stroke="#D97706" stroke-width="2.5"/>
        <circle cx="176" cy="54" r="12" fill="#FDE047"/>
      `),
      collect_stars: () => wrap('#E0F2FE', '#FEF3C7', `
        <rect x="74" y="54" width="92" height="96" rx="22" fill="#FFFFFF" fill-opacity="0.82" stroke="#38BDF8" stroke-width="4"/>
        <rect x="86" y="42" width="68" height="16" rx="6" fill="#0284C7"/>
        <path d="M120 74 L126 88 L140 90 L130 98 L132 112 L120 104 L108 112 L110 98 L100 90 L114 88 Z" fill="#FBBF24"/>
        <circle cx="102" cy="126" r="10" fill="#FDE047"/><circle cx="136" cy="128" r="12" fill="#F59E0B"/>
      `),
      ferris_happy: () => wrap('#BAE6FD', '#FEF3C7', `
        <circle cx="120" cy="84" r="50" fill="none" stroke="#F59E0B" stroke-width="5"/>
        <circle cx="120" cy="84" r="12" fill="#FBBF24"/>
        <line x1="120" y1="84" x2="90" y2="158" stroke="#D97706" stroke-width="5" stroke-linecap="round"/>
        <line x1="120" y1="84" x2="150" y2="158" stroke="#D97706" stroke-width="5" stroke-linecap="round"/>
        <circle cx="120" cy="34" r="7" fill="#38BDF8"/><circle cx="170" cy="84" r="7" fill="#38BDF8"/><circle cx="70" cy="84" r="7" fill="#38BDF8"/>
        <rect x="0" y="150" width="240" height="30" fill="#38BDF8" opacity="0.5"/>
      `)
    };

    const fn = scenesMap[artKey];
    if (fn) return fn();
    return wrap('#E0F2FE', '#FEF3C7', `
      <circle cx="120" cy="90" r="38" fill="#FDE047" opacity="0.8"/>
      <circle cx="120" cy="90" r="20" fill="#38BDF8" opacity="0.7"/>
    `);
  }

  return {
    STEPS,
    CONNECTIVES,
    CONTRAST_DUEL,
    LOGIC_JUDGE,
    getScenePanelSVG
  };
})();
