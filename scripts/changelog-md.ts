import { changeTypeLabels, changelog, type ChangeType } from '../lib/changelog'

const order: ChangeType[] = ['breaking', 'new', 'update', 'fix', 'deprecate']

/** lib/changelog.ts로 CHANGELOG.md 내용을 만든다. */
export function buildChangelogMd(): string {
  const lines = [
    '# Changelog',
    '',
    '<!-- 이 파일은 lib/changelog.ts에서 생성됩니다. 직접 수정하지 말고 `npm run changelog`를 실행하세요. -->',
    '',
    'npm 패키지는 0.1.0부터 배포됩니다. 0.0.x는 패키지 배포 전 문서 사이트를 만들던 단계의 기록입니다.',
  ]
  for (const entry of changelog) {
    const meta = [entry.date ?? '배포 예정', entry.prerelease ? '패키지 배포 전' : null].filter(Boolean).join(' · ')
    lines.push('', `## ${entry.version} (${meta})`)
    if (entry.summary) lines.push('', entry.summary)
    for (const type of order) {
      const items = entry.changes.filter((c) => c.type === type)
      if (!items.length) continue
      lines.push('', `### ${changeTypeLabels[type]}`, '', ...items.map((c) => `- ${c.content}`))
    }
  }
  return lines.join('\n') + '\n'
}
