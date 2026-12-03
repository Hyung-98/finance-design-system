import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Select, type SelectOption } from '@/components/fds/Select'
import { axeViolations } from './axe'

const options: SelectOption[] = [
  { value: 'a', label: 'A은행', disabled: true },
  { value: 'b', label: 'B은행' },
  { value: 'c', label: 'C은행', disabled: true },
  { value: 'd', label: 'D은행' },
  { value: 'e', label: 'E은행', disabled: true },
]

/** aria-activedescendant가 가리키는 옵션의 텍스트 */
const activeOption = () => {
  const id = screen.getByRole('combobox').getAttribute('aria-activedescendant')
  return id ? document.getElementById(id)?.textContent : null
}

describe('Select', () => {
  it('label로 combobox를 찾을 수 있다', () => {
    render(<Select label="은행" options={options} />)
    expect(screen.getByRole('combobox', { name: '은행' })).toBeInTheDocument()
  })

  it('키보드 이동 시 disabled 옵션을 건너뛴다', async () => {
    const user = userEvent.setup()
    render(<Select label="은행" options={options} />)
    await user.tab()
    await user.keyboard('{ArrowDown}')
    expect(activeOption()).toBe('B은행') // 첫 옵션(A)은 disabled
    await user.keyboard('{ArrowDown}')
    expect(activeOption()).toBe('D은행') // C 건너뜀
    await user.keyboard('{ArrowDown}')
    expect(activeOption()).toBe('D은행') // 마지막(E)은 disabled → 유지
    await user.keyboard('{Home}')
    expect(activeOption()).toBe('B은행')
    await user.keyboard('{End}')
    expect(activeOption()).toBe('D은행')
  })

  it('Enter로 선택하면 onChange가 호출되고 목록이 닫히며 포커스가 트리거에 남는다', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Select label="은행" options={options} onChange={onChange} />)
    const combobox = screen.getByRole('combobox')
    await user.tab()
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    expect(onChange).toHaveBeenCalledWith('d')
    expect(combobox).toHaveAttribute('aria-expanded', 'false')
    expect(combobox).toHaveFocus()
    expect(combobox).toHaveTextContent('D은행')
  })

  it('마우스로 선택해도 트리거 포커스가 유지된다', async () => {
    const user = userEvent.setup()
    render(<Select label="은행" options={options} />)
    await user.click(screen.getByRole('combobox'))
    await user.click(screen.getByRole('option', { name: 'B은행' }))
    expect(screen.getByRole('combobox')).toHaveFocus()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('Tab을 누르면 목록이 닫히고 다음 요소로 포커스가 이동한다', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Select label="은행" options={options} />
        <button>다음</button>
      </>
    )
    await user.tab()
    await user.keyboard('{ArrowDown}')
    await user.tab()
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('button', { name: '다음' })).toHaveFocus()
  })

  it('Escape로 닫힌다', async () => {
    const user = userEvent.setup()
    render(<Select label="은행" options={options} />)
    await user.tab()
    await user.keyboard('{ArrowDown}{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('controlled 모드에서 value를 따른다', async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [v, setV] = useState('b')
      return <Select label="은행" options={options} value={v} onChange={setV} />
    }
    render(<Controlled />)
    expect(screen.getByRole('combobox')).toHaveTextContent('B은행')
    await user.click(screen.getByRole('combobox'))
    await user.click(screen.getByRole('option', { name: 'D은행' }))
    expect(screen.getByRole('combobox')).toHaveTextContent('D은행')
  })

  it('errorText가 있으면 aria-invalid와 설명이 연결된다', () => {
    render(<Select label="은행" options={options} errorText="은행을 선택해주세요" />)
    const combobox = screen.getByRole('combobox')
    expect(combobox).toHaveAttribute('aria-invalid', 'true')
    expect(combobox).toHaveAccessibleDescription('은행을 선택해주세요')
  })

  it('열린 상태에서 접근성 위반이 없다', async () => {
    const user = userEvent.setup()
    const { container } = render(<Select label="은행" options={options} helperText="주거래 은행" />)
    await user.click(screen.getByRole('combobox'))
    expect(await axeViolations(container)).toEqual([])
  })
})
