"use client"

// 스위치(명세 34) — 누르는 즉시 적용되는 설정. 대런에 컴포넌트가 없어 HeroUI에서 시작한다
import { Description, Switch as HeroSwitch } from "@heroui/react"
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { useInputAttrs } from "./input-attrs.ts"
import { useControlled } from "./use-controlled.ts"
import { useEarlyChecked } from "./use-early.ts"

export type SwitchProps = DomProps & {
  isSelected?: boolean
  defaultSelected?: boolean
  /** 즉시 적용 — 여기서 서버에 요청하고, 실패하면 앱이 값을 되돌린다 */
  onChange?: (isSelected: boolean) => void
  description?: ReactNode
  isDisabled?: boolean
  isReadOnly?: boolean
  /** 응답을 기다리는 동안 잠근다 — 흐리지 않고 다시 눌러도 나가지 않는다 */
  isPending?: boolean
  name?: string
  form?: string
  /** 켜졌을 때 폼에 나갈 값(name과 함께) — 없으면 「on」 */
  value?: string
} & (
    | {
        /** 켜짐과 꺼짐이 같은 글(「알림 받기」) — 보이는 이름 */
        children: ReactNode
        "aria-label"?: string
      }
    | {
        children?: undefined
        /** 보이는 글이 없을 때(표 셀 안 — 열 헤더가 뜻을 알림)의 이름 — 「상품 A 노출」처럼 행까지 담는다 */
        "aria-label": string
      }
  )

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
  // 보이는 글이 없으면(표 셀 안) 글 칸을 그리지 않는다 — 이름은 aria-label(형이 강제 · 개발 때 한 번 더 막음)
  const hasText = children != null && children !== false && children !== ""
  if (process.env.NODE_ENV !== "production" && !hasText && !rest["aria-label"])
    throw new Error("Switch: 글(children)이나 aria-label이 필요합니다")
  const [on, setOn] = useControlled(isSelected, defaultSelected, onChange)
  const inputRef = useInputAttrs({ isTarget: true })
  // 하이드레이션 전에 누른 값 — 붙은 직후 받는다(05 20-5). 마감(읽기 전용 · 기다림) · 비활성은 받지 않는다
  useEarlyChecked(
    inputRef,
    on,
    setOn,
    Boolean(isReadOnly || isPending || isDisabled)
  )
  return (
    <HeroSwitch
      {...domProps(rest, "switch")}
      data-pending-field={(isPending && !isReadOnly) || undefined}
      data-control-only={hasText ? undefined : ""}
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
        // 기다리는 동안 눌러도 포커스를 잃지 않는다
        onMouseDown={isPending ? (e) => e.preventDefault() : undefined}
      >
        <HeroSwitch.Control className="kui-switch-track">
          <HeroSwitch.Thumb className="kui-switch-thumb" />
        </HeroSwitch.Control>
        {hasText && <span className="kui-choice-text">{children}</span>}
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
