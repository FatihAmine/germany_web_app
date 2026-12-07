import { BookOpen, Compass, Home, LayoutGrid, Map } from 'lucide-react';
import { AppView } from '../types/learning';

interface MobileBottomNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  hidden?: boolean;
}

const MOBILE_TABS: {
  id: AppView;
  label: string;
  Icon: typeof Home;
}[] = [
  { id: 'home', label: 'الرئيسية', Icon: Home },
  { id: 'dashboard', label: 'التعلم', Icon: LayoutGrid },
  { id: 'map', label: 'الخريطة', Icon: Map },
  { id: 'paths', label: 'المسارات', Icon: Compass },
  { id: 'tools', label: 'الأدوات', Icon: BookOpen },
];

export function MobileBottomNav({ activeView, onNavigate, hidden = false }: MobileBottomNavProps) {
  if (hidden) {
    return null;
  }

  return (
    <nav
      aria-label="التنقل السفلي لتطبيق الجوال"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#283044]/10 bg-[#FFF9F0]/95 backdrop-blur-md md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 gap-1 px-2 py-1.5">
        {MOBILE_TABS.map(({ id, label, Icon }) => {
          const isActive = activeView === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl py-1.5 text-[11px] font-bold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB84D] ${
                isActive
                  ? 'bg-[#FFB84D]/22 text-[#283044]'
                  : 'text-[#283044]/65 hover:bg-[#283044]/5 hover:text-[#283044]'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0.5 h-1 w-6 rounded-full bg-[#FFB84D]"
                />
              )}
              <Icon
                className={`h-5 w-5 ${isActive ? 'text-[#283044]' : 'text-[#283044]/65'}`}
                strokeWidth={isActive ? 2.4 : 2}
              />
              <span className="whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
