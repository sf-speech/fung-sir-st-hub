/**
 * 馮Sir魔法言語小天地 v3 — 118 個校本匿名學生編號種子資料
 * 編號第 3 位數自動對應年級（P1–P6），絕不儲存真實姓名或班別。
 */
window.FUNG_STUDENT_CODES = [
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

window.FUNG_TEST_CODE = '03489';

window.buildInitialStudents = function (pets, adjectives, weekKey, withDemoData = true) {
  const safeWeek = weekKey || '2026-W50';
  const students = window.FUNG_STUDENT_CODES.map((code, idx) => {
    const pet = pets[idx % pets.length];
    const adj = adjectives[(idx * 3 + Math.floor(idx / pets.length)) % adjectives.length];
    const gradeNum = code.charAt(2) || '1';
    return {
      code,
      grade: `P${gradeNum}`,
      adjective: adj,
      animal: pet.animal,
      petId: pet.id,
      stars: 5,
      weeklyWeekKey: safeWeek,
      weeklySessions: 0,
      weeklyTarget: 3,
      weeklyDays: [],
      totalSessions: 0,
      assignedTargets: [],
      weeklyCompletedTargets: [],
      completedAssignedWeek: '',
      petHunger: 80,
      petMood: 85,
      equippedHat: 'none',
      equippedBg: 'school',
      ownedHats: ['none'],
      unlockedLandmarks: ['school'],
      artStats: {},
      artLevelProgress: {},
      narrativeDone: 0,
      completedStories: [],
      lastActive: '尚未登入'
    };
  });

  if (withDemoData) {
    const demoPatches = {
      '26111': {
        adjective: '勇敢',
        petId: 'dolphin',
        animal: '海豚',
        stars: 14,
        weeklySessions: 2,
        weeklyDays: ['星期一', '星期三'],
        totalSessions: 5,
        assignedTargets: ['g-initial'],
        equippedHat: 'wizard',
        ownedHats: ['none', 'wizard'],
        unlockedLandmarks: ['school', 'cafe'],
        artStats: { 'g-initial': { right: 8, tryAgain: 2 } },
        narrativeDone: 1,
        lastActive: '今天'
      },
      '26211': {
        adjective: '開心',
        petId: 'panda',
        animal: '熊貓',
        stars: 18,
        weeklySessions: 3,
        weeklyDays: ['星期一', '星期二', '星期四'],
        totalSessions: 9,
        assignedTargets: [],
        equippedHat: 'eggtart',
        equippedBg: 'cafe',
        ownedHats: ['none', 'eggtart'],
        unlockedLandmarks: ['school', 'cafe', 'tram'],
        artStats: { 'z-initial': { right: 12, tryAgain: 1 } },
        narrativeDone: 2,
        lastActive: '今天'
      },
      '26411': {
        adjective: '聰明',
        petId: 'shiba',
        animal: '柴犬',
        stars: 26,
        weeklySessions: 4,
        weeklyDays: ['星期一', '星期二', '星期三', '星期五'],
        totalSessions: 14,
        assignedTargets: ['story-01', 'story-02'],
        equippedHat: 'tram',
        equippedBg: 'tram',
        ownedHats: ['none', 'wizard', 'tram'],
        unlockedLandmarks: ['school', 'cafe', 'tram', 'ferry'],
        artStats: { 'd-initial': { right: 14, tryAgain: 1 } },
        narrativeDone: 4,
        lastActive: '昨天'
      },
      '26511': {
        adjective: '努力',
        petId: 'penguin',
        animal: '企鵝',
        stars: 22,
        weeklySessions: 3,
        weeklyDays: ['星期一', '星期三', '星期四'],
        totalSessions: 11,
        assignedTargets: [],
        equippedHat: 'crown',
        equippedBg: 'ferry',
        ownedHats: ['none', 'crown'],
        unlockedLandmarks: ['school', 'cafe', 'tram', 'ferry'],
        artStats: { 'n-final': { right: 13, tryAgain: 2 } },
        narrativeDone: 3,
        lastActive: '今天'
      }
    };

    students.forEach((stu) => {
      if (demoPatches[stu.code]) {
        Object.assign(stu, demoPatches[stu.code]);
      }
    });
  }

  // 馮Sir專用學生介面獨立試用編號 03489（無論連線或離線皆可使用，且不列入學生努力榜）
  students.push({
    code: window.FUNG_TEST_CODE,
    grade: '試用',
    adjective: '勇敢',
    animal: '柴犬',
    petId: 'shiba',
    stars: 16,
    weeklyWeekKey: safeWeek,
    weeklySessions: 1,
    weeklyTarget: 3,
    weeklyDays: ['星期一'],
    totalSessions: 3,
    assignedTargets: [],
    weeklyCompletedTargets: [],
    completedAssignedWeek: '',
    petHunger: 80,
    petMood: 85,
    equippedHat: 'wizard',
    equippedBg: 'school',
    ownedHats: ['none', 'wizard'],
    unlockedLandmarks: ['school', 'cafe'],
    artStats: {},
    artLevelProgress: {},
    narrativeDone: 0,
    completedStories: [],
    isTestAccount: true,
    lastActive: '馮Sir獨立試用編號'
  });

  return students;
};
