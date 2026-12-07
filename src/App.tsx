import { useEffect, useState } from 'react';
import { AdventureMap } from './components/AdventureMap';
import { DashboardView } from './components/DashboardView';
import { HomePage } from './components/HomePage';
import { LearningPathsView } from './components/LearningPathsView';
import { LessonPlayer } from './components/LessonPlayer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/PWAInstallBanner';
import { ToolsView } from './components/ToolsView';
import { ACHIEVEMENTS, DEFAULT_USER_PROGRESS, LESSONS } from './data/curriculum';
import {
  AppView,
  CefrLevel,
  LearningPathId,
  Lesson,
  NotebookEntry,
  UserProgress,
} from './types/learning';
import {
  applyLessonCompletion,
  getNextRecommendedLesson,
  toggleFavoriteWordId,
} from './utils/learningEngine';

const STORAGE_KEY = 'deutschland_user_progress_v1';

function loadInitialProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as UserProgress;
      if (parsed && typeof parsed.xp === 'number' && Array.isArray(parsed.missions)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to default seed progress
  }
  return DEFAULT_USER_PROGRESS;
}

function getInitialView(): AppView {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'dashboard';
    }
  }
  return 'home';
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>(getInitialView);
  const [activePath, setActivePath] = useState<LearningPathId>('speaking');
  const [progress, setProgress] = useState<UserProgress>(loadInitialProgress);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const handleStartAdventure = () => {
    setHasStarted(true);
    setActiveView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExplorePath = (pathId: LearningPathId) => {
    setActivePath(pathId);
    setActiveView('paths');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteLesson = (lesson: Lesson) => {
    setProgress((prev) => {
      const { nextProgress } = applyLessonCompletion(prev, lesson, 3, ACHIEVEMENTS);
      return nextProgress;
    });
    setActiveLesson(null);
    setHasStarted(true);
    setActiveView('dashboard');
  };

  const handleToggleFavorite = (wordId: string) => {
    setProgress((prev) => ({
      ...prev,
      favoriteWordIds: toggleFavoriteWordId(prev.favoriteWordIds, wordId),
    }));
  };

  const handleAddNotebookEntry = (entry: Omit<NotebookEntry, 'id' | 'createdAt'>) => {
    const newEntry: NotebookEntry = {
      ...entry,
      id: `note-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setProgress((prev) => ({
      ...prev,
      notebook: [newEntry, ...prev.notebook],
    }));
  };

  const handleDeleteNotebookEntry = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      notebook: prev.notebook.filter((n) => n.id !== id),
    }));
  };

  const handleUpdateEstimatedLevel = (level: CefrLevel) => {
    setProgress((prev) => ({
      ...prev,
      estimatedLevel: level,
    }));
  };

  const handleUpdateUserName = (userName: string) => {
    setProgress((prev) => ({
      ...prev,
      userName,
    }));
  };

  const handleCompleteMapActivity = (activityId: string, xpBonus: number) => {
    setProgress((prev) => {
      const existing = prev.completedMapActivities ?? [];
      if (existing.includes(activityId)) {
        return prev;
      }
      return {
        ...prev,
        xp: prev.xp + xpBonus,
        completedMapActivities: [...existing, activityId],
      };
    });
  };

  const recommended = getNextRecommendedLesson(LESSONS, progress.completedLessonIds);

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF9F0] text-[#283044]">
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        onStartAdventure={() => {
          if (activeView === 'dashboard' && recommended) {
            setActiveLesson(recommended);
          } else {
            handleStartAdventure();
          }
        }}
        hasStarted={hasStarted || activeView !== 'home'}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomePage
            onStartAdventure={handleStartAdventure}
            onExplorePath={handleExplorePath}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'dashboard' && (
          <DashboardView
            progress={progress}
            onStartLesson={setActiveLesson}
            onOpenPath={handleExplorePath}
            onNavigate={handleNavigate}
            onUpdateUserName={handleUpdateUserName}
          />
        )}

        {activeView === 'map' && (
          <AdventureMap
            progress={progress}
            onStartLesson={setActiveLesson}
            onCompleteMapActivity={handleCompleteMapActivity}
          />
        )}

        {activeView === 'paths' && (
          <LearningPathsView
            activePath={activePath}
            onSelectPath={setActivePath}
            progress={progress}
            onStartLesson={setActiveLesson}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {activeView === 'tools' && (
          <ToolsView
            progress={progress}
            onToggleFavorite={handleToggleFavorite}
            onAddNotebookEntry={handleAddNotebookEntry}
            onDeleteNotebookEntry={handleDeleteNotebookEntry}
            onUpdateEstimatedLevel={handleUpdateEstimatedLevel}
          />
        )}
      </main>

      {activeLesson && (
        <LessonPlayer
          lesson={activeLesson}
          initialHearts={progress.hearts}
          onComplete={handleCompleteLesson}
          onClose={() => setActiveLesson(null)}
        />
      )}

      <footer className="border-t border-[#283044]/10 bg-white/70 pt-8 pb-24 md:pb-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs font-semibold text-[#283044]/70 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-de text-sm font-extrabold text-[#283044]">DeutschLand</span>
            <span>·</span>
            <span>تعلم الألمانية عبر المغامرة للناطقين بالعربية</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('map')}
              className="hover:text-[#283044] cursor-pointer"
            >
              خريطة المغامرة
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('paths')}
              className="hover:text-[#283044] cursor-pointer"
            >
              المسارات الخمسة
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('tools')}
              className="hover:text-[#283044] cursor-pointer"
            >
              القاموس والأدوات
            </button>
          </div>
        </div>
      </footer>

      <OfflineIndicator />

      <MobileBottomNav
        activeView={activeView}
        onNavigate={handleNavigate}
        hidden={Boolean(activeLesson)}
      />
    </div>
  );
}
