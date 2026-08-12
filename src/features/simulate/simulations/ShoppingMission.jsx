// src/features/simulate/simulations/ShoppingMission.jsx
// Interactive shopping mission — drag a discount slider until it matches
// the given decimal discount, watching the sale price update live.
import React, { useState, useEffect } from 'react';
import Button from '../../../components/Button.jsx';
import { sounds } from '../../../utils/audio.js';

const ROUNDS = 3;

const ITEMS = [
  { name: 'Headphones', emoji: '🎧', price: 40 },
  { name: 'Sneakers',   emoji: '👟', price: 60 },
  { name: 'Backpack',   emoji: '🎒', price: 50 },
];

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function genRound(i) {
  const item = ITEMS[i % ITEMS.length];
  const percent = randInt(2, 9) * 10; // 20-90, multiples of 10
  const decimal = percent / 100;
  const salePrice = Math.round(item.price * (1 - decimal) * 100) / 100;
  return { item, percent, decimal, salePrice };
}

export default function ShoppingMission({ onComplete }) {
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

  const { item, percent, decimal, salePrice } = setup;
  const isCorrect = guess === percent;
  const livePrice = Math.round(item.price * (1 - guess / 100) * 100) / 100;

  const handleSlide = (e) => {
    const v = Number(e.target.value);
    if (v !== guess) sounds.click();
    setGuess(v);
  };
  const handleConfirm = () => {
    if (confirmed) return;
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
        🛍️ The {item.name} is discounted by {decimal} off. Drag the slider until it matches!
      </p>

      {/* Price tag */}
      <div className="price-tag-card">
        <span className="price-tag-emoji">{item.emoji}</span>
        <div>
          <div className="price-tag-name">{item.name}</div>
          <div className="price-tag-prices">
            <span className="price-original">${item.price.toFixed(2)}</span>
            <span className="price-sale">${livePrice.toFixed(2)}</span>
          </div>
        </div>
        <div className="price-tag-percent">{guess}% off</div>
      </div>

      {/* Discount slider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%', marginBottom: '8px' }}>
        <div className="shift-track-wrap" style={{ flex: 1, marginBottom: 0 }}>
          <input
            type="range" min={0} max={90} step={10} value={guess}
            onChange={handleSlide}
            className="shift-slider discount-slider"
            aria-label="Drag to set the discount percentage"
            disabled={confirmed}
          />
          <div className="shift-track-labels">
            <span>0%</span><span>45%</span><span>90%</span>
          </div>
        </div>
        <div style={{
          minWidth: '95px',
          fontWeight: 800,
          fontSize: '0.95rem',
          color: (guess / 100) === decimal ? 'var(--gold)' : '#00e676',
          transition: 'color 0.2s',
          whiteSpace: 'nowrap'
        }}>
          = {(guess / 100).toFixed(2)} decimal
        </div>
      </div>

      <div style={{ marginTop: 16, paddingTop: 0, flexShrink: 0 }}>
        {!confirmed && (
          <Button variant="primary" size="sm" onClick={handleConfirm} style={{ width: '100%' }}>
            Lock In Discount ✓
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
                ? `🎉 Correct! ${decimal} off = ${percent}% off = $${salePrice.toFixed(2)}!`
                : `❌ ${decimal} off = ${percent}% off, so the sale price is $${salePrice.toFixed(2)}.`}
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
