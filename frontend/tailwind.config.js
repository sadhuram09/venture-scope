/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          base:     '#080808',
          card:     '#0F0F0F',
          elevated: '#1a1a1a',
        },
        accent: {
          DEFAULT: '#0099FF',
          dim:     '#0099FF1A',
          mid:     '#0099FF4D',
          glow:    '#0099FF66',
        },
        border: {
          subtle: '#ffffff12',
          glow:   '#ffffff14',
        },
        text: {
          primary:   '#ffffff',
          secondary: '#a1a1a1',
          muted:     '#777777',
          label:     '#6b7280',
        },
        verdict: {
          go:      '#22c55e',
          caution: '#f59e0b',
          stop:    '#ef4444',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        'pill': '99px',
        'card': '24px',
        'modal': '20px',
      },
      animation: {
        'float': 'floatA 8s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'shimmer': 'shimmer 1.5s infinite',
      },
      keyframes: {
        floatA: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%':      { transform: 'translate(-8px, -12px) scale(1.02)' },
          '66%':      { transform: 'translate(8px, -6px) scale(0.98)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        }
      },
      maxWidth: {
        'container': '960px',
      }
    },
  },
  plugins: [],
}