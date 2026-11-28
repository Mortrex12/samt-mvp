/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.js'],
  theme: {
    extend: {
      colors: {
        ivory: '#F8FAFC',
        sand: '#FEF9EE',
        navy: { DEFAULT: '#0F172A', 2: '#1E293B' },
        gold: { DEFAULT: '#C59A3F', dark: '#8F661B', soft: '#FEF8ED' },
        emerald: { DEFAULT: '#059669' },
        crimson: { DEFAULT: '#E11D48' },
        cerulean: { DEFAULT: '#0284C7' },
        slate2: '#475569',
        mute: '#94A3B8',
      },
      fontFamily: {
        cairo: ['Cairo', 'sans-serif'],
        tajawal: ['Tajawal', 'sans-serif'],
        mono: ['"Space Mono"', 'Cairo', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
