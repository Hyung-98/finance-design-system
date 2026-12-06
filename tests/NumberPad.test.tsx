import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { NumberPad } from '@/components/fds/NumberPad'
import { PinInput } from '@/components/fds/PinInput'
import { useState } from 'react'
import { axeViolations } from './axe'

const digitLabels = (group: HTMLElement) =>
  within(group).getAllByRole('button').map((b) => b.textContent).filter((t) => /^\d$/.test(t ?? ''))

describe('NumberPad', () => {
  it('숫자·지우기 키를 누르면 콜백을 부른다', async () => {
    const onDigit = vi.fn()
    const onDelete = vi.fn()
    render(<NumberPad onDigit={onDigit} onDelete={onDelete} />)
    const pad = screen.getByRole('group', { name: '숫자 키패드' })
    expect(digitLabels(pad)).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'])
    await userEvent.click(screen.getByRole('button', { name: '7' }))
    await userEvent.click(screen.getByRole('button', { name: '지우기' }))
    expect(onDigit).toHaveBeenCalledWith('7')
    expect(onDelete).toHaveBeenCalledOnce()
  })

  it('extraKey로 "00" 또는 전체 삭제 키를 둔다', async () => {
    const onDigit = vi.fn()
    const onClear = vi.fn()
    const { rerender } = render(<NumberPad onDigit={onDigit} onDelete={() => {}} extraKey="doubleZero" />)
    await userEvent.click(screen.getByRole('button', { name: '00' }))
    expect(onDigit).toHaveBeenCalledWith('00')
    rerender(<NumberPad onDigit={onDigit} onDelete={() => {}} extraKey="clear" onClear={onClear} />)
    await userEvent.click(screen.getByRole('button', { name: '전체 삭제' }))
    expect(onClear).toHaveBeenCalledOnce()
  })

  it('shuffle이면 0~9를 한 번씩 담은 채로 배치를 섞는다', () => {
    const orders = new Set<string>()
    for (let i = 0; i < 5; i++) {
      const { unmount } = render(<NumberPad onDigit={() => {}} onDelete={() => {}} shuffle />)
      const digits = digitLabels(screen.getByRole('group'))
      expect([...digits].sort()).toEqual(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'])
      orders.add(digits.join(''))
      unmount()
    }
    // 10! 가지 중 다섯 번 모두 기본 배치일 확률은 무시할 만하다.
    expect([...orders].some((o) => o !== '1234567890')).toBe(true)
  })

  it('axe 위반이 없다', async () => {
    const { container } = render(<NumberPad onDigit={() => {}} onDelete={() => {}} extraKey="clear" onClear={() => {}} />)
    expect(await axeViolations(container)).toEqual([])
  })
})

function Pin({ onComplete = () => {}, errorText }: { onComplete?: (v: string) => void; errorText?: string }) {
  const [value, setValue] = useState('')
  return (
    <PinInput
      label="간편 비밀번호를 입력해 주세요"
      length={4}
      value={value}
      onChange={setValue}
      onComplete={onComplete}
      errorText={errorText}
    />
  )
}

describe('PinInput', () => {
  it('입력한 숫자는 보여주지 않고 진행 상황만 알린다', async () => {
    render(<Pin />)
    expect(screen.getByRole('group', { name: '간편 비밀번호를 입력해 주세요' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '3' }))
    await userEvent.click(screen.getByRole('button', { name: '8' }))
    expect(screen.getByText('4자리 중 2자리 입력됨')).toBeInTheDocument()
    expect(document.body.textContent).not.toContain('38')
  })

  it('마지막 자리에서 onComplete를 한 번 부르고 더 받지 않는다', async () => {
    const onComplete = vi.fn()
    render(<Pin onComplete={onComplete} />)
    for (const d of ['1', '2', '3', '4', '5']) await userEvent.click(screen.getByRole('button', { name: d }))
    expect(onComplete).toHaveBeenCalledExactlyOnceWith('1234')
    expect(screen.getByText('4자리 중 4자리 입력됨')).toBeInTheDocument()
  })

  it('지우기·전체 삭제와 하드웨어 키보드 입력', async () => {
    render(<Pin />)
    await userEvent.click(screen.getByRole('button', { name: '1' }))
    await userEvent.keyboard('29')
    expect(screen.getByText('4자리 중 3자리 입력됨')).toBeInTheDocument()
    await userEvent.keyboard('{Backspace}')
    expect(screen.getByText('4자리 중 2자리 입력됨')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '전체 삭제' }))
    expect(screen.getByText('4자리 중 0자리 입력됨')).toBeInTheDocument()
  })

  it('오류 문구를 alert로 알리고 그룹 설명에 연결한다', () => {
    render(<Pin errorText="비밀번호가 맞지 않아요 (1/5)" />)
    expect(screen.getByRole('alert')).toHaveTextContent('비밀번호가 맞지 않아요 (1/5)')
    expect(screen.getByRole('group', { name: '간편 비밀번호를 입력해 주세요' })).toHaveAccessibleDescription(
      '비밀번호가 맞지 않아요 (1/5)'
    )
  })

  it('axe 위반이 없다', async () => {
    const { container } = render(<Pin errorText="오류" />)
    expect(await axeViolations(container)).toEqual([])
  })
})
