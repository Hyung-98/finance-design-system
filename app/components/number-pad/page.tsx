'use client'

import { useState } from 'react'
import { TableOfContents } from '@/components/layout/TableOfContents'
import { PropsTable } from '@/components/docs/PropsTable'
import { ComponentPreview } from '@/components/docs/ComponentPreview'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { Amount } from '@/components/fds/Amount'
import { NumberPad } from '@/components/fds/NumberPad'
import { formatKoreanAmount } from '@/lib/format'

const MAX_DIGITS = 15

function AmountKeypad() {
  const [digits, setDigits] = useState('')
  const value = digits === '' ? 0 : Number(digits)
  return (
    <div className="w-full max-w-xs">
      <div className="text-center mb-6">
        <p className="text-sm text-[var(--fds-color-text-secondary)]">보낼 금액</p>
        {/* 키를 누를 때마다 바뀌는 금액을 보조기술에 알린다. */}
        <p aria-live="polite" className="mt-1 text-[var(--fds-color-text-primary)]">
          <Amount value={value} size="xl" />
          {value >= 10000 && (
            <span className="block text-sm text-[var(--fds-color-text-secondary)] mt-1">{formatKoreanAmount(value)}</span>
          )}
        </p>
      </div>
      <NumberPad
        extraKey="doubleZero"
        aria-label="금액 키패드"
        onDigit={(d) => setDigits((prev) => (prev + d).replace(/^0+/, '').slice(0, MAX_DIGITS))}
        onDelete={() => setDigits((prev) => prev.slice(0, -1))}
      />
    </div>
  )
}

export default function NumberPadPage() {
  return (
    <div className="flex gap-8">
      <article className="flex-1 min-w-0 max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-2 text-sm text-[var(--fds-color-text-tertiary)] font-medium">컴포넌트</div>
        <h1 className="text-4xl font-bold text-[var(--fds-color-text-primary)] mb-3">NumberPad</h1>
        <p className="text-lg text-[var(--fds-color-text-secondary)] mb-10 leading-relaxed">
          시스템 키보드 대신 쓰는 화면 숫자 키패드입니다. 금액 입력 화면이나 간편 비밀번호(PinInput)에 씁니다.
          키패드는 입력만 전달하고, 값을 어떻게 쌓을지는 사용하는 쪽에서 정합니다.
        </p>

        <section id="amount">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">금액 키패드</h2>
          <p className="text-[var(--fds-color-text-secondary)] mb-4">
            <code>extraKey=&quot;doubleZero&quot;</code>로 왼쪽 아래에 &quot;00&quot; 키를 둡니다.
          </p>
          <ComponentPreview>
            <AmountKeypad />
          </ComponentPreview>
        </section>

        <section id="shuffle" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">숫자 섞기</h2>
          <p className="text-[var(--fds-color-text-secondary)] mb-4">
            <code>shuffle</code>은 화면을 열 때마다 숫자 배치를 섞어 어깨 너머로 비밀번호를 훔쳐보기 어렵게 합니다. 배치가
            바뀌면 손에 익은 위치로 누를 수 없어 입력이 느려지므로 비밀번호 입력에만 쓰세요. 비밀번호 보안 자체는 서버
            검증과 시도 횟수 제한으로 지켜야 합니다.
          </p>
          <ComponentPreview>
            <NumberPad className="w-full max-w-xs" shuffle extraKey="clear" onDigit={() => {}} onDelete={() => {}} onClear={() => {}} />
          </ComponentPreview>
        </section>

        <section id="accessibility" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">접근성</h2>
          <ul className="list-disc pl-5 space-y-2 text-[var(--fds-color-text-secondary)]">
            <li>키패드는 이름 있는 그룹이고, 모든 키는 Tab으로 이동해 Enter·Space로 누를 수 있는 버튼입니다.</li>
            <li>지우기 키는 &quot;지우기&quot;라는 이름을 가집니다 (아이콘은 읽지 않음).</li>
            <li>
              키패드는 입력 결과를 알리지 않습니다. 금액 화면이면 위 예시처럼 표시 영역을 <code>aria-live</code>로 만들고,
              비밀번호는 PinInput이 진행 상황을 알립니다.
            </li>
            <li>섞기는 서버 렌더링이 끝난 뒤 브라우저에서만 해서 하이드레이션 불일치가 생기지 않습니다.</li>
          </ul>
        </section>

        <section id="props" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Props</h2>
          <PropsTable
            name="NumberPad"
            props={[
              { name: 'onDigit', type: '(digit: string) => void', required: true, description: '"0"~"9" (doubleZero면 "00"도)' },
              { name: 'onDelete', type: '() => void', required: true, description: '지우기 키' },
              { name: 'extraKey', type: "'doubleZero' | 'clear' | 'none'", defaultValue: "'none'", description: '왼쪽 아래 키' },
              { name: 'onClear', type: '() => void', description: "extraKey='clear'일 때 전체 삭제" },
              { name: 'shuffle', type: 'boolean', defaultValue: 'false', description: '숫자 배치 섞기' },
              { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '모든 키 비활성화' },
              { name: 'aria-label', type: 'string', defaultValue: "'숫자 키패드'", description: '키패드 그룹 이름' },
            ]}
          />
        </section>

        <section id="code" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">코드 예시</h2>
          <CodeBlock
            code={`import { NumberPad } from 'finance-design-system'

const [digits, setDigits] = useState('')

<NumberPad
  extraKey="doubleZero"
  aria-label="금액 키패드"
  onDigit={(d) => setDigits((prev) => (prev + d).replace(/^0+/, ''))}
  onDelete={() => setDigits((prev) => prev.slice(0, -1))}
/>`}
            language="tsx"
          />
        </section>
      </article>
      <TableOfContents />
    </div>
  )
}
