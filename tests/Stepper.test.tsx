import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Stepper } from '@/components/fds/Stepper'
import { axeViolations } from './axe'

const steps = [{ label: '본인인증' }, { label: '정보 입력' }, { label: '약관 동의' }]

describe('Stepper', () => {
  it('순서 있는 목록으로 단계 이름과 상태를 알린다', () => {
    render(<Stepper steps={steps} current={1} />)
    const list = screen.getByRole('list', { name: '진행 단계' })
    const items = within(list).getAllByRole('listitem')
    expect(list.tagName).toBe('OL')
    // 원 안의 번호·체크는 aria-hidden이므로 보조기술에는 sr-only 상태 문구와 이름이 읽힌다.
    expect(items[0]).toHaveTextContent('1단계, 완료: 본인인증')
    expect(items[1]).toHaveTextContent('2단계, 진행 중: 정보 입력')
    expect(items[2]).toHaveTextContent('3단계, 예정: 약관 동의')
    expect(items[1]).toHaveAttribute('aria-current', 'step')
    expect(items[0]).not.toHaveAttribute('aria-current')
  })

  it('current가 단계 수와 같으면 모두 완료다', () => {
    render(<Stepper steps={steps} current={3} />)
    expect(screen.getAllByText(/완료:/)).toHaveLength(3)
    expect(document.querySelector('[aria-current]')).toBeNull()
  })

  it('axe 위반이 없다', async () => {
    const { container } = render(
      <Stepper steps={steps.map((s) => ({ ...s, description: '설명' }))} current={1} orientation="vertical" />
    )
    expect(await axeViolations(container)).toEqual([])
  })
})
