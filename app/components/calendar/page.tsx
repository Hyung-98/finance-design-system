'use client'

import { useState, useSyncExternalStore } from 'react'
import { TableOfContents } from '@/components/layout/TableOfContents'
import { PropsTable } from '@/components/docs/PropsTable'
import { ComponentPreview } from '@/components/docs/ComponentPreview'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { Calendar, type DateRange } from '@/components/fds/Calendar'
import { SegmentedControl } from '@/components/fds/SegmentedControl'
import { BottomSheet } from '@/components/fds/BottomSheet'
import { Button } from '@/components/fds/Button'
import { addDays, addMonths, formatDateShort, todayISO, weekday } from '@/lib/date'

const subscribeNothing = () => () => {}
/** 오늘은 브라우저 시간 기준이라 하이드레이션 뒤에만 안다. */
const useToday = () => useSyncExternalStore(subscribeNothing, () => todayISO(), () => null)

function SingleExample() {
  const today = useToday()
  const [date, setDate] = useState<string | null>(null)
  return (
    <div className="flex flex-col items-center gap-3">
      <Calendar
        value={date}
        onChange={setDate}
        min={today ?? undefined}
        // 주말에는 이체 예약을 할 수 없는 예
        isDateDisabled={(d) => weekday(d) === 0 || weekday(d) === 6}
      />
      <p className="text-sm text-[var(--fds-color-text-secondary)]" aria-live="polite">
        {date ? `${formatDateShort(date)}에 이체 예약` : '이체할 날을 골라 주세요'}
      </p>
    </div>
  )
}

const periodOptions = [
  { value: '1m', label: '1개월' },
  { value: '3m', label: '3개월' },
  { value: 'custom', label: '직접 설정' },
]

function TransactionPeriodFilter() {
  const today = useToday()
  const [period, setPeriod] = useState('1m')
  const [custom, setCustom] = useState<DateRange>({ start: null, end: null })
  const [draft, setDraft] = useState<DateRange>({ start: null, end: null })
  const [open, setOpen] = useState(false)

  const openSheet = () => {
    setDraft(custom)
    setOpen(true)
  }

  const apply = () => {
    setCustom(draft)
    setOpen(false)
  }

  const range: DateRange | null =
    period === 'custom'
      ? custom
      : today
        ? { start: addDays(addMonths(today, period === '1m' ? -1 : -3), 1), end: today }
        : null

  return (
    <div className="w-full max-w-sm space-y-3">
      <SegmentedControl aria-label="조회 기간" options={periodOptions} value={period} onChange={setPeriod} fullWidth />
      <div className="flex items-center justify-between text-sm text-[var(--fds-color-text-secondary)]">
        <span aria-live="polite">
          {range?.start && range.end
            ? `${formatDateShort(range.start)} ~ ${formatDateShort(range.end)}`
            : period === 'custom'
              ? '조회할 기간을 정해 주세요'
              : ''}
        </span>
        {/* 화살표 키로 라디오를 지나가기만 해도 시트가 열리지 않도록, 시트는 버튼으로 연다. */}
        {period === 'custom' && (
          <Button variant="outline" size="sm" onClick={openSheet}>
            {custom.end ? '기간 변경' : '기간 설정'}
          </Button>
        )}
      </div>

      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title="조회 기간 설정"
        description="시작일과 종료일을 차례로 골라 주세요."
        footer={
          <Button fullWidth disabled={!draft.start || !draft.end} onClick={apply}>
            {draft.start && draft.end
              ? `${formatDateShort(draft.start)} ~ ${formatDateShort(draft.end)} 조회`
              : '기간을 골라 주세요'}
          </Button>
        }
      >
        <div className="flex justify-center">
          <Calendar
            mode="range"
            value={draft}
            onChange={setDraft}
            max={today ?? undefined}
            min={today ? addMonths(today, -12) : undefined}
          />
        </div>
      </BottomSheet>
    </div>
  )
}

export default function CalendarPage() {
  return (
    <div className="flex gap-8">
      <article className="flex-1 min-w-0 max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-2 text-sm text-[var(--fds-color-text-tertiary)] font-medium">컴포넌트</div>
        <h1 className="text-4xl font-bold text-[var(--fds-color-text-primary)] mb-3">Calendar</h1>
        <p className="text-lg text-[var(--fds-color-text-secondary)] mb-10 leading-relaxed">
          이체 예약일처럼 날짜 하나를 고르거나, 거래 내역 조회 기간처럼 시작일과 종료일을 고르는 달력입니다.
        </p>

        <section id="single">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">날짜 하나 고르기</h2>
          <p className="text-[var(--fds-color-text-secondary)] mb-4">
            오늘 이전과 주말은 고를 수 없게 막은 이체 예약 예시입니다.
          </p>
          <ComponentPreview>
            <SingleExample />
          </ComponentPreview>
        </section>

        <section id="range" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">거래 내역 기간 조회</h2>
          <p className="text-[var(--fds-color-text-secondary)] mb-4">
            자주 쓰는 기간은 SegmentedControl로 바로 고르고, &quot;직접 설정&quot;에서는 기간 설정 버튼으로 BottomSheet를 열어 기간을 고릅니다.
            시작일을 누른 뒤 종료일을 누르며, 시작일보다 앞을 누르면 그 날부터 다시 고릅니다.
          </p>
          <ComponentPreview>
            <TransactionPeriodFilter />
          </ComponentPreview>
        </section>

        <section id="keyboard" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">키보드</h2>
          <ul className="list-disc pl-5 space-y-2 text-[var(--fds-color-text-secondary)]">
            <li><kbd>←</kbd> <kbd>→</kbd>: 하루, <kbd>↑</kbd> <kbd>↓</kbd>: 일주일 이동 (달을 넘어가면 달도 바뀝니다)</li>
            <li><kbd>Home</kbd> <kbd>End</kbd>: 그 주의 일요일 / 토요일</li>
            <li><kbd>PageUp</kbd> <kbd>PageDown</kbd>: 이전 / 다음 달, <kbd>Shift</kbd>와 함께 누르면 1년</li>
            <li><kbd>Enter</kbd> <kbd>Space</kbd>: 고르기</li>
          </ul>
        </section>

        <section id="accessibility" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">접근성</h2>
          <ul className="list-disc pl-5 space-y-2 text-[var(--fds-color-text-secondary)]">
            <li>WAI-ARIA 날짜 선택 그리드 패턴을 따릅니다. 날짜 칸의 이름은 보이는 숫자 그대로이고, 달은 그리드 이름(&quot;2026년 12월&quot;), 요일은 열 머리글(&quot;일요일&quot;)로 함께 읽힙니다.</li>
            <li>Tab 위치는 달력 안에 하나뿐이라(선택한 날 → 오늘 → 1일), Tab 한 번으로 달력을 지나갈 수 있습니다.</li>
            <li>고른 날은 <code>aria-selected</code>, 오늘은 <code>aria-current=&quot;date&quot;</code>, 고를 수 없는 날은 <code>aria-disabled</code>로 알립니다. 색만이 아니라 취소선으로도 구분합니다.</li>
            <li>달이 바뀌면 제목(&quot;2027년 1월&quot;)을 읽어 줍니다.</li>
          </ul>
        </section>

        <section id="props" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Props</h2>
          <PropsTable
            name="Calendar"
            props={[
              { name: 'mode', type: "'single' | 'range'", defaultValue: "'single'", description: '날짜 하나 / 기간' },
              { name: 'value', type: 'string | null  ·  { start, end }', description: '"YYYY-MM-DD" 문자열. range는 { start, end } (controlled)' },
              { name: 'onChange', type: '(date) => void  ·  (range) => void', description: '고를 때' },
              { name: 'min', type: 'string', description: '고를 수 있는 가장 이른 날' },
              { name: 'max', type: 'string', description: '고를 수 있는 가장 늦은 날' },
              { name: 'isDateDisabled', type: '(date: string) => boolean', description: '주말·공휴일 등 막을 날' },
              { name: 'defaultMonth', type: 'string', defaultValue: '선택한 날 / 오늘', description: '처음 보여줄 달' },
            ]}
          />
          <p className="mt-4 text-sm text-[var(--fds-color-text-secondary)]">
            날짜 계산 유틸(<code>addDays</code>, <code>addMonths</code>, <code>formatDateFull</code>, <code>formatDateShort</code>, <code>todayISO</code> 등)은
            서버 컴포넌트에서도 쓸 수 있도록 <code>finance-design-system/utils</code>에서 가져옵니다.
          </p>
        </section>

        <section id="code" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">코드 예시</h2>
          <CodeBlock
            code={`import { Calendar, type DateRange } from 'finance-design-system'
import { formatDateShort } from 'finance-design-system/utils'

const [range, setRange] = useState<DateRange>({ start: null, end: null })

<Calendar mode="range" value={range} onChange={setRange} max="2026-12-06" />

{range.start && range.end && (
  <p>{formatDateShort(range.start)} ~ {formatDateShort(range.end)}</p>
)}`}
            language="tsx"
          />
        </section>
      </article>
      <TableOfContents />
    </div>
  )
}
