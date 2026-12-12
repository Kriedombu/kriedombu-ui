import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"

import { kuiLint, kuiPlugin } from "./components/lint/index.ts"
import { kuiLocalPlugin } from "./scripts/lib/lint-render-state.mjs"

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // 화면 코드는 목(lib/mock)을 import하지 않는다 — 데이터는 데모 연결층(app/(sample)/_sample/server-api.ts · client-api.ts) (backlog 56).
  // 목을 import하는 곳은 그 연결층뿐이다(HTTP 목 API는 뺐다 — 결정 97)
  {
    files: [
      "app/**/*.{ts,tsx}",
      "components/**/*.{ts,tsx}",
      "hooks/**/*.{ts,tsx}",
      "lib/sample/**/*.{ts,tsx}",
      "lib/site.ts",
      "lib/utils.ts",
    ],
    ignores: [
      "app/(sample)/_sample/server-api.ts",
      "app/(sample)/_sample/client-api.ts",
      "app/(sample)/_sample/mock-result.ts",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/lib/mock",
                "@/lib/mock/*",
                "**/lib/mock",
                "**/lib/mock/*",
              ],
              message:
                "화면 코드는 목을 import하지 않는다 — 데이터는 app/(sample)/_sample의 server-api.ts · client-api.ts",
            },
          ],
        },
      ],
    },
  },
  // 데모 앱은 패키지를 kriedombu-ui로 import한다 — 안쪽 파일을 import하지 않는다(데모 관례 0 · 첫 일 :99)
  {
    files: ["app/**/*.{ts,tsx}", "lib/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/components/*", "**/components/*", "@heroui/*"],
              message:
                "데모 앱은 kriedombu-ui · kriedombu-ui/next · kriedombu-ui/app · kriedombu-ui/app/next로만 import한다(HeroUI를 바로 쓰거나 안쪽 파일을 import하지 않는다)",
            },
          ],
        },
      ],
    },
  },
  // 날짜 · 시각 글은 런타임 ICU에 맡기지 않는다 — 서버(Node)와 브라우저의 ICU · CLDR 버전이 다르면 글이 갈려 하이드레이션이 깨진다(React #418).
  // CLDR 49가 한국어 숫자 날짜를 「2026/11/25」로 바꿔 Node 26(ICU 79)의 서버 HTML과 브라우저(CLDR 48)의 첫 렌더가 갈렸다(2026-12-03).
  // 보이는 형식은 시스템이 정한다: 날짜 dateText · 시각 timeText(components/input/date-text.ts) · 세그먼트 사이 글 literalText(segment-field.tsx)
  {
    files: [
      "app/**/*.{ts,tsx}",
      "components/**/*.{ts,tsx}",
      "hooks/**/*.{ts,tsx}",
      "lib/**/*.{ts,tsx}",
    ],
    // 길 목록은 앱 컴포지션 린트와 한 곳(components/lint/rules.ts RUNTIME_DATE_PATHS — D10 ⑥ 고침 3: 직접 둔 사본 둘이 toLocaleString을 놓쳤음)
    plugins: { kui: kuiPlugin },
    rules: { "kui/no-runtime-date-format": "error" },
  },
  // 직접 계산한 날짜 · 시각 글(결정 161 ④ — 누락 기능 G9 구멍)은 데모 데이터(lib)에도 — 샘플 화면이 보이는 글의 출처라 형식이 갈리면 화면 날짜 형식이 둘이 된다.
  // 패키지(components)는 그 계산을 맡는 위치(date-text.ts)라 걸지 않는다. 샘플 화면 · 예제 페이지는 아래 컴포지션 린트가 건다
  {
    files: ["lib/**/*.{ts,tsx}"],
    plugins: { kui: kuiPlugin },
    rules: { "kui/no-hand-date": "error" },
  },
  // ResizeObserver는 observeSize(components/core/observe-size.ts — 콜백 일을 다음 그림으로)로만. 콜백 안에서 배치를 바꾸면 같은 그림의 알림이 남아
  // 「ResizeObserver loop completed with undelivered notifications」(2026-12-04 스팀덱 리눅스 웹킷 form-dialog UC-57-14 · 15번 중 13번)
  {
    files: ["components/**/*.{ts,tsx}"],
    ignores: ["components/core/observe-size.ts"],
    rules: {
      "no-restricted-globals": [
        "error",
        {
          name: "ResizeObserver",
          message:
            "ResizeObserver는 observeSize(components/core/observe-size.ts)로 — 콜백 안의 배치 바꿈이 같은 그림의 알림을 남긴다(ResizeObserver loop)",
        },
      ],
      "no-restricted-properties": [
        "error",
        {
          object: "window",
          property: "ResizeObserver",
          message:
            "ResizeObserver는 observeSize(components/core/observe-size.ts)로 — 콜백 안의 배치 바꿈이 같은 그림의 알림을 남긴다(ResizeObserver loop)",
        },
        {
          object: "globalThis",
          property: "ResizeObserver",
          message:
            "ResizeObserver는 observeSize(components/core/observe-size.ts)로 — 콜백 안의 배치 바꿈이 같은 그림의 알림을 남긴다(ResizeObserver loop)",
        },
      ],
    },
  },
  // 그리는 중에도 바꾸는 상태는 useRenderState(components/core/render-state.ts — useReducer 위)로만. useState의 미리 계산(eager state)이
  // 버려진 그리기가 남긴 lastRenderedState와 비교해 바깥 갱신을 삼킨다(2026-12-06 스팀덱 firefox NavProgress 뒤로 가기 · 결정 154)
  {
    files: ["components/**/*.{ts,tsx}"],
    plugins: { "kui-local": kuiLocalPlugin },
    rules: {
      "kui-local/render-state": "error",
      // 운영에서 그리다 던지지 않음(결정 198 ④ · E8)
      "kui-local/dev-throw": "error",
    },
  },
  // 콤보는 포커스만으로 열지 않는다(결정 182) — HeroUI ComboBox는 menuTrigger를 빼면 "focus"가 기본이고, 열린 동안 react-aria가 필드 · 패널 밖을
  // aria-hidden으로 감춰(useComboBox ariaHideOutside · 끄는 길 없음 — react-spectrum #4937) VoiceOver 커서가 필드에 닿기만 해도 패널 안에 갇혔다.
  // 컴포넌트만 — no-restricted-syntax는 블록마다 통째로 바뀌므로 데모(app) 블록과 겹치지 않게 둔다
  {
    files: ["components/**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "JSXAttribute[name.name='menuTrigger'] Literal[value='focus']",
          message:
            'menuTrigger "focus" 금지 — 포커스만으로 패널을 열면 VoiceOver 커서가 패널 안에 갇힌다. "input" + 누르면 모든 보기(결정 182 · ComboBox.tsx OpenOnPress)',
        },
        {
          selector:
            "JSXOpeningElement[name.name='HeroComboBox']:not(:has(JSXAttribute[name.name='menuTrigger']))",
          message:
            'HeroUI ComboBox는 menuTrigger를 빼면 "focus"가 기본 — menuTrigger를 "input"(또는 "manual")로 적는다(결정 182)',
        },
      ],
    },
  },
  // 테스트용 값 필드(결정 174 G1) — 데모의 네이티브 <output>은 스크린 리더가 「0」 · 「output이(가) 비어 있음」을 읽는다. TestOut(aria-hidden)으로만
  {
    files: ["app/(kui)/**/*.tsx"],
    ignores: ["app/(kui)/parts/_demos/_test-out.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXOpeningElement[name.name='output']",
          message:
            "테스트용 값 필드는 TestOut(app/(kui)/parts/_demos/_test-out.tsx — aria-hidden) — 네이티브 <output>은 스크린 리더가 「0」을 읽는다(결정 174 G1)",
        },
      ],
    },
  },
  // 낭독 경계(결정 174 A) — 공백만 있는 글 마디를 {식} 옆에 두지 않는다(서버 그림의 주석 사이에 끼어 NVDA가 버림 · 「1Button」).
  // 컴포넌트와 데모 앱 모두(데모 h1도 같은 패턴이었음). 붙은 칸 경계는 check:a11y 낭독 경계(tests/sr-gaps.mjs)가 브라우저에서 검사한다
  {
    files: ["components/**/*.tsx", "app/**/*.tsx", "examples/**/*.tsx"],
    plugins: { "kui-local": kuiLocalPlugin },
    // 빈줄(결정 183 N2) — 시각적으로 숨긴 텍스트가 블록을 품거나 SrGap이 블록 사이에 있으면 NVDA가 「빈줄」로 읽는다(브라우저 그물: check:a11y 빈줄 · tests/sr-blanks.mjs)
    rules: { "kui-local/sr-gap": "error", "kui-local/sr-blank": "error" },
  },
  {
    files: ["tests/**/*.mjs"],
    rules: { "import/no-anonymous-default-export": "off" },
  },
  // 테스트 · 검사 스크립트는 타입 검사(tsc)가 보지 않는다 — 가져오지 않은 이름을 린트가 잡는다
  // (2026-12-01 하이드레이션 도구를 옮기며 toast.mjs가 hydratedPage를 가져오지 않아 그 테스트만 실패 — 전체 다시 실행에서야 드러남)
  {
    files: ["tests/**/*.mjs", "scripts/**/*.mjs"],
    rules: { "no-undef": "error" },
  },
  // Windows에서도 도는 스크립트(결정 176 — 2026-12-10 스팀덱 네이티브 Windows에서 gate:fast 7단계가 환경 탓으로 실패): 경로 · .cmd 띄우기 ·
  // 프로세스 그룹 끄기 · 폴더 링크는 bin/platform.mjs(relPath · slash · cmdArgs · killTree · linkDir)로만
  {
    files: ["tests/**/*.mjs", "scripts/**/*.mjs", "bin/**/*.mjs"],
    ignores: ["bin/platform.mjs"],
    rules: {
      "no-restricted-properties": [
        "error",
        {
          object: "path",
          property: "relative",
          message:
            "path.relative는 Windows에서 「\\」를 낸다 — bin/platform.mjs relPath(열쇠 · 대조 · 정규식에 쓰는 경로는 「/」 하나로)",
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          paths: ["node:fs", "fs"].map((name) => ({
            name,
            importNames: ["symlinkSync"],
            message:
              "Windows symlink는 개발자 모드 · 관리자가 있어야 만든다(EPERM) — bin/platform.mjs linkDir(junction)",
          })),
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "CallExpression[callee.name=/^(spawn|spawnSync|execFile|execFileSync)$/] > Literal:first-child[value=/^(pnpm|npm|npx|yarn|next|tsc|eslint|prettier|playwright)$/]",
          message:
            "pnpm · npx · node_modules/.bin은 Windows에서 .cmd라 셸 없이 뜨지 않는다(CVE-2024-27980) — spawnSync(...cmdArgs(명령, 인자, 옵션)) (bin/platform.mjs)",
        },
        {
          selector:
            "CallExpression[callee.name=/^(spawn|spawnSync|execFile|execFileSync|sh|run)$/] > Literal:first-child[value='tar']",
          message:
            "Git Bash의 GNU tar는 「C:」를 원격 호스트로 읽는다 — bin/platform.mjs extractTar(풀 위치를 cwd로 · 상대 경로)",
        },
        {
          selector:
            "ImportExpression > CallExpression.source[callee.object.name='path']",
          message:
            "import()에 파일 경로를 그대로 전달하면 Windows에서 「C:」를 URL 형식으로 읽어 실패한다 — pathToFileURL(경로).href",
        },
        {
          selector:
            "CallExpression[callee.property.name='kill'] > UnaryExpression[operator='-']",
          message:
            "process.kill(-pid)(프로세스 그룹)은 Windows에 없다 — bin/platform.mjs killTree",
        },
      ],
    },
  },
  // 컴포지션 린트(kriedombu-ui/eslint — D10 ②)를 데모 화면(app/(sample) — 앱이 쓰는 패턴)과 예제 페이지(examples · app/examples — D10 ⑤, 억제 없이 0)에 건다.
  // 컴포넌트 페이지 · 한 페이지 설명(app/(kui))은 컴포넌트를 보여 주는 문서라 걸지 않는다
  ...kuiLint.map((c) => ({
    ...c,
    files: [
      "app/(sample)/**/*.{ts,tsx}",
      "examples/**/*.{ts,tsx}",
      "app/examples/**/*.{ts,tsx}",
    ],
  })),
  // 예제 global-error는 앱에서 app/global-error.tsx 위치에 놓인다(결정 198 ④ E2). no-head-element는 파일이 app/ 아래인지로
  // 판단해 examples/에서만 거짓 경고를 낸다 — 앱 위치에서는 나지 않음(check:examples-app이 그 위치에서 앱 린트 형식으로 빌드)
  {
    files: ["examples/global-error.tsx"],
    rules: { "@next/next/no-head-element": "off" },
  },
  // ESLint 형에는 JSX 노드가 없어 규칙 몸은 노드를 any로 읽는다(억제 주석 대신 이 파일만)
  {
    files: ["components/lint/rules.ts"],
    rules: { "@typescript-eslint/no-explicit-any": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".next-review/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // 리서치 원본 데이터 · 도구(화면 코드 아님)
    "research/**",
    // 컴포지션 측정 스크립트의 고정 입력(앱 형태 데모 — 일부러 위반을 담는다)
    "scripts/fixtures/**",
    "dist/**",
    ".claude/**",
  ]),
])

export default eslintConfig
