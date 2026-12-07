import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AlbumView } from './components/AlbumView';
import { Dashboard } from './components/Dashboard';
import { LoginPage } from './components/LoginPage';
import { POSE_CATEGORIES } from './data/categories';
import {
  fetchCategorySummaries,
  getCurrentAdmin,
  signOutAdmin,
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
        const current = await getCurrentAdmin();
        setAdmin(current);
      } finally {
        setCheckingAuth(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (admin) {
      loadSummaries();
    }
  }, [admin, loadSummaries]);

  const handleLogout = async () => {
    await signOutAdmin();
    setSelectedCategory(null);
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
    return <LoginPage onLoginSuccess={(user) => setAdmin(user)} />;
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
