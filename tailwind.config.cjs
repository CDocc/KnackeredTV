const tv = require('./tailwind-theme-extend.cjs');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'glass-50': 'rgba(255, 255, 255, 0.05)',
        'glass-100': 'rgba(255, 255, 255, 0.10)',
        'glass-200': 'rgba(255, 255, 255, 0.15)',
        ...tv.colors,
      },
      backdropFilter: {
        'glass': 'blur(16px)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        ...tv.backgroundImage,
      },
      fontFamily: tv.fontFamily,
      borderRadius: tv.borderRadius,
      boxShadow: tv.boxShadow,
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
