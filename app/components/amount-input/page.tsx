'use client'

import { useState } from 'react'
import { TableOfContents } from '@/components/layout/TableOfContents'
import { PropsTable } from '@/components/docs/PropsTable'
import { ComponentPreview } from '@/components/docs/ComponentPreview'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { AmountInput } from '@/components/fds/AmountInput'
import { Button } from '@/components/fds/Button'

const BALANCE = 1250000

function TransferForm() {
  const [amount, setAmount] = useState<number | null>(null)
  return (
    <div className="w-full max-w-sm space-y-4">
      <AmountInput
        label="보낼 금액"
        placeholder="얼마를 보낼까요?"
        helperText={`잔액 ${BALANCE.toLocaleString('ko-KR')}원`}
        value={amount}
        onValueChange={setAmount}
        max={BALANCE}
        quickAmounts={[10000, 50000, 100000, 1000000]}
      />
      <Button fullWidth disabled={!amount || amount > BALANCE}>
        보내기
      </Button>
    </div>
  )
}

export default function AmountInputPage() {
  return (
    <div className="flex gap-8">
      <article className="flex-1 min-w-0 max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-2 text-sm text-[var(--fds-color-text-tertiary)] font-medium">컴포넌트</div>
        <h1 className="text-4xl font-bold text-[var(--fds-color-text-primary)] mb-3">AmountInput</h1>
        <p className="text-lg text-[var(--fds-color-text-secondary)] mb-10 leading-relaxed">
          송금·충전 금액 입력입니다. 입력하는 동안 천 단위 쉼표를 넣고, 아래에 &quot;1만 2,000원&quot;처럼 읽기 쉬운 금액을
          보여줍니다. 0 이상의 정수(원 단위)만 받습니다.
        </p>

        <section id="transfer">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">송금 금액</h2>
          <p className="text-[var(--fds-color-text-secondary)] mb-4">
            <code>max</code>를 넘으면 오류 문구를 보여주고, <code>quickAmounts</code> 버튼은 금액을 더합니다. 입력을 막지 않고
            오류로 알리는 이유는, 붙여넣은 값이 잘려서 사용자가 모르는 금액이 되는 것을 막기 위해서입니다.
          </p>
          <ComponentPreview>
            <TransferForm />
          </ComponentPreview>
        </section>

        <section id="behavior" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">입력 동작</h2>
          <ul className="list-disc pl-5 space-y-2 text-[var(--fds-color-text-secondary)]">
            <li>숫자가 아닌 글자와 앞자리 0은 버립니다. &quot;12,000원&quot;을 붙여넣으면 12000으로 받습니다.</li>
            <li>쉼표를 다시 넣어도 커서가 입력하던 자리에 남습니다. 쉼표 바로 뒤에서 Backspace를 누르면 앞 숫자를 지웁니다.</li>
            <li>
              <code>onValueChange</code>는 숫자(비어 있으면 <code>null</code>)를 돌려주고, <code>name</code>을 주면 쉼표 없는
              숫자가 폼으로 제출됩니다.
            </li>
            <li>15자리(999조)까지 받습니다. 자바스크립트 숫자로 정확히 다룰 수 있는 범위입니다.</li>
          </ul>
        </section>

        <section id="accessibility" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">접근성</h2>
          <ul className="list-disc pl-5 space-y-2 text-[var(--fds-color-text-secondary)]">
            <li>
              <code>inputMode=&quot;numeric&quot;</code>으로 모바일에서 숫자 키보드를 띄웁니다. <code>type=&quot;number&quot;</code>는
              쉼표를 넣을 수 없고 휠·화살표로 값이 바뀌어 쓰지 않습니다.
            </li>
            <li>입력칸 오른쪽 단위는 읽히지 않는 대신, 단위를 포함한 읽기 쉬운 금액이 입력칸 설명으로 연결됩니다.</li>
            <li>빠른 입력 버튼은 보이는 글자 뒤에 단위와 동작을 붙여 &quot;+1만원 더하기&quot;로 읽힙니다. 보이는 글자가 이름에 포함되어 음성 입력으로도 누를 수 있습니다.</li>
          </ul>
        </section>

        <section id="props" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Props</h2>
          <p className="text-[var(--fds-color-text-secondary)] mb-4">
            <code>label</code>, <code>helperText</code>, <code>errorText</code> 등 Input의 props를 함께 받습니다.
          </p>
          <PropsTable
            name="AmountInput"
            props={[
              { name: 'value', type: 'number | null', description: '입력값 (controlled)' },
              { name: 'defaultValue', type: 'number | null', defaultValue: 'null', description: '초기값 (uncontrolled)' },
              { name: 'onValueChange', type: '(value: number | null) => void', description: '값이 바뀔 때' },
              { name: 'unit', type: 'string', defaultValue: "'원'", description: '입력칸 오른쪽 단위' },
              { name: 'max', type: 'number', description: '최대 금액. 넘으면 오류 문구 표시' },
              { name: 'quickAmounts', type: 'number[]', description: '금액을 더하는 빠른 입력 버튼' },
              { name: 'name', type: 'string', description: '폼 제출 이름 (쉼표 없는 숫자로 제출)' },
            ]}
          />
        </section>

        <section id="code" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">코드 예시</h2>
          <CodeBlock
            code={`import { AmountInput } from 'finance-design-system'
import { formatKoreanAmount } from 'finance-design-system/utils'

const [amount, setAmount] = useState<number | null>(null)

<AmountInput
  label="보낼 금액"
  value={amount}
  onValueChange={setAmount}
  max={balance}
  quickAmounts={[10000, 50000, 100000]}
/>

formatKoreanAmount(1_2345_6789) // "1억 2,345만 6,789원"`}
            language="tsx"
          />
        </section>
      </article>
      <TableOfContents />
    </div>
  )
}
