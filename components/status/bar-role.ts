// 막대(Meter · ProgressBar)의 역할 · 값을 루트에서 제거하는 도우미(결정 174 C7) — react-aria는 라벨 · 값 텍스트 · 막대를 모두 role=meter ·
// progressbar 안에 그린다. 그 역할의 자식은 낭독에서 그림으로만 다뤄져 NVDA 둘러보기는 라벨을 읽지 않았다(「진행률 막대, 68 퍼센트」 ·
// FileList는 aria-label이 있어도 같음). 역할 · 값은 막대(Track)로 옮기고 라벨은 역할 밖 글로 남긴다
const MOVED = [
  "role",
  "aria-valuenow",
  "aria-valuemin",
  "aria-valuemax",
  "aria-valuetext",
  "aria-labelledby",
  "aria-label",
] as const

export function withoutRole<T extends object>(p: T): T {
  const o = { ...p } as Record<string, unknown>
  for (const k of MOVED) delete o[k]
  return o as T
}
