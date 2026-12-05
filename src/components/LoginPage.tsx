import React, { useState } from 'react';
import { LogOut, User, UserPlus } from 'lucide-react';
import { UserAccount } from '../types';

interface LoginPageProps {
  user: UserAccount | null;
  onLogin: (username: string, email: string) => void;
  onLogout: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ user, onLogin, onLogout }) => {
  const [regUser, setRegUser] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');

  if (user) {
    const level = Math.floor(user.xp / 250) + 1;
    return (
      <div className="page-container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <h1 className="page-title">
            <User size={26} style={{ color: 'var(--main-color)' }} />
            {user.username} <span className="user-level">lvl {level}</span>
          </h1>
          <button className="secondary-btn" onClick={onLogout}>
            <LogOut size={16} /> sign out
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
          <div className="card-box">
            <div style={{ fontSize: '0.78rem', color: 'var(--sub-color)' }}>tests started</div>
            <div style={{ fontSize: '1.8rem', color: 'var(--main-color)' }}>{user.testsStarted}</div>
          </div>
          <div className="card-box">
            <div style={{ fontSize: '0.78rem', color: 'var(--sub-color)' }}>tests completed</div>
            <div style={{ fontSize: '1.8rem', color: 'var(--main-color)' }}>{user.testsCompleted}</div>
          </div>
          <div className="card-box">
            <div style={{ fontSize: '0.78rem', color: 'var(--sub-color)' }}>total xp</div>
            <div style={{ fontSize: '1.8rem', color: 'var(--main-color)' }}>{user.xp}</div>
          </div>
          <div className="card-box">
            <div style={{ fontSize: '0.78rem', color: 'var(--sub-color)' }}>best wpm (all modes)</div>
            <div style={{ fontSize: '1.8rem', color: 'var(--main-color)' }}>
              {Object.values(user.personalBests).length > 0
                ? Math.round(Math.max(...Object.values(user.personalBests)))
                : 0}
            </div>
          </div>
        </div>

        <div className="card-box" style={{ overflowX: 'auto' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: 'var(--sub-color)' }}>
            Recent Test History (Saved Locally)
          </h3>
          {user.history.length === 0 ? (
            <p style={{ color: 'var(--sub-color)', fontSize: '0.85rem' }}>
              Belum ada tes yang selesai. Mulai mengetik di halaman utama!
            </p>
          ) : (
            <table className="mt-table">
              <thead>
                <tr>
                  <th>wpm</th>
                  <th>raw</th>
                  <th>acc</th>
                  <th>consistency</th>
                  <th>mode</th>
                  <th>date</th>
                </tr>
              </thead>
              <tbody>
                {user.history.slice(0, 15).map((h) => (
                  <tr key={h.id}>
                    <td style={{ color: 'var(--main-color)', fontWeight: 600 }}>
                      {Math.round(h.wpm)}
                    </td>
                    <td>{Math.round(h.rawWpm)}</td>
                    <td>{Math.round(h.accuracy)}%</td>
                    <td>{Math.round(h.consistency)}%</td>
                    <td>
                      {h.mode} {h.modeDetail}
                    </td>
                    <td style={{ color: 'var(--sub-color)' }}>
                      {new Date(h.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '2rem', marginTop: '1rem' }}>
        {/* Register */}
        <form
          className="card-box"
          style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
          onSubmit={(e) => {
            e.preventDefault();
            if (!regUser.trim()) return;
            onLogin(regUser.trim(), regEmail.trim() || `${regUser.trim()}@local.test`);
          }}
        >
          <h2 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <UserPlus size={18} /> register
          </h2>
          <input
            type="text"
            placeholder="username"
            required
            value={regUser}
            onChange={(e) => setRegUser(e.target.value)}
            style={{ padding: '0.6rem 0.75rem', background: 'var(--bg-color)' }}
          />
          <input
            type="email"
            placeholder="email"
            value={regEmail}
            onChange={(e) => setRegEmail(e.target.value)}
            style={{ padding: '0.6rem 0.75rem', background: 'var(--bg-color)' }}
          />
          <input
            type="password"
            placeholder="password"
            value={regPass}
            onChange={(e) => setRegPass(e.target.value)}
            style={{ padding: '0.6rem 0.75rem', background: 'var(--bg-color)' }}
          />
          <button type="submit" className="primary-btn">
            sign up
          </button>
        </form>

        {/* Login */}
        <form
          className="card-box"
          style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
          onSubmit={(e) => {
            e.preventDefault();
            const name = loginEmail.split('@')[0] || 'typer';
            onLogin(name, loginEmail || `${name}@local.test`);
          }}
        >
          <h2 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={18} /> login
          </h2>
          <input
            type="text"
            placeholder="username or email"
            required
            value={loginEmail}
            onChange={(e) => setLoginEmail(e.target.value)}
            style={{ padding: '0.6rem 0.75rem', background: 'var(--bg-color)' }}
          />
          <input
            type="password"
            placeholder="password"
            value={loginPass}
            onChange={(e) => setLoginPass(e.target.value)}
            style={{ padding: '0.6rem 0.75rem', background: 'var(--bg-color)' }}
          />
          <button type="submit" className="primary-btn">
            sign in
          </button>
          <span style={{ fontSize: '0.72rem', color: 'var(--sub-color)' }}>
            Data akun, PB, dan riwayat tes disimpan secara lokal di browser (localStorage).
          </span>
        </form>
      </div>
    </div>
  );
};
