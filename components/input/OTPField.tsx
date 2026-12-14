"use client"

// 인증번호 필드(명세 25) — 실제 입력은 하나(input-otp), 보이는 슬롯은 여섯. 숫자만 받고 빈칸 · 하이픈 · 글자는 버린다(05 20-31)
import { InputOTP } from "@heroui/react"
import { useId, useRef, useState } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import {
  FieldLabel,
  FieldNote,
  assertField,
  fieldState,
  isFieldInvalid,
  type FieldCommonProps,
} from "./field-parts.tsx"
import { FieldLive, rootDomProps } from "./field-shell.tsx"
import { useFieldLive } from "./use-field-live.ts"
import { useOwnSelection } from "./use-own-selection.ts"

export type OTPFieldProps = DomProps &
  Omit<FieldCommonProps, "warningMessage" | "autoComplete" | "isReadOnly"> & {
    /** 숫자 글(제어됨) — 숫자 아닌 글자는 버리고 maxLength 자리까지만 쓴다 */
    value?: string
    defaultValue?: string
    /** 자리가 바뀔 때 숫자만 남긴 글 — 저장 중 · 비활성이면 부르지 않음 */
    onChange?: (v: string) => void
    /** 자리 수 */
    maxLength?: number
    /** 다 채웠을 때(지웠다가 다시 채우면 다시) */
    onComplete?: (v: string) => void
    onBlur?: () => void
  }

const digits = (v: string, max: number) => v.replace(/\D/g, "").slice(0, max)

export function OTPField({
  label,
  description,
  errorMessage,
  isRequired = false,
  isOptional,
  hideRequiredMark,
  isInvalid: invalidProp,
  isDisabled = false,
  isPending = false,
  name,
  form,
  value,
  defaultValue = "",
  onChange,
  maxLength = 6,
  onComplete,
  onBlur,
  id,
  ...rest
}: OTPFieldProps) {
  const ariaLabel = rest["aria-label"] as string | undefined
  assertField(
    { label, "aria-label": ariaLabel, isRequired, isOptional },
    "OTPField"
  )
  const uid = useId()
  const inputId = `${uid}-input`
  const noteId = `${uid}-note`
  const rootRef = useRef<HTMLDivElement>(null)
  useOwnSelection(rootRef)
  const [own, setOwn] = useState(() => digits(defaultValue, maxLength))
  const text = value === undefined ? own : digits(value, maxLength)
  const isInvalid = isFieldInvalid({ isInvalid: invalidProp, errorMessage })
  const { live } = useFieldLive(rootRef, noteId, Boolean(errorMessage))
  const hasNote = Boolean(errorMessage || description)
  const change = (raw: string) => {
    // 확인 중에는 슬롯이 바뀌지 않는다
    if (isPending || isDisabled) return
    const next = digits(raw, maxLength)
    if (next === text) return
    setOwn(next)
    onChange?.(next)
  }
  return (
    <div
      {...rootDomProps(rest, "otp-field")}
      id={id}
      ref={rootRef}
      className="kui-field kui-otp"
      {...fieldState({ isInvalid, isDisabled, isRequired, isPending })}
    >
      <FieldLabel
        htmlFor={inputId}
        label={label}
        isRequired={isRequired}
        isOptional={isOptional}
        hideRequiredMark={hideRequiredMark}
      />
      <InputOTP
        id={inputId}
        name={name}
        form={form}
        maxLength={maxLength}
        value={text}
        onChange={change}
        onComplete={onComplete}
        onBlur={onBlur}
        pasteTransformer={(v) => digits(v, maxLength)}
        inputMode="numeric"
        autoComplete="one-time-code"
        isDisabled={isDisabled}
        isInvalid={isInvalid}
        readOnly={isPending}
        // 잠긴 입력에서 Backspace가 앞 화면으로 가는 엔진이 있다(웹킷 실측)
        onKeyDown={(e) => {
          if (isPending && e.key === "Backspace") e.preventDefault()
        }}
        // 안쪽 입력의 이름(input-otp)을 뺀다 — 컴포넌트의 슬롯은 루트 하나
        data-slot={undefined}
        data-focus-target=""
        aria-label={ariaLabel}
        aria-labelledby={rest["aria-labelledby"] as string | undefined}
        aria-required={isRequired || undefined}
        aria-invalid={isInvalid || undefined}
        aria-describedby={
          [hasNote && noteId, domProps(rest)["aria-describedby"]]
            .filter(Boolean)
            .join(" ") || undefined
        }
        className="kui-otp-box"
        inputClassName="kui-otp-input"
      >
        <InputOTP.Group
          // 슬롯은 그림만 — 값은 아래 입력 칸이 읽는다(같은 숫자를 두 번 듣지 않게)
          aria-hidden="true"
          className="kui-otp-group"
          style={{ "--kui-otp-n": maxLength } as React.CSSProperties}
        >
          {Array.from({ length: maxLength }, (_, i) => (
            <InputOTP.Slot key={i} index={i} className="kui-otp-slot" />
          ))}
        </InputOTP.Group>
      </InputOTP>
      <FieldNote
        id={noteId}
        description={description}
        errorMessage={errorMessage}
        isInvalid={isInvalid}
        isDisabled={isDisabled}
      />
      <FieldLive>{live}</FieldLive>
    </div>
  )
}
