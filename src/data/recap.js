// src/data/recap.js — Reflect Phase 3-question conceptual recap (Grade 5 Decimals ↔ Percentages)

export const RECAP_QUESTIONS = [
  {
    id: 'recap-1',
    prompt: 'Maya landed 0.75 of her ring tosses at the Fun Fair. How do you change 0.75 into a percentage?',
    options: [
      { text: 'Multiply by 100 (move the decimal point 2 places right) to get 75%.', correct: true },
      { text: 'Divide by 100 to get 0.0075%.', correct: false },
      { text: 'Multiply by 10 to get 7.5%.', correct: false },
      { text: 'Just add a % sign to make 0.75%.', correct: false },
    ],
    explanation: 'Multiplying a decimal by 100 shifts the decimal point two places to the right: 0.75 × 100 = 75%!'
  },
  {
    id: 'recap-2',
    prompt: 'A backpack at Mall Discount Days is 30% off. What is 30% written as a decimal?',
    options: [
      { text: '0.30 (or 0.3) — divide 30 by 100 and move the decimal point 2 places left.', correct: true },
      { text: '3.0 — move the decimal point 1 place left.', correct: false },
      { text: '0.03 — move the decimal point 3 places left.', correct: false },
      { text: '30.0 — percent and decimal are always the same number.', correct: false },
    ],
    explanation: 'Percent means "out of 100", so 30% = 30 ÷ 100 = 0.30 (which is the same as 0.3).'
  },
  {
    id: 'recap-3',
    prompt: 'At the Lemonade Stand, 0.45 of sales pay for lemons and 0.25 pay for cups. What percent is left as profit?',
    options: [
      { text: '30% (because 45% + 25% = 70%, and 100% − 70% = 30%)', correct: true },
      { text: '70% (just add 45% and 25% together)', correct: false },
      { text: '20% (because 45% − 25% = 20%)', correct: false },
      { text: '3% (because 1.00 − 0.70 = 0.03)', correct: false },
    ],
    explanation: 'The whole stand income is 1.00 = 100%. Together, 0.45 + 0.25 = 0.70 (70%), leaving 1.00 − 0.70 = 0.30 = 30% profit!'
  }
];
