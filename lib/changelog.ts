/**
 * 변경 이력의 단일 소스.
 * - 문서 사이트 /changelog 페이지가 이 데이터를 렌더링한다.
 * - CHANGELOG.md는 `npm run changelog`로 이 데이터에서 생성한다 (CI에서 동기화 검사).
 * - 첫 항목의 version은 package.json의 version과 같아야 한다 (tests/changelog.test.ts).
 *
 * 새 버전을 배포할 때: 맨 앞에 항목을 추가하고 `npm version <x.y.z>`로 package.json을 맞춘 뒤 `npm run changelog`.
 */

export type ChangeType = 'breaking' | 'new' | 'update' | 'fix' | 'deprecate'

export interface ChangeEntry {
  version: string
  /** 배포일(YYYY-MM-DD). npm에 아직 올리지 않은 버전은 null */
  date: string | null
  /** npm에 배포하지 않은 문서 사이트 개발 단계 */
  prerelease?: boolean
  summary?: string
  changes: { type: ChangeType; content: string }[]
}

export const changeTypeLabels: Record<ChangeType, string> = {
  breaking: '호환성 변경',
  new: '신규',
  update: '업데이트',
  fix: '수정',
  deprecate: '지원 종료',
}

export const changelog: ChangeEntry[] = [
  {
    version: '0.1.4',
    date: '2026-12-06',
    changes: [
      { type: 'new', content: 'SegmentedControl 컴포넌트: 기간 필터·입금/출금 전환 (네이티브 라디오 그룹, 폼 제출 지원)' },
      { type: 'new', content: 'Stepper 컴포넌트: 단계 이름과 진행 상태 (가로·세로, aria-current="step", 상태 글자 안내)' },
      { type: 'new', content: 'EmptyState 컴포넌트: Empty State 패턴을 컴포넌트로 제공 (제목 태그 선택)' },
      { type: 'new', content: 'Result 컴포넌트: 송금 완료·실패·심사 중 결과 화면 (autoFocus로 제목에 포커스 이동)' },
      { type: 'new', content: 'Calendar 컴포넌트: 날짜 하나·기간 선택 (WAI-ARIA 날짜 그리드, 키보드 탐색, min·max·isDateDisabled). 문서에 SegmentedControl·BottomSheet와 조합한 거래 내역 기간 조회 예시 추가' },
      { type: 'new', content: '날짜 유틸 addDays·addMonths·formatDateFull·formatDateShort·todayISO 등: "YYYY-MM-DD" 문자열 기반이라 시간대와 무관하며, finance-design-system/utils에서 내보낸다' },
    ],
  },
  {
    version: '0.1.3',
    date: '2026-12-06',
    changes: [
      { type: 'new', content: '상승·하락 글자 토큰 --fds-color-text-rise / -fall (한국 관례: 상승 빨강, 하락 파랑. 오류 색과 분리)' },
      { type: 'new', content: '고정폭 숫자 토큰 --fds-font-numeric (tabular-nums)' },
      { type: 'new', content: 'Amount 컴포넌트: 천 단위 쉼표, 증감 색·부호, 소수 자릿수, 잔액 숨기기. 문자열 포맷 함수 formatAmount()는 서버 컴포넌트에서도 쓸 수 있도록 finance-design-system/utils에서 내보낸다' },
      { type: 'new', content: 'List·ListRow 컴포넌트: 거래 내역·계좌 목록·설정 메뉴 행 (일반·버튼·링크)' },
      { type: 'new', content: 'AmountInput 컴포넌트: 입력 중 천 단위 쉼표, "1만 2,000원" 보조 문구, 최대 금액 오류, 빠른 입력 버튼' },
      { type: 'new', content: 'formatKoreanAmount(): 금액을 만·억·조 단위로 표기 (finance-design-system/utils)' },
      { type: 'new', content: 'Alert 컴포넌트: 화면에 머무르는 안내·경고 배너 (info·success·warning·danger, 동작·닫기 버튼)' },
      { type: 'new', content: 'NumberPad 컴포넌트: 금액·비밀번호용 화면 숫자 키패드 (00·전체 삭제 키, 숫자 섞기)' },
      { type: 'new', content: 'PinInput 컴포넌트: 간편 비밀번호 입력 (점 표시, 진행 상황 안내, 하드웨어 키보드 지원)' },
      { type: 'breaking', content: 'Button: type 기본값을 "button"으로 변경 (폼 안에서 의도치 않게 제출되던 문제). 제출 버튼은 type="submit"을 명시해야 합니다' },
      { type: 'new', content: 'Modal·BottomSheet aria-label prop: title 없이 쓸 때(메뉴 시트 등) dialog에 이름을 붙인다' },
      { type: 'update', content: 'Modal·BottomSheet·Tooltip·Toaster 등장 애니메이션이 동작 줄이기(prefers-reduced-motion) 설정을 따른다' },
    ],
  },
  {
    version: '0.1.2',
    date: '2026-12-04',
    changes: [
      { type: 'fix', content: 'Card(onClick)·Toast 버튼: type="button"이 없어 폼 안에서 누르면 폼이 제출되던 문제' },
      { type: 'fix', content: 'Input·Textarea: 직접 넘긴 aria-describedby가 helperText·errorText 연결을 덮어쓰던 문제 → 함께 연결' },
      { type: 'fix', content: 'Avatar: 이니셜 아바타가 역할 없이 aria-label만 있어 이름이 읽히지 않던 문제 (role="img"), AvatarGroup "+N"에 "외 N명" 이름 추가' },
      { type: 'fix', content: 'Divider: label이 있는 구분선의 이름이 읽히지 않던 문제 (aria-label 연결)' },
      { type: 'fix', content: 'SkeletonText·SkeletonCard: 묶음 전체를 보조기술에서 숨김' },
      { type: 'fix', content: 'Chip: 장식 아이콘 숨김, 제거 버튼 이름을 "제거" → "{칩 이름} 제거"로 구체화' },
      { type: 'update', content: 'Textarea: 글자 수 표시를 매 입력마다 읽던 라이브 리전 대신 보조 설명으로 연결 (포커스할 때 읽힘)' },
      { type: 'new', content: 'Chip removeLabel, ChipGroup role="group"과 aria-label·aria-labelledby, Spinner label prop 추가' },
    ],
  },
  {
    version: '0.1.1',
    date: '2026-12-04',
    changes: [
      { type: 'fix', content: 'Checkbox: indeterminate가 실제 부분 선택 상태로 반영되지 않고 DOM 속성 경고를 내던 문제 (부분 선택 아이콘 추가)' },
      { type: 'fix', content: 'Checkbox·Radio·Toggle: description이 접근 가능한 이름에 섞이던 문제 → 이름은 label, 설명은 aria-describedby로 분리' },
      { type: 'fix', content: 'Modal·BottomSheet: description을 dialog의 aria-describedby로 연결' },
      { type: 'fix', content: 'Tabs: 패널(children) 없이 쓸 때 존재하지 않는 패널을 aria-controls로 가리키던 문제' },
      { type: 'fix', content: 'Progress: progressbar에 이름이 없던 문제 (label 연결, aria-label prop, 기본 이름 "진행률")' },
      { type: 'update', content: 'StepProgress: progressbar 역할과 "N단계 중 M단계" 값 텍스트 제공, aria-label prop 추가' },
      { type: 'update', content: 'Radio·RadioGroup에 \'use client\' 지시어 추가 (서버 컴포넌트에서 직접 import 가능)' },
    ],
  },
  {
    version: '0.1.0',
    date: '2026-12-04',
    summary: 'npm 패키지로 처음 배포하는 버전입니다. 이전 기록(0.0.x)은 문서 사이트 개발 단계입니다.',
    changes: [
      { type: 'breaking', content: 'React 18·19 지원 (peerDependencies: react·react-dom ^18 || ^19). 문서 사이트는 Next.js 16 + React 19' },
      { type: 'breaking', content: '개발·빌드 환경 Node.js 22.18 이상 필요 (패키지 사용에는 영향 없음)' },
      { type: 'new', content: 'npm 패키지 배포: CJS + ESM + 타입 선언, 컴포넌트 번들에 \'use client\' 지시어 포함, finance-design-system/utils 서브패스' },
      { type: 'new', content: 'Toaster와 toast() API 추가 (toast.success·error·warning·dismiss, 최대 개수, 호버·포커스 시 일시정지)' },
      { type: 'new', content: '글자용 파랑 토큰 --fds-color-text-primary-blue 추가 (흰 배경 대비 4.9:1 이상)' },
      { type: 'new', content: '버튼 배경 토큰 --fds-color-button-primary / -danger (+ hover) 추가 (흰 글자 대비 5.0:1 이상)' },
      { type: 'new', content: '상태 글자 토큰 --fds-color-text-success / -danger / -warning 추가' },
      { type: 'new', content: 'success·danger·warning·primary의 subtle 배경 토큰, 모든 Semantic·그림자 토큰의 다크 모드 값' },
      { type: 'update', content: '디자인 토큰을 lib/tokens.ts 단일 소스로 일원화, globals.css CSS 변수는 자동 생성' },
      { type: 'update', content: 'Button primary·danger 배경을 한 단계 진한 버튼 토큰으로 변경 (브랜드 색 #3182F6은 아이콘·테두리·포커스 링에 유지)' },
      { type: 'update', content: 'text-secondary(gray-700)·text-tertiary(gray-600) 대비 강화, 파란 글자·상태 글자를 새 토큰으로 교체' },
      { type: 'update', content: 'Tooltip: 트리거에 aria-describedby 연결, ESC로 닫기' },
      { type: 'update', content: 'Select: combobox 역할, aria-activedescendant, 비활성 옵션 건너뛰기' },
      { type: 'update', content: 'Toast: 상태별 색 대비 개선, live 속성으로 알림 영역 제어' },
      { type: 'fix', content: '다크 모드 토글이 시스템 테마에서 동작하지 않던 문제' },
      { type: 'fix', content: '모바일 메뉴를 ESC로 닫으면 메뉴 버튼으로 포커스가 돌아오도록 수정' },
      { type: 'fix', content: 'Modal·BottomSheet가 다시 렌더링될 때 포커스가 처음으로 돌아가던 문제' },
      { type: 'fix', content: '모바일 반응형 레이아웃, 진입 애니메이션 플러그인(tailwindcss-animate) 누락' },
      { type: 'fix', content: 'Input의 prefix 속성이 HTML 속성과 타입 충돌하던 문제' },
      { type: 'fix', content: '문서 사이트 전체 색 대비(WCAG AA) 위반 0건 (라이트·다크)' },
    ],
  },
  {
    version: '0.0.4',
    date: '2026-04-30',
    prerelease: true,
    changes: [
      { type: 'new', content: 'Accordion 컴포넌트 추가 (single/multiple 모드)' },
      { type: 'new', content: 'Chip / ChipGroup 컴포넌트 추가 (filter/tag 변형)' },
      { type: 'new', content: 'Avatar / AvatarGroup 컴포넌트 추가 (이니셜 폴백 지원)' },
      { type: 'new', content: 'Progress / StepProgress 컴포넌트 추가' },
      { type: 'new', content: 'Tooltip 컴포넌트 추가 (4방향 placement)' },
      { type: 'new', content: 'Divider 컴포넌트 추가 (horizontal/vertical, 레이블 지원)' },
      { type: 'new', content: 'Textarea 컴포넌트 추가 (글자 수 카운터, 에러 상태)' },
      { type: 'new', content: 'Pattern 섹션 신설: Form, Empty State, Error State, Loading State' },
      { type: 'new', content: 'Cmd+K 전역 검색 (CommandSearch) 추가' },
    ],
  },
  {
    version: '0.0.3',
    date: '2026-04-15',
    prerelease: true,
    changes: [
      { type: 'new', content: 'BottomSheet 컴포넌트 추가 (슬라이드 업, body scroll lock)' },
      { type: 'new', content: 'Tabs 컴포넌트 추가 (line/pill 변형, render prop 지원)' },
      { type: 'new', content: 'Select 컴포넌트 추가 (커스텀 드롭다운, 제어/비제어)' },
      { type: 'new', content: 'Radio / RadioGroup 컴포넌트 추가' },
      { type: 'new', content: 'Spinner 컴포넌트 추가 (sm/md/lg, 3가지 변형)' },
      { type: 'new', content: 'Skeleton / SkeletonText / SkeletonCard 컴포넌트 추가' },
      { type: 'new', content: 'Card / CardHeader / CardTitle / CardDescription / CardFooter 추가' },
      { type: 'new', content: "Motion 토큰 페이지 추가 (duration, easing, Do/Don't)" },
      { type: 'new', content: 'Layout/Grid 페이지 추가 (브레이크포인트, Z-index 시스템)' },
      { type: 'update', content: 'Icons 페이지: 32개 실제 SVG 아이콘으로 교체 (이름별 개별 구현)' },
      { type: 'fix', content: 'TableOfContents: 중복 키 경고 수정 (slugify + id 자동 부여)' },
    ],
  },
  {
    version: '0.0.2',
    date: '2026-04-01',
    prerelease: true,
    changes: [
      { type: 'new', content: 'Toast 컴포넌트 추가 (4가지 변형, 자동 닫기)' },
      { type: 'new', content: 'Modal 컴포넌트 추가 (size 변형, 접근성 지원)' },
      { type: 'new', content: 'Badge 컴포넌트 추가 (dot 모드 포함)' },
      { type: 'new', content: 'Toggle 컴포넌트 추가 (sm/md/lg 크기)' },
      { type: 'update', content: 'Button: loading 상태 시 클릭 차단 처리 강화' },
      { type: 'update', content: 'Input: suffix/prefix 지원 추가' },
      { type: 'fix', content: '다크모드에서 border 색상 번짐 현상 수정' },
    ],
  },
  {
    version: '0.0.1',
    date: '2026-03-15',
    prerelease: true,
    changes: [
      { type: 'new', content: '디자인 시스템 가이드 최초 출시' },
      { type: 'new', content: 'Getting Started 페이지' },
      { type: 'new', content: '디자인 원칙 페이지 (명확성, 일관성, 효율성, 신뢰)' },
      { type: 'new', content: 'Foundation: 색상 토큰 시스템 (Primitive + Semantic)' },
      { type: 'new', content: 'Foundation: 타이포그래피 스케일' },
      { type: 'new', content: 'Foundation: 간격 시스템 (4px 베이스)' },
      { type: 'new', content: 'Foundation: 아이콘 가이드' },
      { type: 'new', content: 'Button 컴포넌트 (5가지 variant, 3가지 size)' },
      { type: 'new', content: 'Input 컴포넌트 (에러/보조 텍스트, forwardRef)' },
      { type: 'new', content: 'Checkbox 컴포넌트 (intermediate 상태 지원)' },
      { type: 'new', content: '다크모드 지원 (next-themes)' },
      { type: 'new', content: '인터랙티브 Playground' },
    ],
  },
]
