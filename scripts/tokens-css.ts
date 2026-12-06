import {
  colorTokens,
  motionTokens,
  radiusTokens,
  shadowTokens,
  spacingTokens,
  typographyTokens,
  zIndexTokens,
} from '../lib/tokens'

export const START_MARKER = '/* @tokens:start'
export const END_MARKER = '/* @tokens:end */'

type Decl = [variable: string, value: string]

const block = (title: string, decls: Decl[]) =>
  [`    /* ── ${title} ── */`, ...decls.map(([v, val]) => `    ${v}: ${val};`)].join('\n')

/** lib/tokens.ts의 정의로 :root(라이트)와 .dark CSS 변수 블록을 만든다. */
export function buildTokensCss(): string {
  const primitive: Decl[] = Object.values(colorTokens.primitive).flatMap((shades) =>
    Object.values(shades).map((t): Decl => [t.variable, t.value])
  )
  const semantic = Object.values(colorTokens.semantic)

  const root = [
    block('Primitive Color', primitive),
    block('Semantic Color (Light)', semantic.map((t): Decl => [t.variable, t.value])),
    block('Spacing', Object.values(spacingTokens).map((t): Decl => [t.variable, t.value])),
    block('Typography', [
      ...Object.values(typographyTokens.scale).map((t): Decl => [t.variable, t.fontSize]),
      ...Object.values(typographyTokens.weight).map((t): Decl => [t.variable, t.value]),
      [typographyTokens.numeric.variable, typographyTokens.numeric.value],
    ]),
    block('Border Radius', Object.values(radiusTokens).map((t): Decl => [t.variable, t.value])),
    block('Shadow', Object.values(shadowTokens).map((t): Decl => [t.variable, t.value])),
    block('Motion', [
      ...Object.values(motionTokens.duration).map((t): Decl => [t.variable, t.value]),
      ...Object.values(motionTokens.easing).map((t): Decl => [t.variable, t.value]),
    ]),
    block('Z-index', Object.values(zIndexTokens).map((t): Decl => [t.variable, t.value])),
  ].join('\n\n')

  const dark = [
    block('Semantic Color (Dark)', semantic.map((t): Decl => [t.variable, t.dark])),
    block('Shadow (Dark)', Object.values(shadowTokens).map((t): Decl => [t.variable, t.dark])),
  ].join('\n\n')

  return [
    `${START_MARKER} — lib/tokens.ts에서 자동 생성됩니다. 직접 수정하지 말고 \`npm run tokens\`를 실행하세요. */`,
    `  :root {\n${root}\n  }`,
    '',
    `  .dark {\n${dark}\n  }`,
    `  ${END_MARKER}`,
  ].join('\n')
}

/** globals.css에서 마커 사이 구간을 새 토큰 CSS로 교체한 결과를 돌려준다. */
export function replaceTokensBlock(css: string): string {
  const start = css.indexOf(START_MARKER)
  const end = css.indexOf(END_MARKER)
  if (start === -1 || end === -1 || end < start) {
    throw new Error('globals.css에서 @tokens:start / @tokens:end 마커를 찾을 수 없습니다.')
  }
  // 마커 앞의 들여쓰기는 그대로 두고, 시작 마커부터 끝 마커까지만 교체한다.
  return css.slice(0, start) + buildTokensCss() + css.slice(end + END_MARKER.length)
}
