import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Modal } from '@/components/fds/Modal'
import { axeViolations } from './axe'

function Harness({ onCloseSpy }: { onCloseSpy?: () => void }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  return (
    <>
      <button onClick={() => setOpen(true)}>열기</button>
      <Modal
        open={open}
        // 인라인 함수: 리렌더마다 새 참조가 전달되는 상황을 재현한다
        onClose={() => {
          onCloseSpy?.()
          setOpen(false)
        }}
        title="송금 확인"
        description="아래 내용을 확인해주세요."
        footer={<button>확인</button>}
      >
        <label>
          메모
          <input value={text} onChange={(e) => setText(e.target.value)} />
        </label>
      </Modal>
    </>
  )
}

describe('Modal', () => {
  it('열리면 dialog가 제목으로 레이블되고 첫 요소에 포커스된다', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: '열기' }))
    const dialog = screen.getByRole('dialog', { name: '송금 확인' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleDescription('아래 내용을 확인해주세요.')
    expect(screen.getByRole('button', { name: '닫기' })).toHaveFocus()
  })

  it('입력 중 리렌더되어도 포커스가 첫 요소로 돌아가지 않는다', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: '열기' }))
    const input = screen.getByRole('textbox', { name: '메모' })
    await user.click(input)
    await user.keyboard('안녕하세요')
    expect(input).toHaveFocus()
    expect(input).toHaveValue('안녕하세요')
  })

  it('Tab 포커스가 모달 안에서 순환한다', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: '열기' }))
    const close = screen.getByRole('button', { name: '닫기' })
    const confirm = screen.getByRole('button', { name: '확인' })
    confirm.focus()
    await user.tab()
    expect(close).toHaveFocus()
    await user.tab({ shift: true })
    expect(confirm).toHaveFocus()
  })

  it('Escape로 닫히고 연 버튼으로 포커스가 돌아간다', async () => {
    const user = userEvent.setup()
    const spy = vi.fn()
    render(<Harness onCloseSpy={spy} />)
    const opener = screen.getByRole('button', { name: '열기' })
    await user.click(opener)
    await user.keyboard('{Escape}')
    expect(spy).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(opener).toHaveFocus()
  })

  it('title이 없으면 aria-label로 이름을 붙이고, title이 있으면 title이 우선한다', () => {
    const { rerender } = render(
      <Modal open onClose={() => {}} aria-label="계좌 메뉴">
        <button type="button">계좌 정보 보기</button>
      </Modal>
    )
    expect(screen.getByRole('dialog', { name: '계좌 메뉴' })).toBeInTheDocument()
    rerender(
      <Modal open onClose={() => {}} title="송금 확인" aria-label="계좌 메뉴">
        <button type="button">확인</button>
      </Modal>
    )
    expect(screen.getByRole('dialog', { name: '송금 확인' })).not.toHaveAttribute('aria-label')
  })

  it('접근성 위반이 없다', async () => {
    const user = userEvent.setup()
    const { container } = render(<Harness />)
    await user.click(screen.getByRole('button', { name: '열기' }))
    expect(await axeViolations(container)).toEqual([])
  })
})
