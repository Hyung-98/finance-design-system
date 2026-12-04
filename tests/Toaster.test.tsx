import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Toaster, toast } from '@/components/fds/Toaster'

const list = () => within(screen.getByRole('region', { name: '알림' })).getByRole('list')
const items = () => within(list()).queryAllByRole('listitem')

// 이 파일은 가짜 타이머를 쓴다. user-event는 RTL의 비동기 래퍼를 거치는데, 그 래퍼는
// setTimeout(0)을 기다리면서 jest 전역으로만 타이머를 진행시켜 Vitest 가짜 타이머에서
// 멈춘다. 그래서 act로 감싸진 동기 fireEvent를 사용한다.
describe('Toaster', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    act(() => toast.dismiss()) // 모듈 전역 store를 테스트마다 비운다
    vi.useRealTimers()
  })

  it('라이브 리전이 토스트보다 먼저 존재하고, 개별 토스트는 중복 라이브 리전을 만들지 않는다', () => {
    render(<Toaster />)
    expect(list()).toHaveAttribute('aria-live', 'polite')
    act(() => { toast.success('송금이 완료되었습니다.') })
    expect(items()).toHaveLength(1)
    expect(within(list()).queryByRole('status')).not.toBeInTheDocument()
  })

  it('기본 3초 뒤 자동으로 사라진다', () => {
    render(<Toaster />)
    act(() => { toast('저장되었습니다.') })
    act(() => { vi.advanceTimersByTime(2999) })
    expect(items()).toHaveLength(1)
    act(() => { vi.advanceTimersByTime(1) })
    expect(items()).toHaveLength(0)
  })

  it('duration: 0이면 자동으로 사라지지 않는다', () => {
    render(<Toaster />)
    act(() => { toast('직접 닫아야 하는 알림', { duration: 0 }) })
    act(() => { vi.advanceTimersByTime(60_000) })
    expect(items()).toHaveLength(1)
  })

  it('마우스를 올린 동안에는 타이머가 멈추고, 벗어나면 남은 시간만큼 유지된다', () => {
    render(<Toaster />)
    act(() => { toast('알림') })
    act(() => { vi.advanceTimersByTime(1000) })
    fireEvent.mouseEnter(items()[0])
    act(() => { vi.advanceTimersByTime(10_000) })
    expect(items()).toHaveLength(1)
    fireEvent.mouseLeave(items()[0])
    act(() => { vi.advanceTimersByTime(1900) })
    expect(items()).toHaveLength(1)
    act(() => { vi.advanceTimersByTime(200) })
    expect(items()).toHaveLength(0)
  })

  it('최대 개수를 넘으면 가장 오래된 토스트를 닫는다', () => {
    render(<Toaster max={2} />)
    act(() => {
      toast('첫째')
      toast('둘째')
      toast('셋째')
    })
    expect(items().map((li) => li.textContent)).toEqual(['둘째', '셋째'])
    // 닫힌 토스트가 나중에 다시 나타나지 않는다
    act(() => { vi.advanceTimersByTime(3000) })
    expect(items()).toHaveLength(0)
  })

  it('같은 id로 호출하면 기존 토스트를 교체한다', () => {
    render(<Toaster />)
    act(() => { toast('업로드 중...', { id: 'upload', duration: 0 }) })
    act(() => { toast.success('업로드 완료', { id: 'upload' }) })
    expect(items()).toHaveLength(1)
    expect(items()[0]).toHaveTextContent('업로드 완료')
  })

  it('액션 버튼을 누르면 콜백이 실행되고 토스트가 닫힌다', () => {
    const onUndo = vi.fn()
    render(<Toaster />)
    act(() => { toast('삭제되었습니다.', { action: { label: '실행취소', onClick: onUndo } }) })
    fireEvent.click(screen.getByRole('button', { name: '실행취소' }))
    expect(onUndo).toHaveBeenCalledTimes(1)
    expect(items()).toHaveLength(0)
  })

  it('닫기 버튼으로 닫을 수 있다', () => {
    render(<Toaster />)
    act(() => { toast.error('오류가 발생했습니다.') })
    fireEvent.click(screen.getByRole('button', { name: '닫기' }))
    expect(items()).toHaveLength(0)
  })
})
