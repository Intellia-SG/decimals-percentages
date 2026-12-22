// src/features/simulate/simulations/RingTossMission.jsx
// Station A (Aligned with Story Section A: Maya & Leo's Fun Fair Ring Toss Booth)
import React, { useState } from 'react';
import prizeShelfImg from '../../../assets/sim/sim_a_prizes.jpg';
import { playClickSound, playCorrectChime, sounds, narrate } from '../../../utils/audio.js';

const ROUNDS = [
  {
    id: 0,
    player: 'Maya',
    hits: 15,
    total: 20,
    decimalStr: '0.75',
    step1Str: '7.5',
    percent: 75,
    targetPrizeId: 'trophy',
    storyNote: 'Maya landed 15 out of 20 rings (15 ÷ 20 = 0.75).',
  },
  {
    id: 1,
    player: 'Leo',
    hits: 9,
    total: 20,
    decimalStr: '0.45',
    step1Str: '4.5',
    percent: 45,
    targetPrizeId: 'bear',
    storyNote: 'Leo landed 9 out of 20 rings (9 ÷ 20 = 0.45).',
  },
  {
    id: 2,
    player: 'Zoe',
    hits: 18,
    total: 20,
    decimalStr: '0.90',
    step1Str: '9.0',
    percent: 90,
    targetPrizeId: 'star',
    storyNote: 'Zoe landed 18 out of 20 rings (18 ÷ 20 = 0.90).',
  },
];

const PRIZE_QUADRANTS = [
  { id: 'cap',    name: 'Carnival Cap',    tierPercent: 25 },
  { id: 'bear',   name: 'Teddy Bear',      tierPercent: 45 },
  { id: 'star',   name: 'Star Plush',      tierPercent: 90 },
  { id: 'trophy', name: 'Champion Trophy', tierPercent: 75 },
];

export default function RingTossMission({ onComplete, audioEnabled = true }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [shiftStep, setShiftStep] = useState(0);
  const [pickedPrize, setPickedPrize] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const round = ROUNDS[roundIdx];
  const unlocked = shiftStep === 2;
  const shiftLabels = [round.decimalStr, round.step1Str, `${round.percent}%`];
  const shiftOps = ['× 1 (Original Decimal)', '× 10 (1 place right)', '× 100 (2 places right)'];

  const handleShift = (step) => {
    playClickSound();
    setShiftStep(step);
  };

  const handleSelectPrize = (prize) => {
    if (!unlocked || feedback?.ok) return;
    playClickSound();
    setPickedPrize(prize.id);

    if (prize.id === round.targetPrizeId) {
      playCorrectChime();
      setScore((s) => s + 1);
      setFeedback({
        ok: true,
        msg: `Spot on! ${round.decimalStr} × 100 = ${round.percent}%, so ${round.player} wins the ${prize.name}!`,
      });
      if (audioEnabled) {
        narrate(`Spot on! ${round.decimalStr} times 100 equals ${round.percent} percent!`, true);
      }
    } else {
      sounds.wrong();
      setFeedback({
        ok: false,
        msg: `The ${prize.name} needs ${prize.tierPercent}%. Remember: ${round.decimalStr} × 100 = ${round.percent}%!`,
      });
    }
  };

  const handleNext = () => {
    playClickSound();
    if (roundIdx < ROUNDS.length - 1) {
      setRoundIdx((r) => r + 1);
      setShiftStep(0);
      setPickedPrize(null);
      setFeedback(null);
    } else {
      setFinished(true);
      onComplete?.(score);
    }
  };

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white select-none overflow-hidden">
      {/* Top Round & Score Strip */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎯</span>
          <span className="font-display font-black text-sm sm:text-base md:text-lg text-cyan-300">
            {round.storyNote}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs sm:text-sm font-mono font-black text-amber-300 bg-amber-400/15 px-3 py-0.5 rounded-full border border-amber-400/40">
            Round {roundIdx + 1} / {ROUNDS.length}
          </span>
          <span className="text-xs sm:text-sm font-mono font-black text-emerald-300 bg-emerald-400/15 px-3 py-0.5 rounded-full border border-emerald-400/40">
            Hits: {round.hits}/{round.total}
          </span>
        </div>
      </div>

      {/* Main 2-Column Interactive Workbench */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 flex-1 min-h-0 overflow-hidden">
        {/* Left: Peg Board + Decimal Shifter Controls */}
        <div className="md:col-span-6 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-3 flex flex-col justify-between gap-2 overflow-hidden">
          <div className="bg-[#0b041c] border border-white/15 rounded-xl p-2.5 shrink-0">
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-200 mb-1.5">
              <span>🎯 Ring Board ({round.hits}/{round.total} pegs)</span>
              <span className="font-mono text-amber-300 font-black">{round.hits}/{round.total} = {round.decimalStr}</span>
            </div>
            <div className="grid grid-cols-10 gap-1">
              {Array.from({ length: round.total }, (_, i) => {
                const hit = i < round.hits;
                return (
                  <div
                    key={i}
                    className={`h-5 sm:h-6 rounded-md flex items-center justify-center text-xs font-black border ${
                      hit
                        ? 'bg-amber-400/25 border-amber-400 text-amber-300 shadow-[0_0_6px_rgba(250,204,21,0.35)]'
                        : 'bg-white/5 border-white/10 text-slate-500'
                    }`}
                  >
                    {hit ? '⭕' : '·'}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-[#0b041c] border border-cyan-400/30 rounded-xl p-3 flex flex-col justify-between flex-1 min-h-0">
            <span className="font-display font-black text-xs sm:text-sm text-amber-300 uppercase tracking-wide">
              Step 1: Shift the Decimal Point (× 100)
            </span>

            <div className="flex flex-col items-center justify-center my-1">
              <div className="font-display font-black text-4xl sm:text-5xl text-amber-300 tracking-wider bg-[#1a0d3c] border-2 border-amber-400/50 rounded-2xl px-7 py-1.5 shadow-lg">
                {shiftLabels[shiftStep]}
              </div>
              <span className="text-xs sm:text-sm font-bold text-cyan-300 mt-1">
                {shiftOps[shiftStep]}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { step: 0, label: '× 1',   sub: round.decimalStr },
                { step: 1, label: '× 10',  sub: round.step1Str },
                { step: 2, label: '× 100', sub: `${round.percent}%` },
              ].map((btn) => (
                <button
                  key={btn.step}
                  onClick={() => handleShift(btn.step)}
                  className={`py-2 px-2 rounded-xl border-2 font-display font-black text-sm sm:text-base transition cursor-pointer flex flex-col items-center ${
                    shiftStep === btn.step
                      ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200 shadow-md'
                      : 'bg-white/5 hover:bg-white/10 border-white/15 text-slate-300'
                  }`}
                >
                  <span>{btn.label}</span>
                  <span className="text-xs sm:text-sm font-mono opacity-90">{btn.sub}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Interactive 2x2 Prize Shelf Image */}
        <div className="md:col-span-6 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-3 flex flex-col justify-between gap-2 overflow-hidden">
          <div className="flex items-center justify-between shrink-0 gap-2">
            <span className="font-display font-black text-xs sm:text-sm text-amber-300 uppercase tracking-wide">
              Step 2: Tap Matching Prize
            </span>
            <span className={`text-xs sm:text-sm font-bold px-2.5 py-0.5 rounded-full ${
              unlocked ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-slate-300'
            }`}>
              {unlocked ? '🔓 Unlocked' : '🔒 Tap ×100 first'}
            </span>
          </div>

          <div className="relative w-full flex-1 min-h-[170px] rounded-2xl overflow-hidden border-2 border-amber-400/40 shadow-xl bg-[#140933]">
            <img
              src={prizeShelfImg}
              alt="Fun Fair 2x2 Prize Shelf with Carnival Cap, Teddy Bear, Star Plush, and Champion Trophy"
              className="w-full h-full object-cover select-none pointer-events-none"
            />

            <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
              {PRIZE_QUADRANTS.map((prize) => {
                const isPicked = pickedPrize === prize.id;
                const isRight = prize.id === round.targetPrizeId;
                return (
                  <button
                    key={prize.id}
                    disabled={!unlocked || feedback?.ok}
                    onClick={() => handleSelectPrize(prize)}
                    aria-label={`Select ${prize.name} for ${prize.tierPercent} percent`}
                    className={`relative flex flex-col justify-between p-2 transition-all cursor-pointer border ${
                      !unlocked
                        ? 'bg-black/45 border-white/10 cursor-not-allowed'
                        : isPicked && isRight
                        ? 'bg-emerald-500/25 border-2 border-emerald-400 shadow-[inset_0_0_24px_rgba(74,222,128,0.5)]'
                        : isPicked && !isRight
                        ? 'bg-rose-500/25 border-2 border-rose-400'
                        : 'bg-transparent hover:bg-amber-400/15 border-transparent hover:border-amber-300/70'
                    }`}
                  >
                    <span className="self-end bg-[#120728]/90 border border-amber-400/70 text-amber-300 font-display font-black text-sm sm:text-base px-3 py-0.5 rounded-full shadow">
                      {prize.tierPercent}%
                    </span>
                    <span className="self-start bg-[#120728]/90 border border-white/25 text-white font-display font-bold text-xs sm:text-sm px-2.5 py-0.5 rounded-lg shadow">
                      {prize.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Feedback / Next Bar */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl px-3.5 py-2 flex items-center justify-between gap-2 shrink-0 min-h-[48px]">
        {feedback ? (
          <>
            <span className={`text-sm sm:text-base font-extrabold ${feedback.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
              {feedback.ok ? '🎉 ' : '💡 '}
              {feedback.msg}
            </span>
            {feedback.ok && !finished && (
              <button
                onClick={handleNext}
                className="btn-gold font-display font-black text-sm sm:text-base py-1.5 px-5 rounded-full shrink-0"
              >
                {roundIdx < ROUNDS.length - 1 ? 'Next Player →' : 'Complete Station A ✓'}
              </button>
            )}
            {finished && (
              <span className="text-sm font-black text-emerald-300 bg-emerald-950/80 border border-emerald-400/50 px-3.5 py-1 rounded-full shrink-0">
                ✅ Station A Complete!
              </span>
            )}
          </>
        ) : (
          <span className="text-sm sm:text-base text-slate-200 font-bold">
            {unlocked
              ? `Now tap the prize cubby labeled ${round.percent}% on the shelf!`
              : `Click × 10 then × 100 on the left to convert ${round.decimalStr} into a percentage.`}
          </span>
        )}
      </div>
    </div>
  );
}
