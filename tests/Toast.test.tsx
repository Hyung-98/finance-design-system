import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Toast } from '@/components/fds/Toast'
import { axeViolations } from './axe'

describe('Toast', () => {
  it('기본으로 polite 라이브 리전(status)이다', () => {
    render(<Toast message="송금을 완료했어요" description="김토스님께 10,000원" />)
    const status = screen.getByRole('status')
    expect(status).toHaveAttribute('aria-live', 'polite')
    expect(status).toHaveTextContent('송금을 완료했어요')
    expect(status).toHaveTextContent('김토스님께 10,000원')
  })

  it('live={false}면 자체 라이브 리전을 만들지 않는다', () => {
    render(<Toast message="송금을 완료했어요" live={false} />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('action과 닫기 버튼이 동작한다', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    const onClose = vi.fn()
    render(<Toast message="이체를 취소했어요" action={{ label: '되돌리기', onClick: onAction }} onClose={onClose} />)
    await user.click(screen.getByRole('button', { name: '되돌리기' }))
    await user.click(screen.getByRole('button', { name: '닫기' }))
    expect(onAction).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('버튼은 type="button"이라 폼을 제출하지 않는다', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Toast message="저장했어요" action={{ label: '보기', onClick: () => {} }} onClose={() => {}} />
      </form>
    )
    expect(screen.getByRole('button', { name: '보기' })).toHaveAttribute('type', 'button')
    expect(screen.getByRole('button', { name: '닫기' })).toHaveAttribute('type', 'button')
    await user.click(screen.getByRole('button', { name: '보기' }))
    await user.click(screen.getByRole('button', { name: '닫기' }))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('변형 아이콘은 장식으로 숨긴다', () => {
    const { container } = render(<Toast message="실패했어요" variant="danger" />)
    container.querySelectorAll('svg').forEach((svg) => expect(svg).toHaveAttribute('aria-hidden', 'true'))
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(
      <div>
        <Toast message="완료" variant="success" onClose={() => {}} />
        <Toast message="경고" variant="warning" action={{ label: '확인', onClick: () => {} }} live={false} />
      </div>
    )
    expect(await axeViolations(container)).toEqual([])
  })
})
