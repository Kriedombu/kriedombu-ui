// 87 점 목록 · 번호 목록(명세 60의 87) — 점 목록의 앞 표시는 체크(판정 7B · 장식이라 읽지 않음), 오류 목록은 이 부품을 쓰지 않는다
// 원본: 웹 app/(site)/my/withdraw/page.tsx:37 등 · 견본 견본.jsx:186 · 부품.css:140 · 169
import { Children, type ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"

type ListBase = DomProps & {
  /** 줄 — items 또는 children 가운데 하나 */
  items?: readonly ReactNode[]
  children?: ReactNode
}

const rows = (items: readonly ReactNode[] | undefined, children: ReactNode) =>
  (items ?? Children.toArray(children)).map((x, i) => <li key={i}>{x}</li>)

export type BulletListProps = ListBase & {
  /** none은 변경 내용 목록처럼 앞 표시 없이 */
  mark?: "check" | "none"
}

export function BulletList({
  items,
  children,
  mark = "check",
  ...rest
}: BulletListProps) {
  return (
    <ul
      {...domProps(rest)}
      data-slot="bullet-list"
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
      {...domProps(rest)}
      data-slot="number-list"
      // 열이 넘는 번호가 왼쪽에서 잘리지 않게 자릿수만큼 자리를 넓힌다([만든 쪽])
      data-digits={Math.min(String(list.length).length, 3)}
      className="kui-number-list"
    >
      {list}
    </ol>
  )
}
