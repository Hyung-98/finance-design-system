import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SegmentedControl } from '@/components/fds/SegmentedControl'
import { axeViolations } from './axe'

const periods = [
  { value: '1w', label: '1주' },
  { value: '1m', label: '1개월' },
  { value: '3m', label: '3개월' },
]

describe('SegmentedControl', () => {
  it('이름 있는 라디오 그룹이고, 첫 항목이 기본 선택이다', () => {
    render(<SegmentedControl aria-label="조회 기간" options={periods} />)
    expect(screen.getByRole('radiogroup', { name: '조회 기간' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '1주' })).toBeChecked()
  })

  it('클릭과 화살표 키로 고른다', async () => {
    const onChange = vi.fn()
    render(<SegmentedControl aria-label="조회 기간" options={periods} onChange={onChange} />)
    await userEvent.click(screen.getByText('3개월'))
    expect(onChange).toHaveBeenLastCalledWith('3m')
    expect(screen.getByRole('radio', { name: '3개월' })).toBeChecked()
    await userEvent.keyboard('{ArrowLeft}')
    expect(screen.getByRole('radio', { name: '1개월' })).toBeChecked()
    expect(onChange).toHaveBeenLastCalledWith('1m')
  })

  it('controlled로 쓸 수 있고, 비활성 항목은 고를 수 없다', async () => {
    const onChange = vi.fn()
    render(
      <SegmentedControl
        aria-label="거래 종류"
        value="in"
        onChange={onChange}
        options={[
          { value: 'in', label: '입금' },
          { value: 'out', label: '출금', disabled: true },
        ]}
      />
    )
    expect(screen.getByRole('radio', { name: '입금' })).toBeChecked()
    expect(screen.getByRole('radio', { name: '출금' })).toBeDisabled()
    await userEvent.click(screen.getByText('출금'))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('첫 항목이 비활성이면 첫 번째 활성 항목을 기본 선택한다', () => {
    const { container } = render(
      <form>
        <SegmentedControl
          aria-label="이체 방식"
          name="method"
          options={[
            { value: 'auto', label: '자동 이체', disabled: true },
            { value: 'now', label: '즉시 이체' },
          ]}
        />
      </form>
    )
    expect(screen.getByRole('radio', { name: '즉시 이체' })).toBeChecked()
    expect(new FormData(container.querySelector('form') as HTMLFormElement).get('method')).toBe('now')
  })

  it('name으로 폼에 제출된다', () => {
    const { container } = render(
      <form>
        <SegmentedControl aria-label="조회 기간" name="period" options={periods} defaultValue="1m" />
      </form>
    )
    expect(new FormData(container.querySelector('form') as HTMLFormElement).get('period')).toBe('1m')
  })

  it('axe 위반이 없다', async () => {
    const { container } = render(<SegmentedControl aria-label="조회 기간" options={periods} />)
    expect(await axeViolations(container)).toEqual([])
  })
})
