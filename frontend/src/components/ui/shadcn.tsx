import React from 'react';

type ButtonVariant = 'default' | 'secondary' | 'outline' | 'ghost' | 'accent';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const BTN_VARIANTS: Record<ButtonVariant, string> = {
  default: 'bg-[#245B38] text-white hover:bg-[#183D29] shadow-sm',
  secondary: 'bg-emerald-50 text-[#183D29] hover:bg-emerald-100 border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800/60',
  outline: 'border border-black/15 dark:border-white/15 bg-white/80 dark:bg-[#0D261A]/80 text-[#18251D] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#133524]',
  ghost: 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#133524]',
  accent: 'bg-[#F05A0A] text-white hover:bg-[#d94e07] shadow-sm',
};

const BTN_SIZES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3.5 text-base rounded-xl',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'default', size = 'md', ...props }, ref) => (
    <button
      ref={ref}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F05A0A] disabled:pointer-events-none disabled:opacity-50 ${BTN_VARIANTS[variant]} ${BTN_SIZES[size]} ${className}`}
      {...props}
    />
  )
);
Button.displayName = 'Button';

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className = '', ...props }) => (
  <div
    className={`rounded-2xl border border-black/[0.08] dark:border-emerald-900/50 bg-white dark:bg-[#0D261A] text-[#18251D] dark:text-slate-100 shadow-sm ${className}`}
    {...props}
  />
);

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className = '', ...props }) => (
  <div className={`flex flex-col space-y-1.5 p-6 ${className}`} {...props} />
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ className = '', ...props }) => (
  <h3 className={`text-lg font-extrabold tracking-tight text-[#183D29] dark:text-white ${className}`} {...props} />
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({ className = '', ...props }) => (
  <p className={`text-xs text-slate-500 dark:text-slate-400 leading-relaxed ${className}`} {...props} />
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className = '', ...props }) => (
  <div className={`p-6 pt-0 ${className}`} {...props} />
);

type BadgeVariant = 'default' | 'emerald' | 'orange' | 'outline' | 'rose';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  default: 'bg-slate-100 text-slate-800 dark:bg-[#133524] dark:text-slate-200',
  emerald: 'bg-emerald-50 text-[#245B38] border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
  orange: 'bg-orange-50 text-[#F05A0A] border border-orange-200/80 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800/50',
  outline: 'border border-black/15 dark:border-white/15 text-slate-700 dark:text-slate-300',
  rose: 'bg-rose-50 text-rose-700 border border-rose-200/80 dark:bg-rose-950/50 dark:text-rose-300',
};

export const Badge: React.FC<BadgeProps> = ({ className = '', variant = 'default', ...props }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors ${BADGE_VARIANTS[variant]} ${className}`}
    {...props}
  />
);
