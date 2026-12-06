'use client'

import { cn } from '@/lib/cn'
import { useId, useState } from 'react'

export interface SegmentedOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SegmentedControlProps {
  options: SegmentedOption[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  /** 묶음의 이름 (예: "조회 기간"). 화면에 제목이 있으면 aria-labelledby로 연결한다. */
  'aria-label'?: string
  'aria-labelledby'?: string
  /** 폼 제출 이름. 기본값은 자동 생성 */
  name?: string
  size?: 'sm' | 'md'
  /** 가로 폭을 채운다. */
  fullWidth?: boolean
  disabled?: boolean
  className?: string
}

/**
 * 기간 필터(1주/1개월/3개월), 입금/출금 전환처럼 몇 개 중 하나를 고르는 컨트롤.
 * 아래 내용을 바꾸는 탭이 아니라 값을 고르는 것이므로 라디오 그룹으로 만든다.
 * 실제 <input type="radio">를 써서 화살표 키 이동, 폼 제출을 브라우저 기본 동작으로 처리한다.
 */
export function SegmentedControl({
  options,
  value: controlled,
  defaultValue,
  onChange,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  name,
  size = 'md',
  fullWidth = false,
  disabled = false,
  className,
}: SegmentedControlProps) {
  const uid = useId()
  const groupName = name ?? `${uid}-segment`
  // 비활성 라디오는 폼 제출에서 빠지므로 기본 선택은 첫 번째 활성 항목으로 한다.
  const [internal, setInternal] = useState(
    defaultValue ?? (disabled ? options[0] : options.find((o) => !o.disabled))?.value ?? ''
  )
  const selected = controlled !== undefined ? controlled : internal

  const select = (next: string) => {
    if (controlled === undefined) setInternal(next)
    onChange?.(next)
  }

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-disabled={disabled || undefined}
      className={cn(
        'p-1 gap-1 rounded-[var(--fds-radius-lg)] bg-[var(--fds-color-bg-elevated)]',
        fullWidth ? 'flex w-full' : 'inline-flex',
        disabled && 'opacity-40',
        className
      )}
    >
      {options.map((option) => {
        const isSelected = option.value === selected
        const isDisabled = disabled || option.disabled
        return (
          <label
            key={option.value}
            className={cn(
              'relative flex items-center justify-center rounded-[var(--fds-radius-md)] font-medium whitespace-nowrap transition-colors select-none',
              size === 'sm' ? 'h-8 text-sm' : 'h-10 text-[15px]',
              // 가로를 채울 때는 좁은 화면에서도 한 줄에 들어가도록 좌우 여백을 줄인다.
              fullWidth ? 'flex-1 min-w-0 px-2' : size === 'sm' ? 'px-3' : 'px-4',
              isSelected
                ? 'bg-[var(--fds-color-bg-base)] text-[var(--fds-color-text-primary)] shadow-[var(--fds-shadow-sm)]'
                : 'text-[var(--fds-color-text-secondary)] hover:text-[var(--fds-color-text-primary)]',
              isDisabled ? 'cursor-not-allowed' : 'cursor-pointer',
              option.disabled && !disabled && 'opacity-40',
              // 숨긴 라디오에 키보드 포커스가 있으면 항목에 포커스 링을 그린다.
              'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--fds-color-primary)]'
            )}
          >
            <input
              type="radio"
              name={groupName}
              value={option.value}
              checked={isSelected}
              disabled={isDisabled}
              onChange={() => select(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        )
      })}
    </div>
  )
}
