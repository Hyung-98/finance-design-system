import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { colorTokens } from '@/lib/tokens'
import { replaceTokensBlock } from '@/scripts/tokens-css'

// ── 토큰 값 해석: var(--x) 참조를 primitive 색까지 따라간다 ─────────────
const primitiveByVar = new Map<string, string>(
  Object.values(colorTokens.primitive).flatMap((shades) =>
    Object.values(shades).map((t) => [t.variable, t.value] as [string, string])
  )
)
const semanticByVar = new Map(Object.values(colorTokens.semantic).map((t) => [t.variable, t]))

function resolveColor(value: string, mode: 'light' | 'dark'): string {
  const ref = value.match(/^var\((--[\w-]+)\)$/)
  if (!ref) return value
  const name = ref[1]
  if (primitiveByVar.has(name)) return primitiveByVar.get(name)!
  const semantic = semanticByVar.get(name)
  if (!semantic) throw new Error(`알 수 없는 토큰: ${name}`)
  return resolveColor(mode === 'dark' ? semantic.dark : semantic.value, mode)
}

const color = (key: keyof typeof colorTokens.semantic, mode: 'light' | 'dark') => {
  const t = colorTokens.semantic[key]
  return resolveColor(mode === 'dark' ? t.dark : t.value, mode)
}

// ── WCAG 2.x 대비 계산 ──────────────────────────────────────────────
const hexToRgb = (hex: string) => {
  const h = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}
const rgbToHex = (rgb: number[]) =>
  '#' + rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')

/** rgba(...) 반투명 색을 아래 배경 위에 합성해 불투명 hex로 만든다. hex는 그대로 둔다. */
function flatten(color: string, under: string): string {
  const m = color.match(/^rgba\(\s*(\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\s*\)$/)
  if (!m) return color
  const [r, g, b, a] = m.slice(1).map(Number)
  const base = hexToRgb(under)
  return rgbToHex([r, g, b].map((c, i) => a * c + (1 - a) * base[i]))
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((c) => c / 255)
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe('디자인 토큰', () => {
  it('styles/globals.css의 토큰 구간이 lib/tokens.ts와 일치한다 (npm run tokens)', () => {
    const css = readFileSync(resolve(__dirname, '../styles/globals.css'), 'utf8')
    expect(replaceTokensBlock(css)).toBe(css)
  })

  it('모든 semantic 토큰은 다크 모드 값을 가진다', () => {
    for (const [name, t] of Object.entries(colorTokens.semantic)) {
      expect(t.dark, name).toBeTruthy()
    }
  })

  describe.each(['light', 'dark'] as const)('%s 모드 파란 글자 대비 (WCAG AA 4.5:1)', (mode) => {
    // 선택된 사이드바 항목처럼 primarySubtle(다크에선 반투명) 배경 위에도 놓인다.
    for (const bg of ['bgBase', 'bgElevated', 'primarySubtle'] as const) {
      it(`textPrimaryBlue on ${bg}`, () => {
        const base = color('bgBase', mode)
        const background = flatten(color(bg, mode), base)
        const ratio = contrast(color('textPrimaryBlue', mode), background)
        expect(ratio, `${color('textPrimaryBlue', mode)} on ${background} = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5)
      })
    }
  })

  describe.each(['light', 'dark'] as const)('%s 모드 텍스트 대비 (WCAG AA 4.5:1)', (mode) => {
    const texts = ['textPrimary', 'textSecondary', 'textTertiary'] as const
    const backgrounds = ['bgBase', 'bgElevated'] as const
    for (const text of texts) {
      for (const bg of backgrounds) {
        it(`${text} on ${bg}`, () => {
          const ratio = contrast(color(text, mode), color(bg, mode))
          expect(ratio, `${color(text, mode)} on ${color(bg, mode)} = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5)
        })
      }
    }
  })
  describe.each(['light', 'dark'] as const)('%s 모드 버튼 흰 글자 대비 (WCAG AA 4.5:1)', (mode) => {
    for (const bg of ['buttonPrimary', 'buttonPrimaryHover', 'buttonDanger', 'buttonDangerHover'] as const) {
      it(`#FFFFFF on ${bg}`, () => {
        const ratio = contrast('#FFFFFF', color(bg, mode))
        expect(ratio, `#FFFFFF on ${color(bg, mode)} = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5)
      })
    }
  })

  describe.each(['light', 'dark'] as const)('%s 모드 상태 글자 대비 (WCAG AA 4.5:1)', (mode) => {
    // Badge처럼 같은 상태의 subtle 배경 위에도 놓인다.
    const pairs = [
      ['textSuccess', 'successSubtle'],
      ['textDanger', 'dangerSubtle'],
      ['textWarning', 'warningSubtle'],
      ['textRise', 'dangerSubtle'],
      ['textFall', 'primarySubtle'],
    ] as const
    for (const [text, subtle] of pairs) {
      for (const bg of ['bgBase', 'bgElevated', subtle] as const) {
        it(`${text} on ${bg}`, () => {
          const background = flatten(color(bg, mode), color('bgBase', mode))
          const ratio = contrast(color(text, mode), background)
          expect(ratio, `${color(text, mode)} on ${background} = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5)
        })
      }
    }
  })

  describe.each(['light', 'dark'] as const)('%s 모드 Alert 본문 대비 (WCAG AA 4.5:1)', (mode) => {
    // Alert는 상태별 subtle 배경 위에 textPrimary·textSecondary 글자를 놓는다.
    for (const text of ['textPrimary', 'textSecondary'] as const) {
      for (const bg of ['primarySubtle', 'successSubtle', 'warningSubtle', 'dangerSubtle'] as const) {
        it(`${text} on ${bg}`, () => {
          const background = flatten(color(bg, mode), color('bgBase', mode))
          const ratio = contrast(color(text, mode), background)
          expect(ratio, `${color(text, mode)} on ${background} = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5)
        })
      }
    }
  })
})
