// 컴포지션 검사 데이터 — 만들어진 이름 · 역할 · 슬롯(kui-names.json)를 집합으로. 린트 규칙 · 렌더 검사가 import한다
import NAMES from "./kui-names.json" with { type: "json" }

/** 계약의 컴포넌트 이름(모든 진입점) */
export const KUI_COMPONENTS: ReadonlySet<string> = new Set(NAMES.components)
/** 색 역할 이름 */
export const KUI_ROLES: ReadonlySet<string> = new Set(NAMES.roles)
/** 테마 그림자 이름(--shadow-이름 — `shadow-이름`이 색 역할과 겹쳐도 그림자) */
export const KUI_SHADOWS: ReadonlySet<string> = new Set(NAMES.shadows)
/** 컴포넌트 슬롯 이름(data-slot) */
export const KUI_SLOTS: ReadonlySet<string> = new Set(NAMES.slots)
/** 서피스 컴포넌트 이름 → 루트 슬롯 이름 */
export const KUI_SURFACES: Readonly<Record<string, string>> = NAMES.surfaces
/** 창 · 드로어 이름 → 루트 슬롯 이름 — 겹침의 바깥으로만 센다(assembly.ts OVERLAY_SURFACES) */
export const KUI_OVERLAYS: Readonly<Record<string, string>> = NAMES.overlays
/** 서피스 컴포넌트 이름 */
export const KUI_SURFACE_NAMES: ReadonlySet<string> = new Set(
  Object.keys(NAMES.surfaces)
)
/** 슬롯 규칙(컴포지션 필드 allowedIn · mustNotContain을 슬롯 이름으로 편 것) — 렌더 검사 ⑤ */
export const KUI_PLACEMENT: Readonly<
  Record<
    string,
    { names: string[]; allowedIn: string[]; mustNotContain: string[] }
  >
> = NAMES.placement
