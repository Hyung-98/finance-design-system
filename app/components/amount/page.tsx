'use client'

import { TableOfContents } from '@/components/layout/TableOfContents'
import { PropsTable } from '@/components/docs/PropsTable'
import { ComponentPreview } from '@/components/docs/ComponentPreview'
import { Playground, type PlaygroundConfig } from '@/components/docs/Playground'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { Amount } from '@/components/fds/Amount'

const playgroundConfig: PlaygroundConfig = {
  value: { type: 'number', default: 125000 },
  variant: { type: 'select', options: ['default', 'change'], default: 'change' },
  size: { type: 'select', options: ['sm', 'md', 'lg', 'xl'], default: 'lg' },
  unit: { type: 'string', default: '원' },
  fractionDigits: { type: 'number', min: 0, max: 4, default: 0 },
  masked: { type: 'boolean', default: false },
}

export default function AmountPage() {
  return (
    <div className="flex gap-8">
      <article className="flex-1 min-w-0 max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-2 text-sm text-[var(--fds-color-text-tertiary)] font-medium">컴포넌트</div>
        <h1 className="text-4xl font-bold text-[var(--fds-color-text-primary)] mb-3">Amount</h1>
        <p className="text-lg text-[var(--fds-color-text-secondary)] mb-10 leading-relaxed">
          금액과 증감을 한국어 형식으로 표시합니다. 천 단위 쉼표, 고정폭 숫자, 상승·하락 색과 부호를 한 곳에서 처리합니다.
        </p>

        <section id="playground">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">인터랙티브 데모</h2>
          <Playground
            config={playgroundConfig}
            render={(props) => (
              <Amount
                value={Number(props.value)}
                variant={props.variant as 'change'}
                size={props.size as 'lg'}
                unit={String(props.unit)}
                fractionDigits={Number(props.fractionDigits)}
                masked={Boolean(props.masked)}
              />
            )}
            codeTemplate={(props) =>
              `<Amount\n  value={${props.value}}\n  variant="${props.variant}"\n  size="${props.size}"${props.unit !== '원' ? `\n  unit="${props.unit}"` : ''}${props.fractionDigits ? `\n  fractionDigits={${props.fractionDigits}}` : ''}${props.masked ? '\n  masked' : ''}\n/>`
            }
          />
        </section>

        <section id="change" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">증감 표시</h2>
          <p className="text-[var(--fds-color-text-secondary)] mb-4">
            <code>variant=&quot;change&quot;</code>는 한국 금융 관례에 따라 상승을 빨강, 하락을 파랑으로 표시합니다.
            색만으로는 구분할 수 없는 사용자를 위해 부호(+/-)를 항상 함께 붙입니다.
          </p>
          <ComponentPreview>
            <Amount value={30000} variant="change" />
            <Amount value={-5800} variant="change" />
            <Amount value={0} variant="change" />
            <Amount value={3.456} variant="change" unit="%" fractionDigits={2} />
            <Amount value={-1.2} variant="change" unit="%" fractionDigits={2} />
          </ComponentPreview>
        </section>

        <section id="sizes" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Sizes</h2>
          <ComponentPreview className="flex-col items-start">
            <Amount value={1250000} size="xl" />
            <Amount value={1250000} size="lg" />
            <Amount value={1250000} size="md" />
            <Amount value={1250000} size="sm" />
          </ComponentPreview>
        </section>

        <section id="masked" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">잔액 숨기기</h2>
          <p className="text-[var(--fds-color-text-secondary)] mb-4">
            <code>masked</code>를 켜면 숫자 대신 ●●●●를 보여주고, 스크린리더는 &quot;금액 숨김&quot;으로 읽습니다.
          </p>
          <ComponentPreview>
            <Amount value={1250000} size="lg" masked />
          </ComponentPreview>
        </section>

        <section id="props" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Props</h2>
          <PropsTable
            props={[
              { name: 'value', type: 'number', required: true, description: '표시할 값' },
              { name: 'variant', type: "'default' | 'change'", defaultValue: "'default'", description: 'default: 부모 글자색 / change: 상승·하락 색과 부호' },
              { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl'", defaultValue: "'md'", description: '글자 크기 (lg 이상은 굵게)' },
              { name: 'unit', type: 'string', defaultValue: "'원'", description: '숫자 뒤 단위 (예: "%", " USD")' },
              { name: 'fractionDigits', type: 'number', defaultValue: '0', description: '소수 자릿수. 반올림해서 0이면 부호 없이 표시' },
              { name: 'showSign', type: 'boolean', defaultValue: "variant === 'change'", description: '양수 앞 "+" 표시 (음수 "-"는 항상 표시)' },
              { name: 'masked', type: 'boolean', defaultValue: 'false', description: '금액 숨기기' },
            ]}
          />
        </section>

        <section id="code" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">코드 예시</h2>
          <CodeBlock
            code={`import { Amount } from 'finance-design-system'
// formatAmount는 'use client'가 없는 utils 엔트리에 있어 서버 컴포넌트에서도 호출할 수 있다
import { formatAmount } from 'finance-design-system/utils'

// 잔액
<Amount value={1250000} size="xl" />

// 입출금·수익률
<Amount value={-5800} variant="change" />
<Amount value={3.456} variant="change" unit="%" fractionDigits={2} />

// 컴포넌트 밖에서 문자열로 (알림 문구, 서버 컴포넌트 등)
toast.success(\`\${formatAmount(30000)}을 보냈어요\`) // "30,000원을 보냈어요"`}
            language="tsx"
          />
        </section>
      </article>
      <TableOfContents />
    </div>
  )
}
