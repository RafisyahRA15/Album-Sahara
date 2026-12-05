import React from 'react';
import {
  Bell,
  Crown,
  Info,
  Keyboard,
  Settings,
  User,
} from 'lucide-react';
import { PageRoute, UserAccount } from '../types';

interface HeaderProps {
  route: PageRoute;
  onNavigate: (route: PageRoute) => void;
  focusMode: boolean;
  user: UserAccount | null;
  onOpenNotifications: () => void;
  onRestartTest: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  route,
  onNavigate,
  focusMode,
  user,
  onOpenNotifications,
  onRestartTest,
}) => {
  const level = user ? Math.floor(user.xp / 250) + 1 : 1;

  return (
    <header className={`mt-header ${focusMode ? 'focus-mode' : ''}`}>
      <div className="mt-header-left">
        <div
          className="mt-logo"
          onClick={() => {
            onNavigate('/');
            onRestartTest();
          }}
          title="monkeytype"
        >
          <svg
            width="36"
            height="24"
            viewBox="0 0 36 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="mt-logo-icon"
          >
            <rect
              x="1"
              y="3"
              width="34"
              height="18"
              rx="4"
              stroke="currentColor"
              strokeWidth="2.2"
            />
            <rect x="6" y="8" width="4" height="3" rx="1" fill="currentColor" />
            <rect x="12" y="8" width="4" height="3" rx="1" fill="currentColor" />
            <rect x="18" y="8" width="4" height="3" rx="1" fill="currentColor" />
            <rect x="24" y="8" width="6" height="3" rx="1" fill="currentColor" />
            <rect x="6" y="13.5" width="5" height="3" rx="1" fill="currentColor" />
            <rect x="13" y="13.5" width="11" height="3" rx="1" fill="currentColor" />
            <rect x="26" y="13.5" width="4" height="3" rx="1" fill="currentColor" />
          </svg>
          <div className="mt-logo-text">
            <span className="mt-logo-sub">monkey see</span>
            <span className="mt-logo-main">monkeytype</span>
          </div>
        </div>

        <nav className={`mt-nav ${focusMode ? 'focus-hidden' : ''}`} aria-label="Primary navigation">
          <button
            className={`icon-btn ${route === '/' ? 'active' : ''}`}
            onClick={() => onNavigate('/')}
            title="Start typing test"
          >
            <Keyboard size={19} />
          </button>
          <button
            className={`icon-btn ${route === '/leaderboards' ? 'active' : ''}`}
            onClick={() => onNavigate('/leaderboards')}
            title="Leaderboards"
          >
            <Crown size={18} />
          </button>
          <button
            className={`icon-btn ${route === '/about' ? 'active' : ''}`}
            onClick={() => onNavigate('/about')}
            title="About"
          >
            <Info size={18} />
          </button>
          <button
            className={`icon-btn ${route === '/settings' ? 'active' : ''}`}
            onClick={() => onNavigate('/settings')}
            title="Settings"
          >
            <Settings size={18} />
          </button>
        </nav>
      </div>

      <div className={`mt-header-right ${focusMode ? 'focus-hidden' : ''}`}>
        <button
          className="icon-btn"
          onClick={onOpenNotifications}
          title="Notifications"
        >
          <Bell size={18} />
        </button>

        <button
          className="user-pill"
          onClick={() => onNavigate('/login')}
          title={user ? `Signed in as ${user.username}` : 'Login / Register'}
          aria-label={user ? `Signed in as ${user.username}` : 'Login / Register'}
        >
          <User size={18} />
          {user && (
            <>
              <span>{user.username}</span>
              <span className="user-level">lvl {level}</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
