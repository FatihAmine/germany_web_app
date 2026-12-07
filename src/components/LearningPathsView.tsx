import {
  CheckCircle2,
  Heart,
  Play,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import {
  GRAMMAR_GUIDES,
  LEARNING_PATHS,
  LESSONS,
  LISTENING_TRACKS,
  READING_STORIES,
  SPEAKING_SCENARIOS,
} from '../data/curriculum';
import { VOCABULARY_CATEGORIES, VOCABULARY_LIST } from '../data/vocabulary';
import { LearningPathId, Lesson, UserProgress } from '../types/learning';
import { playFeedbackTone, speakGerman } from '../utils/audio';
import { MascotBubble } from './MascotBubble';

interface LearningPathsViewProps {
  activePath: LearningPathId;
  onSelectPath: (pathId: LearningPathId) => void;
  progress: UserProgress;
  onStartLesson: (lesson: Lesson) => void;
  onToggleFavorite: (wordId: string) => void;
}

export function LearningPathsView({
  activePath,
  onSelectPath,
  progress,
  onStartLesson,
  onToggleFavorite,
}: LearningPathsViewProps) {
  const currentPathMeta = LEARNING_PATHS.find((p) => p.id === activePath) ?? LEARNING_PATHS[0];
  const pathLessons = LESSONS.filter((l) => l.pathId === activePath);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Path Switcher Tabs */}
      <div>
        <h1 className="text-2xl font-extrabold text-[#283044] sm:text-3xl">
          المسارات الخمسة لتعلم الألمانية
        </h1>
        <div
          role="tablist"
          aria-label="المسارات التعليمية"
          className="mt-4 flex flex-wrap gap-2 rounded-2xl bg-white p-2 border border-[#283044]/10"
        >
          {LEARNING_PATHS.map((p) => {
            const isSelected = p.id === activePath;
            return (
              <button
                key={p.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => onSelectPath(p.id)}
                className={`inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#283044] text-white'
                    : 'text-[#283044]/75 hover:bg-[#FFF9F0]'
                }`}
              >
                <img
                  src={p.iconImage}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 rounded-lg object-cover border border-black/10 shrink-0"
                />
                <span>{p.titleAr}</span>
                <span className="font-de text-xs opacity-75">{p.titleDe}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Path Header Banner */}
      <div
        className="flex flex-col gap-5 rounded-3xl border border-[#283044]/10 p-6"
        style={{ backgroundColor: currentPathMeta.bgSoft }}
      >
        <div className="flex items-center gap-4">
          <img
            src={currentPathMeta.iconImage}
            alt={currentPathMeta.titleAr}
            referrerPolicy="no-referrer"
            className="h-16 w-16 rounded-2xl object-cover border border-[#283044]/10 shrink-0"
          />
          <div className="min-w-0">
            <p className="font-de text-xs font-extrabold" style={{ color: currentPathMeta.color }}>
              {currentPathMeta.titleDe}
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-[#283044]">
              مسار {currentPathMeta.titleAr} — {currentPathMeta.subtitleAr}
            </h2>
            <p className="mt-1 text-sm text-[#283044]/75">{currentPathMeta.goalAr}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {pathLessons.map((lesson) => (
            <button
              key={lesson.id}
              type="button"
              onClick={() => onStartLesson(lesson)}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#FFB84D] px-4 py-2.5 text-xs font-extrabold text-[#283044] shadow-sm hover:bg-[#f5aa38] cursor-pointer whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5 fill-[#283044]" />
              <span>{lesson.titleAr}</span>
              <span className="font-de opacity-75">({lesson.level})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Path Specific Interactive Workspace */}
      {activePath === 'speaking' && <SpeakingWorkspace />}
      {activePath === 'reading' && <ReadingWorkspace />}
      {activePath === 'grammar' && <GrammarWorkspace />}
      {activePath === 'vocabulary' && (
        <VocabularyWorkspace
          favoriteIds={progress.favoriteWordIds}
          onToggleFavorite={onToggleFavorite}
        />
      )}
      {activePath === 'listening' && <ListeningWorkspace />}
    </div>
  );
}

/* ==================== A. SPEAKING WORKSPACE ==================== */
function SpeakingWorkspace() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [turnIdx, setTurnIdx] = useState(0);
  const [selectedChoiceIdx, setSelectedChoiceIdx] = useState<number | null>(null);

  const scenario = SPEAKING_SCENARIOS[scenarioIdx];
  const turn = scenario.turns[turnIdx] ?? scenario.turns[0];
  const chosen = selectedChoiceIdx !== null ? turn.choices[selectedChoiceIdx] : null;

  const handleSelectScenario = (idx: number) => {
    setScenarioIdx(idx);
    setTurnIdx(0);
    setSelectedChoiceIdx(null);
  };

  const handleNextTurn = () => {
    if (turnIdx + 1 < scenario.turns.length) {
      setTurnIdx((t) => t + 1);
      setSelectedChoiceIdx(null);
    } else {
      setTurnIdx(0);
      setSelectedChoiceIdx(null);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-4">
        <h3 className="text-sm font-extrabold text-[#283044]/70">اختر موقف محادثة</h3>
        {SPEAKING_SCENARIOS.map((sc, idx) => (
          <button
            key={sc.id}
            type="button"
            onClick={() => handleSelectScenario(idx)}
            className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-right transition-colors cursor-pointer ${
              idx === scenarioIdx
                ? 'border-[#FF6B6B] bg-white shadow-sm'
                : 'border-[#283044]/10 bg-white/70 hover:bg-white'
            }`}
          >
            <span className="text-2xl" aria-hidden="true">{sc.partnerEmoji}</span>
            <div>
              <p className="text-sm font-extrabold text-[#283044]">{sc.titleAr}</p>
              <p className="font-de text-xs font-semibold text-[#283044]/60">{sc.titleDe}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="rounded-3xl border border-[#283044]/10 bg-white p-6 lg:col-span-8 space-y-6">
        <div className="flex items-center justify-between border-b border-[#283044]/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl" aria-hidden="true">{scenario.partnerEmoji}</span>
            <div>
              <p className="font-de text-base font-extrabold text-[#283044]">{scenario.partnerName}</p>
              <p className="text-xs text-[#283044]/65">{scenario.partnerRoleAr}</p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#283044]/60 tabular-nums">
            جولة {turnIdx + 1} من {scenario.turns.length}
          </span>
        </div>

        {/* Partner Dialogue Bubble */}
        <div className="rounded-2xl bg-[#FFF9F0] p-5 border border-[#283044]/10">
          <p className="font-de text-lg font-extrabold text-[#283044]">{turn.partnerDe}</p>
          <p className="mt-1 text-sm text-[#283044]/75">{turn.partnerAr}</p>
          <button
            type="button"
            onClick={() => speakGerman(turn.partnerDe)}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#283044] border border-[#283044]/10 hover:bg-[#FFB84D]/20 cursor-pointer"
          >
            <Volume2 className="h-4 w-4 text-[#FF6B6B]" />
            <span>استمع للشخصية</span>
          </button>
        </div>

        {/* User Reply Choices */}
        <div className="space-y-3">
          <p className="text-xs font-extrabold text-[#283044]/70">اختر ردك بالألمانية وجرّب نطقه:</p>
          {turn.choices.map((ch, idx) => {
            const active = selectedChoiceIdx === idx;
            return (
              <button
                key={ch.german}
                type="button"
                onClick={() => {
                  setSelectedChoiceIdx(idx);
                  speakGerman(ch.german);
                  playFeedbackTone(ch.isBest ? 'success' : 'error');
                }}
                className={`flex w-full flex-col items-start rounded-2xl border p-4 text-right transition-all cursor-pointer ${
                  active
                    ? ch.isBest
                      ? 'border-[#65C7A5] bg-[#EEF9F4]'
                      : 'border-[#FF6B6B] bg-[#FFF0F0]'
                    : 'border-[#283044]/12 bg-white hover:border-[#FFB84D]'
                }`}
              >
                <span className="font-de text-base font-extrabold text-[#283044]">{ch.german}</span>
                <span className="mt-1 text-xs text-[#283044]/70">{ch.arabic}</span>
              </button>
            );
          })}
        </div>

        {chosen && (
          <div className="space-y-4">
            <MascotBubble
              mood={chosen.isBest ? 'celebrate' : 'funny'}
              messageAr={chosen.feedbackAr}
              germanSample={chosen.german}
            />
            <button
              type="button"
              onClick={handleNextTurn}
              className="rounded-2xl bg-[#283044] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#1e2433] cursor-pointer"
            >
              {turnIdx + 1 < scenario.turns.length ? 'الجملة التالية في الحوار' : 'إعادة الحوار من البداية'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== B. READING WORKSPACE ==================== */
function ReadingWorkspace() {
  const [storyIdx, setStoryIdx] = useState(0);
  const [selectedToken, setSelectedToken] = useState<{
    de: string;
    ar?: string;
    pronunciation?: string;
  } | null>(null);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);
  const [imgErr, setImgErr] = useState(false);

  const story = READING_STORIES[storyIdx];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {READING_STORIES.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              setStoryIdx(idx);
              setSelectedToken(null);
              setQuizAnswer(null);
            }}
            className={`rounded-xl px-4 py-2 text-sm font-extrabold cursor-pointer ${
              idx === storyIdx
                ? 'bg-[#65C7A5] text-[#283044]'
                : 'bg-white text-[#283044]/75 border border-[#283044]/10'
            }`}
          >
            {s.titleAr} ({s.level})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-[#283044]/10 bg-white p-6 lg:col-span-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-extrabold text-[#283044]">{story.titleAr}</h3>
              <p className="font-de text-sm font-bold text-[#65C7A5]">{story.titleDe}</p>
            </div>
            <button
              type="button"
              onClick={() => speakGerman(story.tokens.map((t) => t.de).join(' '), 0.85)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#FFF9F0] px-4 py-2 text-xs font-bold text-[#283044] border border-[#283044]/10 hover:bg-[#FFB84D]/25 cursor-pointer"
            >
              <Volume2 className="h-4 w-4 text-[#FF6B6B]" />
              <span>استمع للقصة كاملة</span>
            </button>
          </div>

          {story.imageUrl && !imgErr && (
            <div className="overflow-hidden rounded-2xl border border-[#283044]/10">
              <img
                src={story.imageUrl}
                alt={story.titleAr}
                referrerPolicy="no-referrer"
                onError={() => setImgErr(true)}
                className="h-56 w-full object-cover"
              />
            </div>
          )}

          <p className="text-xs font-bold text-[#283044]/60">
            اضغط على أي كلمة ألمانية لرؤية ترجمتها ونطقها فوراً:
          </p>

          <div dir="ltr" className="flex flex-wrap gap-2 rounded-2xl bg-[#FFF9F0] p-5 leading-loose">
            {story.tokens.map((token, i) => {
              const isSelected = selectedToken?.de === token.de;
              return (
                <button
                  key={`${token.de}-${i}`}
                  type="button"
                  onClick={() => {
                    setSelectedToken(token);
                    speakGerman(token.de);
                  }}
                  className={`font-de rounded-lg px-2 py-1 text-lg font-bold transition-colors cursor-pointer ${
                    isSelected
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
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#65C7A5]/40 bg-[#EEF9F4] p-4">
              <div>
                <p className="font-de text-lg font-extrabold text-[#283044]">{selectedToken.de}</p>
                <p className="text-sm font-bold text-[#283044]">
                  المعنى: {selectedToken.ar ?? 'كلمة ربط / اسم علم'}
                </p>
                {selectedToken.pronunciation && (
                  <p className="text-xs text-[#283044]/70">النطق: {selectedToken.pronunciation}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => speakGerman(selectedToken.de)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#283044] cursor-pointer"
              >
                <Volume2 className="h-4 w-4 text-[#FF6B6B]" />
                <span>نطق</span>
              </button>
            </div>
          )}
        </div>

        {/* Reading Comprehension Quiz */}
        <div className="rounded-3xl border border-[#283044]/10 bg-white p-6 lg:col-span-4 space-y-4">
          <h3 className="text-lg font-extrabold text-[#283044]">اختبر فهمك للقصة</h3>
          <p className="text-sm font-bold text-[#283044]">{story.questionAr}</p>
          <div className="space-y-2.5">
            {story.options.map((opt) => {
              const chosen = quizAnswer === opt;
              const isCorrect = opt === story.correctAnswer;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setQuizAnswer(opt);
                    playFeedbackTone(isCorrect ? 'success' : 'error');
                  }}
                  className={`w-full rounded-2xl border px-4 py-3 text-right text-sm font-bold transition-colors cursor-pointer ${
                    chosen
                      ? isCorrect
                        ? 'border-[#65C7A5] bg-[#EEF9F4] text-[#283044]'
                        : 'border-[#FF6B6B] bg-[#FFF0F0] text-[#283044]'
                      : 'border-[#283044]/12 bg-[#FFF9F0] hover:border-[#FFB84D]'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {quizAnswer && (
            <MascotBubble
              mood={quizAnswer === story.correctAnswer ? 'celebrate' : 'funny'}
              messageAr={
                quizAnswer === story.correctAnswer
                  ? 'BRAVO! فهمت القصة مثل قارئ محترف في برلين!'
                  : 'قريب! اضغط على الكلمات الملونة في القصة واكتشف الجواب الصحيح.'
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== C. GRAMMAR WORKSPACE ==================== */
function GrammarWorkspace() {
  const [guideIdx, setGuideIdx] = useState(0);
  const [quizChoice, setQuizChoice] = useState<string | null>(null);
  const guide = GRAMMAR_GUIDES[guideIdx];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {GRAMMAR_GUIDES.map((g, idx) => (
          <button
            key={g.id}
            type="button"
            onClick={() => {
              setGuideIdx(idx);
              setQuizChoice(null);
            }}
            className={`rounded-xl px-4 py-2.5 text-sm font-extrabold cursor-pointer ${
              idx === guideIdx
                ? 'bg-[#A78BFA] text-white'
                : 'bg-white text-[#283044]/75 border border-[#283044]/10'
            }`}
          >
            {g.titleAr}
          </button>
        ))}
      </div>

      <div className="rounded-3xl border border-[#283044]/10 bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-xl font-extrabold text-[#283044]">{guide.titleAr}</h3>
            <p className="font-de text-sm font-bold text-[#A78BFA]">{guide.titleDe}</p>
          </div>
          <code className="font-de rounded-xl bg-[#FFF9F0] px-4 py-2 text-sm font-extrabold text-[#283044] border border-[#283044]/10">
            {guide.formulaDe}
          </code>
        </div>

        <p className="text-sm leading-relaxed text-[#283044]/85">{guide.summaryAr}</p>

        {/* Visual Diagram Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {guide.cards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-[#283044]/10 bg-[#FFF9F0] p-5"
            >
              <span className="text-xs font-extrabold" style={{ color: card.color }}>
                {card.label}
              </span>
              <p className="font-de mt-2 text-lg font-extrabold text-[#283044]">{card.exampleDe}</p>
              <p className="mt-1 text-sm text-[#283044]/75">{card.meaningAr}</p>
              <button
                type="button"
                onClick={() => speakGerman(card.exampleDe)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#283044]/70 hover:text-[#283044] cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#FF6B6B]" />
                <span>اسمع المثال</span>
              </button>
            </div>
          ))}
        </div>

        <MascotBubble mood="funny" messageAr={guide.humorDarijaAr} />

        {/* Quick Grammar Practice */}
        <div className="rounded-2xl bg-[#FFF9F0] p-5 border border-[#283044]/10 space-y-3">
          <p className="text-sm font-extrabold text-[#283044]">{guide.quizPromptAr}</p>
          <div className="flex flex-wrap gap-3">
            {guide.quizOptions.map((opt) => {
              const selected = quizChoice === opt;
              const isOk = opt === guide.quizCorrect;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setQuizChoice(opt);
                    playFeedbackTone(isOk ? 'success' : 'error');
                  }}
                  className={`font-de rounded-xl border px-5 py-2.5 text-sm font-extrabold cursor-pointer ${
                    selected
                      ? isOk
                        ? 'border-[#65C7A5] bg-[#EEF9F4] text-[#283044]'
                        : 'border-[#FF6B6B] bg-[#FFF0F0] text-[#283044]'
                      : 'border-[#283044]/15 bg-white text-[#283044] hover:border-[#A78BFA]'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {quizChoice && (
            <p className="text-xs font-bold text-[#283044]">
              {quizChoice === guide.quizCorrect
                ? 'أحسنت! قاعدة مضبوطة مئة بالمئة.'
                : 'جرب مرة أخرى! انظر إلى الجدول الملون في الأعلى.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== D. VOCABULARY WORKSPACE ==================== */
function VocabularyWorkspace({
  favoriteIds,
  onToggleFavorite,
}: {
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
}) {
  const [category, setCategory] = useState('food');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Memory / Picture Match Mini-Game
  const matchItems = VOCABULARY_LIST.slice(0, 4);
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);

  const filtered =
    category === 'all'
      ? VOCABULARY_LIST
      : VOCABULARY_LIST.filter((w) => w.category === category);
  const currentWord = filtered[cardIndex % filtered.length] ?? VOCABULARY_LIST[0];
  const isFav = favoriteIds.includes(currentWord.id);

  const handleMatchPick = (arabicWordId: string) => {
    if (!selectedWordId) return;
    if (selectedWordId === arabicWordId) {
      playFeedbackTone('success');
      setMatchedIds((prev) => (prev.includes(arabicWordId) ? prev : [...prev, arabicWordId]));
      setSelectedWordId(null);
    } else {
      playFeedbackTone('error');
      setSelectedWordId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {VOCABULARY_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setCategory(cat.id);
              setCardIndex(0);
              setFlipped(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold cursor-pointer ${
              category === cat.id
                ? 'bg-[#FFB84D] text-[#283044]'
                : 'bg-white text-[#283044]/75 border border-[#283044]/10'
            }`}
          >
            <span aria-hidden="true">{cat.emoji}</span>
            <span>{cat.labelAr}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Flashcard Trainer */}
        <div className="rounded-3xl border border-[#283044]/10 bg-white p-6 lg:col-span-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-[#283044]">بطاقات الحفظ التفاعلية</h3>
            <span className="text-xs font-bold text-[#283044]/60 tabular-nums">
              {(cardIndex % filtered.length) + 1} / {filtered.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="flex min-h-[220px] w-full flex-col items-center justify-center rounded-3xl border-2 border-[#FFB84D]/50 bg-[#FFF9F0] p-6 text-center transition-transform active:scale-[0.99] cursor-pointer"
          >
            <span className="text-5xl" aria-hidden="true">{currentWord.emoji}</span>
            {!flipped ? (
              <>
                <p className="font-de mt-3 text-3xl font-extrabold text-[#283044]">
                  {currentWord.german}
                </p>
                <p className="mt-1 text-xs font-bold text-[#283044]/60">
                  اضغط لقلب البطاقة ورؤية الترجمة والمثال
                </p>
              </>
            ) : (
              <>
                <p className="mt-3 text-2xl font-extrabold text-[#65C7A5]">{currentWord.arabic}</p>
                <p className="mt-1 text-xs font-bold text-[#283044]/70">
                  النطق: {currentWord.pronunciation}
                </p>
                <p className="font-de mt-3 text-sm font-bold text-[#283044]">{currentWord.exampleDe}</p>
                <p className="text-xs text-[#283044]/70">{currentWord.exampleAr}</p>
              </>
            )}
          </button>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakGerman(currentWord.german)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF9F0] px-4 py-2.5 text-xs font-extrabold text-[#283044] border border-[#283044]/10 cursor-pointer"
              >
                <Volume2 className="h-4 w-4 text-[#FF6B6B]" />
                <span>نطق الكلمة</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleFavorite(currentWord.id)}
                aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold border cursor-pointer ${
                  isFav
                    ? 'border-[#FF6B6B] bg-[#FFF0F0] text-[#FF6B6B]'
                    : 'border-[#283044]/10 bg-white text-[#283044]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isFav ? 'fill-[#FF6B6B]' : ''}`} />
                <span>{isFav ? 'في المفضلة' : 'حفظ'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setCardIndex((i) => i + 1);
                setFlipped(false);
              }}
              className="rounded-xl bg-[#283044] px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
            >
              الكلمة التالية
            </button>
          </div>
        </div>

        {/* Picture-to-Word Memory Match Game */}
        <div className="rounded-3xl border border-[#283044]/10 bg-white p-6 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-[#283044]">لعبة مطابقة الصور والكلمات</h3>
              <p className="text-xs text-[#283044]/65">اختر كلمة ألمانية ثم طابقها مع الرمز والمعنى العربي</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMatchedIds([]);
                setSelectedWordId(null);
              }}
              aria-label="إعادة اللعبة"
              className="rounded-xl border border-[#283044]/10 p-2 text-[#283044] hover:bg-[#FFF9F0] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2.5">
              {matchItems.map((item) => {
                const done = matchedIds.includes(item.id);
                const selected = selectedWordId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={done}
                    onClick={() => {
                      setSelectedWordId(item.id);
                      speakGerman(item.german);
                    }}
                    className={`font-de flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm font-extrabold cursor-pointer ${
                      done
                        ? 'border-[#65C7A5] bg-[#EEF9F4] text-[#283044]/60'
                        : selected
                          ? 'border-[#FFB84D] bg-[#FFF6E5] text-[#283044]'
                          : 'border-[#283044]/10 bg-[#FFF9F0] text-[#283044]'
                    }`}
                  >
                    <span>{item.german}</span>
                    {done && <CheckCircle2 className="h-4 w-4 text-[#65C7A5]" />}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5">
              {[...matchItems].reverse().map((item) => {
                const done = matchedIds.includes(item.id);
                return (
                  <button
                    key={`ar-${item.id}`}
                    type="button"
                    disabled={done}
                    onClick={() => handleMatchPick(item.id)}
                    className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm font-extrabold cursor-pointer ${
                      done
                        ? 'border-[#65C7A5] bg-[#EEF9F4] text-[#283044]/60'
                        : 'border-[#283044]/10 bg-white text-[#283044] hover:border-[#FFB84D]'
                    }`}
                  >
                    <span>{item.arabic}</span>
                    <span className="text-xl" aria-hidden="true">{item.emoji}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {matchedIds.length === matchItems.length && (
            <MascotBubble
              mood="celebrate"
              messageAr="ممتاز! طابقت جميع الكلمات بنجاح دون أي خطأ."
            />
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== E. LISTENING WORKSPACE ==================== */
function ListeningWorkspace() {
  const [trackIdx, setTrackIdx] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [quizPick, setQuizPick] = useState<string | null>(null);
  const [fillPick, setFillPick] = useState<string | null>(null);

  const track = LISTENING_TRACKS[trackIdx];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {LISTENING_TRACKS.map((t, idx) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTrackIdx(idx);
              setShowTranscript(false);
              setQuizPick(null);
              setFillPick(null);
            }}
            className={`rounded-xl px-4 py-2 text-sm font-extrabold cursor-pointer ${
              idx === trackIdx
                ? 'bg-[#3B82F6] text-white'
                : 'bg-white text-[#283044]/75 border border-[#283044]/10'
            }`}
          >
            {t.titleAr} ({t.level})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-[#283044]/10 bg-white p-6 lg:col-span-6 space-y-5">
          <div>
            <h3 className="text-xl font-extrabold text-[#283044]">{track.titleAr}</h3>
            <p className="font-de text-sm font-bold text-[#3B82F6]">{track.titleDe}</p>
            <p className="mt-1 text-xs text-[#283044]/65">{track.speakerLabelAr}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => speakGerman(track.audioTextDe, 0.98)}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#3B82F6] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#2563EB] cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              <span>تشغيل بالسرعة العادية</span>
            </button>

            <button
              type="button"
              onClick={() => speakGerman(track.audioTextDe, 0.68)}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#283044]/15 bg-[#FFF9F0] px-5 py-3 text-sm font-extrabold text-[#283044] hover:bg-[#FFB84D]/25 cursor-pointer"
            >
              <Volume2 className="h-4 w-4 text-[#FF6B6B]" />
              <span>تشغيل بطيء (0.7x)</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowTranscript((s) => !s)}
            className="text-xs font-extrabold text-[#283044] underline cursor-pointer"
          >
            {showTranscript ? 'إخفاء النص المكتوب' : 'إظهار النص المكتوب للمساعدة'}
          </button>

          {showTranscript && (
            <div className="space-y-3 rounded-2xl bg-[#FFF9F0] p-4 border border-[#283044]/10">
              {track.transcriptLines.map((line, i) => (
                <div key={i}>
                  <p className="font-de text-sm font-extrabold text-[#283044]">
                    {line.speaker}: {line.de}
                  </p>
                  <p className="text-xs text-[#283044]/75">{line.ar}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-[#283044]/10 bg-white p-6 lg:col-span-6 space-y-6">
          <div>
            <h4 className="text-sm font-extrabold text-[#283044]">1. استمع واختر الجواب الصحيح</h4>
            <p className="mt-1 text-sm text-[#283044]/80">{track.questionAr}</p>
            <div className="mt-3 space-y-2">
              {track.options.map((opt) => {
                const chosen = quizPick === opt;
                const ok = opt === track.correctAnswer;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setQuizPick(opt);
                      playFeedbackTone(ok ? 'success' : 'error');
                    }}
                    className={`w-full rounded-2xl border px-4 py-2.5 text-right text-sm font-bold cursor-pointer ${
                      chosen
                        ? ok
                          ? 'border-[#65C7A5] bg-[#EEF9F4]'
                          : 'border-[#FF6B6B] bg-[#FFF0F0]'
                        : 'border-[#283044]/12 bg-[#FFF9F0]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[#283044]/10 pt-5">
            <h4 className="text-sm font-extrabold text-[#283044]">2. أكمل الفراغ بما سمعته</h4>
            <p className="mt-1 text-sm text-[#283044]/80">{track.fillSentenceAr}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {track.fillOptions.map((opt) => {
                const chosen = fillPick === opt;
                const ok = opt === track.fillBlankDe;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setFillPick(opt);
                      playFeedbackTone(ok ? 'success' : 'error');
                    }}
                    className={`font-de rounded-xl border px-4 py-2 text-sm font-extrabold cursor-pointer ${
                      chosen
                        ? ok
                          ? 'border-[#65C7A5] bg-[#EEF9F4]'
                          : 'border-[#FF6B6B] bg-[#FFF0F0]'
                        : 'border-[#283044]/12 bg-[#FFF9F0]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
