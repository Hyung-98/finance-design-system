import axe from 'axe-core'

/**
 * axe-core로 접근성 위반을 검사해 "규칙: 대상" 문자열 목록으로 돌려준다.
 * jsdom은 레이아웃·색 계산을 하지 않으므로 color-contrast 규칙은 끈다
 * (색 대비는 tests/tokens.test.ts에서 토큰 값으로 직접 검증한다).
 */
export async function axeViolations(container: Element): Promise<string[]> {
  const result = await axe.run(container, {
    rules: {
      'color-contrast': { enabled: false },
      region: { enabled: false },
    },
  })
  return result.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`
  )
}
