import { Link, useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { getAttempt } from '../lib/storage';

export default function Review() {
  const { id } = useParams();
  const navigate = useNavigate();
  const attempt = getAttempt(id);
  const [idx, setIdx] = useState(0);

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

  const q = attempt.questions[idx];
  const userAns = attempt.answers[idx];

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex items-center justify-between mb-4 mt-4">
        <h1 className="text-xl font-bold">Review</h1>
        <Link
          to={`/result/${attempt.id}`}
          className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
        >
          ← Back to Result
        </Link>
      </div>

      <div className="border border-gray-200 dark:border-gray-800 rounded-lg overflow-x-auto mb-6">
        <div className="flex gap-1 p-2 min-w-max">
          {attempt.questions.map((qq, i) => {
            const a = attempt.answers[i];
            let cls =
              'w-7 h-7 flex items-center justify-center text-xs rounded flex-shrink-0 ';
            if (a === null || a === undefined) {
              cls += 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400';
            } else if (a === qq.correctIndex) {
              cls += 'bg-green-500 text-white';
            } else {
              cls += 'bg-red-500 text-white';
            }
            if (i === idx) cls += ' ring-2 ring-blue-500';
            return (
              <button key={i} onClick={() => setIdx(i)} className={cls}>
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
        Question {idx + 1} of {attempt.questions.length}
      </div>
      <div className="text-lg font-medium mb-6">{q.text}</div>

      <div className="space-y-2 mb-8">
        {q.options.map((opt, i) => {
          const isUserAns = userAns === i;
          const isCorrectAns = q.correctIndex === i;
          let cls = 'w-full text-left p-4 rounded-lg border-2 ';
          if (isCorrectAns) {
            cls += 'border-green-500 bg-green-50 dark:bg-green-950';
          } else if (isUserAns && !isCorrectAns) {
            cls += 'border-red-500 bg-red-50 dark:bg-red-950';
          } else {
            cls += 'border-gray-200 dark:border-gray-700';
          }
          return (
            <div key={i} className={cls}>
              <span className="inline-block w-6 font-mono text-gray-400">
                {String.fromCharCode(65 + i)}.
              </span>
              {opt}
              {isCorrectAns && (
                <span className="ml-2 text-green-600 dark:text-green-400 text-sm font-semibold">
                  ✓ Correct
                </span>
              )}
              {isUserAns && !isCorrectAns && (
                <span className="ml-2 text-red-600 dark:text-red-400 text-sm font-semibold">
                  ✗ Your answer
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-between">
        <button
          onClick={() => setIdx(Math.max(0, idx - 1))}
          disabled={idx === 0}
          className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 disabled:opacity-40"
        >
          ← Previous
        </button>
        <button
          onClick={() => setIdx(Math.min(attempt.questions.length - 1, idx + 1))}
          disabled={idx === attempt.questions.length - 1}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40"
        >
          Next →
        </button>
      </div>
    </div>
  );
}