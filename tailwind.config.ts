import type { Config } from 'tailwindcss'
import animate from 'tailwindcss-animate'
import { colorTokens } from './lib/tokens'

/** lib/tokens.ts의 primitive 색을 Tailwind 색상 스케일({ 50: '#…', … })로 변환한다. */
const scale = (shades: Record<string, { value: string }>) =>
  Object.fromEntries(Object.entries(shades).map(([step, t]) => [step, t.value]))

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'finance-blue': scale(colorTokens.primitive.blue),
        'finance-gray': scale(colorTokens.primitive.gray),
      },
      fontFamily: {
        sans: ['var(--font-pretendard)', 'Pretendard', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [animate],
}

export default config
