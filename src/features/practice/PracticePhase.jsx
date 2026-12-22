// src/features/practice/PracticePhase.jsx
// Play Phase (10 Worlds, 4 Modes: Guided, Independent, Timed, Boss Battle) with full voice narration
import React, { useState, useEffect, useRef } from 'react';
import { FloatingSymbols } from '../../components/FloatingSymbols.jsx';
import { KingdomMap } from '../../components/gamification/KingdomMap.jsx';
import { BadgesModal } from '../../components/gamification/BadgesModal.jsx';
import { StarRating } from '../../components/gamification/StarRating.jsx';
import { QuestionRenderer } from './QuestionRenderer.jsx';
import { BossBattleModal } from './BossBattleModal.jsx';
import { FeedbackOverlay } from '../../components/FeedbackOverlay.jsx';
import { WORLDS, PRACTICE_MODES } from '../../config/worlds.config.js';
import { generateModeQuestions } from '../../core/questions/questionFactory.js';
import { calcStars, calcXP } from '../../utils/scoring.js';
import { narrate, stopNarration, playClickSound, playCorrectChime, sounds } from '../../utils/audio.js';
import {
  CORRECT_NARRATIONS,
  WRONG_NARRATIONS,
  bossBattleNarration,
  bossWinNarration,
} from '../../utils/narration.js';

export default function PracticePhase({
  muted = false,
  xp = 0,
  streak = 0,
  badges = [],
  worldResults = Array(10).fill(null),
  onUpdateScore,
  onGoReflect,
  onComplete,
}) {
  const [selectedMode, setSelectedMode] = useState('independent');
  const [activeWorld, setActiveWorld] = useState(null); // null = map, 0..9 = active session
  const [pendingBossWorld, setPendingBossWorld] = useState(null);
  const [worldSummary, setWorldSummary] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [qIdx, setQIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [hintLevel, setHintLevel] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(60);
  const [correctInSession, setCorrectInSession] = useState(0);
  const [showBadgesModal, setShowBadgesModal] = useState(false);

  const timerRef = useRef(null);
  const totalStars = worldResults.reduce((a, b) => a + (b || 0), 0);
  const completedCount = worldResults.filter((r) => r != null && r > 0).length;

  const goToReflect = () => {
    stopNarration();
    if (onGoReflect) onGoReflect();
    else if (onComplete) onComplete();
  };

  // Narrate Play Map intro when entering map screen
  useEffect(() => {
    if (activeWorld === null && !worldSummary && !pendingBossWorld && !muted) {
      narrate('Welcome to Play! Pick a game mode and choose any of the 10 worlds to test your decimal and percentage skills!', true);
    }
    return () => stopNarration();
  }, [activeWorld, worldSummary, pendingBossWorld, muted]);

  // Narrate active question: use dynamic Alice ElevenLabs if configured, otherwise play static Alice instruction on question 1
  const currentQ = questions[qIdx];
  useEffect(() => {
    if (activeWorld !== null && currentQ && !feedback && !muted) {
      if (import.meta.env?.VITE_ELEVENLABS_API_KEY) {
        narrate(currentQ.questionText, true);
      } else if (qIdx === 0) {
        narrate('Pick the matching decimal or percent! Remember: Decimal times 100 equals Percent.', true);
      }
    }
  }, [activeWorld, qIdx, currentQ, feedback, muted]);

  // Per-question timer for Timed Challenge
  useEffect(() => {
    if (activeWorld !== null && selectedMode === 'timed' && !feedback) {
      setTimeLeft(60);
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [activeWorld, selectedMode, qIdx, feedback]);

  // Handle timeout cleanly
  useEffect(() => {
    if (activeWorld !== null && selectedMode === 'timed' && timeLeft === 0 && !feedback) {
      const q = questions[qIdx];
      if (!q) return;
      sounds.wrong();
      if (!muted) narrate("Time's up! Let's check the explanation.", true);
      onUpdateScore?.({ xpDelta: 0, isCorrect: false });
      setFeedback({
        status: 'wrong',
        title: "Time's Up! ⏱️",
        explanation: `60 seconds expired. ${q.explanation}`,
        xpGained: 0,
      });
    }
  }, [timeLeft, activeWorld, selectedMode, feedback, questions, qIdx, onUpdateScore, muted]);

  const launchSession = (worldIdx, modeId) => {
    const modeCfg = PRACTICE_MODES.find((m) => m.id === modeId) || PRACTICE_MODES[1];
    const qs = generateModeQuestions(worldIdx, modeCfg.questionCount, { excludeHard: modeId === 'guided' });
    setWorldSummary(null);
    setQuestions(qs);
    setQIdx(0);
    setSelectedOption(null);
    setFeedback(null);
    setHintLevel(0);
    setCorrectInSession(0);
    setTimeLeft(60);
    setLives(3);
    setActiveWorld(worldIdx);
  };

  const handleSelectWorld = (worldIdx) => {
    playClickSound();
    if (selectedMode === 'boss') {
      setPendingBossWorld(worldIdx);
    } else {
      launchSession(worldIdx, selectedMode);
    }
  };

  const handleOptionSelect = (opt) => {
    if (selectedOption !== null || feedback !== null) return;
    setSelectedOption(opt);

    const q = questions[qIdx];
    const isCorrect = opt === q.correctAnswer;

    if (isCorrect) {
      playCorrectChime();
      const nextCorrect = correctInSession + 1;
      setCorrectInSession(nextCorrect);
      const earnedXP = calcXP({ attempts: 1, hintsUsed: hintLevel, streak: streak + 1 });

      if (!muted) {
        narrate(CORRECT_NARRATIONS[nextCorrect % CORRECT_NARRATIONS.length], true);
      }

      onUpdateScore?.({
        xpDelta: earnedXP,
        isCorrect: true,
      });

      setFeedback({
        status: 'correct',
        title: 'Spot On! 🎯',
        explanation: q.explanation,
        xpGained: earnedXP,
      });
    } else {
      sounds.wrong();
      let nextLives = lives;
      if (selectedMode === 'boss') {
        nextLives = Math.max(0, lives - 1);
        setLives(nextLives);
      }

      if (!muted) {
        narrate(WRONG_NARRATIONS[qIdx % WRONG_NARRATIONS.length], true);
      }

      onUpdateScore?.({
        xpDelta: 0,
        isCorrect: false,
      });

      setFeedback({
        status: 'wrong',
        title: selectedMode === 'boss' && nextLives <= 0 ? 'Out of Lives! 💔' : 'Not Quite! 🔍',
        explanation: q.explanation,
        xpGained: 0,
      });
    }
  };

  const finishSession = (finalCorrect) => {
    clearInterval(timerRef.current);
    const totalQ = questions.length;
    const bossLost = selectedMode === 'boss' && lives <= 0;
    const bossWon = selectedMode === 'boss' && lives > 0 && finalCorrect >= Math.ceil(totalQ * 0.6);
    const starsEarned = bossLost ? 0 : calcStars(finalCorrect, totalQ);

    if (!muted) {
      if (bossWon) narrate(bossWinNarration(), true);
      else if (bossLost) narrate('Out of lives! Review the rule and try the boss battle again!', true);
      else narrate('Great job completing this world! Check your stars or try another challenge!', true);
    }

    onUpdateScore?.({
      worldIdx: activeWorld,
      stars: starsEarned,
      bossWon,
      xpDelta: bossWon ? 100 : 0,
    });

    setWorldSummary({
      worldIdx: activeWorld,
      correct: finalCorrect,
      total: totalQ,
      stars: starsEarned,
      bossWon,
      bossLost,
    });
    setActiveWorld(null);
  };

  const handleNextQuestion = () => {
    const outOfLives = selectedMode === 'boss' && lives <= 0;
    setFeedback(null);
    setSelectedOption(null);
    setHintLevel(0);

    if (outOfLives) {
      finishSession(correctInSession);
      return;
    }

    if (qIdx < questions.length - 1) {
      setQIdx((i) => i + 1);
    } else {
      finishSession(correctInSession);
    }
  };

  const handleUseHint = () => {
    playClickSound();
    if (hintLevel < 2 && currentQ) {
      const nextHint = hintLevel + 1;
      setHintLevel(nextHint);
      const hintText = nextHint === 1 ? currentQ.hint1 : currentQ.hint2;
      if (!muted) narrate(hintText, true);
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-3 sm:p-4 relative overflow-hidden select-none z-10">
      <FloatingSymbols />

      <div className="w-full max-w-6xl max-h-[calc(100dvh-var(--header-h,56px)-16px)] glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto py-3.5 sm:py-5 px-4 sm:px-7 overflow-hidden bg-[#160b38]/95 border-2 border-purple-400/40 rounded-3xl shadow-2xl backdrop-blur-md">
        <div className="phase-band phase-band--play shrink-0" />

        {/* VIEW 1: WORLD MAP & MODE TABS */}
        {activeWorld === null && (
          <div className="w-full flex flex-col items-center flex-1 min-h-0 overflow-hidden">
            <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl sm:text-3xl">🎮</span>
                <div className="text-left">
                  <h2 className="text-section-heading text-emerald-200 text-lg sm:text-2xl font-black">
                    Play Quest Worlds
                  </h2>
                  <span className="text-xs sm:text-sm font-extrabold text-emerald-300">
                    10 Worlds · 100 Questions · {completedCount}/10 Worlds Played
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => { playClickSound(); setShowBadgesModal(true); }}
                  className="bg-[#14082c]/90 border border-purple-400/40 rounded-full px-3.5 py-1.5 flex items-center gap-1.5 shadow-md cursor-pointer hover:border-amber-400 transition"
                >
                  <span className="text-base">🎖️</span>
                  <span className="font-display font-black text-white text-xs sm:text-sm">
                    {badges.length} Badges
                  </span>
                </button>

                <div className="bg-[#14082c]/90 border border-emerald-400/40 rounded-full px-3.5 py-1.5 flex items-center gap-1.5 shadow-md">
                  <span className="text-amber-400 text-base">⭐</span>
                  <span className="font-display font-black text-white text-xs sm:text-sm">
                    {totalStars} / 30
                  </span>
                </div>

                <button
                  onClick={goToReflect}
                  className="btn-gold text-xs sm:text-sm font-black px-4 py-1.5 shadow-lg cursor-pointer"
                >
                  Go to Reflect 📝
                </button>
              </div>
            </div>

            {/* Mode Selector Tabs */}
            <div className="w-full max-w-3xl bg-[#120726]/80 border border-white/10 rounded-2xl p-1.5 mb-3 grid grid-cols-2 sm:grid-cols-4 gap-1.5 shrink-0">
              {PRACTICE_MODES.map((m) => {
                const isActive = selectedMode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => { playClickSound(); setSelectedMode(m.id); }}
                    className={`py-1.5 px-2.5 rounded-xl font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      isActive
                        ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span>{m.icon}</span>
                    <span className="truncate">{m.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="w-full flex-1 min-h-0 overflow-y-auto">
              <KingdomMap worldResults={worldResults} onSelectWorld={handleSelectWorld} />
            </div>
          </div>
        )}

        {/* VIEW 2: ACTIVE QUESTION SESSION */}
        {activeWorld !== null && currentQ && (
          <div className="w-full flex flex-col items-center flex-1 min-h-0 overflow-y-auto overflow-x-hidden justify-between">
            <div className="w-full max-w-4xl flex items-center justify-between border-b border-white/10 pb-2 mb-2 shrink-0 gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { clearInterval(timerRef.current); stopNarration(); setActiveWorld(null); }}
                  className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full transition cursor-pointer"
                >
                  ← Worlds
                </button>
                <div className="flex items-baseline gap-1.5 text-left">
                  <span className="font-display font-black text-sm sm:text-base text-white">
                    {WORLDS[activeWorld].emoji} {WORLDS[activeWorld].name}
                  </span>
                  <span className="text-[11px] font-bold text-slate-400 hidden sm:inline">
                    ({PRACTICE_MODES.find((m) => m.id === selectedMode)?.name})
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {selectedMode === 'boss' && (
                  <div className="flex items-center gap-1 bg-rose-950/70 border border-rose-400/40 px-2.5 py-0.5 rounded-full text-rose-300 text-xs font-bold">
                    <span>❤️</span>
                    <span>{lives}</span>
                  </div>
                )}

                {selectedMode === 'timed' && (
                  <div
                    className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-black ${
                      timeLeft <= 10
                        ? 'bg-rose-950/80 border-rose-400 text-rose-300 animate-pulse'
                        : 'bg-white/10 border-white/20 text-amber-300'
                    }`}
                  >
                    <span>⏱️</span>
                    <span>{timeLeft}s</span>
                  </div>
                )}

                <div className="flex items-center gap-1 bg-[#14082c]/90 border border-amber-400/40 px-2.5 py-0.5 rounded-full text-xs font-black text-amber-300">
                  <span>🔥</span>
                  <span>{streak}</span>
                </div>

                <div className="bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-full text-xs font-black text-slate-200">
                  Q {qIdx + 1} / {questions.length}
                </div>

                <div className="hidden sm:flex items-center gap-1 bg-[#14082c]/90 border border-purple-400/40 px-2.5 py-0.5 rounded-full text-xs font-black text-purple-200">
                  <span>✨</span>
                  <span>{xp} XP</span>
                </div>
              </div>
            </div>

            <QuestionRenderer
              question={currentQ}
              selectedOption={selectedOption}
              onSelectOption={handleOptionSelect}
              showHints={selectedMode === 'guided'}
              hintLevel={hintLevel}
              onUseHint={handleUseHint}
              disabled={selectedOption !== null}
            />

            {feedback && (
              <FeedbackOverlay
                status={feedback.status}
                title={feedback.title}
                explanation={feedback.explanation}
                xpGained={feedback.xpGained}
                onNext={handleNextQuestion}
                nextLabel={
                  selectedMode === 'boss' && lives <= 0
                    ? 'Finish Battle'
                    : qIdx < questions.length - 1
                    ? 'Next Question →'
                    : 'Finish World ✓'
                }
              />
            )}
          </div>
        )}

        {/* World Summary Celebration Modal */}
        {worldSummary && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md fade-in-up">
            <div className="w-full max-w-md bg-[#1a0c3c]/95 border-2 border-amber-400/60 rounded-3xl p-6 shadow-2xl text-center flex flex-col items-center gap-3">
              <span className="text-5xl">{worldSummary.bossLost ? '💔' : WORLDS[worldSummary.worldIdx].emoji}</span>
              <h3 className="font-display font-black text-2xl text-white">
                {worldSummary.bossLost
                  ? 'Out of Lives!'
                  : worldSummary.bossWon
                  ? 'Boss Defeated!'
                  : `${WORLDS[worldSummary.worldIdx].name} Complete!`}
              </h3>
              <StarRating stars={worldSummary.stars} size="lg" />
              <p className="text-sm sm:text-base font-extrabold text-slate-200">
                You scored {worldSummary.correct} / {worldSummary.total} correct!
              </p>
              {worldSummary.bossWon && (
                <div className="bg-amber-400/15 border border-amber-400/50 rounded-full px-4 py-1 text-xs font-black text-amber-300">
                  👑 +100 Boss Bonus XP · {WORLDS[worldSummary.worldIdx].boss.reward}
                </div>
              )}
              <div className="flex flex-wrap justify-center gap-2.5 mt-2">
                <button
                  onClick={() => launchSession(worldSummary.worldIdx, selectedMode)}
                  className="btn-secondary text-xs sm:text-sm py-2 px-5"
                >
                  🔄 Play Again
                </button>
                <button
                  onClick={() => setWorldSummary(null)}
                  className="btn-gold text-xs sm:text-sm py-2 px-6"
                >
                  Choose World 🌍
                </button>
              </div>
            </div>
          </div>
        )}

        {pendingBossWorld !== null && (
          <BossBattleModal
            isOpen
            boss={WORLDS[pendingBossWorld].boss}
            worldName={WORLDS[pendingBossWorld].name}
            onClose={() => setPendingBossWorld(null)}
            onStart={() => {
              const target = pendingBossWorld;
              setPendingBossWorld(null);
              if (!muted) narrate(bossBattleNarration(), true);
              launchSession(target, 'boss');
            }}
          />
        )}

        {showBadgesModal && (
          <BadgesModal
            unlockedBadges={badges}
            onClose={() => setShowBadgesModal(false)}
          />
        )}
      </div>
    </div>
  );
}
