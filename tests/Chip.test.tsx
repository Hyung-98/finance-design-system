import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Chip, ChipGroup } from '@/components/fds/Chip'
import { axeViolations } from './axe'

const options = [
  { value: 'deposit', label: '입금' },
  { value: 'withdraw', label: '출금' },
  { value: 'transfer', label: '이체', disabled: true },
]

function Controlled({ multiple = true, onChange }: { multiple?: boolean; onChange?: (v: string[]) => void }) {
  const [value, setValue] = useState<string[]>([])
  return (
    <ChipGroup
      options={options}
      value={value}
      multiple={multiple}
      onChange={(v) => {
        setValue(v)
        onChange?.(v)
      }}
    />
  )
}

describe('Chip', () => {
  it('filter 칩은 aria-pressed로 선택 상태를 알린다', () => {
    const { rerender } = render(<Chip>입금</Chip>)
    expect(screen.getByRole('button', { name: '입금' })).toHaveAttribute('aria-pressed', 'false')
    rerender(<Chip selected>입금</Chip>)
    expect(screen.getByRole('button', { name: '입금' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('클릭하면 onClick이 호출되고, disabled면 호출되지 않는다', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const { rerender } = render(<Chip onClick={onClick}>입금</Chip>)
    await user.click(screen.getByRole('button', { name: '입금' }))
    expect(onClick).toHaveBeenCalledTimes(1)
    rerender(<Chip onClick={onClick} disabled>입금</Chip>)
    await user.click(screen.getByRole('button', { name: '입금' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('tag 칩의 제거 버튼은 칩 이름을 포함한 이름을 갖고 onRemove를 호출한다', async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()
    render(<Chip variant="tag" onRemove={onRemove}>적금</Chip>)
    await user.click(screen.getByRole('button', { name: '적금 제거' }))
    expect(onRemove).toHaveBeenCalledTimes(1)
  })

  it('removeLabel로 제거 버튼 이름을 직접 지정할 수 있다', () => {
    render(
      <Chip variant="tag" onRemove={() => {}} removeLabel="필터 삭제">
        <strong>적금</strong>
      </Chip>
    )
    expect(screen.getByRole('button', { name: '필터 삭제' })).toBeInTheDocument()
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(
      <div>
        <Chip selected>입금</Chip>
        <Chip variant="tag" onRemove={() => {}}>적금</Chip>
      </div>
    )
    expect(await axeViolations(container)).toEqual([])
  })
})

describe('ChipGroup', () => {
  it('multiple이면 여러 개를 선택하고 다시 누르면 해제한다', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} />)
    await user.click(screen.getByRole('button', { name: '입금' }))
    await user.click(screen.getByRole('button', { name: '출금' }))
    expect(onChange).toHaveBeenLastCalledWith(['deposit', 'withdraw'])
    await user.click(screen.getByRole('button', { name: '입금' }))
    expect(onChange).toHaveBeenLastCalledWith(['withdraw'])
    expect(screen.getByRole('button', { name: '출금' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('single이면 하나만 선택된다', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Controlled multiple={false} onChange={onChange} />)
    await user.click(screen.getByRole('button', { name: '입금' }))
    await user.click(screen.getByRole('button', { name: '출금' }))
    expect(onChange).toHaveBeenLastCalledWith(['withdraw'])
    expect(screen.getByRole('button', { name: '입금' })).toHaveAttribute('aria-pressed', 'false')
    await user.click(screen.getByRole('button', { name: '출금' }))
    expect(onChange).toHaveBeenLastCalledWith([])
  })

  it('비활성 옵션은 선택할 수 없다', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} />)
    await user.click(screen.getByRole('button', { name: '이체' }))
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: '이체' })).toBeDisabled()
  })

  it('group 역할과 이름을 갖는다', () => {
    render(<ChipGroup options={options} aria-label="거래 유형" />)
    expect(screen.getByRole('group', { name: '거래 유형' })).toBeInTheDocument()
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(<ChipGroup options={options} value={['deposit']} aria-label="거래 유형" />)
    expect(await axeViolations(container)).toEqual([])
  })
})
