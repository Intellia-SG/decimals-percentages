// src/utils/narration.js
//
// Semantic helper functions wrap narration text with an ElevenLabs
// "style" tag. Every string here MUST exactly match the on-screen
// text shown in UI components (1:1 parity) and the `phrases` array
// in scripts/generate_audio.js, so audioMap.js lookups succeed.
//
// NOTE: narrated strings always spell out "percent" in full rather than
// using the "%" symbol, so text-to-speech never has to guess how to read
// an abbreviation aloud (on-screen text can still use "%" freely, since
// that's for reading, not speaking).

export const say       = (text) => ({ text, style: 'statement' });
export const ask       = (text) => ({ text, style: 'question' });
export const cheer     = (text) => ({ text, style: 'encouragement' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think     = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct  = (text) => ({ text, style: 'instruction' });

export {
  VOICE_SETTINGS,
  VOICE_ID,
  VOICE_MODEL,
} from '../config/audio.config.js';

// ─── INTRO ────────────────────────────────────────────────────────────────
export function introNarration() {
  return [cheer("Let's explore decimals and percentages together!")];
}

// ─── WONDER ──────────────────────────────────────────────────────────────
// Narrates the EXACT question + subtext shown on screen (built from the
// WONDER_QUESTIONS entry itself) so audio/visual text can never drift apart.
export function wonderHookNarration(wonder) {
  if (!wonder) return [];
  return [
    cheer(`Hmm, I wonder! ${wonder.question}`),
    think(wonder.subtext),
  ];
}

// ─── STORY — "Maya & Leo's Fun Fair Booth" ────────────────────────────────
export const storyNarrations = {
  decimalsPercentages: [
    say("Maya and Leo are running the Ring Toss booth at the school Fun Fair. Maya landed 18 rings out of 20 throws — that's 0.9 as a decimal. Before they update the leaderboard, Leo wonders... what percentage is that?"),
    say("Ollie the owl swooped in with a trick: to turn a decimal into a percent, multiply it by 100 — that just shifts the decimal point two places to the right! 0.9 times 100 equals 90. So 0.9 is the same as 90 percent."),
    say("To change a decimal to a percent, multiply by 100. To change a percent back to a decimal, divide by 100! The digits stay the same — only the decimal point moves."),
    celebrate("Maya and Leo updated the whole leaderboard using their new trick — no more guessing! Decimals and percentages — here we come! Your turn now!"),
  ],
};

// ─── SIMULATE ────────────────────────────────────────────────────────────
const SIMULATION_NARRATIONS = [
  [say("Mission one — Ring Toss Challenge! Watch the decimal point shift as you multiply by 100, then pick the matching percent. Let's go!")],
  [say("Mission two — Shopping Spree! Match each discount decimal to its percent, then find the sale price. You've got this!")],
  [say("Final mission — Lemonade Stand! Read the profit bar and choose the percent that matches the decimal shown. Let's finish strong!")],
];

export function simulationStationNarration(stationIndex) {
  return SIMULATION_NARRATIONS[stationIndex] ?? [];
}

// ─── PRACTICE ───────────────────────────────────────────────────────────
export const CORRECT_NARRATIONS = [
  cheer("Excellent! You've got it!"),
  cheer("Brilliant! Keep going!"),
  cheer("That's exactly right! Well done!"),
];

export const WRONG_NARRATIONS = [
  think("Not quite, but good try! Remember to multiply by 100 to get a percent."),
  think("Almost! Check your decimal point and try again."),
];

export function bossBattleNarration() {
  return [emphasize("The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Conversion Master trophy!")];
}

export function bossWinNarration() {
  return [celebrate("You defeated the boss! The Golden Conversion Trophy is yours!")];
}
