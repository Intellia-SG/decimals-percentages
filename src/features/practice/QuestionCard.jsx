// src/features/practice/QuestionCard.jsx
import React from 'react';
import HintBubble from '../../components/HintBubble.jsx';
import ConversionDiagram from '../../components/ConversionDiagram.jsx';
import NumberLineDiagram from '../../components/NumberLineDiagram.jsx';

function NumberLineOption({ pairStr, onClick, cls, suffix }) {
  const [lo, hi] = pairStr.split('-').map(Number);
  return (
    <button className={`number-line-btn${cls ? ' ' + cls : ''}`} onClick={onClick}>
      <NumberLineDiagram lower={lo} upper={hi} value={lo} showValue={false} compact suffix={suffix} />
      <span className="number-line-label">{lo}{suffix}–{hi}{suffix}</span>
    </button>
  );
}

/**
 * Renders a single question card with topic badge, visual aid,
 * question text, option grid, optional hint, and mascot row.
 */
export default function QuestionCard({
  question,
  selected,
  confirmed,
  onSelect,
  showHint,
  worldAccent,
}) {
  const { type, questionText, visual, options, correctAnswer, explanation,
    decimal, percent, missingSlot, lineValue, lineLower, lineUpper, numberlineSuffix } = question;

  const topicLabel = type.replace(/_/g, ' ');
  const isNumberLineOptions = visual === 'numberline_options';

  return (
    <div className="question-card glass-card">
      {/* Topic badge */}
      <div className="topic-badge" style={{ borderColor: `${worldAccent}66`, color: worldAccent }}>
        {topicLabel}
      </div>

      {/* Question text */}
      <p className={visual === 'sentence' ? 'question-text question-text-equation' : 'question-text'}>
        {questionText}
      </p>

      {/* Visual aid */}
      {visual === 'diagram' && (
        <div className="question-visual">
          <ConversionDiagram decimal={decimal} percent={percent} missing={missingSlot || 'none'} animated />
        </div>
      )}
      {visual === 'numberline' && (
        <div className="question-visual">
          <NumberLineDiagram value={lineValue} lower={lineLower} upper={lineUpper} suffix={numberlineSuffix} />
        </div>
      )}

      {/* Hint */}
      {showHint && !confirmed && (
        <HintBubble>{question.hint1}</HintBubble>
      )}

      {/* Options */}
      {isNumberLineOptions ? (
        <div className="number-line-options">
          {options.map((opt) => {
            let cls = '';
            if (confirmed) {
              if (opt === correctAnswer) cls = 'correct';
              else if (opt === selected) cls = 'wrong';
              else cls = 'disabled';
            } else if (selected === opt) cls = 'selected';
            return (
              <NumberLineOption key={opt} pairStr={opt} cls={cls} suffix={numberlineSuffix} onClick={() => !confirmed && onSelect(opt)} />
            );
          })}
        </div>
      ) : (
        <div className="options-grid">
          {options.map((opt) => {
            let cls = 'option-btn';
            if (confirmed) {
              if (opt === correctAnswer) cls += ' correct';
              else if (opt === selected) cls += ' wrong';
              else cls += ' disabled';
            } else if (selected === opt) {
              cls += ' selected';
            }
            return (
              <button key={opt} className={cls} onClick={() => onSelect(opt)} disabled={confirmed}>
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {/* Explanation shown after confirmation */}
      {confirmed && explanation && (
        <div style={{
          marginTop: 14,
          padding: '10px 14px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.9rem',
          color: 'rgba(255,255,255,0.8)',
        }}>
          💡 {explanation}
        </div>
      )}

      {/* Mascot */}
      <div className="mascot-container" style={{ marginTop: 16 }}>
        <span className="mascot" aria-hidden="true">🦉</span>
        <div className="speech-bubble">
          {confirmed
            ? selected === correctAnswer
              ? "Brilliant! You got it! 🎉"
              : "Keep trying! You'll get it! 💪"
            : "Convert first, then check…"}
        </div>
      </div>
    </div>
  );
}
