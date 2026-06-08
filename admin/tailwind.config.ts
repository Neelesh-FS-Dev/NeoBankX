import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#5B6CFF',
          50: '#EEF0FF',
          100: '#DCE0FF',
          600: '#4451E6',
          700: '#333DB8',
        },
      },
    },
  },
  plugins: [],
};

export default config;
