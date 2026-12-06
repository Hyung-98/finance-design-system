# Changelog

<!-- 이 파일은 lib/changelog.ts에서 생성됩니다. 직접 수정하지 말고 `npm run changelog`를 실행하세요. -->

npm 패키지는 0.1.0부터 배포됩니다. 0.0.x는 패키지 배포 전 문서 사이트를 만들던 단계의 기록입니다.

## 0.1.4 (2026-12-06)

### 신규

- SegmentedControl 컴포넌트: 기간 필터·입금/출금 전환 (네이티브 라디오 그룹, 폼 제출 지원)
- Stepper 컴포넌트: 단계 이름과 진행 상태 (가로·세로, aria-current="step", 상태 글자 안내)
- EmptyState 컴포넌트: Empty State 패턴을 컴포넌트로 제공 (제목 태그 선택)
- Result 컴포넌트: 송금 완료·실패·심사 중 결과 화면 (autoFocus로 제목에 포커스 이동)
- Calendar 컴포넌트: 날짜 하나·기간 선택 (WAI-ARIA 날짜 그리드, 키보드 탐색, min·max·isDateDisabled). 문서에 SegmentedControl·BottomSheet와 조합한 거래 내역 기간 조회 예시 추가
- 날짜 유틸 addDays·addMonths·formatDateFull·formatDateShort·todayISO 등: "YYYY-MM-DD" 문자열 기반이라 시간대와 무관하며, finance-design-system/utils에서 내보낸다

## 0.1.3 (2026-12-06)

### 호환성 변경

- Button: type 기본값을 "button"으로 변경 (폼 안에서 의도치 않게 제출되던 문제). 제출 버튼은 type="submit"을 명시해야 합니다

### 신규

- 상승·하락 글자 토큰 --fds-color-text-rise / -fall (한국 관례: 상승 빨강, 하락 파랑. 오류 색과 분리)
- 고정폭 숫자 토큰 --fds-font-numeric (tabular-nums)
- Amount 컴포넌트: 천 단위 쉼표, 증감 색·부호, 소수 자릿수, 잔액 숨기기. 문자열 포맷 함수 formatAmount()는 서버 컴포넌트에서도 쓸 수 있도록 finance-design-system/utils에서 내보낸다
- List·ListRow 컴포넌트: 거래 내역·계좌 목록·설정 메뉴 행 (일반·버튼·링크)
- AmountInput 컴포넌트: 입력 중 천 단위 쉼표, "1만 2,000원" 보조 문구, 최대 금액 오류, 빠른 입력 버튼
- formatKoreanAmount(): 금액을 만·억·조 단위로 표기 (finance-design-system/utils)
- Alert 컴포넌트: 화면에 머무르는 안내·경고 배너 (info·success·warning·danger, 동작·닫기 버튼)
- NumberPad 컴포넌트: 금액·비밀번호용 화면 숫자 키패드 (00·전체 삭제 키, 숫자 섞기)
- PinInput 컴포넌트: 간편 비밀번호 입력 (점 표시, 진행 상황 안내, 하드웨어 키보드 지원)
- Modal·BottomSheet aria-label prop: title 없이 쓸 때(메뉴 시트 등) dialog에 이름을 붙인다

### 업데이트

- Modal·BottomSheet·Tooltip·Toaster 등장 애니메이션이 동작 줄이기(prefers-reduced-motion) 설정을 따른다

## 0.1.2 (2026-12-04)

### 신규

- Chip removeLabel, ChipGroup role="group"과 aria-label·aria-labelledby, Spinner label prop 추가

### 업데이트

- Textarea: 글자 수 표시를 매 입력마다 읽던 라이브 리전 대신 보조 설명으로 연결 (포커스할 때 읽힘)

### 수정

- Card(onClick)·Toast 버튼: type="button"이 없어 폼 안에서 누르면 폼이 제출되던 문제
- Input·Textarea: 직접 넘긴 aria-describedby가 helperText·errorText 연결을 덮어쓰던 문제 → 함께 연결
- Avatar: 이니셜 아바타가 역할 없이 aria-label만 있어 이름이 읽히지 않던 문제 (role="img"), AvatarGroup "+N"에 "외 N명" 이름 추가
- Divider: label이 있는 구분선의 이름이 읽히지 않던 문제 (aria-label 연결)
- SkeletonText·SkeletonCard: 묶음 전체를 보조기술에서 숨김
- Chip: 장식 아이콘 숨김, 제거 버튼 이름을 "제거" → "{칩 이름} 제거"로 구체화

## 0.1.1 (2026-12-04)

### 업데이트

- StepProgress: progressbar 역할과 "N단계 중 M단계" 값 텍스트 제공, aria-label prop 추가
- Radio·RadioGroup에 'use client' 지시어 추가 (서버 컴포넌트에서 직접 import 가능)

### 수정

- Checkbox: indeterminate가 실제 부분 선택 상태로 반영되지 않고 DOM 속성 경고를 내던 문제 (부분 선택 아이콘 추가)
- Checkbox·Radio·Toggle: description이 접근 가능한 이름에 섞이던 문제 → 이름은 label, 설명은 aria-describedby로 분리
- Modal·BottomSheet: description을 dialog의 aria-describedby로 연결
- Tabs: 패널(children) 없이 쓸 때 존재하지 않는 패널을 aria-controls로 가리키던 문제
- Progress: progressbar에 이름이 없던 문제 (label 연결, aria-label prop, 기본 이름 "진행률")

## 0.1.0 (2026-12-04)

npm 패키지로 처음 배포하는 버전입니다. 이전 기록(0.0.x)은 문서 사이트 개발 단계입니다.

### 호환성 변경

- React 18·19 지원 (peerDependencies: react·react-dom ^18 || ^19). 문서 사이트는 Next.js 16 + React 19
- 개발·빌드 환경 Node.js 22.18 이상 필요 (패키지 사용에는 영향 없음)

### 신규

- npm 패키지 배포: CJS + ESM + 타입 선언, 컴포넌트 번들에 'use client' 지시어 포함, finance-design-system/utils 서브패스
- Toaster와 toast() API 추가 (toast.success·error·warning·dismiss, 최대 개수, 호버·포커스 시 일시정지)
- 글자용 파랑 토큰 --fds-color-text-primary-blue 추가 (흰 배경 대비 4.9:1 이상)
- 버튼 배경 토큰 --fds-color-button-primary / -danger (+ hover) 추가 (흰 글자 대비 5.0:1 이상)
- 상태 글자 토큰 --fds-color-text-success / -danger / -warning 추가
- success·danger·warning·primary의 subtle 배경 토큰, 모든 Semantic·그림자 토큰의 다크 모드 값

### 업데이트

- 디자인 토큰을 lib/tokens.ts 단일 소스로 일원화, globals.css CSS 변수는 자동 생성
- Button primary·danger 배경을 한 단계 진한 버튼 토큰으로 변경 (브랜드 색 #3182F6은 아이콘·테두리·포커스 링에 유지)
- text-secondary(gray-700)·text-tertiary(gray-600) 대비 강화, 파란 글자·상태 글자를 새 토큰으로 교체
- Tooltip: 트리거에 aria-describedby 연결, ESC로 닫기
- Select: combobox 역할, aria-activedescendant, 비활성 옵션 건너뛰기
- Toast: 상태별 색 대비 개선, live 속성으로 알림 영역 제어

### 수정

- 다크 모드 토글이 시스템 테마에서 동작하지 않던 문제
- 모바일 메뉴를 ESC로 닫으면 메뉴 버튼으로 포커스가 돌아오도록 수정
- Modal·BottomSheet가 다시 렌더링될 때 포커스가 처음으로 돌아가던 문제
- 모바일 반응형 레이아웃, 진입 애니메이션 플러그인(tailwindcss-animate) 누락
- Input의 prefix 속성이 HTML 속성과 타입 충돌하던 문제
- 문서 사이트 전체 색 대비(WCAG AA) 위반 0건 (라이트·다크)

## 0.0.4 (2026-04-30 · 패키지 배포 전)

### 신규

- Accordion 컴포넌트 추가 (single/multiple 모드)
- Chip / ChipGroup 컴포넌트 추가 (filter/tag 변형)
- Avatar / AvatarGroup 컴포넌트 추가 (이니셜 폴백 지원)
- Progress / StepProgress 컴포넌트 추가
- Tooltip 컴포넌트 추가 (4방향 placement)
- Divider 컴포넌트 추가 (horizontal/vertical, 레이블 지원)
- Textarea 컴포넌트 추가 (글자 수 카운터, 에러 상태)
- Pattern 섹션 신설: Form, Empty State, Error State, Loading State
- Cmd+K 전역 검색 (CommandSearch) 추가

## 0.0.3 (2026-04-15 · 패키지 배포 전)

### 신규

- BottomSheet 컴포넌트 추가 (슬라이드 업, body scroll lock)
- Tabs 컴포넌트 추가 (line/pill 변형, render prop 지원)
- Select 컴포넌트 추가 (커스텀 드롭다운, 제어/비제어)
- Radio / RadioGroup 컴포넌트 추가
- Spinner 컴포넌트 추가 (sm/md/lg, 3가지 변형)
- Skeleton / SkeletonText / SkeletonCard 컴포넌트 추가
- Card / CardHeader / CardTitle / CardDescription / CardFooter 추가
- Motion 토큰 페이지 추가 (duration, easing, Do/Don't)
- Layout/Grid 페이지 추가 (브레이크포인트, Z-index 시스템)

### 업데이트

- Icons 페이지: 32개 실제 SVG 아이콘으로 교체 (이름별 개별 구현)

### 수정

- TableOfContents: 중복 키 경고 수정 (slugify + id 자동 부여)

## 0.0.2 (2026-04-01 · 패키지 배포 전)

### 신규

- Toast 컴포넌트 추가 (4가지 변형, 자동 닫기)
- Modal 컴포넌트 추가 (size 변형, 접근성 지원)
- Badge 컴포넌트 추가 (dot 모드 포함)
- Toggle 컴포넌트 추가 (sm/md/lg 크기)

### 업데이트

- Button: loading 상태 시 클릭 차단 처리 강화
- Input: suffix/prefix 지원 추가

### 수정

- 다크모드에서 border 색상 번짐 현상 수정

## 0.0.1 (2026-03-15 · 패키지 배포 전)

### 신규

- 디자인 시스템 가이드 최초 출시
- Getting Started 페이지
- 디자인 원칙 페이지 (명확성, 일관성, 효율성, 신뢰)
- Foundation: 색상 토큰 시스템 (Primitive + Semantic)
- Foundation: 타이포그래피 스케일
- Foundation: 간격 시스템 (4px 베이스)
- Foundation: 아이콘 가이드
- Button 컴포넌트 (5가지 variant, 3가지 size)
- Input 컴포넌트 (에러/보조 텍스트, forwardRef)
- Checkbox 컴포넌트 (intermediate 상태 지원)
- 다크모드 지원 (next-themes)
- 인터랙티브 Playground
