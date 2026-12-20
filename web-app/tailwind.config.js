/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FFF6E5',
        cream: '#FEF0D4',
        ink: {
          DEFAULT: '#0F172A',
          950: '#0F172A',
          900: '#1E293B',
          850: '#F8ECD4',
          800: '#EBD9B7',
          700: '#334155',
          600: '#475569',
        },
        rasengan: '#0EA5E9',
        sage: '#E11D48',
        summon: '#F59E0B',
        nature: '#10B981',
        scroll: '#FFFBF0',
      },
      fontFamily: {
        comic: ['"Bangers"', '"Space Grotesk"', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        comic: '5px 5px 0px #0F172A',
        'comic-sm': '3px 3px 0px #0F172A',
        'comic-lg': '8px 8px 0px #0F172A',
        rasengan: '4px 4px 0px #0284C7',
        sage: '4px 4px 0px #BE123C',
        summon: '4px 4px 0px #B45309',
        nature: '4px 4px 0px #047857',
      },
    },
  },
  plugins: [],
};
