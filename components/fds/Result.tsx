'use client'

import { cn } from '@/lib/cn'
import { useEffect, useRef, type ReactNode } from 'react'

export interface ResultProps {
  variant?: 'success' | 'error' | 'pending'
  title: ReactNode
  description?: ReactNode
  /** 제목 아래 상세 (예: 받는 사람·금액 목록) */
  children?: ReactNode
  /** 화면 아래 버튼들 */
  actions?: ReactNode
  /**
   * 마운트될 때 제목으로 포커스를 옮긴다. 송금 확인 → 완료처럼 같은 페이지에서 화면이 바뀔 때 켜면
   * 스크린리더가 결과를 바로 읽고, 키보드 사용자는 결과 화면 처음부터 이동한다.
   */
  autoFocus?: boolean
  className?: string
}

const variants = {
  success: {
    circle: 'bg-[var(--fds-color-primary)] text-white',
    icon: <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />,
  },
  error: {
    circle: 'bg-[var(--fds-color-button-danger)] text-white',
    icon: <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v5M12 16.5h.01" />,
  },
  pending: {
    circle: 'bg-[var(--fds-color-bg-elevated)] text-[var(--fds-color-text-secondary)]',
    icon: <path strokeLinecap="round" strokeLinejoin="round" d="M12 7v5l3 2" />,
  },
}

/** 송금 완료, 결제 실패, 심사 중처럼 흐름의 결과를 보여주는 화면. */
export function Result({ variant = 'success', title, description, children, actions, autoFocus = false, className }: ResultProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (autoFocus) titleRef.current?.focus()
  }, [autoFocus])

  const { circle, icon } = variants[variant]

  return (
    <div className={cn('flex flex-col items-center text-center px-6 py-10 w-full', className)}>
      <span aria-hidden="true" className={cn('flex items-center justify-center w-16 h-16 rounded-full', circle)}>
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          {icon}
        </svg>
      </span>
      <h2
        ref={titleRef}
        tabIndex={-1}
        className="mt-6 text-2xl font-bold text-[var(--fds-color-text-primary)] focus:outline-none"
      >
        {title}
      </h2>
      {description && <p className="mt-2 text-[15px] leading-relaxed text-[var(--fds-color-text-secondary)]">{description}</p>}
      {children && <div className="mt-8 w-full text-left">{children}</div>}
      {actions && <div className="mt-8 flex w-full flex-col gap-2">{actions}</div>}
    </div>
  )
}
