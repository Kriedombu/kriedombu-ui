"use client"

// 77 탭(명세 60의 77 · 05 60-2 · 60·70-36) — 같은 위치의 내용을 바꿔 보인다. HeroUI Tabs, 상자(primary · 기본) · 밑줄(secondary)
// 고른 상자는 데모대로 흰 세그먼트(segment), 밑줄은 본문색 2px(강조색 아님 — 11A). 굵기는 바뀌지 않는다(500)
// 넘치면 HeroUI ListContainer 대신 96 ScrollShadow로 감싼다 — 그 화살표 버튼의 이름이 영어로 박혀 있다(tabs.js 「Scroll tabs left」)
// 표시(Indicator)는 하이드레이션 후에만 그린다 — 첫 렌더부터 둘째 탭을 고르면 표시가 첫 탭에서 옮겨 오다 멈춰 글을 가렸다(명세 실측). 하이드레이션 전에는 고른 탭이 같은 영역을 스스로 칠한다
// 고른 탭이 없거나 막혔으면 첫 쓸 수 있는 탭, 모두 막혔으면 내용 없음, 탭이 없으면 그리지 않는다(05 60·70-36)
// 원본: 어드민 excel/_components/excel-view.tsx:111-125 · 181-208 · 데모 데모.jsx:72 · 176 · 컴포넌트.css:51 · 89 · 96 · 100 · 106
import { Tabs as HeroTabs } from "@heroui/react"
import type { ReactNode } from "react"
import type { Key } from "react-aria-components"

import { useReady } from "../behavior/use-ready.ts"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { ScrollShadow } from "../layout/ScrollShadow.tsx"

export type TabItem = {
  id: Key
  label: ReactNode
  isDisabled?: boolean
  content: ReactNode
}

export type TabsProps = DomProps & {
  /** 탭 목록의 이름 */
  label: string
  items: readonly TabItem[]
  /** box 회색 상자(기본 — 3A) · underline 밑줄 */
  variant?: "box" | "underline"
  selectedKey?: Key | null
  defaultSelectedKey?: Key
  onSelectionChange?: (key: Key) => void
}

export function Tabs({
  label,
  items,
  variant = "box",
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  ...rest
}: TabsProps) {
  const isReady = useReady()
  if (!items.length) return null
  const usable = items.filter((t) => !t.isDisabled)
  const pick = (k: Key | null | undefined) =>
    k != null && usable.some((t) => t.id === k) ? k : (usable[0]?.id ?? null)
  const isControlled = selectedKey !== undefined
  return (
    <HeroTabs
      {...domProps(rest, "tabs")}
      data-variant={variant}
      data-ready={isReady ? "" : undefined}
      className="kui-tabs"
      variant={variant === "box" ? "primary" : "secondary"}
      {...(isControlled
        ? { selectedKey: pick(selectedKey) }
        : { defaultSelectedKey: pick(defaultSelectedKey) ?? undefined })}
      disabledKeys={items.filter((t) => t.isDisabled).map((t) => t.id)}
      onSelectionChange={(k) => onSelectionChange?.(k)}
    >
      <ScrollShadow>
        <HeroTabs.List aria-label={label} className="kui-tab-list">
          {items.map((t) => (
            <HeroTabs.Tab key={t.id} id={t.id} className="kui-tab">
              {t.label}
              {isReady && <HeroTabs.Indicator className="kui-tab-indicator" />}
            </HeroTabs.Tab>
          ))}
        </HeroTabs.List>
      </ScrollShadow>
      {/* 모두 막혔으면 내용 없음 — react-aria는 그래도 첫 탭을 고른 것으로 두므로 내용 영역은 비워 그린다(aria-controls가 가리킬 곳).
          빈 영역에 포커스가 서고 NVDA가 「빈줄」로 읽지 않게 inert(결정 189) */}
      {items.map((t) => (
        <HeroTabs.Panel
          key={t.id}
          id={t.id}
          inert={usable.length === 0 || undefined}
          className="kui-tab-panel"
        >
          {usable.length > 0 ? t.content : null}
        </HeroTabs.Panel>
      ))}
    </HeroTabs>
  )
}
