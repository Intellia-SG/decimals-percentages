// src/utils/badgeEngine.js
export const BADGES = [
  { id: 'first_conversion',  name: 'First Conversion',  icon: '🏅', desc: 'Answer your first decimal-percent question correctly' },
  { id: 'hot_streak',        name: 'Hot Streak',        icon: '🔥', desc: 'Reach a streak of 5 correct answers in a row' },
  { id: 'sim_star',          name: 'Simulation Star',   icon: '🧪', desc: 'Complete all 3 real-world simulation stations (A, B & C)' },
  { id: 'world_3star',       name: 'Triple Star Ace',   icon: '⭐', desc: 'Earn a full 3 stars in any Play World' },
  { id: 'conversion_master', name: 'Conversion Master', icon: '🥇', desc: 'Maintain 80%+ accuracy across 10+ questions' },
  { id: 'boss_slayer',       name: 'Boss Slayer',       icon: '👑', desc: 'Defeat a World Boss Battle' },
  { id: 'full_journey',      name: 'Full Journey',      icon: '🌟', desc: 'Complete all 5 phases through the Reflect Quiz' },
];

export function checkBadges(state = {}) {
  const unlocked = [];
  const current = new Set(state.badges || []);

  const {
    totalCorrect = 0,
    totalAnswered = 0,
    streak = 0,
    bestStreak = 0,
    simCompleted = [],
    worldResults = [],
    bossesDefeated = 0,
    journeyComplete = false,
  } = state;

  const effectiveStreak = Math.max(streak, bestStreak);

  if (totalCorrect >= 1 && !current.has('first_conversion')) {
    unlocked.push(BADGES.find((b) => b.id === 'first_conversion'));
  }
  if (effectiveStreak >= 5 && !current.has('hot_streak')) {
    unlocked.push(BADGES.find((b) => b.id === 'hot_streak'));
  }
  if (simCompleted.length >= 3 && simCompleted.slice(0, 3).every(Boolean) && !current.has('sim_star')) {
    unlocked.push(BADGES.find((b) => b.id === 'sim_star'));
  }
  if (worldResults.some((r) => (r || 0) >= 3) && !current.has('world_3star')) {
    unlocked.push(BADGES.find((b) => b.id === 'world_3star'));
  }
  if (totalAnswered >= 10 && totalCorrect / totalAnswered >= 0.8 && !current.has('conversion_master')) {
    unlocked.push(BADGES.find((b) => b.id === 'conversion_master'));
  }
  if (bossesDefeated >= 1 && !current.has('boss_slayer')) {
    unlocked.push(BADGES.find((b) => b.id === 'boss_slayer'));
  }
  if (journeyComplete && !current.has('full_journey')) {
    unlocked.push(BADGES.find((b) => b.id === 'full_journey'));
  }

  return unlocked.filter(Boolean);
}
