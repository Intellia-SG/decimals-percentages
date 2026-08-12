// src/features/simulate/simulations/BusinessMission.jsx
// Interactive lemonade-stand mission — tap segments of a profit bar to
// build your percent answer, then check it against the filled decimal.
import React, { useState, useEffect } from 'react';
import Button from '../../../components/Button.jsx';
import { sounds } from '../../../utils/audio.js';

const ROUNDS = 3;
const SEGMENTS = 10; // each segment = 10%

const DAYS = [
  { day: 'Day 1', total: 20 },
  { day: 'Day 2', total: 50 },
  { day: 'Day 3', total: 80 },
];

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function genRound(i) {
  const d = DAYS[i % DAYS.length];
  const percent = randInt(1, 9) * 10; // 10-90
  const decimal = percent / 100;
  const profit = Math.round(d.total * decimal * 100) / 100;
  return { day: d.day, total: d.total, percent, decimal, profit };
}

export default function BusinessMission({ onComplete }) {
  const [round, setRound]         = useState(0);
  const [setup, setSetup]         = useState(null);
  const [guess, setGuess]         = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const [score, setScore]         = useState(0);

  const newRound = (i) => {
    setSetup(genRound(i));
    setGuess(0);
    setConfirmed(false);
  };
  useEffect(() => { newRound(0); }, []);
  if (!setup) return null;

  const { day, total, percent, decimal, profit } = setup;
  const isCorrect = guess === percent;
  const filledSegments = Math.round(decimal * SEGMENTS);
  const guessSegments = Math.round(guess / (100 / SEGMENTS));

  const tapSegment = (idx) => {
    if (confirmed) return;
    const val = (idx + 1) * (100 / SEGMENTS);
    sounds.click();
    setGuess(val);
  };
  const handleConfirm = () => {
    if (confirmed || guess === 0) return;
    setConfirmed(true);
    if (isCorrect) { sounds.correct(); setScore(s => s + 1); } else { sounds.wrong(); }
  };
  const handleNext = () => {
    const next = round + 1;
    if (next >= ROUNDS) { onComplete?.(score); return; }
    setRound(next); newRound(next);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', flex: 1, minHeight: 0 }}>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6,
        fontSize: '0.78rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
        <span>Round {round + 1} / {ROUNDS}</span>
        <span>Score: {score}/{round}</span>
      </div>

      <p className="sim-instruction">
        💰 {day} at the lemonade stand: {decimal} of the ${total} earned was profit.
        Tap the bar to build your percent guess!
      </p>

      {/* Legend strip */}
      <div style={{ fontSize: '0.9rem', fontWeight: 800, textAlign: 'center', marginBottom: '8px', color: 'var(--gold)' }}>
        💡 Tap a segment to set your % guess — each block = 10%
      </div>

      {/* Reference profit fill (only revealed after confirming) */}
      <div className="profit-bar-track">
        {Array.from({ length: SEGMENTS }, (_, i) => (
          <button
            key={i}
            className={`profit-segment${i < guessSegments ? ' filled' : ''}${confirmed && i < filledSegments ? ' target' : ''}`}
            onClick={() => tapSegment(i)}
            disabled={confirmed}
            aria-label={`${(i + 1) * 10} percent`}
          />
        ))}
      </div>
      <div className="profit-bar-readout">Your guess: <strong>{guess}%</strong></div>

      <div style={{ marginTop: 16, paddingTop: 0, flexShrink: 0 }}>
        {!confirmed && (
          <Button variant="primary" size="sm" onClick={handleConfirm} disabled={guess === 0} style={{ width: '100%' }}>
            Check Answer ✓
          </Button>
        )}
        {confirmed && (
          <>
            <div style={{
              padding: '8px 14px', borderRadius: 'var(--radius-md)', marginBottom: 8,
              background: isCorrect ? 'rgba(0,230,118,0.12)' : 'rgba(255,82,82,0.12)',
              border: `1px solid ${isCorrect ? 'rgba(0,230,118,0.4)' : 'rgba(255,82,82,0.4)'}`,
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.88rem', textAlign: 'center',
            }}>
              {isCorrect
                ? `🎉 Correct! ${decimal} = ${percent}% profit = $${profit.toFixed(2)}!`
                : `❌ ${decimal} = ${percent}% profit, which is $${profit.toFixed(2)} of $${total}.`}
            </div>
            <Button variant="primary" size="sm" onClick={handleNext} style={{ width: '100%' }}>
              {round + 1 >= ROUNDS ? 'Finish ⭐' : 'Next Round →'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
