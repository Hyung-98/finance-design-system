import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Button } from '@/components/fds/Button'
import { axeViolations } from './axe'

describe('Button', () => {
  it('loading이면 비활성화되고 aria-busy가 설정된다', () => {
    render(<Button loading>저장</Button>)
    const button = screen.getByRole('button', { name: '저장' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(<Button>확인</Button>)
    expect(await axeViolations(container)).toEqual([])
  })
})
