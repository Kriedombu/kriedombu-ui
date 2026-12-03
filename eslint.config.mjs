import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"

import { kuiLint } from "./components/lint/index.ts"

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // 화면 코드는 목(lib/mock)을 부르지 않는다 — 데이터는 견본 연결층(app/(sample)/_sample/server-api.ts · client-api.ts) (backlog 56).
  // 목을 부르는 곳은 그 연결층뿐이다(HTTP 목 API는 뺐다 — 결정 97)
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
                "화면 코드는 목을 부르지 않는다 — 데이터는 app/(sample)/_sample의 server-api.ts · client-api.ts",
            },
          ],
        },
      ],
    },
  },
  // 견본 앱은 패키지를 kriedombu-ui로 부른다 — 안쪽 파일을 부르지 않는다(견본 관례 0 · 첫 일 :99)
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
                "견본 앱은 kriedombu-ui · kriedombu-ui/next · kriedombu-ui/app · kriedombu-ui/app/next로만 부른다(HeroUI를 바로 쓰거나 안쪽 파일을 부르지 않는다)",
            },
          ],
        },
      ],
    },
  },
  // 날짜 · 시각 글은 런타임 ICU에 맡기지 않는다 — 서버(Node)와 브라우저의 ICU · CLDR 판이 다르면 글이 갈려 붙이기가 깨진다(React #418).
  // CLDR 49가 한국어 숫자 날짜를 「2026/11/25」로 바꿔 Node 26(ICU 79)의 서버 HTML과 브라우저(CLDR 48)의 첫 그림이 갈렸다(2026-12-03).
  // 보이는 꼴은 시스템이 정한다: 날짜 dateText · 시각 timeText(components/input/date-text.ts) · 구획 사이 글 literalText(segment-field.tsx)
  {
    files: [
      "app/**/*.{ts,tsx}",
      "components/**/*.{ts,tsx}",
      "hooks/**/*.{ts,tsx}",
      "lib/**/*.{ts,tsx}",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "MemberExpression[object.name='Intl'][property.name='DateTimeFormat']",
          message:
            "날짜 · 시각 글을 Intl.DateTimeFormat에 맡기지 않는다(ICU 판마다 달라 서버 · 브라우저가 갈림) — dateText · timeText를 쓴다",
        },
        {
          selector:
            "CallExpression[callee.property.name=/^toLocale(Date|Time)String$/]",
          message:
            "toLocaleDateString · toLocaleTimeString은 ICU 판마다 글이 다르다 — dateText · timeText를 쓴다",
        },
        {
          selector:
            "ImportSpecifier[imported.name=/^(DateFormatter|useDateFormatter)$/]",
          message:
            "DateFormatter는 ICU 판마다 글이 다르다 — dateText · timeText를 쓴다",
        },
        {
          // 글 없는 구획은 react-aria가 브라우저 Intl로 만든 글(segment.text — 오전/오후 「AM · PM」)을 그린다(2026-12-03 스팀덱 리눅스 웹킷 #418)
          selector:
            "JSXOpeningElement[name.name='DateSegment'][selfClosing=true]",
          message:
            "DateSegment에 글을 준다 — 글이 없으면 react-aria가 브라우저 Intl로 만든 오전/오후 글을 그린다(segment-field.tsx timeText)",
        },
      ],
    },
  },
  // 크기 감시는 observeSize(components/core/observe-size.ts — 콜백 일을 다음 그림으로)로만. 콜백 안에서 배치를 바꾸면 같은 그림의 알림이 남아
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
            "크기 감시는 observeSize(components/core/observe-size.ts)로 — 콜백 안의 배치 바꿈이 같은 그림의 알림을 남긴다(ResizeObserver loop)",
        },
      ],
      "no-restricted-properties": [
        "error",
        {
          object: "window",
          property: "ResizeObserver",
          message:
            "크기 감시는 observeSize(components/core/observe-size.ts)로 — 콜백 안의 배치 바꿈이 같은 그림의 알림을 남긴다(ResizeObserver loop)",
        },
        {
          object: "globalThis",
          property: "ResizeObserver",
          message:
            "크기 감시는 observeSize(components/core/observe-size.ts)로 — 콜백 안의 배치 바꿈이 같은 그림의 알림을 남긴다(ResizeObserver loop)",
        },
      ],
    },
  },
  {
    files: ["tests/**/*.mjs"],
    rules: { "import/no-anonymous-default-export": "off" },
  },
  // 시험 · 검사 스크립트는 타입 검사(tsc)가 보지 않는다 — 가져오지 않은 이름을 린트가 잡는다
  // (2026-12-01 붙음 도구를 옮기며 toast.mjs가 hydratedPage를 가져오지 않아 그 시험만 빨강 — 전체 다시 재기에서야 드러남)
  {
    files: ["tests/**/*.mjs", "scripts/**/*.mjs"],
    rules: { "no-undef": "error" },
  },
  // 조립 린트(kriedombu-ui/eslint — D10 ②)를 견본 화면(app/(sample) — 앱이 쓰는 꼴)과 황금 페이지(golden · app/golden — D10 ⑤, 탈출 없이 0)에 건다.
  // 부품 쪽 · 한 페이지 설명(app/(kui))은 부품을 보여 주는 문서라 걸지 않는다
  ...kuiLint.map((c) => ({
    ...c,
    files: [
      "app/(sample)/**/*.{ts,tsx}",
      "golden/**/*.{ts,tsx}",
      "app/golden/**/*.{ts,tsx}",
    ],
  })),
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
    // 리서치 원자료 · 도구(화면 코드 아님)
    "research/**",
    // 조립 측정기의 고정 입력(앱 꼴 견본 — 일부러 위반을 담는다)
    "scripts/fixtures/**",
    "외부검토/**",
    "dist/**",
    ".claude/**",
  ]),
])

export default eslintConfig
