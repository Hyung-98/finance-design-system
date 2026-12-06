export interface FormatAmountOptions {
  /** 숫자 뒤에 붙는 단위. 기본값 "원" */
  unit?: string
  /** 소수 자릿수. 기본값 0 (원 단위) */
  fractionDigits?: number
  /** 양수 앞에 "+"를 붙인다. 음수의 "-"는 항상 붙는다. */
  showSign?: boolean
}

function numberFormat(fractionDigits: number, showSign: boolean) {
  return new Intl.NumberFormat('ko-KR', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
    // 반올림해서 0이 되면 부호를 붙이지 않는다 (-0.004 → "0.00").
    signDisplay: showSign ? 'exceptZero' : 'negative',
  })
}

/**
 * 금액을 한국어 형식 문자열로 만든다. 'use client'가 없는 utils 엔트리에서 내보내므로
 * 서버 컴포넌트, 알림 문구 등 컴포넌트 밖에서도 쓸 수 있다.
 *
 *   formatAmount(1250000)                    // "1,250,000원"
 *   formatAmount(-5800, { showSign: true })  // "-5,800원"
 *   formatAmount(3.456, { unit: '%', fractionDigits: 2, showSign: true }) // "+3.46%"
 *
 * 반올림은 Intl.NumberFormat에 맡긴다. toFixed는 이진 부동소수점 값을 반올림해
 * 1.005가 1.00이 되지만, Intl은 십진 표기(1.005) 기준으로 반올림해 1.01이 된다.
 */
export function formatAmount(value: number, { unit = '원', fractionDigits = 0, showSign = false }: FormatAmountOptions = {}) {
  return `${numberFormat(fractionDigits, showSign).format(value)}${unit}`
}

/** 표시 자릿수로 반올림한 값의 부호: 1, -1, 0. formatAmount와 같은 반올림을 쓴다 (-0.004 → 0). */
export function amountSign(value: number, fractionDigits = 0): 1 | -1 | 0 {
  const parts = numberFormat(fractionDigits, true).formatToParts(value)
  if (parts.some((p) => p.type === 'plusSign')) return 1
  if (parts.some((p) => p.type === 'minusSign')) return -1
  return 0
}

const KOREAN_UNITS = [
  { unit: '조', size: 1_0000_0000_0000 },
  { unit: '억', size: 1_0000_0000 },
  { unit: '만', size: 1_0000 },
] as const

/**
 * 금액을 "만·억·조" 단위로 읽기 쉽게 쓴다. 금액 입력 아래 보조 문구, 큰 금액 요약에 쓴다.
 * 정수 원 단위만 다루며, 소수는 반올림한다.
 *
 *   formatKoreanAmount(12000)         // "1만 2,000원"
 *   formatKoreanAmount(1_2345_6789)   // "1억 2,345만 6,789원"
 *   formatKoreanAmount(50000, { unit: '' }) // "5만"
 */
export function formatKoreanAmount(value: number, { unit = '원' }: { unit?: string } = {}) {
  const rounded = Math.round(Math.abs(value))
  const sign = value < 0 && rounded > 0 ? '-' : ''
  const group = new Intl.NumberFormat('ko-KR')
  const parts: string[] = []
  let rest = rounded
  for (const { unit: name, size } of KOREAN_UNITS) {
    const count = Math.floor(rest / size)
    if (count > 0) parts.push(`${group.format(count)}${name}`)
    rest %= size
  }
  if (rest > 0 || parts.length === 0) parts.push(group.format(rest))
  return `${sign}${parts.join(' ')}${unit}`
}
