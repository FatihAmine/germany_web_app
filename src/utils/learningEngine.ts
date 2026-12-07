import {
  Achievement,
  CefrLevel,
  DailyMission,
  Lesson,
  LessonExercise,
  MapNode,
  MascotReaction,
  UserProgress,
  VocabItem,
} from '../types/learning';

export interface LevelInfo {
  levelNumber: number;
  cefr: CefrLevel;
  titleAr: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

const LEVEL_THRESHOLDS = [
  { minXp: 0, cefr: 'A0' as CefrLevel, titleAr: 'مستكشف القرية' },
  { minXp: 150, cefr: 'A0' as CefrLevel, titleAr: 'صديق الكلمات' },
  { minXp: 350, cefr: 'A1' as CefrLevel, titleAr: 'سائح في ميونخ' },
  { minXp: 650, cefr: 'A1' as CefrLevel, titleAr: 'بطل المحادثة' },
  { minXp: 1000, cefr: 'A2' as CefrLevel, titleAr: 'رحالة برلين' },
  { minXp: 1500, cefr: 'B1' as CefrLevel, titleAr: 'متحدث واثق' },
  { minXp: 2100, cefr: 'B2' as CefrLevel, titleAr: 'خبير اللغة الألمانية' },
];

export function calculateLevelFromXp(xp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  let idx = 0;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (safeXp >= LEVEL_THRESHOLDS[i].minXp) {
      idx = i;
    }
  }
  const current = LEVEL_THRESHOLDS[idx];
  const next = LEVEL_THRESHOLDS[idx + 1];
  if (!next) {
    return {
      levelNumber: idx + 1,
      cefr: current.cefr,
      titleAr: current.titleAr,
      currentLevelXp: safeXp - current.minXp,
      nextLevelXp: safeXp - current.minXp,
      progressPercent: 100,
    };
  }
  const span = next.minXp - current.minXp;
  const gained = safeXp - current.minXp;
  const progressPercent = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));

  return {
    levelNumber: idx + 1,
    cefr: current.cefr,
    titleAr: current.titleAr,
    currentLevelXp: gained,
    nextLevelXp: span,
    progressPercent,
  };
}

export function normalizeGermanAnswer(input: string): string {
  return input
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.,!?؟]+$/g, '')
    .toLowerCase();
}

export function evaluateExerciseAnswer(exercise: LessonExercise, userAnswer: string): boolean {
  if (exercise.type === 'match') {
    return userAnswer === 'MATCHED_ALL';
  }
  if (exercise.type === 'speak') {
    const cleanUser = normalizeGermanAnswer(userAnswer);
    const cleanTarget = normalizeGermanAnswer(exercise.correctAnswer);
    return cleanUser.length > 0 && (cleanUser === cleanTarget || userAnswer === 'SPOKEN_OK');
  }
  return normalizeGermanAnswer(userAnswer) === normalizeGermanAnswer(exercise.correctAnswer);
}

const FUNNY_MISTAKE_LINES = [
  'هههه، محاولة جيدة! حتى الألمان يخطئون أحياناً.',
  'DER, DIE, DAS... حتى أنا البومة ما فهمتش علاش بعض المرات! جرب تاني.',
  'قريب جداً! خذ نفس، رشفة أتاي بالنعناع، وعاود المحاولة.',
  'ماشي مشكل! الخطأ هو أسرع طريق لتعلم الألمانية.',
];

const FUNNY_SUCCESS_LINES = [
  'BRAVO! بدأت تتحدث مثل الألمان!',
  'واو! نطقك أحسن من مذيع في برلين!',
  'ممتاز يا بطل! هاد الجواب يستاهل بريتزل سخون.',
  'Sehr gut! دماغك كيشد الألمانية بسرعة البرق!',
];

export function getMascotReaction(isCorrect: boolean, seedIndex = 0): MascotReaction {
  if (isCorrect) {
    return {
      mood: 'celebrate',
      messageAr: FUNNY_SUCCESS_LINES[Math.abs(seedIndex) % FUNNY_SUCCESS_LINES.length],
    };
  }
  return {
    mood: 'funny',
    messageAr: FUNNY_MISTAKE_LINES[Math.abs(seedIndex) % FUNNY_MISTAKE_LINES.length],
  };
}

export function isMapNodeUnlocked(
  node: MapNode,
  allNodes: MapNode[],
  completedLessonIds: string[]
): boolean {
  if (node.order <= 1) return true;
  const previousNode = allNodes.find((n) => n.order === node.order - 1);
  if (!previousNode) return true;
  return previousNode.lessonIds.some((id) => completedLessonIds.includes(id));
}

export function isMapNodeCompleted(node: MapNode, completedLessonIds: string[]): boolean {
  return node.lessonIds.length > 0 && node.lessonIds.every((id) => completedLessonIds.includes(id));
}

export function getNextRecommendedLesson(
  lessons: Lesson[],
  completedLessonIds: string[]
): Lesson | undefined {
  const uncompleted = lessons.find((lesson) => !completedLessonIds.includes(lesson.id));
  return uncompleted ?? lessons[0];
}

export function checkUnlockedAchievements(
  progress: UserProgress,
  achievements: Achievement[]
): string[] {
  const unlocked = new Set(progress.unlockedAchievementIds);
  for (const ach of achievements) {
    if (unlocked.has(ach.id)) continue;
    let met = false;
    switch (ach.requirementType) {
      case 'lessons':
        met = progress.completedLessonIds.length >= ach.requirementValue;
        break;
      case 'words':
        met = progress.learnedWordIds.length >= ach.requirementValue;
        break;
      case 'grammar':
        met = progress.grammarLessonsCount >= ach.requirementValue;
        break;
      case 'speaking':
        met = progress.speakingSentencesCount >= ach.requirementValue;
        break;
      case 'streak':
        met = progress.streak >= ach.requirementValue;
        break;
      case 'xp':
        met = progress.xp >= ach.requirementValue;
        break;
    }
    if (met) unlocked.add(ach.id);
  }
  return Array.from(unlocked);
}

export function applyLessonCompletion(
  progress: UserProgress,
  lesson: Lesson,
  earnedWordsCount: number,
  achievements: Achievement[]
): { nextProgress: UserProgress; newlyUnlockedIds: string[]; bonusXp: number } {
  const alreadyCompleted = progress.completedLessonIds.includes(lesson.id);
  const completedLessonIds = alreadyCompleted
    ? progress.completedLessonIds
    : [...progress.completedLessonIds, lesson.id];

  const grammarLessonsCount =
    lesson.pathId === 'grammar' && !alreadyCompleted
      ? progress.grammarLessonsCount + 1
      : progress.grammarLessonsCount;

  const speakingSentencesCount =
    lesson.pathId === 'speaking'
      ? progress.speakingSentencesCount + 5
      : progress.speakingSentencesCount;

  const listeningMinutesCount =
    lesson.pathId === 'listening'
      ? progress.listeningMinutesCount + 2
      : progress.listeningMinutesCount;

  let bonusXp = 0;
  const missions: DailyMission[] = progress.missions.map((mission) => {
    const prevDone = mission.progress >= mission.target;
    let nextVal = mission.progress;
    if (mission.type === 'words') {
      nextVal = Math.min(mission.target, mission.progress + Math.max(earnedWordsCount, 3));
    } else if (mission.type === 'grammar' && lesson.pathId === 'grammar') {
      nextVal = Math.min(mission.target, mission.progress + 1);
    } else if (mission.type === 'listening' && lesson.pathId === 'listening') {
      nextVal = Math.min(mission.target, mission.progress + 2);
    } else if (mission.type === 'speaking' && lesson.pathId === 'speaking') {
      nextVal = Math.min(mission.target, mission.progress + 5);
    } else if (mission.type === 'lessons') {
      nextVal = Math.min(mission.target, mission.progress + 1);
    }
    const nowDone = nextVal >= mission.target;
    if (!prevDone && nowDone) {
      bonusXp += mission.xpBonus;
    }
    return { ...mission, progress: nextVal };
  });

  const earnedXp = (alreadyCompleted ? Math.round(lesson.xpReward * 0.5) : lesson.xpReward) + bonusXp;
  const totalXp = progress.xp + earnedXp;
  const levelInfo = calculateLevelFromXp(totalXp);

  const draft: UserProgress = {
    ...progress,
    xp: totalXp,
    hearts: progress.maxHearts,
    completedLessonIds,
    grammarLessonsCount,
    speakingSentencesCount,
    listeningMinutesCount,
    missions,
    estimatedLevel: levelInfo.cefr,
  };

  const allUnlocked = checkUnlockedAchievements(draft, achievements);
  const newlyUnlockedIds = allUnlocked.filter(
    (id) => !progress.unlockedAchievementIds.includes(id)
  );

  return {
    nextProgress: {
      ...draft,
      unlockedAchievementIds: allUnlocked,
    },
    newlyUnlockedIds,
    bonusXp,
  };
}

export function filterVocabulary(
  items: VocabItem[],
  query: string,
  category: string
): VocabItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    const matchesCategory = category === 'all' || item.category === category;
    if (!matchesCategory) return false;
    if (!q) return true;
    return (
      item.german.toLowerCase().includes(q) ||
      item.arabic.includes(q) ||
      (item.english && item.english.toLowerCase().includes(q)) ||
      item.pronunciation.toLowerCase().includes(q)
    );
  });
}

export function toggleFavoriteWordId(favoriteIds: string[], wordId: string): string[] {
  if (favoriteIds.includes(wordId)) {
    return favoriteIds.filter((id) => id !== wordId);
  }
  return [...favoriteIds, wordId];
}
