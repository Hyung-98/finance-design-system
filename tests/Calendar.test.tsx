import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Calendar, type DateRange } from '@/components/fds/Calendar'
import { addMonths, daysInMonth, formatDateFull, formatMonth, todayISO } from '@/lib/date'
import { axeViolations } from './axe'

describe('date 유틸', () => {
  it('달을 더하면 말일로 맞춘다', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28')
    expect(addMonths('2024-01-31', 1)).toBe('2024-02-29')
    expect(addMonths('2026-12-15', 1)).toBe('2027-01-15')
    expect(daysInMonth('2026-02-10')).toBe(28)
  })

  it('한국어 날짜 표기', () => {
    expect(formatDateFull('2026-12-06')).toBe('2026년 12월 6일 일요일')
    expect(todayISO(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})

/** 날짜 칸: 그 달 그리드 안에서 보이는 숫자로 찾는다. */
const cell = (date: string) =>
  within(screen.getByRole('grid', { name: formatMonth(date) })).getByRole('gridcell', { name: String(Number(date.slice(8))) })

function Single({ initial = null, ...rest }: { initial?: string | null; min?: string; max?: string }) {
  const [value, setValue] = useState<string | null>(initial)
  return (
    <>
      <Calendar value={value} onChange={setValue} defaultMonth="2026-12-01" {...rest} />
      <output>{value ?? '없음'}</output>
    </>
  )
}

describe('Calendar', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 6, 12))
  })
  afterEach(() => vi.useRealTimers())

  it('달 이름이 붙은 그리드로 요일 머리글과 날짜를 보여준다', () => {
    render(<Single />)
    const grid = screen.getByRole('grid', { name: '2026년 12월' })
    expect(within(grid).getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['일', '월', '화', '수', '목', '금', '토'])
    expect(within(grid).getAllByRole('gridcell', { name: /^\d+$/ })).toHaveLength(31)
    expect(cell('2026-12-06')).toHaveAttribute('aria-current', 'date')
  })

  it('클릭하면 선택하고, Tab 위치는 선택한 날 하나뿐이다', async () => {
    render(<Single />)
    await userEvent.click(cell('2026-12-24'))
    expect(document.querySelector('output')).toHaveTextContent('2026-12-24')
    expect(cell('2026-12-24')).toHaveAttribute('aria-selected', 'true')
    expect(document.querySelectorAll('td[tabindex="0"]')).toHaveLength(1)
    expect(cell('2026-12-24')).toHaveAttribute('tabindex', '0')
  })

  it('화살표·Home·End·PageDown으로 이동하고 Enter로 고른다', async () => {
    render(<Single initial="2026-12-10" />)
    cell('2026-12-10').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(cell('2026-12-11')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    expect(cell('2026-12-18')).toHaveFocus()
    await userEvent.keyboard('{Home}')
    expect(cell('2026-12-13')).toHaveFocus() // 그 주 일요일
    await userEvent.keyboard('{End}')
    expect(cell('2026-12-19')).toHaveFocus()
    await userEvent.keyboard('{PageDown}')
    expect(screen.getByRole('grid', { name: '2027년 1월' })).toBeInTheDocument()
    expect(cell('2027-01-19')).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(document.querySelector('output')).toHaveTextContent('2027-01-19')
  })

  it('달 이동 버튼과 min·max', async () => {
    render(<Single min="2026-12-05" max="2027-01-10" />)
    expect(screen.getByRole('button', { name: '이전 달' })).toBeDisabled()
    expect(cell('2026-12-04')).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(cell('2026-12-04'))
    expect(document.querySelector('output')).toHaveTextContent('없음')
    await userEvent.click(screen.getByRole('button', { name: '다음 달' }))
    expect(screen.getByRole('grid', { name: '2027년 1월' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '다음 달' })).toBeDisabled()
  })

  it('기간 선택: 시작 → 끝, 시작보다 앞을 누르면 다시 시작', async () => {
    const onChange = vi.fn()
    function Range() {
      const [value, setValue] = useState<DateRange>({ start: null, end: null })
      return (
        <Calendar
          mode="range"
          defaultMonth="2026-12-01"
          value={value}
          onChange={(r) => {
            setValue(r)
            onChange(r)
          }}
        />
      )
    }
    render(<Range />)
    await userEvent.click(cell('2026-12-10'))
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-12-10', end: null })
    await userEvent.click(cell('2026-12-03'))
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-12-03', end: null })
    await userEvent.click(cell('2026-12-05'))
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-12-03', end: '2026-12-05' })
    expect(cell('2026-12-04')).toHaveAttribute('aria-selected', 'true')
    expect(cell('2026-12-06')).toHaveAttribute('aria-selected', 'false')
    await userEvent.click(cell('2026-12-20'))
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-12-20', end: null })
  })

  it('axe 위반이 없다', async () => {
    const { container } = render(
      <Calendar mode="range" defaultMonth="2026-12-01" value={{ start: '2026-12-03', end: '2026-12-09' }} min="2026-12-02" />
    )
    expect(await axeViolations(container)).toEqual([])
  })
})
