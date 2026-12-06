import { cn } from '@/lib/cn'
import type { ReactNode } from 'react'
import { CheckIcon, CloseIcon, ErrorIcon, InfoIcon, WarningIcon } from './icons'

export interface AlertProps {
  variant?: 'info' | 'success' | 'warning' | 'danger'
  title?: ReactNode
  /** 본문 */
  children?: ReactNode
  /** 본문 아래 텍스트 버튼 (예: "본인인증 하기") */
  action?: { label: string; onClick: () => void }
  /** 지정하면 닫기 버튼을 보여준다. */
  onClose?: () => void
  /** 닫기 버튼의 보조기술 이름. 기본값 "알림 닫기" */
  closeLabel?: string
  /**
   * 화면이 열린 뒤 새로 나타난 알림을 보조기술에 즉시 알린다.
   * warning·danger는 role="alert", 나머지는 role="status"를 쓴다.
   * 페이지와 함께 처음부터 보이는 안내는 false(기본값)로 둔다.
   */
  announce?: boolean
  className?: string
}

const variants = {
  info: { bg: 'bg-[var(--fds-color-primary-subtle)]', icon: 'text-[var(--fds-color-text-primary-blue)]', Icon: InfoIcon, label: '안내' },
  success: { bg: 'bg-[var(--fds-color-success-subtle)]', icon: 'text-[var(--fds-color-text-success)]', Icon: CheckIcon, label: '완료' },
  warning: { bg: 'bg-[var(--fds-color-warning-subtle)]', icon: 'text-[var(--fds-color-text-warning)]', Icon: WarningIcon, label: '주의' },
  danger: { bg: 'bg-[var(--fds-color-danger-subtle)]', icon: 'text-[var(--fds-color-text-danger)]', Icon: ErrorIcon, label: '오류' },
}

/**
 * 화면에 머무르는 안내 배너. 점검 공지, 한도 초과 경고, 본인인증 요청처럼
 * 사용자가 읽고 행동할 때까지 남아 있어야 하는 메시지에 쓴다. 잠깐 보여줄 결과는 Toast를 쓴다.
 */
export function Alert({
  variant = 'info',
  title,
  children,
  action,
  onClose,
  closeLabel = '알림 닫기',
  announce = false,
  className,
}: AlertProps) {
  const { bg, icon, Icon, label } = variants[variant]
  const role = announce ? (variant === 'warning' || variant === 'danger' ? 'alert' : 'status') : undefined

  return (
    <div role={role} className={cn('flex items-start gap-3 rounded-[var(--fds-radius-lg)] px-4 py-3.5', bg, className)}>
      <Icon size={20} className={cn('shrink-0 mt-px', icon)} />
      <div className="flex-1 min-w-0 text-sm leading-5">
        {/* 아이콘·색만으로 전하는 종류를 보조기술에도 알린다 (WCAG 1.4.1). */}
        <span className="sr-only">{label}: </span>
        {title && <p className="font-semibold text-[var(--fds-color-text-primary)]">{title}</p>}
        {children && (
          <div className={cn('text-[var(--fds-color-text-secondary)]', title && 'mt-0.5')}>{children}</div>
        )}
        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className="mt-2 font-semibold text-[var(--fds-color-text-primary)] underline underline-offset-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fds-color-primary)]"
          >
            {action.label}
          </button>
        )}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="shrink-0 -m-1.5 p-1.5 rounded-[var(--fds-radius-md)] text-[var(--fds-color-text-secondary)] hover:text-[var(--fds-color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fds-color-primary)]"
        >
          <CloseIcon size={18} />
        </button>
      )}
    </div>
  )
}
