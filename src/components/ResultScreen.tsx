import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Crown,
  Eye,
  Play,
  RotateCcw,
  Square,
} from 'lucide-react';
import { AppSettings, TestResult } from '../types';
import { formatSpeedUnit } from '../utils/wpmEngine';

interface ResultScreenProps {
  result: TestResult;
  settings: AppSettings;
  onNextTest: () => void;
  onRepeatTest: () => void;
  onPracticeMissed: (missedWords: string[]) => void;
  onGoLogin: () => void;
  isLoggedIn: boolean;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  result,
  settings,
  onNextTest,
  onRepeatTest,
  onPracticeMissed,
  onGoLogin,
  isLoggedIn,
}) => {
  const [showWordsHistory, setShowWordsHistory] = useState(
    settings.alwaysShowWordsHistory
  );
  const [showRaw, setShowRaw] = useState(true);
  const [showBurst, setShowBurst] = useState(false);
  const [showErrors, setShowErrors] = useState(true);
  const [startAtZero, setStartAtZero] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  // Replay state
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayText, setReplayText] = useState('');

  useEffect(() => {
    if (!isReplaying) return;
    if (result.replayEvents.length === 0) {
      setIsReplaying(false);
      return;
    }

    setReplayText('');
    const timers: number[] = [];
    let buffer = '';

    result.replayEvents.forEach((ev, idx) => {
      const id = window.setTimeout(() => {
        if (ev.key === 'Backspace') {
          buffer = buffer.slice(0, -1);
        } else if (ev.key === ' ') {
          buffer += ' ';
        } else if (ev.key.length === 1) {
          buffer += ev.key;
        }
        setReplayText(buffer);
        if (idx === result.replayEvents.length - 1) {
          setIsReplaying(false);
        }
      }, ev.t);
      timers.push(id);
    });

    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, [isReplaying, result.replayEvents]);

  const missedWords = Array.from(
    new Set(result.wordHistory.filter((w) => w.hasError).map((w) => w.target))
  );

  // SVG Chart computations
  const points = result.chartData.length > 0
    ? result.chartData
    : [{ second: 1, wpm: result.wpm, raw: result.rawWpm, burst: result.rawWpm, errors: result.incorrectChars }];

  const chartW = 720;
  const chartH = 190;
  const padL = 38;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const allVals = points.flatMap((p) => {
    const arr = [p.wpm];
    if (showRaw) arr.push(p.raw);
    if (showBurst) arr.push(p.burst);
    return arr;
  });

  const minVal = startAtZero ? 0 : Math.max(0, Math.floor(Math.min(...allVals) / 10) * 10 - 10);
  const maxVal = Math.max(minVal + 20, Math.ceil(Math.max(...allVals) / 10) * 10 + 10);

  const getX = (i: number) =>
    points.length <= 1 ? padL + innerW / 2 : padL + (i / (points.length - 1)) * innerW;

  const getY = (val: number) =>
    padT + innerH - ((val - minVal) / (maxVal - minVal || 1)) * innerH;

  const buildPath = (getter: (p: (typeof points)[0]) => number) =>
    points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(getter(p)).toFixed(1)}`)
      .join(' ');

  const handleCopySummary = () => {
    const summary = `Monkeytype Clone | ${result.mode} ${result.modeDetail} (${result.language}) | WPM: ${Math.round(result.wpm)} | Raw: ${Math.round(result.rawWpm)} | Acc: ${result.accuracy.toFixed(1)}% | Cons: ${result.consistency.toFixed(0)}% | Backspaced Errors: ${result.backspacedErrors}`;
    navigator.clipboard.writeText(summary).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  };

  const unitLabel = settings.typingSpeedUnit;

  return (
    <div className="result-screen">
      <div className="result-top-grid">
        <div className="result-primary-stats">
          <div className="result-stat-big">
            <div className="label">
              <span>{unitLabel}</span>
              {result.isPb && (
                <span className="pb-badge">
                  <Crown size={12} /> NEW PB
                </span>
              )}
            </div>
            <div className="value">
              {formatSpeedUnit(result.wpm, unitLabel, settings.alwaysShowDecimal)}
            </div>
          </div>

          <div className="result-stat-big">
            <div className="label">acc</div>
            <div className="value">
              {settings.alwaysShowDecimal
                ? `${result.accuracy.toFixed(1)}%`
                : `${Math.round(result.accuracy)}%`}
            </div>
          </div>
        </div>

        <div className="result-chart-card">
          <div className="result-chart-controls">
            <button
              className={startAtZero ? 'active' : ''}
              onClick={() => setStartAtZero((s) => !s)}
            >
              scale
            </button>
            <button
              className={showRaw ? 'active' : ''}
              onClick={() => setShowRaw((s) => !s)}
            >
              raw
            </button>
            <button
              className={showBurst ? 'active' : ''}
              onClick={() => setShowBurst((s) => !s)}
            >
              burst
            </button>
            <button
              className={showErrors ? 'active' : ''}
              onClick={() => setShowErrors((s) => !s)}
            >
              errors
            </button>
          </div>

          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            style={{ width: '100%', height: 'auto', overflow: 'visible' }}
          >
            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
              const y = padT + t * innerH;
              const val = Math.round(maxVal - t * (maxVal - minVal));
              return (
                <g key={idx}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={chartW - padR}
                    y2={y}
                    stroke="var(--bg-color)"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fill="var(--sub-color)"
                    fontSize="10"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Raw line */}
            {showRaw && (
              <path
                d={buildPath((p) => p.raw)}
                fill="none"
                stroke="var(--sub-color)"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
            )}

            {/* Burst line */}
            {showBurst && (
              <path
                d={buildPath((p) => p.burst)}
                fill="none"
                stroke="var(--text-color)"
                strokeWidth="1.5"
                opacity="0.55"
              />
            )}

            {/* Main WPM line */}
            <path
              d={buildPath((p) => p.wpm)}
              fill="none"
              stroke="var(--main-color)"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Data points & hover */}
            {points.map((p, i) => {
              const cx = getX(i);
              const cy = getY(p.wpm);
              return (
                <g
                  key={i}
                  onMouseEnter={() => setHoverIdx(i)}
                  onMouseLeave={() => setHoverIdx(null)}
                  style={{ cursor: 'crosshair' }}
                >
                  <circle cx={cx} cy={cy} r={hoverIdx === i ? 5 : 2.5} fill="var(--main-color)" />
                  {showErrors && p.errors > 0 && (
                    <text
                      x={cx}
                      y={chartH - 8}
                      textAnchor="middle"
                      fill="var(--error-color)"
                      fontSize="11"
                      fontWeight="700"
                    >
                      ×
                    </text>
                  )}
                  <text
                    x={cx}
                    y={chartH - 2}
                    textAnchor="middle"
                    fill="var(--sub-color)"
                    fontSize="9"
                  >
                    {points.length <= 15 || i % Math.ceil(points.length / 10) === 0
                      ? p.second
                      : ''}
                  </text>
                </g>
              );
            })}
          </svg>

          {hoverIdx !== null && points[hoverIdx] && (
            <div
              style={{
                position: 'absolute',
                top: 10,
                left: 14,
                fontSize: '0.75rem',
                background: 'var(--bg-color)',
                padding: '0.35rem 0.6rem',
                borderRadius: '4px',
                border: '1px solid var(--sub-color)',
              }}
            >
              <strong>{points[hoverIdx].second}s</strong> — wpm:{' '}
              <span style={{ color: 'var(--main-color)' }}>
                {Math.round(points[hoverIdx].wpm)}
              </span>{' '}
              | raw: {Math.round(points[hoverIdx].raw)} | errors:{' '}
              <span style={{ color: 'var(--error-color)' }}>
                {points[hoverIdx].errors}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Metrics */}
      <div className="result-bottom-stats">
        <div className="result-mini-stat">
          <div className="label">test type</div>
          <div className="value" style={{ fontSize: '1.05rem' }}>
            {result.mode} {result.modeDetail}
          </div>
          <div className="sub">
            {result.language}
            {result.punctuation ? ' · punct' : ''}
            {result.numbers ? ' · num' : ''}
          </div>
        </div>

        <div className="result-mini-stat">
          <div className="label">raw</div>
          <div className="value">
            {formatSpeedUnit(result.rawWpm, unitLabel, settings.alwaysShowDecimal)}
          </div>
        </div>

        <div className="result-mini-stat">
          <div className="label">characters</div>
          <div className="value" style={{ fontSize: '1.15rem' }}>
            {result.correctChars}/
            <span style={{ color: 'var(--error-color)' }}>{result.incorrectChars}</span>/
            {result.extraChars}/{result.missedChars}
          </div>
          <div className="sub">correct/err/extra/miss</div>
        </div>

        <div className="result-mini-stat">
          <div className="label">consistency</div>
          <div className="value">{Math.round(result.consistency)}%</div>
        </div>

        <div className="result-mini-stat">
          <div className="label">time</div>
          <div className="value">{result.elapsedSeconds.toFixed(1)}s</div>
        </div>
      </div>

      {/* Clone Custom Rules Breakdown */}
      <div className="clone-breakdown-card">
        <div>
          <span style={{ color: 'var(--sub-color)' }}>base wpm: </span>
          <strong>{Math.round(result.baseWpm)}</strong>
        </div>
        <div>
          <span style={{ color: 'var(--sub-color)' }}>naik / 1 huruf benar: </span>
          <strong style={{ color: 'var(--main-color)' }}>
            +{result.avgGainPerCorrectLetter.toFixed(2)} wpm
          </strong>
        </div>
        <div>
          <span style={{ color: 'var(--sub-color)' }}>penalti kesalahan tersisa: </span>
          <strong style={{ color: 'var(--error-color)' }}>
            -{result.totalPenaltyWpm.toFixed(1)} wpm
          </strong>
        </div>
        <div>
          <span style={{ color: 'var(--sub-color)' }}>huruf salah di-backspace: </span>
          <strong style={{ color: '#5ec2a6' }}>
            {result.backspacedErrors} huruf
          </strong>
        </div>
      </div>

      {result.quoteAuthor && (
        <div style={{ textAlign: 'center', fontSize: '0.82rem', color: 'var(--sub-color)' }}>
          Quote by <strong style={{ color: 'var(--text-color)' }}>{result.quoteAuthor}</strong>
        </div>
      )}

      {!isLoggedIn && (
        <div style={{ textAlign: 'center', fontSize: '0.82rem', color: 'var(--sub-color)' }}>
          <button
            onClick={onGoLogin}
            style={{ color: 'var(--main-color)', textDecoration: 'underline' }}
          >
            Sign in
          </button>{' '}
          to save your result & appear on the local leaderboard.
        </div>
      )}

      {/* Action Buttons */}
      <div className="result-actions">
        <button className="result-action-btn" onClick={onNextTest} title="Next test (Tab)">
          <ArrowRight size={18} /> next test
        </button>
        <button className="result-action-btn" onClick={onRepeatTest} title="Repeat same words">
          <RotateCcw size={18} /> repeat test
        </button>
        {missedWords.length > 0 && (
          <button
            className="result-action-btn"
            onClick={() => onPracticeMissed(missedWords)}
            title="Practice words with errors"
          >
            <AlertTriangle size={18} /> practice missed ({missedWords.length})
          </button>
        )}
        <button
          className="result-action-btn"
          onClick={() => setShowWordsHistory((s) => !s)}
        >
          <Eye size={18} /> {showWordsHistory ? 'hide' : 'show'} words history
        </button>
        <button
          className="result-action-btn"
          onClick={() => setIsReplaying((r) => !r)}
        >
          {isReplaying ? <Square size={16} /> : <Play size={16} />}
          {isReplaying ? 'stop replay' : 'watch replay'}
        </button>
        <button className="result-action-btn" onClick={handleCopySummary}>
          {copied ? <Check size={18} /> : <Copy size={18} />}
          {copied ? 'copied!' : 'copy summary'}
        </button>
      </div>

      {isReplaying && (
        <div className="card-box" style={{ fontSize: '1rem', lineHeight: 1.6 }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--main-color)', marginBottom: '0.4rem' }}>
            Replaying your keystrokes...
          </div>
          <div style={{ minHeight: '2rem', color: 'var(--text-color)' }}>
            {replayText}
            <span style={{ color: 'var(--main-color)' }}>|</span>
          </div>
        </div>
      )}

      {showWordsHistory && (
        <div className="word-history-panel">
          {result.wordHistory.map((item, idx) => (
            <span key={idx} style={{ display: 'inline-flex' }}>
              {item.target.split('').map((ch, cIdx) => {
                const typedCh = item.typed[cIdx];
                let color = 'var(--sub-color)';
                if (typedCh !== undefined) {
                  color = typedCh === ch ? 'var(--text-color)' : 'var(--error-color)';
                }
                return (
                  <span key={cIdx} style={{ color }}>
                    {ch}
                  </span>
                );
              })}
              {item.typed.length > item.target.length && (
                <span style={{ color: 'var(--error-extra-color)' }}>
                  {item.typed.slice(item.target.length)}
                </span>
              )}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
