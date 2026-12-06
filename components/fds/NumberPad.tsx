'use client'

import { cn } from '@/lib/cn'
import { useMemo, useSyncExternalStore } from 'react'

export interface NumberPadProps {
  /** 숫자 키를 누를 때. "0"~"9", extraKey가 doubleZero면 "00"도 온다. */
  onDigit: (digit: string) => void
  /** 지우기(←) 키 */
  onDelete: () => void
  /**
   * 왼쪽 아래 키.
   * doubleZero: "00" 입력 (금액), clear: 전체 삭제 (비밀번호), none: 빈 칸
   */
  extraKey?: 'doubleZero' | 'clear' | 'none'
  /** extraKey="clear"일 때 */
  onClear?: () => void
  /**
   * 숫자 배치를 섞는다. 어깨 너머 훔쳐보기를 어렵게 하는 장치이며,
   * 비밀번호 보안 자체는 서버 검증·시도 횟수 제한으로 지켜야 한다.
   */
  shuffle?: boolean
  disabled?: boolean
  /** 키패드 묶음의 이름. 기본값 "숫자 키패드" */
  'aria-label'?: string
  className?: string
}

const DEFAULT_ORDER = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']

const subscribeNothing = () => () => {}

function shuffled(items: string[]) {
  const result = [...items]
  const random = new Uint32Array(result.length)
  crypto.getRandomValues(random)
  for (let i = result.length - 1; i > 0; i--) {
    const j = random[i] % (i + 1)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

const keyStyles = cn(
  'h-14 flex items-center justify-center rounded-[var(--fds-radius-lg)] select-none',
  'text-2xl font-semibold text-[var(--fds-color-text-primary)] [font-variant-numeric:var(--fds-font-numeric)]',
  'transition-colors hover:bg-[var(--fds-color-bg-elevated)] active:bg-[var(--fds-color-border)]',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--fds-color-primary)]',
  'disabled:opacity-40 disabled:pointer-events-none'
)

/** 금액·비밀번호 입력용 화면 키패드. 시스템 키보드 대신 쓴다. */
export function NumberPad({
  onDigit,
  onDelete,
  extraKey = 'none',
  onClear,
  shuffle = false,
  disabled = false,
  'aria-label': ariaLabel = '숫자 키패드',
  className,
}: NumberPadProps) {
  // 서버 렌더링·하이드레이션은 기본 배치로 그리고, 클라이언트에서만 섞는다 (하이드레이션 불일치 방지).
  const isClient = useSyncExternalStore(subscribeNothing, () => true, () => false)
  const order = useMemo(() => (shuffle && isClient ? shuffled(DEFAULT_ORDER) : DEFAULT_ORDER), [shuffle, isClient])

  const digitKey = (digit: string) => (
    <button key={digit} type="button" disabled={disabled} onClick={() => onDigit(digit)} className={keyStyles}>
      {digit}
    </button>
  )

  return (
    <div role="group" aria-label={ariaLabel} className={cn('grid grid-cols-3 gap-1', className)}>
      {order.slice(0, 9).map(digitKey)}
      {extraKey === 'doubleZero' ? (
        digitKey('00')
      ) : extraKey === 'clear' ? (
        <button type="button" disabled={disabled} onClick={onClear} className={cn(keyStyles, 'text-base font-medium')}>
          전체 삭제
        </button>
      ) : (
        <span aria-hidden="true" />
      )}
      {digitKey(order[9])}
      <button type="button" disabled={disabled} onClick={onDelete} aria-label="지우기" className={keyStyles}>
        <svg aria-hidden="true" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 5H9l-6 7 6 7h12a1 1 0 001-1V6a1 1 0 00-1-1zM17 9l-6 6M11 9l6 6" />
        </svg>
      </button>
    </div>
  )
}
