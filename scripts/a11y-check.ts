/**
 * 문서 사이트 전체 페이지를 axe-core로 검사한다 (WCAG 2.1 A·AA + best-practice, 색 대비 포함).
 *
 *   npm run build && npm run a11y
 *
 * - 빌드된 사이트를 `next start`로 띄운 뒤 lib/navigation.ts의 모든 페이지를 방문한다.
 * - 라이트·다크 × 데스크톱(1440px)·모바일(390px) 4가지 조합으로 검사한다.
 * - 모달·바텀시트·셀렉트·툴팁·토스트·검색·모바일 메뉴는 열린 상태로도 검사한다 (SCENARIOS).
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

interface Scenario {
  route: string
  name: string
  /** 이 너비에서만 실행 (예: 모바일 메뉴) */
  onlyWidth?: number
  /** 열린 상태를 만든다. 열린 요소가 보일 때까지 기다려야 한다. */
  open: (page: Page) => Promise<void>
}

const clickAndWait = (button: string, role: 'dialog' | 'listbox' | 'tooltip' | 'status') => async (page: Page) => {
  await page.getByRole('button', { name: button, exact: true }).first().click()
  await page.getByRole(role).first().waitFor({ state: 'visible' })
}

const SCENARIOS: Scenario[] = [
  { route: '/components/modal', name: '기본 모달', open: clickAndWait('기본 모달 열기', 'dialog') },
  { route: '/components/modal', name: '삭제 확인 모달', open: clickAndWait('계정 삭제', 'dialog') },
  { route: '/components/bottomsheet', name: '바텀시트', open: clickAndWait('바텀시트 열기', 'dialog') },
  { route: '/components/bottomsheet', name: '간단 시트', open: clickAndWait('간단 시트 열기', 'dialog') },
  { route: '/components/bottomsheet', name: '메뉴 시트', open: clickAndWait('메뉴 시트 열기', 'dialog') },
  {
    route: '/components/select',
    name: '셀렉트 목록',
    open: async (page) => {
      await page.getByRole('combobox').first().click()
      await page.getByRole('listbox').first().waitFor({ state: 'visible' })
    },
  },
  {
    route: '/components/tooltip',
    name: '툴팁 (호버)',
    open: async (page) => {
      await page.getByRole('button', { name: 'Top', exact: true }).hover()
      await page.getByRole('tooltip').first().waitFor({ state: 'visible' })
    },
  },
  {
    route: '/components/tooltip',
    name: '툴팁 (키보드 포커스)',
    open: async (page) => {
      await page.getByRole('button', { name: 'Bottom', exact: true }).focus()
      await page.getByRole('tooltip').first().waitFor({ state: 'visible' })
    },
  },
  {
    route: '/components/toast',
    name: '토스트 (설명 포함)',
    open: async (page) => {
      await page.getByRole('button', { name: '오류', exact: true }).click()
      // 같은 문구가 코드 예시에도 있으므로 알림 영역 안에서 찾는다.
      await page.getByRole('region', { name: '알림' }).getByText('잠시 후 다시 시도해주세요.').waitFor({ state: 'visible' })
    },
  },
  {
    route: '/',
    name: '검색 창',
    open: async (page) => {
      await page.getByRole('button', { name: '검색' }).click()
      await page.getByRole('dialog').waitFor({ state: 'visible' })
      await page.keyboard.type('button')
    },
  },
  {
    route: '/components/calendar',
    name: '기간 설정 시트',
    open: async (page) => {
      await page.getByText('직접 설정', { exact: true }).click()
      await page.getByRole('button', { name: '기간 설정', exact: true }).click()
      const sheet = page.getByRole('dialog')
      await sheet.waitFor({ state: 'visible' })
      // 시작일·종료일을 골라 기간 띠와 선택 상태까지 검사한다.
      // 이번 달은 오늘까지만 고를 수 있어 1~3일에는 칸이 모자라므로, 전체를 고를 수 있는 지난달로 옮긴다.
      await sheet.getByRole('button', { name: '이전 달' }).click()
      const days = sheet.locator('[data-date]:not([aria-disabled])')
      await days.nth(0).click()
      await days.nth(3).click()
    },
  },
  {
    route: '/',
    name: '모바일 메뉴',
    onlyWidth: 390,
    open: async (page) => {
      await page.getByRole('button', { name: '메뉴 열기' }).click()
      await page.getByRole('button', { name: '메뉴 닫기' }).waitFor({ state: 'visible' })
    },
  },
]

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

function report(failures: string[], label: string, target: string, violations: AxeViolation[]) {
  for (const v of violations) {
    const details = v.nodes
      .map((n) => `    → ${n.target.join(' ')}\n      ${(n.failureSummary ?? '').split('\n').slice(1).join(' ').trim()}`)
      .join('\n')
    failures.push(`[${label}] ${target} ${v.id}: ${v.help}\n${details}`)
  }
}

/** 페이지를 열고 하이드레이션이 끝날 때까지 기다린다. 실패하면 사유를 돌려준다. */
async function load(page: Page, route: string): Promise<string | null> {
  // 404·500도 goto는 정상 종료되므로, 오류 페이지를 검사하고 통과하지 않도록 응답 코드를 먼저 확인한다.
  const response = await page.goto(BASE_URL + route, { waitUntil: 'load' })
  if (!response?.ok()) return `응답 ${response?.status() ?? '없음'}: 페이지를 불러오지 못했습니다`
  // 하이드레이션과 클라이언트 렌더링(테마 적용 등)이 끝난 뒤 검사한다.
  try {
    await page.waitForLoadState('networkidle', { timeout: 15_000 })
  } catch {
    return '15초 안에 로딩이 끝나지 않았습니다'
  }
  return null
}

async function main() {
  const server = await startServer()
  const browser = await chromium.launch()
  const failures: string[] = []
  let scans = 0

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
        const error = await load(page, route)
        if (error) {
          failures.push(`[${label}] ${route} ${error}`)
          continue
        }
        report(failures, label, route, await scan(page))
        scans++
      }

      for (const scenario of SCENARIOS) {
        if (scenario.onlyWidth && scenario.onlyWidth !== width) continue
        const target = `${scenario.route} (${scenario.name})`
        currentRoute = target
        const error = await load(page, scenario.route)
        if (error) {
          failures.push(`[${label}] ${target} ${error}`)
          continue
        }
        try {
          await scenario.open(page)
          // 등장 애니메이션 중간(반투명)에 검사하면 색 대비가 잘못 측정되므로 끝날 때까지 기다린다.
          // (스피너·스켈레톤처럼 무한 반복하는 애니메이션은 제외)
          await page.waitForFunction(
            () =>
              document
                .getAnimations()
                .every((a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity),
            null,
            { timeout: 5_000 }
          )
        } catch (err) {
          // 데모가 바뀌어 열 수 없게 되면 검사가 조용히 빠지지 않도록 실패로 처리한다.
          failures.push(`[${label}] ${target} 열린 상태를 만들지 못했습니다: ${(err as Error).message.split('\n')[0]}`)
          continue
        }
        report(failures, label, target, await scan(page))
        scans++
      }
      await context.close()
    }
  } finally {
    await browser.close()
    server.kill()
  }

  const summary = `${routes.length}개 페이지 + ${SCENARIOS.length}개 열린 상태 × ${VARIANTS.length}가지 조합`
  if (failures.length) {
    console.error(`접근성 검사 실패: ${failures.length}건 (${summary})\n`)
    for (const f of failures) console.error(`- ${f}`)
    process.exit(1)
  }
  console.log(`접근성 위반 0건: ${summary}, ${scans}회 검사`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
