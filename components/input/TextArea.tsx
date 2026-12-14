"use client"

import { TextArea as HeroTextArea } from "@heroui/react"
import { useRef, type CSSProperties, type Ref } from "react"

import type { DomProps } from "../core/dom-props.ts"
import type { CountProps } from "./CharacterCount.tsx"
import type { FieldCommonProps, FieldWidthProps } from "./field-parts.tsx"
import { FieldShell, setRef, type FieldEvents } from "./field-shell.tsx"
import { useFieldText } from "./use-field-text.ts"

export type TextAreaProps = DomProps &
  FieldCommonProps &
  FieldWidthProps &
  CountProps &
  FieldEvents & {
    /** 글(제어됨) — 없으면 defaultValue에서 시작해 필드가 든다 */
    value?: string
    defaultValue?: string
    /** 글이 바뀔 때마다 새 글 — maxLength를 넘긴 새 글자는 잘라서 준다(한글 조합 중에는 자르지 않음) */
    onChange?: (v: string) => void
    /** 처음 줄 수 — 최소 높이 */
    rows?: number
    /** 글에 맞춰 자란다(스크롤 없음) */
    autoGrow?: boolean
    /** 빈 필드의 안내 글 — 이름은 label · aria-label이 따로 준다 */
    placeholder?: string
    inputRef?: Ref<HTMLTextAreaElement>
  }

/** 여러 줄 입력(명세 14) */
export function TextArea({
  value,
  defaultValue,
  onChange,
  rows = 4,
  autoGrow = false,
  placeholder,
  inputRef,
  ...common
}: TextAreaProps) {
  const el = useRef<HTMLTextAreaElement>(null)
  const field = useFieldText({
    value,
    defaultValue,
    onChange,
    inputRef: el,
    maxLength: common.maxLength,
    countBy: common.countBy,
  })
  // 자람: 같은 그리드 셀에 값을 그린 시각적으로 숨긴 텍스트와 겹친다 — 자바스크립트로 높이를 측정하지 않는다. 끝 빈칸은 마지막 줄바꿈도 자라게
  return (
    <FieldShell {...common} slot="text-area" field={field} controlRef={el}>
      <div
        className="kui-grow"
        data-grow={autoGrow ? "" : undefined}
        data-one={rows === 1 ? "" : undefined}
        data-v={autoGrow ? `${field.text} ` : undefined}
        style={{ "--kui-rows": rows } as CSSProperties}
      >
        <HeroTextArea
          ref={(node: HTMLTextAreaElement | null) => {
            el.current = node
            setRef(inputRef, node)
          }}
          rows={rows}
          placeholder={placeholder}
          data-focus-target=""
          className="kui-box kui-textarea"
        />
      </div>
    </FieldShell>
  )
}
