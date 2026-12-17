/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Accent palettes sampled from the profile photo: warm copper (skin
      // highlights) and a golden bronze used as the gradient partner. Neutral
      // greys (Tailwind's `neutral`) match the photo's graphite backdrop.
      colors: {
        copper: {
          50: '#fbf5ef', 100: '#f6e7d8', 200: '#ecccb0', 300: '#dfab83', 400: '#d18a5c',
          500: '#b86d3f', 600: '#9a5732', 700: '#7d462a', 800: '#653a25', 900: '#533120', 950: '#2d1810',
        },
        sand: {
          50: '#fbf7ee', 100: '#f4ead2', 200: '#e9d3a3', 300: '#dcb873', 400: '#cf9f4f',
          500: '#b98538', 600: '#9a6b2c', 700: '#7b5426', 800: '#634424', 900: '#523920', 950: '#2e1e0f',
        },
      },
      fontFamily: {
        sans: [
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
}
