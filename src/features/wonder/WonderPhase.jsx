// src/features/wonder/WonderPhase.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { FloatingSymbols } from '../../components/FloatingSymbols.jsx';
import { WONDER_QUESTIONS } from './wonder.constants.js';
import { wonderHookNarration } from '../../utils/narration.js';
import { narrate, stopNarration, playClickSound } from '../../utils/audio.js';

function HundredthsSparkGrid({ filledCount = 75 }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className="grid grid-cols-10 gap-[2px] bg-[#0d0522] p-2 rounded-xl border border-purple-400/40 shadow-inner"
        role="img"
        aria-label={`10 by 10 hundredths grid with ${filledCount} out of 100 squares shaded`}
      >
        {Array.from({ length: 100 }, (_, i) => (
          <div
            key={i}
            className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-[2px] transition-colors ${
              i < filledCount
                ? 'bg-amber-400 shadow-[0_0_4px_rgba(250,204,21,0.65)]'
                : 'bg-white/10'
            }`}
          />
        ))}
      </div>
      <div className="flex items-center gap-3 text-xs sm:text-sm font-mono font-black">
        <span className="text-amber-300">{filledCount} / 100 squares</span>
        <span className="text-white/40">•</span>
        <span className="text-cyan-300">{(filledCount / 100).toFixed(2)}</span>
        <span className="text-white/40">•</span>
        <span className="text-emerald-300">? %</span>
      </div>
    </div>
  );
}

export default function WonderPhase({ muted = false, onNext, onComplete }) {
  const [reactionPick, setReactionPick] = useState(null);
  const wonder = useMemo(
    () => WONDER_QUESTIONS[Math.floor(Math.random() * WONDER_QUESTIONS.length)],
    []
  );

  // Trigger narration cleanly without a stale ref (works in React StrictMode & unmute toggles)
  useEffect(() => {
    if (!muted) {
      narrate(wonderHookNarration(wonder), true);
    }
    return () => stopNarration();
  }, [muted, wonder]);

  const handleContinue = () => {
    playClickSound();
    if (onNext) onNext();
    else if (onComplete) onComplete();
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <FloatingSymbols />

      <div className="w-full max-w-3xl glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto py-3 sm:py-5 px-4 sm:px-6 border-2 border-purple-400/40 rounded-3xl shadow-2xl bg-[#160b38]/95 max-h-[calc(100dvh-var(--header-h,56px)-12px)] overflow-y-auto overflow-x-hidden justify-between">
        <div className="phase-band phase-band--wonder shrink-0" />

        <div className="flex items-center gap-2 mb-1 shrink-0">
          <span className="text-xl sm:text-2xl">🔍</span>
          <span className="text-purple-300 font-display font-extrabold text-xs sm:text-sm tracking-wider uppercase">
            Phase 1: Wonder &amp; Curiosity
          </span>
        </div>

        <h2 className="font-display font-black text-xl sm:text-2xl md:text-3xl text-purple-100 mb-2 max-w-2xl shrink-0 leading-snug">
          {wonder.emoji} {wonder.question}
        </h2>

        <div className="w-full bg-[#1e143c]/90 border border-purple-400/30 rounded-2xl p-3 sm:p-4 mb-2.5 flex flex-col items-center gap-2 shadow-xl shrink-0">
          <HundredthsSparkGrid filledCount={wonder.id === 2 ? 30 : wonder.id === 4 ? 40 : 75} />
          <p className="text-amber-300 font-display font-bold text-sm sm:text-base">
            {wonder.subtext}
          </p>

          <div className="flex flex-wrap justify-center gap-2.5 mt-1">
            {[
              { emoji: '🤔', text: 'I Wonder!' },
              { emoji: '💡', text: 'I Think I Know!' },
              { emoji: '😮', text: 'Cool Pattern!' },
            ].map((r) => {
              const isSelected = reactionPick === r.text;
              return (
                <button
                  key={r.text}
                  onClick={() => {
                    playClickSound();
                    setReactionPick(r.text);
                    if (!muted) narrate(wonderHookNarration(wonder), true);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 border-2 transition cursor-pointer ${
                    isSelected
                      ? 'bg-amber-400/20 border-amber-400 text-amber-200 scale-105 shadow-[0_0_12px_rgba(250,204,21,0.4)]'
                      : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <span className="text-base">{r.emoji}</span>
                  <span>{r.text}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2.5 bg-[#14082c]/90 border border-purple-500/40 rounded-2xl px-3.5 py-2 mb-3 shrink-0 max-w-xl shadow-md">
          <div className="w-8 h-8 rounded-xl bg-purple-500/30 text-purple-200 flex items-center justify-center font-bold text-base shrink-0">
            🦉
          </div>
          <p className="text-slate-100 text-xs sm:text-sm font-bold text-left leading-snug">
            &ldquo;Decimals and percentages tell the exact same story out of 100! Let&apos;s see how Maya &amp; Leo use them in real life.&rdquo;
          </p>
        </div>

        <button
          onClick={handleContinue}
          className="btn-gold text-xs sm:text-sm md:text-base font-black px-8 py-2.5 rounded-full flex items-center gap-2 cursor-pointer shadow-lg hover:scale-105 transition shrink-0"
        >
          <span>Discover the 3-Part Story</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
