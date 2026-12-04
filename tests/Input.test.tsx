import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Input } from '@/components/fds/Input'
import { axeViolations } from './axe'

describe('Input', () => {
  it('label로 이름이 붙고 입력을 받는다', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Input label="받는 분" onChange={onChange} />)
    const input = screen.getByRole('textbox', { name: '받는 분' })
    await user.type(input, '김토스')
    expect(input).toHaveValue('김토스')
    expect(onChange).toHaveBeenCalledTimes(3)
  })

  it('helperText가 보조 설명으로 연결된다', () => {
    render(<Input label="계좌번호" helperText="- 없이 숫자만 입력하세요" />)
    const input = screen.getByRole('textbox', { name: '계좌번호' })
    expect(input).toHaveAccessibleDescription('- 없이 숫자만 입력하세요')
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('errorText가 있으면 aria-invalid와 alert로 알린다', () => {
    render(<Input label="계좌번호" helperText="숫자만" errorText="계좌번호를 확인해주세요" />)
    const input = screen.getByRole('textbox', { name: '계좌번호' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('계좌번호를 확인해주세요')
    expect(screen.getByRole('alert')).toHaveTextContent('계좌번호를 확인해주세요')
  })

  it('status="error"만으로도 aria-invalid가 붙는다', () => {
    render(<Input label="금액" status="error" />)
    expect(screen.getByRole('textbox', { name: '금액' })).toHaveAttribute('aria-invalid', 'true')
  })

  it('직접 넘긴 aria-describedby와 helperText를 함께 연결한다', () => {
    render(
      <>
        <p id="extra">수수료 무료</p>
        <Input label="금액" helperText="최대 100만원" aria-describedby="extra" />
      </>
    )
    expect(screen.getByRole('textbox', { name: '금액' })).toHaveAccessibleDescription('수수료 무료 최대 100만원')
  })

  it('prefix·suffix는 읽히지 않는다', () => {
    render(<Input label="금액" prefix="₩" suffix="원" />)
    expect(screen.getByText('₩')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('원')).toHaveAttribute('aria-hidden', 'true')
  })

  it('id와 ref를 전달한다', () => {
    const ref = createRef<HTMLInputElement>()
    render(<Input ref={ref} id="amount" label="금액" />)
    expect(ref.current).toBe(screen.getByRole('textbox', { name: '금액' }))
    expect(ref.current).toHaveAttribute('id', 'amount')
  })

  it('disabled면 입력할 수 없다', async () => {
    const user = userEvent.setup()
    render(<Input label="금액" disabled />)
    const input = screen.getByRole('textbox', { name: '금액' })
    await user.type(input, '1000')
    expect(input).toHaveValue('')
    expect(input).toBeDisabled()
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(
      <div>
        <Input label="받는 분" helperText="실명을 입력하세요" />
        <Input label="계좌번호" errorText="계좌번호를 확인해주세요" prefix="#" />
      </div>
    )
    expect(await axeViolations(container)).toEqual([])
  })
})
