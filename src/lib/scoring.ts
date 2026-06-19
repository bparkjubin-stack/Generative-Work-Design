/**
 * Calculate precision and recall for a participant's marked differences
 * against the actual differences in a task.
 */
export function scoreResponse(
  markedFields: string[],
  correctFields: string[]
): { precision: number; recall: number; isFullyCorrect: boolean } {
  if (markedFields.length === 0 && correctFields.length === 0) {
    return { precision: 1, recall: 1, isFullyCorrect: true };
  }
  if (markedFields.length === 0) {
    return { precision: 0, recall: 0, isFullyCorrect: false };
  }
  if (correctFields.length === 0) {
    return { precision: 0, recall: 1, isFullyCorrect: false };
  }

  const correctSet = new Set(correctFields);
  const truePositives = markedFields.filter((f) => correctSet.has(f)).length;

  const precision = truePositives / markedFields.length;
  const recall = truePositives / correctFields.length;
  const isFullyCorrect = precision === 1 && recall === 1;

  return {
    precision: Math.round(precision * 1000) / 1000,
    recall: Math.round(recall * 1000) / 1000,
    isFullyCorrect,
  };
}

/**
 * Calculate gamification score for a single task.
 * Base: 10 points for fully correct.
 * Speed bonus: up to 5 points for fast completion.
 * Streak bonus: +2 per consecutive correct.
 */
export function calculateScore(
  isFullyCorrect: boolean,
  durationMs: number,
  currentStreak: number
): { points: number; newStreak: number } {
  if (!isFullyCorrect) {
    return { points: 0, newStreak: 0 };
  }

  let points = 10;

  // Speed bonus: max 5 points if under 15 seconds, linear decrease to 0 at 60s
  const seconds = durationMs / 1000;
  if (seconds < 15) {
    points += 5;
  } else if (seconds < 60) {
    points += Math.round(5 * (1 - (seconds - 15) / 45));
  }

  // Streak bonus
  const newStreak = currentStreak + 1;
  points += Math.min(newStreak, 10) * 2;

  return { points, newStreak };
}
