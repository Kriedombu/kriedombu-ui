"use client"

// 수량 필드(명세 16) — 대런 웹 cart-picker.tsx:177-273 · qty-note.ts · 복원-A 16r
//  - 확정(떠남 · Enter)할 때 최소 · 단위에 맞추고 말없이 바꾸지 않는다. 단위의 기준은 대런(HeroUI NumberField)대로 최소값, 가까운 쪽으로(같으면 위)
//  - 저장된 값이 단위에 어긋나면 그대로 보이고, 바꾸는 순간 단위에 맞춘다
import { NumberField } from "@heroui/react"
import {
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react"
import { NumberFieldStateContext } from "react-aria-components"

import { useCopy } from "../copy/copy-context.tsx"
import type { Copy } from "../copy/ko.ts"
import type { DomProps } from "../core/dom-props.ts"
import {
  FieldLabel,
  FieldNote,
  fieldState,
  isFieldInvalid,
} from "./field-parts.tsx"
import { rootDomProps } from "./field-shell.tsx"

export type QuantityFieldProps = DomProps & {
  /** 접근 가능한 이름 — 없으면 itemName으로 만든다(둘 가운데 하나는 필수) */
  label?: string
  /** 상품 이름 — −/+의 이름에도 쓴다 */
  itemName?: string
  /** 라벨을 보인다 */
  showLabel?: boolean
  /** 빈 필드는 NaN */
  value?: number
  defaultValue?: number
  /** 0보다 큰 수만 알린다 */
  onChange?: (v: number) => void
  /** 필드를 비우고 떠났을 때 — 앞 값은 복원하고 돌려준 글을 보인다(had = 앞 값이 있었는지) */
  onEmpty?: (had: boolean) => string | null
  /** 최소 주문 수량 · 최대 · 주문 단위 */
  minValue?: number
  maxValue?: number
  step?: number
  isDisabled?: boolean
  isReadOnly?: boolean
  /** 저장 중 — 모양은 그대로, 값은 바뀌지 않는다 */
  isPending?: boolean
  isRequired?: boolean
  isInvalid?: boolean
  /** 오류 글 — 필드 아래에 나오고, 주면 isInvalid 없이도 오류 상태. hint는 그 아래 그대로 */
  errorMessage?: ReactNode
  fullWidth?: boolean
  /** 아래 안내 — true면 「최소 n묶음 · n묶음 단위」 */
  hint?: ReactNode
  /** 빈 필드의 안내 글 — 기본 「수량」 */
  placeholder?: string
  name?: string
  form?: string
}

const valid = (v: number) => Number.isFinite(v) && v > 0

/** 최소값에서 단위만큼씩 — 가까운 쪽(같으면 위) · 위로 · 아래로 */
export function fitQuantity(
  v: number,
  { min, max, step }: { min: number; max?: number; step: number },
  to: "near" | "up" | "down" = "near"
) {
  const n = (v - min) / step
  const k =
    to === "up"
      ? Math.ceil(n)
      : to === "down"
        ? Math.floor(n)
        : Math.floor(n + 0.5)
  const top =
    max === undefined ? Infinity : Math.max(0, Math.floor((max - min) / step))
  return min + Math.min(Math.max(k, 0), top) * step
}

/** 친 글과 확정값이 다르면 한 줄(대런 qty-note.ts) */
function adjustNote(
  copy: Copy["quantity"],
  typed: string,
  v: number,
  { min, max, step }: { min: number; max?: number; step: number }
): string | null {
  const t = typed.trim().replace(/,/g, "")
  if (!t) return null
  const n = Number(t)
  if (!Number.isFinite(v) || !Number.isFinite(n)) return copy.notNumber
  if (n === v) return null
  if (n < min) return copy.snappedToMin(min, v)
  return max !== undefined && n > max
    ? copy.snappedToMax(max, v)
    : copy.snappedToStep(step, v)
}

/** 하이드레이션 전에 친 글 — 붙은 직후 받는다(05 20-5). 이미 떠났으면 바로 확정한다 */
function TakeEarly({
  inputRef,
  onTake,
}: {
  inputRef: RefObject<HTMLInputElement | null>
  onTake: (text: string) => void
}) {
  const state = useContext(NumberFieldStateContext)
  const took = useRef(false)
  useLayoutEffect(() => {
    const el = inputRef.current
    if (took.current || !el || !state) return
    took.current = true
    const dom = el.value
    if (dom === state.inputValue) return
    onTake(dom)
    if (document.activeElement === el) state.setInputValue(dom)
    else state.commit(dom)
  })
  return null
}

export function QuantityField({
  label,
  itemName,
  showLabel = false,
  value: controlled,
  defaultValue = NaN,
  onChange,
  onEmpty,
  minValue = 1,
  maxValue,
  step = 1,
  isDisabled = false,
  isReadOnly = false,
  isPending = false,
  isRequired = false,
  isInvalid: invalidProp,
  errorMessage,
  fullWidth = false,
  hint,
  placeholder,
  name,
  form,
  id,
  ...rest
}: QuantityFieldProps) {
  const copy = useCopy().quantity
  if (process.env.NODE_ENV !== "production" && !label && !itemName)
    throw new Error("QuantityField: label이나 itemName이 필요합니다")
  const uid = useId()
  const hintId = `${uid}-hint`
  const noteId = `${uid}-note`
  const [own, setOwn] = useState(defaultValue)
  const value = controlled ?? own
  const [note, setNote] = useState<string | null>(null)
  const typed = useRef("")
  const edited = useRef(false)
  const input = useRef<HTMLInputElement>(null)
  // 떠남 · Enter 뒤에 보는 값 — react-aria가 확정한 다음의 것
  const now = useRef(value)
  useEffect(() => {
    now.current = value
  })

  const rule = { min: minValue, max: maxValue, step }
  const has = Number.isFinite(value)
  const atMin = has && value <= minValue
  const atMax =
    has &&
    maxValue !== undefined &&
    value >= fitQuantity(maxValue, rule, "down")
  // 단위에 어긋난 값은 react-aria가 말없이 맞춰 그려 금액과 어긋난다 — 그 동안은 단위를 풀어 저장된 값을 그대로 보인다
  const odd = has && fitQuantity(value, rule) !== value

  const tell = (v: number) => {
    setOwn(v)
    onChange?.(v)
  }
  const change = (raw: number) => {
    const text = typed.current
    typed.current = ""
    edited.current = false
    if (!valid(raw)) {
      setNote(Number.isNaN(raw) ? (onEmpty?.(has) ?? null) : null)
      return
    }
    const v = !odd
      ? raw
      : text
        ? fitQuantity(Number(text.replace(/,/g, "")), rule)
        : fitQuantity(raw, rule, raw > value ? "up" : "down")
    setNote(text ? adjustNote(copy, text, v, rule) : null)
    tell(v)
  }
  // 확정했는데 값이 그대로면 onChange가 없다 — 친 글이 되돌아간 이유를 알린다
  const settle = () =>
    setTimeout(() => {
      const text = typed.current
      const empty = edited.current && text === ""
      typed.current = ""
      edited.current = false
      if (text) setNote(adjustNote(copy, text, now.current, rule))
      else if (empty && !Number.isFinite(now.current))
        setNote(onEmpty?.(false) ?? null)
    })

  const isInvalid = isFieldInvalid({ isInvalid: invalidProp, errorMessage })
  const fullLabel = label ?? copy.label(itemName ?? "")
  const decrease = itemName
    ? atMin
      ? copy.decreaseAtMin(itemName, minValue)
      : copy.decrease(itemName)
    : atMin
      ? copy.decreaseLabelAtMin(fullLabel, minValue)
      : copy.decreaseLabel(fullLabel)
  const hintText = hint === true ? copy.hint(minValue, step) : hint
  const described =
    [errorMessage && noteId, hintText && hintId, rest["aria-describedby"]]
      .filter(Boolean)
      .join(" ") || undefined
  return (
    <div
      {...rootDomProps(rest, "quantity-field")}
      id={id}
      className="kui-field kui-qty"
      data-full={fullWidth ? "" : undefined}
      {...fieldState({
        isInvalid,
        isReadOnly,
        isDisabled,
        isRequired,
        isPending,
      })}
      // 터치로 −/+를 누르는 순간 react-aria가 버튼에 포커스를 주며 화면을 민다 — 먼저 스크롤 없이 포커스를 둔다
      onPointerDownCapture={(e) => {
        const b = (e.target as Element).closest("button")
        if (!b) return
        // −/+로 바꾼 때는 알리지 않는다
        typed.current = ""
        if (e.pointerType !== "mouse" && !b.disabled)
          b.focus({ preventScroll: true })
      }}
      onKeyDownCapture={(e) => {
        if (/^(Arrow|Page)(Up|Down)$|^(Home|End)$/.test(e.key))
          typed.current = ""
      }}
    >
      <NumberField
        value={value}
        onChange={change}
        minValue={odd ? Math.min(value, minValue) : minValue}
        maxValue={
          maxValue === undefined
            ? undefined
            : odd
              ? Math.max(value, maxValue)
              : maxValue
        }
        step={odd ? undefined : step}
        isDisabled={isDisabled}
        isReadOnly={isReadOnly || isPending}
        isRequired={isRequired}
        isInvalid={isInvalid}
        validationBehavior="aria"
        aria-describedby={described}
        decrementAriaLabel={decrease}
        incrementAriaLabel={
          itemName ? copy.increase(itemName) : copy.increaseLabel(fullLabel)
        }
        onPaste={(e) => {
          const text = e.clipboardData?.getData("text/plain").trim() ?? ""
          if (text && Number.isNaN(Number(text.replace(/,/g, "")))) {
            e.preventDefault()
            setNote(copy.notNumber)
            return
          }
          // 필드의 글을 모두 바꾸면 react-aria가 바로 확정한다
          typed.current = text
        }}
        className="kui-qty-field"
      >
        <FieldLabel
          label={fullLabel}
          isRequired={isRequired}
          isHidden={!showLabel}
        />
        <NumberField.Group className="kui-box kui-qty-group">
          <NumberField.DecrementButton
            className="kui-qty-button"
            {...((isDisabled || !has || atMin) && { isDisabled: true })}
          />
          <NumberField.Input
            ref={input}
            className="kui-qty-input"
            placeholder={placeholder ?? copy.placeholder}
            data-focus-target=""
            onInput={(e) => {
              typed.current = e.currentTarget.value
              edited.current = true
            }}
            onBlur={settle}
            // Enter는 값만 확정한다 — NumberField의 onKeyDown은 읽기 전용이면 붙지 않아 입력에 둔다
            onKeyDown={(e) => {
              if (e.key !== "Enter") return
              e.preventDefault()
              settle()
            }}
          />
          <NumberField.IncrementButton
            className="kui-qty-button"
            {...((isDisabled || atMax) && { isDisabled: true })}
          />
        </NumberField.Group>
        <TakeEarly
          inputRef={input}
          onTake={(text) => {
            typed.current = text
          }}
        />
      </NumberField>
      <FieldNote
        id={noteId}
        errorMessage={errorMessage}
        isDisabled={isDisabled}
        inset={false}
      />
      {hintText && (
        <p
          id={hintId}
          className="kui-qty-hint"
          aria-disabled={isDisabled || undefined}
        >
          {hintText}
        </p>
      )}
      <p className="kui-qty-note" aria-live="polite">
        {note}
      </p>
      {name && (
        <input
          type="hidden"
          name={name}
          form={form}
          disabled={isDisabled}
          value={has ? String(value) : ""}
        />
      )}
    </div>
  )
}
