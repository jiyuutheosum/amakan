import type { Config } from 'tailwindcss';
import { colors, spacing, radius, fontFamily, fontWeight, fontSize } from './src/shared/design-tokens';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors,
      spacing,
      borderRadius: radius,
      fontFamily,
      fontWeight,
      fontSize,
    },
  },
  plugins: [],
} satisfies Config;
