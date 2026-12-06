import { cn } from '@/lib/cn'
import { amountSign, formatAmount, type FormatAmountOptions } from '@/lib/format'

export interface AmountProps extends FormatAmountOptions {
  value: number
  /**
   * default: 부모 글자색을 따른다 (잔액, 결제 금액).
   * change: 상승·하락 색과 부호로 증감을 보여준다 (수익률, 입출금 내역).
   */
  variant?: 'default' | 'change'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /** 잔액 숨기기. 숫자 대신 ●●●●를 보여주고 보조기술에는 "금액 숨김"으로 읽힌다. */
  masked?: boolean
  className?: string
}

const sizeStyles = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-xl font-bold',
  xl: 'text-3xl font-bold',
}

export function Amount({
  value,
  unit = '원',
  fractionDigits = 0,
  variant = 'default',
  showSign,
  size = 'md',
  masked = false,
  className,
}: AmountProps) {
  const direction = amountSign(value, fractionDigits)
  const isChange = variant === 'change'
  // 증감은 색만으로 구분하면 색각 이상 사용자가 알 수 없으므로(WCAG 1.4.1) change에서는 부호를 기본으로 붙인다.
  const sign = showSign ?? isChange

  const color = isChange
    ? direction > 0
      ? 'text-[var(--fds-color-text-rise)]'
      : direction < 0
        ? 'text-[var(--fds-color-text-fall)]'
        : 'text-[var(--fds-color-text-secondary)]'
    : undefined

  return (
    <span
      className={cn(
        'whitespace-nowrap [font-variant-numeric:var(--fds-font-numeric)]',
        sizeStyles[size],
        color,
        className
      )}
    >
      {masked ? (
        <>
          <span aria-hidden="true">●●●●{unit}</span>
          <span className="sr-only">금액 숨김</span>
        </>
      ) : (
        formatAmount(value, { unit, fractionDigits, showSign: sign })
      )}
    </span>
  )
}
