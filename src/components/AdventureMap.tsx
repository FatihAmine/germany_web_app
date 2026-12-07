import {
  BookOpen,
  CheckCircle2,
  Dumbbell,
  GraduationCap,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import { LESSONS, MAP_NODES } from '../data/curriculum';
import { Lesson, MapNode, MapStageStoryToken, UserProgress } from '../types/learning';
import { playFeedbackTone, speakGerman } from '../utils/audio';
import {
  evaluateExerciseAnswer,
  getMascotReaction,
  isMapNodeCompleted,
  isMapNodeUnlocked,
} from '../utils/learningEngine';
import { MascotBubble } from './MascotBubble';

interface AdventureMapProps {
  progress: UserProgress;
  onStartLesson: (lesson: Lesson) => void;
  onCompleteMapActivity?: (activityId: string, xpBonus: number) => void;
}

type StationTab = 'story' | 'exercises' | 'lessons';

export function AdventureMap({
  progress,
  onStartLesson,
  onCompleteMapActivity,
}: AdventureMapProps) {
  const [selectedNode, setSelectedNode] = useState<MapNode>(MAP_NODES[0]);
  const [stationTab, setStationTab] = useState<StationTab>('story');
  const [mapImgError, setMapImgError] = useState(false);

  // Story interactive state
  const [selectedToken, setSelectedToken] = useState<MapStageStoryToken | null>(null);
  const [storyAnswer, setStoryAnswer] = useState<string | null>(null);

  // Stage exercises interactive state
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [orderedWords, setOrderedWords] = useState<string[]>([]);
  const [exerciseChecked, setExerciseChecked] = useState<'correct' | 'wrong' | null>(null);
  const [stageExercisesDone, setStageExercisesDone] = useState(false);

  const selectedUnlocked = isMapNodeUnlocked(
    selectedNode,
    MAP_NODES,
    progress.completedLessonIds
  );
  const selectedLessons = LESSONS.filter((l) => selectedNode.lessonIds.includes(l.id));
  const completedActivities = progress.completedMapActivities ?? [];
  const storyActivityId = `stage-story-${selectedNode.id}`;
  const exercisesActivityId = `stage-exercises-${selectedNode.id}`;
  const isStoryClaimed = completedActivities.includes(storyActivityId);
  const isExercisesClaimed = completedActivities.includes(exercisesActivityId);

  const stageExercises = selectedNode.stageExercises ?? [];
  const currentExercise = stageExercises[exerciseIdx] ?? stageExercises[0];

  const handleSelectNode = (node: MapNode) => {
    setSelectedNode(node);
    setSelectedToken(null);
    setStoryAnswer(null);
    setExerciseIdx(0);
    setSelectedOption(null);
    setOrderedWords([]);
    setExerciseChecked(null);
    setStageExercisesDone(false);
  };

  const handleStoryOptionPick = (opt: string) => {
    if (!selectedNode.story || !selectedUnlocked) return;
    setStoryAnswer(opt);
    const ok = opt === selectedNode.story.correctAnswer;
    playFeedbackTone(ok ? 'success' : 'error');
    if (ok) {
      onCompleteMapActivity?.(storyActivityId, 20);
    }
  };

  const handleCheckStageExercise = (overrideAnswer?: string) => {
    if (!currentExercise || !selectedUnlocked) return;
    const answerToEvaluate =
      overrideAnswer ??
      (currentExercise.type === 'order' ? orderedWords.join(' ') : selectedOption ?? '');

    if (!answerToEvaluate.trim()) return;

    const ok = evaluateExerciseAnswer(currentExercise, answerToEvaluate);
    setExerciseChecked(ok ? 'correct' : 'wrong');
    playFeedbackTone(ok ? 'success' : 'error');

    if (ok && exerciseIdx + 1 >= stageExercises.length) {
      onCompleteMapActivity?.(exercisesActivityId, 30);
    }
  };

  const handleNextStageExercise = () => {
    if (exerciseIdx + 1 < stageExercises.length) {
      setExerciseIdx((idx) => idx + 1);
      setSelectedOption(null);
      setOrderedWords([]);
      setExerciseChecked(null);
    } else {
      setStageExercisesDone(true);
    }
  };

  const handleRestartStageExercises = () => {
    setExerciseIdx(0);
    setSelectedOption(null);
    setOrderedWords([]);
    setExerciseChecked(null);
    setStageExercisesDone(false);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-[#65C7A5]">رحلة من القرية إلى العاصمة · قصص وتمارين ودروس</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#283044] sm:text-3xl">
            خريطة مغامرة DeutschLand
          </h1>
          <p className="mt-1 text-sm text-[#283044]/75">
            تضم كل مرحلة على الخريطة قصة تفاعلية وتمارين مباشرة ودروساً متدرجة من A0 إلى B2.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-bold text-[#283044]/75">
          <span>✅ مكتمل</span>
          <span>🧭 متاح الآن</span>
          <span>🔒 مقفل</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive Map Canvas */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-3xl border border-[#283044]/12 bg-white shadow-sm">
            {!mapImgError ? (
              <img
                src="/src/assets/images/map_adventure_world_1796657302939.jpg"
                alt="خريطة عالم DeutschLand من القرية إلى برلين"
                referrerPolicy="no-referrer"
                onError={() => setMapImgError(true)}
                className="hidden md:block aspect-video w-full object-cover opacity-90"
              />
            ) : (
              <div className="hidden md:block aspect-video w-full bg-[#FFF6E5]" />
            )}

            {/* Desktop Interactive Pins Overlay */}
            <div className="hidden md:block">
              {MAP_NODES.map((node) => {
                const unlocked = isMapNodeUnlocked(node, MAP_NODES, progress.completedLessonIds);
                const completed = isMapNodeCompleted(node, progress.completedLessonIds);
                const isSelected = selectedNode.id === node.id;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => handleSelectNode(node)}
                    style={{
                      left: `${node.xPercent}%`,
                      top: `${node.yPercent}%`,
                    }}
                    aria-label={`${node.titleAr} - ${completed ? 'مكتمل' : unlocked ? 'متاح' : 'مقفل'}`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-extrabold shadow-md transition-transform cursor-pointer ${
                      isSelected ? 'scale-110 ring-4 ring-[#FFB84D]/50 z-20' : 'hover:scale-105 z-10'
                    } ${
                      completed
                        ? 'border-[#65C7A5] bg-[#EEF9F4] text-[#283044]'
                        : unlocked
                          ? 'border-[#FFB84D] bg-white text-[#283044]'
                          : 'border-[#283044]/20 bg-[#FFF9F0]/90 text-[#283044]/60'
                    }`}
                  >
                    <span className="text-base" aria-hidden="true">{node.emoji}</span>
                    <span className="whitespace-nowrap">{node.titleAr}</span>
                    {completed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#65C7A5]" />
                    ) : !unlocked ? (
                      <Lock className="h-3.5 w-3.5 text-[#283044]/50" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Mobile Vertical Adventure Trail */}
            <div className="space-y-3 p-4 md:hidden">
              {MAP_NODES.map((node) => {
                const unlocked = isMapNodeUnlocked(node, MAP_NODES, progress.completedLessonIds);
                const completed = isMapNodeCompleted(node, progress.completedLessonIds);
                const isSelected = selectedNode.id === node.id;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => handleSelectNode(node)}
                    className={`flex w-full items-center justify-between rounded-2xl border p-4 text-right transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#FFB84D] bg-[#FFF6E5]'
                        : 'border-[#283044]/10 bg-[#FFF9F0]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl" aria-hidden="true">{node.emoji}</span>
                      <div>
                        <p className="text-sm font-extrabold text-[#283044]">{node.titleAr}</p>
                        <p className="font-de text-xs font-semibold text-[#283044]/60">
                          {node.titleDe} · {node.level}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold">
                      {completed ? 'مكتمل ✅' : unlocked ? 'متاح 🧭' : 'مقفل 🔒'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Stage Switcher Strip (Desktop convenience) */}
          <div className="mt-4 hidden md:flex flex-wrap gap-2">
            {MAP_NODES.map((node) => {
              const unlocked = isMapNodeUnlocked(node, MAP_NODES, progress.completedLessonIds);
              const isSelected = selectedNode.id === node.id;
              return (
                <button
                  key={`strip-${node.id}`}
                  type="button"
                  onClick={() => handleSelectNode(node)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#283044] bg-[#283044] text-white'
                      : unlocked
                        ? 'border-[#283044]/10 bg-white text-[#283044] hover:border-[#FFB84D]'
                        : 'border-[#283044]/10 bg-white/60 text-[#283044]/55'
                  }`}
                >
                  <span aria-hidden="true">{node.emoji}</span>
                  <span>{node.order}. {node.titleAr}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Location Station Panel (Story + Exercises + Lessons) */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#283044]/10 bg-white p-6 lg:col-span-5">
          <div className="space-y-5">
            {/* Station Header */}
            <div>
              <div className="flex items-center justify-between">
                <span className="text-3xl" aria-hidden="true">{selectedNode.emoji}</span>
                <span className="font-de text-xs font-extrabold text-[#283044]/60">
                  المحطة {selectedNode.order} · {selectedNode.level}
                </span>
              </div>
              <h2 className="mt-2 text-xl font-extrabold text-[#283044]">{selectedNode.titleAr}</h2>
              <p className="font-de text-sm font-bold text-[#65C7A5]">{selectedNode.titleDe}</p>
              <p className="mt-1 text-sm text-[#283044]/75">{selectedNode.subtitleAr}</p>
            </div>

            {/* Map Surprise Box */}
            <div className="rounded-2xl bg-[#FFF9F0] p-3.5 border border-[#FFB84D]/35">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#283044]">
                <Sparkles className="h-4 w-4 text-[#FFB84D]" />
                <span>مفاجأة المحطة</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#283044]/80">
                {selectedNode.surpriseAr}
              </p>
            </div>

            {/* Station Mode Tabs: Story / Exercises / Lessons */}
            <div
              role="tablist"
              aria-label="محتوى المرحلة"
              className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#FFF9F0] p-1.5 border border-[#283044]/10"
            >
              <button
                type="button"
                role="tab"
                aria-selected={stationTab === 'story'}
                onClick={() => setStationTab('story')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                  stationTab === 'story'
                    ? 'bg-[#65C7A5] text-[#283044] shadow-sm'
                    : 'text-[#283044]/70 hover:bg-white'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span>قصة المرحلة</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={stationTab === 'exercises'}
                onClick={() => setStationTab('exercises')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                  stationTab === 'exercises'
                    ? 'bg-[#A78BFA] text-white shadow-sm'
                    : 'text-[#283044]/70 hover:bg-white'
                }`}
              >
                <Dumbbell className="h-3.5 w-3.5 shrink-0" />
                <span>تمارين ({stageExercises.length})</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={stationTab === 'lessons'}
                onClick={() => setStationTab('lessons')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                  stationTab === 'lessons'
                    ? 'bg-[#FFB84D] text-[#283044] shadow-sm'
                    : 'text-[#283044]/70 hover:bg-white'
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                <span>الدروس ({selectedLessons.length})</span>
              </button>
            </div>

            {/* TAB 1: STAGE STORY */}
            {stationTab === 'story' && selectedNode.story && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-[#283044]">
                      {selectedNode.story.titleAr}
                    </h3>
                    <p className="font-de text-xs font-bold text-[#65C7A5]">
                      {selectedNode.story.titleDe}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        speakGerman(selectedNode.story!.tokens.map((t) => t.de).join(' '), 0.95)
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-[#EEF9F4] px-3 py-1.5 text-xs font-extrabold text-[#283044] hover:bg-[#65C7A5]/30 cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-[#FF6B6B]" />
                      <span>استمع</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        speakGerman(selectedNode.story!.tokens.map((t) => t.de).join(' '), 0.68)
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-[#283044]/10 bg-[#FFF9F0] px-2.5 py-1.5 text-xs font-bold text-[#283044] hover:bg-[#FFB84D]/25 cursor-pointer"
                    >
                      <span>بطيء</span>
                    </button>
                  </div>
                </div>

                <p className="text-xs text-[#283044]/70">{selectedNode.story.introAr}</p>

                <div
                  dir="ltr"
                  className="flex flex-wrap gap-1.5 rounded-2xl bg-[#FFF9F0] p-4 border border-[#283044]/10 leading-relaxed"
                >
                  {selectedNode.story.tokens.map((token, idx) => {
                    const active = selectedToken?.de === token.de;
                    return (
                      <button
                        key={`${token.de}-${idx}`}
                        type="button"
                        onClick={() => {
                          setSelectedToken(token);
                          speakGerman(token.de);
                        }}
                        className={`font-de rounded-lg px-2 py-1 text-sm font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#FFB84D] text-[#283044]'
                            : 'bg-white text-[#283044] hover:bg-[#65C7A5]/25'
                        }`}
                      >
                        {token.de}
                      </button>
                    );
                  })}
                </div>

                {selectedToken && (
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#65C7A5]/40 bg-[#EEF9F4] p-3.5">
                    <div>
                      <p className="font-de text-base font-extrabold text-[#283044]">
                        {selectedToken.de}
                      </p>
                      <p className="text-xs font-bold text-[#283044]">
                        المعنى: {selectedToken.ar ?? 'اسم علم / أداة ربط'}
                      </p>
                      {selectedToken.pronunciation && (
                        <p className="text-[11px] text-[#283044]/70">
                          النطق: {selectedToken.pronunciation}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakGerman(selectedToken.de)}
                      aria-label="نطق الكلمة"
                      className="rounded-xl bg-white p-2 text-[#FF6B6B] hover:bg-[#FFF9F0] cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {/* Comprehension Question */}
                <div className="rounded-2xl border border-[#283044]/10 bg-[#FFF9F0] p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-extrabold text-[#283044]">
                      سؤال القصة (+20 XP):
                    </p>
                    {isStoryClaimed && (
                      <span className="text-[11px] font-extrabold text-[#65C7A5]">تم الحل ✅</span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-[#283044]">{selectedNode.story.questionAr}</p>
                  <div className="space-y-2">
                    {selectedNode.story.options.map((opt) => {
                      const chosen = storyAnswer === opt;
                      const ok = opt === selectedNode.story!.correctAnswer;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={!selectedUnlocked}
                          onClick={() => handleStoryOptionPick(opt)}
                          className={`w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-extrabold transition-colors ${
                            !selectedUnlocked
                              ? 'border-[#283044]/10 bg-white/50 text-[#283044]/40 cursor-not-allowed'
                              : chosen
                                ? ok
                                  ? 'border-[#65C7A5] bg-[#EEF9F4] text-[#283044] cursor-pointer'
                                  : 'border-[#FF6B6B] bg-[#FFF0F0] text-[#283044] cursor-pointer'
                                : 'border-[#283044]/12 bg-white text-[#283044] hover:border-[#FFB84D] cursor-pointer'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {storyAnswer && (
                    <MascotBubble
                      mood={storyAnswer === selectedNode.story.correctAnswer ? 'celebrate' : 'funny'}
                      messageAr={
                        storyAnswer === selectedNode.story.correctAnswer
                          ? selectedNode.story.explanationAr
                          : 'محاولة قريبة! اضغط على الكلمات الألمانية في القصة لمعرفة معناها ثم جرب مجدداً.'
                      }
                    />
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: STAGE EXERCISES */}
            {stationTab === 'exercises' && (
              <div className="space-y-4">
                {stageExercisesDone ? (
                  <div className="rounded-2xl border border-[#65C7A5] bg-[#EEF9F4] p-5 text-center space-y-4">
                    <p className="text-3xl" aria-hidden="true">🏆</p>
                    <h3 className="text-lg font-extrabold text-[#283044]">
                      أحسنت! أنهيت تمارين {selectedNode.titleAr}
                    </h3>
                    <p className="text-xs font-bold text-[#283044]/75">
                      حصلت على +30 XP مكافأة إتمام تمارين المرحلة!
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={handleRestartStageExercises}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-[#283044] border border-[#283044]/10 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>إعادة التمارين</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStationTab('lessons')}
                        className="rounded-xl bg-[#FFB84D] px-4 py-2 text-xs font-extrabold text-[#283044] cursor-pointer"
                      >
                        ابدأ دروس المرحلة
                      </button>
                    </div>
                  </div>
                ) : currentExercise ? (
                  <div className="rounded-2xl border border-[#283044]/10 bg-[#FFF9F0] p-4 space-y-4">
                    <div className="flex items-center justify-between text-xs font-extrabold text-[#283044]/65">
                      <span>
                        تمرين {exerciseIdx + 1} من {stageExercises.length}
                      </span>
                      {isExercisesClaimed && (
                        <span className="text-[#65C7A5]">تم إنجازه مسبقاً ✅</span>
                      )}
                    </div>

                    <p className="text-sm font-extrabold text-[#283044]">{currentExercise.promptAr}</p>

                    {currentExercise.audioTextDe && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => speakGerman(currentExercise.audioTextDe!, 0.95)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-[#283044] border border-[#283044]/10 hover:bg-[#FFB84D]/20 cursor-pointer"
                        >
                          <Volume2 className="h-4 w-4 text-[#FF6B6B]" />
                          <span>استمع للألمانية</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => speakGerman(currentExercise.audioTextDe!, 0.68)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#283044] border border-[#283044]/10 hover:bg-[#FFB84D]/20 cursor-pointer"
                        >
                          <span>بطيء</span>
                        </button>
                      </div>
                    )}

                    {/* MCQ / FILL / LISTEN */}
                    {(currentExercise.type === 'mcq' ||
                      currentExercise.type === 'fill' ||
                      currentExercise.type === 'listen') &&
                      currentExercise.options && (
                        <div className="space-y-2">
                          {currentExercise.options.map((opt) => {
                            const picked = selectedOption === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={!selectedUnlocked || exerciseChecked === 'correct'}
                                onClick={() => setSelectedOption(opt)}
                                className={`w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-extrabold transition-colors ${
                                  !selectedUnlocked
                                    ? 'border-[#283044]/10 bg-white/50 text-[#283044]/40 cursor-not-allowed'
                                    : picked
                                      ? 'border-[#A78BFA] bg-[#F5F2FF] text-[#283044] cursor-pointer'
                                      : 'border-[#283044]/12 bg-white text-[#283044] hover:border-[#FFB84D] cursor-pointer'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      )}

                    {/* ORDER EXERCISE */}
                    {currentExercise.type === 'order' && currentExercise.wordBank && (
                      <div className="space-y-3">
                        <div
                          dir="ltr"
                          className="min-h-[46px] flex flex-wrap gap-1.5 rounded-xl border border-dashed border-[#283044]/25 bg-white p-2.5"
                        >
                          {orderedWords.length === 0 ? (
                            <span className="text-xs text-[#283044]/45">اضغط على الكلمات لترتيب الجملة...</span>
                          ) : (
                            orderedWords.map((w, i) => (
                              <button
                                key={`${w}-${i}`}
                                type="button"
                                onClick={() =>
                                  setOrderedWords((prev) => prev.filter((_, idx) => idx !== i))
                                }
                                className="font-de rounded-lg bg-[#FFB84D] px-2.5 py-1 text-xs font-extrabold text-[#283044] cursor-pointer"
                              >
                                {w}
                              </button>
                            ))
                          )}
                        </div>
                        <div dir="ltr" className="flex flex-wrap gap-1.5">
                          {currentExercise.wordBank.map((word) => {
                            const used = orderedWords.includes(word);
                            return (
                              <button
                                key={word}
                                type="button"
                                disabled={!selectedUnlocked || used || exerciseChecked === 'correct'}
                                onClick={() => setOrderedWords((prev) => [...prev, word])}
                                className={`font-de rounded-lg border px-2.5 py-1.5 text-xs font-extrabold ${
                                  used || !selectedUnlocked
                                    ? 'border-[#283044]/10 bg-white/40 text-[#283044]/35 cursor-not-allowed'
                                    : 'border-[#283044]/15 bg-white text-[#283044] hover:border-[#A78BFA] cursor-pointer'
                                }`}
                              >
                                {word}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* SPEAK EXERCISE */}
                    {currentExercise.type === 'speak' && (
                      <div className="space-y-3">
                        {currentExercise.promptDe && (
                          <p
                            dir="ltr"
                            className="font-de rounded-xl bg-white p-3 text-center text-base font-extrabold text-[#283044] border border-[#283044]/10"
                          >
                            {currentExercise.promptDe}
                          </p>
                        )}
                        <button
                          type="button"
                          disabled={!selectedUnlocked || exerciseChecked === 'correct'}
                          onClick={() => handleCheckStageExercise('SPOKEN_OK')}
                          className={`w-full rounded-xl py-2.5 text-xs font-extrabold ${
                            selectedUnlocked
                              ? 'bg-[#65C7A5] text-[#283044] hover:bg-[#52b895] cursor-pointer'
                              : 'bg-[#283044]/10 text-[#283044]/40 cursor-not-allowed'
                          }`}
                        >
                          نطقتُ الجملة بصوتي — تحقق ✅
                        </button>
                      </div>
                    )}

                    {/* Check / Next Buttons */}
                    {currentExercise.type !== 'speak' && exerciseChecked !== 'correct' && (
                      <button
                        type="button"
                        disabled={
                          !selectedUnlocked ||
                          (currentExercise.type === 'order'
                            ? orderedWords.length === 0
                            : !selectedOption)
                        }
                        onClick={() => handleCheckStageExercise()}
                        className="w-full rounded-xl bg-[#283044] py-2.5 text-xs font-extrabold text-white disabled:opacity-40 cursor-pointer"
                      >
                        تحقق من الإجابة
                      </button>
                    )}

                    {exerciseChecked && (
                      <div className="space-y-3">
                        <MascotBubble
                          mood={exerciseChecked === 'correct' ? 'celebrate' : 'funny'}
                          messageAr={
                            exerciseChecked === 'correct'
                              ? `${getMascotReaction(true, exerciseIdx).messageAr} ${currentExercise.explanationAr}`
                              : getMascotReaction(false, exerciseIdx).messageAr
                          }
                        />
                        {exerciseChecked === 'correct' && (
                          <button
                            type="button"
                            onClick={handleNextStageExercise}
                            className="w-full rounded-xl bg-[#FFB84D] py-2.5 text-xs font-extrabold text-[#283044] hover:bg-[#f5aa38] cursor-pointer"
                          >
                            {exerciseIdx + 1 < stageExercises.length
                              ? 'التمرين التالي ←'
                              : 'إنهاء تمارين المرحلة 🎉'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            )}

            {/* TAB 3: STAGE LESSONS */}
            {stationTab === 'lessons' && (
              <div className="space-y-3">
                <h3 className="text-xs font-extrabold text-[#283044]/60">
                  دروس هذه المحطة ({selectedLessons.length} دروس)
                </h3>
                {selectedLessons.map((lesson) => {
                  const done = progress.completedLessonIds.includes(lesson.id);
                  return (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#283044]/10 bg-[#FFF9F0] p-3.5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-[#283044]">{lesson.titleAr}</p>
                        <p className="mt-0.5 text-xs text-[#283044]/65 tabular-nums">
                          <span className="font-de font-bold">{lesson.level}</span> · {lesson.durationMin} د · +{lesson.xpReward} XP {done ? '· مكتمل ✅' : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={!selectedUnlocked}
                        onClick={() => onStartLesson(lesson)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold whitespace-nowrap shrink-0 ${
                          selectedUnlocked
                            ? 'bg-[#FFB84D] text-[#283044] hover:bg-[#f5aa38] cursor-pointer'
                            : 'bg-[#283044]/10 text-[#283044]/40 cursor-not-allowed'
                        }`}
                      >
                        {selectedUnlocked ? (
                          <>
                            <Play className="h-3.5 w-3.5 fill-[#283044]" />
                            <span>{done ? 'مراجعة' : 'ابدأ'}</span>
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5" />
                            <span>مقفل</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {!selectedUnlocked && (
            <p className="mt-4 text-xs font-bold text-[#FF6B6B]">
              أكمل درساً واحداً على الأقل في المحطة السابقة لفتح هذه المدينة!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
