/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx,mdx}',
    './components/**/*.{js,jsx,ts,tsx,mdx}',
    './lib/**/*.{js,jsx,ts,tsx,mdx}',
    './src/**/*.{js,jsx,ts,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        indigo: {
          550: '#6366f1',
          600: '#4f46e5',
          650: '#4f46e5',
          850: '#312e81',
        },
        slate: {
          350: '#cbd5e1',
          505: '#64748b',
          750: '#334155',
          850: '#1e293b',
          955: '#020617',
        },
        green: {
          455: '#4ade80',
          750: '#15803d',
          900: '#14532d',
          950: '#052e16',
          105: '#bbf7d0',
        },
        red: {
          450: '#f87171',
          955: '#450a0a',
        },
        purple: {
          550: '#a855f7',
          650: '#9333ea',
        },
      },
    },
  },
  plugins: [],
};
