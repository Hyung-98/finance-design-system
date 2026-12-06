import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Alert } from '@/components/fds/Alert'
import { axeViolations } from './axe'

describe('Alert', () => {
  it('제목·본문을 보여주고, 종류를 보조기술용 문구로 알린다', () => {
    const { container } = render(
      <Alert variant="warning" title="이체 한도를 넘었어요">오늘 남은 한도는 50만원이에요.</Alert>
    )
    expect(container.textContent).toBe('주의: 이체 한도를 넘었어요오늘 남은 한도는 50만원이에요.')
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('기본은 라이브 리전이 아니다 (페이지와 함께 보이는 안내)', () => {
    render(<Alert>점검 안내</Alert>)
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('announce면 warning·danger는 alert, 나머지는 status로 알린다', () => {
    const { rerender } = render(<Alert variant="danger" announce>오류</Alert>)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    rerender(<Alert variant="success" announce>완료</Alert>)
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('동작 버튼과 닫기 버튼', async () => {
    const onAction = vi.fn()
    const onClose = vi.fn()
    render(
      <Alert title="본인인증이 필요해요" action={{ label: '인증하기', onClick: onAction }} onClose={onClose} />
    )
    await userEvent.click(screen.getByRole('button', { name: '인증하기' }))
    await userEvent.click(screen.getByRole('button', { name: '알림 닫기' }))
    expect(onAction).toHaveBeenCalledOnce()
    expect(onClose).toHaveBeenCalledOnce()
    for (const button of screen.getAllByRole('button')) expect(button).toHaveAttribute('type', 'button')
  })

  it('axe 위반이 없다', async () => {
    const { container } = render(
      <div>
        {(['info', 'success', 'warning', 'danger'] as const).map((v) => (
          <Alert key={v} variant={v} title="제목" action={{ label: '확인', onClick: () => {} }} onClose={() => {}}>
            본문
          </Alert>
        ))}
      </div>
    )
    expect(await axeViolations(container)).toEqual([])
  })
})
