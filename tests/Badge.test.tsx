import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Badge, type BadgeProps } from '@/components/fds/Badge'
import { axeViolations } from './axe'

const variants: NonNullable<BadgeProps['variant']>[] = ['primary', 'secondary', 'success', 'danger', 'warning', 'outline']

describe('Badge', () => {
  it('내용을 그대로 보여준다', () => {
    render(<Badge>신규</Badge>)
    expect(screen.getByText('신규').tagName).toBe('SPAN')
  })

  it.each(variants)('%s 변형은 글자색 토큰을 사용한다', (variant) => {
    render(<Badge variant={variant}>상태</Badge>)
    expect(screen.getByText('상태').className).toMatch(/text-\[var\(--fds-color-text-/)
  })

  it('className을 덧붙인다', () => {
    render(<Badge className="custom">신규</Badge>)
    expect(screen.getByText('신규')).toHaveClass('custom')
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(
      <div>
        {variants.map((v) => (
          <Badge key={v} variant={v}>
            {v}
          </Badge>
        ))}
      </div>
    )
    expect(await axeViolations(container)).toEqual([])
  })
})
