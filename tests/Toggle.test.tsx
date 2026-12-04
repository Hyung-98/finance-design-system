import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Toggle } from '@/components/fds/Toggle'
import { axeViolations } from './axe'

describe('Toggle', () => {
  it('switch 역할로 노출되고 label로 이름이 붙는다', () => {
    render(<Toggle label="알림 받기" />)
    const sw = screen.getByRole('switch', { name: '알림 받기' })
    expect(sw).not.toBeChecked()
  })

  it('클릭과 Space 키로 켜고 끈다', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Toggle label="알림 받기" onChange={onChange} />)
    const sw = screen.getByRole('switch', { name: '알림 받기' })
    await user.click(screen.getByText('알림 받기'))
    expect(sw).toBeChecked()
    sw.focus()
    await user.keyboard(' ')
    expect(sw).not.toBeChecked()
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('description이 보조 설명으로 연결된다', () => {
    render(<Toggle label="야간 알림" description="밤 9시 이후에도 알려요" />)
    expect(screen.getByRole('switch', { name: '야간 알림' })).toHaveAccessibleDescription('밤 9시 이후에도 알려요')
  })

  it('disabled면 바뀌지 않는다', async () => {
    const user = userEvent.setup()
    render(<Toggle label="비활성" disabled defaultChecked />)
    const sw = screen.getByRole('switch', { name: '비활성' })
    await user.click(screen.getByText('비활성'))
    expect(sw).toBeChecked()
    expect(sw).toBeDisabled()
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(<Toggle label="알림 받기" description="중요 알림만" size="sm" />)
    expect(await axeViolations(container)).toEqual([])
  })
})
