"use client"

// 60 바 목록의 한 항목 — 복원-A 60r. 이름은 한 줄 말줄임(잘렸을 때만 툴팁 — 05 30-1)
import { Minus, Plus } from "lucide-react"
import { createContext, useContext, useRef, type ReactNode } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { Button } from "../button/Button.tsx"
import { IconButton } from "../button/IconButton.tsx"
import { useCut } from "../choice/use-cut.ts"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { Tooltip } from "./Tooltip.tsx"

/** 제거하기 전 — 바가 다음 포커스를 기억한다. 두 번 클릭이면 false */
export const WillRemove = createContext<(li: HTMLElement | null) => boolean>(
  () => true
)

export type StickyBarItemProps = DomProps & {
  /** 항목 이름 — 한 줄 말줄임(잘렸을 때만 툴팁). −/+ · 제거 버튼의 읽는 이름에도 들어간다 */
  name: string
  /** 이름을 누르면 가는 곳 */
  href?: string
  /** 재고 적음 같은 보조 텍스트 */
  note?: ReactNode
  /** 금액 */
  amount?: ReactNode
  /** 「2묶음」 */
  quantity?: ReactNode
  onLess?: () => void
  onMore?: () => void
  /** 더 줄일 수 없는 이유 — 있으면 눌러도 나가지 않고 이름에 붙는다 */
  lessLock?: string
  moreLock?: string
  onRemove?: () => void
}

function ItemName({ name, href }: { name: string; href?: string }) {
  const [ref, isCut] = useCut(name)
  return (
    <Tooltip
      content={name}
      describes={false}
      isDisabled={!isCut}
      opensOnTouch={!href}
    >
      {href ? (
        <AppLink
          ref={ref}
          href={href}
          data-slot="sticky-bar-name"
          className="kui-sticky-name"
        >
          {name}
        </AppLink>
      ) : (
        <span
          ref={ref}
          data-slot="sticky-bar-name"
          className="kui-sticky-name"
          tabIndex={isCut ? 0 : undefined}
        >
          {name}
        </span>
      )}
    </Tooltip>
  )
}

/** −/+ — 막힌 것도 포커스를 받아 이유가 읽힌다 */
function Nudge({
  slot,
  label,
  icon,
  lock,
  onPress,
}: {
  slot: string
  label: string
  icon: ReactNode
  lock?: string
  onPress: () => void
}) {
  const copy = useCopy()
  return (
    <IconButton
      data-slot={slot}
      data-locked={lock ? "" : undefined}
      tooltip={false}
      label={lock ? copy.stickyBar.locked(label, lock) : label}
      icon={icon}
      aria-disabled={lock ? true : undefined}
      onPress={lock ? undefined : onPress}
    />
  )
}

export function StickyBarItem({
  name,
  href,
  note,
  amount,
  quantity,
  onLess,
  onMore,
  lessLock,
  moreLock,
  onRemove,
  ...rest
}: StickyBarItemProps) {
  const copy = useCopy()
  const willRemove = useContext(WillRemove)
  const li = useRef<HTMLLIElement>(null)
  return (
    <li
      {...domProps(rest, "sticky-bar-item")}
      ref={li}
      className="kui-sticky-item"
    >
      <ItemName name={name} href={href} />
      {note && (
        <>
          <SrGap />
          <span className="kui-sticky-note">{note}</span>
        </>
      )}
      {amount !== undefined && (
        <>
          <SrGap />
          <span className="kui-sticky-amount">{amount}</span>
        </>
      )}
      {(onLess || onMore || quantity !== undefined) && (
        <span className="kui-sticky-nudge">
          {onLess && (
            <Nudge
              slot="sticky-bar-less"
              label={copy.stickyBar.less(name)}
              icon={<Minus />}
              lock={lessLock}
              onPress={onLess}
            />
          )}
          {quantity !== undefined && (
            <span className="kui-sticky-quantity">{quantity}</span>
          )}
          {onMore && (
            <Nudge
              slot="sticky-bar-more"
              label={copy.stickyBar.more(name)}
              icon={<Plus />}
              lock={moreLock}
              onPress={onMore}
            />
          )}
        </span>
      )}
      {onRemove && (
        <Button
          variant="ghost"
          size="xs"
          data-slot="sticky-bar-remove"
          aria-label={copy.stickyBar.removeNamed(name)}
          onPress={() => {
            if (willRemove(li.current)) onRemove()
          }}
        >
          {copy.stickyBar.remove}
        </Button>
      )}
    </li>
  )
}
