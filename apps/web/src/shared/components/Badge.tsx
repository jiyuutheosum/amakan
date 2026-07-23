import type { ReactNode } from 'react';

export type BadgeTone = 'neutral' | 'amber' | 'terracotta' | 'success' | 'danger';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-ink-50 text-ink-600 border-ink-200',
  amber: 'bg-amber-100 text-ink-800 border-amber-300',
  terracotta: 'bg-terracotta-50 text-terracotta-700 border-terracotta-300',
  success: 'bg-success-100 text-success-700 border-success-500',
  danger: 'bg-danger-100 text-danger-700 border-danger-500',
};

interface BadgeProps {
  tone: BadgeTone;
  children: ReactNode;
}

export function Badge({ tone, children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-sm py-[0.125rem] text-xs font-semibold ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}
