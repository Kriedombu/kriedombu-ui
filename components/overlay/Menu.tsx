"use client"

import { Dropdown } from "@heroui/react"
import { Check } from "lucide-react"
import { useId, useRef, type ReactNode } from "react"
import type { Key } from "react-aria-components"

import { afterMenusClose } from "../behavior/refocus.ts"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { useScopeAttrs } from "../core/scope.tsx"

export type MenuItem = {
  id: string
  label: ReactNode
  /** 글이 아닌 label일 때 읽고 찾는 글 */
  textValue?: string
  icon?: ReactNode
  href?: string
  target?: "_blank"
  isDisabled?: boolean
  /** 선택된 항목(모드) — 오른쪽 체크 + 굵은 글 */
  isSelected?: boolean
  tone?: "default" | "danger"
}
export type MenuSection = {
  id: string
  label?: string
  items: readonly MenuItem[]
  /** single이면 하나 고르는 묶음(menuitemradio) */
  selectionMode?: "none" | "single"
}
export type MenuProps = DomProps & {
  /** 여는 단추 — 이 패키지의 Button · IconButton */
  trigger: ReactNode
  /** 메뉴 이름 */
  label: string
  sections: readonly MenuSection[]
  /** 맨 위 이름 줄(눌리지 않음) */
  header?: { label: string; badge?: ReactNode }
  /** 동작 — opener는 연 단추(창이 닫힌 뒤 초점을 돌려줄 자리). 메뉴가 다 닫힌 뒤에 불린다 */
  onAction?: (id: string, opener: HTMLElement | null) => void
  placement?: "bottom start" | "bottom end" | "top start" | "top end"
  isOpen?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
}

export function Menu({
  trigger,
  label,
  sections,
  header,
  onAction,
  placement = "bottom end",
  isOpen,
  defaultOpen,
  onOpenChange,
  ...rest
}: MenuProps) {
  const scope = useScopeAttrs()
  const headId = useId()
  const anchor = useRef<HTMLSpanElement>(null)
  const act = (key: Key) => {
    const opener =
      anchor.current?.querySelector<HTMLElement>("button, a") ?? null
    if (onAction) afterMenusClose(() => onAction(String(key), opener))
  }
  const item = (it: MenuItem) => (
    <Dropdown.Item
      key={it.id}
      id={it.id}
      textValue={
        it.textValue ?? (typeof it.label === "string" ? it.label : it.id)
      }
      href={it.href}
      target={it.target}
      isDisabled={it.isDisabled}
      className="kui-menu-item"
      data-tone={it.tone}
    >
      {it.icon && (
        <span className="kui-menu-icon" aria-hidden="true">
          {it.icon}
        </span>
      )}
      <span className="kui-menu-label">{it.label}</span>
      {it.isSelected && (
        <Check className="kui-menu-check" size={16} aria-hidden="true" />
      )}
    </Dropdown.Item>
  )
  return (
    <span ref={anchor} className="kui-tip-anchor">
      <Dropdown
        isOpen={isOpen}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
      >
        {trigger}
        <Dropdown.Popover
          {...scope}
          placement={placement}
          className="kui-popover kui-menu-popover"
        >
          {header && (
            <div className="kui-menu-header" id={headId}>
              <span>{header.label}</span>
              {header.badge}
            </div>
          )}
          <Dropdown.Menu
            {...domProps(rest)}
            data-slot="menu"
            aria-label={header ? `${label} ${header.label}` : label}
            className="kui-menu"
            onAction={act}
          >
            {sections.map((s) =>
              sections.length === 1 &&
              !s.label &&
              s.selectionMode !== "single" ? (
                s.items.map(item)
              ) : (
                <Dropdown.Section
                  key={s.id}
                  aria-label={s.label ?? label}
                  className="kui-menu-section"
                  {...(s.selectionMode === "single" && {
                    selectionMode: "single" as const,
                    disallowEmptySelection: true,
                    selectedKeys: s.items
                      .filter((i) => i.isSelected)
                      .map((i) => i.id),
                  })}
                >
                  {s.items.map(item)}
                </Dropdown.Section>
              )
            )}
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
    </span>
  )
}
