// 프리셋 대장 읽기 — lib/presets/registry.json (backlog 30 · B39)
// 프리셋 하나 = 테마 블록(app/presets.css의 :root:has([data-preset="<id>"])) + 머리글 · 바닥글 · 화면 넷(메인 · 목록 · 상세 · 내 것)의 배치 변형 이름.
// 변형 이름 → 컴포넌트는 components/presets/variants.tsx. 게이트 · 캡처 스크립트는 같은 JSON을 scripts/lib/paths.mjs로 읽는다
// 파생 레포는 lib/site.ts의 preset 한 줄로 고른다 — 이 파일과 변형 컴포넌트는 잎에 남는다(쓰지 않는 프리셋은 지워도 된다)
import registry from "./registry.json"

export type PresetScreen = "home" | "list" | "detail" | "me"
export type PresetPart = "header" | "footer" | PresetScreen

export type Preset = {
  id: string
  name: string
  summary: string
  /** 근거 — 도서관 시안 · 갤러리 · 출처 URL · 사용자 판정 */
  basis: {
    sian?: string
    leaf?: string
    gallery?: string
    source?: string
    url?: string
    judgment?: string
    note?: string
  }
  /** 부분마다 배치 변형 이름 */
  variants: Record<PresetPart, string>
  /** 화면 넷의 경로가 따로 있으면(기본 = 템플릿 자기 화면) — 없으면 /presets/<id>/… 견본 */
  screens?: Record<PresetScreen, string>
  /** 견본 상세 화면의 항목 id */
  detailItemId?: string
}

export const presets = registry.presets as Preset[]

export function presetOf(id: string): Preset | undefined {
  return presets.find((p) => p.id === id)
}

/** 프리셋 견본 화면 넷 — scripts/lib/paths.mjs의 presetScreens와 같은 규칙 */
export function presetScreens(p: Preset): Record<PresetScreen, string> {
  if (p.screens) return p.screens
  const base = `/presets/${p.id}`
  return {
    home: base,
    list: `${base}/items`,
    detail: `${base}/items/${p.detailItemId}`,
    me: `${base}/me`,
  }
}
