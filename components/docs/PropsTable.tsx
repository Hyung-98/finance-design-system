interface Prop {
  name: string
  type: string
  defaultValue?: string
  required?: boolean
  description: string
}

interface PropsTableProps {
  props: Prop[]
  /** 한 페이지에 표가 여러 개일 때 구분용 이름 (예: 컴포넌트 이름) */
  name?: string
}

export function PropsTable({ props, name }: PropsTableProps) {
  return (
    // 좁은 화면에서 가로 스크롤되므로 키보드로도 스크롤할 수 있게 포커스 가능한 영역으로 둔다
    <div
      tabIndex={0}
      role="region"
      aria-label={name ? `${name} Props 표` : 'Props 표'}
      className="overflow-x-auto rounded-xl border border-[var(--fds-color-border)] my-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fds-color-primary)]"
    >
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-[var(--fds-color-bg-elevated)] border-b border-[var(--fds-color-border)]">
            <th className="text-left px-4 py-3 font-semibold text-[var(--fds-color-text-primary)]">Prop</th>
            <th className="text-left px-4 py-3 font-semibold text-[var(--fds-color-text-primary)]">Type</th>
            <th className="text-left px-4 py-3 font-semibold text-[var(--fds-color-text-primary)]">Default</th>
            <th className="text-left px-4 py-3 font-semibold text-[var(--fds-color-text-primary)]">설명</th>
          </tr>
        </thead>
        <tbody>
          {props.map((prop, i) => (
            <tr
              key={prop.name}
              className={i < props.length - 1 ? 'border-b border-[var(--fds-color-border)]' : ''}
            >
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <code className="text-[var(--fds-color-text-primary-blue)] font-mono text-[13px] font-medium">
                    {prop.name}
                  </code>
                  {prop.required && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--fds-color-danger-subtle)] text-[var(--fds-color-text-danger)] font-medium">
                      필수
                    </span>
                  )}
                </div>
              </td>
              <td className="px-4 py-3">
                <code className="text-xs font-mono text-[var(--fds-color-text-secondary)] bg-[var(--fds-color-bg-elevated)] px-1.5 py-0.5 rounded">
                  {prop.type}
                </code>
              </td>
              <td className="px-4 py-3 text-[var(--fds-color-text-tertiary)]">
                {prop.defaultValue ? (
                  <code className="text-xs font-mono">{prop.defaultValue}</code>
                ) : (
                  '—'
                )}
              </td>
              <td className="px-4 py-3 text-[var(--fds-color-text-secondary)]">{prop.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
