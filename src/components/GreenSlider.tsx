import React from 'react';

interface GreenSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  displayValue?: string;
  onChange: (value: number) => void;
  minLabel?: string;
  maxLabel?: string;
  badgeNote?: string;
}

export const GreenSlider: React.FC<GreenSliderProps> = ({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  displayValue,
  onChange,
  minLabel,
  maxLabel,
  badgeNote,
}) => {
  const clamped = Math.min(max, Math.max(min, value));
  const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold text-slate-900 leading-tight">
          {label}
        </label>
        <div className="flex items-baseline gap-1 shrink-0">
          <span className="font-mono-num text-sm font-bold text-emerald-700">
            {displayValue ?? value}
          </span>
          <span className="text-xs font-medium text-slate-600">{unit}</span>
          {badgeNote && (
            <span className="text-xs font-semibold text-sky-700 ml-1">({badgeNote})</span>
          )}
        </div>
      </div>

      <div className="relative flex items-center py-1">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={clamped}
          onChange={(e) => onChange(Number(e.target.value))}
          className="studio-green-slider accent-emerald-600"
          style={{
            background: `linear-gradient(to right, #059669 0%, #059669 ${pct}%, #d1fae5 ${pct}%, #d1fae5 100%)`,
          }}
        />
      </div>

      {(minLabel || maxLabel) && (
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 font-mono-num">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      )}
    </div>
  );
};
