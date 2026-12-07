import {
  AlertTriangle,
  BookMarked,
  CheckCircle2,
  Globe,
  GraduationCap,
  Heart,
  Plus,
  Search,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import {
  COMMON_ARABIC_MISTAKES,
  CULTURE_CARDS,
  LEVEL_TEST_QUESTIONS,
  PRONUNCIATION_GUIDE,
} from '../data/curriculum';
import { VOCABULARY_CATEGORIES, VOCABULARY_LIST } from '../data/vocabulary';
import { CefrLevel, NotebookEntry, ToolTab, UserProgress } from '../types/learning';
import { playFeedbackTone, speakGerman } from '../utils/audio';
import { filterVocabulary } from '../utils/learningEngine';

interface ToolsViewProps {
  progress: UserProgress;
  onToggleFavorite: (wordId: string) => void;
  onAddNotebookEntry: (entry: Omit<NotebookEntry, 'id' | 'createdAt'>) => void;
  onDeleteNotebookEntry: (id: string) => void;
  onUpdateEstimatedLevel: (level: CefrLevel) => void;
}

const TOOL_TABS: { id: ToolTab; label: string; icon: typeof Search }[] = [
  { id: 'dictionary', label: 'القاموس الألماني', icon: Search },
  { id: 'notebook', label: 'دفتري والمفضلة', icon: BookMarked },
  { id: 'mistakes', label: 'أخطاء شائعة للعرب', icon: AlertTriangle },
  { id: 'pronunciation', label: 'دليل النطق', icon: Volume2 },
  { id: 'culture', label: 'الثقافة الألمانية', icon: Globe },
  { id: 'level-test', label: 'اختبار المستوى', icon: GraduationCap },
];

export function ToolsView({
  progress,
  onToggleFavorite,
  onAddNotebookEntry,
  onDeleteNotebookEntry,
  onUpdateEstimatedLevel,
}: ToolsViewProps) {
  const [activeTab, setActiveTab] = useState<ToolTab>('dictionary');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  // Notebook form
  const [noteDe, setNoteDe] = useState('');
  const [noteAr, setNoteAr] = useState('');
  const [noteHint, setNoteHint] = useState('');
  const [formError, setFormError] = useState('');

  // Level test state
  const [testAnswers, setTestAnswers] = useState<Record<string, string>>({});
  const [testSubmitted, setTestSubmitted] = useState(false);

  const dictionaryResults = filterVocabulary(VOCABULARY_LIST, query, category);
  const favoriteItems = VOCABULARY_LIST.filter((w) => progress.favoriteWordIds.includes(w.id));

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteDe.trim() || !noteAr.trim()) {
      setFormError('يرجى كتابة الكلمة الألمانية ومعناها بالعربية.');
      return;
    }
    setFormError('');
    onAddNotebookEntry({
      german: noteDe.trim(),
      arabic: noteAr.trim(),
      noteAr: noteHint.trim() || 'ملاحظة شخصية',
    });
    setNoteDe('');
    setNoteAr('');
    setNoteHint('');
    playFeedbackTone('success');
  };

  const handleSubmitLevelTest = () => {
    let score = 0;
    for (const q of LEVEL_TEST_QUESTIONS) {
      if (testAnswers[q.id] === q.correct) score++;
    }
    const level: CefrLevel =
      score >= 6 ? 'B2' : score >= 5 ? 'B1' : score >= 4 ? 'A2' : score >= 2 ? 'A1' : 'A0';
    onUpdateEstimatedLevel(level);
    setTestSubmitted(true);
    playFeedbackTone('levelup');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#283044] sm:text-3xl">
          القاموس والأدوات المساعدة
        </h1>
        <p className="mt-1 text-sm text-[#283044]/75">
          ابحث في الكلمات، احفظ مفرداتك الخاصة، واكتشف أسرار النطق والثقافة الألمانية.
        </p>
      </div>

      {/* Tool Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#283044]/10 bg-white p-2">
        {TOOL_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#283044] text-white'
                  : 'text-[#283044]/75 hover:bg-[#FFF9F0]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. DICTIONARY */}
      {activeTab === 'dictionary' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 rounded-3xl border border-[#283044]/10 bg-white p-6 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <label htmlFor="dict-search" className="sr-only">
                ابحث في القاموس
              </label>
              <Search className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#283044]/40" />
              <input
                id="dict-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث بكلمة ألمانية أو عربية أو إنجليزية..."
                className="w-full rounded-2xl border border-[#283044]/15 bg-[#FFF9F0] py-3 pr-11 pl-4 text-sm font-semibold text-[#283044] focus:border-[#FFB84D] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {VOCABULARY_CATEGORIES.slice(0, 6).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`rounded-xl px-3 py-2 text-xs font-extrabold cursor-pointer ${
                    category === cat.id
                      ? 'bg-[#FFB84D] text-[#283044]'
                      : 'bg-[#FFF9F0] text-[#283044]/75'
                  }`}
                >
                  {cat.labelAr}
                </button>
              ))}
            </div>
          </div>

          {dictionaryResults.length === 0 ? (
            <div className="rounded-3xl border border-[#283044]/10 bg-white p-10 text-center">
              <p className="text-base font-extrabold text-[#283044]">لم يتم العثور على نتائج مطابقة</p>
              <p className="mt-1 text-xs text-[#283044]/65">جرّب البحث بكلمة أخرى أو إعادة اختيار الفئة.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {dictionaryResults.map((item) => {
                const isFav = progress.favoriteWordIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-3xl border border-[#283044]/10 bg-white p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl" aria-hidden="true">{item.emoji}</span>
                          <div>
                            <p className="font-de text-lg font-extrabold text-[#283044]">
                              {item.german}
                            </p>
                            <p className="text-sm font-bold text-[#65C7A5]">{item.arabic}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(item.id)}
                          aria-label={`حفظ ${item.german} في المفضلة`}
                          className="rounded-xl p-2 hover:bg-[#FFF9F0] cursor-pointer"
                        >
                          <Heart
                            className={`h-4 w-4 ${
                              isFav ? 'fill-[#FF6B6B] text-[#FF6B6B]' : 'text-[#283044]/40'
                            }`}
                          />
                        </button>
                      </div>
                      <p className="mt-2 text-xs text-[#283044]/65">النطق: {item.pronunciation}</p>
                      <p className="font-de mt-3 text-xs font-bold text-[#283044]">{item.exampleDe}</p>
                      <p className="text-xs text-[#283044]/75">{item.exampleAr}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => speakGerman(item.german)}
                      className="mt-4 inline-flex items-center gap-1.5 self-start rounded-xl bg-[#FFF9F0] px-3 py-1.5 text-xs font-bold text-[#283044] border border-[#283044]/10 hover:bg-[#FFB84D]/25 cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-[#FF6B6B]" />
                      <span>استمع للنطق</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 2. NOTEBOOK & FAVORITES */}
      {activeTab === 'notebook' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#283044]/10 bg-white p-6 lg:col-span-5 space-y-4">
            <h2 className="text-lg font-extrabold text-[#283044]">أضف كلمة جديدة لدفترك</h2>
            <form onSubmit={handleSaveNote} className="space-y-3">
              <div>
                <label htmlFor="note-de" className="block text-xs font-bold text-[#283044]/75">
                  الكلمة أو الجملة الألمانية
                </label>
                <input
                  id="note-de"
                  type="text"
                  dir="ltr"
                  value={noteDe}
                  onChange={(e) => setNoteDe(e.target.value)}
                  placeholder="مثال: die Gemütlichkeit"
                  className="font-de mt-1 w-full rounded-xl border border-[#283044]/15 bg-[#FFF9F0] px-3.5 py-2.5 text-sm font-bold text-[#283044]"
                />
              </div>
              <div>
                <label htmlFor="note-ar" className="block text-xs font-bold text-[#283044]/75">
                  المعنى بالعربية
                </label>
                <input
                  id="note-ar"
                  type="text"
                  value={noteAr}
                  onChange={(e) => setNoteAr(e.target.value)}
                  placeholder="مثال: الدفء والراحة النفسية"
                  className="mt-1 w-full rounded-xl border border-[#283044]/15 bg-[#FFF9F0] px-3.5 py-2.5 text-sm font-semibold text-[#283044]"
                />
              </div>
              <div>
                <label htmlFor="note-hint" className="block text-xs font-bold text-[#283044]/75">
                  ملاحظة أو مثال للتذكر (اختياري)
                </label>
                <input
                  id="note-hint"
                  type="text"
                  value={noteHint}
                  onChange={(e) => setNoteHint(e.target.value)}
                  placeholder="مثال: سمعتها في فيلم ألماني"
                  className="mt-1 w-full rounded-xl border border-[#283044]/15 bg-[#FFF9F0] px-3.5 py-2.5 text-sm text-[#283044]"
                />
              </div>
              {formError && <p className="text-xs font-bold text-[#FF6B6B]">{formError}</p>}
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FFB84D] py-3 text-sm font-extrabold text-[#283044] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>حفظ في الدفتر الشخصي</span>
              </button>
            </form>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-3xl border border-[#283044]/10 bg-white p-6">
              <h2 className="text-lg font-extrabold text-[#283044]">دفتر الملاحظات ({progress.notebook.length})</h2>
              <div className="mt-4 space-y-3">
                {progress.notebook.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start justify-between gap-3 rounded-2xl bg-[#FFF9F0] p-4 border border-[#283044]/8"
                  >
                    <div>
                      <p className="font-de text-base font-extrabold text-[#283044]">{entry.german}</p>
                      <p className="text-sm font-bold text-[#65C7A5]">{entry.arabic}</p>
                      <p className="mt-1 text-xs text-[#283044]/70">{entry.noteAr}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => speakGerman(entry.german)}
                        aria-label={`نطق ${entry.german}`}
                        className="rounded-lg p-2 text-[#283044] hover:bg-white cursor-pointer"
                      >
                        <Volume2 className="h-4 w-4 text-[#FF6B6B]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteNotebookEntry(entry.id)}
                        aria-label={`حذف ${entry.german}`}
                        className="rounded-lg p-2 text-[#283044]/50 hover:text-[#FF6B6B] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-[#283044]/10 bg-white p-6">
              <h2 className="text-lg font-extrabold text-[#283044]">الكلمات المفضلة ({favoriteItems.length})</h2>
              {favoriteItems.length === 0 ? (
                <p className="mt-2 text-xs text-[#283044]/65">اضغط على أيقونة القلب في القاموس لإضافة كلماتك المفضلة هنا.</p>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {favoriteItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-2xl bg-[#FFF9F0] p-3 border border-[#283044]/8"
                    >
                      <div>
                        <p className="font-de text-sm font-extrabold text-[#283044]">{item.german}</p>
                        <p className="text-xs text-[#283044]/75">{item.arabic}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakGerman(item.german)}
                        aria-label={`نطق ${item.german}`}
                        className="rounded-lg p-2 hover:bg-white cursor-pointer"
                      >
                        <Volume2 className="h-4 w-4 text-[#FF6B6B]" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. COMMON MISTAKES */}
      {activeTab === 'mistakes' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {COMMON_ARABIC_MISTAKES.map((m) => (
            <div
              key={m.id}
              className="rounded-3xl border border-[#283044]/10 bg-white p-6 space-y-4"
            >
              <h2 className="text-base font-extrabold text-[#283044]">{m.mistakeTitleAr}</h2>
              <div className="rounded-2xl bg-[#FFF0F0] p-3 text-sm">
                <span className="text-xs font-extrabold text-[#FF6B6B]">الخطأ الشائع:</span>
                <p className="font-de mt-1 font-bold text-[#283044]">{m.wrongDe}</p>
              </div>
              <div className="rounded-2xl bg-[#EEF9F4] p-3 text-sm">
                <span className="text-xs font-extrabold text-[#65C7A5]">الصحيح بالألمانية:</span>
                <p className="font-de mt-1 font-bold text-[#283044]">{m.rightDe}</p>
              </div>
              <p className="text-xs leading-relaxed text-[#283044]/75">{m.explanationAr}</p>
            </div>
          ))}
        </div>
      )}

      {/* 4. PRONUNCIATION GUIDE */}
      {activeTab === 'pronunciation' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PRONUNCIATION_GUIDE.map((item) => (
            <div
              key={item.symbol}
              className="rounded-3xl border border-[#283044]/10 bg-white p-6 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-de text-3xl font-extrabold text-[#FF6B6B]">{item.symbol}</span>
                <button
                  type="button"
                  onClick={() => speakGerman(item.example.split('·')[0].trim())}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF9F0] px-3 py-1.5 text-xs font-bold text-[#283044] cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5 text-[#FF6B6B]" />
                  <span>اسمع</span>
                </button>
              </div>
              <p className="font-de text-base font-extrabold text-[#283044]">{item.example}</p>
              <p className="text-sm font-bold text-[#65C7A5]">{item.soundAr}</p>
              <p className="text-xs text-[#283044]/75">{item.tipAr}</p>
            </div>
          ))}
        </div>
      )}

      {/* 5. CULTURE */}
      {activeTab === 'culture' && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {CULTURE_CARDS.map((card) => (
            <div
              key={card.id}
              className="flex flex-col justify-between rounded-3xl border border-[#283044]/10 bg-white p-6 space-y-4"
            >
              <div>
                <h2 className="text-lg font-extrabold text-[#283044]">{card.titleAr}</h2>
                <p className="mt-1 text-xs font-bold text-[#65C7A5]">{card.subtitleAr}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#283044]/80">{card.bodyAr}</p>
              </div>
              <div className="rounded-2xl bg-[#FFF9F0] p-4 border border-[#283044]/8">
                <p className="font-de text-sm font-extrabold text-[#283044]">{card.usefulPhraseDe}</p>
                <p className="mt-0.5 text-xs text-[#283044]/70">{card.usefulPhraseAr}</p>
                <button
                  type="button"
                  onClick={() => speakGerman(card.usefulPhraseDe)}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6B6B] cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>استمع للعبارة</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 6. LEVEL PLACEMENT TEST */}
      {activeTab === 'level-test' && (
        <div className="mx-auto max-w-3xl rounded-3xl border border-[#283044]/10 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-[#283044]">اختبار تحديد المستوى (A1 · A2 · B1 · B2)</h2>
              <p className="mt-1 text-xs text-[#283044]/70">أجب عن 6 أسئلة سريعة لمعرفة مستواك التقديري.</p>
            </div>
            <span className="font-de text-sm font-extrabold text-[#65C7A5]">
              المستوى الحالي: {progress.estimatedLevel}
            </span>
          </div>

          <div className="space-y-5">
            {LEVEL_TEST_QUESTIONS.map((q, idx) => (
              <div key={q.id} className="rounded-2xl bg-[#FFF9F0] p-5 border border-[#283044]/8 space-y-3">
                <p className="text-sm font-extrabold text-[#283044]">
                  {idx + 1}. {q.questionAr} ({q.level})
                </p>
                <div className="flex flex-wrap gap-2">
                  {q.options.map((opt) => {
                    const chosen = testAnswers[q.id] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setTestAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                        className={`rounded-xl border px-4 py-2 text-xs font-extrabold cursor-pointer ${
                          chosen
                            ? 'border-[#FFB84D] bg-[#FFB84D] text-[#283044]'
                            : 'border-[#283044]/12 bg-white text-[#283044]'
                        }`}
                      >
                        <span className={/^[A-Za-zÄÖÜäöüß]/.test(opt) ? 'font-de' : ''}>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSubmitLevelTest}
            className="w-full rounded-2xl bg-[#283044] py-4 text-sm font-extrabold text-white hover:bg-[#1e2433] cursor-pointer"
          >
            احسب مستواي الآن
          </button>

          {testSubmitted && (
            <div className="flex items-center gap-3 rounded-2xl border border-[#65C7A5] bg-[#EEF9F4] p-4">
              <CheckCircle2 className="h-6 w-6 text-[#65C7A5]" />
              <div>
                <p className="text-sm font-extrabold text-[#283044]">
                  مستواك التقديري الآن هو: <span className="font-de">{progress.estimatedLevel}</span>
                </p>
                <p className="text-xs text-[#283044]/75">
                  تم تحديث ملفك في لوحة التعلم تلقائياً!
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
