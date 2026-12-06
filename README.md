# Finance Design System Guide

금융 서비스 UI를 위한 **개발자용 디자인 시스템 가이드**이자 React 컴포넌트 라이브러리입니다.
Next.js 16 App Router 기반으로 구축되었으며, 인터랙티브 Playground와 실제 동작하는 컴포넌트 예시를 제공합니다.

> **고지사항**: 이 프로젝트는 학습 및 포트폴리오 목적으로 제작되었으며,
> 특정 기업의 공식 라이브러리나 제품이 아닙니다.

---

## 주요 기능

- **Foundation** — 색상 토큰, 타이포그래피, 간격, 모션, 레이아웃, 아이콘
- **컴포넌트 21종** — Button, Input, Select, Radio, Checkbox, Toggle, Chip, Badge, Avatar, Card, Tabs, Accordion, Divider, Progress, Spinner, Skeleton, Tooltip, Modal, BottomSheet, Toast, Textarea
- **패턴** — Form, Empty State, Error State, Loading State
- **인터랙티브 Playground** — Props를 실시간으로 조작하며 미리보기
- **Cmd+K 전역 검색** — 키보드 기반 빠른 탐색
- **다크모드** — next-themes 기반 라이트/다크 전환
- **Do / Don't** — 각 컴포넌트별 사용 가이드라인

---

## 기술 스택

| 항목 | 사용 기술 |
|------|-----------|
| 프레임워크 | Next.js 16 (App Router, Turbopack) + React 19 |
| 언어 | TypeScript |
| 스타일링 | Tailwind CSS + CSS Variables |
| 다크모드 | next-themes |
| 애니메이션 | tailwindcss-animate |
| 유틸리티 | clsx + tailwind-merge |
| 라이브러리 빌드 | tsup |
| 테스트 | Vitest + Testing Library + axe-core |

---

## 시작하기

### 요구사항

- Node.js 22.18 이상 (라이브러리 빌드 도구 tsup 9의 요구사항)
- npm 또는 yarn

### 설치 및 실행

```bash
# 저장소 클론
git clone https://github.com/Hyung-98/finance-design-system.git
cd finance-design-system

# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속

### 빌드

```bash
npm run build
npm start
```

### 테스트

```bash
npm test             # 전체 테스트 1회 실행
npm run test:watch   # 변경 감지 모드
```

| 대상 | 검증 내용 |
|------|-----------|
| 컴포넌트 (`tests/*.test.tsx`) | 키보드 탐색, 포커스 관리, ARIA 연결, axe 접근성 검사 |
| 토큰 (`tests/tokens.test.ts`) | `globals.css` 동기화, 다크 값 누락, 텍스트 색 대비 4.5:1 (라이트·다크) |
| 문서 사이트 전체 (`npm run a11y`) | 모든 페이지를 axe로 검사 (WCAG 2.1 A·AA + best-practice, 색 대비 포함), 라이트·다크 × 데스크톱·모바일 |

문서 사이트 접근성 검사는 빌드된 사이트를 띄워 실제 브라우저(Chromium)로 확인합니다. CI에서도 매번 실행됩니다.

```bash
npx playwright install chromium   # 최초 1회
npm run build && npm run a11y
```

---

## 라이브러리로 사용하기

`components/fds`의 컴포넌트는 `tsup`으로 빌드되어 npm 패키지로 배포됩니다.
빌드 결과물(`dist/`)은 저장소에 커밋하지 않으며, 배포할 때 CI에서 새로 만듭니다.
컴포넌트 번들에는 `'use client'` 지시어가 포함되어 있어 App Router의 서버 컴포넌트에서 바로 import할 수 있습니다.

### 1. 설치

```bash
npm install finance-design-system tailwindcss-animate
```

배포 전 버전을 시험하려면 GitHub에서 바로 설치할 수도 있습니다. 설치 중 `prepare` 스크립트가 `dist/`를 빌드합니다.

```bash
npm install github:Hyung-98/finance-design-system
```

`react`·`react-dom` 18 또는 19, `tailwindcss@3`, `tailwindcss-animate`는 peerDependency입니다.

### 2. Tailwind 설정

컴포넌트는 `bg-[var(--fds-color-primary)]` 같은 Tailwind 임의값 클래스를 사용하므로,
패키지의 빌드 결과물을 `content`에 포함해야 스타일이 생성됩니다.

```js
// tailwind.config.js
module.exports = {
  content: [
    './app/**/*.{ts,tsx}',
    './node_modules/finance-design-system/dist/**/*.{js,mjs}',
  ],
  darkMode: 'class', // .dark 클래스로 다크 토큰 전환
  plugins: [require('tailwindcss-animate')], // Modal·BottomSheet 등 진입 애니메이션
}
```

### 3. 토큰 CSS 불러오기

`finance-design-system/styles`에는 `@tailwind` 지시어와 `--fds-*` CSS 변수(라이트/다크)가 포함되어 있습니다.
루트 레이아웃에서 한 번 import 하세요. 자체 `@tailwind` 지시어를 가진 CSS가 있다면 중복되지 않도록 정리합니다.

```tsx
// app/layout.tsx
import 'finance-design-system/styles'
```

### 4. 사용

```tsx
import { Button, Select } from 'finance-design-system'
import { cn, formatAmount } from 'finance-design-system/utils' // 서버 컴포넌트에서도 사용 가능

export default function Page() {
  return (
    <div className={cn('p-6 space-y-4')}>
      <Select label="은행" options={[{ value: 'nh', label: 'NH농협은행' }]} />
      <Button fullWidth>다음</Button>
    </div>
  )
}
```

### 라이브러리 빌드

```bash
npm run build:lib       # dist/ 생성 (CJS + ESM + 타입 선언)
npm pack --dry-run      # 패키지에 들어갈 파일 확인 (prepare가 build:lib을 먼저 실행)
```

### 변경 이력

변경 이력은 `lib/changelog.ts` 한 곳에서 관리합니다. 문서 사이트의 `/changelog` 페이지와 `CHANGELOG.md`가 모두 이 데이터로 만들어집니다.

```bash
npm run changelog         # lib/changelog.ts → CHANGELOG.md 생성
npm run changelog:check   # 다르면 실패 (CI에서 실행)
```

- 최신 항목의 버전은 `package.json`의 `version`과 같아야 합니다 (테스트로 검사).
- 아직 배포하지 않은 버전은 `date: null`로 두면 "배포 예정"으로 표시됩니다.

### 배포 (npm)

`.github/workflows/release.yml`이 GitHub Release 발행 시 자동으로 배포합니다.

1. 인증은 npm [Trusted Publishing](https://docs.npmjs.com/trusted-publishers)(GitHub OIDC)으로 하므로 토큰 시크릿이 필요 없습니다.
   npmjs.com 패키지 Settings → Trusted Publisher에 이 저장소(`Hyung-98/finance-design-system`)와 워크플로 파일 `release.yml`이 등록되어 있습니다.
2. `lib/changelog.ts`의 최신 항목에 배포일(`date`)을 적습니다. 새 버전이라면 맨 앞에 항목을 추가하고 `package.json` 버전도 함께 올립니다.

   ```bash
   npm version 0.2.0 --no-git-tag-version   # 새 버전일 때만 (0.1.0 첫 배포는 생략)
   npm run changelog
   ```

3. 변경을 커밋해 main에 반영한 뒤, 같은 커밋에 태그(`v0.1.0` 등)를 붙여 push합니다.
4. GitHub에서 그 태그로 Release를 발행하면, CI가 태그·`package.json` 버전 일치, 변경 이력(배포일 포함), 토큰 동기화, 타입, 테스트를 확인한 뒤 빌드해서 npm에 배포합니다. 빌드 출처 증명(provenance)은 자동으로 붙습니다.
   하나라도 맞지 않으면 배포가 중단됩니다.

---

## 프로젝트 구조

```
├── app/
│   ├── foundations/       # 색상, 타이포, 간격, 모션, 레이아웃, 아이콘
│   ├── components/        # 컴포넌트별 문서 페이지
│   ├── patterns/          # Form, Empty/Error/Loading State 패턴
│   └── changelog/         # 변경 이력
├── components/
│   ├── fds/               # 디자인 시스템 컴포넌트 구현체
│   ├── docs/              # 문서용 컴포넌트 (Playground, PropsTable 등)
│   └── layout/            # 헤더, 사이드바, TOC, 검색
├── lib/
│   ├── tokens.ts          # 디자인 토큰 정의
│   ├── navigation.ts      # 사이드바 네비게이션 구조
│   └── cn.ts              # clsx + tailwind-merge 유틸
└── styles/
    └── globals.css        # CSS 변수 토큰 (라이트/다크)
```

---

## 디자인 토큰 시스템

CSS 변수 기반의 2레이어 토큰 구조를 사용하며, **`lib/tokens.ts`가 유일한 기준(single source of truth)**입니다.

```css
/* Primitive 토큰 — 원시 값 */
--fds-color-blue-500: #3182F6;

/* Semantic 토큰 — 의미 기반, 라이트/다크 값을 각각 가짐 */
--fds-color-primary: var(--fds-color-blue-500);   /* :root  */
--fds-color-primary: var(--fds-color-blue-400);   /* .dark  */
```

| 파일 | 역할 |
|------|------|
| `lib/tokens.ts` | 토큰 정의(값, 다크 값, 설명). 여기만 수정합니다 |
| `styles/globals.css` | `@tokens:start` ~ `@tokens:end` 구간이 `tokens.ts`에서 자동 생성됨 |
| `tailwind.config.ts` | `tokens.ts`를 import해 `finance-blue` / `finance-gray` 색상 스케일 생성 |

### 토큰 수정 방법

```bash
# 1. lib/tokens.ts 수정
# 2. CSS 변수 재생성
npm run tokens
```

CI는 `npm run tokens:check`로 `globals.css`가 `tokens.ts`와 일치하는지 검사합니다.

---

## 라이선스

MIT License — 자유롭게 사용, 수정, 배포 가능합니다.

---

## 참고

- 컴포넌트 구현: 모두 독립적으로 직접 작성
- 외부 UI 라이브러리 미사용 (Radix, shadcn 등 없이 순수 구현)
