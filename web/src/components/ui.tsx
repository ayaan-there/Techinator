import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const base = 'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold tracking-wide transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-ink disabled:cursor-not-allowed disabled:opacity-45';

export const buttonClass = (variant: ButtonVariant = 'primary'): string => {
  const styles: Record<ButtonVariant, string> = {
    primary: 'bg-cyan text-ink shadow-[0_0_24px_rgba(98,244,255,0.22)] hover:bg-white',
    secondary: 'border border-violet/50 bg-violet/10 text-violet hover:border-violet hover:bg-violet/20',
    ghost: 'border border-white/10 bg-white/[0.03] text-slate-200 hover:border-cyan/40 hover:text-white',
    danger: 'border border-rose-400/40 bg-rose-400/10 text-rose-200 hover:border-rose-300 hover:bg-rose-400/20',
  };
  return `${base} ${styles[variant]}`;
};

interface NeonButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: ReactNode;
}

export function NeonButton({ variant = 'primary', className = '', type = 'button', children, ...rest }: NeonButtonProps) {
  return <button type={type} className={`${buttonClass(variant)} ${className}`} {...rest}>{children}</button>;
}

export function Panel({ children, className = '', ...rest }: { children: ReactNode; className?: string; 'data-testid'?: string; id?: string }) {
  return <section className={`neon-panel ${className}`} {...rest}>{children}</section>;
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd aria-hidden="true" className="rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-400">{children}</kbd>;
}

export function StatusMessage({ children, tone = 'info', testId }: { children: ReactNode; tone?: 'info' | 'error' | 'success'; testId?: string }) {
  const colors = {
    info: 'border-cyan/25 bg-cyan/[0.06] text-cyan',
    error: 'border-rose-400/30 bg-rose-400/[0.06] text-rose-200',
    success: 'border-emerald-400/30 bg-emerald-400/[0.06] text-emerald-200',
  };
  return <p role="status" data-testid={testId} className={`rounded-xl border px-4 py-3 text-sm ${colors[tone]}`}>{children}</p>;
}
