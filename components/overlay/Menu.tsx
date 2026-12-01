"use client"

import { Dropdown } from "@heroui/react"
import { Check } from "lucide-react"
import { useContext, useId, useRef, type ReactNode } from "react"
import { flushSync } from "react-dom"
import { RootMenuTriggerStateContext, type Key } from "react-aria-components"

import { afterMenusClose } from "../behavior/refocus.ts"
import { useCopy } from "../copy/copy-context.tsx"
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

const isDev = process.env.NODE_ENV !== "production"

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
  const copy = useCopy()
  const scope = useScopeAttrs()
  const labelId = useId()
  const headId = useId()
  const badgeId = useId()
  // 빈 묶음은 선만 남는다
  const groups = sections.filter((s) => s.items.length > 0)
  // 선택(체크)은 single 묶음에서만 읽힌다(menuitemradio · aria-checked) — 아니면 그림만 보이고 상태가 안 읽힘(WCAG 1.3.1)
  if (isDev)
    for (const s of groups)
      if (s.selectionMode !== "single" && s.items.some((i) => i.isSelected))
        console.warn(
          `kriedombu-ui Menu: 묶음 「${s.id}」에 isSelected가 있는데 selectionMode가 single이 아닙니다 — 체크 그림만 보이고 선택 상태가 읽히지 않습니다. selectionMode: "single"을 주십시오.`
        )
  const anchor = useRef<HTMLSpanElement>(null)
  const act = (key: Key) => {
    const opener =
      anchor.current?.querySelector<HTMLElement>("button, a") ?? null
    if (onAction)
      afterMenusClose(() => {
        // 메뉴가 닫히며 초점이 아직 돌아오지 않았으면 — 여기서 여는 창이 연 자리를 기억하게
        if (document.activeElement === document.body) opener?.focus()
        onAction(String(key), opener)
      })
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
          <span id={labelId} hidden>
            {label}
          </span>
          {header && (
            <div className="kui-menu-header">
              <span className="kui-menu-header-label" id={headId}>
                {header.label}
              </span>
              {header.badge && <span id={badgeId}>{header.badge}</span>}
            </div>
          )}
          <TabOut anchor={anchor}>
            <Dropdown.Menu
              {...domProps(rest)}
              data-slot="menu"
              // 이름 줄은 초점이 가지 않아 메뉴 이름에 잇는다(05 50-9)
              aria-labelledby={
                header
                  ? [labelId, headId, header.badge && badgeId]
                      .filter(Boolean)
                      .join(" ")
                  : labelId
              }
              className="kui-menu"
              onAction={act}
              renderEmptyState={() => (
                <div className="kui-menu-empty">{copy.menu.empty}</div>
              )}
            >
              {groups.map((s) =>
                groups.length === 1 &&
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
          </TabOut>
        </Dropdown.Popover>
      </Dropdown>
    </span>
  )
}

/** Tab은 메뉴를 닫고 연 단추 다음으로 — react-aria는 판 안에 초점을 가둔다(명세 62 키보드 · APG) */
function TabOut({
  anchor,
  children,
}: {
  anchor: React.RefObject<HTMLSpanElement | null>
  children: ReactNode
}) {
  const state = useContext(RootMenuTriggerStateContext)
  return (
    <div
      className="kui-menu-wrap"
      onKeyDownCapture={(e) => {
        if (e.key !== "Tab" || !state) return
        e.stopPropagation()
        flushSync(() => state.close())
        // 연 단추에서 브라우저의 Tab이 이어진다
        anchor.current?.querySelector<HTMLElement>("button, a")?.focus()
      }}
    >
      {children}
    </div>
  )
}
