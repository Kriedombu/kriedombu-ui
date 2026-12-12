// 반전 패널 역할(누락 기능 G12-5) — 페이지 모드와 반대 밝기로 칠하는 패널(홍보 · 배너의 짙은 패널). 모드 전환이 아니라 토큰 한 짝이고, 모드마다 뒤집힌다:
// 라이트 쪽에서 짙고 다크 쪽에서 옅다. 패널 위 글 · 보조 글 · 링크 · 포커스까지 한 세트(Carbon inverse 토큰 · Polaris text-inverse-secondary).
// 값은 같은 테마 두 모드의 역할(= Radix 단계)에서 고른다 — 새 색을 지어내지 않는다:
//   inverse            이 모드의 본문 글(중립 12단계) — Radix Themes Tooltip 바탕 `--gray-12`
//   inverse-foreground 이 모드의 페이지 바탕(중립 1단계) — Radix Themes Tooltip 글 `--gray-1`
//   inverse-muted      반대 모드의 보조 글(중립 11단계) — Polaris `--p-color-text-inverse-secondary`
//   inverse-link       반대 모드의 링크(강조 11단계) — Carbon `$link-inverse`(white 테마 값 = g100 테마의 link-primary)
//   inverse-focus      반대 모드의 포커스 — Carbon `$focus-inverse`(white 테마 값 = g100 테마의 focus)
// 반대 모드 값은 반전 패널 위에서 대비가 모자라면 밝기만 옮긴다(WCAG 2.2 AA — 글 4.5 · 포커스 3, 다른 역할과 같은 임계값 4.6 · 3.05)
import { until } from "./color.ts"

type Roles = Record<string, string>
type Mode = "light" | "dark"

/** 반전 패널 역할 이름 — 생성 테마 · 프리셋 테마가 모두 갖는다 */
export const INVERSE_ROLES = [
  "inverse",
  "inverse-foreground",
  "inverse-muted",
  "inverse-link",
  "inverse-focus",
] as const

/** 한 모드의 반전 패널 역할 — own: 이 모드의 역할 · other: 같은 테마 반대 모드의 역할 */
export function inverseRoles(mode: Mode, own: Roles, other: Roles): Roles {
  // 라이트 쪽의 반전 패널은 짙다 → 그 위 글은 밝게 옮긴다
  const up = mode === "light"
  const bg = own.foreground
  return {
    inverse: bg,
    "inverse-foreground": own.page,
    "inverse-muted": until(other.muted, [bg], 4.6, up),
    "inverse-link": until(other.link, [bg], 4.6, up),
    "inverse-focus": until(other.focus, [bg], 3.05, up),
  }
}
