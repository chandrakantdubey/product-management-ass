/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f4ff',
          100: '#dae8ff',
          200: '#bdd4ff',
          300: '#90b8ff',
          400: '#6699ff',
          500: '#667eea',
          600: '#5a6fd8',
          700: '#4c5fc4',
          800: '#3f51b5',
          900: '#283593',
        },
        secondary: {
          50: '#f8f0ff',
          100: '#f0d4ff',
          200: '#e6b4ff',
          300: '#d78dff',
          400: '#c56dff',
          500: '#764ba2',
          600: '#6a4190',
          700: '#5d367d',
          800: '#512c6a',
          900: '#3e1e50',
        },
      },
      fontFamily: {
        sans: ['Segoe UI', 'Tahoma', 'Geneva', 'Verdana', 'sans-serif'],
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
        '3xl': '20px',
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(0, 0, 0, 0.05)',
        'medium': '0 4px 16px rgba(102, 126, 234, 0.3)',
        'large': '0 8px 32px rgba(0, 0, 0, 0.12)',
        'xl': '0 16px 48px rgba(0, 0, 0, 0.2)',
      },
    },
  },
  plugins: [],
}

