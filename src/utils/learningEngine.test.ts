import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyLessonCompletion,
  calculateLevelFromXp,
  evaluateExerciseAnswer,
  filterVocabulary,
  getMascotReaction,
  isMapNodeUnlocked,
  toggleFavoriteWordId,
} from './learningEngine';
import { LESSONS, MAP_NODES } from '../data/curriculum';
import { Achievement, Lesson, MapNode, UserProgress, VocabItem } from '../types/learning';

test('calculateLevelFromXp computes CEFR and progress cleanly', () => {
  const a0 = calculateLevelFromXp(75);
  assert.equal(a0.levelNumber, 1);
  assert.equal(a0.cefr, 'A0');
  assert.equal(a0.progressPercent, 50);

  const a1 = calculateLevelFromXp(350);
  assert.equal(a1.cefr, 'A1');
  assert.equal(a1.levelNumber, 3);

  const b2 = calculateLevelFromXp(2150);
  assert.equal(b2.cefr, 'B2');
  assert.equal(b2.progressPercent, 100);
});

test('evaluateExerciseAnswer normalizes punctuation, case, and umlauts', () => {
  const mcq = {
    id: 'ex1',
    type: 'mcq' as const,
    promptAr: 'اختبر',
    correctAnswer: 'Guten Morgen!',
    explanationAr: 'شرح',
  };
  assert.equal(evaluateExerciseAnswer(mcq, 'guten morgen'), true);
  assert.equal(evaluateExerciseAnswer(mcq, 'Gute Nacht'), false);

  const umlaut = {
    id: 'ex2',
    type: 'fill' as const,
    promptAr: 'أكمل',
    correctAnswer: 'Tschüss',
    explanationAr: 'شرح',
  };
  assert.equal(evaluateExerciseAnswer(umlaut, 'tschüss'), true);
});

test('isMapNodeUnlocked unlocks node 1 immediately and node 2 after node 1 completion', () => {
  const nodes: MapNode[] = [
    {
      id: 'n1',
      order: 1,
      titleAr: 'قرية الترحيب',
      titleDe: 'Welcome Village',
      subtitleAr: 'البداية',
      level: 'A0',
      emoji: '🏡',
      color: '#65C7A5',
      xPercent: 10,
      yPercent: 20,
      lessonIds: ['l1'],
      surpriseAr: 'مفاجأة',
    },
    {
      id: 'n2',
      order: 2,
      titleAr: 'غابة الكلمات',
      titleDe: 'Vocabulary Forest',
      subtitleAr: 'كلمات',
      level: 'A0',
      emoji: '🌳',
      color: '#FFB84D',
      xPercent: 30,
      yPercent: 40,
      lessonIds: ['l2'],
      surpriseAr: 'مفاجأة',
    },
  ];
  assert.equal(isMapNodeUnlocked(nodes[0], nodes, []), true);
  assert.equal(isMapNodeUnlocked(nodes[1], nodes, []), false);
  assert.equal(isMapNodeUnlocked(nodes[1], nodes, ['l1']), true);
});

test('applyLessonCompletion awards XP, updates missions, and unlocks achievements', () => {
  const baseProgress: UserProgress = {
    userName: 'أمين',
    xp: 0,
    streak: 1,
    hearts: 5,
    maxHearts: 5,
    completedLessonIds: [],
    learnedWordIds: ['w1', 'w2'],
    favoriteWordIds: [],
    unlockedAchievementIds: [],
    missions: [
      {
        id: 'm1',
        titleAr: 'تعلم 10 كلمات',
        target: 10,
        progress: 7,
        xpBonus: 25,
        type: 'words',
      },
    ],
    notebook: [],
    speakingSentencesCount: 0,
    listeningMinutesCount: 0,
    grammarLessonsCount: 0,
    estimatedLevel: 'A0',
  };
  const lesson: Lesson = {
    id: 'l-intro',
    pathId: 'speaking',
    mapNodeId: 'n1',
    titleAr: 'أول لقاء',
    titleDe: 'Hallo!',
    level: 'A0',
    durationMin: 5,
    xpReward: 50,
    introAr: 'مقدمة',
    mascotTipAr: 'نصيحة',
    concepts: [],
    exercises: [],
  };
  const achievements: Achievement[] = [
    {
      id: 'ach-beginner',
      titleDe: 'Der Anfänger',
      titleAr: 'أول درس ألماني',
      descriptionAr: 'أكملت درسك الأول',
      badgeEmoji: '🏅',
      requirementType: 'lessons',
      requirementValue: 1,
    },
  ];

  const { nextProgress, newlyUnlockedIds, bonusXp } = applyLessonCompletion(
    baseProgress,
    lesson,
    3,
    achievements
  );
  assert.equal(bonusXp, 25);
  assert.equal(nextProgress.xp, 75);
  assert.deepEqual(nextProgress.completedLessonIds, ['l-intro']);
  assert.deepEqual(newlyUnlockedIds, ['ach-beginner']);
});

test('filterVocabulary and toggleFavoriteWordId behave deterministically', () => {
  const items: VocabItem[] = [
    {
      id: 'v1',
      german: 'das Brot',
      article: 'das',
      arabic: 'الخبز',
      english: 'bread',
      pronunciation: 'داس بروت',
      exampleDe: 'Ich esse Brot.',
      exampleAr: 'أنا آكل الخبز.',
      category: 'food',
      emoji: '🍞',
      level: 'A0',
    },
    {
      id: 'v2',
      german: 'der Zug',
      article: 'der',
      arabic: 'القطار',
      english: 'train',
      pronunciation: 'دير تسوغ',
      exampleDe: 'Der Zug kommt.',
      exampleAr: 'القطار قادم.',
      category: 'travel',
      emoji: '🚆',
      level: 'A0',
    },
  ];
  assert.equal(filterVocabulary(items, 'خبز', 'all').length, 1);
  assert.equal(filterVocabulary(items, '', 'travel').length, 1);
  assert.deepEqual(toggleFavoriteWordId([], 'v1'), ['v1']);
  assert.deepEqual(toggleFavoriteWordId(['v1'], 'v1'), []);
  assert.equal(getMascotReaction(false, 1).mood, 'funny');
});

test('curriculum has comprehensive A0-B2 lessons and every map node has a story, exercises, and valid lessonIds', () => {
  assert.ok(LESSONS.length >= 56, `Expected at least 56 lessons, found ${LESSONS.length}`);
  for (const lvl of ['A0', 'A1', 'A2', 'B1', 'B2'] as const) {
    const count = LESSONS.filter((l) => l.level === lvl).length;
    assert.ok(count >= 10, `Expected >= 10 lessons for CEFR level ${lvl}, found ${count}`);
  }
  const lessonIdSet = new Set(LESSONS.map((l) => l.id));
  assert.equal(lessonIdSet.size, LESSONS.length, 'Duplicate lesson IDs detected');
  for (const node of MAP_NODES) {
    assert.ok(node.lessonIds.length >= 5, `Map node ${node.id} should have >= 5 lessons`);
    for (const lid of node.lessonIds) {
      assert.ok(lessonIdSet.has(lid), `Map node ${node.id} references unknown lesson ${lid}`);
    }
    assert.ok(node.story && node.story.tokens.length >= 6, `Map node ${node.id} missing story`);
    assert.ok(
      node.stageExercises && node.stageExercises.length >= 3,
      `Map node ${node.id} missing stageExercises`
    );
  }
});
