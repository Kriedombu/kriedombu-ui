"use client"

// 57 폼 다이얼로그 · 안내 다이얼로그 — Esc · 바깥 · ×로 닫힌다. 바뀐 것이 있으면 넷(Esc · 바깥 · × · 취소) 모두 안내를 거친다(명세 50 공통 가 2).
// 필드 검사와 거절 처리는 대런 웹 order-actions.tsx · 어드민 suspend-dialogs.tsx에서, 닫는 법은 판정에서
import { Modal } from "@heroui/react"
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from "react"

import { holdAsk, useLeaveGuard } from "../behavior/leave-guard-store.ts"
import { Button, type SpinnerPlacement } from "../button/Button.tsx"
import { ButtonGroup } from "../button/ButtonGroup.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { useScopeAttrs } from "../core/scope.tsx"
import {
  ConfirmInner,
  isThenable,
  useFailure,
  usePendingEnd,
} from "./ConfirmDialog.tsx"
import {
  DialogAlert,
  DialogBody,
  DialogLife,
  DialogX,
  OverlayTrigger,
  useFieldLock,
  type DialogError,
} from "./dialog-parts.tsx"
import { useOverlay, type OverlayProps } from "./use-overlay.ts"
import { useRenderState } from "../core/render-state.ts"

type Common = DomProps &
  OverlayProps & {
    /** 다이얼로그 제목 — 다이얼로그의 이름 */
    title: ReactNode
    children: ReactNode
    /** 폼 다이얼로그에서는 버튼 그룹 왼쪽, 안내 다이얼로그에서는 아래 줄 */
    footer?: ReactNode
    /** 연 버튼이 사라졌을 때 포커스가 갈 위치(없으면 본문) */
    returnFocus?: RefObject<HTMLElement | null>
  }
export type FormDialogProps = Common &
  (
    | {
        kind?: "form"
        /** 끝나면 닫히고, 던지면 열린 채 */
        onSubmit: (e: FormEvent<HTMLFormElement>) => void | Promise<unknown>
        /** 참이면 닫을 때 이탈 확인 */
        isDirty?: boolean
        /** 쓰는 쪽이 정하면 안의 상태를 쓰지 않는다 — 처리 중이 끝나면(error가 없으면) 닫힌다 */
        isPending?: boolean
        pendingLabel?: string
        /** 처리 중 글 옆 스피너의 위치(1 Button spinnerPlacement) */
        spinnerPlacement?: SpinnerPlacement
        submitLabel?: string
        cancel?: string
        /** 되돌릴 수 없는 입력(정지 · 취소 요청)은 danger */
        tone?: "primary" | "danger"
        /** 거절 이유 — 본문 끝 */
        error?: DialogError | null
      }
    | { kind: "info"; onSubmit?: undefined }
  )
type FormProps = Extract<FormDialogProps, { kind?: "form" }>

const FIELD = [
  "[data-focus-target]",
  'input:not([type="hidden"], :disabled, [tabindex="-1"])',
  "textarea:not(:disabled)",
  'select:not(:disabled, [tabindex="-1"])',
  '[contenteditable="true"]',
  "button:not(:disabled)",
].join()

function FormContent({
  children,
  footer,
  onSubmit,
  isPending,
  pendingLabel,
  spinnerPlacement,
  submitLabel,
  cancel,
  tone = "primary",
  error,
  isWorking,
  setBusy,
  onDone,
  onCancel,
  onField,
}: FormProps & {
  isWorking: boolean
  setBusy: (v: boolean) => void
  onDone: () => void
  onCancel: () => void
  onField: (el: HTMLElement) => void
}) {
  const copy = useCopy()
  const content = useRef<HTMLDivElement>(null)
  const running = useRef(false)
  const latestError = useRef(error)
  useEffect(() => {
    latestError.current = error
  }, [error])
  const failure = useFailure(content, error, isWorking)
  const pendingEnd = usePendingEnd(isPending)
  useFieldLock(content, isWorking)

  // 처음 포커스는 첫 필드 — 앱이 autoFocus를 준 필드가 있으면 그대로
  useEffect(() => {
    const el = content.current
    if (!el || el.contains(document.activeElement)) return
    el.querySelector<HTMLElement>(FIELD)?.focus()
  }, [])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    // 안에서 연 다른 다이얼로그의 폼이 낸 것은 이 폼의 일이 아니다(포털도 React 트리로 올라온다)
    if (e.target !== e.currentTarget) return
    e.preventDefault()
    if (running.current || isWorking) return
    running.current = true
    failure.start()
    setBusy(true)
    let isOk = false
    try {
      const r = onSubmit(e)
      if (isThenable(r)) {
        await r
        isOk = true
      } else if (isPending !== undefined) {
        await pendingEnd()
        isOk = !latestError.current
      } else isOk = true
    } catch {
      // 열린 채 둔다 — 값은 그대로, 이유는 error나 필드의 오류로
    }
    running.current = false
    setBusy(false)
    if (isOk) onDone()
    else failure.fail()
  }

  return (
    <form
      noValidate
      className="kui-dialog-form"
      onSubmit={(e) => void submit(e)}
    >
      <DialogBody className="kui-dialog-body" bodyRef={content}>
        <div
          className="kui-dialog-fields"
          onFocus={(e) => onField(e.target as HTMLElement)}
        >
          {children}
        </div>
        <DialogAlert error={failure.shown} />
      </DialogBody>
      <Modal.Footer className="kui-dialog-footer">
        {footer && <div className="kui-dialog-extra">{footer}</div>}
        <ButtonGroup>
          <Button
            variant="outline"
            data-slot="form-cancel"
            isDisabled={isWorking}
            onPress={onCancel}
          >
            {cancel ?? copy.form.cancel}
          </Button>
          <Button
            type="submit"
            variant={tone === "danger" ? "danger" : "primary"}
            data-slot="form-submit"
            isPending={isWorking}
            pendingLabel={pendingLabel ?? copy.form.pending}
            showPendingLabel
            spinnerPlacement={spinnerPlacement}
          >
            {submitLabel ?? copy.form.save}
          </Button>
        </ButtonGroup>
      </Modal.Footer>
    </form>
  )
}

/** 폼 다이얼로그 · 안내 다이얼로그(kind="info") */
export function FormDialog(props: FormDialogProps) {
  const {
    trigger,
    isOpen,
    defaultOpen,
    onOpenChange,
    title,
    children,
    footer,
    returnFocus,
    ...rest
  } = props
  const form = props.kind === "info" ? null : props
  const copy = useCopy()
  const scope = useScopeAttrs()
  const [busy, setBusy] = useState(false)
  const [isAsking, setAsking] = useRenderState(false)
  const lastField = useRef<HTMLElement | null>(null)
  const isLeaving = useRef(false)
  const isWorking = form ? (form.isPending ?? busy) : false
  const isDirty = Boolean(form?.isDirty)

  const overlay = useOverlay({
    trigger,
    isOpen,
    defaultOpen,
    onOpenChange,
    returnFocus,
    isLocked: isWorking,
    onCloseRequest: () => {
      if (!isDirty) return false
      setAsking(true)
      return true
    },
  })
  if (!overlay.open && isAsking) setAsking(false)
  useEffect(() => {
    if (overlay.open) return
    isLeaving.current = false
    lastField.current = null
  }, [overlay.open])
  // 브라우저를 떠나는 것 · 뒤로 가기는 61이 묻는다(안내는 하나만)
  useLeaveGuard({ isDirty: overlay.open && isDirty })
  useEffect(() => {
    if (isAsking) return holdAsk()
  }, [isAsking])

  return (
    <OverlayTrigger
      trigger={trigger}
      anchor={overlay.anchor}
      isOpen={overlay.open}
      onOpenChange={overlay.request}
    >
      <Modal.Backdrop
        {...scope}
        {...(!trigger && {
          isOpen: overlay.open,
          onOpenChange: overlay.request,
        })}
        isDismissable
        className="kui-backdrop"
      >
        <Modal.Container placement="center" className="kui-dialog-container">
          <Modal.Dialog
            {...domProps(rest, "form-dialog")}
            data-kind={form ? "form" : "info"}
            className="kui-dialog"
          >
            <DialogLife onElement={overlay.setDialog} />
            <DialogX label={copy.form.close} isDisabled={isWorking} />
            <Modal.Header className="kui-dialog-header" data-close="">
              <Modal.Heading className="kui-dialog-title">
                {title}
              </Modal.Heading>
            </Modal.Header>
            {form ? (
              <FormContent
                {...form}
                isWorking={isWorking}
                setBusy={setBusy}
                onDone={overlay.close}
                onCancel={() => overlay.request(false)}
                onField={(el) => {
                  lastField.current = el
                }}
              />
            ) : (
              <>
                <DialogBody className="kui-dialog-body">
                  <div className="kui-dialog-text">{children}</div>
                </DialogBody>
                {footer && (
                  <Modal.Footer className="kui-dialog-footer">
                    <ButtonGroup>{footer}</ButtonGroup>
                  </Modal.Footer>
                )}
              </>
            )}
            {/* 다이얼로그 위의 안내 — 이 다이얼로그 안에 두어야 포커스가 위 다이얼로그에만 돈다 */}
            <ConfirmInner
              data-leave="dialog"
              isOpen={isAsking}
              onOpenChange={setAsking}
              icon="warning"
              tone="primary"
              title={copy.form.leaveTitle}
              cancel={copy.form.leaveStay}
              action={copy.form.leaveGo}
              opener={() => lastField.current}
              isRefocusOff={() => isLeaving.current}
              onConfirm={() => {
                isLeaving.current = true
                overlay.close()
              }}
            >
              {copy.form.leaveBody}
            </ConfirmInner>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </OverlayTrigger>
  )
}
