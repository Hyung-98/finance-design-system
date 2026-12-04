import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Accordion } from '@/components/fds/Accordion'
import { axeViolations } from './axe'

const items = [
  { value: 'fee', trigger: '수수료가 있나요?', content: '송금 수수료는 무료입니다.' },
  { value: 'limit', trigger: '한도는 얼마인가요?', content: '하루 1,000만 원입니다.' },
  { value: 'closed', trigger: '해지 안내', content: '준비 중', disabled: true },
  { value: 'time', trigger: '언제 입금되나요?', content: '즉시 입금됩니다.' },
]

describe('Accordion', () => {
  it('트리거가 aria-expanded와 패널 연결을 갖는다', async () => {
    const user = userEvent.setup()
    render(<Accordion items={items} />)
    const trigger = screen.getByRole('button', { name: '수수료가 있나요?' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('region', { name: '수수료가 있나요?' })).not.toBeInTheDocument()

    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const panel = screen.getByRole('region', { name: '수수료가 있나요?' })
    expect(panel).toHaveTextContent('송금 수수료는 무료입니다.')
    expect(trigger).toHaveAttribute('aria-controls', panel.id)
  })

  it('single 모드에서는 하나만 열린다', async () => {
    const user = userEvent.setup()
    render(<Accordion items={items} defaultValue="fee" />)
    await user.click(screen.getByRole('button', { name: '한도는 얼마인가요?' }))
    expect(screen.getByRole('button', { name: '수수료가 있나요?' })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('button', { name: '한도는 얼마인가요?' })).toHaveAttribute('aria-expanded', 'true')
    // 다시 누르면 닫힌다
    await user.click(screen.getByRole('button', { name: '한도는 얼마인가요?' }))
    expect(screen.getByRole('button', { name: '한도는 얼마인가요?' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('multiple 모드에서는 여러 개가 함께 열린다', async () => {
    const user = userEvent.setup()
    render(<Accordion items={items} type="multiple" defaultValue={['fee']} />)
    await user.click(screen.getByRole('button', { name: '한도는 얼마인가요?' }))
    expect(screen.getByRole('button', { name: '수수료가 있나요?' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: '한도는 얼마인가요?' })).toHaveAttribute('aria-expanded', 'true')
  })

  it('비활성 항목은 열리지 않는다', async () => {
    const user = userEvent.setup()
    render(<Accordion items={items} />)
    const disabled = screen.getByRole('button', { name: '해지 안내' })
    expect(disabled).toBeDisabled()
    await user.click(disabled)
    expect(disabled).toHaveAttribute('aria-expanded', 'false')
  })

  it('위아래 방향키와 Home·End로 비활성 항목을 건너뛰며 이동한다', async () => {
    const user = userEvent.setup()
    render(<Accordion items={items} />)
    await user.click(screen.getByRole('button', { name: '한도는 얼마인가요?' }))
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: '언제 입금되나요?' })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: '수수료가 있나요?' })).toHaveFocus()
    await user.keyboard('{ArrowUp}')
    expect(screen.getByRole('button', { name: '언제 입금되나요?' })).toHaveFocus()
    await user.keyboard('{Home}')
    expect(screen.getByRole('button', { name: '수수료가 있나요?' })).toHaveFocus()
    await user.keyboard('{End}')
    expect(screen.getByRole('button', { name: '언제 입금되나요?' })).toHaveFocus()
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(<Accordion items={items} defaultValue="fee" />)
    expect(await axeViolations(container)).toEqual([])
  })
})
