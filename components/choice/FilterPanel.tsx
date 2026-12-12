// 36 왼쪽 필터 영역(FilterPanel) — 그룹마다 제목 + 항목. 링크라 자바스크립트 없이도 · 새 탭에서 됨(대런 웹 filter-panel.tsx:18-98)
// kind="link"는 하나 고르기(주소), kind="check"는 여럿 고르기 — 주소가 있으면 켜고 끄는 링크, 그룹에 onChange가 있으면 체크박스 28(05 10-25)
// 지금 것은 본문색 + 600(대런의 강조색 글은 11A로 뺌 — 05 10-28). 굵어져도 항목의 글 위치는 그대로(굵은 글을 숨겨 겹침)
// 드로어(FilterDrawer) 안에서도 같은 영역을 쓴다 — 제목 id가 겹치지 않게 useId
import { Check } from "lucide-react"
import { useId } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { CopyText } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { CheckboxGroup } from "./Checkbox.tsx"

export type FilterPanelItem = {
  /** 체크박스 그룹의 값 — 없으면 label */
  key?: string
  label: string
  /** 링크 항목의 주소 — 그 조건을 걸거나(켜고 끄기면 푼) 주소 */
  href?: string
  isCurrent?: boolean
  /** 글 뒤의 건수 */
  count?: number
}

export type FilterPanelGroup = {
  title: string
  /** link 하나 고르기(기본) · check 여럿 고르기 */
  kind?: "link" | "check"
  items: readonly FilterPanelItem[]
  /** check 그룹을 주소가 아니라 체크박스로 — 켠 값들 */
  onChange?: (keys: string[]) => void
  /** 그룹 끝의 켜고 끄는 항목 하나(대런 「재고 있음만」) */
  toggle?: FilterPanelItem
}

export type FilterPanelProps = DomProps & {
  groups: readonly FilterPanelGroup[]
  /** 그룹 제목 단계 — 기본 2 */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** 링크는 기록을 더하지 않는다(05 70-7) */
  replace?: boolean
}

const num = (v: number) => v.toLocaleString("ko-KR")

function Line({
  item,
  kind,
  replace,
}: {
  item: FilterPanelItem
  kind: "link" | "check"
  replace: boolean
}) {
  const text = item.label
  const inner = (
    <>
      {kind === "check" && (
        <span className="kui-filter-box" aria-hidden="true">
          <Check size={14} />
        </span>
      )}
      <span className="kui-chip-keep kui-filter-line-text" data-text={text}>
        <span>{text}</span>
      </span>
      {item.count !== undefined && (
        <>
          <SrGap />
          <span className="kui-filter-count">{num(item.count)}</span>
        </>
      )}
      {kind === "check" && (
        // 켜짐 · 꺼짐을 말로 — 링크라 aria-checked를 못 쓰고 aria-current만으로는 꺼짐이 들리지 않는다(결정 174 B5)
        <span className="kui-sr-only">
          <CopyText pick={item.isCurrent ? "filter.on" : "filter.off"} />
        </span>
      )}
    </>
  )
  if (!item.href) {
    if (process.env.NODE_ENV !== "production")
      console.warn(`FilterPanel: 「${text}」 줄에 href가 없습니다`)
    return (
      <span
        className="kui-filter-line"
        data-kind={kind}
        aria-current={item.isCurrent ? "true" : undefined}
      >
        {inner}
      </span>
    )
  }
  return (
    <AppLink
      href={item.href}
      scroll={false}
      replace={replace}
      className="kui-filter-line"
      data-kind={kind}
      aria-current={item.isCurrent ? "true" : undefined}
    >
      {inner}
    </AppLink>
  )
}

function Group({
  group,
  level,
  replace,
}: {
  group: FilterPanelGroup
  level: 2 | 3 | 4 | 5 | 6
  replace: boolean
}) {
  const id = useId()
  const kind = group.kind ?? "link"
  const H = `h${level}` as const
  const boxes = kind === "check" && group.onChange
  return (
    <section aria-labelledby={id} className="kui-filter-group">
      <H id={id} className="kui-filter-title">
        {group.title}
      </H>
      {boxes ? (
        <CheckboxGroup
          aria-label={group.title}
          isLabelHidden
          options={group.items.map((it) => ({
            value: it.key ?? it.label,
            label:
              it.count === undefined ? (
                it.label
              ) : (
                <>
                  {`${it.label} `}
                  <span className="kui-filter-count">{num(it.count)}</span>
                </>
              ),
          }))}
          value={group.items
            .filter((it) => it.isCurrent)
            .map((it) => it.key ?? it.label)}
          onChange={group.onChange}
        />
      ) : (
        group.items.length > 0 && (
          <ul className="kui-filter-lines">
            {group.items.map((it) => (
              <li key={it.key ?? it.href ?? it.label}>
                <Line item={it} kind={kind} replace={replace} />
              </li>
            ))}
          </ul>
        )
      )}
      {group.toggle && (
        <Line item={group.toggle} kind="check" replace={replace} />
      )}
    </section>
  )
}

/** 서버 컴포넌트에서도 그린다(체크박스 그룹의 onChange는 앱의 클라이언트 파일에서) */
export function FilterPanel({
  groups,
  headingLevel = 2,
  replace = true,
  ...rest
}: FilterPanelProps) {
  const shown = groups.filter((g) => g.items.length > 0 || g.toggle)
  return (
    <div {...domProps(rest, "filter-panel")} className="kui-filter-panel">
      {shown.map((g) => (
        <Group key={g.title} group={g} level={headingLevel} replace={replace} />
      ))}
    </div>
  )
}
