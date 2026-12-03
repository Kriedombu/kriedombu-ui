// 부품마다 쓰는 법(액션플랜-디자인시스템 D4 「부품마다 쓰는 법(언제 · 쓰지 말 것 · 속성 · 짧은 코드)」) — 부품 페이지 머리 블록이 이 데이터를 그린다
// 한 곳: 쓰는 법은 여기(묶음마다 _usage/<묶음>.ts)에만 둔다. 층은 대장 줄(_registry)의 layer를 그대로 쓴다(두 번 적지 않음)
// 문장은 명세(docs/명세/10-70)의 「하는 일 · 쓰는 때 · 쓰지 않는 때」와 속성 표에서 옮겨 쉬운 말로 · 속성 이름은 계약(contract/openapi.yaml x-kui)에 있는 이름만
// 검사: pnpm check:usage(서버 없이 — 모든 부품에 블록 · 속성 이름 · 코드 토막의 import가 진입점에서 나가는지) · 시험 tests/parts/usage.mjs(브라우저 — 모든 부품 페이지에 블록)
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

/** 쓰는 법 덧토막(D10 ⑤) — 부품 매니페스트의 코드 토막 셋을 채우는 손 토막(계약 부품 이름 → 토막) */
export { EXAMPLES } from "./_usage/examples.ts"

export type UsageProp = {
  /** 속성 · 인자 · 돌려주는 값 · 토큰 이름 */
  name: string
  /** 그 이름을 가진 것 — 계약 x-kui의 부품 · 훅 · 함수 이름, 또는 「토큰」(x-kui-tokens) */
  of: string
  /** 쉬운 말 한 줄 */
  note: string
}

export type Usage = {
  /** 언제 쓰나 */
  when: string
  /** 쓰지 말 것 — 대신 무엇 */
  avoid: string
  /** 주요 속성 3-5개 */
  props: readonly UsageProp[]
  /** 속성이 셋보다 적을 때 그 까닭 */
  propsNote?: string
  /** 짧은 코드 한 토막 — import 줄부터 */
  code: string
  /** 코드 블록(121) 왼쪽 위 언어 — 없으면 tsx(JSX가 없는 토막은 ts) */
  lang?: "tsx" | "ts"
}

/** 쓰는 법 코드의 언어 — 데이터에 없으면 tsx */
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
