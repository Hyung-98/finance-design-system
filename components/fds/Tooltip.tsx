'use client'

import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/cn'

export interface TooltipProps {
  content: ReactNode
  /** 툴팁을 붙일 요소. 단일 요소를 넘기면 aria-describedby로 툴팁과 연결된다. */
  children: ReactNode
  placement?: 'top' | 'bottom' | 'left' | 'right'
  delay?: number
  className?: string
}

const placementStyles = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
}

export function Tooltip({ content, children, placement = 'top', delay = 0, className }: TooltipProps) {
  const [visible, setVisible] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const tooltipId = `${useId()}-tooltip`

  const show = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setVisible(true), delay)
  }

  const hide = () => {
    if (timer.current) clearTimeout(timer.current)
    setVisible(false)
  }

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  // WCAG 1.4.13: 포인터나 포커스를 옮기지 않고도 ESC로 툴팁을 닫을 수 있어야 한다.
  useEffect(() => {
    if (!visible) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hide()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [visible])

  // 트리거 요소에 aria-describedby를 연결해 스크린리더가 툴팁 내용을 함께 읽도록 한다.
  // 기존 aria-describedby가 있으면 유지하고 툴팁 id를 덧붙인다.
  const trigger = isValidElement(children)
    ? cloneElement(children as ReactElement<{ 'aria-describedby'?: string }>, {
        'aria-describedby': visible
          ? [(children as ReactElement<{ 'aria-describedby'?: string }>).props['aria-describedby'], tooltipId]
              .filter(Boolean)
              .join(' ')
          : (children as ReactElement<{ 'aria-describedby'?: string }>).props['aria-describedby'],
      })
    : children

  return (
    <span className="relative inline-flex" onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      {trigger}
      {visible && (
        <span
          id={tooltipId}
          role="tooltip"
          className={cn(
            'absolute z-[var(--fds-z-tooltip,500)] whitespace-nowrap pointer-events-none',
            'px-2.5 py-1.5 rounded-[var(--fds-radius-md)]',
            'bg-[var(--fds-color-gray-800)] text-white text-xs font-medium',
            'shadow-[var(--fds-shadow-md)]',
            'animate-in fade-in duration-150 motion-reduce:animate-none',
            placementStyles[placement],
            className
          )}
        >
          {content}
        </span>
      )}
    </span>
  )
}
