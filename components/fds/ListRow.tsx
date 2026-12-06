import { cn } from '@/lib/cn'
import type { ReactNode } from 'react'

export interface ListProps {
  children: ReactNode
  /** 목록 이름 (예: "최근 거래 내역"). 화면에 제목이 있으면 aria-labelledby로 연결한다. */
  'aria-label'?: string
  'aria-labelledby'?: string
  /** 행 사이 구분선 */
  divided?: boolean
  className?: string
}

/** ListRow를 담는 목록. ul로 렌더링해 보조기술이 항목 수를 알려준다. */
export function List({ children, divided = false, className, ...aria }: ListProps) {
  return (
    <ul
      // Safari는 list-style이 없는 ul을 목록으로 알리지 않으므로 역할을 명시한다.
      role="list"
      className={cn(divided && 'divide-y divide-[var(--fds-color-border)]', className)}
      {...aria}
    >
      {children}
    </ul>
  )
}

export interface ListRowProps {
  title: ReactNode
  description?: ReactNode
  /** 왼쪽 아이콘·아바타. 장식이면 aria-hidden을 직접 지정한다. */
  leading?: ReactNode
  /** 오른쪽 주요 값 (예: <Amount />) */
  trailing?: ReactNode
  /** 오른쪽 보조 값 (예: 거래 후 잔액) */
  trailingDescription?: ReactNode
  /** 지정하면 링크로 렌더링한다. */
  href?: string
  /** 지정하면 버튼으로 렌더링한다. */
  onClick?: () => void
  /** 오른쪽 화살표. 기본값은 링크·버튼일 때 true */
  chevron?: boolean
  disabled?: boolean
  className?: string
}

/** 거래 내역, 계좌 목록, 설정 메뉴처럼 "왼쪽 정보 + 오른쪽 값" 형태의 행. List 안에서 쓴다. */
export function ListRow({
  title,
  description,
  leading,
  trailing,
  trailingDescription,
  href,
  onClick,
  chevron,
  disabled = false,
  className,
}: ListRowProps) {
  const interactive = !!(href || onClick)
  const showChevron = chevron ?? interactive

  const content = (
    <>
      {leading && <span className="shrink-0 flex items-center">{leading}</span>}
      <span className="flex-1 min-w-0">
        <span className="block truncate text-[15px] font-medium text-[var(--fds-color-text-primary)]">{title}</span>
        {description && (
          <span className="block truncate text-sm text-[var(--fds-color-text-secondary)] mt-0.5">{description}</span>
        )}
      </span>
      {(trailing || trailingDescription) && (
        <span className="shrink-0 flex flex-col items-end text-right">
          {trailing && <span className="text-[15px] font-semibold text-[var(--fds-color-text-primary)]">{trailing}</span>}
          {trailingDescription && (
            <span className="text-sm text-[var(--fds-color-text-secondary)] mt-0.5">{trailingDescription}</span>
          )}
        </span>
      )}
      {showChevron && (
        <svg aria-hidden="true" className="w-4 h-4 shrink-0 text-[var(--fds-color-text-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      )}
    </>
  )

  const rowStyles = cn(
    'flex w-full items-center gap-3 px-4 py-3.5 text-left',
    interactive && [
      'transition-colors hover:bg-[var(--fds-color-bg-elevated)]',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--fds-color-primary)]',
    ],
    disabled && 'opacity-40 cursor-not-allowed pointer-events-none',
    className
  )

  return (
    <li>
      {href ? (
        // 비활성 링크는 href를 지워 이동과 포커스를 막고 aria-disabled로 상태를 알린다.
        <a href={disabled ? undefined : href} aria-disabled={disabled || undefined} className={rowStyles}>
          {content}
        </a>
      ) : onClick ? (
        <button type="button" onClick={onClick} disabled={disabled} className={rowStyles}>
          {content}
        </button>
      ) : (
        <div className={rowStyles}>{content}</div>
      )}
    </li>
  )
}
