import React, { useMemo, useState } from 'react';
import { Crown } from 'lucide-react';
import { LeaderboardEntry, UserAccount } from '../types';

interface LeaderboardsPageProps {
  user: UserAccount | null;
}

const SEED_ENTRIES: Omit<LeaderboardEntry, 'rank'>[] = [
  { name: 'rocket_fingers', wpm: 248.4, accuracy: 99.2, raw: 251.0, consistency: 91, date: '05 Dec 2026', badge: 'WR' },
  { name: 'serika_enjoyer', wpm: 234.1, accuracy: 98.7, raw: 239.4, consistency: 89, date: '05 Dec 2026', badge: 'PRO' },
  { name: 'azka_type', wpm: 219.6, accuracy: 98.1, raw: 224.0, consistency: 87, date: '04 Dec 2026' },
  { name: 'mechanical_thock', wpm: 205.3, accuracy: 97.5, raw: 211.2, consistency: 85, date: '04 Dec 2026' },
  { name: 'cherry_mx_red', wpm: 192.0, accuracy: 99.0, raw: 194.5, consistency: 88, date: '03 Dec 2026' },
  { name: 'keycap_collector', wpm: 181.4, accuracy: 96.8, raw: 189.0, consistency: 82, date: '03 Dec 2026' },
  { name: 'ctrl_backspace', wpm: 173.2, accuracy: 97.2, raw: 178.8, consistency: 84, date: '02 Dec 2026' },
  { name: 'nord_minimal', wpm: 164.5, accuracy: 98.4, raw: 168.0, consistency: 86, date: '01 Dec 2026' },
  { name: 'vim_motion', wpm: 155.8, accuracy: 96.1, raw: 163.2, consistency: 79, date: '30 Nov 2026' },
  { name: 'qwerty_warrior', wpm: 146.2, accuracy: 95.8, raw: 154.0, consistency: 78, date: '29 Nov 2026' },
];

export const LeaderboardsPage: React.FC<LeaderboardsPageProps> = ({ user }) => {
  const [boardType, setBoardType] = useState<'all-time' | 'weekly' | 'daily'>('all-time');
  const [modeFilter, setModeFilter] = useState<'time 15' | 'time 60'>('time 15');

  const rows = useMemo(() => {
    const scale = modeFilter === 'time 60' ? 0.91 : 1;
    const base = SEED_ENTRIES.map((e) => ({
      ...e,
      wpm: Number((e.wpm * scale).toFixed(1)),
      raw: Number((e.raw * scale).toFixed(1)),
    }));

    if (user) {
      const pbKey = modeFilter === 'time 15' ? 'time_15' : 'time_60';
      const userBest = user.personalBests[pbKey];
      if (userBest && userBest > 0) {
        const matchingResult = user.history.find(
          (h) => `${h.mode}_${h.modeDetail}` === pbKey.replace('_', '_') && Math.round(h.wpm) === Math.round(userBest)
        );
        base.push({
          name: user.username,
          wpm: Number(userBest.toFixed(1)),
          accuracy: matchingResult ? Number(matchingResult.accuracy.toFixed(1)) : 98.0,
          raw: matchingResult ? Number(matchingResult.rawWpm.toFixed(1)) : Number((userBest + 3).toFixed(1)),
          consistency: matchingResult ? Math.round(matchingResult.consistency) : 85,
          date: 'Today',
          badge: 'YOU',
          isCurrentUser: true,
        });
      }
    }

    return base
      .sort((a, b) => b.wpm - a.wpm)
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }));
  }, [modeFilter, user]);

  return (
    <div className="page-container">
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
        <h1 className="page-title">
          <Crown size={26} style={{ color: 'var(--main-color)' }} />
          Leaderboards
        </h1>
        <span style={{ fontSize: '0.8rem', color: 'var(--sub-color)' }}>
          {boardType} english · local + seeded rankings
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {(['all-time', 'weekly', 'daily'] as const).map((t) => (
            <button
              key={t}
              className={`secondary-btn ${boardType === t ? 'active' : ''}`}
              onClick={() => setBoardType(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {(['time 15', 'time 60'] as const).map((m) => (
            <button
              key={m}
              className={`secondary-btn ${modeFilter === m ? 'active' : ''}`}
              onClick={() => setModeFilter(m)}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="card-box" style={{ overflowX: 'auto' }}>
        <table className="mt-table">
          <thead>
            <tr>
              <th>#</th>
              <th>name</th>
              <th>wpm</th>
              <th>accuracy</th>
              <th>raw</th>
              <th>consistency</th>
              <th>date</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.rank}-${row.name}`} className={row.isCurrentUser ? 'is-me' : ''}>
                <td>
                  {row.rank === 1 ? (
                    <Crown size={15} style={{ color: 'var(--main-color)' }} />
                  ) : (
                    row.rank
                  )}
                </td>
                <td>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                    {row.name}
                    {row.badge && (
                      <span
                        style={{
                          fontSize: '0.68rem',
                          background: 'var(--bg-color)',
                          color: 'var(--main-color)',
                          padding: '0.1rem 0.35rem',
                          borderRadius: '4px',
                        }}
                      >
                        {row.badge}
                      </span>
                    )}
                  </span>
                </td>
                <td style={{ color: 'var(--main-color)', fontWeight: 600 }}>{row.wpm}</td>
                <td>{row.accuracy}%</td>
                <td>{row.raw}</td>
                <td>{row.consistency}%</td>
                <td style={{ color: 'var(--sub-color)' }}>{row.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
