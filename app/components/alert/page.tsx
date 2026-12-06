'use client'

import { useState } from 'react'
import { TableOfContents } from '@/components/layout/TableOfContents'
import { PropsTable } from '@/components/docs/PropsTable'
import { ComponentPreview } from '@/components/docs/ComponentPreview'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { Alert } from '@/components/fds/Alert'
import { Button } from '@/components/fds/Button'

function DismissibleAlert() {
  const [open, setOpen] = useState(true)
  return open ? (
    <Alert title="12월 8일 02:00~04:00 시스템 점검" onClose={() => setOpen(false)}>
      점검 중에는 이체와 결제를 할 수 없어요.
    </Alert>
  ) : (
    <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
      다시 보기
    </Button>
  )
}

export default function AlertPage() {
  return (
    <div className="flex gap-8">
      <article className="flex-1 min-w-0 max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-2 text-sm text-[var(--fds-color-text-tertiary)] font-medium">컴포넌트</div>
        <h1 className="text-4xl font-bold text-[var(--fds-color-text-primary)] mb-3">Alert</h1>
        <p className="text-lg text-[var(--fds-color-text-secondary)] mb-10 leading-relaxed">
          화면에 머무르는 안내 배너입니다. 점검 공지, 한도 초과 경고, 본인인증 요청처럼 사용자가 읽고 행동할 때까지
          남아 있어야 하는 메시지에 씁니다. 잠깐 보여주고 사라지는 결과 알림은 Toast를 쓰세요.
        </p>

        <section id="variants">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">종류</h2>
          <ComponentPreview className="block space-y-3">
            <Alert variant="info" title="새 기능이 추가됐어요">이제 예약 송금을 할 수 있어요.</Alert>
            <Alert variant="success" title="본인인증을 마쳤어요" />
            <Alert variant="warning" title="이체 한도를 넘었어요">오늘 남은 한도는 500,000원이에요.</Alert>
            <Alert variant="danger" title="계좌 연결이 끊겼어요" action={{ label: '다시 연결하기', onClick: () => {} }}>
              은행 점검으로 잔액을 불러오지 못했어요.
            </Alert>
          </ComponentPreview>
        </section>

        <section id="dismiss" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">닫기</h2>
          <p className="text-[var(--fds-color-text-secondary)] mb-4">
            <code>onClose</code>를 주면 닫기 버튼이 생깁니다. 닫은 상태를 기억하는 것은 사용하는 쪽에서 처리합니다.
          </p>
          <ComponentPreview className="block">
            <DismissibleAlert />
          </ComponentPreview>
        </section>

        <section id="accessibility" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">접근성</h2>
          <ul className="list-disc pl-5 space-y-2 text-[var(--fds-color-text-secondary)]">
            <li>아이콘과 배경색으로 보여주는 종류(안내·완료·주의·오류)를 보조기술에는 &quot;주의:&quot;처럼 글자로 알립니다.</li>
            <li>
              기본값은 라이브 리전이 아닙니다. 페이지와 함께 처음부터 보이는 안내를 화면을 열 때마다 읽어주면 방해가 되기
              때문입니다. 사용자 동작 뒤에 새로 나타나는 알림이면 <code>announce</code>를 켜세요 (warning·danger는{' '}
              <code>role=&quot;alert&quot;</code>, 나머지는 <code>role=&quot;status&quot;</code>).
            </li>
            <li>본문 글자는 각 배경 위에서 4.5:1 이상 대비를 테스트로 확인합니다.</li>
          </ul>
        </section>

        <section id="props" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Props</h2>
          <PropsTable
            name="Alert"
            props={[
              { name: 'variant', type: "'info' | 'success' | 'warning' | 'danger'", defaultValue: "'info'", description: '종류' },
              { name: 'title', type: 'ReactNode', description: '제목' },
              { name: 'children', type: 'ReactNode', description: '본문' },
              { name: 'action', type: '{ label: string; onClick: () => void }', description: '본문 아래 텍스트 버튼' },
              { name: 'onClose', type: '() => void', description: '지정하면 닫기 버튼 표시' },
              { name: 'closeLabel', type: 'string', defaultValue: "'알림 닫기'", description: '닫기 버튼의 보조기술 이름' },
              { name: 'announce', type: 'boolean', defaultValue: 'false', description: '새로 나타난 알림을 보조기술에 즉시 알림' },
            ]}
          />
        </section>

        <section id="code" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">코드 예시</h2>
          <CodeBlock
            code={`import { Alert } from 'finance-design-system'

<Alert variant="warning" title="이체 한도를 넘었어요">
  오늘 남은 한도는 500,000원이에요.
</Alert>

// 사용자 동작 뒤에 새로 나타나는 오류
{error && (
  <Alert variant="danger" announce action={{ label: '다시 시도', onClick: retry }}>
    {error.message}
  </Alert>
)}`}
            language="tsx"
          />
        </section>
      </article>
      <TableOfContents />
    </div>
  )
}
