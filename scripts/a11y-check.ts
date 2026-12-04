/**
 * 문서 사이트 전체 페이지를 axe-core로 검사한다 (WCAG 2.1 A·AA + best-practice, 색 대비 포함).
 *
 *   npm run build && npm run a11y
 *
 * - 빌드된 사이트를 `next start`로 띄운 뒤 lib/navigation.ts의 모든 페이지를 방문한다.
 * - 라이트·다크 × 데스크톱(1440px)·모바일(390px) 4가지 조합으로 검사한다.
 * - 위반이나 페이지 오류(런타임 예외)가 하나라도 있으면 종료 코드 1로 끝난다.
 */
import { spawn, type ChildProcess } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { chromium, type Page } from 'playwright'
import { navigation, type NavItem } from '../lib/navigation'

const PORT = Number(process.env.A11Y_PORT ?? 3210)
const BASE_URL = `http://localhost:${PORT}`
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']

const VARIANTS = [
  { theme: 'light', width: 1440 },
  { theme: 'dark', width: 1440 },
  { theme: 'light', width: 390 },
  { theme: 'dark', width: 390 },
] as const

const require = createRequire(import.meta.url)
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')

function collectRoutes(items: NavItem[]): string[] {
  return items.flatMap((item) => [item.href, ...collectRoutes(item.children ?? [])])
}

const routes = [...new Set(['/', ...collectRoutes(navigation)])].sort()

async function isUp(): Promise<boolean> {
  try {
    return (await fetch(BASE_URL)).ok
  } catch {
    return false
  }
}

async function startServer(): Promise<ChildProcess> {
  // 다른 서버(이전 빌드)가 같은 포트에 떠 있으면 그 결과를 검사하게 되므로 막는다.
  if (await isUp()) throw new Error(`포트 ${PORT}을 이미 다른 서버가 쓰고 있습니다. A11Y_PORT로 다른 포트를 지정하세요.`)

  // npx를 거치지 않고 next를 직접 실행해야 kill()로 서버까지 확실히 종료된다.
  const server = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'start', '-p', String(PORT)], {
    stdio: ['ignore', 'ignore', 'pipe'],
  })
  server.stderr?.on('data', (chunk) => process.stderr.write(chunk))

  const deadline = Date.now() + 60_000
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error('next start가 종료되었습니다. 먼저 `npm run build`를 실행하세요.')
    if (await isUp()) return server
    await new Promise((r) => setTimeout(r, 500))
  }
  server.kill()
  throw new Error(`${BASE_URL}이 60초 안에 응답하지 않았습니다.`)
}

interface AxeViolation {
  id: string
  help: string
  nodes: { target: string[]; failureSummary?: string }[]
}

async function scan(page: Page): Promise<AxeViolation[]> {
  await page.addScriptTag({ content: axeSource })
  return page.evaluate(async (tags) => {
    // @ts-expect-error axe는 위에서 주입한 전역 객체
    const result = await window.axe.run(document, { runOnly: { type: 'tag', values: tags } })
    return result.violations.map((v: AxeViolation) => ({
      id: v.id,
      help: v.help,
      nodes: v.nodes.map((n) => ({ target: n.target, failureSummary: n.failureSummary })),
    }))
  }, TAGS)
}

async function main() {
  const server = await startServer()
  const browser = await chromium.launch()
  const failures: string[] = []

  try {
    for (const { theme, width } of VARIANTS) {
      const context = await browser.newContext({
        colorScheme: theme,
        viewport: { width, height: 900 },
        reducedMotion: 'reduce',
      })
      const page = await context.newPage()
      const label = `${theme} ${width}px`
      let currentRoute = ''
      page.on('pageerror', (err) => failures.push(`[${label}] ${currentRoute} 페이지 오류: ${err.message}`))

      for (const route of routes) {
        currentRoute = route
        // 404·500도 goto는 정상 종료되므로, 오류 페이지를 검사하고 통과하지 않도록 응답 코드를 먼저 확인한다.
        const response = await page.goto(BASE_URL + route, { waitUntil: 'load' })
        if (!response?.ok()) {
          failures.push(`[${label}] ${route} 응답 ${response?.status() ?? '없음'}: 페이지를 불러오지 못했습니다`)
          continue
        }
        // 하이드레이션과 클라이언트 렌더링(테마 적용 등)이 끝난 뒤 검사한다.
        try {
          await page.waitForLoadState('networkidle', { timeout: 15_000 })
        } catch {
          failures.push(`[${label}] ${route} 15초 안에 로딩이 끝나지 않았습니다`)
          continue
        }
        for (const v of await scan(page)) {
          const details = v.nodes
            .map((n) => `    → ${n.target.join(' ')}\n      ${(n.failureSummary ?? '').split('\n').slice(1).join(' ').trim()}`)
            .join('\n')
          failures.push(`[${label}] ${route} ${v.id}: ${v.help}\n${details}`)
        }
      }
      await context.close()
    }
  } finally {
    await browser.close()
    server.kill()
  }

  const total = routes.length * VARIANTS.length
  if (failures.length) {
    console.error(`접근성 검사 실패: ${failures.length}건 (${routes.length}개 페이지 × ${VARIANTS.length}가지 조합)\n`)
    for (const f of failures) console.error(`- ${f}`)
    process.exit(1)
  }
  console.log(`접근성 위반 0건: ${routes.length}개 페이지 × ${VARIANTS.length}가지 조합 = ${total}회 검사`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
