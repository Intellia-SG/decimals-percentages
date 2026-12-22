// src/features/story/storyScripts/slides.js
// Exactly 3 Sections (A, B, C) aligned 1-to-1 with Simulation Stations A, B, C

import storyAImg from '../../../assets/story/story_a.jpg';
import storyBImg from '../../../assets/story/story_b.jpg';
import storyCImg from '../../../assets/story/story_c.jpg';

export const STORY_PANELS = [
  {
    panel: 1,
    section: 'A',
    badge: 'Section A · Ring Toss Booth',
    title: "Maya & Leo's Fun Fair Ring Toss",
    text: "Maya and Leo are running the Ring Toss booth at the school Fun Fair! Maya landed 15 out of 20 rings — that's 0.75 as a decimal. To hand out the right prize on the shelf, they need a percentage! Ollie the Owl shows the magic rule: multiply any decimal by 100 to shift the decimal point two places right. So 0.75 × 100 = 75%!",
    highlight: "Decimal × 100 = Percent · Shift the decimal point 2 places RIGHT (0.75 → 75%)",
    character: "Maya & Ollie",
    characterEmoji: "🎯",
    image: storyAImg,
    imageBg: "#2d1b6b",
    imageEmoji: "🎯",
    bubble: "0.75 × 100 = 75%! Move the decimal point two places right to find our prize tier!"
  },
  {
    panel: 2,
    section: 'B',
    badge: 'Section B · Mall Discount Days',
    title: "Mall Discount Days & Smart Shopping",
    text: "After the Fun Fair, Maya and Leo visit Mall Discount Days! A pair of sporty sneakers is 30% off, and a space backpack is 25% off. To calculate how much money they save, they flip the rule around: divide the percent by 100 to shift the decimal point two places left! So 30% ÷ 100 = 0.30, and 25% ÷ 100 = 0.25!",
    highlight: "Percent ÷ 100 = Decimal · Shift the decimal point 2 places LEFT (30% → 0.30)",
    character: "Ollie the Owl",
    characterEmoji: "🦉",
    image: storyBImg,
    imageBg: "#1a0f4e",
    imageEmoji: "🛍️",
    bubble: "30% ÷ 100 = 0.30! That means 30 cents saved on every dollar at the checkout!"
  },
  {
    panel: 3,
    section: 'C',
    badge: 'Section C · Bake & Lemonade Stand',
    title: "The Bake & Lemonade Stand Ledger",
    text: "On Sunday, Maya and Leo open a School Bake & Lemonade Stand to raise money for charity! Out of every dollar ($1.00 = 100%), 0.45 (45%) pays for fresh lemons and baking mix, and 0.25 (25%) covers cups and napkins. Using a 100-square grid, they see 1.00 − 0.70 = 0.30, so 30% goes straight into the charity jar!",
    highlight: "Every whole is 1.00 = 100% · Parts add up: 0.45 (45%) + 0.25 (25%) + 0.30 (30%) = 100%",
    character: "Leo",
    characterEmoji: "🍋",
    image: storyCImg,
    imageBg: "#160b36",
    imageEmoji: "🍋",
    bubble: "When we shade 45% + 25% on our 100-grid, 30 squares (0.30 = 30%) remain for charity!"
  }
];
