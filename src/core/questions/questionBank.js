// src/core/questions/questionBank.js
// Procedural question generator — 100 questions, 10 types, 10 worlds
// Topic: Decimals ↔ Percentages (Grade 5)
import { BADGES, WORLDS } from '../../config/worlds.config.js';

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function fmtPercent(p) { return `${p}%`; }
function fmtDecimal(d) { return `${d}`; }

// ── Core rounding helper ──
function roundToNearest(n, place) {
  return Math.round(n / place) * place;
}

// ── Percent/decimal pair generator ──────────────────────────────────────────
// diff 1: multiples of 10   (10% – 90%)
// diff 2: multiples of 5    (5% – 95%)
// diff 3: any whole percent (1% – 99%)
function genPercent(diff) {
  let step, percent;
  if (diff === 1) { step = 10; percent = randInt(1, 9) * 10; }
  else if (diff === 2) { step = 5; percent = randInt(1, 19) * 5; }
  else { step = 1; percent = randInt(1, 99); }
  const decimal = percent / 100;
  return { percent, decimal, step };
}

// ── Quantity generator — chosen so percent-of-quantity is always a whole number ──
function genQuantity(diff, step) {
  if (step === 10) return randInt(2, 12) * 10;   // 20–120
  if (step === 5) return randInt(2, 10) * 20;    // 40–200
  return randInt(2, 5) * 100;                    // 200–500
}

// ── Distractor generators ──────────────────────────────────────────────────

// Percent options — every option is itself a "clean" multiple of `step`.
function generatePercentOptions(correct, step, min = 0, max = 100) {
  const opts = new Set([correct]);
  const multipliers = shuffleArray([1, -1, 2, -2, 3, -3]);
  for (const m of multipliers) {
    if (opts.size >= 4) break;
    const c = correct + m * step;
    if (c >= min && c <= max) opts.add(c);
  }
  while (opts.size < 4) {
    const c = Math.min(max, Math.max(min, correct + randInt(-4, 4) * step));
    opts.add(c);
  }
  return shuffleArray([...opts]).map(fmtPercent);
}

// Generic count/quantity distractors (exact whole-number answers).
function generateCountDistractors(correct, min, max) {
  const magnitude = correct >= 100 ? 10 : correct >= 20 ? 5 : 1;
  const offsets = shuffleArray([1, 2, 3, -1, -2, -3, 5, -5].map(o => o * magnitude));
  const opts = new Set([correct]);
  for (const off of offsets) {
    if (opts.size >= 4) break;
    const c = correct + off;
    if (c >= min && c <= max && c >= 0) opts.add(c);
  }
  while (opts.size < 4) opts.add(Math.max(0, randInt(min, Math.max(max, correct + magnitude * 4))));
  return shuffleArray([...opts]);
}

// Decimal options — every option is a clean multiple of `step`/100.
function generateDecimalOptions(correctPercent, step) {
  const opts = new Set([correctPercent]);
  const multipliers = shuffleArray([1, -1, 2, -2, 3, -3]);
  for (const m of multipliers) {
    if (opts.size >= 4) break;
    const c = correctPercent + m * step;
    if (c >= 1 && c <= 99) opts.add(c);
  }
  while (opts.size < 4) {
    const c = Math.min(99, Math.max(1, correctPercent + randInt(-4, 4) * step));
    opts.add(c);
  }
  return shuffleArray([...opts]).map(p => fmtDecimal(p / 100));
}

// "Which decimal equals this percent?" — distractors are the classic
// decimal-point-shift misconceptions grade 5 students make.
function buildDecimalMisconceptionOptions(percent) {
  const correct = percent / 100;
  const opts = new Set([correct]);
  const shiftedOnce = Math.round((percent / 10) * 100) / 100;      // moved 1 place instead of 2
  const shiftedThrice = percent / 1000;                            // moved 3 places instead of 2
  const notShifted = percent;                                      // forgot to shift at all
  for (const c of [shiftedOnce, shiftedThrice, notShifted]) {
    if (opts.size >= 4 && !opts.has(c)) continue;
    if (c !== correct) opts.add(c);
  }
  let guard = 1;
  while (opts.size < 4) { opts.add(correct + guard * 0.11); guard++; }
  const optsArr = [...opts].slice(0, 4);
  if (!optsArr.includes(correct)) optsArr[0] = correct;
  return { correct, options: shuffleArray(optsArr).map(fmtDecimal) };
}

// Bracket-string distractors — "which pair of percentages" match type.
// Builds the full set of `step`-sized brackets that tile 0–100 (step is
// always a clean divisor of 100 — 10 or 25 — so this always includes the
// correct bracket) and samples 3 distinct distractors from the rest.
// This is deterministic and provably terminates, unlike a clamp-and-retry
// loop which can stall forever once the clamped value saturates.
function generateBracketOptions(lower, upper, step) {
  const correct = `${lower}-${upper}`;
  const all = [];
  for (let lo = 0; lo < 100; lo += step) {
    all.push(`${lo}-${Math.min(100, lo + step)}`);
  }
  const others = shuffleArray(all.filter((b) => b !== correct));
  const opts = [correct, ...others.slice(0, 3)];
  return shuffleArray(opts);
}

// ── World-themed word-problem flavour text ──────────────────────────────────
const names = ['Maya', 'Leo', 'Zoe', 'Kabir', 'Priya', 'Sam', 'Aisha', 'Noah', 'Ivy', 'Omar'];
const femaleNames = ['Maya', 'Priya', 'Aisha', 'Ivy', 'Zoe'];
function possessive(name) { return femaleNames.includes(name) ? 'her' : 'his'; }

// Returns the world-specific noun/emoji for the flavour text of a question,
// so every world's word problems are always about that world's own theme
// (e.g. Candy Carnival questions are always about candies).
function worldContext(worldId) {
  const w = WORLDS[worldId % WORLDS.length];
  return { noun: w.noun, itemEmoji: w.itemEmoji, worldName: w.name };
}

// ═══════════════════════════════════════════════════════════════════
// Q1: Conversion bond — find the missing decimal or percent
// ═══════════════════════════════════════════════════════════════════
function genQ1(id, diff, worldId) {
  const { percent, decimal, step } = genPercent(diff);
  const missing = pick(['decimal', 'percent']);
  return {
    id, type: 'decimal_percent_bond', world: worldId, difficulty: diff,
    percent, decimal, step,
    missingSlot: missing,
    questionText: `Complete the conversion bond — find the missing value!`,
    visual: 'diagram',
    hint1: `To go from a decimal to a percent, multiply by 100. To go back, divide by 100.`,
    hint2: missing === 'percent'
      ? `${decimal} × 100 = ?`
      : `${percent} ÷ 100 = ?`,
    explanation: `${decimal} is the same amount as ${percent}%, because ${decimal} × 100 = ${percent}.`,
    options: missing === 'percent' ? generatePercentOptions(percent, step) : generateDecimalOptions(percent, step),
    correctAnswer: missing === 'percent' ? fmtPercent(percent) : fmtDecimal(decimal),
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q2: Conversion sentence — fill in the blank
// ═══════════════════════════════════════════════════════════════════
function genQ2(id, diff, worldId) {
  const { percent, decimal, step } = genPercent(diff);
  const direction = Math.random() > 0.5 ? 'toPercent' : 'toDecimal';
  const questionText = direction === 'toPercent'
    ? `${decimal} = ___%`
    : `${percent}% = ___`;
  return {
    id, type: 'conversion_sentence_blank', world: worldId, difficulty: diff,
    percent, decimal, step,
    missingSlot: direction === 'toPercent' ? 'percent' : 'decimal',
    questionText,
    visual: 'sentence',
    hint1: direction === 'toPercent' ? `Multiply the decimal by 100.` : `Divide the percent by 100.`,
    hint2: direction === 'toPercent' ? `${decimal} × 100 = ?` : `${percent} ÷ 100 = ?`,
    explanation: `${decimal} and ${percent}% are equal — multiplying a decimal by 100 gives you the percent, and dividing a percent by 100 gives you the decimal.`,
    options: direction === 'toPercent' ? generatePercentOptions(percent, step) : generateDecimalOptions(percent, step),
    correctAnswer: direction === 'toPercent' ? fmtPercent(percent) : fmtDecimal(decimal),
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q3: Round to the nearest ten percent — number line
// ═══════════════════════════════════════════════════════════════════
function genQ3(id, diff, worldId) {
  const raw = diff === 1 ? randInt(11, 89) : diff === 2 ? randInt(3, 97) : randInt(1, 99);
  const place = 10;
  const lower = Math.floor(raw / place) * place;
  const upper = Math.min(100, lower + place);
  const rounded = roundToNearest(raw, place);
  return {
    id, type: 'round_percent_line', world: worldId, difficulty: diff,
    lineValue: raw, lineLower: lower, lineUpper: upper, place,
    missingSlot: 'none',
    questionText: `${raw}% is close to which multiple of ten percent?`,
    visual: 'numberline',
    numberlineSuffix: '%',
    hint1: `${raw}% is between ${lower}% and ${upper}%.`,
    hint2: `Which is ${raw}% closer to — ${lower}% or ${upper}%?`,
    explanation: `${raw}% is closer to ${rounded}%, so it rounds to ${rounded}%. As a decimal, ${raw}% is about ${(rounded / 100)}.`,
    options: generatePercentOptions(rounded, place, 0, 100),
    correctAnswer: fmtPercent(rounded),
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q4: World word problem — decimal share of a themed quantity → percent
// ═══════════════════════════════════════════════════════════════════
function genQ4(id, diff, worldId) {
  const { percent, decimal, step } = genPercent(diff);
  const name = pick(names);
  const { noun, itemEmoji } = worldContext(worldId);
  const questionText = `In ${WORLDS[worldId % WORLDS.length].name}, ${decimal} of ${name}'s ${noun} are special ${itemEmoji}. What percentage of the ${noun} is that?`;
  return {
    id, type: 'world_word_problem', world: worldId, difficulty: diff,
    percent, decimal, step, itemEmoji, characterName: name, objectName: noun,
    missingSlot: 'percent',
    questionText,
    visual: 'none',
    hint1: `Turn the decimal into a percent by multiplying by 100.`,
    hint2: `${decimal} × 100 = ?`,
    explanation: `${decimal} × 100 = ${percent}, so ${percent}% of ${name}'s ${noun} are special.`,
    options: generatePercentOptions(percent, step),
    correctAnswer: fmtPercent(percent),
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q5: Convert then apply — decimal → percent, then percent OF a quantity
// ═══════════════════════════════════════════════════════════════════
function genQ5(id, diff, worldId) {
  const { percent, decimal, step } = genPercent(diff);
  const total = genQuantity(diff, step);
  const exact = Math.round((percent / 100) * total);
  const name = pick(names);
  const { noun, itemEmoji } = worldContext(worldId);
  const bound = exact < 20 ? 30 : exact < 200 ? exact * 2 : Math.ceil(exact * 1.4);
  return {
    id, type: 'convert_then_apply', world: worldId, difficulty: diff,
    percent, decimal, step, total, exact, itemEmoji, characterName: name, objectName: noun,
    missingSlot: 'exact',
    questionText: `First, ${decimal} written as a percent is ${percent}%. Now find ${percent}% of ${name}'s ${total} ${noun}: ${percent}% of ${total} = ___`,
    visual: 'sentence',
    hint1: `${percent}% means ${percent} out of every 100.`,
    hint2: `${percent}% of ${total} = (${percent} ÷ 100) × ${total}.`,
    explanation: `${percent}% of ${total} = ${exact}. That's how many of ${possessive(name)} ${noun} are special.`,
    options: generateCountDistractors(exact, 0, Math.ceil(bound)),
    correctAnswer: exact,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q6: True / False — is the decimal-percent pair equivalent?
// ═══════════════════════════════════════════════════════════════════
function genQ6(id, diff, worldId) {
  const { percent, decimal, step } = genPercent(diff);
  const isTrue = Math.random() > 0.5;
  const offset = (Math.random() > 0.5 ? 1 : -1) * step * (Math.random() > 0.5 ? 1 : 2);
  const shownPercent = isTrue ? percent : Math.min(99, Math.max(1, percent + offset));
  return {
    id, type: 'true_false_equivalence', world: worldId, difficulty: diff,
    percent, decimal, step, shownPercent,
    missingSlot: 'none',
    questionText: `Is this conversion correct? ${decimal} = ${shownPercent}%`,
    visual: 'sentence',
    hint1: `Multiply ${decimal} by 100 to check.`,
    hint2: `${decimal} × 100 = ${percent}.`,
    explanation: `${decimal} × 100 = ${percent}, so ${decimal} = ${percent}%. The statement shown is ${isTrue ? 'correct ✓' : `not correct ✗ (it should be ${percent}%)`}.`,
    options: ['True', 'False'],
    correctAnswer: isTrue ? 'True' : 'False',
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q7: Bracket match — which pair of percentages does the value fall between?
// ═══════════════════════════════════════════════════════════════════
function genQ7(id, diff, worldId) {
  const step = diff === 1 ? 25 : 10;
  const raw = diff === 1 ? randInt(3, 97) : diff === 2 ? randInt(3, 97) : randInt(1, 99);
  const lower = Math.floor(raw / step) * step;
  const upper = Math.min(100, lower + step);
  return {
    id, type: 'bracket_match', world: worldId, difficulty: diff,
    lineValue: raw, lineLower: lower, lineUpper: upper, place: step,
    missingSlot: 'none',
    questionText: `Which pair of percentages does ${raw}% fall between?`,
    visual: 'numberline_options',
    numberlineSuffix: '%',
    hint1: `${raw}% is close to which multiples of ${step}?`,
    hint2: `Try the two multiples of ${step} nearest to ${raw}%.`,
    explanation: `${raw}% sits between ${lower}% and ${upper}%, so that's the correct pair.`,
    options: generateBracketOptions(lower, upper, step),
    correctAnswer: `${lower}-${upper}`,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q8: Find the original decimal (reverse conversion, misconception-aware)
// ═══════════════════════════════════════════════════════════════════
function genQ8(id, diff, worldId) {
  const { percent } = genPercent(diff);
  const { correct, options } = buildDecimalMisconceptionOptions(percent);
  return {
    id, type: 'find_original_decimal', world: worldId, difficulty: diff,
    percent, correctDecimal: correct,
    missingSlot: 'none',
    questionText: `Which decimal is equal to ${percent}%?`,
    visual: 'sentence',
    hint1: `Divide ${percent} by 100 to change it to a decimal.`,
    hint2: `Moving the decimal point two places to the left gives the decimal form.`,
    explanation: `${percent}% = ${percent} ÷ 100 = ${correct}.`,
    options,
    correctAnswer: fmtDecimal(correct),
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q9: Percent of a larger quantity (extension)
// ═══════════════════════════════════════════════════════════════════
function genQ9(id, diff, worldId) {
  const { percent, decimal, step } = genPercent(diff);
  const total = genQuantity(diff, step) * (diff === 3 ? 2 : 1);
  const exact = Math.round((percent / 100) * total);
  const { noun, itemEmoji } = worldContext(worldId);
  const bound = exact < 50 ? 80 : exact < 500 ? exact * 1.6 : Math.ceil(exact * 1.3);
  return {
    id, type: 'percent_of_quantity', world: worldId, difficulty: diff,
    percent, decimal, total, exact, itemEmoji, objectName: noun,
    missingSlot: 'exact',
    questionText: `${WORLDS[worldId % WORLDS.length].name} has ${total} ${noun} in total. ${percent}% of them are ${itemEmoji}. How many ${noun} is that?`,
    visual: 'sentence',
    hint1: `${percent}% means ${decimal} as a decimal.`,
    hint2: `${decimal} × ${total} = ?`,
    explanation: `${percent}% of ${total} = ${decimal} × ${total} = ${exact} ${noun}.`,
    options: generateCountDistractors(exact, 0, Math.ceil(bound)),
    correctAnswer: exact,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q10: The ×100 / ÷100 operation itself
// ═══════════════════════════════════════════════════════════════════
function genQ10(id, diff, worldId) {
  const { percent, decimal } = genPercent(diff);
  const toPercent = Math.random() > 0.5;
  const questionText = toPercent
    ? `${decimal} × 100 = ___`
    : `${percent} ÷ 100 = ___`;
  const correct = toPercent ? percent : decimal;
  return {
    id, type: 'find_missing_operation', world: worldId, difficulty: diff,
    percent, decimal,
    missingSlot: 'none',
    questionText,
    visual: 'sentence',
    hint1: toPercent ? `Multiplying by 100 shifts the decimal point two places right.` : `Dividing by 100 shifts the decimal point two places left.`,
    hint2: toPercent ? `${decimal} × 100 = ?` : `${percent} ÷ 100 = ?`,
    explanation: toPercent
      ? `${decimal} × 100 = ${percent}.`
      : `${percent} ÷ 100 = ${decimal}.`,
    // NOTE: toPercent's blank is a bare number ("0.8 × 100 = 80"), not a
    // percent-suffixed string, so strip the "%" that generatePercentOptions
    // normally adds — correctAnswer must match the option strings exactly.
    options: toPercent
      ? generatePercentOptions(percent, 1, 0, 100).map((o) => o.replace('%', ''))
      : generateDecimalOptions(percent, 1),
    correctAnswer: toPercent ? `${correct}` : fmtDecimal(correct),
  };
}

const DISTRIBUTION = [
  ['decimal_percent_bond',    genQ1,  [5, 3, 2]],
  ['conversion_sentence_blank', genQ2, [4, 4, 2]],
  ['round_percent_line',      genQ3,  [5, 3, 2]],
  ['world_word_problem',      genQ4,  [3, 4, 3]],
  ['convert_then_apply',      genQ5,  [4, 3, 3]],
  ['true_false_equivalence',  genQ6,  [5, 3, 2]],
  ['bracket_match',           genQ7,  [4, 4, 2]],
  ['find_original_decimal',   genQ8,  [3, 4, 3]],
  ['percent_of_quantity',     genQ9,  [3, 4, 3]],
  ['find_missing_operation',  genQ10, [3, 4, 3]],
];

export function generateSessionQuestions() {
  let all = [];
  let counter = 1;
  // Generate 10 questions per world so every world's word problems can be
  // generated with that exact world's id/context from the start.
  for (let w = 0; w < WORLDS.length; w++) {
    const perWorld = [];
    for (const [type, genFn, [e, m, h]] of DISTRIBUTION) {
      // Roughly 1 of each type per world (10 types × 10 worlds = 100).
      const diffPool = [
        ...Array(e).fill(1), ...Array(m).fill(2), ...Array(h).fill(3),
      ];
      const diff = pick(diffPool);
      perWorld.push(genFn(`${type}_${counter++}`, diff, w));
    }
    all.push(...perWorld);
  }
  all = shuffleArray(all);
  return all;
}

export const BADGE_TESTS = {
  first_conversion:  (s) => s.totalScore > 0,
  hot_streak:        (s) => s.maxStreak >= 5,
  conversion_star:   (s) => s.simulateDone,
  conversion_master: (s) => s.totalQuestions > 0 && s.totalScore / s.totalQuestions >= 0.8,
  perfect_converter: (s) => s.worldResults.some(w => w && w.correct === w.total),
  boss_slayer:       (s) => s.bossWon,
  full_journey:      (s) => s.reflectDone,
};

export function checkBadges(sessionState) {
  return BADGES.filter(b => (BADGE_TESTS[b.id] ? BADGE_TESTS[b.id](sessionState) : false));
}

export function scoreAnswer({ isCorrect, isFirstTry, streak }) {
  if (!isCorrect) return { xp: 0, newStreak: 0 };
  let xp = isFirstTry ? 10 : 5;
  const newStreak = streak + 1;
  if (newStreak >= 5 && newStreak % 5 === 0) xp += 5;
  return { xp, newStreak };
}

export function calcStars(correctCount, totalCount = 10) {
  const pct = totalCount > 0 ? correctCount / totalCount : 0;
  if (pct >= 0.9) return 3;
  if (pct >= 0.7) return 2;
  if (pct >= 0.5) return 1;
  return 0;
}

export function isWorldUnlocked() {
  return true; // direct phase/world switching is allowed throughout
}
