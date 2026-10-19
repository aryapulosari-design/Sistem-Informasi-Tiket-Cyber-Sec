import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: '#ffffff',
        foreground: '#1c1c1c',
        primary: { DEFAULT: '#1c1c1c', hover: '#36363d', foreground: 'white' },
        secondary: { DEFAULT: '#f0f0f3', foreground: '#1c1c1c' },
        muted: { DEFAULT: '#f7f7f9', foreground: '#6b6b76' },
        accent: { DEFAULT: '#f0f0f3', foreground: '#1c1c1c' },
        card: { DEFAULT: 'white', foreground: '#1c1c1c' },
      },
      borderRadius: { lg: '16px', md: '12px', sm: '8px' },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'SF Mono', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
}

export default config
