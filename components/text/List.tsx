// 87 점 목록 · 번호 목록(명세 60의 87) — 점 목록의 앞 표시는 체크(장식이라 읽지 않음), 오류 목록은 이 컴포넌트를 쓰지 않는다
// 원본: 웹 app/(site)/my/withdraw/page.tsx:37 등 · 데모 데모.jsx:186 · 컴포넌트.css:140 · 169
import { Children, type ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"

type ListBase = DomProps & {
  /** 항목 — items 또는 children 가운데 하나 */
  items?: readonly ReactNode[]
  children?: ReactNode
}

const rows = (items: readonly ReactNode[] | undefined, children: ReactNode) =>
  (items ?? Children.toArray(children)).map((x, i) => <li key={i}>{x}</li>)

export type BulletListProps = ListBase & {
  /** check 체크(기본) · disc 점(6 원 · 글 색 — 본 것 체크 · 안 본 것 점처럼 둘을 가를 때) · none 변경 내용 목록처럼 앞 표시 없이. 앞 표시는 장식이라 읽지 않는다 — 뜻이 있으면 항목 글로 */
  mark?: "check" | "disc" | "none"
}

export function BulletList({
  items,
  children,
  mark = "check",
  ...rest
}: BulletListProps) {
  return (
    <ul
      {...domProps(rest, "bullet-list")}
      data-mark={mark}
      className="kui-bullet-list"
    >
      {rows(items, children)}
    </ul>
  )
}

export type NumberListProps = ListBase

export function NumberList({ items, children, ...rest }: NumberListProps) {
  const list = rows(items, children)
  return (
    <ol
      {...domProps(rest, "number-list")}
      // 열이 넘는 번호가 왼쪽에서 잘리지 않게 자릿수만큼 자리를 넓힌다([만든 쪽])
      data-digits={Math.min(String(list.length).length, 3)}
      className="kui-number-list"
    >
      {list}
    </ol>
  )
}
