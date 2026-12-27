import { useState } from 'react';
import { Link } from 'react-router-dom';
import { loadAttempts } from '../lib/storage';

function LineChart({ data }) {
  if (data.length < 2)
    return (
      <div className="text-sm text-gray-400 p-4 text-center">
        Not enough data yet
      </div>
    );
  const w = 500,
    h = 180,
    pad = 30;
  const max = 100;
  const step = (w - pad * 2) / (data.length - 1);
  const pts = data.map((d, i) => [
    pad + i * step,
    pad + (h - pad * 2) * (1 - d.y / max),
  ]);
  const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
      {[0, 25, 50, 75, 100].map((v) => (
        <line
          key={v}
          x1={pad}
          x2={w - pad}
          y1={pad + (h - pad * 2) * (1 - v / max)}
          y2={pad + (h - pad * 2) * (1 - v / max)}
          stroke="currentColor"
          strokeOpacity="0.1"
        />
      ))}
      <path d={path} fill="none" stroke="#3b82f6" strokeWidth="2" />
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r="3.5" fill="#3b82f6" />
      ))}
    </svg>
  );
}

export default function Profile() {
  const [tab, setTab] = useState('full');
  const all = loadAttempts();
  const list = all.filter((a) => a.mode === tab);

  const stats = {
    count: list.length,
    best: list.length ? Math.max(...list.map((a) => a.score)) : 0,
    avg: list.length ? list.reduce((s, a) => s + a.score, 0) / list.length : 0,
    avgAcc: list.length
      ? list.reduce((s, a) => s + a.accuracy, 0) / list.length
      : 0,
    avgTime: list.length
      ? Math.round(list.reduce((s, a) => s + a.timeTakenSec, 0) / list.length)
      : 0,
  };

  const chartData = list.slice(-10).map((a) => ({ y: a.score }));

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mt-4 mb-4">Profile</h1>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab('full')}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            tab === 'full'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          Full Exam
        </button>
        <button
          onClick={() => setTab('rapid')}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            tab === 'rapid'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          Rapid Fire
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
          <div className="text-xs text-gray-500">Attempts</div>
          <div className="text-xl font-bold">{stats.count}</div>
        </div>
        <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
          <div className="text-xs text-gray-500">Best</div>
          <div className="text-xl font-bold">{Math.round(stats.best)}%</div>
        </div>
        <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
          <div className="text-xs text-gray-500">Avg Score</div>
          <div className="text-xl font-bold">{Math.round(stats.avg)}%</div>
        </div>
        <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
          <div className="text-xs text-gray-500">Avg Accuracy</div>
          <div className="text-xl font-bold">{Math.round(stats.avgAcc)}%</div>
        </div>
        <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
          <div className="text-xs text-gray-500">Avg Time</div>
          <div className="text-xl font-bold">{stats.avgTime}s</div>
        </div>
      </div>

      <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-800 mb-6">
        <div className="text-sm font-medium mb-2">Score Trend (last 10)</div>
        <LineChart data={chartData} />
      </div>

      <h2 className="font-semibold mb-2">Attempts</h2>
      {list.length === 0 ? (
        <div className="text-sm text-gray-500 py-8 text-center">
          No attempts yet.
        </div>
      ) : (
        <div className="space-y-2">
          {list
            .slice()
            .reverse()
            .map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800"
              >
                <div>
                  <div className="font-medium">
                    {Math.round(a.score)}% ·{' '}
                    {a.mode === 'full'
                      ? `${a.correct}/${a.total}`
                      : `${a.correct} correct (${a.total} Q)`}
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(a.endedAt).toLocaleString()}
                  </div>
                </div>
                <div className="flex gap-3">
                  <Link
                    to={`/result/${a.id}`}
                    className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Result
                  </Link>
                  {a.mode === 'full' && (
                    <Link
                      to={`/review/${a.id}`}
                      className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Review
                    </Link>
                  )}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}