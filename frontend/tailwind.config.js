/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  corePlugins: {
    // Keep our own base styles; only emit utilities for legacy inner pages.
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        white: '#feffff',
        // Legacy accent utilities now resolve to the Keryx teal palette.
        blue: {
          50: '#eef9f8',
          100: '#def2f1',
          200: '#c2e2e0',
          300: '#9fd3cf',
          400: '#6cc3be',
          500: '#3aafa9',
          600: '#2b7a78',
          700: '#1f5f5d',
          800: '#1c4e4f',
          900: '#173e40',
          950: '#0f2a2c',
        },
        sky: {
          50: '#eef9f8',
          100: '#def2f1',
          200: '#c2e2e0',
          300: '#9fd3cf',
          400: '#6cc3be',
          500: '#3aafa9',
          600: '#2b7a78',
          700: '#1f5f5d',
          800: '#1f5f5d',
          900: '#173e40',
        },
        indigo: {
          50: '#eef9f8',
          100: '#def2f1',
          200: '#c2e2e0',
          300: '#9fd3cf',
          400: '#6cc3be',
          500: '#3aafa9',
          600: '#2b7a78',
          700: '#1f5f5d',
          800: '#1c4e4f',
          900: '#173e40',
        },
        // Neutral scale tinted from #17252A toward #DEF2F1 / #FEFFFF.
        slate: {
          50: '#f2fbfa',
          100: '#e6f5f4',
          200: '#cfe8e6',
          300: '#aed7d4',
          400: '#6ba0a1',
          500: '#4f7d7f',
          600: '#3a6064',
          700: '#2c4a4e',
          800: '#20383c',
          900: '#17252a',
          950: '#0e181b',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Newsreader Variable"', 'Newsreader', 'Georgia', 'serif'],
      },
      borderRadius: {
        DEFAULT: '0.75rem',
        lg: '1rem',
        xl: '1.35rem',
        '2xl': '1.75rem',
        '3xl': '2.25rem',
      },
    },
  },
  plugins: [],
};
