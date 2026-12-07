import { Download, MoreVertical, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleAction = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleAction}
        aria-label="تثبيت تطبيق الجوال"
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#283044]/15 bg-white font-bold text-[#283044] shadow-xs transition-colors hover:border-[#FFB84D] hover:bg-[#FFB84D]/15 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB84D] ${
          compact ? 'px-3 py-2 text-xs' : 'px-3.5 py-2 text-xs sm:text-sm'
        }`}
      >
        {isInstallable ? (
          <Download className="h-4 w-4 text-[#FF6B6B]" />
        ) : (
          <Smartphone className="h-4 w-4 text-[#65C7A5]" />
        )}
        <span>تثبيت التطبيق</span>
      </button>

      {showGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-title"
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#283044]/55 p-4 backdrop-blur-xs sm:items-center"
          >
            <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#283044]/10 bg-[#FFF9F0] p-6 text-right shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src="/pwa-192x192.png"
                    alt="أيقونة تطبيق DeutschLand"
                    className="h-12 w-12 rounded-2xl border border-[#283044]/10 object-cover shadow-xs"
                  />
                  <div>
                    <h3 id="pwa-install-title" className="text-lg font-extrabold text-[#283044]">
                      تثبيت تطبيق <span className="font-de">DeutschLand</span> على جوالك
                    </h3>
                    <p className="text-xs font-semibold text-[#283044]/70">
                      نفس تجربة الويب الكاملة بتشغيل سريع وعمل دون إنترنت
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="إغلاق نافذة التثبيت"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#283044]/10 bg-white text-[#283044]/70 hover:text-[#283044] cursor-pointer shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-3">
                <div
                  className={`rounded-2xl border p-4 ${
                    isIOS
                      ? 'border-[#FFB84D] bg-[#FFB84D]/15'
                      : 'border-[#283044]/10 bg-white'
                  }`}
                >
                  <p className="text-sm font-extrabold text-[#283044]">
                    على هواتف آيفون وآيباد (Safari)
                  </p>
                  <ol className="mt-2 space-y-1.5 text-xs font-semibold text-[#283044]/80">
                    <li className="flex items-center gap-2">
                      <Share className="h-4 w-4 shrink-0 text-[#FF6B6B]" />
                      <span>اضغط على زر المشاركة في أسفل متصفح Safari.</span>
                    </li>
                    <li>2. مرر للأسفل واختر «إضافة إلى الشاشة الرئيسية» ثم اضغط إضافة.</li>
                  </ol>
                </div>

                <div
                  className={`rounded-2xl border p-4 ${
                    !isIOS
                      ? 'border-[#65C7A5] bg-[#65C7A5]/12'
                      : 'border-[#283044]/10 bg-white'
                  }`}
                >
                  <p className="text-sm font-extrabold text-[#283044]">
                    على هواتف أندرويد (Chrome)
                  </p>
                  <ol className="mt-2 space-y-1.5 text-xs font-semibold text-[#283044]/80">
                    <li className="flex items-center gap-2">
                      <MoreVertical className="h-4 w-4 shrink-0 text-[#65C7A5]" />
                      <span>افتح قائمة المتصفح (⋮) في الزاوية العلوية.</span>
                    </li>
                    <li>2. اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</li>
                  </ol>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#FFB84D] py-3 text-sm font-extrabold text-[#283044] shadow-xs transition-colors hover:bg-[#f5aa38] cursor-pointer"
              >
                فهمت، لنكمل التعلم
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-4 right-4 z-50 mx-auto flex max-w-md items-center justify-center gap-2 rounded-2xl border border-[#FFB84D]/40 bg-[#283044] px-4 py-2.5 text-xs font-bold text-[#FFF9F0] shadow-lg md:bottom-5 md:left-5 md:right-auto"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-[#FFB84D]" />
      <span>وضع عدم الاتصال — الدروس والقاموس المحفوظ متاحان الآن</span>
    </div>
  );
}
