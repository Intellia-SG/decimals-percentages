// src/components/ConversionDiagram.jsx
// Decimal ↔ Percent equivalent of the reference's EstimationDiagram.
// Two circles (Decimal / Percent) linked by a ×100 / ÷100 conversion arrow.

export default function ConversionDiagram({ decimal, percent, missing = 'none', animated = false }) {
  const isMissingDecimal = missing === 'decimal';
  const isMissingPercent = missing === 'percent';

  const fillFor = (isMissing, kind) => isMissing ? '#FFF9C4' : (kind === 'percent' ? '#4A90D9' : '#FF8A50');
  const strokeFor = (isMissing, kind) => isMissing ? '#FFB300' : (kind === 'percent' ? '#2E5C8A' : '#E65C00');
  const dashFor = (isMissing) => isMissing ? '6 4' : 'none';

  return (
    <svg
      viewBox="0 0 280 200"
      className={`conversion-diagram${animated ? ' animated' : ''}`}
      role="img"
      aria-label={`Conversion diagram: ${decimal} equals ${percent} percent`}
    >
      {/* Connecting line */}
      <line x1="105" y1="100" x2="175" y2="100" stroke="#9B8AC4" strokeWidth="3" />

      {/* Arrowheads */}
      <polygon points="178,100 168,95 168,105" fill="#9B8AC4" />
      <polygon points="102,100 112,95 112,105" fill="#9B8AC4" />

      {/* Operation labels */}
      <text x="140" y="80" textAnchor="middle" className="diagram-op">× 100</text>
      <text x="140" y="128" textAnchor="middle" className="diagram-op diagram-op-alt">÷ 100</text>

      {/* Decimal — left circle */}
      <circle cx="60" cy="100" r="52" fill={fillFor(isMissingDecimal, 'decimal')} stroke={strokeFor(isMissingDecimal, 'decimal')}
        strokeWidth="3" strokeDasharray={dashFor(isMissingDecimal)} />
      <text x="60" y="107" textAnchor="middle" className="diagram-num">{isMissingDecimal ? '?' : decimal}</text>
      <text x="60" y="164" textAnchor="middle" className="diagram-label">Decimal</text>

      {/* Percent — right circle */}
      <circle cx="220" cy="100" r="52" fill={fillFor(isMissingPercent, 'percent')} stroke={strokeFor(isMissingPercent, 'percent')}
        strokeWidth="3" strokeDasharray={dashFor(isMissingPercent)} />
      <text x="220" y="107" textAnchor="middle" className="diagram-num">{isMissingPercent ? '?' : `${percent}%`}</text>
      <text x="220" y="164" textAnchor="middle" className="diagram-label">Percent</text>
    </svg>
  );
}
