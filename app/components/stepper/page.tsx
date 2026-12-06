'use client'

import { useState } from 'react'
import { TableOfContents } from '@/components/layout/TableOfContents'
import { PropsTable } from '@/components/docs/PropsTable'
import { ComponentPreview } from '@/components/docs/ComponentPreview'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { Button } from '@/components/fds/Button'
import { Stepper } from '@/components/fds/Stepper'

const steps = [{ label: '본인인증' }, { label: '정보 입력' }, { label: '약관 동의' }, { label: '개설 완료' }]

function AccountOpening() {
  const [current, setCurrent] = useState(1)
  return (
    <div className="w-full max-w-md space-y-6">
      <Stepper steps={steps} current={current} />
      <div className="flex gap-2 justify-center">
        <Button variant="secondary" size="sm" disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}>
          이전
        </Button>
        <Button size="sm" disabled={current === steps.length} onClick={() => setCurrent((c) => c + 1)}>
          다음
        </Button>
      </div>
    </div>
  )
}

export default function StepperPage() {
  return (
    <div className="flex gap-8">
      <article className="flex-1 min-w-0 max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-2 text-sm text-[var(--fds-color-text-tertiary)] font-medium">컴포넌트</div>
        <h1 className="text-4xl font-bold text-[var(--fds-color-text-primary)] mb-3">Stepper</h1>
        <p className="text-lg text-[var(--fds-color-text-secondary)] mb-10 leading-relaxed">
          계좌 개설, 대출 신청처럼 여러 단계로 된 흐름에서 단계 이름과 진행 상태를 보여줍니다. 단계 이름 없이 진행률만
          보여줄 때는 Progress의 <code>StepProgress</code>를 쓰세요.
        </p>

        <section id="horizontal">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">가로</h2>
          <ComponentPreview>
            <AccountOpening />
          </ComponentPreview>
        </section>

        <section id="vertical" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">세로 (설명 포함)</h2>
          <ComponentPreview>
            <Stepper
              orientation="vertical"
              aria-label="대출 심사 진행"
              current={2}
              className="w-full max-w-xs"
              steps={[
                { label: '신청 접수', description: '12월 4일 10:21' },
                { label: '서류 확인', description: '12월 5일 14:02' },
                { label: '심사 중', description: '보통 1~2영업일 걸려요' },
                { label: '대출 실행' },
              ]}
            />
          </ComponentPreview>
        </section>

        <section id="accessibility" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">접근성</h2>
          <ul className="list-disc pl-5 space-y-2 text-[var(--fds-color-text-secondary)]">
            <li>순서 있는 목록(<code>ol</code>)으로 단계 수와 순서를 알립니다.</li>
            <li>원 안의 번호·체크는 숨기고 &quot;2단계, 진행 중: 정보 입력&quot;처럼 상태를 글자로 읽어줍니다. 색만으로 상태를 전하지 않습니다.</li>
            <li>지금 단계에 <code>aria-current=&quot;step&quot;</code>을 붙입니다.</li>
          </ul>
        </section>

        <section id="props" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Props</h2>
          <PropsTable
            name="Stepper"
            props={[
              { name: 'steps', type: '{ label: string; description?: ReactNode }[]', required: true, description: '단계 목록' },
              { name: 'current', type: 'number', required: true, description: '지금 단계 (0부터). steps.length면 모두 완료' },
              { name: 'orientation', type: "'horizontal' | 'vertical'", defaultValue: "'horizontal'", description: '방향' },
              { name: 'aria-label', type: 'string', defaultValue: "'진행 단계'", description: '목록 이름' },
            ]}
          />
        </section>

        <section id="code" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">코드 예시</h2>
          <CodeBlock
            code={`import { Stepper } from 'finance-design-system'

<Stepper
  steps={[{ label: '본인인증' }, { label: '정보 입력' }, { label: '약관 동의' }]}
  current={1}
/>`}
            language="tsx"
          />
        </section>
      </article>
      <TableOfContents />
    </div>
  )
}
