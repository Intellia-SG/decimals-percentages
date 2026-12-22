// src/utils/narration.js
// Narration segments aligned with audioMap.js and Grade 5 Decimals <-> Percentages

export const say       = (text) => ({ text, style: 'statement' });
export const ask       = (text) => ({ text, style: 'question' });
export const cheer     = (text) => ({ text, style: 'encouragement' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think     = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct  = (text) => ({ text, style: 'instruction' });

export { VOICE_SETTINGS, VOICE_ID, VOICE_MODEL } from '../config/audio.config.js';

export function introNarration() {
  return [cheer("Let's explore decimals and percentages together!")];
}

export function wonderHookNarration(wonder) {
  if (!wonder) return [];
  return [
    cheer(`Hmm, I wonder! ${wonder.question}`),
    think(wonder.subtext),
  ];
}

// 3-section aligned Story narrations (Sections A, B, C)
export const storyNarrations = {
  sections: [
    [say("Section A: Maya and Leo are running the Ring Toss booth at the school Fun Fair. Maya landed 15 rings out of 20 throws — that's 0.75 as a decimal. Multiply by 100 to shift the decimal point two places right and get 75 percent!")],
    [say("Section B: At Mall Discount Days, a backpack is 30 percent off and sneakers are 25 percent off. Divide any percent by 100 to shift the decimal point two places left — so 30 percent becomes 0.30!")],
    [say("Section C: At the School Lemonade and Bake Stand, every dollar splits into costs and profit. Together, 0.45 plus 0.25 plus 0.30 equals 1.00, which is 100 percent of the whole tray!")],
  ],
};

// 3-station aligned Simulation narrations (Stations A, B, C)
const SIMULATION_NARRATIONS = [
  [say("Mission one — Ring Toss Challenge! Watch the decimal point shift as you multiply by 100, then pick the matching percent. Let's go!")],
  [say("Mission two — Shopping Spree! Match each discount decimal to its percent, then find the sale price. You've got this!")],
  [say("Final mission — Lemonade Stand! Read the profit bar and choose the percent that matches the decimal shown. Let's finish strong!")],
];

export function simulationStationNarration(stationIndex) {
  return SIMULATION_NARRATIONS[stationIndex] ?? [];
}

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
