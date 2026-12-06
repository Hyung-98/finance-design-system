'use client'

import { cn } from '@/lib/cn'
import { formatAmount, formatKoreanAmount } from '@/lib/format'
import {
  forwardRef,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react'
import { Input, type InputProps } from './Input'

/** Number.MAX_SAFE_INTEGER(16자리)를 넘지 않도록 15자리(999조)까지만 받는다. */
const MAX_DIGITS = 15

export interface AmountInputProps
  extends Omit<InputProps, 'value' | 'defaultValue' | 'onChange' | 'type' | 'inputMode' | 'suffix' | 'max'> {
  /** 입력값(원). 비어 있으면 null */
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  /** 입력칸 오른쪽 단위. 기본값 "원" */
  unit?: string
  /** 최대 금액. 넘으면 오류 문구를 보여준다 (입력은 막지 않는다). */
  max?: number
  /** 빠른 입력 버튼 (예: [10000, 50000, 100000] → "+1만" "+5만" "+10만") */
  quickAmounts?: number[]
}

const toDisplay = (value: number | null) => (value == null ? '' : new Intl.NumberFormat('ko-KR').format(value))

/**
 * 송금·충전 금액 입력. 입력하는 동안 천 단위 쉼표를 넣고, 아래에 "1만 2,000원"처럼 읽기 쉬운 금액을 보여준다.
 * 0 이상의 정수(원 단위)만 받는다. name을 주면 쉼표 없는 숫자가 폼으로 제출된다.
 */
export const AmountInput = forwardRef<HTMLInputElement, AmountInputProps>(
  (
    {
      value: valueProp,
      defaultValue = null,
      onValueChange,
      unit = '원',
      max,
      quickAmounts,
      helperText,
      errorText,
      name,
      disabled,
      onKeyDown,
      className,
      ...props
    },
    ref
  ) => {
    const inputRef = useRef<HTMLInputElement>(null)
    useImperativeHandle(ref, () => inputRef.current as HTMLInputElement)

    const [inner, setInner] = useState<number | null>(defaultValue)
    const isControlled = valueProp !== undefined
    const value = isControlled ? valueProp : inner

    const setValue = (next: number | null) => {
      if (!isControlled) setInner(next)
      onValueChange?.(next)
    }

    // 쉼표를 다시 넣으면 커서가 끝으로 튀므로, 커서 앞 숫자 개수를 기억했다가 같은 자리로 되돌린다.
    const caretDigits = useRef<number | null>(null)
    useLayoutEffect(() => {
      const el = inputRef.current
      const digitsBefore = caretDigits.current
      caretDigits.current = null
      if (!el || digitsBefore == null || el.ownerDocument.activeElement !== el) return
      let pos = 0
      for (let seen = 0; pos < el.value.length && seen < digitsBefore; pos++) {
        if (/\d/.test(el.value[pos])) seen++
      }
      el.setSelectionRange(pos, pos)
    })

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value
      const caret = e.target.selectionStart ?? raw.length
      const allDigits = raw.replace(/\D/g, '')
      const leadingZeros = allDigits.length - (allDigits.replace(/^0+/, '') || '0').length
      const digits = allDigits.slice(leadingZeros, leadingZeros + MAX_DIGITS)
      caretDigits.current = Math.max(0, raw.slice(0, caret).replace(/\D/g, '').length - leadingZeros)
      setValue(digits === '' ? null : Number(digits))
    }

    // 쉼표 바로 뒤에서 Backspace(앞에서 Delete)를 누르면 쉼표만 지워져 아무 일도 없는 것처럼 보이므로 숫자를 지우게 한다.
    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(e)
      const el = e.currentTarget
      const { selectionStart: start, selectionEnd: end } = el
      if (e.defaultPrevented || start == null || start !== end) return
      if (e.key === 'Backspace' && el.value[start - 1] === ',') el.setSelectionRange(start - 1, start - 1)
      if (e.key === 'Delete' && el.value[start] === ',') el.setSelectionRange(start + 1, start + 1)
    }

    const addAmount = (amount: number) => {
      const next = Math.min((value ?? 0) + amount, Number('9'.repeat(MAX_DIGITS)))
      setValue(next)
    }

    const overMax = max != null && value != null && value > max
    const error = errorText ?? (overMax ? `최대 ${formatAmount(max, { unit })}까지 입력할 수 있어요` : undefined)
    // 입력칸 단위(suffix)는 보조기술에 숨겨지므로, 단위를 포함한 읽기 쉬운 금액을 설명으로 연결한다.
    const helper = value != null && value > 0 ? formatKoreanAmount(value, { unit }) : helperText

    return (
      <div className="flex flex-col gap-3 w-full">
        <Input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={toDisplay(value)}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          suffix={unit}
          helperText={helper}
          errorText={error}
          disabled={disabled}
          className={cn('[font-variant-numeric:var(--fds-font-numeric)]', className)}
          {...props}
        />
        {/* 비활성화된 입력은 폼 제출에서 빠지므로 숨은 입력도 같이 비활성화한다. */}
        {name && <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />}
        {quickAmounts && quickAmounts.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {quickAmounts.map((amount) => (
              <button
                key={amount}
                type="button"
                disabled={disabled}
                onClick={() => addAmount(amount)}
                className={cn(
                  'h-8 px-3 rounded-[var(--fds-radius-full)] text-sm font-medium',
                  'bg-[var(--fds-color-bg-elevated)] text-[var(--fds-color-text-primary)]',
                  'hover:bg-[var(--fds-color-border)] transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fds-color-primary)]',
                  'disabled:opacity-40 disabled:pointer-events-none'
                )}
              >
                {/* 보이는 글자가 이름의 앞부분이 되도록(WCAG 2.5.3) 단위와 동작은 뒤에 붙인다: "+1만원 더하기" */}
                +{formatKoreanAmount(amount, { unit: '' })}
                <span className="sr-only">{unit} 더하기</span>
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }
)

AmountInput.displayName = 'AmountInput'
