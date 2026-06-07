/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-dm-sans)', 'sans-serif'],
        display: ['var(--font-syne)', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'monospace'],
      },
      colors: {
        primary: {
          50: '#f0f7ff',
          100: '#e0efff',
          200: '#b9d9ff',
          300: '#7bbcff',
          400: '#3a9aff',
          500: '#0a7aff',
          600: '#0059e6',
          700: '#0045bb',
          800: '#003a99',
          900: '#002f7a',
        },
        coral: {
          400: '#ff6b6b',
          500: '#ff4757',
          600: '#e8364a',
        },
        mint: {
          400: '#2ed573',
          500: '#1abc6e',
        },
        amber: {
          400: '#ffa502',
          500: '#ff8c00',
        },
        surface: {
          50: '#fafbff',
          100: '#f4f6ff',
          200: '#eceffe',
        }
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'mesh-1': 'radial-gradient(at 40% 20%, hsla(210,100%,74%,0.15) 0px, transparent 50%), radial-gradient(at 80% 0%, hsla(248,100%,74%,0.1) 0px, transparent 50%), radial-gradient(at 0% 50%, hsla(355,100%,74%,0.08) 0px, transparent 50%)',
      },
      animation: {
        'spin-slow': 'spin 8s linear infinite',
        'pulse-soft': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'ticker': 'ticker 25s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        ticker: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      boxShadow: {
        'glow': '0 0 20px rgba(10, 122, 255, 0.15)',
        'glow-coral': '0 0 20px rgba(255, 71, 87, 0.2)',
        'glass': '0 8px 32px rgba(0, 0, 0, 0.06)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
