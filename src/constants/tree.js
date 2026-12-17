export const MAX_LEVEL = 100;
const EASY_CROSSINGS = 5;
const BASE = 80;
const POWER = 1.5;

export function pointsForLevel(n) {
  const hard = n - 1 - EASY_CROSSINGS;
  if (hard <= 0) return BASE;
  return BASE + Math.round(hard ** POWER);
}

export function levelFromPoints(total) {
  let level = 1;
  let left = total;

  while (level < MAX_LEVEL && left >= pointsForLevel(level + 1)) {
    left -= pointsForLevel(level + 1);
    level += 1;
  }

  const next = level < MAX_LEVEL ? pointsForLevel(level + 1) : null;
  return { level, progress: left, next };
}
