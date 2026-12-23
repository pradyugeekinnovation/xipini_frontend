/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Text colours are independent of the decorative gold, borders and fills.
      textColor: {
        charcoal: '#231B1D',
        muted: '#554747',
        secondary: '#403436',
        champagne: '#F8EBD9',
        gold: {
          DEFAULT: '#FFE09E',
          dark: '#784A13',
        },
      },
      fontSize: {
        xs: ['0.8125rem', { lineHeight: '1.2rem' }],
      },
      colors: {
        peacock: '#0F403B',
        burgundy: {
          DEFAULT: '#62132E',
          dark: '#350D20',
          light: '#852848',
        },
        maroon: '#852848',
        ivory: {
          DEFAULT: '#FFFAF2',
          warm: '#FDF5E6',
        },
        gold: {
          DEFAULT: '#DBB372',
          light: '#DFC48D',
          dark: '#9D7B3B',
        },
        champagne: '#E5CFAB',
        charcoal: '#241820',
        beige: '#F5EBDB',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        editorial: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Poppins"', 'system-ui', 'sans-serif'],
        assamese: ['"Noto Sans Bengali"', '"Poppins"', 'sans-serif'],
      },
      letterSpacing: {
        luxury: '0.18em',
        widest: '0.26em',
      },
      boxShadow: {
        luxury: '0 20px 50px -15px rgba(101, 29, 50, 0.14)',
        gold: '0 10px 30px -10px rgba(198, 161, 91, 0.28)',
      },
    },
  },
  plugins: [],
};
