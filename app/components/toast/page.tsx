'use client'

import { TableOfContents } from '@/components/layout/TableOfContents'
import { PropsTable } from '@/components/docs/PropsTable'
import { ComponentPreview } from '@/components/docs/ComponentPreview'
import { Playground, type PlaygroundConfig } from '@/components/docs/Playground'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { Toast } from '@/components/fds/Toast'
import { toast } from '@/components/fds/Toaster'
import { Button } from '@/components/fds/Button'

const playgroundConfig: PlaygroundConfig = {
  message: { type: 'string', default: '송금이 완료되었습니다.' },
  description: { type: 'string', default: '' },
  variant: { type: 'select', options: ['default', 'success', 'danger', 'warning'], default: 'success' },
}

export default function ToastPage() {
  return (
    <div className="flex gap-8">
      <article className="flex-1 min-w-0 max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-2 text-sm text-[var(--fds-color-text-tertiary)] font-medium">컴포넌트</div>
        <h1 className="text-4xl font-bold text-[var(--fds-color-text-primary)] mb-3">Toast</h1>
        <p className="text-lg text-[var(--fds-color-text-secondary)] mb-10 leading-relaxed">
          사용자 액션의 결과나 시스템 알림을 일시적으로 표시하는 컴포넌트입니다.
          화면 하단에서 짧게 나타났다 사라집니다.
        </p>

        <section id="playground">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">인터랙티브 데모</h2>
          <Playground
            config={playgroundConfig}
            render={(props) => (
              <Toast
                message={String(props.message)}
                description={props.description ? String(props.description) : undefined}
                variant={props.variant as 'default'}
              />
            )}
            codeTemplate={(props) =>
              `<Toast\n  message="${props.message}"\n  variant="${props.variant}"\n/>`
            }
          />
        </section>

        <section id="variants" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Variants</h2>
          <ComponentPreview>
            <div className="flex flex-col gap-3 w-full max-w-sm">
              <Toast variant="default" message="기본 알림 메시지입니다." />
              <Toast variant="success" message="송금이 완료되었습니다." />
              <Toast variant="danger" message="오류가 발생했습니다." description="잠시 후 다시 시도해주세요." />
              <Toast variant="warning" message="인터넷 연결이 불안정합니다." />
            </div>
          </ComponentPreview>
        </section>

        <section id="with-action" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Action 버튼</h2>
          <ComponentPreview>
            <Toast
              variant="default"
              message="메시지가 삭제되었습니다."
              action={{ label: '실행취소', onClick: () => alert('실행 취소') }}
            />
          </ComponentPreview>
        </section>

        <section id="toaster" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Toaster로 띄우기</h2>
          <p className="text-[var(--fds-color-text-secondary)] mb-4 leading-relaxed">
            앱 루트에 <code>{'<Toaster />'}</code>를 한 번 렌더하고, 어디서든 <code>toast()</code>를 호출합니다.
            기본 3초 뒤 사라지며, 마우스를 올리거나 포커스가 있는 동안에는 시간이 멈춥니다.
          </p>
          <ComponentPreview label="버튼을 눌러 토스트 띄우기">
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={() => toast('기본 알림 메시지입니다.')}>기본</Button>
              <Button size="sm" variant="secondary" onClick={() => toast.success('송금이 완료되었습니다.')}>성공</Button>
              <Button size="sm" variant="secondary" onClick={() => toast.error('오류가 발생했습니다.', { description: '잠시 후 다시 시도해주세요.' })}>오류</Button>
              <Button size="sm" variant="secondary" onClick={() => toast.warning('인터넷 연결이 불안정합니다.')}>경고</Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => toast('메시지가 삭제되었습니다.', { action: { label: '실행취소', onClick: () => toast.success('복구되었습니다.') } })}
              >
                실행취소 액션
              </Button>
            </div>
          </ComponentPreview>
        </section>

        <section id="props" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Props</h2>
          <PropsTable
            props={[
              { name: 'message', type: 'string', required: true, description: '주요 알림 메시지' },
              { name: 'description', type: 'string', description: '부가 설명 텍스트' },
              { name: 'variant', type: "'default' | 'success' | 'danger' | 'warning'", defaultValue: "'default'", description: '토스트 스타일 변형' },
              { name: 'action', type: '{ label: string; onClick: () => void }', description: '토스트 내 액션 버튼' },
              { name: 'onClose', type: '() => void', description: '닫기 버튼 표시 및 핸들러' },
              { name: 'live', type: 'boolean', defaultValue: 'true', description: '자체 라이브 리전 사용 여부 (Toaster 내부에서는 false)' },
            ]}
          />
        </section>

        <section id="code" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">코드 예시</h2>
          <CodeBlock
            code={`import { Toast } from '@/components/fds'

// 성공
<Toast variant="success" message="송금이 완료되었습니다." />

// 오류 + 설명
<Toast
  variant="danger"
  message="오류가 발생했습니다."
  description="잠시 후 다시 시도해주세요."
/>

// 실행 취소 액션
<Toast
  message="메시지가 삭제되었습니다."
  action={{ label: '실행취소', onClick: handleUndo }}
/>

// 토스트 매니저: 앱 루트에 한 번 렌더
// app/layout.tsx
import { Toaster } from '@/components/fds'
<Toaster />

// 어디서든 호출 (컴포넌트 밖에서도 가능)
import { toast } from '@/components/fds'

toast.success('변경사항이 저장되었습니다.')
toast.error('저장에 실패했습니다.', { description: '잠시 후 다시 시도해주세요.' })
toast('메시지가 삭제되었습니다.', {
  action: { label: '실행취소', onClick: handleUndo },
  duration: 5000, // 0이면 직접 닫을 때까지 유지
})
`}
            language="tsx"
          />
        </section>
      </article>
      <TableOfContents />
    </div>
  )
}
