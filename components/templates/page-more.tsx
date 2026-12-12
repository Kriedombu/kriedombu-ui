"use client"

// 템플릿 액션 바의 브라우저 쪽 두 버튼(안쪽 도우미 — 내보내지 않음). 템플릿(page-head.tsx)은 서버에서도 그리므로 함수 · 아이콘 컴포넌트를 여기로 전달하지 않고
// 그린 아이콘(요소)과 글 · 주소만 전달한다 — press · 메뉴 함수는 앱이 브라우저 컴포넌트일 때만 있다
//   PageMore  넘친 보조를 담는 「더보기」(결정 161 G3-6 — 글 + 꺾쇠 · Polaris Page 「More actions」 · IBM Products pageActionsOverflowLabel).
//             섹션은 적은 순서대로 — 이어진 버튼 액션은 한 섹션 · 이름 붙은 메뉴(MenuAction)는 제 섹션(이름은 메뉴 이름) · 위험(tone danger)은 맨 아래 섹션(Carbon overflow menu)
//   PagePrint 인쇄 — 9 PrintButton 형태. 그림은 줄을 따른다(한 줄에서 아이콘을 섞지 않음 — 결정 161 G3-2)
import { ChevronDown, Printer } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "../button/Button.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Menu, type MenuItem, type MenuSection } from "../overlay/Menu.tsx"

/** 「더보기」 안 한 액션 — 템플릿이 보조 액션 데이터에서 만든다 */
export type MoreItem =
  | {
      kind: "link"
      label: string
      href: string
      icon?: ReactNode
      danger?: boolean
    }
  | {
      kind: "press"
      label: string
      icon?: ReactNode
      danger?: boolean
      isDisabled?: boolean
      isPending?: boolean
      onPress: (opener: HTMLElement | null) => void
    }
  | { kind: "print"; label?: string; icon?: ReactNode }
  | {
      kind: "menu"
      label: string
      sections: readonly MenuSection[]
      isDisabled?: boolean
      isPending?: boolean
      onAction: (id: string, opener: HTMLElement | null) => void
    }

const MENU_ID = /^m(\d+):([\s\S]*)$/

export function PageMore({ items }: { items: readonly MoreItem[] }) {
  const copy = useCopy()
  const sections: MenuSection[] = []
  const danger: MenuItem[] = []
  let run: MenuItem[] | null = null
  items.forEach((it, i) => {
    if (it.kind === "menu") {
      run = null
      for (const s of it.sections)
        sections.push({
          ...s,
          id: `m${i}-${s.id}`,
          label: s.label ?? it.label,
          items: s.items.map((x) => ({
            ...x,
            id: `m${i}:${x.id}`,
            isDisabled: it.isDisabled || x.isDisabled,
          })),
        })
      return
    }
    const item: MenuItem = {
      id: `a${i}`,
      label: it.label ?? copy.print.label,
      icon: it.icon,
      href: it.kind === "link" ? it.href : undefined,
      isDisabled: it.kind === "press" ? it.isDisabled : undefined,
      tone: it.kind !== "print" && it.danger ? "danger" : undefined,
    }
    if (item.tone === "danger") {
      danger.push(item)
      return
    }
    if (!run) {
      run = []
      sections.push({ id: `a${i}`, items: run })
    }
    run.push(item)
  })
  if (danger.length) sections.push({ id: "danger", items: danger })
  const pending = items.some(
    (it) => (it.kind === "press" || it.kind === "menu") && it.isPending
  )
  const act = (id: string, opener: HTMLElement | null) => {
    const m = MENU_ID.exec(id)
    if (m) {
      const it = items[Number(m[1])]
      if (it?.kind === "menu") it.onAction(m[2], opener)
      return
    }
    const it = items[Number(id.slice(1))]
    if (it?.kind === "press") it.onPress(opener)
    else if (it?.kind === "print") window.print()
  }
  return (
    <Menu
      label={copy.pageHead.more}
      placement="bottom end"
      sections={sections}
      onAction={act}
      trigger={
        <Button
          data-slot="page-more"
          variant="outline"
          isPending={pending}
          endIcon={<ChevronDown size={16} />}
        >
          {copy.pageHead.more}
        </Button>
      }
    />
  )
}

export function PagePrint({
  label,
  icon,
  ...rest
}: DomProps & { label?: string; icon: boolean }) {
  const copy = useCopy()
  return (
    <Button
      {...domProps(rest, "print-button")}
      variant="outline"
      startIcon={icon ? <Printer size={16} /> : undefined}
      onPress={() => window.print()}
    >
      {label ?? copy.print.label}
    </Button>
  )
}
