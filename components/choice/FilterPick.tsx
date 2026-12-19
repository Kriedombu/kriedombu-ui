"use client"

// 36 필터 버튼(FilterPick) — 점선 버튼 → 패널(HeroUI Popover) → 목록 하나 선택. 고르면 바로 닫히고, 값이 있으면 버튼 안 작은 칸
// 원본: 대런 어드민 kit/toolbar.tsx:203-285(FilterPick) · 데모 복원-D.jsx:65-71 · 컴포넌트.css:392-395
// 너비는 글 길이 + 고른 값만(2D — 값이 없으면 「전체」도 없음). 하이드레이션 전에는 누를 수 없다(05 30-7 예외 — 필터 고르기는 자바스크립트가 있어야 됨)
import { ListBox, Popover as HeroPopover } from "@heroui/react"
import { CirclePlus } from "lucide-react"
import { useState } from "react"
import { Button as AriaButton } from "react-aria-components"

import { useReady } from "../behavior/use-ready.ts"
import { Button } from "../button/Button.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { useScopeAttrs } from "../core/scope.tsx"
import { PopoverDialogScope } from "../overlay/popover-dialog-scope.tsx"
import { EmptyLine, OptionLine, type SelectOption } from "./select-base.tsx"
import { useControlled } from "./use-controlled.ts"

export type FilterPickProps = DomProps & {
  /** 버튼 글 · 패널 이름(「{label} 필터」) */
  label: string
  options: readonly SelectOption[]
  /** 고른 값 — null이면 고르지 않음 */
  value?: string | null
  defaultValue?: string | null
  /** 고르거나 풀 때 — 고른 값, 해제면 null. 고르면 패널이 바로 닫히고, 같은 값이면 부르지 않음 */
  onChange?: (value: string | null) => void
  /** 패널 아래 「{label} 필터 해제」(값이 있을 때만). false면 다시 골라도 값이 그대로(통계r 기간) */
  clearable?: boolean
  clearLabel?: string
  isDisabled?: boolean
}

export function FilterPick({
  label,
  options,
  value,
  defaultValue = null,
  onChange,
  clearable = true,
  clearLabel,
  isDisabled = false,
  ...rest
}: FilterPickProps) {
  const copy = useCopy().filter
  const scope = useScopeAttrs()
  const ready = useReady()
  const [isOpen, setOpen] = useState(false)
  const [picked, setPicked] = useControlled(value, defaultValue, onChange)
  const current = options.find((o) => o.value === picked)
  const pick = (v: string | null) => {
    setOpen(false)
    setPicked(v)
  }
  return (
    <HeroPopover isOpen={isOpen} onOpenChange={setOpen}>
      <Button
        {...domProps(rest, "filter-pick")}
        data-picked={current ? "" : undefined}
        variant="outline"
        startIcon={<CirclePlus />}
        isDisabled={isDisabled || !ready}
      >
        <span className="kui-filter-pick-in">
          <span className="kui-filter-pick-name">{label}</span>
          {current && (
            <>
              <span className="kui-filter-pick-bar" aria-hidden="true" />
              <SrGap />
              <span className="kui-filter-pick-value">{current.label}</span>
            </>
          )}
        </span>
      </Button>
      <PopoverDialogScope>
        <HeroPopover.Content
          {...scope}
          data-slot="filter-pick-panel"
          placement="bottom start"
          className="kui-list-panel kui-filter-pick-panel"
        >
          <HeroPopover.Dialog
            aria-label={copy.pick(label)}
            className="kui-filter-pick-dialog"
          >
            <ListBox
              aria-label={label}
              className="kui-list"
              selectionMode="single"
              // react-aria 기본은 Esc가 고른 것을 지운다 — 패널만 닫히게(toolbar.tsx:251)
              escapeKeyBehavior="none"
              // 열면 고른 항목(없으면 첫 항목)에 포커스 — 방향키 · Enter가 바로 목록에 닿게
              autoFocus
              selectedKeys={current ? [current.value] : []}
              onSelectionChange={(keys) => {
                if (keys === "all") return
                const k = [...keys][0]
                // 고른 것을 다시 누르면 react-aria가 선택을 푼다 — 해제할 수 있으면 해제, 아니면 그대로 닫음
                pick(k == null ? (clearable ? null : picked) : String(k))
              }}
              renderEmptyState={EmptyLine}
            >
              {options.map((o) => (
                <OptionLine
                  key={o.value}
                  value={o.value}
                  text={o.label}
                  isDisabled={o.isDisabled}
                >
                  {o.label}
                </OptionLine>
              ))}
            </ListBox>
            {clearable && current && (
              // react-aria Button — 누르면 포커스를 받아 창이 닫힐 때 포커스가 필터 버튼으로 돌아온다(check:overlay-buttons)
              <AriaButton
                className="kui-filter-pick-off"
                onPress={() => pick(null)}
              >
                {clearLabel ?? copy.clearOne(label)}
              </AriaButton>
            )}
          </HeroPopover.Dialog>
        </HeroPopover.Content>
      </PopoverDialogScope>
    </HeroPopover>
  )
}
