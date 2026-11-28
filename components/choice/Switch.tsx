"use client"

// 스위치(명세 34) — 누르는 즉시 적용되는 설정. 대런에 부품이 없어 HeroUI에서 시작한다
import { Description, Switch as HeroSwitch } from "@heroui/react"
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { useInputAttrs } from "./input-attrs.ts"
import { useControlled } from "./use-controlled.ts"
import { useEarlyChecked } from "./use-early.ts"

export type SwitchProps = DomProps & {
  /** 켜짐과 꺼짐이 같은 글(「알림 받기」) */
  children: ReactNode
  isSelected?: boolean
  defaultSelected?: boolean
  /** 즉시 적용 — 여기서 서버를 부르고, 실패하면 앱이 값을 되돌린다 */
  onChange?: (isSelected: boolean) => void
  description?: ReactNode
  isDisabled?: boolean
  isReadOnly?: boolean
  /** 응답을 기다리는 동안 잠근다 — 흐리지 않고 다시 눌러도 나가지 않는다 */
  isPending?: boolean
  name?: string
  form?: string
  value?: string
}

export function Switch({
  children,
  isSelected,
  defaultSelected = false,
  onChange,
  description,
  isDisabled,
  isReadOnly,
  isPending,
  name,
  form,
  value,
  ...rest
}: SwitchProps) {
  const [on, setOn] = useControlled(isSelected, defaultSelected, onChange)
  const inputRef = useInputAttrs({ isTarget: true })
  // 붙기 전에 누른 값 — 붙은 직후 받는다(05 20-5). 마감(읽기 전용 · 기다림) · 비활성은 받지 않는다
  useEarlyChecked(
    inputRef,
    on,
    setOn,
    Boolean(isReadOnly || isPending || isDisabled)
  )
  return (
    <HeroSwitch
      {...domProps(rest)}
      data-slot="switch"
      data-pending-field={(isPending && !isReadOnly) || undefined}
      className="kui-switch"
      inputRef={inputRef}
      isSelected={on}
      onChange={setOn}
      isDisabled={isDisabled}
      isReadOnly={isReadOnly || isPending}
      name={name}
      form={form}
      value={value}
    >
      <HeroSwitch.Content
        className="kui-choice-row kui-switch-row"
        // 기다리는 동안 눌러도 초점을 잃지 않는다
        onMouseDown={isPending ? (e) => e.preventDefault() : undefined}
      >
        <HeroSwitch.Control className="kui-switch-track">
          <HeroSwitch.Thumb className="kui-switch-thumb" />
        </HeroSwitch.Control>
        <span className="kui-choice-text">{children}</span>
      </HeroSwitch.Content>
      {description && (
        <Description
          className="kui-choice-help kui-switch-help"
          aria-disabled={isDisabled || undefined}
        >
          {description}
        </Description>
      )}
    </HeroSwitch>
  )
}
