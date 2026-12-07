import {
  Award,
  CheckCircle2,
  Compass,
  Flame,
  Heart,
  Play,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import {
  ACHIEVEMENTS,
  DAILY_GERMAN_SENTENCE,
  LEARNING_PATHS,
  LESSONS,
} from '../data/curriculum';
import { AppView, CefrLevel, LearningPathId, Lesson, UserProgress } from '../types/learning';
import { speakGerman } from '../utils/audio';
import { calculateLevelFromXp, getNextRecommendedLesson } from '../utils/learningEngine';
import { MascotBubble } from './MascotBubble';

interface DashboardViewProps {
  progress: UserProgress;
  onStartLesson: (lesson: Lesson) => void;
  onOpenPath: (pathId: LearningPathId) => void;
  onNavigate: (view: AppView) => void;
  onUpdateUserName: (name: string) => void;
}

const LEADERBOARD_PREVIEW = [
  { name: 'يوسف (الرباط)', xp: 480, level: 'A1' },
  { name: 'مريم (الدار البيضاء)', xp: 390, level: 'A1' },
  { name: 'طارق (تونس)', xp: 245, level: 'A0' },
];

const LEVEL_DESCRIPTIONS: Record<CefrLevel | 'all', string> = {
  all: 'جميع المستويات من التأسيس الكامل A0 حتى الطلاقة المتقدمة B2.',
  A0: 'التأسيس من الصفر: الأبجدية، التحيات، الأرقام، الأيام، الألوان، والأفعال الأولى.',
  A1: 'الأساسيات اليومية: التسوق، الاتجاهات، الهوايات، الطقس، النفي، وبناء الجملة.',
  A2: 'المواقف الحياتية: الماضي (Perfekt و Präteritum)، حالة Dativ، المطعم، السكن، والبنك.',
  B1: 'الاستقلالية والعمل: الروابط المعقدة، المستقبل، مقابلات العمل، الشكاوى، والإعلام.',
  B2: 'الإتقان والاحتراف: الأسلوب الافتراضي، Genitiv، التفاوض، المقالات، والعلوم.',
};

export function DashboardView({
  progress,
  onStartLesson,
  onOpenPath,
  onNavigate,
  onUpdateUserName,
}: DashboardViewProps) {
  const [levelFilter, setLevelFilter] = useState<CefrLevel | 'all'>('all');
  const [pathFilter, setPathFilter] = useState<LearningPathId | 'all'>('all');
  const levelInfo = calculateLevelFromXp(progress.xp);
  const nextLesson = getNextRecommendedLesson(LESSONS, progress.completedLessonIds);
  const filteredLevelLessons = LESSONS.filter((l) => {
    const matchesLevel = levelFilter === 'all' || l.level === levelFilter;
    const matchesPath = pathFilter === 'all' || l.pathId === pathFilter;
    return matchesLevel && matchesPath;
  });

  const countForLevel = (lvl: CefrLevel | 'all') =>
    lvl === 'all' ? LESSONS.length : LESSONS.filter((l) => l.level === lvl).length;

  const pathProgress = (pathId: LearningPathId) => {
    const pathLessons = LESSONS.filter((l) => l.pathId === pathId);
    const done = pathLessons.filter((l) => progress.completedLessonIds.includes(l.id)).length;
    const pct = pathLessons.length > 0 ? Math.round((done / pathLessons.length) * 100) : 0;
    return { done, total: pathLessons.length, pct };
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* TOP WELCOME + NEXT ACTION HERO CARD */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-3xl border border-[#283044]/10 bg-white p-7 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[#65C7A5]">
                مرحباً بعودتك إلى رحلتك الألمانية
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-extrabold text-[#283044] sm:text-3xl">
                  أهلاً {progress.userName}! جاهز لدرس اليوم؟
                </h1>
                <label className="sr-only" htmlFor="learner-name-input">
                  اسم المتعلم
                </label>
                <input
                  id="learner-name-input"
                  type="text"
                  value={progress.userName}
                  onChange={(e) => onUpdateUserName(e.target.value)}
                  maxLength={24}
                  aria-label="تعديل اسمك"
                  className="w-28 rounded-xl border border-[#283044]/12 bg-[#FFF9F0] px-3 py-1 text-xs font-bold text-[#283044] focus:border-[#FFB84D] focus:outline-none"
                />
              </div>
              <p className="mt-1 text-sm text-[#283044]/70">
                المستوى الحالي: <span className="font-de font-bold text-[#283044]">{levelInfo.cefr}</span> · {levelInfo.titleAr}
              </p>
            </div>

            {/* Key Stats Strip */}
            <div className="flex flex-wrap items-center gap-4 text-sm font-extrabold tabular-nums">
              <div className="flex items-center gap-1.5 text-[#FF6B6B]" title="سلسلة الأيام">
                <Flame className="h-5 w-5 fill-[#FF6B6B]" />
                <span>{progress.streak} أيام</span>
              </div>
              <div className="flex items-center gap-1.5 text-[#FFB84D]" title="نقاط الخبرة">
                <Sparkles className="h-5 w-5" />
                <span>{progress.xp} XP</span>
              </div>
              <div className="flex items-center gap-1.5 text-[#FF6B6B]" title="القلوب المتبقية">
                <Heart className="h-5 w-5 fill-[#FF6B6B]" />
                <span>{progress.hearts}/{progress.maxHearts}</span>
              </div>
            </div>
          </div>

          {/* Level XP Progress Bar */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#283044]/70 tabular-nums">
              <span>تقدم المستوى {levelInfo.levelNumber} ({levelInfo.cefr})</span>
              <span>{levelInfo.progressPercent}%</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#FFF9F0] border border-[#283044]/8">
              <div
                className="h-full rounded-full bg-[#65C7A5] transition-all duration-300"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>

          {/* Obvious Next Action */}
          {nextLesson && (
            <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl bg-[#FFF9F0] p-5 border border-[#FFB84D]/40 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold text-[#283044]/60">
                  الدرس الموصى به الآن · {nextLesson.durationMin} دقائق · +{nextLesson.xpReward} XP
                </p>
                <h2 className="mt-1 text-lg font-extrabold text-[#283044]">
                  {nextLesson.titleAr}
                </h2>
                <p className="font-de text-xs font-bold text-[#65C7A5]">{nextLesson.titleDe}</p>
              </div>
              <button
                type="button"
                onClick={() => onStartLesson(nextLesson)}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FFB84D] px-6 py-3.5 text-sm font-extrabold text-[#283044] shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-[#f5aa38] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4 fill-[#283044]" />
                <span>أكمل التعلم الآن</span>
              </button>
            </div>
          )}
        </div>

        {/* Daily German Sentence & Mascot */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-4">
          <div className="rounded-3xl border border-[#283044]/10 bg-white p-6">
            <p className="text-xs font-bold text-[#A78BFA]">جملة اليوم الألمانية</p>
            <p className="font-de mt-2 text-xl font-extrabold text-[#283044]">
              {DAILY_GERMAN_SENTENCE.de}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#283044]/60">
              النطق: {DAILY_GERMAN_SENTENCE.pronunciation}
            </p>
            <p className="mt-2 text-sm font-bold text-[#283044]">{DAILY_GERMAN_SENTENCE.ar}</p>
            <button
              type="button"
              onClick={() => speakGerman(DAILY_GERMAN_SENTENCE.de)}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#FFF9F0] px-4 py-2 text-xs font-bold text-[#283044] border border-[#283044]/10 hover:bg-[#FFB84D]/25 cursor-pointer"
            >
              <Volume2 className="h-4 w-4 text-[#FF6B6B]" />
              <span>استمع لجملة اليوم</span>
            </button>
          </div>

          <MascotBubble
            mood="happy"
            messageAr="كل 5 دقائق يومياً تفتح لك باباً جديداً في ألمانيا. جرب خريطة المغامرة أو أحد المسارات الخمسة!"
            germanSample="Los geht's!"
          />
        </div>
      </div>

      {/* FIVE LEARNING PATHS */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-[#283044]">مسارات التعلم الخمسة</h2>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#283044] hover:text-[#FF6B6B] cursor-pointer"
          >
            <Compass className="h-4 w-4" />
            <span>فتح خريطة المغامرة</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {LEARNING_PATHS.map((path) => {
            const stats = pathProgress(path.id);
            return (
              <button
                key={path.id}
                type="button"
                onClick={() => onOpenPath(path.id)}
                className="flex flex-col justify-between rounded-3xl border border-[#283044]/10 bg-white p-5 text-right transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="h-12 w-12 overflow-hidden rounded-2xl border border-[#283044]/10 shrink-0"
                      style={{ backgroundColor: path.bgSoft }}
                    >
                      <img
                        src={path.iconImage}
                        alt={path.titleAr}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <span className="font-de text-xs font-bold" style={{ color: path.color }}>
                      {path.titleDe}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-extrabold text-[#283044]">{path.titleAr}</h3>
                  <p className="mt-1 text-xs text-[#283044]/70">{path.subtitleAr}</p>
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-[#283044]/60 tabular-nums">
                    <span>{stats.done}/{stats.total} دروس</span>
                    <span>{stats.pct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#FFF9F0]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${stats.pct}%`, backgroundColor: path.color }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* LESSONS BY CEFR LEVEL (A0 - B2) */}
      <section className="rounded-3xl border border-[#283044]/10 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-[#283044]">
              مكتبة الدروس حسب المستوى ({LESSONS.length} درساً من A0 إلى B2)
            </h2>
            <p className="mt-1 text-xs text-[#283044]/70">{LEVEL_DESCRIPTIONS[levelFilter]}</p>
          </div>
          <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#FFF9F0] p-1 border border-[#283044]/10">
            {(['all', 'A0', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`font-de rounded-lg px-3 py-1.5 text-xs font-extrabold cursor-pointer tabular-nums ${
                  levelFilter === lvl
                    ? 'bg-[#283044] text-white'
                    : 'text-[#283044]/75 hover:bg-white'
                }`}
              >
                {lvl === 'all' ? `الكل (${countForLevel('all')})` : `${lvl} (${countForLevel(lvl)})`}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Path Filter Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPathFilter('all')}
            className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
              pathFilter === 'all'
                ? 'border-[#65C7A5] bg-[#EEF9F4] text-[#283044]'
                : 'border-[#283044]/10 bg-[#FFF9F0] text-[#283044]/75 hover:bg-white'
            }`}
          >
            كل المسارات
          </button>
          {LEARNING_PATHS.map((p) => (
            <button
              key={`lib-path-${p.id}`}
              type="button"
              onClick={() => setPathFilter(p.id)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
                pathFilter === p.id
                  ? 'border-[#FFB84D] bg-[#FFF6E5] text-[#283044]'
                  : 'border-[#283044]/10 bg-[#FFF9F0] text-[#283044]/75 hover:bg-white'
              }`}
            >
              {p.titleAr}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredLevelLessons.map((lesson) => {
            const done = progress.completedLessonIds.includes(lesson.id);
            const pathMeta = LEARNING_PATHS.find((p) => p.id === lesson.pathId);
            return (
              <div
                key={lesson.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#283044]/10 bg-[#FFF9F0] p-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {pathMeta && (
                    <img
                      src={pathMeta.iconImage}
                      alt={pathMeta.titleAr}
                      referrerPolicy="no-referrer"
                      className="h-11 w-11 rounded-xl object-cover border border-[#283044]/10 shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-[#283044]">{lesson.titleAr}</p>
                    <p className="text-xs font-bold text-[#283044]/65 tabular-nums">
                      <span className="font-de">{lesson.level}</span> · {lesson.durationMin} د · +{lesson.xpReward} XP {done ? '· مكتمل ✅' : ''}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onStartLesson(lesson)}
                  className="rounded-xl bg-[#FFB84D] px-3.5 py-2 text-xs font-extrabold text-[#283044] hover:bg-[#f5aa38] cursor-pointer whitespace-nowrap shrink-0"
                >
                  {done ? 'مراجعة' : 'ابدأ'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* MISSIONS + ACHIEVEMENTS + LEADERBOARD */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Daily Missions */}
        <section className="rounded-3xl border border-[#283044]/10 bg-white p-6 lg:col-span-5">
          <h2 className="text-lg font-extrabold text-[#283044]">المهام اليومية</h2>
          <div className="mt-4 space-y-4">
            {progress.missions.map((mission) => {
              const pct = Math.min(100, Math.round((mission.progress / mission.target) * 100));
              const done = mission.progress >= mission.target;
              return (
                <div key={mission.id} className="rounded-2xl bg-[#FFF9F0] p-4 border border-[#283044]/8">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {done && <CheckCircle2 className="h-4 w-4 text-[#65C7A5]" />}
                      <span className="text-sm font-bold text-[#283044]">{mission.titleAr}</span>
                    </div>
                    <span className="text-xs font-extrabold text-[#FFB84D] tabular-nums">
                      +{mission.xpBonus} XP
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full bg-[#65C7A5] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-[#283044]/60 tabular-nums">
                      {mission.progress}/{mission.target}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Achievements */}
        <section className="rounded-3xl border border-[#283044]/10 bg-white p-6 lg:col-span-4">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[#FFB84D]" />
            <h2 className="text-lg font-extrabold text-[#283044]">الإنجازات والأوسمة</h2>
          </div>
          <div className="mt-4 space-y-3">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = progress.unlockedAchievementIds.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`flex items-center gap-3 rounded-2xl border p-3 ${
                    unlocked
                      ? 'border-[#65C7A5]/40 bg-[#EEF9F4]'
                      : 'border-[#283044]/8 bg-[#FFF9F0]/60 opacity-65'
                  }`}
                >
                  <span className="text-2xl" aria-hidden="true">{ach.badgeEmoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-de text-sm font-bold text-[#283044]">{ach.titleDe}</span>
                      <span className="text-[11px] font-bold text-[#283044]/70">
                        {unlocked ? 'مفتوح' : 'مقفل'}
                      </span>
                    </div>
                    <p className="text-xs text-[#283044]/75">{ach.titleAr}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Friendly Leaderboard */}
        <section className="rounded-3xl border border-[#283044]/10 bg-white p-6 lg:col-span-3">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#FF6B6B]" />
            <h2 className="text-lg font-extrabold text-[#283044]">سباق الأسبوع</h2>
          </div>
          <p className="mt-1 text-xs text-[#283044]/60">مقارنة تحفيزية مع المتعلمين العرب</p>
          <div className="mt-4 space-y-2.5">
            {[
              ...LEADERBOARD_PREVIEW,
              { name: `${progress.userName} (أنت)`, xp: progress.xp, level: levelInfo.cefr, isMe: true },
            ]
              .sort((a, b) => b.xp - a.xp)
              .map((entry, idx) => (
                <div
                  key={entry.name}
                  className={`flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm ${
                    'isMe' in entry && entry.isMe
                      ? 'bg-[#FFB84D]/25 font-extrabold text-[#283044] border border-[#FFB84D]'
                      : 'bg-[#FFF9F0] font-semibold text-[#283044]'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="font-de text-xs font-extrabold tabular-nums text-[#283044]/60">
                      #{idx + 1}
                    </span>
                    <span className="truncate">{entry.name}</span>
                  </div>
                  <span className="font-de text-xs font-extrabold tabular-nums shrink-0">
                    {entry.xp} XP
                  </span>
                </div>
              ))}
          </div>
        </section>
      </div>
    </div>
  );
}
