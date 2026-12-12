"use client"

// 36 필터 드로어(FilterDrawer) — 버튼(걸린 수 70) + 드로어 58(오른쪽 기본 · 왼쪽) 또는 bottom sheet 59. 안의 조건은 바꾸는 즉시 적용(앱)
// 아래 버튼 둘: 「초기화」(테두리) · 닫고 결과로(primary 버튼 — 「24개 보기」는 앱의 글)(05 10-22 · 26 · 29). onReset이 없으면 primary 버튼 하나
// 초기화하면 같은 위치에 「실행 취소」가 다음 조건을 걸거나 화면을 떠날 때까지 남는다(05 10-28 — 초를 세지 않음)
// 원본: 대런 웹 kit/filter-drawer.tsx:19-116 · 데모 데모.jsx:42 · 130(Dr) · 컴포넌트.css:392-396
// placement="auto"(결정 162 G23-2 · 3): 시트는 화면을 덮는 겹침이라 영역이 아니라 화면 너비로 놓임을 고른다(M3 bottom sheet ↔ 옆 시트 · 임계값 768 = Radix sm).
//   서버 · 첫 렌더는 bottom sheet · 열린 채 임계값을 넘으면 닫지 않고 놓임만 바꾼다(열림은 이 컴포넌트가 쥠 — 앱의 isOpen이 있으면 그것)
import { SlidersHorizontal } from "lucide-react"
import { useState, useSyncExternalStore, type ReactNode } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { useReady } from "../behavior/use-ready.ts"
import { buttonAttrs } from "../button/attrs.ts"
import { Button } from "../button/Button.tsx"
import { StableLabel } from "../button/StableLabel.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { BottomSheet } from "../overlay/BottomSheet.tsx"
import { Drawer } from "../overlay/Drawer.tsx"
import { CountBadge } from "../status/CountBadge.tsx"
import { useRenderState } from "../core/render-state.ts"

export type FilterDrawerProps = DomProps & {
  /** 버튼 글 · 드로어 이름 — 기본 「필터」 */
  label?: string
  /** 걸린 조건 수 — 0이면 숫자를 붙이지 않음(05 10-27) */
  count?: number
  /** right(기본) · left는 드로어 58, bottom은 bottom sheet 59(손잡이 + ×), auto는 화면 768 아래 bottom sheet · 위 오른쪽 드로어(한 벌 — 결정 162 G23-2 · 3) */
  placement?: "right" | "left" | "bottom" | "auto"
  /** 닫고 결과로 가는 버튼 글 — 「24개 보기」는 앱이 만든다. 0건이면 앱이 준 글 그대로 */
  resultLabel?: string
  /** 결과 수를 불러오는 동안 — primary 버튼이 앞 글을 지키고 처리 중(05 10-27) */
  isLoading?: boolean
  /** 드로어 안 조건을 모두 푼다 — 없고 resetHref도 없으면 버튼 하나 */
  onReset?: () => void
  /** 링크 꼴 초기화 — 조건을 모두 뺀 주소 */
  resetHref?: string
  /** 초기화한 조건을 복원한다 — 있으면 초기화 뒤 같은 위치에 「실행 취소」 */
  onUndo?: () => void
  /** 링크 꼴 — 초기화 앞의 주소. 없으면 누를 때의 주소를 기억한다 */
  undoHref?: string
  /** 링크 꼴은 기록을 더하지 않는다(05 70-7) */
  replace?: boolean
  isOpen?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  isDisabled?: boolean
  /** 드로어 안의 조건(FilterPanel · 28 · 29 · 31 …) */
  children: ReactNode
}

/** auto 놓임의 임계값 — 화면 768부터 오른쪽 드로어 */
const WIDE = "(min-width: 768px)"

/** 화면이 임계값 위인가 — 서버 · 첫 렌더는 아래(false). on이 아니면 측정하지 않음 */
function useWideScreen(on: boolean) {
  return useSyncExternalStore(
    (cb) => {
      if (!on) return () => {}
      const m = matchMedia(WIDE)
      m.addEventListener("change", cb)
      return () => m.removeEventListener("change", cb)
    },
    () => on && matchMedia(WIDE).matches,
    () => false
  )
}

export function FilterDrawer({
  label,
  count = 0,
  placement = "right",
  resultLabel,
  isLoading = false,
  onReset,
  resetHref,
  onUndo,
  undoHref,
  replace = true,
  isOpen,
  defaultOpen,
  onOpenChange,
  isDisabled = false,
  children,
  ...rest
}: FilterDrawerProps) {
  const copy = useCopy().filterDrawer
  const ready = useReady()
  // auto — 화면 너비로 놓임 · 열림은 여기서 쥐어 놓임이 바뀌어도 이어진다
  const auto = placement === "auto"
  const wide = useWideScreen(auto)
  const [ownOpen, setOwnOpen] = useState(defaultOpen ?? false)
  const side = auto ? (wide ? "right" : "bottom") : placement
  const name = label ?? copy.label
  const n = Math.max(0, Math.floor(count) || 0)
  const isLink = Boolean(resetHref)

  // 초기화 — 다음 조건을 걸면(수가 다시 생기면) 「실행 취소」를 제거한다
  const [cleared, setCleared] = useRenderState<{ href?: string } | null>(null)
  const [had, setHad] = useState(n > 0)
  if (had !== n > 0) {
    setHad(n > 0)
    if (n > 0) setCleared(null)
  }
  const undoTo = cleared?.href ?? undoHref
  const canUndo =
    n === 0 && Boolean(cleared) && (isLink ? Boolean(undoTo) : Boolean(onUndo))

  // 불러오는 동안은 앞 글을 지킨다
  const result = resultLabel ?? copy.result
  const [kept, setKept] = useState(result)
  if (!isLoading && kept !== result) setKept(result)
  const shownResult = isLoading ? kept : result

  const resetLabels = [copy.reset, copy.undo]
  const resetText = canUndo ? copy.undo : copy.reset
  const hasReset = Boolean(onReset || resetHref)

  const reset =
    hasReset &&
    (isLink ? (
      <AppLink
        key="reset"
        href={(canUndo ? undoTo : resetHref)!}
        scroll={false}
        replace={replace}
        className="button kui-button"
        data-filter-reset=""
        {...buttonAttrs({ variant: "outline" })}
        onClick={() =>
          setCleared(
            canUndo || n === 0
              ? null
              : {
                  href:
                    undoHref ??
                    window.location.pathname + window.location.search,
                }
          )
        }
      >
        <StableLabel labels={resetLabels}>{resetText}</StableLabel>
      </AppLink>
    ) : (
      <Button
        key="reset"
        variant="outline"
        data-filter-reset=""
        labels={resetLabels}
        onPress={() => {
          if (canUndo) {
            setCleared(null)
            onUndo?.()
            return
          }
          if (n > 0) setCleared({})
          onReset?.()
        }}
      >
        {resetText}
      </Button>
    ))

  const trigger = (
    <Button
      {...domProps(rest, "filter-drawer")}
      variant="outline"
      startIcon={<SlidersHorizontal />}
      endIcon={n > 0 ? <CountBadge count={n} /> : undefined}
      isDisabled={isDisabled || !ready}
      // 보이는 글(이름 + 수 배지)을 담은 이름 — 배지는 읽지 않는다(70)
      aria-label={n > 0 ? copy.named(name, n) : undefined}
    >
      {name}
    </Button>
  )
  const footer = (
    <>
      {reset}
      <Button slot="close" data-filter-result="" isPending={isLoading}>
        {shownResult}
      </Button>
    </>
  )
  const sheet = {
    trigger,
    title: name,
    closeLabel: copy.close(name),
    footer,
    // 안의 조건 링크는 드로어를 닫지 않는다 — 바꾸는 즉시 적용되고 결과 버튼으로 닫는다(대런 웹)
    closeOnLink: false,
    ...(auto
      ? {
          isOpen: isOpen ?? ownOpen,
          onOpenChange: (o: boolean) => {
            setOwnOpen(o)
            onOpenChange?.(o)
          },
        }
      : { isOpen, defaultOpen, onOpenChange }),
    children,
  }
  return side === "bottom" ? (
    <BottomSheet {...sheet} />
  ) : (
    <Drawer {...sheet} placement={side} size="panel" />
  )
}
