import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Amount } from '@/components/fds/Amount'
import { List, ListRow } from '@/components/fds/ListRow'
import { axeViolations } from './axe'

describe('List', () => {
  it('이름이 있는 목록으로 항목 수를 알린다', () => {
    render(
      <List aria-label="최근 거래 내역">
        <ListRow title="스타벅스" />
        <ListRow title="월급" />
      </List>
    )
    const list = screen.getByRole('list', { name: '최근 거래 내역' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(2)
  })
})

describe('ListRow', () => {
  it('제목·설명·오른쪽 값을 보여주고, 상호작용이 없으면 화살표가 없다', () => {
    const { container } = render(
      <List>
        <ListRow
          title="스타벅스 강남점"
          description="카페 · 12:30"
          trailing={<Amount value={-5800} variant="change" />}
          trailingDescription="잔액 1,244,200원"
        />
      </List>
    )
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByText('스타벅스 강남점')).toBeInTheDocument()
    expect(screen.getByText('카페 · 12:30')).toBeInTheDocument()
    expect(screen.getByText('-5,800원')).toBeInTheDocument()
    expect(screen.getByText('잔액 1,244,200원')).toBeInTheDocument()
    expect(container.querySelector('svg')).toBeNull()
  })

  it('onClick이 있으면 type="button" 버튼이 되고 행 내용이 이름이 된다', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <List>
        <ListRow title="입출금 통장" description="토스뱅크" trailing="1,250,000원" onClick={onClick} />
      </List>
    )
    const button = screen.getByRole('button', { name: /입출금 통장.*1,250,000원/ })
    expect(button).toHaveAttribute('type', 'button')
    await user.click(button)
    button.focus()
    await user.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('href가 있으면 링크가 되고 화살표는 장식으로 숨긴다', () => {
    const { container } = render(
      <List>
        <ListRow title="이체 한도 변경" href="/settings/limit" />
      </List>
    )
    expect(screen.getByRole('link', { name: '이체 한도 변경' })).toHaveAttribute('href', '/settings/limit')
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('chevron={false}로 화살표를 끌 수 있다', () => {
    const { container } = render(
      <List>
        <ListRow title="계좌 해지" onClick={() => {}} chevron={false} />
      </List>
    )
    expect(container.querySelector('svg')).toBeNull()
  })

  it('disabled 버튼은 누를 수 없고, disabled 링크는 이동하지 않는다', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <List>
        <ListRow title="해외 송금" onClick={onClick} disabled />
        <ListRow title="외화 통장" href="/fx" disabled />
      </List>
    )
    const button = screen.getByRole('button', { name: '해외 송금' })
    expect(button).toBeDisabled()
    await user.click(button)
    expect(onClick).not.toHaveBeenCalled()
    const link = screen.getByText('외화 통장').closest('a')
    expect(link).not.toHaveAttribute('href')
    expect(link).toHaveAttribute('aria-disabled', 'true')
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(
      <List aria-label="거래 내역" divided>
        <ListRow title="스타벅스" description="카페" trailing={<Amount value={-5800} variant="change" />} />
        <ListRow title="월급" trailing={<Amount value={3000000} variant="change" />} onClick={() => {}} />
        <ListRow title="설정" href="/settings" />
      </List>
    )
    expect(await axeViolations(container)).toEqual([])
  })
})
