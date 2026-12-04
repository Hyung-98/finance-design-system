import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { RadioGroup } from '@/components/fds/Radio'
import { axeViolations } from './axe'

const options = [
  { value: 'now', label: '즉시 송금' },
  { value: 'later', label: '예약 송금', description: '원하는 날짜에 보내요' },
  { value: 'auto', label: '자동 이체', disabled: true },
]

describe('RadioGroup', () => {
  it('legend로 그룹 이름이 붙고 같은 name을 공유한다', () => {
    render(<RadioGroup name="type" label="송금 방식" options={options} />)
    const group = screen.getByRole('group', { name: '송금 방식' })
    expect(group).toBeInTheDocument()
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).toHaveAttribute('name', 'type')
    }
  })

  it('비제어 모드: 선택하면 바뀌고 onChange가 호출된다', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<RadioGroup name="type" options={options} defaultValue="now" onChange={onChange} />)
    expect(screen.getByRole('radio', { name: '즉시 송금' })).toBeChecked()
    await user.click(screen.getByText('예약 송금'))
    expect(onChange).toHaveBeenCalledWith('later')
    expect(screen.getByRole('radio', { name: '예약 송금' })).toBeChecked()
    expect(screen.getByRole('radio', { name: '즉시 송금' })).not.toBeChecked()
  })

  it('제어 모드: value가 바뀌지 않으면 선택도 그대로다', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<RadioGroup name="type" options={options} value="now" onChange={onChange} />)
    await user.click(screen.getByText('예약 송금'))
    expect(onChange).toHaveBeenCalledWith('later')
    expect(screen.getByRole('radio', { name: '즉시 송금' })).toBeChecked()
  })

  it('description이 보조 설명으로 연결된다', () => {
    render(<RadioGroup name="type" options={options} />)
    expect(screen.getByRole('radio', { name: '예약 송금' })).toHaveAccessibleDescription('원하는 날짜에 보내요')
  })

  it('비활성 옵션은 선택되지 않는다', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<RadioGroup name="type" options={options} onChange={onChange} />)
    const auto = screen.getByRole('radio', { name: '자동 이체' })
    expect(auto).toBeDisabled()
    await user.click(screen.getByText('자동 이체'))
    expect(onChange).not.toHaveBeenCalled()
    expect(auto).not.toBeChecked()
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(<RadioGroup name="type" label="송금 방식" options={options} defaultValue="now" />)
    expect(await axeViolations(container)).toEqual([])
  })
})
