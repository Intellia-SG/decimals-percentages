# Decimals ↔ Percentages — Convert Between Them Like a Pro!

Interactive Grade 5 Math module teaching students to **convert between
decimals and percentages** (multiply by 100 to go decimal → percent,
divide by 100 to go percent → decimal), and apply that skill to real-life
situations like discounts, scores, and profit.

Built with the same architecture, styling, and 5-phase learning flow as
the Grade 4 "Addition & Subtraction — Estimate Before You Solve" module:
**Wonder → Story → Simulate → Practice → Reflect**.

## Quick start

```bash
npm install
npm run dev       # local dev server
npm run build     # production build → dist/
```

## What's inside

- **Wonder** — 5 curiosity-hook questions about decimals and percentages.
- **Story** — "Maya & Leo's Fun Fair Booth", a 4-slide story introducing
  the ×100 / ÷100 conversion trick, narrated by Ollie the owl.
- **Simulate** — 3 hands-on, game-like missions (not plain Q&A):
  1. **🎯 Ring Toss Mission** — drag a slider to shift the decimal point
     two places and watch it turn into a percent live, then tap the
     matching answer.
  2. **🛍️ Shopping Mission** — drag a discount slider until it matches a
     given decimal discount, watching the sale price update in real time.
  3. **💰 Business Mission** — tap segments of a profit bar to build your
     percent answer for a lemonade-stand earnings problem.
- **Practice** *(formerly "Play")* — 100 procedurally-generated questions
  (10 types × 10 themed worlds) with 4 modes (Guided, Independent, Timed,
  Boss Battle). Every world's word problems are always about that world's
  own theme — e.g. Candy Carnival questions are always about candies,
  Pizza Palace questions are always about pizza slices, and so on.
- **Reflect** — recap quiz, key takeaways, and a confidence check-in.

## Story artwork

Slide images live in `src/assets/story/1.png` … `4.png` and are currently
**placeholders** — replace them with your own generated artwork at the
same file names.

**Recommended size: 1600 × 420 px, landscape** (exactly the same frame
size and aspect ratio as the reference module). The container displays
images with `object-fit: cover`, so anything close to this ~3.8:1
landscape ratio will crop cleanly; keep the main subject centered.

Suggested scenes (see `src/assets/story/README.md` for details):
1. Maya & Leo at the Fun Fair ring-toss booth, scoreboard showing 18/20
2. Ollie the owl showing 0.9 turning into 90% with a ×100 arrow
3. The Decimal ×100 = Percent secret revealed
4. Maya & Leo celebrating with a leaderboard full of percentages

If an image file is missing, the app gracefully shows an "Image coming
soon" placeholder instead of crashing.

## Audio narration

No pre-generated audio is bundled with this module (`src/utils/audioMap.js`
is empty). Narration calls simply no-op silently until you generate audio.
Narrated text always spells out "percent" in full (never the "%" symbol),
so the text-to-speech voice never has to guess how to read an abbreviation
aloud — the on-screen text still uses "%" freely for readability.

To generate narration audio:
1. Add `VITE_ELEVENLABS_API_KEY=...` to a `.env.local` file.
2. Run `npm run generate-audio`.
3. Run `npm run clean-audio` any time to remove orphaned audio files.

## Large-text / accessibility notes

Font sizes and tap targets are intentionally larger in the **Simulate**
and **Practice** (games) phases for readability and easier navigation on
touch devices. The Story, Wonder, Reflect, and Intro screens keep the
reference module's original type scale. This is implemented via a single
`.game-scale` marker class (see the "LARGE-FONT / EASY-NAVIGATION
OVERRIDES" section at the bottom of `src/styles/globals.css`) — adjust the
sizes there if you want to tune it further. The layout is fully responsive
down to small mobile widths.

## Architecture

Same structure as the reference module:

```
src/
  config/          — characters, worlds/badges/modes, audio settings
  core/
    questions/      — procedural question bank + session/scoring helpers
    audio/          — narration hook
    hooks/          — keyboard & viewport helpers
  components/       — shared UI (buttons, diagrams, HUD, number pad, ...)
  features/
    wonder/  story/  simulate/  practice/  reflect/
  styles/          — design tokens + global CSS (theme-able)
```

### What changed vs. the reference module (besides topic/grade)

- `features/play/` → `features/practice/` (phase renamed "Practice" on
  screen and in the journey bar; internal phase id is `practice`).
- `EstimationDiagram` → `ConversionDiagram` (decimal ⇄ percent bond with a
  ×100 / ÷100 arrow, same visual language and sizing as the original).
- `NumberLineDiagram` gained an optional `suffix` prop (e.g. `%`) so the
  same component can label percent number lines.
- Simulate stations are brand-new, topic-specific "missions" (drag a
  slider / tap a bar) rather than the reference's tap-to-round cards —
  see the Simulate section above.
- 10 worlds are decimal/percentage-themed, and each world's word problems
  use that world's own noun/context (`WORLDS[i].noun` in
  `worlds.config.js`), so questions always match the world's title.
