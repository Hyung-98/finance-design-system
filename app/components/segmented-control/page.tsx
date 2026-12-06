'use client'

import { useState } from 'react'
import { TableOfContents } from '@/components/layout/TableOfContents'
import { PropsTable } from '@/components/docs/PropsTable'
import { ComponentPreview } from '@/components/docs/ComponentPreview'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { SegmentedControl } from '@/components/fds/SegmentedControl'

const periods = [
  { value: '1w', label: '1주' },
  { value: '1m', label: '1개월' },
  { value: '3m', label: '3개월' },
  { value: '6m', label: '6개월' },
]

function PeriodFilter() {
  const [period, setPeriod] = useState('1m')
  return (
    <div className="w-full max-w-sm space-y-3">
      <SegmentedControl aria-label="조회 기간" options={periods} value={period} onChange={setPeriod} fullWidth />
      <p className="text-sm text-center text-[var(--fds-color-text-secondary)]">
        최근 {periods.find((p) => p.value === period)?.label} 거래 내역
      </p>
    </div>
  )
}

export default function SegmentedControlPage() {
  return (
    <div className="flex gap-8">
      <article className="flex-1 min-w-0 max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-2 text-sm text-[var(--fds-color-text-tertiary)] font-medium">컴포넌트</div>
        <h1 className="text-4xl font-bold text-[var(--fds-color-text-primary)] mb-3">SegmentedControl</h1>
        <p className="text-lg text-[var(--fds-color-text-secondary)] mb-10 leading-relaxed">
          기간 필터나 입금/출금 전환처럼 몇 개의 선택지 중 하나를 고르는 컨트롤입니다.
        </p>

        <section id="period">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">기간 필터</h2>
          <ComponentPreview>
            <PeriodFilter />
          </ComponentPreview>
        </section>

        <section id="sizes" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">크기와 비활성</h2>
          <ComponentPreview className="flex-col gap-4">
            <SegmentedControl
              aria-label="거래 종류"
              size="sm"
              options={[
                { value: 'all', label: '전체' },
                { value: 'in', label: '입금' },
                { value: 'out', label: '출금' },
              ]}
            />
            <SegmentedControl
              aria-label="이체 방식"
              options={[
                { value: 'now', label: '즉시 이체' },
                { value: 'reserve', label: '예약 이체' },
                { value: 'auto', label: '자동 이체', disabled: true },
              ]}
            />
          </ComponentPreview>
        </section>

        <section id="vs-tabs" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Tabs와의 차이</h2>
          <ul className="list-disc pl-5 space-y-2 text-[var(--fds-color-text-secondary)]">
            <li><strong>Tabs</strong>: 서로 다른 내용 패널을 바꿔 보여줍니다 (계좌 정보 / 거래 내역 / 설정).</li>
            <li><strong>SegmentedControl</strong>: 같은 내용의 조건(값)을 고릅니다 (1주 / 1개월 / 3개월). 폼 값으로도 제출됩니다.</li>
          </ul>
        </section>

        <section id="accessibility" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">접근성</h2>
          <ul className="list-disc pl-5 space-y-2 text-[var(--fds-color-text-secondary)]">
            <li>실제 라디오 버튼으로 만들어 &quot;조회 기간, 라디오 그룹, 1개월, 선택됨, 4개 중 2번째&quot;처럼 읽힙니다.</li>
            <li>Tab으로 그룹에 들어가고 화살표 키로 선택을 옮깁니다 (브라우저 기본 동작).</li>
            <li><code>aria-label</code> 또는 <code>aria-labelledby</code>로 그룹 이름을 꼭 붙이세요.</li>
          </ul>
        </section>

        <section id="props" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Props</h2>
          <PropsTable
            name="SegmentedControl"
            props={[
              { name: 'options', type: '{ value: string; label: string; disabled?: boolean }[]', required: true, description: '선택지' },
              { name: 'value', type: 'string', description: '선택값 (controlled)' },
              { name: 'defaultValue', type: 'string', defaultValue: '첫 항목', description: '초기값 (uncontrolled)' },
              { name: 'onChange', type: '(value: string) => void', description: '선택이 바뀔 때' },
              { name: 'aria-label', type: 'string', description: '그룹 이름' },
              { name: 'name', type: 'string', defaultValue: '자동 생성', description: '폼 제출 이름' },
              { name: 'size', type: "'sm' | 'md'", defaultValue: "'md'", description: '크기' },
              { name: 'fullWidth', type: 'boolean', defaultValue: 'false', description: '가로 폭 채우기' },
              { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '전체 비활성화' },
            ]}
          />
        </section>

        <section id="code" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">코드 예시</h2>
          <CodeBlock
            code={`import { SegmentedControl } from 'finance-design-system'

const [period, setPeriod] = useState('1m')

<SegmentedControl
  aria-label="조회 기간"
  options={[
    { value: '1w', label: '1주' },
    { value: '1m', label: '1개월' },
    { value: '3m', label: '3개월' },
  ]}
  value={period}
  onChange={setPeriod}
  fullWidth
/>`}
            language="tsx"
          />
        </section>
      </article>
      <TableOfContents />
    </div>
  )
}
