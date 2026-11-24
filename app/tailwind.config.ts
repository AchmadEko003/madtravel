import type { Config } from 'tailwindcss'

export default {
  content: [
    './app/**/*.{vue,js,ts,jsx,tsx}',
    './app/components/**/*.{vue,js,ts,jsx,tsx}',
    './app/app/**/*.{vue,js,ts,jsx,tsx}',
    './app/app/components/**/*.{vue,js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        sand: {
          DEFAULT: '#FFFDF8',
          alt: '#FFF6E6'
        },
        navy: {
          DEFAULT: '#0F2942',
          slate: '#4A6378',
          muted: '#7C93A6'
        },
        coral: {
          DEFAULT: '#FF5A36',
          hover: '#E84622',
          light: '#FFD6CC',
          tint: '#FFF0EB'
        },
        turquoise: {
          DEFAULT: '#00B4A2',
          dark: '#008A7B',
          light: '#B8F2EC',
          tint: '#E6F8F6'
        },
        sunny: {
          DEFAULT: '#FFB800',
          hover: '#FFC629',
          dark: '#D99B00',
          light: '#FFF0B3',
          tint: '#FEF9C3'
        },
        lime: {
          DEFAULT: '#10B981',
          dark: '#059669',
          tint: '#ECFDF5'
        },
        purple: {
          play: '#7C3AED',
          tint: '#F3E8FF'
        },
        border: {
          DEFAULT: '#E2ECF3',
          bold: '#0F2942'
        }
      },
      boxShadow: {
        soft: '0 10px 30px -5px rgba(15, 41, 66, 0.07)',
        hover: '0 18px 35px -5px rgba(15, 41, 66, 0.12)',
        pop: '4px 4px 0px #0F2942',
        'pop-sm': '2px 2px 0px #0F2942',
        'pop-coral': '4px 4px 0px #FF5A36',
        'pop-turquoise': '4px 4px 0px #00B4A2',
        'pop-hover': '6px 6px 0px #0F2942',
        'pop-menu': '6px 8px 0px #0F2942',
        'pop-lg': '8px 10px 0px #0F2942',
        'pop-active': '1px 1px 0px #0F2942'
      },
      borderRadius: {
        sm: '10px',
        md: '16px',
        lg: '24px',
        xl: '32px',
        pill: '9999px'
      },
      fontFamily: {
        display: ['Fredoka', 'Plus Jakarta Sans', 'sans-serif'],
        sans: ['Plus Jakarta Sans', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      transitionTimingFunction: {
        bounce: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
      }
    }
  }
} satisfies Config
