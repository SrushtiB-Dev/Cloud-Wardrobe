/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7F2',
        forest: {
          DEFAULT: '#1B3B2B',
          dark: '#132A1F',
          light: '#27523D',
        },
        gold: {
          DEFAULT: '#C5A059',
          light: '#D9BC7E',
          dark: '#A8843E',
        },
        charcoal: {
          DEFAULT: '#292929',
          muted: '#5A5A5A',
          light: '#757575',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(27, 59, 43, 0.06)',
        'card-hover': '0 10px 28px rgba(27, 59, 43, 0.12)',
        nav: '0 2px 10px rgba(41, 41, 41, 0.06)',
      },
    },
  },
  plugins: [],
};
