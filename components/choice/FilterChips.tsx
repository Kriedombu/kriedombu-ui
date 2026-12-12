"use client"

// 적용된 필터(명세 37) — 원본 대런 웹 active-filters.tsx(링크) · 어드민 filter-chips.tsx(상태)
import { Label, Tag, TagGroup } from "@heroui/react"
import { X } from "lucide-react"
import { useEffect, useId, useRef, useState, type RefObject } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { buttonAttrs } from "../button/attrs.ts"
import { Button } from "../button/Button.tsx"
import { StableLabel } from "../button/StableLabel.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { Tooltip } from "../overlay/Tooltip.tsx"
import { useCut } from "./use-cut.ts"
import { useRenderState } from "../core/render-state.ts"

// × 그림 둘레(lucide X 24 상자의 선 6-18 + 선 반폭 1)로 자른 상자 — 7로 그리면 선 굵기 1 그대로, 칸 = 그림(W2 판정 1)
const X_BOX = "5 5 14 14"

export type FilterChip = { key: string; label: string }

export type FilterChipsProps = DomProps & {
  items: readonly FilterChip[]
  /** 있으면 링크 꼴 — 그 조건만 뺀 주소 */
  getRemoveHref?: (key: string) => string
  /** 링크 꼴 — 조건을 모두 뺀 주소 */
  clearHref?: string
  /** 링크 꼴 — 초기화 앞의 주소. 없으면 누를 때의 주소를 기억한다 */
  undoHref?: string
  /** 링크 꼴 — 기록을 더하지 않고 바꾼다(05 70-7). 뒤로 가기로 앞 조건에 가게 하려면 `false` */
  replace?: boolean
  onRemove?: (keys: string[]) => void
  onClear?: () => void
  /** 초기화한 조건을 복원한다 — 있으면 「실행 취소」가 다음 조건을 걸 때까지 남는다 */
  onUndo?: () => void
  total?: number
  allTotal?: number
  /** 기본 「건」 */
  unit?: string
  isLoading?: boolean
  clearLabel?: string
  /** 칩을 다 풀었을 때 포커스가 갈 검색 필드 — 없으면 가까운 검색 영역의 입력 */
  searchRef?: RefObject<HTMLElement | null>
}

/** 줄에서 위로 올라가며 검색 영역의 입력을 본다 — 그 영역(section) 안에서만. 다른 목록 · 헤더의 검색으로 가지 않는다 */
function nearSearch(box: HTMLElement): HTMLElement | null {
  for (
    let el = box.parentElement;
    el && el !== document.body;
    el = el.parentElement
  ) {
    const input = el.querySelector<HTMLElement>(
      '[role="search"] input:not([type="hidden"]), search input:not([type="hidden"])'
    )
    if (input) return input
    if (el.matches('section, [role="region"], main, #main')) return null
  }
  return null
}

export function FilterChips({
  items,
  getRemoveHref,
  clearHref,
  undoHref,
  replace = true,
  onRemove,
  onClear,
  onUndo,
  total,
  allTotal,
  unit,
  isLoading = false,
  clearLabel,
  searchRef,
  ...rest
}: FilterChipsProps) {
  const copy = useCopy().filterChips
  const box = useRef<HTMLDivElement>(null)
  const result = useRef<HTMLParagraphElement>(null)
  const has = items.length > 0
  const isLink = Boolean(getRemoveHref)
  const clearText = clearLabel ?? copy.clear

  // 초기화 — 「실행 취소」는 다음 조건을 걸거나 화면을 떠날 때까지(05 10-28)
  const [cleared, setCleared] = useRenderState<{ href?: string } | null>(null)
  const [hadItems, setHadItems] = useState(has)
  if (hadItems !== has) {
    setHadItems(has)
    if (has) setCleared(null)
  }
  const undoTo = cleared?.href ?? undoHref
  const canUndo =
    !has && (isLink ? Boolean(undoTo) : Boolean(cleared && onUndo))

  // 불러오는 동안은 앞 수를 지킨다(05 10-30)
  const [kept, setKept] = useState({ total, allTotal })
  if (!isLoading && (kept.total !== total || kept.allTotal !== allTotal))
    setKept({ total, allTotal })
  const count = isLoading ? kept.total : total
  const all = isLoading ? kept.allTotal : allTotal

  // 푼 뒤의 포커스 — 상태 꼴은 그 위치의 칩, 링크 꼴은 첫 링크, 다 풀었으면 검색 필드 → 결과 수
  const pending = useRef<number | null>(null)
  const asked = useRef(new Set<string>())
  useEffect(() => {
    asked.current.clear()
    const at = pending.current
    if (at === null) return
    pending.current = null
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        const root = box.current
        const now = document.activeElement
        // 그 사이 사람이 다른 곳으로 갔으면 두고 본다
        if (!root || (now && now !== document.body && !root.contains(now)))
          return
        const chips = root.querySelectorAll<HTMLElement>(
          isLink ? "li a" : '[role="row"]'
        )
        const next = chips[isLink ? 0 : Math.min(at, chips.length - 1)]
        const to =
          next ??
          searchRef?.current ??
          nearSearch(root) ??
          result.current ??
          root
        to.focus({ preventScroll: true })
      })
    })
    return () => cancelAnimationFrame(raf)
  }, [items, isLink, searchRef])

  const remove = (keys: string[]) => {
    // 앱이 조건을 빼기 전의 두 번째 클릭은 버린다
    const fresh = keys.filter((k) => !asked.current.has(k))
    if (!fresh.length) return
    fresh.forEach((k) => asked.current.add(k))
    pending.current = items.findIndex((i) => i.key === fresh[0])
    onRemove?.(fresh)
  }

  const clearLook = {
    variant: "text" as const,
    tone: canUndo ? undefined : ("danger" as const),
  }
  const clearLabels = [clearText, copy.undo]
  const shownClear = canUndo ? copy.undo : clearText

  return (
    <div
      {...domProps(rest, "filter-chips")}
      ref={box}
      data-height="chip"
      className="kui-chips"
      tabIndex={-1}
    >
      {has &&
        (isLink ? (
          <div className="kui-chips-group">
            <span className="kui-chips-label" aria-hidden="true">
              {copy.applied}
            </span>
            <ul className="kui-chip-row" aria-label={copy.applied}>
              {items.map((c, i) => (
                <li key={c.key}>
                  <LinkChip
                    item={c}
                    href={getRemoveHref!(c.key)}
                    replace={replace}
                    onPress={() => {
                      pending.current = i
                    }}
                  />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <TagGroup
            className="kui-chips-group"
            onRemove={(keys) => remove([...keys].map(String))}
          >
            <Label className="kui-chips-label">{copy.applied}</Label>
            <TagGroup.List
              className="kui-chip-row"
              items={items as Iterable<FilterChip>}
            >
              {(c: FilterChip) => <StateChip key={c.key} item={c} />}
            </TagGroup.List>
          </TagGroup>
        ))}
      {(has || canUndo) &&
        (isLink
          ? (has ? clearHref : undoTo) && (
              <AppLink
                key="clear"
                href={(has ? clearHref : undoTo)!}
                scroll={false}
                replace={replace}
                className="button kui-button"
                data-chips-clear=""
                {...buttonAttrs(clearLook)}
                onClick={() =>
                  setCleared(
                    has
                      ? {
                          href:
                            undoHref ??
                            window.location.pathname + window.location.search,
                        }
                      : null
                  )
                }
              >
                <StableLabel labels={clearLabels}>{shownClear}</StableLabel>
              </AppLink>
            )
          : (onClear || canUndo) && (
              <Button
                key="clear"
                {...clearLook}
                data-chips-clear=""
                labels={clearLabels}
                onPress={() => {
                  if (canUndo) onUndo?.()
                  else {
                    setCleared({})
                    onClear?.()
                  }
                }}
              >
                {shownClear}
              </Button>
            ))}
      {count !== undefined && (
        <p ref={result} className="kui-chips-result" tabIndex={-1}>
          <span role="status" aria-busy={isLoading || undefined}>
            {has || all === undefined ? copy.result : copy.all}
            <SrGap />{" "}
            <b>
              {(has || all === undefined ? count : all).toLocaleString("ko-KR")}
            </b>
            {unit ?? copy.unit}
          </span>
          {has && all !== undefined && (
            <>
              <SrGap /> {"/ "}
              {copy.all}
              <SrGap /> {all.toLocaleString("ko-KR")}
              {unit ?? copy.unit}
            </>
          )}
        </p>
      )}
    </div>
  )
}

function StateChip({ item }: { item: FilterChip }) {
  const copy = useCopy().filterChips
  const id = useId()
  const [textRef, isCut] = useCut(item.label)
  return (
    <Tag
      id={item.key}
      textValue={item.label}
      className="kui-chip"
      data-on=""
      // 칩(줄)이 포커스를 받으므로 툴팁은 칩을 감싼다
      render={(p) => (
        <Tooltip content={item.label} describes={false} isDisabled={!isCut}>
          <div {...p} />
        </Tooltip>
      )}
    >
      <span ref={textRef} className="kui-chip-text">
        {item.label}
      </span>
      <span id={id} hidden>
        {copy.removeOne(item.label)}
      </span>
      <Tag.RemoveButton
        className="kui-chip-x"
        aria-label={copy.removeOne(item.label)}
        aria-labelledby={id}
        excludeFromTabOrder
      >
        <X size={7} viewBox={X_BOX} aria-hidden="true" />
      </Tag.RemoveButton>
    </Tag>
  )
}

function LinkChip({
  item,
  href,
  replace,
  onPress,
}: {
  item: FilterChip
  href: string
  replace: boolean
  onPress: () => void
}) {
  const copy = useCopy().filterChips
  const [textRef, isCut] = useCut(item.label)
  return (
    <Tooltip content={item.label} describes={false} isDisabled={!isCut}>
      <AppLink
        href={href}
        scroll={false}
        replace={replace}
        className="kui-chip"
        data-on=""
        aria-label={copy.removeOne(item.label)}
        onClick={onPress}
      >
        <span ref={textRef} className="kui-chip-text">
          {item.label}
        </span>
        <span className="kui-chip-x" aria-hidden="true">
          <X size={7} viewBox={X_BOX} />
        </span>
      </AppLink>
    </Tooltip>
  )
}
