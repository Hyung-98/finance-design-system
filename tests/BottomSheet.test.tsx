import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { BottomSheet } from '@/components/fds/BottomSheet'
import { axeViolations } from './axe'

function Harness({ onCloseSpy }: { onCloseSpy?: () => void }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  return (
    <>
      <button onClick={() => setOpen(true)}>계좌 선택</button>
      <BottomSheet
        open={open}
        // 인라인 함수: 리렌더마다 새 참조가 전달되는 상황을 재현한다
        onClose={() => {
          onCloseSpy?.()
          setOpen(false)
        }}
        title="받는 계좌"
        description="송금할 계좌를 골라주세요."
        footer={<button>선택 완료</button>}
      >
        <label>
          검색
          <input value={text} onChange={(e) => setText(e.target.value)} />
        </label>
      </BottomSheet>
    </>
  )
}

async function openSheet() {
  const user = userEvent.setup()
  render(<Harness />)
  await user.click(screen.getByRole('button', { name: '계좌 선택' }))
  return user
}

describe('BottomSheet', () => {
  it('닫혀 있으면 아무것도 렌더링하지 않는다', () => {
    render(<Harness />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('열리면 제목·설명으로 레이블된 모달 dialog가 되고 첫 요소에 포커스된다', async () => {
    await openSheet()
    const dialog = screen.getByRole('dialog', { name: '받는 계좌' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleDescription('송금할 계좌를 골라주세요.')
    expect(screen.getByRole('textbox', { name: '검색' })).toHaveFocus()
  })

  it('열려 있는 동안 body 스크롤을 막고 닫히면 되돌린다', async () => {
    const user = await openSheet()
    expect(document.body.style.overflow).toBe('hidden')
    await user.keyboard('{Escape}')
    expect(document.body.style.overflow).toBe('')
  })

  it('입력 중 리렌더되어도 포커스를 잃지 않는다', async () => {
    const user = await openSheet()
    await user.keyboard('국민')
    const input = screen.getByRole('textbox', { name: '검색' })
    expect(input).toHaveFocus()
    expect(input).toHaveValue('국민')
  })

  it('Tab 포커스가 시트 안에서 순환한다', async () => {
    const user = await openSheet()
    const input = screen.getByRole('textbox', { name: '검색' })
    const done = screen.getByRole('button', { name: '선택 완료' })
    await user.tab()
    expect(done).toHaveFocus()
    await user.tab()
    expect(input).toHaveFocus()
    await user.tab({ shift: true })
    expect(done).toHaveFocus()
  })

  it('ESC로 닫히고 여는 버튼으로 포커스가 돌아간다', async () => {
    const onCloseSpy = vi.fn()
    const user = userEvent.setup()
    render(<Harness onCloseSpy={onCloseSpy} />)
    const opener = screen.getByRole('button', { name: '계좌 선택' })
    await user.click(opener)
    await user.keyboard('{Escape}')
    expect(onCloseSpy).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(opener).toHaveFocus()
  })

  it('title이 없으면 aria-label로 이름을 붙이고, title이 있으면 title이 우선한다', () => {
    const { rerender } = render(
      <BottomSheet open onClose={() => {}} aria-label="계좌 메뉴">
        <button type="button">계좌 정보 보기</button>
      </BottomSheet>
    )
    expect(screen.getByRole('dialog', { name: '계좌 메뉴' })).toBeInTheDocument()
    rerender(
      <BottomSheet open onClose={() => {}} title="송금 확인" aria-label="계좌 메뉴">
        <button type="button">확인</button>
      </BottomSheet>
    )
    expect(screen.getByRole('dialog', { name: '송금 확인' })).not.toHaveAttribute('aria-label')
  })

  it('접근성 위반이 없다', async () => {
    await openSheet()
    expect(await axeViolations(document.body)).toEqual([])
  })
})
