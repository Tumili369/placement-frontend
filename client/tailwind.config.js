/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#0B1120',
        surface: {
          DEFAULT: '#111C2E',
          hover: '#17253D',
          card: '#111C2E',
          accent: '#182842'
        },
        border: {
          DEFAULT: '#1E2B40',
          light: '#2A3C59'
        },
        primary: {
          DEFAULT: '#36C98F',
          dark: '#2BA675',
          light: '#5EE0AA',
          glow: 'rgba(54, 201, 143, 0.15)'
        },
        secondary: {
          DEFAULT: '#60A5FA',
          dark: '#3B82F6',
          light: '#93C5FD'
        },
        warning: {
          DEFAULT: '#FBBF24',
          dark: '#D97706',
          light: '#FDE68A'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace']
      }
    },
  },
  plugins: [],
}
