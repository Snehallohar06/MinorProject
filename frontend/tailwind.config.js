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
        brand: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
          950: '#2e1065',
        },
        obsidian: {
          950: '#05040c',
          900: '#080716',
          850: '#0d0b1f',
          800: '#13102a',
          700: '#1c183b',
        },
        navy: {
          800: '#161233',
          850: '#0e0b22',
          900: '#080616',
          950: '#05040c',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'card': '0 4px 24px -4px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.05)',
        'card-hover': '0 12px 36px -6px rgba(124, 58, 237, 0.22), 0 0 0 1px rgba(167, 139, 250, 0.25)',
        'violet-glow': '0 0 28px -4px rgba(124, 58, 237, 0.55), inset 0 1px 0 0 rgba(255, 255, 255, 0.28)',
        'violet-glow-lg': '0 0 44px -4px rgba(139, 92, 246, 0.65), inset 0 1px 0 0 rgba(255, 255, 255, 0.35)',
        'glass': '0 20px 50px -12px rgba(0, 0, 0, 0.6), inset 0 1px 0 0 rgba(255, 255, 255, 0.09)',
      },
      backgroundImage: {
        'violet-pill': 'linear-gradient(135deg, #7c3aed 0%, #6366f1 55%, #9333ea 100%)',
        'obsidian-radial': 'radial-gradient(ellipse 80% 50% at 50% -15%, rgba(124, 58, 237, 0.24), transparent 70%)',
        'bento-sheen': 'radial-gradient(ellipse 90% 60% at 50% 0%, rgba(139, 92, 246, 0.14), transparent 65%)',
      },
    },
  },
  plugins: [],
}
