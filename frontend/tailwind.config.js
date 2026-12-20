/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0E4D2D',
          50: '#eef8f2',
          100: '#d4eedf',
          600: '#146B3A',
          700: '#0E4D2D',
          800: '#0A3B22',
          900: '#062616',
        },
        secondary: {
          DEFAULT: '#146B3A',
        },
        surface: {
          DEFAULT: '#F8F8F2',
        },
        emerald: {
          50: '#eef8f2',
          100: '#d4eedf',
          200: '#a9dcc0',
          300: '#72c299',
          400: '#3ba36f',
          500: '#1B7A43',
          600: '#146B3A',
          700: '#0E4D2D',
          800: '#0A3B22',
          900: '#062616',
          950: '#03170D',
        },
        brand: {
          50: '#eef8f2',
          100: '#d4eedf',
          200: '#a9dcc0',
          300: '#72c299',
          400: '#3ba36f',
          500: '#1B7A43',
          600: '#146B3A',
          700: '#0E4D2D',
          800: '#0A3B22',
          900: '#062616',
        },
        accent: {
          DEFAULT: '#F4A340',
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#F4A340',
          500: '#F4A340',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        }
      }
    },
  },
  plugins: [],
}
