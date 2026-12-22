// src/features/simulate/simulations/ShoppingMission.jsx
// Station B (Aligned with Story Section B: Mall Discount Days)
import React, { useState } from 'react';
import shopShelfImg from '../../../assets/sim/sim_b_shop.jpg';
import { playClickSound, playCorrectChime, sounds, narrate } from '../../../utils/audio.js';

const ROUNDS = [
  {
    id: 0,
    targetItemId: 'sneakers',
    itemName: 'Sporty Sneakers',
    originalPrice: 60,
    discountPercent: 30,
    discountDecimal: '0.30',
    salePrice: 42,
    savedAmount: 18,
    clue: 'A customer wants the Sporty Sneakers with a 0.30 (30%) discount!',
  },
  {
    id: 1,
    targetItemId: 'backpack',
    itemName: 'Space Backpack',
    originalPrice: 40,
    discountPercent: 25,
    discountDecimal: '0.25',
    salePrice: 30,
    savedAmount: 10,
    clue: 'Next customer! Find the Space Backpack and set a 0.25 (25%) discount!',
  },
  {
    id: 2,
    targetItemId: 'headphones',
    itemName: 'Wireless Headphones',
    originalPrice: 50,
    discountPercent: 40,
    discountDecimal: '0.40',
    salePrice: 30,
    savedAmount: 20,
    clue: 'Final customer! Tap the Wireless Headphones and set a 0.40 (40%) discount!',
  },
];

const SHOP_QUADRANTS = [
  { id: 'headphones', name: 'Headphones',  price: 50 },
  { id: 'backpack',   name: 'Backpack',    price: 40 },
  { id: 'sneakers',   name: 'Sneakers',    price: 60 },
  { id: 'sciencekit', name: 'Science Kit', price: 30 },
];

export default function ShoppingMission({ onComplete, audioEnabled = true }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [selectedItem, setSelectedItem] = useState(null);
  const [guessPct, setGuessPct] = useState(10);
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const round = ROUNDS[roundIdx];
  const itemMatched = selectedItem === round.targetItemId;
  const activeQuad = SHOP_QUADRANTS.find((q) => q.id === selectedItem) || { price: round.originalPrice, name: round.itemName };

  const liveDecimal = (guessPct / 100).toFixed(2);
  const liveSaved = Math.round((activeQuad.price * (guessPct / 100)) * 100) / 100;
  const liveSale = Math.round((activeQuad.price - liveSaved) * 100) / 100;

  const handlePickShelfItem = (quad) => {
    if (feedback?.ok) return;
    playClickSound();
    setSelectedItem(quad.id);
    if (quad.id !== round.targetItemId) {
      sounds.wrong();
      setFeedback({ ok: false, msg: `That is the ${quad.name} ($${quad.price}). Look on the shelf for the ${round.itemName}!` });
    } else {
      setFeedback(null);
    }
  };

  const handleCheckCheckout = () => {
    if (!itemMatched || feedback?.ok) return;
    playClickSound();
    if (guessPct === round.discountPercent) {
      playCorrectChime();
      setScore((s) => s + 1);
      setFeedback({
        ok: true,
        msg: `Checkout verified! ${round.discountDecimal} = ${round.discountPercent}% off $${round.originalPrice} saves $${round.savedAmount}, so it costs $${round.salePrice}!`,
      });
      if (audioEnabled) {
        narrate(`Checkout verified! ${round.discountPercent} percent equals ${round.discountDecimal}!`, true);
      }
    } else {
      sounds.wrong();
      setFeedback({
        ok: false,
        msg: `You set ${guessPct}% (${liveDecimal}). Multiply ${round.discountDecimal} × 100 to find the matching percent!`,
      });
    }
  };

  const handleNext = () => {
    playClickSound();
    if (roundIdx < ROUNDS.length - 1) {
      setRoundIdx((r) => r + 1);
      setSelectedItem(null);
      setGuessPct(10);
      setFeedback(null);
    } else {
      setFinished(true);
      onComplete?.(score);
    }
  };

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white select-none overflow-hidden">
      {/* Top Customer Brief Strip */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xl">🛍️</span>
          <span className="font-display font-black text-sm sm:text-base md:text-lg text-cyan-300">
            {round.clue}
          </span>
        </div>
        <span className="text-xs sm:text-sm font-mono font-black text-amber-300 bg-amber-400/15 px-3 py-0.5 rounded-full border border-amber-400/40">
          Order {roundIdx + 1} / {ROUNDS.length}
        </span>
      </div>

      {/* Main 2-Column Mall Checkout Workbench */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 flex-1 min-h-0 overflow-hidden">
        {/* Left: Interactive 2x2 Shop Shelf Display Image */}
        <div className="md:col-span-6 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-3 flex flex-col justify-between gap-2 overflow-hidden">
          <div className="flex items-center justify-between shrink-0 gap-2">
            <span className="font-display font-black text-xs sm:text-sm text-amber-300 uppercase tracking-wide">
              Step 1: Tap {round.itemName}
            </span>
            {itemMatched && (
              <span className="text-xs sm:text-sm font-bold text-emerald-300 bg-emerald-500/20 px-2.5 py-0.5 rounded-full">
                ✓ Selected
              </span>
            )}
          </div>

          <div className="relative w-full flex-1 min-h-[170px] rounded-2xl overflow-hidden border-2 border-cyan-400/40 shadow-xl bg-[#140933]">
            <img
              src={shopShelfImg}
              alt="Mall Discount Days 2x2 display shelf with Headphones, Backpack, Sneakers, and Science Kit"
              className="w-full h-full object-cover select-none pointer-events-none"
            />

            <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
              {SHOP_QUADRANTS.map((q) => {
                const isPicked = selectedItem === q.id;
                const isRight = q.id === round.targetItemId;
                return (
                  <button
                    key={q.id}
                    disabled={feedback?.ok}
                    onClick={() => handlePickShelfItem(q)}
                    aria-label={`Select ${q.name} priced at $${q.price}`}
                    className={`relative flex flex-col justify-between p-2 transition-all cursor-pointer border ${
                      isPicked && isRight
                        ? 'bg-emerald-500/20 border-2 border-emerald-400 shadow-[inset_0_0_24px_rgba(74,222,128,0.45)]'
                        : isPicked && !isRight
                        ? 'bg-rose-500/25 border-2 border-rose-400'
                        : 'bg-transparent hover:bg-cyan-400/15 border-transparent hover:border-cyan-300/60'
                    }`}
                  >
                    <span className="self-end bg-[#120728]/90 border border-cyan-400/60 text-cyan-200 font-mono font-black text-sm sm:text-base px-2.5 py-0.5 rounded-full shadow">
                      ${q.price}
                    </span>
                    <span className="self-start bg-[#120728]/90 border border-white/25 text-white font-display font-bold text-xs sm:text-sm px-2.5 py-0.5 rounded-lg shadow">
                      {q.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Checkout Register & Discount Slider */}
        <div className="md:col-span-6 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-3 flex flex-col justify-between gap-2 overflow-hidden">
          <span className="font-display font-black text-xs sm:text-sm text-amber-300 uppercase tracking-wide shrink-0">
            Step 2: Ring Up {round.discountDecimal} Off at Checkout
          </span>

          {/* Live Receipt Card */}
          <div className="bg-[#0b041c] border border-white/15 rounded-xl p-3 flex flex-col gap-2 shrink-0">
            <div className="flex items-center justify-between text-sm sm:text-base font-bold">
              <span className="text-slate-200">Original Price:</span>
              <span className="font-mono text-white">${round.originalPrice.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base font-bold">
              <span className="text-pink-300">Target Discount:</span>
              <span className="font-mono font-black text-amber-300 bg-amber-400/15 px-2.5 py-0.5 rounded">
                {round.discountDecimal} off
              </span>
            </div>
            <div className="border-t border-white/15 pt-2 flex flex-wrap items-center justify-between gap-1 text-sm sm:text-base font-black">
              <span className="text-emerald-300">
                Your Set ({guessPct}% = {liveDecimal}):
              </span>
              <span className="font-mono text-emerald-300">
                Save ${liveSaved.toFixed(2)} → ${liveSale.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Slider + +/- Stepper */}
          <div className="bg-[#0b041c] border border-pink-400/30 rounded-xl p-3 flex flex-col gap-2.5 flex-1 justify-center">
            <div className="flex items-center justify-between text-sm sm:text-base font-black">
              <span className="text-pink-300">{guessPct}% OFF</span>
              <span className="text-cyan-300 font-mono">÷ 100 = {liveDecimal}</span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                disabled={!itemMatched || guessPct <= 5 || feedback?.ok}
                onClick={() => { playClickSound(); setGuessPct((v) => Math.max(5, v - 5)); }}
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white font-black text-lg flex items-center justify-center disabled:opacity-30 cursor-pointer"
                aria-label="Decrease discount by 5%"
              >
                −
              </button>
              <input
                type="range"
                min={5}
                max={90}
                step={5}
                disabled={!itemMatched || feedback?.ok}
                value={guessPct}
                onChange={(e) => { playClickSound(); setGuessPct(Number(e.target.value)); }}
                className="flex-1 accent-pink-500 cursor-pointer"
                aria-label="Discount percentage slider"
              />
              <button
                disabled={!itemMatched || guessPct >= 90 || feedback?.ok}
                onClick={() => { playClickSound(); setGuessPct((v) => Math.min(90, v + 5)); }}
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white font-black text-lg flex items-center justify-center disabled:opacity-30 cursor-pointer"
                aria-label="Increase discount by 5%"
              >
                +
              </button>
            </div>

            <button
              disabled={!itemMatched || feedback?.ok}
              onClick={handleCheckCheckout}
              className="btn-gold font-display font-black text-sm sm:text-base py-2.5 px-4 rounded-full w-full disabled:opacity-40"
            >
              Lock In {guessPct}% ({liveDecimal}) Discount ✓
            </button>
          </div>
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
                {roundIdx < ROUNDS.length - 1 ? 'Next Order →' : 'Complete Station B ✓'}
              </button>
            )}
            {finished && (
              <span className="text-sm font-black text-emerald-300 bg-emerald-950/80 border border-emerald-400/50 px-3.5 py-1 rounded-full shrink-0">
                ✅ Station B Complete!
              </span>
            )}
          </>
        ) : (
          <span className="text-sm sm:text-base text-slate-200 font-bold">
            {itemMatched
              ? `Great! Now slide the discount bar until ${liveDecimal} matches ${round.discountDecimal}.`
              : `First tap the ${round.itemName} on the shop shelf on the left!`}
          </span>
        )}
      </div>
    </div>
  );
}
