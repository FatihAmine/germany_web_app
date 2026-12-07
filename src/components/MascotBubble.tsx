import { Volume2 } from 'lucide-react';
import { useState } from 'react';
import { speakGerman } from '../utils/audio';

interface MascotBubbleProps {
  messageAr: string;
  germanSample?: string;
  mood?: 'happy' | 'encourage' | 'celebrate' | 'funny';
}

export function MascotBubble({ messageAr, germanSample, mood = 'happy' }: MascotBubbleProps) {
  const [imgError, setImgError] = useState(false);

  const moodLabel =
    mood === 'celebrate'
      ? 'بومة DeutschLand تحتفل بك!'
      : mood === 'funny'
        ? 'لحظة مرح ألمانية'
        : mood === 'encourage'
          ? 'نصيحة البومة الذكية'
          : 'أهلاً بك في المغامرة';

  return (
    <div className="flex items-start gap-4 rounded-2xl border border-[#283044]/10 bg-white p-4 shadow-sm">
      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-[#FFB84D]/40 bg-[#FFF9F0]">
        {!imgError ? (
          <img
            src="/src/assets/images/mascot_owl_two_wings_1796660216875.jpg"
            alt="بومة DeutschLand"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-2xl" aria-hidden="true">
            🦉
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-[#283044]/60">{moodLabel}</p>
        <p className="mt-1 text-sm font-semibold leading-relaxed text-[#283044]">{messageAr}</p>
        {germanSample && (
          <button
            type="button"
            onClick={() => speakGerman(germanSample)}
            className="mt-2 inline-flex items-center gap-2 rounded-xl bg-[#FFF9F0] px-3 py-1.5 text-xs font-bold text-[#283044] border border-[#283044]/10 hover:bg-[#FFB84D]/20 transition-colors cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5 text-[#FF6B6B]" />
            <span className="font-de">{germanSample}</span>
          </button>
        )}
      </div>
    </div>
  );
}
