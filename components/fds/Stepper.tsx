import { cn } from '@/lib/cn'
import type { ReactNode } from 'react'

export interface StepperStep {
  label: string
  description?: ReactNode
}

export interface StepperProps {
  steps: StepperStep[]
  /** 지금 단계 (0부터). steps.length면 모두 완료 */
  current: number
  orientation?: 'horizontal' | 'vertical'
  /** 목록 이름. 기본값 "진행 단계" */
  'aria-label'?: string
  className?: string
}

/**
 * 계좌 개설·대출 신청처럼 여러 단계로 된 흐름에서 단계 이름과 진행 상태를 보여준다.
 * 이름 없이 진행률만 보여줄 때는 StepProgress를 쓴다.
 */
export function Stepper({
  steps,
  current,
  orientation = 'horizontal',
  'aria-label': ariaLabel = '진행 단계',
  className,
}: StepperProps) {
  const vertical = orientation === 'vertical'

  return (
    <ol
      aria-label={ariaLabel}
      className={cn(vertical ? 'flex flex-col' : 'flex items-start w-full', className)}
    >
      {steps.map((step, i) => {
        const status = i < current ? 'complete' : i === current ? 'current' : 'upcoming'
        const last = i === steps.length - 1
        return (
          <li
            key={i}
            aria-current={status === 'current' ? 'step' : undefined}
            className={cn('relative flex', vertical ? 'gap-3 pb-6 last:pb-0' : 'flex-1 flex-col items-center text-center')}
          >
            {/* 단계 사이 선. 완료된 구간은 강조색 */}
            {!last && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute',
                  vertical ? 'left-4 top-9 bottom-1 w-0.5 -translate-x-1/2' : 'top-4 left-[calc(50%+22px)] right-[calc(-50%+22px)] h-0.5 -translate-y-1/2',
                  i < current ? 'bg-[var(--fds-color-primary)]' : 'bg-[var(--fds-color-border)]'
                )}
              />
            )}
            <span
              aria-hidden="true"
              className={cn(
                'relative z-10 shrink-0 flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold',
                status === 'complete' && 'bg-[var(--fds-color-primary)] text-white',
                status === 'current' && 'border-2 border-[var(--fds-color-primary)] text-[var(--fds-color-text-primary-blue)] bg-[var(--fds-color-bg-base)]',
                status === 'upcoming' && 'border-2 border-[var(--fds-color-border-strong)] text-[var(--fds-color-text-tertiary)] bg-[var(--fds-color-bg-base)]'
              )}
            >
              {status === 'complete' ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                i + 1
              )}
            </span>
            <span className={cn(vertical ? 'pt-1 min-w-0' : 'mt-2 px-1 break-keep')}>
              <span
                className={cn(
                  'block text-sm',
                  status === 'upcoming' ? 'text-[var(--fds-color-text-secondary)]' : 'font-semibold text-[var(--fds-color-text-primary)]'
                )}
              >
                {/* 번호·체크 표시는 숨기므로 단계 상태를 글자로 알린다. */}
                <span className="sr-only">{`${i + 1}단계, ${status === 'complete' ? '완료' : status === 'current' ? '진행 중' : '예정'}: `}</span>
                {step.label}
              </span>
              {step.description && (
                <span className="block mt-0.5 text-sm text-[var(--fds-color-text-secondary)]">{step.description}</span>
              )}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
