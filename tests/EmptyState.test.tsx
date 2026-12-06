import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Button } from '@/components/fds/Button'
import { EmptyState } from '@/components/fds/EmptyState'
import { Result } from '@/components/fds/Result'
import { axeViolations } from './axe'

describe('EmptyState', () => {
  it('제목을 제목 태그로, 아이콘은 장식으로 렌더링한다', () => {
    const { container } = render(
      <EmptyState
        icon={<svg />}
        title="거래 내역이 없어요"
        description="다른 기간을 선택해 보세요."
        action={<Button size="sm">기간 바꾸기</Button>}
      />
    )
    expect(screen.getByRole('heading', { level: 3, name: '거래 내역이 없어요' })).toBeInTheDocument()
    expect(container.querySelector('svg')?.parentElement).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('button', { name: '기간 바꾸기' })).toBeInTheDocument()
  })

  it('titleAs로 제목 수준을 바꾼다', () => {
    render(<EmptyState title="알림이 없어요" titleAs="h2" />)
    expect(screen.getByRole('heading', { level: 2, name: '알림이 없어요' })).toBeInTheDocument()
  })

  it('axe 위반이 없다', async () => {
    const { container } = render(<EmptyState icon={<svg />} title="검색 결과가 없어요" description="검색어를 확인해 주세요." />)
    expect(await axeViolations(container)).toEqual([])
  })
})

describe('Result', () => {
  it('제목·설명·상세·버튼을 보여준다', () => {
    render(
      <Result
        title="30,000원을 보냈어요"
        description="김토스님 계좌로"
        actions={<Button fullWidth>확인</Button>}
      >
        <p>상세</p>
      </Result>
    )
    expect(screen.getByRole('heading', { level: 2, name: '30,000원을 보냈어요' })).toBeInTheDocument()
    expect(screen.getByText('상세')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '확인' })).toBeInTheDocument()
  })

  it('autoFocus면 제목으로 포커스를 옮기고, 기본은 옮기지 않는다', () => {
    const { unmount } = render(<Result title="송금 완료" />)
    expect(document.activeElement).toBe(document.body)
    unmount()
    render(<Result title="송금 실패" variant="error" autoFocus />)
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: '송금 실패' }))
  })

  it('axe 위반이 없다', async () => {
    const { container } = render(
      <div>
        <Result title="완료" description="설명" actions={<Button>확인</Button>} />
        <Result variant="error" title="실패" />
        <Result variant="pending" title="심사 중" />
      </div>
    )
    expect(await axeViolations(container)).toEqual([])
  })
})
