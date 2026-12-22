// scripts/generate_audio.js
// Pre-generates all narration phrases with Alice's ElevenLabs voice (Xb7hH8MSUJpSbSDYk0k2)
// into public/assets/audio/ and writes src/utils/audioMap.js.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  for (const line of lines) {
    const [key, ...vals] = line.split('=');
    if (key && !process.env[key.trim()]) {
      process.env[key.trim()] = vals.join('=').trim();
    }
  }
}
loadEnv();

const API_KEY = process.env.VITE_ELEVENLABS_API_KEY;
if (!API_KEY) {
  console.error('❌  VITE_ELEVENLABS_API_KEY not set in .env.local or environment');
  process.exit(1);
}

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2'; // Alice
const VOICE_MODEL = 'eleven_multilingual_v2';
const AUDIO_DIR = path.join(__dirname, '..', 'public', 'assets', 'audio');
const MAP_PATH  = path.join(__dirname, '..', 'src', 'utils', 'audioMap.js');

const VOICE_SETTINGS = {
  statement:     { stability: 0.65, similarity_boost: 0.80, style: 0.30 },
  question:      { stability: 0.55, similarity_boost: 0.75, style: 0.50 },
  encouragement: { stability: 0.50, similarity_boost: 0.85, style: 0.60 },
  emphasis:      { stability: 0.75, similarity_boost: 0.90, style: 0.20 },
  thinking:      { stability: 0.70, similarity_boost: 0.78, style: 0.40 },
  celebration:   { stability: 0.45, similarity_boost: 0.85, style: 0.80 },
  instruction:   { stability: 0.65, similarity_boost: 0.80, style: 0.30 },
};

const phrases = [
  // 0..9: WONDER (matches existing files 0..9)
  { text: "Hmm, I wonder! If you land 0.75 of your ring tosses, what percentage is that?", style: 'encouragement' },
  { text: "Multiplying a decimal by 100 turns it into a percent!", style: 'thinking' },
  { text: "Hmm, I wonder! A jacket is on sale for 30% off. What decimal is that?", style: 'encouragement' },
  { text: "Dividing a percent by 100 turns it into a decimal!", style: 'thinking' },
  { text: "Hmm, I wonder! How can we quickly change a decimal into a percentage?", style: 'encouragement' },
  { text: "Try multiplying by 100 — watch what happens to the decimal point!", style: 'thinking' },
  { text: "Hmm, I wonder! If 0.6 of a pizza has been eaten, what percent is left?", style: 'encouragement' },
  { text: "First find the percent eaten, then think about the rest!", style: 'thinking' },
  { text: "Hmm, I wonder! What happens to the decimal point when you change a decimal into a percent?", style: 'encouragement' },
  { text: "That's exactly the trick you're about to learn!", style: 'thinking' },

  // 10..13: Legacy story indices preserved in repo
  { text: "Maya and Leo are running the Ring Toss booth at the school Fun Fair. Maya landed 18 rings out of 20 throws — that's 0.9 as a decimal. Before they update the leaderboard, Leo wonders... what percentage is that?", style: 'statement' },
  { text: "Ollie the owl swooped in with a trick: to turn a decimal into a percent, multiply it by 100 — that just shifts the decimal point two places to the right! 0.9 times 100 equals 90. So 0.9 is the same as 90 percent.", style: 'statement' },
  { text: "To change a decimal to a percent, multiply by 100. To change a percent back to a decimal, divide by 100! The digits stay the same — only the decimal point moves.", style: 'statement' },
  { text: "Maya and Leo updated the whole leaderboard using their new trick — no more guessing! Decimals and percentages — here we come! Your turn now!", style: 'celebration' },

  // 14..16: SIMULATE stations (matches existing files 14..16)
  { text: "Mission one — Ring Toss Challenge! Watch the decimal point shift as you multiply by 100, then pick the matching percent. Let's go!", style: 'statement' },
  { text: "Mission two — Shopping Spree! Match each discount decimal to its percent, then find the sale price. You've got this!", style: 'statement' },
  { text: "Final mission — Lemonade Stand! Read the profit bar and choose the percent that matches the decimal shown. Let's finish strong!", style: 'statement' },

  // 17..18: PLAY Boss Battle (matches existing files 17..18)
  { text: "The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Conversion Master trophy!", style: 'emphasis' },
  { text: "You defeated the boss! The Golden Conversion Trophy is yours!", style: 'celebration' },

  // 19: INTRO (matches existing file 19)
  { text: "Let's explore decimals and percentages together!", style: 'encouragement' },

  // 20..22: STORY Sections A, B, C
  { text: "Section A: Maya and Leo are running the Ring Toss booth at the school Fun Fair. Maya landed 15 rings out of 20 throws — that's 0.75 as a decimal. Multiply by 100 to shift the decimal point two places right and get 75 percent!", style: 'statement' },
  { text: "Section B: At Mall Discount Days, a backpack is 30 percent off and sneakers are 25 percent off. Divide any percent by 100 to shift the decimal point two places left — so 30 percent becomes 0.30!", style: 'statement' },
  { text: "Section C: At the School Lemonade and Bake Stand, every dollar splits into costs and profit. Together, 0.45 plus 0.25 plus 0.30 equals 1.00, which is 100 percent of the whole tray!", style: 'statement' },

  // 23..31: SIMULATE station feedback
  { text: "Spot on! 0.75 times 100 equals 75 percent!", style: 'encouragement' },
  { text: "Spot on! 0.45 times 100 equals 45 percent!", style: 'encouragement' },
  { text: "Spot on! 0.90 times 100 equals 90 percent!", style: 'encouragement' },
  { text: "Checkout verified! 30 percent equals 0.30!", style: 'encouragement' },
  { text: "Checkout verified! 25 percent equals 0.25!", style: 'encouragement' },
  { text: "Checkout verified! 40 percent equals 0.40!", style: 'encouragement' },
  { text: "Ledger balanced! 30 percent profit means 6 dollars for charity!", style: 'encouragement' },
  { text: "Ledger balanced! 40 percent profit means 20 dollars for charity!", style: 'encouragement' },
  { text: "Ledger balanced! 60 percent profit means 60 dollars for charity!", style: 'encouragement' },

  // 32..40: PLAY phase map, answers, hints, & world complete
  { text: "Welcome to Play! Pick a game mode and choose any of the 10 worlds to test your decimal and percentage skills!", style: 'encouragement' },
  { text: "Pick the matching decimal or percent! Remember: Decimal times 100 equals Percent.", style: 'instruction' },
  { text: "Excellent! You've got it!", style: 'encouragement' },
  { text: "Brilliant! Keep going!", style: 'encouragement' },
  { text: "That's exactly right! Well done!", style: 'encouragement' },
  { text: "Not quite, but good try! Remember to multiply by 100 to get a percent.", style: 'thinking' },
  { text: "Almost! Check your decimal point and try again.", style: 'thinking' },
  { text: "Time's up! Let's check the explanation.", style: 'thinking' },
  { text: "Out of lives! Review the rule and try the boss battle again!", style: 'thinking' },
  { text: "Great job completing this world! Check your stars or try another challenge!", style: 'celebration' },

  // 42..43: REFLECT phase & celebration
  { text: "Reflect Phase! Answer three quick questions to review what you learned.", style: 'statement' },
  { text: "Amazing work! You mastered converting decimals and percentages!", style: 'celebration' },
];

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 55);
}

async function generateAudio(text, style) {
  const settings = VOICE_SETTINGS[style] ?? VOICE_SETTINGS.statement;
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'xi-api-key': API_KEY },
      body: JSON.stringify({ text, model_id: VOICE_MODEL, voice_settings: settings }),
    }
  );
  if (!res.ok) throw new Error(`ElevenLabs error ${res.status}: ${await res.text()}`);
  const buf = await res.arrayBuffer();
  return Buffer.from(buf);
}

(async () => {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const audioMapEntries = [];
  let generated = 0;

  for (let i = 0; i < phrases.length; i++) {
    const { text, style } = phrases[i];
    const filename = `audio_${slugify(text)}_${i}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    const assetPath = `assets/audio/${filename}`;
    audioMapEntries.push([text, assetPath]);

    if (fs.existsSync(filePath)) {
      console.log(`⏭  Skipping (exists): ${filename}`);
      continue;
    }

    try {
      process.stdout.write(`🎙  Generating [${i + 1}/${phrases.length}] ${style}: "${text.slice(0, 48)}…" `);
      const buf = await generateAudio(text, style);
      fs.writeFileSync(filePath, buf);
      console.log(`✓ ${filename}`);
      generated++;
      await new Promise((r) => setTimeout(r, 400));
    } catch (err) {
      console.error(`\n❌  Failed: ${err.message}`);
    }
  }

  const mapContent = `// src/utils/audioMap.js
// AUTO-GENERATED by scripts/generate_audio.js — do not edit by hand.

export const audioMap = {
${audioMapEntries.map(([text, p]) => `  ${JSON.stringify(text)}: ${JSON.stringify(p)},`).join('\n')}
};
`;
  fs.writeFileSync(MAP_PATH, mapContent);
  console.log(`\n✅  Done. Generated ${generated} new Alice MP3 files. audioMap.js updated (${audioMapEntries.length} entries).`);
})();
