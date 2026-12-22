// src/features/practice/QuestionRenderer.jsx
import React from 'react';
import ConversionDiagram from '../../components/ConversionDiagram.jsx';
import NumberLineDiagram from '../../components/NumberLineDiagram.jsx';
import { playClickSound } from '../../utils/audio.js';

function NumberLineOption({ pairStr, suffix, isSelected, disabled, onClick }) {
  const [lo, hi] = pairStr.split('-').map(Number);
  return (
    <button
      disabled={disabled}
      onClick={() => {
        playClickSound();
        onClick(pairStr);
      }}
      className={`number-line-btn ${isSelected ? 'selected' : ''}`}
    >
      <NumberLineDiagram lower={lo} upper={hi} value={lo} showValue={false} compact suffix={suffix} />
      <span className="number-line-label">{lo}{suffix} – {hi}{suffix}</span>
    </button>
  );
}

export function QuestionRenderer({
  question,
  selectedOption = null,
  onSelectOption,
  showHints = false,
  hintLevel = 0,
  onUseHint,
  disabled = false,
}) {
  if (!question) return null;

  const {
    type,
    questionText,
    visual,
    options,
    decimal,
    percent,
    missingSlot,
    lineValue,
    lineLower,
    lineUpper,
    numberlineSuffix,
  } = question;

  const isNumberLineOptions = visual === 'numberline_options';
  const hasDiagramOrLine = visual === 'diagram' || visual === 'numberline';

  return (
    <div className="w-full flex flex-col items-center gap-2.5 sm:gap-3 max-w-3xl sm:max-w-4xl my-auto">
      {/* Concept Tag Pill */}
      <div className="inline-flex items-center gap-2 bg-[#2a1752] border border-purple-400/40 px-3.5 py-1 rounded-full text-purple-200 text-xs sm:text-sm font-bold uppercase tracking-wider shrink-0">
        <span>💯</span>
        <span>{type ? type.replace(/_/g, ' ') : 'Decimals & Percentages'}</span>
      </div>

      {/* Main Question Text */}
      {visual === 'sentence' ? (
        <div className="w-full max-w-xl bg-[#120726]/90 border-2 border-amber-400/40 rounded-2xl px-5 py-3 text-center shadow-lg shrink-0">
          <h3 className="font-display font-black text-2xl sm:text-3xl text-amber-300 tracking-wide">
            {questionText}
          </h3>
        </div>
      ) : (
        <h3 className="font-display font-black text-lg sm:text-xl md:text-2xl text-white text-center leading-snug max-w-3xl shrink-0 px-2">
          {questionText}
        </h3>
      )}

      {/* Visual Aid */}
      {hasDiagramOrLine && (
        <div className="w-full max-w-md bg-[#120726]/90 border-2 border-purple-400/35 rounded-2xl p-2.5 flex items-center justify-center shadow-xl shrink-0">
          {visual === 'diagram' && (
            <ConversionDiagram decimal={decimal} percent={percent} missing={missingSlot || 'none'} animated />
          )}
          {visual === 'numberline' && (
            <NumberLineDiagram value={lineValue} lower={lineLower} upper={lineUpper} suffix={numberlineSuffix} />
          )}
        </div>
      )}

      {/* Hint Banner (Guided Mode) */}
      {hintLevel > 0 && (
        <div className="w-full max-w-2xl bg-amber-950/70 border border-amber-400/60 rounded-xl p-2.5 sm:p-3 text-left fade-in-up shrink-0">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase mb-1">
            <span>💡</span>
            <span>Ollie&apos;s Clue #{hintLevel}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-100 font-extrabold leading-snug">
            {hintLevel === 1 ? question.hint1 : question.hint2}
          </p>
        </div>
      )}

      {/* Options */}
      {isNumberLineOptions ? (
        <div className="number-line-options shrink-0">
          {options.map((opt) => (
            <NumberLineOption
              key={opt}
              pairStr={opt}
              suffix={numberlineSuffix}
              isSelected={selectedOption === opt}
              disabled={disabled}
              onClick={onSelectOption}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 w-full max-w-2xl sm:max-w-3xl shrink-0">
          {options.map((opt, idx) => {
            const isSelected = selectedOption === opt;
            return (
              <button
                key={`${opt}-${idx}`}
                disabled={disabled}
                onClick={() => {
                  playClickSound();
                  onSelectOption(opt);
                }}
                className={`py-2.5 sm:py-3 px-4 sm:px-5 rounded-2xl border-2 font-display font-black text-sm sm:text-base flex items-center justify-between text-left transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'border-amber-400 bg-[#351b68] text-white shadow-[0_0_18px_rgba(250,204,21,0.5)] scale-[1.02]'
                    : 'border-white/15 bg-[#170b33]/90 text-slate-100 hover:border-amber-400/50 hover:bg-[#201042]'
                } disabled:cursor-not-allowed`}
              >
                <span className="flex-1 font-bold">{opt}</span>
                <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 flex items-center justify-center text-xs sm:text-sm text-slate-200 ml-2 shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Hint Button */}
      {showHints && hintLevel < 2 && (
        <button
          onClick={onUseHint}
          disabled={disabled}
          className="text-xs sm:text-sm text-amber-300 hover:text-amber-200 font-extrabold flex items-center gap-1.5 underline cursor-pointer mt-0.5 shrink-0"
        >
          <span>💡 Need a hint? ({2 - hintLevel} remaining)</span>
        </button>
      )}
    </div>
  );
}

export default QuestionRenderer;
