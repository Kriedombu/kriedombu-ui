"use client"

// 슬라이더(명세 27) — 정확한 값이 필요하면 15를 함께 둔다. 끌기의 대신은 키
import { Slider as HeroSlider } from "@heroui/react"
import {
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { SliderStateContext } from "react-aria-components"

import type { DomProps } from "../core/dom-props.ts"
import { FieldLabel, FieldNote, assertField } from "./field-parts.tsx"
import { rootDomProps } from "./field-shell.tsx"

export type SliderProps = DomProps & {
  label?: ReactNode
  "aria-label"?: string
  /** 도움말 — 슬라이더 아래 글, 설명으로 이어 읽힌다 */
  description?: ReactNode
  /** 지금 값(제어됨) — 없으면 defaultValue(기본 minValue)에서 시작해 안에서 든다 */
  value?: number
  defaultValue?: number
  /** 끄는 동안 · 키마다 바뀐 값 — 저장 중이면 부르지 않음. 놓았을 때만 알려면 onChangeEnd */
  onChange?: (v: number) => void
  /** 끌기를 놓았을 때 · 키 한 번마다 */
  onChangeEnd?: (v: number) => void
  minValue?: number
  maxValue?: number
  step?: number
  /** 보이는 값이자 읽는 값 */
  formatValue?: (v: number) => string
  isDisabled?: boolean
  /** 저장 중 — 모양은 그대로, 값은 바뀌지 않는다 */
  isPending?: boolean
  name?: string
  form?: string
}

const plain = (v: number) => v.toLocaleString("ko-KR")

/** 손잡이 — 읽는 값을 formatValue로, PageUp · PageDown은 단위의 10배(05 20-33) */
function Track({
  format,
  step,
  isPending,
  name,
  form,
}: {
  format: (v: number) => string
  step: number
  isPending: boolean
  name?: string
  form?: string
}) {
  const state = useContext(SliderStateContext)
  const input = useRef<HTMLInputElement>(null)
  useLayoutEffect(() => {
    const el = input.current
    if (!el || !state) return
    // react-aria는 읽는 값을 숫자 서식으로만 정한다 — 보이는 값과 같게 다시 적는다
    el.setAttribute("aria-valuetext", format(state.getThumbValue(0)))
    if (isPending) el.setAttribute("aria-readonly", "true")
    else el.removeAttribute("aria-readonly")
  })
  return (
    <div
      className="kui-slider-row"
      onKeyDownCapture={(e) => {
        if (!state || (e.key !== "PageUp" && e.key !== "PageDown")) return
        e.preventDefault()
        e.stopPropagation()
        const by = step * 10 * (e.key === "PageUp" ? 1 : -1)
        state.setThumbDragging(0, true)
        state.setThumbValue(0, state.getThumbValue(0) + by)
        state.setThumbDragging(0, false)
      }}
    >
      <HeroSlider.Track className="kui-slider-track">
        <HeroSlider.Fill className="kui-slider-fill" />
        <HeroSlider.Thumb
          className="kui-slider-thumb"
          inputRef={input}
          name={name}
          form={form}
        />
      </HeroSlider.Track>
    </div>
  )
}

export function Slider({
  label,
  description,
  value,
  defaultValue,
  onChange,
  onChangeEnd,
  minValue = 0,
  maxValue = 100,
  step = 1,
  formatValue = plain,
  isDisabled = false,
  isPending = false,
  name,
  form,
  id,
  ...rest
}: SliderProps) {
  const ariaLabel = rest["aria-label"] as string | undefined
  assertField({ label, "aria-label": ariaLabel }, "Slider")
  const noteId = `${useId()}-note`
  const [own, setOwn] = useState(defaultValue ?? minValue)
  const first = (v: number | number[]) => (Array.isArray(v) ? v[0] : v) ?? 0
  const root = rootDomProps(rest, "slider")
  return (
    <HeroSlider
      id={id}
      aria-label={ariaLabel}
      aria-labelledby={rest["aria-labelledby"] as string | undefined}
      aria-describedby={
        [description && noteId, rest["aria-describedby"]]
          .filter(Boolean)
          .join(" ") || undefined
      }
      className="kui-slider"
      value={value ?? own}
      onChange={(v) => {
        if (isPending) return
        setOwn(first(v))
        onChange?.(first(v))
      }}
      onChangeEnd={(v) => {
        if (!isPending) onChangeEnd?.(first(v))
      }}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      isDisabled={isDisabled}
      render={(p) => (
        <div
          {...p}
          {...root}
          aria-disabled={isDisabled || undefined}
          data-pending-field={isPending || undefined}
        />
      )}
    >
      <FieldLabel label={label} />
      {/* 보이는 값은 낭독에서 숨김 — 손잡이의 aria-valuetext가 같은 값을 읽는다 */}
      <HeroSlider.Output aria-hidden="true" className="kui-slider-value">
        {({ state }) => formatValue(state.getThumbValue(0))}
      </HeroSlider.Output>
      <Track
        format={formatValue}
        step={step}
        isPending={isPending}
        name={name}
        form={form}
      />
      {description && (
        <div className="kui-slider-note">
          <FieldNote
            id={noteId}
            description={description}
            isDisabled={isDisabled}
            inset={false}
          />
        </div>
      )}
    </HeroSlider>
  )
}
