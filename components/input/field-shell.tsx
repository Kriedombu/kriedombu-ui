"use client"

// 텍스트 필드의 템플릿 — 13 Field · 14 TextArea · 15 AmountInput · 24 PasswordField가 함께 쓴다(명세 20의 섹션 0). 밖으로 내보내지 않는다
import { TextField } from "@heroui/react"
import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import {
  CharacterCount,
  isOverCount,
  type CountProps,
} from "./CharacterCount.tsx"
import {
  FieldLabel,
  FieldNote,
  assertField,
  fieldState,
  isFieldInvalid,
  type FieldCommonProps,
  type FieldWidthProps,
} from "./field-parts.tsx"
import { useFieldLive } from "./use-field-live.ts"
import type { useFieldText } from "./use-field-text.ts"

export type TextEl = HTMLInputElement | HTMLTextAreaElement

/** 포커스 사건 — 형식 검사는 필드를 떠날 때(0-5) */
export type FieldEvents = {
  onBlur?: () => void
  onFocus?: () => void
  /** 열리며 포커스를 준다 — 다음 프레임에 */
  autoFocus?: boolean
}

export type FieldInputMode =
  "none" | "text" | "tel" | "url" | "email" | "numeric" | "decimal" | "search"

export type FieldShellProps = DomProps &
  FieldCommonProps &
  FieldWidthProps &
  CountProps &
  FieldEvents & {
    slot: string
    field: ReturnType<typeof useFieldText>
    controlRef: RefObject<TextEl | null>
    /** 컴포넌트의 글(수가 아님) — 앱의 오류보다 앞선다 */
    ownError?: ReactNode
    type?: "text" | "email" | "tel" | "url" | "password"
    inputMode?: FieldInputMode
    /** 앞 붙임의 글 — 이름에 이어 붙인다(05 20-13) */
    prefixText?: string
    prefixId?: string
    /** 뒤 붙임 — 설명으로 잇는다 */
    suffixId?: string
    /** 보이는 입력에 폼 이름을 주지 않는다(숨은 입력이 대신) */
    hidesName?: boolean
    /** 필드 — 안의 입력은 HeroUI 컨텍스트를 받는다 */
    children: ReactNode
    /** 필드 뒤에 그릴 것(숨은 입력) */
    after?: ReactNode
  }

/** 앱이 준 ref를 채운다 */
export function setRef<T>(ref: Ref<T> | undefined, el: T | null) {
  if (typeof ref === "function") ref(el)
  else if (ref) ref.current = el
}

// 이름과 설명은 루트가 아니라 입력에 걸린다
const LABELLING = ["aria-label", "aria-labelledby", "aria-describedby"]
export const rootDomProps = (rest: object, slot?: string) =>
  Object.fromEntries(
    Object.entries(domProps(rest, slot)).filter(([k]) => !LABELLING.includes(k))
  )

export function FieldShell({
  slot,
  field,
  controlRef,
  ownError,
  type,
  inputMode,
  prefixText,
  prefixId,
  suffixId,
  hidesName,
  children,
  after,
  label,
  description,
  errorMessage,
  warningMessage,
  isRequired = false,
  isOptional,
  hideRequiredMark,
  isInvalid: invalidProp,
  isDisabled = false,
  isReadOnly = false,
  isPending = false,
  name,
  form,
  autoComplete,
  showCount,
  countMax,
  maxLength,
  countBy,
  onBlur,
  onFocus,
  autoFocus,
  width = "full",
  id,
  ...rest
}: FieldShellProps) {
  const ariaLabel = rest["aria-label"] as string | undefined
  assertField({ label, "aria-label": ariaLabel, isRequired, isOptional }, slot)
  const uid = useId()
  const noteId = `${uid}-note`
  const countId = `${uid}-count`
  const rootRef = useRef<HTMLDivElement>(null)

  const over = isOverCount(field.text, {
    showCount,
    countMax,
    maxLength,
    countBy,
  })
  // 안쪽 넘침이 앱의 오류보다 앞선다(05 20-29)
  const error = ownError ?? (over ? undefined : errorMessage)
  const isInvalid =
    over || isFieldInvalid({ isInvalid: invalidProp, errorMessage: error })
  const { live, say } = useFieldLive(rootRef, noteId, Boolean(error))

  useEffect(() => {
    if (!autoFocus) return
    // 다이얼로그가 열리며 바로 포커스를 주면 react-aria가 렌더 중 flushSync를 호출한다(대런 form-fields.tsx:195-201)
    const raf = requestAnimationFrame(() => controlRef.current?.focus())
    return () => cancelAnimationFrame(raf)
  }, [autoFocus, controlRef])

  const hasNote = Boolean(
    error || (warningMessage && !isInvalid) || description
  )
  const describedBy =
    [
      suffixId,
      hasNote && !over && noteId,
      showCount && countId,
      rest["aria-describedby"],
    ]
      .filter(Boolean)
      .join(" ") || undefined
  const named = label
    ? { "aria-labelledby": prefixId }
    : { "aria-label": prefixText ? `${prefixText} ${ariaLabel}` : ariaLabel }
  const root = rootDomProps(rest, slot)

  return (
    <TextField
      {...named}
      aria-describedby={describedBy}
      {...fieldState({
        isInvalid,
        warningMessage,
        isReadOnly,
        isDisabled,
        isRequired,
        isPending,
      })}
      ref={rootRef}
      className="kui-field"
      value={field.text}
      onChange={field.change}
      {...field.composition}
      type={type}
      inputMode={inputMode}
      maxLength={field.nativeMaxLength}
      name={hidesName ? undefined : name}
      form={form}
      autoComplete={autoComplete}
      isRequired={isRequired}
      isDisabled={isDisabled}
      isReadOnly={isReadOnly || isPending}
      isInvalid={isInvalid}
      validationBehavior="aria"
      onBlur={onBlur}
      onFocus={onFocus}
      render={(p) => (
        <div
          {...p}
          {...root}
          id={id}
          data-width={width === "full" ? undefined : width}
        />
      )}
    >
      <FieldLabel
        label={label}
        isRequired={isRequired}
        isOptional={isOptional}
        hideRequiredMark={hideRequiredMark}
      />
      {children}
      <FieldNote
        id={noteId}
        description={description}
        errorMessage={error}
        warningMessage={warningMessage}
        isInvalid={isInvalid}
        isHidden={over}
        isDisabled={isDisabled}
        count={
          showCount ? (
            <CharacterCount
              id={countId}
              text={field.text}
              countMax={countMax}
              maxLength={maxLength}
              countBy={countBy}
              say={say}
            />
          ) : undefined
        }
      />
      {after}
      <FieldLive>{live}</FieldLive>
    </TextField>
  )
}

/** 늘 있는 라이브 리전 */
export function FieldLive({ children }: { children: string }) {
  return (
    <span className="kui-sr-only" aria-live="polite" data-field-live="">
      {children}
    </span>
  )
}
