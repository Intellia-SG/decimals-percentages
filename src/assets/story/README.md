# Story artwork — image spec

Each slide image should be **1600 × 420 px** (landscape, ~3.8:1 ratio), JPG or PNG, ideally under ~500KB.

The image fills a fixed-height frame at the top of the story card
(`.story-image-full` in `src/styles/globals.css`) with `object-fit: cover`,
so:
- Keep the important subject matter vertically centred — the frame is
  cropped shorter on mobile (down to 140px tall), so anything near the
  very top/bottom edge may get cropped on small screens.
- Horizontally, allow some breathing room on both sides.

## Files
Replace these 4 files (same names, same 1600×420 size) with your own artwork:

| File  | Scene                                                                                 |
|-------|----------------------------------------------------------------------------------------|
| 1.png | Ring Toss Setup — Maya & Leo at the Fun Fair ring-toss booth, scoreboard showing 18/20 |
| 2.png | Multiply by 100 — Ollie the owl pointing at 0.9 turning into 90% with a ×100 arrow     |
| 3.png | The Conversion Secret — split screen: decimal ×100 = percent, percent ÷100 = decimal   |
| 4.png | Celebration — Maya & Leo updating a leaderboard full of percentages, confetti          |

## Fallback
If an image fails to load (missing file, bad path, etc.), `StoryPhase.jsx`
automatically shows a "🖼️ Image coming soon" placeholder instead of a
broken image icon — so the module keeps working even before final art
is dropped in.
