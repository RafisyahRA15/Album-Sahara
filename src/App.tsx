import React, { useEffect, useState } from 'react';
import { Bell, Search, Terminal, X } from 'lucide-react';
import {
  AppSettings,
  PageRoute,
  TestConfig,
  TestResult,
  UserAccount,
} from './types';
import { THEMES, getThemeByName } from './data/themes';
import {
  DEFAULT_SETTINGS,
  loadSettings,
  loadTestConfig,
  loadUserAccount,
  saveSettings,
  saveTestConfig,
  saveUserAccount,
} from './utils/storage';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { TypingTest } from './components/TypingTest';
import { ResultScreen } from './components/ResultScreen';
import { LeaderboardsPage } from './components/LeaderboardsPage';
import { AboutPage } from './components/AboutPage';
import { SettingsPage } from './components/SettingsPage';
import { LoginPage } from './components/LoginPage';

function getInitialRoute(): PageRoute {
  const path = window.location.pathname;
  if (
    path === '/leaderboards' ||
    path === '/about' ||
    path === '/settings' ||
    path === '/login'
  ) {
    return path;
  }
  return '/';
}

export function App() {
  const [route, setRoute] = useState<PageRoute>(getInitialRoute);
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [config, setConfig] = useState<TestConfig>(loadTestConfig);
  const [user, setUser] = useState<UserAccount | null>(loadUserAccount);

  const [showBanner, setShowBanner] = useState(true);
  const [focusMode, setFocusMode] = useState(false);
  const [lastResult, setLastResult] = useState<TestResult | null>(null);
  const [repeatWords, setRepeatWords] = useState<string[] | null>(null);
  const [restartSignal, setRestartSignal] = useState(0);

  // Global modals / drawers
  const [showCommandLine, setShowCommandLine] = useState(false);
  const [cmdSearch, setCmdSearch] = useState('');
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [themeSearch, setThemeSearch] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showCloneModal, setShowCloneModal] = useState(false);
  const [footerModal, setFooterModal] = useState<
    'contact' | 'support' | 'version' | null
  >(null);

  // Apply theme & font CSS variables
  useEffect(() => {
    const t = getThemeByName(settings.theme);
    const root = document.documentElement;
    root.style.setProperty('--bg-color', t.bgColor);
    root.style.setProperty('--main-color', t.mainColor);
    root.style.setProperty('--caret-color', t.caretColor);
    root.style.setProperty('--sub-color', t.subColor);
    root.style.setProperty('--sub-alt-color', t.subAltColor);
    root.style.setProperty('--text-color', t.textColor);
    root.style.setProperty('--error-color', t.errorColor);
    root.style.setProperty('--error-extra-color', t.errorExtraColor);
    root.style.setProperty('--font-family', `'${settings.fontFamily}', monospace`);
  }, [settings.theme, settings.fontFamily]);

  // Browser back/forward support
  useEffect(() => {
    const onPop = () => {
      setRoute(getInitialRoute());
      setLastResult(null);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Global Command Line shortcut: Escape or Ctrl+Shift+P
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showThemePicker) {
          setShowThemePicker(false);
          return;
        }
        if (showNotifications) {
          setShowNotifications(false);
          return;
        }
        if (showCloneModal) {
          setShowCloneModal(false);
          return;
        }
        if (footerModal) {
          setFooterModal(null);
          return;
        }
        setShowCommandLine((s) => !s);
        setCmdSearch('');
      } else if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setShowCommandLine((s) => !s);
        setCmdSearch('');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showThemePicker, showNotifications, showCloneModal, footerModal]);

  const navigate = (nextRoute: PageRoute) => {
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setRoute(nextRoute);
    setFocusMode(false);
    if (nextRoute !== '/') {
      setLastResult(null);
    }
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  };

  const updateConfig = (patch: Partial<TestConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      saveTestConfig(next);
      return next;
    });
  };

  const handleTestComplete = (res: TestResult) => {
    let isPb = false;
    const pbKey = `${res.mode}_${res.modeDetail}`;

    if (user) {
      const prevPb = user.personalBests[pbKey] ?? 0;
      if (res.wpm > prevPb) {
        isPb = true;
      }
      const earnedXp = Math.max(10, Math.round(res.correctChars * 0.6));
      const updatedUser: UserAccount = {
        ...user,
        xp: user.xp + earnedXp,
        testsStarted: user.testsStarted + 1,
        testsCompleted: user.testsCompleted + 1,
        timeTypingSeconds: user.timeTypingSeconds + res.elapsedSeconds,
        personalBests: {
          ...user.personalBests,
          [pbKey]: Math.max(prevPb, res.wpm),
        },
        history: [{ ...res, isPb }, ...user.history].slice(0, 100),
      };
      setUser(updatedUser);
      saveUserAccount(updatedUser);
    }

    setLastResult({ ...res, isPb });
  };

  const handleLogin = (username: string, email: string) => {
    const newUser: UserAccount = {
      username,
      email,
      joinedAt: Date.now(),
      xp: 0,
      testsStarted: 0,
      testsCompleted: 0,
      timeTypingSeconds: 0,
      personalBests: {},
      history: [],
    };
    setUser(newUser);
    saveUserAccount(newUser);
  };

  const handleLogout = () => {
    setUser(null);
    saveUserAccount(null);
  };

  const commandItems = [
    { label: 'Go to Typing Test', action: () => navigate('/') },
    { label: 'Go to Leaderboards', action: () => navigate('/leaderboards') },
    { label: 'Go to About', action: () => navigate('/about') },
    { label: 'Go to Settings', action: () => navigate('/settings') },
    { label: 'Open Clone WPM Rules', action: () => setShowCloneModal(true) },
    { label: 'Switch Mode: Time 15s', action: () => { navigate('/'); updateConfig({ mode: 'time', time: 15 }); } },
    { label: 'Switch Mode: Time 30s', action: () => { navigate('/'); updateConfig({ mode: 'time', time: 30 }); } },
    { label: 'Switch Mode: Words 10', action: () => { navigate('/'); updateConfig({ mode: 'words', words: 10 }); } },
    { label: 'Switch Mode: Words 25', action: () => { navigate('/'); updateConfig({ mode: 'words', words: 25 }); } },
    { label: 'Switch Language: Indonesian', action: () => updateSettings({ language: 'indonesian' }) },
    { label: 'Switch Language: English', action: () => updateSettings({ language: 'english' }) },
    ...THEMES.map((t) => ({
      label: `Theme: ${t.name}`,
      action: () => updateSettings({ theme: t.name }),
    })),
  ].filter((item) => item.label.toLowerCase().includes(cmdSearch.toLowerCase()));

  return (
    <>
      {showBanner && !focusMode && (
        <div className="announcement-bar">
          <span>
            Monkeytype Clone — Aturan khusus aktif: salah huruf kurangi WPM, Backspace huruf salah pulihkan WPM!
          </span>
          <button
            className="close-banner"
            onClick={() => setShowBanner(false)}
            aria-label="Close banner"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <div className="app-shell">
        <Header
          route={route}
          onNavigate={navigate}
          focusMode={focusMode}
          user={user}
          onOpenNotifications={() => setShowNotifications(true)}
          onRestartTest={() => {
            setLastResult(null);
            setRestartSignal((s) => s + 1);
          }}
        />

        <main>
          {route === '/' && lastResult && (
            <ResultScreen
              result={lastResult}
              settings={settings}
              isLoggedIn={Boolean(user)}
              onGoLogin={() => navigate('/login')}
              onNextTest={() => {
                setLastResult(null);
                setRestartSignal((s) => s + 1);
              }}
              onRepeatTest={() => {
                const wordsToRepeat = lastResult.wordHistory.map((w) => w.target);
                setRepeatWords(wordsToRepeat);
                setLastResult(null);
                setRestartSignal((s) => s + 1);
              }}
              onPracticeMissed={(missed) => {
                setRepeatWords(missed);
                setLastResult(null);
                setRestartSignal((s) => s + 1);
              }}
            />
          )}

          {route === '/' && !lastResult && (
            <TypingTest
              config={config}
              settings={settings}
              onUpdateConfig={updateConfig}
              onUpdateSettings={updateSettings}
              onFocusModeChange={setFocusMode}
              onComplete={handleTestComplete}
              onOpenCloneRulesModal={() => setShowCloneModal(true)}
              repeatWordsOverride={repeatWords}
              clearRepeatOverride={() => setRepeatWords(null)}
              restartSignal={restartSignal}
            />
          )}

          {route === '/leaderboards' && <LeaderboardsPage user={user} />}
          {route === '/about' && <AboutPage user={user} />}
          {route === '/settings' && (
            <SettingsPage
              settings={settings}
              onUpdateSettings={updateSettings}
              onResetAll={() => {
                setSettings(DEFAULT_SETTINGS);
                saveSettings(DEFAULT_SETTINGS);
              }}
            />
          )}
          {route === '/login' && (
            <LoginPage user={user} onLogin={handleLogin} onLogout={handleLogout} />
          )}
        </main>

        <Footer
          focusMode={focusMode}
          showKeyTips={settings.showKeyTips}
          themeName={settings.theme}
          onOpenThemePicker={() => {
            setThemeSearch('');
            setShowThemePicker(true);
          }}
          onOpenModal={(m) => setFooterModal(m)}
          onNavigate={navigate}
        />
      </div>

      {/* Command Line Modal */}
      {showCommandLine && (
        <div className="modal-backdrop" onClick={() => setShowCommandLine(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <Terminal size={17} style={{ color: 'var(--main-color)' }} />
              <input
                type="text"
                placeholder="Type a command or search theme..."
                value={cmdSearch}
                onChange={(e) => setCmdSearch(e.target.value)}
                autoFocus
                style={{ width: '100%', padding: '0.45rem 0.65rem' }}
              />
              <button onClick={() => setShowCommandLine(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              {commandItems.slice(0, 18).map((item, idx) => (
                <button
                  key={idx}
                  className="list-option"
                  onClick={() => {
                    item.action();
                    setShowCommandLine(false);
                  }}
                >
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Theme Picker Modal */}
      {showThemePicker && (
        <div className="modal-backdrop" onClick={() => setShowThemePicker(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <Search size={16} style={{ color: 'var(--sub-color)' }} />
              <input
                type="text"
                placeholder="Search themes..."
                value={themeSearch}
                onChange={(e) => setThemeSearch(e.target.value)}
                autoFocus
                style={{ width: '100%', padding: '0.45rem 0.65rem' }}
              />
              <button onClick={() => setShowThemePicker(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              {THEMES.filter((t) =>
                t.name.toLowerCase().includes(themeSearch.toLowerCase())
              ).map((t) => (
                <button
                  key={t.name}
                  className={`list-option ${settings.theme === t.name ? 'active' : ''}`}
                  onClick={() => {
                    updateSettings({ theme: t.name });
                    setShowThemePicker(false);
                  }}
                >
                  <span>{t.name}</span>
                  <span style={{ display: 'flex', gap: '4px' }}>
                    <span style={{ width: 11, height: 11, borderRadius: '50%', background: t.bgColor, border: '1px solid var(--sub-color)' }} />
                    <span style={{ width: 11, height: 11, borderRadius: '50%', background: t.mainColor }} />
                    <span style={{ width: 11, height: 11, borderRadius: '50%', background: t.textColor }} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Clone Rules Modal */}
      {showCloneModal && (
        <div className="modal-backdrop" onClick={() => setShowCloneModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <strong style={{ color: 'var(--main-color)' }}>
                Aturan WPM Clone (Per Huruf & Backspace)
              </strong>
              <button onClick={() => setShowCloneModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ gap: '0.9rem', fontSize: '0.85rem' }}>
              <div>
                <div style={{ marginBottom: '0.35rem', color: 'var(--sub-color)' }}>
                  Mode Perhitungan WPM & Kenaikan per 1 Huruf Benar:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <button
                    className={`secondary-btn ${settings.cloneRules.wpmFormulaMode === 'hybrid' ? 'active' : ''}`}
                    onClick={() =>
                      updateSettings({
                        cloneRules: { ...settings.cloneRules, wpmFormulaMode: 'hybrid' },
                      })
                    }
                  >
                    Hybrid (Dinamis)
                  </button>
                  {[1.0, 1.5, 2.0].map((v) => (
                    <button
                      key={v}
                      className={`secondary-btn ${
                        settings.cloneRules.wpmFormulaMode === 'fixed' &&
                        settings.cloneRules.fixedWpmPerCorrectLetter === v
                          ? 'active'
                          : ''
                      }`}
                      onClick={() =>
                        updateSettings({
                          cloneRules: {
                            ...settings.cloneRules,
                            wpmFormulaMode: 'fixed',
                            fixedWpmPerCorrectLetter: v,
                          },
                        })
                      }
                    >
                      Fixed +{v} WPM / huruf benar
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ marginBottom: '0.35rem', color: 'var(--sub-color)' }}>
                  Penalti Kesalahan per 1 Huruf Salah:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {[0, 1, 2, 3, 5].map((p) => (
                    <button
                      key={p}
                      className={`secondary-btn ${
                        (p === 0 && !settings.cloneRules.enableErrorPenalty) ||
                        (settings.cloneRules.enableErrorPenalty &&
                          settings.cloneRules.errorPenaltyWpm === p)
                          ? 'active'
                          : ''
                      }`}
                      onClick={() =>
                        updateSettings({
                          cloneRules: {
                            ...settings.cloneRules,
                            enableErrorPenalty: p > 0,
                            errorPenaltyWpm: p > 0 ? p : settings.cloneRules.errorPenaltyWpm,
                          },
                        })
                      }
                    >
                      {p === 0 ? 'Off' : `-${p} WPM`}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ marginBottom: '0.35rem', color: 'var(--sub-color)' }}>
                  Backspace Huruf yang Salah:
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button
                    className={`secondary-btn ${settings.cloneRules.backspaceRecovery ? 'active' : ''}`}
                    onClick={() =>
                      updateSettings({
                        cloneRules: { ...settings.cloneRules, backspaceRecovery: true },
                      })
                    }
                  >
                    Pulihkan WPM saat di-backspace
                  </button>
                  <button
                    className={`secondary-btn ${!settings.cloneRules.backspaceRecovery ? 'active' : ''}`}
                    onClick={() =>
                      updateSettings({
                        cloneRules: { ...settings.cloneRules, backspaceRecovery: false },
                      })
                    }
                  >
                    Tetap kurangi WPM
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Drawer */}
      {showNotifications && (
        <div className="drawer-backdrop" onClick={() => setShowNotifications(false)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <strong style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Bell size={18} /> Notifications
              </strong>
              <button onClick={() => setShowNotifications(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="card-box" style={{ fontSize: '0.82rem', color: 'var(--sub-color)' }}>
              <strong style={{ color: 'var(--text-color)', display: 'block', marginBottom: '0.25rem' }}>
                Announcements
              </strong>
              Monkeytype Clone v26.43.0 siap digunakan dan siap di-deploy ke GitHub & Vercel.
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--sub-color)' }}>
              Nothing else to show.
            </div>
          </div>
        </div>
      )}

      {/* Footer Info Modals */}
      {footerModal && (
        <div className="modal-backdrop" onClick={() => setFooterModal(null)}>
          <div className="modal-card" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <strong style={{ textTransform: 'capitalize' }}>{footerModal}</strong>
              <button onClick={() => setFooterModal(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ fontSize: '0.85rem', color: 'var(--sub-color)', lineHeight: 1.6 }}>
              {footerModal === 'contact' && (
                <p>
                  Ini adalah versi clone lokal/personal dari Monkeytype. Kamu bisa
                  menyesuaikan seluruh kode dan men-deploy ke domainmu sendiri via Vercel.
                </p>
              )}
              {footerModal === 'support' && (
                <p>
                  Dukung proyek asli Monkeytype di monkeytype.com atau bagikan hasil
                  mengetikmu!
                </p>
              )}
              {footerModal === 'version' && (
                <p>
                  <strong>v26.43.0-clone</strong> — Termasuk sistem penalti salah huruf,
                  pemulihan backspace, dan indikator +WPM per huruf benar.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
