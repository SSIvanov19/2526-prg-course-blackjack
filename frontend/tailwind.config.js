/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        felt: {
          DEFAULT: '#1a472a',
          dark: '#0f2818',
        },
        card: {
          red: '#dc2626',
          black: '#1e293b',
        }
      },
      animation: {
        'pulse-glow': 'pulse-glow 1.5s ease-in-out infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 8px rgba(74, 222, 128, 0.3)' },
          '50%': { boxShadow: '0 0 16px rgba(74, 222, 128, 0.5)' },
        }
      }
    },
  },
  plugins: [],
}

