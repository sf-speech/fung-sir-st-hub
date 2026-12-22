/**
 * 魔法言語小天地 v3.2 — Google Sheets 雲端資料庫 Apps Script 後端
 *
 * 使用方法請參閱 Repo 內《GOOGLE_SHEETS_SETUP.md》：
 * 1. 新建 Google Sheet -> 擴充功能 -> Apps Script -> 貼上本檔案全部內容
 * 2. 執行一次 setupSheets() 自動建立所有分頁與 118 位學生預設資料
 * 3. （強烈建議）執行一次 changePasswordExample() 或從專案屬性設定管理員密碼 ADMIN_PASSWORD
 * 4. 部署 -> 新增部署作業 -> 類型「網頁應用程式」-> 誰可以存取「所有人」-> 複製網址貼入 js/config.js
 */

var DEFAULT_ADMIN_PASSWORD = 'fung2026';
var TEST_STUDENT_CODE = '03489';
var DEFAULT_TEST_CODES = ['05000', '05001', '05002'];
var LAUNCH_RESET_EPOCH = 1700000000000;

var ALL_118_CODES = [
  '26111', '26112', '26113', '26114', '26115', '26116', '26117',
  '26121', '26122', '26123', '26124', '26125', '26126',
  '26131', '26132', '26133', '26134', '26135', '26136', '26137', '26138',
  '26141', '26142', '26143', '26144', '26145', '26146', '26147', '26148',
  '26211', '26212', '26213', '26214', '26215', '26216', '26217',
  '26221', '26222', '26223', '26224', '26225', '26226',
  '26231', '26232', '26233', '26234', '26235', '26236',
  '26241', '26242', '26243', '26244', '26245', '26246', '26247', '26248',
  '26311', '26312', '26313', '26314',
  '26321', '26322', '26323', '26324',
  '26331',
  '26341', '26342', '26343', '26344', '26345', '26346', '26347',
  '26411', '26412',
  '26421', '26422', '26423',
  '26431', '26432', '26433', '26434', '26435',
  '26441', '26442', '26443', '26444', '26445', '26446',
  '26511',
  '26521', '26522',
  '26531', '26532', '26533', '26534', '26535',
  '26541', '26542', '26543', '26544', '26545', '26546',
  '26621', '26622', '26623',
  '26631', '26632', '26633', '26634',
  '26641', '26642', '26643', '26644', '26645', '26646', '26647', '26648', '26649'
];

var PET_SEEDS = [
  { id: 'dolphin', animal: '海豚' },
  { id: 'shiba', animal: '柴犬' },
  { id: 'cat', animal: '小貓' },
  { id: 'rabbit', animal: '白兔' },
  { id: 'hamster', animal: '倉鼠' },
  { id: 'panda', animal: '熊貓' },
  { id: 'penguin', animal: '企鵝' },
  { id: 'corgi', animal: '哥基' },
  { id: 'owl', animal: '貓頭鷹' },
  { id: 'turtle', animal: '小海龜' }
];

var ADJECTIVE_SEEDS = [
  '勇敢', '開心', '聰明', '善良', '溫柔',
  '努力', '樂觀', '細心', '創意', '活潑',
  '誠實', '有禮', '堅強', '好奇', '友善',
  '醒目', '自信', '勤力', '愛笑', '專心'
];

var STUDENT_HEADERS = [
  'code', 'grade', 'adjective', 'animal', 'petId', 'stars',
  'weeklyWeekKey', 'weeklySessions', 'weeklyTarget', 'weeklyDaysJson',
  'totalSessions', 'assignedTargetsJson', 'weeklyCompletedTargetsJson',
  'completedAssignedWeek', 'petHunger', 'petMood', 'equippedHat',
  'equippedBg', 'ownedHatsJson', 'unlockedLandmarksJson',
  'artStatsJson', 'artLevelProgressJson', 'narrativeDone',
  'completedStoriesJson', 'lastActive'
];

function isTestRangeCode_(raw) {
  var c = normalizeCode_(raw);
  return /^05\d{3}$/.test(c);
}

function isTestCode_(raw) {
  var c = normalizeCode_(raw);
  return /^05\d{3}$/.test(c) || c === TEST_STUDENT_CODE;
}

function buildFreshProgressJson_(resetEpoch, preservedExtra) {
  var base = {
    _onboardingDone: false,
    _resetEpoch: Number(resetEpoch || LAUNCH_RESET_EPOCH),
    _petCare: {
      xp: 0,
      level: 1,
      inventory: { sound_candy: 0, story_book: 0, sentence_block: 0 },
      unlockedAccessories: ['acc_school_cap'],
      equipped: { head: 'none', face: 'none', aura: 'none' },
      lastLoginDate: '',
      isNapping: false,
      weeklyChestClaimedWeek: ''
    },
    _cookedFoods: {}
  };
  if (preservedExtra) {
    if (preservedExtra._narrativeLevel) base._narrativeLevel = preservedExtra._narrativeLevel;
    if (preservedExtra._narrativeLevelEditedAt) base._narrativeLevelEditedAt = preservedExtra._narrativeLevelEditedAt;
    if (preservedExtra._assignedStoryHistory) base._assignedStoryHistory = preservedExtra._assignedStoryHistory;
  }
  return JSON.stringify(base);
}

function buildFreshStudentRow_(code, grade, pet, adj, weekKey, resetEpoch) {
  var norm = normalizeCode_(code);
  var num = Math.abs(parseInt(norm, 10) || 0);
  var usePet = pet || PET_SEEDS[num % PET_SEEDS.length];
  var useAdj = adj || ADJECTIVE_SEEDS[(num * 3 + Math.floor(num / PET_SEEDS.length)) % ADJECTIVE_SEEDS.length];
  var useGrade = grade || (isTestCode_(norm) ? '測試' : ('P' + norm.charAt(2)));
  return [
    norm, useGrade, useAdj, usePet.animal, usePet.id, 0,
    weekKey || getCurrentHKWeekKey_(), 0, 3, '[]',
    0, '[]', '[]',
    '', 60, 65, 'none',
    'school', '["none"]', '["school"]',
    '{}', buildFreshProgressJson_(resetEpoch, null), 0,
    '[]', '尚未登入'
  ];
}

/**
 * 設定或更改馮Sir後台管理員密碼（只會保存在 Google 伺服器端，絕不會公開於網頁程式碼）
 */
function setAdminPassword(newPwd) {
  var clean = String(newPwd || '').trim();
  if (!clean || clean.length < 4) {
    throw new Error('密碼長度最少需 4 個字元');
  }
  PropertiesService.getScriptProperties().setProperty('ADMIN_PASSWORD', clean);
  return '已成功更新管理員密碼！';
}

function getAdminPassword_() {
  var saved = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD');
  return saved ? String(saved) : DEFAULT_ADMIN_PASSWORD;
}

/**
 * 初始化所有 Google Sheet 分頁與 118 位學生預設紀錄（全部由 0 開始）
 */
function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var weekKey = getCurrentHKWeekKey_();

  var studentsSheet = ensureSheet_(ss, 'Students', STUDENT_HEADERS);
  studentsSheet.getRange('A:A').setNumberFormat('@');
  if (studentsSheet.getLastRow() <= 1) {
    var rows = ALL_118_CODES.map(function (code, idx) {
      var pet = PET_SEEDS[idx % PET_SEEDS.length];
      var adj = ADJECTIVE_SEEDS[(idx * 3 + Math.floor(idx / PET_SEEDS.length)) % ADJECTIVE_SEEDS.length];
      var grade = 'P' + code.charAt(2);
      return buildFreshStudentRow_(code, grade, pet, adj, weekKey, LAUNCH_RESET_EPOCH);
    });
    DEFAULT_TEST_CODES.forEach(function (tCode, tIdx) {
      var pet = PET_SEEDS[(tIdx + 1) % PET_SEEDS.length];
      var adj = ADJECTIVE_SEEDS[(tIdx * 2) % ADJECTIVE_SEEDS.length];
      rows.push(buildFreshStudentRow_(tCode, '測試', pet, adj, weekKey, LAUNCH_RESET_EPOCH));
    });
    rows.push(buildFreshStudentRow_(TEST_STUDENT_CODE, '測試', { id: 'shiba', animal: '柴犬' }, '勇敢', weekKey, LAUNCH_RESET_EPOCH));
    studentsSheet.getRange(2, 1, rows.length, STUDENT_HEADERS.length).setValues(rows);
  }

  var logsSheet = ensureSheet_(ss, 'PracticeLogs', [
    'timestampHK', 'code', 'grade', 'activityType', 'targetId', 'levelKey', 'scoreSummary', 'starsEarned'
  ]);
  logsSheet.getRange('B:B').setNumberFormat('@');

  var msgsSheet = ensureSheet_(ss, 'PrivateMessages', [
    'id', 'dateHK', 'code', 'studentDisplay', 'topic', 'message', 'status'
  ]);
  msgsSheet.getRange('C:C').setNumberFormat('@');

  var settingsSheet = ensureSheet_(ss, 'Settings', ['key', 'value']);
  if (settingsSheet.getLastRow() <= 1) {
    settingsSheet.getRange(2, 1, 1, 2).setValues([
      ['fungSirMessage', '各位家長及同學你好！我是馮Sir。\n每星期只需抽出 3 天、每次 5 分鐘，掃描手冊 QR 通行證或輸入 5 位學生編號登入，\n先完成本週指定任務，即可解鎖全部練習，並累積「語言能量星」照顧專屬的魔法寵物！\n如遇任何疑問，歡迎透過「私密聯絡馮Sir」留言，我會經手冊或電話跟進。']
    ]);
  }

  ensureSheet_(ss, 'Articles', ['id', 'tag', 'title', 'summary', 'content']);

  var resourcesSheet = ensureSheet_(ss, 'Resources', ['id', 'category', 'title', 'desc', 'url']);
  if (resourcesSheet.getLastRow() <= 1) {
    resourcesSheet.getRange(2, 1, 3, 5).setValues([
      ['res-1', '教育局資源', '教育局「融情．特教」家長資源網', '官方融合教育及言語溝通支援小冊子與短片。', 'https://sense.edb.gov.hk/'],
      ['res-2', '粵語發音', '香港中文大學粵語審音配詞字庫', '查閱標準香港粵語讀音及粵拼示範。', 'https://humanum.arts.cuhk.edu.hk/Lexis/lexi-can/'],
      ['res-3', '繪本共讀', '香港公共圖書館兒童電子繪本', '免費借閱廣東話及中文故事繪本，配合 8 元素練習講故事。', 'https://www.hkpl.gov.hk/']
    ]);
  }

  ensureSheet_(ss, 'CustomWords', [
    'id', 'groupId', 'levelKey', 'text', 'jyutping', 'foilWord', 'targetIndicesJson', 'emoji', 'sentence', 'imageUrl', 'audioUrl'
  ]);

  if (!PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD')) {
    PropertiesService.getScriptProperties().setProperty('ADMIN_PASSWORD', DEFAULT_ADMIN_PASSWORD);
  }

  return '已成功建立魔法言語小天地全部 7 個分頁與 118 個學生編號（由 0 開始）！';
}

function ensureSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getCurrentHKWeekKey_() {
  var formatted = Utilities.formatDate(new Date(), 'Asia/Hong_Kong', "YYYY-'W'ww");
  return formatted;
}

function getNowHKString_() {
  return Utilities.formatDate(new Date(), 'Asia/Hong_Kong', 'yyyy-MM-dd HH:mm');
}

function normalizeCode_(val) {
  var s = String(val === null || val === undefined ? '' : val).trim();
  if (/^\d{1,5}$/.test(s)) {
    while (s.length < 5) s = '0' + s;
  }
  return s;
}

function parseJsonSafe_(val, fallback) {
  if (val === null || val === undefined || val === '') return fallback;
  if (typeof val !== 'string') return val;
  try {
    return JSON.parse(val);
  } catch (e) {
    return fallback;
  }
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function readAllObjects_(sheet, headers) {
  if (!sheet || sheet.getLastRow() <= 1) return [];
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, headers.length).getValues();
  return values.map(function (row) {
    var obj = {};
    for (var i = 0; i < headers.length; i++) {
      obj[headers[i]] = row[i];
    }
    return obj;
  });
}

function rowToStudent_(row) {
  var currentWeek = getCurrentHKWeekKey_();
  var weekKey = String(row[6] || currentWeek);
  var isNewWeek = weekKey !== currentWeek;

  return {
    code: normalizeCode_(row[0]),
    grade: String(row[1] || 'P1'),
    adjective: String(row[2] || '勇敢'),
    animal: String(row[3] || '海豚'),
    petId: String(row[4] || 'dolphin'),
    stars: Number(row[5] || 0),
    weeklyWeekKey: currentWeek,
    weeklySessions: isNewWeek ? 0 : Number(row[7] || 0),
    weeklyTarget: Number(row[8] || 3),
    weeklyDays: isNewWeek ? [] : parseJsonSafe_(row[9], []),
    totalSessions: Number(row[10] || 0),
    assignedTargets: parseJsonSafe_(row[11], []),
    weeklyCompletedTargets: isNewWeek ? [] : parseJsonSafe_(row[12], []),
    completedAssignedWeek: isNewWeek ? '' : String(row[13] || ''),
    petHunger: Number(row[14] || 80),
    petMood: Number(row[15] || 85),
    equippedHat: String(row[16] || 'none'),
    equippedBg: String(row[17] || 'school'),
    ownedHats: parseJsonSafe_(row[18], ['none']),
    unlockedLandmarks: parseJsonSafe_(row[19], ['school']),
    artStats: parseJsonSafe_(row[20], {}),
    artLevelProgress: parseJsonSafe_(row[21], {}),
    narrativeDone: Number(row[22] || 0),
    completedStories: parseJsonSafe_(row[23], []),
    lastActive: String(row[24] || '尚未登入')
  };
}

function studentToRow_(s) {
  return [
    normalizeCode_(s.code),
    String(s.grade || 'P1'),
    String(s.adjective || '勇敢'),
    String(s.animal || '海豚'),
    String(s.petId || 'dolphin'),
    Number(s.stars || 0),
    String(s.weeklyWeekKey || getCurrentHKWeekKey_()),
    Number(s.weeklySessions || 0),
    Number(s.weeklyTarget || 3),
    JSON.stringify(s.weeklyDays || []),
    Number(s.totalSessions || 0),
    JSON.stringify(s.assignedTargets || []),
    JSON.stringify(s.weeklyCompletedTargets || []),
    String(s.completedAssignedWeek || ''),
    Number(s.petHunger || 80),
    Number(s.petMood || 85),
    String(s.equippedHat || 'none'),
    String(s.equippedBg || 'school'),
    JSON.stringify(s.ownedHats || ['none']),
    JSON.stringify(s.unlockedLandmarks || ['school']),
    JSON.stringify(s.artStats || {}),
    JSON.stringify(s.artLevelProgress || {}),
    Number(s.narrativeDone || 0),
    JSON.stringify(s.completedStories || []),
    String(s.lastActive || '剛剛')
  ];
}

function readSettings_(ss) {
  var sheet = ss.getSheetByName('Settings');
  var out = {};
  if (!sheet || sheet.getLastRow() <= 1) return out;
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
  rows.forEach(function (r) {
    var k = String(r[0] || '').trim();
    if (!k) return;
    if (k === 'monthlyGoalTarget' || k === 'monthlySchoolBonusStars') {
      out[k] = Number(r[1] || 0);
    } else {
      out[k] = String(r[1] || '');
    }
  });
  return out;
}

function doGet(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var params = (e && e.parameter) ? e.parameter : {};
    var action = String(params.action || 'bootstrap');

    if (action === 'student') {
      var code = normalizeCode_(params.code);
      if (!code) return jsonOut_({ ok: false, error: '缺少學生編號' });
      var stuSheet = ss.getSheetByName('Students');
      if (!stuSheet || stuSheet.getLastRow() <= 1) {
        return jsonOut_({ ok: false, error: '尚未初始化學生分頁' });
      }
      var rows = stuSheet.getRange(2, 1, stuSheet.getLastRow() - 1, STUDENT_HEADERS.length).getValues();
      for (var i = 0; i < rows.length; i++) {
        if (normalizeCode_(rows[i][0]) === code) {
          return jsonOut_({ ok: true, weekKey: getCurrentHKWeekKey_(), student: rowToStudent_(rows[i]) });
        }
      }
      if (isTestCode_(code)) {
        var newTestRow = buildFreshStudentRow_(code, '測試', null, null, getCurrentHKWeekKey_(), LAUNCH_RESET_EPOCH);
        var nextTestRowIdx = stuSheet.getLastRow() + 1;
        stuSheet.getRange(nextTestRowIdx, 1).setNumberFormat('@');
        stuSheet.getRange(nextTestRowIdx, 1, 1, STUDENT_HEADERS.length).setValues([newTestRow]);
        return jsonOut_({ ok: true, weekKey: getCurrentHKWeekKey_(), student: rowToStudent_(newTestRow) });
      }
      return jsonOut_({ ok: false, error: '找不到學生編號' });
    }

    if (action === 'chat_thread') {
      var chatCode = normalizeCode_(params.code);
      if (!chatCode) return jsonOut_({ ok: false, error: '缺少學生編號' });
      var msgRows = readAllObjects_(ss.getSheetByName('PrivateMessages'), [
        'id', 'date', 'code', 'studentDisplay', 'topic', 'message', 'status'
      ]);
      var thread = [];
      msgRows.forEach(function (m) {
        if (normalizeCode_(m.code) === chatCode) {
          m.code = chatCode;
          m.sender = (String(m.topic || '') === '馮Sir回覆') ? 'therapist' : 'parent';
          thread.push(m);
        }
      });
      return jsonOut_({ ok: true, messages: thread });
    }

    // Default: bootstrap (public anonymized school data ONLY — no private messages or student codes!)
    var settings = readSettings_(ss);
    var articles = readAllObjects_(ss.getSheetByName('Articles'), ['id', 'tag', 'title', 'summary', 'content']);
    var resources = readAllObjects_(ss.getSheetByName('Resources'), ['id', 'category', 'title', 'desc', 'url']);
    var customWordsRaw = readAllObjects_(ss.getSheetByName('CustomWords'), [
      'id', 'groupId', 'levelKey', 'text', 'jyutping', 'foilWord', 'targetIndicesJson', 'emoji', 'sentence', 'imageUrl', 'audioUrl'
    ]);
    var customWords = customWordsRaw.map(function (w) {
      w.targetIndices = parseJsonSafe_(w.targetIndicesJson, [0]);
      delete w.targetIndicesJson;
      return w;
    });

    var sSheet = ss.getSheetByName('Students');
    var sRows = (sSheet && sSheet.getLastRow() > 1)
      ? sSheet.getRange(2, 1, sSheet.getLastRow() - 1, STUDENT_HEADERS.length).getValues()
      : [];
    var leaderboard = [];
    var totalStudentStars = 0;
    sRows.forEach(function (r) {
      var stu = rowToStudent_(r);
      if (isTestCode_(stu.code) || stu.grade === '試用' || stu.grade === '測試') return;
      totalStudentStars += stu.stars;
      leaderboard.push({
        grade: stu.grade,
        adjective: stu.adjective,
        animal: stu.animal,
        petId: stu.petId,
        weeklySessions: stu.weeklySessions,
        weeklyTarget: stu.weeklyTarget,
        weeklyDaysCount: (stu.weeklyDays || []).length,
        totalSessions: stu.totalSessions,
        stars: stu.stars
      });
    });

    leaderboard.sort(function (a, b) {
      var goalA = Math.min(a.weeklySessions || 0, a.weeklyTarget || 3) / Math.max(1, a.weeklyTarget || 3);
      var goalB = Math.min(b.weeklySessions || 0, b.weeklyTarget || 3) / Math.max(1, b.weeklyTarget || 3);
      if (Math.abs(goalB - goalA) > 0.001) return goalB - goalA;
      if ((b.weeklyDaysCount || 0) !== (a.weeklyDaysCount || 0)) return (b.weeklyDaysCount || 0) - (a.weeklyDaysCount || 0);
      if (b.weeklySessions !== a.weeklySessions) return b.weeklySessions - a.weeklySessions;
      if (b.totalSessions !== a.totalSessions) return b.totalSessions - a.totalSessions;
      return b.stars - a.stars;
    });

    return jsonOut_({
      ok: true,
      weekKey: getCurrentHKWeekKey_(),
      settings: settings,
      articles: articles,
      resources: resources,
      customWords: customWords,
      leaderboard: leaderboard,
      totalSchoolStars: (settings.monthlySchoolBonusStars || 0) + totalStudentStars
    });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

function resetStudentObjToZero_(existing, preserveAssignments, resetEpoch) {
  var keepAssign = preserveAssignments !== false;
  var prevProg = (existing && existing.artLevelProgress && typeof existing.artLevelProgress === 'object')
    ? existing.artLevelProgress
    : {};
  var freshProg = JSON.parse(buildFreshProgressJson_(resetEpoch, keepAssign ? prevProg : null));

  existing.stars = 0;
  existing.weeklyWeekKey = getCurrentHKWeekKey_();
  existing.weeklySessions = 0;
  existing.weeklyDays = [];
  existing.weeklyCompletedTargets = [];
  existing.completedAssignedWeek = '';
  existing.totalSessions = 0;
  if (!keepAssign) {
    existing.assignedTargets = [];
    existing.weeklyTarget = 3;
  }
  existing.petHunger = 60;
  existing.petMood = 65;
  existing.equippedHat = 'none';
  existing.equippedBg = 'school';
  existing.ownedHats = ['none'];
  existing.unlockedLandmarks = ['school'];
  existing.artStats = {};
  existing.artLevelProgress = freshProg;
  existing.narrativeDone = 0;
  existing.completedStories = [];
  existing.lastActive = '尚未登入';
  return existing;
}

function clearPracticeLogsByCodePredicate_(ss, shouldDeleteCodeFn) {
  var logSheet = ss.getSheetByName('PracticeLogs');
  if (!logSheet || logSheet.getLastRow() <= 1) return 0;
  var rows = logSheet.getRange(2, 1, logSheet.getLastRow() - 1, 8).getValues();
  var kept = [];
  var deletedCount = 0;
  for (var i = 0; i < rows.length; i++) {
    var c = normalizeCode_(rows[i][1]);
    if (shouldDeleteCodeFn(c)) {
      deletedCount += 1;
    } else {
      kept.push(rows[i]);
    }
  }
  if (deletedCount > 0) {
    logSheet.getRange(2, 1, logSheet.getLastRow() - 1, 8).clearContent();
    if (kept.length > 0) {
      logSheet.getRange(2, 2).setNumberFormat('@');
      logSheet.getRange(2, 1, kept.length, 8).setValues(kept);
    }
  }
  return deletedCount;
}

function resetAll26StudentsInternal_(ss, preserveAssignments, resetEpoch) {
  var epochVal = Number(resetEpoch || Date.now());
  var stuSheet = ss.getSheetByName('Students');
  var resetCount = 0;
  if (stuSheet && stuSheet.getLastRow() > 1) {
    var rows = stuSheet.getRange(2, 1, stuSheet.getLastRow() - 1, STUDENT_HEADERS.length).getValues();
    for (var i = 0; i < rows.length; i++) {
      var normCode = normalizeCode_(rows[i][0]);
      if (/^26\d{3}$/.test(normCode)) {
        var obj = rowToStudent_(rows[i]);
        resetStudentObjToZero_(obj, preserveAssignments, epochVal);
        rows[i] = studentToRow_(obj);
        resetCount += 1;
      }
    }
    if (resetCount > 0) {
      stuSheet.getRange(2, 1).setNumberFormat('@');
      stuSheet.getRange(2, 1, rows.length, STUDENT_HEADERS.length).setValues(rows);
    }
  }
  var deletedLogs = clearPracticeLogsByCodePredicate_(ss, function (c) {
    return /^26\d{3}$/.test(c);
  });
  return { ok: true, resetCount: resetCount, deletedLogs: deletedLogs, resetEpoch: epochVal };
}

/**
 * 馮Sir課前發佈專用：直接於 Google Apps Script 執行一次，即可將試算表內全部 26xxx 學生進度清空由 0 開始（保留已指派任務）。
 */
function resetAll26Students() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var res = resetAll26StudentsInternal_(ss, true, Date.now());
  var msg = '已清空全部 ' + res.resetCount + ' 位 26xxx 學生數據（由 0 開始並保留指派任務），清除 ' + res.deletedLogs + ' 筆舊練習紀錄！';
  Logger.log(msg);
  return msg;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var data = JSON.parse(raw);
    var action = String(data.action || '');
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    if (action === 'sync_student') {
      var stu = data.student;
      if (!stu || !stu.code) return jsonOut_({ ok: false, error: '無效學生資料' });
      stu.code = normalizeCode_(stu.code);
      if (isTestCode_(stu.code)) stu.grade = '測試';
      var stuSheet = ss.getSheetByName('Students');
      var rows = (stuSheet.getLastRow() > 1)
        ? stuSheet.getRange(2, 1, stuSheet.getLastRow() - 1, STUDENT_HEADERS.length).getValues()
        : [];
      var targetRowIdx = -1;
      for (var i = 0; i < rows.length; i++) {
        if (normalizeCode_(rows[i][0]) === stu.code) {
          targetRowIdx = i + 2;
          // 保留伺服器端由馮Sir設定嘅本週指定任務，防止學生端意外覆蓋
          stu.assignedTargets = parseJsonSafe_(rows[i][11], []);
          stu.weeklyTarget = Number(rows[i][8] || stu.weeklyTarget || 3);
          break;
        }
      }
      stu.weeklyWeekKey = getCurrentHKWeekKey_();
      stu.lastActive = getNowHKString_();
      var newRow = studentToRow_(stu);
      var writeRowIdx = (targetRowIdx > 0) ? targetRowIdx : (stuSheet.getLastRow() + 1);
      stuSheet.getRange(writeRowIdx, 1).setNumberFormat('@');
      stuSheet.getRange(writeRowIdx, 1, 1, STUDENT_HEADERS.length).setValues([newRow]);

      if (data.logEntry) {
        var logSheet = ss.getSheetByName('PracticeLogs');
        if (logSheet) {
          var logNextRow = logSheet.getLastRow() + 1;
          logSheet.getRange(logNextRow, 2).setNumberFormat('@');
          logSheet.getRange(logNextRow, 1, 1, 8).setValues([[
            getNowHKString_(),
            stu.code,
            String(stu.grade || ''),
            String(data.logEntry.activityType || ''),
            String(data.logEntry.targetId || ''),
            String(data.logEntry.levelKey || ''),
            String(data.logEntry.scoreSummary || ''),
            Number(data.logEntry.starsEarned || 0)
          ]]);
        }
      }
      return jsonOut_({ ok: true, student: stu });
    }

    if (action === 'private_message') {
      var msg = data.message || {};
      var msgSheet = ss.getSheetByName('PrivateMessages');
      var entryId = String(msg.id || ('msg-' + Date.now()));
      var nowStr = getNowHKString_();
      var normCode = normalizeCode_(msg.code);
      var entry = [
        entryId,
        nowStr,
        normCode,
        String(msg.studentDisplay || ''),
        String(msg.topic || '家長'),
        String(msg.message || ''),
        '未回覆'
      ];
      var msgNextRow = msgSheet.getLastRow() + 1;
      msgSheet.getRange(msgNextRow, 3).setNumberFormat('@');
      msgSheet.getRange(msgNextRow, 1, 1, 7).setValues([entry]);
      return jsonOut_({
        ok: true,
        message: {
          id: entryId,
          date: nowStr,
          code: normCode,
          studentDisplay: String(msg.studentDisplay || ''),
          topic: String(msg.topic || '家長'),
          sender: 'parent',
          message: String(msg.message || ''),
          status: '未回覆'
        }
      });
    }

    // 所有 admin_* 操作須先驗證 Google 伺服器端管理密碼
    if (action.indexOf('admin_') === 0) {
      if (String(data.adminPassword || '') !== getAdminPassword_()) {
        return jsonOut_({ ok: false, error: '管理員密碼不正確' });
      }

      if (action === 'admin_bootstrap') {
        var allStuSheet = ss.getSheetByName('Students');
        var allRows = (allStuSheet && allStuSheet.getLastRow() > 1)
          ? allStuSheet.getRange(2, 1, allStuSheet.getLastRow() - 1, STUDENT_HEADERS.length).getValues()
          : [];
        var allStudents = allRows.map(rowToStudent_);
        var privateMessages = readAllObjects_(ss.getSheetByName('PrivateMessages'), [
          'id', 'date', 'code', 'studentDisplay', 'topic', 'message', 'status'
        ]).map(function (m) {
          m.code = normalizeCode_(m.code);
          m.sender = (String(m.topic || '') === '馮Sir回覆') ? 'therapist' : 'parent';
          return m;
        });
        var logs = readAllObjects_(ss.getSheetByName('PracticeLogs'), [
          'timestampHK', 'code', 'grade', 'activityType', 'targetId', 'levelKey', 'scoreSummary', 'starsEarned'
        ]);
        var articles = readAllObjects_(ss.getSheetByName('Articles'), ['id', 'tag', 'title', 'summary', 'content']);
        return jsonOut_({
          ok: true,
          students: allStudents,
          privateMessages: privateMessages,
          practiceLogs: logs.slice(-80).reverse(),
          articles: articles,
          settings: readSettings_(ss)
        });
      }

      if (action === 'admin_update_student') {
        var patch = data.student || {};
        var normPatchCode = normalizeCode_(patch.code);
        var sSheet = ss.getSheetByName('Students');
        var sRows = (sSheet.getLastRow() > 1)
          ? sSheet.getRange(2, 1, sSheet.getLastRow() - 1, STUDENT_HEADERS.length).getValues()
          : [];
        for (var j = 0; j < sRows.length; j++) {
          if (normalizeCode_(sRows[j][0]) === normPatchCode) {
            var existing = rowToStudent_(sRows[j]);
            if (patch.assignedTargets !== undefined) existing.assignedTargets = patch.assignedTargets;
            if (patch.weeklyTarget !== undefined) existing.weeklyTarget = Number(patch.weeklyTarget);
            if (patch.grade !== undefined) existing.grade = patch.grade;
            if (patch.adjective !== undefined) existing.adjective = patch.adjective;
            if (patch.petId !== undefined) existing.petId = patch.petId;
            if (patch.animal !== undefined) existing.animal = patch.animal;
            if (patch.artLevelProgress !== undefined && typeof patch.artLevelProgress === 'object') {
              existing.artLevelProgress = patch.artLevelProgress;
            }
            sSheet.getRange(j + 2, 1).setNumberFormat('@');
            sSheet.getRange(j + 2, 1, 1, STUDENT_HEADERS.length).setValues([studentToRow_(existing)]);
            return jsonOut_({ ok: true, student: existing });
          }
        }
        if (isTestCode_(normPatchCode)) {
          var freshRow = buildFreshStudentRow_(normPatchCode, '測試', null, null, getCurrentHKWeekKey_(), LAUNCH_RESET_EPOCH);
          var newObj = rowToStudent_(freshRow);
          if (patch.assignedTargets !== undefined) newObj.assignedTargets = patch.assignedTargets;
          if (patch.weeklyTarget !== undefined) newObj.weeklyTarget = Number(patch.weeklyTarget);
          if (patch.adjective !== undefined) newObj.adjective = patch.adjective;
          if (patch.petId !== undefined) newObj.petId = patch.petId;
          if (patch.animal !== undefined) newObj.animal = patch.animal;
          if (patch.artLevelProgress !== undefined && typeof patch.artLevelProgress === 'object') {
            newObj.artLevelProgress = patch.artLevelProgress;
          }
          var appendIdx = sSheet.getLastRow() + 1;
          sSheet.getRange(appendIdx, 1).setNumberFormat('@');
          sSheet.getRange(appendIdx, 1, 1, STUDENT_HEADERS.length).setValues([studentToRow_(newObj)]);
          return jsonOut_({ ok: true, student: newObj });
        }
        return jsonOut_({ ok: false, error: '找不到學生編號' });
      }

      if (action === 'admin_reset_26_students') {
        var preserve26 = data.preserveAssignments !== false;
        var epoch26 = Number(data.resetEpoch || Date.now());
        var reset26Res = resetAll26StudentsInternal_(ss, preserve26, epoch26);
        return jsonOut_(reset26Res);
      }

      if (action === 'admin_reset_single_student') {
        var singleCode = normalizeCode_(data.code);
        if (!singleCode) return jsonOut_({ ok: false, error: '缺少學生編號' });
        var preserveSingle = data.preserveAssignments !== false;
        var epochSingle = Number(data.resetEpoch || Date.now());
        var singleSheet = ss.getSheetByName('Students');
        var singleRows = (singleSheet && singleSheet.getLastRow() > 1)
          ? singleSheet.getRange(2, 1, singleSheet.getLastRow() - 1, STUDENT_HEADERS.length).getValues()
          : [];
        for (var sr = 0; sr < singleRows.length; sr++) {
          if (normalizeCode_(singleRows[sr][0]) === singleCode) {
            var sObj = rowToStudent_(singleRows[sr]);
            resetStudentObjToZero_(sObj, preserveSingle, epochSingle);
            singleSheet.getRange(sr + 2, 1).setNumberFormat('@');
            singleSheet.getRange(sr + 2, 1, 1, STUDENT_HEADERS.length).setValues([studentToRow_(sObj)]);
            clearPracticeLogsByCodePredicate_(ss, function (c) { return c === singleCode; });
            return jsonOut_({ ok: true, student: sObj });
          }
        }
        if (isTestCode_(singleCode)) {
          var createdRow = buildFreshStudentRow_(singleCode, '測試', null, null, getCurrentHKWeekKey_(), epochSingle);
          var writeIdx = singleSheet.getLastRow() + 1;
          singleSheet.getRange(writeIdx, 1).setNumberFormat('@');
          singleSheet.getRange(writeIdx, 1, 1, STUDENT_HEADERS.length).setValues([createdRow]);
          return jsonOut_({ ok: true, student: rowToStudent_(createdRow) });
        }
        return jsonOut_({ ok: false, error: '找不到學生編號' });
      }

      if (action === 'admin_update_settings') {
        var stSheet = ss.getSheetByName('Settings');
        var stRows = stSheet.getRange(2, 1, stSheet.getLastRow() - 1, 2).getValues();
        var updates = data.settings || {};
        Object.keys(updates).forEach(function (key) {
          var found = false;
          for (var r = 0; r < stRows.length; r++) {
            if (String(stRows[r][0]).trim() === key) {
              stSheet.getRange(r + 2, 2).setValue(String(updates[key]));
              found = true;
              break;
            }
          }
          if (!found) {
            stSheet.appendRow([key, String(updates[key])]);
          }
        });
        return jsonOut_({ ok: true });
      }

      if (action === 'admin_toggle_message') {
        var msgId = String(data.id || '');
        var mSheet = ss.getSheetByName('PrivateMessages');
        var mRows = (mSheet.getLastRow() > 1)
          ? mSheet.getRange(2, 1, mSheet.getLastRow() - 1, 7).getValues()
          : [];
        for (var m = 0; m < mRows.length; m++) {
          if (String(mRows[m][0]) === msgId) {
            var nextStatus = (String(mRows[m][6]) === '已跟進') ? '未回覆' : '已跟進';
            mSheet.getRange(m + 2, 7).setValue(nextStatus);
            return jsonOut_({ ok: true, status: nextStatus });
          }
        }
        return jsonOut_({ ok: false, error: '找不到該則留言' });
      }

      if (action === 'admin_reply_message') {
        var targetCode = normalizeCode_(data.code);
        var replyText = String(data.message || '').trim();
        var stuDisp = String(data.studentDisplay || ('編號 ' + targetCode));
        if (!targetCode || !replyText) return jsonOut_({ ok: false, error: '缺少編號或回覆內容' });
        var pmSheet = ss.getSheetByName('PrivateMessages');
        if (pmSheet.getLastRow() > 1) {
          var pmRows = pmSheet.getRange(2, 1, pmSheet.getLastRow() - 1, 7).getValues();
          for (var p = 0; p < pmRows.length; p++) {
            if (normalizeCode_(pmRows[p][2]) === targetCode && String(pmRows[p][6]) === '未回覆') {
              pmSheet.getRange(p + 2, 7).setValue('已回覆');
            }
          }
        }
        var replyId = 'reply-' + Date.now();
        var replyNow = getNowHKString_();
        var replyNextRow = pmSheet.getLastRow() + 1;
        pmSheet.getRange(replyNextRow, 3).setNumberFormat('@');
        pmSheet.getRange(replyNextRow, 1, 1, 7).setValues([[replyId, replyNow, targetCode, stuDisp, '馮Sir回覆', replyText, '已回覆']]);
        return jsonOut_({
          ok: true,
          message: {
            id: replyId,
            date: replyNow,
            code: targetCode,
            studentDisplay: stuDisp,
            topic: '馮Sir回覆',
            sender: 'therapist',
            message: replyText,
            status: '已回覆'
          }
        });
      }

      if (action === 'admin_add_word') {
        var w = data.word || {};
        var wSheet = ss.getSheetByName('CustomWords');
        wSheet.appendRow([
          String(w.id || ('cw-' + Date.now())),
          String(w.groupId || 'g-initial'),
          String(w.levelKey || 'word-head'),
          String(w.text || ''),
          String(w.jyutping || ''),
          String(w.foilWord || ''),
          JSON.stringify(w.targetIndices || [0]),
          String(w.emoji || '✨'),
          String(w.sentence || ''),
          String(w.imageUrl || ''),
          String(w.audioUrl || '')
        ]);
        return jsonOut_({ ok: true });
      }

      if (action === 'admin_add_resource') {
        var res = data.resource || {};
        var rSheet = ss.getSheetByName('Resources');
        rSheet.appendRow([
          String(res.id || ('res-' + Date.now())),
          String(res.category || '馮Sir推介'),
          String(res.title || ''),
          String(res.desc || ''),
          String(res.url || '')
        ]);
        return jsonOut_({ ok: true });
      }

      if (action === 'admin_save_articles') {
        var aList = Array.isArray(data.articles) ? data.articles : [];
        var aSheet = ensureSheet_(ss, 'Articles', ['id', 'tag', 'title', 'summary', 'content']);
        var lastA = aSheet.getLastRow();
        if (lastA > 1) {
          aSheet.getRange(2, 1, lastA - 1, 5).clearContent();
        }
        var aRows = aList.map(function (a) {
          return [
            String((a && a.id) || ('art-' + Date.now())),
            String((a && a.tag) || '其他實用資訊'),
            String((a && a.title) || ''),
            String((a && a.summary) || ''),
            String((a && a.content) || '')
          ];
        });
        if (aRows.length > 0) {
          aSheet.getRange(2, 1, aRows.length, 5).setValues(aRows);
        }
        return jsonOut_({ ok: true, count: aRows.length });
      }
    }

    return jsonOut_({ ok: false, error: '未知請求類型：' + action });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (ignore) {}
  }
}
