import {
  CheckCircle2,
  Heart,
  Mic,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Lesson } from '../types/learning';
import { playFeedbackTone, speakGerman } from '../utils/audio';
import { evaluateExerciseAnswer, getMascotReaction } from '../utils/learningEngine';
import { MascotBubble } from './MascotBubble';

interface LessonPlayerProps {
  lesson: Lesson;
  initialHearts: number;
  onComplete: (lesson: Lesson) => void;
  onClose: () => void;
}

export function LessonPlayer({
  lesson,
  initialHearts,
  onComplete,
  onClose,
}: LessonPlayerProps) {
  // Stages: 'intro' -> 'concepts' -> 'exercises' -> 'summary'
  const totalSteps = 1 + lesson.concepts.length + lesson.exercises.length + 1;
  const [stepIndex, setStepIndex] = useState(0);
  const [hearts, setHearts] = useState(initialHearts);

  // Exercise local state
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [orderedWords, setOrderedWords] = useState<string[]>([]);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchLeftPick, setMatchLeftPick] = useState<string | null>(null);
  const [checkedStatus, setCheckedStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [reactionIndex, setReactionIndex] = useState(0);
  const [speechText, setSpeechText] = useState('');

  const progressPct = Math.round(((stepIndex + 1) / totalSteps) * 100);
  const conceptEndIndex = 1 + lesson.concepts.length;
  const exerciseEndIndex = conceptEndIndex + lesson.exercises.length;

  const currentConcept =
    stepIndex >= 1 && stepIndex < conceptEndIndex ? lesson.concepts[stepIndex - 1] : null;
  const currentExercise =
    stepIndex >= conceptEndIndex && stepIndex < exerciseEndIndex
      ? lesson.exercises[stepIndex - conceptEndIndex]
      : null;
  const isSummary = stepIndex >= exerciseEndIndex;

  const resetExerciseState = () => {
    setSelectedAnswer('');
    setOrderedWords([]);
    setMatchedIds([]);
    setMatchLeftPick(null);
    setCheckedStatus('idle');
    setSpeechText('');
  };

  const handleNext = () => {
    resetExerciseState();
    if (stepIndex + 1 >= exerciseEndIndex) {
      playFeedbackTone('levelup');
    }
    setStepIndex((s) => Math.min(totalSteps - 1, s + 1));
  };

  const handleCheckExercise = () => {
    if (!currentExercise) return;
    let candidate = selectedAnswer;
    if (currentExercise.type === 'order') {
      candidate = orderedWords.join(' ');
    } else if (currentExercise.type === 'match') {
      const totalPairs = currentExercise.matchPairs?.length ?? 0;
      candidate = matchedIds.length === totalPairs ? 'MATCHED_ALL' : '';
    } else if (currentExercise.type === 'speak') {
      candidate = speechText || 'SPOKEN_OK';
    }

    const ok = evaluateExerciseAnswer(currentExercise, candidate);
    setReactionIndex((i) => i + 1);
    if (ok) {
      setCheckedStatus('correct');
      playFeedbackTone('success');
    } else {
      setCheckedStatus('wrong');
      setHearts((h) => Math.max(1, h - 1));
      playFeedbackTone('error');
    }
  };

  const handleVoicePractice = (targetSentence: string) => {
    speakGerman(targetSentence);
    setSpeechText(targetSentence);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lesson.titleAr}
      className="fixed inset-0 z-50 flex flex-col bg-[#FFF9F0] overflow-y-auto"
    >
      {/* Top Lesson Bar */}
      <div className="border-b border-[#283044]/10 bg-white px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الدرس"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#283044]/12 text-[#283044] hover:bg-[#FFF9F0] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex-1">
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#FFF9F0] border border-[#283044]/10">
              <div
                className="h-full rounded-full bg-[#65C7A5] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#FF6B6B] tabular-nums">
            <Heart className="h-5 w-5 fill-[#FF6B6B]" />
            <span>{hearts}</span>
          </div>
        </div>
      </div>

      {/* Main Stage */}
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-8 sm:px-6">
        {/* 1. INTRO */}
        {stepIndex === 0 && (
          <div className="rounded-3xl border border-[#283044]/10 bg-white p-8 space-y-6">
            <div className="flex items-center justify-between">
              <span className="font-de text-xs font-extrabold text-[#65C7A5]">
                {lesson.titleDe} · {lesson.level}
              </span>
              <span className="text-xs font-bold text-[#283044]/60 tabular-nums">
                {lesson.durationMin} دقائق · +{lesson.xpReward} XP
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-[#283044] sm:text-3xl">
              {lesson.titleAr}
            </h2>
            <p className="text-base leading-relaxed text-[#283044]/80">{lesson.introAr}</p>
            <MascotBubble mood="encourage" messageAr={lesson.mascotTipAr} />
            <button
              type="button"
              onClick={handleNext}
              className="w-full rounded-2xl bg-[#FFB84D] py-4 text-base font-extrabold text-[#283044] hover:bg-[#f5aa38] cursor-pointer"
            >
              ابدأ الدرس الآن
            </button>
          </div>
        )}

        {/* 2. CONCEPT CARDS */}
        {currentConcept && (
          <div className="rounded-3xl border border-[#283044]/10 bg-white p-8 space-y-6">
            <p className="text-xs font-extrabold text-[#A78BFA]">
              مفهوم جديد ({stepIndex} من {lesson.concepts.length})
            </p>
            <div className="rounded-2xl bg-[#FFF9F0] p-6 border border-[#283044]/10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-de text-2xl font-extrabold text-[#283044]">
                  {currentConcept.german}
                </p>
                <button
                  type="button"
                  onClick={() => speakGerman(currentConcept.german)}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-[#283044] border border-[#283044]/10 hover:bg-[#FFB84D]/25 cursor-pointer"
                >
                  <Volume2 className="h-4 w-4 text-[#FF6B6B]" />
                  <span>استمع</span>
                </button>
              </div>
              <p className="mt-2 text-lg font-extrabold text-[#65C7A5]">{currentConcept.arabic}</p>
              <p className="mt-1 text-xs font-semibold text-[#283044]/65">
                النطق التقريبي: {currentConcept.pronunciation}
              </p>
            </div>

            <p className="text-sm leading-relaxed text-[#283044]/85">
              {currentConcept.explanationAr}
            </p>

            {currentConcept.humorDarija && (
              <MascotBubble mood="funny" messageAr={currentConcept.humorDarija} />
            )}

            <button
              type="button"
              onClick={handleNext}
              className="w-full rounded-2xl bg-[#283044] py-4 text-base font-extrabold text-white hover:bg-[#1d2332] cursor-pointer"
            >
              فهمت! التالي
            </button>
          </div>
        )}

        {/* 3. INTERACTIVE EXERCISES */}
        {currentExercise && (
          <div className="rounded-3xl border border-[#283044]/10 bg-white p-8 space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#FF6B6B]">
                تمرين تفاعلي ({stepIndex - conceptEndIndex + 1} من {lesson.exercises.length})
              </span>
              {currentExercise.audioTextDe && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => speakGerman(currentExercise.audioTextDe!, 0.95)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF9F0] px-3 py-1.5 text-xs font-bold text-[#283044] border border-[#283044]/10 cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4 text-[#FF6B6B]" />
                    <span>استمع</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakGerman(currentExercise.audioTextDe!, 0.65)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF9F0] px-3 py-1.5 text-xs font-bold text-[#283044] border border-[#283044]/10 cursor-pointer"
                  >
                    <span>بطيء</span>
                  </button>
                </div>
              )}
            </div>

            <h3 className="text-xl font-extrabold text-[#283044]">{currentExercise.promptAr}</h3>

            {/* MCQ / FILL / LISTEN */}
            {(currentExercise.type === 'mcq' ||
              currentExercise.type === 'fill' ||
              currentExercise.type === 'listen') &&
              currentExercise.options && (
                <div className="space-y-3">
                  {currentExercise.options.map((opt) => {
                    const isPicked = selectedAnswer === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={checkedStatus === 'correct'}
                        onClick={() => setSelectedAnswer(opt)}
                        className={`w-full rounded-2xl border p-4 text-right text-base font-bold transition-colors cursor-pointer ${
                          isPicked
                            ? 'border-[#FFB84D] bg-[#FFF6E5] text-[#283044]'
                            : 'border-[#283044]/12 bg-[#FFF9F0] text-[#283044] hover:border-[#FFB84D]'
                        }`}
                      >
                        <span className={/^[A-Za-zÄÖÜäöüß]/.test(opt) ? 'font-de' : ''}>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}

            {/* ORDER WORDS */}
            {currentExercise.type === 'order' && currentExercise.wordBank && (
              <div className="space-y-4">
                <div
                  dir="ltr"
                  className="flex min-h-[64px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-[#283044]/20 bg-[#FFF9F0] p-4"
                >
                  {orderedWords.length === 0 ? (
                    <span className="text-xs font-bold text-[#283044]/40">
                      اضغط على الكلمات في الأسفل لترتيب الجملة هنا
                    </span>
                  ) : (
                    orderedWords.map((w, i) => (
                      <button
                        key={`${w}-${i}`}
                        type="button"
                        onClick={() =>
                          setOrderedWords((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        className="font-de rounded-xl bg-[#FFB84D] px-3.5 py-2 text-sm font-extrabold text-[#283044] cursor-pointer"
                      >
                        {w}
                      </button>
                    ))
                  )}
                </div>

                <div dir="ltr" className="flex flex-wrap gap-2">
                  {currentExercise.wordBank.map((word, idx) => {
                    const usedCount = orderedWords.filter((w) => w === word).length;
                    const totalCount = currentExercise.wordBank!.filter((w) => w === word).length;
                    const disabled = usedCount >= totalCount;
                    return (
                      <button
                        key={`${word}-${idx}`}
                        type="button"
                        disabled={disabled}
                        onClick={() => setOrderedWords((prev) => [...prev, word])}
                        className={`font-de rounded-xl border px-4 py-2.5 text-sm font-extrabold cursor-pointer ${
                          disabled
                            ? 'border-[#283044]/10 bg-[#283044]/5 text-[#283044]/30'
                            : 'border-[#283044]/15 bg-white text-[#283044] hover:border-[#FFB84D]'
                        }`}
                      >
                        {word}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setOrderedWords([])}
                    aria-label="مسح الترتيب"
                    className="rounded-xl border border-[#283044]/15 px-3 py-2 text-[#283044] cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* MATCH PAIRS */}
            {currentExercise.type === 'match' && currentExercise.matchPairs && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  {currentExercise.matchPairs.map((pair) => {
                    const done = matchedIds.includes(pair.id);
                    const picked = matchLeftPick === pair.id;
                    return (
                      <button
                        key={pair.id}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          setMatchLeftPick(pair.id);
                          speakGerman(pair.german);
                        }}
                        className={`font-de flex w-full items-center justify-between rounded-2xl border p-3.5 text-sm font-extrabold cursor-pointer ${
                          done
                            ? 'border-[#65C7A5] bg-[#EEF9F4] text-[#283044]/60'
                            : picked
                              ? 'border-[#FFB84D] bg-[#FFF6E5]'
                              : 'border-[#283044]/12 bg-[#FFF9F0]'
                        }`}
                      >
                        <span>{pair.german}</span>
                        {done && <CheckCircle2 className="h-4 w-4 text-[#65C7A5]" />}
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-2.5">
                  {[...currentExercise.matchPairs].reverse().map((pair) => {
                    const done = matchedIds.includes(pair.id);
                    return (
                      <button
                        key={`ar-${pair.id}`}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          if (!matchLeftPick) return;
                          if (matchLeftPick === pair.id) {
                            playFeedbackTone('success');
                            setMatchedIds((p) => [...p, pair.id]);
                            setMatchLeftPick(null);
                          } else {
                            playFeedbackTone('error');
                            setMatchLeftPick(null);
                          }
                        }}
                        className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-sm font-extrabold cursor-pointer ${
                          done
                            ? 'border-[#65C7A5] bg-[#EEF9F4] text-[#283044]/60'
                            : 'border-[#283044]/12 bg-white hover:border-[#FFB84D]'
                        }`}
                      >
                        <span>{pair.arabic}</span>
                        <span aria-hidden="true">{pair.emoji}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SPEAK & REPEAT */}
            {currentExercise.type === 'speak' && (
              <div className="rounded-2xl bg-[#FFF9F0] p-6 text-center border border-[#283044]/10 space-y-4">
                <p className="font-de text-2xl font-extrabold text-[#283044]">
                  {currentExercise.promptDe}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => speakGerman(currentExercise.promptDe ?? currentExercise.correctAnswer)}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#283044] border border-[#283044]/12 cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4 text-[#FF6B6B]" />
                    <span>اسمع النطق أولاً</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVoicePractice(currentExercise.correctAnswer)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B6B] px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                  >
                    <Mic className="h-4 w-4" />
                    <span>{speechText ? 'تم التسجيل والمطابقة ✅' : 'انطق الجملة الآن'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Reaction Banner */}
            {checkedStatus !== 'idle' && (
              <div className="space-y-3">
                <MascotBubble
                  mood={checkedStatus === 'correct' ? 'celebrate' : 'funny'}
                  messageAr={getMascotReaction(checkedStatus === 'correct', reactionIndex).messageAr}
                />
                <p className="rounded-xl bg-[#FFF9F0] px-4 py-3 text-xs font-bold text-[#283044]/80">
                  {currentExercise.explanationAr}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              {checkedStatus !== 'correct' ? (
                <button
                  type="button"
                  onClick={handleCheckExercise}
                  className="w-full rounded-2xl bg-[#FFB84D] py-4 text-base font-extrabold text-[#283044] hover:bg-[#f5aa38] cursor-pointer"
                >
                  تحقق من الإجابة
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-full rounded-2xl bg-[#65C7A5] py-4 text-base font-extrabold text-[#283044] hover:bg-[#53b794] cursor-pointer"
                >
                  متابعة
                </button>
              )}
            </div>
          </div>
        )}

        {/* 4. CELEBRATION SUMMARY */}
        {isSummary && (
          <div className="rounded-3xl border border-[#283044]/10 bg-white p-8 text-center space-y-6">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#FFF6E5] text-4xl">
              🎉
            </div>
            <h2 className="text-3xl font-extrabold text-[#283044]">
              BRAVO! أكملت الدرس بنجاح
            </h2>
            <p className="text-base text-[#283044]/75">
              بدأت تتحدث وتفهم الألمانية بثقة أكبر!
            </p>
            <div className="inline-flex items-center gap-2 rounded-2xl bg-[#FFF6E5] px-6 py-3 text-lg font-extrabold text-[#283044] tabular-nums">
              <Sparkles className="h-5 w-5 text-[#FFB84D]" />
              <span>+{lesson.xpReward} XP</span>
            </div>

            <button
              type="button"
              onClick={() => onComplete(lesson)}
              className="w-full rounded-2xl bg-[#FFB84D] py-4 text-base font-extrabold text-[#283044] hover:bg-[#f5aa38] cursor-pointer"
            >
              جمع النقاط والعودة للرحلة
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
