import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '@/components/fds/Button'
import { axeViolations } from './axe'

describe('Button', () => {
  it('loading이면 비활성화되고 aria-busy가 설정된다', () => {
    render(<Button loading>저장</Button>)
    const button = screen.getByRole('button', { name: '저장' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
  })

  it('기본 type은 button이라 폼 안에서 눌러도 제출하지 않는다', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Button>금액 초기화</Button>
      </form>
    )
    const button = screen.getByRole('button', { name: '금액 초기화' })
    expect(button).toHaveAttribute('type', 'button')
    await user.click(button)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('type="submit"을 명시하면 폼을 제출한다', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit">송금하기</Button>
      </form>
    )
    await user.click(screen.getByRole('button', { name: '송금하기' }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(<Button>확인</Button>)
    expect(await axeViolations(container)).toEqual([])
  })
})
