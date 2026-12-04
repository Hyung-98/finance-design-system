import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Divider } from '@/components/fds/Divider'
import { axeViolations } from './axe'

describe('Divider', () => {
  it('기본은 가로 구분선(hr)이다', () => {
    render(<Divider />)
    const separator = screen.getByRole('separator')
    expect(separator.tagName).toBe('HR')
  })

  it('세로 구분선은 aria-orientation을 갖는다', () => {
    render(<Divider orientation="vertical" />)
    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical')
  })

  it('label이 있으면 구분선 이름으로 읽힌다', () => {
    render(<Divider label="또는" />)
    expect(screen.getByRole('separator', { name: '또는' })).toBeInTheDocument()
    expect(screen.getByText('또는')).toBeVisible()
  })

  it('dashed 변형을 적용한다', () => {
    render(<Divider variant="dashed" />)
    expect(screen.getByRole('separator')).toHaveClass('border-dashed')
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(
      <div>
        <Divider />
        <Divider label="또는" />
        <div style={{ display: 'flex' }}>
          <span>입금</span>
          <Divider orientation="vertical" />
          <span>출금</span>
        </div>
      </div>
    )
    expect(await axeViolations(container)).toEqual([])
  })
})
