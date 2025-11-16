/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        // Verde del patacón (principal)
        patacon: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        // Madera/Café (secundario)
        madera: {
          50: '#faf8f5',
          100: '#f5f1e8',
          200: '#e8dcc5',
          300: '#d4bc92',
          400: '#c19a5f',
          500: '#a67c52',
          600: '#8b6547',
          700: '#72503a',
          800: '#5e4333',
          900: '#4d382c',
        },
        // Crema (fondos suaves)
        crema: {
          50: '#fdfdf9',
          100: '#faf9f2',
          200: '#f5f3e5',
          300: '#ebe8d1',
          400: '#ddd7b8',
        },
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}

