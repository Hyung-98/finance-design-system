import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Progress, StepProgress } from '@/components/fds/Progress'
import { axeViolations } from './axe'

describe('Progress', () => {
  it('label이 progressbar의 이름이 되고 값 범위를 노출한다', () => {
    render(<Progress value={30} max={60} label="업로드 중" showLabel />)
    const bar = screen.getByRole('progressbar', { name: '업로드 중' })
    expect(bar).toHaveAttribute('aria-valuenow', '30')
    expect(bar).toHaveAttribute('aria-valuemin', '0')
    expect(bar).toHaveAttribute('aria-valuemax', '60')
    expect(screen.getByText('50%')).toBeInTheDocument()
  })

  it('label이 없으면 aria-label, 그것도 없으면 기본 이름을 쓴다', () => {
    const { rerender } = render(<Progress value={10} aria-label="저장 진행률" />)
    expect(screen.getByRole('progressbar', { name: '저장 진행률' })).toBeInTheDocument()
    rerender(<Progress value={10} />)
    expect(screen.getByRole('progressbar', { name: '진행률' })).toBeInTheDocument()
  })

  it('표시 비율은 0~100%로 제한된다', () => {
    render(<Progress value={150} showLabel aria-label="초과" />)
    expect(screen.getByText('100%')).toBeInTheDocument()
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(
      <>
        <Progress value={40} label="저장 중" showLabel />
        <Progress value={40} />
      </>
    )
    expect(await axeViolations(container)).toEqual([])
  })
})

describe('StepProgress', () => {
  it('현재 단계를 progressbar로 알린다', () => {
    render(<StepProgress current={2} total={4} />)
    const bar = screen.getByRole('progressbar', { name: '단계 진행' })
    expect(bar).toHaveAttribute('aria-valuenow', '2')
    expect(bar).toHaveAttribute('aria-valuemax', '4')
    expect(bar).toHaveAttribute('aria-valuetext', '4단계 중 2단계')
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(<StepProgress current={1} total={3} aria-label="회원가입 단계" />)
    expect(await axeViolations(container)).toEqual([])
  })
})
