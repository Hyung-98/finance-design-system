import type { Metadata } from 'next'
import { TableOfContents } from '@/components/layout/TableOfContents'
import { typographyTokens } from '@/lib/tokens'

export const metadata: Metadata = { title: '타이포그래피' }

export default function TypographyPage() {
  return (
    <div className="flex gap-8">
      <article className="flex-1 min-w-0 max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-2 text-sm text-[var(--fds-color-text-tertiary)] font-medium">Foundation</div>
        <h1 className="text-4xl font-bold text-[var(--fds-color-text-primary)] mb-3">타이포그래피</h1>
        <p className="text-lg text-[var(--fds-color-text-secondary)] mb-10 leading-relaxed">
          FDS는 Pretendard 폰트를 기반으로 명확한 정보 계층을 표현합니다.
        </p>

        <section id="font-family">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Font Family</h2>
          <div className="grid grid-cols-1 gap-4 mb-8">
            {[
              { name: 'Pretendard', desc: '기본 본문 및 UI 텍스트', sample: '가나다라 ABCDEFG 0123456789', mono: false },
              { name: 'JetBrains Mono', desc: '코드, 숫자, 기술적 콘텐츠', sample: 'const value = 42;', mono: true },
            ].map((f) => (
              <div key={f.name} className="p-5 rounded-[var(--fds-radius-xl)] border border-[var(--fds-color-border)]">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <p className="text-sm font-semibold text-[var(--fds-color-text-primary)]">{f.name}</p>
                    <p className="text-sm text-[var(--fds-color-text-secondary)]">{f.desc}</p>
                  </div>
                </div>
                <p
                  className="text-2xl text-[var(--fds-color-text-primary)]"
                  style={{ fontFamily: f.mono ? 'JetBrains Mono, monospace' : 'Pretendard, sans-serif' }}
                >
                  {f.sample}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="scale">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">타입 스케일</h2>
          <div className="space-y-1">
            {Object.entries(typographyTokens.scale).reverse().map(([name, token]) => (
              <div
                key={name}
                className="flex items-center gap-4 p-4 rounded-[var(--fds-radius-lg)] hover:bg-[var(--fds-color-bg-elevated)] transition-colors"
              >
                <div className="w-16 shrink-0">
                  <code className="text-xs font-mono text-[var(--fds-color-text-primary-blue)]">text-{name}</code>
                </div>
                <div className="w-24 shrink-0 text-[var(--fds-color-text-tertiary)] text-xs font-mono">
                  {token.fontSize} / {token.lineHeight}
                </div>
                <div
                  className="flex-1 text-[var(--fds-color-text-primary)] truncate"
                  style={{ fontSize: token.fontSize, lineHeight: token.lineHeight }}
                >
                  Finance Design System
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="weight" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">Font Weight</h2>
          <div className="space-y-3">
            {Object.entries(typographyTokens.weight).map(([name, token]) => (
              <div
                key={name}
                className="flex items-center gap-4 p-4 rounded-[var(--fds-radius-lg)] border border-[var(--fds-color-border)]"
              >
                <div className="w-24 shrink-0">
                  <p className="text-xs font-mono text-[var(--fds-color-text-primary-blue)]">{token.variable}</p>
                  <p className="text-xs text-[var(--fds-color-text-tertiary)] mt-0.5">{token.value}</p>
                </div>
                <p
                  className="text-xl text-[var(--fds-color-text-primary)]"
                  style={{ fontWeight: token.value }}
                >
                  Finance Design System — {name}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="numeric" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">숫자 (Numeric)</h2>
          <p className="text-[var(--fds-color-text-secondary)] mb-4">
            금액·표처럼 자릿수를 맞춰야 하는 숫자에는 <code>{typographyTokens.numeric.variable}</code>({typographyTokens.numeric.value})를 씁니다.
            모든 숫자가 같은 너비라 값이 바뀌거나 세로로 늘어놓아도 자릿수가 흔들리지 않습니다. <code>Amount</code> 컴포넌트에 기본 적용되어 있습니다.
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { label: '기본 (비례폭)', style: {} },
              { label: '고정폭 (tabular-nums)', style: { fontVariantNumeric: `var(${typographyTokens.numeric.variable})` } },
            ].map(({ label, style }) => (
              <div key={label} className="p-4 rounded-[var(--fds-radius-lg)] border border-[var(--fds-color-border)]">
                <p className="text-xs text-[var(--fds-color-text-tertiary)] mb-2">{label}</p>
                <div className="text-right text-lg text-[var(--fds-color-text-primary)]" style={style}>
                  <p>1,111,111원</p>
                  <p>8,888,888원</p>
                  <p>4,170,690원</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="usage" className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--fds-color-text-primary)] mb-4">폰트 로드</h2>
          <div className="rounded-xl overflow-hidden border border-[var(--fds-color-border)]">
            <pre tabIndex={0} className="p-4 bg-[var(--fds-color-gray-900)] text-sm text-[var(--fds-color-gray-100)] overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--fds-color-primary)]">
              <code>{`/* app/layout.tsx — Next.js font 최적화 */
import localFont from 'next/font/local'

const pretendard = localFont({
  src: '../public/fonts/PretendardVariable.woff2',
  variable: '--font-pretendard',
  display: 'swap',
})

export default function RootLayout({ children }) {
  return (
    <html lang="ko" className={pretendard.variable}>
      <body>{children}</body>
    </html>
  )
}`}</code>
            </pre>
          </div>
        </section>
      </article>
      <TableOfContents />
    </div>
  )
}
