'use client'

import { cn } from '@/lib/cn'
import { useFieldIds } from '@/lib/use-field-ids'
import { type InputHTMLAttributes, forwardRef, useCallback, useEffect, useRef } from 'react'

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  description?: string
  /** 일부만 선택된 상태(예: 전체 선택 체크박스). 보조기술에는 "부분 선택"으로 전달된다 */
  indeterminate?: boolean
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      label,
      description,
      indeterminate = false,
      disabled,
      className,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
      ...props
    },
    ref
  ) => {
    const { labelId, descriptionId, inputProps } = useFieldIds({
      label,
      description,
      ariaLabel,
      ariaLabelledBy,
      ariaDescribedBy,
    })

    // indeterminate는 HTML 속성이 아니라 DOM 프로퍼티라서 직접 설정해야 한다.
    const innerRef = useRef<HTMLInputElement | null>(null)
    const setRefs = useCallback(
      (node: HTMLInputElement | null) => {
        innerRef.current = node
        if (typeof ref === 'function') ref(node)
        else if (ref) ref.current = node
      },
      [ref]
    )
    useEffect(() => {
      if (innerRef.current) innerRef.current.indeterminate = indeterminate
    }, [indeterminate])

    return (
      <label
        className={cn(
          'flex items-start gap-3 cursor-pointer',
          disabled && 'opacity-40 cursor-not-allowed'
        )}
      >
        <div className="relative mt-0.5 shrink-0">
          <input
            ref={setRefs}
            type="checkbox"
            disabled={disabled}
            className="sr-only peer"
            aria-label={ariaLabel}
            {...inputProps}
            {...props}
          />
          <div
            className={cn(
              'w-5 h-5 rounded-[var(--fds-radius-sm)] border-2 transition-all',
              'border-[var(--fds-color-border-strong)]',
              'peer-checked:bg-[var(--fds-color-primary)] peer-checked:border-[var(--fds-color-primary)]',
              'peer-indeterminate:bg-[var(--fds-color-primary)] peer-indeterminate:border-[var(--fds-color-primary)]',
              'peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--fds-color-primary)] peer-focus-visible:ring-offset-2',
              className
            )}
          />
          <svg
            aria-hidden="true"
            className="absolute inset-0 w-5 h-5 text-white opacity-0 peer-checked:opacity-100 peer-indeterminate:opacity-0 transition-opacity pointer-events-none"
            fill="none"
            viewBox="0 0 20 20"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 10l4 4 8-8" />
          </svg>
          <svg
            aria-hidden="true"
            className="absolute inset-0 w-5 h-5 text-white opacity-0 peer-indeterminate:opacity-100 transition-opacity pointer-events-none"
            fill="none"
            viewBox="0 0 20 20"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" d="M5 10h10" />
          </svg>
        </div>
        {(label || description) && (
          <div>
            {label && (
              <p id={labelId} className="text-sm font-medium text-[var(--fds-color-text-primary)]">{label}</p>
            )}
            {description && (
              <p id={descriptionId} className="text-sm text-[var(--fds-color-text-secondary)] mt-0.5">{description}</p>
            )}
          </div>
        )}
      </label>
    )
  }
)

Checkbox.displayName = 'Checkbox'
