/**
 * Warm neutral base + one craft-adjacent accent (terracotta), per design brief.
 * Deliberately not blue/purple SaaS defaults. Semantic colors are muted/earthy
 * so they read as part of the same handmade palette, not bolted-on Bootstrap
 * red/green/yellow.
 */
export const colors = {
  cream: {
    50: '#FDFBF7',
    100: '#FAF6EF',
    200: '#F3EBDD',
    300: '#E9DCC6',
    400: '#D9C6A8',
  },
  ink: {
    50: '#F5F2EE',
    200: '#C9BFB3',
    400: '#8C8074',
    600: '#5A5045',
    800: '#332B23',
    900: '#241D17',
  },
  terracotta: {
    50: '#FBEEE7',
    100: '#F4D3C1',
    300: '#E29A6C',
    500: '#C1623A',
    600: '#A6502D',
    700: '#833E23',
  },
  amber: {
    100: '#F6E4BE',
    300: '#E0B45C',
    500: '#C4923A',
  },
  success: {
    100: '#E4EBDA',
    500: '#6B8F4E',
    700: '#4C6837',
  },
  danger: {
    100: '#F3DEDA',
    500: '#B45C42',
    700: '#8A4531',
  },
} as const;
