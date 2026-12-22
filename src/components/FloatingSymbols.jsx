// src/components/FloatingSymbols.jsx
import React from 'react';

const SYMBOLS = [
  { text: '%',    top: '12%', left: '6%',  size: '30px' },
  { text: '0.75', top: '18%', left: '85%', size: '20px' },
  { text: '×100', top: '76%', left: '7%',  size: '20px' },
  { text: '÷100', top: '82%', left: '84%', size: '20px' },
  { text: '50%',  top: '44%', left: '92%', size: '22px' },
  { text: '0.5',  top: '24%', left: '48%', size: '18px' },
  { text: '🎯',   top: '68%', left: '48%', size: '24px' },
  { text: '🛍️',  top: '88%', left: '32%', size: '24px' },
  { text: '🦉',   top: '36%', left: '4%',  size: '26px' },
];

export function FloatingSymbols() {
  return (
    <div className="floating-bg-container pointer-events-none select-none z-0" aria-hidden="true">
      {SYMBOLS.map((s, idx) => (
        <span
          key={idx}
          className="floating-bg-item opacity-20 select-none"
          style={{
            top: s.top,
            left: s.left,
            fontSize: s.size,
            animationDelay: `${idx * 2}s`,
          }}
        >
          {s.text}
        </span>
      ))}
    </div>
  );
}

export default FloatingSymbols;
