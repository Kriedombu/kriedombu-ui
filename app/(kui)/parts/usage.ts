// 컴포넌트마다 사용법(액션플랜-디자인시스템 D4 「컴포넌트마다 사용법(언제 · 사용하지 않을 때 · 속성 · 짧은 코드)」) — 컴포넌트 페이지 헤더 블록이 이 데이터를 그린다
// 한 곳: 사용법은 여기(묶음마다 _usage/<묶음>.ts)에만 둔다. 층은 레지스트리 줄(_registry)의 layer를 그대로 쓴다(두 번 적지 않음)
// 문장은 명세(docs/명세/10-70)의 「하는 일 · 쓰는 때 · 쓰지 않는 때」와 속성 표에서 옮겨 쉬운 말로 · 속성 이름은 계약(contract/openapi.yaml x-kui)에 있는 이름만
// 검사: pnpm check:usage(서버 없이 — 모든 컴포넌트에 블록 · 속성 이름 · 코드 예의 import가 진입점에서 나가는지) · 테스트 tests/parts/usage.mjs(브라우저 — 모든 컴포넌트 페이지에 블록)
// Node가 바로 읽게(형 지우기) 안쪽 import는 확장자까지 적는다
import { BEHAVIOR } from "./_usage/behavior.ts"
import { BUTTON } from "./_usage/button.ts"
import { CARD } from "./_usage/card.ts"
import { CHART } from "./_usage/chart.ts"
import { CHOICE } from "./_usage/choice.ts"
import { INPUT } from "./_usage/input.ts"
import { LAYOUT } from "./_usage/layout.ts"
import { NAV } from "./_usage/nav.ts"
import { OVERLAY } from "./_usage/overlay.ts"
import { PHOTO } from "./_usage/photo.ts"
import { STATUS } from "./_usage/status.ts"
import { TABLE } from "./_usage/table.ts"
import { TEMPLATES } from "./_usage/templates.ts"
import { TEXT } from "./_usage/text.ts"

/** 사용법 추가 코드 예(D10 ⑤) — 컴포넌트 매니페스트의 코드 예 셋을 채우는 손 코드 예(계약 컴포넌트 이름 → 코드 예) */
export { EXAMPLES } from "./_usage/examples.ts"

export type UsageProp = {
  /** 속성 · 인자 · 돌려주는 값 · 토큰 이름 */
  name: string
  /** 그 이름을 가진 것 — 계약 x-kui의 컴포넌트 · 훅 · 함수 이름, 또는 「토큰」(x-kui-tokens) */
  of: string
  /** 쉬운 말 한 줄 */
  note: string
}

export type Usage = {
  /** 사용할 때 */
  when: string
  /** 사용하지 않을 때 — 대신 무엇 */
  avoid: string
  /** 주요 props 3-5개 */
  props: readonly UsageProp[]
  /** 속성이 셋보다 적을 때 그 이유 */
  propsNote?: string
  /** 짧은 코드 한 코드 예 — import 줄부터 */
  code: string
  /** 코드 블록(121) 왼쪽 위 언어 — 없으면 tsx(JSX가 없는 코드 예는 ts) */
  lang?: "tsx" | "ts"
}

/** 사용법 코드의 언어 — 데이터에 없으면 tsx */
export const usageLang = (u: Usage) => u.lang ?? "tsx"

export const USAGE: Record<string, Usage> = {
  ...BUTTON,
  ...CHOICE,
  ...INPUT,
  ...OVERLAY,
  ...STATUS,
  ...TABLE,
  ...CARD,
  ...PHOTO,
  ...CHART,
  ...LAYOUT,
  ...NAV,
  ...TEXT,
  ...BEHAVIOR,
  ...TEMPLATES,
}
