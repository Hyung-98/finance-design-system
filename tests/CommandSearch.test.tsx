import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CommandSearch } from '@/components/layout/CommandSearch'
import { axeViolations } from './axe'

const push = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))

async function openSearch() {
  const user = userEvent.setup()
  render(<CommandSearch />)
  await user.keyboard('{Control>}k{/Control}')
  const input = await screen.findByRole('combobox', { name: '문서 검색' })
  // 열린 뒤 입력창으로 포커스가 옮겨지면 바로 입력할 수 있다.
  await waitFor(() => expect(input).toHaveFocus())
  return { user, input }
}

describe('CommandSearch', () => {
  beforeEach(() => push.mockClear())

  it('Ctrl+K로 열리고 입력창이 결과 목록을 제어하는 콤보박스다', async () => {
    const { input } = await openSearch()
    expect(screen.getByRole('dialog', { name: '검색' })).toBeInTheDocument()
    const listbox = screen.getByRole('listbox', { name: '검색 결과' })
    expect(input).toHaveAttribute('aria-controls', listbox.id)
    expect(input).toHaveAttribute('aria-expanded', 'true')
  })

  it('화살표로 활성 항목을 옮기고 aria-activedescendant로 알린다', async () => {
    const { user, input } = await openSearch()
    const options = screen.getAllByRole('option')
    expect(input).toHaveAttribute('aria-activedescendant', options[0].id)
    expect(options[0]).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{ArrowDown}')
    expect(input).toHaveAttribute('aria-activedescendant', options[1].id)
    expect(options[1]).toHaveAttribute('aria-selected', 'true')
    expect(options[0]).toHaveAttribute('aria-selected', 'false')
  })

  it('Enter로 활성 항목 페이지로 이동하고 닫힌다', async () => {
    const { user } = await openSearch()
    await user.keyboard('button')
    const option = screen.getAllByRole('option')[0]
    expect(option).toHaveTextContent('Button')
    await user.keyboard('{Enter}')
    expect(push).toHaveBeenCalledWith('/components/button')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('항목을 클릭해도 이동한다', async () => {
    const { user } = await openSearch()
    await user.keyboard('modal')
    await user.click(screen.getAllByRole('option')[0])
    expect(push).toHaveBeenCalledWith('/components/modal')
  })

  it('결과가 없으면 목록 대신 상태 메시지를 보여준다', async () => {
    const { user, input } = await openSearch()
    await user.keyboard('없는검색어')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('"없는검색어"에 대한 결과가 없습니다')
    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(input).not.toHaveAttribute('aria-controls')
    expect(input).not.toHaveAttribute('aria-activedescendant')
  })

  it('Esc로 닫힌다', async () => {
    const { user } = await openSearch()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('접근성 위반이 없다', async () => {
    await openSearch()
    expect(await axeViolations(document.body)).toEqual([])
  })
})

describe('CommandSearch 검색 대상', () => {
  it('검색 결과에 같은 페이지가 중복되지 않고 검색어와 맞는 항목만 남는다', async () => {
    const { user } = await openSearch()
    const hrefs = screen.getAllByRole('option').map((o) => o.textContent)
    expect(new Set(hrefs).size).toBe(hrefs.length)
    await user.keyboard('button')
    const options = screen.getAllByRole('option')
    expect(options).toHaveLength(1)
    expect(options[0]).toHaveTextContent('Button')
  })
})
