import React from 'react';
import { Info } from 'lucide-react';
import { UserAccount } from '../types';

interface AboutPageProps {
  user: UserAccount | null;
}

const WPM_HISTOGRAM = [
  { range: '0-20', count: 12 },
  { range: '20-40', count: 38 },
  { range: '40-60', count: 78 },
  { range: '60-80', count: 100 },
  { range: '80-100', count: 84 },
  { range: '100-120', count: 55 },
  { range: '120-140', count: 31 },
  { range: '140-160', count: 16 },
  { range: '160+', count: 7 },
];

export const AboutPage: React.FC<AboutPageProps> = ({ user }) => {
  return (
    <div className="page-container">
      <h1 className="page-title">
        <Info size={26} style={{ color: 'var(--main-color)' }} />
        About Monkeytype Clone
      </h1>

      <div className="card-box" style={{ lineHeight: 1.7, fontSize: '0.92rem' }}>
        <p style={{ color: 'var(--sub-color)', marginBottom: '0.75rem' }}>
          Inspired by <strong style={{ color: 'var(--text-color)' }}>Monkeytype</strong> (originally created by Miodec on 15th of May, 2020).
          Versi clone ini dibuat dengan tampilan, tema, mode, dan navigasi yang sama persis, ditambah sistem skor khusus:
        </p>
        <ul style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <li>
            <strong style={{ color: 'var(--error-color)' }}>Kesalahan per huruf mengurangi WPM:</strong>{' '}
            Setiap huruf salah yang aktif langsung memotong WPM sesuai penalti yang diatur (default <code>-2.0 WPM</code> per huruf).
          </li>
          <li>
            <strong style={{ color: '#5ec2a6' }}>Backspace huruf yang salah:</strong>{' '}
            Kamu bisa menekan <code>Backspace</code> (bahkan mundur ke kata sebelumnya) untuk menghapus huruf salah dan memulihkan penalti WPM-nya!
          </li>
          <li>
            <strong style={{ color: 'var(--main-color)' }}>Kenaikan WPM per 1 huruf benar:</strong>{' '}
            Saat mengetik, indikator real-time menampilkan berapa <code>+WPM</code> yang naik setiap 1 huruf benar diketik (baik mode Hybrid dinamis maupun mode Fixed per huruf).
          </li>
        </ul>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        <div className="card-box">
          <div style={{ fontSize: '0.8rem', color: 'var(--sub-color)' }}>tests started (local)</div>
          <div style={{ fontSize: '2.2rem', color: 'var(--main-color)', fontWeight: 600 }}>
            {user ? user.testsStarted : 0}
          </div>
        </div>
        <div className="card-box">
          <div style={{ fontSize: '0.8rem', color: 'var(--sub-color)' }}>tests completed (local)</div>
          <div style={{ fontSize: '2.2rem', color: 'var(--main-color)', fontWeight: 600 }}>
            {user ? user.testsCompleted : 0}
          </div>
        </div>
        <div className="card-box">
          <div style={{ fontSize: '0.8rem', color: 'var(--sub-color)' }}>time typing (local)</div>
          <div style={{ fontSize: '2.2rem', color: 'var(--main-color)', fontWeight: 600 }}>
            {user ? `${Math.round(user.timeTypingSeconds)}s` : '0s'}
          </div>
        </div>
      </div>

      {/* WPM Distribution Histogram */}
      <div className="card-box">
        <div style={{ fontSize: '0.9rem', color: 'var(--sub-color)', marginBottom: '1rem' }}>
          Time 60 WPM Distribution (Global Reference)
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem', height: '140px' }}>
          {WPM_HISTOGRAM.map((b) => (
            <div
              key={b.range}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                height: '100%',
                justifyContent: 'flex-end',
                gap: '0.35rem',
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: `${b.count}%`,
                  background: 'var(--main-color)',
                  borderRadius: '4px 4px 0 0',
                  opacity: 0.85,
                }}
              />
              <span style={{ fontSize: '0.68rem', color: 'var(--sub-color)' }}>{b.range}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
