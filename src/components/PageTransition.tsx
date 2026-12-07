import React from 'react';
import { Aperture } from 'lucide-react';

interface PageTransitionProps {
  visible: boolean;
  label?: string;
  sublabel?: string;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  visible,
  label = 'Sahara Lenz Studio',
  sublabel = 'Memuat halaman...',
}) => {
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#09090c]/92 backdrop-blur-xl animate-fade-in"
      role="status"
      aria-live="polite"
    >
      {/* Viewfinder corner brackets */}
      <div className="relative flex flex-col items-center px-10 py-10">
        <div className="pointer-events-none absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-[#e0a458]/70 animate-pulse" />
        <div className="pointer-events-none absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-[#e0a458]/70 animate-pulse" />
        <div className="pointer-events-none absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-[#e0a458]/70 animate-pulse" />
        <div className="pointer-events-none absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-[#e0a458]/70 animate-pulse" />

        {/* Concentric Aperture Loader */}
        <div className="relative flex items-center justify-center w-24 h-24 mb-5">
          {/* Outer pulsing ring */}
          <span className="absolute inset-0 rounded-full border border-[#e0a458]/35 animate-ping-slow" />
          {/* Middle dashed camera dial ring */}
          <span className="absolute inset-2 rounded-full border border-dashed border-[#e0a458]/60 animate-spin-slow" />
          {/* Inner glowing core */}
          <div className="relative flex items-center justify-center w-14 h-14 rounded-full bg-[#e0a458]/15 border border-[#e0a458]/50 shadow-[0_0_32px_rgba(224,164,88,0.35)]">
            <Aperture className="w-7 h-7 text-[#e0a458] animate-spin-aperture" />
          </div>
        </div>

        {/* Brand & status text */}
        <p className="font-serif text-2xl font-semibold tracking-wide text-white text-center">
          {label}
        </p>
        <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-[#e0a458] text-center">
          {sublabel}
        </p>

        {/* Shutter sweep progress bar */}
        <div className="mt-5 w-48 h-1 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#e0a458] to-transparent animate-shutter-sweep" />
        </div>
      </div>
    </div>
  );
};
