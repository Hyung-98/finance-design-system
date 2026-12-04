'use client'

import { cn } from '@/lib/cn'

export interface ToastProps {
  message: string
  description?: string
  variant?: 'default' | 'success' | 'danger' | 'warning'
  action?: { label: string; onClick: () => void }
  onClose?: () => void
  /**
   * 자체 라이브 리전(role="status") 사용 여부. Toaster처럼 바깥에
   * 라이브 리전이 이미 있으면 중복 안내를 막기 위해 false로 둔다.
   */
  live?: boolean
}

const variantStyles = {
  default: 'bg-[var(--fds-color-gray-900)] dark:bg-[var(--fds-color-gray-100)] text-white dark:text-[var(--fds-color-gray-900)]',
  // 흰 글씨 대비 4.5:1 이상을 확보하기 위해 한 단계 진한 색을 사용한다.
  success: 'bg-[var(--fds-color-green-700)] text-white', // 5.4:1
  danger: 'bg-[var(--fds-color-red-600)] text-white', // 5.0:1
  // 노란 배경은 흰 글씨 대비가 1.9:1에 불과하므로 어두운 글씨를 사용한다.
  warning: 'bg-[var(--fds-color-warning)] text-[var(--fds-color-gray-900)]', // 8.8:1
}

const Icon = ({ variant }: { variant: ToastProps['variant'] }) => {
  if (variant === 'success') {
    return (
      <svg aria-hidden="true" className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    )
  }
  if (variant === 'danger') {
    return (
      <svg aria-hidden="true" className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    )
  }
  if (variant === 'warning') {
    return (
      <svg aria-hidden="true" className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
    )
  }
  return null
}

export function Toast({ message, description, variant = 'default', action, onClose, live = true }: ToastProps) {
  return (
    <div
      role={live ? 'status' : undefined}
      aria-live={live ? 'polite' : undefined}
      className={cn(
        'flex items-start gap-3 px-4 py-3 rounded-[var(--fds-radius-xl)] shadow-[var(--fds-shadow-lg)]',
        'max-w-sm w-full',
        variantStyles[variant]
      )}
    >
      <Icon variant={variant} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold leading-5">{message}</p>
        {description && (
          <p className="text-sm mt-0.5">{description}</p>
        )}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className="text-sm font-semibold underline underline-offset-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
          >
            {action.label}
          </button>
        )}
        {onClose && (
          <button type="button" onClick={onClose} className="p-0.5 rounded hover:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current" aria-label="닫기">
            <svg aria-hidden="true" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
