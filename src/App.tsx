import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AlbumView } from './components/AlbumView';
import { Dashboard } from './components/Dashboard';
import { LoginPage } from './components/LoginPage';
import { POSE_CATEGORIES } from './data/categories';
import {
  fetchCategorySummaries,
  getCurrentAdmin,
  isSessionExpired,
  signOutAdmin,
  touchLastActive,
} from './lib/storageService';
import {
  AdminUser,
  CategorySummary,
  PoseCategory,
  PoseCategoryId,
} from './types/pose';

const EMPTY_SUMMARIES = Object.fromEntries(
  POSE_CATEGORIES.map((c) => [c.id, { count: 0, coverUrl: null }])
) as Record<PoseCategoryId, CategorySummary>;

export function App() {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<PoseCategory | null>(
    null
  );
  const [summaries, setSummaries] =
    useState<Record<PoseCategoryId, CategorySummary>>(EMPTY_SUMMARIES);
  const [loadingSummaries, setLoadingSummaries] = useState(false);

  const loadSummaries = useCallback(async () => {
    setLoadingSummaries(true);
    try {
      const data = await fetchCategorySummaries();
      setSummaries(data);
    } catch {
      // Keep previous summaries if offline/error
    } finally {
      setLoadingSummaries(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const expiredBeforeLoad = isSessionExpired();
        const current = await getCurrentAdmin();
        if (!current && expiredBeforeLoad) {
          setSessionNotice(
            'Sesi login berakhir karena tidak ada aktivitas selama 5 menit. Silakan login kembali.'
          );
        }
        setAdmin(current);
      } finally {
        setCheckingAuth(false);
      }
    })();
  }, []);

  // Auto-logout jika web tidak digunakan selama 5 menit (baik saat terbuka idle maupun setelah ditutup)
  useEffect(() => {
    if (!admin) return;

    let lastTouch = Date.now();
    touchLastActive();

    const handleActivity = () => {
      const now = Date.now();
      if (now - lastTouch >= 5000) {
        lastTouch = now;
        touchLastActive();
      }
    };

    const checkTimeout = async () => {
      if (isSessionExpired()) {
        await signOutAdmin();
        setSelectedCategory(null);
        setAdmin(null);
        setSessionNotice(
          'Sesi login berakhir otomatis karena tidak digunakan selama 5 menit.'
        );
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void checkTimeout();
      }
    };

    const activityEvents: (keyof WindowEventMap)[] = [
      'mousedown',
      'mousemove',
      'keydown',
      'scroll',
      'touchstart',
      'click',
    ];

    for (const event of activityEvents) {
      window.addEventListener(event, handleActivity, { passive: true });
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const intervalId = window.setInterval(() => {
      void checkTimeout();
    }, 10_000);

    return () => {
      for (const event of activityEvents) {
        window.removeEventListener(event, handleActivity);
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.clearInterval(intervalId);
    };
  }, [admin]);

  useEffect(() => {
    if (admin) {
      loadSummaries();
    }
  }, [admin, loadSummaries]);

  const handleLogout = async () => {
    await signOutAdmin();
    setSelectedCategory(null);
    setSessionNotice(null);
    setAdmin(null);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#09090c] flex items-center justify-center text-white/60">
        <Loader2 className="w-7 h-7 animate-spin text-[#e0a458]" />
      </div>
    );
  }

  if (!admin) {
    return (
      <LoginPage
        sessionNotice={sessionNotice}
        onLoginSuccess={(user) => {
          setSessionNotice(null);
          setAdmin(user);
        }}
      />
    );
  }

  if (selectedCategory) {
    return (
      <AlbumView
        category={selectedCategory}
        onBack={() => setSelectedCategory(null)}
        onPhotosChanged={loadSummaries}
      />
    );
  }

  return (
    <Dashboard
      admin={admin}
      summaries={summaries}
      loadingSummaries={loadingSummaries}
      onSelectCategory={(cat) => setSelectedCategory(cat)}
      onLogout={handleLogout}
    />
  );
}

export default App;
