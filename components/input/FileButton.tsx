"use client"

// 파일 버튼(명세 20) — 버튼 + 옆 글(어드민 CSV · 다이얼로그 안). 대런 어드민 csv-import.tsx · biz-cert-dialog.tsx
// 고른 뒤 입력 값을 비워 같은 파일도 다시 고를 수 있다
import { FileUp } from "lucide-react"
import { useId, useRef, useState, type ReactNode } from "react"

import { Button, type ButtonVariant } from "../button/Button.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import type { DomProps } from "../core/dom-props.ts"
import {
  FieldNote,
  assertField,
  useRequiredMark,
  type FieldCommonProps,
} from "./field-parts.tsx"
import { rootDomProps } from "./field-shell.tsx"
import { fileProblem, formatBytes, type FileRules } from "./file-check.ts"

export type FileButtonProps = DomProps &
  Pick<
    FieldCommonProps,
    | "label"
    | "aria-label"
    | "description"
    | "errorMessage"
    | "isRequired"
    | "isOptional"
    | "hideRequiredMark"
    | "isInvalid"
    | "isDisabled"
    | "isPending"
  > &
  FileRules & {
    /** 「CSV 파일 업로드」 · 「파일 선택」 */
    buttonLabel?: string
    variant?: ButtonVariant
    multiple?: boolean
    onFilesChange?: (files: File[]) => void
    /** 읽은 결과 — role="status" */
    resultText?: ReactNode
    /** 처리 중에 읽는 글 — 없으면 「{이름} 읽는 중…」 */
    pendingText?: string
  }

export function FileButton({
  label,
  description,
  errorMessage,
  isRequired = false,
  isOptional,
  hideRequiredMark,
  isInvalid: invalidProp,
  isDisabled = false,
  isPending = false,
  accept,
  acceptLabel,
  maxSize,
  buttonLabel,
  variant = "outline",
  multiple = false,
  onFilesChange,
  resultText,
  pendingText,
  id,
  ...rest
}: FileButtonProps) {
  const all = useCopy()
  const copy = all.file
  const mark = useRequiredMark()
  const ariaLabel = rest["aria-label"] as string | undefined
  assertField(
    { label, "aria-label": ariaLabel, isRequired, isOptional },
    "FileButton"
  )
  const uid = useId()
  const ids = {
    label: `${uid}-label`,
    button: `${uid}-button`,
    side: `${uid}-side`,
    error: `${uid}-error`,
  }
  const input = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<File[]>([])
  const [problem, setProblem] = useState<string[]>([])
  const take = (picked: File[]) => {
    if (!picked.length) return
    const good: File[] = []
    const bad: string[] = []
    for (const f of multiple ? picked : picked.slice(0, 1)) {
      const why = fileProblem(f, { accept, acceptLabel, maxSize }, copy)
      if (why) bad.push(why)
      else good.push(f)
    }
    setProblem(bad)
    if (!good.length) return
    setFiles(good)
    onFilesChange?.(good)
  }
  const error = problem.length ? problem.join(" ") : errorMessage
  const isInvalid = Boolean(invalidProp || error)
  const star = isRequired && !hideRequiredMark && mark === "asterisk"
  const names = files
    .map((f) => `${f.name} (${formatBytes(f.size)})`)
    .join(", ")
  return (
    <div
      {...rootDomProps(rest, "file-button")}
      id={id}
      data-invalid={isInvalid || undefined}
      data-disabled={isDisabled || undefined}
      className="kui-field kui-file-pick"
    >
      {label && (
        <span id={ids.label} className="kui-field-label">
          {label}
          {star && (
            <span aria-hidden="true" className="kui-file-star">
              *
            </span>
          )}
          {isOptional && mark === "optional" && (
            <span className="kui-field-optional">{all.field.optional}</span>
          )}
        </span>
      )}
      {/* 라벨이 없으면 앱의 aria-label을 숨긴 이름 조각으로 — 버튼 이름 = 그 글 + 보이는 버튼 글(라벨이 있을 때와 같은 aria-labelledby 꼴).
          aria-label로 덮으면 이름이 보이는 글(「파일 선택」)을 담지 못한다(WCAG 2.5.3 · axe label-content-name-mismatch) */}
      {!label && ariaLabel && (
        <span id={ids.label} hidden>
          {ariaLabel}
        </span>
      )}
      <div className="kui-file-row">
        <input
          ref={input}
          type="file"
          accept={accept}
          multiple={multiple}
          hidden
          tabIndex={-1}
          onChange={(e) => {
            const picked = [...(e.currentTarget.files ?? [])]
            e.currentTarget.value = ""
            take(picked)
          }}
        />
        <Button
          id={ids.button}
          variant={variant}
          startIcon={<FileUp />}
          isDisabled={isDisabled}
          isPending={isPending}
          onPress={() => input.current?.click()}
          data-focus-target=""
          aria-labelledby={
            label || ariaLabel ? `${ids.label} ${ids.button}` : undefined
          }
          aria-describedby={`${ids.side} ${ids.error}`}
        >
          {buttonLabel ?? copy.choose}
        </Button>
        <span
          id={ids.side}
          className="kui-file-side"
          aria-disabled={isDisabled || undefined}
        >
          {files.length ? copy.chosen(names) : copy.empty}
          {description && <> · {description}</>}
        </span>
      </div>
      <p role="status" className="kui-file-result">
        {isPending
          ? (pendingText ?? (files[0] ? copy.reading(files[0].name) : null))
          : resultText}
      </p>
      <div id={ids.error} role="alert" className="kui-file-alert">
        {error && (
          <FieldNote
            id={`${ids.error}-note`}
            errorMessage={error}
            isDisabled={isDisabled}
            inset={false}
          />
        )}
      </div>
    </div>
  )
}
