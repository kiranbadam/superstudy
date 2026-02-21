export const LEVEL_THRESHOLDS = [0, 100, 250, 500, 800, 1200, 1700, 2300, 3000, 4000, 5000];

export const LEVEL_TITLES = [
  "Research Rookie",
  "Source Seeker",
  "Note Novice",
  "Citation Crafter",
  "Outline Ace",
  "Research Ranger",
  "Scholar Scout",
  "Knowledge Knight",
  "Research Hero",
  "Research Legend",
];

export function getXpForLevel(level: number) {
  return LEVEL_THRESHOLDS[level] ?? LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
}

export function getXpProgress(xp: number, level: number) {
  const currentThreshold = getXpForLevel(level - 1);
  const nextThreshold = getXpForLevel(level);
  const progress = xp - currentThreshold;
  const needed = nextThreshold - currentThreshold;
  return { progress, needed, percentage: Math.min((progress / needed) * 100, 100) };
}

export function getLevelTitle(level: number) {
  return LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
}
