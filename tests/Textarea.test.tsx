import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Textarea } from '@/components/fds/Textarea'
import { axeViolations } from './axe'

describe('Textarea', () => {
  it('비제어로 입력을 받고 글자 수를 센다', async () => {
    const user = userEvent.setup()
    render(<Textarea label="메모" maxLength={20} showCount defaultValue="월세" />)
    const textarea = screen.getByRole('textbox', { name: '메모' })
    expect(screen.getByText('2/20')).toBeInTheDocument()
    await user.type(textarea, ' 입금')
    expect(textarea).toHaveValue('월세 입금')
    expect(screen.getByText('5/20')).toBeInTheDocument()
  })

  it('제어 모드에서는 value를 따른다', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    function Controlled() {
      const [value, setValue] = useState('')
      return (
        <Textarea
          label="메모"
          value={value}
          maxLength={10}
          showCount
          onChange={(e) => {
            onChange(e.target.value)
            setValue(e.target.value.toUpperCase())
          }}
        />
      )
    }
    render(<Controlled />)
    await user.type(screen.getByRole('textbox', { name: '메모' }), 'ab')
    expect(screen.getByRole('textbox', { name: '메모' })).toHaveValue('AB')
    expect(onChange).toHaveBeenLastCalledWith('Ab')
    expect(screen.getByText('2/10')).toBeInTheDocument()
  })

  it('maxLength를 넘겨 입력되지 않는다', async () => {
    const user = userEvent.setup()
    render(<Textarea label="메모" maxLength={3} />)
    const textarea = screen.getByRole('textbox', { name: '메모' })
    await user.type(textarea, '12345')
    expect(textarea).toHaveValue('123')
  })

  it('errorText가 있으면 aria-invalid와 alert로 알린다', () => {
    render(<Textarea label="메모" errorText="메모를 입력해주세요" />)
    const textarea = screen.getByRole('textbox', { name: '메모' })
    expect(textarea).toHaveAttribute('aria-invalid', 'true')
    expect(textarea).toHaveAccessibleDescription('메모를 입력해주세요')
    expect(screen.getByRole('alert')).toHaveTextContent('메모를 입력해주세요')
  })

  it('직접 넘긴 aria-describedby와 helperText를 함께 연결한다', () => {
    render(
      <>
        <p id="extra">받는 분에게 표시돼요</p>
        <Textarea label="메모" helperText="20자 이내" aria-describedby="extra" />
      </>
    )
    expect(screen.getByRole('textbox', { name: '메모' })).toHaveAccessibleDescription('받는 분에게 표시돼요 20자 이내')
  })

  it('글자 수 표시는 입력할 때마다 읽히지 않도록 라이브 리전이 아니다', () => {
    render(<Textarea label="메모" maxLength={20} showCount />)
    expect(screen.getByText('0/20')).not.toHaveAttribute('aria-live')
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(
      <div>
        <Textarea label="메모" helperText="20자 이내" maxLength={20} showCount />
        <Textarea label="사유" errorText="사유를 입력해주세요" />
      </div>
    )
    expect(await axeViolations(container)).toEqual([])
  })
})
