import { Children, Fragment, type ReactNode } from "react"

// 데모 앱의 낭독 경계(결정 174 A) — 조각 사이에 감춘 줄바꿈 없는 공백(탐침 9번). 패키지 안쪽 SrGap은
// 공개 API가 아니어서 데모는 이것을 쓴다. 1px 감춤 칸이라 글 마디를 나누지 않고 그림이 바뀌지 않는다.
export const SrGap = () => <span className="sr-only">{" "}</span>

// 나란한 배지 · 표시 사이마다 SrGap(결정 174 G6) — flex · grid 간격만으로 떨어진 글은 NVDA가 한 낱말로 읽는다.
// 감춘 칸은 position:absolute라 flex · grid 항목이 아니어서 간격 · 자리가 그대로다
export function Spaced({ children }: { children: ReactNode }) {
  return Children.toArray(children).map((c, i) => (
    <Fragment key={i}>
      {i > 0 && <SrGap />}
      {c}
    </Fragment>
  ))
}
