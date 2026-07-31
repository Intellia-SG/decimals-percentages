// src/features/story/storyScripts/slides.js
//
// All 4 story slides for "Maya & Leo's Fun Fair Booth".
// Slide images are imported from src/assets/story/ by StoryPhase.jsx;
// see src/assets/story/README.md for the artwork spec.

export const STORY_SLIDES = [
  {
    title: "Maya & Leo's Fun Fair Booth 🎯",
    text: "Maya and Leo are running the Ring Toss booth at the school Fun Fair. Maya landed 18 rings out of 20 throws — that's 0.9 as a decimal. Before they update the leaderboard, Leo wonders... what percentage is that?",
    highlight: "🤔  What percentage is 0.9?",
    answer: null,
    narrationIdx: 0,
    img: '/assets/story/1.png'
  },
  {
    title: "Multiply by 100! 🔵",
    text: "Ollie the owl swooped in with a trick: to turn a decimal into a percent, multiply it by 100 — that just shifts the decimal point two places to the right! 0.9 × 100 = 90. So 0.9 is the same as 90%.",
    highlight: "➕  0.9 × 100 = 90%",
    answer: null,
    narrationIdx: 1,
    img: '/assets/story/2.png'
  },
  {
    title: "The Conversion Secret 🧩",
    text: "\"To change a decimal to a percent, multiply by 100. To change a percent back to a decimal, divide by 100!\" said Ollie. \"The digits stay the same — only the decimal point moves.\"",
    highlight: "🧩  Decimal × 100 = Percent  |  Percent ÷ 100 = Decimal",
    answer: "Remember: multiplying by 100 shifts the decimal point two places right. Dividing by 100 shifts it two places left!",
    narrationIdx: 2,
    img: '/assets/story/3.png'
  },
  {
    title: "Let's Practice Together! 🚀",
    text: "Maya and Leo updated the whole leaderboard using their new trick — no more guessing! \"Can we practice more conversions?\" they asked.",
    highlight: "🚀  Decimals and Percentages — here we come!",
    answer: null,
    narrationIdx: 3,
    img: '/assets/story/4.png'
  },
];
