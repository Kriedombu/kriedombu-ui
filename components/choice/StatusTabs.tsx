// 상태 필터 링크(명세 38) — 원본 대런 웹 query-chips.tsx · 어드민 stats-view.tsx. 주소를 바꾸는 링크라 자바스크립트 없이도 된다
import { AppLink } from "../behavior/aria-router.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type StatusTab = {
  label: string
  href: string
  isCurrent?: boolean
  /** 글 안에 적는다(「승인 대기 5」) — 0도 적는다 */
  count?: number
}

export type StatusTabsProps = DomProps & {
  /** 묶음 이름(「주문 상태」) */
  label: string
  items: readonly StatusTab[]
  /** 조건을 바꿔도 보던 자리에 머문다 */
  scroll?: boolean
  /** 기록을 더하지 않고 바꾼다(05 70-7). 뒤로 가기로 앞 조건에 가게 하려면 `false` */
  replace?: boolean
}

/** 서버 컴포넌트에서도 그린다 */
export function StatusTabs({
  label,
  items,
  scroll = false,
  replace = true,
  ...rest
}: StatusTabsProps) {
  if (!items.length) return null
  return (
    <nav
      {...domProps(rest)}
      data-slot="status-tabs"
      className="kui-status-tabs"
      aria-label={label}
    >
      <ul className="kui-chip-row">
        {items.map((it) => {
          const text =
            it.count === undefined
              ? it.label
              : `${it.label} ${it.count.toLocaleString("ko-KR")}`
          return (
            <li key={it.href + it.label}>
              <AppLink
                href={it.href}
                scroll={scroll}
                replace={replace}
                aria-current={it.isCurrent ? "page" : undefined}
                className="kui-chip"
              >
                {/* 굵은 글을 숨겨 겹친다 — 굵어져도 폭이 그대로 */}
                <span className="kui-chip-keep" data-text={text}>
                  <span>{text}</span>
                </span>
              </AppLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
