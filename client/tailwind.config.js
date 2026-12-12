/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Warm earthy palette for Indian crafts (easily editable in one place)
      colors: {
        cream: '#FAF6F0',
        'paper-cream': '#FAF3E7',
        sand: '#EFE6D8',
        terracotta: '#C05621',
        'madder-red': '#B5472E',
        'terracotta-dark': '#9C4221',
        clay: '#7B341E',
        forest: '#2F5E4E',
        indigo: '#2B4162',
        'indigo-dye': '#2B3A67',
        turmeric: '#E0A526',
        ink: '#231F20',
        charcoal: '#2A2522',
        muted: '#6B635B',
      },
      fontFamily: {
        sans: ['Lato', '"Noto Sans Kannada"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        serif: ['"Cormorant Garamond"', '"Noto Sans Kannada"', '"Noto Sans Devanagari"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
