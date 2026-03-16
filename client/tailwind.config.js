/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: '#1a1d27',
        surface2: '#252836',
        border: '#2e3347',
        accent: '#6c63ff',
        accent2: '#ff6584',
      },
      animation: {
        'pop-in': 'pop-in 0.15s ease-out',
      },
      keyframes: {
        'pop-in': {
          '0%': { transform: 'scale(0.7)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
