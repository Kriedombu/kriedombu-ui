import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // 화면 코드는 목(lib/mock)을 부르지 않는다 — 데이터는 연결층(lib/api/server.ts · client.ts), 계약 문구는 lib/api/messages.ts (backlog 56).
  // 목을 부르는 곳은 연결층 lib/api/server.ts(목 모드)와 목 Route Handler(app/api/**)뿐이다
  {
    files: [
      "app/**/*.{ts,tsx}",
      "components/**/*.{ts,tsx}",
      "hooks/**/*.{ts,tsx}",
      "lib/api/**/*.ts",
      "lib/presets/**/*.{ts,tsx}",
      "lib/sample/**/*.{ts,tsx}",
      "lib/site.ts",
      "lib/utils.ts",
    ],
    ignores: ["app/api/**", "lib/api/server.ts"],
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
                "화면 코드는 목을 부르지 않는다 — 데이터는 lib/api(server.ts · client.ts), 계약 문구는 lib/api/messages.ts",
            },
          ],
        },
      ],
    },
  },
  // 견본 앱은 패키지를 kriedombu-ui로 부른다 — 안쪽 파일을 부르지 않는다(견본 관례 0 · 첫 일 :99)
  {
    files: ["app/**/*.{ts,tsx}", "lib/**/*.{ts,tsx}"],
    ignores: ["app/_base/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/components/*", "**/components/*", "@heroui/*"],
              message:
                "견본 앱은 kriedombu-ui · kriedombu-ui/next로만 부른다(HeroUI를 바로 쓰거나 안쪽 파일을 부르지 않는다)",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["tests/**/*.mjs"],
    rules: { "import/no-anonymous-default-export": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // 리서치 원자료 · 도구(화면 코드 아님) · 생성 파일(계약에서 만든 타입)
    "research/**",
    "외부검토/**",
    "dist/**",
    ".claude/**",
    "lib/api/schema.d.ts",
  ]),
])

export default eslintConfig
