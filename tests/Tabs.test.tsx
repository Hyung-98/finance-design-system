import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Tabs } from '@/components/fds/Tabs'
import { axeViolations } from './axe'

const items = [
  { value: 'all', label: '전체' },
  { value: 'in', label: '입금' },
  { value: 'hold', label: '보류', disabled: true },
  { value: 'out', label: '출금' },
]

function renderTabs(props: Partial<React.ComponentProps<typeof Tabs>> = {}) {
  return render(
    <Tabs items={items} {...props}>
      {(active) => <p>{active} 내역</p>}
    </Tabs>
  )
}

describe('Tabs', () => {
  it('선택된 탭만 tabIndex 0이고 연결된 패널이 보인다', () => {
    renderTabs()
    const tab = screen.getByRole('tab', { name: '전체' })
    expect(tab).toHaveAttribute('aria-selected', 'true')
    expect(tab).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('tab', { name: '입금' })).toHaveAttribute('tabindex', '-1')
    const panel = screen.getByRole('tabpanel', { name: '전체' })
    expect(panel).toHaveTextContent('all 내역')
    expect(tab).toHaveAttribute('aria-controls', panel.id)
  })

  it('클릭하면 탭이 바뀌고 onChange가 호출된다', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderTabs({ onChange })
    await user.click(screen.getByRole('tab', { name: '입금' }))
    expect(onChange).toHaveBeenCalledWith('in')
    expect(screen.getByRole('tab', { name: '입금' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel', { name: '입금' })).toHaveTextContent('in 내역')
  })

  it('방향키는 비활성 탭을 건너뛰고 양 끝에서 순환한다', async () => {
    const user = userEvent.setup()
    renderTabs({ defaultValue: 'in' })
    await user.click(screen.getByRole('tab', { name: '입금' }))
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: '출금' })).toHaveFocus()
    expect(screen.getByRole('tab', { name: '출금' })).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: '전체' })).toHaveFocus()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('tab', { name: '출금' })).toHaveFocus()
  })

  it('Home·End로 처음과 마지막 탭으로 이동한다', async () => {
    const user = userEvent.setup()
    renderTabs()
    await user.click(screen.getByRole('tab', { name: '전체' }))
    await user.keyboard('{End}')
    expect(screen.getByRole('tab', { name: '출금' })).toHaveFocus()
    await user.keyboard('{Home}')
    expect(screen.getByRole('tab', { name: '전체' })).toHaveFocus()
  })

  it('비활성 탭은 클릭해도 선택되지 않는다', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderTabs({ onChange })
    await user.click(screen.getByRole('tab', { name: '보류' }))
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole('tab', { name: '전체' })).toHaveAttribute('aria-selected', 'true')
  })

  it('제어 모드에서는 value를 따른다', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderTabs({ value: 'out', onChange })
    await user.click(screen.getByRole('tab', { name: '입금' }))
    expect(onChange).toHaveBeenCalledWith('in')
    expect(screen.getByRole('tab', { name: '출금' })).toHaveAttribute('aria-selected', 'true')
  })

  it('접근성 위반이 없다 (패널 포함·탭만 사용 모두)', async () => {
    const { container, unmount } = renderTabs()
    expect(await axeViolations(container)).toEqual([])
    unmount()
    const tabsOnly = render(<Tabs items={items} />)
    expect(await axeViolations(tabsOnly.container)).toEqual([])
  })
})
