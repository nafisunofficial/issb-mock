import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getAllQuestions } from '../lib/questionBank';
import { DEFAULT_CONFIG } from '../config';
import { useApp } from '../context/AppContext';
import { saveAttempt } from '../lib/storage';

function randomInt(max) {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const limit = Math.floor(0x100000000 / max) * max;
    const buf = new Uint32Array(1);
    let x;
    do {
      crypto.getRandomValues(buf);
      x = buf[0];
    } while (x >= limit);
    return x % max;
  }
  return Math.floor(Math.random() * max);
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function fmt(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function Exam() {
  const { mode } = useParams();
  const navigate = useNavigate();
  const { settings } = useApp();

  const [session, setSession] = useState(null);
  const sessionRef = useRef(null);
  const finishedRef = useRef(false);
  const rapidTimerRef = useRef(null);
  const rapidAdvanceRef = useRef(null);

  const [remainingSec, setRemainingSec] = useState(
    DEFAULT_CONFIG.fullExam.totalTimeSec
  );
  const [perQRemaining, setPerQRemaining] = useState(0);

  const updateSession = (updater) => {
    setSession((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      sessionRef.current = next;
      return next;
    });
  };

  useEffect(() => {
    finishedRef.current = false;
    if (rapidTimerRef.current) clearTimeout(rapidTimerRef.current);
    if (rapidAdvanceRef.current) clearTimeout(rapidAdvanceRef.current);

    const bank = getAllQuestions();
    const total =
      mode === 'full'
        ? Math.min(DEFAULT_CONFIG.fullExam.questions, bank.length)
        : bank.length;
    const qs = shuffle(bank).slice(0, total);
    const initial = {
      mode,
      questions: qs,
      answers: qs.map(() => null),
      currentIndex: 0,
      startedAt: Date.now(),
      questionStartedAt: Date.now(),
      perQDeadline: null,
      perQFlash: null,
    };
    sessionRef.current = initial;
    setSession(initial);
  }, [mode]);

  useEffect(() => {
    return () => {
      if (rapidTimerRef.current) clearTimeout(rapidTimerRef.current);
      if (rapidAdvanceRef.current) clearTimeout(rapidAdvanceRef.current);
    };
  }, []);

  useEffect(() => {
    if (mode !== 'full' || !session || finishedRef.current) return;
    const endTime =
      session.startedAt + DEFAULT_CONFIG.fullExam.totalTimeSec * 1000;
    const tick = () => {
      const r = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      setRemainingSec(r);
      if (r === 0) finishFull();
    };
    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
    // eslint-disable-next-line
  }, [mode, session?.startedAt]);

  useEffect(() => {
    if (mode !== 'rapid' || !session || finishedRef.current) return;
    const s = sessionRef.current;
    if (!s || finishedRef.current) return;
    if (s.perQFlash) return;

    const q = s.questions[s.currentIndex];
    if (!q) {
      finishWithState(s, s.questions.length);
      return;
    }

    const sec = settings.rapidTimerSec;
    const deadline = Date.now() + sec * 1000;
    updateSession({ ...s, perQDeadline: deadline });

    if (rapidTimerRef.current) clearTimeout(rapidTimerRef.current);
    rapidTimerRef.current = setTimeout(() => {
      const cur = sessionRef.current;
      if (!cur || cur.perQFlash || finishedRef.current) return;
      updateSession({
        ...cur,
        perQFlash: { idx: cur.currentIndex, state: 'timeout' },
      });
      if (rapidAdvanceRef.current) clearTimeout(rapidAdvanceRef.current);
      rapidAdvanceRef.current = setTimeout(
        () => advanceRapid(),
        DEFAULT_CONFIG.rapidFire.feedbackMs
      );
    }, sec * 1000);

    return () => {
      if (rapidTimerRef.current) clearTimeout(rapidTimerRef.current);
    };
    // eslint-disable-next-line
  }, [mode, session?.currentIndex, session?.perQFlash, settings.rapidTimerSec]);

  useEffect(() => {
    if (mode !== 'rapid' || !session?.perQDeadline || session?.perQFlash) {
      setPerQRemaining(0);
      return;
    }
    const tick = () =>
      setPerQRemaining(
        Math.max(0, Math.ceil((session.perQDeadline - Date.now()) / 1000))
      );
    tick();
    const interval = setInterval(tick, 100);
    return () => clearInterval(interval);
  }, [mode, session?.perQDeadline, session?.perQFlash]);

  function advanceRapid() {
    const s = sessionRef.current;
    if (!s || finishedRef.current) return;
    if (rapidAdvanceRef.current) {
      clearTimeout(rapidAdvanceRef.current);
      rapidAdvanceRef.current = null;
    }
    const nextIdx = s.currentIndex + 1;
    if (nextIdx >= s.questions.length) {
      finishWithState(s, s.questions.length);
      return;
    }
    updateSession({
      ...s,
      currentIndex: nextIdx,
      perQFlash: null,
      perQDeadline: null,
      questionStartedAt: Date.now(),
    });
  }

  function handleSelect(idx) {
    const s = sessionRef.current;
    if (!s || finishedRef.current) return;

    if (s.mode === 'full') {
      const answers = [...s.answers];
      answers[s.currentIndex] = idx;
      updateSession({ ...s, answers });
    } else {
      if (s.perQFlash) return;
      const correct = s.questions[s.currentIndex].correctIndex === idx;
      const answers = [...s.answers];
      answers[s.currentIndex] = idx;
      updateSession({
        ...s,
        answers,
        perQFlash: { idx, state: correct ? 'correct' : 'wrong' },
      });
      if (rapidAdvanceRef.current) clearTimeout(rapidAdvanceRef.current);
      rapidAdvanceRef.current = setTimeout(
        () => advanceRapid(),
        DEFAULT_CONFIG.rapidFire.feedbackMs
      );
    }
  }

  function handleJump(i) {
    const s = sessionRef.current;
    if (!s) return;
    updateSession({ ...s, currentIndex: i });
  }

  function handleClear() {
    const s = sessionRef.current;
    if (!s) return;
    const answers = [...s.answers];
    answers[s.currentIndex] = null;
    updateSession({ ...s, answers });
  }

  function finishFull() {
    const s = sessionRef.current;
    if (!s) return;
    finishWithState(s, s.questions.length);
  }

  function finishRapid() {
    const s = sessionRef.current;
    if (!s) return;
    const processed = s.perQFlash ? s.currentIndex + 1 : s.currentIndex;
    finishWithState(s, processed);
  }

  function finishWithState(s, processedCount) {
    if (!s || finishedRef.current) return;
    finishedRef.current = true;

    if (rapidTimerRef.current) clearTimeout(rapidTimerRef.current);
    if (rapidAdvanceRef.current) clearTimeout(rapidAdvanceRef.current);

    const endedAt = Date.now();
    const isRapid = s.mode === 'rapid';

    let count =
      typeof processedCount === 'number'
        ? processedCount
        : isRapid
        ? s.perQFlash
          ? s.currentIndex + 1
          : s.currentIndex
        : s.questions.length;

    count = Math.max(0, Math.min(s.questions.length, count));

    const questions = s.questions.slice(0, count);
    const answers = s.answers.slice(0, count);

    let correct = 0,
      incorrect = 0,
      unattempted = 0;

    questions.forEach((q, i) => {
      const a = answers[i];
      if (a === null || a === undefined) unattempted++;
      else if (a === q.correctIndex) correct++;
      else incorrect++;
    });

    const total = questions.length;
    const attempted = correct + incorrect;
    const score = total > 0 ? (correct / total) * 100 : 0;
    const accuracy = attempted > 0 ? (correct / attempted) * 100 : 0;

    let elapsedMs = Math.max(0, endedAt - s.startedAt);
    if (isRapid && !s.perQFlash && s.questionStartedAt && s.currentIndex > 0) {
      elapsedMs = Math.max(
        0,
        elapsedMs - Math.max(0, endedAt - s.questionStartedAt)
      );
    }
    const timeTakenSec = Math.round(elapsedMs / 1000);

    const attempt = {
      id: 'att_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
      mode: s.mode,
      startedAt: s.startedAt,
      endedAt,
      timeTakenSec,
      questions: questions.map((q) => ({
        id: q.id,
        text: q.text,
        options: q.options,
        correctIndex: q.correctIndex,
        category: q.category,
      })),
      answers,
      correct,
      incorrect,
      unattempted,
      total,
      score,
      accuracy,
    };

    saveAttempt(attempt);
    navigate(`/result/${attempt.id}`);
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Loading...
      </div>
    );
  }

  if (mode === 'full') {
    const q = session.questions[session.currentIndex];
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col">
        <header className="border-b border-gray-200 dark:border-gray-800 px-4 py-3 flex items-center justify-between">
          <div className="font-semibold">Full Exam</div>
          <div className="flex items-center gap-4">
            <div
              className={`font-mono font-bold ${
                remainingSec <= 60
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-blue-600 dark:text-blue-400'
              }`}
            >
              ⏱ {fmt(remainingSec)}
            </div>
            <button
              onClick={() => {
                if (
                  window.confirm(
                    `Submit? ${
                      session.answers.filter((a) => a === null).length
                    } unanswered.`
                  )
                )
                  finishFull();
              }}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium"
            >
              Submit
            </button>
          </div>
        </header>

        <div className="border-b border-gray-200 dark:border-gray-800 overflow-x-auto">
          <div className="flex gap-1 p-2 min-w-max">
            {session.questions.map((_, i) => {
              const a = session.answers[i];
              const isCurrent = i === session.currentIndex;
              const isAnswered = a !== null && a !== undefined;
              let cls =
                'w-7 h-7 flex items-center justify-center text-xs rounded border transition flex-shrink-0 ';
              if (isCurrent)
                cls += 'border-blue-500 ring-2 ring-blue-400 font-bold';
              else if (isAnswered)
                cls +=
                  'bg-blue-100 dark:bg-blue-900 border-blue-300 dark:border-blue-700';
              else
                cls +=
                  'border-gray-300 dark:border-gray-700 hover:border-blue-400';
              return (
                <button key={i} onClick={() => handleJump(i)} className={cls}>
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 max-w-3xl mx-auto w-full p-4">
          <div className="mb-2 text-sm text-gray-500 dark:text-gray-400">
            Question {session.currentIndex + 1} of {session.questions.length}
          </div>
          <div className="text-lg font-medium mb-6">{q.text}</div>
          <div className="space-y-2">
            {q.options.map((opt, idx) => {
              const selected = session.answers[session.currentIndex] === idx;
              return (
                <button
                  key={idx}
                  onClick={() => handleSelect(idx)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition ${
                    selected
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 dark:border-blue-400'
                      : 'border-gray-200 dark:border-gray-700 hover:border-blue-400'
                  }`}
                >
                  <span className="inline-block w-6 font-mono text-gray-400">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <footer className="border-t border-gray-200 dark:border-gray-800 p-3 flex justify-between items-center">
          <button
            onClick={() => handleJump(Math.max(0, session.currentIndex - 1))}
            disabled={session.currentIndex === 0}
            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            ← Previous
          </button>
          <button
            onClick={handleClear}
            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            Clear
          </button>
          {session.currentIndex === session.questions.length - 1 ? (
            <button
              onClick={() => {
                if (
                  window.confirm(
                    `Submit? ${
                      session.answers.filter((a) => a === null).length
                    } unanswered.`
                  )
                )
                  finishFull();
              }}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
            >
              Submit
            </button>
          ) : (
            <button
              onClick={() => handleJump(session.currentIndex + 1)}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
            >
              Next →
            </button>
          )}
        </footer>
      </div>
    );
  }

  const q = session.questions[session.currentIndex];
  if (!q) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Finishing...
      </div>
    );
  }

  const flash = session.perQFlash;
  const locked = !!flash;

  function optionClass(idx) {
    if (!flash)
      return 'border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-400';
    const isCorrect = idx === q.correctIndex;
    const isSelected = idx === flash.idx;
    if (flash.state === 'timeout')
      return isCorrect
        ? 'bg-green-500 text-white border-green-600'
        : 'opacity-40 border-gray-200 dark:border-gray-700';
    if (flash.state === 'correct')
      return isSelected
        ? 'bg-green-500 text-white border-green-600'
        : 'opacity-40 border-gray-200 dark:border-gray-700';
    if (flash.state === 'wrong') {
      if (isSelected) return 'bg-red-500 text-white border-red-600';
      if (isCorrect) return 'bg-green-500 text-white border-green-600';
      return 'opacity-40 border-gray-200 dark:border-gray-700';
    }
    return '';
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      <header className="border-b border-gray-200 dark:border-gray-800 px-4 py-3 flex items-center justify-between">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Rapid Fire · Q {session.currentIndex + 1} / {session.questions.length}
        </div>
        <div className="flex items-center gap-4">
          <div
            className={`font-mono font-bold text-2xl ${
              perQRemaining <= 3 && !flash
                ? 'text-red-600 dark:text-red-400'
                : 'text-blue-600 dark:text-blue-400'
            }`}
          >
            {flash ? '—' : `${perQRemaining}s`}
          </div>
          <button
            onClick={() => {
              if (window.confirm('Finish session?')) finishRapid();
            }}
            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium"
          >
            Finish
          </button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto p-4">
        <div className="text-lg font-medium mb-6">{q.text}</div>
        <div className="space-y-2">
          {q.options.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              disabled={locked}
              className={`w-full text-left p-4 rounded-lg border-2 transition ${optionClass(
                idx
              )}`}
            >
              <span className="inline-block w-6 font-mono text-gray-400">
                {String.fromCharCode(65 + idx)}.
              </span>
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}