import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Checkbox } from '@/components/fds/Checkbox'
import { axeViolations } from './axe'

describe('Checkbox', () => {
  it('label로 이름이 붙고 클릭하면 체크된다', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Checkbox label="약관 동의" onChange={onChange} />)
    const box = screen.getByRole('checkbox', { name: '약관 동의' })
    await user.click(screen.getByText('약관 동의'))
    expect(box).toBeChecked()
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('description이 보조 설명으로 연결된다', () => {
    render(<Checkbox label="마케팅 수신" description="혜택 소식을 받아요" />)
    expect(screen.getByRole('checkbox', { name: '마케팅 수신' })).toHaveAccessibleDescription('혜택 소식을 받아요')
  })

  it('indeterminate이면 부분 선택 상태가 되고, 해제하면 돌아온다', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { rerender } = render(<Checkbox label="전체 선택" indeterminate readOnly />)
    const box = screen.getByRole('checkbox', { name: '전체 선택' })
    expect(box).toBePartiallyChecked()
    expect(box).not.toHaveAttribute('indeterminate')
    rerender(<Checkbox label="전체 선택" indeterminate={false} readOnly />)
    expect(box).not.toBePartiallyChecked()
    // DOM에 알 수 없는 속성을 넘겨 React 경고가 나면 안 된다
    expect(errorSpy).not.toHaveBeenCalled()
    errorSpy.mockRestore()
  })

  it('indeterminate와 함께 전달한 ref도 input을 가리킨다', () => {
    const ref = createRef<HTMLInputElement>()
    render(<Checkbox ref={ref} label="전체 선택" indeterminate readOnly />)
    expect(ref.current).toBe(screen.getByRole('checkbox'))
  })

  it('disabled면 클릭해도 바뀌지 않는다', async () => {
    const user = userEvent.setup()
    render(<Checkbox label="비활성" disabled />)
    const box = screen.getByRole('checkbox', { name: '비활성' })
    await user.click(screen.getByText('비활성'))
    expect(box).not.toBeChecked()
    expect(box).toBeDisabled()
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(
      <>
        <Checkbox label="약관 동의" description="필수 항목입니다" />
        <Checkbox label="전체 선택" indeterminate readOnly />
      </>
    )
    expect(await axeViolations(container)).toEqual([])
  })
})
