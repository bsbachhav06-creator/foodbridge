import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

export interface StepItem {
  id: number | string;
  label: string;
  caption?: string;
}

interface StepperProps {
  steps: StepItem[];
  currentStep: number; // 0-indexed
  onStepClick?: (index: number) => void;
  className?: string;
}

export const Stepper: React.FC<StepperProps> = ({
  steps,
  currentStep,
  onStepClick,
  className = '',
}) => {
  return (
    <div className={`w-full ${className}`} role="list" aria-label="Progress steps">
      <div className="flex items-center justify-between gap-2">
        {steps.map((step, idx) => {
          const completed = idx < currentStep;
          const active = idx === currentStep;
          return (
            <React.Fragment key={step.id}>
              <button
                type="button"
                disabled={!onStepClick}
                onClick={() => onStepClick?.(idx)}
                className={`group flex items-center gap-2.5 text-left focus:outline-none ${
                  onStepClick ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <motion.span
                  layout
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold border transition-colors shrink-0 ${
                    completed
                      ? 'bg-[#245B38] border-[#245B38] text-white'
                      : active
                      ? 'bg-[#F05A0A] border-[#F05A0A] text-white shadow-sm'
                      : 'bg-white dark:bg-[#0D281A] border-slate-300 dark:border-emerald-800/60 text-slate-500'
                  }`}
                >
                  {completed ? <Check className="w-4 h-4" /> : idx + 1}
                </motion.span>
                <span className="hidden sm:block min-w-0">
                  <span
                    className={`block text-xs font-bold leading-tight ${
                      active
                        ? 'text-[#183D29] dark:text-white'
                        : completed
                        ? 'text-[#245B38] dark:text-emerald-300'
                        : 'text-slate-500'
                    }`}
                  >
                    {step.label}
                  </span>
                  {step.caption && (
                    <span className="block text-[10px] text-slate-400 truncate">{step.caption}</span>
                  )}
                </span>
              </button>

              {idx < steps.length - 1 && (
                <div className="flex-1 h-0.5 bg-slate-200 dark:bg-emerald-900/50 rounded-full overflow-hidden min-w-[16px]">
                  <motion.div
                    initial={false}
                    animate={{ width: idx < currentStep ? '100%' : '0%' }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className="h-full bg-[#245B38]"
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
