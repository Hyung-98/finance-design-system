'use client'

import { TableOfContents } from '@/components/layout/TableOfContents'
import { changeTypeLabels, changelog, type ChangeType } from '@/lib/changelog'

const typeStyles: Record<ChangeType, string> = {
  breaking: 'bg-[var(--fds-color-danger-subtle)] text-[var(--fds-color-text-danger)]',
  new: 'bg-[var(--fds-color-primary-subtle)] text-[var(--fds-color-text-primary-blue)]',
  update: 'bg-[var(--fds-color-success-subtle)] text-[var(--fds-color-text-success)]',
  fix: 'bg-[var(--fds-color-warning-subtle)] text-[var(--fds-color-text-warning)]',
  deprecate: 'bg-[var(--fds-color-bg-elevated)] text-[var(--fds-color-text-secondary)]',
}

export default function ChangelogPage() {
  return (
    <div className="flex gap-8">
      <article className="flex-1 min-w-0 max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-2 text-sm text-[var(--fds-color-text-tertiary)] font-medium">문서</div>
        <h1 className="text-4xl font-bold text-[var(--fds-color-text-primary)] mb-3">Changelog</h1>
        <p className="text-lg text-[var(--fds-color-text-secondary)] mb-10 leading-relaxed">
          FDS 디자인 시스템의 버전별 변경 내역입니다. npm 패키지는 0.1.0부터 배포되며,
          0.0.x는 패키지 배포 전 문서 사이트를 만들던 단계의 기록입니다.
        </p>

        <div className="space-y-10">
          {changelog.map((entry) => (
            <section key={entry.version} id={`v${entry.version.replace(/\./g, '-')}`}>
              <div className="flex items-baseline gap-3 mb-5">
                <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)]">
                  v{entry.version}
                </h2>
                <span className="text-sm text-[var(--fds-color-text-tertiary)]">
                  {entry.date ?? '배포 예정'}
                  {entry.prerelease && ' · 패키지 배포 전'}
                </span>
              </div>
              {entry.summary && (
                <p className="text-sm text-[var(--fds-color-text-secondary)] mb-4">{entry.summary}</p>
              )}
              <div className="space-y-2.5 border-l-2 border-[var(--fds-color-border)] pl-5">
                {entry.changes.map((change, i) => {
                  return (
                    <div key={i} className="flex items-start gap-3">
                      <span className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded mt-0.5 ${typeStyles[change.type]}`}>
                        {changeTypeLabels[change.type]}
                      </span>
                      <p className="text-sm text-[var(--fds-color-text-secondary)] leading-relaxed">
                        {change.content}
                      </p>
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      </article>
      <TableOfContents />
    </div>
  )
}
