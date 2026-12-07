import { useCallback, useEffect, useState } from 'react';
import { AlbumView } from './components/AlbumView';
import { Dashboard } from './components/Dashboard';
import { LoginPage } from './components/LoginPage';
import { PageTransition } from './components/PageTransition';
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
  const [transitionState, setTransitionState] = useState<{
    visible: boolean;
    label: string;
    sublabel: string;
  }>({
    visible: false,
    label: 'Sahara Lenz Studio',
    sublabel: 'Memuat halaman...',
  });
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

  const runTransition = useCallback(
    (label: string, sublabel: string, action: () => void, durationMs = 520) => {
      setTransitionState({ visible: true, label, sublabel });
      window.setTimeout(() => {
        action();
        window.setTimeout(() => {
          setTransitionState((prev) => ({ ...prev, visible: false }));
        }, 160);
      }, durationMs);
    },
    []
  );

  const handleLogout = async () => {
    setTransitionState({
      visible: true,
      label: 'Sahara Lenz Vault',
      sublabel: 'Mengunci sesi admin...',
    });
    await signOutAdmin();
    window.setTimeout(() => {
      setSelectedCategory(null);
      setSessionNotice(null);
      setAdmin(null);
      setTransitionState((prev) => ({ ...prev, visible: false }));
    }, 450);
  };

  if (checkingAuth) {
    return (
      <PageTransition
        visible={true}
        label="Sahara Lenz Studio"
        sublabel="Menyiapkan ruang gelap..."
      />
    );
  }

  return (
    <>
      <PageTransition
        visible={transitionState.visible}
        label={transitionState.label}
        sublabel={transitionState.sublabel}
      />

      {!admin ? (
        <LoginPage
          sessionNotice={sessionNotice}
          onLoginSuccess={(user) => {
            setSessionNotice(null);
            runTransition(
              'Sahara Lenz Studio',
              'Akses diterima • Membuka dashboard...',
              () => setAdmin(user),
              680
            );
          }}
        />
      ) : selectedCategory ? (
        <AlbumView
          category={selectedCategory}
          onBack={() =>
            runTransition(
              'Sahara Lenz Studio',
              'Kembali ke dashboard...',
              () => setSelectedCategory(null),
              380
            )
          }
          onPhotosChanged={loadSummaries}
        />
      ) : (
        <Dashboard
          admin={admin}
          summaries={summaries}
          loadingSummaries={loadingSummaries}
          onSelectCategory={(cat) =>
            runTransition(
              cat.title,
              `Membuka album ${cat.title.toLowerCase()}...`,
              () => setSelectedCategory(cat),
              460
            )
          }
          onLogout={handleLogout}
        />
      )}
    </>
  );
}

export default App;
