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
window.FUNG_TEST_CODE_MIN = 5000;
window.FUNG_TEST_CODE_MAX = 5999;
window.FUNG_DEFAULT_TEST_CODES = ['05000', '05001', '05002'];
window.FUNG_LAUNCH_RESET_EPOCH = 1700000000000;

window.isFungTestRangeCode = function (raw) {
  const s = String(raw === null || raw === undefined ? '' : raw).replace(/\D/g, '').trim();
  if (!s) return false;
  const c = s.length <= 5 ? s.padStart(5, '0') : s;
  return /^05\d{3}$/.test(c);
};

window.isFungTestCode = function (raw) {
  const s = String(raw === null || raw === undefined ? '' : raw).replace(/\D/g, '').trim();
  if (!s) return false;
  const c = s.length <= 5 ? s.padStart(5, '0') : s;
  return /^05\d{3}$/.test(c) || c === '03489';
};

window.createFreshStudentRecord = function (code, pets, adjectives, currentWeekKey, opts = {}) {
  const digits = String(code === null || code === undefined ? '' : code).replace(/\D/g, '').trim();
  const clean = digits.length <= 5 ? digits.padStart(5, '0') : digits;
  const isTest = Boolean(opts.isTestAccount || window.isFungTestCode(clean));
  const safeWeek = currentWeekKey || '2026-W51';
  const safePets = Array.isArray(pets) && pets.length > 0 ? pets : [{ id: 'shiba', animal: '柴犬' }];
  const safeAdjs = Array.isArray(adjectives) && adjectives.length > 0 ? adjectives : ['勇敢'];
  const numIdx = Math.abs(parseInt(clean, 10) || 0);
  const defaultPet = safePets[numIdx % safePets.length];
  const defaultAdj = safeAdjs[(numIdx * 3 + Math.floor(numIdx / safePets.length)) % safeAdjs.length];

  const petObj = opts.petId
    ? safePets.find((p) => p.id === opts.petId) || defaultPet
    : defaultPet;

  const gradeNum = clean.charAt(2) || '1';
  const defaultGrade = isTest ? '測試' : /^26[1-6]/.test(clean) ? `P${gradeNum}` : 'P1';
  const resetEpoch = Number(opts.resetEpoch || window.FUNG_LAUNCH_RESET_EPOCH);

  return {
    code: clean,
    grade: opts.grade || defaultGrade,
    adjective: opts.adjective || defaultAdj,
    animal: opts.animal || petObj.animal,
    petId: opts.petId || petObj.id,
    stars: 0,
    weeklyWeekKey: safeWeek,
    weeklySessions: 0,
    weeklyTarget: Number(opts.weeklyTarget || 3),
    weeklyDays: [],
    totalSessions: 0,
    assignedTargets: Array.isArray(opts.assignedTargets) ? opts.assignedTargets.slice() : [],
    weeklyCompletedTargets: [],
    completedAssignedWeek: '',
    petHunger: 60,
    petMood: 65,
    equippedHat: 'none',
    equippedBg: 'school',
    ownedHats: ['none'],
    unlockedLandmarks: ['school'],
    artStats: {},
    artLevelProgress: {
      _onboardingDone: Boolean(opts.onboardingDone),
      _resetEpoch: resetEpoch,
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
    },
    narrativeDone: 0,
    completedStories: [],
    lastActive: '尚未登入',
    lastNicknameChangeDate: '',
    isTestAccount: isTest
  };
};

window.buildInitialStudents = function (pets, adjectives, weekKey, withDemoData = false) {
  const safeWeek = weekKey || '2026-W51';
  const students = window.FUNG_STUDENT_CODES.map((code, idx) => {
    const pet = pets[idx % pets.length];
    const adj = adjectives[(idx * 3 + Math.floor(idx / pets.length)) % adjectives.length];
    const gradeNum = code.charAt(2) || '1';
    return window.createFreshStudentRecord(code, pets, adjectives, safeWeek, {
      grade: `P${gradeNum}`,
      petId: pet.id,
      animal: pet.animal,
      adjective: adj,
      isTestAccount: false
    });
  });

  // 預置 05000–05999 測試編號代表帳號（與正式 26xxx 學生完全分開，專供馮Sir測試派功課與新功能）
  window.FUNG_DEFAULT_TEST_CODES.forEach((tCode, tIdx) => {
    const pet = pets[(tIdx + 1) % pets.length];
    const adj = adjectives[(tIdx * 2) % adjectives.length];
    students.push(
      window.createFreshStudentRecord(tCode, pets, adjectives, safeWeek, {
        grade: '測試',
        petId: pet.id,
        animal: pet.animal,
        adjective: adj,
        isTestAccount: true
      })
    );
  });

  // 保留舊版試用編號 03489 以兼容舊連結，並歸入測試編號池（不列入全校學生努力榜）
  students.push(
    window.createFreshStudentRecord(window.FUNG_TEST_CODE, pets, adjectives, safeWeek, {
      grade: '測試',
      petId: 'shiba',
      animal: '柴犬',
      adjective: '勇敢',
      isTestAccount: true
    })
  );

  return students;
};
