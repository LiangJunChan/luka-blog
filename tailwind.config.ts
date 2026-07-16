import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'space-dark': '#0D0C20',
        'space-light': '#161535',
        'neon-cyan': '#2FB1A1',
        'neon-teal': '#2596A0',
        'neon-blue': '#4CC9F0',
        'neon-sky': '#48CAE4',
        'text-light': '#E8E8E8',
        'text-muted': '#9CA3AF',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'neon-gradient': 'linear-gradient(135deg, #2FB1A1 0%, #2596A0 50%, #4CC9F0 100%)',
      },
      animation: {
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px #2FB1A1, 0 0 10px #2FB1A1' },
          '100%': { boxShadow: '0 0 10px #2FB1A1, 0 0 20px #2FB1A1, 0 0 30px #2FB1A1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
      },
    },
  },
  plugins: [],
}
export default config