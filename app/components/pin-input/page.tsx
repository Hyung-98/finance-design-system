'use client'

import { useState } from 'react'
import { TableOfContents } from '@/components/layout/TableOfContents'
import { PropsTable } from '@/components/docs/PropsTable'
import { ComponentPreview } from '@/components/docs/ComponentPreview'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { PinInput } from '@/components/fds/PinInput'

// 데모용 비밀번호. 실제 서비스에서는 서버가 검증한다.
const DEMO_PIN = '123456'

function PinDemo() {
  const [value, setValue] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [done, setDone] = useState(false)

  const handleComplete = (pin: string) => {
    if (pin === DEMO_PIN) {
      setDone(true)
      return
    }
    setAttempts((n) => n + 1)
    setValue('')
  }

  return (
    <div className="w-full max-w-sm py-4">
      <PinInput
        label={done ? '인증을 마쳤어요' : '간편 비밀번호를 입력해 주세요'}
        description="데모 비밀번호는 123456이에요"
        value={value}
        onChange={(v) => {
          setValue(v)
          setDone(false)
        }}
        onComplete={handleComplete}
        errorText={attempts > 0 && !done ? `비밀번호가 맞지 않아요 (${attempts}/5)` : undefined}
        disabled={done || attempts >= 5}
        shuffle
      />
    </div>
  )
}

export default function PinInputPage() {
  return (
    <div className="flex gap-8">
      <article className="flex-1 min-w-0 max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-2 text-sm text-[var(--fds-color-text-tertiary)] font-medium">컴포넌트</div>
        <h1 className="text-4xl font-bold text-[var(--fds-color-text-primary)] mb-3">PinInput</h1>
        <p className="text-lg text-[var(--fds-color-text-secondary)] mb-10 leading-relaxed">
          간편 비밀번호처럼 정해진 자릿수의 숫자를 화면 키패드로 입력받습니다. 입력한 숫자는 보이지 않고 채워진 점으로만
          표시됩니다.
        </p>

        <section id="demo">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">간편 비밀번호</h2>
          <p className="text-[var(--fds-color-text-secondary)] mb-4">
            마지막 자리를 입력하면 <code>onComplete</code>가 불립니다. 틀리면 <code>value</code>를 비우고{' '}
            <code>errorText</code>로 남은 시도 횟수를 알려주세요.
          </p>
          <ComponentPreview>
            <PinDemo />
          </ComponentPreview>
        </section>

        <section id="accessibility" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">접근성</h2>
          <ul className="list-disc pl-5 space-y-2 text-[var(--fds-color-text-secondary)]">
            <li>
              점은 보조기술에서 숨기고 &quot;6자리 중 2자리 입력됨&quot;처럼 진행 상황만 알립니다. 입력한 숫자는 어디에도
              읽히지 않습니다.
            </li>
            <li>
              오류 문구는 <code>role=&quot;alert&quot;</code>로 바로 알리고 그룹 설명에도 연결됩니다. 오류일 때 점은 빨간색이
              되지만, 색만으로 알리지 않도록 문구를 꼭 함께 주세요.
            </li>
            <li>키패드에 포커스가 있으면 하드웨어 키보드의 숫자와 Backspace도 받습니다.</li>
            <li>
              시간 제한을 두면 WCAG 2.2.1에 따라 연장 방법을 제공해야 합니다. 이 컴포넌트는 시간 제한을 두지 않습니다.
            </li>
          </ul>
        </section>

        <section id="props" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Props</h2>
          <PropsTable
            name="PinInput"
            props={[
              { name: 'value', type: 'string', required: true, description: '지금까지 입력한 숫자' },
              { name: 'onChange', type: '(value: string) => void', required: true, description: '입력이 바뀔 때' },
              { name: 'label', type: 'string', required: true, description: '화면 제목이자 그룹 이름' },
              { name: 'onComplete', type: '(value: string) => void', description: '마지막 자리까지 입력했을 때' },
              { name: 'length', type: 'number', defaultValue: '6', description: '자릿수' },
              { name: 'description', type: 'string', description: '제목 아래 안내' },
              { name: 'errorText', type: 'string', description: '오류 문구' },
              { name: 'shuffle', type: 'boolean', defaultValue: 'false', description: '키패드 숫자 배치 섞기' },
              { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '입력 막기 (시도 횟수 초과 등)' },
            ]}
          />
        </section>

        <section id="code" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">코드 예시</h2>
          <CodeBlock
            code={`import { PinInput } from 'finance-design-system'

const [pin, setPin] = useState('')
const [error, setError] = useState<string>()

<PinInput
  label="간편 비밀번호를 입력해 주세요"
  value={pin}
  onChange={setPin}
  onComplete={async (value) => {
    const ok = await verifyPin(value) // 서버에서 검증
    if (!ok) {
      setPin('')
      setError('비밀번호가 맞지 않아요 (1/5)')
    }
  }}
  errorText={error}
  shuffle
/>`}
            language="tsx"
          />
        </section>
      </article>
      <TableOfContents />
    </div>
  )
}
