// src/features/simulate/simulations/BusinessMission.jsx
// Station C (Aligned with Story Section C: Bake & Lemonade Stand)
import React, { useState } from 'react';
import standCounterImg from '../../../assets/sim/sim_c_stand.jpg';
import { playClickSound, playCorrectChime, sounds, narrate } from '../../../utils/audio.js';

const ROUNDS = [
  {
    id: 0,
    day: 'Friday Stand',
    totalSales: 20,
    supplyDec: 0.45,
    cupsDec: 0.25,
    profitDec: 0.30,
    profitPct: 30,
    profitDollars: 6,
    note: 'Friday brought in $20! 0.45 paid for lemons & cupcakes, and 0.25 paid for cups.',
  },
  {
    id: 1,
    day: 'Saturday Stand',
    totalSales: 50,
    supplyDec: 0.35,
    cupsDec: 0.25,
    profitDec: 0.40,
    profitPct: 40,
    profitDollars: 20,
    note: 'Saturday brought in $50! 0.35 paid for lemons & cupcakes, and 0.25 paid for cups.',
  },
  {
    id: 2,
    day: 'Sunday Championship',
    totalSales: 100,
    supplyDec: 0.30,
    cupsDec: 0.10,
    profitDec: 0.60,
    profitPct: 60,
    profitDollars: 60,
    note: 'Sunday brought in $100! 0.30 paid for ingredients, and 0.10 paid for cups.',
  },
];

export default function BusinessMission({ onComplete, audioEnabled = true }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [guessPct, setGuessPct] = useState(0);
  const [inspectedSpot, setInspectedSpot] = useState('jar');
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const round = ROUNDS[roundIdx];
  const supplyPct = Math.round(round.supplyDec * 100);
  const cupsPct = Math.round(round.cupsDec * 100);
  const costsPct = supplyPct + cupsPct;
  const guessDec = (guessPct / 100).toFixed(2);
  const liveProfitDollars = Math.round(round.totalSales * (guessPct / 100) * 100) / 100;
  const totalCheckPct = costsPct + guessPct;

  const handleTapBlock = (pctVal) => {
    if (feedback?.ok) return;
    playClickSound();
    setGuessPct(pctVal);
    setFeedback(null);
  };

  const handleStep = (delta) => {
    if (feedback?.ok) return;
    playClickSound();
    setGuessPct((prev) => Math.min(100, Math.max(0, prev + delta)));
    setFeedback(null);
  };

  const handleCheck = () => {
    if (guessPct === 0 || feedback?.ok) return;
    playClickSound();
    if (guessPct === round.profitPct) {
      playCorrectChime();
      setScore((s) => s + 1);
      setFeedback({
        ok: true,
        msg: `Ledger balanced! ${supplyPct}% + ${cupsPct}% + ${round.profitPct}% = 100%, so $${round.profitDollars} goes to charity!`,
      });
      if (audioEnabled) {
        narrate(`Ledger balanced! ${round.profitPct} percent profit means ${round.profitDollars} dollars for charity!`, true);
      }
    } else {
      sounds.wrong();
      setFeedback({
        ok: false,
        msg: `Costs add up to ${costsPct}% (${(costsPct / 100).toFixed(2)}). Subtract ${costsPct}% from 100% to find the charity profit!`,
      });
    }
  };

  const handleNext = () => {
    playClickSound();
    if (roundIdx < ROUNDS.length - 1) {
      setRoundIdx((r) => r + 1);
      setGuessPct(0);
      setFeedback(null);
    } else {
      setFinished(true);
      onComplete?.(score);
    }
  };

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white select-none overflow-hidden">
      {/* Top Stand Brief */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xl">🍋</span>
          <span className="font-display font-black text-sm sm:text-base md:text-lg text-cyan-300">
            {round.note}
          </span>
        </div>
        <span className="text-xs sm:text-sm font-mono font-black text-amber-300 bg-amber-400/15 px-3 py-0.5 rounded-full border border-amber-400/40">
          {round.day} ({roundIdx + 1}/{ROUNDS.length})
        </span>
      </div>

      {/* Main 2-Column Ledger Workbench */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 flex-1 min-h-0 overflow-hidden">
        {/* Left: Interactive Stand Counter Image + 100-Square Grid */}
        <div className="md:col-span-6 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-3 flex flex-col justify-between gap-2 overflow-hidden">
          <div className="relative h-32 sm:h-36 w-full rounded-xl overflow-hidden border-2 border-amber-400/40 shrink-0 bg-[#140933]">
            <img
              src={standCounterImg}
              alt="School Bake and Lemonade Stand counter with lemonade pitcher, cups, cupcakes, charity jar, and register"
              className="w-full h-full object-cover select-none pointer-events-none"
            />
            <div className="absolute inset-0 grid grid-cols-3">
              <button
                type="button"
                onClick={() => { playClickSound(); setInspectedSpot('lemons'); }}
                className={`flex flex-col justify-start items-start p-1.5 transition cursor-pointer ${
                  inspectedSpot === 'lemons' ? 'bg-amber-400/15 border-b-2 border-amber-400' : 'hover:bg-white/5'
                }`}
              >
                <span className="bg-[#120728]/90 border border-amber-400/70 text-amber-300 font-mono font-black text-xs px-2.5 py-0.5 rounded-full shadow">
                  🍋 {round.supplyDec.toFixed(2)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => { playClickSound(); setInspectedSpot('cups'); }}
                className={`flex flex-col justify-start items-center p-1.5 transition cursor-pointer ${
                  inspectedSpot === 'cups' ? 'bg-pink-400/15 border-b-2 border-pink-400' : 'hover:bg-white/5'
                }`}
              >
                <span className="bg-[#120728]/90 border border-pink-400/70 text-pink-300 font-mono font-black text-xs px-2.5 py-0.5 rounded-full shadow">
                  🥤 {round.cupsDec.toFixed(2)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => { playClickSound(); setInspectedSpot('jar'); }}
                className={`flex flex-col justify-start items-end p-1.5 transition cursor-pointer ${
                  inspectedSpot === 'jar' ? 'bg-emerald-400/15 border-b-2 border-emerald-400' : 'hover:bg-white/5'
                }`}
              >
                <span className="bg-[#120728]/90 border border-emerald-400/70 text-emerald-300 font-mono font-black text-xs px-2.5 py-0.5 rounded-full shadow">
                  🏺 {guessPct}%
                </span>
              </button>
            </div>

            <div className="absolute bottom-1.5 right-2 bg-[#120728]/95 border border-amber-400/60 px-3 py-0.5 rounded-full text-xs sm:text-sm font-mono font-black text-amber-300 pointer-events-none">
              Total Sales: ${round.totalSales} (1.00 = 100%)
            </div>
          </div>

          <div className="bg-[#0b041c] border border-white/15 rounded-xl p-2.5 flex items-center justify-between gap-3 flex-1 min-h-0">
            <div
              className="grid grid-cols-10 gap-[2px] p-1 bg-black/40 rounded-lg border border-white/10 shrink-0"
              aria-label={`100-square ledger grid: ${supplyPct} yellow, ${cupsPct} pink, ${guessPct} green`}
            >
              {Array.from({ length: 100 }, (_, i) => {
                let cls = 'bg-white/10';
                if (i < supplyPct) cls = 'bg-amber-400';
                else if (i < costsPct) cls = 'bg-pink-400';
                else if (i < costsPct + guessPct) cls = 'bg-emerald-400';
                return <div key={i} className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-[1px] ${cls}`} />;
              })}
            </div>

            <div className="flex flex-col gap-1 text-xs sm:text-sm font-bold flex-1">
              <div className="flex items-center justify-between text-amber-300">
                <span>🍋 Lemons &amp; Mix</span>
                <span className="font-mono">{round.supplyDec.toFixed(2)} = {supplyPct}%</span>
              </div>
              <div className="flex items-center justify-between text-pink-300">
                <span>🥤 Cups</span>
                <span className="font-mono">{round.cupsDec.toFixed(2)} = {cupsPct}%</span>
              </div>
              <div className="flex items-center justify-between text-emerald-300 border-t border-white/15 pt-1">
                <span>🏺 Profit</span>
                <span className="font-mono">{guessDec} = {guessPct}%</span>
              </div>
              <div className={`flex items-center justify-between text-xs sm:text-sm font-mono font-black ${
                totalCheckPct === 100 ? 'text-emerald-300' : totalCheckPct > 100 ? 'text-rose-300' : 'text-cyan-300'
              }`}>
                <span>Total Sum:</span>
                <span>{totalCheckPct}% / 100%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Interactive 10% Profit Bar Builder */}
        <div className="md:col-span-6 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-3 flex flex-col justify-between gap-2 overflow-hidden">
          <div className="shrink-0">
            <span className="font-display font-black text-xs sm:text-sm text-amber-300 uppercase tracking-wide block">
              Step 1: Set the Remaining Charity Profit %
            </span>
            <span className="text-xs sm:text-sm text-slate-200 font-bold">
              Tap a block (10% each) or adjust by 5% so Costs + Profit = 100%!
            </span>
          </div>

          <div className="bg-[#0b041c] border border-white/15 rounded-xl p-3 flex flex-col gap-2.5">
            <div className="grid grid-cols-10 gap-1">
              {Array.from({ length: 10 }, (_, i) => {
                const blockPct = (i + 1) * 10;
                const filled = blockPct <= guessPct;
                return (
                  <button
                    key={blockPct}
                    disabled={feedback?.ok}
                    onClick={() => handleTapBlock(blockPct)}
                    aria-label={`${blockPct} percent`}
                    className={`h-11 rounded-lg border font-mono font-black text-xs transition cursor-pointer flex items-end justify-center pb-1 ${
                      filled
                        ? 'bg-emerald-400/85 border-emerald-300 text-slate-950 shadow-[0_0_10px_rgba(74,222,128,0.4)]'
                        : 'bg-white/5 hover:bg-white/15 border-white/15 text-slate-300'
                    }`}
                  >
                    {blockPct}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={guessPct <= 0 || feedback?.ok}
                  onClick={() => handleStep(-5)}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-black disabled:opacity-30 cursor-pointer"
                >
                  −5%
                </button>
                <button
                  type="button"
                  disabled={guessPct >= 100 || feedback?.ok}
                  onClick={() => handleStep(5)}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-black disabled:opacity-30 cursor-pointer"
                >
                  +5%
                </button>
              </div>
              <span className="text-sm sm:text-base font-black text-emerald-300">
                {guessPct}% ({guessDec}) = <span className="text-amber-300 font-mono">${liveProfitDollars.toFixed(2)}</span>
              </span>
            </div>
          </div>

          <button
            disabled={guessPct === 0 || feedback?.ok}
            onClick={handleCheck}
            className="btn-gold font-display font-black text-sm sm:text-base py-2.5 px-4 rounded-full w-full disabled:opacity-40 shrink-0"
          >
            Check Stand Ledger ✓
          </button>
        </div>
      </div>

      {/* Bottom Feedback Strip */}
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
                {roundIdx < ROUNDS.length - 1 ? 'Next Day →' : 'Complete Station C ✓'}
              </button>
            )}
            {finished && (
              <span className="text-sm font-black text-emerald-300 bg-emerald-950/80 border border-emerald-400/50 px-3.5 py-1 rounded-full shrink-0">
                ✅ Station C Complete!
              </span>
            )}
          </>
        ) : (
          <span className="text-sm sm:text-base text-slate-200 font-bold">
            Costs = {supplyPct}% + {cupsPct}% = {costsPct}%. Set the charity profit % so the ledger reaches 100%!
          </span>
        )}
      </div>
    </div>
  );
}
