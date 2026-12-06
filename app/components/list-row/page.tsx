'use client'

import { useState } from 'react'
import { TableOfContents } from '@/components/layout/TableOfContents'
import { PropsTable } from '@/components/docs/PropsTable'
import { ComponentPreview } from '@/components/docs/ComponentPreview'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { Amount } from '@/components/fds/Amount'
import { Avatar } from '@/components/fds/Avatar'
import { List, ListRow } from '@/components/fds/ListRow'
import { Toggle } from '@/components/fds/Toggle'

const transactions = [
  { title: '스타벅스 강남점', description: '카페 · 12:30', amount: -5800, balance: 1244200 },
  { title: '김토스', description: '입금 · 10:02', amount: 30000, balance: 1250000 },
  { title: '쿠팡', description: '쇼핑 · 어제', amount: -32900, balance: 1220000 },
]

function AccountList() {
  const [masked, setMasked] = useState(false)
  return (
    <div className="w-full">
      <div className="flex justify-end px-4 pb-2">
        <Toggle label="잔액 숨기기" checked={masked} onChange={(e) => setMasked(e.target.checked)} size="sm" />
      </div>
      <List className="bg-[var(--fds-color-bg-base)]" aria-label="내 계좌" divided>
        <ListRow
          leading={<Avatar name="토스뱅크" size="md" />}
          title="토스뱅크 통장"
          description="1000-1234-5678"
          trailing={<Amount value={1250000} masked={masked} />}
          onClick={() => {}}
        />
        <ListRow
          leading={<Avatar name="적금" size="md" />}
          title="자유적금"
          description="만기 2027.06.01"
          trailing={<Amount value={3600000} masked={masked} />}
          onClick={() => {}}
        />
      </List>
    </div>
  )
}

export default function ListRowPage() {
  return (
    <div className="flex gap-8">
      <article className="flex-1 min-w-0 max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-2 text-sm text-[var(--fds-color-text-tertiary)] font-medium">컴포넌트</div>
        <h1 className="text-4xl font-bold text-[var(--fds-color-text-primary)] mb-3">ListRow</h1>
        <p className="text-lg text-[var(--fds-color-text-secondary)] mb-10 leading-relaxed">
          거래 내역, 계좌 목록, 설정 메뉴처럼 &quot;왼쪽 정보 + 오른쪽 값&quot; 형태의 행입니다. <code>List</code> 안에서 사용합니다.
        </p>

        <section id="transactions">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">거래 내역</h2>
          <ComponentPreview className="p-0 block">
            <List className="bg-[var(--fds-color-bg-base)]" aria-label="최근 거래 내역" divided>
              {transactions.map((t) => (
                <ListRow
                  key={t.title}
                  title={t.title}
                  description={t.description}
                  trailing={<Amount value={t.amount} variant="change" />}
                  trailingDescription={`잔액 ${t.balance.toLocaleString('ko-KR')}원`}
                />
              ))}
            </List>
          </ComponentPreview>
        </section>

        <section id="accounts" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">계좌 목록 (버튼)</h2>
          <p className="text-[var(--fds-color-text-secondary)] mb-4">
            <code>onClick</code>을 주면 행 전체가 버튼이 되고 오른쪽에 화살표가 붙습니다.
          </p>
          <ComponentPreview className="p-0 block py-3">
            <AccountList />
          </ComponentPreview>
        </section>

        <section id="menu" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">설정 메뉴 (링크)</h2>
          <ComponentPreview className="p-0 block">
            <List className="bg-[var(--fds-color-bg-base)]" aria-label="계좌 설정" divided>
              <ListRow title="이체 한도 변경" description="1일 최대 5,000만원" href="#menu" />
              <ListRow title="계좌 별명 변경" href="#menu" />
              <ListRow title="해외 송금" description="준비 중이에요" href="#menu" disabled />
            </List>
          </ComponentPreview>
        </section>

        <section id="accessibility" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">접근성</h2>
          <ul className="list-disc pl-5 space-y-2 text-[var(--fds-color-text-secondary)]">
            <li><code>List</code>는 목록(<code>ul</code>)으로 렌더링되어 스크린리더가 항목 수를 알려줍니다. <code>aria-label</code>로 목록 이름을 붙이세요.</li>
            <li>버튼·링크 행은 행 안의 글자 전체가 이름이 됩니다. 행 안에 다른 버튼을 넣지 마세요 (상호작용 요소 중첩).</li>
            <li>오른쪽 화살표는 장식이라 읽히지 않습니다.</li>
          </ul>
        </section>

        <section id="props" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Props</h2>
          <h3 className="text-base font-semibold text-[var(--fds-color-text-primary)] mb-3">ListRow</h3>
          <PropsTable
            name="ListRow"
            props={[
              { name: 'title', type: 'ReactNode', required: true, description: '주 내용' },
              { name: 'description', type: 'ReactNode', description: '보조 설명 (한 줄, 넘치면 말줄임)' },
              { name: 'leading', type: 'ReactNode', description: '왼쪽 아이콘·아바타' },
              { name: 'trailing', type: 'ReactNode', description: '오른쪽 주요 값 (예: <Amount />)' },
              { name: 'trailingDescription', type: 'ReactNode', description: '오른쪽 보조 값 (예: 거래 후 잔액)' },
              { name: 'onClick', type: '() => void', description: '지정하면 버튼으로 렌더링' },
              { name: 'href', type: 'string', description: '지정하면 링크로 렌더링' },
              { name: 'chevron', type: 'boolean', defaultValue: '버튼·링크일 때 true', description: '오른쪽 화살표' },
              { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '비활성화' },
            ]}
          />
          <h3 className="text-base font-semibold text-[var(--fds-color-text-primary)] mb-3 mt-6">List</h3>
          <PropsTable
            name="List"
            props={[
              { name: 'children', type: 'ReactNode', required: true, description: 'ListRow 목록' },
              { name: 'aria-label', type: 'string', description: '목록 이름. 화면에 제목이 있으면 aria-labelledby로 연결' },
              { name: 'divided', type: 'boolean', defaultValue: 'false', description: '행 사이 구분선' },
            ]}
          />
        </section>

        <section id="code" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">코드 예시</h2>
          <CodeBlock
            code={`import { Amount, List, ListRow } from 'finance-design-system'

<List aria-label="최근 거래 내역" divided>
  <ListRow
    title="스타벅스 강남점"
    description="카페 · 12:30"
    trailing={<Amount value={-5800} variant="change" />}
    trailingDescription="잔액 1,244,200원"
  />
  <ListRow title="토스뱅크 통장" trailing={<Amount value={1250000} />} onClick={openAccount} />
  <ListRow title="이체 한도 변경" href="/settings/limit" />
</List>`}
            language="tsx"
          />
        </section>
      </article>
      <TableOfContents />
    </div>
  )
}
