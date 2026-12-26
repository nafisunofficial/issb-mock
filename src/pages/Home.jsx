import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { loadAttempts } from '../lib/storage';

export default function Home() {
  const navigate = useNavigate();
  const [attempts] = useState(() =>
    loadAttempts().slice().reverse().slice(0, 5)
  );

  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-3xl font-bold mt-8 mb-2">Mock Test</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">
        Pick a mode to begin.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={() => navigate('/exam/rapid')}
          className="p-6 rounded-xl border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-400 text-left transition"
        >
          <div className="text-2xl font-bold mb-2">⚡ Rapid Fire</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            One question at a time · Finish anytime
          </div>
        </button>
        <button
          onClick={() => navigate('/exam/full')}
          className="p-6 rounded-xl border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-400 text-left transition"
        >
          <div className="text-2xl font-bold mb-2">📋 Full Exam</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            100 questions · 35 minutes
          </div>
        </button>
      </div>

      {attempts.length > 0 && (
        <div className="mt-12">
          <h2 className="text-lg font-semibold mb-3">Recent Attempts</h2>
          <div className="space-y-2">
            {attempts.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800"
              >
                <div>
                  <div className="font-medium">
                    {a.mode === 'full' ? 'Full Exam' : 'Rapid Fire'} ·{' '}
                    {Math.round(a.score)}%
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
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
        </div>
      )}
    </div>
  );
}