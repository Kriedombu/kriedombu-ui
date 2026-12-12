// 89 시드 색 자리 표시자의 색 역할 — placeholder-1 … 6(바탕) · placeholder-1-foreground …(글) (D9 결정 115)
// 색은 테마 담당이라(00-공통 · 01-테마 — 크기 토큰에 색을 두지 않는다) 프리셋 테마 · 뽑은 테마가 모두 이 여섯 쌍을 라이트 · 다크로 갖는다.
// 시드와 상관없는 고정 값 — 테마를 바꿔도 같은 시드는 같은 색 이름(값은 모드마다)
// - 색 수 여섯: Carbon for IBM Products UserAvatar의 색 여섯(cyan · gray · green · magenta · purple · teal — 사람마다 칸 색을 고르는 자리)
// - 값: 그 여섯(Carbon 60)과 색상각이 가장 가까운 Radix Themes 스케일 — cyan-60 #0072c3 → blue(1.2°) · gray · green-60 → grass(6.9°) ·
//   magenta-60 → crimson(2.0°) · purple-60 → purple(8.2°) · teal-60 → teal(5.0°)
// - 칸: Radix Avatar soft variant의 높은 대비(highContrast) — 바탕 3단(Radix는 a3 — 사진 칸 바탕 위가 아니라 제 칸이라 불투명 3단) · 글 12단
// 시드 → 번호(1 … 6)는 components/photo/tone.ts. 수가 같은지 · 대비 · 고르게 나뉘는지는 scripts/check-theme.mjs ⑦
import scales from "./radix-scales.json" with { type: "json" }

export const PLACEHOLDER_SCALES = [
  "blue",
  "gray",
  "grass",
  "crimson",
  "purple",
  "teal",
] as const
export const PLACEHOLDER_STEP = { bg: 3, fg: 12 } as const

/** 한 모드의 자리 표시자 역할 여섯 쌍 */
export function placeholderRoles(mode: "light" | "dark") {
  const rx = scales as Record<string, Record<"light" | "dark", string[]>>
  return Object.fromEntries(
    PLACEHOLDER_SCALES.flatMap((name, i) => [
      [`placeholder-${i + 1}`, rx[name][mode][PLACEHOLDER_STEP.bg - 1]],
      [
        `placeholder-${i + 1}-foreground`,
        rx[name][mode][PLACEHOLDER_STEP.fg - 1],
      ],
    ])
  ) as Record<string, string>
}
