import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Amount } from '@/components/fds/Amount'
import { amountSign, formatAmount, formatKoreanAmount } from '@/lib/format'
import { axeViolations } from './axe'

describe('formatAmount', () => {
  it('천 단위 쉼표와 "원"을 붙인다', () => {
    expect(formatAmount(1250000)).toBe('1,250,000원')
    expect(formatAmount(0)).toBe('0원')
  })

  it('음수는 항상 "-", 양수는 showSign일 때만 "+"를 붙인다', () => {
    expect(formatAmount(-5800)).toBe('-5,800원')
    expect(formatAmount(5800)).toBe('5,800원')
    expect(formatAmount(5800, { showSign: true })).toBe('+5,800원')
    expect(formatAmount(0, { showSign: true })).toBe('0원')
  })

  it('단위와 소수 자릿수를 바꿀 수 있다', () => {
    expect(formatAmount(3.456, { unit: '%', fractionDigits: 2, showSign: true })).toBe('+3.46%')
    expect(formatAmount(12.5, { unit: ' USD', fractionDigits: 2 })).toBe('12.50 USD')
  })

  it('반올림해서 0이 되면 "-0"이 아니라 "0"으로 쓴다', () => {
    expect(formatAmount(-0.4)).toBe('0원')
    expect(formatAmount(-0.004, { unit: '%', fractionDigits: 2, showSign: true })).toBe('0.00%')
  })

  it('원 단위는 반올림한다', () => {
    expect(formatAmount(1234.5)).toBe('1,235원')
  })

  it('소수는 십진 표기 기준으로 반올림한다 (toFixed의 1.005 → 1.00 오차 없음)', () => {
    expect(formatAmount(1.005, { unit: '%', fractionDigits: 2 })).toBe('1.01%')
    expect(formatAmount(-1.005, { unit: '%', fractionDigits: 2 })).toBe('-1.01%')
  })
})

describe('formatKoreanAmount', () => {
  it('만·억·조 단위로 나눠 쓴다', () => {
    expect(formatKoreanAmount(0)).toBe('0원')
    expect(formatKoreanAmount(5000)).toBe('5,000원')
    expect(formatKoreanAmount(12000)).toBe('1만 2,000원')
    expect(formatKoreanAmount(10000)).toBe('1만원')
    expect(formatKoreanAmount(1_2345_6789)).toBe('1억 2,345만 6,789원')
    expect(formatKoreanAmount(1_0000_0000)).toBe('1억원')
    expect(formatKoreanAmount(1_2300_0000_0000)).toBe('1조 2,300억원')
  })

  it('단위를 바꾸거나 뺄 수 있고, 음수는 "-"를 붙인다', () => {
    expect(formatKoreanAmount(50000, { unit: '' })).toBe('5만')
    expect(formatKoreanAmount(-12000)).toBe('-1만 2,000원')
    expect(formatKoreanAmount(-0.4)).toBe('0원')
  })
})

describe('amountSign', () => {
  it('표시 자릿수로 반올림한 값의 부호를 돌려준다', () => {
    expect(amountSign(5800)).toBe(1)
    expect(amountSign(-5800)).toBe(-1)
    expect(amountSign(0)).toBe(0)
    expect(amountSign(-0.4)).toBe(0)
    expect(amountSign(-0.004, 2)).toBe(0)
    expect(amountSign(0.005, 2)).toBe(1)
  })
})

describe('Amount', () => {
  it('default는 부호 없이 부모 글자색을 따른다', () => {
    render(<Amount value={1250000} />)
    const amount = screen.getByText('1,250,000원')
    expect(amount.className).not.toMatch(/text-rise|text-fall/)
  })

  it('change에서 양수는 상승 색과 "+", 음수는 하락 색, 0은 중립 색이다', () => {
    const { rerender } = render(<Amount value={30000} variant="change" />)
    expect(screen.getByText('+30,000원')).toHaveClass('text-[var(--fds-color-text-rise)]')
    rerender(<Amount value={-5800} variant="change" />)
    expect(screen.getByText('-5,800원')).toHaveClass('text-[var(--fds-color-text-fall)]')
    rerender(<Amount value={0} variant="change" />)
    expect(screen.getByText('0원')).toHaveClass('text-[var(--fds-color-text-secondary)]')
  })

  it('반올림해서 0이 되는 작은 음수는 중립으로 표시한다', () => {
    render(<Amount value={-0.001} variant="change" unit="%" fractionDigits={2} />)
    expect(screen.getByText('0.00%')).toHaveClass('text-[var(--fds-color-text-secondary)]')
  })

  it('숫자는 고정폭 토큰을 쓴다', () => {
    render(<Amount value={1000} />)
    expect(screen.getByText('1,000원')).toHaveClass('[font-variant-numeric:var(--fds-font-numeric)]')
  })

  it('masked면 숫자를 숨기고 "금액 숨김"으로 읽힌다', () => {
    const { container } = render(<Amount value={1250000} masked />)
    expect(container).not.toHaveTextContent('1,250,000')
    expect(screen.getByText('●●●●원')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('금액 숨김')).toHaveClass('sr-only')
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(
      <p>
        잔액 <Amount value={1250000} /> · 오늘 <Amount value={-5800} variant="change" /> · 숨김 <Amount value={1} masked />
      </p>
    )
    expect(await axeViolations(container)).toEqual([])
  })
})
