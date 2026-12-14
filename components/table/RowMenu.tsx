"use client"

// 40 RowMenu — 행 메뉴(⋯). 62 Menu를 감싼다 — 항목은 메뉴가 다 닫힌 뒤 onAction(id, 연 버튼)으로(afterMenusClose · 대런 kit/confirm.tsx:135-143)
// 원본: 대런 어드민 kit/data-table.tsx:346-402 · 데모 복원-D.jsx:31-33 · 95 · 148 · 컴포넌트.css:400-403
import { Ellipsis } from "lucide-react"

import { useReady } from "../behavior/use-ready.ts"
import { IconButton } from "../button/IconButton.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Menu } from "../overlay/Menu.tsx"

export type RowMenuItem = {
  id: string
  label: string
  /** 있으면 링크로 간다 */
  href?: string
  isDanger?: boolean
  /** 꺼진 항목 — 이유는 글에 적는다(화살표가 건너뛸 수 있다) */
  isDisabled?: boolean
}

export type RowMenuProps = DomProps & {
  /** 항목 이름 — 버튼과 메뉴의 이름은 「『{label}』 행 메뉴」(05 명세끼리 어긋난 것) */
  label: string
  /** 메뉴 항목 — id · 글, href를 주면 링크 · isDanger면 위험 색 · isDisabled면 꺼짐. 고르면 메뉴가 닫힌 뒤 onAction(id) */
  items: readonly RowMenuItem[]
  /** opener는 ⋯ 버튼 — 확인 다이얼로그가 닫힌 뒤 포커스를 돌려줄 위치 */
  onAction?: (id: string, opener: HTMLElement | null) => void
  isDisabled?: boolean
  isOpen?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
}

export function RowMenu({
  label,
  items,
  onAction,
  isDisabled,
  isOpen,
  defaultOpen,
  onOpenChange,
  ...rest
}: RowMenuProps) {
  const copy = useCopy()
  // 하이드레이션 전에는 누를 수 없다(05 30-7)
  const ready = useReady()
  const name = copy.rowMenu.label(label)
  return (
    <span {...domProps(rest, "row-menu")} className="kui-row-menu">
      <Menu
        label={name}
        placement="bottom end"
        isOpen={isOpen}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        trigger={
          <IconButton
            data-slot="row-menu-trigger"
            label={name}
            icon={<Ellipsis size={16} />}
            variant="ghost"
            size="xs"
            tooltip={false}
            isDisabled={isDisabled || !ready}
          />
        }
        sections={[
          {
            id: "row",
            items: items.map((it) => ({
              id: it.id,
              label: it.label,
              href: it.href,
              isDisabled: it.isDisabled,
              tone: it.isDanger ? "danger" : undefined,
            })),
          },
        ]}
        onAction={onAction}
      />
    </span>
  )
}
