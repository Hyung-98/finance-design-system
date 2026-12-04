import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Spinner } from '@/components/fds/Spinner'
import { axeViolations } from './axe'

describe('Spinner', () => {
  it('status 역할과 기본 이름 "로딩 중"을 갖는다', () => {
    render(<Spinner />)
    expect(screen.getByRole('status', { name: '로딩 중' })).toBeInTheDocument()
  })

  it('label로 이름을 바꿀 수 있다', () => {
    render(<Spinner label="송금 처리 중" />)
    expect(screen.getByRole('status', { name: '송금 처리 중' })).toBeInTheDocument()
  })

  it('크기와 색 변형을 적용한다', () => {
    render(<Spinner size="lg" variant="white" />)
    expect(screen.getByRole('status')).toHaveClass('w-8', 'h-8', 'text-white')
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(<Spinner />)
    expect(await axeViolations(container)).toEqual([])
  })
})
