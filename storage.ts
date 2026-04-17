// LocalStorage-backed history + awareness tracking
import type { AnalysisResult } from "./analyzer";

const HISTORY_KEY = "cybershield:history";
const TRAINING_KEY = "cybershield:training";

export interface TrainingStat {
  attempts: number;
  correct: number;
  xp: number;
  streak: number;
  lastPlayedAt: number | null;
}

export function getHistory(): AnalysisResult[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as AnalysisResult[]) : [];
  } catch {
    return [];
  }
}

export function addToHistory(item: AnalysisResult) {
  const list = getHistory();
  list.unshift(item);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 200)));
  window.dispatchEvent(new CustomEvent("cybershield:history-updated"));
}

export function clearHistory() {
  localStorage.removeItem(HISTORY_KEY);
  window.dispatchEvent(new CustomEvent("cybershield:history-updated"));
}

export function getTraining(): TrainingStat {
  try {
    const raw = localStorage.getItem(TRAINING_KEY);
    return raw
      ? (JSON.parse(raw) as TrainingStat)
      : { attempts: 0, correct: 0, xp: 0, streak: 0, lastPlayedAt: null };
  } catch {
    return { attempts: 0, correct: 0, xp: 0, streak: 0, lastPlayedAt: null };
  }
}

export function recordTraining(isCorrect: boolean) {
  const t = getTraining();
  t.attempts += 1;
  if (isCorrect) {
    t.correct += 1;
    t.xp += 10;
    t.streak += 1;
  } else {
    t.streak = 0;
  }
  t.lastPlayedAt = Date.now();
  localStorage.setItem(TRAINING_KEY, JSON.stringify(t));
  window.dispatchEvent(new CustomEvent("cybershield:training-updated"));
}

export function awarenessScore(): number {
  const history = getHistory();
  const training = getTraining();
  // Weighted score: 60% from training accuracy, 40% from analyzer engagement
  const trainingScore = training.attempts === 0 ? 50 : (training.correct / training.attempts) * 100;
  const engagement = Math.min(100, history.length * 5);
  return Math.round(trainingScore * 0.6 + engagement * 0.4);
}
