'use client'

import { cn } from '@/lib/cn'
import { useState, useRef, useEffect, useId } from 'react'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps {
  options: SelectOption[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  placeholder?: string
  label?: string
  helperText?: string
  errorText?: string
  disabled?: boolean
  className?: string
}

export function Select({
  options, value: controlledValue, defaultValue, onChange,
  placeholder = '선택하세요', label, helperText, errorText, disabled, className,
}: SelectProps) {
  const uid = useId()
  const labelId = `${uid}-label`
  const triggerId = `${uid}-trigger`
  const listboxId = `${uid}-listbox`
  const descId = `${uid}-desc`
  const optionId = (idx: number) => `${uid}-option-${idx}`

  const [open, setOpen] = useState(false)
  const [internalValue, setInternalValue] = useState(defaultValue ?? '')
  const [focusedIndex, setFocusedIndex] = useState(-1)
  const ref = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listboxRef = useRef<HTMLUListElement>(null)

  const value = controlledValue !== undefined ? controlledValue : internalValue
  const selected = options.find(o => o.value === value)
  const hasError = !!errorText
  const hasDesc = !!(errorText || helperText)

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // 키보드로 이동한 옵션이 목록 밖에 있으면 보이도록 스크롤한다.
  useEffect(() => {
    if (!open || focusedIndex < 0) return
    const el = listboxRef.current?.querySelector<HTMLElement>(`[data-index="${focusedIndex}"]`)
    el?.scrollIntoView?.({ block: 'nearest' })
  }, [open, focusedIndex])

  /** from에서 step 방향으로 다음 활성(enabled) 옵션 인덱스. 없으면 from 유지 */
  const findEnabled = (from: number, step: 1 | -1) => {
    for (let i = from + step; i >= 0 && i < options.length; i += step) {
      if (!options[i].disabled) return i
    }
    return from
  }
  const firstEnabled = () => findEnabled(-1, 1)
  const lastEnabled = () => findEnabled(options.length, -1)

  const openList = () => {
    const idx = options.findIndex(o => o.value === value && !o.disabled)
    setFocusedIndex(idx >= 0 ? idx : firstEnabled())
    setOpen(true)
  }

  const closeList = () => {
    setOpen(false)
    setFocusedIndex(-1)
  }

  const handleSelect = (opt: SelectOption) => {
    if (opt.disabled) return
    if (controlledValue === undefined) setInternalValue(opt.value)
    onChange?.(opt.value)
    closeList()
    triggerRef.current?.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return
    if (!open) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        openList()
      }
      return
    }
    switch (e.key) {
      case 'Escape':
        e.preventDefault()
        closeList()
        break
      case 'Tab':
        // 포커스 이동은 막지 않고 목록만 닫는다.
        closeList()
        break
      case 'ArrowDown':
        e.preventDefault()
        setFocusedIndex(i => findEnabled(i, 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setFocusedIndex(i => findEnabled(i, -1))
        break
      case 'Home':
        e.preventDefault()
        setFocusedIndex(firstEnabled())
        break
      case 'End':
        e.preventDefault()
        setFocusedIndex(lastEnabled())
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        if (focusedIndex >= 0) handleSelect(options[focusedIndex])
        break
    }
  }

  return (
    <div ref={ref} className={cn('relative w-full', className)}>
      {label && (
        <label id={labelId} htmlFor={triggerId} className="block text-sm font-medium text-[var(--fds-color-text-primary)] mb-1.5">
          {label}
        </label>
      )}
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        disabled={disabled}
        onClick={() => (open ? closeList() : openList())}
        onKeyDown={handleKeyDown}
        className={cn(
          'w-full flex items-center justify-between px-3.5 py-2.5 rounded-[var(--fds-radius-lg)] border text-sm text-left transition-all',
          'bg-[var(--fds-color-bg-base)]',
          'focus:outline-none focus:ring-2 focus:ring-offset-0',
          hasError
            ? 'border-[var(--fds-color-danger)] focus:ring-[var(--fds-color-danger)]'
            : open
            ? 'border-[var(--fds-color-primary)] ring-2 ring-[var(--fds-color-primary)]'
            : 'border-[var(--fds-color-border)]',
          disabled && 'opacity-40 cursor-not-allowed'
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={open && focusedIndex >= 0 ? optionId(focusedIndex) : undefined}
        aria-labelledby={label ? labelId : undefined}
        aria-invalid={hasError || undefined}
        aria-describedby={hasDesc ? descId : undefined}
      >
        <span className={selected ? 'text-[var(--fds-color-text-primary)]' : 'text-[var(--fds-color-text-tertiary)]'}>
          {selected ? selected.label : placeholder}
        </span>
        <svg
          aria-hidden="true"
          className={cn('w-4 h-4 text-[var(--fds-color-text-tertiary)] transition-transform', open ? 'rotate-180' : '')}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <ul
          ref={listboxRef}
          id={listboxId}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={label ? labelId : undefined}
          className="absolute z-[var(--fds-z-dropdown,100)] mt-1 w-full rounded-[var(--fds-radius-lg)] border border-[var(--fds-color-border)] bg-[var(--fds-color-bg-base)] shadow-[var(--fds-shadow-lg)] overflow-hidden py-1 max-h-56 overflow-y-auto"
        >
          {options.map((opt, idx) => (
            <li
              key={opt.value}
              id={optionId(idx)}
              data-index={idx}
              role="option"
              aria-selected={value === opt.value}
              aria-disabled={opt.disabled}
              data-focused={focusedIndex === idx ? 'true' : undefined}
              // 마우스 클릭 시 트리거의 포커스를 유지한다.
              onMouseDown={e => e.preventDefault()}
              onMouseEnter={() => !opt.disabled && setFocusedIndex(idx)}
              onClick={() => handleSelect(opt)}
              className={cn(
                'flex items-center justify-between px-3.5 py-2.5 text-sm cursor-pointer transition-colors',
                opt.disabled
                  ? 'opacity-40 cursor-not-allowed text-[var(--fds-color-text-tertiary)]'
                  : focusedIndex === idx
                  ? 'bg-[var(--fds-color-bg-elevated)] text-[var(--fds-color-text-primary)]'
                  : value === opt.value
                  ? 'text-[var(--fds-color-text-primary-blue)] font-medium bg-[var(--fds-color-primary-subtle)]'
                  : 'text-[var(--fds-color-text-primary)] hover:bg-[var(--fds-color-bg-elevated)]'
              )}
            >
              {opt.label}
              {value === opt.value && (
                <svg aria-hidden="true" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}

      {hasDesc && (
        <p
          id={descId}
          role={hasError ? 'alert' : undefined}
          className={cn('text-sm mt-1.5', hasError ? 'text-[var(--fds-color-text-danger)]' : 'text-[var(--fds-color-text-secondary)]')}
        >
          {errorText || helperText}
        </p>
      )}
    </div>
  )
}
