'use client'

import { useState } from 'react'
import { TableOfContents } from '@/components/layout/TableOfContents'
import { PropsTable } from '@/components/docs/PropsTable'
import { ComponentPreview } from '@/components/docs/ComponentPreview'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { Amount } from '@/components/fds/Amount'
import { Button } from '@/components/fds/Button'
import { List, ListRow } from '@/components/fds/ListRow'
import { Result } from '@/components/fds/Result'

function TransferFlow() {
  const [done, setDone] = useState(false)
  if (!done) {
    return (
      <div className="w-full max-w-sm text-center space-y-4">
        <p className="text-[var(--fds-color-text-primary)]">김토스님에게 30,000원을 보낼까요?</p>
        <Button fullWidth onClick={() => setDone(true)}>
          보내기
        </Button>
      </div>
    )
  }
  return (
    <Result
      autoFocus
      className="max-w-sm"
      title="30,000원을 보냈어요"
      description="김토스님 토스뱅크 계좌로 보냈어요."
      actions={
        <>
          <Button fullWidth onClick={() => setDone(false)}>
            확인
          </Button>
          <Button fullWidth variant="secondary">
            이체 확인증 보기
          </Button>
        </>
      }
    >
      <List aria-label="이체 정보" className="rounded-[var(--fds-radius-lg)] bg-[var(--fds-color-bg-elevated)]">
        <ListRow title="받는 분" trailing="김토스" />
        <ListRow title="보낸 금액" trailing={<Amount value={30000} />} />
        <ListRow title="수수료" trailing="면제" />
      </List>
    </Result>
  )
}

export default function ResultPage() {
  return (
    <div className="flex gap-8">
      <article className="flex-1 min-w-0 max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-2 text-sm text-[var(--fds-color-text-tertiary)] font-medium">컴포넌트</div>
        <h1 className="text-4xl font-bold text-[var(--fds-color-text-primary)] mb-3">Result</h1>
        <p className="text-lg text-[var(--fds-color-text-secondary)] mb-10 leading-relaxed">
          송금 완료, 결제 실패, 심사 중처럼 흐름의 결과를 보여주는 화면입니다.
        </p>

        <section id="flow">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">송금 완료</h2>
          <p className="text-[var(--fds-color-text-secondary)] mb-4">
            &quot;보내기&quot;를 누르면 같은 자리에서 결과 화면으로 바뀝니다. <code>autoFocus</code>로 제목에 포커스를 옮겨
            스크린리더가 결과를 바로 읽습니다.
          </p>
          <ComponentPreview>
            <TransferFlow />
          </ComponentPreview>
        </section>

        <section id="variants" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">종류</h2>
          <ComponentPreview className="flex-col sm:flex-row gap-2">
            <Result variant="error" title="보내지 못했어요" description="받는 분 계좌를 다시 확인해 주세요." />
            <Result variant="pending" title="심사 중이에요" description="보통 1~2영업일 걸려요." />
          </ComponentPreview>
        </section>

        <section id="accessibility" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">접근성</h2>
          <ul className="list-disc pl-5 space-y-2 text-[var(--fds-color-text-secondary)]">
            <li>아이콘은 장식이라 읽지 않습니다. 성공·실패는 제목 문장으로 분명히 쓰세요 (&quot;보냈어요&quot;, &quot;보내지 못했어요&quot;).</li>
            <li>
              페이지 이동 없이 화면이 바뀌면 포커스가 사라진 버튼에 남아 결과를 알 수 없으므로 <code>autoFocus</code>를 켜세요.
              새 페이지로 이동하는 경우에는 끄고 페이지 제목으로 안내합니다.
            </li>
            <li>제목은 <code>h2</code>입니다. 화면의 주요 제목이 되도록 결과 화면에 다른 큰 제목을 두지 마세요.</li>
          </ul>
        </section>

        <section id="props" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Props</h2>
          <PropsTable
            name="Result"
            props={[
              { name: 'variant', type: "'success' | 'error' | 'pending'", defaultValue: "'success'", description: '종류' },
              { name: 'title', type: 'ReactNode', required: true, description: '결과 문장' },
              { name: 'description', type: 'ReactNode', description: '보조 설명' },
              { name: 'children', type: 'ReactNode', description: '상세 (예: 이체 정보 목록)' },
              { name: 'actions', type: 'ReactNode', description: '아래 버튼들' },
              { name: 'autoFocus', type: 'boolean', defaultValue: 'false', description: '마운트 시 제목으로 포커스 이동' },
            ]}
          />
        </section>

        <section id="code" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">코드 예시</h2>
          <CodeBlock
            code={`import { Button, Result } from 'finance-design-system'

{status === 'done' && (
  <Result
    autoFocus
    title="30,000원을 보냈어요"
    description="김토스님 토스뱅크 계좌로 보냈어요."
    actions={<Button fullWidth onClick={close}>확인</Button>}
  />
)}`}
            language="tsx"
          />
        </section>
      </article>
      <TableOfContents />
    </div>
  )
}
