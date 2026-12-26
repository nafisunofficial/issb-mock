const KEYS = {
  settings: 'issb_settings',
  attempts: 'issb_attempts',
  userQuestions: 'issb_user_questions',
};

export function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.settings)) || {};
  } catch {
    return {};
  }
}

export function saveSettings(settings) {
  localStorage.setItem(KEYS.settings, JSON.stringify(settings));
}

export function loadAttempts() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.attempts)) || [];
  } catch {
    return [];
  }
}

export function saveAttempt(attempt) {
  const all = loadAttempts();
  all.push(attempt);
  localStorage.setItem(KEYS.attempts, JSON.stringify(all));
}

export function getAttempt(id) {
  return loadAttempts().find((a) => a.id === id);
}

export function loadUserQuestions() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.userQuestions)) || [];
  } catch {
    return [];
  }
}

export function saveUserQuestions(arr) {
  localStorage.setItem(KEYS.userQuestions, JSON.stringify(arr));
}

export function addUserQuestions(newQs) {
  const existing = loadUserQuestions();
  const existingIds = new Set(existing.map((q) => q.id));
  const cleaned = newQs.map((q) => ({
    ...q,
    id:
      q.id && !existingIds.has(q.id)
        ? q.id
        : 'u_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
  }));
  const merged = [...existing, ...cleaned];
  saveUserQuestions(merged);
  return merged;
}