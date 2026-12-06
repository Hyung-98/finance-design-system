import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AmountInput } from '@/components/fds/AmountInput'
import { axeViolations } from './axe'

describe('AmountInput', () => {
  it('입력하는 동안 쉼표를 넣고, 읽기 쉬운 금액을 설명으로 연결한다', async () => {
    const onValueChange = vi.fn()
    render(<AmountInput label="보낼 금액" onValueChange={onValueChange} />)
    const input = screen.getByLabelText('보낼 금액')
    expect(input).toHaveAttribute('inputmode', 'numeric')
    await userEvent.type(input, '1234567')
    expect(input).toHaveValue('1,234,567')
    expect(onValueChange).toHaveBeenLastCalledWith(1234567)
    expect(input).toHaveAccessibleDescription('123만 4,567원')
  })

  it('숫자가 아닌 글자와 앞자리 0을 버린다', async () => {
    render(<AmountInput label="금액" />)
    const input = screen.getByLabelText('금액')
    await userEvent.type(input, '00a5,0b0')
    expect(input).toHaveValue('500')
  })

  it('붙여넣은 "12,000원"도 숫자로 받는다', async () => {
    const onValueChange = vi.fn()
    render(<AmountInput label="금액" onValueChange={onValueChange} />)
    const input = screen.getByLabelText('금액')
    await userEvent.click(input)
    await userEvent.paste('12,000원')
    expect(input).toHaveValue('12,000')
    expect(onValueChange).toHaveBeenLastCalledWith(12000)
  })

  it('모두 지우면 null을 돌려준다', async () => {
    const onValueChange = vi.fn()
    render(<AmountInput label="금액" defaultValue={500} onValueChange={onValueChange} />)
    await userEvent.clear(screen.getByLabelText('금액'))
    expect(onValueChange).toHaveBeenLastCalledWith(null)
  })

  it('쉼표 바로 뒤에서 Backspace를 누르면 앞 숫자를 지운다', async () => {
    render(<AmountInput label="금액" defaultValue={1234} />)
    const input = screen.getByLabelText('금액') as HTMLInputElement
    await userEvent.click(input)
    input.setSelectionRange(2, 2) // "1,|234"
    await userEvent.keyboard('{Backspace}')
    expect(input).toHaveValue('234')
  })

  it('중간을 고쳐도 커서가 끝으로 튀지 않는다', async () => {
    render(<AmountInput label="금액" defaultValue={1234} />)
    const input = screen.getByLabelText('금액') as HTMLInputElement
    input.focus()
    // "1,2|34"에 5를 넣은 상태를 흉내 낸다 → "12,534", 커서는 5 뒤
    fireEvent.change(input, { target: { value: '1,2534', selectionStart: 4, selectionEnd: 4 } })
    expect(input).toHaveValue('12,534')
    expect(input.selectionStart).toBe(4)
  })

  it('최대 금액을 넘으면 오류를 보여준다', async () => {
    render(<AmountInput label="금액" max={1000000} defaultValue={2000000} />)
    expect(screen.getByRole('alert')).toHaveTextContent('최대 1,000,000원까지 입력할 수 있어요')
    expect(screen.getByLabelText('금액')).toHaveAttribute('aria-invalid', 'true')
  })

  it('빠른 입력 버튼은 금액을 더한다', async () => {
    const onValueChange = vi.fn()
    render(<AmountInput label="금액" quickAmounts={[10000, 50000]} onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole('button', { name: '+1만원 더하기' }))
    await userEvent.click(screen.getByRole('button', { name: '+5만원 더하기' }))
    expect(screen.getByLabelText('금액')).toHaveValue('60,000')
    expect(screen.getByRole('button', { name: '+1만원 더하기' })).toHaveTextContent('+1만')
  })

  it('name을 주면 쉼표 없는 숫자를 폼으로 제출한다', async () => {
    const { container } = render(
      <form>
        <AmountInput label="금액" name="amount" defaultValue={1500} />
      </form>
    )
    const form = container.querySelector('form') as HTMLFormElement
    expect(new FormData(form).get('amount')).toBe('1500')
    expect(screen.getByLabelText('금액')).not.toHaveAttribute('name')
  })

  it('disabled면 폼 제출에서 빠진다', () => {
    const { container } = render(
      <form>
        <AmountInput label="금액" name="amount" defaultValue={1500} disabled />
      </form>
    )
    const form = container.querySelector('form') as HTMLFormElement
    expect(new FormData(form).has('amount')).toBe(false)
  })

  it('controlled로 쓸 수 있다', () => {
    const { rerender } = render(<AmountInput label="금액" value={3000} onValueChange={() => {}} />)
    expect(screen.getByLabelText('금액')).toHaveValue('3,000')
    rerender(<AmountInput label="금액" value={null} onValueChange={() => {}} />)
    expect(screen.getByLabelText('금액')).toHaveValue('')
  })

  it('axe 위반이 없다', async () => {
    const { container } = render(<AmountInput label="금액" defaultValue={12000} quickAmounts={[10000]} max={5000} />)
    expect(await axeViolations(container)).toEqual([])
  })
})
