"use client"

// 셸 템플릿 계정 메뉴(결정 161 G1-4 · G2) — 웹 SiteFrame account와 어드민 AdminFrame user가 같은 메뉴를 그린다(Polaris TopBar.UserMenu actions — 그룹 배열).
// 그룹 사이 구분선(G2-4 나) · 항목은 링크(href) 또는 press(onPress — 메뉴가 다 닫힌 뒤 연 버튼과 함께) · 글 색은 모두 보통 글(로그아웃도 — G2-2 나)
// 동작은 62 Menu(APG Menu Button — Enter · Space · ↓는 열고 첫 항목 · Esc는 닫고 버튼으로). 여는 버튼의 형태 · 위치는 템플릿마다(헤더 · 사이드바 아래)
import type { ReactNode } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { Menu, type MenuProps } from "../overlay/Menu.tsx"
import type { UserMenuGroup } from "./types.ts"

export function UserMenu({
  items,
  placement,
  trigger,
}: {
  items: readonly UserMenuGroup[]
  placement: NonNullable<MenuProps["placement"]>
  /** 여는 버튼(kui Button 하나 — 툴팁으로 감쌀 수 있음) */
  trigger: ReactNode
}) {
  const copy = useCopy()
  const flat = items.flatMap((g, i) =>
    g.map((it, j) => ({ id: `${i}-${j}`, it }))
  )
  return (
    <Menu
      label={copy.userMenu}
      placement={placement}
      sections={items.map((g, i) => ({
        id: `g${i}`,
        items: g.map((it, j) => ({
          id: `${i}-${j}`,
          label: it.label,
          href: it.href,
        })),
      }))}
      onAction={(id, opener) => {
        const hit = flat.find((f) => f.id === id)?.it
        if (hit?.onPress) hit.onPress(opener)
      }}
      trigger={trigger}
    />
  )
}
