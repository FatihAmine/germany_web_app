export type LearningPathId = 'speaking' | 'reading' | 'grammar' | 'vocabulary' | 'listening';

export type CefrLevel = 'A0' | 'A1' | 'A2' | 'B1' | 'B2';

export type AppView =
  | 'home'
  | 'dashboard'
  | 'map'
  | 'paths'
  | 'tools';

export type ToolTab =
  | 'dictionary'
  | 'notebook'
  | 'mistakes'
  | 'pronunciation'
  | 'culture'
  | 'level-test';

export type ExerciseType =
  | 'mcq'
  | 'order'
  | 'fill'
  | 'match'
  | 'listen'
  | 'speak';

export interface VocabItem {
  id: string;
  german: string;
  article?: 'der' | 'die' | 'das' | 'die (pl)';
  arabic: string;
  english?: string;
  pronunciation: string;
  exampleDe: string;
  exampleAr: string;
  category:
    | 'food'
    | 'family'
    | 'work'
    | 'travel'
    | 'house'
    | 'shopping'
    | 'body'
    | 'technology'
    | 'emotions'
    | 'everyday';
  emoji: string;
  level: CefrLevel;
}

export interface LessonConceptCard {
  german: string;
  arabic: string;
  pronunciation: string;
  explanationAr: string;
  humorDarija?: string;
  articleTag?: 'der' | 'die' | 'das';
}

export interface MatchPair {
  id: string;
  german: string;
  arabic: string;
  emoji: string;
}

export interface LessonExercise {
  id: string;
  type: ExerciseType;
  promptAr: string;
  promptDe?: string;
  audioTextDe?: string;
  options?: string[];
  correctAnswer: string;
  wordBank?: string[];
  matchPairs?: MatchPair[];
  hintAr?: string;
  explanationAr: string;
}

export interface Lesson {
  id: string;
  pathId: LearningPathId;
  mapNodeId: string;
  titleAr: string;
  titleDe: string;
  level: CefrLevel;
  durationMin: number;
  xpReward: number;
  introAr: string;
  mascotTipAr: string;
  concepts: LessonConceptCard[];
  exercises: LessonExercise[];
}

export interface MapStageStoryToken {
  de: string;
  ar?: string;
  pronunciation?: string;
}

export interface MapStageStory {
  titleAr: string;
  titleDe: string;
  introAr: string;
  tokens: MapStageStoryToken[];
  questionAr: string;
  options: string[];
  correctAnswer: string;
  explanationAr: string;
}

export interface MapNode {
  id: string;
  order: number;
  titleAr: string;
  titleDe: string;
  subtitleAr: string;
  level: CefrLevel;
  emoji: string;
  color: string;
  xPercent: number;
  yPercent: number;
  lessonIds: string[];
  surpriseAr: string;
  story?: MapStageStory;
  stageExercises?: LessonExercise[];
}

export interface DailyMission {
  id: string;
  titleAr: string;
  target: number;
  progress: number;
  xpBonus: number;
  type: 'words' | 'grammar' | 'listening' | 'speaking' | 'lessons';
}

export interface Achievement {
  id: string;
  titleDe: string;
  titleAr: string;
  descriptionAr: string;
  badgeEmoji: string;
  requirementType: 'lessons' | 'words' | 'grammar' | 'speaking' | 'streak' | 'xp';
  requirementValue: number;
}

export interface NotebookEntry {
  id: string;
  german: string;
  arabic: string;
  noteAr: string;
  createdAt: string;
}

export interface UserProgress {
  userName: string;
  xp: number;
  streak: number;
  hearts: number;
  maxHearts: number;
  completedLessonIds: string[];
  learnedWordIds: string[];
  favoriteWordIds: string[];
  unlockedAchievementIds: string[];
  missions: DailyMission[];
  notebook: NotebookEntry[];
  speakingSentencesCount: number;
  listeningMinutesCount: number;
  grammarLessonsCount: number;
  estimatedLevel: CefrLevel;
  completedMapActivities?: string[];
}

export interface MascotReaction {
  mood: 'happy' | 'encourage' | 'celebrate' | 'funny';
  messageAr: string;
}
