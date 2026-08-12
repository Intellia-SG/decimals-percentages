// src/features/simulate/simulations/RingTossMission.jsx
// Interactive "shift the decimal point" mission — drag the slider to
// multiply a ring-toss decimal score by 100, watch the point move live,
// then tap the matching percent to lock in your answer.
import React, { useState, useEffect } from 'react';
import Button from '../../../components/Button.jsx';
import { sounds } from '../../../utils/audio.js';

const ROUNDS = 3;

const FLAVOUR = [
  { attempts: 10, hits: 3 },
  { attempts: 10, hits: 7 },
  { attempts: 20, hits: 9 },
];

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function genRound(i) {
  const f = FLAVOUR[i % FLAVOUR.length];
  const percent = Math.round((f.hits / f.attempts) * 100);
  const decimal = f.hits / f.attempts;
  return { attempts: f.attempts, hits: f.hits, decimal, percent };
}

function genOptions(percent) {
  const opts = new Set([percent]);
  const offsets = [10, -10, 20, -20, 5, -5];
  for (const off of offsets) {
    if (opts.size >= 4) break;
    const c = percent + off;
    if (c >= 0 && c <= 100) opts.add(c);
  }
  while (opts.size < 4) opts.add(Math.max(0, percent + randInt(-30, 30)));
  return [...opts].sort(() => Math.random() - 0.5);
}

// Displays the value at each shift stage: 0 = original decimal,
// 1 = shifted one place, 2 = shifted two places (the percent).
function displaysFor(decimal) {
  const stage0 = decimal < 1 ? decimal.toFixed(2).replace(/0$/, '') : `${decimal}`;
  const stage1 = (decimal * 10).toFixed(1).replace(/\.0$/, '.0');
  const stage2 = Math.round(decimal * 100);
  return [stage0, stage1, `${stage2}`];
}

export default function RingTossMission({ onComplete }) {
  const [round, setRound]         = useState(0);
  const [setup, setSetup]         = useState(null);
  const [shift, setShift]         = useState(0);
  const [options, setOptions]     = useState([]);
  const [selected, setSelected]   = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [score, setScore]         = useState(0);

  const newRound = (i) => {
    const s = genRound(i);
    setSetup(s); setShift(0); setSelected(null); setConfirmed(false);
    setOptions(genOptions(s.percent));
  };
  useEffect(() => { newRound(0); }, []);
  if (!setup) return null;

  const displays = displaysFor(setup.decimal);
  const unlocked = shift >= 2;
  const isCorrect = selected === setup.percent;

  const handleShift = (e) => {
    const v = Number(e.target.value);
    if (v !== shift) sounds.click();
    setShift(v);
  };
  const handleConfirm = () => {
    if (!selected || confirmed) return;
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
        🎯 Maya landed {setup.hits} out of {setup.attempts} ring tosses — that's {displays[0]} as a decimal.
        {unlocked ? ' Now pick the matching percent!' : ' Drag the slider to multiply by 100!'}
      </p>

      {/* Decimal-shift readout */}
      <div className="shift-readout">{displays[shift]}{shift === 2 ? '%' : ''}</div>

      {/* Hint strip */}
      <div style={{ fontSize: '0.9rem', fontWeight: 800, textAlign: 'center', marginBottom: '6px', color: 'var(--gold)' }}>
        🎯 Drag all the way to ×100 to find the percent!
      </div>

      {/* Shift slider */}
      <div className="shift-track-wrap">
        <input
          type="range" min={0} max={2} step={1} value={shift}
          onChange={handleShift}
          className="shift-slider"
          aria-label="Shift the decimal point by multiplying by 100"
        />
        <div className="shift-track-labels">
          <span>×1</span><span>×10</span><span>×100</span>
        </div>
      </div>

      {unlocked && (
        <div className="options-grid" style={{ marginTop: 10 }}>
          {options.map(opt => {
            let cls = 'option-btn';
            if (confirmed) {
              if (opt === setup.percent) cls += ' correct';
              else if (opt === selected) cls += ' wrong';
              else cls += ' disabled';
            } else if (selected === opt) cls += ' selected';
            return (
              <button key={opt} className={cls} onClick={() => !confirmed && setSelected(opt)}>
                {opt}%
              </button>
            );
          })}
        </div>
      )}

      <div style={{ marginTop: 16, paddingTop: 0, flexShrink: 0 }}>
        {unlocked && !confirmed && (
          <Button variant="primary" size="sm" onClick={handleConfirm} disabled={!selected} style={{ width: '100%' }}>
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
              {isCorrect ? '🎉 Correct! Multiplying by 100 gives the percent!' : `❌ Answer: ${setup.percent}%`}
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
