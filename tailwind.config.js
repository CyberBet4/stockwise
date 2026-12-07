/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['General Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        label: ['Plus Jakarta Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          900: '#092A16',
          800: '#0C381D',
          600: '#145C2F',
          500: '#166534',
          100: '#B7CFC0',
          50: '#E8F0EB',
        },
        ink: {
          900: '#0F172A',
          800: '#1E1E1E',
          700: '#4B4B4B',
          600: '#686868',
          400: '#989898',
          300: '#B9B9B9',
        },
        surface: {
          page: '#FAFCFA',
          subtle: '#FBFBFB',
          header: '#FCFCFC',
          chip: '#F7F7F7',
          disabled: '#F5F5F7',
        },
        line: {
          50: '#F1F1F4',
          100: '#EEEFF2',
          200: '#E9E9E9',
          300: '#E5E7EB',
          400: '#D0D2D6',
          500: '#E2E8F0',
          600: '#D3DCE8',
        },
      },
      borderRadius: {
        chip: '4px',
        control: '12px',
        input: '14px',
        card: '16px',
      },
      boxShadow: {
        btn: '0 1px 1px rgba(0,0,0,0.03)',
        'btn-primary':
          '0 1px 1px rgba(0,0,0,0.23), inset 0 4px 4px rgba(255,255,255,0.07)',
        input: '0 1px 4px rgba(0,0,0,0.03)',
        menu: '0 4px 12px 4px rgba(0,0,0,0.04)',
        overlay: '0 9px 50px -12px rgba(0,0,0,0.25)',
        confirm: '0 25px 25px rgba(0,0,0,0.25)',
        toast: '0 8px 30px -8px rgba(0,0,0,0.18)',
      },
    },
  },
  plugins: [],
}
