// src/components/NumberLineDiagram.jsx
// Shows a number sitting between two bracket endpoints on a number line.
// showValue=true  → full diagram with the value plotted (used standalone).
// showValue=false → bare bracket, used inside compact match-option buttons.
// suffix          → optional string appended to every displayed label (e.g. '%').

export default function NumberLineDiagram({ value, lower, upper, compact = false, showValue = true, suffix = '' }) {
  const range = upper - lower || 1;
  const fraction = Math.min(1, Math.max(0, (value - lower) / range));
  const dotX = 20 + fraction * 240;
  const roundsToLower = (value - lower) <= (upper - value);

  return (
    <svg
      viewBox="0 0 280 120"
      className={`number-line-diagram${compact ? ' compact' : ''}`}
      role="img"
      aria-label={`Number line from ${lower}${suffix} to ${upper}${suffix}${showValue ? `, marking ${value}${suffix}` : ''}`}
    >
      {/* baseline */}
      <line x1="20" y1="60" x2="260" y2="60" stroke="#9B8AC4" strokeWidth="3" strokeLinecap="round" />

      {/* midpoint tick (the "tipping point" between rounding down/up) */}
      <line x1="140" y1="52" x2="140" y2="68" stroke="rgba(255,255,255,0.35)" strokeWidth="2" strokeDasharray="3 3" />

      {/* lower endpoint */}
      <circle cx="20" cy="60" r={showValue && roundsToLower ? 11 : 7}
        fill={showValue && roundsToLower ? '#4caf50' : '#FF8A50'} stroke="#fff" strokeWidth="2" />
      <text x="20" y="98" textAnchor="middle" className="numline-endpoint">{lower}{suffix}</text>

      {/* upper endpoint */}
      <circle cx="260" cy="60" r={showValue && !roundsToLower ? 11 : 7}
        fill={showValue && !roundsToLower ? '#4caf50' : '#FF8A50'} stroke="#fff" strokeWidth="2" />
      <text x="260" y="98" textAnchor="middle" className="numline-endpoint">{upper}{suffix}</text>

      {/* value marker */}
      {showValue && (
        <>
          <line x1={dotX} y1="60" x2={roundsToLower ? 20 : 260} y2="60" stroke="#ffd54f" strokeWidth="3" opacity="0.85" />
          <circle cx={dotX} cy="60" r="9" fill="#ffd54f" stroke="#c47a1f" strokeWidth="2" />
          <text x={dotX} y="30" textAnchor="middle" className="numline-value">{value}{suffix}</text>
        </>
      )}
    </svg>
  );
}
