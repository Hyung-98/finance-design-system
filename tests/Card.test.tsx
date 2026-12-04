import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/fds/Card'
import { axeViolations } from './axe'

describe('Card', () => {
  it('onClick이 없으면 일반 영역으로 렌더링한다', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>입출금 통장</CardTitle>
          <CardDescription>잔액 1,250,000원</CardDescription>
        </CardHeader>
        <CardFooter>최근 거래 3건</CardFooter>
      </Card>
    )
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: '입출금 통장' })).toBeInTheDocument()
    expect(screen.getByText('잔액 1,250,000원').tagName).toBe('P')
  })

  it('onClick이 있으면 type="button" 버튼으로 렌더링한다', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Card onClick={onClick}>적금 상세 보기</Card>)
    const button = screen.getByRole('button', { name: '적금 상세 보기' })
    expect(button).toHaveAttribute('type', 'button')
    await user.click(button)
    button.focus()
    await user.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('폼 안에서 눌러도 제출하지 않는다', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Card onClick={() => {}}>계좌 선택</Card>
      </form>
    )
    await user.click(screen.getByRole('button', { name: '계좌 선택' }))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('className을 덧붙인다', () => {
    const { container } = render(<Card className="custom">내용</Card>)
    expect(container.firstElementChild).toHaveClass('custom')
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(
      <div>
        <Card>
          <CardTitle>입출금 통장</CardTitle>
        </Card>
        <Card onClick={() => {}}>적금 상세 보기</Card>
      </div>
    )
    expect(await axeViolations(container)).toEqual([])
  })
})
