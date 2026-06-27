/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        base: '#0F172A',
        muted: '#64748B',
        surface: '#FFFFFF',
        border: '#E2E8F0',
        accent: { DEFAULT: '#1F6FEB', soft: 'rgba(31,111,235,0.10)' },
        success: '#16A34A',
        warn: '#D97706',
        danger: '#DC2626',
      },
      fontFamily: {
        // Use Work Sans for a modern dashboard look
        sans: ['"Work Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        xs: '0.75rem', sm: '0.875rem', base: '1rem',
        lg: '1.125rem', xl: '1.25rem', '2xl': '1.5rem', '3xl': '1.875rem',
      },
      spacing: {
        '1': '0.25rem', '2': '0.5rem', '3': '0.75rem', '4': '1rem',
        '6': '1.5rem', '8': '2rem', '12': '3rem',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(15,23,42,0.06)',
        md: '0 4px 12px rgba(15,23,42,0.10)',
        lg: '0 12px 32px rgba(15,23,42,0.14)',
      },
      borderRadius: { DEFAULT: '0.5rem', lg: '0.5rem', xl: '0.75rem', full: '9999px' },
      screens: { md: '768px', lg: '1200px' },
    },
  },
  plugins: [],
}
