import React from 'react';
import { BackgroundVariant, ThemeMood } from './AnimatedBackground';
import { Sparkles, Palette } from 'lucide-react';

interface BackgroundSwitcherProps {
  variant: BackgroundVariant;
  onVariantChange: (v: BackgroundVariant) => void;
  mood: ThemeMood;
  onMoodChange: (m: ThemeMood) => void;
  dark?: boolean;
}

const VARIANTS: { id: BackgroundVariant; label: string }[] = [
  { id: 'aurora', label: 'Aurora' },
  { id: 'particles', label: 'Particles' },
  { id: 'beams', label: 'Beams' },
  { id: 'waves', label: 'Waves' },
];

const MOODS: { id: ThemeMood; label: string; dotClass: string }[] = [
  { id: 'emerald', label: 'Emerald', dotClass: 'bg-emerald-500' },
  { id: 'midnight', label: 'Indigo', dotClass: 'bg-indigo-500' },
  { id: 'ocean', label: 'Ocean', dotClass: 'bg-sky-500' },
];

export const BackgroundSwitcher: React.FC<BackgroundSwitcherProps> = ({
  variant,
  onVariantChange,
  mood,
  onMoodChange,
  dark = false,
}) => {
  return (
    <div
      className={`inline-flex flex-wrap items-center gap-2 px-3 py-2 rounded-2xl border backdrop-blur-md shadow-sm ${
        dark
          ? 'bg-slate-900/75 border-white/15 text-slate-200'
          : 'bg-white/85 border-slate-200/90 text-slate-700'
      }`}
    >
      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-1.5 opacity-80">
        <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
        Scene
      </span>

      <div className="flex items-center gap-1" role="group" aria-label="Background animation style">
        {VARIANTS.map((v) => {
          const active = variant === v.id;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => onVariantChange(v.id)}
              aria-pressed={active}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition ${
                active
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : dark
                  ? 'text-slate-300 hover:bg-white/10'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {v.label}
            </button>
          );
        })}
      </div>

      <span className={`h-4 w-px ${dark ? 'bg-white/15' : 'bg-slate-200'}`} aria-hidden="true" />

      <div className="flex items-center gap-1.5 px-1" role="group" aria-label="Background color mood">
        <Palette className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
        {MOODS.map((m) => {
          const active = mood === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onMoodChange(m.id)}
              aria-label={`${m.label} color mood`}
              aria-pressed={active}
              title={`${m.label} mood`}
              className={`w-4 h-4 rounded-full ${m.dotClass} transition-transform ${
                active ? 'scale-125 ring-2 ring-offset-2 ring-emerald-500' : 'opacity-65 hover:opacity-100'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};
