import React, { useState } from 'react';
import { RotateCcw, Search, Settings as SettingsIcon } from 'lucide-react';
import { AppSettings, CaretStyle, SoundPack } from '../types';
import { THEMES } from '../data/themes';
import { DEFAULT_SETTINGS } from '../utils/storage';

interface SettingsPageProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetAll: () => void;
}

const FONTS = [
  'Roboto Mono',
  'JetBrains Mono',
  'Fira Code',
  'IBM Plex Mono',
  'Source Code Pro',
  'Space Mono',
  'Inconsolata',
  'Lexend Deca',
];

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  onUpdateSettings,
  onResetAll,
}) => {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const matches = (title: string, desc = '') =>
    !q || title.toLowerCase().includes(q) || desc.toLowerCase().includes(q);

  const updateCloneRules = (patch: Partial<AppSettings['cloneRules']>) => {
    onUpdateSettings({
      cloneRules: {
        ...settings.cloneRules,
        ...patch,
      },
    });
  };

  return (
    <div className="page-container">
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
        <h1 className="page-title">
          <SettingsIcon size={26} style={{ color: 'var(--main-color)' }} />
          Settings
        </h1>
        <div style={{ position: 'relative', minWidth: '240px' }}>
          <Search
            size={15}
            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--sub-color)' }}
          />
          <input
            type="text"
            placeholder="search settings..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ width: '100%', padding: '0.5rem 0.75rem 0.5rem 2rem' }}
          />
        </div>
      </div>

      {/* Quick Category Jump */}
      <div className="settings-nav">
        {['clone rules', 'behavior', 'input', 'sound', 'caret', 'appearance', 'theme', 'danger zone'].map((cat) => (
          <a key={cat} href={`#cat-${cat.replace(' ', '-')}`} className="secondary-btn" style={{ fontSize: '0.78rem' }}>
            {cat}
          </a>
        ))}
      </div>

      {/* 1. Clone Custom Rules */}
      <section id="cat-clone-rules" className="settings-group">
        <h2 className="settings-group-title" style={{ color: 'var(--main-color)' }}>
          clone rules (wpm & backspace)
        </h2>

        {matches('error penalty per letter', 'kesalahan per huruf mengurangi wpm') && (
          <div className="setting-row">
            <div className="setting-info">
              <h4>error penalty per wrong letter</h4>
              <p>Setiap 1 huruf yang salah akan mengurangi WPM sebesar nilai yang dipilih.</p>
            </div>
            <div className="setting-controls">
              <button
                className={`secondary-btn ${!settings.cloneRules.enableErrorPenalty ? 'active' : ''}`}
                onClick={() => updateCloneRules({ enableErrorPenalty: false })}
              >
                off
              </button>
              {[1, 2, 3, 5].map((val) => (
                <button
                  key={val}
                  className={`secondary-btn ${
                    settings.cloneRules.enableErrorPenalty &&
                    settings.cloneRules.errorPenaltyWpm === val
                      ? 'active'
                      : ''
                  }`}
                  onClick={() => updateCloneRules({ enableErrorPenalty: true, errorPenaltyWpm: val })}
                >
                  -{val} wpm
                </button>
              ))}
            </div>
          </div>
        )}

        {matches('backspace error recovery', 'backspace huruf yang salah memulihkan wpm') && (
          <div className="setting-row">
            <div className="setting-info">
              <h4>backspace wrong letter recovery</h4>
              <p>Jika huruf yang salah dihapus dengan Backspace, penalti WPM dipulihkan.</p>
            </div>
            <div className="setting-controls">
              <button
                className={`secondary-btn ${settings.cloneRules.backspaceRecovery ? 'active' : ''}`}
                onClick={() => updateCloneRules({ backspaceRecovery: true })}
              >
                on (100% recover)
              </button>
              <button
                className={`secondary-btn ${!settings.cloneRules.backspaceRecovery ? 'active' : ''}`}
                onClick={() => updateCloneRules({ backspaceRecovery: false })}
              >
                off
              </button>
            </div>
          </div>
        )}

        {matches('wpm gain per correct letter', 'naik berapa wpm ketika 1 huruf benar') && (
          <div className="setting-row">
            <div className="setting-info">
              <h4>wpm calculation & gain per 1 correct letter</h4>
              <p>
                Hybrid: rumus standar WPM (naik dinamis sesuai waktu) dikurangi penalti salah.
                Fixed: setiap 1 huruf benar menambah WPM tetap.
              </p>
            </div>
            <div className="setting-controls">
              <button
                className={`secondary-btn ${settings.cloneRules.wpmFormulaMode === 'hybrid' ? 'active' : ''}`}
                onClick={() => updateCloneRules({ wpmFormulaMode: 'hybrid' })}
              >
                hybrid (dinamis)
              </button>
              {[1.0, 1.5, 2.0].map((gain) => (
                <button
                  key={gain}
                  className={`secondary-btn ${
                    settings.cloneRules.wpmFormulaMode === 'fixed' &&
                    settings.cloneRules.fixedWpmPerCorrectLetter === gain
                      ? 'active'
                      : ''
                  }`}
                  onClick={() =>
                    updateCloneRules({ wpmFormulaMode: 'fixed', fixedWpmPerCorrectLetter: gain })
                  }
                >
                  +{gain} wpm/huruf
                </button>
              ))}
            </div>
          </div>
        )}

        {matches('show keystroke wpm delta', 'tampilkan indikator +wpm -wpm saat mengetik') && (
          <div className="setting-row">
            <div className="setting-info">
              <h4>show keystroke +wpm / -wpm indicator</h4>
              <p>Tampilkan badge perubahan WPM secara langsung saat mengetik atau backspace.</p>
            </div>
            <div className="setting-controls">
              <button
                className={`secondary-btn ${settings.cloneRules.showKeystrokeWpmDelta ? 'active' : ''}`}
                onClick={() => updateCloneRules({ showKeystrokeWpmDelta: true })}
              >
                on
              </button>
              <button
                className={`secondary-btn ${!settings.cloneRules.showKeystrokeWpmDelta ? 'active' : ''}`}
                onClick={() => updateCloneRules({ showKeystrokeWpmDelta: false })}
              >
                off
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 2. Behavior */}
      <section id="cat-behavior" className="settings-group">
        <h2 className="settings-group-title">behavior</h2>
        {matches('quick restart') && (
          <div className="setting-row">
            <div className="setting-info">
              <h4>quick restart</h4>
              <p>Tekan Tab saja untuk langsung mengulang tes, atau Tab + Enter jika off.</p>
            </div>
            <div className="setting-controls">
              {(['off', 'tab'] as const).map((v) => (
                <button
                  key={v}
                  className={`secondary-btn ${settings.quickRestart === v ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ quickRestart: v })}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        )}

        {matches('always show words history') && (
          <div className="setting-row">
            <div className="setting-info">
              <h4>always show words history</h4>
              <p>Otomatis menampilkan riwayat kata di layar hasil tes.</p>
            </div>
            <div className="setting-controls">
              {[false, true].map((v) => (
                <button
                  key={String(v)}
                  className={`secondary-btn ${settings.alwaysShowWordsHistory === v ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ alwaysShowWordsHistory: v })}
                >
                  {v ? 'on' : 'off'}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 3. Input */}
      <section id="cat-input" className="settings-group">
        <h2 className="settings-group-title">input</h2>
        {matches('freedom mode', 'backspace previous word') && (
          <div className="setting-row">
            <div className="setting-info">
              <h4>freedom mode (backspace kata sebelumnya)</h4>
              <p>Izinkan menekan Backspace untuk kembali ke kata sebelumnya dan memperbaiki huruf salah.</p>
            </div>
            <div className="setting-controls">
              {[false, true].map((v) => (
                <button
                  key={String(v)}
                  className={`secondary-btn ${settings.freedomMode === v ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ freedomMode: v })}
                >
                  {v ? 'on' : 'off'}
                </button>
              ))}
            </div>
          </div>
        )}

        {matches('stop on error') && (
          <div className="setting-row">
            <div className="setting-info">
              <h4>stop on error</h4>
              <p>Mencegah kursor maju jika huruf yang diketik salah.</p>
            </div>
            <div className="setting-controls">
              {(['off', 'letter'] as const).map((v) => (
                <button
                  key={v}
                  className={`secondary-btn ${settings.stopOnError === v ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ stopOnError: v })}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 4. Sound */}
      <section id="cat-sound" className="settings-group">
        <h2 className="settings-group-title">sound</h2>
        {matches('play sound on click') && (
          <div className="setting-row">
            <div className="setting-info">
              <h4>play sound on click</h4>
              <p>Suara keyboard mekanikal sintetis (Web Audio API).</p>
            </div>
            <div className="setting-controls">
              {(['off', 'cherrymx', 'nk creams', 'typewriter', 'osu', 'beep'] as SoundPack[]).map((s) => (
                <button
                  key={s}
                  className={`secondary-btn ${settings.soundOnClick === s ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ soundOnClick: s })}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 5. Caret */}
      <section id="cat-caret" className="settings-group">
        <h2 className="settings-group-title">caret</h2>
        {matches('smooth caret') && (
          <div className="setting-row">
            <div className="setting-info">
              <h4>smooth caret</h4>
              <p>Animasi pergerakan kursor ketik antar huruf.</p>
            </div>
            <div className="setting-controls">
              {(['off', 'slow', 'medium', 'fast'] as const).map((v) => (
                <button
                  key={v}
                  className={`secondary-btn ${settings.smoothCaret === v ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ smoothCaret: v })}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        )}

        {matches('caret style') && (
          <div className="setting-row">
            <div className="setting-info">
              <h4>caret style</h4>
              <p>Bentuk kursor saat mengetik.</p>
            </div>
            <div className="setting-controls">
              {(['off', 'default', 'block', 'outline', 'underline'] as CaretStyle[]).map((v) => (
                <button
                  key={v}
                  className={`secondary-btn ${settings.caretStyle === v ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ caretStyle: v })}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 6. Appearance */}
      <section id="cat-appearance" className="settings-group">
        <h2 className="settings-group-title">appearance</h2>
        {matches('font size') && (
          <div className="setting-row">
            <div className="setting-info">
              <h4>font size</h4>
              <p>Ukuran huruf di area tes.</p>
            </div>
            <div className="setting-controls">
              {[1, 1.25, 1.5, 2].map((sz) => (
                <button
                  key={sz}
                  className={`secondary-btn ${settings.fontSize === sz ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ fontSize: sz })}
                >
                  {sz}x
                </button>
              ))}
            </div>
          </div>
        )}

        {matches('font family') && (
          <div className="setting-row">
            <div className="setting-info">
              <h4>font family</h4>
              <p>Jenis huruf monospace untuk tampilan tes.</p>
            </div>
            <div className="setting-controls">
              {FONTS.map((f) => (
                <button
                  key={f}
                  className={`secondary-btn ${settings.fontFamily === f ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ fontFamily: f })}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        )}

        {matches('typing speed unit') && (
          <div className="setting-row">
            <div className="setting-info">
              <h4>typing speed unit</h4>
              <p>Satuan kecepatan ketik (WPM / CPM / WPS).</p>
            </div>
            <div className="setting-controls">
              {(['wpm', 'cpm', 'wps'] as const).map((u) => (
                <button
                  key={u}
                  className={`secondary-btn ${settings.typingSpeedUnit === u ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ typingSpeedUnit: u })}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 7. Theme */}
      <section id="cat-theme" className="settings-group">
        <h2 className="settings-group-title">theme</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '0.6rem' }}>
          {THEMES.filter((t) => matches(t.name)).map((t) => (
            <button
              key={t.name}
              onClick={() => onUpdateSettings({ theme: t.name })}
              style={{
                background: t.bgColor,
                color: t.textColor,
                border:
                  settings.theme === t.name
                    ? `2px solid ${t.mainColor}`
                    : '2px solid transparent',
                borderRadius: '0.5rem',
                padding: '0.6rem 0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.82rem',
              }}
            >
              <span>{t.name}</span>
              <span style={{ display: 'flex', gap: '3px' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: t.mainColor }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: t.subColor }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: t.errorColor }} />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 8. Danger Zone */}
      <section id="cat-danger-zone" className="settings-group">
        <h2 className="settings-group-title" style={{ color: 'var(--error-color)' }}>
          danger zone
        </h2>
        <div className="setting-row">
          <div className="setting-info">
            <h4>reset settings</h4>
            <p>Kembalikan semua pengaturan ke default awal ({DEFAULT_SETTINGS.theme}).</p>
          </div>
          <div className="setting-controls">
            <button
              className="secondary-btn"
              style={{ color: 'var(--error-color)' }}
              onClick={onResetAll}
            >
              <RotateCcw size={15} /> reset settings
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
