import React, { useMemo } from 'react';

export const FLOAT_ITEMS = [
  '%', '0.5', '50%', '0.25', '25%', '0.75', '75%', '÷100', '×100',
  '🎯', '🛍️', '🍕', '🎡', '✨', '💯', '🏆',
];

/**
 * Decorative floating decimal/percentage-themed symbols drifting up the
 * background. Purely visual — aria-hidden, respects prefers-reduced-motion
 * via CSS.
 */
export default function FloatingSymbols({ count = 16 }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const symbol = FLOAT_ITEMS[i % FLOAT_ITEMS.length];
        return {
          symbol,
          left: Math.random() * 100,
          delay: Math.random() * 20,
          duration: 16 + Math.random() * 10,
        };
      }),
    [count]
  );

  return (
    <div className="floating-numbers" aria-hidden="true">
      {items.map((item, idx) => (
        <span
          key={idx}
          className="floating-number"
          style={{
            left: `${item.left}%`,
            animationDelay: `${item.delay}s`,
            animationDuration: `${item.duration}s`,
          }}
        >
          {item.symbol}
        </span>
      ))}
    </div>
  );
}
