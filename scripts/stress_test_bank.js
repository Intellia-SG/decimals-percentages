// scripts/stress_test_bank.js
import fs from 'fs';
import { generateSessionQuestions } from '../src/core/questions/questionBank.js';
import { generateModeQuestions, getReflectQuestions, resetSession } from '../src/core/questions/questionFactory.js';
import { WORLDS, PRACTICE_MODES } from '../src/config/worlds.config.js';
import { RECAP_QUESTIONS } from '../src/data/recap.js';

console.log('--- Running Grade 5 Decimals & Percentages Module Verification ---');

// 1. Verify Story A/B/C structure & Recap structure
const slidesSrc = fs.readFileSync(new URL('../src/features/story/storyScripts/slides.js', import.meta.url), 'utf8');
const sectionsFound = [...slidesSrc.matchAll(/section:\s*'([ABC])'/g)].map((m) => m[1]);
if (sectionsFound.join(',') !== 'A,B,C') {
  throw new Error(`Expected story sections A,B,C, found: ${sectionsFound.join(',')}`);
}
console.log('✓ Story Phase has exactly 3 sections: A, B, C');

if (RECAP_QUESTIONS.length !== 3) {
  throw new Error(`Expected 3 recap questions, got ${RECAP_QUESTIONS.length}`);
}
for (const rq of RECAP_QUESTIONS) {
  const correctOpts = rq.options.filter((o) => o.correct);
  if (correctOpts.length !== 1) throw new Error(`Recap question ${rq.id} must have exactly 1 correct option`);
}
console.log('✓ Reflect Phase recap quiz verified (3 questions, 1 correct each)');

// 2. Stress test 50 full session generations (50 x 100 = 5,000 questions)
for (let run = 0; run < 50; run++) {
  const bank = generateSessionQuestions();
  if (bank.length !== 100) throw new Error(`Run ${run}: expected 100 questions, got ${bank.length}`);

  for (const q of bank) {
    if (!q.id || !q.questionText || !q.explanation || !q.hint1 || !q.hint2) {
      throw new Error(`Run ${run}: missing fields in question ${q.id}`);
    }
    if (!Array.isArray(q.options)) throw new Error(`Question ${q.id} missing options`);
    const expectedOptCount = q.type === 'true_false_equivalence' ? 2 : 4;
    if (q.options.length !== expectedOptCount) {
      throw new Error(`Question ${q.id} (${q.type}) expected ${expectedOptCount} options, got ${q.options.length}`);
    }
    const uniqueOpts = new Set(q.options.map(String));
    if (uniqueOpts.size !== q.options.length) {
      throw new Error(`Question ${q.id} (${q.type}) has duplicate options: ${JSON.stringify(q.options)}`);
    }
    if (!q.options.includes(q.correctAnswer)) {
      throw new Error(`Question ${q.id} (${q.type}) correctAnswer "${q.correctAnswer}" not in options ${JSON.stringify(q.options)}`);
    }
    if (q.type === 'true_false_equivalence') {
      const shownMatches = q.shownPercent === q.percent;
      if ((shownMatches && q.correctAnswer !== 'True') || (!shownMatches && q.correctAnswer !== 'False')) {
        throw new Error(`Question ${q.id} True/False mismatch: shown=${q.shownPercent}, percent=${q.percent}, ans=${q.correctAnswer}`);
      }
    }
  }
}
console.log('✓ 50-run (5,000 questions) invariant & distractor stress test passed');

// 3. Test factory mode counts across all 10 worlds & 4 modes
for (let run = 0; run < 10; run++) {
  resetSession();
  for (const w of WORLDS) {
    for (const m of PRACTICE_MODES) {
      const qs = generateModeQuestions(w.id, m.questionCount, { excludeHard: m.id === 'guided' });
      if (qs.length !== m.questionCount) {
        throw new Error(`World ${w.id}, Mode ${m.id}: expected ${m.questionCount}, got ${qs.length}`);
      }
      if (m.id === 'guided' && qs.some((q) => q.difficulty >= 3)) {
        throw new Error(`World ${w.id} guided mode leaked difficulty-3 question`);
      }
    }
  }
  const reflectQs = getReflectQuestions(5);
  if (reflectQs.length !== 5) throw new Error(`Expected 5 reflect questions, got ${reflectQs.length}`);
}
console.log('✓ All 10 worlds × 4 modes (including Guided difficulty filter) verified across 10 seeds');
console.log('--- ALL CHECKS PASSED ---');
