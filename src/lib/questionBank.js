import DEFAULT_QUESTIONS from '../data/questions.json';
import { loadUserQuestions } from './storage';

export function getAllQuestions() {
  const defaults = DEFAULT_QUESTIONS;
  const defaultsIds = new Set(defaults.map((q) => q.id));
  const userQs = loadUserQuestions().filter((q) => !defaultsIds.has(q.id));
  return [...defaults, ...userQs];
}

export function validateQuestion(q) {
  if (!q || typeof q !== 'object') return false;
  if (typeof q.text !== 'string' || !q.text.trim()) return false;
  if (!Array.isArray(q.options) || q.options.length !== 5) return false;
  if (q.options.some((o) => typeof o !== 'string')) return false;
  if (
    typeof q.correctIndex !== 'number' ||
    q.correctIndex < 0 ||
    q.correctIndex > 4
  )
    return false;
  return true;
}

export function validateQuestionArray(arr) {
  if (!Array.isArray(arr))
    return { valid: [], invalid: [], error: 'Not an array' };
  const valid = [];
  const invalid = [];
  for (const q of arr) {
    if (validateQuestion(q)) valid.push(q);
    else invalid.push(q);
  }
  return { valid, invalid, error: null };
}