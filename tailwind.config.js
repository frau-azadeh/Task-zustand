/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],

  theme: {
    screens: {
      xs: '390px',
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
    },

    extend: {
      colors: {
        brand: {
          50: '#f0f4ff',
          100: '#e0e9ff',
          200: '#c4d2fe',
          300: '#a3b8fc',
          400: '#7c95f8',
          500: '#5b73f2',
          600: '#4355e6',
          700: '#3643cc',
          800: '#2c38a5',
          900: '#283482',
        },
        surface: {
          50: '#f8f9fc',
          100: '#f0f2f8',
          200: '#e4e8f2',
          300: '#d0d6e8',
        },
      },

      fontFamily: {
        main: ['Mikhak', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },

      animation: {
        'slide-in': 'slideIn 0.3s cubic-bezier(0.34,1.56,0.64,1)',
        'fade-in': 'fadeIn 0.2s ease-out',
        'scale-in': 'scaleIn 0.2s cubic-bezier(0.34,1.56,0.64,1)',
        'shimmer': 'shimmer 1.5s infinite',
        'bounce-soft': 'bounceSoft 0.4s cubic-bezier(0.34,1.56,0.64,1)',
        'pulse-ring': 'pulseRing 1.5s ease-out infinite',
      },

      keyframes: {
        slideIn: {
          '0%': {
            opacity: '0',
            transform: 'translateY(-12px) scale(0.96)',
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0) scale(1)',
          },
        },

        fadeIn: {
          '0%': {
            opacity: '0',
          },
          '100%': {
            opacity: '1',
          },
        },

        scaleIn: {
          '0%': {
            opacity: '0',
            transform: 'scale(0.9)',
          },
          '100%': {
            opacity: '1',
            transform: 'scale(1)',
          },
        },

        shimmer: {
          '0%': {
            backgroundPosition: '-200% 0',
          },
          '100%': {
            backgroundPosition: '200% 0',
          },
        },

        bounceSoft: {
          '0%': {
            transform: 'scale(1)',
          },
          '40%': {
            transform: 'scale(1.06)',
          },
          '100%': {
            transform: 'scale(1)',
          },
        },

        pulseRing: {
          '0%': {
            transform: 'scale(0.8)',
            opacity: '1',
          },
          '100%': {
            transform: 'scale(2)',
            opacity: '0',
          },
        },
      },

      backdropBlur: {
        xs: '2px',
      },

      boxShadow: {
        card: '0 2px 12px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.05)',
        'card-lg':
          '0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.08)',
        glow: '0 0 20px rgba(91,115,242,0.35)',
      },
    },
  },

  plugins: [],
}