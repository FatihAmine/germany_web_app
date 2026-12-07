import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { AppView } from '../types/learning';
import { PWAInstallButton } from './PWAInstallBanner';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onStartAdventure: () => void;
  hasStarted: boolean;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'dashboard', label: 'لوحة التعلم' },
  { id: 'map', label: 'خريطة المغامرة' },
  { id: 'paths', label: 'المسارات الخمسة' },
  { id: 'tools', label: 'القاموس والأدوات' },
];

export function Navbar({ activeView, onNavigate, onStartAdventure, hasStarted }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-40 border-b border-[#283044]/10 bg-[#FFF9F0]/95 backdrop-blur-md"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:gap-6 sm:px-6 lg:px-8">
        {/* Zone 1: Single text-element brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-de text-xl font-extrabold tracking-tight text-[#283044] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFB84D]"
        >
          DeutschLand
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFB84D] ${
                  isActive
                    ? 'text-[#283044]'
                    : 'text-[#283044]/70 hover:text-[#283044]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-[#FFB84D]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: PWA install button + primary CTA + mobile menu toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <PWAInstallButton compact />

          <button
            type="button"
            onClick={onStartAdventure}
            className="hidden sm:inline-flex items-center justify-center rounded-xl bg-[#FFB84D] px-5 py-2.5 text-sm font-bold text-[#283044] shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#f5aa38] active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#283044]"
          >
            {hasStarted ? 'أكمل مغامرتك' : 'ابدأ مغامرتك مجاناً'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#283044]/15 bg-white text-[#283044] md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="قائمة الجوال"
          className="border-t border-[#283044]/10 bg-[#FFF9F0] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-right text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#FFB84D]/25 text-[#283044]'
                      : 'text-[#283044]/80 hover:bg-[#283044]/5'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                onStartAdventure();
                setMobileMenuOpen(false);
              }}
              className="mt-2 w-full rounded-xl bg-[#FFB84D] px-4 py-3 text-center text-sm font-bold text-[#283044] cursor-pointer"
            >
              {hasStarted ? 'أكمل مغامرتك' : 'ابدأ مغامرتك مجاناً'}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
