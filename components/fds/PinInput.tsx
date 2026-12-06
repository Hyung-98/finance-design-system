'use client'

import { cn } from '@/lib/cn'
import { useId, type KeyboardEvent } from 'react'
import { NumberPad } from './NumberPad'

export interface PinInputProps {
  /** 지금까지 입력한 숫자 */
  value: string
  onChange: (value: string) => void
  /** 마지막 자리까지 입력했을 때 한 번 호출된다. */
  onComplete?: (value: string) => void
  /** 자릿수. 기본값 6 */
  length?: number
  /** 화면 제목이자 보조기술 이름 (예: "간편 비밀번호 6자리를 입력해 주세요") */
  label: string
  description?: string
  /** 오류 문구. 보통 오류와 함께 value를 ""로 비운다. */
  errorText?: string
  /** 숫자 배치를 섞는다. NumberPad의 shuffle 참고 */
  shuffle?: boolean
  disabled?: boolean
  className?: string
}

/**
 * 간편 비밀번호처럼 정해진 자릿수의 숫자를 화면 키패드로 입력받는다.
 * 입력한 숫자는 화면에 보이지 않고 채워진 점으로만 표시된다.
 * 하드웨어 키보드의 숫자·Backspace 키도 받는다 (키패드에 포커스가 있을 때).
 */
export function PinInput({
  value,
  onChange,
  onComplete,
  length = 6,
  label,
  description,
  errorText,
  shuffle = false,
  disabled = false,
  className,
}: PinInputProps) {
  const uid = useId()
  const labelId = `${uid}-label`
  const descId = `${uid}-desc`
  const errorId = `${uid}-error`

  const add = (digit: string) => {
    if (disabled || value.length >= length) return
    const next = value + digit
    onChange(next)
    if (next.length === length) onComplete?.(next)
  }
  const remove = () => {
    if (!disabled && value.length > 0) onChange(value.slice(0, -1))
  }
  const clear = () => {
    if (!disabled && value.length > 0) onChange('')
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (/^[0-9]$/.test(e.key)) {
      e.preventDefault()
      add(e.key)
    } else if (e.key === 'Backspace') {
      e.preventDefault()
      remove()
    }
  }

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      aria-describedby={[description ? descId : undefined, errorText ? errorId : undefined].filter(Boolean).join(' ') || undefined}
      onKeyDown={handleKeyDown}
      className={cn('flex flex-col items-center w-full', className)}
    >
      <p id={labelId} className="text-xl font-bold text-center text-[var(--fds-color-text-primary)]">
        {label}
      </p>
      {description && (
        <p id={descId} className="mt-2 text-sm text-center text-[var(--fds-color-text-secondary)]">
          {description}
        </p>
      )}

      <div aria-hidden="true" className="flex gap-4 mt-8">
        {Array.from({ length }, (_, i) => (
          <span
            key={i}
            className={cn(
              'w-3.5 h-3.5 rounded-full transition-colors',
              i < value.length
                ? errorText
                  ? 'bg-[var(--fds-color-danger)]'
                  : 'bg-[var(--fds-color-text-primary)]'
                : 'bg-[var(--fds-color-border-strong)]'
            )}
          />
        ))}
      </div>
      {/* 점은 보조기술에 숨기고 진행 상황을 문장으로 알린다. 입력한 숫자는 읽지 않는다. */}
      <p className="sr-only" aria-live="polite">
        {`${length}자리 중 ${value.length}자리 입력됨`}
      </p>

      <p
        id={errorId}
        role="alert"
        className="min-h-5 mt-4 text-sm text-center text-[var(--fds-color-text-danger)]"
      >
        {errorText}
      </p>

      <NumberPad
        className="w-full max-w-xs mt-6"
        extraKey="clear"
        onDigit={add}
        onDelete={remove}
        onClear={clear}
        shuffle={shuffle}
        disabled={disabled}
        aria-label="비밀번호 키패드"
      />
    </div>
  )
}
