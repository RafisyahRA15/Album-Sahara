import React from 'react';
import {
  Aperture,
  Camera,
  ExternalLink,
  Heart,
  LogOut,
  Sparkles,
  User,
  Users,
  UsersRound,
  ArrowUpRight,
  Cloud,
  HardDrive,
} from 'lucide-react';
import { POSE_CATEGORIES } from '../data/categories';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  AdminUser,
  CategorySummary,
  PoseCategory,
  PoseCategoryId,
} from '../types/pose';

interface DashboardProps {
  admin: AdminUser;
  summaries: Record<PoseCategoryId, CategorySummary>;
  loadingSummaries: boolean;
  onSelectCategory: (category: PoseCategory) => void;
  onLogout: () => void;
}

function getCategoryIcon(id: PoseCategoryId) {
  switch (id) {
    case 'solo-cowo':
    case 'solo-cewe':
      return <User className="w-5 h-5" />;
    case 'duo-cewe':
      return <Users className="w-5 h-5" />;
    case 'pasangan':
      return <Heart className="w-5 h-5" />;
    case 'keluarga-3':
    case 'keluarga-4':
    case 'keluarga-5-plus':
      return <UsersRound className="w-5 h-5" />;
  }
}

export const Dashboard: React.FC<DashboardProps> = ({
  admin,
  summaries,
  loadingSummaries,
  onSelectCategory,
  onLogout,
}) => {
  const totalPhotos = Object.values(summaries).reduce(
    (acc, item) => acc + item.count,
    0
  );

  return (
    <div className="min-h-screen bg-[#09090c] text-[#f4f1ea] film-grain animate-page-enter">
      {/* Top Studio Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#09090c]/85 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-[#e0a458]/15 border border-[#e0a458]/40 flex items-center justify-center shrink-0">
              <Aperture className="w-5 h-5 text-[#e0a458]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-serif text-xl font-semibold tracking-wide text-white truncate">
                  Sahara Lenz
                </span>
                <span className="hidden sm:inline-block rounded-full border border-[#e0a458]/35 bg-[#e0a458]/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[#e0a458]">
                  Pose Vault
                </span>
              </div>
              <p className="text-[11px] text-white/50 truncate font-mono">
                {admin.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Storage status pill */}
            <div
              className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-mono ${
                isSupabaseConfigured
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
              }`}
            >
              {isSupabaseConfigured ? (
                <>
                  <Cloud className="w-3.5 h-3.5" />
                  <span>Supabase Cloud</span>
                </>
              ) : (
                <>
                  <HardDrive className="w-3.5 h-3.5" />
                  <span>Preview Lokal</span>
                </>
              )}
            </div>

            {/* Link to personal portfolio */}
            <a
              href="https://sahara-lenz.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/85 hover:bg-white/10 hover:border-white/30 transition"
            >
              <span className="hidden sm:inline">Web Sahara Lenz</span>
              <span className="sm:hidden">Portfolio</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#e0a458]" />
            </a>

            {/* Logout */}
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/80 hover:bg-red-500/15 hover:border-red-400/40 hover:text-red-200 transition cursor-pointer"
              title="Keluar dari Admin"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Photography Viewfinder Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#14141b] via-[#101016] to-[#0c0c10] p-6 sm:p-9 mb-9">
          {/* Decorative Viewfinder Corners */}
          <div className="pointer-events-none absolute top-4 left-4 w-5 h-5 border-t-2 border-l-2 border-[#e0a458]/50" />
          <div className="pointer-events-none absolute top-4 right-4 w-5 h-5 border-t-2 border-r-2 border-[#e0a458]/50" />
          <div className="pointer-events-none absolute bottom-4 left-4 w-5 h-5 border-b-2 border-l-2 border-[#e0a458]/50" />
          <div className="pointer-events-none absolute bottom-4 right-4 w-5 h-5 border-b-2 border-r-2 border-[#e0a458]/50" />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#e0a458]/10 border border-[#e0a458]/30 px-3 py-1 text-[11px] font-mono uppercase tracking-widest text-[#e0a458] mb-4">
                <Camera className="w-3.5 h-3.5" />
                <span>Director&apos;s Pose Reference • 7 Kategori</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.12]">
                Arahkan Pose Klien Tanpa Kaku.
              </h1>
              <p className="mt-3 text-sm sm:text-base text-white/65 leading-relaxed">
                Pilih kategori sesi foto di bawah ini saat berada di lokasi pemotretan.
                Upload referensi foto pilihanmu sekali, dan otomatis tersimpan menjadi
                album permanen yang siap dibuka kapan saja.
              </p>
            </div>

            {/* Camera HUD Stats */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
              <div className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3 min-w-[130px]">
                <p className="font-mono text-[10px] uppercase tracking-widest text-white/45">
                  Total Referensi
                </p>
                <p className="mt-1 font-serif text-3xl font-semibold text-[#e0a458]">
                  {loadingSummaries ? '...' : totalPhotos}
                  <span className="ml-1.5 font-sans text-xs font-normal text-white/55">
                    foto
                  </span>
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3 min-w-[150px]">
                <p className="font-mono text-[10px] uppercase tracking-widest text-white/45">
                  Camera HUD
                </p>
                <p className="mt-1.5 font-mono text-xs text-white/80">
                  ISO 400 • f/1.8 • RAW
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-emerald-400/90 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Ready to Shoot
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section Heading */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-white">
              Pilih Kategori Pose
            </h2>
            <p className="text-xs sm:text-sm text-white/55">
              Klik salah satu album untuk melihat referensi pose atau upload foto baru
            </p>
          </div>
          <span className="font-mono text-xs text-white/45 hidden sm:inline">
            {POSE_CATEGORIES.length} ALBUMS
          </span>
        </div>

        {/* 7 Category Album Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {POSE_CATEGORIES.map((category) => {
            const summary = summaries[category.id] ?? { count: 0, coverUrl: null };
            return (
              <button
                key={category.id}
                onClick={() => onSelectCategory(category)}
                className="group relative text-left rounded-2xl border border-white/10 bg-[#121218] overflow-hidden hover:border-[#e0a458]/60 hover:-translate-y-1 active:scale-[0.97] transition-all duration-300 shadow-lg hover:shadow-[0_18px_40px_rgba(224,164,88,0.12)] cursor-pointer flex flex-col"
              >
                {/* Album Cover Preview */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#191922]">
                  {summary.coverUrl ? (
                    <img
                      src={summary.coverUrl}
                      alt={category.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#191924] to-[#0f0f15] text-white/30 group-hover:text-[#e0a458]/70 transition-colors">
                      <div className="h-12 w-12 rounded-2xl border border-dashed border-current flex items-center justify-center">
                        {getCategoryIcon(category.id)}
                      </div>
                      <span className="font-mono text-[11px] uppercase tracking-wider">
                        Belum ada foto
                      </span>
                    </div>
                  )}

                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121218] via-black/20 to-transparent" />

                  {/* Top-left badge */}
                  <div className="absolute top-3 left-3 rounded-full bg-black/65 backdrop-blur-md border border-white/15 px-2.5 py-1 font-mono text-[10px] tracking-widest text-white/85">
                    {category.badge}
                  </div>

                  {/* Top-right photo count */}
                  <div className="absolute top-3 right-3 rounded-full bg-black/65 backdrop-blur-md border border-white/15 px-2.5 py-1 font-mono text-[11px] text-[#e0a458]">
                    {summary.count} foto
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif text-2xl font-semibold text-white group-hover:text-[#e0a458] transition-colors">
                        {category.title}
                      </h3>
                      <ArrowUpRight className="w-4 h-4 text-white/40 group-hover:text-[#e0a458] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </div>
                    <p className="mt-1 text-xs text-white/60 leading-relaxed">
                      {category.subtitle}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/8 flex items-center justify-between text-[11px] font-mono text-white/45">
                    <span>{category.aspectHint}</span>
                    <span className="text-white/75 group-hover:text-[#e0a458] transition-colors">
                      Buka Album →
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
};
