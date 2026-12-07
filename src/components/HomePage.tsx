import {
  ArrowLeft,
  Compass,
  Flame,
  GraduationCap,
  Map as MapIcon,
  Play,
  Trophy,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import { ACHIEVEMENTS, CULTURE_CARDS, INITIAL_MISSIONS, LEARNING_PATHS } from '../data/curriculum';
import { AppView, LearningPathId } from '../types/learning';
import { speakGerman } from '../utils/audio';

interface HomePageProps {
  onStartAdventure: () => void;
  onExplorePath: (pathId: LearningPathId) => void;
  onNavigate: (view: AppView) => void;
}

const HERO_PHRASES = [
  { de: 'Hallo! 👋', ar: 'مرحباً' },
  { de: 'Guten Morgen ☀️', ar: 'صباح الخير' },
  { de: 'Danke schön 🙏', ar: 'شكراً جزيلاً' },
  { de: 'Ich spreche Deutsch! 🇩🇪', ar: 'أتحدث الألمانية' },
];

export function HomePage({ onStartAdventure, onExplorePath, onNavigate }: HomePageProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [cultureImgError, setCultureImgError] = useState(false);
  const [badgeImgError, setBadgeImgError] = useState(false);
  const [activeSpeech, setActiveSpeech] = useState<string | null>(null);

  const handleSpeakHero = (phraseDe: string) => {
    setActiveSpeech(phraseDe);
    speakGerman(phraseDe.replace(/[^\p{L}\p{N}\s!?.,]/gu, '')).finally(() => {
      setTimeout(() => setActiveSpeech(null), 900);
    });
  };

  return (
    <div className="space-y-20 pb-20">
      {/* HERO SECTION */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 lg:pt-14">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-sm font-bold text-[#65C7A5]">
              مغامرتك إلى ألمانيا تبدأ من هنا · A0 إلى B2
            </p>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight text-[#283044] sm:text-5xl lg:text-[3.25rem]">
              الألمانية ليست صعبة... فقط لم تتعلمها بالطريقة الممتعة!
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#283044]/80">
              تعلم الألمانية خطوة بخطوة، من أول <span className="font-de font-bold text-[#283044]">Hallo</span> إلى أول محادثة حقيقية.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartAdventure}
                className="inline-flex items-center gap-3 rounded-2xl bg-[#FFB84D] px-7 py-4 text-base font-extrabold text-[#283044] shadow-md transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#f5aa38] cursor-pointer whitespace-nowrap"
              >
                <Play className="h-5 w-5 fill-[#283044]" />
                <span>ابدأ مغامرتك مجاناً</span>
              </button>

              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#283044]/15 bg-white px-6 py-4 text-base font-bold text-[#283044] transition-colors hover:bg-[#283044]/5 whitespace-nowrap"
              >
                <span>اكتشف كيف نتعلم</span>
                <ArrowLeft className="h-4 w-4" />
              </a>
            </div>

            {/* Interactive Vocabulary Sound Strip */}
            <div className="mt-9">
              <p className="mb-3 text-xs font-bold text-[#283044]/60">
                جرّب الضغط على أي عبارة ألمانية لسماع نطقها فوراً:
              </p>
              <div className="flex flex-wrap gap-2.5">
                {HERO_PHRASES.map((item) => {
                  const isPlaying = activeSpeech === item.de;
                  return (
                    <button
                      key={item.de}
                      type="button"
                      onClick={() => handleSpeakHero(item.de)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-bold transition-all cursor-pointer ${
                        isPlaying
                          ? 'border-[#65C7A5] bg-[#65C7A5]/15 text-[#283044] scale-[1.02]'
                          : 'border-[#283044]/10 bg-white text-[#283044] hover:border-[#FFB84D]'
                      }`}
                    >
                      <Volume2 className="h-4 w-4 text-[#FF6B6B]" />
                      <span className="font-de">{item.de}</span>
                      <span className="text-xs font-semibold text-[#283044]/60">· {item.ar}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Mascot Illustration Frame */}
          <div className="lg:col-span-5 flex">
            <div
              className="relative flex w-full flex-col justify-between overflow-hidden rounded-3xl border border-[#283044]/10 bg-white p-6 shadow-sm transition-transform duration-300"
            >
              <div className="flex items-center justify-between text-xs font-bold text-[#283044]/60">
                <span>رفيقك في الرحلة: بومة DeutschLand</span>
                <span className="font-de">Willkommen!</span>
              </div>

              <div className="my-4 overflow-hidden rounded-2xl bg-[#FFF9F0]">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/mascot_owl_two_wings_1796660216875.jpg"
                    alt="شخصية بومة DeutschLand المستكشفة ترحب بالمتعلمين مع الشاي المغربي والبرتزل"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="aspect-square w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-square w-full flex-col items-center justify-center bg-[#FFF6E5] p-6 text-center">
                    <span className="text-7xl" aria-hidden="true">🦉</span>
                    <p className="mt-3 font-de text-xl font-bold text-[#283044]">Hallo aus Berlin!</p>
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-[#FFF9F0] p-4 border border-[#283044]/8">
                <p className="text-sm font-bold text-[#283044]">
                  "أنا هنا باش نضحك معاك ونشرح ليك <span className="font-de">der, die, das</span> بلا صداع الراس!"
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY LEARN GERMAN */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#283044]/10 bg-white p-8 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold text-[#FF6B6B]">لماذا يتعلم العرب اللغة الألمانية؟</p>
            <h2 className="mt-2 text-2xl font-extrabold text-[#283044] sm:text-3xl">
              لغة تفتح لك أبواب الدراسة والعمل والحياة في قلب أوروبا
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="space-y-2 border-t border-[#283044]/10 pt-5">
              <div className="flex items-center gap-2 text-lg font-extrabold text-[#283044]">
                <GraduationCap className="h-5 w-5 text-[#65C7A5]" />
                <span>الدراسة الجامعية والمنح</span>
              </div>
              <p className="text-sm leading-relaxed text-[#283044]/75">
                الجامعات الألمانية الحكومية شبه مجانية للطلبة الدوليين، وإتقانك لمستويات A1–B2 هو خطوتك الأولى نحو القبول.
              </p>
            </div>

            <div className="space-y-2 border-t border-[#283044]/10 pt-5">
              <div className="flex items-center gap-2 text-lg font-extrabold text-[#283044]">
                <Compass className="h-5 w-5 text-[#FFB84D]" />
                <span>فرص العمل والـ Ausbildung</span>
              </div>
              <p className="text-sm leading-relaxed text-[#283044]/75">
                ألمانيا تبحث عن الكفاءات في الهندسة والتمريض والتكنولوجيا والتكوين المهني برواتب ممتازة واستقرار حقيقي.
              </p>
            </div>

            <div className="space-y-2 border-t border-[#283044]/10 pt-5">
              <div className="flex items-center gap-2 text-lg font-extrabold text-[#283044]">
                <MapIcon className="h-5 w-5 text-[#A78BFA]" />
                <span>السفر والاندماج بثقة</span>
              </div>
              <p className="text-sm leading-relaxed text-[#283044]/75">
                اطلب قهوتك، اسأل عن القطار، وتحدث مع جيرانك وأصدقائك الألمان بدون توتر أو ترجمة آلية.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW THE LEARNING JOURNEY WORKS */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold text-[#65C7A5]">منهجية DeutschLand</p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#283044] sm:text-3xl">
              كيف تتحول دراسة الألمانية إلى لعبة يومية مشوقة؟
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#283044] hover:text-[#FF6B6B] cursor-pointer whitespace-nowrap"
          >
            <span>شاهد خريطة العالم التفاعلية</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              num: '01',
              title: 'دروس قصيرة 5 دقائق',
              desc: 'كل درس يركز على موقف حياتي واحد: التحية، المخبز، المحطة، أو المقهى.',
              color: '#FFB84D',
            },
            {
              num: '02',
              title: 'شرح عربي ودارجة خفيفة',
              desc: 'قواعد واضحة بالعربية الفصحى مع نكت وتشبيهات بالدارجة المغربية لترسيخ الفكرة.',
              color: '#65C7A5',
            },
            {
              num: '03',
              title: 'تفاعل، رتب، وانطق',
              desc: 'ألعاب مطابقة، ترتيب جمل، واستماع بطيء وعادي مع ردود فعل مضحكة من البومة.',
              color: '#FF6B6B',
            },
            {
              num: '04',
              title: 'خريطة ونقاط وإنجازات',
              desc: 'اجمع XP، حافظ على سلسلتك اليومية، وافتح مدناً جديدة حتى تصل إلى برلين.',
              color: '#A78BFA',
            },
          ].map((step) => (
            <div
              key={step.num}
              className="rounded-3xl border border-[#283044]/10 bg-white p-6 transition-transform duration-150 hover:-translate-y-0.5"
            >
              <span
                className="font-de text-2xl font-extrabold tabular-nums"
                style={{ color: step.color }}
              >
                {step.num}
              </span>
              <h3 className="mt-3 text-lg font-extrabold text-[#283044]">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#283044]/75">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FIVE LEARNING PATHS PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold text-[#A78BFA]">قلب المنصة</p>
          <h2 className="mt-1 text-2xl font-extrabold text-[#283044] sm:text-3xl">
            المسارات الخمسة لإتقان اللغة الألمانية
          </h2>
          <p className="mt-2 text-sm text-[#283044]/75">
            اختر المسار الذي يناسب مزاجك اليوم، أو اتبع الخريطة خطوة بخطوة.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {LEARNING_PATHS.map((path) => (
            <button
              key={path.id}
              type="button"
              onClick={() => onExplorePath(path.id)}
              className="group flex flex-col justify-between rounded-3xl border border-[#283044]/10 bg-white p-6 text-right transition-all duration-150 hover:-translate-y-1 hover:shadow-md cursor-pointer"
            >
              <div>
                <div
                  className="mb-4 overflow-hidden rounded-2xl border border-[#283044]/10"
                  style={{ backgroundColor: path.bgSoft }}
                >
                  <img
                    src={path.iconImage}
                    alt={path.titleAr}
                    referrerPolicy="no-referrer"
                    className="aspect-square w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <h3 className="text-lg font-extrabold text-[#283044]">{path.titleAr}</h3>
                  <span className="font-de text-xs font-bold" style={{ color: path.color }}>
                    {path.titleDe}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#283044]/75">{path.goalAr}</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#283044]/8 pt-3 text-xs font-bold text-[#283044] group-hover:text-[#FF6B6B]">
                <span>استكشف المسار</span>
                <ArrowLeft className="h-4 w-4" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* DAILY CHALLENGES & ACHIEVEMENTS PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Daily Missions Preview */}
          <div className="rounded-3xl border border-[#283044]/10 bg-white p-7 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Flame className="h-5 w-5 text-[#FF6B6B]" />
                <h2 className="text-xl font-extrabold text-[#283044]">تحديات اليوم والمكافآت</h2>
              </div>
              <span className="text-xs font-bold text-[#283044]/60">تتجدد كل 24 ساعة</span>
            </div>

            <div className="mt-6 space-y-4">
              {INITIAL_MISSIONS.map((mission) => (
                <div
                  key={mission.id}
                  className="flex items-center justify-between gap-4 rounded-2xl bg-[#FFF9F0] px-4 py-3.5 border border-[#283044]/8"
                >
                  <div>
                    <p className="text-sm font-bold text-[#283044]">{mission.titleAr}</p>
                    <p className="text-xs text-[#283044]/60 tabular-nums">
                      الهدف: {mission.target} · مكافأة +{mission.xpBonus} XP
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onStartAdventure}
                    className="rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#283044] border border-[#283044]/10 hover:bg-[#FFB84D]/25 cursor-pointer whitespace-nowrap"
                  >
                    ابدأ التحدي
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Achievements Preview */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#283044]/10 bg-white p-7 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Trophy className="h-5 w-5 text-[#FFB84D]" />
                  <h2 className="text-xl font-extrabold text-[#283044]">أوسمة المغامرة</h2>
                </div>
                <div className="h-12 w-12 overflow-hidden rounded-xl border border-[#283044]/10">
                  {!badgeImgError ? (
                    <img
                      src="/src/assets/images/achievement_compass_badge_1796657303985.jpg"
                      alt="وسام البوصلة الذهبية"
                      referrerPolicy="no-referrer"
                      onError={() => setBadgeImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#FFF6E5]">🏆</div>
                  )}
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {ACHIEVEMENTS.slice(0, 4).map((ach) => (
                  <div
                    key={ach.id}
                    className="flex items-center gap-3 rounded-2xl border border-[#283044]/8 bg-[#FFF9F0] p-3"
                  >
                    <span className="text-2xl" aria-hidden="true">
                      {ach.badgeEmoji}
                    </span>
                    <div className="min-w-0">
                      <p className="font-de text-sm font-bold text-[#283044]">{ach.titleDe}</p>
                      <p className="text-xs text-[#283044]/70">{ach.titleAr} — {ach.descriptionAr}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FUN GERMAN CULTURE SECTION */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-[#283044]/10 bg-white">
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
            <div className="lg:col-span-5">
              {!cultureImgError ? (
                <img
                  src="/src/assets/images/culture_berlin_cafe_1796657304015.jpg"
                  alt="مقهى برلين المشمس وثقافة القهوة والكعك في ألمانيا"
                  referrerPolicy="no-referrer"
                  onError={() => setCultureImgError(true)}
                  className="h-full min-h-[260px] w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[260px] items-center justify-center bg-[#FFF6E5] text-6xl">
                  🥨☕
                </div>
              )}
            </div>

            <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-7">
              <p className="text-xs font-bold text-[#65C7A5]">ثقافة ألمانية بطعم مرح</p>
              <h2 className="mt-2 text-2xl font-extrabold text-[#283044] sm:text-3xl">
                لا تتعلم الكلمات فقط... اكتشف أسرار الحياة اليومية في ألمانيا
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {CULTURE_CARDS.slice(0, 2).map((c) => (
                  <div key={c.id} className="rounded-2xl bg-[#FFF9F0] p-4 border border-[#283044]/8">
                    <h3 className="text-sm font-extrabold text-[#283044]">{c.titleAr}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#283044]/75">{c.bodyAr}</p>
                    <button
                      type="button"
                      onClick={() => speakGerman(c.usefulPhraseDe)}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6B6B] hover:underline cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span className="font-de">{c.usefulPhraseDe}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
