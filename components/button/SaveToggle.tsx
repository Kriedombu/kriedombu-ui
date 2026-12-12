"use client"

import { ToggleButton as HeroToggle } from "@heroui/react"
import { Heart } from "lucide-react"
import { useState, type ReactNode } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { buttonAttrs } from "./attrs.ts"

export type SaveToggleProps = DomProps & {
  isSelected?: boolean
  defaultSelected?: boolean
  /** 응답을 기다리지 않고 바로 바뀐다 — 실패하면 앱이 복원한다(제어됨) */
  onChange?: (isSelected: boolean) => void
  /** 여럿일 때 접근 가능한 이름에 붙일 대상 */
  itemLabel?: string
  /** 눌러도 바뀌지 않고 아래에 안내 */
  isGuest?: boolean
  /** 안내 내용 — 로그인 주소의 next는 앱이 정함 */
  guestNotice?: ReactNode
  /** 잠금 — 모양 그대로, 다시 눌러도 나가지 않음 */
  isPending?: boolean
  isDisabled?: boolean
}

/** 찜 — 보이는 글과 이름은 「찜하기」 그대로, 하트와 aria-pressed로 알린다(05 10-8) */
export function SaveToggle({
  isSelected,
  defaultSelected = false,
  onChange,
  itemLabel,
  isGuest = false,
  guestNotice,
  isPending = false,
  isDisabled,
  ...rest
}: SaveToggleProps) {
  const copy = useCopy()
  const [own, setOwn] = useState(defaultSelected)
  const [asked, setAsked] = useState(false)
  const saved = isSelected ?? own
  const name = itemLabel && copy.saveToggle.itemName(itemLabel, copy.save.label)
  return (
    <div {...domProps(rest, "save-toggle")} className="kui-save">
      <HeroToggle
        {...buttonAttrs({})}
        data-slot="save-toggle-button"
        data-variant="save"
        className="kui-button kui-toggle"
        // 처리 중은 이름에 — aria-disabled만으로는 「사용불가」로만 들린다(결정 174 B3 · Button · IconButton과 같은 말)
        aria-label={
          name && isPending
            ? copy.iconButton.pendingName(name, copy.button.pending)
            : name
        }
        aria-disabled={isPending || undefined}
        data-pending={isPending ? "true" : undefined}
        isSelected={saved}
        onChange={(next) => {
          if (isPending) return
          if (isGuest) {
            setAsked(true)
            return
          }
          setOwn(next)
          onChange?.(next)
        }}
        isDisabled={isDisabled}
      >
        <span className="kui-button-icon kui-save-heart" aria-hidden="true">
          <Heart size={16} fill={saved ? "currentColor" : "none"} />
        </span>
        <span className="kui-label">{copy.save.label}</span>
        {isPending && !name && (
          <span className="kui-sr-only">{copy.button.pending}</span>
        )}
      </HeroToggle>
      {/* 늘 있어야 새 안내를 읽는다 — 비면 높이 0 */}
      <div role="status" className="kui-save-notice">
        {isGuest && asked && guestNotice}
      </div>
    </div>
  )
}
