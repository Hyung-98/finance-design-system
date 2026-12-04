import { defineConfig, type Options } from 'tsup'

const shared: Options = {
  format: ['cjs', 'esm'],
  dts: {
    compilerOptions: {
      incremental: false,
    },
  },
  sourcemap: true,
  external: ['react', 'react-dom', 'next', 'next-themes'],
  // tsconfig 설정과 상관없이 자동 JSX 런타임(react/jsx-runtime)으로 변환해
  // 소비 측에서 React를 import하지 않아도 동작하도록 한다.
  esbuildOptions(options) {
    options.jsx = 'automatic'
  },
}

export default defineConfig([
  {
    ...shared,
    // 컴포넌트는 hook을 사용하므로 RSC 환경에서 클라이언트 경계로 인식되도록 지시어를 보존한다.
    entry: { index: 'components/fds/index.ts' },
    banner: { js: "'use client'" },
  },
  {
    ...shared,
    // cn, 토큰 등 유틸은 서버 컴포넌트에서도 호출 가능해야 하므로 지시어를 붙이지 않는다.
    entry: { utils: 'lib/index.ts' },
  },
])
