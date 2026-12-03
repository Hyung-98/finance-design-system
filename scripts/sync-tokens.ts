/**
 * lib/tokens.ts → styles/globals.css 토큰 CSS 변수 동기화
 *
 *   npm run tokens         globals.css의 @tokens 구간을 다시 생성
 *   npm run tokens:check   생성 결과와 다르면 실패 (CI용)
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { replaceTokensBlock } from './tokens-css'

const file = resolve(__dirname, '../styles/globals.css')
const current = readFileSync(file, 'utf8')
const next = replaceTokensBlock(current)

if (process.argv.includes('--check')) {
  if (current !== next) {
    console.error('styles/globals.css의 토큰이 lib/tokens.ts와 다릅니다. `npm run tokens`를 실행해 주세요.')
    process.exit(1)
  }
  console.log('토큰 CSS가 최신 상태입니다.')
} else {
  writeFileSync(file, next)
  console.log(current === next ? '변경 없음' : 'styles/globals.css 토큰을 갱신했습니다.')
}
