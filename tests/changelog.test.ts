import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { changelog } from '@/lib/changelog'
import { buildChangelogMd } from '@/scripts/changelog-md'

const pkg = JSON.parse(readFileSync(resolve(__dirname, '../package.json'), 'utf8')) as { version: string }

const parse = (v: string) => v.split('.').map(Number)
const compare = (a: string, b: string) => {
  const [x, y] = [parse(a), parse(b)]
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]
  return 0
}

describe('변경 이력', () => {
  it('최신 항목의 버전이 package.json version과 같다', () => {
    expect(changelog[0].version).toBe(pkg.version)
  })

  it('버전은 x.y.z 형식이고 최신순으로 중복 없이 정렬되어 있다', () => {
    for (const entry of changelog) expect(entry.version).toMatch(/^\d+\.\d+\.\d+$/)
    for (let i = 1; i < changelog.length; i++) {
      expect(compare(changelog[i - 1].version, changelog[i].version), `${changelog[i - 1].version} > ${changelog[i].version}`).toBeGreaterThan(0)
    }
  })

  it('배포일은 YYYY-MM-DD이고, 날짜가 없는(배포 예정) 항목은 최신 항목뿐이다', () => {
    changelog.forEach((entry, i) => {
      if (entry.date === null) expect(i, `${entry.version}에 배포일이 없습니다`).toBe(0)
      else expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    })
  })

  it('CHANGELOG.md가 lib/changelog.ts와 일치한다 (npm run changelog)', () => {
    const md = readFileSync(resolve(__dirname, '../CHANGELOG.md'), 'utf8')
    expect(md).toBe(buildChangelogMd())
  })
})
