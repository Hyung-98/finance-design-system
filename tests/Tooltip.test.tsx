import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Tooltip } from '@/components/fds/Tooltip'

describe('Tooltip', () => {
  it('포커스하면 표시되고 트리거와 aria-describedby로 연결된다', async () => {
    const user = userEvent.setup()
    render(
      <Tooltip content="계좌 설정">
        <button aria-label="설정">⚙</button>
      </Tooltip>
    )
    const trigger = screen.getByRole('button', { name: '설정' })
    expect(trigger).not.toHaveAttribute('aria-describedby')
    await user.tab()
    expect(await screen.findByRole('tooltip')).toHaveTextContent('계좌 설정')
    expect(trigger).toHaveAccessibleDescription('계좌 설정')
  })

  it('기존 aria-describedby를 유지하고 툴팁 id를 덧붙인다', async () => {
    const user = userEvent.setup()
    render(
      <>
        <p id="hint">추가 안내</p>
        <Tooltip content="툴팁 내용">
          <button aria-describedby="hint">버튼</button>
        </Tooltip>
      </>
    )
    await user.tab()
    await screen.findByRole('tooltip')
    expect(screen.getByRole('button')).toHaveAccessibleDescription('추가 안내 툴팁 내용')
  })

  it('Escape로 닫히고 포커스는 트리거에 남는다', async () => {
    const user = userEvent.setup()
    render(
      <Tooltip content="툴팁">
        <button>트리거</button>
      </Tooltip>
    )
    await user.tab()
    await screen.findByRole('tooltip')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '트리거' })).toHaveFocus()
  })

  it('마우스를 올리면 표시되고 벗어나면 사라진다', async () => {
    const user = userEvent.setup()
    render(
      <Tooltip content="툴팁">
        <button>트리거</button>
      </Tooltip>
    )
    await user.hover(screen.getByRole('button'))
    expect(await screen.findByRole('tooltip')).toBeInTheDocument()
    await user.unhover(screen.getByRole('button'))
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })
})
