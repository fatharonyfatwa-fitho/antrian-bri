/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bri: { DEFAULT: '#0A58C4', dark: '#07306B', night: '#050F24', gold: '#FFC20E' },
      },
      fontFamily: {
        sans: ['"Segoe UI"', 'system-ui', 'Roboto', 'Arial', 'sans-serif'],
        display: ['"Bahnschrift"', '"Segoe UI"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        flash: {
          '0%,100%': { boxShadow: '0 0 0 0 rgba(255,194,14,0)' },
          '50%': { boxShadow: '0 0 60px 10px rgba(255,194,14,.9)' },
        },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        progress: { from: { width: '0%' }, to: { width: '100%' } },
      },
      animation: { flash: 'flash 1s ease-in-out infinite', marquee: 'marquee 40s linear infinite', progress: 'progress linear forwards' },
    },
  },
  plugins: [],
};
