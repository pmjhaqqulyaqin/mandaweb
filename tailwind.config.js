/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#145C3B',
          hover: '#0E442B',
          light: '#E8F1EA',
          50: '#F2F7F3',
          100: '#E8F1EA',
          600: '#26764F',
          700: '#145C3B',
          800: '#0E442B',
        },
        secondary: {
          DEFAULT: '#26764F',
          hover: '#1D5E3E',
        },
        background: {
          light: '#FFFFFF',
          warm: '#F6F7F2',
          tint: '#E8F1EA',
          dark: '#0B130F',
          'dark-elevated': '#111C16',
          'dark-surface': '#17261E',
        },
        text: {
          primary: '#26352D',
          secondary: '#68736C',
          darkPrimary: '#F4F7F5',
          darkSecondary: '#A3B2A8',
        },
        border: {
          light: '#DDE5DF',
          dark: '#25382E',
        },
        brand: {
          DEFAULT: '#145C3B',
          hover: '#0E442B',
          secondary: '#26764F',
          tint: '#E8F1EA',
        },
        success: '#16A34A',
        warning: '#D97706',
        error: '#DC2626',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        pan: {
          '0%': { backgroundPosition: '0% 100%' },
          '50%': { backgroundPosition: '100% 100%' },
          '100%': { backgroundPosition: '0% 100%' },
        },
      },
      animation: {
        'pan-slow': 'pan 80s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
