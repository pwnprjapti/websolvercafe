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
        navy: {
          950: '#040B13',
          900: '#060F1A',
          850: '#0B1F33',
          800: '#0E253D',
          750: '#122D4A',
          700: '#18385A',
          600: '#234C78',
        },
        gold: {
          300: '#FDE68A',
          400: '#F5BE47',
          500: '#E0B14A',
          600: '#D4A643',
          700: '#C99A3A',
          800: '#926F1E',
          900: '#5C4410',
        },
        whatsapp: {
          500: '#25D366',
          600: '#128C7E',
          700: '#075E54',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 5s ease-in-out infinite',
        'glow-gold': 'glowGold 3s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        glowGold: {
          '0%': { opacity: '0.4', filter: 'drop-shadow(0 0 12px rgba(224, 177, 74, 0.3))' },
          '100%': { opacity: '0.8', filter: 'drop-shadow(0 0 24px rgba(224, 177, 74, 0.6))' },
        }
      },
      backgroundImage: {
        'radial-glow': 'radial-gradient(circle at 50% 50%, var(--tw-gradient-stops))',
        'navy-pattern': 'radial-gradient(rgba(224, 177, 74, 0.08) 1px, transparent 1px)',
      }
    },
  },
  plugins: [],
}
