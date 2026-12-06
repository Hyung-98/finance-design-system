'use client'

import { cn } from '@/lib/cn'
import {
  addDays,
  addMonths,
  compareDates,
  daysInMonth,
  formatMonth,
  isSameMonth,
  startOfMonth,
  todayISO,
  weekday,
} from '@/lib/date'
import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react'

export interface DateRange {
  start: string | null
  end: string | null
}

interface CalendarBaseProps {
  /** 고를 수 있는 가장 이른 날 ("YYYY-MM-DD") */
  min?: string
  /** 고를 수 있는 가장 늦은 날 */
  max?: string
  /** true를 돌려주는 날은 고를 수 없다 (예: 주말·공휴일) */
  isDateDisabled?: (date: string) => boolean
  /** 처음 보여줄 달 ("YYYY-MM-DD" 중 아무 날). 없으면 선택한 날, 그것도 없으면 오늘이 있는 달 */
  defaultMonth?: string
  className?: string
}

export interface CalendarSingleProps extends CalendarBaseProps {
  mode?: 'single'
  value?: string | null
  onChange?: (date: string) => void
}

export interface CalendarRangeProps extends CalendarBaseProps {
  mode: 'range'
  value?: DateRange
  onChange?: (range: DateRange) => void
}

export type CalendarProps = CalendarSingleProps | CalendarRangeProps

const WEEKDAYS = [
  ['일', '일요일'],
  ['월', '월요일'],
  ['화', '화요일'],
  ['수', '수요일'],
  ['목', '목요일'],
  ['금', '금요일'],
  ['토', '토요일'],
] as const

const subscribeNothing = () => () => {}

/**
 * 날짜 하나 또는 기간을 고르는 달력. WAI-ARIA 날짜 선택 그리드 패턴을 따른다.
 * 값은 "YYYY-MM-DD" 문자열이라 시간대와 상관없이 서버·클라이언트에서 같은 날을 가리킨다.
 */
export function Calendar(props: CalendarProps) {
  const { min, max, isDateDisabled, defaultMonth, className } = props
  const uid = useId()
  const headingId = `${uid}-heading`

  // 오늘은 브라우저 시간 기준이므로 서버 렌더링에서는 모른다고 두고 하이드레이션 뒤에 채운다.
  const today = useSyncExternalStore(subscribeNothing, () => todayISO(), () => null)

  const [innerSingle, setInnerSingle] = useState<string | null>(null)
  const [innerRange, setInnerRange] = useState<DateRange>({ start: null, end: null })
  const range: DateRange =
    props.mode === 'range' ? (props.value ?? innerRange) : { start: props.value ?? innerSingle, end: null }
  const anchor = range.start

  const [shownMonth, setShownMonth] = useState<string | null>(null)
  const month = startOfMonth(shownMonth ?? anchor ?? defaultMonth ?? today ?? '2000-01-01')
  const ready = shownMonth != null || anchor != null || defaultMonth != null || today != null

  const [focusedDate, setFocusedDate] = useState<string | null>(null)
  // 키보드로 움직였을 때만 새 칸으로 포커스를 옮긴다 (렌더링마다 포커스를 빼앗지 않도록).
  const [focusRequest, setFocusRequest] = useState(0)
  const gridRef = useRef<HTMLTableElement>(null)

  const isDisabled = (date: string) =>
    (min != null && compareDates(date, min) < 0) ||
    (max != null && compareDates(date, max) > 0) ||
    !!isDateDisabled?.(date)

  // 이 달 안에서 Tab으로 들어올 칸: 직접 옮긴 칸 → 선택한 날 → 오늘 → 1일
  const tabStop = [focusedDate, anchor, today, month].find((d): d is string => d != null && isSameMonth(d, month))!

  useEffect(() => {
    if (focusRequest === 0) return
    gridRef.current?.querySelector<HTMLElement>(`[data-date="${tabStop}"]`)?.focus()
    // tabStop이 바뀐 것만으로는 포커스를 옮기지 않는다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusRequest])

  const select = (date: string) => {
    if (isDisabled(date)) return
    if (props.mode === 'range') {
      // 시작만 있으면 끝을 정하고, 시작보다 앞을 누르거나 이미 기간이 정해졌으면 새로 시작한다.
      const next: DateRange =
        range.start && !range.end && compareDates(date, range.start) >= 0
          ? { start: range.start, end: date }
          : { start: date, end: null }
      if (props.value === undefined) setInnerRange(next)
      props.onChange?.(next)
    } else {
      if (props.value === undefined) setInnerSingle(date)
      props.onChange?.(date)
    }
  }

  const goTo = (date: string) => {
    setFocusedDate(date)
    if (!isSameMonth(date, month)) setShownMonth(startOfMonth(date))
    setFocusRequest((n) => n + 1)
  }

  const handleKeyDown = (e: KeyboardEvent, date: string) => {
    const day = weekday(date)
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(date, -1),
      ArrowRight: () => addDays(date, 1),
      ArrowUp: () => addDays(date, -7),
      ArrowDown: () => addDays(date, 7),
      Home: () => addDays(date, -day),
      End: () => addDays(date, 6 - day),
      PageUp: () => addMonths(date, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(date, e.shiftKey ? 12 : 1),
    }
    if (moves[e.key]) {
      e.preventDefault()
      goTo(moves[e.key]())
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      select(date)
    }
  }

  const prevDisabled = min != null && compareDates(addDays(month, -1), min) < 0
  const nextDisabled = max != null && compareDates(addMonths(month, 1), max) > 0

  const showMonth = (offset: number) => {
    setShownMonth(addMonths(month, offset))
    setFocusedDate(null)
  }

  // 1일 앞의 빈칸 + 날짜들을 7개씩 주(행)로 나눈다.
  const cells: (string | null)[] = [
    ...Array<null>(weekday(month)).fill(null),
    ...Array.from({ length: daysInMonth(month) }, (_, i) => addDays(month, i)),
  ]
  while (cells.length % 7) cells.push(null)
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7))

  const inRange = (date: string) =>
    range.start != null && range.end != null && compareDates(date, range.start) >= 0 && compareDates(date, range.end) <= 0
  const isEdge = (date: string) => date === range.start || date === range.end

  return (
    <div role="group" aria-labelledby={headingId} className={cn('w-full max-w-xs select-none', className)}>
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          aria-label="이전 달"
          disabled={prevDisabled}
          onClick={() => showMonth(-1)}
          className={navStyles}
        >
          <svg aria-hidden="true" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        {/* 달이 바뀌면 보조기술에 새 달을 알린다. 놓이는 화면의 문서 구조를 흐트러뜨리지 않도록 제목 태그는 쓰지 않는다. */}
        <div id={headingId} aria-live="polite" className="text-base font-semibold text-[var(--fds-color-text-primary)]">
          {ready ? formatMonth(month) : ''}
        </div>
        <button
          type="button"
          aria-label="다음 달"
          disabled={nextDisabled}
          onClick={() => showMonth(1)}
          className={navStyles}
        >
          <svg aria-hidden="true" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <table ref={gridRef} role="grid" aria-labelledby={headingId} className="w-full border-collapse">
        <thead>
          <tr>
            {WEEKDAYS.map(([short, full]) => (
              <th key={full} scope="col" abbr={full} className="h-8 text-xs font-medium text-[var(--fds-color-text-secondary)]">
                {short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ready &&
            weeks.map((week, wi) => (
              <tr key={wi}>
                {week.map((date, di) => {
                  if (!date) return <td key={di} />
                  const disabled = isDisabled(date)
                  const selected = isEdge(date) || inRange(date)
                  const edge = isEdge(date)
                  const isToday = date === today
                  const day = String(Number(date.slice(8)))
                  // 이름은 보이는 숫자 그대로 둔다(WCAG 2.5.3). 달은 그리드 이름, 요일은 열 머리글로 함께 읽힌다 (APG 날짜 선택 예제와 같은 방식).
                  return (
                    <td
                      key={date}
                      role="gridcell"
                      data-date={date}
                      tabIndex={date === tabStop ? 0 : -1}
                      aria-selected={selected}
                      aria-disabled={disabled || undefined}
                      aria-current={isToday ? 'date' : undefined}
                      onClick={() => {
                        setFocusedDate(date)
                        select(date)
                      }}
                      onKeyDown={(e) => handleKeyDown(e, date)}
                      className={cn(
                        'p-0 h-10 text-center outline-none group',
                        // 기간 안쪽은 이어진 띠로 보이게 칸 전체에 배경을 깐다.
                        inRange(date) && 'bg-[var(--fds-color-primary-subtle)]',
                        inRange(date) && date === range.start && 'rounded-l-full',
                        inRange(date) && date === range.end && 'rounded-r-full',
                        disabled ? 'cursor-not-allowed' : 'cursor-pointer'
                      )}
                    >
                      <span
                        className={cn(
                          'mx-auto flex items-center justify-center w-10 h-10 rounded-full text-sm',
                          '[font-variant-numeric:var(--fds-font-numeric)] transition-colors',
                          'group-focus-visible:ring-2 group-focus-visible:ring-[var(--fds-color-primary)]',
                          edge
                            ? 'bg-[var(--fds-color-button-primary)] text-white font-semibold'
                            : disabled
                              ? 'text-[var(--fds-color-text-tertiary)] line-through'
                              : 'text-[var(--fds-color-text-primary)] group-hover:bg-[var(--fds-color-bg-elevated)]',
                          isToday && !edge && !disabled && 'font-bold text-[var(--fds-color-text-primary-blue)]'
                        )}
                      >
                        {day}
                      </span>
                    </td>
                  )
                })}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  )
}

const navStyles = cn(
  'flex items-center justify-center w-9 h-9 rounded-full text-[var(--fds-color-text-secondary)]',
  'hover:bg-[var(--fds-color-bg-elevated)] transition-colors',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fds-color-primary)]',
  'disabled:opacity-40 disabled:pointer-events-none'
)
