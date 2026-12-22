// src/features/simulate/SimulatePhase.jsx
// 2-column layout matching reference zip with enlarged Grade 5 typography and 3 aligned Stations (A, B, C)
import React, { useState, useEffect } from 'react';
import { FloatingSymbols } from '../../components/FloatingSymbols.jsx';
import RingTossMission from './simulations/RingTossMission.jsx';
import ShoppingMission from './simulations/ShoppingMission.jsx';
import BusinessMission from './simulations/BusinessMission.jsx';
import { simulationStationNarration } from '../../utils/narration.js';
import { narrate, stopNarration, playClickSound } from '../../utils/audio.js';

const STATIONS = [
  {
    id: 0,
    letter: 'A',
    icon: '🎯',
    name: 'Station A: Ring Toss Booth',
    sub: 'Shift the decimal point ×100 & claim prizes',
    Comp: RingTossMission,
  },
  {
    id: 1,
    letter: 'B',
    icon: '🛍️',
    name: 'Station B: Mall Discount Days',
    sub: 'Match sale tags & calculate checkout savings',
    Comp: ShoppingMission,
  },
  {
    id: 2,
    letter: 'C',
    icon: '🍋',
    name: 'Station C: Bake & Lemonade Stand',
    sub: 'Balance costs & profit on a 100-square ledger',
    Comp: BusinessMission,
  },
];

export default function SimulatePhase({
  muted = false,
  simCompleted = [false, false, false],
  onCompleteStation,
  onNext,
  onComplete,
}) {
  const [stationIdx, setStationIdx] = useState(0);
  const currentStation = STATIONS[stationIdx];
  const CurrentComp = currentStation.Comp;

  useEffect(() => {
    if (!muted) {
      const segs = simulationStationNarration(stationIdx);
      if (segs.length) narrate(segs, true);
    }
    return () => stopNarration();
  }, [stationIdx, muted]);

  const handleStationFinished = () => {
    onCompleteStation?.(stationIdx);
  };

  const handleSelectStation = (i) => {
    playClickSound();
    stopNarration();
    setStationIdx(i);
  };

  const goPlay = () => {
    playClickSound();
    if (onNext) onNext();
    else if (onComplete) onComplete();
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-3 md:p-4 relative overflow-hidden select-none z-10 w-full h-full">
      <FloatingSymbols />

      <div className="w-full max-w-6xl h-full max-h-[calc(100dvh-var(--header-h,56px)-16px)] sim-card bg-[#160b36]/95 border-2 border-purple-400/40 rounded-3xl p-3 sm:p-4 shadow-2xl backdrop-blur-md flex flex-col items-center fade-in-up z-20 my-auto overflow-y-auto md:overflow-hidden">
        <div className="phase-band phase-band--simulate shrink-0" />

        <h2 className="font-display font-black text-lg sm:text-2xl text-white flex items-center gap-2 mb-2.5 shrink-0 text-center">
          <span className="text-2xl sm:text-3xl">🧪</span>
          <span>Decimals &amp; Percentages Lab — 3 Real-World Stations (A, B &amp; C)</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 w-full items-stretch flex-1 min-h-0 md:overflow-hidden">
          {/* Left Column: Station Tabs & Play Phase CTA */}
          <div className="md:col-span-4 flex flex-col justify-between gap-2.5 shrink-0 md:overflow-hidden">
            <div className="flex flex-col gap-2.5">
              {STATIONS.map((st, i) => {
                const isSelected = stationIdx === i;
                const isDone = simCompleted[i];

                return (
                  <button
                    key={st.id}
                    onClick={() => handleSelectStation(i)}
                    className={`p-3 sm:p-3.5 rounded-2xl border-2 flex items-center justify-between text-left transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'border-cyan-400 bg-[#1e2852] text-white shadow-[0_0_20px_rgba(56,189,248,0.35)] scale-[1.01]'
                        : isDone
                        ? 'border-emerald-400/40 bg-emerald-950/20 text-emerald-200 hover:border-emerald-400'
                        : 'border-purple-500/25 bg-[#13082b]/80 text-slate-300 hover:border-cyan-400/50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-2xl font-bold shrink-0 ${
                          isSelected ? 'bg-cyan-500/30 text-cyan-300' : 'bg-white/10 text-white'
                        }`}
                      >
                        {st.icon}
                      </div>
                      <div className="min-w-0">
                        <p className="font-display font-black text-sm sm:text-base leading-tight truncate">
                          {st.name}
                        </p>
                        <p className="text-xs sm:text-sm font-bold text-slate-300 mt-0.5 line-clamp-2">
                          {st.sub}
                        </p>
                      </div>
                    </div>
                    <span className="text-lg sm:text-xl shrink-0 ml-2">
                      {isDone ? '✅' : '🔓'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-1.5 mt-auto pt-1">
              <button
                onClick={goPlay}
                className="btn-gold font-display font-black text-sm sm:text-base py-3 px-5 shadow-[0_0_22px_rgba(250,204,21,0.65)] hover:scale-105 transition w-full flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Go to Play Phase!</span>
                <span>→</span>
              </button>
              <span className="text-xs text-emerald-300 font-extrabold text-center leading-tight">
                ✓ All 10 Game Worlds Unlocked · {simCompleted.filter(Boolean).length}/3 Stations Done
              </span>
            </div>
          </div>

          {/* Right Column: Interactive Station Workspace */}
          <div className="md:col-span-8 bg-[#13092e]/95 border-2 border-purple-400/35 rounded-3xl p-3 sm:p-4 flex flex-col justify-between shadow-inner flex-1 min-h-[400px] md:min-h-0 md:overflow-hidden">
            <div className="flex flex-col flex-1 min-h-0 justify-between md:overflow-hidden">
              <div className="flex items-center justify-between border-b border-white/15 pb-2 mb-2 shrink-0 gap-2">
                <h3 className="font-display font-black text-base sm:text-xl text-cyan-300 flex items-center gap-2">
                  <span className="text-xl sm:text-2xl">{currentStation.icon}</span>
                  <span>{currentStation.name}</span>
                </h3>
                <span className="font-display font-black text-xs sm:text-sm text-slate-100 bg-white/10 px-3 py-1 rounded-full border border-white/15 shrink-0">
                  Section {currentStation.letter} ({stationIdx + 1} of 3)
                </span>
              </div>

              <div className="flex-1 min-h-0 flex flex-col md:overflow-hidden">
                <CurrentComp
                  key={stationIdx}
                  onComplete={handleStationFinished}
                  audioEnabled={!muted}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
