import React, { useEffect, useState } from 'react';
import { Aperture, Eye, EyeOff, Lock, Mail, ExternalLink, Smartphone, Monitor } from 'lucide-react';
import { signInAdmin } from '../lib/storageService';
import { isSupabaseConfigured } from '../lib/supabase';
import { AdminUser } from '../types/pose';

interface LoginPageProps {
  onLoginSuccess: (user: AdminUser) => void;
  sessionNotice?: string | null;
}

function detectIsMobileDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const isMobileUA =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
  const isPortraitOrNarrow = window.matchMedia(
    '(max-width: 767px), (orientation: portrait)'
  ).matches;
  return isMobileUA ? isPortraitOrNarrow || window.innerWidth < 1024 : isPortraitOrNarrow;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onLoginSuccess,
  sessionNotice,
}) => {
  const [isMobileView, setIsMobileView] = useState<boolean>(() =>
    detectIsMobileDevice()
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const updateDeviceView = () => {
      setIsMobileView(detectIsMobileDevice());
    };
    window.addEventListener('resize', updateDeviceView);
    window.addEventListener('orientationchange', updateDeviceView);
    return () => {
      window.removeEventListener('resize', updateDeviceView);
      window.removeEventListener('orientationchange', updateDeviceView);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user = await signInAdmin(email, password, rememberMe);
      onLoginSuccess(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk ke dashboard.');
    } finally {
      setLoading(false);
    }
  };

  const bgImage = isMobileView ? '/images/bg-mobile.jpg' : '/images/bg-desktop.jpg';

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex items-center justify-center p-4 sm:p-6 animate-page-enter">
      {/* Device-aware full-bleed background (16:9 for PC/Laptop, 9:16 for Mobile) */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-500 scale-[1.01]"
        style={{ backgroundImage: `url('${bgImage}')` }}
        aria-hidden="true"
      />

      {/* Subtle dark vignette overlay for readability while keeping collage visible */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/65"
        aria-hidden="true"
      />

      {/* Top subtle Sahara Lenz & device indicator */}
      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between text-xs text-white/80">
        <a
          href="https://sahara-lenz.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-black/45 backdrop-blur-md border border-white/15 px-3.5 py-1.5 hover:bg-black/65 transition"
        >
          <Aperture className="w-3.5 h-3.5 text-[#e0a458]" />
          <span className="font-medium tracking-wide">Sahara Lenz Studio</span>
          <ExternalLink className="w-3 h-3 opacity-70" />
        </a>

        <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15 px-3 py-1.5 font-mono text-[11px] text-white/75">
          {isMobileView ? (
            <>
              <Smartphone className="w-3.5 h-3.5 text-[#e0a458]" />
              <span>9:16 Mobile BG</span>
            </>
          ) : (
            <>
              <Monitor className="w-3.5 h-3.5 text-[#e0a458]" />
              <span>16:9 Desktop BG</span>
            </>
          )}
        </div>
      </div>

      {/* Glassmorphism Admin Login Card (matching reference UI) */}
      <div className="relative z-10 w-full max-w-[390px] rounded-2xl bg-[#181b20]/55 backdrop-blur-xl border border-white/25 shadow-[0_24px_64px_rgba(0,0,0,0.65)] p-7 sm:p-8 text-white">
        <div className="text-center mb-7">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#e0a458] mb-2">
            Admin Vault • Pose Reference
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-white">Login</h1>
          <p className="text-xs text-white/70 mt-1.5">
            Masuk khusus admin Sahara Lenz
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {sessionNotice && !error && (
            <div className="rounded-xl bg-amber-500/20 border border-amber-400/40 px-3.5 py-2.5 text-xs text-amber-100 text-center">
              {sessionNotice}
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-500/20 border border-red-400/40 px-3.5 py-2.5 text-xs text-red-100 text-center">
              {error}
            </div>
          )}

          {/* Email / Username input */}
          <div className="relative">
            <Mail className="w-4 h-4 text-white/60 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={
                isSupabaseConfigured ? 'Email admin Supabase' : 'Username / Email admin'
              }
              className="w-full rounded-full bg-white/10 border border-white/30 pl-11 pr-4 py-3 text-sm text-white placeholder:text-white/60 focus:outline-none focus:border-white/70 focus:bg-white/15 transition"
            />
          </div>

          {/* Password input */}
          <div className="relative">
            <Lock className="w-4 h-4 text-white/60 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-full bg-white/10 border border-white/30 pl-11 pr-11 py-3 text-sm text-white placeholder:text-white/60 focus:outline-none focus:border-white/70 focus:bg-white/15 transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/65 hover:text-white p-1 transition"
              aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Remember me row */}
          <div className="flex items-center justify-between text-xs px-1 pt-0.5">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none text-white/85">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-white/40 bg-white/10 accent-white cursor-pointer"
              />
              <span>Remember me</span>
            </label>
            <span className="text-white/60 font-mono text-[11px]">Admin Only</span>
          </div>

          {/* White pill Login button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 rounded-full bg-white text-neutral-950 font-semibold text-sm py-3 shadow-lg hover:bg-neutral-100 active:scale-[0.97] transition-all duration-200 disabled:opacity-85 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Aperture className="w-4 h-4 animate-spin-aperture text-neutral-900" />
                <span>Memeriksa akses...</span>
              </>
            ) : (
              'Login'
            )}
          </button>
        </form>

        {!isSupabaseConfigured && (
          <div className="mt-5 rounded-xl bg-amber-500/15 border border-amber-300/30 px-3.5 py-2.5 text-[11px] text-amber-100/90 leading-relaxed text-center">
            <strong className="font-semibold">Mode Preview Lokal:</strong> Supabase{' '}
            <code className="font-mono text-[10px]">.env</code> belum diisi. Anda bisa
            langsung login dengan email &amp; password apa saja untuk mencoba web album.
          </div>
        )}
      </div>
    </div>
  );
};
