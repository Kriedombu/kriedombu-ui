"use client"

// 53 EditableSection · EditableSections — 제자리 고치는 섹션 · 비밀번호 섹션(명세 40의 53 · 05 40-12 · 40-13 · 40-14 · 60·70-21)
// 「수정」과 [취소 · 저장]은 같은 위치에 겹친다 — 헤더 높이 · 위치가 바뀌지 않는다. DOM 차례는 제목 → 필드 → 버튼
// 저장은 입력 그룹의 useSave(한 시도 한 키 · 첫 오류 필드 · 성공 토스트), 실패는 섹션 안 얼럿(65)
// 원본: 대런 웹 components/kit/detail-section.tsx:15-92 · 어드민 components/kit/detail-section.tsx:15-120 · 복원-C:41-84
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react"

import { useLeaveGuard } from "../behavior/leave-guard-store.ts"
import {
  useSave,
  type SaveErrors,
  type SaveResult,
} from "../behavior/use-save.ts"
import { Button } from "../button/Button.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { FormFrame } from "../input/FormFrame.tsx"
import { Alert } from "../notice/Alert.tsx"
import type { HeadingLevel } from "./Panel.tsx"

type Group = { editing: string | null; setEditing: (id: string | null) => void }
const GroupContext = createContext<Group | null>(null)

/** 그룹 — 지금 고치는 섹션 하나를 기억한다(나머지 「수정」은 잠김) */
export function EditableSections({
  defaultEditing = null,
  children,
}: {
  defaultEditing?: string | null
  children: ReactNode
}) {
  const [editing, setEditing] = useState<string | null>(defaultEditing)
  return (
    <GroupContext.Provider value={{ editing, setEditing }}>
      {children}
    </GroupContext.Provider>
  )
}

export type EditResult = SaveResult
export type EditFormState = { errors: SaveErrors; isPending: boolean }

export type EditableSectionProps = DomProps & {
  /** 그룹 안의 이름 */
  id: string
  /** 섹션 제목 — 제목(headingLevel, 기본 h3)이자 섹션 이름. 「수정」 버튼 · 수정 폼의 이름 「{title} 수정」에도 쓴다 */
  title: string
  headingLevel?: HeadingLevel
  /** 보기와 수정 모두 보임 */
  description?: ReactNode
  /** 보기(44 · 1D 꼴) */
  view: ReactNode
  /** 입력 칸들 — 함수면 필드 오류와 저장 중을 받는다 */
  form: ReactNode | ((state: EditFormState) => ReactNode)
  /** 필드 값(글)과 한 시도 한 키(104) — `{ok}` · `{ok:true, warning}` · `{ok:false, problem}` · `{ok:false, errors}` */
  onSubmit: (
    values: Record<string, string>,
    ctx: { form: HTMLFormElement; key: string }
  ) => Promise<EditResult>
  /** 조절할 때 */
  isEditing?: boolean
  onEditingChange?: (editing: boolean) => void
  saveLabel?: string
  /** 성공 토스트의 글 — 앱 */
  doneMessage?: string
  /** 성공 뒤 값을 다시 받기(앱) */
  onSaved?: () => void
  /** 서버가 준 필드 오류 — 있으면 열린 채 시작하고 첫 오류 필드에 포커스(05 40-14) */
  defaultErrors?: SaveErrors
}

const FIELD =
  'input:not([type="hidden"]):not([readonly]):not(:disabled), textarea:not([readonly]):not(:disabled), select:not(:disabled), [data-focus-target]'

export function EditableSection({
  id,
  title,
  headingLevel = 3,
  description,
  view,
  form,
  onSubmit,
  isEditing: own,
  onEditingChange,
  saveLabel,
  doneMessage,
  onSaved,
  defaultErrors,
  ...rest
}: EditableSectionProps) {
  const copy = useCopy()
  const group = useContext(GroupContext)
  const titleId = useId()
  const formId = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const editRef = useRef<HTMLButtonElement>(null)
  const startErrors = Boolean(
    defaultErrors && Object.keys(defaultErrors).length
  )
  const [local, setLocal] = useState(startErrors)
  const [dirty, setDirty] = useState(false)
  const editing = own ?? (group ? group.editing === id : local)
  const locked = Boolean(group?.editing && group.editing !== id)
  const save = useSave<Record<string, string>>({
    send: (values, key) =>
      onSubmit(values, { form: formRef.current as HTMLFormElement, key }),
    failed: { title: copy.edit.failed, detail: copy.edit.failedText },
    doneMessage,
    refresh: onSaved,
  })
  const { setErrors, setResult } = save

  const setEditing = (on: boolean) => {
    if (own === undefined) {
      if (group) group.setEditing(on ? id : null)
      else setLocal(on)
    }
    onEditingChange?.(on)
  }

  // 서버가 준 필드 오류 — 열린 채 시작(그룹이면 이 섹션을 고치는 중으로)
  const started = useRef(false)
  useEffect(() => {
    if (started.current || !startErrors) return
    started.current = true
    setErrors(defaultErrors ?? {})
    if (group && group.editing === null) group.setEditing(id)
  }, [startErrors, defaultErrors, group, id, setErrors])

  // 열면 첫 필드(오류가 있으면 첫 오류 필드), 닫히면(취소 · 성공) 이 섹션의 「수정」
  const was = useRef(editing)
  useEffect(() => {
    if (!was.current && editing) {
      const f = formRef.current
      const bad = f?.querySelector<HTMLElement>(
        '[data-invalid="true"][data-slot], [data-invalid=""][data-slot]'
      )
      const target = bad
        ? (bad.querySelector<HTMLElement>(FIELD) ?? bad)
        : f?.querySelector<HTMLElement>(FIELD)
      target?.focus()
    }
    if (was.current && !editing) editRef.current?.focus()
    was.current = editing
  }, [editing])

  // 고치는 중 바뀐 것이 있으면 이탈 확인(05 40-13) — 「취소」는 안내 없이 되돌림
  useLeaveGuard({ isDirty: editing && dirty })

  const open = () => {
    setResult(null)
    setErrors({})
    setDirty(false)
    setEditing(true)
  }
  const close = () => {
    setDirty(false)
    setErrors({})
    setEditing(false)
  }
  const Heading = `h${headingLevel}` as const
  const editLabel = copy.edit.editLabel(title)
  const notice = save.result && (
    <Alert
      tone={save.result.tone}
      title={save.result.title}
      description={save.result.text}
      live={save.result.tone === "danger" ? "alert" : "status"}
    />
  )
  return (
    <section
      {...domProps(rest, "editable-section")}
      data-editing={editing ? "" : undefined}
      className="kui-panel kui-edit"
      aria-labelledby={titleId}
    >
      <div className="kui-edit-head">
        <Heading id={titleId} className="kui-panel-title">
          {title}
        </Heading>
      </div>
      <div className="kui-edit-rest">
        {description && (
          <div className="kui-panel-description">{description}</div>
        )}
        {notice && <div className="kui-edit-notice">{notice}</div>}
        {editing ? (
          <FormFrame
            id={formId}
            ref={formRef}
            aria-label={editLabel}
            onSubmit={(e) => {
              e.preventDefault()
              const f = e.currentTarget
              void save.run(
                f,
                () => {
                  const out: Record<string, string> = {}
                  for (const [k, v] of new FormData(f))
                    if (typeof v === "string") out[k] = v
                  return out
                },
                close
              )
            }}
          >
            <div className="kui-edit-fields" onInput={() => setDirty(true)}>
              {typeof form === "function"
                ? form({ errors: save.errors, isPending: save.isPending })
                : form}
            </div>
          </FormFrame>
        ) : (
          view
        )}
      </div>
      {/* 겹친 위치 — 안 보이는 쪽은 visibility:hidden(포커스 · 읽기에서 빠짐) */}
      <div className="kui-edit-actions">
        <span data-off={editing ? "" : undefined}>
          <Button
            ref={editRef}
            size="sm"
            variant="outline"
            isDisabled={locked || editing}
            aria-label={editLabel}
            onPress={open}
            data-slot="section-edit"
          >
            {copy.edit.label}
          </Button>
        </span>
        <span data-off={editing ? undefined : ""}>
          <Button
            variant="outline"
            isDisabled={!editing || save.isPending}
            onPress={close}
            data-slot="section-cancel"
          >
            {copy.edit.cancel}
          </Button>
          <Button
            type="submit"
            form={formId}
            isDisabled={!editing}
            isPending={save.isPending}
            // 처리 중 말은 기본(「저장 처리 중」) — 「저장 중」을 덧붙이면 「저장 저장 중」
            data-slot="section-save"
          >
            {saveLabel ?? copy.edit.save}
          </Button>
        </span>
      </div>
    </section>
  )
}

/** 비밀번호 섹션의 보기 — 가린 글 한 줄 */
export function HiddenValue() {
  const copy = useCopy()
  return <span className="kui-hidden-value">{copy.edit.hiddenValue}</span>
}
