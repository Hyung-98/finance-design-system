import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Skeleton, SkeletonCard, SkeletonText } from '@/components/fds/Skeleton'
import { axeViolations } from './axe'

describe('Skeleton', () => {
  it('보조기술에서 숨긴다', () => {
    const { container } = render(<Skeleton className="h-4 w-20" />)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    expect(container.firstElementChild).toHaveClass('h-4', 'w-20', 'animate-pulse')
  })

  it('rounded 옵션을 적용한다', () => {
    const { container } = render(<Skeleton rounded="full" />)
    expect(container.firstElementChild).toHaveClass('rounded-full')
  })

  it('SkeletonText는 lines 수만큼 줄을 만들고 마지막 줄을 짧게 한다', () => {
    const { container } = render(<SkeletonText lines={4} />)
    const lines = container.querySelectorAll('.animate-pulse')
    expect(lines).toHaveLength(4)
    expect(lines[3]).toHaveClass('w-3/4')
    expect(lines[0]).toHaveClass('w-full')
  })

  it('SkeletonText 전체가 보조기술에서 숨겨진다', () => {
    const { container } = render(<SkeletonText />)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
  })

  it('SkeletonCard 전체가 보조기술에서 숨겨진다', () => {
    const { container } = render(<SkeletonCard />)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(
      <div>
        <Skeleton className="h-4" />
        <SkeletonText />
        <SkeletonCard />
      </div>
    )
    expect(await axeViolations(container)).toEqual([])
  })
})
