/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        institutional: {
          50: '#F0F5FA',
          100: '#E1EBF5',
          200: '#C3D7EB',
          300: '#95BBE0',
          400: '#5F99D0',
          500: '#3878BF',
          600: '#275DA3',
          700: '#1F4A83',
          800: '#1A3F6E',
          900: '#0E2442',
          950: '#071324',
        },
        gold: {
          50: '#FFFDF5',
          100: '#FEF9E7',
          200: '#FCF0C3',
          300: '#FAE495',
          400: '#F5D35B',
          500: '#D4AF37',
          600: '#B89223',
          700: '#936E1B',
          800: '#77571B',
          900: '#63471B',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
