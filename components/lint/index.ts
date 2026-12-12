// kriedombu-ui/eslint — 앱이 켜는 컴포지션 린트(액션플랜 D10 ② · 결정 121). ESLint 9 flat config
//   import { kuiLint } from "kriedombu-ui/eslint"
//   const config = [...앱 설정, ...kuiLint]
//   export default config  (이름 붙여 내보냄 — 익명이면 eslint-config-next import/no-anonymous-default-export 경고)
// 억제 주석으로 검사를 끄지 못하게 noInlineConfig를 켠다(Builder.io · ESLint linterOptions.noInlineConfig) — 정상 예외는 억제 주석
// `kui-allow 규칙이름: 이유`(장부: `kriedombu-ui check`)
import type { ESLint, Linter } from "eslint"

import { RULES } from "./rules.ts"

/** 컴포지션 규칙 묶음(플러그인 이름 kui — 규칙은 kui/no-heroui-import …) */
export const kuiPlugin: ESLint.Plugin = {
  meta: { name: "kriedombu-ui" },
  rules: { ...RULES },
}

/** 앱 설정 배열 끝에 펼쳐 넣는 컴포지션 린트 — 원본 규칙(RULES) 모두를 오류로 · 인라인 설정 주석 끔 */
export const kuiLint: Linter.Config[] = [
  {
    name: "kriedombu-ui/assembly",
    files: ["**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"],
    plugins: { kui: kuiPlugin },
    linterOptions: { noInlineConfig: true },
    rules: Object.fromEntries(
      Object.keys(RULES).map((r) => [`kui/${r}`, "error"])
    ) as Linter.RulesRecord,
  },
]
