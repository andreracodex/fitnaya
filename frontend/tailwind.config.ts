import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#070709',
        surface: '#111218',
        panel: '#191a24',
        line: '#222432',
        text: '#eef4ff',
        muted: '#97a8c2',
        primary: {
          50: '#f6ffd6',
          100: '#eaffad',
          200: '#dcff5c',
          300: '#c2ff1a',
          400: '#b2f000',
          500: 'var(--color-primary, #bffe00)',
          600: '#9cd100',
          700: '#759d00',
          800: '#5c7b00',
          900: '#465e00',
        },
        accent: {
          50: '#f4f7ff',
          100: '#e4ebff',
          200: '#c2d2ff',
          300: '#9db1ff',
          400: '#7690ff',
          500: 'var(--color-secondary, #5970f6)',
          600: '#4255d0',
          700: '#3847ab',
          800: '#303d8a',
          900: '#29346f',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(191,254,0,0.12), 0 20px 60px rgba(0,0,0,0.45)',
      },
      backgroundImage: {
        'hero-grid':
          'radial-gradient(circle at 10% 20%, rgba(191,254,0,0.08), transparent 35%), radial-gradient(circle at 90% 10%, rgba(255,255,255,0.01), transparent 30%), linear-gradient(180deg, #070709 0%, #0c0c10 100%)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        condensed: ['"Barlow Condensed"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
