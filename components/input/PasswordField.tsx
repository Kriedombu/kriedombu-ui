"use client"

import { InputGroup as HeroInputGroup } from "@heroui/react"
import { Eye, EyeOff } from "lucide-react"
import { useEffect, useRef, useState, type Ref, type RefObject } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import type { DomProps } from "../core/dom-props.ts"
import type { FieldCommonProps, FieldWidthProps } from "./field-parts.tsx"
import { FieldShell, setRef, type FieldEvents } from "./field-shell.tsx"
import { InputGroup } from "./InputGroup.tsx"
import { useFieldText } from "./use-field-text.ts"

export type PasswordFieldProps = DomProps &
  Omit<FieldCommonProps, "autoComplete"> &
  FieldWidthProps &
  FieldEvents & {
    /** 글(제어됨) — 없으면 defaultValue에서 시작해 필드가 든다 */
    value?: string
    defaultValue?: string
    /** 글이 바뀔 때마다 새 글 — maxLength를 넘긴 새 글자는 잘라서 준다 */
    onChange?: (v: string) => void
    /** 자동 채움(WCAG 1.3.5) */
    autoComplete: "current-password" | "new-password"
    maxLength?: number
    /** 빈 필드의 안내 글 — 이름은 label · aria-label이 따로 준다 */
    placeholder?: string
    inputRef?: Ref<HTMLInputElement>
  }

// 한 폼의 비밀번호 필드들 — 둘 이상이면 보기 버튼 이름에 라벨을 붙인다(05 20-34)
const groups = new WeakMap<object, Set<() => void>>()
function useSiblings(ref: RefObject<HTMLInputElement | null>) {
  const [many, setMany] = useState(false)
  useEffect(() => {
    const form = ref.current?.form
    if (!form) return
    const set = groups.get(form) ?? new Set<() => void>()
    groups.set(form, set)
    const look = () => setMany(set.size > 1)
    set.add(look)
    set.forEach((f) => f())
    return () => {
      set.delete(look)
      set.forEach((f) => f())
    }
  }, [ref])
  return many
}

/** 비밀번호 필드(명세 24) — 버튼 이름은 그대로 두고 눌림 상태로 알린다. 필드를 떠나도 다시 가리지 않는다(05 20-10) */
export function PasswordField({
  value,
  defaultValue,
  onChange,
  maxLength,
  placeholder,
  inputRef,
  ...common
}: PasswordFieldProps) {
  const copy = useCopy()
  const el = useRef<HTMLInputElement>(null)
  const [shown, setShown] = useState(false)
  const many = useSiblings(el)
  const field = useFieldText({
    value,
    defaultValue,
    onChange,
    inputRef: el,
    maxLength,
  })
  const label =
    typeof common.label === "string" ? common.label : common["aria-label"]
  return (
    <FieldShell
      {...common}
      slot="password-field"
      type={shown ? "text" : "password"}
      field={field}
      controlRef={el}
    >
      <InputGroup
        suffix={
          <button
            type="button"
            className="kui-reveal"
            aria-pressed={shown}
            aria-label={
              many && label
                ? copy.password.revealOf(String(label))
                : copy.password.reveal
            }
            disabled={common.isDisabled}
            onClick={() => setShown((v) => !v)}
          >
            {shown ? (
              <EyeOff size={16} aria-hidden="true" />
            ) : (
              <Eye size={16} aria-hidden="true" />
            )}
          </button>
        }
      >
        <HeroInputGroup.Input
          ref={(node: HTMLInputElement | null) => {
            el.current = node
            setRef(inputRef, node)
          }}
          placeholder={placeholder}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck="false"
          data-focus-target=""
          data-before-affix=""
          className="kui-input-inner"
        />
      </InputGroup>
    </FieldShell>
  )
}
