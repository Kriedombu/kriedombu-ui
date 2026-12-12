import { Children, Fragment, isValidElement, type ReactNode } from "react"

/**
 * 낭독 경계(결정 174 A) — 보이는 칸 사이에 두는 숨긴 빈 요소. 내용은 없고 .kui-sr-only의 ::before · ::after 줄바꿈 없는 공백뿐이다.
 * NVDA + Chromium은 이름을 내용에서 만드는 자리(링크 · 버튼 · 제목 · label)와 글 줄에서 블록 · flex · grid 칸의 경계를 띄우지 않고
 * (「주문 내역 보기최근 주문 12건」), 칸 사이 공백 마디({" "})와 서버 그림의 주석 사이 공백 마디도 버린다(「1Button」).
 * 스팀덱 NVDA 2026.3.2 탐침(tests/sr/gap-probe.spec.mjs) 9 · 19 · 22 · 25 · 26번이 띄워 읽힘 · 7 · 15 · 17 · 24번(지금 패턴)은 붙음.
 * 자리를 차지하지 않는다(position: absolute — 보이는 공백이 필요한 인라인 자리는 {" "}를 그대로 두고 이것을 더한다).
 * 다시 생기지 않게: eslint kui-local/sr-gap(칸 사이 공백 마디) · check:a11y 낭독 경계(붙은 글 조각)
 */
export const SrGap = () => <span className="kui-sr-only" />

const pieces = (node: ReactNode): ReactNode[] =>
  Children.toArray(node).flatMap((c) =>
    isValidElement<{ children?: ReactNode }>(c) && c.type === Fragment
      ? pieces(c.props.children)
      : [c]
  )

/** 앱이 전달한 조각 그룹(배지 슬롯 등)의 사이마다 낭독 경계 — Fragment 안까지(결정 194) */
export function withGaps(node: ReactNode): ReactNode {
  const all = pieces(node)
  if (all.length < 2) return node
  return all.map((c, i) => (
    <Fragment key={i}>
      {i > 0 && <SrGap />}
      {c}
    </Fragment>
  ))
}
