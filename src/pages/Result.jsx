import { Link, useParams, useNavigate } from 'react-router-dom';
import { getAttempt } from '../lib/storage';

function fmt(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function Result() {
  const { id } = useParams();
  const navigate = useNavigate();
  const attempt = getAttempt(id);

  if (!attempt) {
    return (
      <div className="max-w-2xl mx-auto p-8 text-center">
        <p className="mb-4">Attempt not found.</p>
        <button
          onClick={() => navigate('/')}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg"
        >
          Go Home
        </button>
      </div>
    );
  }

  const total = attempt.total || 0;
  const avgTimePerQ =
    total > 0 ? Math.round(attempt.timeTakenSec / total) : 0;

  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="text-center mt-8 mb-8">
        <h1 className="text-2xl font-bold mb-2">
          {attempt.mode === 'full' ? 'Full Exam' : 'Rapid Fire'} — Result
        </h1>
        <div className="text-6xl font-bold text-blue-600 dark:text-blue-400 my-4">
          {Math.round(attempt.score)}%
        </div>
        {attempt.mode === 'full' ? (
          <div className="text-gray-500 dark:text-gray-400">
            {attempt.correct} / {total} correct
          </div>
        ) : (
          <div className="text-gray-500 dark:text-gray-400">
            {attempt.correct} correct · {total} questions
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3 mb-8">
        <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-900 text-center">
          <div className="text-2xl font-bold text-green-700 dark:text-green-400">
            {attempt.correct}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Correct</div>
        </div>
        <div className="p-4 rounded-lg bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-900 text-center">
          <div className="text-2xl font-bold text-red-700 dark:text-red-400">
            {attempt.incorrect}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Incorrect</div>
        </div>
        <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-center">
          <div className="text-2xl font-bold text-gray-700 dark:text-gray-400">
            {attempt.unattempted}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Unattempted</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-8 text-sm">
        <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
          <div className="text-gray-500 dark:text-gray-400">Accuracy</div>
          <div className="font-bold text-lg">{Math.round(attempt.accuracy)}%</div>
        </div>
        <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
          <div className="text-gray-500 dark:text-gray-400">Time taken</div>
          <div className="font-bold text-lg">{fmt(attempt.timeTakenSec)}</div>
        </div>
        <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
          <div className="text-gray-500 dark:text-gray-400">Avg time / Q</div>
          <div className="font-bold text-lg">{avgTimePerQ}s</div>
        </div>
        <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
          <div className="text-gray-500 dark:text-gray-400">Mode</div>
          <div className="font-bold text-lg">
            {attempt.mode === 'full' ? 'Full' : 'Rapid'}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          to="/"
          className="px-6 py-3 rounded-lg border border-gray-300 dark:border-gray-700 text-center hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          Return to Home
        </Link>
        {attempt.mode === 'full' && (
          <Link
            to={`/review/${attempt.id}`}
            className="px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-center"
          >
            Review Answers
          </Link>
        )}
      </div>
    </div>
  );
}