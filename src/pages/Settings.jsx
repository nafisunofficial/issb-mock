import { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { addUserQuestions } from '../lib/storage';
import { getAllQuestions, validateQuestionArray } from '../lib/questionBank';

export default function Settings() {
  const { settings, setSettings } = useApp();
  const [rapidSec, setRapidSec] = useState(settings.rapidTimerSec);
  const [saved, setSaved] = useState(false);

  const [importText, setImportText] = useState('');
  const [importMessage, setImportMessage] = useState(null);
  const fileInputRef = useRef(null);
  const [bankCount, setBankCount] = useState(() => getAllQuestions().length);

  const saveRapid = () => {
    const clamped = Math.max(5, Math.min(60, Number(rapidSec) || 10));
    setRapidSec(clamped);
    setSettings({ rapidTimerSec: clamped });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const refreshCount = () => setBankCount(getAllQuestions().length);

  const handleImport = (jsonText) => {
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch (e) {
      setImportMessage({ type: 'error', text: 'Invalid JSON: ' + e.message });
      return;
    }
    const { valid, invalid, error } = validateQuestionArray(parsed);
    if (error) {
      setImportMessage({ type: 'error', text: error });
      return;
    }
    if (valid.length === 0) {
      setImportMessage({
        type: 'error',
        text: `0 valid questions. ${invalid.length} invalid (check format: 5 options, correctIndex 0-4).`,
      });
      return;
    }
    addUserQuestions(valid);
    refreshCount();
    setImportText('');
    setImportMessage({
      type: 'success',
      text: `Added ${valid.length} questions${
        invalid.length ? `, skipped ${invalid.length} invalid` : ''
      }.`,
    });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => handleImport(ev.target.result);
    reader.readAsText(file);
  };

  const handleExport = () => {
    const all = getAllQuestions();
    const blob = new Blob([JSON.stringify(all, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `issb-questions-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mt-4 mb-6">Settings</h1>

      <div className="space-y-4">
        <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-800">
          <h2 className="font-semibold mb-3">Dark Theme</h2>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.darkMode}
              onChange={(e) => setSettings({ darkMode: e.target.checked })}
              className="w-5 h-5"
            />
            <span>Enable dark mode</span>
          </label>
        </div>

        <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-800">
          <h2 className="font-semibold mb-2">Rapid Fire Timer</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
            Seconds allowed per question (5–60). Applies to new sessions.
          </p>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min={5}
              max={60}
              value={rapidSec}
              onChange={(e) => setRapidSec(e.target.value)}
              className="w-20 p-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900"
            />
            <span className="text-sm">seconds</span>
            <button
              onClick={saveRapid}
              className="ml-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm"
            >
              Save
            </button>
            {saved && (
              <span className="text-green-600 dark:text-green-400 text-sm">
                ✓ Saved
              </span>
            )}
          </div>
        </div>

        <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-800">
          <h2 className="font-semibold mb-2">Question Bank</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
            Total questions available:{' '}
            <span className="font-semibold">{bankCount}</span>
          </p>

          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium block mb-2">
                Import questions (paste JSON or upload file)
              </label>
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder='[{"id":"q41","text":"...","options":["A","B","C","D","E"],"correctIndex":2}]'
                rows={6}
                className="w-full p-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 font-mono text-xs"
              />
              <div className="flex gap-2 mt-2 flex-wrap">
                <button
                  onClick={() => handleImport(importText)}
                  disabled={!importText.trim()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm disabled:opacity-40"
                >
                  Import
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  Upload JSON file
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
            </div>

            {importMessage && (
              <div
                className={`text-sm p-2 rounded ${
                  importMessage.type === 'error'
                    ? 'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-400'
                    : 'bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-400'
                }`}
              >
                {importMessage.text}
              </div>
            )}

            <div className="pt-3 border-t border-gray-200 dark:border-gray-800">
              <button
                onClick={handleExport}
                className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Export all questions (backup)
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-800">
          <h2 className="font-semibold mb-2">Danger Zone</h2>
          <button
            onClick={() => {
              if (window.confirm('Delete all attempts and settings?')) {
                localStorage.clear();
                location.reload();
              }
            }}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm"
          >
            Clear all data
          </button>
        </div>
      </div>
    </div>
  );
}