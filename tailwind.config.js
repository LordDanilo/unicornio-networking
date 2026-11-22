/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        night: {
          950: '#0b0716',
          900: '#120c22',
          800: '#1a1230',
          700: '#241a40',
          600: '#30244f',
        },
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.6) rotate(-8deg)' },
          '60%': { opacity: '1', transform: 'scale(1.08) rotate(2deg)' },
          '100%': { transform: 'scale(1) rotate(0)' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.2' },
          '50%': { opacity: '1' },
        },
        burst: {
          '0%': { opacity: '1', transform: 'translate(0,0) scale(1)' },
          '100%': { opacity: '0', transform: 'translate(var(--dx), var(--dy)) scale(0.2)' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(167,139,250,0.0)' },
          '50%': { boxShadow: '0 0 40px 6px rgba(167,139,250,0.45)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.35s ease-out both',
        'pop-in': 'pop-in 0.6s cubic-bezier(.2,.8,.2,1) both',
        twinkle: 'twinkle 3s ease-in-out infinite',
        burst: 'burst 0.9s ease-out forwards',
        glow: 'glow 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
