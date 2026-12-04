import { useId } from 'react'
import { cn } from '@/lib/cn'

export interface ProgressProps {
  value: number
  max?: number
  size?: 'sm' | 'md' | 'lg'
  variant?: 'primary' | 'success' | 'warning' | 'danger'
  showLabel?: boolean
  label?: string
  /** 화면에 label을 보이지 않을 때 보조기술용 이름. 둘 다 없으면 "진행률" */
  'aria-label'?: string
  className?: string
}

const sizeStyles = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-3',
}

const variantStyles = {
  primary: 'bg-[var(--fds-color-primary)]',
  success: 'bg-[var(--fds-color-success)]',
  warning: 'bg-[var(--fds-color-warning)]',
  danger: 'bg-[var(--fds-color-danger)]',
}

export function Progress({
  value,
  max = 100,
  size = 'md',
  variant = 'primary',
  showLabel = false,
  label,
  'aria-label': ariaLabel,
  className,
}: ProgressProps) {
  const labelId = useId()
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)

  return (
    <div className={cn('w-full', className)}>
      {(showLabel || label) && (
        <div className="flex justify-between items-center mb-1.5">
          {label && <span id={labelId} className="text-sm text-[var(--fds-color-text-secondary)]">{label}</span>}
          {showLabel && (
            <span className="text-sm font-medium text-[var(--fds-color-text-primary)] ml-auto">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}
      <div
        className={cn(
          'w-full rounded-full bg-[var(--fds-color-bg-elevated)] overflow-hidden',
          sizeStyles[size]
        )}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-labelledby={label && !ariaLabel ? labelId : undefined}
        aria-label={ariaLabel ?? (label ? undefined : '진행률')}
      >
        <div
          className={cn('h-full rounded-full transition-all duration-500', variantStyles[variant])}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

export interface StepProgressProps {
  current: number
  total: number
  /** 보조기술용 이름. 기본값 "단계 진행" */
  'aria-label'?: string
  className?: string
}

export function StepProgress({ current, total, 'aria-label': ariaLabel = '단계 진행', className }: StepProgressProps) {
  return (
    <div
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuenow={current}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuetext={`${total}단계 중 ${current}단계`}
      className={cn('flex items-center gap-1.5', className)}
    >
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          aria-hidden="true"
          className={cn(
            'h-1 flex-1 rounded-full transition-all duration-300',
            i < current
              ? 'bg-[var(--fds-color-primary)]'
              : 'bg-[var(--fds-color-bg-elevated)]'
          )}
        />
      ))}
    </div>
  )
}
