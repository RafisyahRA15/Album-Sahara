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
            width="40"
            height="24"
            viewBox="-680 -1030 300 180"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
            className="mt-logo-icon"
          >
            <path d="M-650-1030h240c16.6 0 30 13.4 30 30v120c0 16.6-13.4 30-30 30h-240c-16.6 0-30-13.4-30-30v-120c0-16.6 13.4-30 30-30zm0 20c-5.5 0-10 4.5-10 10v120c0 5.5 4.5 10 10 10h240c5.5 0 10-4.5 10-10v-120c0-5.5-4.5-10-10-10h-240zm25 35h35c8.3 0 15 6.7 15 15v50c0 5.5-4.5 10-10 10s-10-4.5-10-10v-45h-20v45c0 5.5-4.5 10-10 10s-10-4.5-10-10v-50c0-8.3 6.7-15 15-15zm75 0h35c8.3 0 15 6.7 15 15v50c0 5.5-4.5 10-10 10s-10-4.5-10-10v-45h-20v45c0 5.5-4.5 10-10 10s-10-4.5-10-10v-50c0-8.3 6.7-15 15-15zm75 0h30c5.5 0 10 4.5 10 10s-4.5 10-10 10h-30c-5.5 0-10-4.5-10-10s4.5-10 10-10zm0 30h30c5.5 0 10 4.5 10 10s-4.5 10-10 10h-30c-5.5 0-10-4.5-10-10s4.5-10 10-10zm0 30h30c5.5 0 10 4.5 10 10s-4.5 10-10 10h-30c-5.5 0-10-4.5-10-10s4.5-10 10-10z" />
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
