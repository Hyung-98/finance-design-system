import { cn } from '@/lib/cn'
import type { ReactNode } from 'react'

export interface EmptyStateProps {
  /** 아이콘·일러스트. 장식으로 처리되어 읽히지 않는다. */
  icon?: ReactNode
  title: string
  description?: ReactNode
  /** 다음 행동 (예: <Button size="sm">알림 설정하기</Button>) */
  action?: ReactNode
  /** 제목 태그. 페이지의 제목 구조에 맞춘다. 기본값 h3 */
  titleAs?: 'h2' | 'h3' | 'h4'
  className?: string
}

/** 거래 내역·검색 결과·알림처럼 보여줄 데이터가 없을 때의 화면. */
export function EmptyState({ icon, title, description, action, titleAs: Title = 'h3', className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center text-center px-6 py-12', className)}>
      {icon && (
        <div
          aria-hidden="true"
          className="w-16 h-16 mb-5 rounded-[var(--fds-radius-2xl)] bg-[var(--fds-color-bg-elevated)] flex items-center justify-center text-[var(--fds-color-text-tertiary)]"
        >
          {icon}
        </div>
      )}
      <Title className="text-base font-bold text-[var(--fds-color-text-primary)]">{title}</Title>
      {description && (
        <p className="mt-2 max-w-xs text-sm leading-relaxed break-keep text-[var(--fds-color-text-secondary)]">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
