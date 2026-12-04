import { cn } from '@/lib/cn'

export interface FormatAmountOptions {
  /** 숫자 뒤에 붙는 단위. 기본값 "원" */
  unit?: string
  /** 소수 자릿수. 기본값 0 (원 단위) */
  fractionDigits?: number
  /** 양수 앞에 "+"를 붙인다. 음수의 "-"는 항상 붙는다. */
  showSign?: boolean
}

/** 소수 자릿수로 반올림한 값. 반올림해서 0이 되면 부호도 없앤다 (-0.004 → 0). */
function roundTo(value: number, fractionDigits: number) {
  const rounded = Number(value.toFixed(fractionDigits))
  return Object.is(rounded, -0) ? 0 : rounded
}

/**
 * 금액을 한국어 형식 문자열로 만든다. 서버 컴포넌트, 알림 문구 등 컴포넌트 밖에서도 쓸 수 있다.
 *
 *   formatAmount(1250000)                    // "1,250,000원"
 *   formatAmount(-5800, { showSign: true })  // "-5,800원"
 *   formatAmount(3.456, { unit: '%', fractionDigits: 2, showSign: true }) // "+3.46%"
 */
export function formatAmount(value: number, { unit = '원', fractionDigits = 0, showSign = false }: FormatAmountOptions = {}) {
  const rounded = roundTo(value, fractionDigits)
  const digits = new Intl.NumberFormat('ko-KR', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(Math.abs(rounded))
  const sign = rounded < 0 ? '-' : rounded > 0 && showSign ? '+' : ''
  return `${sign}${digits}${unit}`
}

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
  const rounded = roundTo(value, fractionDigits)
  const isChange = variant === 'change'
  // 증감은 색만으로 구분하면 색각 이상 사용자가 알 수 없으므로(WCAG 1.4.1) change에서는 부호를 기본으로 붙인다.
  const sign = showSign ?? isChange

  const color = isChange
    ? rounded > 0
      ? 'text-[var(--fds-color-text-rise)]'
      : rounded < 0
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
