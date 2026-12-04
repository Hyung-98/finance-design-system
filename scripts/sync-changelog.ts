/**
 * lib/changelog.ts → CHANGELOG.md 동기화
 *
 *   npm run changelog         CHANGELOG.md를 다시 생성
 *   npm run changelog:check   생성 결과와 다르면 실패 (CI용)
 *   --release                 배포 직전 검사: 최신 항목이 package.json 버전이고 배포일이 적혀 있어야 한다
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { changelog } from '../lib/changelog'
import { buildChangelogMd } from './changelog-md'

const file = resolve(__dirname, '../CHANGELOG.md')
const current = existsSync(file) ? readFileSync(file, 'utf8') : ''
const next = buildChangelogMd()

if (process.argv.includes('--release')) {
  const { version } = JSON.parse(readFileSync(resolve(__dirname, '../package.json'), 'utf8')) as { version: string }
  const latest = changelog[0]
  if (latest.version !== version || !latest.date) {
    console.error(
      `lib/changelog.ts의 최신 항목(${latest.version}, 배포일 ${latest.date ?? '없음'})이 ` +
        `배포할 버전 ${version}과 맞지 않거나 배포일이 비어 있습니다. 배포일을 적고 \`npm run changelog\`를 실행해 주세요.`
    )
    process.exit(1)
  }
}

if (process.argv.includes('--check')) {
  if (current !== next) {
    console.error('CHANGELOG.md가 lib/changelog.ts와 다릅니다. `npm run changelog`를 실행해 주세요.')
    process.exit(1)
  }
  console.log('CHANGELOG.md가 최신 상태입니다.')
} else {
  writeFileSync(file, next)
  console.log(current === next ? '변경 없음' : 'CHANGELOG.md를 갱신했습니다.')
}
