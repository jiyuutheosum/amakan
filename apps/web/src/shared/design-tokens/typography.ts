/**
 * Two font families, three weights total: Fraunces (warm serif, craft
 * character) for headings, Inter (clean, legible at small mobile sizes) for
 * body/UI. Keeps the "handmade but clean" brief without tipping into clutter.
 */
// Not `as const`: Tailwind's theme types want mutable string[]/tuple shapes,
// and these two objects are consumed directly by tailwind.config.ts.
export const fontFamily = {
  display: ['"Fraunces"', 'Georgia', 'serif'],
  body: ['"Inter"', 'system-ui', 'sans-serif'],
};

export const fontWeight = {
  regular: '400',
  semibold: '600',
  bold: '700',
} as const;

type FontSizeEntry = [string, { lineHeight: string }];

export const fontSize: Record<'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl', FontSizeEntry> = {
  xs: ['0.75rem', { lineHeight: '1rem' }],
  sm: ['0.875rem', { lineHeight: '1.25rem' }],
  base: ['1rem', { lineHeight: '1.5rem' }],
  lg: ['1.125rem', { lineHeight: '1.75rem' }],
  xl: ['1.375rem', { lineHeight: '1.875rem' }],
  '2xl': ['1.75rem', { lineHeight: '2.25rem' }],
  '3xl': ['2.25rem', { lineHeight: '2.625rem' }],
};
