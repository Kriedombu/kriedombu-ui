// 조립 검사 자료 — 만들어진 이름 · 역할 · 자리(kui-names.json)를 집합으로. 린트 규칙 · 렌더 검사가 부른다
import NAMES from "./kui-names.json" with { type: "json" }

/** 계약의 부품 이름(모든 진입점) */
export const KUI_COMPONENTS: ReadonlySet<string> = new Set(NAMES.components)
/** 색 역할 이름 */
export const KUI_ROLES: ReadonlySet<string> = new Set(NAMES.roles)
/** 부품 자리 이름(data-slot) */
export const KUI_SLOTS: ReadonlySet<string> = new Set(NAMES.slots)
/** 표면 부품 이름 → 뿌리 자리 이름 */
export const KUI_SURFACES: Readonly<Record<string, string>> = NAMES.surfaces
/** 표면 부품 이름 */
export const KUI_SURFACE_NAMES: ReadonlySet<string> = new Set(
  Object.keys(NAMES.surfaces)
)
